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
 brain:{name:"Brain",system:"Nervous System",color:"#e8a2b4",
  fn:"Control centre of the whole body — thinking, memory, emotions, movement, senses and automatic functions like breathing and heartbeat.",
  how:["Sensory nerves carry signals from eyes, ears, skin and organs into the brain.","Neurons process the signals using electrical impulses and chemical messengers (neurotransmitters).","The cerebrum decides and stores memory; the cerebellum balances and coordinates movement.","The medulla (brain stem) automatically controls breathing, heartbeat and blood pressure.","Motor nerves carry commands back to muscles and glands."],
  inside:[["Cerebrum","thinking, memory, voluntary actions"],["Cerebellum","balance and coordination"],["Medulla","breathing, heartbeat, reflexes"],["Hypothalamus","temperature, hunger, hormones"],["Neurons","~86 billion nerve cells"]],
  fact:"CSIR point: the brain is only ~2% of body weight but uses ~20% of the body's oxygen and energy."},
 eyes:{name:"Eyes",system:"Sense Organ",color:"#38bdf8",
  fn:"Vision — they convert light into nerve signals so the brain can form images.",
  how:["Light enters through the cornea and pupil; the iris controls how much light enters.","The lens focuses the light onto the retina at the back of the eye.","Rod cells detect dim light; cone cells detect colour (red, green, blue).","The optic nerve carries signals to the visual cortex of the brain.","The brain flips and interprets the image — we actually 'see' with the brain."],
  inside:[["Cornea","transparent front window"],["Iris + Pupil","controls light entry"],["Lens","focuses light, changes shape"],["Retina","rods and cones detect light"],["Optic nerve","signals to the brain"]],
  fact:"CSIR point: rhodopsin in rod cells is made from vitamin A — its deficiency causes night blindness."},
 heart:{name:"Heart",system:"Circulatory System",color:"#d90429",
  fn:"A muscular pump that pushes blood to the lungs and to every cell of the body, about 1,00,000 beats a day.",
  how:["Deoxygenated blood enters the right atrium from the body.","It passes to the right ventricle, which pumps it to the lungs to pick up oxygen.","Oxygenated blood returns to the left atrium, then the left ventricle.","The left ventricle (thickest wall) pumps blood into the aorta for the whole body.","Valves stop backflow; the SA node ('pacemaker') sets the heartbeat rhythm."],
  inside:[["Right atrium","receives body blood"],["Right ventricle","pumps to lungs"],["Left atrium","receives lung blood"],["Left ventricle","pumps to whole body"],["Valves","one-way doors"],["SA node","natural pacemaker"]],
  fact:"CSIR point: double circulation — pulmonary (heart–lungs) and systemic (heart–body) — keeps oxygenated and deoxygenated blood separate."},
 lungs:{name:"Lungs",system:"Respiratory System",color:"#f26d7d",
  fn:"Gas exchange — oxygen from air enters the blood and carbon dioxide leaves the body.",
  how:["The diaphragm contracts and moves down; ribs lift — air rushes in (inhalation).","Air travels: nose → trachea → bronchi → bronchioles → alveoli (air sacs).","In alveoli, oxygen diffuses into blood capillaries; CO₂ diffuses out.","The diaphragm relaxes and air is pushed out (exhalation).","About 300 million alveoli give a huge surface area for fast exchange."],
  inside:[["Trachea","windpipe with C-shaped cartilage"],["Bronchi","two branches to each lung"],["Bronchioles","fine air tubes"],["Alveoli","tiny air sacs, gas exchange"],["Diaphragm","main breathing muscle"],["Pleura","protective double membrane"]],
  fact:"CSIR point: alveolar walls are one cell thick and moist — perfect for diffusion. Surfactant stops alveoli collapsing."},
 liver:{name:"Liver",system:"Digestive / Metabolic",color:"#8a3b12",
  fn:"The body's chemical factory — bile production, detoxification, storage and metabolism. Largest internal organ (~1.5 kg).",
  how:["Blood from the intestine, rich in absorbed food, reaches the liver via the hepatic portal vein.","Hepatocytes (liver cells) process glucose into glycogen for storage, and make proteins like albumin.","The liver makes bile, stored in the gall bladder, which emulsifies fats in the intestine.","It detoxifies alcohol, drugs and ammonia (converting it to urea for the kidneys).","Old RBCs are broken down here; iron is stored for new haemoglobin."],
  inside:[["Hepatocytes","main working cells"],["Gall bladder","stores bile"],["Hepatic portal vein","brings food-rich blood"],["Bile duct","carries bile to intestine"],["Kupffer cells","destroy germs and old RBCs"]],
  fact:"CSIR point: the liver can regenerate — even after losing a large part, it regrows. It performs 500+ functions."},
 stomach:{name:"Stomach",system:"Digestive System",color:"#f97316",
  fn:"A muscular bag that churns food and starts protein digestion with acid and pepsin.",
  how:["Food enters from the oesophagus through the cardiac sphincter.","Stomach walls churn and mix food with gastric juice into a paste called chyme.","Hydrochloric acid (pH ~1.5–2) kills germs and activates pepsinogen into pepsin.","Pepsin begins breaking proteins into smaller peptides.","Chyme passes little by little into the small intestine through the pyloric sphincter."],
  inside:[["Gastric glands","make acid and pepsinogen"],["HCl","kills germs, activates pepsin"],["Pepsin","digests proteins"],["Mucus layer","protects stomach wall from its own acid"],["Pyloric sphincter","controls exit to intestine"]],
  fact:"CSIR point: parietal cells make HCl; chief cells make pepsinogen. Mucus + bicarbonate protect the wall — failure causes ulcers."},
 kidneys:{name:"Kidneys",system:"Excretory System",color:"#93335f",
  fn:"Filter blood, remove urea and excess water/salts as urine, and balance body fluids and blood pressure.",
  how:["Blood enters each kidney through the renal artery — about 180 litres filtered daily.","Each nephron's glomerulus filters water, salts, glucose and urea out of blood.","Useful substances (glucose, most water and salts) are reabsorbed back into blood.","Remaining fluid becomes urine: urea, excess salts and water.","Urine flows through ureters to the urinary bladder for storage."],
  inside:[["Nephron","filtering unit, ~10 lakh per kidney"],["Glomerulus","ball of capillaries, filtration"],["Bowman's capsule","collects filtrate"],["Loop of Henle","concentrates urine"],["Collecting duct","final urine concentration"],["Ureter","carries urine to bladder"]],
  fact:"CSIR point: ADH hormone controls water reabsorption — less ADH means more, dilute urine (diabetes insipidus)."},
 intestines:{name:"Intestines",system:"Digestive System",color:"#d65d8f",
  fn:"Digestion is completed here and nutrients are absorbed into blood; the large intestine absorbs water.",
  how:["Chyme from the stomach enters the duodenum; bile and pancreatic juice digest fats, proteins and starch.","Enzymes of the intestinal wall finish digestion into glucose, amino acids, fatty acids and glycerol.","Millions of villi and microvilli absorb nutrients into blood capillaries and lacteals.","Peristalsis — wave-like muscle contractions — pushes food forward.","The large intestine absorbs water and salts; remaining waste forms faeces."],
  inside:[["Duodenum","bile + pancreatic juice act here"],["Villi","finger-like absorbers"],["Microvilli","brush border, huge surface"],["Lacteal","absorbs fats into lymph"],["Large intestine","water absorption"],["Appendix","vestigial, immune role"]],
  fact:"CSIR point: small intestine is ~6 m long; villi and microvilli increase the absorbing surface area many times."},
 vessels:{name:"Blood Vessels",system:"Circulatory System",color:"#2563eb",
  fn:"The transport network — arteries carry blood away from the heart, veins return it, capillaries exchange materials with cells.",
  how:["Arteries have thick muscular walls to bear high pressure from the heartbeat.","Arterioles divide into capillaries — one cell thick — where O₂, food and wastes exchange.","Veins collect blood back; valves inside stop backflow against gravity.","The aorta is the largest artery; the vena cava is the largest vein.","Blood pressure is measured as systolic/diastolic, normally about 120/80 mmHg."],
  inside:[["Arteries","thick wall, away from heart"],["Capillaries","exchange with tissues"],["Veins","valves, towards heart"],["Aorta","largest artery"],["Vena cava","largest vein"]],
  fact:"CSIR point: total length of blood vessels in an adult is about 1,00,000 km — enough to circle Earth twice."},
 muscles:{name:"Muscles",system:"Muscular System",color:"#b91c1c",
  fn:"Movement, posture, heat production and pumping — over 600 muscles, about 40% of body weight.",
  how:["A nerve impulse releases calcium inside the muscle fibre.","Actin and myosin filaments slide over each other (sliding filament theory).","ATP provides the energy; the sarcomere shortens and the muscle contracts.","Muscles work in antagonistic pairs — biceps bend, triceps straighten the arm.","Cardiac muscle beats on its own; smooth muscle works in gut and vessels."],
  inside:[["Skeletal muscle","voluntary, attached to bone"],["Cardiac muscle","heart only, involuntary"],["Smooth muscle","gut, vessels, involuntary"],["Actin + Myosin","contractile proteins"],["Tendons","attach muscle to bone"]],
  fact:"CSIR point: the sarcomere is the functional unit; H-zone shrinks during contraction but A-band stays constant."},
 skin:{name:"Skin",system:"Integumentary System",color:"#d99e73",
  fn:"Protective covering — barrier against germs, temperature control, sensation and vitamin D making. Largest organ of the body.",
  how:["The epidermis (outer layer) is waterproof and constantly renewed; melanin gives colour and UV protection.","Sweat glands cool the body by evaporation; blood vessels widen or narrow to control heat loss.","Touch, pain, pressure and temperature receptors send signals to the brain.","Sunlight on skin makes vitamin D, needed for strong bones.","Sebaceous glands oil the skin and hair; hair and nails are keratin structures."],
  inside:[["Epidermis","outer protective layer"],["Dermis","nerves, vessels, glands"],["Melanin","colour + UV shield"],["Sweat glands","cooling"],["Hair follicles","hair growth"],["Subcutaneous fat","insulation, cushion"]],
  fact:"CSIR point: skin weighs ~4 kg and covers ~2 m². Keratinocytes are the main epidermal cells."},
 bones:{name:"Skeleton & Bones",system:"Skeletal System",color:"#e7dcc0",
  fn:"Support, protection, movement, mineral storage and blood-cell production. 206 bones in an adult.",
  how:["The skull protects the brain; the rib cage protects heart and lungs; vertebrae protect the spinal cord.","Bones act as levers — muscles pull on them at joints to produce movement.","Bone marrow inside long bones makes RBCs, WBCs and platelets.","Bones store calcium and phosphorus, releasing them when blood levels fall.","Cartilage at joint ends reduces friction; ligaments join bone to bone."],
  inside:[["Skull","protects brain, 22 bones"],["Vertebral column","26 bones — 24 vertebrae + sacrum + coccyx"],["Rib cage","12 pairs of ribs"],["Pelvis","supports trunk, protects organs"],["Femur","longest, strongest bone"],["Bone marrow","makes blood cells"]],
  fact:"CSIR point: a baby has about 300 bones; many fuse to 206 in adults. The stapes in the ear is the smallest bone."}
};
/* ===== Human dummy body: smooth continuous 3D mesh (no robot segments) =====
   Real human proportions (head : body ≈ 1 : 7.5), one continuous
   head-neck-shoulders-torso-hips surface, tapered arms/legs, hands with
   fingers, feet with toes. Organs in real shape, colour, place and relative
   size, like an anatomy dummy. Rendering is optimised for phones: unique
   vertices transformed once, back faces culled, faces batched by shade. */
let ANAT=null,ANAT_RAF=0,ANAT_ORG_RAF=0;
function anatReset(){const keepSound=!ANAT||ANAT.soundOn!==false;
 ANAT={yaw:0.18,pitch:0.03,yawT:null,pitchT:null,zoom:1,zoomT:1,
 layer:0,layerT:0,sel:null,detail:null,auto:false,focus:null,hits:[],
 velYaw:0,velPitch:0,dragging:false,rafOn:false,lastT:0,lastDraw:0,organPaused:false,
 soundOn:keepSound,lastSoundKey:"",dirty:true}}
const anatClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const anatSmooth=t=>{t=anatClamp(t,0,1);return t*t*(3-2*t)};
const ANAT_SHADE_CACHE=new Map();
function anatShade(hex,amt){
 const key=hex+"|"+amt;let out=ANAT_SHADE_CACHE.get(key);
 if(out)return out;
 const n=parseInt(hex.slice(1),16);
 const r=anatClamp((n>>16)+amt,0,255),g=anatClamp(((n>>8)&255)+amt,0,255),b=anatClamp((n&255)+amt,0,255);
 out="#"+((r<<16)|(g<<8)|b).toString(16).padStart(6,"0");
 if(ANAT_SHADE_CACHE.size>600)ANAT_SHADE_CACHE.clear();
 ANAT_SHADE_CACHE.set(key,out);return out;
}
function anatProject(p,w,h){
 const cy=Math.cos(ANAT.yaw),sy=Math.sin(ANAT.yaw),cp=Math.cos(ANAT.pitch),sp=Math.sin(ANAT.pitch);
 const x=p.x*cy+p.z*sy, z=-p.x*sy+p.z*cy;
 const y2=p.y*cp-z*sp, z2=p.y*sp+z*cp;
 const persp=640/(640-z2), base=Math.min(w,h)/342*ANAT.zoom*persp;
 let fx=0,fy=0;
 if(ANAT.focus){fx=-ANAT.focus.x*Math.min(w,h)/342*ANAT.zoom;fy=ANAT.focus.y*Math.min(w,h)/342*ANAT.zoom}
 return {sx:w/2+fx+x*base, sy:h/2+6+fy-y2*base, depth:z2, base,
   rx:Math.sqrt((p.rx*cy)*(p.rx*cy)+(p.rz*sy)*(p.rz*sy))*base,
   ry:Math.sqrt((p.ry*cp)*(p.ry*cp)+(p.rz*sp)*(p.rz*sp))*base};
}
/* --- mesh builders (phone-light density, smooth shading hides facets) --- */
function anatLathe(profile,seg){
 const rings=[];
 for(let i=0;i<profile.length-1;i++){
  const a=profile[i],b=profile[i+1],steps=Math.max(2,Math.round(Math.abs(a[0]-b[0])/1.35));
  for(let s2=0;s2<steps;s2++){
   const t=anatSmooth(s2/steps);
   rings.push([a[0]+(b[0]-a[0])*(s2/steps),
     a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t,
     (a[3]||0)+((b[3]||0)-(a[3]||0))*t, (a[4]??1)+((b[4]??1)-(a[4]??1))*t]);
  }
 }
 rings.push(profile[profile.length-1].slice());
 const ringPts=rings.map(r=>{
  const pts=[];
  for(let j=0;j<seg;j++){
   const th=j/seg*Math.PI*2,c=Math.cos(th),s2=Math.sin(th),p=r[4]??1;
   pts.push([r[1]*Math.sign(c)*Math.pow(Math.abs(c),p), r[0],
             (r[3]||0)+r[2]*Math.sign(s2)*Math.pow(Math.abs(s2),p)]);
  }
  return pts;
 });
 const faces=[];
 for(let i=0;i<ringPts.length-1;i++)for(let j=0;j<seg;j++){
  const j2=(j+1)%seg;
  faces.push([ringPts[i][j],ringPts[i][j2],ringPts[i+1][j2],ringPts[i+1][j]]);
 }
 return faces;
}
function anatTube(points,seg,depthScale){
 const curve=[];
 const P=i=>points[anatClamp(i,0,points.length-1)];
 for(let i=0;i<points.length-1;i++){
  const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2),steps=6;
  for(let s2=0;s2<steps;s2++){
   const t=s2/steps,t2=t*t,t3=t2*t;
   const cr=k=>0.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);
   curve.push([cr(0),cr(1),cr(2),Math.max(1.2,cr(3))]);
  }
 }
 curve.push(points[points.length-1].slice());
 const ringPts=curve.map((c,i)=>{
  const n=curve[Math.min(curve.length-1,i+1)],pv=curve[Math.max(0,i-1)];
  let tx=n[0]-pv[0],ty=n[1]-pv[1],tz=n[2]-pv[2];
  const tl=Math.hypot(tx,ty,tz)||1;tx/=tl;ty/=tl;tz/=tl;
  let sx=-ty,sy=tx,sz=0,sl=Math.hypot(sx,sy,sz);
  if(sl<0.2){sx=1;sy=0;sz=0;sl=1}
  sx/=sl;sy/=sl;sz/=sl;
  const ux=sy*tz-sz*ty,uy=sz*tx-sx*tz,uz=sx*ty-sy*tx;
  const pts=[];
  for(let j=0;j<seg;j++){
   const th=j/seg*Math.PI*2,co=Math.cos(th),si=Math.sin(th);
   pts.push([c[0]+(sx*co+ux*si*depthScale)*c[3],
             c[1]+(sy*co+uy*si*depthScale)*c[3],
             c[2]+(sz*co+uz*si*depthScale)*c[3]]);
  }
  return pts;
 });
 const faces=[];
 for(let i=0;i<ringPts.length-1;i++)for(let j=0;j<seg;j++){
  const j2=(j+1)%seg;
  faces.push([ringPts[i][j],ringPts[i][j2],ringPts[i+1][j2],ringPts[i+1][j]]);
 }
 [0,ringPts.length-1].forEach(ri=>{
  const c=curve[ri],n2=curve[ri===0?1:curve.length-2];
  let tx=c[0]-n2[0],ty=c[1]-n2[1],tz=c[2]-n2[2];
  const tl=Math.hypot(tx,ty,tz)||1;
  const tip=[c[0]+tx/tl*c[3]*0.72,c[1]+ty/tl*c[3]*0.72,c[2]+tz/tl*c[3]*0.72];
  for(let j=0;j<seg;j++){const j2=(j+1)%seg;faces.push([ringPts[ri][j],ringPts[ri][j2],tip]);}
 });
 return faces;
}
function anatEllipsoid(cx,cy,cz,rx,ry,rz,seg){
 const faces=[],rings=10;
 const pt=(i,j)=>{
  const ph=i/rings*Math.PI,th=j/seg*Math.PI*2;
  return [cx+rx*Math.sin(ph)*Math.cos(th),cy+ry*Math.cos(ph),cz+rz*Math.sin(ph)*Math.sin(th)];
 };
 for(let i=0;i<rings;i++)for(let j=0;j<seg;j++){
  const j2=(j+1)%seg;
  faces.push([pt(i,j),pt(i,j2),pt(i+1,j2),pt(i+1,j)]);
 }
 return faces;
}
function anatBodyGeometry(){
 const parts=[];
 /* head -> neck -> shoulders -> torso -> hips: ONE continuous dummy surface.
    y: crown 182, chin ~132, shoulder 111, navel 52, hip 22, knee -70, ankle -150 */
 const central=[
  [182,1.2,1.2,0,1],[179,10,11,0,1],[174,17,19,0,1],[167,21.5,23,0,1],
  [159,22.5,24,0.5,1],[151,20.5,21.5,1,1],[144,17.5,18.5,1,1],[138,13.5,14.5,0.5,1],
  [132,11,11.5,0,1],[126,11.5,12,0,1],[120,18,14,-0.5,0.92],[113,31,17,-0.5,0.84],
  [104,42,21,0,0.78],[94,45,23,0.5,0.78],[82,43,22.5,0.5,0.8],
  [70,37,20.5,0,0.82],[58,35,19.5,0.5,0.84],[47,38,21,0,0.84],
  [35,40.5,22.5,-0.5,0.85],[23,39,21.5,-0.5,0.86],[11,33,19,0,0.88],
  [0,26,16.5,0,0.9],[-8,18,13.5,0,0.95],[-14,10,9.5,0,1]
 ];
 parts.push({kind:"central",faces:anatLathe(central,72)});
 [-1,1].forEach(s=>{
  parts.push({kind:"arm",faces:anatTube([
   [s*34,107,0,16.5],[s*47,92,0.5,15.5],[s*53,70,1.5,13],[s*55,56,3,11],
   [s*56.5,38,5,11.5],[s*57.5,24,6.5,7.5],[s*58,16,7.5,6.5]
  ],26,0.92)});
  parts.push({kind:"hand",faces:anatEllipsoid(s*58,5,8,8.5,12,3.8,16)});
  [-5.2,-1.8,1.6,4.8].forEach((off,i)=>{
   const len=[13,15,14,11][i];
   parts.push({kind:"finger",faces:anatTube([
    [s*58+off,-3,8.5,2.2],[s*58+off*1.06,-3-len*0.55,9,2],[s*58+off*1.1,-3-len,9.5,1.6]
   ],8,0.9)});
  });
  parts.push({kind:"finger",faces:anatTube([
   [s*52,6,10,2.5],[s*49,-1,11.5,2.2],[s*47.5,-7,12,1.8]
  ],8,0.9)});
  parts.push({kind:"leg",faces:anatTube([
   [s*18,22,0,21],[s*19,-12,0,20],[s*19.5,-44,0.5,17.5],[s*19.5,-70,1,13.5],
   [s*19.5,-96,-1,15],[s*19.5,-122,-0.5,10],[s*19.5,-148,0,7.2],[s*19.5,-156,2,6.4]
  ],26,0.94)});
  parts.push({kind:"foot",faces:anatEllipsoid(s*19.5,-160,10,9.5,7.5,20.5,16)});
  [-6,-3,0,3,5.6].forEach((off,i)=>{
   parts.push({kind:"toe",faces:anatEllipsoid(s*19.5+off,-163.5,28-(i===0?1.5:0),2.7-(i>2?0.5:0),2.8,3.6,8)});
  });
  parts.push({kind:"ear",faces:anatEllipsoid(s*21,152,0,3.2,6.5,5,12)});
 });
 return parts;
}
const ANAT_BODY=anatBodyGeometry();
/* Flattened mesh: unique vertices + outward normals, built once. */
const ANAT_MESH=(()=>{
 const vMap=new Map(),verts=[],faces=[],vNorm=[];
 ANAT_BODY.forEach(part=>{
  const pc=[0,0,0];let pn=0;
  part.faces.forEach(f=>f.forEach(pt=>{pc[0]+=pt[0];pc[1]+=pt[1];pc[2]+=pt[2];pn++}));
  pc[0]/=pn;pc[1]/=pn;pc[2]/=pn;
  part.faces.forEach(f=>{
   const idx=f.map(p=>{
    let i=vMap.get(p);
    if(i===undefined){i=verts.length;vMap.set(p,i);verts.push(p)}
    return i;
   });
   const a=f[0],b=f[1],c=f[2];
   const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
   const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
   const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
   const cx=(a[0]+b[0]+c[0])/3,cy2=(a[1]+b[1]+c[1])/3,cz=(a[2]+b[2]+c[2])/3;
   if(nx*(cx-pc[0])+nz*cz<0){nx=-nx;ny=-ny;nz=-nz}
   idx.forEach(ii=>{
    if(!vNorm[ii])vNorm[ii]=[0,0,0];
    vNorm[ii][0]+=nx;vNorm[ii][1]+=ny;vNorm[ii][2]+=nz;
   });
   faces.push({i:idx,kind:part.kind,nx,ny,nz});
  });
 });
 vNorm.forEach(n=>{const l=Math.hypot(n[0],n[1],n[2])||1;n[0]/=l;n[1]/=l;n[2]/=l});
 return {verts,faces,vNorm};
})();
/* tap zones (part, x,y,z, rx,ry, layerMin, layerMax) */
const ANAT_HIT_ZONES=[
 ["skin",0,155,10,24,27,0,0.7],["skin",0,72,10,44,52,0,0.7],["skin",0,8,8,38,30,0,0.7],
 ["skin",-54,52,4,15,52,0,0.7],["skin",54,52,4,15,52,0,0.7],
 ["skin",-20,-76,4,18,80,0,0.7],["skin",20,-76,4,18,80,0,0.7],
 ["muscles",0,76,10,43,52,0.7,1.7],["muscles",-54,52,4,15,50,0.7,1.7],["muscles",54,52,4,15,50,0.7,1.7],
 ["muscles",-20,-76,4,17,78,0.7,1.7],["muscles",20,-76,4,17,78,0.7,1.7],
 ["brain",0,160,4,21,20,1.6,2.6],["eyes",-9,150,20,7,7,0,2.6],["eyes",9,150,20,7,7,0,2.6],
 ["lungs",-22,90,4,20,28,1.6,2.6],["lungs",22,90,4,20,28,1.6,2.6],
 ["heart",6,80,12,16,19,1.6,2.6],["liver",-14,54,8,27,15,1.6,2.6],
 ["stomach",20,50,9,15,17,1.6,2.6],["kidneys",-27,32,-8,11,16,1.6,2.6],["kidneys",27,32,-8,11,16,1.6,2.6],
 ["intestines",0,10,10,29,27,1.6,2.6],["vessels",0,64,12,9,42,1.6,2.6],
 ["bones",0,152,4,24,28,2.5,3.1],["bones",0,82,4,42,48,2.5,3.1],
 ["bones",-54,52,2,13,50,2.5,3.1],["bones",54,52,2,13,50,2.5,3.1],
 ["bones",-20,-76,2,15,78,2.5,3.1],["bones",20,-76,2,15,78,2.5,3.1]
];
const ANAT_FOCUS={brain:[0,158],eyes:[0,150],heart:[6,80],lungs:[0,90],liver:[-14,54],
 stomach:[20,50],kidneys:[0,32],intestines:[0,10],vessels:[0,68],muscles:[0,60],skin:[0,70],bones:[0,70]};
