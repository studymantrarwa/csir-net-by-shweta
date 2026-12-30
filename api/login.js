const {readCollection,writeCollection,verifyPassword,createSession,publicUser,send,readBody,handler,cleanEmail,validEmail,isEnvAdmin}=require("./_store");
module.exports=handler(["POST"],async(req,res)=>{
  const b=await readBody(req);
  const email=cleanEmail(b.email),password=String(b.password||"").trim();
  if(!validEmail(email))return send(res,400,{error:"Please enter a valid email address.",code:"BAD_EMAIL"});
  if(!password)return send(res,400,{error:"Please enter your password.",code:"NO_PASSWORD"});
  const users=await readCollection("users");
  const user=users.find(u=>u.email===email);
  if(!user)return send(res,401,{error:"No account exists with this email ("+email+"). Tap Register above to create the account first, then login. Admin emails become admin automatically.",code:"ACCOUNT_NOT_FOUND"});
  if(!verifyPassword(password,user.passwordHash))
    return send(res,401,{error:"Account found for "+email+", but the password is wrong. Check capital/small letters and try again.",code:"WRONG_PASSWORD"});
  if(isEnvAdmin(user)&&user.role!=="admin"){user.role="admin";await writeCollection("users",users);}
  const token=await createSession(user.id);
  send(res,200,{token,user:publicUser(user)});
});
