"use strict";
/* Admin Panel: all registered users with search, per-user detail + attempts,
   promote/demote. Env admins (ADMIN_EMAILS) cannot be demoted.
   GET  /api/admin-users?q=&role=admin|student   -> { users: [enriched] }
   GET  /api/admin-users?id=<userId>             -> { user, attempts: [with review] }
   POST /api/admin-users {userId|email, role}    -> { user } */
const { readCollection, writeCollection, send, readBody, handler, requireAdmin, publicUser, isEnvAdmin, roleOf } = require("./_store");

const pct = (a) => (a && a.max ? Math.round((Number(a.score) || 0) / a.max * 1000) / 10 : 0);

function enrich(u, attempts) {
  const mine = attempts.filter((a) => a.userId === u.id);
  const submitted = mine.filter((a) => a.status === "submitted")
    .sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)));
  const correct = submitted.reduce((s, a) => s + (Number(a.correct) || 0), 0);
  const total = submitted.reduce((s, a) => s + (Number(a.total) || 0), 0);
  return {
    ...publicUser(u), envAdmin: isEnvAdmin(u),
    attempts: submitted.length,
    started: mine.filter((a) => a.status === "started").length,
    avgPercent: submitted.length ? Math.round(submitted.reduce((s, a) => s + pct(a), 0) / submitted.length * 10) / 10 : null,
    bestPercent: submitted.length ? Math.max(...submitted.map(pct)) : null,
    accuracy: total ? Math.round(correct / total * 1000) / 10 : null,
    lastAttemptAt: submitted.length ? submitted[0].submittedAt : null,
    lastTestTitle: submitted.length ? submitted[0].title : null,
  };
}

module.exports = handler(["GET", "POST"], async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  const users = await readCollection("users");

  if (req.method === "GET") {
    const url = new URL(req.url || "", "http://localhost");
    const attempts = await readCollection("attempts");
    const id = url.searchParams.get("id");
    if (id) {
      const target = users.find((u) => u.id === id);
      if (!target) return send(res, 404, { error: "User not found." });
      const mine = attempts.filter((a) => a.userId === id)
        .sort((a, b) => String(b.submittedAt || b.startedAt).localeCompare(String(a.submittedAt || a.startedAt)))
        .map((a) => ({ ...a, percent: pct(a) }));
      return send(res, 200, { user: enrich(target, attempts), attempts: mine });
    }
    const q = String(url.searchParams.get("q") || "").trim().toLowerCase();
    const role = String(url.searchParams.get("role") || "").trim().toLowerCase();
    let rows = users.map((u) => enrich(u, attempts));
    if (q) rows = rows.filter((u) => (u.name + " " + u.email).toLowerCase().includes(q));
    if (role === "admin" || role === "student") rows = rows.filter((u) => u.role === role);
    rows.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return send(res, 200, { users: rows, total: rows.length });
  }

  const b = await readBody(req);
  const target = users.find((u) => u.id === b.userId || u.email === String(b.email || "").trim().toLowerCase());
  if (!target) return send(res, 404, { error: "User not found." });
  const role = b.role === "admin" ? "admin" : "student";
  if (role === "student" && target.id === admin.id)
    return send(res, 400, { error: "You cannot remove your own admin access." });
  if (role === "student" && isEnvAdmin(target))
    return send(res, 400, { error: "This email is a permanent admin (ADMIN_EMAILS) and cannot be demoted." });
  target.role = role;
  await writeCollection("users", users);
  return send(res, 200, { user: { ...publicUser(target), envAdmin: isEnvAdmin(target) } });
});
