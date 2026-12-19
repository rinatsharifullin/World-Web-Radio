const { handler } = require("../netlify/functions/now-playing");

module.exports = (app) => {
  app.get("/.netlify/functions/now-playing", (request, response, next) => {
    handler({
      httpMethod: request.method,
      queryStringParameters: request.query,
    })
      .then((result) => {
        Object.entries(result.headers || {}).forEach(([name, value]) => {
          response.setHeader(name, value);
        });
        response.status(result.statusCode).send(result.body);
      })
      .catch(next);
  });
};
