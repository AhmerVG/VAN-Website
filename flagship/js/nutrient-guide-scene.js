const Scene=(()=>{
"use strict";
const $=s=>document.querySelector(s),stage=$("#stage"),app=$("#app"),note=$("#note"),tools=$("#tools");
let canvas=$("#view")||(stage&&stage.querySelector("canvas")),labelBox=$("#labels");
const {SIGN,LOSS,LOSSNAME,TAGS,PLACES,route}=Content;
const Art=typeof LeafArt!=="undefined"&&LeafArt.paint?LeafArt:null;
const PAL={skyTop:"#ECE3D2",skyMid:"#F2DAAD",skyLow:"#E8CB8F",sun:"#F6E6BE",treeFar:"#8E8A58",treeNear:"#6F7341",trunk:"#5A4630",mustard:"#D9B24A",
 field:"#8E9A4A",fieldLit:"#CDB35A",leaf:"#3F7A45",leafShade:"#2D5A3C",stem:"#6E8F45",ear:"#C8A94A",awn:"#D9C27A",surface:"#9E7144",surfaceRim:"#C9A374",
 topsoil:"#6B4A2E",subsoil:"#8A6B4A",deepsoil:"#A98560",limeFleck:"#E4D8BC",root:"#E9DDBF",rootFine:"#D9C9A3",bund:"#A67949",brick:"#A15A32",
 water:"#8FB3AE",waterLit:"#DCE3D2",bag:"#EFE8D8",bagBand:"#2D5A3C",prill:"#F4F1E8",manure:"#4A3423",straw:"#B89A56",rock:"#B4A58F",rockLine:"#9A8B74",
 shadow:"rgb(45,30,16)",route:"#1F5C8A",routeCase:"#F7F4EE",loss:"#A4532B",keyLight:"#FFE2B0",signPale:"#D8D98A",signWhite:"#EFE9D6"};
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
const TIME={cam:700,arrive:1100,beads:6000,base:300};
let navClear=0;
function readTokens(){let cs;try{cs=getComputedStyle(stage||document.documentElement)}catch(_){return}
 for(const k in PAL){const name=(k.indexOf("sign")?"--scene-":"--")+k.replace(/[A-Z]/g,m=>"-"+m.toLowerCase()),v=cs.getPropertyValue(name).trim(),m=v.match(/^rgba?\(([^)]+)\)/);
  if(m)PAL[k]="rgb("+m[1].split(",").slice(0,3).join(",")+")";else if(v)PAL[k]=v}
 for(const k in TIME){const v=parseFloat(cs.getPropertyValue("--t-"+k));if(!isNaN(v))TIME[k]=v;if(still)TIME[k]=0}
 const nc=parseFloat(cs.getPropertyValue("--nav-clear"));navClear=isNaN(nc)?0:nc}
const size={w:1,h:1,win:0},lay={pad:0,floor:28,heroTop:NaN,narrow:innerWidth<1001};
let mode="full",ok=false,seen=true,resting=false;
let renderer,scene,camera,leafMesh,leafGeo,atlas,atlasG,atlasTex,earMesh,setEar,fieldMesh,fieldRows,cover,routeMesh,beadMesh,lossMesh,lossDots,lineMat,pointMat,overlay,grain;
let shown=null,focusKey=null,lossKind=null,leafKinds=[],paintKey="",anchors={},tags=[],only=false,noTags=false,showNames=false,paused=false;
let pickFn=null,picking=false,place="field",arrived=false,frames=0,moved=false,signOnly=false,signFresh=false,signTag=null;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const PITCH=8*Math.PI/180,YAW0=.06,TURN=Math.PI/6,desk=()=>!lay.narrow;
const LEAVES=[[.55,-1,1.7,.055,.3,.5,1.9],[1,1,1.8,.055,-.26,.46,1.9],[1.95,-1,1.9,.058,-.22,.38,1.8],[2.5,1,1.9,.058,.26,.36,1.8],[3.3,-1,1.75,.055,.14,.32,1.6],[4,1,1.45,.05,-.18,.3,1.2]]
 .map((l,i)=>({x:l[1]*.03,y:l[0],z:0,side:l[1],len:l[2],wd:l[3],dz:l[4],a:l[5],k:l[6],row:i,shade:1}));
const TIERS=[[0,1],[4,5],[2,3]],PICKOF=[0,0,2,2,1,1];
const TILLERS=[[-1,-1.2,4.05,.76,-.5],[-1,-.52,4.5,.82,-.72],[1,.5,4.38,.8,-.78],[1,1.14,4.2,.78,-.46]];
function spineL(L,t,kind){let len=L.len,a=L.a,k=L.k;if(kind==="dark")len*=.86;if(kind==="band")len*=.9;
 if(kind==="wilt"||kind==="droop"){a+=.5;k=2.05}
 let dx=len*(Math.cos(a)-Math.cos(a+k*t))/k,y=L.y+len*(Math.sin(a+k*t)-Math.sin(a))/k;const z=L.z+L.dz*len*.35*t;
 if(kind==="hook"){y+=Math.sin(t*10)*.075*len*t;dx*=.9;if(t>.66){const u=(t-.66)/.34;y-=u*u*.5*len/1.7;dx-=u*u*.42*len/1.7}}
 if(kind==="tip"&&t>.74){const u=(t-.74)/.26;y-=u*u*.22}
 return V(L.x+L.side*dx,Math.max(.05,y),z)}
const spine=(i,t,kind)=>spineL(LEAVES[i],t,kind);
const BOX={field:[-6.9,3.3,-3.5,6.9],plant:[-3.3,3.3,-3.2,6.9],source:[-6.9,-2.3,-.5,2.5],soil:[-4.8,2.6,-5.5,.8],root:[-2.9,2.9,-3.5,.6],
 grain:[-1.8,1.8,4.2,7],water:[-5.4,-.2,-.5,2.3],air:[-4.4,1.6,2.6,6.6],stem:[-2.4,2.4,-.4,3.8]};
const PICKBOX=[-3.2,3.2,-.1,5.9];
const KEYPLACE={bag:"source",rock:"source",manure:"source",rain:"water",air:"air",surface:"soil",soil:"soil",root:"root",stem:"stem",leafOld:"lower",leafMid:"middle",leafYoung:"top",grain:"grain"};
const cam={tx:0,ty:1.6,H:11,fx:.5,fy:.5,yaw:0,zoom:1},tw={on:false,t0:0,dur:0,from:null,to:null};
function topClear(){if(!navClear||!stage)return 0;return Math.max(0,Math.min(size.h*.4,navClear-stage.getBoundingClientRect().top))}
function viewOf(name){const w=size.w,h=size.h,asp=w/h;
 if(name==="field"&&mode==="hero"){const phone=!desk(),fs=Math.max(32,Math.min(72,.086*w));
  const real=!isNaN(lay.heroTop),short=h<600,top=phone?(real?lay.heroTop:210+2.08*fs+(w<350?26:0)):(navClear||96)+24;
  const fy=!phone?.66:short?.73:1-Math.max(170,Math.min(240,.3*h))/h;
  const px=Math.max(short?70:Math.min(140,h*.24),fy*h-top),H=Math.max((phone?7.6:7.1)*h/px,(phone?8.6:15)/asp),v={tx:0,ty:0,H,fx:phone?.64:.68,fy};
  if(real&&!phone&&camera){const sky=skyline(v),want=lay.heroTop+14;if(sky<want)v.fy=Math.min(.84,fy+(want-sky)/h)}
  return v}
 let b=BOX[name]||BOX.field;
 if(name==="plant"&&picking){const p=PICKBOX,top=topClear(),ah=Math.max(60,h-top-lay.pad),fx=desk()?.62:.68,ppu=Math.min(w*(1-fx)/2.9,ah/(p[3]-p[2]));
  return {tx:0,ty:(p[2]+p[3])/2,H:h/ppu,fx,fy:(top+ah/2)/h}}
 if(name==="plant"&&shown&&!signOnly){const a=anchors[jkeys(shown).find(k=>k!=="air")];b=[Math.min(b[0],a.x-.9),b[1],b[2],Math.max(b[3],a.y+.6)]}
 const top=topClear(),ah=Math.max(60,h-top-lay.pad);
 if(ah<170&&(name==="field"||name==="plant"))b=[name==="field"?-6.9:Math.min(-2.2,b[0]),name==="field"?3.3:2.2,-1.3,6.4];
 const ppu=Math.min(w/(b[1]-b[0]),ah/(b[3]-b[2]));
 return {tx:(b[0]+b[1])/2,ty:(b[2]+b[3])/2,H:h/ppu,fx:.5,fy:(top+ah/2)/h}}
function skyline(v){const keep=Object.assign({},cam);Object.assign(cam,v,{yaw:0,zoom:1});applyCam();camera.updateMatrixWorld();const y=toScreen(V(-35,3.8,-26)).y;Object.assign(cam,keep);return y}
function applyCam(){const fov=desk()?26:30,d=cam.H*cam.zoom/2/Math.tan(fov*Math.PI/360),yaw=YAW0+cam.yaw;
 camera.fov=fov;camera.aspect=size.w/size.h;
 camera.position.set(cam.tx+d*Math.sin(yaw)*Math.cos(PITCH),cam.ty+d*Math.sin(PITCH),d*Math.cos(yaw)*Math.cos(PITCH));camera.lookAt(cam.tx,cam.ty,0);
 camera.setViewOffset(size.w,size.h,size.w*(.5-cam.fx),size.h*(.5-cam.fy),size.w,size.h)}
const ease=t=>1-Math.pow(1-t,5);
function fly(to,dur,keep){to=Object.assign({yaw:keep?cam.yaw:0,zoom:keep?cam.zoom:1},to);
 if(!dur){Object.assign(cam,to);tw.on=false}else{tw.on=true;tw.t0=0;tw.dur=dur;tw.from=Object.assign({},cam);tw.to=to}
 if(!keep)setMoved(false);invalidate()}
function go(name,keep,dur){const same=name===place;place=name;
 if(mode==="hero"&&name==="field"&&!arrived&&ok){arrived=true;const to=viewOf(name);
  if(TIME.arrive){Object.assign(cam,to,{H:to.H*1.1,ty:to.ty-.5,yaw:0,zoom:1});fly(to,TIME.arrive);return}}
 if(same&&keep&&tw.on){Object.assign(tw.to,viewOf(name));return}
 fly(viewOf(name),dur==null?TIME.cam:dur,keep&&same)}
function canvasTex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);return t}
function cardTex(){return canvasTex(256,256,(g,w,h)=>{seed=17;
 g.fillStyle=PAL.field;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=8)g.lineTo(x,h*.5+Math.sin(x*.21)*7+rnd()*12);g.lineTo(w,h);g.fill();
 g.lineCap="round";
 for(let i=0;i<22;i++){const x=6+i*11.4+rnd()*6,top=22+rnd()*52,lean=(rnd()-.5)*18;
  g.strokeStyle=i%3?PAL.field:PAL.treeNear;g.lineWidth=3;g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x,h*.5,x+lean,top+30);g.stroke();
  g.strokeStyle=PAL.fieldLit;g.lineWidth=7;g.beginPath();g.moveTo(x+lean,top+32);g.lineTo(x+lean*1.25,top+2);g.stroke();
  g.lineWidth=1.6;for(let k=-1;k<2;k++){g.beginPath();g.moveTo(x+lean*1.2,top+8);g.lineTo(x+lean*1.5+k*7,top-18);g.stroke()}}
 g.strokeStyle=PAL.treeNear;g.lineWidth=2;for(let i=0;i<22;i++){const x=rnd()*w,y=h*.5+rnd()*h*.3,d=(rnd()-.5)*44;g.beginPath();g.moveTo(x,y+40);g.quadraticCurveTo(x+d*.1,y-4,x+d,y+6);g.stroke()}})}
