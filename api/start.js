const {readCollection,writeCollection,send,readBody,handler,requireUser,newId}=require("./_store");
module.exports=handler(["POST"],async(req,res)=>{
  const user=await requireUser(req,res);if(!user)return;
  const b=await readBody(req);
  if(!b.testId)return send(res,400,{error:"testId is required."});
  const attempts=await readCollection("attempts");
  const attempt={id:newId("attempt"),userId:user.id,testId:String(b.testId),title:String(b.title||"Mock Test"),
    status:"started",startedAt:new Date().toISOString(),submittedAt:null};
  attempts.push(attempt);await writeCollection("attempts",attempts);
  send(res,201,{attemptId:attempt.id,startedAt:attempt.startedAt});
});
