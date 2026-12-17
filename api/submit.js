const {readCollection,writeCollection,send,readBody,handler,requireUser,newId}=require("./_store");
module.exports=handler(["POST"],async(req,res)=>{
  const user=await requireUser(req,res);if(!user)return;
  const b=await readBody(req);
  if(!b.testId||!Array.isArray(b.answers))return send(res,400,{error:"testId and answers[] are required."});
  const attempts=await readCollection("attempts");
  let attempt=b.attemptId?attempts.find(a=>a.id===b.attemptId&&a.userId===user.id):null;
  if(!attempt){attempt={id:newId("attempt"),userId:user.id,testId:String(b.testId),startedAt:null};attempts.push(attempt)}
  Object.assign(attempt,{title:String(b.title||attempt.title||"Mock Test"),status:"submitted",
    answers:b.answers,score:Number(b.score)||0,max:Number(b.max)||0,
    correct:Number(b.correct)||0,wrong:Number(b.wrong)||0,skipped:Number(b.skipped)||0,
    total:Number(b.total)||b.answers.length,review:Array.isArray(b.review)?b.review:[],
    submittedAt:new Date().toISOString()});
  await writeCollection("attempts",attempts);
  send(res,200,{ok:true,attemptId:attempt.id,score:attempt.score,max:attempt.max});
});
