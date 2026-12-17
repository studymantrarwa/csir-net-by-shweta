const {readCollection,send,handler,requireUser}=require("./_store");
module.exports=handler(["GET"],async(req,res)=>{
  const user=await requireUser(req,res);if(!user)return;
  const attempts=await readCollection("attempts");
  const results=attempts.filter(a=>a.userId===user.id&&a.status==="submitted")
    .sort((a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt)));
  send(res,200,{results});
});
