const dns = require("dns").promises;
const http = require("http");
const https = require("https");
const net = require("net");

const RADIO_BROWSER_HOST = "de1.api.radio-browser.info";
const APPLE_SEARCH_HOST = "itunes.apple.com";
const STATION_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TECHNICAL_TITLE_PATTERN =
  /[#<>]|(?:https?:\/\/|www\.)|(?:streamtitle|streamurl|icy(?:-metadata|-metaint)?|bitrate)\s*[:=]|^\s*icy\s+\d{3}\b/i;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const metadataCache = new Map();
const artworkCache = new Map();
const METADATA_CACHE_MS = 15_000;
const ARTWORK_CACHE_MS = 60 * 60 * 1000;

function isPublicIPv4(address) {
  const [first, second, third] = address.split(".").map(Number);
  return !(
    first === 0 ||
    first === 10 ||
    first === 127 ||
    (first === 100 && second >= 64 && second <= 127) ||
    (first === 169 && second === 254) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && (second === 0 || second === 168)) ||
    (first === 198 &&
      (second === 18 || second === 19 || (second === 51 && third === 100))) ||
    (first === 203 && second === 0 && third === 113) ||
    first >= 224
  );
}

function isPublicAddress(address) {
  const family = net.isIP(address);
  if (family === 4) return isPublicIPv4(address);
  if (family !== 6) return false;

  const firstHextet = parseInt(address.split(":")[0] || "0", 16);
  return (
    firstHextet >= 0x2000 &&
    firstHextet <= 0x3fff &&
    !address.toLowerCase().startsWith("2001:db8:") &&
    firstHextet !== 0x2002
  );
}

async function resolvePublicAddress(hostname) {
  const normalizedHostname = hostname.replace(/^\[|\]$/g, "");
  const family = net.isIP(normalizedHostname);
  if (family) {
    if (!isPublicAddress(normalizedHostname)) {
      throw new Error("Station stream host is not publicly routable");
    }
    return { address: normalizedHostname, family };
  }

  const addresses = await dns.lookup(normalizedHostname, {
    all: true,
    verbatim: true,
  });
  if (
    addresses.length === 0 ||
    addresses.some(({ address }) => !isPublicAddress(address))
  ) {
    throw new Error("Station stream host is not publicly routable");
  }
  return addresses[0];
}

async function requestUrl(url, headers, timeoutMs) {
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw new Error("Unsupported station stream URL");
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, "");
  const resolvedAddress = await resolvePublicAddress(hostname);
  const transport = url.protocol === "https:" ? https : http;

  return new Promise((resolve, reject) => {
    let timeout;
    const request = transport.request(
      {
        protocol: url.protocol,
        hostname,
        port: url.port || undefined,
        path: `${url.pathname}${url.search}`,
        method: "GET",
        headers,
        agent: false,
        family: resolvedAddress.family,
        lookup: (_host, _options, callback) =>
          callback(
            null,
            resolvedAddress.address,
            resolvedAddress.family
          ),
        ...(url.protocol === "https:" && !net.isIP(hostname)
          ? { servername: hostname }
          : {}),
      },
      (response) => {
        clearTimeout(timeout);
        resolve({ request, response });
      }
    );

    timeout = setTimeout(
      () => request.destroy(new Error("Station request timed out")),
      timeoutMs
    );
    request.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    request.end();
  });
}

function readJsonResponse(response, timeoutMs = 1_500) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;
    const timeout = setTimeout(() => {
      finish(new Error("JSON provider response timed out"));
      response.destroy();
    }, timeoutMs);

    function finish(error, value) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (error) reject(error);
      else resolve(value);
    }

    response.on("data", (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > 128 * 1024) {
        finish(new Error("JSON provider response was too large"));
        response.destroy();
        return;
      }
      chunks.push(chunk);
    });
    response.once("end", () => {
      try {
        finish(null, JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (error) {
        finish(error);
      }
    });
    response.once("error", (error) => finish(error));
  });
}

