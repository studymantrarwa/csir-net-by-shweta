"use strict";
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const ADMIN_ROUTE=location.pathname.replace(/\/+$/,"")==="/admin"; /* alag Admin Panel page: /admin */
const LS={token:"csir_token",user:"csir_user",results:"csir_results",progress:"csir_exam_progress",bookmarks:"csir_bookmarks",daily:"csir_daily"};
let seed={units:[],tests:[]}, grandTests=[], serverTests=[], tests=[], exam=null, timerId=null, authMode="login", pendingTest=null;
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const store={get(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),4200)}
async function api(path,opts={},timeoutMs=15000){
  const token=localStorage.getItem(LS.token);
  const ctrl=new AbortController();const to=setTimeout(()=>ctrl.abort(),timeoutMs);
  try{
    const r=await fetch(path,{...opts,signal:ctrl.signal,headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{}),...(opts.headers||{})}});
    const data=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(data.error||("Request failed ("+r.status+")"));
    return data;
  }catch(e){if(e.name==="AbortError")throw new Error("The server is slow — please try again.");throw e}
  finally{clearTimeout(to)}
}
window.addEventListener("offline",()=>{$("#offline-banner").hidden=false});
window.addEventListener("online",()=>{$("#offline-banner").hidden=true;toast("Internet connection restored.")});
if(!navigator.onLine)$("#offline-banner").hidden=false;

/* ---------- Navigation: 4 main tabs + FULL-PAGE More sub-pages ---------- */
const MORE_PAGES=["account","results","leaderboard","daily","bookmarks","syllabus","lab","guide","info","admin","privacy"];
let currentView="home", currentMore=null;
function setHash(h,push){if(ADMIN_ROUTE)return;try{history[push?"pushState":"replaceState"](null,"",h)}catch{}}
function setExamChrome(on){document.body.classList.toggle("exam-active",!!on);const b=$("#exam-submit-bar");if(b)b.hidden=!on}
function show(view,moreTarget,push=true){
  setExamChrome(false);
  currentView=view;
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+view));
  $$(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.nav===view||(view==="more"&&b.dataset.nav==="more")));
  if(view==="more"){
    if(moreTarget&&MORE_PAGES.includes(moreTarget))openMorePage(moreTarget,false);
    else closeMorePage(false);
    refreshRole();
  }
  window.scrollTo({top:0});
  setHash(view==="more"&&currentMore?"#more/"+currentMore:"#"+view,push);
}
/* More item tap = pura page badal jata hai, menu gayab, sirf wahi page + Back */
function openMorePage(name,push=true){
  currentMore=name;currentView="more";
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-more"));
  $$(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.nav==="more"));
  $("#more-menu-wrap").hidden=true;
  $$(".more-panel").forEach(p=>p.classList.toggle("active",p.id==="more-"+name));
  $$(".more-item").forEach(t=>t.classList.toggle("active",t.dataset.more===name));
  window.scrollTo({top:0});
  setHash("#more/"+name,push);
  if(name==="results")renderResults();
  if(name==="leaderboard")renderLeaderboard();
  if(name==="daily")renderDaily();
  if(name==="bookmarks")renderBookmarks();
  if(name==="admin")renderAdmin();
}
function closeMorePage(push=true){
  currentMore=null;
  $("#more-menu-wrap").hidden=false;
  $$(".more-panel").forEach(p=>p.classList.remove("active"));
  window.scrollTo({top:0});
  if(push)setHash("#more",true);
}
function routeFromHash(){
  if(ADMIN_ROUTE){applyAdminGate();return}
  const h=location.hash.replace("#","");
  if(h.startsWith("more/")){const p=h.slice(5);if(MORE_PAGES.includes(p)){openMorePage(p,false);return}}
  if(["home","mock","mini","more"].includes(h))show(h,null,false);
}
window.addEventListener("popstate",routeFromHash);
document.addEventListener("click",e=>{
  const back=e.target.closest("[data-back-more]");if(back){closeMorePage();return}
  const nav=e.target.closest("[data-nav]");if(nav){
    if(nav.dataset.mockFilter!==undefined){const f=$("#mock-filter");if(f)f.value=nav.dataset.mockFilter;renderTests()}
    show(nav.dataset.nav,nav.dataset.moreTarget);return}
  const tab=e.target.closest("[data-more]");if(tab){openMorePage(tab.dataset.more);return}
  const start=e.target.closest("[data-start]");if(start)openInstructions(start.dataset.start);
});

/* ---------- Data loading ---------- */
async function loadData(){
  const [seedR,grandR,serverR]=await Promise.allSettled([
    fetch("data/tests.json").then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}),
    Promise.all([
      fetch("data/grand-mocks.json").then(r=>r.ok?r.json():[]).catch(()=>[]),
      fetch("data/grand-mock-3.json").then(r=>r.ok?r.json():null).catch(()=>null),
      fetch("data/new-mocks-10.json").then(r=>r.ok?r.json():[]).catch(()=>[]),
      fetch("data/mini-mocks-set2.json?v=20261230g").then(r=>r.ok?r.json():[]).catch(()=>[]),
      fetch("data/long-pyq.json").then(r=>r.ok?r.json():[]).catch(()=>[]),
    ]).then(([g,g3,full,mini2,longPyq])=>[...(Array.isArray(g)?g:(g.tests||[])),...(g3?[g3]:[]),...(Array.isArray(full)?full:[]),...(Array.isArray(mini2)?mini2:[]),...(Array.isArray(longPyq)?longPyq:[])]),
    api("/api/tests",{},20000),
  ]);
  if(seedR.status==="fulfilled")seed=seedR.value;
  else{$("#full-tests").innerHTML='<p class="muted">Tests could not be loaded. <button class="btn ghost small" onclick="location.reload()">↻ Try Again</button></p>'}
  grandTests=grandR.status==="fulfilled"?(Array.isArray(grandR.value)?grandR.value:(grandR.value.tests||[])):[];
  if(serverR.status==="fulfilled")serverTests=serverR.value.tests||[];
  else{$("#auth-status").textContent="Could not connect to the server. Results will be saved on this device."}
  mergeTests();renderUnits();renderTests();updateAuthUI();
  const full=tests.filter(t=>t.type!=="mini"),mini=tests.filter(t=>t.type==="mini");
  $("#stat-tests").textContent=tests.length;
  $("#stat-questions").textContent=tests.reduce((n,t)=>n+t.questions.length,0).toLocaleString("en-IN");
  renderHomeExtras();
}
function categoryOf(t){
  if(t.category)return t.category;
  if(t.long)return "long"; if(t.pyq)return "pyq";
  if(t.grand)return "grand"; if(t.type==="mini")return "mini"; return "practice";
}
const CATEGORY_ORDER={long:0,pyq:1,grand:2,practice:3,mini:4};
const CATEGORY_LABEL={long:"Long Tests",pyq:"PYQ Full Papers — Session-wise",grand:"Grand Mock — Real Pattern",practice:"Practice Full Mocks",mini:"Mini Mocks"};
function mergeTests(){
  const byId=new Map();
  [...seed.tests,...grandTests,...serverTests].forEach(t=>byId.set(t.id,t)); /* server override/tombstone sabse upar */
  tests=[...byId.values()].filter(t=>!t.deleted&&Array.isArray(t.questions)&&t.questions.length);
  tests.sort((a,b)=>((CATEGORY_ORDER[categoryOf(a)]??9)-(CATEGORY_ORDER[categoryOf(b)]??9))
    ||((a.unit??99)-(b.unit??99))
    ||String(a.title).localeCompare(String(b.title),undefined,{numeric:true}));
}
function renderUnits(){
  const html=seed.units.map(u=>`
    <article class="unit-card"><span class="unit-no">UNIT ${u.unit}</span>
    <h3>${esc(u.title)}</h3>
    <ul>${(u.topics||[]).map(t=>`<li>${esc(t)}</li>`).join("")}</ul>
    <button class="btn ghost" data-start="mini-${u.unit}">Start Mini Mock ${u.unit}</button></article>`).join("");
  const ug=$("#units-grid");if(ug)ug.innerHTML=html||'<p class="muted">Syllabus could not be loaded.</p>';
  const mg=$("#more-units-grid");if(mg)mg.innerHTML=html;
}
function bestScore(id){
  const rows=store.get(LS.results,[]).filter(r=>r.testId===id);
  if(!rows.length)return null;
  return rows.reduce((b,r)=>(r.max&&r.score/r.max>(b.score/b.max||-9)?r:b),rows[0]);
}
function testCard(t){
  const mins=t.durationMinutes||Math.max(5,t.questions.length*2);
  const max=t.maxMarks||t.questions.reduce((n,q)=>n+(q.marks??t.marksPerQuestion??2),0);
  const best=bestScore(t.id);
  const cat=categoryOf(t);
  const badge=cat==="long"?"Long Test · Full Pattern":cat==="pyq"?"PYQ Full Paper · Session Pattern":cat==="grand"?"Grand Mock · Real CSIR Pattern":cat==="mini"?"Mini Mock · Unit "+esc(t.unit??"—"):"Practice Full Mock";
  return `<article class="test-card ${["grand","long","pyq"].includes(cat)?"grand-card":""} ${cat}-card">
    <span class="test-badge ${cat}">${badge}</span>
    <h3>${esc(t.title)}</h3>
    ${Array.isArray(t.sections)&&t.sections.length?`<div class="pattern-strip">${t.sections.map(s=>`<span>Part ${esc(s.key)} · ${s.total} (attempt ${s.attemptLimit})</span>`).join("")}</div>`:""}
    <div class="test-meta"><span>${t.questions.length} questions</span><span>⏱ ${mins>=60?Math.floor(mins/60)+"h"+(mins%60?" "+mins%60+"m":""):mins+" min"}</span><span>${max} marks</span>${Array.isArray(t.sections)&&t.sections.length?`<span>${t.sections.map(s=>`Part ${esc(s.key)} +${s.marks}/−${s.negative}`).join(" · ")}</span>`:`<span>+${t.marksPerQuestion??2} / −${t.negativeMarking??0.5}</span>`}${best?`<span class="done-pill">✓ Best: ${best.score}/${best.max}</span>`:""}</div>
    <button class="btn primary" data-start="${esc(t.id)}">${best?"Attempt Again":"Start Test"}</button></article>`;
}
function renderTests(){
  const q=($("#mock-search")?.value||"").toLowerCase(),f=$("#mock-filter")?.value||"";
  let full=tests.filter(t=>t.type!=="mini");
  if(["long","pyq","grand","practice"].includes(f))full=full.filter(t=>categoryOf(t)===f);
  if(f==="attempted")full=full.filter(t=>bestScore(t.id));
  if(f==="pending")full=full.filter(t=>!bestScore(t.id));
  if(q)full=full.filter(t=>(t.title+" "+(t.description||"")+" "+categoryOf(t)).toLowerCase().includes(q));
  if(!full.length)$("#full-tests").innerHTML='<p class="muted">No mock tests match this search/filter.</p>';
  else if(f&&["long","pyq","grand","practice"].includes(f))
    $("#full-tests").innerHTML=`<div class="tests-group"><div class="tests-group-head"><h3>${CATEGORY_LABEL[f]}</h3><span>${full.length} test</span></div><div class="tests-grid">${full.map(testCard).join("")}</div></div>`;
  else{
    $("#full-tests").innerHTML=["long","pyq","grand","practice"].map(cat=>{
      const rows=full.filter(t=>categoryOf(t)===cat);
      if(!rows.length)return "";
      return `<div class="tests-group"><div class="tests-group-head"><h3>${CATEGORY_LABEL[cat]}</h3><span>${rows.length} test</span></div><div class="tests-grid">${rows.map(testCard).join("")}</div></div>`;
    }).join("")||'<p class="muted">No mock tests match this search/filter.</p>';
  }
  const mq=($("#mini-search")?.value||"").toLowerCase();
  let mini=tests.filter(t=>t.type==="mini");
  if(mq)mini=mini.filter(t=>(t.title+" unit "+t.unit+" "+(t.description||"")).toLowerCase().includes(mq));
  $("#mini-tests").innerHTML=mini.length?mini.map(testCard).join(""):'<p class="muted">No mini mocks match this search.</p>';
}
document.addEventListener("input",e=>{if(["mock-search","mock-filter","mini-search"].includes(e.target.id))renderTests()});

/* ---------- Instructions page (real-exam style) ---------- */
function sectionsOf(t){
  if(Array.isArray(t.sections)&&t.sections.length)return t.sections;
  return null;
}
function openInstructions(id){
  const test=tests.find(t=>t.id===id);
  if(!test){toast("Test not found.");return}
  pendingTest=test;
  const secs=sectionsOf(test);
  const max=test.maxMarks||test.questions.reduce((n,q)=>n+(q.marks??test.marksPerQuestion??2),0);
  const saved=store.get(LS.progress,null);
  const canResume=saved&&saved.testId===test.id&&saved.seconds>0;
  $("#instr-body").innerHTML=`
    <h3>${esc(test.title)}</h3>
    ${secs?`<table class="pattern-table"><thead><tr><th>Part</th><th>Questions</th><th>To Attempt</th><th>Marks</th><th>Negative</th></tr></thead>
    <tbody>${secs.map(s=>`<tr><td><strong>Part ${esc(s.key)}</strong> — ${esc(s.title||"")}</td><td>${s.total}</td><td><strong>${s.attemptLimit}</strong></td><td>+${s.marks} each</td><td>−${s.negative}</td></tr>`).join("")}</tbody></table>
    <p><strong>Total: ${test.questions.length} questions · ${max} marks · ${test.durationMinutes} minutes</strong>${categoryOf(test)==="pyq"?" — a complete paper based on the session pattern (not the official PYQ paper).":" — exactly the real CSIR NET pattern."}</p>
    <ul>
      <li>Each Part has an attempt limit — you cannot answer more than the limit.</li>
      ${secs.some(s=>s.key==="A")?'<li>Part A = General Aptitude, Part B = Subject, Part C = Higher-order analytical (4 marks each).</li>':'<li>Part B style = core concepts (2 marks), Part C style = analytical/application (4 marks).</li>'}
      <li>Negative marking is 25% — avoid blind guessing.</li>
      <li>The test auto-submits when the timer ends. Progress is auto-saved.</li>
      <li><strong>The Submit button always stays visible at the bottom.</strong></li>
    </ul>`
    :`<p><strong>${test.questions.length} questions · ${max} marks · ${test.durationMinutes||test.questions.length*2} minutes · +${test.marksPerQuestion??2} correct · −${test.negativeMarking??0.5} wrong · 0 unattempted.</strong></p>
    <ul><li><strong>The Submit button always stays visible at the bottom.</strong></li>
    <li>The test auto-submits when the timer ends. Progress is auto-saved.</li></ul>`}
    ${localStorage.getItem(LS.token)?"":'<p class="muted">💡 Log in to save your result to your account.</p>'}
    <div class="admin-actions">
      ${canResume?`<button class="btn primary" id="instr-resume" type="button">▶ Resume Saved Attempt (${saved.answers.filter(a=>a!==null).length} answered)</button>`:""}
      <button class="btn ${canResume?"ghost":"primary"}" id="instr-start" type="button">${canResume?"Fresh Start":"✓ Start Test"}</button>
    </div>`;
  setExamChrome(false);
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-instructions"));
  window.scrollTo({top:0});
  $("#instr-start").onclick=()=>startExam(test.id,false);
  const r=$("#instr-resume");if(r)r.onclick=()=>startExam(test.id,true);
}
$("#instr-back").onclick=()=>show(pendingTest&&pendingTest.type==="mini"?"mini":"mock");

