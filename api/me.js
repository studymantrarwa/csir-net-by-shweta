const {send,handler,requireUser,publicUser}=require("./_store");
module.exports=handler(["GET"],async(req,res)=>{
  const user=await requireUser(req,res);if(!user)return;
  send(res,200,{user:publicUser(user)});
});
