"use strict";
/* ===== Experiment Lab: Zoology + Chemistry virtual lab (More > Experiment Lab) ===== */
(function(){
const root=document.getElementById("lab-root");
if(!root)return;
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));

/* ---------- Real-lab bench: labelled reagent bottles on a shelf ---------- */
/* [label, sub-label, liquid colour, cap colour] */
const REAGENTS={
 titration:[["NaOH","0.1 M · standard","#7dd3fc","#0369a1"],["HCl","unknown molarity","#fde68a","#b45309"],["Indicator","phenolphthalein","#f9a8d4","#be185d"]],
 ph:[["Universal Indicator","pH 0–14 paper","#a78bfa","#6d28d9"],["Lemon Juice","sample","#fde047","#a16207"],["Vinegar","CH₃COOH","#fef3c7","#92400e"],["Distilled Water","H₂O","#bae6fd","#0369a1"],["Baking Soda","NaHCO₃ solution","#ccfbf1","#0f766e"],["Soap Solution","sample","#bfdbfe","#1d4ed8"]],
 flame:[["Conc. HCl","wire cleaning","#fde68a","#b45309"],["Salt A","unknown","#ffffff","#ca8a04"],["Salt B","unknown","#ede9fe","#7c3aed"],["Salt C","unknown","#fee2e2","#dc2626"],["Salt D","unknown","#67e8f9","#0e7490"],["Salt E","unknown","#d9f99d","#4d7c0f"]],
 benedict:[["Benedict's Reagent","Cu²⁺ · blue","#2563eb","#1e3a8a"],["Glucose","solution","#fef9c3","#a16207"],["Starch","solution","#f1f5f9","#475569"],["Distilled Water","control","#bae6fd","#0369a1"]],
 chromatography:[["Leaf Extract","chlorophyll","#16a34a","#14532d"],["Solvent","pet. ether : acetone","#fef3c7","#92400e"]],
 microscope:[["Slide 1","prepared slide","#a7f3d0","#047857"],["Slide 2","prepared slide","#fde68a","#b45309"],["Slide 3","prepared slide","#fecaca","#b91c1c"],["Slide 4","prepared slide","#fbcfe8","#be185d"]],
 specimen:[["Jar 1","preserved specimen","#d6d3d1","#57534e"],["Jar 2","preserved specimen","#fed7aa","#9a3412"],["Jar 3","preserved specimen","#bbf7d0","#15803d"],["Jar 4","preserved specimen","#bae6fd","#0369a1"]],
 genetics:[["Tall Pea","Tt parent","#86efac","#15803d"],["Tall Pea","Tt parent","#86efac","#166534"]],
 blood:[["Anti-A","antiserum","#93c5fd","#1d4ed8"],["Anti-B","antiserum","#fde68a","#b45309"],["Anti-D","antiserum","#f9a8d4","#be185d"],["Blood Sample","unknown group","#dc2626","#7f1d1d"]],
 osmosis:[["NaCl 0.5%","hypotonic","#bae6fd","#0369a1"],["NaCl 0.9%","isotonic","#a5f3fc","#0e7490"],["NaCl 3%","hypertonic","#67e8f9","#155e75"],["RBC Suspension","blood cells","#fca5a5","#b91c1c"]]
};
function bottleHTML(r){
  return `<span class="lab-bottle" title="${esc(r[0])} — ${esc(r[1])}">
    <i class="lab-bottle-cap" style="background:${r[3]}"></i><i class="lab-bottle-neck"></i>
    <span class="lab-bottle-body"><i class="lab-bottle-liquid" style="background:linear-gradient(180deg,${r[2]}cc,${r[2]})"></i>
    <span class="lab-bottle-label"><strong>${esc(r[0])}</strong><small>${esc(r[1])}</small></span></span></span>`;
}
function shelfHTML(e){
  const list=REAGENTS[e.id]||[];
  if(!list.length)return "";
  return `<div class="lab-shelf" aria-label="Reagent shelf"><span class="lab-shelf-tag">🧴 Reagent Shelf</span>
    <div class="lab-shelf-row">${list.map(bottleHTML).join("")}</div><i class="lab-shelf-plank"></i></div>`;
}
/* Reaction equation shown on the bench while the reaction happens */
function equationHTML(e){
  const c=S.c,st=S.step;let eq="";
  if(e.id==="titration")eq=st<2?"HCl + NaOH ⟶ NaCl + H₂O &nbsp;·&nbsp; phenolphthalein: colourless in acid":"HCl + NaOH ⟶ NaCl + H₂O &nbsp;·&nbsp; end-point: first permanent pale pink";
  else if(e.id==="ph")eq="pH = −log₁₀[H⁺] &nbsp;·&nbsp; acid &lt; 7 &nbsp;·&nbsp; neutral = 7 &nbsp;·&nbsp; alkali &gt; 7";
  else if(e.id==="flame")eq="Metal ion + heat ⟶ excited electrons ⟶ light of fixed colour";
  else if(e.id==="benedict")eq="Reducing sugar + Cu²⁺ (blue) —heat→ Cu₂O ↓ (brick-red precipitate)";
  else if(e.id==="chromatography")eq="Rf = distance moved by pigment ÷ distance moved by solvent front";
  else if(e.id==="microscope")eq="Total magnification = eyepiece 10× × objective ("+(c.mag||10)+"×) = "+((c.mag||10)*10)+"×";
  else if(e.id==="specimen")eq="Identify by diagnostic features → name + phylum (viva style)";
  else if(e.id==="genetics")eq="Tt × Tt ⟶ 1 TT : 2 Tt : 1 tt &nbsp;·&nbsp; phenotypes 3 tall : 1 dwarf";
  else if(e.id==="blood")eq="Antigen on RBC + matching antibody ⟶ agglutination (clumping)";
  else if(e.id==="osmosis")eq="Water moves: higher water potential ⟶ lower water potential";
  return eq?`<p class="lab-equation">⚗️ ${eq}</p>`:"";
}
/* Pouring / mixing animation overlay (bottle tilts, stream falls, drops splash) */
function pourHTML(kind,color,label){
  if(!kind)return "";
  return `<div class="lab-pour lab-pour-${kind}" aria-hidden="true">
    <span class="lab-pour-bottle" style="--liq:${color||"#38bdf8"}"><i></i><em>${esc(label||"")}</em></span>
    <span class="lab-pour-stream" style="background:linear-gradient(180deg,${color||"#38bdf8"},${color||"#38bdf8"}55)"></span>
    <span class="lab-pour-drops"><i></i><i></i><i></i></span></div>`;
}
function bubblesSVG(n,cx,cy,color){
  let s="";for(let i=0;i<n;i++){const x=cx-26+((i*17)%52),y=cy-((i*13)%34),r=2.5+(i%3);
    s+=`<circle class="lab-bubble" style="animation-delay:${(i*0.28).toFixed(2)}s" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color||"rgba(255,255,255,.85)"}" stroke-width="1.6"/>`}
  return s;
}
function steamSVG(x,y){
  return [0,1,2].map(i=>`<path class="lab-steam" style="animation-delay:${i*0.5}s" d="M${x-16+i*16} ${y} q6 -14 0 -26 q-6 -12 0 -24" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="4" stroke-linecap="round"/>`).join("");
}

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
{id:"anatomy",subject:"zoology",icon:"🧍",title:"10D Human Anatomy",tag:"Unit 7 · Animal Physiology",
 aim:"Rotate a real-feeling 3D human body from every angle, peel it layer by layer — Skin → Muscle → Internal Organs → Bones — and tap any part to open it big and analyse how it works.",
 materials:["3D human body","Layer slider","Zoom","Tap any organ"],
 steps:[{t:"Drag to rotate. Peel the layers. Tap an organ to open its full analysis.",a:"Explore",o:""}],
 result:"",viva:[]},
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
function resetExp(e){S.exp=e;S.step=0;S.obs=[];S.done=false;S.viva={};S.c=initCustom(e.id);S.c.anim=""}
function setAnim(kind){S.c.anim=kind;const c=S.c;setTimeout(()=>{if(S.c===c)c.anim=""},1400)}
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
    case "anatomy":anatReset();return{};
    default:return{};
  }
}
function pickBlood(){const g=[["A","+"],["B","+"],["B","-"],["O","+"],["O","-"],["AB","+"],["A","-"]];return g[Math.floor(Math.random()*g.length)]}

