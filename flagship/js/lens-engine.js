/* The original lens engine of van.com.pk (source/src/lens/lensEngine.ts), copied unchanged on 26 Nov 2026.
   Only the TypeScript marker and the word export were removed, so the new pages give the same sentences and figures. */
/* L1 editor 7 Nov 2026 (m3): chart topics are now written in sentence case; .lz-topic sets the capitals in CSS, so the page looks the same.
   Pakistan nutrient lenses (D-246). Ported 1:1 from the audited demo (2 Oct 2026); units per acre and maunds
   per acre, converted once in get(). Do not change a number or a sentence here without the independent audit.
   4 Dec 2026 (text review of the Data page, Tahir's rulings of that day): the 2 yield ratios are named cereal yield to fertiliser nutrient ratio and cereal yield to nitrogen ratio and their sentences say what is divided by what; the 2 to 1 balance is attributed to the NFDC Fertilizer Review 2024-25; the scatter sentence gives its base; the outlook sentence gives crop years. The data file moved to the Our World in Data release of 23 Nov 2026. */
function mountLens(root, D, d3, specs, opts = {}) {
const css = n => getComputedStyle(root).getPropertyValue(n).trim();
const SLOTS = ['--c1','--c2','--c3','--c4','--c5','--c6','--c7'];
const PAK = 'Pakistan';
const fmt = (v, d) => v == null || isNaN(v) ? 'no data' : (v>0 && v<0.1 && (d??2)<=1) ? 'less than 0.1' : (d === 0 ? Math.round(v).toLocaleString('en-US') : (+v).toLocaleString('en-US',{maximumFractionDigits: d ?? (Math.abs(v) < 10 ? 2 : 1), minimumFractionDigits: 0}));
const short = n => ({'Southern Asia (FAO)':'South Asia','United States':'USA','United Kingdom':'UK'}[n] || n);

// Unit conversion, applied once here. Source data (FAO via OWID) is per hectare.
// 1 acre = 0.40468564224 hectare (exact, international acre). 1 maund = 40 kg.
// Fertilizer: kg/ha x 0.40468564224 = kg/acre. Yield: t/ha x 1000 x 0.40468564224 / 40 = maunds/acre.
const HA_PER_ACRE = 0.40468564224, KG_PER_MAUND = 40;
const FACTOR = { N:HA_PER_ACRE, P:HA_PER_ACRE, K:HA_PER_ACRE, NPK:HA_PER_ACRE,
  cereal:1000*HA_PER_ACRE/KG_PER_MAUND, wheat:1000*HA_PER_ACRE/KG_PER_MAUND, rice:1000*HA_PER_ACRE/KG_PER_MAUND, maize:1000*HA_PER_ACRE/KG_PER_MAUND, cane:1000*HA_PER_ACRE/KG_PER_MAUND };
function raw(metric, c, y){ const s = D[metric] && D[metric][c]; if(!s) return null; const i = y - s[0] + 1; return (i >= 1 && i < s.length) ? s[i] : null; }
function get(metric, c, y){ const v = raw(metric, c, y); return v == null ? null : v * (FACTOR[metric] ?? 1); }
function ratio(a, b, k){ return (c,y) => { const x = get(a,c,y), z = get(b,c,y); return (x==null||z==null||z===0) ? null : x/z*k; }; }
const ALL = Object.keys(D.NPK).sort((a,b)=> (a==='World'?-2:a.startsWith('Southern')?-1:0) - (b==='World'?-2:b.startsWith('Southern')?-1:0) || a.localeCompare(b));

// country selection, colour follows the country, never its position
let selected = (opts.countries||['India','Bangladesh','China','World']).slice();
const colorOf = {}; let nextSlot = 0;
selected.forEach(c => colorOf[c] = SLOTS[nextSlot++ % SLOTS.length]);
const col = c => c === PAK ? css('--pak') : css(colorOf[c] || '--c7');


// --- statistics helpers (Pearson r, two-sided p from t with n-2 df) ---
function pearson(x,y){ const n=x.length, mx=d3.mean(x), my=d3.mean(y); let sxy=0,sxx=0,syy=0; for(let i=0;i<n;i++){const a=x[i]-mx,b=y[i]-my; sxy+=a*b; sxx+=a*a; syy+=b*b;} return sxy/Math.sqrt(sxx*syy); }
function betacf(a,b,x){ let qab=a+b,qap=a+1,qam=a-1,c=1,dd=1-qab*x/qap; if(Math.abs(dd)<1e-30)dd=1e-30; dd=1/dd; let h=dd; for(let m=1;m<=200;m++){ let m2=2*m, aa=m*(b-m)*x/((qam+m2)*(a+m2)); dd=1+aa*dd; if(Math.abs(dd)<1e-30)dd=1e-30; c=1+aa/c; if(Math.abs(c)<1e-30)c=1e-30; dd=1/dd; h*=dd*c; aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2)); dd=1+aa*dd; if(Math.abs(dd)<1e-30)dd=1e-30; c=1+aa/c; if(Math.abs(c)<1e-30)c=1e-30; dd=1/dd; const del=dd*c; h*=del; if(Math.abs(del-1)<3e-12)break; } return h; }
function lgamma(z){ const g=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5]; let x=z,y=z,t=x+5.5; t-=(x+0.5)*Math.log(t); let ser=1.000000000190015; for(const c of g) ser+=c/++y; return -t+Math.log(2.5066282746310005*ser/x); }
function ibeta(a,b,x){ if(x<=0) return 0; if(x>=1) return 1; const bt=Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log(1-x)); return x<(a+1)/(a+b+2) ? bt*betacf(a,b,x)/a : 1-bt*betacf(b,a,1-x)/b; }
function pOfR(r,n){ const df=n-2, t=r*Math.sqrt(df/(1-r*r)); return ibeta(df/2,0.5,df/(df+t*t)); }
const fmtP = p => p<0.001 ? 'below 0.001' : fmt(p,3);
function yoyPoints(a,b){ const out=[]; for(let y=a;y<=b;y++){ const n1=get('N',PAK,y), n0=get('N',PAK,y-1), c1=get('cereal',PAK,y), c0=get('cereal',PAK,y-1); if([n1,n0,c1,c0].every(v=>v!=null)) out.push({y,dx:n1-n0,dy:c1-c0}); } return out; }
function yoyStats(a,b){ const pts=yoyPoints(a,b), r=pearson(pts.map(d=>d.dx),pts.map(d=>d.dy)); return {r,p:pOfR(r,pts.length),n:pts.length}; }
function pctBelow(metric,y){ const pv=get(metric,PAK,y); if(pv==null) return null; const vals=D.big.filter(c=>c!==PAK).map(c=>get(metric,c,y)).filter(v=>v!=null); if(!vals.length) return null; return Math.round(100*vals.filter(v=>v<pv).length/vals.length); }
function standStats(y){ return {N:pctBelow('N',y),P:pctBelow('P',y),K:pctBelow('K',y),C:pctBelow('cereal',y)}; }
function ranks(a){ const idx=a.map((v,i)=>[v,i]).sort((x,y)=>x[0]-y[0]); const r=new Array(a.length); for(let i=0;i<idx.length;){ let j=i; while(j+1<idx.length&&idx[j+1][0]===idx[i][0]) j++; for(let k=i;k<=j;k++) r[idx[k][1]]=(i+j)/2+1; i=j+1; } return r; }
function pscatR(y){ const pts=D.big.map(c=>[get('P',c,y),get('cereal',c,y)]).filter(d=>d[0]!=null&&d[1]!=null&&d[0]>0); return {r:pts.length>2?pearson(ranks(pts.map(d=>d[0])),ranks(pts.map(d=>d[1]))):NaN, n:pts.length}; }
const strength = r => { const a=Math.abs(+r.toFixed(2)); return a<0.3?'weakly':a<0.6?'moderately':'clearly'; };