/* ---------- Exam engine (Part A/B/C + attempt limits) ---------- */
function partOf(q){return q.part||null}
function sectionFor(test,key){return (sectionsOf(test)||[]).find(s=>s.key===key)||null}
function attemptedInPart(key){
  return exam.test.questions.reduce((n,q,i)=>n+((partOf(q)===key&&exam.answers[i]!==null)?1:0),0);
}
async function startExam(id,resume){
  const test=tests.find(t=>t.id===id);
  if(!test){toast("Test not found.");return}
  const saved=resume?store.get(LS.progress,null):null;
  exam={test,idx:saved?Math.min(saved.idx||0,test.questions.length-1):0,
        answers:saved&&Array.isArray(saved.answers)&&saved.answers.length===test.questions.length?saved.answers:Array(test.questions.length).fill(null),
        marked:new Set(saved?saved.marked||[]:[]),
        seconds:saved&&saved.seconds>0?saved.seconds:(test.durationMinutes||test.questions.length*2)*60,
        attemptId:saved?saved.attemptId||null:null,startedAt:saved?saved.startedAt||Date.now():Date.now()};
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-exam"));
  setExamChrome(true);
  window.scrollTo({top:0});
  $("#exam-title").textContent=test.title;
  const max=test.maxMarks||test.questions.reduce((n,q)=>n+(q.marks??test.marksPerQuestion??2),0);
  $("#exam-meta").textContent=Array.isArray(test.sections)&&test.sections.length
    ?`${test.questions.length} questions · ${max} marks · ${test.sections.map(s=>`Part ${s.key} attempt ${s.attemptLimit}`).join(" · ")}`
    :`${test.questions.length} questions · ${max} marks · +${test.marksPerQuestion??2} correct · −${test.negativeMarking??0.5} wrong`;
  renderQuestion();startTimer();saveProgress();
  if(localStorage.getItem(LS.token)&&!exam.attemptId){
    try{const d=await api("/api/start",{method:"POST",body:JSON.stringify({testId:test.id,title:test.title})});exam.attemptId=d.attemptId;saveProgress()}
    catch{/* local attempt still works */}
  }
}
function saveProgress(){
  if(!exam)return;
  store.set(LS.progress,{testId:exam.test.id,answers:exam.answers,marked:[...exam.marked],idx:exam.idx,seconds:exam.seconds,attemptId:exam.attemptId,startedAt:exam.startedAt});
}
window.addEventListener("beforeunload",e=>{if(exam){saveProgress();e.preventDefault();e.returnValue=""}});
function startTimer(){
  clearInterval(timerId);paintTimer();
  timerId=setInterval(()=>{if(!exam){clearInterval(timerId);return}exam.seconds--;paintTimer();
    if(exam.seconds%10===0)saveProgress();
    if(exam.seconds===300)toast("⏰ Only 5 minutes left!");
    if(exam.seconds<=0){clearInterval(timerId);toast("Time is up — submitting your test.");submitExam(true)}},1000);
}
function paintTimer(){
  const s=Math.max(0,exam.seconds),el=$("#exam-timer");
  const h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60;
  el.textContent=(h?h+":"+String(m).padStart(2,"0"):String(m).padStart(2,"0"))+":"+String(ss).padStart(2,"0");
  el.classList.toggle("danger",s<=300);
}
function selectAnswer(i){
  const q=exam.test.questions[exam.idx],key=partOf(q);
  if(key&&exam.answers[exam.idx]===null){
    const sec=sectionFor(exam.test,key);
    if(sec&&attemptedInPart(key)>=sec.attemptLimit){
      toast(`All ${sec.attemptLimit} attempts in Part ${key} are already used — clear an answer first, then you can attempt this one.`);
      return;
    }
  }
  exam.answers[exam.idx]=exam.answers[exam.idx]===i?null:i;
  saveProgress();renderQuestion();
}
function renderSections(){
  const secs=sectionsOf(exam.test),box=$("#exam-sections");
  if(!secs){box.innerHTML="";return}
  const cur=partOf(exam.test.questions[exam.idx]);
  box.innerHTML=secs.map(s=>{
    const done=attemptedInPart(s.key);
    return `<button type="button" class="exam-sec ${cur===s.key?"active":""} ${done>=s.attemptLimit?"full":""}" data-part="${esc(s.key)}">
      Part ${esc(s.key)}<small>${done}/${s.attemptLimit} attempted · ${s.total} Q · +${s.marks}/−${s.negative}</small></button>`;
  }).join("");
  $$("#exam-sections .exam-sec").forEach(b=>b.onclick=()=>{
    const i=exam.test.questions.findIndex(q=>partOf(q)===b.dataset.part);
    if(i>=0){exam.idx=i;renderQuestion()}
  });
}
function renderQuestion(){
  const t=exam.test,q=t.questions[exam.idx],n=t.questions.length;
  renderSections();
  $("#exam-progress-bar").style.width=((exam.idx+1)/n*100)+"%";
  const key=partOf(q);
  $("#exam-qmeta").textContent=`Question ${exam.idx+1} of ${n}${key?" · Part "+key:""}${q.unit?" · Unit "+q.unit:""}${q.topic?" · "+q.topic:""} · +${q.marks??t.marksPerQuestion??2} / −${q.negative??t.negativeMarking??0.5}`;
  $("#exam-question").textContent=q.question;
  $("#exam-options").innerHTML=q.options.map((o,i)=>`
    <button type="button" role="radio" aria-checked="${exam.answers[exam.idx]===i}" class="option ${exam.answers[exam.idx]===i?"selected":""}" data-opt="${i}">
    <span class="letter">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("");
  $$("#exam-options .option").forEach(b=>b.onclick=()=>selectAnswer(+b.dataset.opt));
  $("#exam-mark").textContent=exam.marked.has(exam.idx)?"Unmark review":"Mark for review";
  $("#exam-prev").disabled=exam.idx===0;
  $("#exam-next").textContent=exam.idx===n-1?"Review & Submit ✓":"Save & Next →";
  /* palette grouped by Part */
  const secs=sectionsOf(t);
  const btn=i=>`<button type="button" data-q="${i}" aria-label="Question ${i+1}" class="${exam.answers[i]!==null?"answered":""} ${exam.marked.has(i)?"marked":""} ${i===exam.idx?"current":""}">${i+1}</button>`;
  if(secs){
    $("#exam-palette").innerHTML=secs.map(s=>{
      const idxs=t.questions.map((qq,i)=>partOf(qq)===s.key?i:-1).filter(i=>i>=0);
      return `<div class="palette-part"><h4>Part ${esc(s.key)} <small>${attemptedInPart(s.key)}/${s.attemptLimit}</small></h4><div class="palette">${idxs.map(btn).join("")}</div></div>`;
    }).join("");
  }else{
    $("#exam-palette").innerHTML=`<div class="palette">${t.questions.map((_,i)=>btn(i)).join("")}</div>`;
  }
  $$("#exam-palette button[data-q]").forEach(b=>b.onclick=()=>{exam.idx=+b.dataset.q;renderQuestion()});
  const done=exam.answers.filter(a=>a!==null).length;
  $("#exam-summary").textContent=`Answered ${done} · Marked ${exam.marked.size} · Remaining ${n-done}`;
  const bar=$("#exam-bar-summary");if(bar)bar.textContent=`${done}/${n} answered · ${exam.marked.size} marked · Q${exam.idx+1}`;
}
$("#exam-prev").onclick=()=>{if(exam.idx>0){exam.idx--;renderQuestion()}};
$("#exam-next").onclick=()=>{if(!exam)return;if(exam.idx<exam.test.questions.length-1){exam.idx++;renderQuestion()}else openSubmitModal()};
$("#exam-clear").onclick=()=>{exam.answers[exam.idx]=null;saveProgress();renderQuestion()};
$("#exam-mark").onclick=()=>{exam.marked.has(exam.idx)?exam.marked.delete(exam.idx):exam.marked.add(exam.idx);saveProgress();renderQuestion()};
function quitExam(){if(confirm("Quitting will also remove your saved progress. Are you sure you want to quit?")){clearInterval(timerId);localStorage.removeItem(LS.progress);exam=null;setExamChrome(false);show("mock")}}
$("#exam-quit").onclick=quitExam;
$("#exam-quit-bar").onclick=quitExam;
document.addEventListener("keydown",e=>{
  if(!exam||!$("#view-exam").classList.contains("active"))return;
  if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  const k=e.key.toLowerCase();
  if(["1","2","3","4"].includes(k))selectAnswer(+k-1);
  else if(["a","b","c","d"].includes(k))selectAnswer("abcd".indexOf(k));
  else if(e.key==="ArrowRight")$("#exam-next").click();
  else if(e.key==="ArrowLeft")$("#exam-prev").click();
});
function openSubmitModal(){
  if(!exam)return; /* 0 attempted / part-limit se kam — tab bhi submit hamesha chalega */
  const t=exam.test,secs=sectionsOf(t);
  const done=exam.answers.filter(a=>a!==null).length;
  const warn=done===0?`<p class="form-msg err">⚠️ You have attempted 0 questions. You can still submit — your score will be 0.</p>`:"";
  $("#submit-summary").innerHTML=warn+(secs
    ?`<table class="pattern-table"><thead><tr><th>Part</th><th>Attempted</th><th>Limit</th><th>Marked</th></tr></thead><tbody>
      ${secs.map(s=>`<tr><td>Part ${esc(s.key)}</td><td><strong>${attemptedInPart(s.key)}</strong></td><td>${s.attemptLimit}</td><td>${t.questions.filter((q,i)=>partOf(q)===s.key&&exam.marked.has(i)).length}</td></tr>`).join("")}
      </tbody></table><p class="muted">Total attempted ${done}. You can submit even with fewer attempts than the limit. Answers cannot be changed after submitting.</p>`
    :`<p>${done} answered · ${t.questions.length-done} unattempted · ${exam.marked.size} marked for review.</p><p class="muted">Answers cannot be changed after submitting.</p>`);
  $("#submit-confirm").disabled=false;
  $("#submit-modal").hidden=false;
  $("#submit-confirm").focus();
}
["#exam-submit","#exam-submit-top","#exam-submit-sticky"].forEach(sel=>{const el=$(sel);if(el)el.onclick=openSubmitModal});
$("#submit-cancel").onclick=()=>{$("#submit-modal").hidden=true};
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#submit-modal").hidden=true});
$("#submit-confirm").onclick=e=>{e.currentTarget.disabled=true;$("#submit-modal").hidden=true;submitExam(false)};
async function submitExam(auto){
  if(!exam||exam._submitting)return;exam._submitting=true;
  clearInterval(timerId);setExamChrome(false);$("#submit-modal").hidden=true;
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
  const max=t.maxMarks||t.questions.reduce((n,q)=>n+(q.marks??t.marksPerQuestion??2),0);
  const result={id:"r-"+Date.now(),testId:t.id,title:t.title,type:t.type,grand:!!t.grand,score,max,correct,wrong,skipped,
    total:t.questions.length,answers:exam.answers,review,autoSubmitted:!!auto,
    timeTakenSeconds:Math.round((Date.now()-exam.startedAt)/1000),submittedAt:new Date().toISOString()};
  const local=store.get(LS.results,[]);local.unshift(result);store.set(LS.results,local.slice(0,100));
  localStorage.removeItem(LS.progress);
  if(localStorage.getItem(LS.token)){
    try{await api("/api/submit",{method:"POST",body:JSON.stringify({attemptId:exam.attemptId,testId:t.id,title:t.title,answers:exam.answers,score,max,correct,wrong,skipped,total:t.questions.length,review:review.map(r=>({id:r.id,part:r.part||null,unit:r.unit||null,topic:r.topic||"",question:r.question,options:r.options,answer:r.answer,chosen:r.chosen,explanation:r.explanation,verdict:r.verdict,delta:r.delta}))})},30000)}
    catch(e){toast("Result saved on this device. Server save failed: "+e.message)}
  }
  renderResult(result);exam=null;
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-result"));
  window.scrollTo({top:0});renderTests();
}
function breakdownHTML(review){
  const parts={};review.forEach(q=>{const k=q.part||null;if(!k)return;
    parts[k]=parts[k]||{score:0,correct:0,wrong:0,skipped:0,attempted:0};
    parts[k].score+=q.delta;parts[k][q.verdict]++;if(q.chosen!==null)parts[k].attempted++});
  const units={};review.forEach(q=>{if(!q.unit)return;
    units[q.unit]=units[q.unit]||{correct:0,total:0,attempted:0};
    units[q.unit].total++;if(q.verdict==="correct")units[q.unit].correct++;if(q.chosen!==null)units[q.unit].attempted++});
  let html="";
  if(Object.keys(parts).length)html+=`<h4 class="admin-h">Part-wise performance</h4><div class="breakdown">`+
    Object.entries(parts).map(([k,v])=>`<div class="break-row"><span>Part ${esc(k)}</span><strong>${Math.round(v.score*100)/100} marks</strong><small>${v.attempted} attempted · ${v.correct} correct · ${v.wrong} wrong</small></div>`).join("")+"</div>";
  const weak=Object.entries(units).filter(([,v])=>v.attempted>0).sort((a,b)=>(a[1].correct/a[1].attempted)-(b[1].correct/b[1].attempted));
  if(weak.length)html+=`<h4 class="admin-h">Unit-wise (weakest first — revise these)</h4><div class="breakdown">`+
    weak.map(([u,v])=>{const pc=v.attempted?Math.round(v.correct/v.attempted*100):0;
      return `<div class="break-row"><span>Unit ${esc(u)}</span><div class="admin-bar"><i style="width:${pc}%"></i></div><small>${v.correct}/${v.attempted} correct · ${pc}%</small></div>`}).join("")+"</div>";
  return html;
}
function renderResult(r){
  $("#result-title").textContent=r.title;
  $("#result-score").textContent=r.score;
  $("#result-max").textContent="out of "+r.max+" marks";
  $("#result-ring").style.setProperty("--pct",Math.max(0,Math.min(100,r.max?r.score/r.max*100:0)));
  const attempted=r.correct+r.wrong;
  $("#result-stats").innerHTML=`
    <div><strong>${r.correct}</strong><span>Correct</span></div>
    <div><strong>${r.wrong}</strong><span>Wrong</span></div>
    <div><strong>${r.skipped}</strong><span>Skipped</span></div>
    <div><strong>${attempted?Math.round(r.correct/attempted*100):0}%</strong><span>Accuracy</span></div>
    <div><strong>${r.max?Math.round(r.score/r.max*1000)/10:0}%</strong><span>Score %</span></div>`;
  $("#result-breakdown").innerHTML=breakdownHTML(r.review||[]);
  $("#result-again").onclick=()=>openInstructions(r.testId);
  $("#result-share").onclick=async()=>{
    const text=`I scored ${r.score}/${r.max} marks in "${r.title}" on CSIR NET BY SHWETA! Try it yourself: https://csir-net-by-shweta.vercel.app`;
    try{if(navigator.share)await navigator.share({title:"CSIR NET BY SHWETA",text});
      else{await navigator.clipboard.writeText(text);toast("Result text copied — paste it anywhere to share.")}}
    catch{}
  };
  $("#result-review").innerHTML=(r.review||[]).map((q,i)=>`
    <article class="card review-card ${q.verdict}">
      <p class="verdict ${q.verdict==="correct"?"ok":q.verdict==="wrong"?"bad":"skip"}">
        Q${i+1}${q.part?" · Part "+esc(q.part):""} · ${q.verdict==="correct"?"✓ Correct":q.verdict==="wrong"?"✗ Wrong":"— Skipped"} · ${q.delta>0?"+":""}${q.delta} marks${q.topic?" · "+esc(q.topic):""}</p>
      <h3>${esc(q.question)}</h3>
      <ol type="A">${q.options.map((o,j)=>`<li class="${j===q.answer?"right":j===q.chosen?"chosen-wrong":""}">${esc(o)}${j===q.answer?" ✓":""}${j===q.chosen&&j!==q.answer?" (your answer)":""}</li>`).join("")}</ol>
      <p><strong>Explanation:</strong> ${esc(q.explanation||"")}</p>
      <button class="btn ghost small" type="button" data-bookmark="${i}">${isBookmarked(q)?"🔖 Bookmarked — tap to remove":"🔖 Bookmark (for revision)"}</button>
    </article>`).join("");
  window._reviewQs=r.review||[];
}


/* ---------- Bookmarks (revision) ---------- */
function bookmarks(){return store.get(LS.bookmarks,[])}
function isBookmarked(q){return bookmarks().some(b=>b.question===q.question)}
function toggleBookmark(q){
  let rows=bookmarks();
  if(rows.some(b=>b.question===q.question)){rows=rows.filter(b=>b.question!==q.question);toast("Bookmark removed.")}
  else{rows.unshift({question:q.question,options:q.options,answer:q.answer,explanation:q.explanation||"",topic:q.topic||"",unit:q.unit??null,part:q.part||null,savedAt:new Date().toISOString()});toast("🔖 Bookmarked — find it in More > My Bookmarks.")}
  store.set(LS.bookmarks,rows.slice(0,300));
}
function renderBookmarks(){
  const rows=bookmarks(),box=$("#bookmarks-list");if(!box)return;
  box.innerHTML=rows.length?rows.map((q,i)=>`
    <article class="card review-card">
      <p class="verdict skip">🔖 ${q.unit!==null&&q.unit!==undefined?"Unit "+esc(q.unit)+" · ":""}${esc(q.topic||"")}</p>
      <h3>${esc(q.question)}</h3>
      <ol type="A">${q.options.map((o,j)=>`<li class="${j===q.answer?"right":""}">${esc(o)}${j===q.answer?" ✓":""}</li>`).join("")}</ol>
      <p><strong>Explanation:</strong> ${esc(q.explanation||"")}</p>
      <button class="btn ghost small" type="button" data-unbookmark="${i}">Remove Bookmark</button>
    </article>`).join("")
    :'<div class="card"><p class="muted">No bookmarks yet. Tap 🔖 in a test result review to save a question and revise it here before the exam.</p></div>';
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-bookmark]");
  if(b){const q=(window._reviewQs||[])[+b.dataset.bookmark];if(q){toggleBookmark(q);b.textContent=isBookmarked(q)?"🔖 Bookmarked — tap to remove":"🔖 Bookmark (for revision)"}return}
  const u=e.target.closest("[data-unbookmark]");
  if(u){const rows=bookmarks();rows.splice(+u.dataset.unbookmark,1);store.set(LS.bookmarks,rows);renderBookmarks();toast("Bookmark removed.")}
});

