"use strict";
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const LS={token:"csir_token",user:"csir_user",results:"csir_results",custom:"csir_custom_tests"};
let seed={units:[],tests:[]}, serverTests=[], tests=[], exam=null, timerId=null, authMode="login";
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const store={get(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3600)}
async function api(path,opts={}){
  const token=localStorage.getItem(LS.token);
  const ctrl=new AbortController();const to=setTimeout(()=>ctrl.abort(),9000);
  try{
    const r=await fetch(path,{...opts,signal:ctrl.signal,headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{}),...(opts.headers||{})}});
    const data=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(data.error||("Request failed ("+r.status+")"));
    return data;
  }finally{clearTimeout(to)}
}

/* ---------- Navigation: only Home / Mock / Mini Mock / More ---------- */
function show(view,moreTarget){
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+view));
  $$(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.nav===view));
  if(view==="more"&&moreTarget)showMore(moreTarget);
  if(view==="more")renderResults();
  window.scrollTo({top:0,behavior:"smooth"});
  history.replaceState(null,"","#"+view);
}
function showMore(name){
  $$(".more-item").forEach(t=>t.classList.toggle("active",t.dataset.more===name));
  $$(".more-panel").forEach(p=>p.classList.toggle("active",p.id==="more-"+name));
  if(name==="results")renderResults();
  if(name==="admin")renderAdmin();
}
document.addEventListener("click",e=>{
  const nav=e.target.closest("[data-nav]");if(nav){show(nav.dataset.nav,nav.dataset.moreTarget);return}
  const tab=e.target.closest("[data-more]");if(tab){showMore(tab.dataset.more);return}
  const start=e.target.closest("[data-start]");if(start)startExam(start.dataset.start);
});

/* ---------- Data loading: seed fallback + server tests ---------- */
async function loadData(){
  try{seed=await (await fetch("data/tests.json")).json()}catch{seed={units:[],tests:[]}}
  try{const d=await api("/api/tests");serverTests=d.tests||[]}
  catch(e){serverTests=[];$("#auth-status").textContent="Server storage is not connected yet ("+e.message+"). Seed mock tests are available read-only; results will be saved on this device."}
  mergeTests();renderUnits();renderTests();updateAuthUI();
  const q=seed.tests.reduce((n,t)=>n+t.questions.length,0);
  $("#stat-tests").textContent=seed.tests.length;$("#stat-questions").textContent=q;
}
function mergeTests(){
  const byId=new Map();
  [...seed.tests,...serverTests].forEach(t=>byId.set(t.id,t));
  tests=[...byId.values()].filter(t=>!t.deleted);
}
function renderUnits(){
  const html=seed.units.map(u=>`
    <article class="unit-card"><span class="unit-no">UNIT ${u.unit}</span>
    <h3>${esc(u.title)}</h3>
    <ul>${u.topics.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>
    <button class="btn ghost" data-start="mini-${u.unit}">Start Mini Mock ${u.unit}</button></article>`).join("");
  $("#units-grid").innerHTML=html;
  const mg=$("#more-units-grid");if(mg)mg.innerHTML=html;
}
function testCard(t){
  const mins=t.durationMinutes||Math.max(5,t.questions.length*2);
  return `<article class="test-card">
    <span class="test-badge ${t.type==="mini"?"mini":""}">${t.type==="mini"?"Mini Mock · Unit "+esc(t.unit??"—"):"Full Mock"}</span>
    <h3>${esc(t.title)}</h3><p>${esc(t.description||"Previous-year-pattern practice with explanations.")}</p>
    <div class="test-meta"><span>${t.questions.length} questions</span><span>⏱ ${mins} min</span><span>+${t.marksPerQuestion??2} / −${t.negativeMarking??0.5}</span><span>${t.questions.length*(t.marksPerQuestion??2)} marks</span></div>
    <button class="btn primary" data-start="${esc(t.id)}">Start Test</button></article>`;
}
function renderTests(){
  const full=tests.filter(t=>t.type!=="mini"),mini=tests.filter(t=>t.type==="mini");
  $("#full-tests").innerHTML=full.length?full.map(testCard).join(""):'<p class="muted">No mock tests available.</p>';
  $("#mini-tests").innerHTML=mini.length?mini.map(testCard).join(""):'<p class="muted">No mini mocks available.</p>';
}