let LENSES = [
 { id:'perha', tab:'Fertiliser nutrient per acre of cropland', src:'FAO', topic:'Fertiliser nutrient per acre of cropland', kind:'country',
   opts:[['K','Potash'],['N','Nitrogen'],['P','Phosphate'],['NPK','All 3 together']], opt:'K',
   val(o){ return (c,y)=>get(o,c,y); }, unit:'kg per acre of cropland', years:[1961,2023], dec:1,
   name(o){ return {K:'potash (K₂O)',N:'nitrogen (N)',P:'phosphate (P₂O₅)',NPK:'fertiliser nutrient'}[o]; },
   answer(o,y,v){ const p=v(PAK,y), w=v('World',y); if(p==null) return `The data have no figure for ${this.name(o)} in Pakistan in ${y}.`; let s=`In ${y}, Pakistan applied <b>${fmt(p)} kg</b> of ${this.name(o)} per acre of cropland.${o==='NPK'?' Fertiliser nutrient means nitrogen (as N), phosphate (as P₂O₅) and potash (as K₂O), counted together.':''} The world average was ${fmt(w)} kg.`;
     if(p&&w){ const rr=p<w?w/p:p/w; s += rr<1.05 ? ` That is about the same as the world average.` : p<w ? ` The world average was ${rr>=10?Math.round(rr).toLocaleString('en-US'):rr.toFixed(1)} times Pakistan’s figure.` : ` Pakistan’s figure was ${rr>=10?Math.round(rr).toLocaleString('en-US'):rr.toFixed(1)} times the world average.`; } return s; },
   read:'Each line shows a country or the world average. Tap or hover over a year on the chart to see the figure for each chosen country in that year. Switch to “In 1 year” to see where Pakistan ranks among all countries and territories with data.',
   source:'Food and Agriculture Organization of the United Nations (FAO), Land, Inputs and Sustainability: Fertilizers by Nutrient, via Our World in Data (CC BY 4.0). Cropland is arable land plus land under permanent crops. The figures were converted from per hectare to per acre (1 acre = 0.4047 hectare).'},
 { id:'balance', tab:'Potash or phosphate per 100 kg of nitrogen', src:'FAO', topic:'Potash or phosphate per 100 kg of nitrogen', kind:'country',
   opts:[['KN','Potash per 100 kg of nitrogen'],['PN','Phosphate per 100 kg of nitrogen']], opt:'KN',
   val(o){ return o==='KN' ? ratio('K','N',100) : ratio('P','N',100); }, unit:'kg per 100 kg of nitrogen', years:[1961,2023], dec:1,
   answer(o,y,v){ const p=v(PAK,y), w=v('World',y), n=o==='KN'?'potash':'phosphate'; if(p==null) return `The data have no ${n} figure for Pakistan in ${y}.`;
     return `In ${y}, Pakistan applied <b>${fmt(p,1)} kg of ${n}</b> for every 100 kg of nitrogen. The world figure was ${fmt(w,1)} kg.`; },
   read:'Each line shows how many kg of potash or phosphate a country applies for every 100 kg of nitrogen. A line near zero means that the country applies almost no potash or phosphate with its nitrogen.',
   source:'Calculated from FAO nutrient use per area of cropland, via Our World in Data (CC BY 4.0). The ratio is potash or phosphate divided by nitrogen, times 100. The ratio is the same per acre or per hectare.'},
 { id:'return', tab:'Cereal yield to fertiliser nutrient ratio', src:'FAO', topic:'Cereal yield to fertiliser nutrient ratio', kind:'country',
   opts:null, val(){ return (c,y)=>{ const g=get('cereal',c,y), f=get('NPK',c,y); return (g==null||!f)?null:g*KG_PER_MAUND/f; }; },
   unit:'cereal yield to fertiliser nutrient ratio', years:[1961,2023], dec:0, log:true,
   answer(o,y,v){ const p=v(PAK,y), w=v('World',y); if(p==null) return `The data have no figure for Pakistan in ${y}.`; return `In ${y}, the ratio was about <b>${fmt(p,0)}</b> for Pakistan and about ${fmt(w,0)} for the world. The ratio is the cereal yield per acre of cereal land, in kg, divided by the fertiliser nutrient applied per acre of all cropland.`; },
   read:'The yield is measured on cereal land only. The fertiliser nutrient is measured on all cropland. The ratio is therefore not the amount of grain produced for each kg of fertiliser nutrient. The ratio is the same whether it is worked out per acre or per hectare. The ratio does not come from crop trials. A change in the ratio over time does not measure the effect of fertiliser, because seed, irrigation, varieties and weather also changed over the same years. The yield response to nitrogen or phosphate can be measured only in field trials. Countries that apply very little fertiliser nutrient have very high values on this ratio. The vertical scale is therefore logarithmic. On this scale, 10 to 100 takes the same space as 100 to 1,000.',
   source:'Calculated from FAO cereal yield and FAO fertiliser nutrient use per area of cropland, via Our World in Data (CC BY 4.0).'},
 { id:'yields', tab:'Crop yields', src:'FAO', topic:'Crop yields', kind:'country',
   opts:[['wheat','Wheat'],['rice','Rice'],['maize','Maize'],['cane','Sugarcane']], opt:'wheat',
   val(o){ return (c,y)=>get(o,c,y); }, unit:'maunds per acre', years:[1961,2024], dec:1,
   answer(o,y,v){ const crop={wheat:'wheat',rice:'rice',maize:'maize',cane:'sugarcane'}[o]; const p=v(PAK,y);
     const others=selected.map(c=>[c,v(c,y)]).filter(d=>d[1]!=null).sort((a,b)=>b[1]-a[1]);
     let s=`In ${y}, Pakistan’s ${crop} yield was <b>${fmt(p,o==='cane'?0:1)} maunds per acre</b>.`;
     if(others.length&&p){ const [b,bv]=others[0]; s+= bv>p ? ` The highest of the countries chosen was ${short(b)}, at ${fmt(bv,o==='cane'?0:1)} maunds per acre, ${fmt((bv/p-1)*100,0)}% more.` : ` That is the highest of the countries chosen.`; } return s; },
   read:'Each line shows a country or the world average. Higher yields in other countries also come from seed, water and farming practice, so a difference in yield is not caused by fertiliser alone.',
   source:'FAO crop yields, via Our World in Data (CC BY 4.0). Converted from tonnes per hectare to maunds per acre (1 acre = 0.4047 hectare; 1 maund = 40 kg).'},
 { id:'scatter', tab:'Fertiliser and yield', src:'FAO', topic:'Fertiliser and yield', kind:'scatter', years:[1961,2023],
   answer(o,y){ const px=get('NPK',PAK,y), py=get('cereal',PAK,y); if(px==null||py==null) return `The data have no figure for Pakistan in ${y}.`;
     const better=ALL.filter(c=>c!==PAK&&!/\(|World/.test(c)).filter(c=>{const x=get('NPK',c,y), g=get('cereal',c,y); return x!=null&&g!=null&&x>0&&x<px&&g>py;});
     const base=ALL.filter(c=>c!==PAK&&!/\(|World/.test(c)).filter(c=>get('NPK',c,y)>0&&get('cereal',c,y)!=null).length;
     return `In ${y}, Pakistan applied <b>${fmt(px,0)} kg of fertiliser nutrient</b> per acre of cropland and harvested ${fmt(py,1)} maunds of cereal per acre. Of the ${base} other countries and territories shown, <b>${better.length}</b> harvested more cereal per acre while applying less fertiliser nutrient per acre.`; },
   read:'Each dot is a country or territory in the chosen year. The world average is also shown as a dot. A country or territory is shown when the data have its cereal yield and a fertiliser nutrient figure above 0 for that year. A dot further to the right is a country that applies more fertiliser nutrient per acre. A dot higher up is a country that harvests more cereal per acre. Countries above and to the left of Pakistan harvest more cereal per acre with less fertiliser nutrient per acre. The chart shows an association only. The chart does not measure the effect of fertiliser. Tap or hover over a dot to see the country. The scale for fertiliser nutrient is logarithmic. On this scale, 1 to 10 takes the same space as 10 to 100.',
   source:'FAO cereal yield and FAO fertiliser nutrient use (N, P₂O₅, K₂O) per area of cropland, via Our World in Data (CC BY 4.0), converted to per acre (1 acre = 0.4047 hectare; 1 maund = 40 kg).'},

 { id:'nitrogen', tab:'Cereal yield to nitrogen ratio', src:'FAO', topic:'Nitrogen applied and cereal yield', kind:'country',
   opts:[['nue','NUE'],['pfp','Cereal yield to nitrogen ratio'],['yoy','Year to year, Pakistan']], opt:'nue',
   // D-325, 4 Nov 2026: nue moved from Lassaletta et al. 2014 (1961-2014, no world figure) to FAOSTAT Cropland Nutrient Balance, December 2025 release (1961-2023), Tahir's ruling; independently audited. 23 Dec 2026, Tahir's YES: December 2026 release (1961-2024). Revert: lenses.json nue and these 3 strings from the D-324 commit (84a19fe).
   sub:{ nue:{kind:'country', years:[1961,2024], unit:'NUE, %', dec:1,
              read:'The figures in this chart are FAO estimates. The figure for China covers mainland China only. In these estimates, the nitrogen added to cropland includes nitrogen from all sources: fertiliser, manure, fixation by legumes, rain and dust, and seed. NUE counts only the part of this nitrogen that is taken out in the harvested crop. The nitrogen not taken out in the harvested crop is removed in straw and stalks, is lost to the air or lost to water, or is not accounted for in FAO’s estimate. Because NUE counts only the nitrogen in the harvested crop, NUE is a different measure from the nitrogen “taken up” by the crop. Nitrogen taken up by the crop means nitrogen absorbed by the plant.',
              // L1 editor 7 Nov 2026 (whyshift m7): 'it' given its noun. Was 'Because it is a percentage, it is the same ...'
              source:'FAOSTAT, Cropland Nutrient Balance, December 2026 release (FAO estimates). Because NUE is a percentage, NUE is the same whether it is worked out per acre or per hectare.'},
         pfp:{kind:'country', years:[1961,2023], unit:'cereal yield to nitrogen ratio', dec:0, log:true,
              read:'The ratio does not come from crop trials. The nitrogen figure is spread over all cropland, including cotton, sugarcane, fodder and fallow. The yield is per acre of cereal land. The chart does not measure the effect of nitrogen on cereal yield.',
              source:'Calculated from FAO cereal yield and FAO nitrogen use per area of cropland, via Our World in Data (CC BY 4.0). The ratio is the same whether it is worked out per acre or per hectare.'},
         yoy:{kind:'yoy', years:[1962,2023], unit:'', dec:2,
              read:'Each dot is 1 year. The position of the dot from left to right shows the change in the nitrogen applied per acre from the year before. The height of the dot shows the change in cereal yield per acre from the year before. When the dots together form a band that rises from left to right, years with a larger rise in the nitrogen applied per acre also had a larger rise in cereal yield per acre. Weather and floods cause large changes in yield from year to year. The chart shows an association only. The chart does not measure the effect of fertiliser. r is the correlation coefficient. On the scale of r, 0 means no link and 1 means a perfect link. p is the probability of a link at least this strong if there were no real link.',
              source:'Calculated from FAO nitrogen use per area of cropland and FAO cereal yield, via Our World in Data (CC BY 4.0), converted to per acre (1 acre = 0.4047 hectare; 1 maund = 40 kg).'} },
   val(o){ return o==='nue' ? (c,y)=>get('nue',c,y) : (c,y)=>{ const g=get('cereal',c,y), n=get('N',c,y); return (g==null||!n)?null:g*KG_PER_MAUND/n; }; },
   answer(o,y,v){
     if(o==='yoy'){ const a=yoyStats(1962,1990), b=yoyStats(1991,2023);
       return `From 1962 to 1990, years with a larger rise in the nitrogen applied per acre also tended to have a larger rise in cereal yield per acre. For these years, r was <b>${fmt(a.r,2)}</b> and p was ${fmtP(a.p)}. From 1991 to 2023, the link between the 2 yearly changes was weak. For these years, r was <b>${fmt(b.r,2)}</b> and p was ${fmtP(b.p)}.${b.p>=0.05?' A link this weak can arise by chance.':''}`; }
     // Tahir 7 Nov 2026 (RP-PO-7): India is a warning, not a benchmark; the answers compare with the world. Was: i=v('India',y), "India's figure was ...%" and "The figure for India was ... times."
     const p=v(PAK,y), w=v('World',y);
     if(o==='nue'){ if(p==null) return `The data have no figure for Pakistan in ${y}.`; return `In ${y}, Pakistan’s NUE was <b>${fmt(p,1)}%</b>. World NUE was ${fmt(w,1)}%. In Pakistan, about ${fmt(100-p,0)} kg of every 100 kg of nitrogen added was not taken out in the harvested crop.`; }
     if(p==null) return `The data have no figure for Pakistan in ${y}.`; return `In ${y}, the ratio was about <b>${fmt(p,0)}</b> for Pakistan and about ${fmt(w,0)} for the world. The ratio is the cereal yield per acre of cereal land, in kg, divided by the nitrogen applied per acre of all cropland.`; } },
 { id:'phosphate', tab:'Phosphate and yield', src:'FAO', topic:'Phosphate and yield', kind:'country',
   opts:[['np','Nitrogen per 1 kg of phosphate'],['stand','Where Pakistan stands'],['pscat','Phosphate and yield']], opt:'np',
   sub:{ np:{kind:'country', years:[1970,2023], unit:'kg of nitrogen for every 1 kg of phosphate (P₂O₅)', dec:1, ref:[2,'Recommended 2 to 1'],
              read:'Each line shows how many kg of nitrogen a country applies for every 1 kg of phosphate. The dashed line is the recommended balance of 2 to 1 that the NFDC Fertilizer Review 2024-25 gives. A line above the dashed line means that the country applies more than 2 kg of nitrogen for every 1 kg of phosphate. Such a country applies less phosphate for its nitrogen than the recommended balance.',
              source:'Calculated from FAO nitrogen and phosphate use per area of cropland, via Our World in Data (CC BY 4.0). The ratio is the same per acre or per hectare. Recommended 2 to 1: National Fertilizer Development Centre (NFDC), Fertilizer Review 2024-25.'},
         stand:{kind:'stand', years:[1961,2023], unit:'', dec:0,
              read:'Each nutrient bar shows the percentage of the other farming countries that applied less of that nutrient per acre than Pakistan in the chosen year. The cereal bar shows the percentage of the other farming countries that harvested less cereal per acre than Pakistan. Farming countries are countries with at least 1 million hectares of cropland, or about 2.5 million acres, in the latest year. The chart counts the other farming countries that have data for the chosen year. The chart counted about 108 countries in 2023 and about 90 in 1990. The chart shows where Pakistan ranks among farming countries. The chart does not measure the effect of fertiliser on cereal yield.',
              source:'FAO nutrient use per area of cropland and FAO cereal yield, via Our World in Data (CC BY 4.0), converted to per acre. Cropland area: FAO via Our World in Data.'},
         pscat:{kind:'scatter', sx:'P', bigOnly:true, sxLabel:'Phosphate (P₂O₅), kg per acre of cropland', years:[1961,2023], unit:'', dec:1,
              read:'Each dot is a country. A dot further to the right is a country that applies more phosphate per acre. A dot higher up is a country that harvests more cereal per acre. Countries that apply more phosphate per acre tend to harvest more cereal per acre. Rich countries also have better seed, better water supply and soil phosphorus built up over decades. In 2023, Pakistan applied more phosphate per acre than most farming countries. The chart shows an association only. The chart does not measure the effect of fertiliser.',
              source:'FAO phosphate use per area of cropland and FAO cereal yield, via Our World in Data (CC BY 4.0), converted to per acre (1 acre = 0.4047 hectare; 1 maund = 40 kg). The chart shows and counts only farming countries with phosphate use above 0. Farming countries are countries with at least 1 million hectares of cropland. The Spearman rank correlation is used because a few countries have very high values.'} },
   val(o){ return (c,y)=>{ const n=get('N',c,y), ph=get('P',c,y); return (n==null||!ph)?null:n/ph; }; },
   answer(o,y,v){
     if(o==='stand'){ const s=standStats(y); const q=v=>v==null?'no data':v+'%';
       if(s.P==null||s.N==null||s.C==null) return `The data have no figure for Pakistan in ${y}.`;
       return `In ${y}, Pakistan applied more nitrogen per acre than ${q(s.N)} of the other farming countries and more phosphate per acre than <b>${q(s.P)}</b> of them.${s.K==null?` The data have no potash figure for Pakistan in ${y}.`:` Pakistan applied more potash per acre than only <b>${s.K}%</b> of them.`} Pakistan’s cereal yield per acre was higher than the cereal yield of ${q(s.C)} of them.`; }
     if(o==='pscat'){ const r=pscatR(y); const p=get('P',PAK,y), g=get('cereal',PAK,y); if(p==null||g==null) return `The data have no figure for Pakistan in ${y}.`;
       return `In ${y}, Pakistan applied <b>${fmt(p,1)} kg of phosphate per acre</b> and harvested ${fmt(g,1)} maunds of cereal per acre. Across ${r.n} farming countries, a higher amount of phosphate applied per acre was ${strength(r.r)} associated with a higher cereal yield per acre. The rank correlation was ${r.r.toFixed(2)}.`; }
     // Tahir 7 Nov 2026 (RP-PO-7): was "India applied ... kg."
     const p=v(PAK,y), w=v('World',y); if(p==null) return `The data have no figure for Pakistan in ${y}.`;
     return `In ${y}, Pakistan applied <b>${p.toFixed(1)} kg of nitrogen for every 1 kg of phosphate</b>. ${w==null?`The data have no world figure for ${y}.`:`The world figure was ${w.toFixed(1)} kg.`} The NFDC Fertilizer Review 2024-25 gives the recommended balance as 2 kg of nitrogen for every 1 kg of phosphate.`; } },
 { id:'punjab', tab:'Punjab potash balance', src:'Model', topic:'Punjab potash balance', kind:'punjab', years:[1972,2024],
   answer(o,y){ const r=D.punjab.find(d=>d[0]===y); if(!r) return ''; const [,rem,fert,man,wat,def]=r;
     // Tahir 7 Nov 2026 (KN-15): the fertiliser figure is NFDC offtake (used from 2016-17 onwards, as the Soil Poverty report's data notes say). Was '... and fertiliser put back ${fmt(fert,1)} thousand tonnes.'
     // L1 editor 7 Nov 2026 (m15, m16): curly apostrophe; tonnes written in full, as on the other pages (940,000 tonnes, not 940 thousand).
     // Same rounding as before: whole thousands for removal, manure and water and the shortfall; 1 decimal of a thousand (nearest 100 t) for fertiliser.
     const kt0=v=>fmt(Math.round(v)*1000,0), kt1=v=>fmt(Math.round(v*10)*100,0);
     let s=`In ${y-1}-${String(y).slice(2)}, Punjab’s 5 main crops removed an estimated <b>${kt0(rem)} tonnes of potash (as K₂O)</b> from the soil. Fertiliser put back about ${kt1(fert)} tonnes in the same year${y>=2017?' (offtake records of the National Fertilizer Development Centre)':''}.`;
     s+= def>0 ? ` Manure and irrigation water put back an estimated ${kt0(man+wat)} tonnes. In total, crops removed an estimated <b>${kt0(def)} tonnes</b> more potash than was put back from all sources.` : ` Manure and irrigation water put back an estimated ${kt0(man+wat)} tonnes. Together, fertiliser, manure and irrigation water put back at least as much potash as the crops removed.`;
     return s; },
   read:'The red line shows the potash removed from the field in the harvest of wheat, rice, sugarcane, maize and cotton, including the straw and stalks taken off the field. The green line shows the potash put back as fertiliser. The grey line shows all the potash put back from fertiliser, manure and irrigation water. The model uses the same estimate for manure and irrigation water in every year. The shaded area between the red line and the grey line shows how much more potash was removed than was put back each year.',
   // L1 editor 7 Nov 2026 (m19): the model is named with the report it belongs to, as on the data page. Was 'Tahir Abbas, Punjab potash balance model (2026), from ...'
   source:'Tahir Abbas, Soil Poverty: Punjab’s Potash, Soil Poverty Series No. 1 (2026), potash balance model. The model uses Punjab Development Statistics, Punjab Agriculture Statistics and the fertiliser offtake records of the National Fertilizer Development Centre (NFDC). The values for the potash removed by crops and for the potash put back in manure and irrigation water are model estimates. The values for the potash put back in fertiliser are records. All values are in thousand tonnes of potash (as K₂O).'},
 { id:'outlook', tab:'Projected soil potassium in Punjab', src:'Model', topic:'Projected soil potassium in Punjab', kind:'outlook', years:[2018,2050],
   answer(o,y){ const r=D.fan.find(d=>d[0]===y); if(!r) return ''; const [,w,,a,,b]=r;
     // Tahir 7 Nov 2026 (CR-18): "VAN band 3 of 5: Average" pattern. Was bn returning the name alone and "(VAN band: Average)".
     // L2 fact check 9 Nov 2026 (W1): D-270, K 200 is Moderate (was v<200).
     const bn=v=>v<50?'1 of 5: Critical':v<100?'2 of 5: Weak':v<150?'3 of 5: Average':v<=200?'4 of 5: Moderate':'5 of 5: Healthy';
     const fb=v=>[50,100,150,200].some(c=>Math.abs(v-c)<0.5)?fmt(v,1):fmt(v,0); // 1 decimal next to a band cut-off, so the shown number never contradicts its band
     // Tahir 7 Nov 2026 (KN-7 with RP-PO-12, RP-PO-11): was 'If present trends continue, the model projects Punjab’s average available soil potassium ...'
     return `If potash fertiliser use in Punjab does not rise, the model projects Punjab’s area-weighted average available soil potassium in ${y} at <b>${fb(a)} ppm in the median case (VAN band ${bn(a)})</b>, ${fb(b)} ppm in the best case (VAN band ${bn(b)}) and ${fb(w)} ppm in the worst case (VAN band ${bn(w)}). In the median case, the average falls below 100 ppm, from the Average band into the Weak band, around the crop year 2035-36. In the best case, the fall comes around the crop year 2043-44. In the worst case, the fall comes around the crop year 2026-27.`; },
   // L1 editor 7 Nov 2026 (m24): was '... projected by a model from the soil tests of about 2016 to 2018 of 770,160 samples.'
   // L2 fact check 9 Nov 2026 (W1): D-270 puts K 200 in Moderate. Was 'Moderate 150 to under 200, Healthy 200 and above'.
   read:'The chart shows the average available soil potassium in Punjab, in ppm, as a model projects it. The model starts from the 770,160 soil samples tested in about 2016 to 2018. The coloured bands are VAN’s own soil-test scale, the one used on a VAN soil report: Critical under 50 ppm, Weak 50 to under 100, Average 100 to under 150, Moderate 150 to 200, Healthy above 200. A value below 100 ppm falls in the Weak band. The report chose 100 ppm as a warning line. The 100 ppm line is not an official grade. On this chart, a year such as 2036 means the crop year 2035-36. The values at the right-hand end of the lines are for 2050.',
   source:'Tahir Abbas, Soil Poverty: Punjab’s Potash, Soil Poverty Series No. 1 (2026). The projection starts from 129.8 ppm, the average of the soil tests of about 2016 to 2018, weighted by cultivated area. VAN’s Soil Atlas weights the same soil tests by the number of samples instead. Weighted by the number of samples, the median is 126 ppm and the mean is 132 ppm. The model takes the yearly loss of available soil potassium from the loss measured at monitoring sites of the Soil Fertility Research Institute (SFRI) in 2003-09. All values in this chart are model projections.'}
];

LENSES = specs.map(sp=>{ const L=LENSES.find(l=>l.id===sp.id); if(!L) return null;
  if(sp.opts && L.opts){ L.opts=L.opts.filter(o=>sp.opts.includes(o[0])); L.opt=L.opts[0][0]; }
  if(sp.opt) L.opt=sp.opt; if(sp.year) L.defYear=sp.year; if(sp.tab) L.tab=sp.tab; if(sp.topic) L.topic=sp.topic; return L; }).filter(Boolean);
const state = { lens: 0, opt: {}, view: {}, year: {}, table:false };
LENSES.forEach(L => { state.opt[L.id] = L.opt; state.view[L.id] = 'time'; if(L.sub) Object.assign(L, L.sub[L.opt]); state.year[L.id] = L.defYear ?? (L.id==='outlook' ? 2026 : L.years[1]); });

const $ = id => root.querySelector(`[data-l="${id}"]`);
const tabs = $('tabs');
LENSES.forEach((L,i) => { const b=document.createElement('button'); b.className='lz-tab'; b.type='button'; b.setAttribute('role','tab'); b.dataset.tab=L.id;
  b.innerHTML = `${L.tab}<span class="lz-src">${L.src}</span>`; b.onclick=()=>{ state.lens=i; render(); }; tabs.appendChild(b); });
if(LENSES.length<2) tabs.hidden=true;

function seg(opts, cur, on){ const s=document.createElement('div'); s.className='lz-seg';
  opts.forEach(([k,l])=>{ const b=document.createElement('button'); b.type='button'; b.textContent=l; b.setAttribute('aria-pressed', k===cur); b.onclick=()=>on(k); s.appendChild(b); }); return s; }

function buildControls(L){
  const c=$('controls'); c.innerHTML='';
  if(L.opts && L.opts.length>1) c.appendChild(seg(L.opts, state.opt[L.id], k=>{ state.opt[L.id]=k; if(L.sub) state.year[L.id]=Infinity; render(); }));
  if(L.kind==='country') c.appendChild(seg([['time','Over time'],['year','In 1 year']], state.view[L.id], k=>{ state.view[L.id]=k; render(); }));
  if(L.kind==='country' || L.kind==='scatter'){
    const chips=document.createElement('div'); chips.className='lz-chips';
    const pk=document.createElement('span'); pk.className='lz-chip'; pk.innerHTML=`<i style="background:${col(PAK)}"></i>Pakistan`; chips.appendChild(pk);
    selected.forEach(cn=>{ const s=document.createElement('span'); s.className='lz-chip';
      s.innerHTML=`<i style="background:${col(cn)}"></i>${short(cn)}`; const x=document.createElement('button'); x.type='button'; x.setAttribute('aria-label','Remove '+cn); x.textContent='×';
      x.onclick=()=>{ selected=selected.filter(d=>d!==cn); render(); }; s.appendChild(x); chips.appendChild(s); });
    if(selected.length < 7){ const sel=document.createElement('select'); sel.setAttribute('aria-label','Add a country');
      sel.innerHTML='<option value="">+ Add a country</option>'+ALL.filter(n=>n!==PAK&&!selected.includes(n)).map(n=>`<option>${n}</option>`).join('');
      sel.onchange=()=>{ const v=sel.value; if(!v) return; if(!colorOf[v]){ const used=new Set(selected.map(s=>colorOf[s])); let slot=SLOTS.find(s=>!used.has(s))||SLOTS[nextSlot++%SLOTS.length]; colorOf[v]=slot; } else { const used=new Set(selected.map(s=>colorOf[s])); if(used.has(colorOf[v])) colorOf[v]=SLOTS.find(s=>!used.has(s))||colorOf[v]; }
        selected.push(v); render(); }; chips.appendChild(sel); }
    c.appendChild(chips);
  }
  if(L.kind==='yoy') return;
  const yr=document.createElement('label'); yr.className='lz-year';
  // Tahir 7 Nov 2026 (KN-19): the Punjab potash balance runs by agricultural year, so its control shows 2023-24, not 2024.
  const yl=v=>L.kind==='punjab'?`${v-1}-${String(v).slice(2)}`:String(v);
  yr.innerHTML=`Year <input type="range" data-yr="${L.id}" min="${L.years[0]}" max="${L.years[1]}" step="1" value="${state.year[L.id]}"><output>${yl(state.year[L.id])}</output>`;
  const inp=yr.querySelector('input'); inp.oninput=()=>{ state.year[L.id]=+inp.value; yr.querySelector('output').textContent=yl(+inp.value); update(); };
  c.appendChild(yr);
}

let chart = null; // {svg, x, ...}
function applySub(L){ if(!L.sub) return; Object.assign(L, {log:false, ref:null, sx:null, sxLabel:null, bigOnly:false}, L.sub[state.opt[L.id]]); const [a,b]=L.years; state.year[L.id]=Math.max(a,Math.min(b,state.year[L.id])); }
function render(){
  const L = LENSES[state.lens]; applySub(L);
  root.querySelectorAll('.lz-tab').forEach((b,i)=>b.setAttribute('aria-selected', i===state.lens));
  $('topic').textContent = L.topic;
  $('read').textContent = L.read;
  $('source').textContent = 'Source: ' + L.source;
  buildControls(L); draw(); update();
}

function dims(){ const w = Math.max(300, $('chartbox').clientWidth); const narrow=w<560; return {w, h: narrow? 300 : 400, m:{t:16,r: narrow?78:120,b:34,l:narrow?40:52}}; }

function draw(){
  const L = LENSES[state.lens]; const box=$('chartbox'); box.querySelectorAll('svg').forEach(s=>s.remove());
  const {w,h,m}=dims(); const svg=d3.select(box).insert('svg','[data-l="tip"]').attr('viewBox',`0 0 ${w} ${h}`).attr('role','img').attr('aria-label',L.topic+' chart');
  chart={svg,w,h,m};
  if(L.kind==='country') state.view[L.id]==='time' ? drawTime(L) : drawBars(L);
  else if(L.kind==='scatter') drawScatter(L);
  else if(L.kind==='yoy') drawYoy(L);
  else if(L.kind==='stand') drawStand(L);
  else if(L.kind==='punjab') drawPunjab(L);
  else drawOutlook(L);
}

function axes(x,y,{xfmt,yfmt,ylabel}={}){
  const {svg,w,h,m}=chart;
  svg.append('g').attr('class','lz-grid').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6, yfmt).tickSize(-(w-m.l-m.r)).tickFormat(''));
  svg.append('g').attr('class','lz-axis').attr('transform',`translate(0,${h-m.b})`).call(d3.axisBottom(x).ticks(w<560?5:9, xfmt).tickSizeOuter(0));
  svg.append('g').attr('class','lz-axis').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6, yfmt).tickSize(0)).call(g=>g.select('.domain').remove());
  if(ylabel) svg.append('text').attr('x',m.l).attr('y',10).attr('font-size',11.5).attr('fill',css('--muted')).text(ylabel);
}