function paintLeaves(kinds){const key=kinds.join();if(key===paintKey)return;paintKey=key;const g=atlasG;g.clearRect(0,0,256,512);
 kinds.forEach((k,i)=>{const kk=k==="wilt"||k==="droop"||k==="none"?"ok":k;
  if(Art)Art.paint(g,kk,0,i*64,256,64);else{g.fillStyle=kk==="ok"?PAL.leaf:PAL.signPale;g.fillRect(0,i*64,256,64)}});atlasTex.needsUpdate=true}
function shapeLeaves(kinds){const n=34,across=[-1,-.5,0,.5,1],fold=[.07,.02,-.035,.02,.07],pos=leafGeo.attributes.position.array,uv=leafGeo.attributes.uv.array;let q=0,u=0;
 LEAVES.forEach(L=>{const kind=kinds[L.row],side=L.side,wd=L.wd*(kind==="band"?.75:1),f=wd/.25;
  for(let k=0;k<=n;k++){const t=k/n,c=spineL(L,t,kind),c0=spineL(L,Math.max(0,t-.02),kind),c1=spineL(L,Math.min(1,t+.02),kind);
   let tx=c1.x-c0.x,ty=c1.y-c0.y;const tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;
   let w=wd*Math.min(1,.5+t*3)*Math.pow(Math.max(0,1-Math.pow(t,2.4)),1.05)+.003;
   if(kind==="dark")w=wd*Math.min(1,.5+t*3)*(t<.85?1:Math.sqrt(Math.max(0,1-Math.pow((t-.85)/.15,2))))+.003;
   if(kind==="hook")w*=.8+.3*Math.sin(t*14);
   if(kind==="split"&&t>.3&&t<.8)w*=1+1.1*Math.sin(Math.PI*(t-.3)/.5);
   if(kind==="tip"&&t>.62){const s=(t-.62)/.38;w=(wd*.85*(1-.45*s)+.01*Math.sin(Math.PI*s))*Math.max(.12,Math.abs(Math.cos(Math.PI*Math.min(1,Math.max(0,(s-.3)/.4)))))}
   const a=.15+t*t*.9*(side>0?1:.85),wc=w*Math.cos(a),wz=w*Math.sin(a),cup=kind==="mottle"?.17*f:0,sg=side*(tx<0?-1:1)||1;
   for(let j=0;j<5;j++){const v=across[j]*sg*side;pos[q++]=c.x-ty*wc*v;pos[q++]=c.y+tx*wc*v;pos[q++]=c.z-wz*v+fold[j]*f*(1-t*.6)+cup*v*v;uv[u++]=t;uv[u++]=1-(L.row*64+4+(across[j]+1)/2*56)/512}}});
 leafGeo.attributes.position.needsUpdate=true;leafGeo.attributes.uv.needsUpdate=true;leafGeo.computeVertexNormals()}
function setLeaves(kinds){leafKinds=kinds;shapeLeaves(kinds);paintLeaves(kinds);invalidate()}
const NOWHEAT=Art&&Art.noWheat?Art.noWheat:[];
function setPlant(sym){if(!ok)return;if(NOWHEAT.includes(sym))sym=null;const s=sym?SIGN[sym]:null,kind=s?s[0]:"none",which=s?s[1]:[];
 setLeaves([0,1,2,3,4,5].map(i=>which.includes(i)?kind:sym==="N"?"palegreen":"ok"));
 setEar(sym==="Cu"?.55:sym==="K"?.7:sym==="B"?.65:1,sym==="B"||sym==="Cu")}
