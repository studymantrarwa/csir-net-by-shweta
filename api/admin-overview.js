"use strict";
/* Admin Panel dashboard: platform-wide stats in one call.
   GET /api/admin-overview -> { stats, recentUsers, recentResults, topTests, dailyAttempts } */
const { readCollection, send, handler, requireAdmin, publicUser, isEnvAdmin, roleOf } = require("./_store");

const pct = (a) => (a && a.max ? Math.round((Number(a.score) || 0) / a.max * 1000) / 10 : 0);

module.exports = handler(["GET"], async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  const [users, attempts, tests] = await Promise.all([
    readCollection("users"), readCollection("attempts"), readCollection("tests"),
  ]);
  const submitted = attempts.filter((a) => a.status === "submitted");
  const started = attempts.filter((a) => a.status === "started");
  const now = Date.now(), day = 24 * 3600 * 1000;
  const byId = new Map(users.map((u) => [u.id, u]));

  const dailyAttempts = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now - i * day);
    const key = d.toISOString().slice(0, 10);
    dailyAttempts.push({
      date: key,
      count: submitted.filter((a) => String(a.submittedAt || "").slice(0, 10) === key).length,
    });
  }

  const testAgg = new Map();
  submitted.forEach((a) => {
    const t = testAgg.get(a.testId) || { testId: a.testId, title: a.title || a.testId, attempts: 0, pctSum: 0, people: new Set() };
    t.attempts++; t.pctSum += pct(a); t.people.add(a.userId); testAgg.set(a.testId, t);
  });
  const testStats = [...testAgg.values()]
    .map((t) => ({ testId: t.testId, title: t.title, attempts: t.attempts, participants: t.people.size, avgPercent: Math.round(t.pctSum / t.attempts * 10) / 10 }))
    .sort((a, b) => b.participants - a.participants || b.attempts - a.attempts);
  const topTests = testStats.slice(0, 10);

  const slimResult = (a) => {
    const u = byId.get(a.userId) || {};
    const { answers, review, ...rest } = a;
    return { ...rest, percent: pct(a), userName: u.name || "Unknown", userEmail: u.email || "", userPhone: u.phone || "" };
  };

  return send(res, 200, {
    stats: {
      totalUsers: users.length,
      admins: users.filter((u) => roleOf(u) === "admin").length,
      students: users.filter((u) => roleOf(u) !== "admin").length,
      newUsers7d: users.filter((u) => now - new Date(u.createdAt).getTime() < 7 * day).length,
      submittedAttempts: submitted.length,
      startedAttempts: started.length,
      attempts7d: submitted.filter((a) => now - new Date(a.submittedAt).getTime() < 7 * day).length,
      activeStudents: new Set(submitted.map((a) => a.userId)).size,
      totalParticipants: users.filter((u) => roleOf(u) !== "admin").length,
      activeParticipants: new Set(submitted.map((a) => a.userId)).size,
      participantsWithPhone: users.filter((u) => u.phone).length,
      avgPercent: submitted.length ? Math.round(submitted.reduce((s, a) => s + pct(a), 0) / submitted.length * 10) / 10 : 0,
      serverTests: tests.filter((t) => !t.deleted).length,
      deletedTests: tests.filter((t) => t.deleted).length,
    },
    dailyAttempts,
    topTests,
    testStats,
    recentUsers: users.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, 10).map((u) => ({ ...publicUser(u), envAdmin: isEnvAdmin(u) })),
    recentResults: submitted.slice()
      .sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)))
      .slice(0, 10).map(slimResult),
  });
});
