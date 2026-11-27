// Vercel serverless function: wraps TanStack Start SSR handler
// Built output lives at dist/server/server.js (Web Fetch API handler)
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

let handlerPromise;

async function getHandler() {
  if (!handlerPromise) {
    // dist/server/server.js is built relative to project root
    handlerPromise = import(join(__dirname, "../dist/server/server.js")).then(
      (m) => m.default ?? m
    );
  }
  return handlerPromise;
}

export default async function handler(req, res) {
  const handler = await getHandler();

  // Convert Node.js IncomingMessage → Web API Request
  const protocol = req.headers["x-forwarded-proto"] ?? "https";
  const host = req.headers["x-forwarded-host"] ?? req.headers.host ?? "localhost";
  const url = `${protocol}://${host}${req.url}`;

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const body =
    req.method === "GET" || req.method === "HEAD"
      ? undefined
      : Buffer.concat(chunks);

  const webRequest = new Request(url, {
    method: req.method,
    headers: req.headers,
    body: body && body.length > 0 ? body : undefined,
  });

  // Call the fetch handler
  const webResponse = await handler.fetch(webRequest, process.env, {});

  // Convert Web API Response → Node.js ServerResponse
  res.statusCode = webResponse.status;
  for (const [key, value] of webResponse.headers.entries()) {
    res.setHeader(key, value);
  }

  if (webResponse.body) {
    const reader = webResponse.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }
  }
  res.end();
}
