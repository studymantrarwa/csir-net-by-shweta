"use strict";
/* Shared helpers: Vercel Blob persistence via the official @vercel/blob SDK.
   Collections are JSON blobs: csir-net-by-shweta/{users,sessions,tests,attempts}.json
   Requires BLOB_READ_WRITE_TOKEN from a PRIVATE Blob store connected to this
   project. All reads/writes use access:"private" (the raw REST access header
   was ignored by the API and defaulted to public, which a private store
   rejects with "Cannot use public access on a private store"). */
const crypto = require("crypto");
const { put, list, get } = require("@vercel/blob");

const PREFIX = "csir-net-by-shweta/";

function blobToken() {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    const err = new Error(
      "Server storage is not configured: BLOB_READ_WRITE_TOKEN is missing. " +
      "Create a Private Vercel Blob store, connect it to this project (or set BLOB_READ_WRITE_TOKEN), and redeploy. " +
      "Seed mock tests remain available read-only in the frontend."
    );
    err.status = 503; err.code = "BLOB_TOKEN_MISSING";
    throw err;
  }
  return token;
}

/* In-memory cache (per warm serverless instance). Every uncached read costs
   TWO Blob HTTP round-trips (list + get), and one admin page load used to
   re-read users/attempts/tests in auth + each of the 3 admin endpoints.
   TTL is short (8s) so cross-instance staleness stays bounded; a write
   replaces the entry immediately (read-your-write on this instance).
   Callers MUTATE the returned array (push, role=, Object.assign...), so
   reads/writes clone in and out — the cached copy is never handed out. */
const CACHE_TTL_MS = 8000;
const cache = new Map();    // name -> { rows, at }
const inflight = new Map(); // name -> Promise<rows> (dedupe concurrent reads)
const generation = new Map(); // name -> int, bumped on write
const clone = (rows) => structuredClone(rows);

async function fetchCollection(name) {
  const pathname = PREFIX + name + ".json";
  const token = blobToken();
  const { blobs } = await list({ prefix: pathname, limit: 1000, token });
  const blob = blobs.find((b) => b.pathname === pathname);
  if (!blob) return [];
  // useCache:false -> read latest from origin, never a stale CDN copy
  const result = await get(blob.url, { access: "private", useCache: false, token });
  if (!result || result.statusCode !== 200 || !result.stream) return [];
  const text = await new Response(result.stream).text();
  if (!text) return [];
  const data = JSON.parse(text);
  return Array.isArray(data) ? data : [];
}

async function readCollection(name) {
  const hit = cache.get(name);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return clone(hit.rows);
  let pending = inflight.get(name);
  if (!pending) {
    const gen = generation.get(name) || 0;
    pending = fetchCollection(name)
      .then((rows) => {
        // Only cache if no write landed while this read was in flight,
        // otherwise the stale snapshot would overwrite the fresher write.
        if ((generation.get(name) || 0) === gen) cache.set(name, { rows, at: Date.now() });
        return rows;
      })
      .finally(() => { if (inflight.get(name) === pending) inflight.delete(name); });
    inflight.set(name, pending);
  }
  return clone(await pending);
}

async function writeCollection(name, rows) {
  const token = blobToken();
  const result = await put(PREFIX + name + ".json", JSON.stringify(rows), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60, // SDK minimum; reads bypass cache via useCache:false
    token,
  });
  // Invalidate + replace with exactly what was written (cloned: the caller
  // may keep mutating its array after this returns).
  generation.set(name, (generation.get(name) || 0) + 1);
  inflight.delete(name);
  cache.set(name, { rows: clone(rows), at: Date.now() });
  return result;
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
  // Parallel: users is read even for a bad session, but both are cached and
  // the endpoint almost always needs users next anyway — halves auth latency.
  const [sessions, users] = await Promise.all([readCollection("sessions"), readCollection("users")]);
  const session = sessions.find((s) => s.tokenHash === sha256(token) && s.expiresAt > Date.now());
  if (!session) return null;
  return users.find((u) => u.id === session.userId) || null;
}
/* ---------- roles / admin ---------- */
function adminEmails() {
  const raw = process.env.ADMIN_EMAILS || "studymantrarwa@gmail.com";
  return raw.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}
