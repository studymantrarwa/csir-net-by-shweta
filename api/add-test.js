const {readCollection,writeCollection,send,readBody,handler,requireUser,newId}=require("./_store");
module.exports=handler(["POST"],async(req,res)=>{
  const user=await requireUser(req,res);if(!user)return;
  const b=await readBody(req);
  const title=String(b.title||"").trim();
  if(!title)return send(res,400,{error:"Test title is required."});
  if(!Array.isArray(b.questions)||!b.questions.length)return send(res,400,{error:"Add at least one question."});
  for(let i=0;i<b.questions.length;i++){const q=b.questions[i];
    if(!q||!String(q.question||"").trim()||!Array.isArray(q.options)||q.options.length!==4||
       q.options.some(o=>!String(o).trim())||!(q.answer>=0&&q.answer<=3))
      return send(res,400,{error:"Question "+(i+1)+" must have a question, 4 options and a correct answer (0-3)."});}
  const test={id:newId("custom"),type:b.type==="mini"?"mini":"full",unit:b.unit??null,title,
    description:String(b.description||"Custom mock test."),
    durationMinutes:Math.min(180,Math.max(1,Number(b.durationMinutes)||15)),
    marksPerQuestion:2,negativeMarking:0.5,createdBy:user.id,createdAt:new Date().toISOString(),
    questions:b.questions.map((q,i)=>({id:"q"+(i+1),unit:q.unit??null,topic:String(q.topic||"Custom"),
      question:String(q.question),options:q.options.map(String),answer:q.answer,
      explanation:String(q.explanation||""),marks:2,negative:0.5}))};
  const tests=await readCollection("tests");tests.push(test);await writeCollection("tests",tests);
  send(res,201,{test});
});
