"use strict";
/* Admin Panel: every submitted attempt across all students, newest first. */
const { readCollection, send, handler, requireAdmin } = require("./_store");

module.exports = handler(["GET"], async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  const [attempts, users] = await Promise.all([readCollection("attempts"), readCollection("users")]);
  const byId = new Map(users.map((u) => [u.id, u]));
  const results = attempts
    .filter((a) => a.status === "submitted")
    .sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)))
    .map((a) => {
      const u = byId.get(a.userId) || {};
      const { answers, review, ...rest } = a;
      return { ...rest, userName: u.name || "Unknown", userEmail: u.email || "" };
    });
  return send(res, 200, { results });
});
