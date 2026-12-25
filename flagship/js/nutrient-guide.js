const DATA=[{"name": "Carbon", "group": "Structural", "raw": "Atmospheric CO₂ (from respiration, decay and burning of fuels); plant residues and manure for soil organic C", "forms": "Atmospheric CO₂; crop residues, FYM and compost add soil organic C", "convert": "None for uptake: CO₂ diffuses into leaves through stomata. Organic C in soil is broken down by microbes and released as CO₂", "uptake": "CO₂ (through leaves)", "mplant": "–", "msoil": "–", "where": "–", "signs": "Not a field deficiency", "fate": "Held in soil organic matter; lost as CO₂ when organic matter decomposes, faster with heat and tillage", "role": "Backbone of carbohydrates, proteins and fats", "sym": "C"}, {"name": "Hydrogen", "group": "Structural", "raw": "Water", "forms": "Irrigation and rain water", "convert": "None: roots take up water directly; H is split from water during photosynthesis", "uptake": "H₂O", "mplant": "–", "msoil": "–", "where": "–", "signs": "Shows as water stress, not a nutrient deficiency", "fate": "Supplied by soil water", "role": "Part of all organic compounds; H⁺ gradient drives ATP formation", "sym": "H"}, {"name": "Oxygen", "group": "Structural", "raw": "Air and water", "forms": "Air, soil air, water", "convert": "None: O₂ diffuses into roots from soil air. Drainage and tillage keep soil aerated", "uptake": "O₂, H₂O, CO₂", "mplant": "–", "msoil": "–", "where": "Whole root system", "signs": "Waterlogging: roots short of O₂, yellowing and wilting", "fate": "Soil air; drops when soil is waterlogged or compacted", "role": "Respiration; part of all organic compounds", "sym": "O"}, {"name": "Nitrogen", "group": "Primary macro", "raw": "Air: N₂ makes up 78% of the atmosphere. Factories fix it as ammonia (Haber-Bosch process), using hydrogen from natural gas; ammonia + CO₂ gives urea. Ammonia is also made into nitric acid; nitric acid + ammonia gives ammonium nitrate, which mixed with limestone gives CAN. Pakistan's urea plants run mainly on local natural gas; two of them have also run on imported RLNG. Natural: biological fixation, lightning, organic matter; mined sodium nitrate in Chile", "forms": "Urea (46% N), DAP (18% N), ammonium sulfate, CAN, ammonium nitrate, NP, sulfur-coated urea; FYM, compost; legume N fixation", "convert": "Urea → hydrolysis by urease enzyme → NH₄⁺ (some lost as NH₃ gas at high pH) → nitrification: Nitrosomonas turns NH₄⁺ into NO₂⁻, Nitrobacter turns NO₂⁻ into NO₃⁻. Organic N → mineralization by microbes → NH₄⁺ → NO₃⁻. SCU: S coating slows the release of urea. Legumes: N₂ → NH₃ by nitrogenase in root nodules", "uptake": "NO₃⁻, NH₄⁺ (urea through leaves)", "mplant": "Mobile", "msoil": "NO₃⁻ mobile; NH₄⁺ held on clay", "where": "Older leaves", "signs": "Whole plant pale green; older leaves yellow from the tip down the midrib; thin, stunted plants; no spotting. In wheat: older leaves turn pale, then yellow from the tip towards the base, evenly across the leaf", "fate": "Nitrate leaches; ammonia volatilizes from urea on alkaline/calcareous soils; denitrification in waterlogged soil; tied up by microbes when straw is incorporated", "role": "Proteins, amino acids, chlorophyll, nucleic acids; leaf and tiller growth", "sym": "N"}, {"name": "Phosphorus", "group": "Primary macro", "raw": "Phosphate rock (apatite), mined mainly in China, Morocco, the United States, Russia and Jordan; small deposits in Hazara, Pakistan. Rock + sulfuric acid → phosphoric acid; + ammonia → DAP/MAP. Rock + sulfuric acid → SSP; rock + phosphoric acid → TSP. Pakistan imports most of its rock or phosphoric acid. Natural: bones, manure, soil apatite", "forms": "DAP, SSP, TSP, MAP, NP, NPK; rock phosphate, bone meal; FYM; PSB biofertiliser", "convert": "Water-soluble P (DAP, SSP, TSP, MAP) dissolves in soil water → H₂PO₄⁻ / HPO₄²⁻. Which form dominates depends on pH: H₂PO₄⁻ below pH 7.2, HPO₄²⁻ above. Rock phosphate dissolves only with acidity (acid soils, organic acids from PSB). Organic P → mineralized by phosphatase enzymes", "uptake": "H₂PO₄⁻, HPO₄²⁻", "mplant": "Mobile", "msoil": "Immobile (moves only a few mm by diffusion)", "where": "Older leaves", "signs": "Dark green plants turning purple or red, especially older leaves and stems; poor root growth; delayed maturity. Wheat may show no purple colour: older leaves can yellow and die from the tip; fewer tillers. Cold can also turn leaves purple", "fate": "In high-lime soil much of the phosphate is held on soil surfaces and, near the granule, as calcium phosphate, which dissolves more slowly with time. It is not lost: later crops draw on it, but slowly. In acid soils iron and aluminium hold it. Soil erosion carries it away", "role": "Energy transfer (ATP, ADP), nucleic acids, root development, flowering and seed set", "sym": "P"}, {"name": "Potassium", "group": "Primary macro", "raw": "Potash ores (sylvinite, carnallite) mined from old dried-sea salt beds, mainly in Canada, Russia and Belarus. MOP is refined KCl; SOP is made from KCl + sulfuric acid or from natural salt-lake brines. Pakistan imports all its potash. Natural: feldspar, mica and illite clay in soil", "forms": "SOP (K₂SO₄), MOP (KCl), NPK, potassium nitrate, potassium humate; crop residues, FYM; native K in clay minerals", "convert": "Fertiliser salts dissolve in soil water → K⁺. Exchangeable K on clay surfaces moves into soil solution as roots take K up. K inside clay minerals is released slowly by weathering", "uptake": "K⁺", "mplant": "Very mobile", "msoil": "Moderately mobile (exchangeable)", "where": "Older leaves", "signs": "Scorching and dead tissue along the margins and tips of older leaves; weak stems, lodging; small, poorly filled grain and fruit", "fate": "Fixed between layers of illite clays; leaches in sandy soils; removed when crop residues are taken off the field", "role": "Enzyme activation, stomatal control, water balance, sugar transport, disease resistance", "sym": "K"}, {"name": "Calcium", "group": "Secondary macro", "raw": "Limestone/calcite and gypsum, mined (Pakistan has large gypsum deposits in the Salt Range and Dera Ghazi Khan); phosphogypsum is a by-product of phosphoric acid production. Calcium nitrate = limestone + nitric acid. Natural: CaCO₃ in calcareous soils", "forms": "Gypsum, SSP, calcium nitrate, CAN; lime/calcite (on acid soils); native CaCO₃ in calcareous soils", "convert": "Soluble sources dissolve → Ca²⁺. CaCO₃ and lime dissolve slowly with carbonic acid and soil acidity → Ca²⁺", "uptake": "Ca²⁺", "mplant": "Immobile (moves only with transpiration in xylem)", "msoil": "Moderately mobile", "where": "Growing points, young leaves, fruit", "signs": "Young leaves hooked and distorted with burnt edges; growing point dies; blossom-end rot (tomato), bitter pit (apple), tip burn (lettuce)", "fate": "Plentiful in high-lime soils as lime (CaCO₃), but the root cannot take up lime: it takes the free calcium in the soil water. A soil high in calcium does not by itself mean the crop has the calcium it needs. Leached from acid soils. In the plant, calcium moves only with water, so young leaves and fruit can run short", "role": "Cell walls and membranes, cell division, root and shoot growth", "sym": "Ca"}, {"name": "Magnesium", "group": "Secondary macro", "raw": "Dolomite, magnesite, kieserite (salt-bed deposits, mainly Germany), seawater and brines. Epsom salt = magnesium oxide/carbonate + sulfuric acid. Natural: dolomite and clay minerals in soil", "forms": "Magnesium sulfate (Epsom salt, kieserite), magnesium nitrate, dolomite; native Mg in clay minerals", "convert": "Sulfate and nitrate dissolve → Mg²⁺. Dolomite dissolves slowly, mainly in acid soils. Exchangeable Mg moves from clay into solution", "uptake": "Mg²⁺", "mplant": "Mobile", "msoil": "Moderately mobile; leaches in sandy soils", "where": "Older leaves", "signs": "Yellowing between green veins on older leaves; leaves may turn reddish or develop dead spots", "fate": "Competes with K⁺, NH₄⁺ and Ca²⁺ for uptake: heavy K use can induce Mg deficiency; leaching in light soils", "role": "Central atom of chlorophyll; enzyme cofactor; helps the plant move and use energy", "sym": "Mg"}, {"name": "Sulfur", "group": "Secondary macro", "raw": "Most sulfur today is recovered when sulfur is removed from crude oil and natural gas at refineries and gas plants. Also mined native sulfur and pyrite, and volcanic deposits. Sulfuric acid, used to make many S fertilisers, is made from this sulfur. Natural: gypsum, pyrite, organic matter, air pollution deposits", "forms": "Gypsum, ammonium sulfate, SOP, SSP, zinc/magnesium sulfate, elemental sulfur, sulfur-coated urea; organic matter", "convert": "Sulfate fertilisers dissolve → SO₄²⁻. Elemental S → oxidized by Thiobacillus bacteria to sulfuric acid → SO₄²⁻ (also lowers pH around the granule). Organic S → mineralized by microbes → SO₄²⁻", "uptake": "SO₄²⁻ (SO₂ through leaves)", "mplant": "Low (deficiency appears on young leaves)", "msoil": "Mobile (sulfate leaches)", "where": "Young leaves", "signs": "Uniform pale yellow young leaves, no spotting; looks like N deficiency but on new growth", "fate": "Sulfate leaches; most soil S is held in organic matter; gypsum and SSP add S", "role": "Amino acids cysteine and methionine, proteins, oil content in oilseeds", "sym": "S"}, {"name": "Boron", "group": "Micro", "raw": "Borate minerals (tincal/borax, colemanite, ulexite) from old dry lake beds, mainly Turkey and the USA. Refined to borax, boric acid and soluble boron (disodium octaborate tetrahydrate)", "forms": "Borax (sodium tetraborate), boric acid, soluble boron (disodium octaborate tetrahydrate), colemanite", "convert": "Dissolves and reacts with water → boric acid H₃BO₃. At higher pH part of it becomes borate (H₂BO₃⁻ / B(OH)₄⁻)", "uptake": "H₃BO₃ (boric acid), H₂BO₃⁻", "mplant": "Immobile in most crops", "msoil": "Very mobile (leaches)", "where": "Terminal bud, young leaves, flowers", "signs": "Terminal bud dies; young leaves twisted and brittle; 'broom' of side shoots; poor flower and fruit set; hollow or cracked stems. In wheat: the youngest leaf may split near the midrib or show notched edges; empty spikelets and poor grain set. Too much boron also harms the crop, so never apply it on a leaf sign alone", "fate": "Leaches under heavy rain or irrigation; low in sandy soils; adsorbed and less available at high pH and in dry soil", "role": "Cell wall formation, sugar transport, pollen germination and tube growth", "sym": "B"}, {"name": "Chlorine", "group": "Micro", "raw": "Rock salt (halite) and potash ores; seawater. Pakistan: Khewra rock salt", "forms": "MOP (KCl), ammonium chloride; irrigation water, rain. Irrigation water normally supplies enough.", "convert": "Dissolves → Cl⁻ directly", "uptake": "Cl⁻", "mplant": "Mobile", "msoil": "Very mobile", "where": "Older and middle leaves", "signs": "Wilting; yellow and dead spots with a sharp edge between dead and live tissue; bronzing", "fate": "Leaches easily; rarely deficient. Excess is more common in saline soils or with saline irrigation water", "role": "Water-splitting step of photosynthesis, osmotic regulation, stomatal opening", "sym": "Cl"}, {"name": "Copper", "group": "Micro", "raw": "Copper ores (chalcopyrite and other sulfide ores; Pakistan: Saindak mine; Reko Diq is being developed). Copper sulfate = copper metal or scrap + sulfuric acid and air", "forms": "Copper sulfate, Cu-EDTA chelate, copper oxychloride", "convert": "Copper sulfate dissolves → Cu²⁺, which organic matter binds quickly. A chelate keeps Cu in solution and releases it near the root", "uptake": "Cu²⁺", "mplant": "Low", "msoil": "Immobile", "where": "Young leaves", "signs": "Young leaves pale; tips bleach, twist and die back; white, empty or poorly filled heads in wheat", "fate": "Held tightly by organic matter; less available at high pH", "role": "Enzymes (oxidases), lignin formation, electron transport in photosynthesis", "sym": "Cu"}, {"name": "Iron", "group": "Micro", "raw": "Iron ores (hematite, magnetite). Ferrous sulfate is mostly a by-product of steel pickling and titanium dioxide production. Chelating agents (EDTA, EDDHA) are made from petrochemicals", "forms": "Ferrous sulfate; Fe-EDDHA, Fe-EDTA, Fe-DTPA chelates", "convert": "FeSO₄ dissolves → Fe²⁺, but in calcareous soil it oxidizes to insoluble Fe³⁺ oxides within days, so foliar spray works better. Chelates keep Fe³⁺ soluble (EDDHA stays stable at high pH). At the root, broadleaf crops reduce Fe³⁺ to Fe²⁺ with ferric chelate reductase; cereals release phytosiderophores that bind Fe³⁺ and carry it in", "uptake": "Fe²⁺ (broadleaf crops first change Fe³⁺ to Fe²⁺ at the root); cereals take Fe³⁺ bound to phytosiderophores", "mplant": "Immobile", "msoil": "Immobile", "where": "Young leaves", "signs": "Yellowing between the veins, with a sharp line between green veins and yellow tissue; severe cases turn the leaf white-yellow", "fate": "Oxidized to insoluble Fe³⁺ oxides at high pH: lime-induced yellowing on calcareous soils, worse with bicarbonate in irrigation water", "role": "Chlorophyll synthesis; cytochromes and electron transport", "sym": "Fe"}, {"name": "Manganese", "group": "Micro", "raw": "Manganese ore (pyrolusite, MnO₂). Manganese sulfate: the ore is first reduced, then dissolved in sulfuric acid", "forms": "Manganese sulfate, Mn-EDTA chelate, manganese oxide", "convert": "MnSO₄ dissolves → Mn²⁺. Mn oxides must be reduced to Mn²⁺ by acidity, low oxygen, root exudates or microbes", "uptake": "Mn²⁺", "mplant": "Immobile", "msoil": "Depends on pH and aeration", "where": "Young and middle leaves", "signs": "Yellowing between green veins, without a sharp edge; spotty or speckled look with grey-brown flecks", "fate": "Oxidized and unavailable at high pH and in well-aerated soil; becomes soluble (can reach toxic levels) in acid or waterlogged soil", "role": "Water-splitting in photosystem II, enzyme activation", "sym": "Mn"}, {"name": "Molybdenum", "group": "Micro", "raw": "Molybdenite ore (MoS₂), mostly a by-product of copper mining; roasted to MoO₃, then made into sodium or ammonium molybdate", "forms": "Sodium molybdate, ammonium molybdate (often as seed treatment)", "convert": "Dissolves → MoO₄²⁻ directly", "uptake": "MoO₄²⁻", "mplant": "Moderately mobile", "msoil": "Moderately mobile", "where": "Older and middle leaves", "signs": "Pale, mottled leaves, often cupped or rolled with scorched margins; whiptail in cauliflower (seen on the young leaves); looks like N deficiency", "fate": "Unlike iron, zinc, manganese and copper: availability rises with pH, so deficiency is mostly on acid soils", "role": "Nitrate reductase; nitrogenase in legume nodules", "sym": "Mo"}, {"name": "Nickel", "group": "Micro", "raw": "Nickel ores (laterites, sulfide ores); nickel sulfate comes from nickel refining", "forms": "Nickel sulfate (rarely applied); traces in some fertilisers and manures", "convert": "Dissolves → Ni²⁺", "uptake": "Ni²⁺", "mplant": "Mobile", "msoil": "Moderately mobile", "where": "Leaf tips and young growth", "signs": "Blunted, dark-tipped young leaves with dead tips ('mouse-ear' in pecan); urea builds up in leaf tips", "fate": "Rarely deficient in field soils", "role": "Urease enzyme, N metabolism", "sym": "Ni"}, {"name": "Zinc", "group": "Micro", "raw": "Zinc ore (sphalerite, ZnS; Pakistan: Duddar lead-zinc mine). Zinc sulfate = zinc oxide, zinc ash or scrap + sulfuric acid; much of the zinc sulfate Pakistan imports comes from China. Zinc oxide also comes from recycled galvanizing waste", "forms": "Zinc sulfate (monohydrate ~33% Zn, heptahydrate ~21% Zn), Zn-EDTA chelate, zinc oxide, zinc-coated urea", "convert": "ZnSO₄ dissolves → Zn²⁺, which is soon adsorbed or precipitated at high pH. ZnO dissolves slowly and needs acidity. A chelate keeps Zn in solution", "uptake": "Zn²⁺", "mplant": "Low", "msoil": "Immobile", "where": "Middle leaves, then young leaves", "signs": "Yellowing between green veins on middle leaves; small, narrow leaves; short internodes (rosetting); khaira in rice (rusty brown spots). In wheat: pale to whitish-brown dead patches or bands on middle leaves, while the midrib and edges stay green", "fate": "Fixed at high pH and in calcareous soils; heavy P application induces Zn deficiency; zinc shortage is common in Pakistan's rice and wheat soils", "role": "Auxin synthesis, enzyme activation, protein synthesis", "sym": "Zn"}, {"name": "Cobalt", "group": "Beneficial", "raw": "Mostly a by-product of copper and nickel mining (largely DR Congo); refined to cobalt sulfate", "forms": "Cobalt sulfate (mainly as seed treatment for legumes)", "convert": "Dissolves → Co²⁺", "uptake": "Co²⁺", "mplant": "Low", "msoil": "Low (held by Mn oxides)", "where": "Older leaves of legumes", "signs": "Legumes show N deficiency because nodules fix less N", "fate": "Adsorbed on manganese oxides; low on sandy and highly calcareous soils", "role": "Needed by Rhizobium bacteria for N fixation in legumes", "sym": "Co"}, {"name": "Sodium", "group": "Beneficial", "raw": "Rock salt, seawater, Chilean sodium nitrate deposits", "forms": "Mostly from salty soil and saline or sodic tube-well water. It is not normally applied as a fertiliser.", "convert": "Dissolves → Na⁺ directly", "uptake": "Na⁺", "mplant": "Mobile", "msoil": "Very mobile", "where": "–", "signs": "Deficiency rare; excess is the usual problem (salt injury)", "fate": "Builds up in saline-sodic soils, disperses clay and damages structure; managed with gypsum, good water and drainage, after a soil and water test", "role": "Needed by some C4 and CAM plants for photosynthesis; can partly replace K in some crops (e.g. sugar beet); osmotic regulation. This is no reason to add salt: in Pakistan too much sodium is the problem.", "sym": "Na"}, {"name": "Silicon", "group": "Beneficial", "raw": "Silicate minerals (quartz, feldspar); slag from the steel industry; rice husk and straw; diatomite deposits. Potassium silicate = quartz sand fused with potassium carbonate", "forms": "Calcium silicate (slag), potassium silicate, rice husk ash, rice straw, diatomaceous earth", "convert": "Silicate minerals dissolve slowly by hydrolysis → monosilicic acid Si(OH)₄. Potassium silicate is soluble and works as a foliar or fertigation source", "uptake": "Si(OH)₄ (monosilicic acid)", "mplant": "Immobile once deposited", "msoil": "Low solubility", "where": "Leaves and stems", "signs": "Soft, drooping leaves; more lodging; more blast and pest damage in rice", "fate": "Plant-available Si depleted by repeated rice and sugarcane cropping and residue removal", "role": "Strengthens cell walls; lodging, pest, disease and drought tolerance", "sym": "Si"}];
;
const Content=(()=>{
"use strict";
const N={};DATA.forEach(d=>N[d.sym]=d);
const OM={sym:"OM",name:"Organic matter",group:"Helps all",
 raw:"Farmyard manure (FYM), compost and crop residues",forms:"FYM, compost, crop residues",
 convert:"Soil microbes break it down and release CO₂, NH₄⁺, phosphate and SO₄²⁻",uptake:"Not taken up as it is: the crop takes the nutrients it releases",
 mplant:"–",msoil:"Stays in the soil",where:"–",signs:"A soil low in organic matter is more often short of sulfur, zinc and boron",
 fate:"Lost as CO₂ when it decomposes, faster with heat and tillage",role:"Releases nitrogen, phosphorus and sulfur, and holds potassium, calcium and magnesium on its surfaces"};
N.OM=OM;
const GROUPS=[["Primary",["N","P","K"]],["Secondary",["Ca","Mg","S"]],["Micro",["B","Cl","Cu","Fe","Mn","Mo","Ni","Zn"]],["Beneficial",["Co","Na","Si"]],["From air and water",["C","H","O"]],["Helps all",["OM"]]];
const ORDER=GROUPS.flatMap(g=>g[1]);
const SRC={M:{short:"Missouri",name:"University of Missouri Extension",url:"https://extension.missouri.edu/publications/g9069"},
 W:{short:"Wisconsin",name:"University of Wisconsin, Crop Nutrients 101",url:"https://cropsandsoils.extension.wisc.edu/files/2024/09/2024_CropNutrients101.pdf"},
 R:{short:"Rietra 2017",name:"Rietra and others, 2017, nutrient interactions review",url:"https://api.hub.ifdc.org/server/api/core/bitstreams/0fb3df52-774c-47ad-8376-d6a9ba61f38b/content"},
 F:{short:"Frontiers 2021",name:"Frontiers in Plant Science, 2021, silicon review",url:"https://www.frontiersin.org/articles/10.3389/fpls.2021.697592/full"},
 FAO16:{short:"FAO Bulletin 16",name:"FAO Fertiliser and Plant Nutrition Bulletin 16, Plant nutrition for food security, 2006",url:"https://www.fao.org/4/a0443e/a0443e.pdf"},
 FAO80:{short:"FAO Soils Bulletin 80",name:"FAO Soils Bulletin 80, The importance of soil organic matter",url:"https://www.fao.org/4/a0100e/a0100e09.htm"},
 WEIH:{short:"Weih 2021",name:"Weih and others, 2021",url:"https://doi.org/10.1038/s41598-021-88588-8"}};
const L=[];const add=(a,b,t,x,s,more)=>L.push(Object.assign({a,b,t,x,s},more));
add("P","N",1,"Phosphorus and nitrogen often raise yield more together",["R"]);
add("K","N",1,"Potassium with nitrogen often helps, but the result depends on the form of nitrogen",["R"]);
add("N","P",1,"Nitrogen and phosphorus often raise yield more together",["R","FAO16"]);
add("N","K",1,"Nitrogen and potassium often raise yield more together",["R","FAO16"]);
add("Mo","N",1,"Needed to turn nitrate into protein and to fix nitrogen in legume nodules",["FAO16"]);
add("Ni","N",1,"Needed by urease, the enzyme that breaks down urea",["FAO16"]);
add("Co","N",1,"Needed by the bacteria that fix nitrogen in legumes",["FAO16"]);
add("S","N",1,"Needed with nitrogen to build protein",["FAO16"]);
add("Mg","P",1,"Magnesium and phosphorus are needed together; a wheat study in Sweden linked yield to the balance between them",["WEIH"],{w:1});
add("Si","Na",-1,"Good for the crop: silicon can slow sodium (salt) moving from root to shoot, depending on the variety",["F"]);
add("N","K",-1,"Too much nitrogen, mainly in the ammonium form, can limit potassium uptake",["W","R"]);
add("N","Ca",-1,"Too much nitrogen, mainly in the ammonium form, can limit calcium uptake",["W"]);
add("N","Cl",-1,"Too much nitrogen can limit chlorine uptake",["W"]);
add("P","Zn",-1,"Too much phosphorus can bring on zinc shortage",["M","W"]);
add("P","Fe",-1,"Too much phosphorus can reduce iron",["M","W"]);
add("P","Cu",-1,"Too much phosphorus can limit copper",["W"]);
add("K","Mg",-1,"Too much potassium reduces magnesium uptake",["M","W"]);
add("K","Ca",-1,"Too much potassium reduces calcium uptake",["M","W"]);
add("K","N",-1,"Only a large excess of potassium may limit ammonium nitrogen uptake",["W"],{note:"Short potassium is the more common problem in Pakistan."});
add("Mg","Ca",-1,"Too much magnesium can limit calcium",["W"]);
add("Mg","K",-1,"Too much magnesium can limit potassium",["W"]);
add("S","Mo",-1,"Too much sulfur can reduce molybdenum uptake",["M","W"]);
add("Zn","Fe",-1,"Too much zinc can limit iron",["M","W"]);
add("Zn","Mn",-1,"Too much zinc can limit manganese",["W"]);
add("Mo","Fe",-1,"Too much molybdenum can limit iron",["W"]);
add("Mn","Fe",-1,"Too much manganese competes with iron",["M","W","R"]);
add("Fe","Mn",-1,"Too much iron competes with manganese",["W","R"]);
add("Mn","Mo",-1,"Too much manganese can limit molybdenum",["W"]);
add("Mn","Mg",-1,"Too much manganese can limit magnesium",["W"]);
add("Cu","Fe",-1,"Too much copper can limit iron",["M","W"]);
add("Cu","Zn",-1,"Too much copper can limit zinc; studies do not all agree",["M","W","R"]);
add("Cu","Mn",-1,"Too much copper can limit manganese",["M","W"]);
add("Cu","Mo",-1,"Too much copper can limit molybdenum",["M","W"]);
add("Mo","Cu",-1,"Too much molybdenum can limit copper",["W"]);
add("OM","N",1,"Releases nitrogen as microbes break it down",["FAO80"]);
add("OM","P",1,"Releases phosphorus as microbes break it down",["FAO80"]);
add("OM","S",1,"Releases sulfur, and low organic matter goes with sulfur shortage",["W","FAO80"]);
add("OM","K",1,"Holds potassium on its surfaces",["M"]);
add("OM","Ca",1,"Holds calcium on its surfaces",["M"]);
add("OM","Mg",1,"Holds magnesium on its surfaces",["M"]);
add("OM","Zn",1,"Low organic matter goes with zinc shortage",["W"]);
add("OM","B",1,"Low organic matter goes with boron shortage",["W"]);
const SOILBLOCK={P:["High-lime soil","In high-lime soil, phosphorus is held on the soil and is harder to take up."],
 B:["High-lime soil","In high-lime, high-pH soil, boron can be less available to the crop.",["FAO16"]],
 Fe:["High-lime soil","In high-lime, high-pH soil, iron is harder for the crop to take up.",["FAO16"]],
 Zn:["High-lime soil","In high-lime, high-pH soil, zinc is held on the soil and is harder to take up.",["FAO16"]],
 Mn:["High-pH soil","In high-pH soil, manganese is less available to the crop.",["FAO16"]],
 Cu:["High-pH soil","In high-pH soil, copper is less available to the crop.",["FAO16"]]};
const SIGN={C:["none",[]],H:["wilt",[0,1,2,3,4,5]],O:["wilt",[0,1,2,3,4,5]],N:["vee",[0,1]],P:["purple",[0,1]],K:["margin",[0,1]],
Ca:["hook",[4,5]],Mg:["inter",[0,1]],S:["pale",[4,5]],B:["split",[4,5]],Cl:["spots",[0,1,2,3]],Cu:["tip",[4,5]],Fe:["ferro",[4,5]],Mn:["speck",[2,3,4,5]],
Mo:["mottle",[0,1,2,3]],Ni:["none",[]],Zn:["band",[2,3]],Co:["none",[]],Na:["none",[]],Si:["droop",[0,1,2,3,4,5]],OM:["none",[]]};
const LOSS={N:["gas","leach"],P:["lock","wash"],K:["lock","leach","straw"],Ca:["leach"],Mg:["leach"],S:["leach"],B:["leach","lock"],Cl:["leach"],Cu:["lock"],Fe:["lock"],Mn:["lock"],Zn:["lock"],Co:["lock"],Na:["build"],Si:["straw"],C:["gas"],OM:["gas"]};
const LOSSNAME={gas:"Into the air",leach:"Washed down",lock:"Held in the soil",wash:"Carried off",build:"Builds up",straw:"Taken off with straw"};
function route(sym){if(sym==="C")return["air","leafMid","stem","root","soil"];if(sym==="H")return["rain","surface","soil","root","stem","leafMid"];if(sym==="O")return["soil","root","stem","leafMid"];
 if(sym==="OM")return["manure","surface","soil"];
 const src=sym==="Na"?"rain":(["N","P","K","S","Zn","B","Fe","Cu","Mn","Mo"].includes(sym)?"bag":"rock");
 const k=[src,"surface","soil","root","stem","leafMid"];if(["N","P","K","S","Zn"].includes(sym))k.push("grain");return k}
const TAGS={all:[["Fertiliser","bag"],["Rock and minerals","rock"],["Air","air"],["Rain and canal water","rain"],["Manure","manure"],["Soil","soil"],["Root","root"],["Stem: water and food tubes","stem"],["Older leaf","leafOld"],["Young leaf","leafYoung"],["Grain","grain"]],
 names:{bag:"Fertiliser",rock:"Rock and minerals",air:"Air",rain:"Water",manure:"Manure",surface:"Applied",soil:"In soil: ",root:"Root",stem:"Stem",leafOld:"Older leaf",leafMid:"Leaf",leafYoung:"Young leaf",grain:"Grain"}};
const STEPS=[["Where it comes from","raw"],["What brings it to the field","forms"],["What happens to it","convert"],["How the crop takes it","uptake"],["Its job in the plant","role"]];
const PLACES=[["Older, lower leaves",["N","P","K","Mg"],[0,1],"Lower"],["Young, top leaves or growing point",["S","Ca","B","Cu","Fe","Mn"],[4,5],"Top"],["Middle and young leaves",["Zn","Mn"],[2,3,4,5],"Middle"]];
const WARN="Check these first: yellow rust (yellow powdery stripes that rub off on your fingers), aphids, dry soil, standing water after irrigation, salt, weedkiller injury and cold. Fertiliser will not cure rust or aphids.";
const SCENES=[["Sources","A nutrient starts in a fertiliser bag, in manure, in soil minerals, or in air and water.","bag"],
["Soil","In the soil it dissolves or changes form. Some is lost, and some is held back.","soil"],
["Root","The root takes it from soil water, in a dissolved form.","root"],
["Stem and leaf","Water carries it up. In the leaf it does its job, and a shortage shows first on old, middle or young leaves, depending on the nutrient.","leafMid"],
["Grain","A crop needs all its nutrients together to fill the grain. More nitrogen cannot make up for a missing one.","grain"]];
const T={
 title:"Nutrients from field to grain",
 message:"A crop needs all its nutrients together. More nitrogen cannot fix every problem.",
 soils:"Most Pakistan soils are high in lime, alkaline and low in organic matter. This makes phosphorus, zinc, iron and boron harder for crops to get.",
 guide:"A learning guide, not a fertiliser recommendation. Confirm any shortage with a soil or leaf test or an agronomist.",
 structural:"Structural: from air and water",
 omNote:"Organic matter is not a nutrient. It supplies and holds nutrients.",
 lost:"Where it is lost or stuck.",held:"Where it is held.",
 shortage:"Shortage",excessOrShortage:"Excess or shortage",showsFirst:": shows first on ",
 inPlant:"Movement in the plant: ",inSoil:"Movement in the soil: ",
 helpsHead:"What helps ",blocksHead:"What can block it",itHelps:"It helps",itBlocks:"It can block",
 excess:"This happens when one nutrient is far in excess.",potash:" Most Pakistan soils and crops get too little potash, not too much.",
 phos:" Most Pakistan soils are short of phosphorus, not over-supplied.",
 noHelp:"No helping nutrient is listed.",noBlock:"None listed. A soil or leaf test can show other causes.",
 checkTitle:"Check before adding urea",checkAsk:"Where did the problem show first on your wheat?",unsureTitle:"Whole plant, or not sure",
 unsure:"A pale whole plant can be nitrogen shortage. Water stress, waterlogging, salt, pests or disease can look similar.",
 thenConfirm:" Then confirm with a soil or leaf test, or ask an agronomist.",
 ageing:" Lower leaves also turn yellow with normal ageing near maturity.",
 compare:"Pictures are only a guide: read the words. Compare the signs.",
 proof:"A sign alone is not proof. Confirm with a soil or leaf test, or ask an agronomist, before you add fertiliser.",
 linksTitle:"Help and block links",linksCount:" links.",
 helps:"helps",tiesUp:"can tie up",blocks:"can block",
 looksLike:"Looks most like: ",shortageWord:" shortage",possible:"Possible match only, not a diagnosis.",
 worksWith:"works with",blocksLegend:"can block, only in large excess",soilLegend:"Soil condition",diagram:"Show diagram",showsHere:"Shows first here",
 correct:"Correct.",wrong:"Not this one.",
 afterQuiz:"Talk about the ones you missed. Open the nutrient and follow its journey.",
 leafAlt:"Close-up of one leaf showing this shortage"};
const KQ=" This needs a large excess. Most Pakistan soils and crops get too little potash.",PQ=" Most Pakistan soils are short of phosphorus, not over-supplied.";
const QUIZ={look:"Look at the plant. ",      /* said before a sign question when the 3D plant is on screen beside it */
 signs:{N:["Zn","K","Fe"],K:["N","Fe","S"],Mg:["Fe","K","B"],Fe:["Mg","N","K"],S:["N","K","Ca"],Zn:["N","P","Ca"]},
 spare:["K","Ca","B","Zn","Fe"],main:["yellow","pale"],
 blocks:[["Zn","P",["K","S","Mo"],PQ],["Mg","K",["P","Zn","Mo"],KQ],["Ca","K",["P","Fe","Mo"],KQ],["Fe","Mn",["K","S","N"]," In Pakistan, high lime and pH are the more common reason."]],
 fixed:[{q:"A young wheat leaf is yellow. What do you do first?",a:"Find out which nutrient or problem it is",o:["Find out which nutrient or problem it is","Add more urea at once","Spray for yellow rust at once","Wait until harvest"],why:"Yellowing has many causes. More nitrogen fixes only a nitrogen shortage."},
  {q:"Urea is applied to the field. What happens to its nitrogen?",a:"The crop takes a part; some can be lost or tied up",o:["The crop takes a part; some can be lost or tied up","The crop takes all of it","It all stays in the soil until next season","It all turns into potash"],why:"Nitrogen can go into the air as gas, wash down as nitrate or be tied up by microbes."},
  {q:"What happens to most phosphorus applied to a high-lime soil in its first year?",a:"Much of it is held by the soil in the first year",o:["Much of it is held by the soil in the first year","It goes into the air as gas","It washes down very fast","It turns into nitrogen"],why:"The crop takes only a small part of it in the year it is applied. The rest is not lost, but later crops get it slowly."},
  {q:"Which of these releases nitrogen, phosphorus and sulfur slowly in the soil?",a:"Organic matter",o:["Organic matter","Common salt","Sand","Clay"],why:"Microbes break it down and release these nutrients."}]};
const signTier=s=>SIGN[s][1].map(i=>i>>1),signWords=s=>QUIZ.main.filter(w=>new RegExp(w,"i").test(N[s].signs));
const quizClash=(s,x)=>signTier(s).some(t=>signTier(x).includes(t))&&signWords(s).some(w=>signWords(x).includes(w));
function signWrong(s){const o=QUIZ.signs[s].filter(x=>!quizClash(s,x));
 for(const x of QUIZ.spare){if(o.length>=3)break;if(x!==s&&!o.includes(x)&&!quizClash(s,x))o.push(x)}return o}
function quizBank(look){
 const wheat=t=>t.split(/\. (?=[A-Z])/).find(x=>CARD.first.test(x))||t;
 const sign=Object.keys(QUIZ.signs).map(s=>({kind:"sign",plant:s,q:`${look?QUIZ.look:""}${wheat(N[s].signs)}. It shows first on: ${N[s].where.toLowerCase()}. Which nutrient is short?`,o:[s,...signWrong(s)].map(x=>N[x].name),a:N[s].name,why:`This is the usual pattern for ${N[s].name.toLowerCase()} shortage. Confirm with a test.`}));
 const block=QUIZ.blocks.map(([t,a,w,more])=>({kind:"block",q:`Too much of which nutrient can block ${N[t].name.toLowerCase()}?`,o:[a,...w].map(x=>N[x].name),a:N[a].name,why:L.find(l=>l.a===a&&l.b===t&&l.t<0).x+"."+more}));
 return sign.concat(block,QUIZ.fixed.map(x=>Object.assign({kind:"fixed"},x)))}
const PH={row:"Soil pH: why high-lime soil holds nutrients back",why:"Why? See soil pH",eyebrow:"Soil",title:"Soil pH and high-lime soil",
 s1:{h:"What pH is",lead:"pH tells whether something is acidic, neutral or alkaline.",
  cells:["Acidic: pH below 7, like lemon juice.","Neutral: pH 7, like pure water.","Alkaline: pH above 7, like soapy water."],
  p:["The more hydrogen there is, the lower the pH.","Soil pH affects how easily the crop gets its nutrients."]},
 s2:{h:"The pH scale",low:"low",high:"high",neutral:"7 neutral",most:"Most of our soils",
  p:["pH is a number on the soil test report.","Each step of 1 is a 10 times difference.","In Punjab, 69 of every 100 soil samples had a pH above 8."],
  src:"Punjab soil testing programme, about 2016 to 2018."},
 s3:{h:"Why our soils have a high pH",
  p:["Rain is low, so carbonate is not washed out of the soil.","The material the soil formed from already holds calcium carbonate, which is lime.","Many tube-well waters carry bicarbonate.","Where sodium carbonate collects, the pH is higher still."],
  acid:"Acid soil forms where heavy rain washes calcium and similar elements down, where every crop takes them off the field, and where some nitrogen fertilisers are used for many years. Punjab has very little acid soil."},
 s4:{h:"What a high pH does",
  rows:[["N","Some of the urea left on the soil surface turns to gas and is lost.","losses"],["P","The soil holds phosphorus, and the crop gets it slowly.","links"],["Zn","Zinc is less available to the crop.","links"],
   ["Fe","","links"],["Mn","","links"],["Cu","","links"],["B","","links"]],
  src:"Source: VAN basics course, lesson 4",
  ca:"A soil high in calcium does not by itself mean the crop has the calcium it needs."},
 s5:{h:"What can be changed",lead:"pH is not easy to change, but the way fertiliser is applied can be changed.",
  rows:["Place fertiliser in lines.","Cover urea with soil.","Give urea in splits, when the crop needs it.","Give zinc and phosphorus separately."]},
 s6:"If the pH is above 8.5, get the soil tested for sodium.",
 src:"VAN basics course, lesson 4: soil pH and salinity."};
const CARD={first:/^(In wheat:|Wheat may)/,keep:/never apply|Rare in wheat/},NOPIC=["Ni"];
const CHECK={Ca:["Young leaves hooked and distorted with burnt edges; growing point dies","Rare in wheat; check weedkiller injury first."]};
return {N,GROUPS,ORDER,SRC,L,SOILBLOCK,SIGN,LOSS,LOSSNAME,route,TAGS,STEPS,PLACES,WARN,SCENES,T,QUIZ,quizBank,quizClash,CARD,NOPIC,PH,CHECK};
})();
;
const LeafArt=(()=>{
"use strict";
const {SIGN,T}=Content;
const PAL={leaf:"#3F7A45",shade:"#2D5A3C",line:"#3E5A2E",stem:"#6E8F45",rib:"#F4F1E8",yellow:"#E2C044",pale:"#D8D98A",white:"#EFE9D6",purple:"#6E3B5E",scorch:"#8A5A2B",fleck:"#7A6A58",dark:"#3A2E22"};
const TOKEN={leaf:"--scene-leaf",shade:"--scene-leaf-shade",line:"--scene-leaf-line",stem:"--scene-stem",rib:"--scene-prill",yellow:"--sign-yellow",pale:"--sign-pale",white:"--sign-white",purple:"--sign-purple",scorch:"--sign-scorch",fleck:"--sign-fleck",dark:"--sign-dark"};
let palRead=false;
function pal(){if(palRead)return PAL;palRead=true;
 try{const cs=getComputedStyle(document.getElementById("app")||document.documentElement);for(const k in TOKEN){const v=cs.getPropertyValue(TOKEN[k]).trim();if(v)PAL[k]=v}}catch(_){}
 return PAL}
let seed=23;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const BASE={ok:["leaf"],palegreen:["leaf",["pale",.42]],vee:["leaf",["pale",.42]],purple:["shade"],margin:["leaf"],hook:["leaf",["pale",.2]],inter:["yellow"],pale:["pale"],
 split:["leaf"],spots:["leaf",["scorch",.2]],tip:["leaf",["pale",.5]],ferro:["pale",["white",.6]],speck:["leaf",["pale",.3]],mottle:["leaf",["pale",.55]],dark:["leaf"],band:["leaf"]};
function paint(g,kind,M){
 const C=pal(),s=M.s,B=!!M.bold,bk=B?1.9:1;seed=97;
 const strip=(t0,t1,f0,f1,col,a)=>{g.globalAlpha=a==null?1:a;g.fillStyle=col;g.beginPath();
  for(let k=0;k<=60;k++){const t=t0+(t1-t0)*k/60;g.lineTo(...M.P(t,f0(t)))}for(let k=60;k>=0;k--){const t=t0+(t1-t0)*k/60;g.lineTo(...M.P(t,f1(t)))}
  g.closePath();g.fill();g.globalAlpha=1};
 const all=(col,a,t0,t1)=>strip(t0||0,t1==null?1:t1,()=>-1.1,()=>1.1,col,a);
 const line=(v,col,lw,t0,t1,a)=>{g.globalAlpha=a==null?1:a;g.strokeStyle=col;g.lineWidth=lw*s;g.lineCap="butt";g.beginPath();
  const a0=t0==null?0:t0,a1=t1==null?1:t1;for(let k=0;k<=48;k++){const t=a0+(a1-a0)*k/48;g.lineTo(...M.P(t,v))}g.stroke();g.globalAlpha=1};
 const blob=(t,v,rt,rv,col,a,rough)=>{g.globalAlpha=a==null?1:a;g.fillStyle=col;g.beginPath();const n=16,ph=rnd()*7,r0=rough||0;
  for(let k=0;k<n;k++){const an=k/n*6.2832,r=1+r0*Math.sin(an*3+ph)+r0*.6*Math.sin(an*5+ph*2);g.lineTo(...M.P(t+Math.cos(an)*rt*r,v+Math.sin(an)*rv*r))}
  g.closePath();g.fill();g.globalAlpha=1};
 const dot=(t,v,r,col,a)=>blob(t,v,r*bk/760,r*bk/50,col,a,0);
 const b=BASE[kind]||BASE.ok;all(C[b[0]]);b.slice(1).forEach(w=>all(C[w[0]],w[1]));
 const ownVeins=kind==="inter"||kind==="ferro"||kind==="speck";
 if(!ownVeins)[-.75,-.5,-.25,.25,.5,.75].forEach(v=>line(v,C.line,1.6,.03,.97,.22));
 if(kind==="vee"){for(let i=0;i<6;i++)all(C.yellow,.26,.28+i*.05,1);all(C.yellow,1,.58,1)}
 if(kind==="purple"){all(C.purple,.18,0,.2);for(let i=0;i<4;i++)all(C.yellow,.3,.54+i*.05,1);all(C.scorch,1,B?.74:.8,1);all(C.dark,.28,.93,1)}
 if(kind==="margin"){const m=t=>Math.min(1.1,(B?.34:.16)+.4*(t-.2)/.6+.05*Math.sin(t*61)+.03*Math.sin(t*147)+(t>.82?(t-.82)*7:0));
  [-1,1].forEach(sg=>{strip(.2,1,t=>sg*(1-m(t)),()=>sg*1.1,C.scorch);if(!B)strip(.32,1,t=>sg*(1-m(t)*.4-.035*Math.sin(t*93+sg)),()=>sg*1.1,C.dark)})}
 if(kind==="hook"){[-1,1].forEach(sg=>strip(.12,1,t=>sg*((B?.5:.72)-.06*Math.sin(t*70+sg)),()=>sg*1.1,C.scorch));all(C.scorch,1,B?.86:.94,1)}
 if(kind==="inter"){[.33,.66].forEach(v=>[-1,1].forEach(sg=>strip(0,1,()=>sg*(v-.07),()=>sg*(v+.07),C.leaf)));
  strip(0,1,()=>-.09,()=>.09,C.leaf);[-1,1].forEach(sg=>strip(0,1,()=>sg*.93,()=>sg*1.1,C.leaf));all(C.leaf,1,0,.035);
  [[.2,.2],[.33,-.5],[.46,.5],[.58,-.2],[.7,.2],[.82,-.5]].forEach(q=>dot(q[0]+rnd()*.03,q[1],6,C.scorch))}
 if(kind==="ferro"){(B?[.62]:[.3,.6,.9]).forEach(v=>[-1,1].forEach(sg=>line(sg*v,C.leaf,B?7:4,0,.985)));line(0,C.leaf,B?9:7,0,.99)}
 if(kind==="speck"){[.2,.5,.8].forEach(v=>[-1,1].forEach(sg=>{let t=.05+rnd()*.05;while(t<.93){const len=.03+rnd()*.1,e=Math.min(.95,t+len);
    strip(t,e,()=>sg*(v-.13),()=>sg*(v+.13),C.pale,B?.6:.26);strip(t+.012,e-.012,()=>sg*(v-.075),()=>sg*(v+.075),C.pale,.3);strip(t+.024,e-.024,()=>sg*(v-.035),()=>sg*(v+.035),C.pale,.4);t+=len+.012+rnd()*.05}}));
  for(let i=0;i<(B?22:40);i++)dot(.07+rnd()*.86,rnd()*1.7-.85,2.6+rnd()*2,C.fleck);line(0,C.leaf,4,0,.97,.6)}
 if(kind==="band")[-1,1].forEach(sg=>{strip(.2,.8,t=>sg*(.2+.03*Math.sin(t*40)),t=>sg*(.2+.56*Math.pow(Math.sin(Math.PI*(t-.2)/.6),.45)+.03*Math.sin(t*55+sg)),C.white);
  [.33,.5,.67].forEach((t,i)=>blob(t+rnd()*.03,sg*(.46+(i%2?.04:-.03)),.055,.15,C.scorch,.45,.22))});
 if(kind==="spots"&&B)all(C.yellow,.34);
 if(kind==="spots")[[.16,-.3,17,2],[.24,.45,15,1],[.33,-.05,18,0],[.42,-.55,15,2],[.47,.38,19,1],[.57,-.2,16,0],[.64,.5,14,2],[.71,-.5,15,1],[.79,.1,16,2],[.88,-.12,11,0]].forEach(q=>{
  const r=q[2]*.72*(B?2.3:1);if(q[3]<2)blob(q[0],q[1],r/760,r/50,C.yellow,1,.1);if(q[3]>0)blob(q[0],q[1],r*(q[3]<2?.6:.9)/760,r*(q[3]<2?.6:.9)/50,C.scorch,1,.1)});
 if(kind==="tip"){all(C.white,1,B?.58:.66,1);all(C.pale,.3,.86,1)}
 if(kind==="mottle"){if(B)all(C.pale,.3);for(let i=0;i<17;i++)blob(.08+i*.05+rnd()*.03,(i%3-1)*.42+rnd()*.2-.1,.028+rnd()*.03,.2+rnd()*.22,i%2?C.leaf:C.pale,i%2?.5:.95,.28);
  [-1,1].forEach(sg=>{strip(.08,.985,()=>sg*.7,()=>sg*1.1,C.shade,.5);line(sg*.7,C.line,2.6,.08,.97);strip(.16,1,t=>sg*(.89-.03*Math.sin(t*80)),()=>sg*1.1,C.scorch)})}
 if(kind==="dark")all(C.dark,1,.85,1);
 strip(0,1,()=>0,()=>1.1,C.dark,.07)}
function shape(kind){const X0=62,Y0=142,L=kind==="band"?690:kind==="dark"?670:762,W=kind==="band"?40:50;
 const y0=t=>Y0-12*Math.sin(Math.PI*t)+8*t*t;
 const mid=t=>{let x=X0+t*L,y=y0(t);
  if(kind==="hook"&&t>.7){const a=(t-.7)/.3*3.5,r=36;x=X0+.7*L+Math.sin(a)*r*1.4;y=y0(.7)+(1-Math.cos(a))*r}
  if(kind==="tip"&&t>.72){const u=(t-.72)/.28;y+=u*u*40;x-=u*u*12}
  return[x,y]};
 const wid=t=>{const base=W*Math.min(1,.55+t*3);let w=base*Math.pow(Math.max(0,1-Math.pow(t,2.4)),1.05);
  if(kind==="dark")w=base*(t<.84?1-.1*t:.916*Math.sqrt(Math.max(0,1-Math.pow((t-.84)/.16,2))));
  if(kind==="hook")w*=(.86+.1*Math.sin(t*26))*(t>.7?1-.35*(t-.7)/.3:1);
  if(kind==="tip"){w=base*Math.pow(Math.max(0,1-Math.pow(t,5)),.8);if(t>.66){const u=(t-.66)/.34;w*=1-.4*Math.min(1,u*2.6);w*=Math.max(.05,Math.abs(Math.cos(Math.PI*Math.min(1,Math.max(0,(u-.34)/.4)))))}}
  return w};
 return {mid,wid,L,X0}}
const cache={},NOTCH=[.5,.585,.67,.755],NOWHEAT={Ni:1};
function pic(sym){const kind=(SIGN[sym]||["none"])[0];if(kind==="none"||kind==="wilt"||kind==="droop"||NOWHEAT[sym])return"";
 if(cache[sym])return cache[sym];
 const c=document.createElement("canvas");c.width=840;c.height=280;const g=c.getContext("2d"),C=pal(),sh=shape(kind);
 const P=(t,v)=>{const a=sh.mid(Math.max(0,t-.004)),b=sh.mid(Math.min(1,t+.004)),m=sh.mid(Math.max(0,Math.min(1,t))),dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,w=sh.wid(Math.max(0,Math.min(1,t)))*v;return[m[0]-dy/d*w,m[1]+dx/d*w]};
 const edge=(t,sg)=>{let v=1;
  if(kind==="margin"&&t>.3)v-=.07*Math.max(0,Math.sin(t*88+sg*2));
  if(kind==="split"&&sg<0)NOTCH.forEach(n=>{v-=.44*Math.max(0,1-Math.abs(t-n)/.013)});
  return sg*v};
 const n=420,outline=()=>{g.beginPath();for(let k=0;k<=n;k++)g.lineTo(...P(k/n,edge(k/n,-1)));for(let k=n;k>=0;k--)g.lineTo(...P(k/n,edge(k/n,1)));g.closePath()};
 const hole=()=>{const a=.4,b=.7;g.moveTo(...P(a,.15));for(let k=0;k<=40;k++){const t=a+(b-a)*k/40;g.lineTo(...P(t,.16+.36*Math.sin(Math.PI*k/40)))}for(let k=40;k>=0;k--){const t=a+(b-a)*k/40;g.lineTo(...P(t,.16-.02*Math.sin(Math.PI*k/40)))}g.closePath()};
 g.lineJoin="round";
 const hw=sh.wid(0)+4,y=sh.mid(0)[1];g.fillStyle=C.stem;g.strokeStyle=C.line;g.lineWidth=4;g.beginPath();g.rect(12,y-hw,sh.X0-8,hw*2);g.fill();
 if(kind==="purple"){g.globalAlpha=.18;g.fillStyle=C.purple;g.fill();g.globalAlpha=1}
 g.globalAlpha=.1;g.fillStyle=C.dark;g.fillRect(12,y,sh.X0-8,hw);g.globalAlpha=1;g.stroke();
 g.save();outline();if(kind==="split")hole();g.clip("evenodd");paint(g,kind,{P,s:1});g.restore();
 if(kind!=="inter"&&kind!=="ferro"&&kind!=="speck"){g.strokeStyle=C.rib;g.lineWidth=4;g.lineCap="round";g.beginPath();const t1=kind==="tip"?.74:kind==="dark"?.84:.93;for(let k=0;k<=60;k++)g.lineTo(...P(t1*k/60,0));g.stroke()}
 g.strokeStyle=C.line;g.lineWidth=4;outline();g.stroke();
 if(kind==="split"){g.beginPath();hole();g.stroke()}
 g.strokeStyle=C.rib;g.lineWidth=3;g.globalAlpha=.85;g.beginPath();g.moveTo(sh.X0+3,y-hw+5);g.lineTo(sh.X0+3,y+hw-5);g.stroke();g.globalAlpha=1;
 return cache[sym]=`<img class="leafpic" alt="${T.leafAlt}" src="${c.toDataURL()}">`}
function strip3d(g,kind,x,y,w,h){const C=pal(),P=(t,v)=>[x+t*w,y+h/2+v*h/2];
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();paint(g,BASE[kind]?kind:"ok",{P,s:w/760,bold:true});
 if(kind!=="inter"&&kind!=="ferro"&&kind!=="speck"){g.strokeStyle=C.rib;g.lineWidth=Math.max(2,h*.07);g.beginPath();g.moveTo(x,y+h/2);g.lineTo(x+w*(kind==="tip"?.6:kind==="dark"?.84:.95),y+h/2);g.stroke()}
 g.strokeStyle=C.line;g.lineWidth=Math.max(1.5,h*.05);g.beginPath();g.moveTo(x,y+1);g.lineTo(x+w,y+1);g.moveTo(x,y+h-1);g.lineTo(x+w,y+h-1);g.stroke();
 if(kind==="split"){g.globalCompositeOperation="destination-out";g.beginPath();g.moveTo(...P(.3,.14));for(let k=0;k<=20;k++)g.lineTo(...P(.3+.5*k/20,.14+.62*Math.sin(Math.PI*k/20)));g.closePath();g.fill();
  NOTCH.forEach(n=>{g.beginPath();g.moveTo(...P(n-.035,-1.05));g.lineTo(...P(n,-.3));g.lineTo(...P(n+.035,-1.05));g.closePath();g.fill()});g.globalCompositeOperation="source-over"}
 g.restore()}
return {pic,paint:strip3d,noWheat:Object.keys(NOWHEAT)};
})();
;
const UI=(()=>{
"use strict";
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const app=$("#app"),panel=$("#panel"),over=$("#stage-over"),stageEl=$("#stage"),canvas=$("#view");
const {N,GROUPS,ORDER,SRC,L,SOILBLOCK,SIGN,LOSSNAME,route,STEPS,PLACES,WARN,SCENES,T,quizBank,CARD,NOPIC,PH,CHECK}=Content;
const TSUF=document.title.startsWith(T.title)?document.title.slice(T.title.length):"";
const QLOOK=Content.QUIZ.look;
const UR=Content.UR||{};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const LOSS=JSON.parse(JSON.stringify(Content.LOSS));
const sceneSrc=[...document.querySelectorAll("link[data-scene][href]")].map(l=>l.getAttribute("href"));
const sceneHere=()=>{try{return typeof Scene!=="undefined"&&!!Scene&&typeof Scene.init==="function"}catch(_){return false}};
let hasScene=sceneHere();
const lazy=!hasScene&&sceneSrc.length>0,SCENE_WAIT=25000;
let ok=(hasScene||lazy)&&(()=>{try{const c=document.createElement("canvas"),g=c.getContext("webgl2")||c.getContext("webgl"),x=g&&g.getExtension("WEBGL_lose_context");
 if(x)x.loseContext();return !!g}catch(_){return false}})();
let live3=false,queue=[];
const S=(n,...a)=>{if(!hasScene){if(lazy&&ok)queue.push([n,a]);return}if(typeof Scene[n]!=="function")return;if(!live3){if(ok)queue.push([n,a]);return}return Scene[n](...a)};
const Art=typeof LeafArt!=="undefined"?LeafArt:{pic:()=>""};
const pic=s=>NOPIC.includes(s)?"":Art.pic(s);
const scene3=lazy||(hasScene&&typeof Scene.sign==="function"&&Scene.sign.length>=2),strawName=LOSSNAME.straw,LNAME=Object.assign({},LOSSNAME);
if(ok&&!scene3){delete LOSSNAME.straw;for(const k in Content.LOSS)Content.LOSS[k]=Content.LOSS[k].map(x=>x==="straw"?"wash":x)}
const sign2=()=>ok&&scene3,hasStraw=()=>ok&&scene3;

const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const low=s=>s.charAt(0).toLowerCase()+s.slice(1);
const ms=v=>parseFloat(getComputedStyle(app).getPropertyValue(v))||0;
const desk=matchMedia("(min-width:1001px)");
const probe=document.createElement("i");probe.style.cssText="position:absolute;visibility:hidden;pointer-events:none;width:0;left:0;top:0";app.appendChild(probe);
const px=v=>{probe.style.height=`var(${v})`;return probe.offsetHeight};
const ur=k=>`<span class="ur" lang="ur" dir="rtl" data-ur="${k}">${UR[k]?esc(UR[k]):""}</span>`;
const svg=(d,w,h,c)=>`<svg class="${c||"ic"}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${d}</svg>`;
const I={go:svg('<path d="M4 10h12M11 5l5 5-5 5"/>',20,20),prev:svg('<path d="M12 4l-6 6 6 6"/>',20,20),next:svg('<path d="M8 4l6 6-6 6"/>',20,20),
 out:svg('<path d="M7 5h8v8M15 5L5 15"/>',20,20)};
const END={help:svg('<path d="M1 6h14M11 2l5 4-5 4"/>',18,12,"end"),block:svg('<path d="M1 6h14M16 1v10"/>',18,12,"end"),work:svg('<path d="M1 6h16"/>',18,12,"end")};
const MARK={gas:'<path d="M10 30c-3-4 3-6 0-10s3-6 0-10M18 30c-3-4 3-6 0-10s3-6 0-10M26 30c-3-4 3-6 0-10s3-6 0-10"/>',
 leach:'<path d="M10 6v5M10 15v5M10 24v5M18 9v5M18 18v5M18 27v3M26 6v5M26 15v5M26 24v5"/>',
 lock:'<path d="M11 8H7v20h4M25 8h4v20h-4"/><circle class="dot" cx="14" cy="14" r="2.2"/><circle class="dot" cx="21" cy="18" r="2.2"/><circle class="dot" cx="15" cy="23" r="2.2"/>',
 wash:'<path d="M4 12h17M10 18h22M4 24h17M28 14l4 4-4 4"/>',
 build:'<path d="M4 27h28M7 21l4-4M14 22l4-5M21 21l4-4M28 22l3-4"/>',
 straw:'<path d="M6 28l9-16M11 29l8-17M16 29l7-16M21 28l6-14M8 21h17M27 9l4-4M31 10V5h-5"/>'};
const mark=k=>svg(MARK[k]||"",36,36,"mark");
function pm(leaves){const t=new Set(leaves.map(i=>i>>1)),on=k=>t.has(k)?' class="on"':"";
 const pair=(k,y,r)=>`<path${on(k)} d="M15 ${y}C${15-4*r} ${y-5} ${15-9*r} ${y-6} ${15-13*r} ${y-4}C${15-9*r} ${y-2.5} ${15-4*r} ${y-1} 15 ${y}zM15 ${y}C${15+4*r} ${y-5} ${15+9*r} ${y-6} ${15+13*r} ${y-4}C${15+9*r} ${y-2.5} ${15+4*r} ${y-1} 15 ${y}z"/>`;
 return svg(`<line x1="15" y1="43" x2="15" y2="12"/><path class="pm-ear" d="M15 1c2.6 2.4 2.6 8 0 11c-2.6-3-2.6-8.6 0-11z"/>${pair(0,39,1)}${pair(1,30,1)}${pair(2,21,.78)}`,30,44,"pm")}
const TIER=["lower","top","middle"];                       /* the order of Content.PLACES */
function tierOf(leaves){const t=[...new Set(leaves.map(i=>i>>1))];return t.length===1?["lower","middle","top"][t[0]]:"plant"}

function sents(t){const out=[];let s=0;for(let i=0;i<t.length-2;i++)if(t[i]==="."&&t[i+1]===" "&&/[A-Z]/.test(t[i+2])){out.push(t.slice(s,i));s=i+2}out.push(t.slice(s).replace(/\.$/,""));return out}

let rested=false,resizeT=0,dg=null,pick=false,scr="";
function stage(mode,keep){if(!ok&&mode==="full"&&!keep)mode="compact";
 if(app.dataset.stage!==mode){app.dataset.stage=mode;clearTimeout(resizeT);if(mode!=="none")resizeT=setTimeout(()=>S("resize"),ms("--t-view")+40)}}
const rest=on=>{if(rested!==on){rested=on;S("rest",on)}};
function draw(sym){rest(false);S("show",sym||null);if(sign2())S("sign",null)}
function cover(on){dg=on||null;over.hidden=!on;app.classList.toggle("dgm",!!on);if(!on)over.innerHTML=""}
const canPick=()=>px("--stage-h")>=260;
const shortPhone=()=>!desk.matches&&innerHeight<700;
function pageTo(y,smooth){y=Math.max(0,Math.round(y));smooth=!!smooth&&ms("--t-view")>0;const l=window.VANSite&&window.VANSite.lenis;
 if(l&&typeof l.scrollTo==="function")try{if(l.resize)l.resize();l.scrollTo(y,{immediate:!smooth,force:true});return}catch(_){}
 try{scrollTo({top:y,behavior:smooth?"smooth":"instant"})}catch(_){scrollTo(0,y)}}
function reveal(el){if(!el)return;const r=el.getBoundingClientRect(),cs=getComputedStyle(el),top=(desk.matches?0:px("--nav-clear"))+(parseFloat(cs.scrollMarginTop)||0),bot=innerHeight-(parseFloat(cs.scrollMarginBottom)||0);
 if(r.bottom>bot)pageTo(scrollY+Math.min(r.bottom-bot,r.top-top));else if(r.top<top)pageTo(scrollY+r.top-top)}
let backT=0;
function restore(y){if(typeof y!=="number")return;clearTimeout(backT);clearTimeout(listT);const k=cur;pageTo(y);
 backT=setTimeout(()=>{if(cur===k)pageTo(y)},ms("--t-view")+90)}      /* again when the drawing has its height */
let listT=0;
function toList(){const t=$(".nback",panel);clearTimeout(listT);if(!dg||!shortPhone()||!t)return;
 const y=()=>Math.max(0,t.getBoundingClientRect().top+scrollY-stageEl.offsetHeight+px("--stage-h")-px("--nav-clear")-4);
 pageTo(y());listT=setTimeout(()=>{if(dg&&t.isConnected&&shortPhone())pageTo(y())},ms("--t-view")+90)}
function picking(on){on=on&&canPick();if(on||pick){pick=on;S("onPick",on?t=>{if(PLACES[t])go("#check="+t)}:null)}}
function heroTop(){const t=$(".hero__txt",panel);if(!t||app.dataset.stage!=="hero")return false;const y=Math.round(t.getBoundingClientRect().bottom-stageEl.getBoundingClientRect().top);
 if(stageEl.style.getPropertyValue("--scene-hero-top")===String(y))return false;stageEl.style.setProperty("--scene-hero-top",y);return true}
function layout(){const m=app.dataset.stage;let flow=false;
 if(!desk.matches&&(m==="full"||m==="compact")){const pin=$(".tabs",panel);flow=innerHeight-px("--stage-h")-(pin?pin.offsetHeight:0)-px("--tabbar-h")<200
  ||scr==="ph"||(!!dg&&shortPhone())}
 app.classList.toggle("flow",flow);
 const top=$(".ntop",panel),tabs=$(".tabs",panel);
 const pinned=desk.matches?(top?parseFloat(getComputedStyle(top).top)+top.offsetHeight:px("--nav-clear")):flow?(tabs?tabs.offsetHeight:0):px("--stage-h")+(tabs?tabs.offsetHeight:0);
 app.style.setProperty("--pin",Math.round(pinned)+"px")}

const disc=s=>`<span class="chip__d">${s}</span>`;
function chip(s,kind,out){const w=kind?`<span class="chip__w">${kind==="help"?T.helps:kind==="work"?T.worksWith:T.blocks}${END[kind]}</span>`:"",b=`${disc(s)}<span>${N[s].name}</span>`;
 return `<a class="chip${kind?" chip--"+kind:""}${out?" chip--out":""}" href="#n=${s}&tab=${kind?"links":"journey"}">${out?w+b:b+w}</a>`}
const srcLine=s=>`${s.length>1?"Sources":"Source"}: ${s.map(k=>SRC[k].short).join(", ")}`;
const kindOf=l=>l.w?"work":l.t>0?"help":"block";
const linkRows=(list,s,side,id)=>list.map(l=>{const o=l.a===s?l.b:l.a;
 return `<li class="lrow" id="${id}${l.t>0?"h":"b"}-${o}">${chip(o,kindOf(l),side==="b")}<p class="lrow__x">${esc(l.x)}</p>${ur("L."+L.indexOf(l))}<p class="lrow__s">${srcLine(l.s)}</p></li>`}).join("");
const excessText=list=>list.length&&!(list.length===1&&/^Good for the crop/.test(list[0].x))?T.excess+(list.some(l=>l.a==="K")?T.potash:"")+(list.some(l=>l.a==="P")?T.phos:""):"";
const excessNote=list=>{const t=excessText(list);return t?`<p class="soft">${t}</p>`:""};
const why=`<p class="lrow__w"><a class="lnk" href="#ph">${PH.why}</a></p>`;
function blockList(s,id){const b=L.filter(l=>l.b===s&&l.t<0),soil=SOILBLOCK[s];
 return b.length||soil?`${excessNote(b)}<ul class="links">${linkRows(b,s,"a",id)}${soil?`<li class="lrow lrow--soil" id="${id}b-soil"><span class="cause"><i class="swatch"></i>${esc(soil[0])}</span><p class="lrow__x">${esc(soil[1])}</p>${ur("SOILBLOCK."+s)}${soil[2]?`<p class="lrow__s">${srcLine(soil[2])}</p>`:""}${why}</li>`:""}</ul>`:`<p class="soft">${T.noBlock}</p>`}
const where=d=>d.where!=="–"?esc(low(d.where)):"";

let shownAt=0;
function view(html,o){shownAt=Date.now();panel.innerHTML=`${html}<p class="guide">${T.guide}</p>${ur("T.guide")}`;
 const h=$("h1",panel);document.title=(h&&h.textContent!==T.title?`${h.textContent} · ${T.title}`:T.title)+TSUF;
 if(o&&o.nav){clearTimeout(backT);pageTo(0);if(h)h.focus({preventScroll:true})}
 layout();measure()}

const tile=s=>`<a class="tile" href="#n=${s}&tab=journey"><span class="tile__sym">${s}</span><span class="tile__name">${N[s].name}</span></a>`;
function showHome(o){scr="home";stage("hero");cover(false);picking(false);
 const row=(h,i,a,b)=>`<li><a class="ruled__row" href="${h}"><span class="fig">0${i}</span><span>${a}${b?`<small>${b}</small>`:""}</span>${I.go}</a></li>`;
 view(`<section class="hero"><div class="hero__txt"><p class="eyebrow">Vitalytics · Nutrient guide</p><h1 tabindex="-1">${T.title}</h1>${ur("T.title")}<p class="lead">${T.message}</p>${ur("T.message")}</div>
<div class="hero__cta"><a class="btn btn--amber" href="#check">Yellow leaf? Check before adding urea</a></div></section>
<section class="band band--clay"><div class="wrap"><p class="cap">A simple drawing, not to scale.</p><ul class="ruled">${row("#tour=1",1,"Start the tour",`${SCENES.length} stops`)}${row("#quiz",2,"Quiz","10 questions")}${row("#sources",3,`${T.linksTitle}, with sources`,`${L.length}${T.linksCount}`.replace(/\.$/,""))}${row("#ph",4,PH.row,"")}</ul></div></section>
<section class="band"><div class="wrap"><h2 class="band__h">Choose a nutrient</h2><div class="groups">${GROUPS.map(([g,l])=>`<section class="grp" style="--n:${l.length}"><h3 class="grp__h">${g}</h3>${ur("GROUPS."+g)}<div class="tiles">${l.map(tile).join("")}</div></section>`).join("")}</div>
<p class="soils">${T.soils}</p>${ur("T.soils")}</div></section>`,o);
 heroTop();draw(null);S("frame","field")}

const TABS=[["journey","Journey"],["losses","Losses"],["shortage","Shortage"],["links","Helps and blocks"]];
const near=(s,d)=>ORDER[(ORDER.indexOf(s)+d+ORDER.length)%ORDER.length];
function tabJourney(s){const d=N[s],a=route(s),at=k=>a.includes(k)?k:"soil";
 const place=[a[0],a[0],"soil",s==="C"?"leafMid":at("root"),s==="OM"?"soil":"leafMid"];
 return `${s==="OM"?`<p class="note">${T.omNote}</p>${ur("T.omNote")}`:""}<ol class="steps">${STEPS.map((x,i)=>`<li><button type="button" class="step" aria-expanded="false" data-at="${place[i]}"><span class="step__n">${i+1}</span><span class="step__h">${x[0]}</span><span class="step__t">${esc(d[x[1]])}</span>${ur(`N.${s}.${x[1]}`)}<span class="step__more" aria-hidden="true">More</span></button></li>`).join("")}</ol>`}
function tabLosses(s){const d=N[s];
 return `<p class="fact"><b>${s==="P"?T.held:T.lost}</b> ${esc(d.fate)}</p>${ur(`N.${s}.fate`)}${LOSS[s]?`<ul class="losses">${LOSS[s].map(k=>ok&&(k!=="straw"||hasStraw())?`<li><button type="button" class="loss" aria-pressed="false" data-loss="${k}">${mark(k)}<span>${LNAME[k]}</span></button></li>`:`<li><span class="loss loss--plain">${mark(k)}<span>${LNAME[k]}</span></span></li>`).join("")}</ul>`:""}`}
function tabShortage(s){const d=N[s],p=pic(s),w=where(d),mv=s==="OM"?[[T.inSoil,d.msoil]]:[[T.inPlant,d.mplant],[T.inSoil,d.msoil]];
 return `${p?`<figure>${p}</figure>`:""}<p class="where">${p?pm(SIGN[s][1]):""}<span>${s==="Na"?T.excessOrShortage:T.shortage}${w?T.showsFirst+w:""}.</span></p>
<p class="fact">${esc(d.signs)}</p>${ur(`N.${s}.signs`)}<dl class="pair">${mv.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}.</dd></div>`).join("")}</dl>`}
const linksOf=s=>({helps:L.filter(l=>l.t>0&&(l.b===s||(l.w&&l.a===s))),outH:L.filter(l=>l.a===s&&l.t>0&&!l.w),outB:L.filter(l=>l.a===s&&l.t<0)});
const hasDiagram=s=>s!=="OM"&&(L.some(l=>l.b===s||(l.w&&l.a===s))||!!SOILBLOCK[s]);
function tabLinks(s){const d=N[s],{helps,outH,outB}=linksOf(s);
 return `${hasDiagram(s)?`<p class="dgshow"><button type="button" class="lnk" data-act="diagram">${T.diagram}</button></p>`:""}${s==="OM"?"":`<h2 class="h-sec">${T.helpsHead}${d.name.toLowerCase()}</h2>${helps.length?`<ul class="links">${linkRows(helps,s,"a","in")}</ul>`:`<p class="soft">${T.noHelp}</p>`}
<h2 class="h-sec">${T.blocksHead}</h2>${blockList(s,"in")}`}${outH.length?`<h2 class="h-sec">${T.itHelps}</h2><ul class="links">${linkRows(outH,s,"b","out")}</ul>`:""}${outB.length?`<h2 class="h-sec">${T.itBlocks}</h2>${excessNote(outB)}<ul class="links">${linkRows(outB,s,"b","out")}</ul>`:""}`}
const BODY={journey:tabJourney,losses:tabLosses,shortage:tabShortage,links:tabLinks};
function sceneTab(s,tab){const has=tab==="links"&&diagram(s);
 stage("full",has);picking(false);
 if(has)return rest(true);
 cover(false);
 if(tab==="shortage"){draw(null);if(sign2())S("sign",s,T.showsHere);else S("sign",s);S("frame",tierOf(SIGN[s][1]))}
 else{draw(s);S("frame",tab==="losses"?"soil":"plant")}}
function tabInView(t){const c=t.parentElement;if(c.scrollWidth>c.clientWidth+1)c.scrollLeft=Math.max(0,t.offsetLeft-(c.clientWidth-t.offsetWidth)/2)}
function showN(s,tab,o){scr="n";const d=N[s],same=$(".scr--n",panel)&&panel.dataset.sym===s;
 const body=`${BODY[tab](s)}<p class="next"><a class="btn btn--ghost btn--small" href="#n=${near(s,1)}&tab=${tab}" data-nav="replace">Next: ${N[near(s,1)].name}</a></p>`;
 if(same){shownAt=Date.now();$$("[role=tab]",panel).forEach(t=>{const on=t.dataset.tab===tab;t.setAttribute("aria-selected",on);t.tabIndex=on?0:-1;if(on)tabInView(t)});
  $$(".nhead .rbtn",panel).forEach((a,i)=>a.setAttribute("href",`#n=${near(s,i?1:-1)}&tab=${tab}`));
  const b=$("#tabbody");b.setAttribute("aria-labelledby","tab-"+tab);b.innerHTML=body;b.classList.remove("tabbody");void b.offsetWidth;b.classList.add("tabbody");
  const y=desk.matches?$("#s1").getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle($(".ntop",panel)).top):$("#s2").getBoundingClientRect().bottom+scrollY-parseFloat(getComputedStyle($(".tabs",panel)).top);
  if(scrollY>y)pageTo(y);layout();measure()}
 else{view(`<div class="scr scr--n"><i class="sent" id="s1"></i><div class="ntop"><p class="nback"><a class="lnk lnk--back" href="#" data-nav="back">${I.prev}All nutrients</a><span class="eyebrow">${d.group==="Structural"?T.structural:d.group}${s==="OM"?"":` · ${d.sym}`}</span></p>
<header class="nhead"><a class="rbtn nhead__p" href="#n=${near(s,-1)}&tab=${tab}" data-nav="replace" aria-label="Previous nutrient: ${N[near(s,-1)].name}">${I.prev}</a>
<h1 class="h-title" tabindex="-1">${d.name}</h1>${ur(`N.${s}.name`)}
<a class="rbtn nhead__n" href="#n=${near(s,1)}&tab=${tab}" data-nav="replace" aria-label="Next nutrient: ${N[near(s,1)].name}">${I.next}</a></header><i class="sent" id="s2"></i>
<nav class="tabs" role="tablist" aria-label="${d.name}">${TABS.map(([k,t],i)=>`<a class="tab" role="tab" id="tab-${k}" data-tab="${k}" href="#n=${s}&tab=${k}" data-nav="replace" aria-controls="tabbody" aria-selected="${k===tab}" tabindex="${k===tab?0:-1}"><i>0${i+1}</i><span>${t}</span></a>`).join("")}</nav></div>
<div class="tabbody" id="tabbody" role="tabpanel" aria-labelledby="tab-${tab}">${body}</div></div>`,o);
  panel.dataset.sym=s;const t=$("[aria-selected=true]",panel);if(t)tabInView(t)}
 sceneTab(s,tab);if(tab==="links"){layout();toList()}}