function labelEnds(items){ // items: {y, text, color, bold}; spread vertically to avoid overlap
  const {svg,w,m,h}=chart; items.sort((a,b)=>a.y-b.y); const gap=14;
  for(let i=1;i<items.length;i++) if(items[i].y-items[i-1].y<gap) items[i].y=items[i-1].y+gap;
  const over=items.length? items[items.length-1].y-(h-m.b): 0; if(over>0) items.forEach(d=>d.y-=over);
  for(let i=items.length-2;i>=0;i--) if(items[i+1].y-items[i].y<gap) items[i].y=items[i+1].y-gap;
  items.forEach(d=>{ const t=svg.append('text').attr('x',w-m.r+8).attr('y',d.y).attr('dy','.35em').attr('font-size',12).attr('font-weight',d.bold?700:500).attr('fill',d.color).text(d.text);
    // site port: on a phone the right margin is narrow, so a long end label is shrunk to fit inside the chart (layout only).
    const room=m.r-10, len=t.node().getComputedTextLength?.()||0; if(len>room) t.attr('font-size',Math.max(9,12*room/len)); fitText(t, room, d.text); });
}
// site port: a label still too long at 9px is cut with an ellipsis; the full name is in the hover and the table (layout only).
function fitText(t, room, full){ const n=t.node(); if(!n.getComputedTextLength || n.getComputedTextLength()<=room) return; let s=full; while(s.length>3 && n.getComputedTextLength()>room){ s=s.slice(0,-1); t.text(s.trimEnd()+'…'); } t.append('title').text(full);
}