function* initScene(){
 readTokens();
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"low-power"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
 renderer.setClearColor(new THREE.Color(PAL.skyTop),1);
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(30,1,1,400);
 scene.add(new THREE.HemisphereLight(0xffffff,new THREE.Color(PAL.surfaceRim),1.02));
 const sun=new THREE.DirectionalLight(new THREE.Color(PAL.keyLight),.46);sun.position.set(6,3.2,-5);scene.add(sun);
 const O=new THREE.Object3D(),col=new THREE.Color(),ZERO=V(0,0,0),ONE=V(1,1,1),UP=V(0,1,0);
 const aim=d=>new THREE.Quaternion().setFromUnitVectors(UP,d.clone().normalize());
 yield;
 const bin=()=>({p:[],n:[],c:[]});
 const put=(b,geo,color,pos,scale,rot,quat)=>{O.position.copy(pos||ZERO);O.scale.copy(scale||ONE);if(quat)O.quaternion.copy(quat);else O.rotation.set(...(rot||[0,0,0]));O.updateMatrix();
  const g=geo.index?geo.toNonIndexed():geo.clone(),a0=Array.from(g.attributes.position.array);g.applyMatrix4(O.matrix);const a=g.attributes.position.array,m=g.attributes.normal.array,fn=typeof color==="function";
  if(!fn)col.set(color);
  for(let i=0;i<a.length;i+=9){if(fn)col.set(color((a0[i]+a0[i+3]+a0[i+6])/3,(a0[i+1]+a0[i+4]+a0[i+7])/3,(a0[i+2]+a0[i+5]+a0[i+8])/3));
   for(let k=0;k<9;k+=3){b.p.push(a[i+k],a[i+k+1],a[i+k+2]);b.n.push(m[i+k],m[i+k+1],m[i+k+2]);b.c.push(col.r,col.g,col.b)}}
  g.dispose()};
 const tri=(b,p,q,r,c,nrm)=>{col.set(c);const m=nrm||[0,0,1],ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],vx=r[0]-p[0],vy=r[1]-p[1],vz=r[2]-p[2];
  if((uy*vz-uz*vy)*m[0]+(uz*vx-ux*vz)*m[1]+(ux*vy-uy*vx)*m[2]<0){const t=q;q=r;r=t}
  [p,q,r].forEach(v=>{b.p.push(v[0],v[1],v[2]);b.n.push(m[0],m[1],m[2]);b.c.push(col.r,col.g,col.b)})};
 const quad=(b,p,q,r,s,c,nrm)=>{tri(b,p,q,r,c,nrm);tri(b,p,r,s,c,nrm)};
 const fan=(b,pts,c,nrm)=>{for(let i=1;i<pts.length-1;i++)tri(b,pts[0],pts[i],pts[i+1],c,nrm)};
 const geoOf=b=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(b.p,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(b.n,3));g.setAttribute("color",new THREE.Float32BufferAttribute(b.c,3));return g};
 const tube=(pts,r,taper,seg,rad)=>{const c=new THREE.CatmullRomCurve3(pts),n=seg||12,k=rad||5,g=new THREE.TubeGeometry(c,n,r,k),a=g.attributes.position;
  for(let i=0;i<=n;i++){const q=c.getPointAt(i/n),f=1-(taper||0)*i/n;for(let j=0;j<=k;j++){const v=i*(k+1)+j;a.setXYZ(v,q.x+(a.getX(v)-q.x)*f,q.y+(a.getY(v)-q.y)*f,q.z+(a.getZ(v)-q.z)*f)}}return g};
 yield;
 const surf=(nu,vs,f)=>{const pos=[],idx=[],nv=vs.length-1;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)pos.push(...f(i/nu,vs[j]));
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,c=a+nu+1;idx.push(a,c,a+1,a+1,c,c+1)}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const nm=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),c=a+nu,x=nm.getX(a)+nm.getX(c),y=nm.getY(a)+nm.getY(c),z=nm.getZ(a)+nm.getZ(c),l=Math.hypot(x,y,z)||1;nm.setXYZ(a,x/l,y/l,z/l);nm.setXYZ(c,x/l,y/l,z/l)}
  return g};
 const steps=(n,a,b)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
 const flat=bin(),lit=bin(),FAR=170;
 yield;
 const skyBand=(y0,y1,c0,c1)=>{const a=new THREE.Color(c0),b2=new THREE.Color(c1);[[-FAR,y0,a],[FAR,y0,a],[FAR,y1,b2],[-FAR,y0,a],[FAR,y1,b2],[-FAR,y1,b2]].forEach(q=>{flat.p.push(q[0]*1.6,q[1],-96);flat.n.push(0,0,1);flat.c.push(q[2].r,q[2].g,q[2].b)})};
 skyBand(-70,5,PAL.skyLow,PAL.skyLow);skyBand(5,17,PAL.skyLow,PAL.skyMid);skyBand(17,36,PAL.skyMid,PAL.skyTop);skyBand(36,120,PAL.skyTop,PAL.skyTop);
 fan(flat,steps(40,0,Math.PI*2).map(a=>[15+Math.cos(a)*3.3,7.4+Math.sin(a)*3.3,-95]),PAL.sun);
 yield;
 const mix=(a,b,t)=>"#"+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
 const ZF=-26,ZV=-26.3,wall=mix(PAL.bag,PAL.skyLow,.5),wallD=mix(PAL.bund,PAL.skyLow,.45),hole=mix(PAL.treeFar,PAL.skyLow,.15),dome=mix(PAL.treeNear,PAL.skyLow,.25),kiln=mix(PAL.brick,PAL.skyLow,.42);
 const box=(x0,y0,x1,y1,c,z)=>quad(flat,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],c);
 const disc=(cx,cy,rx,ry,c,z,a1)=>fan(flat,steps(14,0,a1||Math.PI*2).map(a=>[cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,z]),c);
 box(-FAR,0,FAR,.7,PAL.treeFar,ZF);
 seed=61;for(let x=-84;x<84;){const big=rnd()<.42,r=big?.7+rnd()*.5:.36+rnd()*.3,y=.62+r*.6+(big?.4:0);
  if(big)box(x-.06,.5,x+.06,y,PAL.treeFar,ZF);
  disc(x,y,r*1.25,r*.8,PAL.treeFar,ZF);disc(x-r*.75,y-r*.22,r*.75,r*.55,PAL.treeFar,ZF);disc(x+r*.8,y-r*.18,r*.8,r*.5,PAL.treeFar,ZF);if(big)disc(x+r*.2,y+r*.5,r*.7,r*.5,PAL.treeFar,ZF);
  x+=r*(1.5+rnd()*2.4)}
 yield;
 const houses=(x,x1)=>{for(let i=0;x<x1;i++){const w=1.1+rnd()*1.1,hh=1.25+rnd()*1,c=i%2?wall:wallD;box(x,0,x+w,hh,c,ZV);box(x-.05,hh,x+w+.05,hh+.07,i%2?wallD:wall,ZV);
   box(x+.22,hh-.6,x+.46,hh-.3,hole,ZV+.01);if(w>1.6)box(x+w-.5,hh-.6,x+w-.26,hh-.3,hole,ZV+.01);
   if(i%3===1){box(x+.15,hh,x+w*.62,hh+.62,i%2?wallD:wall,ZV);box(x+.3,hh+.2,x+.5,hh+.45,hole,ZV+.01)}x+=w+(rnd()<.3?.5:0)}};
 seed=67;houses(-10.6,-4.4);houses(12.5,17);houses(-34,-30);
 yield;
 const mx=3.1;box(mx-1.5,0,mx+1.5,1.5,wall,ZV);box(mx-1.56,1.5,mx+1.56,1.58,wallD,ZV);
 [-.92,0,.92].forEach(d=>{box(mx+d-.2,.5,mx+d+.2,.92,hole,ZV+.01);disc(mx+d,.92,.2,.3,hole,ZV+.01,Math.PI)});
 box(mx-.6,1.58,mx+.6,1.82,wall,ZV);disc(mx,1.82,.64,.84,dome,ZV,Math.PI);box(mx-.03,2.6,mx+.03,2.95,dome,ZV);
 [-1.05,1.05].forEach(d=>disc(mx+d,1.58,.3,.36,dome,ZV,Math.PI));
 [-1.74,1.74].forEach(d=>{box(mx+d-.11,0,mx+d+.11,3,wall,ZV);box(mx+d-.18,2.3,mx+d+.18,2.4,wallD,ZV);disc(mx+d,3,.15,.3,dome,ZV,Math.PI);box(mx+d-.02,3.25,mx+d+.02,3.5,dome,ZV)});
 yield;
 [[-15,1],[27,.9]].forEach(([kx,ks])=>{fan(flat,[[kx-2.4*ks,0,ZV],[kx+2.4*ks,0,ZV],[kx+1.7*ks,.8*ks,ZV],[kx-1.7*ks,.8*ks,ZV]],kiln);
  fan(flat,[[kx-.28*ks,.8*ks,ZV],[kx+.28*ks,.8*ks,ZV],[kx+.15*ks,3.6*ks,ZV],[kx-.15*ks,3.6*ks,ZV]],kiln);box(kx-.19*ks,3.5*ks,kx+.19*ks,3.6*ks,mix(kiln,PAL.trunk,.3),ZV+.01)});
 yield;
 const lobe=new THREE.SphereGeometry(1,10,5),tone=[mix(PAL.treeNear,PAL.trunk,.22),PAL.treeNear,mix(PAL.treeNear,PAL.fieldLit,.3)];
 const tree=(x,z,sc,limbs,lobes)=>{limbs.forEach(l=>put(flat,tube(l[1].map(q=>V(x+q[0]*sc,q[1]*sc,z)),l[0]*sc,.5,5,4),PAL.trunk));
  lobes.forEach((q,i)=>put(flat,lobe,tone[q[4]],V(x+q[0]*sc,q[1]*sc,z+.02+i*.012),V(q[2]*sc,q[3]*sc,.02)))};
 tree(-7.6,-14.6,.95,[[.11,[[0,0],[.08,1.2],[-.04,2.5]]],[.055,[[.05,1.5],[.5,2.1],[.75,2.5]]],[.05,[[0,1.7],[-.5,2.2],[-.75,2.6]]]],
  [[-.72,2.5,.75,.6,0],[.78,2.45,.8,.62,0],[0,2.9,1.05,.9,1],[-.55,3.3,.7,.6,1],[.5,3.4,.72,.6,1],[.1,3.92,.6,.5,1],[.6,3.15,.5,.38,2],[.28,3.78,.42,.3,2],[-.3,3.05,.4,.28,2]]);
 tree(9.4,-14.6,.86,[[.1,[[0,0],[-.1,1],[.1,1.9]]],[.06,[[-.06,1.2],[-.7,1.9],[-1.2,2.3]]],[.06,[[.05,1.5],[.7,2],[1.15,2.25]]]],
  [[-1.3,2.5,.72,.42,0],[1.25,2.38,.75,.4,0],[0,2.55,.95,.5,1],[-.75,2.95,.75,.44,1],[.72,2.85,.8,.44,1],[.1,3.2,.6,.34,1],[.95,3.02,.45,.24,2],[-.35,3.2,.4,.22,2],[.35,3.4,.34,.18,2]]);
 quad(flat,[-FAR,0,-17],[FAR,0,-17],[FAR,1.6,-17],[-FAR,1.6,-17],PAL.mustard);
 quad(flat,[-FAR,0,-12],[FAR,0,-12],[FAR,1.05,-12],[-FAR,1.05,-12],PAL.field);quad(flat,[-FAR,1.05,-12],[FAR,1.05,-12],[FAR,1.5,-12],[-FAR,1.5,-12],PAL.fieldLit);
 const UPN=[0,1,0];
 quad(flat,[-FAR,0,-5.6],[FAR,0,-5.6],[FAR,0,-12],[-FAR,0,-12],PAL.field,UPN);quad(flat,[-FAR,0,-12],[FAR,0,-12],[FAR,0,-17],[-FAR,0,-17],PAL.treeNear,UPN);
 quad(flat,[-FAR,0,-17],[FAR,0,-17],[FAR,0,-26],[-FAR,0,-26],PAL.mustard,UPN);
 yield;
 quad(flat,[-FAR,0,0],[FAR,0,0],[FAR,0,-2.1],[-FAR,0,-2.1],PAL.surface,UPN);
 yield;
 quad(flat,[-FAR,.55,-3.55],[FAR,.55,-3.55],[FAR,.55,-5.45],[-FAR,.55,-5.45],PAL.water,UPN);
 seed=77;for(let i=0;i<26;i++){const x=-34+i*2.6+rnd()*1.2,z=-3.8-rnd()*1.4,l=.9+rnd()*1.6;quad(flat,[x,.552,z],[x+l,.552,z],[x+l,.552,z-.16],[x,.552,z-.16],PAL.waterLit,UPN)}
 yield;
 const b1=x=>-1.3+.06*Math.sin(x*.9)+.04*Math.sin(x*2.3+1),b2=x=>-3+.07*Math.sin(x*.7+2)+.045*Math.sin(x*1.9);
 const face=(b,z,x0,x1,st)=>{for(let x=x0;x<x1;x+=st){const e=x+st;quad(b,[x,0,z],[x,b1(x),z],[e,b1(e),z],[e,0,z],PAL.topsoil);quad(b,[x,b1(x),z],[x,b2(x),z],[e,b2(e),z],[e,b1(e),z],PAL.subsoil);quad(b,[x,b2(x),z],[x,-18,z],[e,-18,z],[e,b2(e),z],PAL.deepsoil)}};
 face(flat,0,-24,24,.5);face(flat,0,-FAR,-24,146);face(flat,0,24,FAR,146);
 quad(flat,[-FAR,0,.004],[FAR,0,.004],[FAR,-.055,.004],[-FAR,-.055,.004],PAL.surfaceRim);
 seed=3;for(let i=0;i<360;i++){const x=-19+rnd()*38,y=-.25-Math.pow(rnd(),.75)*10.5;if(y>b1(x)&&rnd()<.6)continue;
  const r=.022+rnd()*.05*(y<b2(x)?1.25:1),n=5,ph=rnd()*6;fan(flat,steps(n-1,0,Math.PI*2*(n-1)/n).map((a,k)=>[x+Math.cos(a+ph)*r*(1.3+.3*(k%2)),y+Math.sin(a+ph)*r*(.7+.3*((k+1)%2)),.006]),PAL.limeFleck)}
 for(let i=0;i<14;i++){const x=-11+rnd()*22,y=b1(x)-.3-rnd()*5,r=.07+rnd()*.07,ph=rnd()*3;fan(flat,steps(8,0,Math.PI*2).map(a=>[x+Math.cos(a)*r*1.35,y+Math.sin(a+ph*.1)*r*.8,.007]),i%2?PAL.rock:PAL.rockLine)}
 yield;
 seed=5;const crown=V(0,-.03,.09);
 for(let i=0;i<40;i++){const s=(i-19.5)/19.5,deep=1-.45*Math.abs(s),len=(1.2+rnd()*1.6)*deep+.4,z=.04+(i%6)*.028,j=()=>(rnd()-.5)*.36;
  const q=[V(s*.1,-.02,z),V(s*.85+j(),-len*.32,z),V(s*1.75+j(),-len*.68,z),V(s*2.45+j(),-len,z)];
  put(flat,tube(q,.038,.86,10,4),i%3?PAL.root:PAL.rootFine,null);
  const c=new THREE.CatmullRomCurve3(q);for(let k=1;k<5;k++){const a=c.getPointAt(k/5.3),d=(k%2?1:-1)*(.14+rnd()*.3),e=[a.x+d,a.y-.2-rnd()*.26,z],m=[a.x+d*.55,a.y-.07,z];
   tri(flat,[a.x,a.y+.016,z],[a.x,a.y-.016,z],m,PAL.rootFine);tri(flat,[m[0],m[1]+.011,z],[m[0],m[1]-.011,z],e,PAL.rootFine)}}
 put(flat,new THREE.SphereGeometry(.15,10,6),PAL.rootFine,crown,V(1.25,.7,.7));
 scene.add(new THREE.Mesh(geoOf(flat),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));
 yield;renderer.compile(scene,camera);      /* its shader is made ready now, in a slice of its own */
 yield;
 const bundY=z=>z>-2.1?0:z>-2.5?(-2.1-z)/.4*.32:.32;
 quad(lit,[-FAR,0,-2.1],[FAR,0,-2.1],[FAR,.32,-2.5],[-FAR,.32,-2.5],PAL.bund,[0,.78,.62]);quad(lit,[-FAR,.32,-2.5],[FAR,.32,-2.5],[FAR,.32,-3.36],[-FAR,.32,-3.36],PAL.bund,UPN);
 const dark=(c,k)=>"#"+new THREE.Color(c).multiplyScalar(k).getHexString();
 for(let r=0;r<2;r++)for(let x=-30+r*.22;x<30;x+=.44)quad(lit,[x+.012,.32+r*.125,-3.36],[x+.428,.32+r*.125,-3.36],[x+.428,.435+r*.125,-3.36],[x+.012,.435+r*.125,-3.36],Math.floor(x*7+r)%3?PAL.brick:dark(PAL.brick,.88));
 quad(lit,[-FAR,.3,-3.362],[FAR,.3,-3.362],[FAR,.57,-3.362],[-FAR,.57,-3.362],dark(PAL.brick,.74));
 quad(lit,[-FAR,.57,-3.36],[FAR,.57,-3.36],[FAR,.57,-3.56],[-FAR,.57,-3.56],PAL.brick,UPN);
 quad(lit,[-FAR,.57,-5.44],[FAR,.57,-5.44],[FAR,.57,-5.62],[-FAR,.57,-5.62],PAL.brick,UPN);quad(lit,[-FAR,.3,-5.44],[FAR,.3,-5.44],[FAR,.57,-5.44],[-FAR,.57,-5.44],dark(PAL.brick,.8));
 seed=41;for(let i=0;i<22;i++){const x=-13+i*1.1+rnd()*.7,z=-2.2-rnd()*.5,y=bundY(z);if(Math.abs(x+4.7)<2.6)continue;
  for(let k=0;k<4;k++){const dx=(k-1.5)*.05+(rnd()-.5)*.04,hgt=.13+rnd()*.16;tri(lit,[x+dx-.016,y,z],[x+dx+.016,y,z],[x+dx*2.4,y+hgt,z],k%2?PAL.stem:PAL.field,[0,.5,.86])}}
 yield;
 const sgn=Math.sign,BAG=V(-6,.32,-2.85);
 const bag=surf(22,[0,.04,.1,.22,.385,.39,.56,.565,.7,.82,.92,.97,1],(u,v)=>{const a=u*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
  const wx=(.43*(1-.1*v)+.035*Math.sin(Math.PI*v))*(v<.1?.8+2*v:1)+(v>.9?.03*(v-.9)/.1:0),wz=v<.45?.19*Math.pow(Math.sin(Math.PI*v/.9),.55):.19-.172*(v-.45)/.55;
  return[wx*sgn(ca)*Math.pow(Math.abs(ca),.55)+.08*v*v,1.12*v-.04*Math.sin(Math.PI*v)+(v>.96?.07*ca*ca*ca*ca-.02:0),wz*sgn(sa)*Math.pow(Math.abs(sa),.7)-.05*v]});
 put(lit,bag,(x,y)=>y>.405&&y<.6?PAL.bagBand:PAL.bag,BAG,null,[0,.32,-.03]);
 for(let i=0;i<9;i++)put(lit,new THREE.BoxGeometry(.05,.012,.012),PAL.rockLine,V(BAG.x+.07+(i-4)*.07,BAG.y+1.02,BAG.z+.005-(i-4)*.023),null,[0,.32,0]);
 seed=13;for(let i=0;i<11;i++)put(lit,new THREE.OctahedronGeometry(.034,1),PAL.prill,V(BAG.x+.42+rnd()*.5,.35,BAG.z+.3+rnd()*.2));
 yield;
 const HEAP=V(-4.72,.3,-2.8);
 const heap=surf(18,steps(7,0,1),(u,v)=>{const a=u*Math.PI*2,th=v*Math.PI/2,n=1+.09*Math.sin(5*a+3*th)+.06*Math.sin(9*a+1)*Math.sin(th*2);return[.74*Math.sin(th)*Math.cos(a)*n,.5*Math.cos(th)*(1+.08*Math.sin(3*a)),.56*Math.sin(th)*Math.sin(a)*n]});
 put(lit,heap,PAL.manure,HEAP);
 seed=19;for(let i=0;i<18;i++){const a=rnd()*Math.PI*2,th=.25+rnd()*1.1,p=V(HEAP.x+.74*Math.sin(th)*Math.cos(a),HEAP.y+.5*Math.cos(th)+.02,HEAP.z+.56*Math.sin(th)*Math.sin(a));
  put(lit,new THREE.BoxGeometry(.3+rnd()*.2,.014,.022),PAL.straw,p,null,[rnd()*.5,rnd()*3,(rnd()-.5)*1.3])}
 yield;
 const ROCK=V(-3.42,.56,-2.82);
 const rock=surf(22,[0,.1,.2,.3,.335,.44,.53,.565,.66,.75,.785,.9,1],(u,v)=>{const a=u*Math.PI*2,th=v*Math.PI,r=1+.1*Math.sin(3*a+1)*Math.sin(th)+.06*Math.sin(2*a+th*3);return[.6*Math.sin(th)*Math.cos(a)*r,.4*Math.cos(th)*r,.46*Math.sin(th)*Math.sin(a)*r]});
 put(lit,rock,(x,y)=>{const v=Math.acos(Math.max(-1,Math.min(1,y/.4)))/Math.PI;return(v>.3&&v<.335)||(v>.53&&v<.565)||(v>.75&&v<.785)?PAL.rockLine:PAL.rock},ROCK,null,[.1,.5,.3]);
 const HX=2.95,HZ=-5.92;put(lit,new THREE.BoxGeometry(1.3,1,.5),PAL.brick,V(HX,1.07,HZ));put(lit,new THREE.BoxGeometry(1.46,.09,.62),PAL.surfaceRim,V(HX,1.61,HZ));
 quad(lit,[HX+.02,.57,HZ+.255],[HX+.34,.57,HZ+.255],[HX+.34,1.24,HZ+.255],[HX+.02,1.24,HZ+.255],PAL.trunk);
 put(lit,new THREE.CylinderGeometry(.05,.05,.72,6),PAL.rockLine,V(HX-.98,.96,HZ+.36),null,[0,0,Math.PI/2]);
 fan(lit,[[HX-1.33,1,HZ+.36],[HX-1.5,.9,HZ+.4],[HX-1.62,.57,HZ+.44],[HX-1.44,.57,HZ+.44],[HX-1.36,.88,HZ+.4]],PAL.waterLit);
 fan(lit,steps(10,0,Math.PI*2).map(a=>[HX-1.53+Math.cos(a)*.3,.556,HZ+.5+Math.sin(a)*.14]),PAL.waterLit,UPN);
 put(lit,new THREE.CylinderGeometry(.024,.036,4.3,7,1,true),PAL.stem,V(0,2.15,0));put(lit,new THREE.CylinderGeometry(.015,.024,.62,6,1,true),PAL.stem,V(0,4.58,0));
 LEAVES.slice(0,6).forEach(l=>{const r=.041-l.y*.003;put(lit,new THREE.CylinderGeometry(r,r*1.03,.55,7,1,true),mix(PAL.stem,PAL.leaf,.22),V(0,l.y-.27,0))});
 [.5,1.9,3.25].forEach(y=>put(lit,new THREE.CylinderGeometry(.044-y*.003,.044-y*.003,.028,7,1,true),mix(PAL.stem,PAL.leafShade,.3),V(0,y,0)));
 yield;
 const earTone=[mix(PAL.ear,PAL.stem,.52),mix(PAL.ear,PAL.stem,.38),mix(PAL.ear,PAL.stem,.64)],awnTone=mix(PAL.awn,PAL.stem,.42);
 yield;
 const floret=new THREE.LatheGeometry([[0,0],[.6,.08],[1,.26],[.94,.46],[.62,.72],[.24,.92],[0,1.06]].map(q=>new THREE.Vector2(q[0],q[1])),6);
 const awnG=new THREE.CylinderGeometry(.005,.018,1,3,1,true);awnG.translate(0,.5,0);
 const ear=(base,tip,n,s,each)=>{const axis=tip.clone().sub(base),up=axis.clone().normalize(),sideV=V(up.y,-up.x,0).normalize();
  put(lit,tube([base,tip],.026*s,.6,4,4),earTone[0]);
  for(let i=0;i<n;i++){const t=i/n,sg=i%2?1:-1,at=base.clone().addScaledVector(axis,t),zz=(i%4<2?1:-1)*.03*s,fs=s*(1-.34*Math.pow(t,3))*(i<2?.78+.11*i:1);
   [-1,0,1].forEach(j=>{const dir=up.clone().addScaledVector(sideV,sg*(.3+j*.14)).add(V(0,0,j*.12+zz*3)).normalize(),p=at.clone().addScaledVector(sideV,sg*(.06+Math.abs(j)*.014)*s).add(V(0,0,j*.05*s+zz));
    each(p,dir,fs*(j?.9:1),i*3+j+1);
    const ad=up.clone().multiplyScalar(1.7).addScaledVector(dir,.6).normalize();put(lit,awnG,awnTone,p.clone().addScaledVector(dir,.21*fs),V(s,(.8+.22*((i+j+3)%3))*s*(.8+t*.3),s),null,aim(ad))})}};
 const gl=[];ear(V(0,4.86,0),V(.07,6.06,0),15,1,(p,d,s,k)=>gl.push([p,d,s,k]));
 earMesh=new THREE.InstancedMesh(floret,new THREE.MeshLambertMaterial({color:0xffffff}),gl.length);earMesh.frustumCulled=false;scene.add(earMesh);
 yield;renderer.compile(scene,camera);      /* its shader is made ready now, in a slice of its own */
 setEar=(k,empty)=>{gl.forEach(([p,d,s,n],i)=>{const e=empty&&n%3!==1;O.position.copy(p);O.quaternion.copy(aim(d));O.scale.set((e?.036:.082*k)*s,(e?.22:.34*(.6+.4*k))*s,(e?.03:.064*k)*s);O.updateMatrix();earMesh.setMatrixAt(i,O.matrix);earMesh.setColorAt(i,col.set(e?PAL.signWhite:earTone[(i*7)%3]))});
  earMesh.instanceMatrix.needsUpdate=true;earMesh.instanceColor.needsUpdate=true;invalidate()};
 TILLERS.forEach(([s,tx,ty,sc,z],ti)=>{const tip=V(tx,ty,z),stem=new THREE.CatmullRomCurve3([V(s*.05,0,-.1),V(tx*.42,ty*.3,z*.55),V(tx*.82,ty*.68,z*.9),tip]);
  put(lit,tube(stem.getPoints(6),.026,.45,12,5),mix(PAL.stem,PAL.leafShade,.12));
  ear(tip,tip.clone().add(V(s*.14,1.04*sc,0)),11,sc,(p,d,k,n)=>put(lit,floret,earTone[n%3],p,V(.082*k,.34*k,.064*k),null,aim(d)));
  [[.3,1.45,.5,1.9],[.56,1.55,.42,1.8],[.84,1.2,.3,1.25]].forEach(([u,len,a0,k],li)=>{const b=stem.getPointAt(u),l=len*sc;
   LEAVES.push({x:b.x,y:b.y,z:b.z,side:(li+ti)%2?1:-1,len:l,wd:.045,dz:-.12/(l*.35),a:a0,k,row:li*2+ti%2,shade:(li+ti)%2?.7:.82})})});
 [[-1,1.1,.75],[1,1,.9],[-1,.85,1.05],[1,1.2,.7]].forEach(([sd,len,a0],i)=>LEAVES.push({x:sd*.05,y:.04,z:-.12-.05*i,side:sd,len,wd:.045,dz:-.2/(len*.35),a:a0,k:1.7,row:i%2,shade:i%2?.7:.82}));
 scene.add(new THREE.Mesh(geoOf(lit),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
 yield;renderer.compile(scene,camera);      /* its shader is made ready now, in a slice of its own */
 yield;
 atlas=document.createElement("canvas");atlas.width=256;atlas.height=512;atlasG=atlas.getContext("2d");atlasTex=new THREE.CanvasTexture(atlas);
 const NL=LEAVES.length,lc=[];LEAVES.forEach(L=>{for(let k=0;k<175;k++)lc.push(L.shade,L.shade,L.shade)});
 leafGeo=new THREE.BufferGeometry();leafGeo.setAttribute("position",new THREE.Float32BufferAttribute(NL*175*3,3));leafGeo.setAttribute("uv",new THREE.Float32BufferAttribute(NL*175*2,2));leafGeo.setAttribute("color",new THREE.Float32BufferAttribute(lc,3));
 const li=[];for(let i=0;i<NL;i++)for(let k=0;k<34;k++)for(let j=0;j<4;j++){const q=i*175+k*5+j;li.push(q,q+5,q+1,q+1,q+5,q+6)}leafGeo.setIndex(li);
 leafMesh=new THREE.Mesh(leafGeo,new THREE.MeshLambertMaterial({map:atlasTex,vertexColors:true,side:THREE.DoubleSide,alphaTest:.5}));leafMesh.frustumCulled=false;scene.add(leafMesh);
 yield;renderer.compile(scene,camera);      /* its shader is made ready now, in a slice of its own */
 yield;
 const cg=new THREE.BufferGeometry(),cw=.95,chh=1.62;
 cg.setAttribute("position",new THREE.Float32BufferAttribute([-cw,0,0,cw,0,0,cw,chh,0,-cw,chh,0,0,0,-cw,0,0,cw,0,chh,cw,0,chh,-cw],3));cg.setAttribute("uv",new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2));cg.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
 const ctex=cardTex();fieldMesh=new THREE.InstancedMesh(cg,new THREE.MeshBasicMaterial({map:ctex,alphaTest:.5,side:THREE.DoubleSide}),400);fieldMesh.frustumCulled=false;seed=21;
 for(let i=0;i<400;i++){const r=i%8,c=(i-r)/8,k=(c*29)%50,j=(r&1?200:0)+c*4+(r>>1);      /* the even rows come first: all 50 columns stay when the low mode draws 200 */
  O.position.set(-36+k*1.36+rnd()*.5+(r%2)*.6,0,-6.2-r*.74-rnd()*.25);O.rotation.set(0,(rnd()-.5)*.5,0);O.scale.set(1,.86+rnd()*.3,1);O.updateMatrix();fieldMesh.setMatrixAt(j,O.matrix);fieldMesh.setColorAt(j,col.setScalar(.9+rnd()*.14+r*.006))}
 scene.add(fieldMesh);
 yield;renderer.compile(scene,camera);      /* its shader is made ready now, in a slice of its own */
 yield;
 {const s0=seed,pos=[],uv=[],idx=[];seed=33;
  for(let r=1;r<8;r+=2){const z=-6.2-r*.74-.12;for(let x=-37.4+rnd()*1.2;x<33;x+=1.86){const h=chh*(.9+rnd()*.22),f=rnd()<.5,n=pos.length/3;
    pos.push(x,0,z,x+1.9,0,z,x+1.9,h,z,x,h,z);uv.push(f?1:0,0,f?0:1,0,f?0:1,1,f?1:0,1);idx.push(n,n+1,n+2,n,n+2,n+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  fieldRows=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:ctex,alphaTest:.5,side:THREE.DoubleSide,color:new THREE.Color().setScalar(.95)}));fieldRows.frustumCulled=false;fieldRows.visible=false;scene.add(fieldRows);seed=s0}
 yield;
 const sh=bin(),patch=(x,z,rx,rz)=>{const pts=steps(14,0,Math.PI*2).map(a=>{const zz=Math.min(-.02,z+Math.sin(a)*rz);return[x+Math.cos(a)*rx-(zz-z)*.5,bundY(zz)+.006,zz]});fan(sh,pts,PAL.shadow,UPN)};
 patch(BAG.x-.22,BAG.z+.42,.62,.42);patch(HEAP.x-.2,HEAP.z+.5,.92,.5);patch(ROCK.x-.2,ROCK.z+.46,.74,.44);patch(-.15,-.12,.7,.1);
 const shm=new THREE.Mesh(geoOf(sh),new THREE.MeshBasicMaterial({color:new THREE.Color(PAL.shadow),transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}));shm.renderOrder=1;scene.add(shm);
 yield;
 const cv=bin();face(cv,1,-60,60,2);quad(cv,[-60,0,0],[60,0,0],[60,0,1],[-60,0,1],PAL.surface,UPN);
 cover=new THREE.Mesh(geoOf(cv),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));cover.visible=false;scene.add(cover);
 yield;
 anchors={bag:V(BAG.x+.05,1.52,BAG.z),rock:V(ROCK.x,1,ROCK.z),manure:V(HEAP.x,.84,HEAP.z),rain:V(-2.45,.56,-4.4),air:V(-2.6,5.3,.1),surface:V(-2.55,.02,-.9),soil:V(-2.1,-1.2,.2),
  root:V(-.95,-1.1,.2),stem:V(0,2.25,.14),leafOld:spine(0,.5,"ok"),leafMid:spine(2,.5,"ok"),leafYoung:spine(5,.5,"ok"),grain:V(.04,5.5,.12),
  gas:V(-2.62,1.42,.2),leach:V(-.7,-4.35,.2),lock:V(-4.3,-.66,.2),wash:V(-4.6,.52,.2),build:V(-1.75,.1,.2),straw:V(2.45,.42,.2)};
 Object.keys(EXT).forEach(k=>{const a=anchors[k];BOX[k]=[a.x-2.3,a.x+2.3,a.y-1.7,a.y+1.7]});
 TIERS.forEach((ids,i)=>{let x0=9,x1=-9,y0=9,y1=-9;ids.forEach(l=>{for(let t=0;t<=1;t+=.1){const p=spine(l,t,"ok");x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}});
  BOX[["lower","top","middle"][i]]=[x0-.3,x1+.3,y0-.3,y1+.3]});
 yield;
 const nz=canvasTex(128,128,(g,w,h)=>{const im=g.createImageData(w,h);seed=101;for(let i=0;i<im.data.length;i+=4){im.data[i]=rnd()*255;im.data[i+1]=rnd()*255;im.data[i+2]=0;im.data[i+3]=255}g.putImageData(im,0,0)});
 nz.wrapS=nz.wrapT=THREE.RepeatWrapping;
 grain=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{uN:{value:nz},uPx:{value:1}},
  vertexShader:"void main(){gl_Position=vec4(position.xy,0.,1.);}",
  fragmentShader:"uniform sampler2D uN;uniform float uPx;void main(){vec2 p=gl_FragCoord.xy/uPx;float g=(texture2D(uN,p/128.).r-.5)*.085+(texture2D(uN,p/5200.+.31).g-.5)*.07;gl_FragColor=vec4(vec3(step(0.,g)),abs(g));}"}));
 grain.frustumCulled=false;grain.renderOrder=4;scene.add(grain);
 yield;renderer.compile(scene,camera);      /* its shader is made ready now, in a slice of its own */
 yield;
 lineMat=()=>new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,uniforms:{uRes:{value:new THREE.Vector2(1,1)},uCase:{value:new THREE.Color(PAL.routeCase)},uOp:{value:1}},
  vertexShader:"attribute vec3 prev;attribute vec3 next;attribute float side;attribute vec3 col;attribute vec2 wd;uniform vec2 uRes;varying float vS;varying vec3 vC;varying vec2 vW;void main(){mat4 m=projectionMatrix*modelViewMatrix;vec4 c=m*vec4(position,1.);vec4 p=m*vec4(prev,1.);vec4 n=m*vec4(next,1.);vec2 d=n.xy/n.w*uRes-p.xy/p.w*uRes;float l=length(d);d=l>.0001?d/l:vec2(1.,0.);c.xy+=vec2(-d.y,d.x)*side*wd.x/uRes*c.w;gl_Position=c;vS=side;vC=col;vW=wd;}",
  fragmentShader:"uniform vec3 uCase;uniform float uOp;varying float vS;varying vec3 vC;varying vec2 vW;void main(){float d=abs(vS)*vW.x;gl_FragColor=vec4(mix(vC,uCase,smoothstep(vW.y-.5,vW.y+.5,d)),(1.-smoothstep(vW.x-1.,vW.x,d))*uOp);}"});
 pointMat=()=>new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{uPx:{value:1},uCase:{value:new THREE.Color(PAL.routeCase)},uOp:{value:1}},
  vertexShader:"attribute float sz;attribute vec3 col;uniform float uPx;varying vec3 vC;void main(){vC=col;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=sz*uPx;}",
  fragmentShader:"uniform vec3 uCase;uniform float uOp;varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(r>.64?uCase:vC,uOp);}"});
 routeMesh=new THREE.Mesh(new THREE.BufferGeometry(),lineMat());lossMesh=new THREE.Mesh(new THREE.BufferGeometry(),lineMat());
 beadMesh=new THREE.Points(new THREE.BufferGeometry(),pointMat());lossDots=new THREE.Points(new THREE.BufferGeometry(),pointMat());
 overlay=new THREE.Group();scene.add(overlay);[routeMesh,lossMesh,beadMesh,lossDots].forEach((m,i)=>{m.frustumCulled=false;m.renderOrder=5+i;m.visible=false;overlay.add(m)});
 setLeaves([0,1,2,3,4,5].map(()=>"ok"));setEar(1);
 yield;renderer.compile(scene,camera);      /* the shaders are made ready here, in a slice of their own, not in the first frame */
}
function lineGeo(mesh,lines){const P=[],A=[],B=[],S=[],C=[],W=[],I=[],c=new THREE.Color();let n=0;
 lines.forEach(L=>{const pts=L.pts,m=pts.length;c.set(L.col);
  for(let i=0;i<m;i++){const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(m-1,i+1)];for(let s=-1;s<2;s+=2){P.push(p.x,p.y,p.z);A.push(a.x,a.y,a.z);B.push(b.x,b.y,b.z);S.push(s);C.push(c.r,c.g,c.b);W.push(L.w,L.core)}
   if(i<m-1){const q=n+i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}n+=m*2});
 const g=mesh.geometry;g.dispose();const ng=mesh.geometry=new THREE.BufferGeometry(),f=(name,a,k)=>ng.setAttribute(name,new THREE.Float32BufferAttribute(a,k));
 f("position",P,3);f("prev",A,3);f("next",B,3);f("side",S,1);f("col",C,3);f("wd",W,2);ng.setIndex(I);mesh.visible=lines.length>0}