async function getStation(stationUuid) {
  const url = new URL(
    `https://${RADIO_BROWSER_HOST}/json/stations/byuuid/${stationUuid}`
  );
  const { response } = await requestUrl(
    url,
    {
      Accept: "application/json",
      "User-Agent": "World Web Radio/1.0",
    },
    1_500
  );

  if (response.statusCode !== 200) {
    response.destroy();
    throw new Error(`Radio Browser returned ${response.statusCode}`);
  }

  const stations = await readJsonResponse(response);
  return Array.isArray(stations) ? stations[0] : null;
}

async function getStreamResponse(url, redirectCount = 0) {
  if (redirectCount > 3) {
    throw new Error("Station stream redirected too many times");
  }

  const { request, response } = await requestUrl(
    url,
    {
      Accept: "*/*",
      "Icy-MetaData": "1",
      "User-Agent": "World Web Radio/1.0",
    },
    1_500
  );
  const status = response.statusCode || 0;

  if (REDIRECT_STATUSES.has(status)) {
    const location = response.headers.location;
    response.destroy();
    request.destroy();
    if (!location) return null;
    return getStreamResponse(new URL(location, url), redirectCount + 1);
  }

  if (status !== 200) {
    response.destroy();
    request.destroy();
    return null;
  }
  return { request, response };
}

