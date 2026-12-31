"use strict";
/* ===== Experiment Lab: Zoology + Chemistry virtual lab (More > Experiment Lab) ===== */
(function(){
const root=document.getElementById("lab-root");
if(!root)return;
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));

/* ---------- Experiment catalogue (CSIR Life Science Units 1,2,7,8,9,13 ke hisaab se) ---------- */
const EXPS=[
/* ===== CHEMISTRY ===== */
{id:"titration",subject:"chemistry",icon:"🧪",title:"Acid–Base Titration",tag:"Unit 13 · Methods",
 aim:"Find the exact molarity of an unknown HCl solution by titrating it against standard 0.1 M NaOH using phenolphthalein indicator.",
 materials:["Burette","Pipette (25 mL)","Conical flask","0.1 M NaOH (standard)","Unknown HCl","Phenolphthalein","White tile"],
 steps:[
  {t:"Rinse the burette with NaOH, fill it with standard 0.1 M NaOH and remove the air bubble from the jet. Note the initial reading: 0.0 mL.",a:"Fill the burette",o:"Burette filled with 0.1 M NaOH. Initial reading = 0.0 mL."},
  {t:"Pipette 25.0 mL of the unknown HCl into the conical flask and add 2–3 drops of phenolphthalein. The solution stays colourless in acid.",a:"Add HCl + indicator",o:"25.0 mL HCl + phenolphthalein taken. Solution is colourless."},
  {t:"Now titrate: add NaOH from the burette while swirling the flask. Add 1 mL at a time first, then drop by drop near the end-point. Stop at the first permanent pale-pink colour.",a:"End-point reached →",o:""},
  {t:"Calculate the molarity of HCl using M₁V₁ = M₂V₂ (NaOH: 0.1 M × titre; HCl volume = 25.0 mL). Type your answer and check it.",a:"Finish experiment",o:""}],
 result:"The end-point is the first permanent pale-pink colour. Molarity of HCl = (0.1 × titre in mL) ÷ 25.0. Concordant titres (within 0.1 mL) are averaged in a real lab.",
 viva:[
  {q:"Why is phenolphthalein used for a strong acid–strong base titration?",opts:["It changes colour near pH 8.3, close to the equivalence point","It is a strong acid itself","It makes the solution pink in acid"],ans:0,why:"Phenolphthalein is colourless in acid and pink in alkali, changing around pH 8.3–10."},
  {q:"If you overshoot the end-point (deep pink), the calculated molarity of HCl will be…",opts:["Too low","Too high","Unchanged"],ans:1,why:"Extra NaOH volume makes the titre larger, so M(HCl) comes out too high."}]},
{id:"ph",subject:"chemistry",icon:"🌡️",title:"pH Testing with Universal Indicator",tag:"Unit 1 · Molecules",
 aim:"Measure the pH of common solutions and classify them as acidic, neutral or alkaline.",
 materials:["Universal indicator paper","Test tubes","Lemon juice","Vinegar","Distilled water","Baking soda solution","Soap solution","pH colour chart"],
 steps:[
  {t:"Dip a fresh universal-indicator strip into each sample (tap a sample below) and match the colour with the pH chart. Test at least 4 samples.",a:"All samples tested →",o:""},
  {t:"Arrange your results: pH below 7 = acidic, pH 7 = neutral, above 7 = alkaline. The lower the pH, the stronger the acid.",a:"Finish experiment",o:"Lemon juice and vinegar are acidic; distilled water is neutral; baking soda and soap solutions are alkaline."}],
 result:"Universal indicator gives a different colour at every pH, so one strip can measure the whole 0–14 scale. pH = −log₁₀[H⁺].",
 viva:[
  {q:"A solution of pH 2 is how many times more acidic than pH 4?",opts:["2 times","20 times","100 times"],ans:2,why:"Each pH unit is a 10× change in [H⁺], so 2 units = 100×."},
  {q:"Which pair can act as a buffer?",opts:["HCl + NaCl","Acetic acid + sodium acetate","NaOH + NaCl"],ans:1,why:"A weak acid with its conjugate base resists pH change — a buffer."}]},
{id:"flame",subject:"chemistry",icon:"🔥",title:"Flame Test for Metal Ions",tag:"Unit 13 · Methods",
 aim:"Identify metal cations by the characteristic colour they give to a Bunsen flame.",
 materials:["Bunsen burner","Nichrome wire","Conc. HCl (cleaning)","Salt samples A–E","Dark background"],
 steps:[
  {t:"Clean the nichrome wire in conc. HCl until it gives no colour, dip it in a salt sample and hold it at the edge of the blue flame. Identify at least 3 salts.",a:"Identified 3 salts →",o:""},
  {t:"Record each flame colour carefully — sodium's intense yellow can mask other colours, so a clean wire is essential.",a:"Finish experiment",o:"Each metal ion gives its own flame colour because excited electrons fall back and emit light of fixed wavelength."}],
 result:"Flame colours: Sodium = golden yellow, Potassium = lilac, Calcium = brick red, Copper = blue-green, Barium = apple green.",
 viva:[
  {q:"Why does each metal give a different flame colour?",opts:["Different melting points","Electrons emit light of a fixed wavelength when falling back","The salts burn at different temperatures"],ans:1,why:"Heat excites electrons; when they return, they emit photons of element-specific energy."},
  {q:"Which ion gives a lilac flame?",opts:["Na⁺","K⁺","Ca²⁺"],ans:1,why:"Potassium gives a lilac (pale purple) flame."}]},
{id:"benedict",subject:"chemistry",icon:"🍯",title:"Benedict's Test for Reducing Sugar",tag:"Unit 1 · Biomolecules",
 aim:"Test food samples for reducing sugars (like glucose) using Benedict's reagent.",
 materials:["Benedict's reagent","Test tubes","Water bath / burner","Glucose solution","Starch solution","Distilled water (control)"],
 steps:[
  {t:"Take 2 mL of a sample in a test tube and add an equal volume of Benedict's reagent. The mixture is blue (Cu²⁺).",a:"Add Benedict's reagent",o:"Sample + Benedict's reagent taken. Mixture is blue."},
  {t:"Heat the tube in a boiling water bath for 2–3 minutes. Test glucose and at least one other sample, then compare.",a:"Heating done →",o:""},
  {t:"A brick-red precipitate means a reducing sugar is present. Green/yellow/orange shows smaller amounts. Staying blue = absent.",a:"Finish experiment",o:"Glucose turned brick-red; starch and water stayed blue."}],
 result:"Reducing sugars reduce blue Cu²⁺ to brick-red Cu₂O precipitate on heating. Glucose is positive; starch (non-reducing) and water are negative.",
 viva:[
  {q:"Benedict's test is positive for…",opts:["Starch","Glucose","Sucrose directly"],ans:1,why:"Glucose has a free aldehyde group that reduces Cu²⁺. Sucrose must first be hydrolysed."},
  {q:"The brick-red precipitate formed is…",opts:["CuO","Cu₂O","CuSO₄"],ans:1,why:"Copper(I) oxide, Cu₂O, is the brick-red precipitate."}]},
{id:"chromatography",subject:"chemistry",icon:"🌿",title:"Paper Chromatography of Leaf Pigments",tag:"Unit 6 · Plant Physiology",
 aim:"Separate the pigments of a leaf extract and calculate the Rf value of chlorophyll a.",
 materials:["Chromatography paper","Leaf extract","Capillary tube","Solvent (petroleum ether : acetone)","Glass jar with lid","Ruler","Pencil"],
 steps:[
  {t:"Draw a pencil line 2 cm from the bottom of the paper and put a concentrated spot of leaf extract on it. Let it dry.",a:"Spot the extract",o:"Leaf extract spotted on the pencil baseline."},
  {t:"Stand the paper in the jar so the solvent level is below the spot, cover the jar and let the solvent rise. Watch the pigments separate.",a:"Solvent front reached →",o:""},
  {t:"Measure: solvent front moved 6.0 cm, chlorophyll a moved 4.2 cm. Calculate Rf = distance of pigment ÷ distance of solvent front.",a:"Finish experiment",o:""}],
 result:"Pigments separate because they differ in solubility and adsorption. Rf is always between 0 and 1 and is constant for a pigment in a given solvent.",
 viva:[
  {q:"Rf value of a pigment can never be…",opts:["0.5","1.4","0.9"],ans:1,why:"A pigment cannot travel farther than the solvent front, so Rf ≤ 1."},
  {q:"Why is the baseline drawn in pencil, not ink?",opts:["Pencil is cheaper","Ink pigments would also separate and spoil the result","Pencil line dissolves faster"],ans:1,why:"Ink contains dyes that would run with the solvent."}]},
/* ===== ZOOLOGY ===== */
{id:"microscope",subject:"zoology",icon:"🔬",title:"Microscope: Slide Observation",tag:"Unit 2 · Cell Biology",
 aim:"Observe prepared slides under the microscope, focus correctly and identify the organism/cells.",
 materials:["Compound microscope","Prepared slides: Amoeba, Paramecium, Blood smear, Hydra","Lens paper"],
 steps:[
  {t:"Place a slide on the stage, start with the 10× objective, then switch to 40×. Use the focus slider to sharpen the image, then identify what you see. Identify at least 2 slides correctly.",a:"Slides identified →",o:""},
  {t:"Remember: total magnification = eyepiece (10×) × objective. Always start focusing with the low-power objective.",a:"Finish experiment",o:"Slides observed at 100× and 400× total magnification and identified by their characteristic features."}],
 result:"Amoeba = irregular shape with pseudopodia; Paramecium = slipper shape with cilia; blood smear = biconcave RBCs without nucleus; Hydra = tubular body with tentacles.",
 viva:[
  {q:"Total magnification with 10× eyepiece and 40× objective is…",opts:["50×","400×","14×"],ans:1,why:"10 × 40 = 400×."},
  {q:"Mature mammalian RBCs are biconcave and lack a nucleus. This helps by…",opts:["Making them rigid","Giving more space for haemoglobin and easy squeezing through capillaries","Stopping oxygen entry"],ans:1,why:"No nucleus = more haemoglobin; biconcave shape = flexibility and large surface area."}]},
{id:"specimen",subject:"zoology",icon:"🦎",title:"Specimen Identification",tag:"Unit 9 · Diversity",
 aim:"Identify animal specimens from their external features, like in a practical/viva exam.",
 materials:["Preserved specimens","Hand lens","Identification key"],
 steps:[
  {t:"Examine each specimen. Reveal its features one by one, then choose the correct name. Identify all 4 specimens.",a:"All specimens done →",o:""},
  {t:"In the viva, always state two identifying features along with the name and phylum.",a:"Finish experiment",o:"Specimens identified using external morphology: segmentation, appendages, fins/scales and body covering."}],
 result:"Identification rests on diagnostic features: earthworm (metameric segments, clitellum), cockroach (three body parts, jointed legs), frog (moist skin, webbed feet), fish (scales, fins, gills).",
 viva:[
  {q:"Earthworm belongs to phylum…",opts:["Arthropoda","Annelida","Mollusca"],ans:1,why:"Segmented body with setae — Annelida."},
  {q:"Which feature confirms a cockroach is an arthropod?",opts:["Moist skin","Jointed appendages and chitinous exoskeleton","Scales and fins"],ans:1,why:"Jointed legs + exoskeleton define Arthropoda."}]},
{id:"genetics",subject:"zoology",icon:"🧬",title:"Genetics: Monohybrid Cross",tag:"Unit 8 · Inheritance",
 aim:"Work out the result of crossing two heterozygous tall pea plants (Tt × Tt) using a Punnett square.",
 materials:["Punnett square","Gamete cards: T and t from each parent"],
 steps:[
  {t:"Each parent (Tt) makes two types of gametes: T and t. They are written on the top and side of the square.",a:"Write the gametes",o:"Gametes from both parents: T and t (law of segregation)."},
  {t:"Fill each of the 4 boxes: tap a box, then choose the genotype formed by combining its row and column gametes.",a:"Square complete →",o:""},
  {t:"Count the phenotypes: TT and Tt are tall (T is dominant), tt is dwarf. Note the ratio.",a:"Finish experiment",o:"Genotypes 1 TT : 2 Tt : 1 tt. Phenotypes 3 tall : 1 dwarf."}],
 result:"Tt × Tt gives genotypic ratio 1:2:1 and phenotypic ratio 3:1 — Mendel's monohybrid ratio, based on segregation of alleles into gametes.",
 viva:[
  {q:"In Tt × Tt, the probability of a dwarf offspring is…",opts:["1/2","1/4","3/4"],ans:1,why:"Only tt (1 of 4 boxes) is dwarf."},
  {q:"A test cross is used to find…",opts:["The age of the plant","Whether a dominant phenotype is homozygous or heterozygous","The chromosome number"],ans:1,why:"Crossing with the recessive parent reveals the genotype."}]},
{id:"blood",subject:"zoology",icon:"🩸",title:"Blood Group Typing (ABO + Rh)",tag:"Unit 7 · Animal Physiology",
 aim:"Determine an unknown blood sample's group using anti-A, anti-B and anti-D antisera.",
 materials:["Blood sample (unknown)","Anti-A serum","Anti-B serum","Anti-D serum","Glass slide with 3 wells","Mixing sticks"],
 steps:[
  {t:"Put one drop of the blood sample in each of the three wells on the slide.",a:"Add blood drops",o:"Blood drops placed in wells A, B and D."},
  {t:"Add anti-A to well A, anti-B to well B and anti-D to well D (tap each well). Clumping (agglutination) means that antigen is present.",a:"Serums added →",o:""},
  {t:"Read the clumping pattern and choose the correct blood group below.",a:"Finish experiment",o:""}],
 result:"Agglutination with anti-A = A antigen present; anti-B = B antigen; anti-D = Rh positive. No clumping anywhere = O negative.",
 viva:[
  {q:"A person with blood group O is called universal donor because RBCs have…",opts:["Both antigens","No A/B antigens","Only Rh antigen"],ans:1,why:"No A or B antigens, so recipient antibodies cannot clump the cells."},
  {q:"Erythroblastosis foetalis occurs when…",opts:["Mother Rh⁻, foetus Rh⁺ (second pregnancy)","Mother Rh⁺, foetus Rh⁻","Both Rh⁻"],ans:0,why:"Mother's anti-D antibodies cross the placenta and destroy foetal RBCs."}]},
{id:"osmosis",subject:"zoology",icon:"💧",title:"Osmosis in Red Blood Cells",tag:"Unit 2 · Cell Biology",
 aim:"Observe how RBCs behave in hypotonic, isotonic and hypertonic solutions.",
 materials:["RBC suspension","0.5% NaCl (hypotonic)","0.9% NaCl (isotonic)","3% NaCl (hypertonic)","Microscope slides"],
 steps:[
  {t:"Place RBCs in each solution one by one (tap a solution) and observe the cells under the microscope. Observe all three.",a:"All solutions observed →",o:""},
  {t:"Water always moves from higher water potential to lower water potential across the semi-permeable membrane.",a:"Finish experiment",o:"Hypotonic: cells swell/burst. Isotonic: no change. Hypertonic: cells shrink (crenation)."}],
 result:"In hypotonic solution water enters and RBCs swell and may burst (haemolysis); isotonic = no net movement; hypertonic = water leaves, cells shrink and crenate.",
 viva:[
  {q:"0.9% NaCl is isotonic to RBCs, so cells…",opts:["Burst","Shrink","Keep normal shape"],ans:2,why:"Equal water potential — no net water movement."},
  {q:"Shrinkage of RBCs in hypertonic solution is called…",opts:["Haemolysis","Crenation","Plasmolysis of cell wall"],ans:1,why:"RBCs have no cell wall; shrinkage is crenation."}]}
];
const byId=id=>EXPS.find(e=>e.id===id);

