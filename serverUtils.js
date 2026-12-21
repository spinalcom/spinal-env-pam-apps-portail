const axios = require("axios");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

const ENV_FILE = path.resolve(__dirname, ".env");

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

function readCookies(req, name) {
    const values = [];
    for (const part of String(req.headers.cookie || "").split(";")) {
        const index = part.indexOf("=");
        if (index === -1 || part.slice(0, index).trim() !== name) continue;
        try {
            values.push(decodeURIComponent(part.slice(index + 1).trim()));
        } catch (_error) {
            // a malformed value is ignored
        }
    }
    return values;
}

/** name of the session cookie: the same as the API's AUTH_COOKIE_NAME */
function getAuthCookieName(env) {
    const name = (env.AUTH_COOKIE_NAME || "token").trim();
    if (!/^[A-Za-z0-9_-]+$/.test(name)) throw new Error("INVALID_AUTH_COOKIE_NAME");
    return name;
}

function forwardedProtocol(req) {
    const value = req.headers["x-forwarded-proto"];
    return (Array.isArray(value) ? value[0] : value || "").split(",")[0].trim() || (req.socket && req.socket.encrypted ? "https" : "http");
}

/** origin of the portal as the browser sees it (behind a proxy too) */
function getRequestOrigin(req) {
    const forwardedHost = String(req.headers["x-forwarded-host"] || "").split(",")[0].trim();
    return `${forwardedProtocol(req)}://${forwardedHost || req.headers.host}`;
}

function sessionCookie(name, token, req, env) {
    const parts = [`${name}=${encodeURIComponent(token)}`, "Path=/", `Max-Age=${24 * 60 * 60}`, "HttpOnly", "SameSite=Lax"];
    if (forwardedProtocol(req) === "https") parts.push("Secure");
    if (env.AUTH_COOKIE_DOMAIN) parts.push(`Domain=${env.AUTH_COOKIE_DOMAIN}`);
    return parts.join("; ");
}

function redirect(res, location) {
    res.statusCode = 302;
    res.setHeader("Location", location);
    res.end();
}

/**
 * GET /login (Auth secure-cookie): the session token is in the httpOnly cookie set by Auth after
 * the login. The newest valid value opens the application; without one, the browser goes to the
 * Auth login page through the API, which brings it back here (clientUrl) with the cookie.
 * Plain Node req/res, so the Express server (server.js) and Parcel's dev server (.proxyrc.js)
 * share it. serveApp(req, res) answers with the application's index.html.
 */
async function handleLogin(req, res, serveApp) {
    const env = readEnv();
    const apiUrl = getApiUrl();
    const cookieName = getAuthCookieName(env);

    // a former cookie (other AUTH_COOKIE_DOMAIN) may be sent with the current one: newest first
    let token = null;
    for (const candidate of readCookies(req, cookieName).reverse()) {
        const { error } = await checkTokenValidity(apiUrl, candidate);
        if (!error) {
            token = candidate;
            break;
        }
    }

    if (!token) return redirect(res, `${apiUrl}/login?clientUrl=${encodeURIComponent(getRequestOrigin(req))}`);

    res.setHeader("Set-Cookie", [sessionCookie(cookieName, token, req, env), "profileId=; Path=/; Max-Age=0"]);
    return serveApp(req, res);
}

module.exports = { readEnv, getRuntimeConfig, sendRuntimeConfig, checkTokenValidity, handleLogin };