function pointGeo(mesh,pts){const P=[],C=[],Z=[],c=new THREE.Color();pts.forEach(q=>{P.push(q.p.x,q.p.y,q.p.z);c.set(q.col);C.push(c.r,c.g,c.b);Z.push(q.sz)});
 mesh.geometry.dispose();const g=mesh.geometry=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("col",new THREE.Float32BufferAttribute(C,3));g.setAttribute("sz",new THREE.Float32BufferAttribute(Z,1));mesh.visible=pts.length>0}
function origin(sym){const d=Content.N&&Content.N[sym],m=d&&d.raw?String(d.raw).split(/[.;]/)[0]:"";return /^\s*air\b/i.test(m)?"air":/\b(rock|ores?|minerals?)\b/i.test(m)?"rock":null}
function jkeys(sym){const k=route(sym).slice();if(k[0]==="bag"){const o=origin(sym);if(o)k.unshift(o)}return k}
const ENTRY={bag:[-2.7,-.3],rock:[-3.05,-.35],manure:[-3,-.3],rain:[-1.7,-.3]};
function leg(p,k){
 if(p==="air"&&k==="bag")return[V(-5.05,3.75,-1.2)];
 if(p==="rock"&&k==="bag")return[V(-4.72,2.3,-2.85)];
 if(p==="bag"&&k==="surface")return[V(-5.6,.75,-2.55),V(-5.35,.2,-1.6),V(-5,.03,-.4),V(-3.9,.03,-.3)];
 if(p==="rock"&&k==="surface")return[V(-3.3,.34,-2.3),V(-3.2,.04,-1.2)];
 if(p==="manure"&&k==="surface")return[V(-4.5,.34,-2.25),V(-4.25,.05,-1.2),V(-3.8,.03,-.35)];
 if(p==="rain"&&k==="surface")return[V(-2.42,.62,-3.5),V(-2.38,.36,-2.9),V(-2.3,.05,-1.9)];
 if((p==="root"&&k==="stem")||(p==="stem"&&k==="root"))return[V(0,.02,.16)];
 if(p==="stem"&&k==="grain")return[V(0,4.5,.14)];
 return[]}