const isEnvAdmin = (u) => !!u && adminEmails().includes(String(u.email || "").toLowerCase());
const roleOf = (u) => (isEnvAdmin(u) || (u && u.role === "admin") ? "admin" : "student");
const isAdminUser = (u) => roleOf(u) === "admin";
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: roleOf(u), createdAt: u.createdAt });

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
      blobToken(); // clear 503 before any work when token is missing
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
async function requireAdmin(req, res) {
  const user = await requireUser(req, res);
  if (!user) return null;
  if (!isAdminUser(user)) { send(res, 403, { error: "Admin access only." }); return null; }
  return user;
}
/* Validate + normalise a test payload (shared by add-test / admin-tests). Returns {test} or {error}. */
function normalizeTest(b, existing) {
  const title = String((b && b.title) || "").trim();
  if (!title) return { error: "Test title is required." };
  if (!Array.isArray(b.questions) || !b.questions.length) return { error: "Add at least one question." };
  for (let i = 0; i < b.questions.length; i++) {
    const q = b.questions[i];
    if (!q || !String(q.question || "").trim() || !Array.isArray(q.options) || q.options.length !== 4 ||
        q.options.some((o) => !String(o).trim()) || !(q.answer >= 0 && q.answer <= 3))
      return { error: "Question " + (i + 1) + " must have a question, 4 options and a correct answer (0-3)." };
  }
  const unit = b.unit === null || b.unit === undefined || b.unit === "" ? null : Number(b.unit);
  /* Preserve structure fields (CSIR NET Part A/B/C style tests). Taken from
     the payload, falling back to the existing test on update; omitted
     entirely when neither has them, so older tests keep their exact shape. */
  const pick = (key) => (b[key] !== undefined ? b[key] : existing ? existing[key] : undefined);
  const partRaw = pick("part");
  const part = partRaw === undefined || partRaw === null || partRaw === "" ? undefined
    : (typeof partRaw === "number" ? partRaw : String(partRaw).trim().slice(0, 20));
  const grandRaw = pick("grand");
  const maxMarksRaw = Number(pick("maxMarks"));
  const attemptLimitRaw = pick("attemptLimit");
  const attemptLimit = attemptLimitRaw === undefined ? undefined
    : (attemptLimitRaw === null || Number(attemptLimitRaw) <= 0 ? null
      : Math.min(100, Math.floor(Number(attemptLimitRaw)) || null));
  let sections;
  const sectionsRaw = pick("sections");
  if (Array.isArray(sectionsRaw)) {
    // Keep plain JSON section descriptors only, bounded in count and size.
    sections = sectionsRaw.slice(0, 20)
      .filter((s) => s && typeof s === "object" && !Array.isArray(s))
      .map((s) => JSON.parse(JSON.stringify(s)));
    if (JSON.stringify(sections).length > 20000) sections = undefined;
  }
  const test = {
    ...(existing || {}),
    id: (existing && existing.id) || String(b.id || "") || newId("custom"),
    type: b.type === "mini" ? "mini" : "full",
    unit: Number.isFinite(unit) ? unit : null,
    title,
    description: String(b.description || (existing && existing.description) || "Custom mock test."),
    durationMinutes: Math.min(180, Math.max(1, Number(b.durationMinutes) || 15)),
    marksPerQuestion: Number(b.marksPerQuestion) || 2,
    negativeMarking: b.negativeMarking === undefined ? 0.5 : Number(b.negativeMarking),
    ...(part !== undefined ? { part } : {}),
    ...(grandRaw !== undefined ? { grand: !!grandRaw } : {}),
    ...(Number.isFinite(maxMarksRaw) && maxMarksRaw > 0 ? { maxMarks: maxMarksRaw } : {}),
    ...(sections !== undefined ? { sections } : {}),
    ...(attemptLimit !== undefined ? { attemptLimit } : {}),
    questions: b.questions.map((q, i) => ({
      id: String(q.id || "q" + (i + 1)),
      unit: q.unit === undefined ? (Number.isFinite(unit) ? unit : null) : q.unit,
      topic: String(q.topic || "Custom"),
      question: String(q.question),
      options: q.options.map(String),
      answer: q.answer,
      explanation: String(q.explanation || ""),
      marks: Number(q.marks) || 2,
      negative: q.negative === undefined ? 0.5 : Number(q.negative),
      ...(q.pattern ? { pattern: String(q.pattern) } : {}),
      ...(q.part !== undefined && q.part !== null && q.part !== ""
        ? { part: typeof q.part === "number" ? q.part : String(q.part).trim().slice(0, 20) } : {}),
    })),
    updatedAt: new Date().toISOString(),
  };
  // Explicitly cleared fields must not survive via the ...(existing) spread.
  if (b.part === null || b.part === "") delete test.part;
  if (b.sections === null) delete test.sections;
  if (b.maxMarks === null || b.maxMarks === "") delete test.maxMarks;
  return { test };
}
const cleanEmail = (e) => String(e || "").trim().toLowerCase();
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

module.exports = {
  readCollection, writeCollection, hashPassword, verifyPassword, createSession,
  authUser, publicUser, send, readBody, handler, requireUser, requireAdmin,
  adminEmails, isEnvAdmin, roleOf, isAdminUser, normalizeTest,
  newId, cleanEmail, validEmail,
};
