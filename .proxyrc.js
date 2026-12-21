// Middleware of Parcel's dev server (`npm run dev`): the same /api/config and /login
// as server.js, so the dev server behaves like production.
const { handleLogin, sendRuntimeConfig } = require("./serverUtils");

module.exports = function (app) {
  app.use((req, res, next) => {
    const pathname = new URL(req.url, "http://portal").pathname;

    if (pathname === "/api/config") return sendRuntimeConfig(req, res);

    // with a valid token, next() lets Parcel serve the application's index.html
    if (pathname === "/login") return handleLogin(req, res, () => next()).catch(next);

    next();
  });
};