let curves=[],beads=[],beadT0=0,beadsOn=false;
function pathOf(keys){const pts=[];keys.forEach((k,i)=>{const p=keys[i-1];if(p)pts.push(...leg(p,k));const e=k==="surface"&&ENTRY[p];pts.push(e?V(e[0],.02,e[1]):anchors[k])});
 const curve=new THREE.CatmullRomCurve3(pts,false,"catmullrom",.18),len=curve.getLength(),at={};
 const sp=curve.getSpacedPoints(120);keys.forEach((k,i)=>{const e=k==="surface"&&ENTRY[keys[i-1]],a=e?V(e[0],.02,e[1]):anchors[k];let best=0,bd=1e9;sp.forEach((q,j)=>{const d=q.distanceToSquared(a);if(d<bd){bd=d;best=j}});at[k]=best/120});
 return {keys,curve,len,at,pts:curve.getSpacedPoints(Math.max(24,Math.round(len*9)))}}
function buildRoute(sym){curves=[];beads=[];if(!sym){lineGeo(routeMesh,[]);pointGeo(beadMesh,[]);return}
 const keys=jkeys(sym),toGrain=keys[keys.length-1]==="grain";
 curves.push(pathOf(toGrain?keys.slice(0,-1):keys));if(toGrain)curves.push(pathOf(["stem","grain"]));
 const lines=curves.map(c=>({pts:c.pts,col:PAL.route,w:2.6,core:1.05}));
 if(!TIME.beads)curves.forEach(c=>{for(let s=1.1;s<c.len-.3;s+=1.55){const u=s/c.len,p=c.curve.getPointAt(u),t=c.curve.getTangentAt(u),nrm=V(-t.y,t.x,0).normalize();
  lines.push({pts:[p.clone().addScaledVector(t,-.16).addScaledVector(nrm,.13),p,p.clone().addScaledVector(t,-.16).addScaledVector(nrm,-.13)],col:PAL.route,w:2.3,core:1.2})}});
 lineGeo(routeMesh,lines);runBeads()}
