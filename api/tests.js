"use strict";
const { readCollection, send, handler } = require("./_store");
/* Server-added tests + deletion tombstones. The seed tests ship in
   data/tests.json and are merged by the frontend; a seed test deleted in
   the Admin Panel only exists here as {id, deleted:true}, so tombstones
   MUST be returned or the seed copy reappears for every student.
   Tombstones are slimmed (no questions) to keep the payload small.
   Frontend merge must drop any id whose server row has deleted:true. */
module.exports = handler(["GET"], async (req, res) => {
  const tests = await readCollection("tests");
  const rows = tests.slice().reverse().map((t) =>
    t.deleted ? { id: t.id, deleted: true, deletedAt: t.deletedAt || null } : t);
  send(res, 200, { tests: rows });
});