/* ---------- Exam engine ---------- */
async function startExam(id){
  const test=tests.find(t=>t.id===id);
  if(!test){toast("Test not found.");return}
  exam={test,idx:0,answers:Array(test.questions.length).fill(null),marked:new Set(),
        seconds:(test.durationMinutes||test.questions.length*2)*60,attemptId:null,startedAt:Date.now()};
  show("exam");
  $("#exam-title").textContent=test.title;
  $("#exam-meta").textContent=`${test.questions.length} questions · +${test.marksPerQuestion??2} correct · −${test.negativeMarking??0.5} wrong · 0 unattempted`;
  renderQuestion();startTimer();
  if(localStorage.getItem(LS.token)){
    try{const d=await api("/api/start",{method:"POST",body:JSON.stringify({testId:test.id,title:test.title})});exam.attemptId=d.attemptId}
    catch{/* local attempt still works */}
  }
}
function startTimer(){
  clearInterval(timerId);paintTimer();
  timerId=setInterval(()=>{exam.seconds--;paintTimer();if(exam.seconds<=0){clearInterval(timerId);toast("Time is up — submitting your test.");submitExam(true)}},1000);
}
function paintTimer(){
  const s=Math.max(0,exam.seconds),el=$("#exam-timer");
  el.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
  el.classList.toggle("danger",s<=60);
}
function renderQuestion(){
  const t=exam.test,q=t.questions[exam.idx],n=t.questions.length;
  $("#exam-progress-bar").style.width=((exam.idx+1)/n*100)+"%";
  $("#exam-qmeta").textContent=`Question ${exam.idx+1} of ${n}${q.unit?" · Unit "+q.unit:""}${q.topic?" · "+q.topic:""} · +${q.marks??t.marksPerQuestion??2} / −${q.negative??t.negativeMarking??0.5}`;
  $("#exam-question").textContent=q.question;
  $("#exam-options").innerHTML=q.options.map((o,i)=>`
    <button type="button" class="option ${exam.answers[exam.idx]===i?"selected":""}" data-opt="${i}">
    <span class="letter">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("");
  $$("#exam-options .option").forEach(b=>b.onclick=()=>{exam.answers[exam.idx]=+b.dataset.opt;renderQuestion()});
  $("#exam-mark").textContent=exam.marked.has(exam.idx)?"Unmark review":"Mark for review";
  $("#exam-prev").disabled=exam.idx===0;
  $("#exam-next").textContent=exam.idx===n-1?"Save & Review Palette":"Save & Next →";
  $("#exam-palette").innerHTML=t.questions.map((_,i)=>`
    <button type="button" data-q="${i}" class="${exam.answers[i]!==null?"answered":""} ${exam.marked.has(i)?"marked":""} ${i===exam.idx?"current":""}">${i+1}</button>`).join("");
  $$("#exam-palette button").forEach(b=>b.onclick=()=>{exam.idx=+b.dataset.q;renderQuestion()});
  const done=exam.answers.filter(a=>a!==null).length;
  $("#exam-summary").textContent=`Answered ${done} · Marked ${exam.marked.size} · Remaining ${n-done}`;
}
$("#exam-prev").onclick=()=>{if(exam.idx>0){exam.idx--;renderQuestion()}};
$("#exam-next").onclick=()=>{if(exam.idx<exam.test.questions.length-1){exam.idx++;renderQuestion()}else toast("Use the palette to review, then Submit Test.")};
$("#exam-clear").onclick=()=>{exam.answers[exam.idx]=null;renderQuestion()};
$("#exam-mark").onclick=()=>{exam.marked.has(exam.idx)?exam.marked.delete(exam.idx):exam.marked.add(exam.idx);renderQuestion()};
$("#exam-quit").onclick=()=>{if(confirm("Quit this test without submitting?")){clearInterval(timerId);exam=null;show("mock")}};
$("#exam-submit").onclick=()=>{
  const left=exam.answers.filter(a=>a===null).length;
  if(left&&!confirm(left+" question(s) unattempted. Submit anyway?"))return;
  submitExam(false);
};
async function submitExam(auto){
  clearInterval(timerId);
  const t=exam.test;let score=0,correct=0,wrong=0,skipped=0;
  const review=t.questions.map((q,i)=>{
    const chosen=exam.answers[i],marks=q.marks??t.marksPerQuestion??2,neg=q.negative??t.negativeMarking??0.5;
    let delta=0,verdict="skipped";
    if(chosen===null)skipped++;
    else if(chosen===q.answer){correct++;delta=marks;verdict="correct"}
    else{wrong++;delta=-neg;verdict="wrong"}
    score+=delta;
    return {...q,chosen,delta,verdict};
  });
  score=Math.round(score*100)/100;
  const max=t.questions.reduce((n,q)=>n+(q.marks??t.marksPerQuestion??2),0);
  const result={id:"r-"+Date.now(),testId:t.id,title:t.title,type:t.type,score,max,correct,wrong,skipped,
    total:t.questions.length,answers:exam.answers,review,autoSubmitted:!!auto,
    timeTakenSeconds:Math.round((Date.now()-exam.startedAt)/1000),submittedAt:new Date().toISOString()};
  const local=store.get(LS.results,[]);local.unshift(result);store.set(LS.results,local.slice(0,100));
  if(localStorage.getItem(LS.token)){
    try{await api("/api/submit",{method:"POST",body:JSON.stringify({attemptId:exam.attemptId,testId:t.id,title:t.title,answers:exam.answers,score,max,correct,wrong,skipped,total:t.questions.length,review:review.map(r=>({id:r.id,question:r.question,options:r.options,answer:r.answer,chosen:r.chosen,explanation:r.explanation,verdict:r.verdict,delta:r.delta}))})})}
    catch(e){toast("Saved on this device. Server save failed: "+e.message)}
  }
  renderResult(result);exam=null;show("result");
}
function renderResult(r){
  $("#result-title").textContent=r.title;
  $("#result-score").textContent=r.score;
  $("#result-max").textContent="out of "+r.max+" marks";
  $("#result-ring").style.setProperty("--pct",Math.max(0,Math.min(100,r.max?r.score/r.max*100:0)));
  $("#result-stats").innerHTML=`
    <div><strong>${r.correct}</strong><span>Correct</span></div>
    <div><strong>${r.wrong}</strong><span>Wrong</span></div>
    <div><strong>${r.skipped}</strong><span>Skipped</span></div>
    <div><strong>${r.total?Math.round(r.correct/r.total*100):0}%</strong><span>Accuracy</span></div>`;
  $("#result-again").onclick=()=>startExam(r.testId);
  $("#result-review").innerHTML=r.review.map((q,i)=>`
    <article class="card review-card ${q.verdict}">
      <p class="verdict ${q.verdict==="correct"?"ok":q.verdict==="wrong"?"bad":"skip"}">
        Q${i+1} · ${q.verdict==="correct"?"✓ Correct":q.verdict==="wrong"?"✗ Wrong":"— Skipped"} · ${q.delta>0?"+":""}${q.delta} marks${q.topic?" · "+esc(q.topic):""}</p>
      <h3>${esc(q.question)}</h3>
      <ol type="A">${q.options.map((o,j)=>`<li class="${j===q.answer?"right":j===q.chosen?"chosen-wrong":""}">${esc(o)}${j===q.answer?" ✓":""}${j===q.chosen&&j!==q.answer?" (your answer)":""}</li>`).join("")}</ol>
      <p><strong>Explanation:</strong> ${esc(q.explanation||"")}</p>
    </article>`).join("");
}

/* ---------- My Results ---------- */
async function renderResults(){
  let rows=store.get(LS.results,[]);
  if(localStorage.getItem(LS.token)){
    try{const d=await api("/api/results");if(Array.isArray(d.results)&&d.results.length){
      const ids=new Set(rows.map(r=>r.id));
      rows=[...rows,...d.results.filter(r=>!ids.has(r.id))].sort((a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt)));
    }}catch{/* local results still shown */}
  }
  $("#results-list").innerHTML=rows.length?rows.map(r=>`
    <div class="result-row"><div><strong>${esc(r.title)}</strong><br>
    <span class="muted">${new Date(r.submittedAt).toLocaleString()} · ${r.correct} correct · ${r.wrong} wrong · ${r.skipped} skipped</span></div>
    <span class="score-pill">${r.score} / ${r.max}</span></div>`).join("")
    :'<p class="muted">No attempts yet. Start a mock test to see your first result.</p>';
}

/* ---------- Account: Login + Register on one screen ---------- */
function setAuthMode(mode){
  authMode=mode;
  $("#tab-login").classList.toggle("active",mode==="login");
  $("#tab-register").classList.toggle("active",mode==="register");
  $("#field-name").hidden=mode!=="register";
  $("#auth-submit").textContent=mode==="register"?"Create Account":"Login";
  $("#auth-form").password.autocomplete=mode==="register"?"new-password":"current-password";
  $("#auth-msg").textContent="";
}
$("#tab-login").onclick=()=>setAuthMode("login");
$("#tab-register").onclick=()=>setAuthMode("register");
function updateAuthUI(){
  const user=store.get(LS.user,null),signed=!!(user&&localStorage.getItem(LS.token));
  $("#auth-form").hidden=signed;$(".auth-toggle").hidden=signed;$("#account-box").hidden=!signed;
  $("#admin-group").hidden=!(signed&&user.role==="admin");
  const pname=signed?(user.name||"Student"):"Guest Student";
  $("#profile-name").textContent=pname;
  $("#profile-email").textContent=signed?(user.email||""):"Login to save your results to your account";
  $("#profile-avatar").textContent=pname.trim().charAt(0).toUpperCase()||"G";
  $("#profile-role").hidden=!(signed&&user.role==="admin");
  $("#profile-action").textContent=signed?"My Account":"Login / Register";
  if(signed){$("#account-name").textContent=(user.name||"Student")+(user.role==="admin"?" · Admin":"");$("#account-email").textContent=user.email||"";
    $("#auth-status").textContent="You are signed in. Attempts and results are saved to your account."}
  else if(!$("#auth-status").textContent.includes("not connected"))
    $("#auth-status").textContent="You can attempt every mock without an account. Register or login here to save results to your account.";
}
$("#auth-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const f=new FormData(e.target),msg=$("#auth-msg");
  const payload={name:String(f.get("name")||"").trim(),email:String(f.get("email")||"").trim(),password:String(f.get("password")||"")};
  if(authMode==="register"&&!payload.name){msg.className="form-msg err";msg.textContent="Please enter your full name.";return}
  msg.className="form-msg";msg.textContent=authMode==="register"?"Creating your account…":"Logging in…";
  try{
    const d=await api(authMode==="register"?"/api/register":"/api/login",{method:"POST",body:JSON.stringify(payload)});
    localStorage.setItem(LS.token,d.token);store.set(LS.user,d.user);
    msg.className="form-msg ok";msg.textContent="Welcome, "+(d.user.name||"Student")+"!";
    try{const me=await api("/api/me");if(me.user){store.set(LS.user,me.user);d.user=me.user}}catch{}
    updateAuthUI();toast(d.user.role==="admin"?"Signed in as Admin. Admin Panel is in More.":"Signed in successfully.");
  }catch(err){msg.className="form-msg err";msg.textContent=err.message}
});
$("#logout-btn").onclick=()=>{localStorage.removeItem(LS.token);localStorage.removeItem(LS.user);updateAuthUI();showMore("account");toast("Logged out.")};

/* ---------- Question block parser (Admin Panel only) ---------- */
function parseQuestions(text){
  return text.trim().split(/\n\s*\n/).map((block,i)=>{
    const lines=block.split("\n").map(s=>s.trim()).filter(Boolean);
    if(lines.length<7)throw new Error("Question "+(i+1)+" needs 7 lines: question, 4 options, correct number, explanation.");
    const ans=parseInt(lines[5],10);
    if(!(ans>=1&&ans<=4))throw new Error("Question "+(i+1)+": correct option must be 1–4.");
    return {id:"custom-q"+Date.now()+"-"+i,unit:null,topic:"Custom",question:lines[0],
      options:lines.slice(1,5),answer:ans-1,explanation:lines.slice(6).join(" "),marks:2,negative:0.5};
  });
}


/* ---------- Admin Panel (role: admin only): dashboard, users, results, tests ---------- */
const isAdmin=()=>{const u=store.get(LS.user,null);return !!(u&&u.role==="admin"&&localStorage.getItem(LS.token))};
let adminEditing=null, adminData={users:[],results:[],overview:null};
function serializeQuestions(t){
  return t.questions.map(q=>[q.question,...q.options,String(q.answer+1),q.explanation||""].join("\n")).join("\n\n");
}
const fmtDate=s=>s?new Date(s).toLocaleString():"—";
const pctOf=x=>x.max?Math.round(x.score/x.max*1000)/10:0;
function showAdminTab(name){
  $$(".admin-tab").forEach(t=>t.classList.toggle("active",t.dataset.adminTab===name));
  $$(".admin-pane").forEach(p=>p.classList.toggle("active",p.id==="admin-pane-"+name));
}
document.addEventListener("click",e=>{
  const tab=e.target.closest("[data-admin-tab]");if(tab)showAdminTab(tab.dataset.adminTab);
});
async function renderAdmin(){
  if(!isAdmin()){$("#admin-summary").textContent="Admin access only. Login with an admin account.";return}
  try{
    const [ov,u,r]=await Promise.all([api("/api/admin-overview"),api("/api/admin-users"),api("/api/admin-results")]);
    adminData={overview:ov,users:u.users,results:r.results};
    const s=ov.stats;
    $("#admin-summary").textContent=`${tests.length} mock tests · ${s.totalUsers} registered users · ${s.submittedAttempts} submitted attempts. Sab kuch yahin se dekho aur manage karo.`;
    const cards=[["👥 Total Users",s.totalUsers],["🎓 Students",s.students],["🛡️ Admins",s.admins],
      ["🆕 New (7 days)",s.newUsers7d],["🏆 Submitted Attempts",s.submittedAttempts],
      ["📈 Attempts (7 days)",s.attempts7d],["▶️ Started, not submitted",s.startedAttempts],
      ["⭐ Active Students",s.activeStudents],["📊 Average Score",s.avgPercent+"%"],
      ["📝 Server Tests",s.serverTests]];
    $("#admin-stats").innerHTML=cards.map(c=>`<div class="admin-stat"><strong>${esc(c[1])}</strong><span>${esc(c[0])}</span></div>`).join("");
    const maxDay=Math.max(1,...ov.dailyAttempts.map(d=>d.count));
    $("#admin-daily").innerHTML=ov.dailyAttempts.map(d=>`
      <div class="admin-bar-row"><span>${esc(d.date.slice(5))}</span>
      <div class="admin-bar"><i style="width:${d.count/maxDay*100}%"></i></div><strong>${d.count}</strong></div>`).join("");
    $("#admin-top-tests").innerHTML=ov.topTests.length?ov.topTests.map(t=>`
      <div class="result-row"><div><strong>${esc(t.title)}</strong><br><span class="muted">${t.attempts} attempt(s) · average ${t.avgPercent}%</span></div></div>`).join("")
      :'<p class="muted">No attempts yet.</p>';
    $("#admin-recent-results").innerHTML=ov.recentResults.length?ov.recentResults.map(resultRow).join(""):'<p class="muted">No results yet.</p>';
    $("#admin-recent-users").innerHTML=ov.recentUsers.map(x=>`
      <div class="result-row"><div><strong>${esc(x.name)}</strong> ${x.role==="admin"?'<span class="role-pill">Admin</span>':""}<br>
      <span class="muted">${esc(x.email)} · joined ${fmtDate(x.createdAt)}</span></div>
      <button class="btn ghost small" type="button" data-admin-user="${esc(x.id)}">View</button></div>`).join("")||'<p class="muted">No users yet.</p>';
    renderAdminUsers();renderAdminResults();renderAdminTests();
    const sel=$("#admin-result-test"),cur=sel.value;
    sel.innerHTML='<option value="">All tests</option>'+tests.map(t=>`<option value="${esc(t.id)}">${esc(t.title)}</option>`).join("");
    sel.value=cur;
  }catch(e){$("#admin-summary").textContent="Admin data load failed: "+e.message}
}
function resultRow(x){
  return `<div class="result-row"><div><strong>${esc(x.title)}</strong><br>
    <span class="muted">${esc(x.userName)} · ${esc(x.userEmail)} · ${fmtDate(x.submittedAt)} · ${x.correct} correct · ${x.wrong} wrong · ${x.skipped} skipped · ${x.percent??pctOf(x)}%</span></div>
    <span class="score-pill">${x.score} / ${x.max}</span>
    <button class="btn ghost small" type="button" data-admin-result="${esc(x.id)}">Answer Review</button></div>`;
}
function renderAdminUsers(){
  const q=($("#admin-user-search").value||"").toLowerCase(),role=$("#admin-user-role").value;
  const rows=adminData.users.filter(x=>(!q||(x.name+" "+x.email).toLowerCase().includes(q))&&(!role||x.role===role));
  $("#admin-users-list").innerHTML=rows.length?rows.map(x=>`
    <div class="result-row"><div><strong>${esc(x.name)}</strong> ${x.role==="admin"?'<span class="role-pill">Admin</span>':""}<br>
    <span class="muted">${esc(x.email)} · ${x.attempts} submitted · ${x.started??0} started · avg ${x.avgPercent==null?"—":x.avgPercent+"%"} · best ${x.bestPercent==null?"—":x.bestPercent+"%"} · accuracy ${x.accuracy==null?"—":x.accuracy+"%"}<br>
    Joined ${fmtDate(x.createdAt)}${x.lastAttemptAt?" · last attempt "+fmtDate(x.lastAttemptAt):""}</span></div>
    <div class="admin-row-actions">
      <button class="btn ghost small" type="button" data-admin-user="${esc(x.id)}">View Detail</button>
      ${x.envAdmin?'<span class="muted small">Permanent admin</span>':
        x.role==="admin"
          ?`<button class="btn ghost small" type="button" data-admin-role="${esc(x.id)}" data-role="student">Remove Admin</button>`
          :`<button class="btn ghost small" type="button" data-admin-role="${esc(x.id)}" data-role="admin">Make Admin</button>`}
    </div></div>`).join("")
    :'<p class="muted">No users match your search.</p>';
}
function renderAdminResults(){
  const q=($("#admin-result-search").value||"").toLowerCase(),tid=$("#admin-result-test").value,sort=$("#admin-result-sort").value;
  let rows=adminData.results.filter(x=>(!tid||x.testId===tid)&&(!q||(x.userName+" "+x.userEmail+" "+x.title).toLowerCase().includes(q)));
  const sorters={new:(a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt)),
    old:(a,b)=>String(a.submittedAt).localeCompare(String(b.submittedAt)),
    high:(a,b)=>(b.percent??pctOf(b))-(a.percent??pctOf(a)),low:(a,b)=>(a.percent??pctOf(a))-(b.percent??pctOf(b))};
  rows.sort(sorters[sort]||sorters.new);
  $("#admin-results-count").textContent=rows.length+" result(s) dikh rahe hain · kul "+adminData.results.length;
  $("#admin-results-list").innerHTML=rows.length?rows.slice(0,200).map(resultRow).join(""):'<p class="muted">No results match this filter.</p>';
}
function renderAdminTests(){
  $("#admin-tests-list").innerHTML=tests.map(t=>`
    <div class="result-row"><div><strong>${esc(t.title)}</strong><br>
    <span class="muted">${t.type==="mini"?"Mini Mock · Unit "+esc(t.unit??"—"):"Full Mock"} · ${t.questions.length} questions · ${t.durationMinutes||"—"} min · id: ${esc(t.id)}</span></div>
    <div class="admin-row-actions">
      <button class="btn ghost small" type="button" data-admin-edit="${esc(t.id)}">Edit</button>
      <button class="btn danger small" type="button" data-admin-delete="${esc(t.id)}">Delete</button>
    </div></div>`).join("")||'<p class="muted">No tests.</p>';
}
async function showAdminUser(id){
  showAdminTab("users");
  const box=$("#admin-user-detail");box.innerHTML='<p class="muted">Loading user detail…</p>';
  try{
    const d=await api("/api/admin-users?id="+encodeURIComponent(id)),u=d.user;
    box.innerHTML=`<div class="admin-detail">
      <h4 class="admin-h">${esc(u.name)} ${u.role==="admin"?'<span class="role-pill">Admin</span>':""}</h4>
      <p class="muted">${esc(u.email)} · joined ${fmtDate(u.createdAt)} · ${u.attempts} submitted · avg ${u.avgPercent==null?"—":u.avgPercent+"%"} · best ${u.bestPercent==null?"—":u.bestPercent+"%"} · accuracy ${u.accuracy==null?"—":u.accuracy+"%"}</p>
      <h4 class="admin-h">Is user ke saare attempts</h4>
      ${d.attempts.length?d.attempts.map(a=>a.status==="submitted"
        ?resultRow({...a,userName:u.name,userEmail:u.email})
        :`<div class="result-row"><div><strong>${esc(a.title)}</strong><br><span class="muted">Started ${fmtDate(a.startedAt)} · submit nahi kiya</span></div></div>`).join("")
        :'<p class="muted">Is user ne abhi koi test nahi diya.</p>'}
    </div>`;
    box.scrollIntoView({behavior:"smooth"});
  }catch(e){box.innerHTML='<p class="form-msg err">'+esc(e.message)+"</p>"}
}
async function showAdminResult(id){
  const box=$("#admin-result-detail");box.innerHTML='<p class="muted">Loading answer review…</p>';
  try{
    const d=await api("/api/admin-results?id="+encodeURIComponent(id)),x=d.result;
    box.innerHTML=`<div class="admin-detail">
      <h4 class="admin-h">${esc(x.title)} — ${esc(x.userName)}</h4>
      <p class="muted">${esc(x.userEmail)} · ${fmtDate(x.submittedAt)} · score ${x.score}/${x.max} (${x.percent}%) · ${x.correct} correct · ${x.wrong} wrong · ${x.skipped} skipped</p>
      ${(x.review||[]).map((q,i)=>`
        <article class="card review-card ${q.verdict}">
          <p class="verdict ${q.verdict==="correct"?"ok":q.verdict==="wrong"?"bad":"skip"}">Q${i+1} · ${q.verdict} · ${q.delta>0?"+":""}${q.delta} marks</p>
          <h3>${esc(q.question)}</h3>
          <ol type="A">${q.options.map((o,j)=>`<li class="${j===q.answer?"right":j===q.chosen?"chosen-wrong":""}">${esc(o)}${j===q.answer?" ✓":""}${j===q.chosen&&j!==q.answer?" (student ka answer)":""}</li>`).join("")}</ol>
          <p><strong>Explanation:</strong> ${esc(q.explanation||"")}</p>
        </article>`).join("")||'<p class="muted">Answer review saved nahi hai is attempt me.</p>'}
    </div>`;
    box.scrollIntoView({behavior:"smooth"});
  }catch(e){box.innerHTML='<p class="form-msg err">'+esc(e.message)+"</p>"}
}
function openAdminForm(t){
  adminEditing=t||null;
  const f=$("#admin-test-form");f.hidden=false;
  $("#admin-form-title").textContent=t?"Edit Test — "+t.title:"New Mock Test";
  f.id.value=t?t.id:"";f.title.value=t?t.title:"";f.description.value=t?(t.description||""):"";
  f.type.value=t?t.type:"full";f.unit.value=t&&t.unit!=null?t.unit:"";
  f.duration.value=t?(t.durationMinutes||15):15;
  f.questions.value=t?serializeQuestions(t):"";
  $("#admin-msg").textContent="";
  f.scrollIntoView({behavior:"smooth"});
}
$("#admin-new-test").onclick=()=>openAdminForm(null);
$("#admin-refresh").onclick=()=>renderAdmin();
$("#admin-cancel").onclick=()=>{$("#admin-test-form").hidden=true;adminEditing=null};
["admin-user-search","admin-user-role"].forEach(id=>$("#"+id).addEventListener("input",renderAdminUsers));
["admin-result-search","admin-result-test","admin-result-sort"].forEach(id=>$("#"+id).addEventListener("input",renderAdminResults));
document.addEventListener("click",async e=>{
  const uv=e.target.closest("[data-admin-user]");if(uv){showAdminUser(uv.dataset.adminUser);return}
  const rv=e.target.closest("[data-admin-result]");if(rv){showAdminTab("results");showAdminResult(rv.dataset.adminResult);return}
  const ed=e.target.closest("[data-admin-edit]");
  if(ed){const t=tests.find(x=>x.id===ed.dataset.adminEdit);if(t)openAdminForm(t);return}
  const del=e.target.closest("[data-admin-delete]");
  if(del){
    const t=tests.find(x=>x.id===del.dataset.adminDelete);
    if(!confirm("Delete test \""+(t?t.title:del.dataset.adminDelete)+"\" for everyone?"))return;
    try{await api("/api/admin-tests",{method:"DELETE",body:JSON.stringify({id:del.dataset.adminDelete})});
      serverTests=serverTests.filter(x=>x.id!==del.dataset.adminDelete);
      serverTests.push({id:del.dataset.adminDelete,deleted:true,questions:[]});
      mergeTests();renderTests();renderAdmin();toast("Test deleted.");
    }catch(err){toast("Delete failed: "+err.message)}
    return;
  }
  const role=e.target.closest("[data-admin-role]");
  if(role){
    try{await api("/api/admin-users",{method:"POST",body:JSON.stringify({userId:role.dataset.adminRole,role:role.dataset.role})});
      toast(role.dataset.role==="admin"?"User promoted to Admin.":"Admin access removed.");renderAdmin();
    }catch(err){toast(err.message)}
  }
});
$("#admin-test-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const f=new FormData(e.target),msg=$("#admin-msg");
  try{
    let questions=parseQuestions(String(f.get("questions")||""));
    if(adminEditing)questions=questions.map((q,i)=>{const o=adminEditing.questions[i];
      return o?{...q,id:o.id,unit:o.unit,topic:o.topic,marks:o.marks??2,negative:o.negative??0.5,...(o.pattern?{pattern:o.pattern}:{})}:q});
    const payload={id:String(f.get("id")||""),title:String(f.get("title")).trim(),
      description:String(f.get("description")||"").trim(),type:String(f.get("type")),
      unit:f.get("unit")===""?null:+f.get("unit"),durationMinutes:+f.get("duration")||15,questions};
    const d=payload.id
      ?await api("/api/admin-tests",{method:"PUT",body:JSON.stringify(payload)})
      :await api("/api/admin-tests",{method:"POST",body:JSON.stringify(payload)});
    serverTests=[d.test,...serverTests.filter(x=>x.id!==d.test.id)];
    mergeTests();renderTests();
    msg.className="form-msg ok";msg.textContent="Test saved and updated for everyone.";
    toast("Test updated.");$("#admin-test-form").hidden=true;adminEditing=null;renderAdmin();
  }catch(err){msg.className="form-msg err";msg.textContent=err.message}
});

/* ---------- Boot ---------- */
loadData().then(async()=>{
  if(localStorage.getItem(LS.token)){try{const me=await api("/api/me");if(me.user){store.set(LS.user,me.user);updateAuthUI()}}catch{}}
  const h=location.hash.replace("#","");
  if(["home","mock","mini","more"].includes(h))show(h);
});