function drawTime(L){
  const {svg,w,h,m}=chart; const v=L.val(state.opt[L.id]); const [y0,y1]=L.years;
  const countries=[PAK,...selected]; const years=d3.range(y0,y1+1);
  const series=countries.map(c=>({c, pts:years.map(y=>[y,v(c,y)]).filter(d=>d[1]!=null && (!L.log || d[1]>0))}));
  const allv=series.flatMap(s=>s.pts.map(p=>p[1]));
  const x=d3.scaleLinear([y0,y1],[m.l,w-m.r]);
  const y= L.log ? d3.scaleLog([Math.max(1,d3.min(allv)||1), d3.max(allv)||10],[h-m.b,m.t]).nice() : d3.scaleLinear([0,d3.max(allv)||1],[h-m.b,m.t]).nice();
  axes(x,y,{xfmt:'d',yfmt: L.log ? ',' : ',~f', ylabel:L.unit});
  if(L.ref){ const [rv,rl]=L.ref; svg.append('line').attr('x1',m.l).attr('x2',w-m.r).attr('y1',y(rv)).attr('y2',y(rv)).attr('stroke',css('--ink2')).attr('stroke-dasharray','6 4'); svg.append('text').attr('x',m.l+(w-m.l-m.r)*0.35).attr('y',y(rv)+16).attr('font-size',11.5).attr('font-weight',600).attr('fill',css('--ink2')).text(rl); }
  const line=d3.line().defined(d=>d[1]!=null).x(d=>x(d[0])).y(d=>y(d[1]));
  series.slice().reverse().forEach(s=>{ svg.append('path').attr('d',line(s.pts)).attr('fill','none').attr('stroke',col(s.c)).attr('stroke-width',s.c===PAK?3.2:1.8).attr('stroke-linejoin','round').attr('stroke-dasharray', s.c==='World'?'5 3':null); });
  labelEnds(series.filter(s=>s.pts.length).map(s=>{ const l=s.pts[s.pts.length-1]; return {y:y(l[1]), text:`${short(s.c)} ${fmt(l[1],L.dec)}`, color:col(s.c), bold:s.c===PAK}; }));
  chart.marker=svg.append('line').attr('y1',m.t).attr('y2',h-m.b).attr('stroke',css('--ink2')).attr('stroke-dasharray','2 3');
  chart.dots=svg.append('g');
  chart.update=()=>{ const yr=state.year[L.id]; chart.marker.attr('x1',x(yr)).attr('x2',x(yr));
    chart.dots.selectAll('*').remove(); series.forEach(s=>{ const p=s.pts.find(d=>d[0]===yr); if(p) chart.dots.append('circle').attr('cx',x(yr)).attr('cy',y(p[1])).attr('r',s.c===PAK?5:3.5).attr('fill',col(s.c)).attr('stroke',css('--panel')).attr('stroke-width',2); }); };
  hover(x, yr=>series.map(s=>[s.c, (s.pts.find(d=>d[0]===yr)||[])[1]]), L, y0, y1);
}