function runBeads(){beads=[];if(!curves.length){pointGeo(beadMesh,[]);return}
 const part=c=>{const i=focusKey?c.keys.indexOf(focusKey):-1;if(i<0)return null;const a=c.at[c.keys[i?i-1:0]],b=c.at[c.keys[i?i:1]];return[Math.min(a,b),Math.max(a,b)]};
 const any=curves.some(part);
 curves.forEach(c=>{const r=any?part(c):[0,1];if(!r)return;const n=Math.max(2,Math.min(12,Math.round(c.len*(r[1]-r[0])/1.15)));for(let i=0;i<n;i++)beads.push({c,u0:r[0],u1:r[1],f:(i+.5)/n})});
 pointGeo(beadMesh,beads.map(b=>({p:b.c.curve.getPointAt(b.u0+(b.u1-b.u0)*b.f),col:PAL.route,sz:9})));
 beadT0=0;beadsOn=TIME.beads>0&&!paused;invalidate()}
function moveBeads(sec){const a=beadMesh.geometry.attributes.position;if(!a||!a.count)return;
 beads.forEach((b,i)=>{const f=(b.f+sec*.75/Math.max(.6,b.c.len*(b.u1-b.u0)))%1,p=b.c.curve.getPointAt(b.u0+(b.u1-b.u0)*f);a.setXYZ(i,p.x,p.y,p.z)});a.needsUpdate=true}
const EXT={gas:[.62,1.1],leach:[.6,1.05],lock:[.76,.4],wash:[1.05,.34],build:[1.1,.16],straw:[1.4,.62]};
function lossShape(k){const a=anchors[k],L=[],D=[],ln=pts=>L.push({pts,col:PAL.loss,w:3.1,core:1.9}),z=a.z;
 if(k==="gas")[-.42,0,.42].forEach((dx,i)=>{const pts=[],top=[.7,1.05,.5][i];for(let y=-1.05;y<=top;y+=.07)pts.push(V(a.x+dx+.1*Math.sin(y*8+i*2),a.y+y,z));ln(pts)});
 if(k==="leach")[-.46,0,.46].forEach((dx,i)=>{for(let y=1.05-(i%2)*.2;y>-.85;y-=.42)ln([V(a.x+dx,a.y+y,z),V(a.x+dx,a.y+y-.25,z)])});
 if(k==="lock"){[-1,1].forEach(s=>ln([V(a.x+s*.54,a.y+.32,z),V(a.x+s*.72,a.y+.32,z),V(a.x+s*.72,a.y-.32,z),V(a.x+s*.54,a.y-.32,z)]));[-.32,0,.32].forEach(dx=>D.push({p:V(a.x+dx,a.y,z),col:PAL.loss,sz:9}))}
 if(k==="wash")[[.26,1.6],[0,2],[-.26,1.4]].forEach(([dy,len],i)=>ln([V(a.x+1-i*.1,a.y+dy,z),V(a.x+1-i*.1-len,a.y+dy,z)]));
 if(k==="build"){seed=29;for(let i=0;i<11;i++){const x=a.x-1.05+i*.2+rnd()*.05,y=a.y-.06+rnd()*.1,l=.13+rnd()*.07,t=(rnd()-.5)*.7;if(i%3===2)D.push({p:V(x+.04,y+.03,z),col:PAL.loss,sz:7.5});else ln([V(x,y,z),V(x+l,y+t*l,z)])}}
 if(k==="straw"){[-2,-1,0,1,2].forEach(j=>ln([V(a.x-.95,a.y-.3+j*.05,z),V(a.x-.1,a.y+j*.03,z),V(a.x+.7,a.y+.28+j*.16,z)]));
  ln([V(a.x-.17,a.y-.2,z),V(a.x-.03,a.y+.2,z)]);ln([V(a.x+1.05,a.y+.42,z),V(a.x+1.36,a.y+.16,z),V(a.x+1.05,a.y-.1,z)])}
 return {L,D}}
function buildLoss(){let list=shown&&LOSS&&LOSS[shown]?LOSS[shown].filter(k=>EXT[k]):[];const L=[],D=[];if(lossKind&&!list.includes(lossKind))list=[lossKind];
 list.filter(k=>!lossKind||k===lossKind).forEach(k=>{const s=lossShape(k);L.push(...s.L);D.push(...s.D)});
 lineGeo(lossMesh,L);pointGeo(lossDots,D);const op=lossKind?.35:1;routeMesh.material.uniforms.uOp.value=op;beadMesh.material.uniforms.uOp.value=op;invalidate()}
let raf=0,dirty=false,slow=0,slowN=0,lastT=0,faded=false,low=false;
function lowMode(){if(low)return;low=true;fieldMesh.count=200;fieldRows.visible=true;grain.visible=false;renderer.setPixelRatio(1);renderer.setSize(size.w,size.h,false)}
function invalidate(){dirty=true;if(!raf&&ok&&!resting&&seen&&size.w>1)raf=requestAnimationFrame(tick)}
function tick(now){raf=0;let moving=false;
 if(tw.on){if(!tw.t0)tw.t0=now;const k=Math.min(1,(now-tw.t0)/tw.dur),e=ease(k);for(const p in tw.to)cam[p]=tw.from[p]+(tw.to[p]-tw.from[p])*e;if(k>=1){tw.on=false;Object.assign(cam,tw.to)}else moving=true}
 if(beadsOn){if(!beadT0)beadT0=now;const t=now-beadT0;if(t>=TIME.beads||paused)beadsOn=false;else{moveBeads(t/1000);moving=true}}
 if(moving&&slowN<20&&lastT){slow+=now-lastT;if(++slowN===20&&slow/20>40)lowMode()}
 lastT=moving?now:0;
 if(dirty||moving){dirty=false;draw()}
 if(moving&&!resting)raf=requestAnimationFrame(tick)}
function draw(){applyCam();const pr=renderer.getPixelRatio();[routeMesh,lossMesh].forEach(m=>m.material.uniforms.uRes.value.set(size.w/2,size.h/2));[beadMesh,lossDots,grain].forEach(m=>m.material.uniforms.uPx.value=pr);
 renderer.render(scene,camera);frames++;layoutTags();
 if(!faded){faded=true;canvas.style.transition="opacity "+TIME.base+"ms";canvas.style.opacity=1;document.dispatchEvent(new CustomEvent("scene:first-frame"))}}