function anatDrawMesh(ctx,w,h,alpha,material,expand){
 if(alpha<=0.01)return;
 const cy=Math.cos(ANAT.yaw),sy=Math.sin(ANAT.yaw),cp=Math.cos(ANAT.pitch),sp=Math.sin(ANAT.pitch);
 const base=Math.min(w,h)/342*ANAT.zoom;
 let fx=0,fy=0;
 if(ANAT.focus){fx=-ANAT.focus.x*base;fy=ANAT.focus.y*base}
 const verts=ANAT_MESH.verts,nv=verts.length;
 const sx=new Float32Array(nv),syy=new Float32Array(nv),dep=new Float32Array(nv);
 for(let i=0;i<nv;i++){
  const p=verts[i],x=p[0]*expand,y=p[1],z=p[2]*expand;
  const x1=x*cy+z*sy,z1=-x*sy+z*cy;
  const y2=y*cp-z1*sp,z2=y*sp+z1*cp;
  const persp=640/(640-z2);
  sx[i]=w/2+fx+x1*base*persp;
  syy[i]=h/2+6+fy-y2*base*persp;
  dep[i]=z2;
 }
 const visible=[];
 const faces=ANAT_MESH.faces;
 for(let fi=0;fi<faces.length;fi++){
  const f=faces[fi];
  const nx1=f.nx*cy+f.nz*sy,nz1=-f.nx*sy+f.nz*cy;
  const ny2=f.ny*cp-nz1*sp,nz2=f.ny*sp+nz1*cp;
  if(nz2<-0.32)continue; /* back face — phone par aadha kaam yahin bachta hai */
  let d=0,lx=0,ly=0,lz=0,avgY=0;
  for(let k=0;k<f.i.length;k++){
   d+=dep[f.i[k]];avgY+=verts[f.i[k]][1];
   const vn=ANAT_MESH.vNorm[f.i[k]];
   const vx1=vn[0]*cy+vn[2]*sy,vz1=-vn[0]*sy+vn[2]*cy;
   lx+=vx1;ly+=vn[1]*cp-vz1*sp;lz+=vn[1]*sp+vz1*cp;
  }
  const inv=1/f.i.length;lx*=inv;ly*=inv;lz*=inv;avgY*=inv;
  const diffuse=Math.max(0,-0.42*lx+0.55*ly+0.72*lz);
  const specular=Math.pow(Math.max(0,lz),18)*(material.statue?0.05:0.16);
  const rim=Math.pow(1-Math.abs(lz),3)*(material.statue?0.025:0.07);
  const light=anatClamp(0.34+0.72*diffuse+specular+rim,0,1.18);
  let col=material.base;
  if(material.kind==="muscle")col=f.kind==="central"?"#b42318":(f.kind==="arm"||f.kind==="leg")?"#c22e1f":"#a11d14";
  if(material.kind==="skin"){
   col=avgY>128?"#e7b58d":f.kind==="hand"||f.kind==="finger"||f.kind==="toe"?"#e4b086":
       f.kind==="arm"||f.kind==="leg"?"#dda77c":"#e0aa7e";
  }
  const shadeStep=material.smooth?1.5:7;
  const amt=Math.round((light-0.72)*(material.statue?76:112)/shadeStep)*shadeStep;
  visible.push({f,d:d/f.i.length,col:anatShade(col,amt)});
 }
 visible.sort((a,b)=>a.d-b.d);
 ctx.save();ctx.globalAlpha=alpha;ctx.lineJoin="round";if(material.statue&&material.kind==="skin")ctx.filter="blur(0.65px)";
 const bands=8,per=Math.ceil(visible.length/bands);
 for(let b0=0;b0<visible.length;b0+=per){
  const buckets=new Map();
  const end=Math.min(visible.length,b0+per);
  for(let vi=b0;vi<end;vi++){
   const v=visible[vi];
   let arr=buckets.get(v.col);if(!arr){arr=[];buckets.set(v.col,arr)}
   arr.push(v.f);
  }
  buckets.forEach((arr,col)=>{
   ctx.beginPath();
   for(let ai=0;ai<arr.length;ai++){
    const idx=arr[ai].i;
    /* sab subpath ek hi ghumav me — warna overlap par khali jagah ban jati hai */
    let area=0;
    for(let k=0;k<idx.length;k++){
     const a=idx[k],b=idx[(k+1)%idx.length];
     area+=sx[a]*syy[b]-sx[b]*syy[a];
    }
    if(area>=0){
     ctx.moveTo(sx[idx[0]],syy[idx[0]]);
     for(let k=1;k<idx.length;k++)ctx.lineTo(sx[idx[k]],syy[idx[k]]);
    }else{
     ctx.moveTo(sx[idx[0]],syy[idx[0]]);
     for(let k=idx.length-1;k>=1;k--)ctx.lineTo(sx[idx[k]],syy[idx[k]]);
    }
    ctx.closePath();
   }
   ctx.fillStyle=col;ctx.fill();
   if(!material.noStroke){ctx.strokeStyle=col;ctx.lineWidth=material.strokeWidth||0.7;ctx.stroke()}
  });
 }
 ctx.restore();
}
function anatPath(ctx,w,h,pts,z,close){
 const pr=pts.map(p=>anatProject({x:p[0],y:p[1],z:p[2]??z,rx:1,ry:1,rz:1},w,h));
 ctx.beginPath();
 if(close&&pr.length>2){
  const mid=(a,b)=>[(a.sx+b.sx)/2,(a.sy+b.sy)/2];
  let m=mid(pr[pr.length-1],pr[0]);ctx.moveTo(m[0],m[1]);
  for(let i=0;i<pr.length;i++){
   const p=pr[i],n=pr[(i+1)%pr.length],mm=mid(p,n);
   ctx.quadraticCurveTo(p.sx,p.sy,mm[0],mm[1]);
  }
  ctx.closePath();
 }else{
  pr.forEach((p,i)=>i?ctx.lineTo(p.sx,p.sy):ctx.moveTo(p.sx,p.sy));
 }
 return pr;
}
function anatOrgan(ctx,w,h,pts,z,color,alpha,opts){
 opts=opts||{};
 ctx.save();ctx.globalAlpha=alpha;
 const pr=anatPath(ctx,w,h,pts,z,true);
 const xs=pr.map(p=>p.sx),ys=pr.map(p=>p.sy);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const g=ctx.createRadialGradient(x0+(x1-x0)*0.36,y0+(y1-y0)*0.3,4,(x0+x1)/2,(y0+y1)/2,Math.max(x1-x0,y1-y0)*0.72);
 g.addColorStop(0,anatShade(color,46));g.addColorStop(0.55,color);g.addColorStop(1,anatShade(color,-52));
 ctx.fillStyle=g;ctx.fill();
 ctx.strokeStyle=anatShade(color,-72);ctx.lineWidth=Math.max(1.1,1.7*pr[0].base);
 ctx.globalAlpha=alpha*0.75;ctx.stroke();ctx.globalAlpha=alpha;
 ctx.save();ctx.clip();
 ctx.beginPath();
 ctx.ellipse(x0+(x1-x0)*0.34,y0+(y1-y0)*0.28,Math.max(3,(x1-x0)*0.2),Math.max(2,(y1-y0)*0.13),-0.5,0,7);
 ctx.fillStyle="rgba(255,255,255,.28)";ctx.fill();ctx.restore();
 if(opts.sel){
  anatPath(ctx,w,h,pts,z,true);
  ctx.strokeStyle="#38bdf8";ctx.lineWidth=2.6;ctx.setLineDash([6,4]);ctx.stroke();ctx.setLineDash([]);
 }
 ctx.restore();
 return pr;
}
function anatLine(ctx,w,h,pts,z,color,width,alpha){
 ctx.save();ctx.globalAlpha=alpha;
 const pr=anatPath(ctx,w,h,pts,z,false);
 ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,width*pr[0].base);
 ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();
 ctx.restore();return pr;
}
const ANAT_LABEL_W=new Map();
function anatDrawOrgans(ctx,w,h,alpha,tt,sel,opts){
 if(alpha<=0.01)return;
 const front=Math.cos(ANAT.yaw);
 const A=a=>alpha*a;
 const dim=p=>sel&&sel!==p?0.42:1;
 /* Har organ ka apna saaf alag rang — turant pehchan ke liye.
    Jagah asal anatomy ke hisaab se: liver shareer ke dahine (dekhne par baayein),
    stomach/spleen baayein (dekhne par dahine), dil ka apex baayein taraf. */
 const COL={brain:"#e8a2b4",eyes:"#38bdf8",lungs:"#f26d7d",heart:"#d90429",liver:"#8a3b12",
  gall:"#2e9e4f",stomach:"#f97316",spleen:"#7c3aed",pancreas:"#e9c46a",kidneys:"#93335f",
  colon:"#d65d8f",small:"#f2a0b5",bladder:"#f4c20d",aorta:"#e01e26",vein:"#2563eb",trachea:"#e8c39a"};
 /* kidneys: peeche, kamar ke dono taraf, pasliyon ke neeche — kinare se dikhte hue */
 [-1,1].forEach(s=>{
  const bean=[[s*22,48],[s*33,50],[s*39,41],[s*38,27],[s*32,16],[s*23,17],[s*19,27],[s*23,33],[s*19,41]];
  anatOrgan(ctx,w,h,bean,-10,COL.kidneys,A(dim("kidneys")),{sel:sel==="kidneys"});
  anatOrgan(ctx,w,h,[[s*26,42],[s*33,40],[s*33,25],[s*27,22],[s*24,32]],-5,"#b04a78",A(dim("kidneys")*0.9),{});
  anatLine(ctx,w,h,[[s*23,30,-6],[s*15,8,-4],[s*7,-8,-2]],-6,"#e0aa5e",2.4,A(0.9*dim("kidneys")));
 });
 /* brain: khopdi ke andar, do hemisphere + cerebellum, aankhon se upar */
 const brainA=A(dim("brain"));
 anatOrgan(ctx,w,h,[[-17,162],[-16,172],[-8,178],[0,178.5],[0,157],[-9,153],[-15,155]],1,COL.brain,brainA,{sel:sel==="brain"});
 anatOrgan(ctx,w,h,[[17,162],[16,172],[8,178],[0,178.5],[0,157],[9,153],[15,155]],1,"#efaebe",brainA,{sel:sel==="brain"});
 anatOrgan(ctx,w,h,[[-11,153],[-5,148],[5,148],[11,153],[8,144],[0,142.5],[-8,144]],-5,"#d98aa5",brainA*0.95,{});
 ctx.save();ctx.globalAlpha=brainA*0.6;ctx.strokeStyle="#b45f7d";ctx.lineWidth=1.4;ctx.lineCap="round";
 [[-13,170,-7,166,-12,160],[-6,176,-2,170,-7,163],[13,170,7,166,12,160],[6,176,2,170,7,163],
  [-14,159,-9,156,-13,153],[14,159,9,156,13,153]].forEach(c=>{
   anatPath(ctx,w,h,[[c[0],c[1]],[c[2],c[3]],[c[4],c[5]]],15,false);ctx.stroke()});
 ctx.restore();
 anatLine(ctx,w,h,[[0,142,-4],[0,110,-8],[0,70,-10],[0,30,-10]],-8,"#f2d38a",4.4,A(0.9));
 /* eyeballs: brain ke neeche-saamne, chhote aur sahi jagah */
 [-1,1].forEach(s=>{
  const e=anatProject({x:s*8.5,y:150,z:19,rx:4,ry:4,rz:3.4},w,h);
  ctx.save();ctx.globalAlpha=A(dim("eyes"));
  ctx.beginPath();ctx.ellipse(e.sx,e.sy,e.rx,e.ry,0,0,7);ctx.fillStyle="#f8fafc";ctx.fill();
  ctx.strokeStyle="rgba(0,0,0,.3)";ctx.stroke();
  const ir=anatProject({x:s*8.5,y:150,z:22.4,rx:1.8,ry:1.8,rz:1},w,h);
  ctx.beginPath();ctx.ellipse(ir.sx,ir.sy,Math.max(1.1,ir.rx),Math.max(1.1,ir.ry),0,0,7);
  ctx.fillStyle=COL.eyes;ctx.fill();
  ctx.beginPath();ctx.arc(ir.sx,ir.sy,Math.max(.6,ir.rx*.45),0,7);ctx.fillStyle="#111";ctx.fill();
  ctx.restore();
  anatLine(ctx,w,h,[[s*8.5,150,15],[s*4,146,4],[0,144,-2]],8,"#f2d38a",2,A(dim("eyes")));
 });
 /* trachea + bronchi */
 anatLine(ctx,w,h,[[0,136,8],[0,116,9],[0,104,9]],9,COL.trachea,7,A(0.95));
 for(let i=0;i<5;i++)anatLine(ctx,w,h,[[-3.4,130-i*6,13],[3.4,130-i*6,13]],13,"rgba(146,90,40,.6)",1.5,A(0.8));
 anatLine(ctx,w,h,[[0,104,9],[-14,96,7],[-22,86,5]],7,COL.trachea,4.4,A(0.9));
 anatLine(ctx,w,h,[[0,104,9],[14,96,7],[22,86,5]],7,COL.trachea,4.4,A(0.9));
 /* lungs: apex clavicle ke paas, chauda base diaphragm par, saans ke saath */
 const br=1+0.03*Math.sin(tt*1.7);
 [-1,1].forEach(s=>{
  const cx=s*23;
  const lung=[[s*6,104],[s*13,114],[s*28,114],[s*39,104],[s*42,86],[s*41,68],[s*33,60],[s*18,59],[s*9,67],[s*8,84],[s*11,96]]
   .map(p=>[cx+(p[0]-cx)*br,p[1]]);
  anatOrgan(ctx,w,h,lung,1,s<0?COL.lungs:"#e85d70",A(dim("lungs")),{sel:sel==="lungs"});
  anatLine(ctx,w,h,[[s*40,88,13],[s*25,82,14],[s*11,79,13]],13,"rgba(130,25,40,.55)",1.8,A(dim("lungs")));
  if(s<0)anatLine(ctx,w,h,[[s*41,72,13],[s*26,67,14],[s*12,66,13]],13,"rgba(130,25,40,.55)",1.8,A(dim("lungs")));
  else anatLine(ctx,w,h,[[s*12,72,13],[s*20,64,13],[s*28,61,12]],13,"rgba(130,25,40,.45)",1.6,A(dim("lungs")));
 });
 /* diaphragm: gumbad-daar, lungs ke neeche */
 anatOrgan(ctx,w,h,[[-40,63],[-20,57],[0,55],[20,57],[40,63],[32,54],[0,51],[-32,54]],-1,"#a34a28",A(0.85),{});
 /* great vessels */
 anatLine(ctx,w,h,[[1,94,10],[1,106,8],[-5,112,6],[-9,104,4],[-8,92,3]],8,COL.aorta,6.4,A(dim("vessels")));
 anatLine(ctx,w,h,[[-4,106,7],[-5,124,8],[-6,140,9]],8,COL.aorta,3.6,A(dim("vessels")));
 anatLine(ctx,w,h,[[6,106,7],[7,124,8],[8,140,9]],8,COL.vein,3.6,A(dim("vessels")));
 anatLine(ctx,w,h,[[-3,60,8],[-3,28,6],[-3,-4,4],[-11,-20,2],[-17,-42,1]],7,COL.aorta,5,A(dim("vessels")));
 anatLine(ctx,w,h,[[6,60,7],[6,28,5],[6,-4,3],[13,-20,2],[18,-42,1]],6,COL.vein,4.6,A(dim("vessels")));
 /* heart: lungs ke beech, sternum ke peeche, apex shareer ke baayein (dekhne par dahine) */
 const bp=((tt*1.2)%1+1)%1,beat=1+0.075*Math.exp(-Math.pow(bp-0.07,2)/0.0035)+0.03*Math.exp(-Math.pow(bp-0.28,2)/0.006);
 const heart=[[-8,94],[1,100],[12,97],[19,87],[18,71],[11,58],[2,62],[-7,73],[-11,85]]
  .map(p=>[4+(p[0]-4)*beat,80+(p[1]-80)*beat]);
 anatOrgan(ctx,w,h,heart,11,COL.heart,A(dim("heart")),{sel:sel==="heart"});
 anatOrgan(ctx,w,h,[[-7,93],[1,98],[9,95],[7,87],[-3,86]],15,"#e5383b",A(dim("heart")*0.95),{});
 anatLine(ctx,w,h,[[-3,90,19],[3,78,20],[8,64,18]],19,"rgba(255,190,170,.55)",2,A(dim("heart")));
 anatLine(ctx,w,h,[[14,89,18],[8,77,20],[3,66,18]],18,"rgba(100,5,20,.6)",1.8,A(dim("heart")));
 /* liver: bada, dahina lobe bada (dekhne par baayein), diaphragm ke thik neeche */
 anatOrgan(ctx,w,h,[[-41,59],[-27,63],[-4,61],[14,55],[13,41],[-4,36],[-27,37],[-40,46]],8,COL.liver,A(dim("liver")),{sel:sel==="liver"});
 anatLine(ctx,w,h,[[-14,61,15],[-13,51,16],[-12,42,15]],15,"rgba(60,25,5,.55)",1.8,A(dim("liver")));
 anatOrgan(ctx,w,h,[[-20,45],[-13,46],[-12,37],[-15,33],[-20,37]],12,COL.gall,A(dim("liver")),{});
 /* stomach: J-aakar, baayein upar-pet (dekhne par dahine), liver ke bagal me */
 anatOrgan(ctx,w,h,[[13,61],[25,63],[33,55],[32,40],[23,29],[14,31],[17,44],[14,53]],10,COL.stomach,A(dim("stomach")),{sel:sel==="stomach"});
 anatLine(ctx,w,h,[[18,59,15],[25,51,15],[22,38,15]],15,"rgba(150,60,10,.5)",1.8,A(dim("stomach")));
 /* spleen (baayein, stomach ke peeche) + pancreas (stomach ke peeche, aada) */
 anatOrgan(ctx,w,h,[[33,58],[39,56],[39,45],[34,41],[31,49]],2,COL.spleen,A(0.95),{});
 anatOrgan(ctx,w,h,[[-6,40],[9,42],[21,38],[9,33],[-6,34]],5,COL.pancreas,A(0.95),{});
 /* large intestine: asal frame — ascending (dekhne par baayein) upar,
    transverse aada, descending (dekhne par dahine) neeche, sigmoid beech me */
 const colonPath=[[-22,-6],[-26,4],[-27,20],[-26,34],[-18,39],[-4,40],[10,39],[22,36],[27,28],[27,12],[26,-2],[20,-9],[10,-8],[2,-12]];
 ctx.save();ctx.globalAlpha=A(dim("intestines"));
 const cpr=anatPath(ctx,w,h,colonPath,8,false);
 ctx.strokeStyle=COL.colon;ctx.lineWidth=Math.max(5,11*cpr[0].base);
 ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();
 ctx.strokeStyle="rgba(255,255,255,.30)";ctx.lineWidth=Math.max(1.6,3.4*cpr[0].base);ctx.stroke();
 ctx.strokeStyle="rgba(140,40,75,.55)";ctx.lineWidth=Math.max(1.2,2*cpr[0].base);
 for(let i=1;i<cpr.length;i++){
  const p=cpr[i];ctx.beginPath();ctx.moveTo(p.sx-4*cpr[0].base,p.sy);ctx.lineTo(p.sx+4*cpr[0].base,p.sy);ctx.stroke();
 }
 ctx.restore();
 if(sel==="intestines"){
  ctx.save();ctx.globalAlpha=alpha;
  anatPath(ctx,w,h,colonPath,8,false);
  ctx.strokeStyle="#38bdf8";ctx.lineWidth=2.6;ctx.setLineDash([6,4]);ctx.stroke();ctx.restore();
 }
 /* small intestine: frame ke andar ghumavdaar coil */
 ctx.save();ctx.globalAlpha=A(dim("intestines"));
 for(let r=0;r<4;r++){
  const y=30-r*11,pts=[];
  for(let i=0;i<=12;i++)pts.push([-18+i*3,y+Math.sin(i*1.55+r*1.3)*4.4]);
  const pr=anatPath(ctx,w,h,pts,12,false);
  ctx.strokeStyle=COL.small;ctx.lineWidth=Math.max(4.4,9*pr[0].base);
  ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.38)";ctx.lineWidth=Math.max(1.4,2.8*pr[0].base);ctx.stroke();
 }
 ctx.restore();
 /* urinary bladder: pelvis me, chhota */
 anatOrgan(ctx,w,h,[[-8,-10],[8,-10],[10,-19],[0,-25],[-10,-19]],7,COL.bladder,A(0.95),{});
 /* naam ke label — sirf saamne se, sahi organ par line */
 if(front>0.16&&alpha>0.62&&!(opts&&opts.labels===false)){
  const labs=[["Brain",0,166,1],["Lungs",-24,98,0],["Heart",6,80,1],
   ["Liver",-24,52,0],["Stomach",24,48,1],["Kidney",-31,32,0],["Intestines",0,6,1]];
  ctx.save();ctx.font="800 13.5px system-ui,sans-serif";
  const labId={Brain:"brain",Lungs:"lungs",Heart:"heart",Liver:"liver",Stomach:"stomach",Kidney:"kidneys",Intestines:"intestines"};
  labs.forEach(L2=>{
   if(sel&&labId[L2[0]]===sel)return;
   const pt=anatProject({x:L2[1],y:L2[2],z:16,rx:1,ry:1,rz:1},w,h);
   let tw=ANAT_LABEL_W.get(L2[0]);
   if(!tw){tw=ctx.measureText(L2[0]).width+18;ANAT_LABEL_W.set(L2[0],tw)}
   let lx=L2[3]?pt.sx+34:pt.sx-34-tw;
   lx=Math.max(4,Math.min(w-tw-4,lx));
   const ly=Math.max(14,Math.min(h-20,pt.sy-9));
   ctx.globalAlpha=alpha*0.92;
   ctx.strokeStyle="rgba(186,230,253,.85)";ctx.lineWidth=1.2;
   ctx.beginPath();ctx.moveTo(pt.sx,pt.sy);ctx.lineTo(L2[3]?lx:lx+tw,ly+9);ctx.stroke();
   ctx.beginPath();ctx.arc(pt.sx,pt.sy,2.6,0,7);ctx.fillStyle="#bae6fd";ctx.fill();
   ctx.fillStyle="rgba(8,47,73,.88)";
   ctx.strokeStyle="rgba(125,211,252,.65)";ctx.beginPath();ctx.roundRect(lx,ly,tw,23,8);ctx.fill();ctx.stroke();
   ctx.fillStyle="#e0f2fe";ctx.fillText(L2[0],lx+9,ly+16);
  });
  ctx.restore();
 }
}
function anatDrawBones(ctx,w,h,alpha,sel){
 if(alpha<=0.01)return;
 const bone="#dcc79e";
 const dim=sel&&sel!=="bones"?0.5:1,A=a=>alpha*a*dim;
 /* skull: cranium + chehre ki haddi + jabda */
 anatOrgan(ctx,w,h,[[-19,158],[-18,170],[-10,178],[0,179],[10,178],[18,170],[19,158],[16,146],[9,141],[-9,141],[-16,146]],2,bone,A(1),{sel:sel==="bones"});
 [-1,1].forEach(s=>{
  const e=anatProject({x:s*8.5,y:155,z:18,rx:4.8,ry:5.4,rz:3},w,h);
  ctx.save();ctx.globalAlpha=A(0.95);
  ctx.beginPath();ctx.ellipse(e.sx,e.sy,e.rx,e.ry,0,0,7);ctx.fillStyle="#3a3226";ctx.fill();ctx.restore();
  anatLine(ctx,w,h,[[s*16,150,12],[s*19,144,8],[s*15,139,10]],10,bone,3.4,A(1)); /* cheek bone */
 });
 const nose=anatProject({x:0,y:147,z:19,rx:2.8,ry:4.6,rz:2},w,h);
 ctx.save();ctx.globalAlpha=A(0.95);ctx.beginPath();
 ctx.moveTo(nose.sx,nose.sy-nose.ry);ctx.lineTo(nose.sx+nose.rx,nose.sy+nose.ry);ctx.lineTo(nose.sx-nose.rx,nose.sy+nose.ry);
 ctx.closePath();ctx.fillStyle="#3a3226";ctx.fill();ctx.restore();
 anatOrgan(ctx,w,h,[[-13,141],[-13,131],[-6,127],[6,127],[13,131],[13,141],[7,138],[-7,138]],8,bone,A(1),{});
 for(let i=-3;i<=3;i++)anatLine(ctx,w,h,[[i*2.6,139,17],[i*2.6,135,17]],17,"#fffdf4",1.7,A(0.95));
 /* spine: kasheruka ek ke upar ek, peeche */
 for(let i=0;i<12;i++){
  const y=122-i*10.5;
  anatOrgan(ctx,w,h,[[-6.5,y+4],[6.5,y+4],[7.5,y-3],[0,y-5],[-7.5,y-3]],-9,bone,A(0.98),{});
 }
 /* clavicle + sternum + pasliyaan (neeche ki ore jhuki hui) */
 [-1,1].forEach(s=>{
  anatLine(ctx,w,h,[[s*3,110,13],[s*20,112,11],[s*38,106,5]],10,bone,4.4,A(1));
  anatOrgan(ctx,w,h,[[s*16,106],[s*34,102],[s*36,84],[s*24,76],[s*15,88]],-13,bone,A(0.75),{});
  for(let i=0;i<7;i++){
   const y=104-i*7.2,rx=35-i*0.8,rz=20-i*0.5,pts=[];
   for(let a2=0;a2<=10;a2++){
    const th=(a2/10)*Math.PI;
    pts.push([s*rx*Math.sin(th),y-Math.sin(th)*5,-rz*Math.cos(th)+2]);
   }
   anatLine(ctx,w,h,pts,0,bone,3.6,A(0.98));
  }
  /* costal margin */
  anatLine(ctx,w,h,[[s*34,62,8],[s*24,54,13],[s*8,52,15]],12,bone,3.2,A(0.9));
 });
 anatLine(ctx,w,h,[[0,108,17],[0,84,18],[0,64,15]],16,bone,6,A(1));
 /* pelvis: iliac wings + sacrum + obturator foramen */
 anatOrgan(ctx,w,h,[[-35,28],[-21,34],[-7,26],[0,17],[7,26],[21,34],[35,28],[31,7],[17,-5],[6,1],[0,-5],[-6,1],[-17,-5],[-31,7]],1,bone,A(1),{sel:sel==="bones"});
 anatOrgan(ctx,w,h,[[-7,26],[7,26],[5,8],[0,2],[-5,8]],-4,"#ddd0ae",A(1),{});
 [-1,1].forEach(s=>{
  const ob=anatProject({x:s*15,y:4,z:13,rx:6,ry:7.5,rz:2},w,h);
  ctx.save();ctx.globalAlpha=A(0.9);
  ctx.beginPath();ctx.ellipse(ob.sx,ob.sy,ob.rx,ob.ry,s*0.3,0,7);ctx.fillStyle="#20344d";ctx.fill();ctx.restore();
 });
 /* limb bones */
 [-1,1].forEach(s=>{
  anatLine(ctx,w,h,[[s*42,100,0],[s*50,70,2],[s*53,50,3]],2,bone,7,A(1));
  anatLine(ctx,w,h,[[s*51,48,4],[s*54,28,6],[s*56,10,7]],5,bone,4.2,A(1));
  anatLine(ctx,w,h,[[s*55,48,2],[s*57,28,4],[s*58,10,6]],4,bone,3.6,A(1));
  [-4.5,-1.5,1.5,4.2].forEach((off,i)=>{
   const len=[15,17,16,13][i];
   anatLine(ctx,w,h,[[s*58+off,-2,8],[s*58+off,-12,8.5],[s*58+off*1.05,-12-len,9]],8,bone,2.6,A(1));
  });
  anatLine(ctx,w,h,[[s*53,-4,9],[s*49,-14,11],[s*47,-22,12]],10,bone,2.8,A(1));
  /* femur ghutne ki ore andar jhuka hua */
  anatLine(ctx,w,h,[[s*20,12,0],[s*19,-30,0],[s*18,-68,1]],1,bone,9,A(1));
  const pat=anatProject({x:s*18,y:-72,z:9,rx:5.5,ry:6.5,rz:3},w,h);
  ctx.save();ctx.globalAlpha=A(1);ctx.beginPath();ctx.ellipse(pat.sx,pat.sy,pat.rx,pat.ry,0,0,7);
  ctx.fillStyle=bone;ctx.fill();ctx.restore();
  anatLine(ctx,w,h,[[s*17,-76,1],[s*17,-112,0],[s*17,-144,0]],1,bone,6.4,A(1));
  anatLine(ctx,w,h,[[s*23,-80,-1],[s*22,-114,-1],[s*22,-142,0]],0,bone,3.4,A(1));
  anatLine(ctx,w,h,[[s*18,-150,0],[s*18,-160,10],[s*18,-163,24]],8,bone,5,A(1));
  [-5,-2.5,0,2.5,4.8].forEach(off=>
   anatLine(ctx,w,h,[[s*18+off,-162,22],[s*18+off,-164,29]],24,bone,2.2,A(1)));
 });
}
function anatDrawFace(ctx,w,h,alpha){
 if(alpha<=0.01)return;
 const front=Math.cos(ANAT.yaw);
 /* baal: sir ke upar-peeche, maathe par halki hairline — aankhon tak nahi */
 const hc=anatProject({x:0,y:164,z:-3,rx:23,ry:20.5,rz:22},w,h);
 ctx.save();ctx.globalAlpha=alpha;
 const g=ctx.createRadialGradient(hc.sx-hc.rx*0.35,hc.sy-hc.ry*0.5,4,hc.sx,hc.sy,hc.ry*1.15);
 g.addColorStop(0,"#4a3226");g.addColorStop(0.6,"#33231a");g.addColorStop(1,"#1f150f");
 ctx.beginPath();
 ctx.ellipse(hc.sx,hc.sy,hc.rx*1.03,hc.ry*1.03,0,Math.PI*0.96,Math.PI*2.04);
 if(front>0){
  ctx.quadraticCurveTo(hc.sx+hc.rx*0.55,hc.sy-hc.ry*0.42,hc.sx,hc.sy-hc.ry*0.52);
  ctx.quadraticCurveTo(hc.sx-hc.rx*0.55,hc.sy-hc.ry*0.42,hc.sx-hc.rx*1.03,hc.sy);
 }else{
  ctx.quadraticCurveTo(hc.sx,hc.sy+hc.ry*0.85,hc.sx-hc.rx*1.03,hc.sy);
 }
 ctx.closePath();ctx.fillStyle=g;ctx.fill();
 /* baal ki bareek rekhaayein — plastic cap jaisa na lage */
 ctx.save();ctx.clip();
 ctx.strokeStyle="rgba(214,164,116,.28)";ctx.lineWidth=Math.max(1,hc.rx*0.035);ctx.lineCap="round";
 for(let i=-4;i<=4;i++){
  ctx.beginPath();
  ctx.moveTo(hc.sx+i*hc.rx*0.16,hc.sy-hc.ry*0.94);
  ctx.quadraticCurveTo(hc.sx+i*hc.rx*0.22,hc.sy-hc.ry*0.55,
    hc.sx+i*hc.rx*0.25,hc.sy-hc.ry*0.18);
  ctx.stroke();
 }
 ctx.restore();
 if(front>0.25){ /* sideburns */
  ctx.fillStyle="#2b1d15";
  [-1,1].forEach(sd=>{
   const sb=anatProject({x:sd*19.5,y:151,z:10,rx:2.6,ry:7,rz:2},w,h);
   ctx.beginPath();ctx.ellipse(sb.sx,sb.sy,sb.rx,sb.ry,sd*0.12,0,7);ctx.fill();
  });
 }
 ctx.restore();
 if(front<0.22)return;
 const fa=alpha*anatClamp((front-0.22)/0.5,0,1);
 /* gaal ki halki golai aur jabde ki shadow */
 [-1,1].forEach(sd=>{
  const ch=anatProject({x:sd*12.5,y:143,z:19,rx:6.5,ry:4.6,rz:2},w,h);
  ctx.save();ctx.globalAlpha=fa*0.34;
  const cg=ctx.createRadialGradient(ch.sx,ch.sy,1,ch.sx,ch.sy,ch.rx);
  cg.addColorStop(0,"rgba(214,120,86,.75)");cg.addColorStop(1,"rgba(214,120,86,0)");
  ctx.fillStyle=cg;ctx.beginPath();ctx.ellipse(ch.sx,ch.sy,ch.rx,ch.ry,-0.25,0,7);ctx.fill();
  ctx.restore();
 });
 anatLine(ctx,w,h,[[-13,140,17],[-7,133.5,19],[0,132,20],[7,133.5,19],[13,140,17]],18,
  "rgba(122,66,38,.38)",1.5,fa*0.75);
 [-1,1].forEach(s=>{
  const e=anatProject({x:s*8.5,y:152,z:21.5,rx:3.7,ry:2.15,rz:2},w,h);
  ctx.save();ctx.globalAlpha=fa;
  ctx.beginPath();ctx.ellipse(e.sx,e.sy,e.rx,e.ry,0,0,7);ctx.fillStyle="#fffaf2";ctx.fill();
  const ig=ctx.createRadialGradient(e.sx-e.rx*0.14,e.sy-e.ry*0.2,0.5,e.sx,e.sy,e.rx*0.48);
  ig.addColorStop(0,"#8a5a2b");ig.addColorStop(0.65,"#4a2c14");ig.addColorStop(1,"#241207");
  ctx.beginPath();ctx.arc(e.sx,e.sy,Math.max(1.5,e.rx*0.43),0,7);ctx.fillStyle=ig;ctx.fill();
  ctx.beginPath();ctx.arc(e.sx,e.sy,Math.max(.8,e.rx*0.2),0,7);ctx.fillStyle="#111";ctx.fill();
  ctx.beginPath();ctx.arc(e.sx+e.rx*0.16,e.sy-e.ry*0.3,Math.max(.6,e.rx*0.12),0,7);ctx.fillStyle="#fff";ctx.fill();
  ctx.strokeStyle="rgba(70,40,25,.8)";ctx.lineWidth=Math.max(1.1,1.55*e.base);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(e.sx-e.rx,e.sy-e.ry*0.25);
  ctx.quadraticCurveTo(e.sx,e.sy-e.ry*1.3,e.sx+e.rx,e.sy-e.ry*0.25);ctx.stroke();
  ctx.strokeStyle="rgba(122,66,38,.35)";ctx.lineWidth=Math.max(.8,1.05*e.base);
  ctx.beginPath();ctx.moveTo(e.sx-e.rx*0.82,e.sy+e.ry*0.62);
  ctx.quadraticCurveTo(e.sx,e.sy+e.ry*1.08,e.sx+e.rx*0.82,e.sy+e.ry*0.62);ctx.stroke();
  const b=anatProject({x:s*8.5,y:158.5,z:21,rx:5.6,ry:1.6,rz:1},w,h);
  ctx.strokeStyle="rgba(51,35,26,.72)";ctx.lineWidth=Math.max(1,1.35*b.base);
  ctx.beginPath();ctx.moveTo(b.sx-b.rx,b.sy+b.ry*0.55);
  ctx.quadraticCurveTo(b.sx-b.rx*0.15,b.sy-b.ry*1.15,b.sx+b.rx,b.sy+b.ry*0.15);ctx.stroke();
  ctx.restore();
 });
 const np=anatProject({x:0,y:145,z:23,rx:3.4,ry:6.5,rz:2},w,h);
 ctx.save();ctx.globalAlpha=fa*0.9;
 ctx.beginPath();ctx.ellipse(np.sx,np.sy,np.rx,np.ry,0,0,7);
 const ng=ctx.createRadialGradient(np.sx-np.rx*0.3,np.sy-np.ry*0.4,1,np.sx,np.sy,np.ry);
 ng.addColorStop(0,"rgba(255,225,195,.55)");ng.addColorStop(1,"rgba(160,95,60,.35)");
 ctx.fillStyle=ng;ctx.fill();
 ctx.fillStyle="rgba(120,65,40,.65)";
 [-1,1].forEach(s=>{ctx.beginPath();ctx.ellipse(np.sx+s*np.rx*0.55,np.sy+np.ry*0.78,np.rx*0.24,np.ry*0.13,0,0,7);ctx.fill()});
 anatLine(ctx,w,h,[[0,154,21.5],[0,148,23],[0,144,22.5]],22,"rgba(255,226,196,.42)",1.5,fa*0.8);
 const mp=anatProject({x:0,y:136.5,z:20.5,rx:6.2,ry:2.15,rz:1.5},w,h);
 ctx.beginPath();
 ctx.moveTo(mp.sx-mp.rx,mp.sy);
 ctx.quadraticCurveTo(mp.sx-mp.rx*0.35,mp.sy-mp.ry*1.25,mp.sx,mp.sy-mp.ry*0.45);
 ctx.quadraticCurveTo(mp.sx+mp.rx*0.35,mp.sy-mp.ry*1.25,mp.sx+mp.rx,mp.sy);
 ctx.quadraticCurveTo(mp.sx,mp.sy+mp.ry*1.7,mp.sx-mp.rx,mp.sy);
 ctx.closePath();ctx.fillStyle="#b85c50";ctx.fill();
 ctx.strokeStyle="rgba(110,40,35,.8)";ctx.lineWidth=Math.max(1,1.4*mp.base);
 ctx.beginPath();ctx.moveTo(mp.sx-mp.rx,mp.sy);
 ctx.quadraticCurveTo(mp.sx,mp.sy+mp.ry*0.5,mp.sx+mp.rx,mp.sy);ctx.stroke();
 ctx.strokeStyle="rgba(255,205,190,.55)";ctx.lineWidth=Math.max(.8,1.1*mp.base);
 ctx.beginPath();ctx.moveTo(mp.sx-mp.rx*0.42,mp.sy+mp.ry*0.72);
 ctx.quadraticCurveTo(mp.sx,mp.sy+mp.ry*1.05,mp.sx+mp.rx*0.42,mp.sy+mp.ry*0.72);ctx.stroke();
 ctx.restore();
}
function anatDrawSkinDetail(ctx,w,h,alpha){
 if(alpha<=0.01)return;
 const front=Math.cos(ANAT.yaw),side=Math.sin(ANAT.yaw);
 /* fitted shorts: asal anatomy dummy jaisa saaf look, har angle par */
 ctx.save();ctx.globalAlpha=alpha;
 const shorts=[[-35,33,13],[35,33,13],[38,10,14],[33,-15,12],[9,-12,14],[0,-2,16],
  [-9,-12,14],[-33,-15,12],[-38,10,14]];
 const spr=anatPath(ctx,w,h,shorts,0,true);
 const sx0=Math.min(...spr.map(p=>p.sx)),sx1=Math.max(...spr.map(p=>p.sx));
 const sy0=Math.min(...spr.map(p=>p.sy)),sy1=Math.max(...spr.map(p=>p.sy));
 const sg=ctx.createLinearGradient(sx0,sy0,sx1,sy1);
 sg.addColorStop(0,"#4b7a99");sg.addColorStop(0.5,"#335d7d");sg.addColorStop(1,"#24465f");
 ctx.fillStyle=sg;ctx.fill();
 ctx.strokeStyle="rgba(186,230,253,.45)";ctx.lineWidth=1.4;ctx.stroke();
 ctx.clip();
 ctx.fillStyle="rgba(255,255,255,.10)";
 ctx.fillRect(sx0,sy0,(sx1-sx0)*0.34,sy1-sy0);
 ctx.restore();
 anatLine(ctx,w,h,[[-34,34,17],[0,36,20],[34,34,17]],17,"#0d2238",4.5,alpha*0.95);
 anatLine(ctx,w,h,[[-32,-19,15],[-20,-21,17],[-9,-17,17]],16,"rgba(186,230,253,.55)",1.7,alpha*0.8);
 anatLine(ctx,w,h,[[32,-19,15],[20,-21,17],[9,-17,17]],16,"rgba(186,230,253,.55)",1.7,alpha*0.8);
 if(Math.abs(front)<0.32)return;
 const a=alpha*anatClamp((Math.abs(front)-0.32)/0.45,0,1);
 const z=front>0?20:-20,shade="rgba(122,66,38,.42)",soft="rgba(255,226,196,.34)";
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
 const line=(pts,col,wd,al)=>anatLine(ctx,w,h,pts,z,col,wd,a*(al??0.75));
 if(front>0){
  [-1,1].forEach(sd=>{
   line([[sd*4,111,z],[sd*20,113,z-2],[sd*35,107,z-7]],shade,1.7,0.65);       /* clavicle */
   line([[sd*5,99,z],[sd*20,96,z-1],[sd*33,88,z-5]],shade,1.6,0.5);          /* chest contour */
   line([[sd*7,82,z],[sd*18,79,z-1],[sd*29,73,z-4]],soft,1.5,0.55);
   line([[sd*16,68,z-1],[sd*25,52,z-2],[sd*24,38,z-2]],shade,1.4,0.42);      /* oblique */
   line([[sd*50,58,9],[sd*55,50,10],[sd*53,42,10]],shade,1.5,0.5);            /* elbow */
   line([[sd*11,-66,13],[sd*19,-72,14],[sd*27,-66,12]],shade,1.6,0.55);       /* knee */
   line([[sd*12,-146,8],[sd*19,-150,9],[sd*26,-146,7]],shade,1.4,0.5);        /* ankle */
  });
  line([[0,104,z],[0,84,z]],shade,1.4,0.42);                                    /* sternum */
  line([[0,76,z],[0,40,z]],shade,1.3,0.38);                                     /* linea alba */
  [68,58,48].forEach(y=>line([[-13,y,z-1],[0,y-1.5,z],[13,y,z-1]],shade,1.2,0.34));
 }else{
  line([[0,116,z],[0,42,z]],shade,1.7,0.55);                                    /* spine */
  [-1,1].forEach(sd=>{
   line([[sd*8,104,z],[sd*25,100,z+2],[sd*30,82,z+4],[sd*15,76,z+2]],shade,1.6,0.5); /* shoulder blade */
   line([[sd*12,-88,-11],[sd*20,-104,-12],[sd*19,-124,-9]],shade,1.6,0.5);   /* calf */
   line([[sd*50,58,-8],[sd*55,50,-8],[sd*53,42,-7]],shade,1.5,0.45);
  });
 }
 ctx.restore();
}
function anatDrawMuscleDetail(ctx,w,h,alpha){
 if(alpha<=0.01)return;
 const front=Math.cos(ANAT.yaw),a=alpha*Math.abs(front);
 if(a<=0.02)return;
 ctx.save();ctx.lineCap="round";
 const fill=(pts,z,col,al)=>{
  ctx.globalAlpha=a*al;anatPath(ctx,w,h,pts,z,true);ctx.fillStyle=col;ctx.fill();
 };
 const line=(pts,z,wd)=>{
  ctx.globalAlpha=a*0.4;const pr=anatPath(ctx,w,h,pts,z,false);
  ctx.strokeStyle=front>0?"rgba(90,10,8,.8)":"rgba(70,8,6,.8)";
  ctx.lineWidth=Math.max(1,wd*pr[0].base);ctx.stroke();
 };
 if(front>0){
  [-1,1].forEach(s=>{
   fill([[s*3,102],[s*22,104],[s*36,96],[s*34,84],[s*16,80],[s*4,86]],19,"#d13a2a",0.85); /* pectoralis */
   fill([[s*38,104],[s*50,96],[s*52,80],[s*44,72],[s*37,86]],10,"#d13a2a",0.8);          /* deltoid */
   fill([[s*46,76],[s*54,66],[s*53,50],[s*46,52]],10,"#c22e1f",0.85);                    /* biceps */
   fill([[s*6,74],[s*15,74],[s*15,62],[s*6,62]],19,"#d13a2a",0.8);                       /* abs */
   fill([[s*6,60],[s*15,60],[s*15,48],[s*6,48]],19,"#d13a2a",0.8);
   fill([[s*6,46],[s*15,46],[s*14,34],[s*6,34]],18,"#c22e1f",0.8);
   fill([[s*8,-8],[s*24,-14],[s*22,-48],[s*14,-68],[s*7,-44]],14,"#d13a2a",0.75);        /* quadriceps */
   line([[s*24,66],[s*30,48],[s*27,34]],16,1.8);                                          /* obliques */
  });
  line([[0,76],[0,32]],20,1.8);
  /* chehre ki manspeshi par aankhein */
  [-1,1].forEach(s=>{
   const e=anatProject({x:s*8.5,y:152,z:21.5,rx:4.4,ry:2.8,rz:2},w,h);
   ctx.globalAlpha=a;ctx.beginPath();ctx.ellipse(e.sx,e.sy,e.rx,e.ry,0,0,7);
   ctx.fillStyle="#f3e2d3";ctx.fill();
   ctx.beginPath();ctx.arc(e.sx,e.sy,Math.max(1.1,e.rx*0.34),0,7);ctx.fillStyle="#2b1a10";ctx.fill();
  });
 }else{
  [-1,1].forEach(s=>{
   fill([[s*4,108],[s*30,100],[s*36,82],[s*16,74],[s*5,88]],-18,"#c22e1f",0.85);  /* trapezius */
   fill([[s*14,80],[s*36,74],[s*30,48],[s*12,44]],-17,"#d13a2a",0.8);             /* latissimus */
   fill([[s*6,26],[s*26,24],[s*28,2],[s*14,-8],[s*5,6]],-16,"#d13a2a",0.85);     /* gluteus */
   fill([[s*8,-16],[s*24,-22],[s*22,-56],[s*13,-70],[s*7,-42]],-13,"#c22e1f",0.8);/* hamstrings */
   fill([[s*12,-84],[s*26,-86],[s*24,-116],[s*17,-128],[s*12,-104]],-10,"#d13a2a",0.85); /* calf */
  });
  line([[0,112],[0,30]],-20,2);
 }
 ctx.restore();
}

