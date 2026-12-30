"use strict";
/* Admin Panel: all results across students, with filters + single-result detail.
   GET /api/admin-results?q=&testId=&userId=&from=&to=&sort=new|old|high|low
       -> { results: [slim, with percent], total }
   GET /api/admin-results?id=<attemptId> -> { result: full attempt incl. review } */
const { readCollection, send, handler, requireAdmin } = require("./_store");

const pct = (a) => (a && a.max ? Math.round((Number(a.score) || 0) / a.max * 1000) / 10 : 0);

module.exports = handler(["GET"], async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  const [attempts, users] = await Promise.all([readCollection("attempts"), readCollection("users")]);
  const byId = new Map(users.map((u) => [u.id, u]));
  const url = new URL(req.url || "", "http://localhost");
  const withUser = (a) => {
    const u = byId.get(a.userId) || {};
    return { ...a, percent: pct(a), userName: u.name || "Unknown", userEmail: u.email || "", userPhone: u.phone || "" };
  };

  const id = url.searchParams.get("id");
  if (id) {
    const attempt = attempts.find((a) => a.id === id);
    if (!attempt) return send(res, 404, { error: "Result not found." });
    return send(res, 200, { result: withUser(attempt) });
  }

  const q = String(url.searchParams.get("q") || "").trim().toLowerCase();
  const testId = url.searchParams.get("testId") || "";
  const userId = url.searchParams.get("userId") || "";
  const from = url.searchParams.get("from") || "";
  const to = url.searchParams.get("to") || "";
  const sort = url.searchParams.get("sort") || "new";

  // Slim BEFORE filter/sort: never copy every attempt's review/answers
  // through the list pipeline (detail view above keeps the full record).
  let rows = attempts.filter((a) => a.status === "submitted")
    .map((a) => { const { answers, review, ...rest } = a; return withUser(rest); });
  if (testId) rows = rows.filter((a) => a.testId === testId);
  if (userId) rows = rows.filter((a) => a.userId === userId);
  if (from) rows = rows.filter((a) => String(a.submittedAt) >= from);
  if (to) rows = rows.filter((a) => String(a.submittedAt) <= to + "T23:59:59.999Z");
  if (q) rows = rows.filter((a) => (a.userName + " " + a.userEmail + " " + (a.userPhone || "") + " " + a.title).toLowerCase().includes(q));

  const sorters = {
    new: (a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)),
    old: (a, b) => String(a.submittedAt).localeCompare(String(b.submittedAt)),
    high: (a, b) => b.percent - a.percent,
    low: (a, b) => a.percent - b.percent,
  };
  rows.sort(sorters[sort] || sorters.new);
  return send(res, 200, { results: rows, total: rows.length });
});
