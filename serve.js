import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import child_process from "node:child_process";
import {fileURLToPath} from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, "dist");
const PORT = 3512;

try {
    child_process.execSync("npm run build", {stdio: "inherit"});
    console.log("File compilation completed successfully.");
} catch (error) {
    console.error("Error during file compilation :", error);
}

const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "*");

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    const reqUrl = req.url ? req.url.split("?")[0] : "/";
    let relativeFile = reqUrl.replace(/^\/+/, "");
    if (!relativeFile || relativeFile === "") {
        relativeFile = "custom-layout.iife.js";
    }

    const filePath = path.join(DIST_DIR, relativeFile);

    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.writeHead(404, {"Content-Type": "text/plain"});
        res.end(`File not found : ${relativeFile}`);
        return;
    }

    const stat = fs.statSync(filePath);
    const etag = `W/"${stat.size}-${stat.mtimeMs}"`;
    const lastModified = stat.mtime.toUTCString();

    if (
        req.headers["if-none-match"] === etag ||
        req.headers["if-modified-since"] === lastModified
    ) {
        res.writeHead(304);
        res.end();
        return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType =
        ext === ".js"
            ? "application/javascript; charset=utf-8"
            : ext === ".css"
                ? "text/css; charset=utf-8"
                : ext === ".json"
                    ? "application/json"
                    : "text/plain";

    res.writeHead(200, {
        "Content-Type": contentType,
        "Content-Length": stat.size,
        "ETag": etag,
        "Last-Modified": lastModified,
        "Cache-Control": "public, max-age=60",
    });

    fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
    console.log(`Custom layout server started on port ${PORT} : http://localhost:${PORT}/custom-layout.iife.js`);
});
