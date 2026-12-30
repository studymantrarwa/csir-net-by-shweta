"use strict";
/* Admin Panel: list / create / update / delete mock tests.
   Seed tests ship in data/tests.json; editing one stores an override with the
   same id in the tests collection (frontend merge lets the server copy win),
   deleting one stores a tombstone {id, deleted:true} that hides it. */
const { readCollection, writeCollection, send, readBody, handler, requireAdmin, normalizeTest } = require("./_store");

module.exports = handler(["GET", "POST", "PUT", "DELETE"], async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  const tests = await readCollection("tests");

  if (req.method === "GET") {
    return send(res, 200, { tests: tests.slice().reverse() });
  }

  if (req.method === "DELETE") {
    const b = await readBody(req);
    const url = new URL(req.url || "", "http://localhost");
    const id = String(b.id || url.searchParams.get("id") || "");
    if (!id) return send(res, 400, { error: "Test id is required." });
    const idx = tests.findIndex((t) => t.id === id);
    const tombstone = { id, deleted: true, deletedBy: admin.id, deletedAt: new Date().toISOString() };
    if (idx >= 0) tests[idx] = { ...tests[idx], ...tombstone, questions: tests[idx].questions || [] };
    else tests.push(tombstone);
    await writeCollection("tests", tests);
    return send(res, 200, { ok: true, id });
  }

  const b = await readBody(req);
  if (req.method === "PUT") {
    const id = String(b.id || "");
    if (!id) return send(res, 400, { error: "Test id is required to update." });
    const idx = tests.findIndex((t) => t.id === id);
    const existing = idx >= 0 && !tests[idx].deleted ? tests[idx] : { id, createdBy: admin.id, createdAt: new Date().toISOString() };
    const { test, error } = normalizeTest(b, existing);
    if (error) return send(res, 400, { error });
    test.deleted = false;
    if (idx >= 0) tests[idx] = test; else tests.push(test);
    await writeCollection("tests", tests);
    return send(res, 200, { test });
  }

  // POST: create a brand-new test. A client-supplied id (Grand Mock builder
  // generates e.g. grand-<timestamp>) is kept when it is a safe slug and not
  // already used, so the new test gets a stable, readable id.
  const wantedId = String(b.id || "").trim();
  if (wantedId && !/^[a-z0-9][a-z0-9-]{2,60}$/.test(wantedId))
    return send(res, 400, { error: "Test id may contain only lowercase letters, numbers and hyphens." });
  if (wantedId && /^(grand-[12]|full-[1-6]|mini-([1-9]|1[0-3]))$/.test(wantedId))
    return send(res, 409, { error: "This id belongs to a seed test — creating a new Grand Mock gives a new id; use Edit to change a seed test." });
  if (wantedId && tests.some((t) => t.id === wantedId && !t.deleted))
    return send(res, 409, { error: "A test with this id already exists: " + wantedId });
  const { test, error } = normalizeTest({ ...b, id: wantedId || undefined }, null);
  if (error) return send(res, 400, { error });
  test.createdBy = admin.id;
  test.createdAt = new Date().toISOString();
  tests.push(test);
  await writeCollection("tests", tests);
  return send(res, 201, { test });
});