/* ===== Textbook anatomical statue: pedestal + half cutaway =====
   Book ke chart/model jaisa: ek taraf skin, dusri taraf kata hua
   hissa jisme muscle aur andar ke organ label ke saath dikhte hain. */
function anatDrawPedestal(ctx,w,h){
 const foot=anatProject({x:0,y:-168,z:8,rx:58,ry:9,rz:22},w,h);
 const base=Math.min(w,h)/342*ANAT.zoom;
 const cx=foot.sx,topY=foot.sy+4*base;
 const rw=Math.max(54,foot.rx*1.28),rh=Math.max(10,foot.ry*1.25);
 const depth=Math.max(18,30*base);
 ctx.save();
 /* support rod behind legs, like a lab model stand */
 const rodTop=anatProject({x:34,y:-52,z:-26,rx:1,ry:1,rz:1},w,h);
 ctx.strokeStyle="#64748b";ctx.lineWidth=Math.max(3,5*base);ctx.lineCap="round";
 ctx.beginPath();ctx.moveTo(rodTop.sx,rodTop.sy);ctx.lineTo(cx+rw*0.55,topY+rh*0.4);ctx.stroke();
 /* oval wooden base */
 const g=ctx.createLinearGradient(cx-rw,topY,cx+rw,topY+depth);
 g.addColorStop(0,"#8a5a34");g.addColorStop(0.45,"#c08a4e");g.addColorStop(1,"#6f4423");
 ctx.fillStyle=g;
 ctx.beginPath();
 ctx.moveTo(cx-rw,topY);
 ctx.lineTo(cx-rw,topY+depth*0.55);
 ctx.ellipse(cx,topY+depth*0.55,rw,rh,0,Math.PI,0,true);
 ctx.lineTo(cx+rw,topY);
 ctx.ellipse(cx,topY,rw,rh,0,0,Math.PI,false);
 ctx.closePath();ctx.fill();
 ctx.strokeStyle="rgba(80,48,20,.55)";ctx.lineWidth=1.2;ctx.stroke();
 ctx.beginPath();ctx.ellipse(cx,topY,rw,rh,0,0,7);
 const tg=ctx.createRadialGradient(cx-rw*0.3,topY-rh*0.4,4,cx,topY,rw);
 tg.addColorStop(0,"#d9a866");tg.addColorStop(1,"#9a6838");
 ctx.fillStyle=tg;ctx.fill();ctx.stroke();
 /* brass name plate */
 const pw=Math.min(rw*1.45,190),ph=Math.max(17,23*base);
 const px=cx-pw/2,py=topY+depth*0.34;
 ctx.fillStyle="#f3d27a";ctx.strokeStyle="#9a741f";ctx.lineWidth=1;
 ctx.beginPath();ctx.roundRect(px,py,pw,ph,4);ctx.fill();ctx.stroke();
 ctx.fillStyle="#5c430c";ctx.font="800 "+Math.max(8,Math.min(11,10.5*base))+"px system-ui,sans-serif";
 ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.fillText("HUMAN ANATOMY",cx,py+ph/2+0.5);
 ctx.restore();
}
function anatDrawStatueCutaway(ctx,w,h,alpha,tt,sel){
 const front=Math.cos(ANAT.yaw);
 if(alpha<=0.01||front<0.28)return;
 const a=alpha*anatClamp((front-0.28)/0.45,0,1);
 /* Kata hua hissa: sir se pelvis tak, sharir ki dahini taraf
    (dekhne par dahine) — book model ki tarah. */
 const outline=[[0,181],[15,176],[21,160],[19,141],[30,122],[46,108],[55,88],
  [50,58],[43,30],[36,2],[24,-22],[0,-24]];
 const pr=outline.map(pt=>anatProject({x:pt[0],y:pt[1],z:18,rx:1,ry:1,rz:1},w,h));
 ctx.save();
 ctx.beginPath();
 pr.forEach((pt,i)=>i?ctx.lineTo(pt.sx,pt.sy):ctx.moveTo(pt.sx,pt.sy));
 ctx.closePath();
 /* cavity background */
 const xs=pr.map(pt=>pt.sx),ys=pr.map(pt=>pt.sy);
 const cg=ctx.createLinearGradient(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys));
 cg.addColorStop(0,"#7f1d1d");cg.addColorStop(0.55,"#991b1b");cg.addColorStop(1,"#5f1212");
 ctx.globalAlpha=a;ctx.fillStyle=cg;ctx.fill();
 ctx.clip();
 anatDrawMesh(ctx,w,h,a,{kind:"muscle",base:"#b42318",noStroke:true},0.985);
 anatDrawMuscleDetail(ctx,w,h,a);
 anatDrawOrgans(ctx,w,h,a,tt,sel,{labels:false});
 ctx.restore();
 /* cut edge: cream rim + centre seam, statue ke kate hisse jaisa */
 ctx.save();ctx.globalAlpha=a;ctx.lineJoin="round";ctx.lineCap="round";
 ctx.beginPath();
 pr.forEach((pt,i)=>i?ctx.lineTo(pt.sx,pt.sy):ctx.moveTo(pt.sx,pt.sy));
 ctx.closePath();
 ctx.strokeStyle="#f5e6c8";ctx.lineWidth=4;ctx.stroke();
 ctx.strokeStyle="rgba(120,72,30,.75)";ctx.lineWidth=1.3;ctx.stroke();
 const seam=[[0,181],[0,150],[0,112],[0,70],[0,30],[0,-24]]
  .map(pt=>anatProject({x:pt[0],y:pt[1],z:23,rx:1,ry:1,rz:1},w,h));
 ctx.beginPath();
 seam.forEach((pt,i)=>i?ctx.lineTo(pt.sx,pt.sy):ctx.moveTo(pt.sx,pt.sy));
 ctx.strokeStyle="rgba(255,244,214,.95)";ctx.lineWidth=2.2;ctx.stroke();
 ctx.restore();
 /* book-chart labels for the cut-open side */
 if(front>0.55){
  const labs=[["Brain",10,166],["Heart",14,80],["Stomach",27,48],["Intestines",14,8]];
  ctx.save();ctx.font="800 12px system-ui,sans-serif";
  labs.forEach(L2=>{
   const pt=anatProject({x:L2[1],y:L2[2],z:18,rx:1,ry:1,rz:1},w,h);
   const tw=ctx.measureText(L2[0]).width+16;
   const lx=Math.min(w-tw-54,pt.sx+42),ly=pt.sy-11;
   ctx.globalAlpha=a*0.95;
   ctx.strokeStyle="rgba(30,64,175,.75)";ctx.lineWidth=1.2;
   ctx.beginPath();ctx.moveTo(pt.sx,pt.sy);ctx.lineTo(lx,ly+11);ctx.stroke();
   ctx.beginPath();ctx.arc(pt.sx,pt.sy,2.5,0,7);ctx.fillStyle="#1e40af";ctx.fill();
   ctx.fillStyle="rgba(255,255,255,.94)";ctx.strokeStyle="rgba(30,64,175,.45)";
   ctx.beginPath();ctx.roundRect(lx,ly,tw,22,7);ctx.fill();ctx.stroke();
   ctx.fillStyle="#17365d";ctx.fillText(L2[0],lx+8,ly+15);
  });
  ctx.restore();
 }
}
let ANAT_BG=null,ANAT_BG_KEY="";
function anatDraw(t){
 const cv=root.querySelector("#anat-canvas");if(!cv||!ANAT)return;
 const dpr=Math.min(1.5,window.devicePixelRatio||1);
 const w=cv.clientWidth,h=cv.clientHeight;
 if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 const ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
 const key=w+"x"+h;
 if(ANAT_BG_KEY!==key){
  ANAT_BG=ctx.createRadialGradient(w/2,h*0.32,30,w/2,h*0.52,Math.max(w,h)*0.78);
  ANAT_BG.addColorStop(0,"#fbf7ee");ANAT_BG.addColorStop(0.55,"#e8eef4");ANAT_BG.addColorStop(1,"#cfdce8");
  ANAT_BG_KEY=key;
 }
 ctx.fillStyle=ANAT_BG;ctx.fillRect(0,0,w,h);
 const foot=anatProject({x:0,y:-168,z:6,rx:44,ry:8,rz:20},w,h);
 ctx.save();
 const sh=ctx.createRadialGradient(foot.sx,foot.sy+8,4,foot.sx,foot.sy+8,foot.rx*1.5);
 sh.addColorStop(0,"rgba(30,50,80,.34)");sh.addColorStop(1,"rgba(0,0,0,0)");
 ctx.fillStyle=sh;
 ctx.beginPath();ctx.ellipse(foot.sx,foot.sy+9,foot.rx*1.45,Math.max(7,foot.ry*1.5),0,0,7);ctx.fill();
 ctx.restore();
 const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const tt=reduced?0:t/1000;
 const L=ANAT.layer,sel=ANAT.sel;
 const skinA=anatClamp(1-L/0.85,0,1);
 const muscleA=anatClamp(L/0.85,0,1)*anatClamp(1-(L-1.15)/0.7,0,1);
 const organA=anatClamp((L-1.3)/0.6,0,1)*anatClamp(1-(L-2.3)/0.55,0,1);
 const boneA=anatClamp((L-2.35)/0.6,0,1);
 anatDrawPedestal(ctx,w,h);
 const ghostA=Math.max(organA,boneA)*0.09;
 if(ghostA>0.01)anatDrawMesh(ctx,w,h,ghostA,{kind:"skin",base:"#7fa8c4",noStroke:true,statue:true},1);
 if(muscleA>0.01){
  anatDrawMesh(ctx,w,h,muscleA,{kind:"muscle",base:"#b42318",noStroke:muscleA<0.92},0.985);
  anatDrawMuscleDetail(ctx,w,h,muscleA);
 }
 if(skinA>0.01){
  anatDrawMesh(ctx,w,h,skinA,{kind:"skin",base:"#e0aa7e",smooth:true,statue:true,noStroke:true},1+anatClamp(L,0,1)*0.035);
  anatDrawSkinDetail(ctx,w,h,skinA);
  anatDrawFace(ctx,w,h,skinA);
  if(Math.cos(ANAT.yaw)>0.4){
   const nv=anatProject({x:0,y:52,z:19.5,rx:2.2,ry:3,rz:1},w,h);
   ctx.save();ctx.globalAlpha=skinA*0.55;
   ctx.beginPath();ctx.ellipse(nv.sx,nv.sy,nv.rx,nv.ry,0,0,7);
   ctx.fillStyle="#a96f47";ctx.fill();ctx.restore();
  }
 }
 anatDrawStatueCutaway(ctx,w,h,skinA*anatClamp(1-L/0.75,0,1),tt,sel);
 anatDrawOrgans(ctx,w,h,organA,tt,sel);
 anatDrawBones(ctx,w,h,boneA,sel);
 ANAT.hits=[];
 ANAT_HIT_ZONES.forEach(z2=>{
  if(L<z2[6]||L>z2[7])return;
  const pr=anatProject({x:z2[1],y:z2[2],z:z2[3],rx:z2[4],ry:z2[5],rz:8},w,h);
  ANAT.hits.push({part:z2[0],sx:pr.sx,sy:pr.sy,rx:Math.max(13,pr.rx),ry:Math.max(13,pr.ry),
    depth:pr.depth+(z2[0]==="skin"||z2[0]==="muscles"?-30:0),area:pr.rx*pr.ry});
 });
 if(sel&&ANAT_INFO[sel]){
  const hs=ANAT.hits.filter(x=>x.part===sel).sort((a,b)=>b.depth-a.depth)[0];
  if(hs){
   const label=ANAT_INFO[sel].name;
   ctx.save();ctx.font="800 14px system-ui,sans-serif";
   let tw=ANAT_LABEL_W.get("sel:"+label);
   if(!tw){tw=ctx.measureText(label).width+22;ANAT_LABEL_W.set("sel:"+label,tw)}
   let lx=Math.min(w-tw-6,Math.max(6,hs.sx+hs.rx*0.55+10)),ly=Math.max(18,hs.sy-hs.ry*0.6);
   ctx.strokeStyle="#38bdf8";ctx.lineWidth=1.6;
   ctx.beginPath();ctx.moveTo(hs.sx,hs.sy);ctx.lineTo(lx+4,ly+8);ctx.stroke();
   ctx.fillStyle="rgba(8,47,73,.92)";
   ctx.beginPath();ctx.roundRect(lx,ly-8,tw,28,9);ctx.fill();ctx.stroke();
   ctx.fillStyle="#e0f2fe";ctx.fillText(label,lx+11,ly+11);
   ctx.restore();
  }
 }
 ANAT.lastDraw=t;ANAT.dirty=false;
}
/* --- animation scheduler: sirf jab zaroorat ho tab draw (phone smooth) --- */
function anatSchedule(){
 if(!ANAT||ANAT.rafOn)return;
 ANAT.rafOn=true;
 ANAT_RAF=requestAnimationFrame(anatFrame);
}
function anatFrame(t){
 if(!ANAT){return}
 ANAT.rafOn=false;
 const cv=root.querySelector("#anat-canvas");
 if(!cv)return;
 const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const dt=Math.min(100,Math.max(1,t-(ANAT.lastT||t)));ANAT.lastT=t;
 let moving=false;
 if(ANAT.auto&&!reduced){ANAT.yaw+=dt*0.00045;moving=true}
 if(ANAT.yawT!==null&&ANAT.yawT!==undefined){
  let d=ANAT.yawT-ANAT.yaw;
  d=Math.atan2(Math.sin(d),Math.cos(d));
  ANAT.yaw+=d*Math.min(1,dt/140);
  ANAT.pitch+=(ANAT.pitchT-ANAT.pitch)*Math.min(1,dt/140);
  if(Math.abs(d)<0.004&&Math.abs(ANAT.pitchT-ANAT.pitch)<0.004){ANAT.yaw=ANAT.yawT;ANAT.pitch=ANAT.pitchT;ANAT.yawT=null}
  else moving=true;
 }
 if(!ANAT.dragging&&(Math.abs(ANAT.velYaw)>0.00004||Math.abs(ANAT.velPitch)>0.00004)){
  ANAT.yaw+=ANAT.velYaw*dt;
  ANAT.pitch=anatClamp(ANAT.pitch+ANAT.velPitch*dt,-1.15,1.15);
  const decay=Math.pow(0.94,dt/16.7);
  ANAT.velYaw*=decay;ANAT.velPitch*=decay;
  moving=true;
 }
 const lDiff=ANAT.layerT-ANAT.layer;
 if(Math.abs(lDiff)>0.002){ANAT.layer+=lDiff*Math.min(1,dt/110);moving=true}
 else ANAT.layer=ANAT.layerT;
 const zDiff=ANAT.zoomT-ANAT.zoom;
 if(Math.abs(zDiff)>0.002){ANAT.zoom+=zDiff*Math.min(1,dt/130);moving=true}
 else ANAT.zoom=ANAT.zoomT;
 /* organ layer par dil/lungs ki halki movement — 30fps kaafi hai.
    Canvas screen se bahar ho to animation roko (phone slow/battery) —
    scroll par wapas aane se anatBindCanvas ka scroll listener phir chala dega */
 const organLive=!reduced&&ANAT.layer>1.3&&ANAT.layer<2.7;
 const rect=cv.getBoundingClientRect();
 const onScreen=rect.bottom>0&&rect.top<window.innerHeight;
 if(moving||ANAT.dirty||(organLive&&onScreen&&t-ANAT.lastDraw>=33))anatDraw(t);
 if(moving||(organLive&&onScreen))anatSchedule();
}
function anatStop(){
 cancelAnimationFrame(ANAT_RAF);cancelAnimationFrame(ANAT_ORG_RAF);
 if(ANAT)ANAT.rafOn=false;
 anatSuspendAudio();
}

