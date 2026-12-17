const {readCollection,writeCollection,verifyPassword,createSession,publicUser,send,readBody,handler,cleanEmail,isEnvAdmin}=require("./_store");
module.exports=handler(["POST"],async(req,res)=>{
  const b=await readBody(req);
  const email=cleanEmail(b.email),password=String(b.password||"");
  const users=await readCollection("users");
  const user=users.find(u=>u.email===email);
  if(!user||!verifyPassword(password,user.passwordHash))
    return send(res,401,{error:"Invalid email or password."});
  if(isEnvAdmin(user)&&user.role!=="admin"){user.role="admin";await writeCollection("users",users);}
  const token=await createSession(user.id);
  send(res,200,{token,user:publicUser(user)});
});
