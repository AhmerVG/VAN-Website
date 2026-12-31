/* The farmer's walk into his own field. His name and crop stay on his own phone (baat.js keeps them). */
(function(){'use strict';
var D=document,R=D.documentElement,V=window.VANS;if(!V)return;
var J=JSON.parse(D.getElementById('khet').textContent),K=J.k,$=function(i){return D.getElementById(i)},one=V.one,all=V.all,m=V.load();
var slow=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,buzz=function(n){try{if(navigator.vibrate)navigator.vibrate(n)}catch(e){}};
var iso=function(s){return'\u2068'+s+'\u2069'};
function names(){m=V.load();var t=m.kname?K.of.replace('{n}',iso(m.kname)):K.mine;all('[data-field]').forEach(function(e){e.textContent=t});fit();return m}
/* a long name gets smaller, never cut */
function fit(){all('.takhti output,.whose').forEach(function(o){o.style.fontSize='';if(!o.clientWidth)return;var z=parseFloat(getComputedStyle(o).fontSize);while(o.scrollWidth>o.clientWidth+1&&z>15)o.style.fontSize=--z+'px'})}
names();
if(D.body.dataset.kind==='crop'){if(!m.crop)V.keep('crop',D.body.dataset.id);V.ticks();return}
addEventListener('pageshow',function(e){if(e.persisted){names();board();crop();V.paint()}});

/* ---- the board ---- */
var F=$('takhti'),I=$('kname');
function board(){F.classList.toggle('named',!!m.kname);I.value=m.kname;fit()}
function crop(){var c=J.crops[m.crop]?m.crop:'';R.dataset.fcrop=c;
  all('[data-crop]',F).forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.crop===c))});if(c)F.classList.remove('ask');
  var a=$('cropgo');a.href=c?'fasal/'+c+'.html':'#edge';one('[data-cb]').textContent=c?K.open.replace('{c}',J.crops[c]):F.querySelector('p').textContent;
  one('[data-cs]').textContent=c&&c!=='wheat'?K.soon.replace('{c}',J.crops[c]):'';
  one('[data-ci]').innerHTML=$('ci').content.querySelector('[data-c='+(c||'wheat')+']').innerHTML;
  one('.onlywheat').hidden=!!c&&c!=='wheat';var r=c==='rice';one('#pani h2').textContent=r?K.p4:K.h4;one('#pani [data-n="7"]').hidden=!!c&&c!=='wheat';one('.ricesay').hidden=!r;$('case').hidden=r;$('ex2').hidden=r||c==='wheat';one('.rice2').hidden=!r;$('when3').textContent=r?K.rice3:K.when3;$('ex4').hidden=r||c==='wheat';$('bed').hidden=r;one('.wctl').hidden=r}