function drawBars(L){
  const {svg,w,h,m}=chart; const v=L.val(state.opt[L.id]);
  chart.update=()=>{ svg.selectAll('*').remove(); const yr=state.year[L.id];
    const rows=[PAK,...selected].map(c=>({c,v:v(c,yr)})).filter(d=>d.v!=null).sort((a,b)=>b.v-a.v);
    const bh=Math.min(34,(h-m.t-m.b)/Math.max(rows.length,1)); const lab= w<560? 86:120;
    const x=d3.scaleLinear([0,d3.max(rows,d=>d.v)||1],[lab,w-70]).nice();
    rows.forEach((d,i)=>{ const yy=m.t+i*bh; const nm=svg.append('text').attr('x',lab-8).attr('y',yy+bh/2).attr('dy','.35em').attr('text-anchor','end').attr('font-size',12.5).attr('font-weight',d.c===PAK?700:500).attr('fill',d.c===PAK?css('--pak'):css('--ink2')).text(short(d.c)); fitText(nm, lab-12, short(d.c));
      svg.append('rect').attr('x',lab).attr('y',yy+bh*.18).attr('height',bh*.64).attr('width',Math.max(1,x(d.v)-lab)).attr('rx',3).attr('fill',col(d.c));
      svg.append('text').attr('x',x(d.v)+6).attr('y',yy+bh/2).attr('dy','.35em').attr('font-size',12).attr('font-family',css('--mono')).attr('fill',css('--ink')).text(fmt(d.v,L.dec)); });
    // rank among all countries
    const all=ALL.filter(c=>!/\(|World/.test(c)).map(c=>[c,v(c,yr)]).filter(d=>d[1]!=null).sort((a,b)=>b[1]-a[1]);
    const r=all.findIndex(d=>d[0]===PAK)+1; const yy=m.t+rows.length*bh+22;
    // site port: the list holds territories too (China, Hong Kong SAR; Puerto Rico...), so it says so; on a phone the line wraps instead of running off the edge.
    if(r){ const t=svg.append('text').attr('x',w<560?m.l:lab).attr('y',Math.min(yy,h-24)).attr('font-size',13).attr('fill',css('--ink')); const words=`Pakistan ranks ${r} of ${all.length} countries and territories in ${yr} (1 = highest).`.split(' '); let line=[], ts=t.append('tspan').attr('x',w<560?m.l:lab); words.forEach(wd=>{ line.push(wd); ts.text(line.join(' ')); if(ts.node().getComputedTextLength?.()>w-(w<560?m.l:lab)-8 && line.length>1){ line.pop(); ts.text(line.join(' ')); line=[wd]; ts=t.append('tspan').attr('x',w<560?m.l:lab).attr('dy','1.25em').text(wd); } }); }
  };
}

function drawScatter(L){
  const {svg,w,h,m}=chart; m.r=24;
  const x=d3.scaleLog(L.bigOnly?[0.1,100]:[0.3,400],[m.l,w-m.r]).clamp(true); const ymax=Math.ceil((d3.max(L.bigOnly?D.big:ALL,c=>D.cereal[c]?d3.max(D.cereal[c].slice(1).filter(v=>v!=null)):0)||10)*FACTOR.cereal); const y=d3.scaleLinear([0,Math.min(ymax,140)],[h-m.b,m.t]).nice();
  svg.append('g').attr('class','lz-grid').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(w-m.l-m.r)).tickFormat(''));
  svg.append('g').attr('class','lz-axis').attr('transform',`translate(0,${h-m.b})`).call(d3.axisBottom(x).tickValues(L.bigOnly?[0.1,0.3,1,3,10,30,100]:[0.3,1,3,10,30,100,300]).tickFormat(d3.format(',')));
  svg.append('g').attr('class','lz-axis').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(0)).call(g=>g.select('.domain').remove());
  svg.append('text').attr('x',m.l).attr('y',10).attr('font-size',11.5).attr('fill',css('--muted')).text('Cereal yield, maunds per acre');
  svg.append('text').attr('x',w-m.r).attr('y',h-4).attr('text-anchor','end').attr('font-size',11.5).attr('fill',css('--muted')).text(L.sxLabel||'Fertiliser nutrient, kg per acre of cropland');
  const g=svg.append('g'); const tip=$('tip');
  chart.update=()=>{ g.selectAll('*').remove(); const yr=state.year[L.id];
    const SX=L.sx||'NPK'; const pts=(L.bigOnly?D.big:ALL.filter(c=>!/\(/.test(c))).map(c=>({c,x:get(SX,c,yr),y:get('cereal',c,yr)})).filter(d=>d.x!=null&&d.y!=null&&d.x>0);
    const hi=new Set([PAK,...selected]); const labs=[];
    const px=get(SX,PAK,yr), py=get('cereal',PAK,yr);
    if(px&&py){ g.append('rect').attr('x',m.l).attr('y',m.t).attr('width',Math.max(0,x(px)-m.l)).attr('height',Math.max(0,y(py)-m.t)).attr('fill',css('--band'));
      g.append('text').attr('x',m.l+6).attr('y',m.t+14).attr('font-size',11.5).attr('fill',css('--pak')).text(L.sx==='P'?'More cereal, less phosphate than Pakistan':'More cereal, less fertiliser nutrient than Pakistan'); }
    pts.sort((a,b)=>hi.has(a.c)-hi.has(b.c)).forEach(d=>{ const H=hi.has(d.c);
      const c=g.append('circle').attr('cx',x(d.x)).attr('cy',y(Math.min(d.y,y.domain()[1]))).attr('r',d.c===PAK?7:H?5.5:3.6).attr('fill',H?col(d.c):css('--dot')).attr('stroke',css('--panel')).attr('stroke-width',H?2:1);
      const t=g.append('circle').attr('cx',x(d.x)).attr('cy',y(Math.min(d.y,y.domain()[1]))).attr('r',9).attr('fill','transparent').style('cursor','pointer');
      t.on('pointerenter',e=>{ tip.hidden=false; tip.innerHTML=`<div class="h">${yr}</div><div style="font-weight:600;margin-bottom:2px">${d.c}</div><div class="r"><span>${L.sx==='P'?'Phosphate':'Fertiliser nutrient'}</span><span>${fmt(d.x,L.sx==='P'?1:0)} kg/acre</span></div><div class="r"><span>Cereal yield</span><span>${fmt(d.y,1)} maunds/acre</span></div>`; place(e); }).on('pointermove',place).on('pointerleave',()=>tip.hidden=true);
      if(H) labs.push({c:d.c,x:x(d.x)+9,y:y(Math.min(d.y,y.domain()[1]))});
    });
    labs.forEach(l=>{ if(l.c===PAK){ l.anchor='end'; l.x-=18; l.y-=10; } }); labs.sort((a,b)=>a.y-b.y); for(let i=1;i<labs.length;i++){ const p=labs[i-1],q=labs[i]; if(Math.abs(q.x-p.x)<90 && q.y-p.y<14) q.y=p.y+14; }
    labs.forEach(l=>g.append('text').attr('x',l.x).attr('text-anchor',l.anchor||'start').attr('y',l.y).attr('dy','.35em').attr('font-size',12).attr('font-weight',l.c===PAK?700:500).attr('fill',col(l.c)).text(short(l.c)).style('pointer-events','none'));
  };
}