function parseStreamTitle(metadata) {
  const match = metadata
    .replace(/\0/g, "")
    .match(/StreamTitle\s*=\s*(['"])(.*?)\1/i);
  if (!match) return null;

  const title = match[2].trim();
  if (
    !title ||
    TECHNICAL_TITLE_PATTERN.test(title) ||
    /^(?:unknown|now\s+playing\s+info\s+goes\s+here)$/i.test(title)
  ) {
    return null;
  }
  return title;
}

function getSafeArtworkUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.toString();
  } catch (error) {
    return null;
  }
}

function parseStreamArtwork(metadata) {
  const normalizedMetadata = metadata.replace(/\0/g, "");
  const explicitArtwork = normalizedMetadata.match(
    /(?:StreamArt|StreamImage|StreamArtwork|CoverArt|CoverURL|Artwork|ImageUrl|AlbumArt|AlbumImage)\s*=\s*(['"])(.*?)\1/i
  );
  if (explicitArtwork) return getSafeArtworkUrl(explicitArtwork[2]);

  const streamUrl = normalizedMetadata.match(
    /StreamUrl\s*=\s*(['"])(.*?)\1/i
  );
  if (!streamUrl) return null;

  try {
    const url = new URL(streamUrl[2]);
    if (!/\.(?:avif|gif|jpe?g|png|webp)$/i.test(url.pathname)) return null;
    return getSafeArtworkUrl(url.toString());
  } catch (error) {
    return null;
  }
}

function parseStreamMetadata(metadata) {
  return {
    title: parseStreamTitle(metadata),
    artworkUrl: parseStreamArtwork(metadata),
  };
}

function readIcyTitle(response, request, metadataInterval) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let audioBytesRemaining = metadataInterval;
    let metadataBytesRemaining = 0;
    let metadataChunks = [];
    const timeout = setTimeout(
      () => finish(null, { title: null, artworkUrl: null }),
      5_500
    );

    function finish(error, title) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      response.removeListener("data", onData);
      request.destroy();
      response.destroy();
      if (error) reject(error);
      else resolve(title);
    }

    function onData(chunk) {
      let offset = 0;
      while (offset < chunk.length && !settled) {
        if (audioBytesRemaining > 0) {
          const audioBytes = Math.min(
            audioBytesRemaining,
            chunk.length - offset
          );
          audioBytesRemaining -= audioBytes;
          offset += audioBytes;
          continue;
        }

        if (metadataBytesRemaining === 0) {
          const blockLength = chunk[offset] * 16;
          offset += 1;
          if (blockLength === 0) {
            audioBytesRemaining = metadataInterval;
            continue;
          }
          metadataBytesRemaining = blockLength;
          metadataChunks = [];
        }

        const metadataBytes = Math.min(
          metadataBytesRemaining,
          chunk.length - offset
        );
        metadataChunks.push(chunk.subarray(offset, offset + metadataBytes));
        metadataBytesRemaining -= metadataBytes;
        offset += metadataBytes;

        if (metadataBytesRemaining === 0) {
          const streamMetadata = parseStreamMetadata(
            Buffer.concat(metadataChunks).toString("utf8")
          );
          if (streamMetadata.title || streamMetadata.artworkUrl) {
            finish(null, streamMetadata);
          } else {
            audioBytesRemaining = metadataInterval;
          }
        }
      }
    }

    response.on("data", onData);
    response.once(
      "end",
      () => finish(null, { title: null, artworkUrl: null })
    );
    response.once("error", (error) => finish(error));
    request.once("error", (error) => finish(error));
  });
}

async function getCurrentTrack(station) {
  if (!station || !station.url_resolved || station.hls) return null;
  if (/\.(m3u8?|pls|asx)(?:$|[?#])/i.test(station.url_resolved)) return null;

  const url = new URL(station.url_resolved);
  const stream = await getStreamResponse(url);
  if (!stream) return null;

  const metadataInterval = Number(stream.response.headers["icy-metaint"]);
  if (!Number.isSafeInteger(metadataInterval) || metadataInterval <= 0) {
    stream.request.destroy();
    stream.response.destroy();
    return null;
  }
  return readIcyTitle(stream.response, stream.request, metadataInterval);
}

async function getTrackArtwork(title) {
  const cacheKey = title.trim().toLowerCase();
  const cached = artworkCache.get(cacheKey);
  if (cached && Date.now() - cached.checkedAt < ARTWORK_CACHE_MS) {
    return cached.artworkUrl;
  }

  const url = new URL(`https://${APPLE_SEARCH_HOST}/search`);
  url.searchParams.set("term", title);
  url.searchParams.set("entity", "song");
  url.searchParams.set("limit", "1");

  try {
    const { request, response } = await requestUrl(
      url,
      {
        Accept: "application/json",
        "User-Agent": "World Web Radio/1.0",
      },
      1_000
    );
    if (response.statusCode !== 200) {
      response.destroy();
      request.destroy();
      throw new Error(`Apple Search returned ${response.statusCode}`);
    }

    const result = await readJsonResponse(response, 1_000);
    const artworkUrl = getSafeArtworkUrl(
      result.results?.[0]?.artworkUrl100
    );
    artworkCache.set(cacheKey, { artworkUrl, checkedAt: Date.now() });
    return artworkUrl;
  } catch (error) {
    console.warn("Unable to retrieve track artwork", error);
    artworkCache.set(cacheKey, { artworkUrl: null, checkedAt: Date.now() });
    return null;
  }
}

function jsonResponse(statusCode, body, cacheControl = "no-store") {
  return {
    statusCode,
    headers: {
      "Cache-Control": cacheControl,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  const stationUuid = event.queryStringParameters?.stationuuid;
  if (!stationUuid || !STATION_UUID_PATTERN.test(stationUuid)) {
    return jsonResponse(400, { error: "A valid stationuuid is required" });
  }

  const cached = metadataCache.get(stationUuid);
  if (cached && Date.now() - cached.checkedAt < METADATA_CACHE_MS) {
    return jsonResponse(200, cached.body, "public, max-age=15");
  }

  try {
    const station = await getStation(stationUuid);
    const track = await getCurrentTrack(station);
    const artworkUrl =
      track?.artworkUrl ||
      (track?.title ? await getTrackArtwork(track.title) : null);
    const body = {
      title: track?.title || null,
      artworkUrl,
    };
    metadataCache.set(stationUuid, { body, checkedAt: Date.now() });
    return jsonResponse(200, body, "public, max-age=15");
  } catch (error) {
    console.error("Unable to retrieve station stream metadata", error);
    return jsonResponse(502, { error: "Live track metadata is unavailable" });
  }
};

exports.parseStreamTitle = parseStreamTitle;
exports.parseStreamMetadata = parseStreamMetadata;
