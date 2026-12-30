const {readCollection,writeCollection,hashPassword,createSession,publicUser,send,readBody,handler,newId,cleanEmail,validEmail,isEnvAdmin}=require("./_store");
module.exports=handler(["POST"],async(req,res)=>{
  const b=await readBody(req);
  const name=String(b.name||"").trim(),email=cleanEmail(b.email),password=String(b.password||"").trim();
  const phone=String(b.phone||"").replace(/[\s()-]/g,"");
  if(!name)return send(res,400,{error:"Please enter your full name."});
  if(!validEmail(email))return send(res,400,{error:"Please enter a valid email address."});
  if(password.length<6)return send(res,400,{error:"Password must be at least 6 characters."});
  if(phone&&!/^\+?\d{10,15}$/.test(phone))return send(res,400,{error:"Please enter a valid mobile number (10 digits), or leave it blank."});
  const users=await readCollection("users");
  if(users.some(u=>u.email===email))return send(res,409,{error:"An account with this email already exists. Tap Login above and login with your password.",code:"ACCOUNT_EXISTS"});
  const user={id:newId("user"),name,email,phone,passwordHash:hashPassword(password),role:isEnvAdmin({email})?"admin":"student",createdAt:new Date().toISOString()};
  users.push(user);await writeCollection("users",users);
  const token=await createSession(user.id);
  send(res,201,{token,user:publicUser(user)});
});
