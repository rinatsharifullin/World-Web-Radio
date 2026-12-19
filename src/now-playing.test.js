const {
  handler,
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

  test.each(["Now playing info goes here", "Unknown"])(
    "ignores the placeholder track title %s",
    (title) => {
      expect(parseStreamTitle(`StreamTitle='${title}';`)).toBeNull();
    }
  );

  test("rejects malformed station IDs without making a network request", async () => {
    const response = await handler({
      httpMethod: "GET",
      queryStringParameters: { stationuuid: "not-a-uuid" },
    });

    expect(response.statusCode).toBe(400);
  });
});
