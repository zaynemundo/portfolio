/**
 * Zero-dependency static server for Zayne Mundo's zaynemundo.com portfolio.
 * Used for local preview: `node server.mjs`. Production is served by the
 * Cloudflare Worker assets configured in deploy/wrangler.jsonc.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE_ROOT = path.dirname(fileURLToPath(import.meta.url));
const INDEX_FILE = path.join(SITE_ROOT, "index.html");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

const COMMON_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
};

function sendText(res, status, text, extra = {}) {
  res.writeHead(status, {
    ...COMMON_HEADERS,
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    ...extra,
  });
  res.end(text);
}

function isInside(child, parent) {
  const relative = path.relative(parent, child);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

/**
 * Request handler. Exported so the tunnel proxy can hand owner traffic here
 * without opening another port or touching Cloudflare DNS/ingress.
 */
export function servePortfolio(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendText(res, 405, "Method Not Allowed\n", { Allow: "GET, HEAD" });
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url || "/", "http://portfolio.local").pathname);
  } catch {
    return sendText(res, 400, "Bad Request\n");
  }

  if (pathname.includes("\0")) return sendText(res, 400, "Bad Request\n");
  const relativePath = pathname.replace(/^[/\\]+/, "");
  const requested = path.resolve(SITE_ROOT, relativePath || "index.html");
  if (!isInside(requested, SITE_ROOT)) return sendText(res, 403, "Forbidden\n");

  let filePath = requested;
  let stat = null;
  try {
    stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      filePath = path.join(filePath, "index.html");
      stat = fs.statSync(filePath);
    }
  } catch {
    stat = null;
  }

  // Static assets must exist. Extension-less paths are SPA routes and fall
  // back to index.html so /about, /playground and /work/:slug deep-link.
  if (!stat || !stat.isFile()) {
    const hasExtension = path.extname(pathname) !== "";
    if (hasExtension && pathname !== "/index.html") {
      return sendText(res, 404, "Not Found\n");
    }
    filePath = INDEX_FILE;
    try {
      stat = fs.statSync(filePath);
    } catch {
      return sendText(res, 503, "Portfolio is restarting. Please refresh.\n");
    }
  }

  const ext = path.extname(filePath).toLowerCase();
  const isHtml = ext === ".html";
  const headers = {
    ...COMMON_HEADERS,
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Content-Length": stat.size,
    "Last-Modified": stat.mtime.toUTCString(),
    "Cache-Control": isHtml
      ? "no-cache"
      : ext === ".webp" || ext === ".jpg" || ext === ".png" || ext === ".woff2"
        ? "public, max-age=86400, stale-while-revalidate=604800"
        : "public, max-age=3600, stale-while-revalidate=86400",
  };
  res.writeHead(200, headers);
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  const stream = fs.createReadStream(filePath);
  stream.on("error", () => {
    if (!res.headersSent) sendText(res, 500, "Internal Server Error\n");
    else res.destroy();
  });
  stream.pipe(res);
}

export function createPortfolioServer() {
  return http.createServer(servePortfolio);
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const port = Number(process.env.PORT || 43119);
  const server = createPortfolioServer();
  server.listen(port, "127.0.0.1", () => {
    console.log(`Zayne portfolio preview: http://127.0.0.1:${port}`);
  });
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => server.close(() => process.exit(0)));
  }
}
