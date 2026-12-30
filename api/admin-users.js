"use strict";
/* Admin Panel: all registered users with search, per-user detail + attempts,
   promote/demote. Env admins (ADMIN_EMAILS) cannot be demoted.
   GET  /api/admin-users?q=&role=admin|student   -> { users: [enriched] }
   GET  /api/admin-users?id=<userId>             -> { user, attempts: [summary, no review/answers;
                                                     full review via /api/admin-results?id=] }
   POST /api/admin-users {userId|email, role}    -> { user }
   POST /api/admin-users {action:"reset-password", userId|email,
                          newPassword, confirmPassword}
        -> { ok, user, sessionsRevoked, selfReset }
        Admin-only. Password is stored only as a scrypt hash and every
        existing session of that user is revoked. */
const { readCollection, writeCollection, hashPassword, send, readBody, handler, requireAdmin, publicUser, isEnvAdmin, roleOf } = require("./_store");

const pct = (a) => (a && a.max ? Math.round((Number(a.score) || 0) / a.max * 1000) / 10 : 0);

/* Group once: enrich() per user over all attempts was O(users x attempts). */
function groupByUser(attempts) {
  const map = new Map();
  for (const a of attempts) {
    const list = map.get(a.userId);
    if (list) list.push(a); else map.set(a.userId, [a]);
  }
  return map;
}

function enrich(u, mine) {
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

  if (req.method === "GET") {
    const url = new URL(req.url || "", "http://localhost");
    // Parallel (was users-then-attempts sequential); both usually cache-warm
    // from authUser / a sibling admin call on the same instance.
    const [users, attempts] = await Promise.all([readCollection("users"), readCollection("attempts")]);
    const byUser = groupByUser(attempts);
    const id = url.searchParams.get("id");
    if (id) {
      const target = users.find((u) => u.id === id);
      if (!target) return send(res, 404, { error: "User not found." });
      // Summary only: review/answers per attempt made this payload huge
      // (full question review x every attempt). Detail: admin-results?id=.
      const mine = (byUser.get(id) || []).slice()
        .sort((a, b) => String(b.submittedAt || b.startedAt).localeCompare(String(a.submittedAt || a.startedAt)))
        .map((a) => { const { answers, review, ...rest } = a; return { ...rest, percent: pct(a) }; });
      return send(res, 200, { user: enrich(target, byUser.get(id) || []), attempts: mine });
    }
    const q = String(url.searchParams.get("q") || "").trim().toLowerCase();
    const role = String(url.searchParams.get("role") || "").trim().toLowerCase();
    let rows = users.map((u) => enrich(u, byUser.get(u.id) || []));
    if (q) rows = rows.filter((u) => (u.name + " " + u.email + " " + (u.phone || "")).toLowerCase().includes(q));
    if (role === "admin" || role === "student") rows = rows.filter((u) => u.role === role);
    rows.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return send(res, 200, { users: rows, total: rows.length });
  }

  const [b, users] = await Promise.all([readBody(req), readCollection("users")]);
  const target = users.find((u) => u.id === b.userId || u.email === String(b.email || "").trim().toLowerCase());
  if (!target) return send(res, 404, { error: "User not found." });

  if (b.action === "reset-password" || b.newPassword !== undefined) {
    // Login/register trim the password, so reset does the same — the
    // password the admin types here is exactly the one that will work.
    const newPassword = String(b.newPassword || "").trim();
    const confirmPassword = String(b.confirmPassword || "").trim();
    if (newPassword.length < 8)
      return send(res, 400, { error: "New password must be at least 8 characters." });
    if (newPassword.length > 128)
      return send(res, 400, { error: "New password must be 128 characters or fewer." });
    if (newPassword !== confirmPassword)
      return send(res, 400, { error: "New password and confirm password do not match." });
    target.passwordHash = hashPassword(newPassword);
    target.passwordChangedAt = new Date().toISOString();
    await writeCollection("users", users);
    // Revoke every existing session of this user: old logins stop working
    // at once, only the new password can sign in again.
    const sessions = await readCollection("sessions");
    const kept = sessions.filter((x) => x.userId !== target.id);
    const sessionsRevoked = sessions.length - kept.length;
    if (sessionsRevoked) await writeCollection("sessions", kept);
    return send(res, 200, {
      ok: true,
      user: { ...publicUser(target), envAdmin: isEnvAdmin(target) },
      sessionsRevoked,
      selfReset: target.id === admin.id,
    });
  }

  const role = b.role === "admin" ? "admin" : "student";
  if (role === "student" && target.id === admin.id)
    return send(res, 400, { error: "You cannot remove your own admin access." });
  if (role === "student" && isEnvAdmin(target))
    return send(res, 400, { error: "This email is a permanent admin (ADMIN_EMAILS) and cannot be demoted." });
  target.role = role;
  await writeCollection("users", users);
  return send(res, 200, { user: { ...publicUser(target), envAdmin: isEnvAdmin(target) } });
});