/* ---------- Daily Practice (roz 10 questions) ---------- */
function dailySeed(str){let h=2166136261;for(const c of str){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function dailyQuestions(){
  const pool=[],seen=new Set();
  tests.forEach(t=>t.questions.forEach(q=>{const k=q.question.toLowerCase();if(!seen.has(k)){seen.add(k);pool.push(q)}}));
  const today=new Date().toISOString().slice(0,10);
  let seed=dailySeed(today);
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const apt=pool.filter(q=>q.unit===0),subj=pool.filter(q=>(q.unit||0)>=1);
  const take=(arr,n)=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
  return {today,qs:[...take(apt,2),...take(subj,8)]};
}
let dailyState=null;
function renderDaily(){
  const box=$("#daily-list");if(!box||!tests.length)return;
  const {today,qs}=dailyQuestions();
  const saved=store.get(LS.daily,{});
  dailyState={today,qs,answers:Array(qs.length).fill(null),checked:saved.date===today};
  if(dailyState.checked&&Array.isArray(saved.answers))dailyState.answers=saved.answers;
  const streak=saved.streak||0;
  $("#daily-meta").innerHTML=`<strong>${new Date(today+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</strong> · 10 questions (2 General Aptitude + 8 Subject)${streak?` · 🔥 ${streak}-day streak`:""}${dailyState.checked?` · Today's score: <strong>${saved.score}/10</strong>`:""}`;
  box.innerHTML=qs.map((q,i)=>`
    <article class="card review-card" data-daily-q="${i}">
      <p class="verdict skip">Q${i+1}${q.unit===0?" · General Aptitude":q.unit?" · Unit "+esc(q.unit):""}${q.topic?" · "+esc(q.topic):""}</p>
      <h3>${esc(q.question)}</h3>
      <div class="options">${q.options.map((o,j)=>`<button type="button" class="option" data-daily-opt="${i}:${j}">${"ABCD"[j]}. ${esc(o)}</button>`).join("")}</div>
      <p class="daily-expl" hidden><strong>Explanation:</strong> ${esc(q.explanation||"")}</p>
    </article>`).join("");
  if(dailyState.checked)paintDaily(true);
  $("#daily-msg").textContent=dailyState.checked?"Today's practice is complete — 10 new questions tomorrow.":"Choose one answer for each question, then click Check.";
  $("#daily-msg").className="form-msg"+(dailyState.checked?" ok":"");
}
function paintDaily(showAnswers){
  if(!dailyState)return;
  dailyState.qs.forEach((q,i)=>{
    const card=$(`[data-daily-q="${i}"]`);if(!card)return;
    card.querySelectorAll("[data-daily-opt]").forEach(btn=>{
      const j=+btn.dataset.dailyOpt.split(":")[1];
      btn.classList.toggle("selected",dailyState.answers[i]===j);
      if(showAnswers){
        btn.disabled=true;
        if(j===q.answer)btn.classList.add("right");
        else if(dailyState.answers[i]===j)btn.classList.add("chosen-wrong");
      }
    });
    const ex=card.querySelector(".daily-expl");if(ex)ex.hidden=!showAnswers;
  });
}
document.addEventListener("click",e=>{
  const o=e.target.closest("[data-daily-opt]");
  if(o&&dailyState&&!dailyState.checked){
    const [i,j]=o.dataset.dailyOpt.split(":").map(Number);
    dailyState.answers[i]=j;paintDaily(false);
  }
});
const dailyCheckBtn=$("#daily-check");
if(dailyCheckBtn)dailyCheckBtn.onclick=()=>{
  if(!dailyState)return;
  if(dailyState.checked){toast("Today's practice has already been checked.");return}
  const unanswered=dailyState.answers.filter(a=>a===null).length;
  if(unanswered){$("#daily-msg").className="form-msg err";$("#daily-msg").textContent=unanswered+" questions are unanswered — answer all of them, then click Check.";return}
  const score=dailyState.qs.reduce((n,q,i)=>n+(dailyState.answers[i]===q.answer?1:0),0);
  const prev=store.get(LS.daily,{});
  const yesterday=new Date(Date.now()-864e5).toISOString().slice(0,10);
  const streak=prev.date===yesterday?(prev.streak||0)+1:1;
  store.set(LS.daily,{date:dailyState.today,answers:dailyState.answers,score,streak});
  dailyState.checked=true;paintDaily(true);
  $("#daily-msg").className="form-msg ok";
  $("#daily-msg").textContent=`✓ Today's score: ${score}/10 · 🔥 ${streak}-day streak. Read the explanations for the wrong questions.`;
  renderHomeExtras();
};

/* ---------- Performance analysis (My Results) ---------- */
function renderAnalysis(rows){
  const box=$("#results-analysis");if(!box)return;
  if(!rows.length){box.innerHTML="";return}
  const pcts=rows.filter(r=>r.max).map(r=>r.score/r.max*100);
  const avg=pcts.length?Math.round(pcts.reduce((a,b)=>a+b,0)/pcts.length):0;
  const best=pcts.length?Math.round(Math.max(...pcts)):0;
  const correct=rows.reduce((n,r)=>n+(r.correct||0),0),wrong=rows.reduce((n,r)=>n+(r.wrong||0),0);
  const acc=(correct+wrong)?Math.round(correct/(correct+wrong)*100):0;
  const units={};
  rows.forEach(r=>(r.review||[]).forEach(q=>{
    if(q.unit===null||q.unit===undefined||q.verdict==="skipped")return;
    units[q.unit]=units[q.unit]||{c:0,t:0};units[q.unit].t++;if(q.verdict==="correct")units[q.unit].c++;
  }));
  const weak=Object.entries(units).filter(([,v])=>v.t>=3).sort((a,b)=>a[1].c/a[1].t-b[1].c/b[1].t).slice(0,3);
  box.innerHTML=`<div class="result-stats">
      <div><strong>${rows.length}</strong><span>Attempts</span></div>
      <div><strong>${avg}%</strong><span>Average score</span></div>
      <div><strong>${best}%</strong><span>Best score</span></div>
      <div><strong>${acc}%</strong><span>Accuracy</span></div>
    </div>
    ${weak.length?`<p class="muted">Weak units (attempt their mini mocks first): ${weak.map(([u,v])=>`<strong>Unit ${esc(u)}</strong> (${v.c}/${v.t} correct)`).join(" · ")}</p>`:""}`;
}

/* ---------- Home: resume + streak ---------- */
function renderHomeExtras(){
  const saved=store.get(LS.progress,null),box=$("#home-resume");
  if(box){
    const t=saved&&saved.seconds>0?tests.find(x=>x.id===saved.testId):null;
    box.innerHTML=t?`<div class="section-head"><h2>Unfinished Test</h2></div>
      <article class="card choice-card"><h3>${esc(t.title)}</h3>
      <p>${(saved.answers||[]).filter(a=>a!==null).length} answered · ${Math.floor(saved.seconds/60)} minutes remaining.</p>
      <button class="btn primary" data-start="${esc(t.id)}">Resume</button></article>`:"";
  }
  const d=store.get(LS.daily,{}),el=$("#daily-streak-home");
  if(el)el.textContent=d.streak?`🔥 ${d.streak}-day streak in progress.`:"";
}

/* ---------- My Results ---------- */
async function renderResults(){
  let rows=store.get(LS.results,[]);
  if(localStorage.getItem(LS.token)){
    try{const d=await api("/api/results",{},20000);if(Array.isArray(d.results)){
      const key=r=>r.testId+"|"+String(r.submittedAt).slice(0,16);
      const seen=new Set(rows.map(key));
      rows=[...rows,...d.results.filter(r=>!seen.has(key(r)))].sort((a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt)));
    }}catch{/* local results still shown */}
  }
  window._myResults=rows;
  renderAnalysis(rows);
  $("#results-list").innerHTML=rows.length?rows.map((r,i)=>`
    <div class="result-row"><div><strong>${esc(r.title)}</strong><br>
    <span class="muted">${new Date(r.submittedAt).toLocaleString()} · ${r.correct} correct · ${r.wrong} wrong · ${r.skipped} skipped</span></div>
    <span class="score-pill">${r.score} / ${r.max}</span>
    ${r.review&&r.review.length?`<button class="btn ghost small" type="button" data-my-review="${i}">Review</button>`:""}</div>`).join("")
    :'<p class="muted">No attempts yet. Take your first mock test and your result will appear here.</p>';
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-my-review]");if(!b)return;
  const r=(window._myResults||[])[+b.dataset.myReview];if(!r)return;
  renderResult(r);
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-result"));
  window.scrollTo({top:0});
});

/* ---------- Leaderboard: top students, overall + test-wise ---------- */
let lbData=null;
const lbMedal=r=>r===1?"🥇":r===2?"🥈":r===3?"🥉":"#"+r;
function lbRowHTML(r,sub,right){
  return `<div class="lb-row${r.isMe?" lb-me-row":""}${r.rank<=3?" lb-top":""}">
    <span class="lb-rank">${lbMedal(r.rank)}</span>
    <div class="lb-who"><strong>${esc(r.name)}</strong>${r.isMe?' <span class="role-pill">You</span>':""}<br><span class="muted">${sub}</span></div>
    <span class="score-pill">${right}</span></div>`;
}
async function renderLeaderboard(){
  const list=$("#lb-list"),sel=$("#lb-test"),meBox=$("#lb-me"),note=$("#lb-note");
  const testId=sel.value;
  list.innerHTML='<p class="muted">Loading leaderboard…</p>';meBox.innerHTML="";
  try{
    const d=await api("/api/results?leaderboard=1"+(testId?"&testId="+encodeURIComponent(testId):""),{},20000);
    lbData=d;
    const cur=sel.value;
    sel.innerHTML='<option value="">🏆 Overall Leaderboard (all tests)</option>'+
      (d.tests||[]).map(t=>`<option value="${esc(t.testId)}">${esc(t.title)} (${t.participants} student${t.participants===1?"":"s"})</option>`).join("");
    sel.value=cur;
    if(testId&&d.test){
      note.textContent="Best score of each student in \u201C"+d.test.title+"\u201D — "+d.test.participants+" student(s) have attempted this test.";
      list.innerHTML=d.test.rows.length
        ?d.test.rows.map(r=>lbRowHTML(r,r.attempts+" attempt"+(r.attempts===1?"":"s")+" · best on "+new Date(r.submittedAt).toLocaleDateString(),r.score+" / "+r.max+" · "+r.percent+"%")).join("")
        :'<p class="muted">No student has attempted this test yet. Be the first!</p>';
      meBox.innerHTML=d.me?`<p class="lb-my-rank">Your rank in this test: <strong>${lbMedal(d.me.rank)}</strong> · ${d.me.score} / ${d.me.max} (${d.me.percent}%)</p>`
        :(localStorage.getItem(LS.token)?'<p class="lb-my-rank">You have not attempted this test yet — attempt it to enter this leaderboard.</p>'
          :'<p class="lb-my-rank">Log in and attempt a mock test to enter the leaderboard.</p>');
    }else{
      note.textContent="Overall rank is based on the average of your best score % in each test you attempt. "+(d.totalStudents||0)+" student(s) are on the leaderboard.";
      list.innerHTML=d.overall.length
        ?d.overall.map(r=>lbRowHTML(r,r.tests+" test"+(r.tests===1?"":"s")+" · "+r.attempts+" attempt"+(r.attempts===1?"":"s")+" · best "+r.bestPercent+"%",r.avgPercent+"% avg")).join("")
        :'<p class="muted">No results yet. Attempt a mock test and the leaderboard will start here.</p>';
      meBox.innerHTML=d.me?`<p class="lb-my-rank">Your overall rank: <strong>${lbMedal(d.me.rank)}</strong> of ${d.totalStudents} · ${d.me.avgPercent}% average · ${d.me.tests} test(s)</p>`
        :(localStorage.getItem(LS.token)?'<p class="lb-my-rank">Attempt a mock test while logged in to enter the leaderboard.</p>'
          :'<p class="lb-my-rank">Log in and attempt a mock test to enter the leaderboard.</p>');
    }
  }catch(e){
    list.innerHTML='<p class="muted">Leaderboard could not be loaded ('+esc(e.message)+'). <button class="btn ghost small" type="button" onclick="renderLeaderboard()">↻ Try Again</button></p>';
  }
}
$("#lb-test").addEventListener("change",renderLeaderboard);
$("#lb-refresh").onclick=renderLeaderboard;

/* ---------- Account: Login + Register on one screen ---------- */
function setAuthMode(mode){
  authMode=mode;
  $("#tab-login").classList.toggle("active",mode==="login");
  $("#tab-register").classList.toggle("active",mode==="register");
  $("#field-name").hidden=mode!=="register";
  const fp=$("#field-phone");if(fp)fp.hidden=mode!=="register";
  $("#auth-submit").textContent=mode==="register"?"Create Account":"Login";
  $("#auth-form").password.autocomplete=mode==="register"?"new-password":"current-password";
  $("#auth-msg").textContent="";
}
$("#tab-login").onclick=()=>setAuthMode("login");
$("#tab-register").onclick=()=>setAuthMode("register");
$("#pw-toggle").onclick=()=>{const i=$("#auth-form").password;i.type=i.type==="password"?"text":"password"};
function updateAuthUI(){
  const user=store.get(LS.user,null),signed=!!(user&&localStorage.getItem(LS.token));
  /* Login ke baad Login/Register form, toggle aur menu item — teeno gayab; sirf naam + Logout */
  $("#auth-form").hidden=signed;$(".auth-toggle").hidden=signed;$("#account-box").hidden=!signed;
  $("#admin-group").hidden=!(signed&&user.role==="admin");
  const pname=signed?(user.name||"Student"):"Guest Student";
  $("#profile-name").textContent=pname;
  $("#profile-email").textContent=signed?(user.email||""):"Log in to save your results";
  $("#profile-avatar").textContent=pname.trim().charAt(0).toUpperCase()||"G";
  $("#profile-role").hidden=!(signed&&user.role==="admin");
  $("#profile-action").textContent=signed?"Logout":"Login / Register";
  $("#account-heading").textContent=signed?"My Account":"Login / Register";
  const item=$("#more-account-item");
  if(signed){
    item.removeAttribute("data-more");item.dataset.logout="1";item.classList.remove("active");
    $("#more-account-icon").textContent="🚪";
    $("#more-account-title").textContent="Logout";
    $("#more-account-sub").textContent=pname+(user.email?" · "+user.email:"");
  }else{
    delete item.dataset.logout;item.dataset.more="account";
    $("#more-account-icon").textContent="🔐";
    $("#more-account-title").textContent="Login / Register";
    $("#more-account-sub").textContent="Save results to your account";
  }
  if(signed){$("#account-name").textContent=(user.name||"Student")+(user.role==="admin"?" · Admin":"");$("#account-email").textContent=(user.email||"")+(user.phone?" · 📱 "+user.phone:"");
    $("#auth-status").textContent="You are logged in — results will be saved to your account."}
  else if(!$("#auth-status").textContent.includes("connect"))
    $("#auth-status").textContent="";
  applyAdminGate();
}
/* ---------- Separate Admin Panel (/admin): login gate ----------
   Admin hai to seedha panel, guest hai to Admin Login, student hai to saaf mana + Logout.
   State badle tabhi page badlo, taaki detail/builder page se wapas na kheenche. */
let adminGateState="";
function applyAdminGate(force){
  if(!ADMIN_ROUTE)return;
  const user=store.get(LS.user,null),signed=!!(user&&localStorage.getItem(LS.token));
  const state=signed?(user.role==="admin"?"admin":"student"):"guest";
  $("#admin-top-actions").hidden=false;
  $("#admin-top-logout").hidden=!signed;
  const changed=force||state!==adminGateState;
  adminGateState=state;
  if(state==="admin"){if(changed)openMorePage("admin",false);return}
  /* Heading/status har baar pakka karo — updateAuthUI inhe student wale text se badal deta hai */
  $("#account-heading").textContent="Admin Login";
  $("#auth-status").textContent=state==="student"
    ?"You are logged in as "+(user.name||user.email||"a student")+", and this account does not have admin access. Log out below, then log in with an admin account."
    :"Log in with an admin account to open the Admin Panel. If the admin account is not created yet, tap Register above and create it with the admin email — it becomes admin automatically.";
  if(changed){setAuthMode("login");openMorePage("account",false)}
}
function doLogout(){
  localStorage.removeItem(LS.token);localStorage.removeItem(LS.user);
  updateAuthUI();
  if(ADMIN_ROUTE){applyAdminGate(true)}
  else{closeMorePage(false);setHash("#more",false)}
  toast("You have been logged out.");
}
document.addEventListener("click",e=>{
  if(e.target.closest("[data-logout]")){doLogout()}
});
$("#profile-action").onclick=()=>{
  const user=store.get(LS.user,null);
  if(user&&localStorage.getItem(LS.token))doLogout();
  else openMorePage("account");
};
/* Role hamesha server se fresh — admin banaye jane par bina re-login panel dikhe */
let roleRefreshing=false;
async function refreshRole(){
  if(roleRefreshing||!localStorage.getItem(LS.token))return;
  roleRefreshing=true;
  try{const me=await api("/api/me",{},20000);if(me.user){store.set(LS.user,me.user);updateAuthUI()}}
  catch(e){if(/login/i.test(e.message)){localStorage.removeItem(LS.token);localStorage.removeItem(LS.user);updateAuthUI()}}
  finally{roleRefreshing=false}
}
$("#auth-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const f=new FormData(e.target),msg=$("#auth-msg"),btn=$("#auth-submit");
  const payload={name:String(f.get("name")||"").trim(),phone:String(f.get("phone")||"").trim(),email:String(f.get("email")||"").trim(),password:String(f.get("password")||"")};
  const mode=authMode; /* /admin par bhi Register chalega — admin account na bana ho to wahi se ban jayega */
  if(mode==="register"&&!payload.name){msg.className="form-msg err";msg.textContent="Please enter your full name.";return}
  if(payload.password.length<6){msg.className="form-msg err";msg.textContent="Password must be at least 6 characters.";return}
  msg.className="form-msg";msg.textContent=mode==="register"?"Creating your account…":"Logging in…";btn.disabled=true;
  try{
    const d=await api(mode==="register"?"/api/register":"/api/login",{method:"POST",body:JSON.stringify(payload)},25000);
    localStorage.setItem(LS.token,d.token);store.set(LS.user,d.user);
    msg.className="form-msg ok";msg.textContent="Welcome, "+(d.user.name||"Student")+"!";
    await refreshRole();updateAuthUI();
    const u=store.get(LS.user,d.user);
    if(ADMIN_ROUTE){applyAdminGate(true);
      toast(u.role==="admin"?"Signed in as Admin.":"This account does not have admin access.");}
    else{closeMorePage(false);setHash("#more",false);
      toast(u.role==="admin"?"Signed in as Admin. Open the Admin Panel from More, or go to /admin.":"Signed in successfully.");}
  }catch(err){msg.className="form-msg err";msg.textContent=err.message}
  finally{btn.disabled=false}
});
$("#logout-btn").onclick=doLogout;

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

