"use strict";
/* Admin Panel: view registered users, promote a user to admin / demote back.
   Env admins (ADMIN_EMAILS) are always admin and cannot be demoted. */
const { readCollection, writeCollection, send, readBody, handler, requireAdmin, publicUser, isEnvAdmin } = require("./_store");

module.exports = handler(["GET", "POST"], async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  const users = await readCollection("users");

  if (req.method === "GET") {
    const attempts = await readCollection("attempts");
    const counts = {};
    attempts.filter((a) => a.status === "submitted").forEach((a) => { counts[a.userId] = (counts[a.userId] || 0) + 1; });
    return send(res, 200, {
      users: users.map((u) => ({ ...publicUser(u), envAdmin: isEnvAdmin(u), attempts: counts[u.id] || 0 })),
    });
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