function saveName(){var v=I.value.replace(/[\s\u2066-\u2069]+/g,' ').trim();V.keep('kname',v);names();board()}
D.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.crop&&F.contains(b)){V.keep('crop',b.dataset.crop);m=V.load();crop();buzz(8)}
  else if('rename'in b.dataset){F.classList.remove('named');I.focus();I.select()}
  else if(b.dataset.provSet){V.keep('prov',b.dataset.provSet);V.paint()}
  else if(b.dataset.g){all('.kt [data-g]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});all('[data-rack]').forEach(function(x){x.hidden=x.dataset.rack!==b.dataset.g})}});
I.addEventListener('change',saveName);
/* walking in: the page moves by itself, slowly; a touch stops it */
function walk(to){var a=scrollY,b=to.getBoundingClientRect().top+a-46,t0=0,T=slow?1:1900,off=0;var stop=function(){off=1};['touchstart','wheel','keydown'].forEach(function(x){addEventListener(x,stop,{once:true,passive:true})});
  R.style.scrollBehavior='auto';requestAnimationFrame(function f(t){if(off){R.style.scrollBehavior='';return}if(!t0)t0=t;var p=Math.min(1,(t-t0)/T),q=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;scrollTo(0,a+(b-a)*q);if(p<1)requestAnimationFrame(f);else R.style.scrollBehavior=''})}
F.addEventListener('submit',function(e){e.preventDefault();saveName();if(!J.crops[m.crop]){F.classList.add('ask');buzz(30);return}I.blur();setTimeout(function(){walk($('fasal'))},60)});
var edge=$('edge'),st=edge.querySelector('.stick'),tick=0;
function move(){tick=0;var h=edge.offsetHeight-st.offsetHeight,p=h>0?Math.max(0,Math.min(1,scrollY/h)):0;
  st.style.setProperty('--t',p.toFixed(4));st.style.setProperty('--b',Math.min(1,p/.45).toFixed(3));st.style.setProperty('--c',Math.max(0,(p-.5)/.5).toFixed(3));F.style.visibility=p>.8?'hidden':'';one('.edge .txt').style.visibility=p>.45?'hidden':'';
  var mid=scrollY+innerHeight*.42,now='';places.forEach(function(s){if(s.offsetTop<=mid)now=s.id});if(now!==cur){cur=now;all('.rail a').forEach(function(a){a.classList.toggle('now',a.dataset.r===now)});if(now){V.keep('khet',now);seen()}}}
var places=all('.pl'),cur=null;
function seen(){m=V.load();all('.rail a').forEach(function(a){a.classList.toggle('was',m.khet.indexOf(a.dataset.r)>=0)});one('.done5').hidden=m.khet.length<5}
addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(move)},{passive:true});addEventListener('resize',function(){move();fit()});if(D.fonts)D.fonts.ready.then(fit);

/* ---- the leaf: 4 fields, look first, then decide ---- */
var C=$('case'),n=0,looked;
var q=function(s){return C.querySelector(s)};
function field(){var x=J.cases[n];looked={};C.className='leafcase'+(x.look[4]?' wet':'')+(n===3?' short':'');q('.cn b').textContent=n+1;q('.cn span').textContent=x.t;
  ['old','mid','new'].forEach(function(l,i){all('.lf.'+l,C).forEach(function(p){p.setAttribute('class','lf '+l+' '+x.look[i])})});
  q('.rt.good').classList.toggle('on',x.look[3]==='good');q('.rt.bad').classList.toggle('on',x.look[3]!=='good');q('.rt.bad').style.stroke=x.look[3]==='weak'?'#f3e7cd':'';
  q('.cl').innerHTML='';J.clues.forEach(function(c,i){var b=D.createElement('button');b.type='button';b.textContent=c[1];b.onclick=function(){looked[c[0]]=1;all('.cl button',C).forEach(function(z){z.classList.toggle('on',z===b)});['old','young','roots'].forEach(function(z){C.classList.toggle('c-'+z,z===c[0])});q('.said').textContent=x.c[i];q('.hint').hidden=Object.keys(looked).length>1;if(Object.keys(looked).length>1&&q('.why').hidden)q('.act').hidden=false};q('.cl').appendChild(b)});
  q('.said').textContent='';q('.hint').hidden=false;q('.act').hidden=true;q('.why').hidden=true;q('.ab').innerHTML='';
  J.acts.forEach(function(a){var b=D.createElement('button');b.type='button';b.textContent=a[1];b.onclick=function(){if(a[0]!==x.a){b.classList.add('nope');q('.said').textContent=K.miss;buzz([20,40,20]);return}
    buzz(14);q('.act').hidden=true;q('.why').hidden=false;q('.said').textContent='';q('.why p').textContent=x.w;var l=q('.wb a');l.href=x.link[0];l.textContent=x.link[1];q('[data-wa]').href='https://wa.me/923005003041?text='+encodeURIComponent(x.t+': ');q('.nx').textContent=n<3?nx:again;if(n===3)q('.said').textContent=K.all4};q('.ab').appendChild(b)})}
var nx=q('.nx').textContent,again=J.again;
q('.nx').onclick=function(){n=(n+1)%4;field();C.scrollIntoView({block:'start',behavior:slow?'auto':'smooth'})};field();