/* ---------- Admin Panel: har section alag load — ek fail ho to baki dikhen ---------- */
const isAdmin=()=>{const u=store.get(LS.user,null);return !!(u&&u.role==="admin"&&localStorage.getItem(LS.token))};
let adminEditing=null, adminData={users:[],results:[],overview:null,loaded:false};
const phoneText=x=>x&&x.phone?"📱 "+esc(x.phone):"📱 Mobile: — (not provided)";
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
  const go=e.target.closest("[data-admin-goto]");
  if(go){
    const where=go.dataset.adminGoto;
    if(where==="participants"){showAdminTab("users");return}
    if(where==="results"){showAdminTab("results");return}
    if(where==="tests"){showAdminTab("tests");return}
    showAdminTab("tests");
    if(where==="excel")setTimeout(()=>$("#xl-import-box")?.scrollIntoView({behavior:"smooth",block:"start"}),60);
    else if(where==="new"){openAdminForm(null);setTimeout(()=>$("#admin-test-form")?.scrollIntoView({behavior:"smooth",block:"start"}),60)}
    else if(where==="grand")openGrandBuilder(null);
  }
});
const errBox=(msg)=>`<p class="form-msg err">${esc(msg)}</p><button class="btn ghost small" type="button" onclick="renderAdmin()">↻ Try Again</button>`;
const safeRender=fn=>{try{fn()}catch(e){console.error("Admin render error",e)}};
function adminSetAll(html){
  ["#admin-stats","#admin-week","#admin-daily","#admin-top-tests","#admin-recent-results","#admin-student-list",
   "#admin-users-list","#admin-results-list"].forEach(s=>{const el=$(s);if(el)el.innerHTML=html});
}
async function renderAdmin(){
  await refreshRole();
  const me=store.get(LS.user,null);
  const who=$("#admin-who");
  if(who)who.textContent=me&&localStorage.getItem(LS.token)
    ?"Logged in as "+(me.name||"")+" · "+(me.email||"")+" · "+(me.role==="admin"?"Admin":"Student (no admin access)")
    :"Not logged in.";
  if(!isAdmin()){
    const msg=me&&localStorage.getItem(LS.token)
      ?"This account ("+(me.email||"")+") does not have admin access, so no data is shown. Log out, then log in with an admin account (studymantrarwa@gmail.com, shweta@csirnetbyshweta.in or amanmisha2001@gmail.com)."
      :"Please log in with an admin account to see participants, results and tests here.";
    $("#admin-summary").textContent=msg;
    adminSetAll('<p class="form-msg err">'+esc(msg)+'</p>');
    const pc=$("#admin-participants-count");if(pc)pc.textContent=msg;
    const sc=$("#admin-student-list-count");if(sc)sc.textContent=msg;
    const rc=$("#admin-results-count");if(rc)rc.textContent=msg;
    safeRender(renderAdminTests);
    return;
  }
  $("#admin-summary").textContent="Loading admin data…";
  adminSetAll('<p class="muted">Loading…</p>');
  safeRender(renderAdminTests);
  const [ovR,uR,rR]=await Promise.allSettled([
    api("/api/admin-overview",{},30000),api("/api/admin-users",{},30000),api("/api/admin-results",{},30000)]);
  /* Users — sabse zaroori, alag se */
  if(uR.status==="fulfilled"){adminData.users=uR.value.users||[];safeRender(renderAdminUsers)}
  else{const m=errBox("Students could not be loaded: "+uR.reason.message);
    $("#admin-users-list").innerHTML=m;$("#admin-student-list").innerHTML=m;
    const sc=$("#admin-student-list-count");if(sc)sc.textContent="Student list could not be loaded.";}
  if(rR.status==="fulfilled"){adminData.results=rR.value.results||[];adminData.loaded=true;safeRender(renderAdminResults);safeRender(renderAdminTests)}
  else $("#admin-results-list").innerHTML=errBox("Results could not be loaded: "+rR.reason.message);
  if(ovR.status==="fulfilled"){
    const ov=ovR.value;adminData.overview=ov;const s=ov.stats;
    const num=n=>Number(n||0).toLocaleString("en-IN");
    const totalStudents=s.totalParticipants??s.students, attemptedStudents=s.activeParticipants??s.activeStudents;
    $("#admin-summary").textContent=`${num(totalStudents)} students are registered. ${num(attemptedStudents)} of them have given at least one test. In total, ${num(s.submittedAttempts)} tests have been submitted.`;
    /* Har box: bada number + saaf naam + ek line me matlab; tap karne par poori list */
    const statCard=(icon,value,label,meaning,goto)=>`
      <button type="button" class="admin-stat" data-admin-goto="${goto}">
        <strong>${esc(value)}</strong>
        <span class="admin-stat-label">${icon} ${esc(label)}</span>
        <small>${esc(meaning)}</small>
      </button>`;
    $("#admin-stats").innerHTML=[
      statCard("👥",num(totalStudents),"Total Students","All students registered on the site","participants"),
      statCard("✍️",num(attemptedStudents),"Students Who Gave a Test","Students who submitted at least one test","participants"),
      statCard("📄",num(s.submittedAttempts),"Tests Submitted","Total attempts submitted by all students","results"),
      statCard("📝",num(tests.length),"Mock Tests Live","Tests students can attempt right now","tests"),
    ].join("");
    $("#admin-week").innerHTML=[
      statCard("🆕",num(s.newUsers7d),"New Students","Joined in the last 7 days","participants"),
      statCard("📈",num(s.attempts7d),"Tests Submitted","Submitted in the last 7 days","results"),
      statCard("🎯",s.avgPercent+"%","Average Score","Average of all submitted tests","results"),
      statCard("📱",num(s.participantsWithPhone??0),"Mobile Numbers Saved","Students who gave their mobile number","participants"),
    ].join("");
    const maxDay=Math.max(1,...ov.dailyAttempts.map(d=>d.count));
    const dayName=iso=>{const d=new Date(iso+"T00:00:00");return isNaN(d)?iso:d.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})};
    $("#admin-daily").innerHTML=ov.dailyAttempts.map(d=>`
      <div class="admin-bar-row"><span>${esc(dayName(d.date))}</span>
      <div class="admin-bar"><i style="width:${d.count/maxDay*100}%"></i></div>
      <strong>${d.count}</strong><small>${d.count===1?"test":"tests"}</small></div>`).join("");
    $("#admin-top-tests").innerHTML=ov.topTests.length?ov.topTests.slice(0,5).map((t,i)=>`
      <div class="result-row"><div><strong>${i+1}. ${esc(t.title)}</strong><br>
      <span class="muted">👥 ${num(t.participants??0)} students gave this test · ${num(t.attempts)} times submitted · average score ${t.avgPercent}%</span></div></div>`).join("")
      :'<p class="muted">No student has submitted a test yet. When they do, the most popular tests will show here.</p>';
    $("#admin-recent-results").innerHTML=ov.recentResults.length?ov.recentResults.slice(0,5).map(resultRow).join("")
      :'<p class="muted">No results yet. When a student submits a test, the result will show here.</p>';
  }else{
    $("#admin-summary").textContent="Dashboard stats could not be loaded ("+ovR.reason.message+") — check the Participants/Results tabs separately.";
    ["#admin-stats","#admin-week","#admin-daily","#admin-top-tests","#admin-recent-results"]
      .forEach(s=>{const el=$(s);if(el)el.innerHTML=errBox(ovR.reason.message)});
  }
  safeRender(renderAdminTests);
  const sel=$("#admin-result-test"),cur=sel.value;
  sel.innerHTML='<option value="">All tests</option>'+tests.map(t=>`<option value="${esc(t.id)}">${esc(t.title)}</option>`).join("");
  sel.value=cur;
}
function resultRow(x){
  const pct=x.percent??pctOf(x);
  const initial=esc(((x.userName||"?").trim()[0]||"?").toUpperCase());
  return `<article class="result-card">
    <div class="result-card-head">
      <div class="result-student">
        <span class="result-avatar" aria-hidden="true">${initial}</span>
        <div class="result-student-text">
          <strong>${esc(x.userName||"Student")}</strong>
          <span>${esc(x.userEmail||"")}${x.userPhone?" · 📱 "+esc(x.userPhone):""}</span>
        </div>
      </div>
      <div class="result-score-box">
        <span class="result-score-label">Score</span>
        <strong>${x.score} / ${x.max}</strong>
        <span class="result-percent">${pct}%</span>
      </div>
    </div>
    <div class="result-test-line">
      <span class="result-field-label">Test</span>
      <strong>${esc(x.title)}</strong>
    </div>
    <div class="result-meta-grid">
      <div><span>✅ Correct</span><strong>${x.correct}</strong></div>
      <div><span>❌ Wrong</span><strong>${x.wrong}</strong></div>
      <div><span>⏭️ Skipped</span><strong>${x.skipped}</strong></div>
      <div class="result-date-box"><span>🕐 Submitted</span><strong>${fmtDate(x.submittedAt)}</strong></div>
    </div>
    <div class="result-card-foot">
      <button class="btn ghost small" type="button" data-admin-result="${esc(x.id)}">Answer Review →</button>
    </div>
  </article>`;
}
/* Har student alag saaf card: naam, email, mobile, kitne test diye */
function studentCard(x,i,showRoleActions){
  const initial=esc(((x.name||"?").trim()[0]||"?").toUpperCase());
  const roleBtn=!showRoleActions?"":x.envAdmin?'<span class="muted small">Permanent admin</span>':
    x.role==="admin"
      ?`<button class="btn ghost small" type="button" data-admin-role="${esc(x.id)}" data-role="student">Remove Admin</button>`
      :`<button class="btn ghost small" type="button" data-admin-role="${esc(x.id)}" data-role="admin">Make Admin</button>`;
  return `<article class="result-card student-card">
    <div class="result-card-head">
      <div class="result-student">
        <span class="result-avatar" aria-hidden="true">${initial}</span>
        <div class="result-student-text">
          <strong>${i+1}. ${esc(x.name||"Student")}</strong>${x.role==="admin"?' <span class="role-pill">Admin</span>':""}
          <span>📧 ${esc(x.email||"")}</span>
          <span>${phoneText(x)}</span>
        </div>
      </div>
      <div class="result-score-box">
        <span class="result-score-label">Tests Given</span>
        <strong>${x.attempts??0}</strong>
      </div>
    </div>
    <div class="result-meta-grid">
      <div><span>▶️ Started</span><strong>${x.started??0}</strong></div>
      <div><span>🎯 Average Score</span><strong>${x.avgPercent==null?"—":x.avgPercent+"%"}</strong></div>
      <div><span>🏆 Best Score</span><strong>${x.bestPercent==null?"—":x.bestPercent+"%"}</strong></div>
      <div class="result-date-box"><span>🕐 Joined</span><strong>${fmtDate(x.createdAt)}</strong></div>
    </div>
    <p class="muted small student-last">${x.lastAttemptAt?"Last test: "+esc(x.lastTestTitle||"")+" · "+fmtDate(x.lastAttemptAt):"No test attempted yet."}</p>
    <div class="result-card-foot student-card-foot">
      ${roleBtn}
      <button class="btn ghost small" type="button" data-admin-reset="${esc(x.id)}">Reset Password</button>
      <button class="btn ghost small" type="button" data-admin-user="${esc(x.id)}">View Detail</button>
    </div>
  </article>`;
}
/* Dashboard par poori student list — overview fail ho tab bhi ye dikhti hai */
function renderDashboardStudents(){
  const box=$("#admin-student-list"),count=$("#admin-student-list-count");
  if(!box)return;
  const students=adminData.users.filter(x=>x.role!=="admin");
  const attempted=students.filter(x=>x.attempts>0).length;
  const withPhone=students.filter(x=>x.phone).length;
  if(count)count.textContent=students.length
    ?students.length+" student(s) registered · "+attempted+" gave at least one test · "+withPhone+" gave a mobile number"
    :"No students registered yet.";
  box.innerHTML=students.length
    ?students.slice(0,100).map((x,i)=>studentCard(x,i,false)).join("")+
      (students.length>100?'<p class="muted small">Showing first 100 students. Use Search / Filter Students for the full list.</p>':"")
    :'<p class="muted">No students yet. When a student registers, their name, email, mobile number and tests given will show here.</p>';
}
function renderAdminUsers(){
  safeRender(renderDashboardStudents);
  const q=($("#admin-user-search").value||"").toLowerCase(),role=$("#admin-user-role").value;
  const rows=adminData.users.filter(x=>(!q||((x.name||"")+" "+(x.email||"")+" "+(x.phone||"")).toLowerCase().includes(q))&&(!role||x.role===role));
  const students=adminData.users.filter(x=>x.role!=="admin").length;
  const attempted=adminData.users.filter(x=>x.attempts>0).length;
  const withPhone=adminData.users.filter(x=>x.phone).length;
  const head=$("#admin-participants-count");
  if(head)head.textContent=adminData.users.length
    ?`Total participants: ${students} · attempted a test: ${attempted} · mobile number given: ${withPhone} · showing ${rows.length} of ${adminData.users.length}`
    :"No participants yet.";
  $("#admin-users-list").innerHTML=rows.length?rows.map((x,i)=>studentCard(x,i,true)).join("")
    :'<p class="muted">No participants found. When students register, they will appear here with their name, email and mobile number.</p>';
}
function renderAdminResults(){
  const q=($("#admin-result-search").value||"").toLowerCase(),tid=$("#admin-result-test").value,sort=$("#admin-result-sort").value;
  let rows=adminData.results.filter(x=>(!tid||x.testId===tid)&&(!q||((x.userName||"")+" "+(x.userEmail||"")+" "+(x.userPhone||"")+" "+x.title).toLowerCase().includes(q)));
  const sorters={new:(a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt)),
    old:(a,b)=>String(a.submittedAt).localeCompare(String(b.submittedAt)),
    high:(a,b)=>(b.percent??pctOf(b))-(a.percent??pctOf(a)),low:(a,b)=>(a.percent??pctOf(a))-(b.percent??pctOf(b))};
  rows.sort(sorters[sort]||sorters.new);
  $("#admin-results-count").textContent=rows.length+" result(s) shown · total "+adminData.results.length;
  $("#admin-results-list").innerHTML=rows.length?rows.slice(0,200).map(resultRow).join(""):'<p class="muted">No results for this filter. Results will appear here when a logged-in student submits a test.</p>';
}
function renderAdminTests(){
  const q=($("#admin-test-search")?.value||"").toLowerCase(),f=$("#admin-test-filter")?.value||"";
  let rows=tests.filter(t=>(!f||categoryOf(t)===f)&&(!q||(t.title+" "+t.id+" "+categoryOf(t)).toLowerCase().includes(q)));
  const count=$("#admin-tests-count");
  if(count)count.textContent=rows.length+" / "+tests.length+" tests shown — Long "+tests.filter(t=>categoryOf(t)==="long").length+" · PYQ "+tests.filter(t=>categoryOf(t)==="pyq").length+" · Grand "+tests.filter(t=>categoryOf(t)==="grand").length+" · Full "+tests.filter(t=>categoryOf(t)==="practice").length+" · Mini "+tests.filter(t=>categoryOf(t)==="mini").length;
  const perTest={};
  (adminData.overview?.testStats||[]).forEach(x=>{perTest[x.testId]={participants:x.participants,attempts:x.attempts}});
  if(!adminData.overview&&adminData.loaded)adminData.results.forEach(x=>{
    const e=perTest[x.testId]||(perTest[x.testId]={people:new Set(),attempts:0});
    e.people.add(x.userId||x.userEmail);e.attempts++});
  const partText=t=>{
    if(!adminData.loaded&&!adminData.overview)return "👥 Participants: —";
    const e=perTest[t.id];
    if(!e)return "👥 0 participants · 0 attempts";
    const n=e.participants??(e.people?e.people.size:0);
    return `👥 ${n} participant(s) · ${e.attempts} attempt(s)`};
  const row=t=>`
    <div class="result-row"><div><strong>${esc(t.title)}</strong><br>
    <span class="muted">${CATEGORY_LABEL[categoryOf(t)]}${t.type==="mini"?" · Unit "+esc(t.unit??"—"):""} · ${t.questions.length} questions · ${t.durationMinutes||"—"} min<br>${partText(t)}</span></div>
    <div class="admin-row-actions">
      <button class="btn ghost small" type="button" data-admin-edit="${esc(t.id)}">Edit</button>
      <button class="btn danger small" type="button" data-admin-delete="${esc(t.id)}">Delete</button>
    </div></div>`;
  $("#admin-tests-list").innerHTML=rows.length?["long","pyq","grand","practice","mini"].map(cat=>{
    const g=rows.filter(t=>categoryOf(t)===cat);
    return g.length?`<h5 class="admin-group-head">${CATEGORY_LABEL[cat]} <span>${g.length}</span></h5>`+g.map(row).join(""):"";
  }).join(""):'<p class="muted">No tests match this search/filter.</p>';
  if(typeof xlRefreshTargets==="function")xlRefreshTargets();
}
/* Admin detail = FULL PAGE, panel ke neeche nahi */
function openAdminDetail(title,html){
  $("#admin-detail-title").textContent=title;
  $("#admin-detail-body").innerHTML=html;
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-admin-detail"));
  window.scrollTo({top:0});
}
$("#admin-detail-back").onclick=()=>openMorePage("admin");
async function showAdminUser(id){
  openAdminDetail("Participant Detail",'<p class="muted">Loading participant detail…</p>');
  try{
    const d=await api("/api/admin-users?id="+encodeURIComponent(id),{},30000),u=d.user;
    openAdminDetail(u.name,`<div class="card">
      <h3>${esc(u.name)} ${u.role==="admin"?'<span class="role-pill">Admin</span>':""}</h3>
      <p class="muted">📧 ${esc(u.email)} · ${phoneText(u)} · joined ${fmtDate(u.createdAt)} · ${u.attempts} submitted · avg ${u.avgPercent==null?"—":u.avgPercent+"%"} · best ${u.bestPercent==null?"—":u.bestPercent+"%"} · accuracy ${u.accuracy==null?"—":u.accuracy+"%"}</p>
      <h4 class="admin-h">All Mock Attempts by This User</h4>
      ${d.attempts.length?d.attempts.map(a=>a.status==="submitted"
        ?resultRow({...a,userName:u.name,userEmail:u.email,userPhone:u.phone||""})
        :`<div class="result-row"><div><strong>${esc(a.title)}</strong><br><span class="muted">Started ${fmtDate(a.startedAt)} · not submitted</span></div></div>`).join("")
        :'<p class="muted">This participant has not attempted any test yet.</p>'}
    </div>`);
  }catch(e){openAdminDetail("Participant Detail",errBox(e.message))}
}
async function showAdminResult(id){
  openAdminDetail("Answer Review",'<p class="muted">Loading answer review…</p>');
  try{
    const d=await api("/api/admin-results?id="+encodeURIComponent(id),{},30000),x=d.result;
    openAdminDetail(x.title,`<div class="card">
      <h3>${esc(x.title)} — ${esc(x.userName)}</h3>
      <p class="muted">📧 ${esc(x.userEmail)}${x.userPhone?" · 📱 "+esc(x.userPhone):""} · ${fmtDate(x.submittedAt)} · score ${x.score}/${x.max} (${x.percent}%) · ${x.correct} correct · ${x.wrong} wrong · ${x.skipped} skipped</p>
      ${breakdownHTML(x.review||[])}
      </div>
      ${(x.review||[]).map((q,i)=>`
        <article class="card review-card ${q.verdict}">
          <p class="verdict ${q.verdict==="correct"?"ok":q.verdict==="wrong"?"bad":"skip"}">Q${i+1}${q.part?" · Part "+esc(q.part):""} · ${q.verdict} · ${q.delta>0?"+":""}${q.delta} marks</p>
          <h3>${esc(q.question)}</h3>
          <ol type="A">${q.options.map((o,j)=>`<li class="${j===q.answer?"right":j===q.chosen?"chosen-wrong":""}">${esc(o)}${j===q.answer?" ✓":""}${j===q.chosen&&j!==q.answer?" (student's answer)":""}</li>`).join("")}</ol>
          <p><strong>Explanation:</strong> ${esc(q.explanation||"")}</p>
        </article>`).join("")||'<p class="muted">No answer review is saved for this attempt.</p>'}`);
  }catch(e){openAdminDetail("Answer Review",errBox(e.message))}
}
function openAdminForm(t){
  if(t&&t.grand){openGrandBuilder(t);return} /* Grand Mock hamesha builder me edit hoga */
  adminEditing=t||null;
  const f=$("#admin-test-form");f.hidden=false;
  $("#admin-form-title").textContent=t?"Edit Test — "+t.title:"New Mock Test";
  f.id.value=t?t.id:"";f.title.value=t?t.title:"";f.description.value=t?(t.description||""):"";
  f.type.value=t?t.type:"full";f.unit.value=t&&t.unit!=null?t.unit:"";
  if(f.category)f.category.value=t?categoryOf(t):"practice";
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
["admin-test-search","admin-test-filter"].forEach(id=>{const el=$("#"+id);if(el)el.addEventListener("input",renderAdminTests)});
/* Admin: kisi user ka naya password set karo (Participants / Student List se).
   Password sirf server par hash hokar save hota hai; us user ke purane
   session band ho jate hain. Apna password badlo to khud bhi logout. */
let resetTarget=null;
function closeResetPassword(){
  const f=$("#reset-password-form");if(f)f.reset();
  const m=$("#reset-password-msg");if(m){m.textContent="";m.className="form-msg"}
  $("#reset-password-modal").hidden=true;resetTarget=null;
}
function openResetPassword(user){
  resetTarget=user;
  $("#reset-password-target").textContent="Set a new password for "+(user.name||"this user")+" ("+(user.email||"")+"):";
  const m=$("#reset-password-msg");m.textContent="";m.className="form-msg";
  $("#reset-password-modal").hidden=false;
  $("#reset-password-form").newPassword.focus();
}
$("#reset-password-cancel").onclick=closeResetPassword;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#reset-password-modal").hidden)closeResetPassword()});
$("#reset-password-form").addEventListener("submit",async e=>{
  e.preventDefault();
  if(!resetTarget)return;
  const f=e.target,msg=$("#reset-password-msg"),btn=$("#reset-password-submit");
  const newPassword=f.newPassword.value.trim(),confirmPassword=f.confirmPassword.value.trim();
  if(newPassword.length<8){msg.className="form-msg err";msg.textContent="New password must be at least 8 characters.";return}
  if(newPassword!==confirmPassword){msg.className="form-msg err";msg.textContent="New password and confirm password do not match.";return}
  const target=resetTarget;
  msg.className="form-msg";msg.textContent="Saving new password…";btn.disabled=true;
  try{
    const d=await api("/api/admin-users",{method:"POST",body:JSON.stringify({action:"reset-password",userId:target.id,newPassword,confirmPassword})},30000);
    closeResetPassword();
    if(d.selfReset){doLogout();toast("Your password has been changed. Please log in again with the new password.")}
    else toast("Password changed for "+(target.email||target.name||"user")+". They must log in with the new password.");
  }catch(err){msg.className="form-msg err";msg.textContent=err.message}
  finally{btn.disabled=false}
});
document.addEventListener("click",async e=>{
  const rp=e.target.closest("[data-admin-reset]");
  if(rp){const u=adminData.users.find(x=>x.id===rp.dataset.adminReset);
    if(u)openResetPassword(u);else toast("User details are still loading — please try again in a moment.");return}
  const uv=e.target.closest("[data-admin-user]");if(uv){showAdminUser(uv.dataset.adminUser);return}
  const rv=e.target.closest("[data-admin-result]");if(rv){showAdminResult(rv.dataset.adminResult);return}
  const ed=e.target.closest("[data-admin-edit]");
  if(ed){const t=tests.find(x=>x.id===ed.dataset.adminEdit);if(t)openAdminForm(t);return}
  const del=e.target.closest("[data-admin-delete]");
  if(del){
    const t=tests.find(x=>x.id===del.dataset.adminDelete);
    if(!confirm("Delete test \""+(t?t.title:del.dataset.adminDelete)+"\" for everyone?"))return;
    try{await api("/api/admin-tests",{method:"DELETE",body:JSON.stringify({id:del.dataset.adminDelete})},30000);
      serverTests=serverTests.filter(x=>x.id!==del.dataset.adminDelete);
      serverTests.push({id:del.dataset.adminDelete,deleted:true,questions:[]});
      mergeTests();renderTests();renderAdmin();toast("Test deleted.");
    }catch(err){toast("Delete failed: "+err.message)}
    return;
  }
  const role=e.target.closest("[data-admin-role]");
  if(role){
    try{await api("/api/admin-users",{method:"POST",body:JSON.stringify({userId:role.dataset.adminRole,role:role.dataset.role})},30000);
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
      return o?{...q,id:o.id,unit:o.unit,topic:o.topic,part:o.part||null,marks:o.marks??2,negative:o.negative??0.5,...(o.pattern?{pattern:o.pattern}:{})}:q});
    const cat=String(f.get("category")||(adminEditing?categoryOf(adminEditing):"practice"));
    const secs=adminEditing&&Array.isArray(adminEditing.sections)
      ?adminEditing.sections.map(sec=>({...sec,total:questions.filter(q=>q.part===sec.key).length||sec.total,
          attemptLimit:Math.min(sec.attemptLimit,questions.filter(q=>q.part===sec.key).length||sec.attemptLimit)}))
      :undefined;
    const payload={id:String(f.get("id")||""),title:String(f.get("title")).trim(),
      description:String(f.get("description")||"").trim(),type:cat==="mini"?"mini":String(f.get("type")),
      category:cat,long:cat==="long",pyq:cat==="pyq",
      unit:f.get("unit")===""?null:+f.get("unit"),durationMinutes:+f.get("duration")||15,questions,
      ...(adminEditing&&adminEditing.grand?{grand:true,maxMarks:adminEditing.maxMarks,sections:secs}:{}),
      ...(adminEditing&&!adminEditing.grand&&secs?{maxMarks:adminEditing.maxMarks,sections:secs}:{})};
    const d=payload.id
      ?await api("/api/admin-tests",{method:"PUT",body:JSON.stringify(payload)},30000)
      :await api("/api/admin-tests",{method:"POST",body:JSON.stringify(payload)},30000);
    serverTests=[d.test,...serverTests.filter(x=>x.id!==d.test.id)];
    mergeTests();renderTests();
    msg.className="form-msg ok";msg.textContent="Test saved and updated for everyone.";
    toast("Test updated.");$("#admin-test-form").hidden=true;adminEditing=null;renderAdmin();
  }catch(err){msg.className="form-msg err";msg.textContent=err.message}
});