function drawYoy(L){
  const {svg,w,h,m}=chart; m.r=24; const pts=yoyPoints(1962,2023);
  const ex=d3.max(pts,d=>Math.abs(d.dx))*1.1, ey=d3.max(pts,d=>Math.abs(d.dy))*1.1;
  const x=d3.scaleLinear([-ex,ex],[m.l,w-m.r]), y=d3.scaleLinear([-ey,ey],[h-m.b,m.t]);
  axes(x,y,{xfmt:',~f',yfmt:',~f',ylabel:'Change in cereal yield, maunds per acre'});
  svg.append('line').attr('x1',x(0)).attr('x2',x(0)).attr('y1',m.t).attr('y2',h-m.b).attr('stroke',css('--line'));
  svg.append('line').attr('x1',m.l).attr('x2',w-m.r).attr('y1',y(0)).attr('y2',y(0)).attr('stroke',css('--line'));
  svg.append('text').attr('x',w-m.r).attr('y',h-4).attr('text-anchor','end').attr('font-size',11.5).attr('fill',css('--muted')).text('Change in nitrogen from the year before, kg per acre');
  const groups=[[1962,1990,css('--c2'),'1962-1990'],[1991,2023,css('--pak'),'1991-2023']];
  const tip=$('tip');
  groups.forEach(([a,b,c,lab],gi)=>{ const g=pts.filter(d=>d.y>=a&&d.y<=b); const st=yoyStats(a,b);
    const lr=d3.least ? null : null; const mx=d3.mean(g,d=>d.dx), my=d3.mean(g,d=>d.dy); let sxy=0,sxx=0; g.forEach(d=>{sxy+=(d.dx-mx)*(d.dy-my); sxx+=(d.dx-mx)**2;}); const sl=sxy/sxx;
    const x0=d3.min(g,d=>d.dx), x1=d3.max(g,d=>d.dx);
    svg.append('line').attr('x1',x(x0)).attr('x2',x(x1)).attr('y1',y(my+sl*(x0-mx))).attr('y2',y(my+sl*(x1-mx))).attr('stroke',c).attr('stroke-width',2).attr('stroke-dasharray',gi?null:'5 3');
    g.forEach(d=>{ svg.append('circle').attr('cx',x(d.dx)).attr('cy',y(d.dy)).attr('r',4.5).attr('fill',c).attr('fill-opacity',.85).attr('stroke',css('--panel')).attr('stroke-width',1.5);
      svg.append('circle').attr('cx',x(d.dx)).attr('cy',y(d.dy)).attr('r',9).attr('fill','transparent').style('cursor','pointer')
       .on('pointerenter',e=>{ tip.hidden=false; tip.innerHTML=`<div class="h">${d.y}</div><div class="r"><span>Nitrogen change</span><span>${fmt(d.dx,2)} kg/acre</span></div><div class="r"><span>Yield change</span><span>${fmt(d.dy,2)} maunds/acre</span></div>`; place(e); }).on('pointermove',place).on('pointerleave',()=>tip.hidden=true); });
    svg.append('text').attr('x',w-m.r-8).attr('text-anchor','end').attr('y',h-m.b-30+gi*18).attr('font-size',12).attr('font-weight',600).attr('fill',c).text(`${lab}: r = ${fmt(st.r,2)}, p = ${fmtP(st.p)}`);
  });
  chart.update=()=>{};
}
function drawStand(L){
  const {svg,w,h,m}=chart; const rows=[['P','Phosphate per acre'],['N','Nitrogen per acre'],['K','Potash per acre'],['cereal','Cereal yield per acre']];
  const lab = w<560? 120:170; const x=d3.scaleLinear([0,100],[lab,w-40]);
  chart.update=()=>{ svg.selectAll('*').remove(); const yr=state.year[L.id]; const bh=(h-m.t-m.b)/rows.length;
    [0,25,50,75,100].forEach(t=>{ svg.append('line').attr('x1',x(t)).attr('x2',x(t)).attr('y1',m.t).attr('y2',h-m.b).attr('stroke',css(t===50?'--muted':'--grid')).attr('stroke-dasharray',t===50?'4 3':null); svg.append('text').attr('x',x(t)).attr('y',h-m.b+16).attr('text-anchor','middle').attr('font-size',11).attr('font-family',css('--mono')).attr('fill',css('--muted')).text(t+'%'); });
    svg.append('text').attr('x',x(50)).attr('y',m.t-2).attr('text-anchor','middle').attr('font-size',11).attr('fill',css('--muted')).text('median farming country');
    rows.forEach(([k,t],i)=>{ const v=pctBelow(k,yr), yy=m.t+i*bh, val=get(k,PAK,yr), unit=k==='cereal'?'maunds':'kg';
      svg.append('text').attr('x',lab-10).attr('y',yy+bh*.42).attr('text-anchor','end').attr('font-size',13).attr('font-weight',600).attr('fill',css('--ink')).text(t);
      svg.append('text').attr('x',lab-10).attr('y',yy+bh*.42+16).attr('text-anchor','end').attr('font-size',11.5).attr('fill',css('--muted')).text(val==null?'no data':`Pakistan ${fmt(val,1)} ${unit}`);
      if(v!=null){ svg.append('rect').attr('x',lab).attr('y',yy+bh*.22).attr('height',bh*.5).attr('width',x(v)-lab).attr('rx',3).attr('fill',k==='K'?css('--poor'):k==='cereal'?css('--c2'):css('--pak'));
        svg.append('text').attr('x',x(v)+6).attr('y',yy+bh*.47).attr('dy','.35em').attr('font-size',13).attr('font-weight',700).attr('font-family',css('--mono')).attr('fill',css('--ink')).text(v+'%'); } });
  };
}

