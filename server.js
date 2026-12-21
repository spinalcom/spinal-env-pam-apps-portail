
const express = require('express');
const path = require('path');
const bodyParser = require("body-parser");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const { handleLogin, sendRuntimeConfig } = require("./serverUtils");
const https = require("https");
const fs = require("fs");


// PORT, PROTOCOL and SSL_* are read once here; the other values of .env are read again
// on every request (serverUtils.readEnv), so changing them needs neither build nor restart
dotenv.config({ path: path.resolve(__dirname, ".env"), override: true });
const port = process.env.PORT || 1234;
const vue_dir = path.resolve(__dirname, './dist');
const app = express();

const sendApp = (req, res) => res.sendFile(path.resolve(vue_dir, 'index.html'));

app.use(cors("*"));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// the .env values the browser needs (see global-components/runtimeConfig.ts)
app.get("/api/config", sendRuntimeConfig);

app.get("/", (req, res, next) => {
    if (req.query.ref) return res.redirect("/login?ref=" + encodeURIComponent(req.query.ref));
    next();
});

app.get("/login", (req, res, next) => handleLogin(req, res, sendApp).catch(next));

app.use(express.static(vue_dir));
app.use(cookieParser());

app.use("*", sendApp);


const protocol = process.env.PROTOCOL;


if (protocol === "http") {
    app.listen(port, () => console.log(`app listening at http://localhost:${port} ....`));
    return;
} else if (protocol === "https") {
    const sslOptions = {
        key: fs.readFileSync(process.env.SSL_KEY),
        cert: fs.readFileSync(process.env.SSL_CERT)
    };

    https.createServer(sslOptions, app).listen(port, () => console.log(`app listening at https://localhost:${port} ....`));
} else {
    console.error("Error: PROTOCOL environment variable must be either 'http' or 'https'.");
    process.exit(1);
}
