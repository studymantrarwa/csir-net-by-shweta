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

  // POST: create a brand-new test
  const { test, error } = normalizeTest({ ...b, id: undefined }, null);
  if (error) return send(res, 400, { error });
  test.createdBy = admin.id;
  test.createdAt = new Date().toISOString();
  tests.push(test);
  await writeCollection("tests", tests);
  return send(res, 201, { test });
});