/* ---------- Excel / CSV se Questions Upload (Admin Panel) ----------
   .xlsx browser me hi padha jata hai (koi bahari library/CDN nahi):
   XLSX = zip ke andar XML, isliye chhota zip-reader + XML parser yahin hai.
   Galat row skip hoti hai, karan row number ke saath dikhta hai;
   sahi rows naya test bana kar ya maujooda test me jod kar save hoti hain
   (save wahi /api/admin-tests se, server bhi validate karta hai). */
const XL_HEADERS=["Question","Option A","Option B","Option C","Option D","Correct Answer","Explanation","Unit","Part","Topic","Marks","Negative"];
const XL_SAMPLE_ROWS=[
  ["Which organelle is known as the powerhouse of the cell?","Ribosome","Mitochondrion","Golgi apparatus","Lysosome","B","Mitochondria produce ATP, which is why they are called the powerhouse of the cell.",2,"B","Cell Biology",2,0.5],
  ["If a train covers 120 km in 2 hours, its average speed is:","40 km/h","50 km/h","60 km/h","80 km/h","C","Speed = distance / time = 120 / 2 = 60 km/h.",0,"A","Numerical Ability",2,0.5],
  ["A mutation that changes a codon to a stop codon is called a:","Missense mutation","Nonsense mutation","Silent mutation","Frameshift mutation","B","A stop codon ends the protein early — a nonsense mutation.",3,"C","Molecular Biology",4,1],
];
const XL_GRAND_SECTIONS=[
  {key:"A",title:"Part A — General Aptitude",total:20,attemptLimit:15,marks:2,negative:0.5},
  {key:"B",title:"Part B — Subject",total:50,attemptLimit:35,marks:2,negative:0.5},
  {key:"C",title:"Part C — Subject Analytical",total:75,attemptLimit:25,marks:4,negative:1},
];
let xlParsed=null; /* {fileName,questions:[],errors:[{row,msg}],totalRows,noExplanation} */
const xlNormHeader=s=>String(s??"").toLowerCase().replace(/[^a-z0-9]/g,"");
const xlCellText=v=>String(v??"").replace(/\r\n?/g,"\n").trim();
function xlDownload(blob,name){
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
function xlCsvText(rows){
  const esc=v=>{const s=String(v??"");return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  return "﻿"+rows.map(r=>r.map(esc).join(",")).join("\r\n")+"\r\n";
}
/* Sample .xlsx banana: zip (store method, bina compression) + sheet XML */
const XL_CRC_TABLE=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function xlCrc32(bytes){let c=0xFFFFFFFF;for(const b of bytes)c=XL_CRC_TABLE[(c^b)&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function xlZipStore(files){ /* files: [{name,text}] -> Blob */
  const enc=new TextEncoder(),chunks=[],central=[];let offset=0;
  const u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>24)&255];
  for(const f of files){
    const name=enc.encode(f.name),data=enc.encode(f.text),crc=xlCrc32(data);
    const local=new Uint8Array([0x50,0x4B,3,4,...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0x21),
      ...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0),...name]);
    chunks.push(local,data);
    central.push(new Uint8Array([0x50,0x4B,1,2,...u16(20),...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0x21),
      ...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0),...u16(0),...u16(0),...u16(0),
      ...u32(0),...u32(offset),...name]));
    offset+=local.length+data.length;
  }
  const centralSize=central.reduce((n,c)=>n+c.length,0);
  const end=new Uint8Array([0x50,0x4B,5,6,...u16(0),...u16(0),...u16(files.length),...u16(files.length),
    ...u32(centralSize),...u32(offset),...u16(0)]);
  return new Blob([...chunks,...central,end],
    {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
const xlXmlEsc=s=>String(s??"").replace(/[<>&"']/g,m=>({"<":"&lt;",">":"&gt;", "&":"&amp;",'"':"&quot;","'":"&apos;"}[m]));
function xlSheetXml(rows,widths){
  const colName=i=>{let s="";i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=(i-m-1)/26}return s};
  const cols=widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("");
  const body=rows.map((r,ri)=>`<row r="${ri+1}">`+r.map((v,ci)=>{
    const ref=colName(ci)+(ri+1);
    return typeof v==="number"
      ?`<c r="${ref}"><v>${v}</v></c>`
      :`<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xlXmlEsc(v)}</t></is></c>`;
  }).join("")+"</row>").join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${body}</sheetData></worksheet>`;
}
function xlSampleXlsx(){
  const guide=[
    ["CSIR NET BY SHWETA — Upload Questions from Excel: Format Guide"],
    [""],
    ["Column","Required?","What to enter"],
    ["Question","Yes","Write the full question"],
    ["Option A / B / C / D","Yes","All four options, each one different"],
    ["Correct Answer","Yes","A, B, C or D — or 1, 2, 3, 4"],
    ["Explanation","No (recommended)","Why the answer is correct — shown in the result review"],
    ["Unit","No","0 = General Aptitude (Part A), 1–13 = syllabus unit"],
    ["Part","Long/Grand/PYQ only","A, B or C"],
    ["Topic","No","e.g. Cell Biology, Genetics"],
    ["Marks","No","Leave blank for Part C = 4, others = 2"],
    ["Negative","No","Leave blank for Part C = 1, others = 0.5"],
    [""],
    ["Note: Enter your questions in the Questions sheet. Do not change the first row (column names)."],
    ["Long/Grand Tests need Part A 20 + Part B 50 + Part C 75 = 145 questions."],
    ["Invalid rows will be skipped during import and the reason will be shown in the Admin Panel."],
  ];
  return xlZipStore([
    {name:"[Content_Types].xml",text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`},
    {name:"_rels/.rels",text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
    {name:"xl/workbook.xml",text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Questions" sheetId="1" r:id="rId1"/><sheet name="Format Guide" sheetId="2" r:id="rId2"/></sheets></workbook>`},
    {name:"xl/_rels/workbook.xml.rels",text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/></Relationships>`},
    {name:"xl/worksheets/sheet1.xml",text:xlSheetXml([XL_HEADERS,...XL_SAMPLE_ROWS],[62,26,26,26,26,15,52,9,9,20,9,10])},
    {name:"xl/worksheets/sheet2.xml",text:xlSheetXml(guide,[34,26,78])},
  ]);
}
/* CSV parser — quotes, comma ke andar newline, ; ya tab separator bhi */
function xlParseCsv(text){
  const src=String(text||"").replace(/^﻿/,"");
  const firstLine=src.split(/\r?\n/)[0]||"";
  const sep=(firstLine.split(";").length>firstLine.split(",").length)?";"
    :(firstLine.includes("\t")&&!firstLine.includes(","))?"\t":",";
  const rows=[];let row=[],cell="",quoted=false;
  for(let i=0;i<src.length;i++){
    const ch=src[i];
    if(quoted){
      if(ch==='"'){if(src[i+1]==='"'){cell+='"';i++}else quoted=false}
      else cell+=ch;
    }else if(ch==='"'&&cell==="")quoted=true;
    else if(ch===sep){row.push(cell);cell=""}
    else if(ch==="\n"||ch==="\r"){
      if(ch==="\r"&&src[i+1]==="\n")i++;
      row.push(cell);cell="";rows.push(row);row=[];
    }else cell+=ch;
  }
  if(cell!==""||row.length){row.push(cell);rows.push(row)}
  return rows;
}
/* XLSX parser — zip central directory + sheet XML (shared/inline strings) */
async function xlUnzipEntries(buffer){
  const bytes=new Uint8Array(buffer),view=new DataView(buffer);
  let eocd=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-22-65536);i--){
    if(view.getUint32(i,true)===0x06054b50){eocd=i;break}
  }
  if(eocd<0)throw new Error("This .xlsx file does not look valid — save it again in Excel and retry, or upload a CSV.");
  const count=view.getUint16(eocd+10,true);let off=view.getUint32(eocd+16,true);
  const dec=new TextDecoder(),entries=new Map();
  for(let n=0;n<count;n++){
    if(view.getUint32(off,true)!==0x02014b50)break;
    const method=view.getUint16(off+10,true),compSize=view.getUint32(off+20,true);
    const nameLen=view.getUint16(off+28,true),extraLen=view.getUint16(off+30,true),commentLen=view.getUint16(off+32,true);
    const localOff=view.getUint32(off+42,true);
    const name=dec.decode(bytes.subarray(off+46,off+46+nameLen));
    entries.set(name,{method,compSize,localOff});
    off+=46+nameLen+extraLen+commentLen;
  }
  async function read(name){
    const e=entries.get(name);if(!e)return null;
    const nameLen=view.getUint16(e.localOff+26,true),extraLen=view.getUint16(e.localOff+28,true);
    const start=e.localOff+30+nameLen+extraLen;
    const comp=bytes.subarray(start,start+e.compSize);
    if(e.method===0)return dec.decode(comp);
    if(e.method!==8)throw new Error("This Excel file uses unsupported compression — save it as CSV and upload.");
    if(typeof DecompressionStream==="undefined")
      throw new Error("This browser could not open the .xlsx file — save it as CSV and upload.");
    const stream=new Blob([comp]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return await new Response(stream).text();
  }
  return {entries,read};
}
const xlXmlDoc=text=>new DOMParser().parseFromString(text,"application/xml");
const xlByLocal=(root,name)=>[...root.getElementsByTagName("*")].filter(el=>el.localName===name);
const xlChildText=(el,name)=>{const c=[...el.children].find(x=>x.localName===name);return c?c.textContent:""};
async function xlParseXlsx(buffer){
  const zip=await xlUnzipEntries(buffer);
  const wbText=await zip.read("xl/workbook.xml");
  if(!wbText)throw new Error("No workbook found in the Excel file — save it in .xlsx format and try again.");
  const wb=xlXmlDoc(wbText);
  const relsText=await zip.read("xl/_rels/workbook.xml.rels");
  const relMap={};
  if(relsText)xlByLocal(xlXmlDoc(relsText),"Relationship").forEach(r=>{
    let target=r.getAttribute("Target")||"";
    if(target.startsWith("/"))target=target.slice(1);
    else if(!target.startsWith("xl/"))target="xl/"+target.replace(/^\.\//,"");
    relMap[r.getAttribute("Id")]=target;
  });
  const sheets=xlByLocal(wb,"sheet").map(s=>({
    name:s.getAttribute("name")||"",
    path:relMap[s.getAttribute("r:id")||s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id")]||"",
  })).filter(s=>s.path&&zip.entries.has(s.path));
  if(!sheets.length)throw new Error("No sheet found in the Excel file.");
  const sheet=sheets.find(s=>/question/i.test(s.name))||sheets[0];
  let shared=[];
  const sharedText=await zip.read("xl/sharedStrings.xml");
  if(sharedText)shared=xlByLocal(xlXmlDoc(sharedText),"si").map(si=>
    xlByLocal(si,"t").filter(t=>!t.closest||!t.closest("rPh")).map(t=>t.textContent).join(""));
  const sheetText=await zip.read(sheet.path);
  if(!sheetText)throw new Error("Could not read the Excel sheet — save it as CSV and try again.");
  const doc=xlXmlDoc(sheetText),rows=[];
  const colIndex=ref=>{let n=0;for(const ch of String(ref||"")){if(ch>="A"&&ch<="Z")n=n*26+(ch.charCodeAt(0)-64);else break}return n-1};
  xlByLocal(doc,"row").forEach(rowEl=>{
    const cells=[];
    [...rowEl.children].filter(c=>c.localName==="c").forEach(c=>{
      const idx=colIndex(c.getAttribute("r"));
      const type=c.getAttribute("t")||"";
      let value="";
      if(type==="inlineStr"){
        const is=[...c.children].find(x=>x.localName==="is");
        value=is?xlByLocal(is,"t").map(t=>t.textContent).join(""):"";
      }else{
        const v=xlChildText(c,"v");
        value=type==="s"?(shared[parseInt(v,10)]??""):v;
      }
      if(idx>=0)cells[idx]=value;else cells.push(value);
    });
    rows.push(cells.map(v=>v??""));
  });
  return rows;
}
async function xlParseFile(file){
  if(!file)throw new Error("Choose a file first.");
  if(file.size>8*1024*1024)throw new Error("File is too large (over 8 MB) — reduce the questions or save it as CSV and upload.");
  const name=(file.name||"").toLowerCase();
  if(name.endsWith(".csv")||file.type==="text/csv")return xlParseCsv(await file.text());
  if(name.endsWith(".xlsx"))return xlParseXlsx(await file.arrayBuffer());
  if(name.endsWith(".xls"))throw new Error("The old .xls format is not supported — use 'Save As → .xlsx' in Excel, or upload a CSV.");
  throw new Error("Upload only .xlsx or .csv files.");
}
/* Rows -> questions, har galat row ka karan row number ke saath */
const XL_ALIASES={
  question:["question","q","prashn","questiontext","sawal"],
  optionA:["optiona","option1","a","option"],
  optionB:["optionb","option2","b"],
  optionC:["optionc","option3","c"],
  optionD:["optiond","option4","d"],
  answer:["correctanswer","answer","correct","correctoption","sahianswer","answerkey","key","ans"],
  explanation:["explanation","solution","vyakhya","reason","exp"],
  unit:["unit","unitno","unitnumber","chapter"],
  part:["part","section","partname"],
  topic:["topic","subject","topicname"],
  marks:["marks","mark","positivemarks"],
  negative:["negative","negativemarking","negativemarks","neg"],
};
function xlAnswerIndex(raw,options){
  const s=xlCellText(raw);
  if(!s)return null;
  const letter=s.toUpperCase().replace(/^OPTION\s*/,"").replace(/[).:\-]$/,"").trim();
  if(/^[A-D]$/.test(letter))return "ABCD".indexOf(letter);
  if(/^[1-4](\.0)?$/.test(s))return parseInt(s,10)-1;
  const byText=options.findIndex(o=>o.toLowerCase()===s.toLowerCase());
  return byText>=0?byText:null;
}
function xlRowsToQuestions(rows){
  const clean=(rows||[]).map(r=>(r||[]).map(xlCellText));
  let headerAt=-1,colMap=null;
  for(let i=0;i<Math.min(clean.length,6);i++){
    const heads=clean[i].map(xlNormHeader),map={};
    for(const [field,aliases] of Object.entries(XL_ALIASES)){
      const at=heads.findIndex(h=>aliases.includes(h));
      if(at>=0)map[field]=at;
    }
    if(map.question!==undefined&&map.optionA!==undefined&&map.answer!==undefined){headerAt=i;colMap=map;break}
  }
  if(headerAt<0)throw new Error("Column names not found. Use these names in the first row: Question, Option A, Option B, Option C, Option D, Correct Answer (download the sample to check).");
  const missing=["question","optionA","optionB","optionC","optionD","answer"].filter(f=>colMap[f]===undefined);
  if(missing.length)throw new Error("These required columns are missing: "+missing.join(", ")+". Download the sample format and fill in that file.");
  const get=(row,field)=>colMap[field]===undefined?"":xlCellText(row[colMap[field]]);
  const questions=[],errors=[],seen=new Set();
  let totalRows=0,noExplanation=0;
  for(let i=headerAt+1;i<clean.length;i++){
    const row=clean[i],rowNo=i+1;
    if(!row.some(c=>c!==""))continue;
    totalRows++;
    if(totalRows>1000){errors.push({row:rowNo,msg:"More than 1000 rows — the remaining rows will not be imported; upload the file in two parts."});break}
    const question=get(row,"question");
    const options=[get(row,"optionA"),get(row,"optionB"),get(row,"optionC"),get(row,"optionD")];
    const problems=[];
    if(!question)problems.push("Question is empty");
    options.forEach((o,j)=>{if(!o)problems.push("Option "+"ABCD"[j]+" is empty")});
    if(options.every(Boolean)&&new Set(options.map(o=>o.toLowerCase())).size!==4)
      problems.push("Two options are identical — all four must be different");
    const answer=xlAnswerIndex(get(row,"answer"),options);
    if(answer===null)problems.push("Correct Answer '"+get(row,"answer")+"' was not understood — enter A/B/C/D or 1–4");
    let unit=null;const unitRaw=get(row,"unit");
    if(unitRaw!==""){
      const m=unitRaw.match(/\d+/);unit=m?parseInt(m[0],10):NaN;
      if(!Number.isInteger(unit)||unit<0||unit>13)problems.push("Unit '"+unitRaw+"' is invalid — enter a value between 0 and 13");
    }
    let part=null;const partRaw=get(row,"part");
    if(partRaw!==""){
      const s=partRaw.toUpperCase().trim();
      const m=s.match(/^(?:PART|SECTION)?\s*[-:]?\s*([ABC])\.?$/)||s.match(/(?:PART|SECTION)\s*[-:]?\s*([ABC])\b/);
      part=m?m[1]:null;
      if(!part)problems.push("Part '"+partRaw+"' is invalid — enter A, B or C");
    }
    let marks=null,negative=null;
    const marksRaw=get(row,"marks"),negRaw=get(row,"negative");
    if(marksRaw!==""){marks=Number(marksRaw);if(!Number.isFinite(marks)||marks<=0||marks>20)problems.push("Marks '"+marksRaw+"' is invalid")}
    if(negRaw!==""){negative=Number(negRaw);if(!Number.isFinite(negative)||negative<0||negative>20)problems.push("Negative '"+negRaw+"' is invalid")}
    if(marks!==null&&negative!==null&&negative>marks)problems.push("Negative marks cannot exceed the marks");
    const dupKey=question.toLowerCase().replace(/\s+/g," ");
    if(question&&seen.has(dupKey))problems.push("This question already appears in the file (duplicate) — it will be skipped");
    if(problems.length){errors.push({row:rowNo,msg:problems.join("; ")});continue}
    seen.add(dupKey);
    const explanation=get(row,"explanation");
    if(!explanation)noExplanation++;
    questions.push({
      id:"xl-"+Date.now().toString(36)+"-"+rowNo+"-"+Math.random().toString(36).slice(2,6),
      unit:unit!==null?unit:(part==="A"?0:null),
      topic:get(row,"topic")||(part==="A"?"General Aptitude":"Custom"),
      question,options,answer,explanation,
      marks:marks!==null?marks:(part==="C"?4:2),
      negative:negative!==null?negative:(part==="C"?1:0.5),
      ...(part?{part}:{}),
      _row:rowNo,
    });
  }
  if(!totalRows)throw new Error("No question rows found below the column names in the file.");
  return {questions,errors,totalRows,noExplanation};
}
/* ---------- Excel upload UI ---------- */
const xlEl=id=>document.getElementById(id);
function xlTargetTest(){
  const v=xlEl("xl-target")?xlEl("xl-target").value:"__new__";
  return v==="__new__"?null:tests.find(t=>t.id===v)||null;
}
function xlRefreshTargets(){
  const sel=xlEl("xl-target");if(!sel)return;
  const cur=sel.value||"__new__";
  sel.innerHTML='<option value="__new__">➕ Create a new test</option>'+
    ["long","pyq","grand","practice","mini"].map(cat=>{
      const g=tests.filter(t=>categoryOf(t)===cat);
      return g.length?`<optgroup label="${esc(CATEGORY_LABEL[cat])}">`+
        g.map(t=>`<option value="${esc(t.id)}">${esc(t.title)} (${t.questions.length} Q)</option>`).join("")+"</optgroup>":"";
    }).join("");
  sel.value=[...sel.options].some(o=>o.value===cur)?cur:"__new__";
  xlSyncTargetUI();
}
function xlPartCounts(qs){
  const c={A:0,B:0,C:0,none:0};
  qs.forEach(q=>{if(q.part&&c[q.part]!==undefined)c[q.part]++;else c.none++});
  return c;
}
function xlTargetProblem(){
  if(!xlParsed||!xlParsed.questions.length)return "Choose a file first — import happens after the preview.";
  const target=xlTargetTest(),qs=xlParsed.questions,counts=xlPartCounts(qs);
  const grandCountsOk=counts.A===20&&counts.B===50&&counts.C===75&&counts.none===0;
  if(!target){
    if(!xlEl("xl-title").value.trim())return "Enter a title for the new test.";
    const cat=xlEl("xl-category").value;
    if((cat==="grand"||cat==="long"||cat==="pyq")&&!grandCountsOk)
      return (cat==="long"?"Long Test":cat==="pyq"?"PYQ Full Paper":"Grand Mock")+" needs Part A 20 + Part B 50 + Part C 75 = 145 questions. Currently in the file: Part A "+counts.A+", Part B "+counts.B+", Part C "+counts.C+(counts.none?", without Part "+counts.none:"")+".";
    if(cat==="mini"){
      const u=+xlEl("xl-unit").value;
      if(!(u>=1&&u<=13))return "Enter a Unit between 1–13 for a Mini Mock.";
    }
    return "";
  }
  const mode=xlEl("xl-mode").value;
  if(target.grand){
    if(mode==="append")return "Append is not available for a complete 145-question paper (145 is fixed) — choose Replace with a full 145-question file, or edit it in the builder.";
    if(!grandCountsOk)return "Replace needs Part A 20 + Part B 50 + Part C 75 = 145 questions. Currently: A "+counts.A+", B "+counts.B+", C "+counts.C+(counts.none?", without Part "+counts.none:"")+".";
  }
  return "";
}
function xlSyncTargetUI(){
  const target=xlTargetTest();
  if(xlEl("xl-new-fields"))xlEl("xl-new-fields").hidden=!!target;
  if(xlEl("xl-mode-wrap"))xlEl("xl-mode-wrap").hidden=!target;
  const note=xlEl("xl-target-note");
  if(note)note.textContent=target
    ?"Selected test: "+target.title+" — currently "+target.questions.length+" questions. "+
      (target.grand?"This is a complete 145-question paper: only Replace works, with a full 145-question (A20+B50+C75) file."
        :"With Append, existing questions stay and new ones are added after them; duplicates already present are skipped.")
    :"A new test will be created and shown to students immediately. Keep the title clear, e.g. 'Full Mock 17'.";
  xlSyncImportBtn();
}
function xlSyncImportBtn(){
  const btn=xlEl("xl-import");if(!btn)return;
  btn.disabled=!!xlTargetProblem();
}
function xlRenderPreview(){
  const box=xlEl("xl-preview"),msg=xlEl("xl-msg");
  if(!xlParsed){box.innerHTML="";xlEl("xl-clear").hidden=true;xlSyncImportBtn();return}
  xlEl("xl-clear").hidden=false;
  const {questions,errors,totalRows,noExplanation,fileName}=xlParsed;
  const counts=xlPartCounts(questions);
  const problem=xlTargetProblem();
  box.innerHTML=`
    <div class="xl-summary">
      <span>📄 ${esc(fileName)}</span>
      <span class="ok">✓ ${questions.length} valid questions</span>
      ${errors.length?`<span class="bad">✗ ${errors.length} invalid rows will be skipped</span>`:""}
      <span>Total ${totalRows} rows</span>
      ${(counts.A||counts.B||counts.C)?`<span>Part A ${counts.A} · B ${counts.B} · C ${counts.C}${counts.none?" · without Part "+counts.none:""}</span>`:""}
      ${noExplanation?`<span>${noExplanation} have an empty explanation</span>`:""}
    </div>
    ${errors.length?`<div class="xl-errors"><strong>These rows will not be imported — fix them in Excel and upload again:</strong>
      <ul>${errors.slice(0,30).map(e=>`<li><strong>Row ${e.row}:</strong> ${esc(e.msg)}</li>`).join("")}</ul>
      ${errors.length>30?`<p class="muted small">…and ${errors.length-30} more invalid rows</p>`:""}</div>`:""}
    ${questions.length?`<div class="xl-table-wrap"><table class="xl-table">
      <thead><tr><th>Row</th><th>Question</th><th>Correct</th><th>Unit</th><th>Part</th><th>Topic</th></tr></thead>
      <tbody>${questions.slice(0,6).map(q=>`<tr><td>${q._row}</td><td>${esc(q.question.slice(0,110))}${q.question.length>110?"…":""}</td>
        <td><strong>${"ABCD"[q.answer]}</strong></td><td>${q.unit??"—"}</td><td>${esc(q.part||"—")}</td><td>${esc(q.topic)}</td></tr>`).join("")}</tbody>
    </table></div>
    ${questions.length>6?`<p class="muted small">Showing the first 6 in the preview — all ${questions.length} will be imported.</p>`:""}`:""}`;
  msg.className="form-msg "+(questions.length&&!problem?"ok":"err");
  msg.textContent=!questions.length
    ?"No valid questions found — fix the errors above and choose the file again."
    :problem||("Preview looks good — click Import to save "+questions.length+" questions will be saved.");
  xlSyncImportBtn();
}
async function xlHandleFile(file){
  const msg=xlEl("xl-msg");
  msg.className="form-msg";msg.textContent="Reading the file…";
  try{
    const rows=await xlParseFile(file);
    xlParsed={fileName:file.name,...xlRowsToQuestions(rows)};
    xlRenderPreview();
  }catch(err){
    xlParsed=null;xlRenderPreview();
    msg.className="form-msg err";msg.textContent=err.message;
  }
}
function xlCleanQuestions(qs,fillUnit){
  return qs.map(q=>{
    const {_row,...rest}=q;
    return {...rest,unit:rest.unit!==null&&rest.unit!==undefined?rest.unit:(fillUnit??null)};
  });
}
async function xlImport(){
  const msg=xlEl("xl-msg"),btn=xlEl("xl-import");
  const problem=xlTargetProblem();
  if(problem){msg.className="form-msg err";msg.textContent=problem;return}
  const target=xlTargetTest();
  const mode=target?xlEl("xl-mode").value:"new";
  if(target&&mode==="replace"&&!confirm("The existing "+target.questions.length+" questions in \""+target.title+"\" will be removed and the "+xlParsed.questions.length+" Excel questions kept. Are you sure?"))return;
  btn.disabled=true;msg.className="form-msg";msg.textContent="Importing…";
  try{
    let payload,imported=xlParsed.questions.length,skippedDup=0;
    if(!target){
      const cat=xlEl("xl-category").value,isGrand=cat==="grand"||cat==="long"||cat==="pyq";
      const unit=cat==="mini"?+xlEl("xl-unit").value:null;
      const questions=xlCleanQuestions(xlParsed.questions,unit);
      let sections,maxMarks;
      if(isGrand){sections=XL_GRAND_SECTIONS.map(s=>({...s}));maxMarks=200}
      payload={id:"",title:xlEl("xl-title").value.trim(),
        description:cat==="pyq"?"Complete PYQ paper based on the session pattern — uploaded from Excel (not the official PYQ paper). Part A 20 (attempt 15), Part B 50 (attempt 35), Part C 75 (attempt 25). 200 marks, 3 hours."
          :isGrand?"Real CSIR NET pattern: Part A 20 (attempt 15), Part B 50 (attempt 35), Part C 75 (attempt 25). 200 marks, 3 hours."
          :"Mock test uploaded from Excel — with an explanation for every answer.",
        type:cat==="mini"?"mini":"full",category:cat,long:cat==="long",pyq:cat==="pyq",
        grand:isGrand,unit,durationMinutes:+xlEl("xl-duration").value||(isGrand?180:60),
        ...(sections?{sections,maxMarks}:{}),questions};
    }else{
      const existingKeys=new Set(target.questions.map(q=>String(q.question).toLowerCase().replace(/\s+/g," ")));
      let fresh=xlCleanQuestions(xlParsed.questions,target.type==="mini"?target.unit:null);
      if(mode==="append"){
        const before=fresh.length;
        fresh=fresh.filter(q=>!existingKeys.has(q.question.toLowerCase().replace(/\s+/g," ")));
        skippedDup=before-fresh.length;
        if(!fresh.length)throw new Error("All questions already exist in this test — nothing new was imported.");
      }
      imported=fresh.length;
      const questions=mode==="append"?[...target.questions,...fresh]:fresh;
      let sections=Array.isArray(target.sections)&&target.sections.length
        ?target.sections.map(sec=>{
            const total=questions.filter(q=>q.part===sec.key).length;
            return {...sec,total:total||sec.total,
              attemptLimit:Math.min(sec.attemptLimit||total,total||sec.attemptLimit||0)};
          }):undefined;
      const maxMarks=sections?Math.round(sections.reduce((n,s)=>n+(s.attemptLimit||0)*(s.marks||0),0)*100)/100:null;
      payload={id:target.id,title:target.title,description:target.description||"",
        type:target.type,category:categoryOf(target),long:!!target.long,pyq:!!target.pyq,
        grand:!!target.grand,unit:target.unit??null,
        durationMinutes:target.durationMinutes||60,
        marksPerQuestion:target.marksPerQuestion??2,negativeMarking:target.negativeMarking??0.5,
        ...(sections?{sections,maxMarks}:{maxMarks:null}),questions};
    }
    const d=payload.id
      ?await api("/api/admin-tests",{method:"PUT",body:JSON.stringify(payload)},60000)
      :await api("/api/admin-tests",{method:"POST",body:JSON.stringify(payload)},60000);
    serverTests=[d.test,...serverTests.filter(x=>x.id!==d.test.id)];
    mergeTests();renderTests();renderAdminTests();
    const skipped=xlParsed.errors.length+skippedDup;
    xlParsed=null;xlRenderPreview();
    if(xlEl("xl-target"))xlEl("xl-target").value=d.test.id;
    xlSyncTargetUI();
    msg.className="form-msg ok";
    msg.textContent="✓ Import complete — \""+d.test.title+"\" now has "+d.test.questions.length+
      " questions ("+imported+" new questions added"+(skipped?", "+skipped+" rows skipped":"")+"). It is now visible to students.";
    toast("Excel import complete — "+imported+" questions added.");
    renderAdmin();
  }catch(err){
    msg.className="form-msg err";msg.textContent="Import failed: "+err.message;
  }finally{xlSyncImportBtn()}
}
if(xlEl("xl-file")){
  xlEl("xl-file").addEventListener("change",e=>{
    const file=e.target.files&&e.target.files[0];e.target.value="";
    if(file)xlHandleFile(file);
  });
  xlEl("xl-target").addEventListener("change",()=>{xlSyncTargetUI();xlRenderPreview()});
  xlEl("xl-mode").addEventListener("change",()=>{xlSyncTargetUI();xlRenderPreview()});
  ["xl-title","xl-unit"].forEach(id=>xlEl(id).addEventListener("input",()=>{xlSyncImportBtn();
    if(xlParsed)xlRenderPreview()}));
  xlEl("xl-category").addEventListener("change",()=>{
    const cat=xlEl("xl-category").value;
    xlEl("xl-duration").value=cat==="grand"||cat==="long"||cat==="pyq"?180:cat==="mini"?15:60;
    if(xlParsed)xlRenderPreview();else xlSyncImportBtn();
  });
  xlEl("xl-import").onclick=xlImport;
  xlEl("xl-clear").onclick=()=>{xlParsed=null;xlRenderPreview();xlEl("xl-msg").textContent=""};
  xlEl("xl-sample-csv").onclick=()=>{
    xlDownload(new Blob([xlCsvText([XL_HEADERS,...XL_SAMPLE_ROWS])],{type:"text/csv;charset=utf-8"}),
      "CSIR-NET-Questions-Sample.csv");
    toast("Sample CSV downloaded — open it in Excel and add your questions.");
  };
  xlEl("xl-sample-xlsx").onclick=()=>{
    xlDownload(xlSampleXlsx(),"CSIR-NET-Questions-Sample.xlsx");
    toast("Sample Excel downloaded — add your questions in the Questions sheet.");
  };
  xlRefreshTargets();
}

/* ---------- Grand Mock Builder (Admin Panel) ----------
   Admin yahin se Grand Mock banata/edit karta hai — Part A 20 / B 50 / C 75,
   attempt 15/35/25, marks +2/+2/+4, negative −0.5/−0.5/−1, 180 minute.
   Save /api/admin-tests se hota hai (server bhi counts validate karta hai),
   isliye naya Grand Mock seedha Mock list me dikhta hai. */
const GB_PARTS=[
  {key:"A",title:"Part A — General Aptitude",total:20,attemptLimit:15,marks:2,negative:0.5},
  {key:"B",title:"Part B — Subject",total:50,attemptLimit:35,marks:2,negative:0.5},
  {key:"C",title:"Part C — Subject Analytical",total:75,attemptLimit:25,marks:4,negative:1},
];
const GB_DRAFT_KEY="csir_grand_draft_v1";
let gb=null; /* {editingId,part,parts:{A:[],B:[],C:[]},editingQ:{part,index}|null,initial:string} */
const gbDef=key=>GB_PARTS.find(p=>p.key===key);
const gbNewQid=part=>"gb-"+part.toLowerCase()+"-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7);
function gbSettings(){
  return GB_PARTS.map(d=>({key:d.key,title:d.title,total:d.total,
    attemptLimit:Math.floor(+$("#gb-attempt-"+d.key).value)||0,
    marks:+$("#gb-marks-"+d.key).value,negative:+$("#gb-negative-"+d.key).value}));
}
function gbStateJSON(){
  return JSON.stringify({editingId:gb.editingId,title:$("#gb-title").value,description:$("#gb-description").value,
    durationMinutes:+$("#gb-duration").value,settings:gbSettings(),parts:gb.parts});
}
function gbSaveDraft(){try{localStorage.setItem(GB_DRAFT_KEY,gbStateJSON())}catch{}}
function gbLoadDraft(){try{return JSON.parse(localStorage.getItem(GB_DRAFT_KEY))}catch{return null}}
function gbApplyState(st){
  $("#gb-title").value=st.title||"";$("#gb-description").value=st.description||"";
  $("#gb-duration").value=st.durationMinutes||180;
  (st.settings||[]).forEach(s=>{const d=gbDef(s.key);if(!d)return;
    $("#gb-attempt-"+d.key).value=s.attemptLimit??d.attemptLimit;
    $("#gb-marks-"+d.key).value=s.marks??d.marks;
    $("#gb-negative-"+d.key).value=s.negative??d.negative;});
  gb.parts={A:[...(st.parts?.A||[])],B:[...(st.parts?.B||[])],C:[...(st.parts?.C||[])]};
}
function gbStateFromTest(t){
  const secs={};(t.sections||[]).forEach(s=>secs[String(s.key).toUpperCase()]=s);
  const parts={A:[],B:[],C:[]};
  (t.questions||[]).forEach(q=>{const k=String(q.part||"").toUpperCase();if(parts[k])parts[k].push({...q,part:k})});
  return {editingId:t.id,title:t.title,description:t.description||"",durationMinutes:t.durationMinutes||180,
    settings:GB_PARTS.map(d=>({key:d.key,title:(secs[d.key]&&secs[d.key].title)||d.title,total:d.total,
      attemptLimit:secs[d.key]?.attemptLimit??d.attemptLimit,marks:secs[d.key]?.marks??d.marks,
      negative:secs[d.key]?.negative??d.negative})),parts};
}
function openGrandBuilder(test){
  if(!isAdmin()){toast("Admin access only.");return}
  const editingId=test?test.id:null;
  let st=test?gbStateFromTest(test):null;
  const draft=gbLoadDraft();
  const draftUsable=draft&&(draft.editingId||null)===editingId&&
    ((draft.parts&&(draft.parts.A?.length||draft.parts.B?.length||draft.parts.C?.length))||editingId);
  if(draftUsable&&JSON.stringify(draft)!==JSON.stringify(st)){
    if(confirm("An unsaved draft of this Grand Mock was found on this device. Open the draft? (Cancel = "+(test?"saved version":"new blank Grand Mock")+")"))st=draft;
  }
  if(!st){
    const n=tests.filter(t=>t.grand).reduce((m,t)=>{
      const a=String(t.id).match(/^grand-(\d+)$/),b=String(t.title).match(/Grand Mock\s+(\d+)/i);
      return Math.max(m,a?+a[1]:0,b?+b[1]:0)},0)+1;
    st={editingId:null,title:"Grand Mock "+n+" — Full CSIR NET Pattern (145 Questions)",
      description:"Real CSIR NET pattern: Part A 20 General Aptitude (attempt any 15, +2 / -0.5), Part B 50 Subject (attempt any 35, +2 / -0.5), Part C 75 Subject Analytical (attempt any 25, +4 / -1). 200 marks, 3 hours.",
      durationMinutes:180,settings:GB_PARTS.map(d=>({...d})),parts:{A:[],B:[],C:[]}};
  }
  gb={editingId,part:"A",parts:{A:[],B:[],C:[]},editingQ:null,initial:""};
  gbApplyState(st);
  gb.initial=gbStateJSON();
  $("#gb-heading").textContent=test?"🏆 Edit Grand Mock — "+test.title:"🏆 New Grand Mock Builder";
  $("#gb-bulk").value="";$("#gb-bulk-msg").textContent="";$("#gb-msg").textContent="";
  gbResetQForm();
  setExamChrome(false);
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-grand-builder"));
  $$(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.nav==="more"));
  window.scrollTo({top:0});
  renderGB();
}
function gbBackToAdmin(){
  if(gb&&gbStateJSON()!==gb.initial)toast("Draft saved on this device — it will reopen next time you open the builder.");
  openMorePage("admin");showAdminTab("tests");
}
$("#gb-back").onclick=gbBackToAdmin;
$("#admin-new-grand").onclick=()=>openGrandBuilder(null);
document.addEventListener("click",e=>{
  const tab=e.target.closest("[data-gb-part]");
  if(tab&&gb){gb.part=tab.dataset.gbPart;gbResetQForm();renderGB()}
});
function gbValidate(){
  const errors=[];
  if(!$("#gb-title").value.trim())errors.push("Enter a title.");
  const dur=+$("#gb-duration").value;
  if(!(dur>=1&&dur<=180))errors.push("Duration must be between 1–180 minutes (real exam = 180).");
  gbSettings().forEach(s=>{
    const d=gbDef(s.key),n=gb.parts[s.key].length;
    if(n!==d.total)errors.push(`Part ${s.key}: ${n}/${d.total} questions — ${n<d.total?(d.total-n)+" more needed":(n-d.total)+" too many, remove some"}.`);
    if(!(s.attemptLimit>=1&&s.attemptLimit<=d.total))errors.push(`Part ${s.key} attempt limit must be between 1 and ${d.total}.`);
    if(!(s.marks>0))errors.push(`Part ${s.key} marks must be greater than 0.`);
    if(!(s.negative>=0&&s.negative<=s.marks))errors.push(`Part ${s.key} negative marking must be between 0 and the marks.`);
    gb.parts[s.key].forEach((q,i)=>{
      if(!String(q.question||"").trim()||!Array.isArray(q.options)||q.options.length!==4||
         q.options.some(o=>!String(o).trim())||!(q.answer>=0&&q.answer<=3))
        errors.push(`Part ${s.key} question ${i+1} is incomplete (question + 4 options + correct answer required).`);
    });
  });
  return errors;
}
function renderGB(){
  if(!gb)return;
  const settings=gbSettings();
  $("#gb-progress").innerHTML=GB_PARTS.map(d=>{
    const n=gb.parts[d.key].length,cls=n===d.total?"ok":n>d.total?"over":"";
    return `<div class="gb-prog ${cls}"><strong>Part ${d.key} · ${n}/${d.total}</strong>
      <small>${n===d.total?"✓ Complete":n<d.total?(d.total-n)+" questions remaining":(n-d.total)+" too many — remove some"}</small>
      <div class="admin-bar"><i style="width:${Math.min(100,n/d.total*100)}%"></i></div></div>`;
  }).join("");
  GB_PARTS.forEach(d=>{
    const n=gb.parts[d.key].length;
    $("#gb-count-"+d.key).textContent=n+"/"+d.total;
    const tab=$(`[data-gb-part="${d.key}"]`);
    tab.classList.toggle("active",gb.part===d.key);
    tab.classList.toggle("ok",n===d.total);
    tab.classList.toggle("over",n>d.total);
  });
  const max=settings.reduce((n,s)=>n+(s.attemptLimit||0)*(s.marks||0),0);
  $("#gb-maxmarks").textContent=`Total marks (attempt limit × marks): ${Math.round(max*100)/100} · Total questions: ${GB_PARTS.reduce((n,d)=>n+gb.parts[d.key].length,0)}/145`;
  const d=gbDef(gb.part),list=gb.parts[gb.part];
  $("#gb-part-title").textContent=`${d.title} (${list.length}/${d.total} questions)`;
  $("#gb-list-count").textContent=`— ${list.length} added`;
  $("#gb-question-list").innerHTML=list.length?list.map((q,i)=>`
    <div class="gb-qrow"><span class="gb-qnum">${gb.part}${i+1}</span>
      <div class="gb-qbody"><strong>${esc(q.question)}</strong>
      <small>${q.options.map((o,j)=>"ABCD"[j]+". "+esc(o)).join(" · ")}</small>
      <small>Correct: <strong>${"ABCD"[q.answer]}</strong>${q.unit!=null?" · Unit "+esc(q.unit):""}${q.topic?" · "+esc(q.topic):""}${q.explanation?" · "+esc(q.explanation):""}</small></div>
      <div class="admin-row-actions">
        <button class="btn ghost small" type="button" data-gb-move="${i}" data-dir="-1" ${i===0?"disabled":""} aria-label="Move up">↑</button>
        <button class="btn ghost small" type="button" data-gb-move="${i}" data-dir="1" ${i===list.length-1?"disabled":""} aria-label="Move down">↓</button>
        <button class="btn ghost small" type="button" data-gb-editq="${i}">Edit</button>
        <button class="btn danger small" type="button" data-gb-delq="${i}">Delete</button>
      </div></div>`).join("")
    :`<p class="muted">Part ${gb.part} has no questions yet. Bulk paste/import above or add them one by one — ${d.total} needed in total.</p>`;
  const errors=gbValidate();
  const box=$("#gb-validate");
  box.className="gb-validate"+(errors.length?"":" ok");
  box.innerHTML=errors.length
    ?`<strong>Fix these before saving:</strong><ul>${errors.slice(0,12).map(e=>`<li>${esc(e)}</li>`).join("")}</ul>${errors.length>12?`<p class="muted small">…and ${errors.length-12} more issues</p>`:""}`
    :`<strong>✓ All good — 145 questions complete.</strong> Click Save and the Grand Mock will appear in the Mock list for students.`;
  gbSaveDraft();
}
["gb-title","gb-description","gb-duration",
 ...GB_PARTS.flatMap(d=>["gb-attempt-"+d.key,"gb-marks-"+d.key,"gb-negative-"+d.key])
].forEach(id=>$("#"+id).addEventListener("input",renderGB));

/* --- Bulk paste / import parser: text blocks ya JSON --- */
function gbAnswerValue(v){
  if(typeof v==="string"){
    const s=v.trim().toUpperCase();
    if(/^[A-D]$/.test(s))return "ABCD".indexOf(s);
    if(/^[1-4]$/.test(s))return +s-1;
    return null;
  }
  if(Number.isInteger(v)){if(v>=0&&v<=3)return v;if(v===4)return 3}
  return null;
}
function gbNormalizeImported(q,part,i){
  if(!q||typeof q!=="object")throw new Error("Question "+(i+1)+" is not in a valid format.");
  let options=q.options;
  if(!Array.isArray(options))options=[q.optionA,q.optionB,q.optionC,q.optionD].filter(x=>x!==undefined);
  const answer=gbAnswerValue(q.answer!==undefined?q.answer:(q.correctAnswer!==undefined?q.correctAnswer:q.correct));
  const question=String(q.question||q.q||"").trim();
  if(!question||!Array.isArray(options)||options.length!==4||options.some(o=>!String(o).trim())||answer===null)
    throw new Error("Question "+(i+1)+" needs a question, 4 options and the correct answer (0–3 / 1–4 / A–D).");
  const unit=q.unit===undefined||q.unit===null||q.unit===""?(part==="A"?0:null):Number(q.unit);
  return {id:String(q.id||gbNewQid(part)),part,unit:Number.isFinite(unit)?unit:null,
    topic:String(q.topic||q.subject||(part==="A"?"General Aptitude":"Custom")),
    question,options:options.map(o=>String(o).trim()),answer,
    explanation:String(q.explanation||q.solution||""),
    ...(q.pattern?{pattern:String(q.pattern)}:{})};
}
function gbParseBulk(text,part){
  const raw=String(text||"").trim();
  if(!raw)throw new Error("Paste questions or import a file first.");
  if(raw.startsWith("[")||raw.startsWith("{")){
    let data;try{data=JSON.parse(raw)}catch{throw new Error("Invalid JSON — check brackets/commas, or use the text format.")}
    let arr=Array.isArray(data)?data:(data.questions||(Array.isArray(data.tests)&&data.tests[0]&&data.tests[0].questions)||null);
    if(Array.isArray(arr)&&arr[0]&&Array.isArray(arr[0].questions))arr=arr[0].questions; /* grand-mocks.json jaisi tests list */
    if(!Array.isArray(arr))throw new Error('JSON must contain a list of questions: [{"question":…,"options":[…],"answer":0}]');
    /* Poora Grand Mock JSON paste ho to sirf is Part wale lo */
    if(arr.some(q=>q&&q.part))arr=arr.filter(q=>String(q.part||"").toUpperCase()===part);
    if(!arr.length)throw new Error("No Part "+part+" questions were found in this JSON.");
    if(arr.length>200)throw new Error("Import at most 200 questions at a time.");
    return arr.map((q,i)=>gbNormalizeImported(q,part,i));
  }
  const blocks=raw.split(/\n\s*\n/).map(b=>b.trim()).filter(Boolean);
  if(blocks.length>200)throw new Error("Import at most 200 questions at a time.");
  return blocks.map((block,i)=>{
    const lines=block.split("\n").map(s=>s.trim()).filter(Boolean);
    let answer=null,explanation="",rest=[];
    lines.forEach(line=>{
      const am=line.match(/^(?:answer|correct(?:\s*answer)?|ans)\s*[:\-]?\s*([1-4A-Da-d])\.?$/i);
      const em=line.match(/^(?:explanation|solution|exp)\s*[:\-]\s*(.*)$/i);
      if(am)answer=gbAnswerValue(am[1]);
      else if(em)explanation=em[1];
      else if(explanation)explanation+=" "+line;
      else rest.push(line);
    });
    /* Bina Answer:/Explanation: marker wala purana 7-line format */
    if(answer===null){
      if(rest.length<6)throw new Error("Block "+(i+1)+": question, 4 options, correct number (1–4), explanation — 7 lines required.");
      answer=gbAnswerValue(rest[5]);
      if(answer===null)throw new Error("Block "+(i+1)+": enter the correct option number 1–4 on the 6th line.");
      explanation=rest.slice(6).join(" ");rest=rest.slice(0,5);
    }
    const optIdx=rest.findIndex(l=>/^[A-Da-d][).:\-]\s+/.test(l));
    let question,options;
    if(optIdx>=0){
      question=rest.slice(0,optIdx).join(" ");options=rest.slice(optIdx,optIdx+4);
      if(options.length!==4)throw new Error("Block "+(i+1)+": 4 options (A–D) more needed.");
    }else{
      if(rest.length<5)throw new Error("Block "+(i+1)+": 4 options are required after the question.");
      question=rest[0];options=rest.slice(1,5);
    }
    question=question.replace(/^\d+[).:\-]\s*/,"").trim();
    options=options.map(o=>o.replace(/^[A-Da-d][).:\-]\s*/,"").trim());
    return gbNormalizeImported({question,options,answer,explanation},part,i);
  });
}
function gbImportBulk(replace){
  const msg=$("#gb-bulk-msg");
  try{
    const qs=gbParseBulk($("#gb-bulk").value,gb.part);
    gb.parts[gb.part]=replace?qs:[...gb.parts[gb.part],...qs];
    gbResetQForm();renderGB();
    const d=gbDef(gb.part),n=gb.parts[gb.part].length;
    msg.className="form-msg ok";
    msg.textContent=`✓ ${qs.length} questions ${replace?"replaced in":"added to"} Part ${gb.part} — now ${n}/${d.total}.`+
      (n>d.total?" Too many questions — delete some.":n<d.total?" "+(d.total-n)+" more needed.":" Part complete!");
    $("#gb-bulk").value="";
  }catch(err){msg.className="form-msg err";msg.textContent=err.message}
}
$("#gb-bulk-append").onclick=()=>gbImportBulk(false);
$("#gb-bulk-replace").onclick=()=>{if(gb.parts[gb.part].length&&!confirm("The existing "+gb.parts[gb.part].length+" questions in Part "+gb.part+" will be replaced with the pasted ones. Are you sure?"))return;gbImportBulk(true)};
$("#gb-file").addEventListener("change",async e=>{
  const file=e.target.files&&e.target.files[0];e.target.value="";
  if(!file)return;
  const m=$("#gb-bulk-msg");
  try{
    if(/\.(xlsx|csv)$/i.test(file.name)){
      /* Excel/CSV: wahi format jo Admin > Tests > Excel Upload ka hai.
         Part column bhara ho to sirf is Part wale, warna saare is Part me. */
      const parsed=xlRowsToQuestions(await xlParseFile(file));
      const mine=parsed.questions.filter(q=>!q.part||q.part===gb.part);
      const otherPart=parsed.questions.length-mine.length;
      if(!mine.length)throw new Error("No Part "+gb.part+" questions were found in this file"+
        (otherPart?" ("+otherPart+" belong to other Parts)":"")+".");
      gb.parts[gb.part]=[...gb.parts[gb.part],...mine.map(q=>{
        const {_row,...rest}=q;
        return {...rest,id:gbNewQid(gb.part),part:gb.part,
          unit:rest.unit!==null&&rest.unit!==undefined?rest.unit:(gb.part==="A"?0:null)};
      })];
      gbResetQForm();renderGB();
      const d=gbDef(gb.part),n=gb.parts[gb.part].length;
      m.className="form-msg ok";
      m.textContent=`✓ Added ${mine.length} questions to Part ${gb.part} — now ${n}/${d.total}.`+
        (parsed.errors.length?" "+parsed.errors.length+" invalid rows skipped (first: Row "+parsed.errors[0].row+" — "+parsed.errors[0].msg+").":"")+
        (otherPart?" "+otherPart+" belonged to other Parts and were not added.":"")+
        (n>d.total?" Too many questions — delete some.":n<d.total?" "+(d.total-n)+" more needed.":" Part complete!");
      return;
    }
    $("#gb-bulk").value=await file.text();gbImportBulk(false);
  }catch(err){m.className="form-msg err";m.textContent="Could not read the file: "+err.message}
});

/* --- Structured one-question form --- */
function gbResetQForm(){
  if(!gb)return;gb.editingQ=null;
  ["gb-q-question","gb-q-opt-0","gb-q-opt-1","gb-q-opt-2","gb-q-opt-3","gb-q-topic","gb-q-explanation"]
    .forEach(id=>$("#"+id).value="");
  $("#gb-q-answer").value="0";
  $("#gb-q-unit").value=gb.part==="A"?"0":"";
  $("#gb-qform-title").textContent="✍️ Add One Question — Part "+gb.part;
  $("#gb-q-save").textContent="➕ Add Question";
  $("#gb-q-cancel").hidden=true;
}
$("#gb-q-cancel").onclick=()=>{gbResetQForm();renderGB()};
$("#gb-qform").addEventListener("submit",e=>{
  e.preventDefault();if(!gb)return;
  const editing=gb.editingQ&&gb.editingQ.part===gb.part?gb.parts[gb.part][gb.editingQ.index]:null;
  const unitRaw=$("#gb-q-unit").value;
  const q={id:editing?editing.id:gbNewQid(gb.part),part:gb.part,
    unit:unitRaw===""?(gb.part==="A"?0:null):+unitRaw,
    topic:$("#gb-q-topic").value.trim()||(gb.part==="A"?"General Aptitude":"Custom"),
    question:$("#gb-q-question").value.trim(),
    options:[0,1,2,3].map(i=>$("#gb-q-opt-"+i).value.trim()),
    answer:+$("#gb-q-answer").value,
    explanation:$("#gb-q-explanation").value.trim(),
    ...(editing&&editing.pattern?{pattern:editing.pattern}:{})};
  if(editing)gb.parts[gb.part][gb.editingQ.index]=q;
  else gb.parts[gb.part].push(q);
  toast(editing?"Question updated.":`Question added — Part ${gb.part} ${gb.parts[gb.part].length}/${gbDef(gb.part).total}.`);
  gbResetQForm();renderGB();
});
document.addEventListener("click",e=>{
  if(!gb||!$("#view-grand-builder").classList.contains("active"))return;
  const ed=e.target.closest("[data-gb-editq]");
  if(ed){
    const i=+ed.dataset.gbEditq,q=gb.parts[gb.part][i];if(!q)return;
    gb.editingQ={part:gb.part,index:i};
    $("#gb-q-question").value=q.question;
    q.options.forEach((o,j)=>$("#gb-q-opt-"+j).value=o);
    $("#gb-q-answer").value=String(q.answer);
    $("#gb-q-unit").value=q.unit??"";
    $("#gb-q-topic").value=q.topic||"";
    $("#gb-q-explanation").value=q.explanation||"";
    $("#gb-qform-title").textContent=`✍️ Edit — Part ${gb.part} Question ${i+1}`;
    $("#gb-q-save").textContent="💾 Update Question";
    $("#gb-q-cancel").hidden=false;
    $("#gb-qform").scrollIntoView({behavior:"smooth",block:"center"});
    return;
  }
  const del=e.target.closest("[data-gb-delq]");
  if(del){
    const i=+del.dataset.gbDelq;
    if(!confirm(`Delete question ${i+1} from Part ${gb.part}?`))return;
    gb.parts[gb.part].splice(i,1);gbResetQForm();renderGB();toast("Question deleted.");
    return;
  }
  const mv=e.target.closest("[data-gb-move]");
  if(mv){
    const i=+mv.dataset.gbMove,j=i+(+mv.dataset.dir),list=gb.parts[gb.part];
    if(j<0||j>=list.length)return;
    [list[i],list[j]]=[list[j],list[i]];gbResetQForm();renderGB();
  }
});

/* --- Save / export / reset --- */
function gbPayload(id){
  const settings=gbSettings();
  const orig=gb.editingId?tests.find(t=>t.id===gb.editingId):null;
  const cat=orig?categoryOf(orig):"grand";
  return {id,title:$("#gb-title").value.trim(),description:$("#gb-description").value.trim(),
    type:"full",unit:null,grand:true,category:cat,long:cat==="long",pyq:cat==="pyq",durationMinutes:+$("#gb-duration").value||180,
    marksPerQuestion:settings[0].marks,negativeMarking:settings[0].negative,
    maxMarks:Math.round(settings.reduce((n,s)=>n+s.attemptLimit*s.marks,0)*100)/100,
    sections:settings,
    questions:GB_PARTS.flatMap(d=>gb.parts[d.key].map(q=>({...q,part:d.key,
      marks:settings.find(s=>s.key===d.key).marks,
      negative:settings.find(s=>s.key===d.key).negative})))};
}
$("#gb-save").onclick=async()=>{
  if(!gb)return;
  const msg=$("#gb-msg"),errors=gbValidate();
  if(errors.length){
    msg.className="form-msg err";msg.textContent="Fix the issues above first: "+errors[0];
    $("#gb-validate").scrollIntoView({behavior:"smooth",block:"center"});return;
  }
  const btn=$("#gb-save");btn.disabled=true;
  msg.className="form-msg";msg.textContent="Saving Grand Mock…";
  try{
    const isEdit=!!gb.editingId;
    const id=gb.editingId||("grand-"+Date.now().toString(36));
    const d=isEdit
      ?await api("/api/admin-tests",{method:"PUT",body:JSON.stringify(gbPayload(id))},60000)
      :await api("/api/admin-tests",{method:"POST",body:JSON.stringify(gbPayload(id))},60000);
    serverTests=[d.test,...serverTests.filter(x=>x.id!==d.test.id)];
    mergeTests();renderTests();
    try{localStorage.removeItem(GB_DRAFT_KEY)}catch{}
    gb.initial=gbStateJSON();
    toast(isEdit?"Grand Mock updated — students will see the new version.":"🏆 New Grand Mock created — it is live in the Mock list!");
    openMorePage("admin");showAdminTab("tests");
  }catch(err){msg.className="form-msg err";msg.textContent="Save failed: "+err.message+" (Your draft is safe on this device.)"}
  finally{btn.disabled=false}
};
$("#gb-export").onclick=()=>{
  if(!gb)return;
  const blob=new Blob([JSON.stringify(gbPayload(gb.editingId||"grand-new"),null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download=(gb.editingId||"grand-mock")+".json";a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast("Grand Mock JSON downloaded — keep it as a backup.");
};
$("#gb-clear-draft").onclick=()=>{
  if(!gb||!confirm("The builder will reset"+(gb.editingId?" to the saved version":" to a blank Grand Mock")+". Are you sure?"))return;
  try{localStorage.removeItem(GB_DRAFT_KEY)}catch{}
  const t=gb.editingId?tests.find(x=>x.id===gb.editingId):null;
  /* gb.initial barabar kar do taaki reset par draft-restore prompt na aaye */
  gb=null;openGrandBuilder(t||null);
};

/* ---------- Boot ---------- */
if(ADMIN_ROUTE){
  document.body.classList.add("admin-page");
  document.title="Admin Panel — CSIR NET BY SHWETA";
  const brand=$(".brand");if(brand){brand.href="/";brand.removeAttribute("data-nav");brand.setAttribute("aria-label","CSIR NET BY SHWETA student site")}
  const topLogout=$("#admin-top-logout");if(topLogout)topLogout.onclick=doLogout;
  updateAuthUI();applyAdminGate(true);
}
loadData().then(async()=>{
  await refreshRole();
  routeFromHash();
  /* Tests load hone ke baad admin data phir bharo — warna panel khali/0 dikhta hai */
  if(currentMore==="admin")renderAdmin();
});
