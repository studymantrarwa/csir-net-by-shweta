"use strict";
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const LS={token:"csir_token",user:"csir_user",results:"csir_results",progress:"csir_exam_progress"};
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
  }catch(e){if(e.name==="AbortError")throw new Error("Server slow hai — dobara try karo.");throw e}
  finally{clearTimeout(to)}
}
window.addEventListener("offline",()=>{$("#offline-banner").hidden=false});
window.addEventListener("online",()=>{$("#offline-banner").hidden=true;toast("Internet wapas aa gaya.")});
if(!navigator.onLine)$("#offline-banner").hidden=false;

/* ---------- Navigation: 4 main tabs + FULL-PAGE More sub-pages ---------- */
const MORE_PAGES=["account","results","syllabus","guide","info","admin","privacy"];
let currentView="home", currentMore=null;
function setHash(h,push){try{history[push?"pushState":"replaceState"](null,"",h)}catch{}}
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
  const h=location.hash.replace("#","");
  if(h.startsWith("more/")){const p=h.slice(5);if(MORE_PAGES.includes(p)){openMorePage(p,false);return}}
  if(["home","mock","mini","more"].includes(h))show(h,null,false);
}
window.addEventListener("popstate",routeFromHash);
document.addEventListener("click",e=>{
  const back=e.target.closest("[data-back-more]");if(back){closeMorePage();return}
  const nav=e.target.closest("[data-nav]");if(nav){show(nav.dataset.nav,nav.dataset.moreTarget);return}
  const tab=e.target.closest("[data-more]");if(tab){openMorePage(tab.dataset.more);return}
  const start=e.target.closest("[data-start]");if(start)openInstructions(start.dataset.start);
});

