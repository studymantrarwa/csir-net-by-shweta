const {readCollection,writeCollection,send,readBody,handler,requireAdmin,normalizeTest}=require("./_store");
/* Adding tests is ADMIN ONLY. Students can only attempt tests.
   Admin Panel uses /api/admin-tests; this endpoint is kept admin-gated too. */
module.exports=handler(["POST"],async(req,res)=>{
  const admin=await requireAdmin(req,res);if(!admin)return;
  const b=await readBody(req);
  const {test,error}=normalizeTest(b,null);
  if(error)return send(res,400,{error});
  test.createdBy=admin.id;test.createdAt=new Date().toISOString();
  const tests=await readCollection("tests");tests.push(test);await writeCollection("tests",tests);
  send(res,201,{test});
});