function diagram(s){const up=L.filter(l=>l.t>0&&(l.b===s||(l.w&&l.a===s))).map(l=>[l.a===s?l.b:l.a,l.w?"work":"help"]),down=L.filter(l=>l.b===s&&l.t<0).map(l=>[l.a,"block"]);
 if(s==="OM"||!(up.length+down.length+(SOILBLOCK[s]?1:0)))return cover(false),false;
 if(SOILBLOCK[s])down.push(["soil","block"]);
 cover({s,up,down});layDiagram();return true}
function layDiagram(){if(!dg)return;const {s,up,down}=dg,W=over.clientWidth,H=over.clientHeight;if(!W||!H)return;
 const soil=down.some(x=>x[0]==="soil"),top=desk.matches?16:px("--nav-clear"),uh=H-top-10-(soil?18:0),hit=44,pad=14,cx=W/2,rowH=hit+2;
 const room=l=>l.length>1?(W-2*pad-hit)/(l.length-1):99,tight=Math.min(room(up),room(down));
 let dd=tight<42||Math.max(up.length,down.length)>7?36:40,dc=56;
 const lines=l=>!l.length?[]:room(l)<dd+2?[l.slice(0,Math.ceil(l.length/2)),l.slice(Math.ceil(l.length/2))]:[l];
 const A=lines(up),B=lines(down),n=(A.length?1:0)+(B.length?1:0),rows=A.length+B.length;
 if(uh<rows*rowH+dc+n*26){dd=36;dc=48}
 const g=Math.max(8,Math.min(72,(uh-rows*rowH-dc)/n)),total=rows*rowH+dc+n*g,y0=top+Math.max(0,(uh-total)/2);
 const yc=y0+(A.length?A.length*rowH+g:0)+dc/2;
 const xs=l=>{const pitch=l.length>1?Math.min(60,(W-2*pad-hit)/(l.length-1)):0;return l.map((_,i)=>cx+(i-(l.length-1)/2)*pitch)};
 let ln="",btn="";
 const put=([sym,kind],x,y)=>{const help=kind!=="block",dx=cx-x,dy=yc-y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,x1=x+ux*(dd/2+3),y1=y+uy*(dd/2+3),e=dc/2+(kind==="help"?9:5),x2=cx-ux*e,y2=yc-uy*e;
  ln+=`<line class="${help?"l-help":"l-block"}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  if(kind==="help"){const tx=cx-ux*(dc/2+2),ty=yc-uy*(dc/2+2),bx=tx-ux*9,by=ty-uy*9;ln+=`<path class="a-help" d="M${tx.toFixed(1)} ${ty.toFixed(1)}L${(bx-uy*5).toFixed(1)} ${(by+ux*5).toFixed(1)}L${(bx+uy*5).toFixed(1)} ${(by-ux*5).toFixed(1)}z"/>`}
  else if(kind==="block")ln+=`<line class="l-block" x1="${(x2-uy*7).toFixed(1)}" y1="${(y2+ux*7).toFixed(1)}" x2="${(x2+uy*7).toFixed(1)}" y2="${(y2-ux*7).toFixed(1)}"/>`;
  const isSoil=sym==="soil",label=isSoil?SOILBLOCK[s][0]:`${N[sym].name} ${kind==="help"?T.helps:kind==="work"?T.worksWith:T.blocks} ${N[s].name.toLowerCase()}`;
  btn+=isSoil?`<button type="button" class="dg__d dg__d--soil" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-row="inb-soil"><span><i class="swatch"></i></span><b class="dg__sl">${esc(label)}</b></button>`
   :`<button type="button" class="dg__d" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-row="in${help?"h":"b"}-${sym}" aria-label="${esc(label)}"><span>${sym}</span></button>`};
 A.forEach((l,r)=>xs(l).forEach((x,i)=>put(l[i],x,y0+r*rowH+hit/2)));
 B.forEach((l,r)=>xs(l).forEach((x,i)=>put(l[i],x,yc+dc/2+g+r*rowH+hit/2)));
 const kinds=[up.some(x=>x[1]==="help")&&["help",T.helps],up.some(x=>x[1]==="work")&&["work",T.worksWith],down.some(x=>x[0]!=="soil")&&["block",T.blocksLegend],soil&&["soil",T.soilLegend]].filter(Boolean);
 const lw=Math.max(60,cx-dc/2-pad-10);
 over.innerHTML=`<div class="dg" style="--dd:${dd}px;--dc:${dc}px"><svg aria-hidden="true" focusable="false">${ln}</svg><div class="dg__leg" style="left:${pad}px;top:${yc.toFixed(1)}px;width:${lw.toFixed(0)}px">${kinds.map(([k,t])=>`<span class="dg__lab dg__lab--${k}">${k==="soil"?'<i class="swatch"></i>':END[k]}<span>${t}</span></span>`).join("")}</div>${soil?`<a class="lnk dg__why" href="#ph" style="left:${(cx+dc/2+12).toFixed(0)}px;top:${yc.toFixed(1)}px;max-width:${(W-cx-dc/2-12-pad).toFixed(0)}px">${PH.why}</a>`:""}
<span class="dg__c" style="left:${cx}px;top:${yc.toFixed(1)}px"><span>${s}</span></span>${btn}</div>`}
if(window.ResizeObserver)new ResizeObserver(()=>layDiagram()).observe(over);

function showTour(i,o){scr="tour";const s=SCENES[i],n=SCENES.length;stage("full");cover(false);picking(false);
 view(`<div class="scr scr--tour"><p class="eyebrow">The journey · Stop ${i+1} of ${n}</p>
<ol class="rail" aria-hidden="true">${SCENES.map((x,k)=>`<li class="${k<i?"is-done":k===i?"is-on":""}"></li>`).join("")}</ol>
<h1 class="h-title" tabindex="-1">${s[0]}</h1>${ur(`SCENES.${i}.0`)}<p class="lead">${s[1]}</p>${ur(`SCENES.${i}.1`)}${s[2]==="soil"?`<p class="more"><a class="lnk" href="#ph">${PH.row}</a></p>${ur("PH.row")}`:""}
<div class="acts"><a class="btn btn--ghost" href="${i?`#tour=${i}`:"#"}" data-nav="back">Back</a>${i<n-1?`<a class="btn" href="#tour=${i+2}">Next</a>`:`<a class="btn" href="#n=N&tab=journey">Follow nitrogen</a>`}</div></div>`,o);
 draw(null);S("tour",s[0],s[2])}

const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function makeQuiz(){const bank=quizBank(ok),of=k=>bank.filter(x=>x.kind===k);
 return shuffle(shuffle(of("sign")).slice(0,4).concat(shuffle(of("block")).slice(0,2),shuffle(of("fixed")).slice(0,4))).map(x=>({...x,o:shuffle(x.o)}))}
let quiz,qi,score,answered,quizMem=null;
function saveQuiz(ans,done){quizMem={list:quiz,qi,score,ans:ans==null?null:ans,done:!!done};
 if(location.hash==="#quiz")try{history.replaceState(Object.assign({},hs()||{},{q:quizMem}),"")}catch(_){}}
function showQ(o){const x=quiz[qi],last=qi===quiz.length-1,phone=!desk.matches,bare=x.q.startsWith(QLOOK)?x.q.slice(QLOOK.length):x.q,p=x.plant?pic(x.plant):"";answered=false;
 view(`<div class="scr scr--quiz"><p class="eyebrow" id="qhead">Question ${qi+1} of ${quiz.length} · Score ${score}</p><div class="bar" style="--p:${qi*100/quiz.length}%"><i></i></div>
<div class="qsign">${p?`<span class="qsign__img" style="--x:${CROP[SIGN[x.plant][0]]||46}">${p}</span>`:""}<h1 class="q" tabindex="-1">${esc(x.plant&&ok&&!phone?QLOOK+bare:bare)}</h1></div>${ur("quiz.question")}
<div class="opts">${x.o.map((t,i)=>`<button type="button" class="opt" data-ans="${i}"><span class="opt__m"></span><span>${esc(t)}</span></button>`).join("")}</div>
<div id="why" aria-live="polite" tabindex="-1"></div>
<div class="acts"><button type="button" class="btn" id="nq" disabled>${last?"See the score":"Next question"}</button><a class="lnk" href="#">Leave</a></div></div>`,o);
 if(phone){stage("none");return rest(true)}
 stage("compact");draw(null);if(x.plant){S("sign",x.plant);S("frame",tierOf(SIGN[x.plant][1]))}else S("frame","plant")}
function answer(i,quiet){if(answered)return;answered=true;const x=quiz[qi],good=x.o[i]===x.a;if(good&&!quiet)score++;
 $$("[data-ans]",panel).forEach((b,k)=>{b.disabled=true;const m=$(".opt__m",b);if(x.o[k]===x.a){b.classList.add("is-right");m.textContent="✓"}else if(k===i){b.classList.add("is-wrong");m.textContent="✗"}});
 $("#qhead").textContent=`Question ${qi+1} of ${quiz.length} · Score ${score}`;
 const why=$("#why"),nq=$("#nq");why.innerHTML=`<p class="note"><b>${good?T.correct:T.wrong}</b> ${esc(x.why)}</p>${ur("quiz.explanation")}`;nq.disabled=false;
 if(!quiet){why.focus({preventScroll:true});saveQuiz(i)}reveal(nq)}
function showScore(o){view(`<div class="scr scr--quiz"><p class="eyebrow">Quiz</p><h1 class="score" tabindex="-1">Score: ${score} of ${quiz.length}</h1><p class="lead">${T.afterQuiz}</p>${ur("T.afterQuiz")}
<div class="acts"><button type="button" class="btn" data-again>Play again</button><a class="btn btn--ghost" href="#">All nutrients</a></div></div>`,o);
 draw(null);S("frame","plant")}
function startQuiz(o){scr="quiz";stage("compact");cover(false);picking(false);
 const st=hs(),saved=o&&o.fresh?null:location.hash==="#quiz"&&st&&st.q?st.q:o&&o.pop?quizMem:null;
 if(!saved){quiz=makeQuiz();qi=0;score=0;showQ(o);return saveQuiz(null)}
 quiz=saved.list;qi=saved.qi;score=saved.score;quizMem=saved;
 if(saved.done)return showScore(o);
 showQ(o);if(saved.ans!=null)answer(saved.ans,true)}
function nextQ(){if(!answered)return;if(++qi<quiz.length){showQ({nav:true});return saveQuiz(null)}
 showScore({nav:true});saveQuiz(null,true)}

function showCheck(o){scr="check";stage("full");cover(false);
 view(`<div class="scr scr--check"><h1 class="h-title" tabindex="-1">${T.checkTitle}</h1>${ur("T.checkTitle")}<p class="lead">${T.checkAsk}</p>${ur("T.checkAsk")}
<ul class="places">${PLACES.map((p,i)=>`<li><a class="place" href="#check=${i}" data-place="${i}">${pm(p[2])}<span>${p[0]}</span>${I.go}</a></li>`).join("")}<li><a class="place" href="#check=unsure" data-place="unsure">${pm([0,1,2,3,4,5])}<span>${T.unsureTitle}</span>${I.go}</a></li></ul>
<p class="note">${WARN}</p>${ur("WARN")}</div>`,o);
 draw(null);S("frame","plant");picking(true)}
const compare=T.compare;
const CROP={split:28,band:20,hook:38};
const checkSign=s=>CHECK[s]?`${CHECK[s][0]}. ${CHECK[s][1]}`:N[s].signs;
function card(i,s){const all=sents(checkSign(s)),ord=all.filter(x=>CARD.first.test(x)).concat(all.filter(x=>!CARD.first.test(x)));
 const head=ord.filter((x,k)=>k===0||CARD.keep.test(x)),restS=ord.filter(x=>!head.includes(x)),p=pic(s),line=l=>l.map(x=>`<span>${esc(x)}</span>`).join(". ")+".";
 return `<li class="pick" data-card="${s}"><button type="button" class="pick__b" aria-expanded="false" aria-controls="pk-${s}">${p?`<span class="pick__img" style="--x:${CROP[SIGN[s][0]]||46}">${p}</span>`:""}<span class="chip">${disc(s)}<span>${N[s].name}</span></span>
<span class="pick__t">${line(head)}</span>${ur(`N.${s}.signs`)}${restS.length?`<span class="pick__more" aria-hidden="true">More</span>`:""}</button>
<div class="pick__full" id="pk-${s}" hidden>${restS.length?`<p class="pick__t">${line(restS)}</p>`:""}<a class="btn btn--small" href="#check=${i}&n=${s}" data-pick="${s}">This looks like my leaf</a></div></li>`}
function showPlace(i,o){scr="place";const p=PLACES[i];stage("compact");cover(false);picking(false);
 view(`<div class="scr"><p class="eyebrow">${T.checkTitle}</p><h1 class="h-title" tabindex="-1">${p[0]}</h1>${ur(`PLACES.${i}`)}<p>${compare}</p>${ur("T.compare")}
<ul class="picks">${p[1].map(s=>card(i,s)).join("")}</ul>
<p class="acts"><a class="lnk" href="#check">Check another leaf</a></p></div>`,o);
 draw(null);S("paleLeaves",p[2]);S("frame",TIER[i])}
const waLink=lines=>`https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
const row=(k,label,html,run)=>`<div data-row="${k}"${run?' class="run"':""}><dt>${label}</dt>${run?" ":""}<dd>${html}</dd></div>`;
const warnAt=WARN.indexOf(": "),warnLabel=WARN.slice(0,warnAt+1),warnBody=WARN.slice(warnAt+2);
function resultCard(eyebrow,title,under,sym,rows,wa,open){return `<div class="scr"><article class="card result">${eyebrow?`<p class="eyebrow">${eyebrow}</p>`:""}<h1 class="h-title" tabindex="-1">${title}</h1>${under}
${pic(sym)}<dl class="rows">${rows}</dl>
<div class="acts"><a class="btn" id="wa" href="${wa}" target="_blank" rel="noopener">Send this result on WhatsApp</a>${open}<a class="lnk" href="#check">Check another leaf</a></div></article></div>`}
function showResult(i,s,o){scr="result";const d=N[s],p=PLACES[i],b=L.filter(l=>l.b===s&&l.t<0),soil=SOILBLOCK[s],note=excessText(b),title=`${T.looksLike}${d.name}${T.shortageWord}`;
 const blockers=b.length||soil?(note?[note]:[]).concat(b.map(l=>l.x),soil?[soil[1]]:[]):[T.noBlock],warn=WARN+(i===0?T.ageing:"");
 stage("compact");cover(false);picking(false);
 view(resultCard(p[0],title,`${ur(`N.${s}.name`)}<p class="possible">${T.possible}</p>${ur("T.possible")}<p class="where">${pm(SIGN[s][1])}<span>Shows first on ${where(d)}.</span></p>`,s,
  row("signs","The signs",`${esc(checkSign(s))}${ur(`N.${s}.signs`)}`)+row("first",warnLabel,`${warnBody}${i===0?T.ageing:""}${ur("WARN")}`,true)+row("blocks",T.blocksHead,blockList(s,"r"))+row("proof","Before you add fertiliser",`${T.proof}${ur("T.proof")}`),
  waLink([T.title,"",p[0],title,T.possible,"",checkSign(s),"",warn,"",T.blocksHead,...blockers,"",T.proof]),`<a class="btn btn--ghost" href="#n=${s}&tab=journey">Open ${d.name}</a>`),o);
 draw(null);S("sign",s);S("frame",TIER[i])}
function showUnsure(o){scr="result";stage("compact");cover(false);picking(false);
 view(resultCard("",T.unsureTitle,`${ur("T.unsureTitle")}<p class="lead">${T.unsure}</p>${ur("T.unsure")}`,"N",
  row("signs","The signs",`<span class="chip">${disc("N")}<span>${N.N.name}</span></span><p class="lrow__x">${esc(N.N.signs)}</p>${ur("N.N.signs")}`)+row("first",warnLabel,`${warnBody}${T.thenConfirm}${ur("WARN")}`,true),
  waLink([T.title,"",T.unsureTitle,T.unsure,"",N.N.name,N.N.signs,"",WARN+T.thenConfirm]),`<a class="btn btn--ghost" href="#n=N&tab=journey">Open ${N.N.name}</a>`),o);
 draw(null);S("sign","N");S("frame","plant")}

function showPH(o){scr="ph";stage("compact");cover(false);picking(false);
 const P=PH,p=(t,k,c)=>`<p${c?` class="${c}"`:""}>${t}</p>${ur("PH."+k)}`,h=(n,x)=>`<h2 class="h-sec"><span class="fig">0${n}</span>${x.h}</h2>${ur(`PH.s${n}.h`)}`;
 const rows=P.s4.rows.map(([s,t,tab],i)=>{const sb=SOILBLOCK[s];       /* each row names its source: the lesson, or the source of the soil row it reuses */
  return `<li class="phrow"><a class="chip" href="#n=${s}&tab=${tab}">${disc(s)}<span>${N[s].name}</span></a><p class="lrow__x">${esc(t||sb[1])}</p>${ur(t?`PH.s4.rows.${i}`:"SOILBLOCK."+s)}<p class="lrow__s">${t?P.s4.src:srcLine(sb[2])}</p></li>`}).join("");
 view(`<div class="scr scr--ph"><p class="eyebrow">${P.eyebrow}</p><h1 class="h-title" tabindex="-1">${P.title}</h1>${ur("PH.title")}
<section class="phsec">${h(1,P.s1)}${p(P.s1.lead,"s1.lead","lead")}<ul class="phcells">${P.s1.cells.map((c,i)=>`<li>${c}${ur("PH.s1.cells."+i)}</li>`).join("")}</ul>${P.s1.p.map((t,i)=>p(t,"s1.p."+i)).join("")}</section>
<section class="phsec">${h(2,P.s2)}<div class="phs"><p class="phs__most"><span>${P.s2.most}</span></p><div class="phs__bar" aria-hidden="true"></div>
<ol class="phs__n">${[4,5,6,7,8,9,10].map(n=>`<li${n===7?' class="is-7"':""}>${n===7?P.s2.neutral:n}</li>`).join("")}</ol><p class="phs__ends"><span>${P.s2.low}</span><span>${P.s2.high}</span></p></div>${ur("PH.s2.most")}
${P.s2.p.map((t,i)=>p(t,"s2.p."+i)).join("")}<p class="lrow__s">${P.s2.src}</p></section>
<section class="phsec">${h(3,P.s3)}<ul class="phlist">${P.s3.p.map((t,i)=>`<li>${t}${ur("PH.s3.p."+i)}</li>`).join("")}</ul>${p(P.s3.acid,"s3.acid","phsmall")}</section>
<section class="phsec">${h(4,P.s4)}<ul class="phrows">${rows}</ul>
<div class="phca"><p class="note">${P.s4.ca}</p>${ur("PH.s4.ca")}<p class="more"><a class="btn btn--ghost btn--small" href="#n=Ca&tab=losses">Open ${N.Ca.name}</a></p></div></section>
<section class="phsec">${h(5,P.s5)}${p(P.s5.lead,"s5.lead")}<ol class="phdo">${P.s5.rows.map((t,i)=>`<li><span class="step__n">${i+1}</span><span>${t}</span>${ur("PH.s5.rows."+i)}</li>`).join("")}</ol></section>
<section class="phsec phsec--note"><p class="note">${P.s6}</p>${ur("PH.s6")}<p class="more"><a class="btn btn--ghost btn--small" href="#n=Na&tab=losses">Open ${N.Na.name}</a></p></section>
<p class="lrow__s phsrc">${P.src}</p>
<p class="acts"><a class="btn btn--ghost" href="#" data-nav="prev">Back</a></p></div>`,o);
 draw(null);S("frame","soil")}

function showSources(o){scr="sources";stage("none");cover(false);picking(false);rest(true);
 const verb=l=>l.w?T.worksWith:l.t>0?T.helps:(l.a==="OM"?T.tiesUp:T.blocks);
 const srow=l=>`<li class="srow"><span class="fig">${L.indexOf(l)+1}</span><p><b>${l.a} ${verb(l)} ${l.b}.</b> ${esc(l.x)}</p>${ur("L."+L.indexOf(l))}<p class="lrow__s">${srcLine(l.s)}</p>${l.note?`<p class="lrow__n">${esc(l.note)}</p>`:""}</li>`;
 view(`<div class="scr scr--src"><h1 class="h-title" tabindex="-1">${T.linksTitle}</h1>${ur("T.linksTitle")}<p class="lead">${L.length}${T.linksCount}</p>
<div class="sgroups">${ORDER.map(s=>[s,L.filter(l=>l.b===s)]).filter(x=>x[1].length).map(([s,ls])=>`<details class="sgrp"${desk.matches?" open":""}><summary><span class="chip">${disc(s)}<span>${N[s].name}</span></span><span class="fig">${ls.length}</span></summary><ol class="srows">${ls.map(srow).join("")}</ol></details>`).join("")}</div>
<h2 class="h-sec">Sources</h2><ul class="srcs">${Object.values(SRC).filter(s=>s.url).map(s=>`<li><a href="${s.url}" target="_blank" rel="noopener"><span>${s.name}</span>${I.out}</a></li>`).join("")}</ul>
<p class="acts"><a class="btn btn--ghost" href="#">All nutrients</a></p></div>`,o)}

function parse(h){const q={};String(h||"").replace(/^#/,"").split("&").forEach(p=>{if(!p)return;const i=p.indexOf("=");let v="";try{v=i<0?"":decodeURIComponent(p.slice(i+1))}catch(_){}q[i<0?p:p.slice(0,i)]=v});
 if(own(q,"check")){if(q.check==="unsure")return{k:"unsure"};const i=/^\d$/.test(q.check)?+q.check:-1;
  return PLACES[i]?(PLACES[i][1].includes(q.n)?{k:"result",i,s:q.n}:{k:"place",i}):{k:"check"}}
 if(own(q,"n"))return ORDER.includes(q.n)?{k:"n",s:q.n,tab:own(BODY,q.tab)?q.tab:"journey"}:{k:"home"};
 if(own(q,"tour")){const i=/^\d$/.test(q.tour)?+q.tour:0;return i>=1&&i<=SCENES.length?{k:"tour",i:i-1}:{k:"home"}}
 return own(q,"quiz")?{k:"quiz"}:own(q,"sources")?{k:"sources"}:own(q,"ph")?{k:"ph"}:{k:"home"}}
function render(st,o){if(st.k!=="n")delete panel.dataset.sym;if(!live3)queue=[];      /* before the scene runs only the calls of the screen on show are kept */
 ({home:()=>showHome(o),n:()=>showN(st.s,st.tab,o),tour:()=>showTour(st.i,o),quiz:()=>startQuiz(o),check:()=>showCheck(o),place:()=>showPlace(st.i,o),
  result:()=>showResult(st.i,st.s,o),unsure:()=>showUnsure(o),sources:()=>showSources(o),ph:()=>showPH(o)})[st.k]();layout()}
let cur=location.hash;
const base=()=>location.pathname+location.search;
function hs(){try{return history.state}catch(_){return null}}
function put(hash,replace){const st=hs()||{},y=Math.round(scrollY),state={vn:1,i:(st.i||0)+(replace?0:1),prev:replace?(st.prev==null?null:st.prev):cur};
 const hy=parse(cur).k==="home"?y:st.hy;if(typeof hy==="number"&&parse(hash).k!=="home")state.hy=hy;
 const f=replace?"replaceState":"pushState";if(!replace&&st.vn)try{history.replaceState(Object.assign({},st,{y}),"")}catch(_){}
 try{history[f](state,"",hash||base())}catch(_){try{history[f](state,"",hash||"#")}catch(_){}}}
function go(hash,replace){if(hash==="#")hash="";const st=hs()||{};if(hash!==cur)put(hash,replace);cur=hash;render(parse(hash),{nav:true});
 if(replace&&st.hy>0&&parse(hash).k==="home")restore(st.hy)}
function goBack(hash){if(hash==="#")hash="";const st=hs();if(st&&st.vn&&st.prev===hash&&st.i>0)return history.back();go(hash,true)}
const mine=h=>!h||h==="#"||parse(h).k!=="home";
addEventListener("popstate",()=>{if(!mine(location.hash))return;cur=location.hash;const st=parse(cur);render(st,{nav:true,pop:true});restore((hs()||{}).y)});
try{history.scrollRestoration="manual"}catch(_){}

app.addEventListener("click",e=>{const el=e.target.closest("a[href^='#'],button");if(!el||!app.contains(el))return;
 if(el.tagName==="A"){if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();if(Date.now()-shownAt<250)return;
  if(el.dataset.nav==="prev"){const st=hs();return st&&st.vn&&st.i>0?history.back():go("",true)}       /* back to the screen the reader came from */
  return el.dataset.nav==="back"?goBack(el.getAttribute("href")):go(el.getAttribute("href"),el.dataset.nav==="replace")}
 const d=el.dataset;
 if(d.act==="diagram")return pageTo(0,true);
 if(d.row){const r=document.getElementById(d.row);if(!r)return;pageTo(r.getBoundingClientRect().top+scrollY-(parseFloat(app.style.getPropertyValue("--pin"))||0)-12,true);
  r.classList.add("is-lit");return setTimeout(()=>r.classList.remove("is-lit"),1500)}
 if(Date.now()-shownAt<250)return;
 if(d.ans)answer(+d.ans);else if(el.id==="nq")nextQ();else if(el.hasAttribute("data-again"))startQuiz({nav:true,fresh:true});
 else if(el.classList.contains("pick__b")){const on=el.getAttribute("aria-expanded")!=="true",c=el.closest(".pick");el.setAttribute("aria-expanded",on);c.classList.toggle("is-open",on);$(".pick__full",c).hidden=!on;
  if(on)reveal($(".pick__full a",c))}
 else if(d.at){const open=el.getAttribute("aria-expanded")==="true",s=panel.dataset.sym;$$(".step",panel).forEach(x=>x.setAttribute("aria-expanded",x===el&&!open));
  if(open){draw(s);S("frame","plant")}else S("focus",d.at)}
 else if(d.loss){const on=el.getAttribute("aria-pressed")==="true";$$(".loss",panel).forEach(x=>x.setAttribute("aria-pressed",x===el&&!on));
  S("loss",on?null:d.loss)}});
panel.addEventListener("keydown",e=>{const t=e.target.closest("[role=tab]");if(!t)return;const all=$$("[role=tab]",panel),i=all.indexOf(t);
 const k={ArrowRight:(i+1)%all.length,ArrowLeft:(i+all.length-1)%all.length,Home:0,End:all.length-1}[e.key];if(k===undefined)return;
 e.preventDefault();go(all[k].getAttribute("href"),true);all[k].focus()});

function measure(){$$(".step",panel).forEach(b=>{if(b.getAttribute("aria-expanded")==="true")return;const t=$(".step__t",b);b.classList.toggle("is-cut",t.scrollHeight>t.clientHeight+1)})}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{layout();measure();if(heroTop())S("resize")});
if(window.ResizeObserver){let raf=0;new ResizeObserver(()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;measure()})}).observe(panel)}
let vw=innerWidth,vh=innerHeight,sizeT=0;
addEventListener("resize",()=>{if(innerWidth===vw&&Math.abs(innerHeight-vh)<80)return;vw=innerWidth;vh=innerHeight;clearTimeout(sizeT);
 sizeT=setTimeout(()=>{layout();heroTop();if(scr==="check")picking(true);if(app.dataset.stage!=="none")S("resize");measure()},160)});
if(canvas){canvas.addEventListener("webglcontextlost",()=>app.classList.add("lost"));canvas.addEventListener("webglcontextrestored",()=>app.classList.remove("lost"))}

if(ok)document.addEventListener("scene:first-frame",()=>app.classList.add("live"),{once:true});else app.classList.add("no3d");
const st0=hs();
if(!(st0&&st0.vn)){const h=parse(cur).k==="home"?"":cur;cur="";put("",true);if(h){put(h,false);cur=h}}
let starting=false;
function startScene(){if(live3||!ok||starting)return;starting=true;
 const done=good=>{starting=false;if(strawName)LOSSNAME.straw=strawName;
  if(!good){ok=false;queue=[];app.classList.add("no3d");const y=scrollY;render(parse(cur),{});return restore(y)}     /* the reader keeps the place */
  live3=true;const q=queue;queue=[];q.forEach(([n,a])=>S(n,...a))};
 const go=()=>{try{if(Scene.init.length)Scene.init(done);else done(!!Scene.init())}catch(err){console.error(err);done(false)}};
 if(hasScene)return go();
 let i=0,over=false;const fail=()=>{if(over)return;over=true;clearTimeout(limit);done(false)},limit=setTimeout(fail,SCENE_WAIT);
 const next=()=>{if(over)return;if(i===sceneSrc.length){over=true;clearTimeout(limit);hasScene=sceneHere();return hasScene?go():done(false)}
  const el=document.createElement("script");el.src=sceneSrc[i++];el.onload=next;el.onerror=fail;document.head.appendChild(el)};
 next()}
const start=()=>{render(parse(cur),{});
 const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:2000}):f=>setTimeout(f,300);
 requestAnimationFrame(()=>idle(startScene));setTimeout(startScene,2500);
 const first=()=>setTimeout(startScene,0);["pointerdown","keydown","touchstart","wheel"].forEach(t=>addEventListener(t,first,{capture:true,passive:true,once:true}))};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
function open(x){const h=typeof x==="string"?x:!x?"":x[0]==="go"?`#n=${x[1]}`:x[0]==="place"?`#check=${x[1]}`:x[0]==="scene"?`#tour=${x[1]+1}`:
 ({check:"#check",unsure:"#check=unsure",links:"#sources",tour:"#tour=1",quiz:"#quiz"})[x[1]]||"";cur=h;render(parse(h),{fresh:true})}
return {open,get ok(){return ok},get ready(){return live3||!ok}};
})();