/* ===== Organ sound: pehle tap ke baad hi shuru (browser autoplay rule) ===== */
let ANAT_AUDIO=null,ANAT_AUDIO_GAIN=null,ANAT_NOISE_BUF=null;
function anatInitAudio(){
 if(!ANAT||ANAT.soundOn===false)return false;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return false;
  if(!ANAT_AUDIO){
   ANAT_AUDIO=new AC();
   ANAT_AUDIO_GAIN=ANAT_AUDIO.createGain();
   ANAT_AUDIO_GAIN.gain.value=0.16;
   ANAT_AUDIO_GAIN.connect(ANAT_AUDIO.destination);
  }
  if(ANAT_AUDIO.state==="suspended")ANAT_AUDIO.resume();
  return true;
 }catch(e){return false}
}
function anatSuspendAudio(){
 try{if(ANAT_AUDIO&&ANAT_AUDIO.state==="running")ANAT_AUDIO.suspend()}catch(e){}
}
function anatTone(freq,dur,type,vol,delay,slideTo){
 if(!ANAT_AUDIO||ANAT_AUDIO.state!=="running")return;
 const t0=ANAT_AUDIO.currentTime+(delay||0);
 const osc=ANAT_AUDIO.createOscillator(),g=ANAT_AUDIO.createGain();
 osc.type=type||"sine";osc.frequency.setValueAtTime(freq,t0);
 if(slideTo)osc.frequency.exponentialRampToValueAtTime(Math.max(30,slideTo),t0+dur);
 g.gain.setValueAtTime(0.0001,t0);
 g.gain.exponentialRampToValueAtTime(vol||0.2,t0+0.012);
 g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
 osc.connect(g);g.connect(ANAT_AUDIO_GAIN);
 osc.start(t0);osc.stop(t0+dur+0.03);
}
function anatNoise(dur,vol,filterFreq,delay,filterType){
 if(!ANAT_AUDIO||ANAT_AUDIO.state!=="running")return;
 if(!ANAT_NOISE_BUF){
  ANAT_NOISE_BUF=ANAT_AUDIO.createBuffer(1,ANAT_AUDIO.sampleRate,ANAT_AUDIO.sampleRate);
  const d=ANAT_NOISE_BUF.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 }
 const t0=ANAT_AUDIO.currentTime+(delay||0);
 const src=ANAT_AUDIO.createBufferSource();src.buffer=ANAT_NOISE_BUF;src.loop=true;
 const f=ANAT_AUDIO.createBiquadFilter();f.type=filterType||"bandpass";
 f.frequency.value=filterFreq||600;f.Q.value=0.8;
 const g=ANAT_AUDIO.createGain();
 g.gain.setValueAtTime(0.0001,t0);
 g.gain.exponentialRampToValueAtTime(vol||0.1,t0+Math.min(0.18,dur*0.35));
 g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
 src.connect(f);f.connect(g);g.connect(ANAT_AUDIO_GAIN);
 src.start(t0);src.stop(t0+dur+0.03);
}
function anatMaybeOrganSound(id,tt){
 if(!ANAT||ANAT.soundOn===false||ANAT.organPaused||!ANAT_AUDIO||ANAT_AUDIO.state!=="running")return;
 const period={heart:0.833,vessels:0.833,lungs:3.7,brain:1.25,eyes:2.4,liver:2.8,
  stomach:2.2,kidneys:1.1,intestines:2.6,muscles:2.62,skin:2.8,bones:3}[id]||2;
 const cycle=Math.floor(tt/period),key=id+":"+cycle;
 if(ANAT.lastSoundKey===key)return;
 ANAT.lastSoundKey=key;
 if(id==="heart"){
  anatTone(880,0.1,"sine",0.55,0);              /* monitor beep, har dhadkan par */
  anatTone(1320,0.06,"sine",0.16,0);
  anatTone(68,0.14,"sine",0.34,0,48);           /* halki dhadkan ki thap */
 }else if(id==="lungs"){
  if(cycle%2===0)anatNoise(1.15,0.13,720,0,"bandpass");       /* saans andar */
  else anatNoise(1.15,0.1,480,0,"bandpass");                  /* saans bahar */
 }else if(id==="brain"){
  anatTone(660,0.055,"sine",0.07,0);anatTone(990,0.045,"sine",0.045,0.09);
 }else if(id==="eyes"){
  anatTone(1250,0.035,"sine",0.045,0,900);
 }else if(id==="liver"){
  anatTone(240,0.2,"sine",0.07,0,430);
 }else if(id==="stomach"){
  anatTone(98,0.38,"sine",0.15,0,62);anatNoise(0.32,0.045,240,0.03,"lowpass");
 }else if(id==="kidneys"){
  anatTone(980,0.13,"sine",0.11,0,610);                       /* urine ki boond */
 }else if(id==="intestines"){
  anatTone(82,0.42,"sine",0.12,0,124);anatNoise(0.3,0.04,210,0.04,"lowpass");
 }else if(id==="vessels"){
  anatNoise(0.3,0.1,460,0,"bandpass");anatTone(72,0.13,"sine",0.2,0,52);
 }else if(id==="muscles"){
  anatTone(76,0.17,"sine",0.2,0,54);
 }else if(id==="skin"){
  anatTone(740,0.11,"sine",0.055,0,980);
 }else if(id==="bones"){
  anatTone(520,0.2,"sine",0.065,0);anatTone(780,0.14,"sine",0.035,0.05);
 }
}
function anatLayerName(L){return ["1 · Skin","2 · Muscle","3 · Internal Organs","4 · Bones"][Math.round(L)]}
const ANAT_LIVE={
 brain:"Live function: nerve signals arrive, the brain processes them and sends commands back.",
 eyes:"Live function: light is focused by the lens onto the retina; signals travel to the brain.",
 heart:"Live function: the heart pumps — low-oxygen blood in, oxygen-rich blood out. Listen for the beep on every beat.",
 lungs:"Live function: breathing — air moves in, oxygen enters blood, carbon dioxide leaves. Listen to the breath sound.",
 liver:"Live function: nutrient-rich blood is processed, bile is made and toxins are removed.",
 stomach:"Live function: food is churned with acid and pepsin into chyme.",
 kidneys:"Live function: blood is filtered; useful substances return, urine drops to the bladder.",
 intestines:"Live function: peristalsis pushes food; villi absorb nutrients into blood.",
 vessels:"Live function: arteries deliver oxygen, capillaries exchange, veins return blood.",
 muscles:"Live function: actin and myosin slide — the sarcomere shortens and muscle contracts.",
 skin:"Live function: sweat cools the body, receptors sense touch, sunlight makes vitamin D.",
 bones:"Live function: marrow makes blood cells; bone stores and releases calcium."
};
function anatDetailHTML(id){
 const info=ANAT_INFO[id];if(!info)return "";
 return `<div class="card anat-detail" id="anat-detail">
  <div class="anat-detail-head">
    <span class="lab-card-icon big" aria-hidden="true">${id==="heart"?"❤️":id==="brain"?"🧠":id==="lungs"?"🫁":id==="eyes"?"👁️":id==="bones"?"🦴":id==="skin"?"🧍":id==="muscles"?"💪":id==="vessels"?"🩸":"🔍"}</span>
    <div><span class="choice-tag">${esc(info.system)}</span><h3>${esc(info.name)} — Working Live</h3></div>
    <button type="button" class="btn ghost small" data-lab="anat-organ-pause" id="anat-organ-pause">${ANAT&&ANAT.organPaused?"▶ Play":"⏸ Pause"}</button>
    <button type="button" class="btn ${ANAT&&ANAT.soundOn!==false?"primary":"ghost"} small" data-lab="anat-sound" id="anat-sound" aria-pressed="${ANAT&&ANAT.soundOn!==false}">${ANAT&&ANAT.soundOn!==false?"🔊 Sound On":"🔇 Sound Off"}</button>
    <button type="button" class="btn ghost small" data-lab="anat-close">✕ Close</button>
  </div>
  <div class="anat-organ-stage">
    <canvas id="anat-organ-canvas" aria-label="${esc(info.name)} working animation"></canvas>
    <p class="anat-organ-caption">${esc(ANAT_LIVE[id]||"")}</p>
  </div>
  <div class="anat-inside">
   <div>
     <h4 class="anat-inside-title">🔬 Inside the ${esc(info.name)}</h4>
     <ol class="anat-inside-list">${info.inside.map(p=>`<li><strong>${esc(p[0])}</strong> — ${esc(p[1])}</li>`).join("")}</ol>
   </div>
   <div>
     <h4 class="anat-inside-title">🎯 Function</h4><p class="anat-inside-p">${esc(info.fn)}</p>
   </div>
  </div>
  <h4>⚙️ How it works — step by step</h4>
  <ol class="anat-how">${info.how.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>
  <p class="anat-fact">📌 ${esc(info.fact)}</p>
 </div>`;
}
/* ===== Organ apna kaam karta hua — alag bada live view ===== */
function orgLabel(ctx,text,x,y,color,align){
 ctx.save();ctx.font="800 13px system-ui,sans-serif";ctx.textAlign=align||"center";
 const tw=ctx.measureText(text).width+18;
 const lx=align==="left"?x:align==="right"?x-tw:x-tw/2;
 ctx.fillStyle="rgba(8,47,73,.9)";
 ctx.beginPath();ctx.roundRect(lx,y-12,tw,24,8);ctx.fill();
 ctx.strokeStyle="rgba(125,211,252,.55)";ctx.lineWidth=1;ctx.stroke();
 ctx.fillStyle=color||"#e0f2fe";ctx.fillText(text,lx+tw/2,y+4.5);
 ctx.restore();
}
function orgArrow(ctx,x1,y1,x2,y2,color,width){
 ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=width||3;ctx.lineCap="round";
 ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
 const a=Math.atan2(y2-y1,x2-x1);
 ctx.beginPath();ctx.moveTo(x2,y2);
 ctx.lineTo(x2-9*Math.cos(a-0.45),y2-9*Math.sin(a-0.45));
 ctx.lineTo(x2-9*Math.cos(a+0.45),y2-9*Math.sin(a+0.45));
 ctx.closePath();ctx.fill();ctx.restore();
}
function orgFlow(ctx,pts,t,color,n,r,speed){
 /* pts ke raaste par behte hue kan (blood/air/food) */
 const segs=[];let total=0;
 for(let i=0;i<pts.length-1;i++){
  const d=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);
  segs.push(d);total+=d;
 }
 ctx.save();ctx.fillStyle=color;
 for(let k=0;k<n;k++){
  let dist=((t*(speed||60)+k*total/n)%total+total)%total;
  let i=0;while(i<segs.length-1&&dist>segs[i]){dist-=segs[i];i++}
  const f=segs[i]?dist/segs[i]:0;
  const x=pts[i][0]+(pts[i+1][0]-pts[i][0])*f;
  const y=pts[i][1]+(pts[i+1][1]-pts[i][1])*f;
  ctx.beginPath();ctx.arc(x,y,r||3.4,0,7);ctx.fill();
 }
 ctx.restore();
}
function orgBlob(ctx,pts,color){
 ctx.save();
 ctx.beginPath();
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 let m=mid(pts[pts.length-1],pts[0]);ctx.moveTo(m[0],m[1]);
 for(let i=0;i<pts.length;i++){
  const p=pts[i],n=pts[(i+1)%pts.length],mm=mid(p,n);
  ctx.quadraticCurveTo(p[0],p[1],mm[0],mm[1]);
 }
 ctx.closePath();
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const g=ctx.createRadialGradient(x0+(x1-x0)*0.36,y0+(y1-y0)*0.3,6,(x0+x1)/2,(y0+y1)/2,Math.max(x1-x0,y1-y0)*0.72);
 g.addColorStop(0,anatShade(color,48));g.addColorStop(0.55,color);g.addColorStop(1,anatShade(color,-54));
 ctx.fillStyle=g;ctx.fill();
 ctx.strokeStyle=anatShade(color,-74);ctx.lineWidth=2;ctx.stroke();
 ctx.clip();
 ctx.beginPath();
 ctx.ellipse(x0+(x1-x0)*0.34,y0+(y1-y0)*0.27,Math.max(5,(x1-x0)*0.2),Math.max(4,(y1-y0)*0.12),-0.5,0,7);
 ctx.fillStyle="rgba(255,255,255,.26)";ctx.fill();
 ctx.restore();
}
function orgTube(ctx,pts,color,width){
 ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";
 ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
 ctx.strokeStyle="rgba(255,255,255,.32)";ctx.lineWidth=Math.max(2,width*0.3);ctx.stroke();
 ctx.restore();
}
function anatDrawOrganFunction(t){
 const cv=root.querySelector("#anat-organ-canvas");
 if(!cv||!ANAT||!ANAT.detail)return;
 const id=ANAT.detail;
 const dpr=Math.min(1.5,window.devicePixelRatio||1);
 const w=cv.clientWidth,h=cv.clientHeight;
 if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 const ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
 const bg=ctx.createRadialGradient(w/2,h*0.36,20,w/2,h*0.55,Math.max(w,h)*0.8);
 bg.addColorStop(0,"#1d3d63");bg.addColorStop(1,"#081426");
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const tt=reduced||ANAT.organPaused?1.2:t/1000;
 const s=Math.min(w/360,h/280);
 ctx.translate(w/2-180*s,h/2-140*s);ctx.scale(s,s);
 const P=Math.PI;
 if(id==="heart"){
  const beatPhase=((tt*1.2)%1+1)%1,beat=1+0.09*Math.exp(-Math.pow(beatPhase-0.07,2)/0.0035)+0.04*Math.exp(-Math.pow(beatPhase-0.28,2)/0.006);
  orgTube(ctx,[[150,86],[146,44],[150,16]],"#2563eb",17);            /* vena cava */
  orgTube(ctx,[[196,80],[198,40],[214,18]],"#7c3aed",15);            /* pulmonary artery */
  orgTube(ctx,[[176,84],[172,42],[182,20],[206,16]],"#e01e26",16);   /* aorta arch */
  ctx.save();ctx.translate(178,152);ctx.scale(beat,beat);ctx.translate(-178,-152);
  orgBlob(ctx,[[128,96],[162,80],[204,86],[228,116],[220,168],[188,214],[162,232],[136,196],[122,140]],"#d90429");
  orgBlob(ctx,[[130,98],[160,86],[188,92],[184,122],[150,126],[132,116]],"#e5383b");
  ctx.strokeStyle="rgba(110,5,25,.65)";ctx.lineWidth=3;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(176,104);ctx.quadraticCurveTo(182,156,170,216);ctx.stroke();
  ctx.beginPath();ctx.moveTo(132,128);ctx.quadraticCurveTo(168,140,214,124);ctx.stroke();
  /* coronary vessels — dil ki apni khoon ki naliyaan */
  ctx.strokeStyle="rgba(255,120,120,.75)";ctx.lineWidth=2.2;
  ctx.beginPath();ctx.moveTo(150,104);ctx.quadraticCurveTo(142,140,154,178);ctx.stroke();
  ctx.beginPath();ctx.moveTo(204,102);ctx.quadraticCurveTo(216,138,202,176);ctx.stroke();
  ctx.beginPath();ctx.moveTo(154,150);ctx.quadraticCurveTo(176,158,198,148);ctx.stroke();
  ctx.restore();
  orgFlow(ctx,[[150,14],[148,52],[150,92],[146,128]],tt,"#93c5fd",5,4,70);
  orgFlow(ctx,[[196,118],[200,80],[204,44],[214,18]],tt,"#c4b5fd",4,3.6,70);
  orgFlow(ctx,[[188,116],[180,78],[182,44],[198,22],[222,16]],tt,"#fca5a5",5,4,80);
  orgLabel(ctx,"Low-oxygen blood in",92,34,"#bfdbfe");
  orgLabel(ctx,"Oxygen-rich blood out",268,34,"#fecaca");
  /* ECG monitor: grid + scrolling trace, beep ke saath sync */
  ctx.save();
  ctx.fillStyle="rgba(2,24,18,.72)";ctx.beginPath();ctx.roundRect(14,224,332,50,10);ctx.fill();
  ctx.strokeStyle="rgba(74,222,128,.16)";ctx.lineWidth=1;
  for(let gx=34;gx<346;gx+=20){ctx.beginPath();ctx.moveTo(gx,228);ctx.lineTo(gx,270);ctx.stroke()}
  for(let gy=238;gy<274;gy+=12){ctx.beginPath();ctx.moveTo(18,gy);ctx.lineTo(342,gy);ctx.stroke()}
  ctx.strokeStyle="#4ade80";ctx.lineWidth=3;ctx.lineJoin="round";ctx.lineCap="round";
  ctx.shadowColor="rgba(74,222,128,.75)";ctx.shadowBlur=7;ctx.beginPath();
  for(let x=0;x<=320;x+=3){
   const ph=((tt*1.2-(320-x)/230)%1+1)%1;
   let y=256;
   if(ph>0.0&&ph<0.045)y-=6*Math.sin(ph/0.045*P);                 /* P wave */
   else if(ph>=0.055&&ph<0.07)y+=5;                               /* Q */
   else if(ph>=0.07&&ph<0.1)y-=30*Math.sin((ph-0.07)/0.03*P);      /* R spike = beep */
   else if(ph>=0.1&&ph<0.13)y+=9;                                 /* S */
   else if(ph>0.24&&ph<0.4)y-=9*Math.sin((ph-0.24)/0.16*P);       /* T wave */
   x===0?ctx.moveTo(20+x,y):ctx.lineTo(20+x,y);
  }
  ctx.stroke();ctx.shadowBlur=0;ctx.restore();
  const beepFlash=beatPhase<0.16&&!ANAT.organPaused;
  ctx.save();
  ctx.beginPath();ctx.arc(306,214,beepFlash?9:6.5,0,7);
  ctx.fillStyle=beepFlash?"#4ade80":"rgba(74,222,128,.35)";ctx.fill();
  if(beepFlash){ctx.strokeStyle="rgba(74,222,128,.55)";ctx.lineWidth=3;
   ctx.beginPath();ctx.arc(306,214,14,0,7);ctx.stroke()}
  ctx.restore();
  orgLabel(ctx,"♥ 72 BPM · BEEP",246,214,"#bbf7d0");
 }
 else if(id==="lungs"){
  const br=0.5+0.5*Math.sin(tt*1.7),sc=0.94+0.09*br;
  orgTube(ctx,[[180,14],[180,74]],"#e8c39a",17);
  ctx.save();ctx.strokeStyle="rgba(146,90,40,.65)";ctx.lineWidth=2.4;
  for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(172,26+i*11);ctx.lineTo(188,26+i*11);ctx.stroke()}
  ctx.restore();
  orgTube(ctx,[[180,74],[140,102],[118,128]],"#e8c39a",11);
  orgTube(ctx,[[180,74],[220,102],[242,128]],"#e8c39a",11);
  [-1,1].forEach(sd=>{
   const cx=180+sd*72;
   ctx.save();ctx.translate(cx,158);ctx.scale(sc,0.96+0.07*br);ctx.translate(-cx,-158);
   orgBlob(ctx,[[cx-sd*34,104],[cx-sd*6,92],[cx+sd*34,102],[cx+sd*46,142],[cx+sd*40,196],[cx+sd*12,218],[cx-sd*26,214],[cx-sd*40,178],[cx-sd*38,132]],
     sd<0?"#f26d7d":"#e85d70");
   ctx.strokeStyle="rgba(130,25,40,.5)";ctx.lineWidth=2.4;ctx.lineCap="round";
   ctx.beginPath();ctx.moveTo(cx+sd*42,150);ctx.quadraticCurveTo(cx,160,cx-sd*36,152);ctx.stroke();
   if(sd<0){ctx.beginPath();ctx.moveTo(cx+sd*42,182);ctx.quadraticCurveTo(cx,190,cx-sd*34,184);ctx.stroke()}
   ctx.restore();
  });
  /* diaphragm */
  ctx.save();ctx.strokeStyle="#c25e33";ctx.lineWidth=9;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(66,226);
  ctx.quadraticCurveTo(180,226-(br*16),294,226);ctx.stroke();ctx.restore();
  const inhale=Math.cos(tt*1.7)>0;
  orgFlow(ctx,[[180,12],[180,72],[142,102],[122,132]],tt,inhale?"#7dd3fc":"#cbd5e1",6,3.6,inhale?85:-85);
  orgFlow(ctx,[[180,12],[180,72],[218,102],[238,132]],tt,inhale?"#7dd3fc":"#cbd5e1",6,3.6,inhale?85:-85);
  orgLabel(ctx,inhale?"O₂ in — inhaling":"CO₂ out — exhaling",180,34,inhale?"#bae6fd":"#e2e8f0");
  orgLabel(ctx,"Diaphragm",180,252,"#fed7aa");
  orgLabel(ctx,"Alveoli: gas exchange",180,128,"#ffe4e6");
 }
 else if(id==="brain"){
  orgBlob(ctx,[[92,120],[96,66],[140,34],[182,40],[182,150],[140,162],[104,150]],"#e8a2b4");
  orgBlob(ctx,[[268,120],[264,66],[220,34],[182,40],[182,150],[224,162],[256,150]],"#efaebe");
  orgBlob(ctx,[[140,168],[180,156],[222,168],[214,192],[180,198],[146,192]],"#d98aa5");
  ctx.save();ctx.strokeStyle="rgba(160,70,100,.75)";ctx.lineWidth=3;ctx.lineCap="round";
  [[[112,84],[140,72],[118,108]],[[132,52],[156,72],[138,98]],[[248,84],[220,72],[242,108]],
   [[228,52],[204,72],[222,98]],[[108,130],[138,126],[116,146]],[[252,130],[222,126],[244,146]]]
   .forEach(c=>{ctx.beginPath();ctx.moveTo(c[0][0],c[0][1]);
     ctx.quadraticCurveTo(c[1][0],c[1][1],c[2][0],c[2][1]);ctx.stroke()});
  ctx.restore();
  orgTube(ctx,[[180,196],[180,262]],"#f2d38a",13);
  orgFlow(ctx,[[52,232],[110,196],[150,150],[168,96]],tt,"#7dd3fc",6,4,95);
  orgFlow(ctx,[[196,96],[216,150],[252,196],[308,232]],tt,"#fca5a5",6,4,95);
  orgFlow(ctx,[[180,198],[180,262]],tt,"#fde68a",5,3.4,80);
  orgLabel(ctx,"Sensory signals in",86,252,"#bae6fd");
  orgLabel(ctx,"Motor commands out",276,252,"#fecaca");
  orgLabel(ctx,"Cerebrum",180,26,"#ffe4e6");
  orgLabel(ctx,"Cerebellum",180,216,"#ffe4e6");
 }
 else if(id==="eyes"){
  /* object + light rays */
  ctx.save();ctx.fillStyle="#fde68a";
  ctx.beginPath();ctx.arc(38,96,13,0,7);ctx.fill();
  ctx.strokeStyle="#f59e0b";ctx.lineWidth=3;ctx.lineCap="round";
  for(let i=0;i<8;i++){const a=i/8*P*2;
   ctx.beginPath();ctx.moveTo(38+Math.cos(a)*18,96+Math.sin(a)*18);
   ctx.lineTo(38+Math.cos(a)*26,96+Math.sin(a)*26);ctx.stroke()}
  ctx.restore();
  /* eyeball cross-section */
  ctx.save();
  ctx.beginPath();ctx.arc(190,140,86,0,7);ctx.fillStyle="#f8fafc";ctx.fill();
  ctx.strokeStyle="#94a3b8";ctx.lineWidth=3;ctx.stroke();
  ctx.beginPath();ctx.arc(190,140,80,-0.9,0.9);ctx.strokeStyle="#f26d7d";ctx.lineWidth=9;ctx.stroke();
  ctx.beginPath();ctx.ellipse(118,140,17,42,0,0,7);ctx.fillStyle="#bae6fd";ctx.fill();
  ctx.strokeStyle="#0284c7";ctx.lineWidth=2.4;ctx.stroke();
  ctx.beginPath();ctx.ellipse(140,140,13,30,0,0,7);ctx.fillStyle="#fde68a";ctx.fill();
  ctx.strokeStyle="#d97706";ctx.stroke();
  ctx.beginPath();ctx.arc(140,140,10,0,7);ctx.fillStyle="#111827";ctx.fill();
  ctx.restore();
  orgArrow(ctx,58,84,132,128,"#f59e0b",3);
  orgArrow(ctx,58,140,132,140,"#f59e0b",3);
  orgArrow(ctx,58,196,132,152,"#f59e0b",3);
  orgArrow(ctx,150,132,258,178,"rgba(245,158,11,.75)",2.6);
  orgArrow(ctx,150,148,258,102,"rgba(245,158,11,.75)",2.6);
  orgTube(ctx,[[272,140],[322,140]],"#f2d38a",12);
  orgFlow(ctx,[[272,140],[326,140]],tt,"#fde68a",5,3.6,75);
  orgLabel(ctx,"Lens focuses light",140,66,"#fde68a");
  orgLabel(ctx,"Retina",252,226,"#fecaca");
  orgLabel(ctx,"Optic nerve → brain",292,112,"#fef3c7");
 }
 else if(id==="liver"){
  orgBlob(ctx,[[52,92],[110,58],[226,56],[300,84],[292,140],[214,168],[96,166],[56,132]],"#8a3b12");
  ctx.save();ctx.strokeStyle="rgba(60,25,5,.6)";ctx.lineWidth=3;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(196,60);ctx.quadraticCurveTo(192,112,196,164);ctx.stroke();ctx.restore();
  orgBlob(ctx,[[196,158],[224,156],[228,190],[210,208],[194,190]],"#2e9e4f");
  orgTube(ctx,[[96,238],[120,196],[140,168]],"#7c3aed",16);
  orgTube(ctx,[[252,160],[268,112],[282,66]],"#2563eb",15);
  orgTube(ctx,[[216,206],[238,232],[262,244]],"#2e9e4f",10);
  orgFlow(ctx,[[96,240],[120,198],[142,170],[168,140]],tt,"#c4b5fd",6,4,70);
  orgFlow(ctx,[[240,140],[260,104],[278,64]],tt,"#93c5fd",5,3.8,75);
  orgFlow(ctx,[[210,204],[236,230],[262,244]],tt,"#86efac",4,3.6,55);
  orgLabel(ctx,"Food-rich blood in",104,258,"#ddd6fe");
  orgLabel(ctx,"Clean blood out",272,44,"#bfdbfe");
  orgLabel(ctx,"Bile → intestine",272,262,"#bbf7d0");
  orgLabel(ctx,"Gall bladder",210,230,"#bbf7d0");
  orgLabel(ctx,"Detox + storage",150,104,"#fed7aa");
 }
 else if(id==="stomach"){
  orgTube(ctx,[[150,14],[154,66]],"#f2a0b5",20);
  const churn=1+0.035*Math.sin(tt*3.2);
  ctx.save();ctx.translate(182,150);ctx.scale(churn,1);ctx.translate(-182,-150);
  orgBlob(ctx,[[138,66],[196,58],[240,86],[244,146],[216,202],[162,222],[122,196],[128,140],[118,96]],"#f97316");
  ctx.restore();
  ctx.save();ctx.strokeStyle="rgba(150,60,10,.55)";ctx.lineWidth=3.4;ctx.lineCap="round";
  for(let i=0;i<3;i++){
   ctx.beginPath();
   ctx.arc(182,148,34+i*22,tt*1.4+i*2.1,tt*1.4+i*2.1+2.4);ctx.stroke();
  }
  ctx.restore();
  orgFlow(ctx,[[150,12],[154,58],[166,92]],tt,"#fde68a",5,5,60);
  for(let i=0;i<7;i++){
   const a=tt*1.4+i*0.9;
   ctx.save();ctx.fillStyle="#fde68a";
   ctx.beginPath();ctx.arc(182+Math.cos(a)*46,150+Math.sin(a)*40,5.5,0,7);ctx.fill();ctx.restore();
  }
  orgTube(ctx,[[222,208],[262,230],[306,234]],"#f2a0b5",17);
  orgFlow(ctx,[[216,206],[260,230],[308,234]],tt,"#fdba74",5,4.2,55);
  orgLabel(ctx,"Food in",150,34,"#fde68a");
  orgLabel(ctx,"HCl + pepsin churn",182,112,"#ffedd5");
  orgLabel(ctx,"Chyme out → intestine",262,262,"#fed7aa");
 }
 else if(id==="kidneys"){
  orgTube(ctx,[[118,20],[128,84],[140,128]],"#e01e26",16);
  orgTube(ctx,[[238,20],[230,84],[220,128]],"#2563eb",16);
  orgBlob(ctx,[[140,52],[214,40],[252,86],[246,166],[206,214],[150,208],[122,150],[124,92]],"#93335f");
  orgBlob(ctx,[[152,72],[206,64],[230,100],[224,156],[196,190],[160,184],[142,140],[144,100]],"#b04a78");
  ctx.save();ctx.fillStyle="#e9a13b";
  [[168,92],[196,86],[214,112],[206,148],[182,168],[160,142]].forEach(p=>{
   ctx.beginPath();ctx.moveTo(p[0]-15,p[1]-20);ctx.lineTo(p[0]+15,p[1]-20);ctx.lineTo(p[0],p[1]+18);
   ctx.closePath();ctx.fill();
  });
  ctx.restore();
  orgBlob(ctx,[[176,128],[204,124],[208,154],[190,172],[174,154]],"#f5e6c8");
  orgTube(ctx,[[190,170],[190,226]],"#e0aa5e",11);
  orgBlob(ctx,[[158,226],[222,226],[228,252],[190,266],[152,252]],"#f4c20d");
  orgFlow(ctx,[[118,18],[128,82],[142,124],[164,140]],tt,"#fca5a5",6,4,80);
  orgFlow(ctx,[[216,140],[228,92],[238,24]],tt,"#93c5fd",5,3.8,80);
  orgFlow(ctx,[[190,176],[190,228]],tt,"#fde68a",4,4,45);
  orgLabel(ctx,"Blood in (renal artery)",104,34,"#fecaca");
  orgLabel(ctx,"Clean blood out",262,34,"#bfdbfe");
  orgLabel(ctx,"Nephrons filter",180,104,"#ffe4e6");
  orgLabel(ctx,"Urine → bladder",272,238,"#fef3c7");
 }
 else if(id==="intestines"){
  const path=[];
  for(let r=0;r<4;r++){
   const y=74+r*40;
   for(let i=0;i<=16;i++){
    const x=r%2?306-i*15:66+i*15;
    path.push([x,y+Math.sin(i*1.4+r)*9]);
   }
  }
  orgTube(ctx,path,"#f2a0b5",30);
  orgTube(ctx,[[52,52],[52,214],[66,238]],"#d65d8f",24);
  orgTube(ctx,[[320,52],[320,214],[306,238]],"#d65d8f",24);
  orgFlow(ctx,path,tt,"#fde68a",14,5,85);
  /* villi magnifier */
  ctx.save();
  ctx.beginPath();ctx.arc(292,222,46,0,7);ctx.fillStyle="#fff1f2";ctx.fill();
  ctx.strokeStyle="#38bdf8";ctx.lineWidth=3.4;ctx.stroke();ctx.clip();
  ctx.fillStyle="#f2a0b5";ctx.fillRect(246,238,92,30);
  for(let i=0;i<6;i++){
   const x=258+i*14,wob=Math.sin(tt*3+i)*2;
   ctx.strokeStyle="#d65d8f";ctx.lineWidth=7;ctx.lineCap="round";
   ctx.beginPath();ctx.moveTo(x,240);ctx.quadraticCurveTo(x+wob,216,x+wob*1.6,200);ctx.stroke();
   ctx.fillStyle="#f59e0b";
   ctx.beginPath();ctx.arc(x+wob*1.6,196-((tt*22+i*9)%16),3.2,0,7);ctx.fill();
  }
  ctx.restore();
  orgLabel(ctx,"Peristalsis pushes food",150,36,"#ffe4e6");
  orgLabel(ctx,"Villi absorb nutrients",292,168,"#bae6fd");
 }
 else if(id==="vessels"){
  orgTube(ctx,[[24,74],[180,64],[336,74]],"#e01e26",34);
  orgTube(ctx,[[24,212],[180,222],[336,212]],"#2563eb",34);
  for(let i=0;i<5;i++){
   const x=72+i*54;
   orgTube(ctx,[[x,82],[x-14,128],[x+8,164],[x,204]],"#f26d7d",7);
  }
  const rbc=(pts,n,speed,col)=>{
   for(let k=0;k<n;k++){
    const f=((tt*speed+k/n)%1+1)%1;
    const x=24+f*312,y=pts+Math.sin(f*9)*4;
    ctx.save();ctx.fillStyle=col;
    ctx.beginPath();ctx.ellipse(x,y,9,6,0.3,0,7);ctx.fill();
    ctx.fillStyle="rgba(255,255,255,.4)";
    ctx.beginPath();ctx.ellipse(x,y,4,2.6,0.3,0,7);ctx.fill();ctx.restore();
   }
  };
  rbc(70,9,0.14,"#dc2626");rbc(216,9,-0.11,"#7f1d1d");
  for(let i=0;i<8;i++){
   const x=64+i*34,y=132+((tt*26+i*17)%44);
   ctx.save();ctx.fillStyle="#f59e0b";
   ctx.beginPath();ctx.arc(x,y,3.6,0,7);ctx.fill();ctx.restore();
  }
  orgLabel(ctx,"Artery: oxygen-rich blood →",180,34,"#fecaca");
  orgLabel(ctx,"Capillaries: exchange with cells",180,140,"#ffe4e6");
  orgLabel(ctx,"← Vein: blood returns to heart",180,258,"#bfdbfe");
 }
 else if(id==="muscles"){
  const cyc=0.5+0.5*Math.sin(tt*2.4);
  const half=118-cyc*34;
  ctx.save();ctx.strokeStyle="#f8fafc";ctx.lineWidth=6;ctx.lineCap="round";
  [180-half,180+half].forEach(x=>{ctx.beginPath();ctx.moveTo(x,58);ctx.lineTo(x,196);ctx.stroke()});
  ctx.restore();
  /* myosin (thick, centre) */
  for(let r=0;r<5;r++){
   const y=76+r*26;
   ctx.save();ctx.strokeStyle="#dc2626";ctx.lineWidth=7;ctx.lineCap="round";
   ctx.beginPath();ctx.moveTo(126,y);ctx.lineTo(234,y);ctx.stroke();
   ctx.fillStyle="#f59e0b";
   for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(138+i*17,y-7,4.4,0,7);ctx.fill()}
   ctx.restore();
  }
  /* actin (thin, sliding in) */
  for(let r=0;r<4;r++){
   const y=89+r*26;
   ctx.save();ctx.strokeStyle="#7dd3fc";ctx.lineWidth=4;ctx.lineCap="round";
   ctx.beginPath();ctx.moveTo(180-half,y);ctx.lineTo(180-half+86,y);ctx.stroke();
   ctx.beginPath();ctx.moveTo(180+half,y);ctx.lineTo(180+half-86,y);ctx.stroke();
   ctx.fillStyle="#bae6fd";
   for(let i=0;i<7;i++){
    ctx.beginPath();ctx.arc(180-half+8+i*12,y,3.2,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(180+half-8-i*12,y,3.2,0,7);ctx.fill();
   }
   ctx.restore();
  }
  orgArrow(ctx,44,226,44+cyc*46,226,"#4ade80",4);
  orgArrow(ctx,316,226,316-cyc*46,226,"#4ade80",4);
  orgLabel(ctx,cyc>0.5?"Contracting — sarcomere shortens":"Relaxing — sarcomere lengthens",180,34,"#bbf7d0");
  orgLabel(ctx,"Actin (thin)",84,58,"#bae6fd");
  orgLabel(ctx,"Myosin (thick)",180,216,"#fecaca");
  orgLabel(ctx,"Ca²⁺ + ATP give energy",180,258,"#fef3c7");
 }
 else if(id==="skin"){
  ctx.save();
  ctx.fillStyle="#e8b48c";ctx.fillRect(36,86,288,42);
  ctx.fillStyle="#d99e73";ctx.fillRect(36,128,288,74);
  ctx.fillStyle="#f2d38a";ctx.fillRect(36,202,288,46);
  ctx.strokeStyle="rgba(120,65,40,.5)";ctx.lineWidth=2;
  [86,128,202].forEach(y=>{ctx.beginPath();ctx.moveTo(36,y);ctx.lineTo(324,y);ctx.stroke()});
  /* hair */
  ctx.strokeStyle="#33231a";ctx.lineWidth=6;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(110,168);ctx.quadraticCurveTo(104,110,92,54);ctx.stroke();
  ctx.fillStyle="#4a3226";ctx.beginPath();ctx.ellipse(112,176,11,17,0.4,0,7);ctx.fill();
  /* sweat gland + duct + droplet */
  ctx.strokeStyle="#2563eb";ctx.lineWidth=6;
  ctx.beginPath();ctx.arc(238,182,17,0,7);ctx.stroke();
  ctx.beginPath();ctx.moveTo(238,165);ctx.quadraticCurveTo(226,128,240,90);ctx.stroke();
  const dropY=82-((tt*26)%34);
  ctx.fillStyle="#7dd3fc";ctx.beginPath();ctx.arc(240,dropY,6,0,7);ctx.fill();
  /* blood vessels + nerve */
  orgTube(ctx,[[52,232],[150,222],[250,232],[318,224]],"#e01e26",10);
  orgTube(ctx,[[52,244],[160,252],[318,242]],"#2563eb",10);
  ctx.strokeStyle="#f59e0b";ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(160,248);ctx.quadraticCurveTo(166,196,158,140);ctx.stroke();
  ctx.beginPath();ctx.arc(158,132,8,0,7);ctx.stroke();
  /* sun */
  ctx.fillStyle="#fde047";ctx.beginPath();ctx.arc(306,38,17,0,7);ctx.fill();
  ctx.strokeStyle="#f59e0b";ctx.lineWidth=3.4;
  for(let i=0;i<8;i++){const a=i/8*P*2;
   ctx.beginPath();ctx.moveTo(306+Math.cos(a)*22,38+Math.sin(a)*22);
   ctx.lineTo(306+Math.cos(a)*30,38+Math.sin(a)*30);ctx.stroke()}
  ctx.restore();
  orgFlow(ctx,[[160,244],[164,196],[158,142]],tt,"#fbbf24",4,3.6,70);
  orgLabel(ctx,"Epidermis",84,110,"#7c2d12");
  orgLabel(ctx,"Dermis",292,164,"#7c2d12");
  orgLabel(ctx,"Sweat cools body",238,58,"#bae6fd");
  orgLabel(ctx,"Sunlight → vitamin D",252,110,"#fef3c7");
 }
 else if(id==="bones"){
  /* femur with marrow */
  orgBlob(ctx,[[158,34],[202,30],[216,58],[204,92],[200,196],[214,226],[196,252],[164,252],[146,226],[160,196],[156,92],[144,58]],"#ece1c8");
  orgBlob(ctx,[[170,86],[192,84],[194,196],[188,228],[172,228],[166,196]],"#d90429");
  ctx.save();ctx.fillStyle="#f2d38a";
  ctx.beginPath();ctx.ellipse(180,52,24,17,0,0,7);ctx.fill();
  ctx.strokeStyle="#b8a678";ctx.lineWidth=2.4;ctx.stroke();
  ctx.beginPath();ctx.ellipse(180,238,27,15,0,0,7);ctx.fillStyle="#f8fafc";ctx.fill();ctx.stroke();
  ctx.restore();
  for(let i=0;i<10;i++){
   const y=196-((tt*34+i*15)%104),x=174+((i*13)%14);
   ctx.save();ctx.fillStyle=i%3?"#dc2626":"#f8fafc";
   ctx.beginPath();ctx.ellipse(x,y,6,4.4,0.4,0,7);ctx.fill();ctx.restore();
  }
  orgArrow(ctx,96,120,146,120,"#4ade80",4);
  orgArrow(ctx,264,120,214,120,"#f59e0b",4);
  orgLabel(ctx,"Cartilage (smooth joint)",180,24,"#e0f2fe");
  orgLabel(ctx,"Calcium stored",88,104,"#bbf7d0");
  orgLabel(ctx,"Calcium released",274,104,"#fef3c7");
  orgLabel(ctx,"Bone marrow makes blood cells",180,272,"#fecaca");
  orgLabel(ctx,"Femur — longest bone",180,152,"#713f12");
 }
}
function anatOrganSchedule(){
 if(!ANAT||ANAT.organPaused)return;
 cancelAnimationFrame(ANAT_ORG_RAF);
 let last=0;
 const frame=t=>{
  if(!ANAT||!ANAT.detail||ANAT.organPaused)return;
  if(!root.querySelector("#anat-organ-canvas"))return;
  anatMaybeOrganSound(ANAT.detail,t/1000);
  if(t-last>=33){anatDrawOrganFunction(t);last=t}
  ANAT_ORG_RAF=requestAnimationFrame(frame);
 };
 ANAT_ORG_RAF=requestAnimationFrame(frame);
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
  <p class="muted small anat-hint">👆 Textbook anatomical statue — one side skin, the other side cut open like a book model. Drag sideways to rotate from every angle · Swipe up/down to scroll the page · Pinch or use +/− to zoom · Peel layer by layer · Tap any part — it opens separately, working live with sound and full analysis. Heart beeps on every beat.<br><span class="anat-trust">Learning model: organ colours help identification; real organ size and position vary slightly from person to person. Not for medical diagnosis.</span></p>
  <div class="anat-stage">
    <canvas id="anat-canvas" aria-label="Textbook anatomical statue. Drag to rotate, tap a part to open it."></canvas>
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
    <h4>🔍 Tap a part — it opens working live</h4>
    <div class="lab-controls wrap anat-chips">
      ${chips.map(id=>`<button type="button" class="btn ${ANAT.sel===id?"primary":"ghost"} small" data-lab="anat-part-${id}"><span class="anat-dot" style="background:${ANAT_INFO[id].color}"></span>${esc(ANAT_INFO[id].name)}</button>`).join("")}
    </div>
  </div>
  <div id="anat-detail-wrap">${ANAT.detail?anatDetailHTML(ANAT.detail):`<div class="card anat-empty"><p>👆 Tap any part of the body — or choose a part above. It will open separately and show the organ doing its work live: heart pumping, lungs breathing, kidneys filtering — with full analysis.</p></div>`}</div>`;
 const slider=root.querySelector("#anat-layer");
 if(slider)slider.addEventListener("input",()=>{
   ANAT.layerT=+slider.value;ANAT.dirty=true;anatSchedule();anatSyncUI(false);
 });
 anatBindCanvas();
 ANAT.dirty=true;anatSchedule();
 if(ANAT.detail)anatOrganSchedule();
}
/* Sirf badli hui cheez update karo — poora page dobara nahi (response tez) */
function anatSyncUI(detailChanged){
 const badge=root.querySelector("#anat-layer-badge");
 if(badge)badge.textContent=anatLayerName(ANAT.layerT);
 const slider=root.querySelector("#anat-layer");
 if(slider&&document.activeElement!==slider)slider.value=ANAT.layerT;
 root.querySelectorAll("[data-lab^='anat-layer-']").forEach(btn=>{
  const i=+btn.dataset.lab.slice(11);
  btn.className="btn "+(Math.round(ANAT.layerT)===i?"primary":"ghost")+" small";
 });
 root.querySelectorAll("[data-lab^='anat-part-']").forEach(btn=>{
  const id=btn.dataset.lab.slice(10);
  btn.className="btn "+(ANAT.sel===id?"primary":"ghost")+" small";
 });
 const auto=root.querySelector("[data-lab='anat-auto']");
 if(auto)auto.classList.toggle("on",!!ANAT.auto);
 if(detailChanged){
  const wrap=root.querySelector("#anat-detail-wrap");
  if(wrap){
   wrap.innerHTML=ANAT.detail?anatDetailHTML(ANAT.detail)
    :`<div class="card anat-empty"><p>👆 Tap any part of the body — or choose a part above. It will open separately and show the organ doing its work live.</p></div>`;
  }
  if(ANAT.detail)anatOrganSchedule();
  else cancelAnimationFrame(ANAT_ORG_RAF);
 }
}
function anatSelect(id,openDetail){
 ANAT.sel=id;
 const layerOf={skin:0,muscles:1,bones:3};
 ANAT.layerT=layerOf[id]!==undefined?layerOf[id]:2;
 const fc=ANAT_FOCUS[id];
 if(fc)ANAT.focus={x:fc[0]*0.55,y:(fc[1]-10)*0.45};
 ANAT.zoomT=id==="skin"||id==="muscles"||id==="bones"?1.15:1.75;
 if(openDetail){ANAT.detail=id;ANAT.lastSoundKey="";anatInitAudio()}
 ANAT.dirty=true;
 if(!root.querySelector("#anat-canvas")){renderAnatomy(S.exp)}
 else{anatSyncUI(openDetail);anatSchedule()}
 if(openDetail){
   const d=root.querySelector("#anat-detail");
   if(d)setTimeout(()=>d.scrollIntoView({behavior:"smooth",block:"start"}),60);
 }
}
function anatBindCanvas(){
 const cv=root.querySelector("#anat-canvas");if(!cv)return;
 if(!window.__anatScrollBound){window.__anatScrollBound=true;
   window.addEventListener("scroll",()=>{if(ANAT)anatSchedule()},{passive:true});}
 const pointers=new Map();let last=null,downAt=0,moved=0,pinchD=0,lastT=0;
 cv.addEventListener("pointerdown",ev=>{
   try{cv.setPointerCapture(ev.pointerId)}catch(e){}
   pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
   last={x:ev.clientX,y:ev.clientY};downAt=Date.now();moved=0;
   ANAT.dragging=true;ANAT.yawT=null;ANAT.velYaw=0;ANAT.velPitch=0;
   if(pointers.size===2){const p=[...pointers.values()];pinchD=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}
 });
 cv.addEventListener("pointermove",ev=>{
   if(!pointers.has(ev.pointerId))return;
   pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
   if(pointers.size===2){
     const p=[...pointers.values()],d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
     if(pinchD>0)ANAT.zoomT=Math.max(0.65,Math.min(3.2,ANAT.zoomT*d/pinchD));
     pinchD=d;moved+=10;ANAT.dirty=true;anatSchedule();return;
   }
   if(!last)return;
   const dx=ev.clientX-last.x,dy=ev.clientY-last.y;
   const now=performance.now(),dtm=Math.max(1,now-lastT);lastT=now;
   moved+=Math.abs(dx)+Math.abs(dy);
   ANAT.yaw+=dx*0.011;
   ANAT.pitch=Math.max(-1.15,Math.min(1.15,ANAT.pitch+dy*0.008));
   ANAT.velYaw=dx*0.011/dtm;ANAT.velPitch=dy*0.008/dtm;
   last={x:ev.clientX,y:ev.clientY};
   ANAT.dirty=true;anatSchedule();
 });
 const up=ev=>{
   const wasTap=pointers.size===1&&moved<7&&Date.now()-downAt<450;
   pointers.delete(ev.pointerId);
   if(pointers.size===0){ANAT.dragging=false;last=null;
     if(moved<7){ANAT.velYaw=0;ANAT.velPitch=0}
     anatSchedule();
   }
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
 /* Scroll shuru hone par browser pointercancel bhejta hai — ye tap NAHI hai,
    warna page scroll karte hi galti se organ khul jata tha */
 cv.addEventListener("pointercancel",ev=>{
   pointers.delete(ev.pointerId);
   if(pointers.size===0){ANAT.dragging=false;last=null;ANAT.velYaw=0;ANAT.velPitch=0;anatSchedule()}
 });
 /* Wheel se page scroll hone do; zoom sirf Ctrl/Cmd + wheel par */
 cv.addEventListener("wheel",ev=>{
   if(!ev.ctrlKey&&!ev.metaKey)return;
   ev.preventDefault();
   ANAT.zoomT=Math.max(0.65,Math.min(3.2,ANAT.zoomT*(ev.deltaY<0?1.12:0.89)));
   ANAT.dirty=true;anatSchedule();
 },{passive:false});
}
function anatAction(act){
 if(!ANAT)anatReset();
 if(act.startsWith("anat-layer-")){ANAT.layerT=+act.slice(11);ANAT.dirty=true;anatSyncUI(false);anatSchedule();return true}
 if(act==="anat-peel"){ANAT.layerT=Math.min(3,Math.floor(ANAT.layerT)+1);ANAT.dirty=true;anatSyncUI(false);anatSchedule();return true}
 if(act.startsWith("anat-view-")){
   const v=act.slice(10);
   ANAT.yawT={front:0,back:Math.PI,left:-Math.PI/2,right:Math.PI/2,top:0.4}[v]??0;
   ANAT.pitchT=v==="top"?1.05:0.06;ANAT.velYaw=0;ANAT.velPitch=0;
   ANAT.dirty=true;anatSchedule();return true}
 if(act==="anat-zoom-in"){ANAT.zoomT=Math.min(3.2,ANAT.zoomT*1.25);ANAT.dirty=true;anatSchedule();return true}
 if(act==="anat-zoom-out"){ANAT.zoomT=Math.max(0.65,ANAT.zoomT/1.25);ANAT.dirty=true;anatSchedule();return true}
 if(act==="anat-auto"){ANAT.auto=!ANAT.auto;anatSyncUI(false);anatSchedule();return true}
 if(act==="anat-reset"){anatSuspendAudio();anatReset();renderAnatomy(S.exp);return true}
 if(act==="anat-sound"){
   ANAT.soundOn=ANAT.soundOn===false;
   const b=root.querySelector("#anat-sound");
   if(b){b.textContent=ANAT.soundOn?"🔊 Sound On":"🔇 Sound Off";
     b.className="btn "+(ANAT.soundOn?"primary":"ghost")+" small";
     b.setAttribute("aria-pressed",String(ANAT.soundOn))}
   if(ANAT.soundOn){ANAT.lastSoundKey="";anatInitAudio();if(ANAT.detail&&!ANAT.organPaused)anatOrganSchedule()}
   else anatSuspendAudio();
   return true}
 if(act==="anat-organ-pause"){
   ANAT.organPaused=!ANAT.organPaused;
   const b=root.querySelector("#anat-organ-pause");
   if(b)b.textContent=ANAT.organPaused?"▶ Play":"⏸ Pause";
   if(ANAT.organPaused){cancelAnimationFrame(ANAT_ORG_RAF);anatSuspendAudio();anatDrawOrganFunction(1200)}
   else{ANAT.lastSoundKey="";anatInitAudio();anatOrganSchedule()}
   return true}
 if(act==="anat-close"){ANAT.detail=null;ANAT.sel=null;ANAT.focus=null;ANAT.zoomT=1;ANAT.dirty=true;anatSuspendAudio();anatSyncUI(true);anatSchedule();return true}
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
  if(act.startsWith("subject-")){anatStop();S.subject=act.slice(8);S.exp=null;render();return}
  if(act.startsWith("open-")){resetExp(byId(act.slice(5)));render();window.scrollTo({top:0});return}
  if(act==="back"){anatStop();S.exp=null;render();window.scrollTo({top:0});return}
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
