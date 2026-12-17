const {readCollection,send,handler}=require("./_store");
/* Server-added tests only; the 19 seed tests ship in data/tests.json and are merged by the frontend. */
module.exports=handler(["GET"],async(req,res)=>{
  const tests=await readCollection("tests");
  send(res,200,{tests:tests.filter(t=>!t.deleted).slice().reverse()});
});