const CSS=`#labels{position:absolute;inset:0;overflow:hidden;pointer-events:none}#labels [hidden]{display:none!important}
#stage #labels .tag{display:block;position:absolute;left:0;top:0;margin:0;white-space:nowrap;letter-spacing:normal;text-transform:none;font:600 var(--fs-tag,13px)/1 var(--vn-sans,"Public Sans",system-ui,sans-serif);padding:6px 10px;border-radius:999px;color:var(--vn-ink,#171A16);background:var(--vn-canvas,#F7F4EE);border:1px solid var(--vn-hair,rgba(23,26,22,.16));box-shadow:none}
#stage #labels .tag.on{background:var(--vn-ink,#171A16);color:var(--vn-on-deep,#F7F4EE);border-color:var(--vn-ink,#171A16)}
#labels .lead{display:block;position:absolute;left:0;top:0;height:1px;max-width:none;margin:0;padding:0;background:var(--vn-ink,#171A16);transform-origin:0 50%}
#labels .pin{position:absolute;left:-3px;top:-3px;width:6px;height:6px;box-sizing:border-box;border-radius:50%;border:1px solid var(--vn-ink,#171A16);background:var(--vn-canvas,#F7F4EE)}
#labels .pin.on{left:-5px;top:-5px;width:10px;height:10px;border-width:2px}
#labels .pick{pointer-events:auto;position:absolute;left:0;top:0;margin:0;min-width:44px;min-height:44px;padding:6px 14px;border-radius:22px;font:600 var(--fs-tag,13px)/1.25 var(--vn-sans,"Public Sans",system-ui,sans-serif);text-align:left;color:var(--vn-ink,#171A16);background:var(--vn-canvas,#F7F4EE);border:1px solid var(--hair-strong,rgba(23,26,22,.3));cursor:pointer}
#labels .pick:hover{border-color:var(--vn-ink,#171A16)}#labels .pick:active{background:var(--vn-clay,#EBE4D8)}
#labels .view{pointer-events:auto;position:absolute;right:12px;top:12px;width:44px;height:44px;padding:0;border-radius:50%;display:grid;place-items:center;color:var(--vn-ink,#171A16);background:var(--vn-canvas,#F7F4EE);border:1px solid var(--vn-hair,rgba(23,26,22,.16));cursor:pointer}
#labels .view:active{background:var(--vn-clay,#EBE4D8)}#labels .pick:focus-visible,#labels .view:focus-visible{outline:2px solid var(--focus,#855610);outline-offset:4px}`;
const pool=[],picks=[];let resetBtn=null;
function dom(){if(!labelBox){labelBox=document.createElement("div");labelBox.id="labels";const over=stage.querySelector("#stage-over");stage.insertBefore(labelBox,over)}
 if(!document.getElementById("scene-css")){const s=document.createElement("style");s.id="scene-css";s.textContent=CSS;document.head.appendChild(s)}
 PLACES.forEach((p,i)=>{const b=document.createElement("button");b.type="button";b.className="pick";b.hidden=true;b.textContent=p[3]||p[0];b.setAttribute("aria-label",p[0]);b.onclick=()=>{if(picking&&pickFn)pickFn(i)};
  const l=document.createElement("i");l.className="lead";l.hidden=true;const d=document.createElement("i");d.className="pin";d.hidden=true;labelBox.append(l,d,b);picks.push({b,l,d})});
 if(!$("#reset")){resetBtn=document.createElement("button");resetBtn.type="button";resetBtn.className="view";resetBtn.hidden=true;resetBtn.setAttribute("aria-label","Reset view");
  resetBtn.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.2 10a5.8 5.8 0 1 0 1.9-4.3"/><path d="M3.6 3.4v3h3"/></svg>';
  resetBtn.onclick=resetView;labelBox.appendChild(resetBtn)}}
function setMoved(v){moved=v;if(resetBtn)resetBtn.hidden=!v||mode==="hero"}
function resetView(){if(ok)fly(viewOf(place),TIME.cam)}
function setTags(){const el=labelBox;if(!el)return;let list=[];
 if(noTags||picking)list=[];
 else if(signOnly)list=signTag?[signTag]:[];
 else if(only)list=[only];
 else if(lossKind)list=LOSSNAME&&LOSSNAME[lossKind]?[[LOSSNAME[lossKind],lossKind,true]]:[];
 else if(focusKey&&shown){const names=Object.assign({},TAGS.names,{soil:TAGS.names.soil+shown});list=[[names[focusKey]||focusKey,focusKey,true]]}
 else if(shown){const names=Object.assign({},TAGS.names,{soil:TAGS.names.soil+shown}),keys=[...new Set(jkeys(shown))].filter(k=>k!=="surface"&&(showNames||(k!=="stem"&&k!=="root")));
  const first=[keys[0],keys.includes("bag")?"bag":keys[0],keys[keys.length-1],"soil"].filter((k,i,a)=>keys.includes(k)&&a.indexOf(k)===i);
  list=first.concat(keys.filter(k=>!first.includes(k))).map(k=>[names[k],k])}
 else if(showNames)list=TAGS.all.slice();
 tags=list;
 while(pool.length<tags.length){const l=document.createElement("i");l.className="lead";const d=document.createElement("i");d.className="pin";const s=document.createElement("span");s.className="tag";el.append(l,d,s);pool.push({s,l,d,w:0,h:0,text:null})}
 pool.forEach((o,i)=>{const t=tags[i];if(!t){o.s.hidden=o.l.hidden=o.d.hidden=true;return}if(o.text!==t[0]){o.s.textContent=o.text=t[0];o.w=0}o.s.hidden=false;o.s.className="tag"+(t[2]?" on":"");o.d.className="pin"+(t[2]?" on":"")});
 picks.forEach(o=>{o.b.hidden=o.l.hidden=o.d.hidden=!picking});invalidate()}
const pv=new THREE.Vector3();
function toScreen(p){pv.copy(p).project(camera);return {x:(pv.x+1)/2*size.w,y:(1-pv.y)/2*size.h}}
function lead(o,ax,ay,x,y,w,h){const bx=Math.max(x,Math.min(x+w,ax)),by=Math.max(y,Math.min(y+h,ay)),dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);
 o.d.hidden=false;o.d.style.transform=`translate(${ax}px,${ay}px)`;o.l.hidden=len<6;o.l.style.width=len+"px";o.l.style.transform=`translate(${ax}px,${ay}px) rotate(${Math.atan2(dy,dx)}rad)`}
function layoutTags(){if(!labelBox||resting)return;const w=size.w,h=size.h,top=topClear()+6,bot=h-lay.floor,max=desk()?5:3,placed=[];
 if(tools&&tools.children.length&&tags.length){const sr=stage.getBoundingClientRect();[...tools.children].forEach(e=>{if(e.offsetWidth){const r=e.getBoundingClientRect();placed.push({x:r.left-sr.left,y:r.top-sr.top,w:r.width,h:r.height})}})}
 if(resetBtn){resetBtn.style.top=Math.max(12,top+2)+"px";if(!resetBtn.hidden)placed.push({x:w-60,y:top,w:60,h:52})}
 const plantX=toScreen(V(0,2,0)).x;let n=0;
 const hit=(x,y,ew,eh)=>placed.some(q=>x<q.x+q.w+5&&q.x<x+ew+5&&y<q.y+q.h+5&&q.y<y+eh+5);
 pool.forEach((o,i)=>{const t=tags[i];if(!t)return;const a=anchors[t[1]],p=a&&toScreen(a);
  if(!p||(n>=max&&!t[2])){o.s.hidden=o.l.hidden=o.d.hidden=true;return}
  if(!o.w){o.s.hidden=false;o.w=o.s.offsetWidth;o.h=o.s.offsetHeight}
  const out=p.x<-8||p.x>w+8||p.y<top-8||p.y>h+8,sd=p.x<plantX?-1:1,e=EXT[t[1]];let spot=null,ex=0,ey=0,c0;
  if(e){const q=toScreen(V(a.x+e[0],a.y+e[1],a.z));ex=Math.abs(q.x-p.x);ey=Math.abs(q.y-p.y)}
  const tries=e?[[-1,0],[1,0],[0,-1],[0,1]]:[[sd,-1],[-sd,-1],[sd,1],[-sd,1],[sd,-2.4],[-sd,-2.4]];
  const at=c=>e?[c[0]?(c[0]>0?p.x+ex+12:p.x-ex-12-o.w):p.x-o.w/2,c[1]?(c[1]>0?p.y+ey+10:p.y-ey-10-o.h):p.y-o.h/2]:[c[0]>0?p.x+14:p.x-14-o.w,c[1]<0?p.y-o.h+c[1]*13+13-o.h*(c[1]<-1?1:0):p.y+13];
  if(!out||t[2])for(const c of tries){const q=at(c),x=Math.max(4,Math.min(w-o.w-4,q[0])),y=Math.max(top,Math.min(bot-o.h,q[1]));c0=c0||[x,y];
   if(Math.abs(x-q[0])>(t[2]?o.w*.25:o.w*.6)||Math.abs(y-q[1])>(t[2]?o.h*.5:o.h))continue;if(hit(x,y,o.w,o.h))continue;spot=[x,y];break}
  if(t[1]==="sign")spot=[Math.max(6,Math.min(w-o.w-6,p.x-o.w/2)),top];
  if(!spot&&t[2])spot=c0||[Math.max(4,Math.min(w-o.w-4,p.x-o.w/2)),Math.max(top,Math.min(bot-o.h,p.y-o.h-14))];
  if(!spot){o.s.hidden=o.l.hidden=o.d.hidden=true;return}
  n++;o.s.hidden=false;placed.push({x:spot[0],y:spot[1],w:o.w,h:o.h});o.s.style.transform=`translate(${Math.round(spot[0])}px,${Math.round(spot[1])}px)`;
  if(out){o.l.hidden=o.d.hidden=true}else lead(o,Math.max(p.x-ex,Math.min(p.x+ex,spot[0]+o.w/2)),Math.max(p.y-ey,Math.min(p.y+ey,spot[1]+o.h/2)),spot[0],spot[1],o.w,o.h)});
 if(picking){const its=[1,2,0].map(i=>{const o=picks[i],leaf=TIERS[i][0];return {o,a:toScreen(spine(leaf,.5,leafKinds[leaf]||"ok")),tip:toScreen(spine(leaf,1,"ok"))}});
  const edge=Math.min(...its.map(q=>q.tip.x))-12,mw=Math.max(108,Math.min(240,edge-6));
  its.forEach(q=>{q.o.b.style.maxWidth=mw+"px";q.bw=q.o.b.offsetWidth;q.bh=q.o.b.offsetHeight;q.y=q.a.y-q.bh/2});
  its.forEach((q,k)=>{q.y=Math.max(q.y,k?its[k-1].y+its[k-1].bh+6:top)});
  for(let k=its.length-1;k>=0;k--)its[k].y=Math.max(top,Math.min(its[k].y,(k<its.length-1?its[k+1].y-6:bot)-its[k].bh));
  its.forEach(q=>{const x=Math.max(6,edge-q.bw);q.o.b.style.transform=`translate(${Math.round(x)}px,${Math.round(q.y)}px)`;lead(q.o,q.a.x,q.a.y,x,q.y,q.bw,q.bh)})}}
