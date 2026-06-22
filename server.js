/**
 * Servidor estático para desarrollo y prueba PWA local.
 * Ejecutar: node server.js  →  http://localhost:8080
 * PWA Builder requiere URL pública HTTPS (GitHub Pages, Netlify, etc.).
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 8080;
const ROOT = __dirname;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function servir(req, res) {
  const safePath = decodeURIComponent(req.url.split("?")[0]);
  let filePath = path.join(ROOT, safePath === "/" ? "index.html" : safePath);
  const resolved = path.resolve(filePath);

  if (!resolved.startsWith(path.resolve(ROOT))) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(resolved, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const ext = path.extname(resolved);
    const headers = {
      "Content-Type": MIME[ext] || "application/octet-stream",
    };

    if (ext === ".html") {
      headers["Cache-Control"] = "no-cache";
    }
    if (resolved.endsWith("service-worker.js")) {
      headers["Cache-Control"] = "no-cache, no-store, must-revalidate";
      headers["Service-Worker-Allowed"] = "/";
    }
    if (ext === ".json" && path.basename(resolved) === "manifest.json") {
      headers["Content-Type"] = "application/manifest+json; charset=utf-8";
    }

    res.writeHead(200, headers);
    res.end(data);
  });
}

http.createServer(servir).listen(PORT, () => {
  console.log(`PWA local: http://localhost:${PORT}`);
  console.log(`Manifest:  http://localhost:${PORT}/manifest.json`);
  console.log(`SW:        http://localhost:${PORT}/service-worker.js`);
});
