import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { applySecurityHeaders, createApiRouter, sendJson } from "./backend/router.js";
import { createSubmissionStorage } from "./backend/storage.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIME_TYPES = Object.freeze({
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".json": "application/json; charset=utf-8",
  ".ico": "image/x-icon",
});

const BLOCKED_PREFIXES = [
  "/backend",
  "/data",
  "/tests",
  "/references",
  "/node_modules",
];

const BLOCKED_EXACT = new Set([
  "/server.js",
  "/package.json",
  "/package-lock.json",
]);

function hasTraversalOrUnsafeChars(rawPath, decodedPath) {
  if (
    rawPath.includes("\0") ||
    rawPath.includes("\\") ||
    decodedPath.includes("\0") ||
    decodedPath.includes("\\")
  ) {
    return true;
  }

  const lowerRaw = rawPath.toLowerCase();
  if (lowerRaw.includes("..") || lowerRaw.includes("%2e%2e")) {
    return true;
  }

  const segments = decodedPath.split("/");
  return segments.some((segment) => segment === "..");
}

function isExplicitlyBlockedPath(decodedPath) {
  const lower = decodedPath.toLowerCase();
  if (BLOCKED_EXACT.has(lower)) {
    return true;
  }
  if (lower.endsWith(".md")) {
    return true;
  }
  if (
    BLOCKED_PREFIXES.some(
      (prefix) => lower === prefix || lower.startsWith(`${prefix}/`)
    )
  ) {
    return true;
  }
  // Block hidden dotfiles/dotdirs like /.git or /.env
  return decodedPath
    .split("/")
    .some((segment) => segment.startsWith(".") && segment.length > 1);
}

function resolveAllowedRelativePath(decodedPath) {
  if (decodedPath === "/" || decodedPath === "/index.html") {
    return "index.html";
  }
  if (decodedPath === "/favicon.ico") {
    return "images/carver-logo.webp";
  }
  if (
    decodedPath.startsWith("/styles/") ||
    decodedPath.startsWith("/scripts/") ||
    decodedPath.startsWith("/images/")
  ) {
    const trimmed = decodedPath.slice(1);
    if (!trimmed.endsWith("/") && trimmed.length > 0) {
      return trimmed;
    }
  }
  return null;
}

function sendPlainError(res, statusCode, message, extraHeaders = {}) {
  applySecurityHeaders(res);
  res.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(message),
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(message);
}

/**
 * Creates an HTTP server configured with the Carver Pathways API router,
 * isolated/atomic JSON storage, and strict public static file serving.
 */
export function createAppServer({ dataFile, publicDir } = {}) {
  const resolvedPublicDir = path.resolve(publicDir || __dirname);
  const storage = createSubmissionStorage({ dataFile });
  const handleApiRequest = createApiRouter({ storage });

  const server = http.createServer(async (req, res) => {
    try {
      const rawUrl = req.url || "/";
      const rawPathOnly = rawUrl.split("?")[0].split("#")[0];
      let parsedUrl;
      try {
        parsedUrl = new URL(rawUrl, "http://localhost");
      } catch {
        sendPlainError(res, 400, "Bad Request");
        return;
      }

      let decodedPath;
      try {
        decodedPath = decodeURIComponent(parsedUrl.pathname);
      } catch {
        sendPlainError(res, 400, "Malformed URL path");
        return;
      }

      if (hasTraversalOrUnsafeChars(rawPathOnly, decodedPath)) {
        sendPlainError(res, 403, "Forbidden");
        return;
      }

      // Handle /api/* routes first
      const handledApi = await handleApiRequest(req, res, decodedPath);
      if (handledApi) {
        return;
      }

      const method = (req.method || "GET").toUpperCase();
      if (method !== "GET" && method !== "HEAD") {
        sendPlainError(res, 405, "Method Not Allowed", { Allow: "GET, HEAD" });
        return;
      }

      if (isExplicitlyBlockedPath(decodedPath)) {
        sendPlainError(res, 403, "Forbidden");
        return;
      }

      const relativePath = resolveAllowedRelativePath(decodedPath);
      if (!relativePath) {
        sendPlainError(res, 404, "Not Found");
        return;
      }

      const candidatePath = path.resolve(resolvedPublicDir, relativePath);
      if (!candidatePath.startsWith(`${resolvedPublicDir}${path.sep}`)) {
        sendPlainError(res, 403, "Forbidden");
        return;
      }

      let realPublicDir;
      let realFilePath;
      try {
        realPublicDir = await fs.realpath(resolvedPublicDir);
        realFilePath = await fs.realpath(candidatePath);
      } catch (error) {
        if (error && error.code === "ENOENT") {
          sendPlainError(res, 404, "Not Found");
          return;
        }
        throw error;
      }

      if (!realFilePath.startsWith(`${realPublicDir}${path.sep}`)) {
        sendPlainError(res, 403, "Forbidden");
        return;
      }

      const stats = await fs.stat(realFilePath);
      if (!stats.isFile()) {
        sendPlainError(res, 404, "Not Found");
        return;
      }

      const ext = path.extname(realFilePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || "application/octet-stream";
      const fileContent = method === "HEAD" ? null : await fs.readFile(realFilePath);

      applySecurityHeaders(res);
      res.writeHead(200, {
        "Content-Type": contentType,
        "Content-Length": stats.size,
        "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=3600",
      });

      if (method === "HEAD") {
        res.end();
      } else {
        res.end(fileContent);
      }
    } catch {
      if (!res.headersSent) {
        sendJson(res, 500, {
          ok: false,
          error: "An unexpected server error occurred.",
        });
      } else {
        res.end();
      }
    }
  });

  server.storage = storage;
  return server;
}

const isDirectExecution =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  const port = Number(process.env.PORT) || 3000;
  const server = createAppServer();
  server.listen(port, () => {
    console.log(
      `Carver Pathways Evaluations server listening on http://localhost:${port}`
    );
  });
}