function tierAt(x,y){let best=-1,bd=30*30;LEAVES.forEach(L=>{for(let t=.1;t<=1;t+=.1){const p=toScreen(spineL(L,t,leafKinds[L.row]||"ok")),d=(p.x-x)*(p.x-x)+(p.y-y)*(p.y-y);if(d<bd){bd=d;best=PICKOF[L.row]}}});return best}
function zoomBy(k){tw.on=false;cam.zoom=Math.max(.7,Math.min(1.6,cam.zoom*k));setMoved(true);invalidate()}
function bind(){const pts=new Map();let pinch=0,start=null,turning=false;
 const live=()=>ok&&mode!=="hero"&&!resting;
 canvas.addEventListener("pointerdown",e=>{if(!live())return;if(note)note.style.opacity=0;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1){start=[e.clientX,e.clientY,performance.now()];turning=false}
  if(beads.length&&!beadsOn&&TIME.beads&&!paused){beadsOn=true;beadT0=0;invalidate()}});
 canvas.addEventListener("pointermove",e=>{const p=pts.get(e.pointerId);if(!p)return;
  if(pts.size===1&&start){const dx=e.clientX-start[0],dy=e.clientY-start[1];if(!turning&&Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)){turning=true;try{canvas.setPointerCapture(e.pointerId)}catch(_){}}
   if(turning){tw.on=false;cam.yaw=Math.max(-TURN,Math.min(TURN,cam.yaw-(e.clientX-p[0])*.0052));setMoved(true);invalidate()}}
  pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoomBy(pinch/d);pinch=d}});
 const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);pinch=0;
  if(e.type==="pointerup"&&start&&!turning&&picking&&pickFn&&performance.now()-start[2]<600&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<9){const r=canvas.getBoundingClientRect(),t=tierAt(e.clientX-r.left,e.clientY-r.top);if(t>=0)pickFn(t)}
  if(!pts.size)start=null};
 canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);
 canvas.addEventListener("wheel",e=>{if(!live())return;e.preventDefault();e.stopPropagation();zoomBy(e.deltaY>0?1.08:.926)},{passive:false});
 canvas.addEventListener("webglcontextlost",e=>e.preventDefault());canvas.addEventListener("webglcontextrestored",()=>{paintKey="";paintLeaves(leafKinds);invalidate()});
 if(window.ResizeObserver){let timer=0;new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;if(w===size.w&&h===size.h)return;
   if(w===size.w&&size.h>1&&h&&Math.abs(h-size.h)<80&&innerHeight!==size.win)return;clearTimeout(timer);timer=setTimeout(()=>{if(size.w<=1||stage.clientWidth!==size.w||stage.clientHeight!==size.h)resize()},size.w<=1?0:250)}).observe(stage)}
 if(window.IntersectionObserver)new IntersectionObserver(en=>{seen=en[en.length-1].isIntersecting;if(seen)invalidate()}).observe(stage)}
function readLayout(){const cs=getComputedStyle(stage),num=k=>parseFloat(cs.getPropertyValue(k)),p=num("--scene-pad"),f=num("--scene-floor");
 lay.pad=isNaN(p)?0:p;lay.floor=isNaN(f)?28:f;lay.heroTop=num("--scene-hero-top");
 const nw=num("--scene-narrow");lay.narrow=isNaN(nw)?innerWidth<1001:nw===1;
 mode=(app&&app.getAttribute("data-stage"))||"full";if(!/^(hero|full|compact|none)$/.test(mode))mode="full"}
function resize(){if(!ok)return;readTokens();readLayout();const w=stage.clientWidth,h=stage.clientHeight;
 canvas.style.touchAction=mode==="hero"?"auto":"pan-y";canvas.style.cursor=mode==="hero"?"":"grab";if(resetBtn)resetBtn.hidden=!moved||mode==="hero";
 if(mode==="none"||w<2||h<2){size.w=size.h=1;return}
 const first=size.w<=1;size.w=w;size.h=h;size.win=innerHeight;renderer.setSize(w,h,false);
 if(first&&mode==="hero"&&place==="field"&&!arrived)go("field");else{const v=viewOf(place);if(tw.on)Object.assign(tw.to,v);else Object.assign(cam,v)}
 invalidate()}
function setSlice(v){if(!ok)return;const d=2.6*(1-v/100);cover.visible=d>.02;cover.scale.z=Math.max(.01,d);invalidate()}
function openSlice(){const e=$("#slice");if(e)e.value=100;setSlice(100)}
function legacy(){const tool=(id,ev,fn)=>{const e=$(id);if(e)e[ev]=fn;return e};
 tool("#slice","oninput",e=>setSlice(+e.target.value));tool("#zin","onclick",()=>ok&&zoomBy(.87));tool("#zout","onclick",()=>ok&&zoomBy(1.15));
 tool("#reset","onclick",()=>{if(ok){openSlice();resetView()}});
 const pb=tool("#pause","onclick",e=>{paused=!paused;e.target.textContent=paused?"Play":"Pause";if(!paused&&beads.length&&TIME.beads){beadsOn=true;beadT0=0}invalidate()});
 tool("#names","onclick",e=>{showNames=!showNames;e.target.setAttribute("aria-pressed",showNames);if(ok)setTags()});
 if(still&&pb)pb.textContent="Play"}
let building=null;const built={slices:0,total:0,longest:0};      /* for tests: how the sliced build went, in ms */
function init(done){const cb=typeof done==="function"?done:null;
 if(ok||!window.THREE||!stage||!canvas){if(cb)cb(ok);return ok}
 if(building){if(cb)building.push(cb);return true}
 const prep=()=>{canvas.style.opacity=0;canvas.style.width="100%";canvas.style.height="100%";canvas.style.display="block"},
  end=()=>{dom();bind();legacy();ok=true;resize();setTags()},
  fail=err=>{ok=false;if(canvas)["opacity","width","height","display"].forEach(k=>canvas.style.removeProperty(k));console.error(err)};
 if(!cb){try{prep();for(const x of initScene());end()}catch(err){fail(err)}return ok}
 building=[cb];let it=null;
 const later=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:100}):f=>setTimeout(f,0);
 const slice=()=>{let r={done:false};const t=performance.now(),note=()=>{const d=performance.now()-t;built.slices++;built.total+=d;built.longest=Math.max(built.longest,d)};
  try{if(!it){prep();it=initScene()}while(!r.done&&performance.now()-t<10)r=it.next();
   if(!r.done){note();return later(slice)}end();note()}
  catch(err){fail(err)}
  const all=building;building=null;all.forEach(f=>{try{f(ok)}catch(err){console.error(err)}})};
 later(slice);return true}
function wake(){if(resting){resting=false;if(labelBox)labelBox.style.visibility=""}}
function clearFocus(){focusKey=null;lossKind=null;only=false;noTags=false}
function endSign(){if(!signOnly)return;signOnly=false;signTag=null;overlay.visible=true;setPlant(shown)}
function show(sym){shown=sym||null;clearFocus();picking=false;signOnly=false;signTag=null;if(!ok)return;readLayout();overlay.visible=true;
 setPlant(shown);buildRoute(shown);buildLoss();setTags();go("field")}
function frame(name){if(!ok||!(name in BOX))return;wake();readLayout();
 if(signOnly&&signFresh&&name==="plant"&&BOX.sign)name="sign";
 if(signOnly&&!signFresh&&!/^(lower|middle|top|sign)$/.test(name))endSign();signFresh=false;
 if(focusKey||lossKind||noTags||only){const had=lossKind,hadFocus=focusKey;clearFocus();if(had)buildLoss();if(hadFocus)runBeads()}
 setTags();go(name,true)}
function focus(key){if(!ok||!anchors[key])return;wake();endSign();if(lossKind){lossKind=null;buildLoss()}only=false;noTags=false;focusKey=key==="surface"?"soil":key;runBeads();setTags();go(KEYPLACE[key]||key)}
function tour(label,key){if(!ok||!anchors[key])return;wake();endSign();picking=false;clearFocus();only=[label,key,true];setTags();go(KEYPLACE[key]||key)}
function sign(sym,label){if(!ok)return;wake();clearFocus();picking=false;signTag=null;
 if(!sym){signOnly=false;signFresh=false;overlay.visible=true;setPlant(null);setTags();return}
 signOnly=true;signFresh=true;overlay.visible=false;setPlant(sym);openSlice();
 const s=SIGN[sym],on=s&&s[1].length&&!NOWHEAT.includes(sym);delete BOX.sign;
 if(on&&new Set(s[1].map(i=>i>>1)).size>1){let x0=9,x1=-9,y0=9,y1=-9;s[1].forEach(l=>{for(let t=0;t<=1;t+=.1){const q=spine(l,t,s[0]);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)}});BOX.sign=[x0-.3,x1+.3,y0-.3,y1+.3]}
 if(on&&label!=null&&label!==""){anchors.sign=spine(s[1][0],.55,s[0]);signTag=[String(label),"sign",true]}
 setTags();go("plant")}
function paleLeaves(list){if(!ok)return;picking=false;setLeaves([0,1,2,3,4,5].map(k=>list.includes(k)?"pale":"ok"));setEar(1);setTags()}
function loss(kind){if(!ok)return;if(kind&&!anchors[kind])return;endSign();focusKey=null;only=false;
 if(!kind){lossKind=null;noTags=true;buildLoss();runBeads();setTags();return}
 wake();noTags=false;lossKind=kind;buildLoss();setTags();go(kind)}
function rest(on){resting=!!on;if(labelBox)labelBox.style.visibility=resting?"hidden":"";if(resting){picking=false;if(raf){cancelAnimationFrame(raf);raf=0}}else if(ok){readLayout();setTags();invalidate()}}
function onPick(fn){const was=picking;pickFn=typeof fn==="function"?fn:null;picking=!!pickFn;if(!ok)return;if(picking)wake();setTags();if(picking!==was&&place==="plant")go("plant",true)}
return {init,show,focus,tour,sign,paleLeaves,frame,loss,rest,onPick,resize,get ok(){return ok},get places(){return Object.keys(anchors).filter(k=>k!=="sign")},
 get stats(){const i=renderer?renderer.info:null;return i?{calls:i.render.calls,triangles:i.render.triangles,textures:i.memory.textures,geometries:i.memory.geometries,frames,pixelRatio:renderer.getPixelRatio(),idle:!raf,place,mode,low,built:{slices:built.slices,total:Math.round(built.total),longest:Math.round(built.longest)}}:null}};
})();
