const {
  handler,
  parseStreamMetadata,
  parseStreamTitle,
} = require("../netlify/functions/now-playing");

describe("live stream metadata", () => {
  test("extracts the ICY stream title", () => {
    expect(
      parseStreamTitle("StreamTitle='Artist - Song';StreamUrl='';")
    ).toBe("Artist - Song");
  });

  test("returns no title when the stream has no track metadata", () => {
    expect(parseStreamTitle("StreamUrl='';")).toBeNull();
  });

  test("extracts artwork URLs provided in stream metadata", () => {
    expect(
      parseStreamMetadata(
        "StreamTitle='Artist - Song';StreamArt='https://radio.example/cover';"
      )
    ).toEqual({
      title: "Artist - Song",
      artworkUrl: "https://radio.example/cover",
    });
  });

  test("uses StreamUrl as artwork only when it points to an image", () => {
    expect(
      parseStreamMetadata(
        "StreamTitle='Artist - Song';StreamUrl='https://radio.example/cover.jpg';"
      ).artworkUrl
    ).toBe("https://radio.example/cover.jpg");
    expect(
      parseStreamMetadata(
        "StreamTitle='Artist - Song';StreamUrl='https://radio.example/';"
      ).artworkUrl
    ).toBeNull();
  });

  test.each(["Now playing info goes here", "Unknown"])(
    "ignores the placeholder track title %s",
    (title) => {
      expect(parseStreamTitle(`StreamTitle='${title}';`)).toBeNull();
    }
  );

  test.each([
    "#EXTM3U",
    "https://radio.example/track.mp3",
    "StreamTitle=technical text",
    "ICY-MetaData=1",
  ])("ignores technical-looking track metadata %s", (title) => {
    expect(parseStreamTitle(`StreamTitle='${title}';`)).toBeNull();
  });

  test("preserves normal punctuation in track titles", () => {
    expect(
      parseStreamTitle("StreamTitle='AC/DC - Artist & Song';")
    ).toBe("AC/DC - Artist & Song");
  });

  test("rejects malformed station IDs without making a network request", async () => {
    const response = await handler({
      httpMethod: "GET",
      queryStringParameters: { stationuuid: "not-a-uuid" },
    });

    expect(response.statusCode).toBe(400);
  });
});
