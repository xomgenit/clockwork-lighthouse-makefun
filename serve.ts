// The Clockwork Lighthouse — minimal static server for local development.
// Serves the game/ directory on http://localhost:8080 (and the repo root
// for screenshots/). Development convenience only; the entry needs no server.
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".ts": "text/typescript",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".css": "text/css",
};

const port = parseInt(process.env.PORT || "8080", 10);
const server = createServer((req, res) => {
  const url = decodeURIComponent((req.url || "/").split("?")[0]);
  const path = url === "/" ? "/game/index.html" : url;
  const file = join(repoRoot, path);
  if (!file.startsWith(repoRoot) || !existsSync(file)) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("not found");
    return;
  }
  res.writeHead(200, { "Content-Type": MIME[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
});

server.listen(port, () => {
  console.log("Serving " + repoRoot + " on http://localhost:" + port);
});
