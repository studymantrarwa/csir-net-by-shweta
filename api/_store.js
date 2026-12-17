"use strict";
/* Shared helpers: Vercel Blob REST persistence (no npm dependencies).
   Collections are JSON blobs: csir-net-by-shweta/{users,sessions,tests,attempts}.json
   Requires BLOB_READ_WRITE_TOKEN. BLOB_ACCESS defaults to "private"
   (create a Private Blob store); set BLOB_ACCESS=public for a public store. */
const crypto = require("crypto");

const BLOB_BASE = "https://blob.vercel-storage.com";
const PREFIX = "csir-net-by-shweta/";

function blobConfig() {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    const err = new Error(
      "Server storage is not configured: BLOB_READ_WRITE_TOKEN is missing. " +
      "Create a Vercel Blob store, connect it to this project (or set BLOB_READ_WRITE_TOKEN), and redeploy. " +
      "Seed mock tests remain available read-only in the frontend."
    );
    err.status = 503; err.code = "BLOB_TOKEN_MISSING";
    throw err;
  }
  return { token, access: (process.env.BLOB_ACCESS || "private").toLowerCase() };
}

async function blobFetch(url, options = {}) {
  const { token } = blobConfig();
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: "Bearer " + token,
      "x-api-version": "10",
      ...(options.headers || {}),
    },
  });
  return res;
}

/* list blobs under a prefix via REST */
async function blobList(prefix) {
  const url = BLOB_BASE + "/?limit=1000&prefix=" + encodeURIComponent(prefix);
  const res = await blobFetch(url);
  if (!res.ok) throw new Error("Blob list failed (" + res.status + "): " + (await res.text()).slice(0, 300));
  const data = await res.json();
  return data.blobs || [];
}

/* get a blob's JSON content by its URL (auth header works for private stores) */
async function blobGetJson(url) {
  const { token } = blobConfig();
  const sep = url.includes("?") ? "&" : "?";
  const res = await fetch(url + sep + "cache=0", {
    headers: { Authorization: "Bearer " + token },
  });
  if (!res.ok) throw new Error("Blob get failed (" + res.status + ")");
  return res.json();
}

/* put (overwrite) a JSON blob at an exact pathname via REST */
async function blobPutJson(pathname, value) {
  const { access } = blobConfig();
  const url = BLOB_BASE + "/?pathname=" + encodeURIComponent(pathname);
  const res = await blobFetch(url, {
    method: "PUT",
    headers: {
      access,
      "x-content-type": "application/json",
      "x-allow-overwrite": "1",
      "x-cache-control-max-age": "0",
    },
    body: JSON.stringify(value),
  });
  if (!res.ok) throw new Error("Blob put failed (" + res.status + "): " + (await res.text()).slice(0, 300));
  return res.json();
}

async function readCollection(name) {
  const pathname = PREFIX + name + ".json";
  const blobs = await blobList(pathname);
  const blob = blobs.find((b) => b.pathname === pathname);
  if (!blob) return [];
  const data = await blobGetJson(blob.url);
  return Array.isArray(data) ? data : [];
}
async function writeCollection(name, rows) {
  return blobPutJson(PREFIX + name + ".json", rows);
}

/* ---------- passwords & sessions ---------- */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return salt + ":" + hash;
}
function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}
const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");
const newId = (p) => p + "-" + Date.now().toString(36) + "-" + crypto.randomBytes(6).toString("hex");

async function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const sessions = await readCollection("sessions");
  const now = Date.now();
  const live = sessions.filter((s) => s.expiresAt > now);
  live.push({ tokenHash: sha256(token), userId, createdAt: now, expiresAt: now + 30 * 24 * 3600 * 1000 });
  await writeCollection("sessions", live);
  return token;
}
async function authUser(req) {
  const header = req.headers.authorization || req.headers.Authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;
  const sessions = await readCollection("sessions");
  const session = sessions.find((s) => s.tokenHash === sha256(token) && s.expiresAt > Date.now());
  if (!session) return null;
  const users = await readCollection("users");
  return users.find((u) => u.id === session.userId) || null;
}
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt });

/* ---------- HTTP helpers ---------- */
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}
async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}
function handler(methods, fn) {
  return async (req, res) => {
    try {
      if (!methods.includes(req.method)) return send(res, 405, { error: "Method not allowed. Use " + methods.join(" or ") + "." });
      blobConfig(); // clear 503 before any work when token is missing
      await fn(req, res);
    } catch (err) {
      send(res, err.status || 500, { error: err.message || "Server error", code: err.code || undefined });
    }
  };
}
async function requireUser(req, res) {
  const user = await authUser(req);
  if (!user) { send(res, 401, { error: "Please login first (More → Account)." }); return null; }
  return user;
}
const cleanEmail = (e) => String(e || "").trim().toLowerCase();
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

module.exports = {
  readCollection, writeCollection, hashPassword, verifyPassword, createSession,
  authUser, publicUser, send, readBody, handler, requireUser, newId, cleanEmail, validEmail,
};