/* ---------- State ---------- */
let S={subject:"chemistry",exp:null,step:0,obs:[],c:{},done:false,viva:{}};
function resetExp(e){S.exp=e;S.step=0;S.obs=[];S.done=false;S.viva={};S.c=initCustom(e.id)}
function initCustom(id){
  switch(id){
    case "titration":return{vol:0,calc:"",calcOk:false,msg:""};
    case "ph":return{tested:{},sel:null};
    case "flame":return{sel:null,burned:false,score:0,tried:{},msg:""};
    case "benedict":return{sample:"glucose",heated:{},heating:false};
    case "chromatography":return{run:0,running:false,rf:"",rfOk:false,msg:""};
    case "microscope":return{slide:"amoeba",mag:10,focus:30,correct:{},msg:""};
    case "specimen":return{idx:0,hints:0,score:0,answered:false,msg:""};
    case "genetics":return{cells:["","","",""],selCell:null,msg:"",checked:false};
    case "blood":return{group:pickBlood(),added:{},choice:"",msg:""};
    case "osmosis":return{seen:{},sel:null};
    default:return{};
  }
}
function pickBlood(){const g=[["A","+"],["B","+"],["B","-"],["O","+"],["O","-"],["AB","+"],["A","-"]];return g[Math.floor(Math.random()*g.length)]}