/* ---------- Lab bench visuals (SVG, halke) ---------- */
function flaskSVG(liquid,label,extra,swirl){
  return `<svg viewBox="0 0 200 200" class="lab-svg ${swirl?"lab-swirl":""}" role="img" aria-label="${esc(label||"flask")}">
   <ellipse cx="100" cy="188" rx="62" ry="8" fill="rgba(0,0,0,.35)"/>
   <rect x="38" y="176" width="124" height="9" rx="3" fill="#f8fafc" stroke="#cbd5e1"/>
   <path d="M82 14h36M90 14v54L48 148a12 12 0 0 0 10 18h84a12 12 0 0 0 10-18L110 68V14" fill="rgba(226,242,255,.28)" stroke="#dbeafe" stroke-width="5" stroke-linejoin="round"/>
   <path d="M63 120h74l15 28a12 12 0 0 1-10 18H58a12 12 0 0 1-10-18z" fill="${liquid}" class="lab-liquid"/>
   <ellipse cx="100" cy="121" rx="37" ry="5" fill="rgba(255,255,255,.45)"/>
   ${swirl?`<path class="lab-vortex" d="M66 138q34 14 68 0M74 152q26 10 52 0" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="4" stroke-linecap="round"/>`:""}
   <path d="M94 26v40M70 104l-9 22" stroke="rgba(255,255,255,.75)" stroke-width="5" stroke-linecap="round"/>
   ${[50,100,150].map((v,i)=>`<line x1="${128+i*7}" y1="${146-i*16}" x2="${140+i*7}" y2="${146-i*16}" stroke="rgba(255,255,255,.8)" stroke-width="2"/><text x="${143+i*7}" y="${150-i*16}" font-size="9" fill="#dbeafe">${v}</text>`).join("")}
   ${extra||""}</svg>`;
}
function tubeSVG(liquid,label,opts){
  opts=opts||{};
  return `<svg viewBox="0 0 200 220" class="lab-svg tall" role="img" aria-label="${esc(label||"test tube")}">
   ${opts.bath?`<path d="M34 128h132l-8 66a12 12 0 0 1-12 10H54a12 12 0 0 1-12-10z" fill="rgba(125,211,252,.35)" stroke="#bae6fd" stroke-width="4"/>
     ${bubblesSVG(9,100,178)}<text x="100" y="216" text-anchor="middle" font-size="11" fill="#bae6fd">boiling water bath</text>`:""}
   <path d="M82 16h36M86 16v128a14 14 0 0 0 28 0V16" fill="rgba(226,242,255,.25)" stroke="#dbeafe" stroke-width="5" stroke-linejoin="round"/>
   <path d="M89 84h22v60a11 11 0 0 1-22 0z" fill="${liquid}" class="lab-liquid"/>
   <ellipse cx="100" cy="85" rx="11" ry="3" fill="rgba(255,255,255,.5)"/>
   <path d="M92 28v96" stroke="rgba(255,255,255,.7)" stroke-width="4" stroke-linecap="round"/>
   ${opts.bubbles?bubblesSVG(8,100,140):""}
   ${opts.precipitate?Array.from({length:14},(_,i)=>`<circle cx="${92+(i*5)%17}" cy="${146+(i%3)*4}" r="2.6" fill="#7f1d1d" opacity=".85"/>`).join(""):""}
   ${opts.steam?steamSVG(100,14):""}
  </svg>`;
}
function stageHTML(e){
  const c=S.c,st=S.step;
  switch(e.id){
  case "titration":{
    const vol=c.vol, pink=vol>=24.8, flash=vol>=23&&vol<24.8, deep=vol>25.6;
    const liq=st<1?"#e2e8f0":deep?"#db2777":pink?"#f9a8d4":flash?"#fbcfe8":"#f8fafc";
    const buretteLevel=st===0?0:Math.max(8,120-vol*2.2);
    return `<div class="lab-bench lab-bench-rel">
      ${c.anim==="pour"?pourHTML("pour",st===0?"#38bdf8":"#fde68a",st===0?"NaOH":"HCl"):""}
      <svg viewBox="0 0 200 220" class="lab-svg tall" role="img" aria-label="Burette on stand">
        <rect x="30" y="204" width="130" height="10" rx="4" fill="#334155"/><rect x="42" y="18" width="8" height="188" fill="#64748b"/>
        <rect x="42" y="34" width="52" height="9" rx="4" fill="#94a3b8"/>
        <path d="M92 6h34l-6 14h-22z" fill="rgba(226,242,255,.35)" stroke="#dbeafe" stroke-width="3"/>
        <rect x="95" y="20" width="28" height="122" rx="6" fill="rgba(226,242,255,.28)" stroke="#dbeafe" stroke-width="4"/>
        <rect x="99" y="${142-buretteLevel}" width="20" height="${buretteLevel}" fill="#38bdf8" opacity=".8"/>
        <ellipse cx="109" cy="${142-buretteLevel}" rx="10" ry="2.6" fill="#e0f2fe"/>
        ${[0,5,10,15,20,25].map(v=>`<line x1="95" y1="${30+v*4.4}" x2="108" y2="${30+v*4.4}" stroke="#e2e8f0" stroke-width="2"/><text x="76" y="${34+v*4.4}" font-size="11" fill="#dbeafe">${v}</text>`).join("")}
        <path d="M109 142v14" stroke="#cbd5e1" stroke-width="6"/><circle cx="109" cy="150" r="8" fill="#1d6fe0" stroke="#dbeafe" stroke-width="2"/>
        <path d="M109 158l-4 16h8z" fill="#cbd5e1"/>
        ${c.anim==="drip"?`<line class="lab-stream" x1="109" y1="174" x2="109" y2="206" stroke="#7dd3fc" stroke-width="3.5" stroke-linecap="round"/><circle class="lab-drop" cx="109" cy="188" r="4.5" fill="#38bdf8"/><circle class="lab-drop" style="animation-delay:.3s" cx="109" cy="188" r="3.5" fill="#7dd3fc"/>`:""}
        <text x="109" y="218" text-anchor="middle" font-size="12" fill="#e2e8f0">0.1 M NaOH</text>
      </svg>
      <div>${flaskSVG(liq,"conical flask on white tile",flash||pink?bubblesSVG(5,100,150,"rgba(190,24,93,.45)"):"",c.anim==="drip"||c.anim==="pour")}
      <p class="lab-caption">${st<1?"Empty flask on white tile":deep?"⚠️ Deep pink — end-point overshot!":pink?"Pale pink — end-point! 🎉":flash?"Pink flashes that disappear on swirling…":"Colourless (acidic) — swirl while adding"}</p></div>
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
    const sampleLiq=["#fef08a","#fef3c7","#bae6fd","#ccfbf1","#dbeafe"];
    return `<div class="lab-bench wrap">${samples.map(([n,p,col],i)=>{
      const done=c.tested[i];
      return `<button type="button" class="lab-sample ${c.sel===i?"sel":""}" data-lab="ph-${i}">
        <span class="lab-tube-wrap"><span class="lab-strip ${done?"dipped":""}" style="--strip:${done?col:"#f8fafc"}"></span>
        <span class="lab-tube" style="--liq:${sampleLiq[i]}"></span></span>
        <strong>${n}</strong><small>${done?("Strip turned colour → pH "+p+" · "+(p<7?"Acidic":p>7?"Alkaline":"Neutral")):"Tap to dip strip"}</small></button>`}).join("")}
    </div>
    <div class="ph-scale" aria-hidden="true">${Array.from({length:15},(_,i)=>`<span style="background:hsl(${i*18},85%,${i<7?52:45}%)">${i}</span>`).join("")}</div>
    <p class="lab-caption">Tested: ${Object.keys(c.tested).length} / 5 samples ${c.sel!==null&&c.tested[c.sel]!==undefined?"· Last strip colour matches pH "+samples[c.sel][1]:""}</p>`;
  }
  case "flame":{
    const salts=[["Salt A","Sodium (Na⁺)","#facc15","Golden yellow"],["Salt B","Potassium (K⁺)","#c084fc","Lilac"],["Salt C","Calcium (Ca²⁺)","#f87171","Brick red"],["Salt D","Copper (Cu²⁺)","#2dd4bf","Blue-green"],["Salt E","Barium (Ba²⁺)","#a3e635","Apple green"]];
    const sel=c.sel!==null?salts[c.sel]:null;
    const flameCol=c.burned&&sel?sel[2]:"#38bdf8";
    return `<div class="lab-bench">
      <svg viewBox="0 0 210 220" class="lab-svg tall" role="img" aria-label="Bunsen flame">
        <circle cx="100" cy="105" r="72" fill="${flameCol}" opacity="${c.burned?0.22:0.1}"/>
        <path class="lab-flame" d="M100 14c27 36 36 62 36 90a36 42 0 1 1-72 0c0-28 9-54 36-90z" fill="${flameCol}" opacity=".94"/>
        <path class="lab-flame-inner" d="M100 66c14 20 18 34 18 48a18 22 0 1 1-36 0c0-14 4-28 18-48z" fill="#ffffff" opacity=".6"/>
        ${c.burned?Array.from({length:10},(_,i)=>`<circle class="lab-spark" style="animation-delay:${(i*0.22).toFixed(2)}s" cx="${78+(i*9)%46}" cy="${96-(i%4)*12}" r="${2+(i%3)}" fill="${flameCol}"/>`).join(""):""}
        <rect x="90" y="144" width="20" height="42" fill="#94a3b8"/><rect x="60" y="186" width="80" height="10" rx="4" fill="#64748b"/>
        <path d="M110 196q34 8 44-8" fill="none" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>
        <line x1="178" y1="42" x2="106" y2="102" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>
        <rect x="168" y="30" width="26" height="10" rx="5" transform="rotate(38 181 35)" fill="#92400e"/>
        <circle cx="104" cy="104" r="7" fill="none" stroke="#f8fafc" stroke-width="3"/>
        ${sel?`<circle cx="104" cy="104" r="4" fill="${c.burned?flameCol:"#ffffff"}"/>`:""}
        <ellipse cx="172" cy="196" rx="30" ry="8" fill="#e2e8f0"/><ellipse cx="172" cy="192" rx="24" ry="6" fill="${sel?flameCol:"#ffffff"}" opacity=".85"/>
        <text x="172" y="216" text-anchor="middle" font-size="11" fill="#dbeafe">${sel?esc(sel[0]):"salt dish"}</text>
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
    return `<div class="lab-bench lab-bench-rel">
      ${c.anim==="pour"?pourHTML("pour","#2563eb","Benedict's"):""}
      <div>${tubeSVG(liq,"test tube in water bath",{bath:st>=1,bubbles:heated,precipitate:heated&&c.sample==="glucose",steam:heated})}
      <p class="lab-caption">${st===0?cur[0]+" taken in test tube":heated?cur[2]:"Blue Benedict's reagent mixed — now heat in water bath"}</p></div>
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
      <svg viewBox="0 0 210 300" class="lab-svg tall" role="img" aria-label="Chromatography jar">
        <rect x="28" y="4" width="154" height="16" rx="6" fill="#475569"/>
        <path d="M34 20h142v252a14 14 0 0 1-14 14H48a14 14 0 0 1-14-14z" fill="rgba(186,230,253,.14)" stroke="#bae6fd" stroke-width="4"/>
        <path d="M38 258h134v14a10 10 0 0 1-10 10H48a10 10 0 0 1-10-10z" fill="#f59e0b" opacity=".55"/>
        <text x="105" y="278" text-anchor="middle" font-size="10.5" fill="#fef3c7">solvent</text>
        <rect x="52" y="26" width="106" height="246" rx="5" fill="#fffbeb" stroke="#d6c48a" stroke-width="3"/>
        ${run>0?`<rect x="52" y="${front}" width="106" height="${272-front}" fill="#fef3c7" opacity=".65"/>`:""}
        <line x1="52" y1="${base}" x2="158" y2="${base}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>
        ${run>0?`<line x1="52" y1="${front}" x2="158" y2="${front}" stroke="#0284c7" stroke-width="3"/><text x="162" y="${front+4}" font-size="11" fill="#e2e8f0">front</text>
          ${bubblesSVG(6,105,front+26,"rgba(2,132,199,.5)")}`:""}
        ${st===0?`<circle cx="105" cy="${base}" r="10" fill="#166534"/><circle cx="105" cy="${base}" r="5" fill="#14532d"/>`:
          pigments.map(([n,col,rf])=>`<ellipse cx="105" cy="${base-190*run*rf}" rx="34" ry="9" fill="${col}" opacity=".55"/><ellipse cx="105" cy="${base-190*run*rf}" rx="25" ry="6.5" fill="${col}" opacity=".95"/><text x="105" y="${base-190*run*rf+4}" text-anchor="middle" font-size="10.5" fill="#1e293b" font-weight="700">${run>0.55?n:""}</text>`).join("")}
        <text x="105" y="296" text-anchor="middle" font-size="11" fill="#e2e8f0">pencil baseline · lid closed</text>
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
    const granules=(cx,cy,n,col)=>Array.from({length:n},(_,i)=>`<circle cx="${cx-34+((i*23)%68)}" cy="${cy-26+((i*17)%52)}" r="${1.8+(i%3)}" fill="${col}" opacity=".55"/>`).join("");
    const art={
      amoeba:`<g class="lab-amoeba"><path d="M100 48c30-16 56 4 50 30 22 12 10 46-16 48 4 26-32 38-50 18-26 10-48-16-32-36C30 96 42 60 66 62c0-18 18-26 34-14z" fill="#a7f3d0" stroke="#059669" stroke-width="4"/>
        <path d="M66 62q-22-16-34-8M150 78q24-6 30 8M84 144q-8 22-24 26" fill="none" stroke="#059669" stroke-width="9" stroke-linecap="round" opacity=".65"/>
        ${granules(100,105,22,"#047857")}<circle cx="98" cy="110" r="18" fill="#065f46"/><circle cx="98" cy="110" r="8" fill="#022c22"/>
        <circle class="lab-vacuole" cx="72" cy="86" r="10" fill="#ecfdf5" stroke="#059669" stroke-width="2.5"/>
        <circle cx="128" cy="134" r="8" fill="#d1fae5" stroke="#059669" stroke-width="2"/></g>`,
      paramecium:`<g class="lab-paramecium">${Array.from({length:26},(_,i)=>{const a=i/26*Math.PI*2;return `<line class="lab-cilia" style="animation-delay:${(i*0.07).toFixed(2)}s" x1="${95+Math.cos(a)*54}" y1="${102+Math.sin(a)*42}" x2="${95+Math.cos(a)*67}" y2="${102+Math.sin(a)*53}" stroke="#d97706" stroke-width="2.6" stroke-linecap="round"/>`}).join("")}
        <path d="M44 130c-10-44 34-82 74-70 36 10 44 54 20 82-26 30-86 26-94-12z" fill="#fde68a" stroke="#d97706" stroke-width="4"/>
        <path d="M62 128q30 18 62 4" fill="none" stroke="#b45309" stroke-width="5" stroke-linecap="round"/>
        ${granules(96,100,18,"#b45309")}<ellipse cx="98" cy="100" rx="25" ry="15" fill="#b45309"/><ellipse cx="98" cy="100" rx="12" ry="7" fill="#78350f"/>
        <circle class="lab-vacuole" cx="66" cy="82" r="8" fill="#fffbeb" stroke="#d97706" stroke-width="2.5"/>
        <circle class="lab-vacuole" style="animation-delay:.8s" cx="128" cy="126" r="8" fill="#fffbeb" stroke="#d97706" stroke-width="2.5"/></g>`,
      blood:Array.from({length:15},(_,i)=>{const x=40+(i%4)*39+(i>7?11:0),y=50+Math.floor(i/4)*39;return `<circle cx="${x}" cy="${y}" r="16.5" fill="#f87171" stroke="#b91c1c" stroke-width="2.6"/><ellipse cx="${x}" cy="${y}" rx="8" ry="6.5" fill="#fee2e2"/>`}).join("")
        +`<circle cx="134" cy="142" r="17" fill="#e0e7ff" stroke="#4f46e5" stroke-width="3"/>
           <path d="M124 134a8 8 0 1 1 10 10 8 8 0 1 1 12-8 8 8 0 1 1-8 14 8 8 0 1 1-14-16z" fill="#4338ca"/>
           ${[[58,166],[96,176],[160,64],[34,104]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="3.4" fill="#c084fc"/>`).join("")}`,
      hydra:`<g class="lab-hydra"><path d="M86 192c-5-54 0-96 14-124 14 28 19 70 14 124z" fill="#fbcfe8" stroke="#db2777" stroke-width="4"/>
        ${granules(100,140,14,"#be185d")}
        ${[-54,-34,-13,11,33,54].map((dx,i)=>`<path class="lab-tentacle" style="animation-delay:${i*0.24}s" d="M100 72 q${dx} -36 ${dx*1.45} -54" fill="none" stroke="#db2777" stroke-width="5.5" stroke-linecap="round"/>`).join("")}
        <ellipse cx="100" cy="70" rx="13" ry="7" fill="#9d174d"/><ellipse cx="100" cy="196" rx="16" ry="8" fill="#db2777"/></g>`};
    return `<div class="lab-bench">
      <svg viewBox="0 0 200 220" class="lab-svg tall" role="img" aria-label="Microscope field">
        <defs><clipPath id="lab-field"><circle cx="100" cy="102" r="88"/></clipPath></defs>
        <rect x="14" y="188" width="172" height="24" rx="5" fill="#e0f2fe" stroke="#94a3b8" stroke-width="2"/>
        <rect x="150" y="188" width="36" height="24" fill="#f8fafc" stroke="#94a3b8"/><text x="168" y="204" text-anchor="middle" font-size="9.5" fill="#334155">${esc(slides[c.slide][0])}</text>
        <circle cx="100" cy="102" r="94" fill="#1e293b"/>
        <circle cx="100" cy="102" r="88" fill="#fefce8"/>
        <g clip-path="url(#lab-field)"><g transform="translate(100 102) scale(${scale}) translate(-100 -105)" style="filter:blur(${blur.toFixed(1)}px)">${art[c.slide]}</g></g>
        <line x1="100" y1="16" x2="100" y2="188" stroke="rgba(100,116,139,.35)" stroke-width="1.4"/>
        <line x1="14" y1="102" x2="186" y2="102" stroke="rgba(100,116,139,.35)" stroke-width="1.4"/>
        <rect x="128" y="172" width="42" height="5" fill="#334155"/><text x="149" y="168" text-anchor="middle" font-size="10" fill="#334155">50 µm</text>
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
    const drawings=[
      /* earthworm: segmented body + clitellum */
      `<path d="M28 128q42-58 84-40 40 16 62-24" fill="none" stroke="#b45309" stroke-width="25" stroke-linecap="round"/>
       ${Array.from({length:13},(_,i)=>`<line x1="${36+i*11}" y1="${118-Math.sin(i/2.1)*22}" x2="${40+i*11}" y2="${138-Math.sin(i/2.1)*22}" stroke="#78350f" stroke-width="2.6"/>`).join("")}
       <path d="M118 82q14-4 24 4" fill="none" stroke="#f59e0b" stroke-width="27" stroke-linecap="round"/>
       <circle cx="178" cy="62" r="4" fill="#451a03"/>`,
      /* cockroach: body, wings, legs, antennae */
      `${[[-1,0],[1,0],[-1,1],[1,1],[-1,2],[1,2]].map(([s,r])=>`<path d="M${100+s*24} ${86+r*24} l${s*44} ${10+r*12} l${s*16} 26" fill="none" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>`).join("")}
       <ellipse cx="100" cy="108" rx="34" ry="56" fill="#92400e"/>
       <path d="M100 56v104M72 78q28 14 56 0M70 104q30 14 60 0M74 132q26 12 52 0" fill="none" stroke="#451a03" stroke-width="3.4"/>
       <path d="M100 58q-30 44-24 100M100 58q30 44 24 100" fill="rgba(217,119,6,.55)" stroke="#78350f" stroke-width="3"/>
       <circle cx="100" cy="46" r="17" fill="#78350f"/><circle cx="93" cy="43" r="4.5" fill="#1c0a00"/><circle cx="107" cy="43" r="4.5" fill="#1c0a00"/>
       <path class="lab-tentacle" d="M92 34q-34-26-58-24M108 34q34-26 58-24" fill="none" stroke="#451a03" stroke-width="4" stroke-linecap="round"/>`,
      /* frog */
      `<ellipse cx="100" cy="122" rx="56" ry="42" fill="#4ade80" stroke="#15803d" stroke-width="4"/>
       <ellipse cx="100" cy="140" rx="34" ry="24" fill="#dcfce7"/>
       <path d="M52 148q-30 8-34 30M148 148q30 8 34 30" fill="none" stroke="#16a34a" stroke-width="13" stroke-linecap="round"/>
       ${[-1,1].map(s=>`<path d="M${100+s*72} 178 l${s*16} 10M${100+s*72} 178 l${s*4} 14M${100+s*72} 178 l${s*-8} 12" stroke="#15803d" stroke-width="4.5" stroke-linecap="round"/>`).join("")}
       <circle cx="72" cy="76" r="17" fill="#4ade80" stroke="#15803d" stroke-width="4"/><circle cx="128" cy="76" r="17" fill="#4ade80" stroke="#15803d" stroke-width="4"/>
       <circle cx="72" cy="76" r="8" fill="#14532d"/><circle cx="128" cy="76" r="8" fill="#14532d"/>
       <circle cx="75" cy="72" r="2.6" fill="#fff"/><circle cx="131" cy="72" r="2.6" fill="#fff"/>
       <path d="M72 112q28 16 56 0" fill="none" stroke="#14532d" stroke-width="4" stroke-linecap="round"/>
       ${[[70,128],[126,120],[100,96]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#22c55e" opacity=".7"/>`).join("")}`,
      /* fish */
      `<path class="lab-fish" d="M26 104q44-46 96-34 30 7 44 34-14 27-44 34-52 12-96-34z" fill="#7dd3fc" stroke="#0369a1" stroke-width="4"/>
       <path d="M166 104l34-30v60z" fill="#38bdf8" stroke="#0369a1" stroke-width="4" stroke-linejoin="round"/>
       <path d="M84 76q14-22 36-20-6 16-18 24M92 132q10 20 30 22-4-16-16-24" fill="#38bdf8" stroke="#0369a1" stroke-width="3.4"/>
       ${[0,1,2,3].map(r=>[0,1,2,3,4].map(i=>`<path d="M${58+i*20+(r%2)*9} ${84+r*15} a11 11 0 0 1 18 0" fill="none" stroke="#0284c7" stroke-width="2.4"/>`).join("")).join("")}
       <path d="M52 74q14 30 0 60" fill="none" stroke="#0369a1" stroke-width="4"/>
       <circle cx="44" cy="96" r="7" fill="#082f49"/><circle cx="46" cy="93" r="2.4" fill="#fff"/>
       ${bubblesSVG(5,36,66,"rgba(3,105,161,.55)")}`];
    return `<div class="lab-bench">
      <svg viewBox="0 0 210 220" class="lab-svg tall lab-jar" role="img" aria-label="Preserved specimen in jar">
        <rect x="38" y="6" width="134" height="18" rx="6" fill="#475569"/>
        <path d="M44 24h122v172a16 16 0 0 1-16 16H60a16 16 0 0 1-16-16z" fill="rgba(186,230,253,.16)" stroke="#bae6fd" stroke-width="4"/>
        <path d="M48 52h114v144a14 14 0 0 1-14 14H62a14 14 0 0 1-14-14z" fill="rgba(125,211,252,.2)"/>
        ${bubblesSVG(7,105,190)}
        <g class="lab-specimen-art">${drawings[c.idx]}</g>
        <path d="M58 40v150" stroke="rgba(255,255,255,.65)" stroke-width="6" stroke-linecap="round"/>
        <rect x="66" y="192" width="78" height="20" rx="3" fill="#f8fafc"/><text x="105" y="206" text-anchor="middle" font-size="11" fill="#334155">Specimen ${c.idx+1}</text>
      </svg>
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
      <div class="lab-side">
      <svg viewBox="0 0 220 120" class="lab-plant" role="img" aria-label="Tall pea plants">
        ${[45,110,175].map((x,i)=>`<path d="M${x} 112q${i%2?6:-6} -44 0 -78" fill="none" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="${x-14}" cy="66" rx="15" ry="8" transform="rotate(-28 ${x-14} 66)" fill="#4ade80"/>
          <ellipse cx="${x+14}" cy="50" rx="15" ry="8" transform="rotate(28 ${x+14} 50)" fill="#22c55e"/>
          <circle cx="${x}" cy="30" r="11" fill="#f9a8d4"/><circle cx="${x}" cy="30" r="5" fill="#be185d"/>
          <path d="M${x+10} 84q14 8 8 24q-14-2-14-16z" fill="#86efac" stroke="#16a34a" stroke-width="2.4"/>`).join("")}
        <rect x="8" y="110" width="204" height="8" rx="4" fill="#92400e"/>
      </svg>
      <p class="lab-caption big">Tt × Tt — both parents tall</p>
      <p class="muted small">${st<1?"Parents are both heterozygous tall (Tt). Each makes T and t gametes.":c.selCell!==null?"Now choose the genotype for the selected box.":"Tap a box in the square to fill it."}</p>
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
    const well=(k)=>{
      const granules=c.added[k]&&clump[k]?[[22,26],[38,18],[55,30],[68,20],[30,44],[48,40],[64,48],[24,62],[42,58],[58,66],[72,58],[36,74],[54,78],[68,74],[46,28],[60,44]].map(([x,y])=>`<i style="left:${x}%;top:${y}%"></i>`).join(""):"";
      const smooth=c.added[k]&&!clump[k]?Array.from({length:10},(_,i)=>`<i class="even" style="left:${16+(i*29)%64}%;top:${18+(i*37)%58}%"></i>`).join(""):"";
      return `<button type="button" class="lab-well" data-lab="blood-${k}">
      <span class="lab-dropper ${c.anim==="drop-"+k?"dropping":""}"><i></i></span>
      <span class="lab-well-drop ${st===0?"empty":c.added[k]?(clump[k]?"clumped":"smooth"):"blood"}">${granules}${smooth}</span>
      <strong>Anti-${k}</strong><small>${st===0?"Well empty — add blood first":c.added[k]?(clump[k]?"Agglutination — clumps ✅":"Smooth — no clumping"):"Tap: add 1 drop anti-"+k}</small></button>`};
    return `<div class="lab-bench wrap lab-slide-bench">${well("A")}${well("B")}${well("D")}</div>
    <p class="lab-caption">${st===0?"Glass slide with 3 wells — first put blood in each well.":"Clumping = antigen present on RBCs · Smooth = antigen absent"}</p>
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
    const r=cur?25*cur[2]:25;
    const cell=(x,y)=>{
      if(c.sel==="hyper"){ /* crenated: spiky outline */
        let pts="";for(let i=0;i<24;i++){const a=i/24*Math.PI*2,rr=i%2?r*0.78:r;pts+=(x+Math.cos(a)*rr).toFixed(1)+","+(y+Math.sin(a)*rr).toFixed(1)+" "}
        return `<polygon points="${pts}" fill="#f87171" stroke="#b91c1c" stroke-width="2.6"/><ellipse cx="${x}" cy="${y}" rx="${r*0.4}" ry="${r*0.32}" fill="#fee2e2"/>`;}
      if(c.sel==="hypo")return `<circle class="lab-rbc-swell" cx="${x}" cy="${y}" r="${r}" fill="#fecaca" stroke="#dc2626" stroke-width="2.4"/><ellipse cx="${x}" cy="${y}" rx="${r*0.55}" ry="${r*0.45}" fill="#fff1f2"/>`;
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f87171" stroke="#b91c1c" stroke-width="2.6"/><ellipse cx="${x}" cy="${y}" rx="${r*0.44}" ry="${r*0.36}" fill="#fee2e2"/>`;};
    const arrows=c.sel==="hypo"?"M30 95h34M190 95h-34M110 22v30M110 168v-30"
      :c.sel==="hyper"?"M64 95H30M156 95h34M110 52V22M110 138v30"
      :c.sel==="iso"?"M34 88h28M62 102H34M186 88h-28M158 102h28":"";
    return `<div class="lab-bench lab-bench-rel">
      ${c.anim==="pour"?pourHTML("pour",c.sel==="hyper"?"#22d3ee":"#7dd3fc",cur?cur[0]:"NaCl"):""}
      <svg viewBox="0 0 220 190" class="lab-svg" role="img" aria-label="Red blood cells under microscope">
        <circle cx="110" cy="95" r="88" fill="#fff7ed" stroke="#334155" stroke-width="7"/>
        ${[[72,64],[142,56],[108,104],[64,128],[154,122]].map(([x,y])=>cell(x,y)).join("")}
        ${arrows?`<path class="lab-water-arrow" d="${arrows}" fill="none" stroke="#0284c7" stroke-width="4" stroke-linecap="round" marker-end="url(#lab-arrowhead)"/>
        <defs><marker id="lab-arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L7 3L0 6z" fill="#0284c7"/></marker></defs>
        <text x="110" y="186" text-anchor="middle" font-size="11.5" fill="#bae6fd">${c.sel==="hypo"?"💧 water IN → swell / burst (haemolysis)":c.sel==="hyper"?"💧 water OUT → shrink (crenation)":"💧 equal movement both ways — no net change"}</text>`:""}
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


/* ---------- 10D Human Anatomy explorer (Zoology) ---------- */
const ANAT_INFO={
 brain:{name:"Brain",system:"Nervous System",color:"#f9a8d4",
  fn:"Control centre of the whole body — thinking, memory, emotions, movement, senses and automatic functions like breathing and heartbeat.",
  how:["Sensory nerves carry signals from eyes, ears, skin and organs into the brain.","Neurons process the signals using electrical impulses and chemical messengers (neurotransmitters).","The cerebrum decides and stores memory; the cerebellum balances and coordinates movement.","The medulla (brain stem) automatically controls breathing, heartbeat and blood pressure.","Motor nerves carry commands back to muscles and glands."],
  inside:[["Cerebrum","thinking, memory, voluntary actions"],["Cerebellum","balance and coordination"],["Medulla","breathing, heartbeat, reflexes"],["Hypothalamus","temperature, hunger, hormones"],["Neurons","~86 billion nerve cells"]],
  fact:"CSIR point: the brain is only ~2% of body weight but uses ~20% of the body's oxygen and energy."},
 eyes:{name:"Eyes",system:"Sense Organ",color:"#e0f2fe",
  fn:"Vision — they convert light into nerve signals so the brain can form images.",
  how:["Light enters through the cornea and pupil; the iris controls how much light enters.","The lens focuses the light onto the retina at the back of the eye.","Rod cells detect dim light; cone cells detect colour (red, green, blue).","The optic nerve carries signals to the visual cortex of the brain.","The brain flips and interprets the image — we actually 'see' with the brain."],
  inside:[["Cornea","transparent front window"],["Iris + Pupil","controls light entry"],["Lens","focuses light, changes shape"],["Retina","rods and cones detect light"],["Optic nerve","signals to the brain"]],
  fact:"CSIR point: rhodopsin in rod cells is made from vitamin A — its deficiency causes night blindness."},
 heart:{name:"Heart",system:"Circulatory System",color:"#ef4444",
  fn:"A muscular pump that pushes blood to the lungs and to every cell of the body, about 1,00,000 beats a day.",
  how:["Deoxygenated blood enters the right atrium from the body.","It passes to the right ventricle, which pumps it to the lungs to pick up oxygen.","Oxygenated blood returns to the left atrium, then the left ventricle.","The left ventricle (thickest wall) pumps blood into the aorta for the whole body.","Valves stop backflow; the SA node ('pacemaker') sets the heartbeat rhythm."],
  inside:[["Right atrium","receives body blood"],["Right ventricle","pumps to lungs"],["Left atrium","receives lung blood"],["Left ventricle","pumps to whole body"],["Valves","one-way doors"],["SA node","natural pacemaker"]],
  fact:"CSIR point: double circulation — pulmonary (heart–lungs) and systemic (heart–body) — keeps oxygenated and deoxygenated blood separate."},
 lungs:{name:"Lungs",system:"Respiratory System",color:"#fb7185",
  fn:"Gas exchange — oxygen from air enters the blood and carbon dioxide leaves the body.",
  how:["The diaphragm contracts and moves down; ribs lift — air rushes in (inhalation).","Air travels: nose → trachea → bronchi → bronchioles → alveoli (air sacs).","In alveoli, oxygen diffuses into blood capillaries; CO₂ diffuses out.","The diaphragm relaxes and air is pushed out (exhalation).","About 300 million alveoli give a huge surface area for fast exchange."],
  inside:[["Trachea","windpipe with C-shaped cartilage"],["Bronchi","two branches to each lung"],["Bronchioles","fine air tubes"],["Alveoli","tiny air sacs, gas exchange"],["Diaphragm","main breathing muscle"],["Pleura","protective double membrane"]],
  fact:"CSIR point: alveolar walls are one cell thick and moist — perfect for diffusion. Surfactant stops alveoli collapsing."},
 liver:{name:"Liver",system:"Digestive / Metabolic",color:"#b45309",
  fn:"The body's chemical factory — bile production, detoxification, storage and metabolism. Largest internal organ (~1.5 kg).",
  how:["Blood from the intestine, rich in absorbed food, reaches the liver via the hepatic portal vein.","Hepatocytes (liver cells) process glucose into glycogen for storage, and make proteins like albumin.","The liver makes bile, stored in the gall bladder, which emulsifies fats in the intestine.","It detoxifies alcohol, drugs and ammonia (converting it to urea for the kidneys).","Old RBCs are broken down here; iron is stored for new haemoglobin."],
  inside:[["Hepatocytes","main working cells"],["Gall bladder","stores bile"],["Hepatic portal vein","brings food-rich blood"],["Bile duct","carries bile to intestine"],["Kupffer cells","destroy germs and old RBCs"]],
  fact:"CSIR point: the liver can regenerate — even after losing a large part, it regrows. It performs 500+ functions."},
 stomach:{name:"Stomach",system:"Digestive System",color:"#f59e0b",
  fn:"A muscular bag that churns food and starts protein digestion with acid and pepsin.",
  how:["Food enters from the oesophagus through the cardiac sphincter.","Stomach walls churn and mix food with gastric juice into a paste called chyme.","Hydrochloric acid (pH ~1.5–2) kills germs and activates pepsinogen into pepsin.","Pepsin begins breaking proteins into smaller peptides.","Chyme passes little by little into the small intestine through the pyloric sphincter."],
  inside:[["Gastric glands","make acid and pepsinogen"],["HCl","kills germs, activates pepsin"],["Pepsin","digests proteins"],["Mucus layer","protects stomach wall from its own acid"],["Pyloric sphincter","controls exit to intestine"]],
  fact:"CSIR point: parietal cells make HCl; chief cells make pepsinogen. Mucus + bicarbonate protect the wall — failure causes ulcers."},
 kidneys:{name:"Kidneys",system:"Excretory System",color:"#be123c",
  fn:"Filter blood, remove urea and excess water/salts as urine, and balance body fluids and blood pressure.",
  how:["Blood enters each kidney through the renal artery — about 180 litres filtered daily.","Each nephron's glomerulus filters water, salts, glucose and urea out of blood.","Useful substances (glucose, most water and salts) are reabsorbed back into blood.","Remaining fluid becomes urine: urea, excess salts and water.","Urine flows through ureters to the urinary bladder for storage."],
  inside:[["Nephron","filtering unit, ~10 lakh per kidney"],["Glomerulus","ball of capillaries, filtration"],["Bowman's capsule","collects filtrate"],["Loop of Henle","concentrates urine"],["Collecting duct","final urine concentration"],["Ureter","carries urine to bladder"]],
  fact:"CSIR point: ADH hormone controls water reabsorption — less ADH means more, dilute urine (diabetes insipidus)."},
 intestines:{name:"Intestines",system:"Digestive System",color:"#f472b6",
  fn:"Digestion is completed here and nutrients are absorbed into blood; the large intestine absorbs water.",
  how:["Chyme from the stomach enters the duodenum; bile and pancreatic juice digest fats, proteins and starch.","Enzymes of the intestinal wall finish digestion into glucose, amino acids, fatty acids and glycerol.","Millions of villi and microvilli absorb nutrients into blood capillaries and lacteals.","Peristalsis — wave-like muscle contractions — pushes food forward.","The large intestine absorbs water and salts; remaining waste forms faeces."],
  inside:[["Duodenum","bile + pancreatic juice act here"],["Villi","finger-like absorbers"],["Microvilli","brush border, huge surface"],["Lacteal","absorbs fats into lymph"],["Large intestine","water absorption"],["Appendix","vestigial, immune role"]],
  fact:"CSIR point: small intestine is ~6 m long; villi increase surface area about 600 times for absorption."},
 vessels:{name:"Blood Vessels",system:"Circulatory System",color:"#dc2626",
  fn:"The transport network — arteries carry blood away from the heart, veins return it, capillaries exchange materials with cells.",
  how:["Arteries have thick muscular walls to bear high pressure from the heartbeat.","Arterioles divide into capillaries — one cell thick — where O₂, food and wastes exchange.","Veins collect blood back; valves inside stop backflow against gravity.","The aorta is the largest artery; the vena cava is the largest vein.","Blood pressure is measured as systolic/diastolic, normally about 120/80 mmHg."],
  inside:[["Arteries","thick wall, away from heart"],["Capillaries","exchange with tissues"],["Veins","valves, towards heart"],["Aorta","largest artery"],["Vena cava","largest vein"]],
  fact:"CSIR point: total length of blood vessels in an adult is about 1,00,000 km — enough to circle Earth twice."},
 muscles:{name:"Muscles",system:"Muscular System",color:"#dc2626",
  fn:"Movement, posture, heat production and pumping — over 600 muscles, about 40% of body weight.",
  how:["A nerve impulse releases calcium inside the muscle fibre.","Actin and myosin filaments slide over each other (sliding filament theory).","ATP provides the energy; the sarcomere shortens and the muscle contracts.","Muscles work in antagonistic pairs — biceps bend, triceps straighten the arm.","Cardiac muscle beats on its own; smooth muscle works in gut and vessels."],
  inside:[["Skeletal muscle","voluntary, attached to bone"],["Cardiac muscle","heart only, involuntary"],["Smooth muscle","gut, vessels, involuntary"],["Actin + Myosin","contractile proteins"],["Tendons","attach muscle to bone"]],
  fact:"CSIR point: the sarcomere is the functional unit; H-zone shrinks during contraction but A-band stays constant."},
 skin:{name:"Skin",system:"Integumentary System",color:"#f2c49b",
  fn:"Protective covering — barrier against germs, temperature control, sensation and vitamin D making. Largest organ of the body.",
  how:["The epidermis (outer layer) is waterproof and constantly renewed; melanin gives colour and UV protection.","Sweat glands cool the body by evaporation; blood vessels widen or narrow to control heat loss.","Touch, pain, pressure and temperature receptors send signals to the brain.","Sunlight on skin makes vitamin D, needed for strong bones.","Sebaceous glands oil the skin and hair; hair and nails are keratin structures."],
  inside:[["Epidermis","outer protective layer"],["Dermis","nerves, vessels, glands"],["Melanin","colour + UV shield"],["Sweat glands","cooling"],["Hair follicles","hair growth"],["Subcutaneous fat","insulation, cushion"]],
  fact:"CSIR point: skin weighs ~4 kg and covers ~2 m². Keratinocytes are the main epidermal cells."},
 bones:{name:"Skeleton & Bones",system:"Skeletal System",color:"#f5efe0",
  fn:"Support, protection, movement, mineral storage and blood-cell production. 206 bones in an adult.",
  how:["The skull protects the brain; the rib cage protects heart and lungs; vertebrae protect the spinal cord.","Bones act as levers — muscles pull on them at joints to produce movement.","Bone marrow inside long bones makes RBCs, WBCs and platelets.","Bones store calcium and phosphorus, releasing them when blood levels fall.","Cartilage at joint ends reduces friction; ligaments join bone to bone."],
  inside:[["Skull","protects brain, 22 bones"],["Vertebral column","33 vertebrae, protects cord"],["Rib cage","12 pairs of ribs"],["Pelvis","supports trunk, protects organs"],["Femur","longest, strongest bone"],["Bone marrow","makes blood cells"]],
  fact:"CSIR point: a baby has ~300 bones; many fuse to 206 in adults. The stapes in the ear is the smallest bone."}
};
/* shapes: [part, layer, x,y,z, rx,ry,rz, colour]  y: up, z: front */
function anatShapes(){
 const S=[];
 const add=(part,layer,x,y,z,rx,ry,rz,color)=>S.push({part,layer,x,y,z,rx,ry,rz,color});
 /* skin */
 add("skin",0,0,154,-7,26,30,26,"#5b3a29");            /* hair */
 add("skin",0,0,146,3,23,29,24,"#f2c49b");              /* face */
 add("eyes",0,-9,150,24,4.4,3.4,3,"#ffffff");add("eyes",0,9,150,24,4.4,3.4,3,"#ffffff");
 add("skin",0,0,112,0,11,14,11,"#eebd93");              /* neck */
 add("skin",0,0,74,0,45,56,25,"#f2c49b");               /* torso */
 add("skin",0,0,10,0,39,30,23,"#eebd93");               /* hips */
 [-1,1].forEach(s=>{
  add("skin",0,s*56,82,0,13,34,13,"#f2c49b");
  add("skin",0,s*65,30,0,11,30,11,"#eebd93");
  add("skin",0,s*69,-6,2,9,13,6,"#f2c49b");
  add("skin",0,s*20,-44,0,17,42,16,"#f2c49b");
  add("skin",0,s*20,-116,0,13,36,13,"#eebd93");
  add("skin",0,s*20,-160,8,11,8,21,"#f2c49b");
 });
 /* muscle */
 add("muscles",1,0,148,0,23,29,25,"#c2410c");
 add("muscles",1,0,112,0,10,13,10,"#b91c1c");
 add("muscles",1,0,76,0,43,54,23,"#dc2626");
 add("muscles",1,-20,96,14,19,15,12,"#ef4444");add("muscles",1,20,96,14,19,15,12,"#ef4444");
 [64,48,32].forEach(y=>{add("muscles",1,-11,y,16,10,8,8,"#f87171");add("muscles",1,11,y,16,10,8,8,"#f87171")});
 add("muscles",1,0,10,0,37,28,21,"#b91c1c");
 [-1,1].forEach(s=>{
  add("muscles",1,s*55,84,0,14,30,13,"#dc2626");
  add("muscles",1,s*64,32,0,11,27,11,"#c2410c");
  add("muscles",1,s*20,-42,0,17,40,15,"#dc2626");
  add("muscles",1,s*20,-114,-2,13,34,13,"#b91c1c");
 });
 /* organs */
 add("brain",2,0,157,0,20,23,21,"#f9a8d4");
 add("brain",2,0,138,-8,13,9,11,"#f472b6");
 add("eyes",2,-9,150,22,5,5,5,"#f8fafc");add("eyes",2,9,150,22,5,5,5,"#f8fafc");
 add("lungs",2,-23,94,0,19,33,15,"#fb7185");add("lungs",2,23,94,0,19,33,15,"#f43f5e");
 add("heart",2,5,86,13,14,17,13,"#dc2626");
 add("liver",2,-13,54,8,27,14,15,"#92400e");
 add("stomach",2,17,50,10,14,17,11,"#f59e0b");
 add("kidneys",2,-24,36,-11,9,15,7,"#be123c");add("kidneys",2,24,36,-11,9,15,7,"#9f1239");
 for(let r=0;r<3;r++)for(let cI=0;cI<4;cI++)
   add("intestines",2,-18+cI*12,22-r*13,11,8.5,7,7,(r+cI)%2?"#f9a8d4":"#f472b6");
 add("intestines",2,0,-16,8,16,9,10,"#ec4899");
 /* bones */
 add("bones",3,0,150,0,23,28,24,"#f5efe0");
 add("bones",3,0,124,2,13,10,11,"#ede3cc");              /* jaw */
 for(let i=0;i<9;i++)add("bones",3,0,112-i*14,-15,8,6,6,"#ede3cc"); /* spine */
 add("bones",3,0,2,0,34,20,18,"#f5efe0");                /* pelvis */
 [-1,1].forEach(s=>{
  add("bones",3,s*55,82,0,6,30,6,"#f5efe0");
  add("bones",3,s*64,32,0,5,26,5,"#ede3cc");
  add("bones",3,s*20,-44,0,8,40,8,"#f5efe0");
  add("bones",3,s*20,-116,0,6,34,6,"#ede3cc");
  add("bones",3,s*38,108,-4,14,6,8,"#ede3cc");          /* clavicle/shoulder */
 });
 return S;
}
const ANAT_SHAPES=anatShapes();
const ANAT_RIBS=[112,100,88,76,64,52];
let ANAT=null,ANAT_RAF=0;
function anatReset(){ANAT={yaw:0.35,pitch:0.06,zoom:1,layer:0,layerT:0,sel:null,detail:null,auto:false,focus:null,zoomT:1,hits:[]}}
function anatProject(p,w,h){
 const cy=Math.cos(ANAT.yaw),sy=Math.sin(ANAT.yaw),cp=Math.cos(ANAT.pitch),sp=Math.sin(ANAT.pitch);
 let x=p.x*cy+p.z*sy, z=-p.x*sy+p.z*cy, y=p.y;
 let y2=y*cp-z*sp, z2=y*sp+z*cp;
 const persp=620/(620-z2), base=Math.min(w,h)/392*ANAT.zoom*persp;
 let fx=0,fy=0;
 if(ANAT.focus){fx=-ANAT.focus.x*Math.min(w,h)/392*ANAT.zoom;fy=ANAT.focus.y*Math.min(w,h)/392*ANAT.zoom}
 return {sx:w/2+fx+x*base, sy:h/2+8+fy-y2*base, depth:z2, base,
   rx:Math.sqrt((p.rx*cy)*(p.rx*cy)+(p.rz*sy)*(p.rz*sy))*base,
   ry:Math.sqrt((p.ry*cp)*(p.ry*cp)+(p.rz*sp)*(p.rz*sp))*base};
}
function anatShade(hex,amt){
 const n=parseInt(hex.slice(1),16);let r=(n>>16)+amt,g=((n>>8)&255)+amt,b=(n&255)+amt;
 r=Math.max(0,Math.min(255,r));g=Math.max(0,Math.min(255,g));b=Math.max(0,Math.min(255,b));
 return "#"+((r<<16)|(g<<8)|b).toString(16).padStart(6,"0");
}
function anatDraw(t){
 const cv=root.querySelector("#anat-canvas");if(!cv||!ANAT)return;
 const dpr=Math.min(2,window.devicePixelRatio||1);
 const w=cv.clientWidth,h=cv.clientHeight;
 if(cv.width!==w*dpr){cv.width=w*dpr;cv.height=h*dpr}
 const ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
 /* stage background: lab light + floor shadow */
 const bg=ctx.createRadialGradient(w/2,h*0.34,30,w/2,h*0.5,Math.max(w,h)*0.75);
 bg.addColorStop(0,"#1e3a5f");bg.addColorStop(0.55,"#10233f");bg.addColorStop(1,"#081426");
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.fillStyle="rgba(56,189,248,.10)";
 for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(w/2,h*0.94-i*4,w*0.34-i*14,13-i*1.6,0,0,7);ctx.fill()}
 const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const tt=reduced?0:t/1000;
 if(ANAT.auto&&!reduced)ANAT.yaw+=0.006;
 const dt=Math.min(140,Math.max(8,t-(ANAT.lastT||t)));ANAT.lastT=t;
 const lStep=dt/430, lDiff=ANAT.layerT-ANAT.layer;
 ANAT.layer+=Math.abs(lDiff)<lStep?lDiff:Math.sign(lDiff)*lStep;
 ANAT.zoom+=(ANAT.zoomT-ANAT.zoom)*Math.min(1,dt/180);
 const L=ANAT.layer;
 const items=[];
 ANAT_SHAPES.forEach(sh=>{
  /* layer dikhe tabhi jab upar wali peel ho; apni baari ke baad fade out */
  let alpha=Math.max(0,Math.min(1,L-sh.layer+1))*Math.max(0,Math.min(1,1-Math.max(0,L-sh.layer)));
  if(sh.layer===0&&L>=1.8)alpha=Math.max(alpha,0.05); /* halki body outline context ke liye */
  if(alpha<=0.01)return;
  const peel=Math.max(0,Math.min(1,L-sh.layer));
  const p={...sh};
  if(peel>0&&sh.layer<3){p.x+=Math.sign(sh.x||0)*peel*30;p.rx*=1+peel*0.12;p.ry*=1+peel*0.05}
  if(sh.part==="heart"){const s=1+0.13*Math.max(0,Math.sin(tt*4.6))**3;p.rx*=s;p.ry*=s}
  if(sh.part==="lungs"){const s=1+0.055*Math.sin(tt*1.7);p.rx*=s;p.ry*=s}
  const pr=anatProject(p,w,h);
  items.push({sh,pr,alpha});
 });
 /* ribs as rings */
 if(L>2.5)ANAT_RIBS.forEach((y,i)=>{
  const pr=anatProject({x:0,y,z:0,rx:40-i*1.6,ry:13,rz:24},w,h);
  items.push({rib:true,pr,alpha:Math.min(1,(L-2.5)/0.5),sh:{part:"bones",layer:3,color:"#f5efe0"}});
 });
 items.sort((a,b)=>a.pr.depth-b.pr.depth);
 ANAT.hits=[];
 const sel=ANAT.sel;
 items.forEach(it=>{
  const {pr,sh}=it;let a=it.alpha;
  if(sel&&sh.part!==sel)a*=0.5;
  ctx.save();ctx.globalAlpha=a;
  if(it.rib){
    ctx.beginPath();ctx.ellipse(pr.sx,pr.sy,pr.rx,Math.max(4,pr.ry),0,0,7);
    ctx.strokeStyle="#f5efe0";ctx.lineWidth=Math.max(2,4.4*pr.base);ctx.stroke();
    ctx.restore();return;
  }
  const g=ctx.createRadialGradient(pr.sx-pr.rx*0.38,pr.sy-pr.ry*0.42,pr.rx*0.12,pr.sx,pr.sy,Math.max(pr.rx,pr.ry)*1.12);
  g.addColorStop(0,anatShade(sh.color,52));g.addColorStop(0.55,sh.color);g.addColorStop(1,anatShade(sh.color,-58));
  ctx.beginPath();ctx.ellipse(pr.sx,pr.sy,Math.max(1.5,pr.rx),Math.max(1.5,pr.ry),0,0,7);
  ctx.fillStyle=g;ctx.fill();
  ctx.strokeStyle="rgba(0,0,0,.18)";ctx.lineWidth=1;ctx.stroke();
  if(sh.part==="brain"&&sh.layer===2){ /* brain folds */
    ctx.strokeStyle="rgba(190,24,93,.45)";ctx.lineWidth=Math.max(1,1.6*pr.base);
    for(let i=-2;i<=2;i++){ctx.beginPath();
      ctx.ellipse(pr.sx+i*pr.rx*0.34,pr.sy-pr.ry*0.08,pr.rx*0.20,pr.ry*0.62,0.25*i,0.4,5.6);ctx.stroke()}
  }
  if(sh.part==="eyes"){ /* iris */
    const ir=anatProject({x:sh.x,y:sh.y,z:sh.z+4,rx:2,ry:2,rz:1},w,h);
    ctx.beginPath();ctx.ellipse(ir.sx,ir.sy,Math.max(1.4,ir.rx),Math.max(1.4,ir.ry),0,0,7);
    ctx.fillStyle="#1d4ed8";ctx.fill();
    ctx.beginPath();ctx.ellipse(ir.sx,ir.sy,Math.max(.8,ir.rx*.45),Math.max(.8,ir.ry*.45),0,0,7);
    ctx.fillStyle="#0f172a";ctx.fill();
  }
  if(sel&&sh.part===sel){
    ctx.beginPath();ctx.ellipse(pr.sx,pr.sy,pr.rx+3,pr.ry+3,0,0,7);
    ctx.strokeStyle="#38bdf8";ctx.lineWidth=2.6;ctx.setLineDash([6,4]);ctx.lineDashOffset=-tt*22;ctx.stroke();
  }
  ctx.restore();
  if(a>0.3)ANAT.hits.push({part:sh.part,sx:pr.sx,sy:pr.sy,rx:pr.rx,ry:pr.ry,depth:pr.depth,area:pr.rx*pr.ry});
 });
 /* blood vessels + flowing blood (organ layer onwards) */
 if(L>1.35){
  const va=Math.min(1,(L-1.35)/0.65)*Math.max(0,Math.min(1,1-(L-2.55)/0.45));
  const paths=[
   {pts:[[0,96,14],[0,60,12],[0,20,8],[0,-8,4]],c:"#ef4444",wd:5},        /* aorta */
   {pts:[[7,92,10],[7,52,8],[7,16,5]],c:"#3b82f6",wd:4.4},               /* vena cava */
   {pts:[[-4,100,12],[-6,126,10],[-8,146,12]],c:"#ef4444",wd:3},
   {pts:[[4,100,12],[6,126,10],[8,146,12]],c:"#3b82f6",wd:3},
   {pts:[[-8,92,12],[-34,92,8],[-54,70,4],[-64,30,2]],c:"#ef4444",wd:3},
   {pts:[[8,92,12],[34,92,8],[54,70,4],[64,30,2]],c:"#ef4444",wd:3},
   {pts:[[-4,-6,4],[-18,-40,2],[-20,-110,0]],c:"#ef4444",wd:3.4},
   {pts:[[4,-6,4],[18,-40,2],[20,-110,0]],c:"#3b82f6",wd:3.4}
  ];
  paths.forEach(path=>{
    const pts=path.pts.map(p=>anatProject({x:p[0],y:p[1],z:p[2],rx:1,ry:1,rz:1},w,h));
    ctx.save();ctx.globalAlpha=va*(sel&&sel!=="vessels"?0.4:0.95);
    ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.sx,p.sy):ctx.moveTo(p.sx,p.sy));
    ctx.strokeStyle=path.c;ctx.lineWidth=path.wd*pts[0].base;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();
    /* flowing blood dots */
    ctx.fillStyle="#fecaca";
    for(let d=0;d<3;d++){
      const f=((tt*0.35)+d/3)%1,seg=Math.min(pts.length-2,Math.floor(f*(pts.length-1))),sf=f*(pts.length-1)-seg;
      const x=pts[seg].sx+(pts[seg+1].sx-pts[seg].sx)*sf,y=pts[seg].sy+(pts[seg+1].sy-pts[seg].sy)*sf;
      ctx.beginPath();ctx.arc(x,y,Math.max(1.6,2.6*pts[0].base),0,7);ctx.fill();
    }
    ctx.restore();
    if(va>0.5)pts.forEach(p=>ANAT.hits.push({part:"vessels",sx:p.sx,sy:p.sy,rx:13,ry:13,depth:p.depth+2,area:170}));
  });
 }
 /* trachea */
 if(L>1.5){
  const a=anatProject({x:0,y:128,z:10,rx:1,ry:1,rz:1},w,h),b=anatProject({x:0,y:102,z:11,rx:1,ry:1,rz:1},w,h);
  ctx.save();ctx.globalAlpha=Math.min(1,(L-1.5)/0.5)*Math.max(0,Math.min(1,1-(L-2.55)/0.45))*0.9;
  ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);
  ctx.strokeStyle="#e7c9a9";ctx.lineWidth=7*a.base;ctx.lineCap="round";ctx.stroke();
  ctx.strokeStyle="rgba(146,64,14,.55)";ctx.lineWidth=1.6*a.base;
  for(let i=0;i<5;i++){const y=a.sy+(b.sy-a.sy)*i/4;ctx.beginPath();ctx.moveTo(a.sx-4*a.base,y);ctx.lineTo(a.sx+4*a.base,y);ctx.stroke()}
  ctx.restore();
 }
 /* face features (skin layer, front ki taraf) */
 if(L<0.6&&Math.cos(ANAT.yaw)>0.3){
   const hp=anatProject({x:0,y:146,z:24,rx:23,ry:29,rz:4},w,h);
   ctx.save();ctx.globalAlpha=Math.min(1,(0.6-L)/0.6)*0.85;
   ctx.strokeStyle="#8a5a3b";ctx.lineWidth=Math.max(1.4,2* hp.base);ctx.lineCap="round";
   [-9,9].forEach(ex=>{const bp=anatProject({x:ex,y:157,z:25,rx:5,ry:2,rz:1},w,h);
     ctx.beginPath();ctx.moveTo(bp.sx-bp.rx,bp.sy);ctx.quadraticCurveTo(bp.sx,bp.sy-bp.ry*2,bp.sx+bp.rx,bp.sy);ctx.stroke()});
   const np=anatProject({x:0,y:143,z:27,rx:3,ry:6,rz:2},w,h);
   ctx.beginPath();ctx.ellipse(np.sx,np.sy,np.rx,np.ry,0,0,7);ctx.fillStyle="#e0a878";ctx.fill();
   const mp=anatProject({x:0,y:131,z:24,rx:8,ry:3,rz:1},w,h);
   ctx.strokeStyle="#b3543f";ctx.lineWidth=Math.max(1.6,2.4*mp.base);
   ctx.beginPath();ctx.moveTo(mp.sx-mp.rx,mp.sy);ctx.quadraticCurveTo(mp.sx,mp.sy+mp.ry*2.2,mp.sx+mp.rx,mp.sy);ctx.stroke();
   ctx.restore();
 }
 /* selected label */
 if(sel&&ANAT_INFO[sel]){
  const hs=ANAT.hits.filter(x=>x.part===sel).sort((a,b)=>b.depth-a.depth)[0];
  if(hs){
    const label=ANAT_INFO[sel].name;
    ctx.save();ctx.font="700 13px system-ui,sans-serif";
    const tw=ctx.measureText(label).width+18;
    let lx=Math.min(w-tw-6,Math.max(6,hs.sx+hs.rx+12)),ly=Math.max(18,hs.sy-hs.ry-8);
    ctx.strokeStyle="#38bdf8";ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(hs.sx,hs.sy);ctx.lineTo(lx+4,ly+8);ctx.stroke();
    ctx.fillStyle="rgba(8,47,73,.92)";
    ctx.beginPath();ctx.roundRect(lx,ly-8,tw,24,8);ctx.fill();
    ctx.fillStyle="#e0f2fe";ctx.fillText(label,lx+9,ly+8);
    ctx.restore();
  }
 }
 ANAT_RAF=requestAnimationFrame(anatDraw);
}
function anatLayerName(L){return ["1 · Skin","2 · Muscle","3 · Internal Organs","4 · Bones"][Math.round(L)]}
function anatDetailHTML(id){
 const info=ANAT_INFO[id];if(!info)return "";
 const n=info.inside.length;
 const blobs=info.inside.map((p,i)=>{
   const ang=(i/Math.max(1,n))*Math.PI*2-Math.PI/2;
   const cx=100+Math.cos(ang)*38,cy=96+Math.sin(ang)*40;
   return {label:p[0],desc:p[1],cx,cy};
 });
 return `<div class="card anat-detail" id="anat-detail">
  <div class="anat-detail-head">
    <span class="lab-card-icon big" aria-hidden="true">${id==="heart"?"❤️":id==="brain"?"🧠":id==="lungs"?"🫁":id==="eyes"?"👁️":id==="bones"?"🦴":id==="skin"?"🧍":id==="muscles"?"💪":id==="vessels"?"🩸":"🔍"}</span>
    <div><span class="choice-tag">${esc(info.system)}</span><h3>${esc(info.name)} — Full Analysis</h3></div>
    <button type="button" class="btn ghost small" data-lab="anat-close">✕ Close</button>
  </div>
  <div class="anat-inside">
   <svg viewBox="0 0 200 192" class="anat-inside-svg" role="img" aria-label="Inside the ${esc(info.name)}">
     <defs><radialGradient id="anat-g-${id}" cx="38%" cy="32%" r="80%">
       <stop offset="0%" stop-color="${anatShade(info.color,55)}"/><stop offset="60%" stop-color="${info.color}"/><stop offset="100%" stop-color="${anatShade(info.color,-55)}"/>
     </radialGradient></defs>
     <ellipse cx="100" cy="96" rx="76" ry="82" fill="url(#anat-g-${id})" stroke="rgba(0,0,0,.25)" stroke-width="2"/>
     ${blobs.map((b,i)=>`<ellipse cx="${b.cx.toFixed(1)}" cy="${b.cy.toFixed(1)}" rx="21" ry="16" fill="rgba(255,255,255,.34)" stroke="rgba(255,255,255,.8)" stroke-width="1.6"/>
       <circle cx="${b.cx.toFixed(1)}" cy="${b.cy.toFixed(1)}" r="10.5" fill="#0b2142"/>
       <text x="${b.cx.toFixed(1)}" y="${(b.cy+4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${i+1}</text>`).join("")}
     <text x="100" y="100" text-anchor="middle" font-size="13" font-weight="800" fill="rgba(255,255,255,.95)">${esc(info.name)}</text>
   </svg>
   <ol class="anat-inside-list">${info.inside.map(p=>`<li><strong>${esc(p[0])}</strong> — ${esc(p[1])}</li>`).join("")}</ol>
  </div>
  <h4>🎯 Function</h4><p>${esc(info.fn)}</p>
  <h4>⚙️ How it works — step by step</h4>
  <ol class="anat-how">${info.how.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>
  <p class="anat-fact">📌 ${esc(info.fact)}</p>
 </div>`;
}
function renderAnatomy(e){
 if(!ANAT)anatReset();
 const chips=Object.keys(ANAT_INFO);
 root.innerHTML=`
  <button type="button" class="btn ghost small" data-lab="back">← All Experiments</button>
  <div class="lab-exp-head">
    <span class="lab-card-icon big" aria-hidden="true">🧍</span>
    <div><span class="choice-tag">🦎 Zoology · ${esc(e.tag)}</span>
    <h3>10D Human Anatomy</h3></div>
    <button type="button" class="btn ghost small" data-lab="anat-reset">↻ Reset View</button>
  </div>
  <p class="muted small anat-hint">👆 Drag to rotate from every angle · Pinch or use +/− to zoom · Peel layer by layer · Tap any part to open its full analysis.</p>
  <div class="anat-stage">
    <canvas id="anat-canvas" aria-label="3D human body. Drag to rotate, tap a part to open it."></canvas>
    <span class="anat-layer-badge" id="anat-layer-badge">${anatLayerName(ANAT.layerT)}</span>
    <div class="anat-zoom">
      <button type="button" data-lab="anat-zoom-in" aria-label="Zoom in">＋</button>
      <button type="button" data-lab="anat-zoom-out" aria-label="Zoom out">－</button>
      <button type="button" data-lab="anat-auto" aria-label="Auto rotate" class="${ANAT.auto?"on":""}">⟳</button>
    </div>
  </div>
  <div class="card anat-controls">
    <h4>🧅 Peel layer by layer</h4>
    <input type="range" id="anat-layer" min="0" max="3" step="0.01" value="${ANAT.layerT}" aria-label="Body layer: skin, muscle, organs, bones">
    <div class="lab-controls wrap anat-layer-btns">
      ${["Skin","Muscle","Internal Organs","Bones"].map((n,i)=>`<button type="button" class="btn ${Math.round(ANAT.layerT)===i?"primary":"ghost"} small" data-lab="anat-layer-${i}">${i+1} · ${n}</button>`).join("")}
      <button type="button" class="btn ghost small" data-lab="anat-peel">Peel Next Layer →</button>
    </div>
    <h4>🔄 View from</h4>
    <div class="lab-controls wrap">
      <button type="button" class="btn ghost small" data-lab="anat-view-front">Front</button>
      <button type="button" class="btn ghost small" data-lab="anat-view-back">Back</button>
      <button type="button" class="btn ghost small" data-lab="anat-view-left">Left Side</button>
      <button type="button" class="btn ghost small" data-lab="anat-view-right">Right Side</button>
      <button type="button" class="btn ghost small" data-lab="anat-view-top">Top</button>
    </div>
    <h4>🔍 Tap a part to open &amp; analyse</h4>
    <div class="lab-controls wrap anat-chips">
      ${chips.map(id=>`<button type="button" class="btn ${ANAT.sel===id?"primary":"ghost"} small" data-lab="anat-part-${id}">${esc(ANAT_INFO[id].name)}</button>`).join("")}
    </div>
  </div>
  <div id="anat-detail-wrap">${ANAT.detail?anatDetailHTML(ANAT.detail):`<div class="card anat-empty"><p>👆 Tap any part of the body — or choose a part above. It will open big: internal parts, function and how it works, with full analysis.</p></div>`}</div>`;
 const slider=root.querySelector("#anat-layer");
 if(slider)slider.addEventListener("input",()=>{
   ANAT.layerT=+slider.value;anatSettle();
   const badge=root.querySelector("#anat-layer-badge");
   if(badge)badge.textContent=anatLayerName(ANAT.layerT);
 });
 anatBindCanvas();
 cancelAnimationFrame(ANAT_RAF);
 ANAT_RAF=requestAnimationFrame(anatDraw);
}
function anatSelect(id,openDetail){
 ANAT.sel=id;
 const layerOf={skin:0,muscles:1,bones:3};
 ANAT.layerT=layerOf[id]!==undefined?layerOf[id]:2;
 const shapes=ANAT_SHAPES.filter(s=>s.part===id);
 if(shapes.length){
   const cx=shapes.reduce((a,s)=>a+s.x,0)/shapes.length;
   const cy=shapes.reduce((a,s)=>a+s.y,0)/shapes.length;
   ANAT.focus={x:cx*0.55,y:(cy-10)*0.45};
 }
 ANAT.zoomT=id==="skin"||id==="muscles"||id==="bones"?1.15:1.75;
 if(openDetail)ANAT.detail=id;
 anatSettle();
 renderAnatomy(S.exp);
 if(openDetail){
   const d=root.querySelector("#anat-detail");
   if(d)setTimeout(()=>d.scrollIntoView({behavior:"smooth",block:"start"}),60);
 }
}
function anatBindCanvas(){
 const cv=root.querySelector("#anat-canvas");if(!cv)return;
 const pointers=new Map();let last=null,downAt=0,moved=0,pinchD=0;
 cv.addEventListener("pointerdown",ev=>{
   cv.setPointerCapture(ev.pointerId);
   pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
   last={x:ev.clientX,y:ev.clientY};downAt=Date.now();moved=0;
   if(pointers.size===2){const p=[...pointers.values()];pinchD=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}
 });
 cv.addEventListener("pointermove",ev=>{
   if(!pointers.has(ev.pointerId))return;
   pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
   if(pointers.size===2){
     const p=[...pointers.values()],d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
     if(pinchD>0)ANAT.zoomT=Math.max(0.65,Math.min(3.2,ANAT.zoomT*d/pinchD));
     pinchD=d;moved+=10;return;
   }
   if(!last)return;
   const dx=ev.clientX-last.x,dy=ev.clientY-last.y;
   moved+=Math.abs(dx)+Math.abs(dy);
   ANAT.yaw+=dx*0.011;
   ANAT.pitch=Math.max(-1.15,Math.min(1.15,ANAT.pitch+dy*0.008));
   last={x:ev.clientX,y:ev.clientY};
 });
 const up=ev=>{
   const wasTap=pointers.size===1&&moved<7&&Date.now()-downAt<450;
   pointers.delete(ev.pointerId);last=null;
   if(wasTap){
     const r=cv.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;
     const hit=ANAT.hits.filter(hh=>{
       const dx=(x-hh.sx)/Math.max(9,hh.rx),dy=(y-hh.sy)/Math.max(9,hh.ry);
       return dx*dx+dy*dy<=1.15;
     }).sort((a,b)=>(b.depth-a.depth)||(a.area-b.area))[0];
     if(hit)anatSelect(hit.part,true);
   }
 };
 cv.addEventListener("pointerup",up);
 cv.addEventListener("pointercancel",up);
 cv.addEventListener("wheel",ev=>{
   ev.preventDefault();
   ANAT.zoomT=Math.max(0.65,Math.min(3.2,ANAT.zoomT*(ev.deltaY<0?1.12:0.89)));
 },{passive:false});
}
function anatSettle(){clearTimeout(ANAT.settle);ANAT.settle=setTimeout(()=>{if(ANAT){ANAT.layer=ANAT.layerT;ANAT.zoom=ANAT.zoomT}},950)}
function anatAction(act){
 if(!ANAT)anatReset();
 if(act.startsWith("anat-layer-")){ANAT.layerT=+act.slice(11);anatSettle();renderAnatomy(S.exp);return true}
 if(act==="anat-peel"){ANAT.layerT=Math.min(3,Math.floor(ANAT.layerT)+1);anatSettle();renderAnatomy(S.exp);return true}
 if(act.startsWith("anat-view-")){
   const v=act.slice(10);
   ANAT.yaw={front:0,back:Math.PI,left:-Math.PI/2,right:Math.PI/2,top:0.4}[v]??0;
   ANAT.pitch=v==="top"?1.05:0.06;renderAnatomy(S.exp);return true}
 if(act==="anat-zoom-in"){ANAT.zoomT=Math.min(3.2,ANAT.zoomT*1.25);return true}
 if(act==="anat-zoom-out"){ANAT.zoomT=Math.max(0.65,ANAT.zoomT/1.25);return true}
 if(act==="anat-auto"){ANAT.auto=!ANAT.auto;renderAnatomy(S.exp);return true}
 if(act==="anat-reset"){anatReset();renderAnatomy(S.exp);return true}
 if(act==="anat-close"){ANAT.detail=null;ANAT.sel=null;ANAT.focus=null;ANAT.zoomT=1;renderAnatomy(S.exp);return true}
 if(act.startsWith("anat-part-")){anatSelect(act.slice(10),true);return true}
 return false;
}

/* ---------- Screens ---------- */
function renderHome(){
  const list=EXPS.filter(e=>e.subject===S.subject);
  root.innerHTML=`
   <div class="lab-hero">
     <div><h3>🔬 Virtual Experiment Lab</h3>
     <p>Do real-lab style experiments on your phone — titrate drop by drop, focus a microscope, type a blood group and more.</p></div>
     <span class="lab-hero-badge">11 experiments</span>
   </div>
   <div class="lab-tabs" role="tablist" aria-label="Choose subject">
     <button type="button" role="tab" aria-selected="${S.subject==="chemistry"}" class="lab-tab ${S.subject==="chemistry"?"active":""}" data-lab="subject-chemistry">🧪 Chemistry <small>5 experiments</small></button>
     <button type="button" role="tab" aria-selected="${S.subject==="zoology"}" class="lab-tab ${S.subject==="zoology"?"active":""}" data-lab="subject-zoology">🦎 Zoology <small>6 experiments</small></button>
   </div>
   <div class="lab-grid">
     ${list.map(e=>`<article class="card lab-card">
        <span class="lab-card-icon" aria-hidden="true">${e.icon}</span>
        <span class="choice-tag">${esc(e.tag)}</span>
        <h3>${esc(e.title)}</h3><p>${esc(e.aim)}</p>
        <button type="button" class="btn primary small" data-lab="open-${e.id}">${e.id==="anatomy"?"Open 10D Body →":"Enter Lab →"}</button>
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
  const e=S.exp;if(e.id==="anatomy"){renderAnatomy(e);return}
  const st=S.step,total=e.steps.length;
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
   <div class="lab-stage">${shelfHTML(e)}${stageHTML(e)}${equationHTML(e)}</div>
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
  if((e.id==="titration"&&S.step<2)||(e.id==="benedict"&&S.step===0)||(e.id==="chromatography"&&S.step===0)||(e.id==="blood"&&S.step===0))setAnim("pour");
  if(S.step>=e.steps.length-1){S.done=true}
  else S.step++;
  render();
  const stage=root.querySelector(".lab-stage");if(stage)stage.scrollIntoView({behavior:"smooth",block:"start"});
}
root.addEventListener("click",ev=>{
  const btn=ev.target.closest("[data-lab]");if(!btn||btn.disabled)return;
  const act=btn.dataset.lab,c=S.c,e=S.exp;
  if(act.startsWith("anat-")){anatAction(act);return}
  if(act.startsWith("subject-")){cancelAnimationFrame(ANAT_RAF);S.subject=act.slice(8);S.exp=null;render();return}
  if(act.startsWith("open-")){resetExp(byId(act.slice(5)));render();window.scrollTo({top:0});return}
  if(act==="back"){cancelAnimationFrame(ANAT_RAF);S.exp=null;render();window.scrollTo({top:0});return}
  if(act==="restart"){resetExp(e);render();return}
  if(act==="next"){advance();return}
  if(act.startsWith("viva-")){const[,q,o]=act.split("-");S.viva[+q]=+o;render();return}
  /* Chemistry */
  if(act==="titre-1"){setAnim("drip");c.vol=Math.min(30,+(c.vol+1).toFixed(2));render();return}
  if(act==="titre-drop"){setAnim("drip");c.vol=Math.min(30,+(c.vol+0.1).toFixed(2));render();return}
  if(act==="titre-reset"){c.vol=0;render();return}
  if(act==="titre-check"){const inp=root.querySelector("#lab-calc");c.calc=inp?inp.value:"";
    const want=0.1*c.vol/25,val=parseFloat(c.calc);
    c.calcOk=isFinite(val)&&Math.abs(val-want)<=0.006;
    c.msg=c.calcOk?"✅ Correct! M(HCl) = (0.1 × "+c.vol.toFixed(1)+") ÷ 25.0 ≈ "+want.toFixed(3)+" M. Now tap Finish."
      :"❌ Try again: M(HCl) = (0.1 × titre) ÷ 25.0. Your titre is "+c.vol.toFixed(1)+" mL.";
    render();return}
  if(act.startsWith("ph-")){const i=+act.slice(3);c.sel=i;c.tested[i]=true;render();return}
  if(act.startsWith("flame-salt-")){c.sel=+act.slice(11);c.burned=false;c.msg="";render();return}
  if(act==="flame-burn"){setAnim("burn");c.burned=true;render();return}
  if(act.startsWith("flame-id-")){const i=+act.slice(9);
    if(i===c.sel){c.score++;c.tried[c.sel]=true;c.msg="✅ Correct identification!";c.sel=null;c.burned=false}
    else c.msg="❌ Wrong ion — look at the flame colour again and retry this salt.";
    render();return}
  if(act.startsWith("ben-sample-")){c.sample=act.slice(11);render();return}
  if(act==="ben-heat"){setAnim("heat");c.heated[c.sample]=true;render();return}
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
  if(act.startsWith("blood-")){setAnim("drop-"+act.slice(6));c.added[act.slice(6)]=true;render();return}
  if(act.startsWith("osm-")){const k=act.slice(4);setAnim("pour");c.sel=k;c.seen[k]=true;render();return}
});
render();
})();
