"use strict";
/* GET /api/results -> my submitted results (login required)
   GET /api/results?leaderboard=1[&testId=<id>] -> student leaderboard.
   Leaderboard lives here (not its own file) because Vercel Hobby allows
   only 12 serverless functions per deployment and this app already has 12. */
const {readCollection,send,handler,requireUser,authUser,roleOf}=require("./_store");

const pct = (a) => (a && a.max ? Math.round((Number(a.score) || 0) / a.max * 1000) / 10 : 0);
const round1 = (n) => Math.round(n * 10) / 10;

function buildLeaderboard(users, attempts, meId, testId) {
  const byId = new Map(users.map((u) => [u.id, u]));
  const submitted = attempts.filter((a) =>
    a.status === "submitted" && a.max > 0 && byId.has(a.userId) && roleOf(byId.get(a.userId)) !== "admin");
  const nameOf = (id) => String((byId.get(id) || {}).name || "Student").trim() || "Student";

  // Tests that actually have participants (for the filter list)
  const testAgg = new Map();
  submitted.forEach((a) => {
    const t = testAgg.get(a.testId) || { testId: a.testId, title: a.title || a.testId, attempts: 0, people: new Set() };
    t.attempts++; t.people.add(a.userId); testAgg.set(a.testId, t);
  });
  const tests = [...testAgg.values()]
    .map((t) => ({ testId: t.testId, title: t.title, participants: t.people.size, attempts: t.attempts }))
    .sort((a, b) => b.participants - a.participants || String(a.title).localeCompare(String(b.title)));

  // Overall: best % per student per test, averaged
  const perStudent = new Map();
  submitted.forEach((a) => {
    let s = perStudent.get(a.userId);
    if (!s) { s = { userId: a.userId, attempts: 0, bestByTest: new Map() }; perStudent.set(a.userId, s); }
    s.attempts++;
    const p = pct(a), prev = s.bestByTest.get(a.testId);
    if (!prev || p > prev.percent) s.bestByTest.set(a.testId, { percent: p, score: Number(a.score) || 0 });
  });
  const overallAll = [...perStudent.values()].map((s) => {
    const bests = [...s.bestByTest.values()];
    return {
      userId: s.userId, name: nameOf(s.userId), tests: bests.length, attempts: s.attempts,
      avgPercent: round1(bests.reduce((n, b) => n + b.percent, 0) / bests.length),
      bestPercent: Math.max(...bests.map((b) => b.percent)),
      totalBestScore: round1(bests.reduce((n, b) => n + b.score, 0)),
    };
  }).sort((a, b) => b.avgPercent - a.avgPercent || b.tests - a.tests || b.totalBestScore - a.totalBestScore);
  overallAll.forEach((r) => { r.rank = 1 + overallAll.filter((x) => x.avgPercent > r.avgPercent).length; });

  const pub = (r) => { const { userId, ...rest } = r; return { ...rest, isMe: !!meId && userId === meId }; };
  const out = {
    overall: overallAll.slice(0, 50).map(pub),
    totalStudents: overallAll.length,
    tests,
    me: null, test: null,
  };
  const meOverall = meId ? overallAll.find((r) => r.userId === meId) : null;
  if (meOverall) out.me = pub(meOverall);

  if (testId) {
    const rowsByUser = new Map();
    submitted.filter((a) => a.testId === testId).forEach((a) => {
      let r = rowsByUser.get(a.userId);
      if (!r) { r = { userId: a.userId, name: nameOf(a.userId), attempts: 0, best: null }; rowsByUser.set(a.userId, r); }
      r.attempts++;
      const p = pct(a);
      if (!r.best || p > r.best.percent || (p === r.best.percent && (Number(a.score) || 0) > r.best.score))
        r.best = { score: Number(a.score) || 0, max: a.max, percent: p, submittedAt: a.submittedAt || "" };
    });
    const rowsAll = [...rowsByUser.values()]
      .map((r) => ({ userId: r.userId, name: r.name, attempts: r.attempts, ...r.best }))
      .sort((a, b) => b.percent - a.percent || b.score - a.score || a.attempts - b.attempts);
    rowsAll.forEach((r) => { r.rank = 1 + rowsAll.filter((x) => x.percent > r.percent).length; });
    const agg = testAgg.get(testId);
    out.test = {
      testId, title: agg ? agg.title : testId,
      participants: rowsAll.length,
      rows: rowsAll.slice(0, 50).map(pub),
    };
    const meRow = meId ? rowsAll.find((r) => r.userId === meId) : null;
    out.me = meRow ? pub(meRow) : null;
  }
  return out;
}


module.exports=handler(["GET"],async(req,res)=>{
  const url=new URL(req.url||"","http://localhost");
  if(url.searchParams.get("leaderboard")){
    const [users,attempts,me]=await Promise.all([
      readCollection("users"),readCollection("attempts"),authUser(req).catch(()=>null)]);
    return send(res,200,buildLeaderboard(users,attempts,me?me.id:null,url.searchParams.get("testId")||""));
  }
  const user=await requireUser(req,res);if(!user)return;
  const attempts=await readCollection("attempts");
  const results=attempts.filter(a=>a.userId===user.id&&a.status==="submitted")
    .sort((a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt)));
  send(res,200,{results});
});
module.exports.buildLeaderboard=buildLeaderboard;
