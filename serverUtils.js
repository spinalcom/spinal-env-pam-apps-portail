const axios = require("axios");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

const ENV_FILE = path.resolve(__dirname, ".env");
const TOKEN_COOKIE = "token";

/**
 * The .env, read again on every call: a change of .env takes effect on the next
 * request, without new build or restart (PORT, PROTOCOL and SSL_* excepted).
 * As with dotenv's override, a value of .env wins over the process environment.
 */
function readEnv() {
    let fileEnv = {};
    try {
        fileEnv = dotenv.parse(fs.readFileSync(ENV_FILE));
    } catch (error) {
        if (error.code !== "ENOENT") console.error(`Cannot read ${ENV_FILE}:`, error.message);
    }
    return { ...process.env, ...fileEnv };
}

function getApiUrl() {
    return (readEnv().SPINAL_API_URL || "").replace(/\/$/, "");
}

/** The values of .env the browser needs, served at /api/config (see global-components/runtimeConfig.ts). */
function getRuntimeConfig() {
    const env = readEnv();
    return {
        SPINAL_API_URL: env.SPINAL_API_URL || "",
        MAPBOX_USERNAME: env.MAPBOX_USERNAME || "",
        MAPBOX_STYLEID: env.MAPBOX_STYLEID || "",
        MAPBOX_ACCESSTOKEN: env.MAPBOX_ACCESSTOKEN || "",
    };
}

function sendRuntimeConfig(req, res) {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = 200;
    res.end(JSON.stringify(getRuntimeConfig()));
}

function checkTokenValidity(apiUrl, token) {
    if (!apiUrl.endsWith("/")) apiUrl += "/";

    return axios.post(apiUrl + `api/v1/pam/getTokenData`, { token }).then((result) => {
        return { error: false, data: result.data };
    }).catch((err) => {
        return { error: true, data: err }
    });
}

function getTokenByRef(apiUrl, ref) {
    return axios.get(`${apiUrl}/getTokenByRef/${encodeURIComponent(ref)}`).then((result) => {
        if (result.status != 200) return null;
        return result.data.token;
    }).catch(() => null);
}

function readCookie(req, name) {
    for (const part of String(req.headers.cookie || "").split(";")) {
        const index = part.indexOf("=");
        if (index === -1 || part.slice(0, index).trim() !== name) continue;
        try {
            return decodeURIComponent(part.slice(index + 1).trim());
        } catch (_error) {
            return null;
        }
    }
    return null;
}

function getToken(req, query) {
    const cookieToken = readCookie(req, TOKEN_COOKIE);
    if (cookieToken) return cookieToken;

    const header = req.headers.authorization;
    if (header) {
        const [, t] = header.split(" ");
        if (t) return t;
    }

    const token = (req.body && req.body.token) || query.get("token") || req.headers["x-access-token"];
    if (token) return token;

    const refUrl = req.headers.referer;
    if (refUrl) {
        try {
            return new URL(refUrl).searchParams.get("token");
        } catch (_error) {
            return null;
        }
    }
    return null;
}

function redirect(res, location) {
    res.statusCode = 302;
    res.setHeader("Location", location);
    res.end();
}

/**
 * GET /login: keeps the token given by the API after a login (?ref=) or already in the
 * cookie, then serves the application; without a valid token, sends the browser to the
 * API's login page. The application is only served with a token valid for the API.
 * Plain Node req/res, so the Express server (server.js) and Parcel's dev server
 * (.proxyrc.js) share it. serveApp(req, res) answers with the application's index.html.
 */
async function handleLogin(req, res, serveApp) {
    const apiUrl = getApiUrl();
    const query = new URL(req.originalUrl || req.url, "http://portal").searchParams;

    let token = null;
    const ref = query.get("ref");
    if (ref) token = await getTokenByRef(apiUrl, ref);
    if (!token) token = getToken(req, query);

    if (token) {
        const { error } = await checkTokenValidity(apiUrl, token);
        if (error) token = null;
    }

    if (!token) return redirect(res, `${apiUrl}/login`);

    res.setHeader("Set-Cookie", `${TOKEN_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${24 * 60 * 60}; SameSite=Lax`);
    return serveApp(req, res);
}

module.exports = { readEnv, getRuntimeConfig, sendRuntimeConfig, checkTokenValidity, handleLogin };