function drawPunjab(L){
  const {svg,w,h,m}=chart; const P=D.punjab;
  const x=d3.scaleLinear([1972,2024],[m.l,w-m.r]); const y=d3.scaleLinear([0,d3.max(P,d=>d[1])],[h-m.b,m.t]).nice();
  axes(x,y,{xfmt:'d',ylabel:'Thousand tonnes of potash (as K₂O) a year'});
  const ret=d=>d[2]+d[3]+d[4];
  svg.append('path').datum(P).attr('fill',css('--zonePoor')).attr('d',d3.area().x(d=>x(d[0])).y0(d=>y(Math.min(ret(d),d[1]))).y1(d=>y(d[1])));
  const ln=(f,c,wd,da)=>svg.append('path').datum(P).attr('fill','none').attr('stroke',c).attr('stroke-width',wd).attr('stroke-dasharray',da||null).attr('d',d3.line().x(d=>x(d[0])).y(f));
  ln(d=>y(ret(d)),css('--c7'),1.8,'5 3'); ln(d=>y(d[2]),css('--pak'),2.6); ln(d=>y(d[1]),css('--poor'),2.6);
  const last=P[P.length-1];
  labelEnds([{y:y(last[1]),text:'Removed by crops',color:css('--poor'),bold:true},{y:y(ret(last)),text:'All put back',color:css('--c7')},{y:y(last[2]),text:'Fertiliser',color:css('--pak'),bold:true}]);
  chart.marker=svg.append('line').attr('y1',m.t).attr('y2',h-m.b).attr('stroke',css('--ink2')).attr('stroke-dasharray','2 3');
  chart.update=()=>{ const yr=state.year[L.id]; chart.marker.attr('x1',x(yr)).attr('x2',x(yr)); };
  hover(x, yr=>{ const r=P.find(d=>d[0]===yr); return r? [['Removed by crops',r[1],css('--poor')],['Fertiliser',r[2],css('--pak')],['All put back',r[2]+r[3]+r[4],css('--c7')],['Shortfall',r[5],css('--ink')]]:[]; }, L, 1972, 2024, true);
}

function drawOutlook(L){
  const {svg,w,h,m}=chart; const F=D.fan;
  const x=d3.scaleLinear([2018,2050],[m.l,w-m.r]); const y=d3.scaleLinear([0,140],[h-m.b,m.t]);
  // VAN's 5-band soil-test scale for potash (ppm): Critical <50, Weak 50-100, Average 100-150, Moderate 150-200, Healthy >200
  [[0,50,'--bCrit'],[50,100,'--bWeak'],[100,140,'--bAvg']].forEach(([a,b,c])=>svg.append('rect').attr('x',m.l).attr('width',w-m.l-m.r).attr('y',y(b)).attr('height',y(a)-y(b)).attr('fill',css(c)));
  axes(x,y,{xfmt:'d',ylabel:'Available soil potassium, Punjab, ppm'});
  [[133,'AVERAGE: 100 to under 150','--bAvgT',1],[75,'WEAK: 50 to under 100','--bWeakT',0],[25,'CRITICAL: under 50','--bCritT',0]].forEach(([v,t,c,r])=>svg.append('text').attr('x',r?w-m.r-6:m.l+6).attr('text-anchor',r?'end':'start').attr('y',y(v)).attr('dy','.35em').attr('font-size',11).attr('font-weight',600).attr('fill',css(c)).text(t));
  svg.append('path').datum(F).attr('fill',css('--band')).attr('d',d3.area().x(d=>x(d[0])).y0(d=>y(d[1])).y1(d=>y(d[5])));
  svg.append('line').attr('x1',m.l).attr('x2',w-m.r).attr('y1',y(100)).attr('y2',y(100)).attr('stroke',css('--poor')).attr('stroke-dasharray','5 4');
  const ln=(i,c,wd)=>svg.append('path').datum(F).attr('fill','none').attr('stroke',c).attr('stroke-width',wd).attr('d',d3.line().x(d=>x(d[0])).y(d=>y(d[i])));
  ln(5,css('--c2'),1.8); ln(1,css('--poor'),1.8); ln(3,css('--pak'),3.2);
  [[2027,css('--poor')],[2036,css('--pak')],[2044,css('--c2')]].forEach(([yr,c])=>{ svg.append('circle').attr('cx',x(yr)).attr('cy',y(100)).attr('r',5.5).attr('fill',css('--panel')).attr('stroke',c).attr('stroke-width',2.2);
    svg.append('text').attr('x',x(yr)).attr('y',y(100)-10).attr('text-anchor','middle').attr('font-size',12).attr('font-weight',700).attr('fill',c).text(yr); });
  const l=F[F.length-1];
  labelEnds([{y:y(l[5]),text:`Best case ${fmt(l[5],0)} ppm`,color:css('--c2')},{y:y(l[3]),text:`Median case ${fmt(l[3],0)} ppm`,color:css('--pak'),bold:true},{y:y(l[1]),text:`Worst case ${fmt(l[1],0)} ppm`,color:css('--poor')}]);
  chart.marker=svg.append('line').attr('y1',m.t).attr('y2',h-m.b).attr('stroke',css('--ink2')).attr('stroke-dasharray','2 3');
  chart.update=()=>{ const yr=state.year[L.id]; chart.marker.attr('x1',x(yr)).attr('x2',x(yr)); };
  hover(x, yr=>{ const r=F.find(d=>d[0]===yr); return r? [['Best case',r[5],css('--c2')],['Median case',r[3],css('--pak')],['Worst case',r[1],css('--poor')]]:[]; }, L, 2018, 2050, true);
}