/* ---------- Lab bench visuals (SVG, halke) ---------- */
function flaskSVG(liquid,label,extra){
  return `<svg viewBox="0 0 200 190" class="lab-svg" role="img" aria-label="${esc(label||"flask")}">
   <path d="M82 18h36M90 18v52L48 150a12 12 0 0 0 10 18h84a12 12 0 0 0 10-18L110 70V18" fill="rgba(255,255,255,.55)" stroke="#cbd5e1" stroke-width="5" stroke-linejoin="round"/>
   <path d="M62 122h76l14 28a12 12 0 0 1-10 18H58a12 12 0 0 1-10-18z" fill="${liquid}" class="lab-liquid"/>
   ${extra||""}</svg>`;
}
function stageHTML(e){
  const c=S.c,st=S.step;
  switch(e.id){
  case "titration":{
    const vol=c.vol, pink=vol>=24.8, flash=vol>=23&&vol<24.8, deep=vol>25.6;
    const liq=st<1?"#e2e8f0":deep?"#db2777":pink?"#f9a8d4":flash?"#fbcfe8":"#f8fafc";
    const buretteLevel=st===0?0:Math.max(8,120-vol*2.2);
    return `<div class="lab-bench">
      <svg viewBox="0 0 200 210" class="lab-svg tall" role="img" aria-label="Burette">
        <rect x="86" y="8" width="28" height="130" rx="6" fill="rgba(255,255,255,.6)" stroke="#cbd5e1" stroke-width="4"/>
        <rect x="90" y="${138-buretteLevel}" width="20" height="${buretteLevel}" fill="#38bdf8" opacity=".75"/>
        ${[0,5,10,15,20,25].map(v=>`<line x1="86" y1="${18+v*4.4}" x2="98" y2="${18+v*4.4}" stroke="#64748b" stroke-width="2"/><text x="66" y="${22+v*4.4}" font-size="11" fill="#475569">${v}</text>`).join("")}
        <path d="M100 138v16" stroke="#94a3b8" stroke-width="6"/><circle cx="100" cy="146" r="7" fill="#1d6fe0"/>
        <path d="M100 154l-4 14h8z" fill="#94a3b8"/>
        ${st>=2&&vol>0?`<circle class="lab-drop" cx="100" cy="182" r="4" fill="#38bdf8"/>`:""}
        <text x="100" y="205" text-anchor="middle" font-size="12" fill="#e2e8f0">0.1 M NaOH</text>
      </svg>
      <div>${flaskSVG(liq,"conical flask")}<p class="lab-caption">${st<1?"Empty flask":deep?"⚠️ Deep pink — end-point overshot!":pink?"Pale pink — end-point! 🎉":flash?"Pink flashes that disappear on swirling…":"Colourless (acidic)"}</p></div>
      <div class="lab-reading"><span>Burette reading</span><strong>${vol.toFixed(vol%1?2:1)} mL</strong><small>HCl taken: 25.0 mL</small></div>
    </div>
    ${st===2?`<div class="lab-controls">
       <button type="button" class="btn primary small" data-lab="titre-1">Add 1 mL</button>
       <button type="button" class="btn ghost small" data-lab="titre-drop">Add 1 drop (0.1 mL)</button>
       ${deep?`<button type="button" class="btn ghost small" data-lab="titre-reset">↻ Repeat titration</button>`:""}
       <p class="muted small">${vol<23?"Keep adding 1 mL at a time, swirling the flask.":vol<24.8?"Near the end-point — switch to drops!":"Stop! First permanent pale pink = end-point."}</p></div>`:""}
    ${st===3?`<div class="lab-controls"><label class="lab-input">Molarity of HCl (M)
       <input id="lab-calc" type="number" step="0.001" min="0" placeholder="e.g. 0.100" value="${esc(c.calc)}"></label>
       <button type="button" class="btn primary small" data-lab="titre-check">Check answer</button>
       <p class="form-msg ${c.calcOk?"ok":"err"}">${esc(c.msg)}</p></div>`:""}`;
  }
  case "ph":{
    const samples=[["Lemon juice",2,"#ef4444"],["Vinegar",3,"#f97316"],["Distilled water",7,"#22c55e"],["Baking soda solution",8.5,"#14b8a6"],["Soap solution",10,"#3b82f6"]];
    return `<div class="lab-bench wrap">${samples.map(([n,p,col],i)=>{
      const done=c.tested[i];
      return `<button type="button" class="lab-sample ${c.sel===i?"sel":""}" data-lab="ph-${i}">
        <span class="lab-tube" style="--liq:${done?col:"#e2e8f0"}"></span>
        <strong>${n}</strong><small>${done?("pH "+p+" · "+(p<7?"Acidic":p>7?"Alkaline":"Neutral")):"Tap to dip strip"}</small></button>`}).join("")}
    </div>
    <div class="ph-scale" aria-hidden="true">${Array.from({length:15},(_,i)=>`<span style="background:hsl(${i*18},85%,${i<7?52:45}%)">${i}</span>`).join("")}</div>
    <p class="lab-caption">Tested: ${Object.keys(c.tested).length} / 5 samples ${c.sel!==null&&c.tested[c.sel]!==undefined?"· Last strip colour matches pH "+samples[c.sel][1]:""}</p>`;
  }
  case "flame":{
    const salts=[["Salt A","Sodium (Na⁺)","#facc15","Golden yellow"],["Salt B","Potassium (K⁺)","#c084fc","Lilac"],["Salt C","Calcium (Ca²⁺)","#f87171","Brick red"],["Salt D","Copper (Cu²⁺)","#2dd4bf","Blue-green"],["Salt E","Barium (Ba²⁺)","#a3e635","Apple green"]];
    const sel=c.sel!==null?salts[c.sel]:null;
    const flameCol=c.burned&&sel?sel[2]:"#38bdf8";
    return `<div class="lab-bench">
      <svg viewBox="0 0 200 210" class="lab-svg tall" role="img" aria-label="Bunsen flame">
        <path class="lab-flame" d="M100 18c26 34 34 58 34 84a34 40 0 1 1-68 0c0-26 8-50 34-84z" fill="${flameCol}" opacity=".92"/>
        <path d="M100 70c13 18 17 30 17 44a17 20 0 1 1-34 0c0-14 4-26 17-44z" fill="#ffffff" opacity=".55"/>
        <rect x="90" y="140" width="20" height="42" fill="#94a3b8"/><rect x="62" y="182" width="76" height="10" rx="4" fill="#64748b"/>
        <line x1="150" y1="60" x2="104" y2="104" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>
        <circle cx="102" cy="106" r="6" fill="#f8fafc"/>
      </svg>
      <div class="lab-side"><p class="lab-caption big">${c.burned&&sel?("Flame colour: <strong>"+sel[3]+"</strong>"):"Blue Bunsen flame — choose a salt and burn it"}</p>
      <p class="muted small">Identified correctly: ${c.score} / 3 needed</p><p class="form-msg">${esc(c.msg)}</p></div>
    </div>
    <div class="lab-controls wrap">
      ${salts.map((s,i)=>`<button type="button" class="btn ${c.sel===i?"primary":"ghost"} small" data-lab="flame-salt-${i}" ${c.tried[i]?"disabled":""}>${s[0]}${c.tried[i]?" ✓":""}</button>`).join("")}
      <button type="button" class="btn primary small" data-lab="flame-burn" ${c.sel===null||c.burned?"disabled":""}>🔥 Hold in flame</button>
    </div>
    ${c.burned&&sel?`<div class="lab-controls wrap"><span class="muted small">Which ion is it?</span>
      ${salts.map((s,i)=>`<button type="button" class="btn ghost small" data-lab="flame-id-${i}">${s[1]}</button>`).join("")}</div>`:""}`;
  }
  case "benedict":{
    const samples={glucose:["Glucose solution","#b91c1c","Brick-red precipitate — reducing sugar present! ✅"],
      starch:["Starch solution","#2563eb","Stays blue — no reducing sugar ❌"],
      water:["Distilled water (control)","#2563eb","Stays blue — negative control ❌"]};
    const cur=samples[c.sample], heated=c.heated[c.sample];
    const liq=st===0?"#f8fafc":heated?cur[1]:"#2563eb";
    return `<div class="lab-bench">
      <div>${flaskSVG(liq,"test tube",heated?'<circle cx="88" cy="150" r="7" fill="rgba(255,255,255,.5)"/><circle cx="112" cy="158" r="5" fill="rgba(255,255,255,.5)"/>':"")}
      <p class="lab-caption">${st===0?cur[0]+" taken":heated?cur[2]:"Blue Benedict's reagent added — now heat it"}</p></div>
      <div class="lab-reading"><span>Tested</span><strong>${Object.keys(c.heated).length} sample(s)</strong><small>${c.heated.glucose?"Glucose ✓":"Glucose not tested yet"}</small></div>
    </div>
    <div class="lab-controls wrap">
      ${Object.keys(samples).map(k=>`<button type="button" class="btn ${c.sample===k?"primary":"ghost"} small" data-lab="ben-sample-${k}">${samples[k][0]}${c.heated[k]?" ✓":""}</button>`).join("")}
      ${st>=1?`<button type="button" class="btn primary small" data-lab="ben-heat" ${heated?"disabled":""}>🔥 Heat in water bath</button>`:""}
    </div>`;
  }
  case "chromatography":{
    const run=c.run; /* 0..1 */
    const pigments=[["Carotene","#f59e0b",0.95],["Xanthophyll","#facc15",0.82],["Chlorophyll a","#16a34a",0.70],["Chlorophyll b","#65a30d",0.45]];
    const base=250,front=base-190*run;
    return `<div class="lab-bench">
      <svg viewBox="0 0 200 290" class="lab-svg tall" role="img" aria-label="Chromatography paper">
        <rect x="45" y="10" width="110" height="262" rx="6" fill="#fffbeb" stroke="#d6c48a" stroke-width="3"/>
        <line x1="45" y1="${base}" x2="155" y2="${base}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>
        ${run>0?`<line x1="45" y1="${front}" x2="155" y2="${front}" stroke="#38bdf8" stroke-width="3"/><text x="160" y="${front+4}" font-size="11" fill="#e2e8f0">front</text>`:""}
        ${st===0?`<circle cx="100" cy="${base}" r="9" fill="#166534"/>`:
          pigments.map(([n,col,rf])=>`<ellipse cx="100" cy="${base-190*run*rf}" rx="26" ry="8" fill="${col}" opacity=".9"/><text x="100" y="${base-190*run*rf+4}" text-anchor="middle" font-size="10.5" fill="#1e293b" font-weight="700">${run>0.55?n:""}</text>`).join("")}
        <text x="100" y="288" text-anchor="middle" font-size="11" fill="#e2e8f0">baseline</text>
      </svg>
      <div class="lab-side"><p class="lab-caption big">${st===0?"Spot of leaf extract on baseline":run<1?"Solvent rising… pigments separating":"Separation complete 🎉"}</p>
      <p class="muted small">Order from top: carotene → xanthophyll → chlorophyll a → chlorophyll b</p></div>
    </div>
    ${st===1&&run<1?`<div class="lab-controls"><button type="button" class="btn primary small" data-lab="chrom-run" ${c.running?"disabled":""}>${c.running?"Running…":"▶ Let solvent rise"}</button></div>`:""}
    ${st===2?`<div class="lab-controls"><label class="lab-input">Rf of chlorophyll a
      <input id="lab-rf" type="number" step="0.01" min="0" max="1" placeholder="e.g. 0.50" value="${esc(c.rf)}"></label>
      <button type="button" class="btn primary small" data-lab="chrom-check">Check answer</button>
      <p class="form-msg ${c.rfOk?"ok":"err"}">${esc(c.msg)}</p></div>`:""}`;
  }
  case "microscope":{
    const slides={amoeba:["Slide 1","Amoeba"],paramecium:["Slide 2","Paramecium"],blood:["Slide 3","Blood smear (RBCs)"],hydra:["Slide 4","Hydra"]};
    const blur=Math.max(0,Math.abs(c.focus-70)/9);
    const scale=c.mag===40?1.55:1;
    const art={
      amoeba:`<path d="M100 55c28-14 52 6 46 30 20 12 8 42-16 44 2 24-30 34-46 16-24 8-44-16-30-34C34 96 44 64 66 66c2-16 18-22 34-11z" fill="#a7f3d0" stroke="#059669" stroke-width="4"/><circle cx="98" cy="112" r="17" fill="#065f46"/><circle cx="76" cy="88" r="8" fill="#d1fae5"/><circle cx="126" cy="132" r="7" fill="#d1fae5"/>`,
      paramecium:`<path d="M48 128c-8-42 34-78 72-66 34 10 40 52 18 78-24 28-82 24-90-12z" fill="#fde68a" stroke="#d97706" stroke-width="4"/>${Array.from({length:14},(_,i)=>{const a=i/14*Math.PI*2;return `<line x1="${95+Math.cos(a)*52}" y1="${102+Math.sin(a)*40}" x2="${95+Math.cos(a)*64}" y2="${102+Math.sin(a)*50}" stroke="#d97706" stroke-width="3"/>`}).join("")}<ellipse cx="98" cy="104" rx="24" ry="14" fill="#b45309"/>`,
      blood:Array.from({length:16},(_,i)=>{const x=42+(i%4)*38+(i>7?12:0),y=52+Math.floor(i/4)*38;return `<circle cx="${x}" cy="${y}" r="16" fill="#fca5a5" stroke="#dc2626" stroke-width="3"/><circle cx="${x}" cy="${y}" r="7" fill="#fee2e2"/>`}).join("")+`<circle cx="132" cy="140" r="15" fill="#e0e7ff" stroke="#4f46e5" stroke-width="3"/><circle cx="132" cy="140" r="8" fill="#4338ca"/>`,
      hydra:`<path d="M88 190c-4-52 0-92 12-118 12 26 16 66 12 118z" fill="#fbcfe8" stroke="#db2777" stroke-width="4"/>${[-52,-32,-12,10,32,52].map(dx=>`<path d="M100 74 q${dx} -34 ${dx*1.5} -52" fill="none" stroke="#db2777" stroke-width="5" stroke-linecap="round"/>`).join("")}<circle cx="100" cy="196" r="10" fill="#db2777"/>`};
    return `<div class="lab-bench">
      <svg viewBox="0 0 200 210" class="lab-svg tall" role="img" aria-label="Microscope field">
        <circle cx="100" cy="105" r="96" fill="#fefce8" stroke="#334155" stroke-width="8"/>
        <g transform="translate(100 105) scale(${scale}) translate(-100 -105)" style="filter:blur(${blur.toFixed(1)}px)">${art[c.slide]}</g>
      </svg>
      <div class="lab-side"><p class="lab-caption big">${slides[c.slide][0]} · ${c.mag}× objective · total ${c.mag*10}×</p>
      <p class="muted small">${blur>1.2?"Image is blurred — adjust the focus slider.":"Sharp image ✅ Now identify it."}</p>
      <p class="muted small">Identified correctly: ${Object.keys(c.correct).length} / 2 needed</p>
      <p class="form-msg">${esc(c.msg)}</p></div>
    </div>
    <div class="lab-controls wrap">
      ${Object.keys(slides).map(k=>`<button type="button" class="btn ${c.slide===k?"primary":"ghost"} small" data-lab="micro-slide-${k}">${slides[k][0]}${c.correct[k]?" ✓":""}</button>`).join("")}
      <button type="button" class="btn ghost small" data-lab="micro-mag">Objective: ${c.mag}× (tap to change)</button>
    </div>
    <div class="lab-controls"><label class="lab-slider">Fine focus
      <input id="lab-focus" type="range" min="0" max="100" value="${c.focus}"></label></div>
    <div class="lab-controls wrap"><span class="muted small">This is:</span>
      ${Object.keys(slides).map(k=>`<button type="button" class="btn ghost small" data-lab="micro-id-${k}">${slides[k][1]}</button>`).join("")}</div>`;
  }
  case "specimen":{
    const specs=[
      {emoji:"🪱",name:"Earthworm",phylum:"Annelida",hints:["Long, cylindrical, metamerically segmented body","A thick band (clitellum) near the front end","Tiny bristles (setae) help in locomotion"]},
      {emoji:"🪳",name:"Cockroach",phylum:"Arthropoda",hints:["Body divided into head, thorax and abdomen","Three pairs of jointed legs","Long antennae and chitinous exoskeleton"]},
      {emoji:"🐸",name:"Frog",phylum:"Chordata (Amphibia)",hints:["Moist, smooth skin without scales","Webbed hind feet, longer hind limbs for jumping","Bulging eyes on top of the head"]},
      {emoji:"🐟",name:"Fish (Rohu)",phylum:"Chordata (Pisces)",hints:["Streamlined body covered with scales","Fins for swimming, tail fin for thrust","Gills covered by an operculum"]}];
    const cur=specs[c.idx];
    if(!cur)return `<div class="lab-bench"><p class="lab-caption big">🎉 All 4 specimens identified. Score: ${c.score}/4</p></div>`;
    return `<div class="lab-bench">
      <div class="lab-specimen" aria-hidden="true">${cur.emoji}</div>
      <div class="lab-side"><p class="lab-caption big">Specimen ${c.idx+1} of 4</p>
      ${cur.hints.slice(0,c.hints).map(h=>`<p class="lab-hint">🔍 ${esc(h)}</p>`).join("")||'<p class="muted small">Reveal features to identify it.</p>'}
      <p class="form-msg">${esc(c.msg)}</p></div>
    </div>
    <div class="lab-controls wrap">
      ${c.hints<3&&!c.answered?`<button type="button" class="btn ghost small" data-lab="spec-hint">Reveal a feature (${c.hints}/3)</button>`:""}
      ${specs.map((s,i)=>`<button type="button" class="btn ghost small" data-lab="spec-id-${i}" ${c.answered?"disabled":""}>${s.name}</button>`).join("")}
      ${c.answered?`<button type="button" class="btn primary small" data-lab="spec-next">${c.idx>=3?"See score →":"Next specimen →"}</button>`:""}
    </div>`;
  }
  case "genetics":{
    const gametes=["T","t"];
    const cell=(i)=>{const r=Math.floor(i/2),col=i%2;
      return `<button type="button" class="lab-cell ${c.selCell===i?"sel":""} ${c.checked?(c.cells[i]===(gametes[r]+gametes[col]||gametes[col]+gametes[r])||c.cells[i]==="Tt"&&gametes[r]!==gametes[col]?"right":"wrong"):""}" data-lab="gen-cell-${i}">${c.cells[i]||"?"}</button>`};
    return `<div class="lab-bench">
      <div class="lab-punnett" role="grid" aria-label="Punnett square">
        <span class="lab-phead">♀ \\ ♂</span><span class="lab-phead">T</span><span class="lab-phead">t</span>
        <span class="lab-phead">T</span>${cell(0)}${cell(1)}
        <span class="lab-phead">t</span>${cell(2)}${cell(3)}
      </div>
      <div class="lab-side"><p class="lab-caption big">Tt × Tt</p>
      <p class="muted small">${st<1?"Parents are both heterozygous tall (Tt).":c.selCell!==null?"Now choose the genotype for the selected box.":"Tap a box in the square to fill it."}</p>
      <p class="form-msg">${esc(c.msg)}</p></div>
    </div>
    ${st>=1?`<div class="lab-controls wrap">
      ${["TT","Tt","tt"].map(g=>`<button type="button" class="btn ghost small" data-lab="gen-put-${g}" ${c.selCell===null?"disabled":""}>${g}</button>`).join("")}
      <button type="button" class="btn primary small" data-lab="gen-check" ${c.cells.some(x=>!x)?"disabled":""}>✓ Check square</button>
    </div>`:""}`;
  }
  case "blood":{
    const [g,rh]=c.group;
    const clump={A:g.includes("A"),B:g.includes("B"),D:rh==="+"};
    const well=(k,label)=>`<button type="button" class="lab-well" data-lab="blood-${k}">
      <span class="lab-well-drop ${c.added[k]?(clump[k]?"clumped":"smooth"):""}">${c.added[k]?(clump[k]?"•••":"●"):""}</span>
      <strong>Anti-${k}</strong><small>${c.added[k]?(clump[k]?"Clumping ✅":"No clumping"):"Tap to add serum"}</small></button>`;
    return `<div class="lab-bench wrap">${well("A")}${well("B")}${well("D")}</div>
    ${st>=2?`<div class="lab-controls wrap"><span class="muted small">Blood group is:</span>
      ${["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(x=>`<button type="button" class="btn ${c.choice===x?"primary":"ghost"} small" data-lab="blood-choice-${x}">${x}</button>`).join("")}
      <button type="button" class="btn ghost small" data-lab="blood-new">↻ New unknown sample</button>
      <p class="form-msg">${esc(c.msg)}</p></div>`:`<p class="lab-caption">Unknown sample — add all three serums to read the pattern.</p>`}`;
  }
  case "osmosis":{
    const sols={hypo:["0.5% NaCl","Hypotonic",1.35,"Cells swell and may burst (haemolysis) — water entered the cells."],
      iso:["0.9% NaCl","Isotonic",1,"No change — normal biconcave shape. No net water movement."],
      hyper:["3% NaCl","Hypertonic",0.62,"Cells shrink and crenate — water left the cells."]};
    const cur=c.sel?sols[c.sel]:null;
    const r=cur?26*cur[2]:26;
    return `<div class="lab-bench">
      <svg viewBox="0 0 220 190" class="lab-svg" role="img" aria-label="Red blood cells">
        <circle cx="110" cy="95" r="88" fill="#fff1f2" stroke="#334155" stroke-width="7"/>
        ${[[70,65],[140,58],[105,105],[62,128],[152,122]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fca5a5" stroke="#dc2626" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r*0.42}" fill="#fee2e2"/>`).join("")}
      </svg>
      <div class="lab-side"><p class="lab-caption big">${cur?cur[0]+" · "+cur[1]:"Choose a solution"}</p>
      <p class="muted small">${cur?cur[3]:"RBCs in normal condition."}</p>
      <p class="muted small">Observed: ${Object.keys(c.seen).length} / 3 solutions</p></div>
    </div>
    <div class="lab-controls wrap">
      ${Object.keys(sols).map(k=>`<button type="button" class="btn ${c.sel===k?"primary":"ghost"} small" data-lab="osm-${k}">${sols[k][0]} (${sols[k][1]})${c.seen[k]?" ✓":""}</button>`).join("")}
    </div>`;
  }
  }
  return "";
}

/* ---------- Screens ---------- */
function renderHome(){
  const list=EXPS.filter(e=>e.subject===S.subject);
  root.innerHTML=`
   <div class="lab-hero">
     <div><h3>🔬 Virtual Experiment Lab</h3>
     <p>Do real-lab style experiments on your phone — titrate drop by drop, focus a microscope, type a blood group and more.</p></div>
     <span class="lab-hero-badge">10 experiments</span>
   </div>
   <div class="lab-tabs" role="tablist" aria-label="Choose subject">
     <button type="button" role="tab" aria-selected="${S.subject==="chemistry"}" class="lab-tab ${S.subject==="chemistry"?"active":""}" data-lab="subject-chemistry">🧪 Chemistry <small>5 experiments</small></button>
     <button type="button" role="tab" aria-selected="${S.subject==="zoology"}" class="lab-tab ${S.subject==="zoology"?"active":""}" data-lab="subject-zoology">🦎 Zoology <small>5 experiments</small></button>
   </div>
   <div class="lab-grid">
     ${list.map(e=>`<article class="card lab-card">
        <span class="lab-card-icon" aria-hidden="true">${e.icon}</span>
        <span class="choice-tag">${esc(e.tag)}</span>
        <h3>${esc(e.title)}</h3><p>${esc(e.aim)}</p>
        <button type="button" class="btn primary small" data-lab="open-${e.id}">Enter Lab →</button>
      </article>`).join("")}
   </div>
   <p class="muted small lab-note">Safety note: this is a virtual lab for learning. In a real lab, always wear a coat and goggles and follow your teacher's instructions.</p>`;
}
function canAdvance(e){
  const c=S.c;
  switch(e.id){
    case "titration":return S.step!==2||(c.vol>=24.8&&c.vol<=25.6);
    case "ph":return S.step!==0||Object.keys(c.tested).length>=4;
    case "flame":return S.step!==0||c.score>=3;
    case "benedict":return S.step!==1||(c.heated.glucose&&Object.keys(c.heated).length>=2);
    case "chromatography":return S.step!==1||c.run>=1;
    case "microscope":return S.step!==0||Object.keys(c.correct).length>=2;
    case "specimen":return S.step!==0||c.idx>=4;
    case "genetics":return S.step!==1||c.checked;
    case "blood":return S.step!==1||Object.keys(c.added).length>=3;
    case "osmosis":return S.step!==0||Object.keys(c.seen).length>=3;
    default:return true;
  }
}
function gateHint(e){
  const c=S.c;
  switch(e.id){
    case "titration":return "First reach the pale-pink end-point (about 24.8 mL).";
    case "ph":return "Dip the strip in at least 4 samples first.";
    case "flame":return "Identify 3 salts correctly first ("+c.score+"/3 done).";
    case "benedict":return "Heat glucose and at least one other sample first.";
    case "chromatography":return "Let the solvent front finish rising first.";
    case "microscope":return "Identify 2 slides correctly first ("+Object.keys(c.correct).length+"/2 done).";
    case "specimen":return "Identify all 4 specimens first.";
    case "genetics":return "Fill all 4 boxes and check the square first.";
    case "blood":return "Add all three serums first.";
    case "osmosis":return "Observe RBCs in all three solutions first.";
    default:return "";
  }
}
function renderExp(){
  const e=S.exp,st=S.step,total=e.steps.length;
  const pct=S.done?100:Math.round(st/total*100);
  root.innerHTML=`
   <button type="button" class="btn ghost small" data-lab="back">← All Experiments</button>
   <div class="lab-exp-head">
     <span class="lab-card-icon big" aria-hidden="true">${e.icon}</span>
     <div><span class="choice-tag">${e.subject==="chemistry"?"🧪 Chemistry":"🦎 Zoology"} · ${esc(e.tag)}</span>
     <h3>${esc(e.title)}</h3></div>
     <button type="button" class="btn ghost small" data-lab="restart">↻ Restart</button>
   </div>
   <div class="card lab-aim"><h4>🎯 Aim</h4><p>${esc(e.aim)}</p>
     <h4>🧰 Materials required</h4>
     <div class="lab-materials">${e.materials.map(m=>`<span>${esc(m)}</span>`).join("")}</div></div>
   <div class="lab-progress" aria-label="Experiment progress"><span style="width:${pct}%"></span></div>
   <p class="muted small">${S.done?"Experiment complete 🎉":"Step "+(st+1)+" of "+total}</p>
   <div class="lab-stage">${stageHTML(e)}</div>
   ${!S.done?`<div class="card lab-step">
     <h4>👩‍🔬 Procedure — Step ${st+1}</h4><p>${esc(e.steps[st].t)}</p>
     <button type="button" class="btn primary" data-lab="next" ${canAdvance(e)?"":"disabled"}>${esc(e.steps[st].a)}</button>
     ${canAdvance(e)?"":`<p class="muted small">🔒 ${esc(gateHint(e))}</p>`}
   </div>`:`<div class="card lab-result"><h4>✅ Result &amp; Conclusion</h4><p>${esc(e.result)}</p></div>`}
   ${S.obs.length?`<div class="card lab-obs"><h4>📓 Observation Notebook</h4>
     <ol>${S.obs.map(o=>`<li>${esc(o)}</li>`).join("")}</ol></div>`:""}
   ${S.done?`<div class="card lab-viva"><h4>🎓 Viva Questions</h4>
     ${e.viva.map((v,qi)=>`<div class="lab-viva-q"><p><strong>Q${qi+1}.</strong> ${esc(v.q)}</p>
       <div class="lab-controls wrap">${v.opts.map((o,oi)=>{
         const picked=S.viva[qi];
         const cls=picked===undefined?"ghost":oi===v.ans?"primary":picked===oi?"danger":"ghost";
         return `<button type="button" class="btn ${cls} small" data-lab="viva-${qi}-${oi}">${esc(o)}</button>`}).join("")}</div>
       ${S.viva[qi]!==undefined?`<p class="form-msg ${S.viva[qi]===v.ans?"ok":"err"}">${S.viva[qi]===v.ans?"✅ Correct!":"❌ Not quite."} ${esc(v.why)}</p>`:""}
     </div>`).join("")}
     <div class="admin-actions"><button type="button" class="btn primary" data-lab="back">Try Another Experiment →</button>
     <button type="button" class="btn ghost" data-lab="restart">↻ Repeat This One</button></div></div>`:""}`;
  const focus=root.querySelector("#lab-focus");
  if(focus)focus.addEventListener("input",()=>{S.c.focus=+focus.value;
    const svg=root.querySelector(".lab-stage svg g");const blur=Math.max(0,Math.abs(S.c.focus-70)/9);
    if(svg)svg.style.filter="blur("+blur.toFixed(1)+"px)";
    const note=root.querySelector(".lab-side .muted");if(note)note.textContent=blur>1.2?"Image is blurred — adjust the focus slider.":"Sharp image ✅ Now identify it.";});
}
function render(){S.exp?renderExp():renderHome()}

/* ---------- Actions ---------- */
function addObs(text){if(text&&!S.obs.includes(text))S.obs.push(text)}
function advance(){
  const e=S.exp,c=S.c;
  let obs=e.steps[S.step].o;
  if(e.id==="titration"&&S.step===2)obs="End-point: first permanent pale pink at titre = "+c.vol.toFixed(1)+" mL NaOH.";
  if(e.id==="titration"&&S.step===3)obs="Calculated molarity of HCl ≈ "+(0.1*c.vol/25).toFixed(3)+" M (M₁V₁ = M₂V₂).";
  if(e.id==="ph"&&S.step===0)obs="pH values recorded: lemon 2, vinegar 3, water 7, baking soda 8.5, soap 10 (tested samples).";
  if(e.id==="flame"&&S.step===0)obs="Flame colours matched: Na golden yellow, K lilac, Ca brick red, Cu blue-green, Ba apple green.";
  if(e.id==="benedict"&&S.step===1)obs="On heating: glucose → brick-red precipitate; starch/water stayed blue.";
  if(e.id==="chromatography"&&S.step===1)obs="Four pigment bands separated on the paper; solvent front = 6.0 cm.";
  if(e.id==="chromatography"&&S.step===2)obs="Rf of chlorophyll a = 4.2 ÷ 6.0 = 0.70.";
  if(e.id==="microscope"&&S.step===0)obs="Slides focused at 100×/400× and identified by characteristic features.";
  if(e.id==="specimen"&&S.step===0)obs="All 4 specimens identified. Score: "+c.score+"/4.";
  if(e.id==="blood"&&S.step===1){const[g,rh]=c.group;
    obs="Agglutination: anti-A "+(g.includes("A")?"clumped":"no clumping")+", anti-B "+(g.includes("B")?"clumped":"no clumping")+", anti-D "+(rh==="+"?"clumped":"no clumping")+".";}
  if(e.id==="blood"&&S.step===2)obs="Blood group determined: "+c.group[0]+c.group[1]+".";
  addObs(obs);
  if(S.step>=e.steps.length-1){S.done=true}
  else S.step++;
  render();
  const stage=root.querySelector(".lab-stage");if(stage)stage.scrollIntoView({behavior:"smooth",block:"start"});
}
root.addEventListener("click",ev=>{
  const btn=ev.target.closest("[data-lab]");if(!btn||btn.disabled)return;
  const act=btn.dataset.lab,c=S.c,e=S.exp;
  if(act.startsWith("subject-")){S.subject=act.slice(8);S.exp=null;render();return}
  if(act.startsWith("open-")){resetExp(byId(act.slice(5)));render();window.scrollTo({top:0});return}
  if(act==="back"){S.exp=null;render();window.scrollTo({top:0});return}
  if(act==="restart"){resetExp(e);render();return}
  if(act==="next"){advance();return}
  if(act.startsWith("viva-")){const[,q,o]=act.split("-");S.viva[+q]=+o;render();return}
  /* Chemistry */
  if(act==="titre-1"){c.vol=Math.min(30,+(c.vol+1).toFixed(2));render();return}
  if(act==="titre-drop"){c.vol=Math.min(30,+(c.vol+0.1).toFixed(2));render();return}
  if(act==="titre-reset"){c.vol=0;render();return}
  if(act==="titre-check"){const inp=root.querySelector("#lab-calc");c.calc=inp?inp.value:"";
    const want=0.1*c.vol/25,val=parseFloat(c.calc);
    c.calcOk=isFinite(val)&&Math.abs(val-want)<=0.006;
    c.msg=c.calcOk?"✅ Correct! M(HCl) = (0.1 × "+c.vol.toFixed(1)+") ÷ 25.0 ≈ "+want.toFixed(3)+" M. Now tap Finish."
      :"❌ Try again: M(HCl) = (0.1 × titre) ÷ 25.0. Your titre is "+c.vol.toFixed(1)+" mL.";
    render();return}
  if(act.startsWith("ph-")){const i=+act.slice(3);c.sel=i;c.tested[i]=true;render();return}
  if(act.startsWith("flame-salt-")){c.sel=+act.slice(11);c.burned=false;c.msg="";render();return}
  if(act==="flame-burn"){c.burned=true;render();return}
  if(act.startsWith("flame-id-")){const i=+act.slice(9);
    if(i===c.sel){c.score++;c.tried[c.sel]=true;c.msg="✅ Correct identification!";c.sel=null;c.burned=false}
    else c.msg="❌ Wrong ion — look at the flame colour again and retry this salt.";
    render();return}
  if(act.startsWith("ben-sample-")){c.sample=act.slice(11);render();return}
  if(act==="ben-heat"){c.heated[c.sample]=true;render();return}
  if(act==="chrom-run"){if(c.running)return;c.running=true;render();
    const tick=()=>{c.run=Math.min(1,+(c.run+0.04).toFixed(2));
      if(c.run>=1){c.running=false;render();return}
      render();setTimeout(tick,90)};
    setTimeout(tick,90);return}
  if(act==="chrom-check"){const inp=root.querySelector("#lab-rf");c.rf=inp?inp.value:"";
    const val=parseFloat(c.rf);c.rfOk=isFinite(val)&&Math.abs(val-0.70)<=0.03;
    c.msg=c.rfOk?"✅ Correct! Rf = 4.2 ÷ 6.0 = 0.70. Now tap Finish.":"❌ Rf = pigment distance ÷ solvent front = 4.2 ÷ 6.0. Try again.";
    render();return}
  /* Zoology */
  if(act.startsWith("micro-slide-")){c.slide=act.slice(12);c.msg="";render();return}
  if(act==="micro-mag"){c.mag=c.mag===10?40:10;render();return}
  if(act.startsWith("micro-id-")){const k=act.slice(9);
    if(Math.abs(c.focus-70)>18){c.msg="🔍 Focus the image sharply first, then identify."}
    else if(k===c.slide){c.correct[k]=true;c.msg="✅ Correct! That is "+({amoeba:"Amoeba — pseudopodia visible",paramecium:"Paramecium — slipper shape with cilia",blood:"blood smear — biconcave RBCs",hydra:"Hydra — tentacles around the mouth"})[k]+"."}
    else c.msg="❌ Not that one — observe the shape and structures again.";
    render();return}
  if(act==="spec-hint"){c.hints=Math.min(3,c.hints+1);render();return}
  if(act.startsWith("spec-id-")){const i=+act.slice(8);
    const names=["Earthworm","Cockroach","Frog","Fish (Rohu)"],phyla=["Annelida","Arthropoda","Chordata (Amphibia)","Chordata (Pisces)"];
    c.answered=true;
    if(i===c.idx){c.score++;c.msg="✅ Correct — "+names[i]+", phylum "+phyla[i]+"."}
    else c.msg="❌ It is "+names[c.idx]+" (phylum "+phyla[c.idx]+"). Note its features for the viva.";
    render();return}
  if(act==="spec-next"){c.idx++;c.hints=0;c.answered=false;c.msg="";render();return}
  if(act.startsWith("gen-cell-")){c.selCell=+act.slice(9);render();return}
  if(act.startsWith("gen-put-")){if(c.selCell!==null){c.cells[c.selCell]=act.slice(8);c.checked=false;c.msg=""}render();return}
  if(act==="gen-check"){const want=["TT","Tt","Tt","tt"];
    c.checked=c.cells.every((x,i)=>x===want[i]);
    c.msg=c.checked?"✅ Perfect square! Genotypes 1 TT : 2 Tt : 1 tt — phenotypes 3 tall : 1 dwarf."
      :"❌ Some boxes are wrong. Combine the row gamete with the column gamete in each box.";
    render();return}
  if(act.startsWith("blood-choice-")){c.choice=act.slice(13);
    const want=c.group[0]+c.group[1];
    c.msg=c.choice===want?"✅ Correct! The sample is "+want+". Now tap Finish."
      :"❌ Check the clumping pattern again: clumping = that antigen is present.";
    render();return}
  if(act==="blood-new"){c.group=pickBlood();c.added={};c.choice="";c.msg="";if(S.step>1)S.step=1;render();return}
  if(act.startsWith("blood-")){c.added[act.slice(6)]=true;render();return}
  if(act.startsWith("osm-")){const k=act.slice(4);c.sel=k;c.seen[k]=true;render();return}
});
render();
})();