/* ---- the kassi: he pulls it down, the soil opens ---- */
var P=$('pit'),S=$('kassi'),d=0,from=null,L=404,last=0;
function dig(v){d=Math.max(0,Math.min(1,v));P.style.setProperty('--d',d.toFixed(4));var i=Math.round(d*8);S.setAttribute('aria-valuenow',i);P.querySelector('.in b').textContent=i;P.classList.toggle('dug',d>.03);all('.hole li',P).forEach(function(l){l.classList.toggle('on',d*8>=+l.dataset.d-.35)});if(i!==last){last=i;buzz(9)}}
S.addEventListener('pointerdown',function(e){from=[e.clientY,d];S.classList.remove('nudge');try{S.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()});
S.addEventListener('pointermove',function(e){if(from)dig(from[1]+(e.clientY-from[0])/L)});['pointerup','pointercancel'].forEach(function(x){S.addEventListener(x,function(e){if(from&&x==='pointerup'&&Math.abs(e.clientY-from[0])<5)fall();from=null})});
function fall(){var a=d>.97?1:d,b=a>=.97?0:Math.min(1,(Math.floor(a*4+.02)+1)/4),t0=0;requestAnimationFrame(function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/(slow?1:420));dig(a+(b-a)*p*(2-p));if(p<1)requestAnimationFrame(f)})}
S.addEventListener('keydown',function(e){var v={ArrowDown:.125,ArrowUp:-.125,Home:-1,End:1}[e.key];if(v){e.preventDefault();dig(d+v)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();fall()}});dig(0);
if(window.IntersectionObserver)new IntersectionObserver(function(x,o){if(x[0].isIntersecting){if(!d)S.classList.add('nudge');o.disconnect()}},{threshold:.5}).observe(P);

/* ---- the nakka: hold it open, let go in time ---- */
var B=$('bed'),N=$('nakka'),say=one('.wsay'),dr=one('.drain'),w=0,on=0,busy=0,t1=0;
function lvl(v){w=v;B.style.setProperty('--w',v.toFixed(3))}
function run(t){if(!on)return;lvl(Math.min(1,w+(t-t1)/2600));t1=t;if(w>=1)return shutN();requestAnimationFrame(run)}
function openN(e){if(e)e.preventDefault();if(busy||on)return;on=1;N.classList.add('on');B.classList.add('run');B.classList.remove('stood');say.textContent='';t1=performance.now();requestAnimationFrame(run)}
function shutN(){if(!on)return;on=0;N.classList.remove('on');B.classList.remove('run');
  if(w<.25){say.textContent=K.w0;return}busy=1;
  if(w>.72){say.textContent=K.w2;B.classList.add('stood');dr.hidden=false;var k=D.activeElement===N;N.hidden=true;if(k)dr.focus({preventScroll:true});buzz([30,50,30]);return}
  B.style.setProperty('--s','.75');var a=w,t0=0;requestAnimationFrame(function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/(slow?1:1700));lvl(a*(1-p));if(p<1)requestAnimationFrame(f);else{say.textContent=K.w1;buzz(14);busy=0;setTimeout(function(){if(!on)B.style.setProperty('--s','.35')},2500)}})}
N.addEventListener('pointerdown',function(e){try{N.setPointerCapture(e.pointerId)}catch(x){}openN(e)});['pointerup','pointercancel','lostpointercapture'].forEach(function(x){N.addEventListener(x,shutN)});N.addEventListener('contextmenu',function(e){e.preventDefault()});
N.addEventListener('keydown',function(e){if((e.key===' '||e.key==='Enter')&&!e.repeat)openN(e)});N.addEventListener('keyup',function(e){if(e.key===' '||e.key==='Enter')shutN()});N.addEventListener('blur',shutN);
dr.onclick=function(){var k=D.activeElement===dr;B.classList.remove('stood');lvl(0);dr.hidden=true;N.hidden=false;if(k)N.focus({preventScroll:true});busy=0;say.textContent=''};

board();crop();V.paint();V.ticks();seen();move();
})();