function place(e){ const tip=$('tip'), box=$('chartbox').getBoundingClientRect(); let lx=e.clientX-box.left+14, ly=e.clientY-box.top+14;
  if(lx+tip.offsetWidth>box.width) lx=e.clientX-box.left-tip.offsetWidth-14; if(ly+tip.offsetHeight>box.height) ly=box.height-tip.offsetHeight; tip.style.left=Math.max(0,lx)+'px'; tip.style.top=Math.max(0,ly)+'px'; }

function hover(x, rowsAt, L, y0, y1, labelled){
  const {svg,h,m,w}=chart; const tip=$('tip'); const cross=svg.append('line').attr('y1',m.t).attr('y2',h-m.b).attr('stroke',css('--muted')).attr('opacity',0);
  svg.append('rect').attr('x',m.l).attr('y',m.t).attr('width',w-m.l-m.r).attr('height',h-m.t-m.b).attr('fill','transparent')
   .on('pointermove',e=>{ const [mx]=d3.pointer(e); const yr=Math.max(y0,Math.min(y1,Math.round(x.invert(mx)))); cross.attr('x1',x(yr)).attr('x2',x(yr)).attr('opacity',.6);
      const rows=rowsAt(yr).filter(r=>r[1]!=null);
      const lab = labelled ? rows.map(([n,v,c])=>`<div class="r"><span><i style="background:${c}"></i>${n}</span><span>${fmt(v,0)}</span></div>`).join('')
        : rows.sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div class="r"><span><i style="background:${col(c)}"></i>${short(c)}</span><span>${fmt(v,L.dec)}</span></div>`).join('');
      const yrTxt = L.kind==='punjab' ? `${yr-1}-${String(yr).slice(2)}` : yr;
      tip.innerHTML=`<div class="h">${yrTxt}</div>${lab||'<div>No data</div>'}`; tip.hidden=false; place(e); })
   .on('pointerleave',()=>{ tip.hidden=true; cross.attr('opacity',0); })
   .on('click',e=>{ const [mx]=d3.pointer(e); const yr=Math.max(y0,Math.min(y1,Math.round(x.invert(mx)))); const L2=LENSES[state.lens]; state.year[L2.id]=yr; const inp=root.querySelector(`[data-yr="${L2.id}"]`); if(inp){inp.value=yr; inp.nextElementSibling.textContent = L2.kind==='punjab' ? `${yr-1}-${String(yr).slice(2)}` : String(yr);} update(); }); // L2 fact check 9 Nov 2026 (W2): tap label uses the agricultural year, as the slider and hover do (KN-19).
}

function update(){
  const L=LENSES[state.lens]; const y=state.year[L.id];
  const v = L.val ? L.val(state.opt[L.id]) : null;
  $('answer').innerHTML = L.answer.call(L, state.opt[L.id], y, v);
  if(chart && chart.update) chart.update();
  if(state.table) buildTable(L);
}

function buildTable(L){
  const tb=$('tablebox'); let html='';
  if(L.kind==='country' || L.kind==='scatter'){
    const v = L.kind==='scatter' ? null : L.val(state.opt[L.id]);
    const cs=[PAK,...selected];
    if(L.kind==='scatter'){ const yr=state.year[L.id];
      html=`<table><thead><tr><th>Country, ${yr}</th><th>${L.sx==='P'?'Phosphate':'Fertiliser'}, kg/acre</th><th>Cereal yield, maunds/acre</th></tr></thead><tbody>`+cs.map(c=>`<tr class="${c===PAK?'lz-pak':''}"><td>${c}</td><td>${fmt(get(L.sx||'NPK',c,yr),L.sx==='P'?1:0)}</td><td>${fmt(get('cereal',c,yr),1)}</td></tr>`).join('')+'</tbody></table>';
    } else { const ys=d3.range(L.years[0],L.years[1]+1).filter(y=>y%10===0||y===L.years[1]||y===state.year[L.id]); const uniq=[...new Set(ys)].sort();
      html=`<table><thead><tr><th>${L.unit}</th>${uniq.map(y=>`<th>${y}</th>`).join('')}</tr></thead><tbody>`+cs.map(c=>`<tr class="${c===PAK?'lz-pak':''}"><td>${c}</td>${uniq.map(y=>`<td>${fmt(v(c,y),L.dec)}</td>`).join('')}</tr>`).join('')+'</tbody></table>'; }
  } else if(L.kind==='yoy'){
    html='<table><thead><tr><th>Year</th><th>Nitrogen change, kg/acre</th><th>Cereal yield change, maunds/acre</th></tr></thead><tbody>'+yoyPoints(1962,2023).map(d=>`<tr><td>${d.y}</td><td>${fmt(d.dx,2)}</td><td>${fmt(d.dy,2)}</td></tr>`).join('')+'</tbody></table>';
  } else if(L.kind==='stand'){ const yr=state.year[L.id];
    html=`<table><thead><tr><th>${yr}</th><th>Pakistan</th><th>Median farming country</th><th>Share of farming countries below Pakistan</th></tr></thead><tbody>`+[['P','Phosphate, kg/acre'],['N','Nitrogen, kg/acre'],['K','Potash, kg/acre'],['cereal','Cereal yield, maunds/acre']].map(([k,t])=>{ const vals=D.big.map(c=>get(k,c,yr)).filter(v=>v!=null); return `<tr><td>${t}</td><td>${fmt(get(k,PAK,yr),1)}</td><td>${fmt(d3.median(vals),1)}</td><td>${pctBelow(k,yr)??'-'}%</td></tr>`; }).join('')+'</tbody></table>';
  } else if(L.kind==='punjab'){
    html='<table><thead><tr><th>Year</th><th>Removed by crops</th><th>Fertiliser</th><th>Manure and irrigation water</th><th>Shortfall</th></tr></thead><tbody>'+D.punjab.filter(d=>d[0]%5===0||d[0]===2024).map(d=>`<tr><td>${d[0]-1}-${String(d[0]).slice(2)}</td><td>${fmt(d[1],0)}</td><td>${fmt(d[2],1)}</td><td>${fmt(d[3]+d[4],0)}</td><td>${fmt(d[5],0)}</td></tr>`).join('')+'</tbody></table>';
  } else {
    html='<table><thead><tr><th>Year</th><th>Worst case</th><th>Median case</th><th>Best case</th></tr></thead><tbody>'+D.fan.filter(d=>d[0]%2===0||d[0]===2027||d[0]===2036||d[0]===2044).map(d=>`<tr><td>${d[0]}</td><td>${fmt(d[1],0)}</td><td>${fmt(d[3],0)}</td><td>${fmt(d[5],0)}</td></tr>`).join('')+'</tbody></table>';
  }
  tb.innerHTML=html;
}
$('tbtn').onclick=()=>{ state.table=!state.table; $('tablebox').hidden=!state.table; $('tbtn').textContent=state.table?'Hide the numbers':'Show the numbers'; update(); };

let rt; const ro=new ResizeObserver(()=>{ clearTimeout(rt); rt=setTimeout(()=>{ draw(); update(); },120); }); ro.observe($('chartbox'));
render();
return ()=>{ ro.disconnect(); clearTimeout(rt); };
}

window.mountLens = mountLens;