/* ---------- Data loading ---------- */
async function loadData(){
  const [seedR,grandR,serverR]=await Promise.allSettled([
    fetch("data/tests.json").then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}),
    fetch("data/grand-mocks.json").then(r=>r.ok?r.json():[]).catch(()=>[]),
    api("/api/tests",{},20000),
  ]);
  if(seedR.status==="fulfilled")seed=seedR.value;
  else{$("#full-tests").innerHTML='<p class="muted">Tests load nahi hue. <button class="btn ghost small" onclick="location.reload()">↻ Dobara try karo</button></p>'}
  grandTests=grandR.status==="fulfilled"?(Array.isArray(grandR.value)?grandR.value:(grandR.value.tests||[])):[];
  if(serverR.status==="fulfilled")serverTests=serverR.value.tests||[];
  else{$("#auth-status").textContent="Server se connect nahi ho paya ("+serverR.reason.message+"). Mock tests available hain; results is device par save honge."}
  mergeTests();renderUnits();renderTests();updateAuthUI();
  const full=tests.filter(t=>t.type!=="mini"),mini=tests.filter(t=>t.type==="mini");
  $("#stat-tests").textContent=tests.length;
  $("#stat-questions").textContent=tests.reduce((n,t)=>n+t.questions.length,0);
}
function mergeTests(){
  const byId=new Map();
  [...seed.tests,...grandTests,...serverTests].forEach(t=>byId.set(t.id,t)); /* server override/tombstone sabse upar */
  tests=[...byId.values()].filter(t=>!t.deleted&&Array.isArray(t.questions)&&t.questions.length);
  tests.sort((a,b)=>((b.grand?1:0)-(a.grand?1:0))||String(a.title).localeCompare(String(b.title),undefined,{numeric:true}));
}
function renderUnits(){
  const html=seed.units.map(u=>`
    <article class="unit-card"><span class="unit-no">UNIT ${u.unit}</span>
    <h3>${esc(u.title)}</h3>
    <ul>${(u.topics||[]).map(t=>`<li>${esc(t)}</li>`).join("")}</ul>
    <button class="btn ghost" data-start="mini-${u.unit}">Start Mini Mock ${u.unit}</button></article>`).join("");
  $("#units-grid").innerHTML=html||'<p class="muted">Syllabus load nahi hua.</p>';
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
  const badge=t.grand?"🏆 Grand Mock · Real CSIR Pattern":t.type==="mini"?"Mini Mock · Unit "+esc(t.unit??"—"):"Practice Full Mock";
  return `<article class="test-card ${t.grand?"grand-card":""}">
    <span class="test-badge ${t.type==="mini"?"mini":t.grand?"grand":""}">${badge}</span>
    <h3>${esc(t.title)}</h3><p>${esc(t.description||"Previous-year-pattern practice with explanations.")}</p>
    ${t.grand?'<div class="pattern-strip"><span>Part A · 20 (attempt 15)</span><span>Part B · 50 (attempt 35)</span><span>Part C · 75 (attempt 25)</span></div>':""}
    <div class="test-meta"><span>${t.questions.length} questions</span><span>⏱ ${mins>=60?Math.floor(mins/60)+"h"+(mins%60?" "+mins%60+"m":""):mins+" min"}</span><span>${max} marks</span>${t.grand?"<span>+2/−0.5 · Part C +4/−1</span>":`<span>+${t.marksPerQuestion??2} / −${t.negativeMarking??0.5}</span>`}${best?`<span class="done-pill">✓ Best: ${best.score}/${best.max}</span>`:""}</div>
    <button class="btn primary" data-start="${esc(t.id)}">${best?"Attempt Again":"Start Test"}</button></article>`;
}
function renderTests(){
  const q=($("#mock-search")?.value||"").toLowerCase(),f=$("#mock-filter")?.value||"";
  let full=tests.filter(t=>t.type!=="mini");
  if(f==="grand")full=full.filter(t=>t.grand);
  if(f==="practice")full=full.filter(t=>!t.grand);
  if(f==="attempted")full=full.filter(t=>bestScore(t.id));
  if(f==="pending")full=full.filter(t=>!bestScore(t.id));
  if(q)full=full.filter(t=>(t.title+" "+(t.description||"")).toLowerCase().includes(q));
  $("#full-tests").innerHTML=full.length?full.map(testCard).join(""):'<p class="muted">Is search/filter me koi mock nahi mila.</p>';
  const mq=($("#mini-search")?.value||"").toLowerCase();
  let mini=tests.filter(t=>t.type==="mini");
  if(mq)mini=mini.filter(t=>(t.title+" unit "+t.unit+" "+(t.description||"")).toLowerCase().includes(mq));
  $("#mini-tests").innerHTML=mini.length?mini.map(testCard).join(""):'<p class="muted">Is search me koi mini mock nahi mila.</p>';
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
    <p>${esc(test.description||"")}</p>
    ${secs?`<table class="pattern-table"><thead><tr><th>Part</th><th>Questions</th><th>Attempt karne hain</th><th>Marks</th><th>Negative</th></tr></thead>
    <tbody>${secs.map(s=>`<tr><td><strong>Part ${esc(s.key)}</strong> — ${esc(s.title||"")}</td><td>${s.total}</td><td><strong>${s.attemptLimit}</strong></td><td>+${s.marks} each</td><td>−${s.negative}</td></tr>`).join("")}</tbody></table>
    <p><strong>Kul: ${test.questions.length} questions · ${max} marks · ${test.durationMinutes} minutes (3 hours)</strong> — bilkul real CSIR NET pattern.</p>
    <ul>
      <li>Har Part me attempt limit hai — usse zyada answer select nahi hoga (real exam jaisa). Answer badalna/clear karna kabhi bhi sakte ho.</li>
      <li>Part A = General Aptitude, Part B = Subject, Part C = Higher-order analytical (4 marks wale).</li>
      <li>Negative marking 25% hai — andha guess mat karo, 2 option eliminate ho tabhi attempt karo.</li>
      <li>Palette se kisi bhi question par ja sakte ho. Mark for Review wale baad me dekh lena.</li>
      <li>Timer khatam hote hi test auto-submit ho jayega. Progress auto-save hota hai — page band ho jaye to resume kar sakte ho.</li>
      <li><strong>Submit Test button hamesha screen ke neeche dikhega</strong> — kabhi bhi, kitne bhi attempt par submit kar sakte ho.</li>
    </ul>`
    :`<p><strong>${test.questions.length} questions · ${max} marks · ${test.durationMinutes||test.questions.length*2} minutes · +${test.marksPerQuestion??2} correct · −${test.negativeMarking??0.5} wrong · 0 unattempted.</strong></p>
    <ul><li>Palette se kisi bhi question par ja sakte ho, Mark for Review bhi hai.</li><li><strong>Submit Test button hamesha screen ke neeche dikhega</strong> — kabhi bhi submit kar sakte ho.</li>
    <li>Timer khatam hote hi auto-submit. Progress auto-save hota hai.</li></ul>`}
    ${localStorage.getItem(LS.token)?"":'<p class="muted">💡 Login karke test doge to result account me save hoga aur admin/teacher ko dikhega. Bina login result sirf is device par rahega.</p>'}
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
  $("#exam-meta").textContent=test.grand
    ?`145 questions · 200 marks · Part A attempt 15 · Part B attempt 35 · Part C attempt 25`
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
    if(exam.seconds===300)toast("⏰ Sirf 5 minute bache hain!");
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
      toast(`Part ${key} me ${sec.attemptLimit} attempt ho chuke hain — pehle koi answer clear karo, phir ye attempt hoga.`);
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
function quitExam(){if(confirm("Quit karne par saved progress bhi hat jayega. Pakka quit karein?")){clearInterval(timerId);localStorage.removeItem(LS.progress);exam=null;setExamChrome(false);show("mock")}}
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
  const warn=done===0?`<p class="form-msg err">⚠️ Abhi 0 question attempt hue hain. Phir bhi submit kar sakte ho — score 0 aayega.</p>`:"";
  $("#submit-summary").innerHTML=warn+(secs
    ?`<table class="pattern-table"><thead><tr><th>Part</th><th>Attempted</th><th>Limit</th><th>Marked</th></tr></thead><tbody>
      ${secs.map(s=>`<tr><td>Part ${esc(s.key)}</td><td><strong>${attemptedInPart(s.key)}</strong></td><td>${s.attemptLimit}</td><td>${t.questions.filter((q,i)=>partOf(q)===s.key&&exam.marked.has(i)).length}</td></tr>`).join("")}
      </tbody></table><p class="muted">Kul attempted ${done}. Limit se kam attempt par bhi submit ho jayega. Submit ke baad answer nahi badlega.</p>`
    :`<p>${done} answered · ${t.questions.length-done} unattempted · ${exam.marked.size} marked for review.</p><p class="muted">Submit ke baad answer nahi badlega.</p>`);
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
    catch(e){toast("Result is device par save hai. Server save fail: "+e.message)}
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
    Object.entries(parts).map(([k,v])=>`<div class="break-row"><span>Part ${esc(k)}</span><strong>${Math.round(v.score*100)/100} marks</strong><small>${v.attempted} attempted · ${v.correct} sahi · ${v.wrong} galat</small></div>`).join("")+"</div>";
  const weak=Object.entries(units).filter(([,v])=>v.attempted>0).sort((a,b)=>(a[1].correct/a[1].attempted)-(b[1].correct/b[1].attempted));
  if(weak.length)html+=`<h4 class="admin-h">Unit-wise (kamzor pehle — yahi revise karo)</h4><div class="breakdown">`+
    weak.map(([u,v])=>{const pc=v.attempted?Math.round(v.correct/v.attempted*100):0;
      return `<div class="break-row"><span>Unit ${esc(u)}</span><div class="admin-bar"><i style="width:${pc}%"></i></div><small>${v.correct}/${v.attempted} sahi · ${pc}%</small></div>`}).join("")+"</div>";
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
    const text=`Maine CSIR NET BY SHWETA par "${r.title}" me ${r.score}/${r.max} marks score kiye! Tum bhi try karo: https://csir-net-by-shweta.vercel.app`;
    try{if(navigator.share)await navigator.share({title:"CSIR NET BY SHWETA",text});
      else{await navigator.clipboard.writeText(text);toast("Result text copy ho gaya — kahin bhi paste karke share karo.")}}
    catch{}
  };
  $("#result-review").innerHTML=(r.review||[]).map((q,i)=>`
    <article class="card review-card ${q.verdict}">
      <p class="verdict ${q.verdict==="correct"?"ok":q.verdict==="wrong"?"bad":"skip"}">
        Q${i+1}${q.part?" · Part "+esc(q.part):""} · ${q.verdict==="correct"?"✓ Correct":q.verdict==="wrong"?"✗ Wrong":"— Skipped"} · ${q.delta>0?"+":""}${q.delta} marks${q.topic?" · "+esc(q.topic):""}</p>
      <h3>${esc(q.question)}</h3>
      <ol type="A">${q.options.map((o,j)=>`<li class="${j===q.answer?"right":j===q.chosen?"chosen-wrong":""}">${esc(o)}${j===q.answer?" ✓":""}${j===q.chosen&&j!==q.answer?" (your answer)":""}</li>`).join("")}</ol>
      <p><strong>Explanation:</strong> ${esc(q.explanation||"")}</p>
    </article>`).join("");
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
  $("#results-list").innerHTML=rows.length?rows.map((r,i)=>`
    <div class="result-row"><div><strong>${esc(r.title)}</strong><br>
    <span class="muted">${new Date(r.submittedAt).toLocaleString()} · ${r.correct} correct · ${r.wrong} wrong · ${r.skipped} skipped</span></div>
    <span class="score-pill">${r.score} / ${r.max}</span>
    ${r.review&&r.review.length?`<button class="btn ghost small" type="button" data-my-review="${i}">Review</button>`:""}</div>`).join("")
    :'<p class="muted">Abhi koi attempt nahi hai. Pehla mock do, result yahan dikhega.</p>';
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-my-review]");if(!b)return;
  const r=(window._myResults||[])[+b.dataset.myReview];if(!r)return;
  renderResult(r);
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-result"));
  window.scrollTo({top:0});
});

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
$("#pw-toggle").onclick=()=>{const i=$("#auth-form").password;i.type=i.type==="password"?"text":"password"};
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
  else if(!$("#auth-status").textContent.includes("connect"))
    $("#auth-status").textContent="You can attempt every mock without an account. Register or login here to save results to your account.";
}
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
  const payload={name:String(f.get("name")||"").trim(),email:String(f.get("email")||"").trim(),password:String(f.get("password")||"")};
  if(authMode==="register"&&!payload.name){msg.className="form-msg err";msg.textContent="Please enter your full name.";return}
  if(payload.password.length<6){msg.className="form-msg err";msg.textContent="Password kam se kam 6 characters ka rakho.";return}
  msg.className="form-msg";msg.textContent=authMode==="register"?"Creating your account…":"Logging in…";btn.disabled=true;
  try{
    const d=await api(authMode==="register"?"/api/register":"/api/login",{method:"POST",body:JSON.stringify(payload)},25000);
    localStorage.setItem(LS.token,d.token);store.set(LS.user,d.user);
    msg.className="form-msg ok";msg.textContent="Welcome, "+(d.user.name||"Student")+"!";
    await refreshRole();updateAuthUI();
    const u=store.get(LS.user,d.user);
    toast(u.role==="admin"?"Signed in as Admin. Admin Panel More me hai.":"Signed in successfully.");
  }catch(err){msg.className="form-msg err";msg.textContent=err.message}
  finally{btn.disabled=false}
});
$("#logout-btn").onclick=()=>{localStorage.removeItem(LS.token);localStorage.removeItem(LS.user);updateAuthUI();toast("Logged out.")};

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
const errBox=(msg)=>`<p class="form-msg err">${esc(msg)}</p><button class="btn ghost small" type="button" onclick="renderAdmin()">↻ Dobara try karo</button>`;
async function renderAdmin(){
  await refreshRole();
  if(!isAdmin()){
    $("#admin-summary").textContent="Admin access only. Admin account se login karo — agar abhi admin banaye gaye ho to ek baar logout karke dobara login karo.";
    return;
  }
  $("#admin-summary").textContent="Admin data load ho raha hai…";
  renderAdminTests();
  const [ovR,uR,rR]=await Promise.allSettled([
    api("/api/admin-overview",{},30000),api("/api/admin-users",{},30000),api("/api/admin-results",{},30000)]);
  /* Users — sabse zaroori, alag se */
  if(uR.status==="fulfilled"){adminData.users=uR.value.users||[];renderAdminUsers()}
  else $("#admin-users-list").innerHTML=errBox("Users load nahi hue: "+uR.reason.message);
  if(rR.status==="fulfilled"){adminData.results=rR.value.results||[];renderAdminResults()}
  else $("#admin-results-list").innerHTML=errBox("Results load nahi hue: "+rR.reason.message);
  if(ovR.status==="fulfilled"){
    const ov=ovR.value;adminData.overview=ov;const s=ov.stats;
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
    $("#admin-recent-users").innerHTML=ov.recentUsers.length?ov.recentUsers.map(x=>`
      <div class="result-row"><div><strong>${esc(x.name)}</strong> ${x.role==="admin"?'<span class="role-pill">Admin</span>':""}<br>
      <span class="muted">${esc(x.email)} · joined ${fmtDate(x.createdAt)}</span></div>
      <button class="btn ghost small" type="button" data-admin-user="${esc(x.id)}">View</button></div>`).join("")
      :'<p class="muted">No users yet.</p>';
  }else{
    $("#admin-summary").textContent="Dashboard stats load nahi hue ("+ovR.reason.message+") — Users/Results tabs alag se check karo.";
    $("#admin-stats").innerHTML=errBox(ovR.reason.message);
  }
  const sel=$("#admin-result-test"),cur=sel.value;
  sel.innerHTML='<option value="">All tests</option>'+tests.map(t=>`<option value="${esc(t.id)}">${esc(t.title)}</option>`).join("");
  sel.value=cur;
}
function resultRow(x){
  return `<div class="result-row"><div><strong>${esc(x.title)}</strong><br>
    <span class="muted">${esc(x.userName||"")} · ${esc(x.userEmail||"")} · ${fmtDate(x.submittedAt)} · ${x.correct} correct · ${x.wrong} wrong · ${x.skipped} skipped · ${x.percent??pctOf(x)}%</span></div>
    <span class="score-pill">${x.score} / ${x.max}</span>
    <button class="btn ghost small" type="button" data-admin-result="${esc(x.id)}">Answer Review</button></div>`;
}
function renderAdminUsers(){
  const q=($("#admin-user-search").value||"").toLowerCase(),role=$("#admin-user-role").value;
  const rows=adminData.users.filter(x=>(!q||((x.name||"")+" "+(x.email||"")).toLowerCase().includes(q))&&(!role||x.role===role));
  $("#admin-users-list").innerHTML=(adminData.users.length
    ?`<p class="muted small">${rows.length} / ${adminData.users.length} users dikh rahe hain</p>`:"")
    +(rows.length?rows.map(x=>`
    <div class="result-row"><div><strong>${esc(x.name)}</strong> ${x.role==="admin"?'<span class="role-pill">Admin</span>':""}<br>
    <span class="muted">📧 ${esc(x.email)} · ${x.attempts} submitted · ${x.started??0} started · avg ${x.avgPercent==null?"—":x.avgPercent+"%"} · best ${x.bestPercent==null?"—":x.bestPercent+"%"} · accuracy ${x.accuracy==null?"—":x.accuracy+"%"}<br>
    Joined ${fmtDate(x.createdAt)}${x.lastAttemptAt?" · last: "+esc(x.lastTestTitle||"")+" · "+fmtDate(x.lastAttemptAt):" · abhi koi test nahi diya"}</span></div>
    <div class="admin-row-actions">
      <button class="btn ghost small" type="button" data-admin-user="${esc(x.id)}">View Detail</button>
      ${x.envAdmin?'<span class="muted small">Permanent admin</span>':
        x.role==="admin"
          ?`<button class="btn ghost small" type="button" data-admin-role="${esc(x.id)}" data-role="student">Remove Admin</button>`
          :`<button class="btn ghost small" type="button" data-admin-role="${esc(x.id)}" data-role="admin">Make Admin</button>`}
    </div></div>`).join("")
    :'<p class="muted">Koi user nahi mila. Students register karenge to yahan naam + email ke saath dikhenge.</p>');
}
function renderAdminResults(){
  const q=($("#admin-result-search").value||"").toLowerCase(),tid=$("#admin-result-test").value,sort=$("#admin-result-sort").value;
  let rows=adminData.results.filter(x=>(!tid||x.testId===tid)&&(!q||((x.userName||"")+" "+(x.userEmail||"")+" "+x.title).toLowerCase().includes(q)));
  const sorters={new:(a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt)),
    old:(a,b)=>String(a.submittedAt).localeCompare(String(b.submittedAt)),
    high:(a,b)=>(b.percent??pctOf(b))-(a.percent??pctOf(a)),low:(a,b)=>(a.percent??pctOf(a))-(b.percent??pctOf(b))};
  rows.sort(sorters[sort]||sorters.new);
  $("#admin-results-count").textContent=rows.length+" result(s) dikh rahe hain · kul "+adminData.results.length;
  $("#admin-results-list").innerHTML=rows.length?rows.slice(0,200).map(resultRow).join(""):'<p class="muted">Is filter me koi result nahi. Student login karke test submit karega to result yahan aayega.</p>';
}
function renderAdminTests(){
  $("#admin-tests-list").innerHTML=tests.map(t=>`
    <div class="result-row"><div><strong>${esc(t.title)}</strong><br>
    <span class="muted">${t.grand?"🏆 Grand Mock (Real Pattern)":t.type==="mini"?"Mini Mock · Unit "+esc(t.unit??"—"):"Practice Full Mock"} · ${t.questions.length} questions · ${t.durationMinutes||"—"} min · id: ${esc(t.id)}</span></div>
    <div class="admin-row-actions">
      <button class="btn ghost small" type="button" data-admin-edit="${esc(t.id)}">Edit</button>
      <button class="btn danger small" type="button" data-admin-delete="${esc(t.id)}">Delete</button>
    </div></div>`).join("")||'<p class="muted">No tests.</p>';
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
  openAdminDetail("User Detail",'<p class="muted">Loading user detail…</p>');
  try{
    const d=await api("/api/admin-users?id="+encodeURIComponent(id),{},30000),u=d.user;
    openAdminDetail(u.name,`<div class="card">
      <h3>${esc(u.name)} ${u.role==="admin"?'<span class="role-pill">Admin</span>':""}</h3>
      <p class="muted">📧 ${esc(u.email)} · joined ${fmtDate(u.createdAt)} · ${u.attempts} submitted · avg ${u.avgPercent==null?"—":u.avgPercent+"%"} · best ${u.bestPercent==null?"—":u.bestPercent+"%"} · accuracy ${u.accuracy==null?"—":u.accuracy+"%"}</p>
      <h4 class="admin-h">Is user ke saare mock attempts</h4>
      ${d.attempts.length?d.attempts.map(a=>a.status==="submitted"
        ?resultRow({...a,userName:u.name,userEmail:u.email})
        :`<div class="result-row"><div><strong>${esc(a.title)}</strong><br><span class="muted">Started ${fmtDate(a.startedAt)} · submit nahi kiya</span></div></div>`).join("")
        :'<p class="muted">Is user ne abhi koi test nahi diya.</p>'}
    </div>`);
  }catch(e){openAdminDetail("User Detail",errBox(e.message))}
}
async function showAdminResult(id){
  openAdminDetail("Answer Review",'<p class="muted">Loading answer review…</p>');
  try{
    const d=await api("/api/admin-results?id="+encodeURIComponent(id),{},30000),x=d.result;
    openAdminDetail(x.title,`<div class="card">
      <h3>${esc(x.title)} — ${esc(x.userName)}</h3>
      <p class="muted">📧 ${esc(x.userEmail)} · ${fmtDate(x.submittedAt)} · score ${x.score}/${x.max} (${x.percent}%) · ${x.correct} correct · ${x.wrong} wrong · ${x.skipped} skipped</p>
      ${breakdownHTML(x.review||[])}
      </div>
      ${(x.review||[]).map((q,i)=>`
        <article class="card review-card ${q.verdict}">
          <p class="verdict ${q.verdict==="correct"?"ok":q.verdict==="wrong"?"bad":"skip"}">Q${i+1}${q.part?" · Part "+esc(q.part):""} · ${q.verdict} · ${q.delta>0?"+":""}${q.delta} marks</p>
          <h3>${esc(q.question)}</h3>
          <ol type="A">${q.options.map((o,j)=>`<li class="${j===q.answer?"right":j===q.chosen?"chosen-wrong":""}">${esc(o)}${j===q.answer?" ✓":""}${j===q.chosen&&j!==q.answer?" (student ka answer)":""}</li>`).join("")}</ol>
          <p><strong>Explanation:</strong> ${esc(q.explanation||"")}</p>
        </article>`).join("")||'<p class="muted">Answer review saved nahi hai is attempt me.</p>'}`);
  }catch(e){openAdminDetail("Answer Review",errBox(e.message))}
}
function openAdminForm(t){
  if(t&&t.grand&&!confirm("Ye Grand Mock hai (145 questions, Part A/B/C). Text-format edit se Part/marks structure bigad sakta hai. Phir bhi edit karein?"))return;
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
    const payload={id:String(f.get("id")||""),title:String(f.get("title")).trim(),
      description:String(f.get("description")||"").trim(),type:String(f.get("type")),
      unit:f.get("unit")===""?null:+f.get("unit"),durationMinutes:+f.get("duration")||15,questions,
      ...(adminEditing&&adminEditing.grand?{grand:true,maxMarks:adminEditing.maxMarks,sections:adminEditing.sections}:{})};
    const d=payload.id
      ?await api("/api/admin-tests",{method:"PUT",body:JSON.stringify(payload)},30000)
      :await api("/api/admin-tests",{method:"POST",body:JSON.stringify(payload)},30000);
    serverTests=[d.test,...serverTests.filter(x=>x.id!==d.test.id)];
    mergeTests();renderTests();
    msg.className="form-msg ok";msg.textContent="Test saved and updated for everyone.";
    toast("Test updated.");$("#admin-test-form").hidden=true;adminEditing=null;renderAdmin();
  }catch(err){msg.className="form-msg err";msg.textContent=err.message}
});

/* ---------- Boot ---------- */
loadData().then(async()=>{
  await refreshRole();
  routeFromHash();
});
