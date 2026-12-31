/* The personal part. Everything is kept on the reader's own phone (localStorage) and is sent nowhere. */
(function(){'use strict';
var D=document,R=D.documentElement,B=D.body,KEY='van-baat',door=B.dataset.door,kind=B.dataset.kind,id=B.dataset.id;
var MEM=null;
function load(){if(MEM)return MEM;var m={prov:'',crop:'',read:[],open:0,seen:'',book:'',pos:'',shop:'',me:'',dist:'',sent:0,lifted:0,went:[],quiet:0,kname:'',khet:[]};
  try{var o=JSON.parse(localStorage.getItem(KEY));if(o)for(var k in m)if(typeof o[k]===typeof m[k]&&Array.isArray(o[k])===Array.isArray(m[k]))m[k]=o[k]}catch(e){}
  if(!/^(punjab|sindh|kpk|balochistan)$/.test(m.prov))m.prov='';return m}
var m=load();
/* a shop or farmer page opened inside the product window takes the full screen again */
try{if(parent!==window&&parent.document.body.dataset.kind==='book'){parent.location.href=location.href;return}}catch(e){}
/* reads again before writing, so 2 open pages never wipe each other's memory */
function keep(k,v){m=load();if(k==='read'||k==='went'||k==='khet'){if(m[k].indexOf(v)<0)m[k].push(v)}else m[k]=v;try{localStorage.setItem(KEY,JSON.stringify(m))}catch(e){MEM=m}}
function all(s,r){return [].slice.call((r||D).querySelectorAll(s))}
function one(s){return D.querySelector(s)}

/* ---- words: small spelling differences, Roman Urdu and English names all find the same thing ---- */
var SAME={'پیلے':'پیلی پیلا زرد پیلاہٹ yellow peela peele peeli pila pile pili zard','پتے':'پتا پتہ پتوں پتیاں patta patte patay leaf leaves','پوٹاش':'پوٹاس potash potas potaash','یوریا':'urea yuria uria yooria','کھاد':'کھادیں کھادوں khad khaad fertilizer fertiliser','گندم':'gandum gundum wheat','زنک':'zinc zink','سلفر':'گندھک sulfur sulphur gandhak salfar','کوٹڈ':'کوٹیڈ coated koted','رنگ':'rang colour color','بوران':'boron','جپسم':'gypsum jipsum','ہیومک':'humic hyumic','گوبر':'gobar dung','کلر':'kallar kalar','پانی':'pani water','مٹی':'mitti soil','بیج':'beej seed','سپرے':'spray sprey','جامنی':'purple jamni','کپاس':'cotton kapas','ڈی اے پی':'dap','آئرن':'iron'},MAP={};
for(var sk in SAME)SAME[sk].split(' ').forEach(function(x){MAP[x]=sk});
var norm=function(t){return t.toLowerCase().replace(/[\u0610-\u061a\u064b-\u065f\u0670]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/ۃ|ة/g,'ہ').replace(/[؟?!.,،۔:()"“”]/g,' ').split(/\s+/).filter(Boolean).map(function(x){return MAP[x]||x}).join(' ')};
var STOP=' کیا ہے ہیں میں کی کا کے کو پر سے یہ اور وہ تو بھی نہیں یا ہو the is of a in ';
/* how many of the asked words an item holds */
function hits(t,q){var w=q.split(' ').filter(function(x){return STOP.indexOf(' '+x+' ')<0});if(!w.length)w=q.split(' ');return w.filter(function(x){return t.indexOf(x)>=0}).length}
function best(list,q){var top=0,s=list.map(function(x){var h=hits(x,q);if(h>top)top=h;return h});return s.map(function(h){return top>0&&h===top})}

/* ---- the small menu: lists open over the page ---- */
var H=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var up=B.dataset.up||'',base=up+(door==='f'?'kisan/':'dukan/'),sheet=null,opener=null,wait=0,lists=function(go,bad){if(window.VANB)return go();var s=D.createElement('script');s.src=B.dataset.lists;s.onload=go;s.onerror=function(){s.remove();wait=0;if(bad)bad()};D.head.appendChild(s)};
function draw(k){var V=window.VANB,t=V.t,h='';
  if(k==='talks')h='<ol class="tl">'+V.talks.map(function(x){return'<li><a href="'+base+'lesson-'+x[0]+'.html"'+(kind==='talk'&&+id===x[0]?' aria-current="page"':'')+'><b class="no">'+(m.read.indexOf(x[0])>=0?'✓':x[0])+'</b><span class="tx"><b>'+H(x[1])+'</b><small>'+H(x[2])+'</small></span></a></li>'}).join('')+'</ol>';
  if(k==='khad'){var g='';h='<input type="search" class="sf" placeholder="'+t.findk+'" aria-label="'+t.findk+'" autocomplete="off">';V.khad.forEach(function(x,i){if(x[3]!==g){if(g)h+='</div></section>';g=x[3];h+='<section><p class="glabel">'+H(g)+'</p><div class="shelf">'}h+='<a class="product" data-i="'+i+'" href="'+base+'khad/'+x[0]+'.html"'+(kind==='khad'&&id===x[0]?' aria-current="page"':'')+'><span class="pic"><img src="'+up+'kisan/img/'+x[2]+'" alt="" loading="lazy"></span><span class="tx"><b>'+H(x[1])+'</b></span></a>'});h+='</div></section>'}
  if(k==='q')h='<input type="search" class="sf" placeholder="'+t.findq+'" aria-label="'+t.findq+'" autocomplete="off"><div class="qs">'+V.q.map(function(x,i){return'<details class="qa" data-i="'+i+'"'+(i>7?' hidden':'')+'><summary>'+H(x[2])+'<small>'+H(x[1])+'</small></summary><p>'+H(x[3])+' <a href="'+base+'khad/'+x[0]+'.html">'+t.page+'</a></p></details>'}).join('')+'</div><button type="button" class="linkb" data-all>'+t.more+'</button>';
  return h+'<p class="nof" hidden>'+t.none+' <a href="https://wa.me/'+t.van+'?text='+encodeURIComponent(t[k]+': ')+'" target="_blank" rel="noopener">'+t.ask+'</a></p>'}
function shutSheet(pop){if(!sheet)return;sheet.remove();sheet=null;R.classList.remove('sheeted');all('[data-sheet]').forEach(function(b){b.setAttribute('aria-expanded','false')});if(opener)opener.focus({preventScroll:true});if(!pop)history.back()}
/* the history step is added only when the list is on the screen, so Back always closes exactly 1 list */
function openSheet(k,b){if(sheet&&sheet.dataset.k===k)return shutSheet();if(wait)return;
  opener=b;wait=1;lists(function(){if(!wait)return;wait=0;if(sheet)sheet.remove();else history.pushState({sheet:1},'');var V=window.VANB;m=load();sheet=D.createElement('div');sheet.className='sheet';sheet.dataset.k=k;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label',V.t[k]);
    sheet.innerHTML='<div class="veil"></div><div class="pane"><div class="ph"><h2>'+(door==='f'&&V.t[k+'_f']||V.t[k])+'</h2><button type="button" class="x" aria-label="بند کریں">&times;</button></div><div class="pb">'+draw(k)+'</div></div>';B.appendChild(sheet);R.classList.add('sheeted');
    all('.thumb [data-sheet]').forEach(function(x){x.setAttribute('aria-expanded',String(x.dataset.sheet===k))});
    sheet.querySelector('.x').focus({preventScroll:true});
    sheet.addEventListener('click',function(e){var c=e.target;if(c.className==='veil'||c.className==='x')shutSheet();
      else if('all' in c.dataset){all('.qa',sheet).forEach(function(q){q.hidden=false});c.hidden=true}
      else{var a=c.closest('a');if(a){e.preventDefault();var u=a.href;if(a.target)window.open(u,'_blank','noopener');else if(u===location.href.split('#')[0])shutSheet();else location.replace(u)}}});
    var f=sheet.querySelector('.sf');if(f)f.addEventListener('input',function(){var q=norm(f.value),L=k==='khad'?V.khad:V.q,T=L.map(function(x){return norm(k==='khad'?x[1]+' '+x[4]:x[2]+' '+x[1]+' '+x[3]+' '+x[4])}),ok=q?best(T,q):null,n=0,all8=sheet.querySelector('[data-all]');
      all('[data-i]',sheet).forEach(function(e){var i=+e.dataset.i,s=ok?ok[i]:(k==='khad'||i<8);e.hidden=!s;if(s)n++});if(all8)all8.hidden=!!q;
      all('section',sheet).forEach(function(s){s.hidden=!s.querySelector('[data-i]:not([hidden])')});sheet.querySelector('.nof').hidden=n>0})},function(){location.href=b.href})}
D.addEventListener('click',function(e){var b=e.target.closest('[data-sheet]');if(b&&!b.closest('.sheet')){e.preventDefault();openSheet(b.dataset.sheet,b)}
  var h=e.target.closest('[data-homebar],[data-out]');if(h&&kind==='home'){e.preventDefault();if(R.classList.contains('in'))location.hash='shop';else scrollTo({top:0,behavior:'smooth'})}});
D.addEventListener('keydown',function(e){if(!sheet)return;if(e.key==='Escape')shutSheet();if(e.key==='Tab'){var f=all('a[href],button,input,summary',sheet).filter(function(x){return x.offsetParent}),i=f.indexOf(D.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
addEventListener('popstate',function(){wait=0;if(sheet)shutSheet(true)});

/* ---- the shop's own name: painted on the sign, carried on the strip of every dealer page, in the headings and under what he sends ---- */
var latin=function(s){return /[A-Za-z]/.test(s)&&!/[\u0600-\u06ff]/.test(s)},iso=function(s){return'\u2068'+s+'\u2069'};
function fit(){var b=one('.sname'),s=b&&b.querySelector('.nm');if(!s||!b.clientWidth)return;var max=parseFloat(getComputedStyle(b).getPropertyValue('--max'))||64,z=max;s.style.fontSize=z+'px';while(z>18&&s.scrollWidth>b.clientWidth-28){z-=2;s.style.fontSize=z+'px'}}
function paintName(x,ghost){var s=one('.sname .nm');if(!s)return;var b=one('.sname');if(!s.dataset.empty)s.dataset.empty=s.textContent;s.textContent=x||ghost||s.dataset.empty;b.classList.toggle('named',!!x);b.classList.toggle('ghost',!x&&!!ghost);s.classList.toggle('lat',latin(s.textContent));fit()}
function sign(){if(door!=='d')return;m=load();paintName(m.shop);
  all('[data-nm]').forEach(function(s){if(!s.dataset.empty)s.dataset.empty=s.textContent;s.textContent=m.shop||s.dataset.empty;s.classList.toggle('lat',latin(s.textContent));s.classList.toggle('long',s.textContent.length>20);s.parentNode.classList.toggle('named',!!m.shop)});
  all('[data-t]').forEach(function(s){if(s.dataset.empty===undefined)s.dataset.empty=s.textContent;s.textContent=m.shop?s.dataset.t.replace('{shop}',function(){return iso(m.shop)}):s.dataset.empty});if(window.VANS&&VANS.onsign)VANS.onsign()}
D.addEventListener('click',function(e){var b=e.target.closest('[data-name]');if(!b)return;var s=b.querySelector('span'),f=D.createElement('form'),i=D.createElement('input'),ok=D.createElement('button');f.className='nameform';i.value=m.shop;i.maxLength=40;i.placeholder=s.dataset.empty||'';i.setAttribute('aria-label',i.placeholder);ok.textContent='✓';ok.setAttribute('aria-label','OK');f.appendChild(i);f.appendChild(ok);b.hidden=true;b.parentNode.insertBefore(f,b);i.focus();
  var end=function(){if(!f.isConnected)return;keep('shop',i.value.replace(/\s+/g,' ').trim());f.remove();b.hidden=false;sign();all('form [name=shop]').forEach(function(j){j.value=m.shop;j.dispatchEvent(new Event('input',{bubbles:true}))})};
  f.addEventListener('submit',function(x){x.preventDefault();end()});i.addEventListener('blur',function(){setTimeout(end,150)})});
if(door==='d'){sign();addEventListener('resize',fit);if(D.fonts&&D.fonts.ready)D.fonts.ready.then(fit);D.addEventListener('click',function(e){var a=e.target.closest('a[href*="wa.me/"]');if(!a)return;if(!a.dataset.h)a.dataset.h=a.href;a.href=a.dataset.h+(m.shop?encodeURIComponent('\n'+m.shop):'')},true)}

/* clears everything this phone holds for the 2 corners */
D.addEventListener('click',function(e){if(!e.target.closest('[data-wipe]'))return;try{localStorage.removeItem(KEY);sessionStorage.removeItem('van-baat-d');sessionStorage.removeItem('van-lift');sessionStorage.removeItem('van-back');sessionStorage.removeItem('van-all');sessionStorage.removeItem('van-baat-f')}catch(x){}location.reload()});

/* ---- the dealer's shop (shop.js) uses the same memory and the same name ---- */
if(door==='d'&&kind==='home')window.VANS={keep:keep,load:load,all:all,one:one,sign:sign,onsign:null};

/* the farmer's field (khet.js) uses the same memory */
if(door==='f'&&(kind==='home'||kind==='crop')){
  var fpaint=function(){m=load();if(m.prov)R.dataset.prov=m.prov;else delete R.dataset.prov;var p=m.prov||'punjab';all('[data-prov-set]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.provSet===p))});var f=one('img[data-family]');if(f){var s=JSON.parse(f.dataset.family)[p];if(f.getAttribute('src')!==s)f.src=s}};
  window.VANS={keep:keep,load:load,all:all,one:one,paint:fpaint,ticks:function(){m=load();all('.lesson[data-n]').forEach(function(a){a.classList.toggle('done',m.read.indexOf(+a.dataset.n)>=0)})}};return}

/* inside pages: remember what was opened, and a talk as read when its last slide is reached */
if(kind==='talk'){keep('open',+id);
  var c=one('.count'),done=function(){var p=c.textContent.split('/');if(p.length===2)keep('pos',+p[0]>1&&+p[0]<+p[1]?id+':'+(+p[0]-1):'');if(p.length===2&&+p[0]===+p[1]&&m.read.indexOf(+id)<0)keep('read',+id)};
  /* the words of the slide on the screen, large, under the picture */
  var wd=function(){var n=c.textContent.split('/')[0].trim();all('[data-w]').forEach(function(s){s.hidden=s.dataset.w!==n})};wd();
  if(c)new MutationObserver(function(){done();wd()}).observe(c,{childList:true,characterData:true,subtree:true});return}
if(kind==='khad'){keep('seen',id);return}

/* the product window: the live flipbook, and any VAN page opened from it, stay under the shop's own bar */
if(kind==='book'){
  var flip=one('#flip'),back=one('[data-back]'),over=null;
  if(/^#page-\d+$/.test(m.book))flip.src=flip.getAttribute('src')+m.book;
  var watch=function(f,go){f.addEventListener('load',go);var n=setInterval(function(){if(!f.isConnected)clearInterval(n);else go()},60)};
  var label=function(){back.textContent=over?back.dataset.step:back.dataset.home};
  var shut=function(){if(over){over.remove();over=null;label();flip.focus()}};
  var openIn=function(u){shut();over=D.createElement('iframe');over.className='over';over.title='VAN';over.src=u;
    var o=over;watch(o,function(){try{var x=o.contentDocument;if(!x||!x.body||x.URL==='about:blank'||x.getElementById('inshop'))return;var s=x.createElement('style');s.id='inshop';s.textContent='body>.nav,body>header,body>footer,.tabbar,.site{display:none!important}';x.head.appendChild(s)}catch(e){}});flip.parentNode.appendChild(over);history.pushState({over:1},'');label()};
  addEventListener('popstate',function(e){if(over&&!(e.state&&e.state.over))shut()});
  back.addEventListener('click',function(){if(over)history.back();else location.href='./'});
  var save=function(){try{var h=flip.contentWindow.location.hash;if(h)keep('book',h)}catch(e){}};
  addEventListener('pagehide',save);D.addEventListener('visibilitychange',function(){if(D.hidden)save()});
  var fit=function(){var d;try{d=flip.contentDocument}catch(e){}
    if(!d||!d.getElementById||!d.getElementById('stage')||d.getElementById('inshop'))return;
    var s=d.createElement('style');s.id='inshop';s.textContent='.site,#menu a[href="/index.html"]{display:none!important}';d.head.appendChild(s);
    d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var u=new URL(a.href);
      if(/(^|\.)van\.com\.pk$/.test(u.hostname)&&!a.hasAttribute('download')&&a.dataset.p===undefined){e.preventDefault();openIn(u.pathname+u.search+u.hash)}},true)};
  /* do not wait for the last picture: on a slow line the book can be used long before its load event */
  watch(flip,fit);label();return}

/* the front page of each door */
var talks=all('.lesson[data-n]'),items=all('[data-item]'),parts=all('.part[data-part]');
var S={tab:door==='f'?'crop':'prod',crop:m.crop,topic:'',prod:'',q:''};
function paint(){
  if(m.prov)R.dataset.prov=m.prov;else delete R.dataset.prov;
  var p=m.prov||'punjab';
  all('[data-prov-set]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.provSet===p))});
  var f=one('img[data-family]');if(f){var src=JSON.parse(f.dataset.family)[p];if(f.getAttribute('src')!==src)f.src=src}
  talks.forEach(function(a){a.classList.toggle('done',m.read.indexOf(+a.dataset.n)>=0)});
  var box=one('.cont');if(!box)return;var pick,word='start';
  if(door==='f'){
    var list=talks.map(function(a){return +a.dataset.n}).sort(function(a,b){return a-b}),un=list.filter(function(n){return m.read.indexOf(n)<0}),n;
    if(m.open&&un.indexOf(m.open)>=0){n=m.open;word='goon'}else if(!un.length){n=1;word='again'}else{n=un[0];if(m.read.length)word='next'}
    pick=talks.filter(function(a){return +a.dataset.n===n})[0];
  }else{pick=all('.product').filter(function(a){return a.dataset.id===(m.seen||'potash')})[0];if(m.seen)word='goon'}
  if(!pick)return;
  box.href=pick.getAttribute('href');one('.cont .pic img').src=pick.querySelector('img').getAttribute('src');
  one('.cont b').textContent=pick.querySelector('b').textContent;one('.cont small').textContent=box.dataset[word];
}
items.forEach(function(e){e._t=norm(e.textContent+' '+(e.dataset.words||''))});
function sift(){
  all('[data-tab]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.tab===S.tab))});
  all('[data-chips]').forEach(function(b){b.hidden=b.dataset.chips!==S.tab});
  all('[data-set]').forEach(function(b){var a=b.dataset.set.split(':');b.setAttribute('aria-pressed',String(S[a[0]]===a[1]))});
  var q=S.tab==='q'?norm(S.q):'',shown=0,cand=q?items.filter(function(e){return e.dataset.item!=='chat'}):[],fit=q?best(cand.map(function(e){return e._t}),q):[],has=function(e){return fit[cand.indexOf(e)]};
  try{sessionStorage.setItem('van-baat-'+door,JSON.stringify(S))}catch(x){}
  items.forEach(function(e){var d=e.dataset,ok=true;
    if(d.item==='ask')ok=S.tab==='q'&&(!q||has(e));
    else if(S.tab==='q')ok=!!q&&d.item!=='chat'&&has(e);
    else if(S.tab==='crop'&&S.crop)ok=d.item==='talk'&&(!d.crop||d.crop===S.crop);
    else if(S.tab==='topic'&&S.topic)ok=d.item==='talk'?d.topic===S.topic:S.topic==='fert';
    else if(S.tab==='prod'&&S.prod)ok=d.item==='talk'?(' '+d.prods+' ').indexOf(' '+S.prod+' ')>=0:d.id===S.prod;
    if(d.item==='chat'&&ok&&!(S.tab==='prod'&&S.prod))ok=d.main==='1';
    e.hidden=!ok;if(ok)shown++});
  /* the reader's own crop comes first */
  all('.row').forEach(function(r){var a=all('.lesson',r).sort(function(x,y){var c=S.tab==='crop'&&S.crop?(y.dataset.crop===S.crop)-(x.dataset.crop===S.crop):0;return c||x.dataset.n-y.dataset.n});a.forEach(function(x){r.appendChild(x)})});
  all('[data-group]').forEach(function(g){g.hidden=!g.querySelector('[data-item]:not([hidden])')});
  parts.forEach(function(p){p.hidden=!p.querySelector('[data-item]:not([hidden])')});
  one('.none').hidden=shown>0;
}
D.addEventListener('click',function(e){var b=e.target.closest('button,a');if(!b)return;var d=b.dataset;
  if(d.provSet){keep('prov',d.provSet);m.prov=d.provSet;paint()}
  else if(d.tab){S.tab=d.tab;sift();if(S.tab==='q')one('#find').focus({preventScroll:true})}
  else if(d.set){var a=d.set.split(':');S[a[0]]=a[1];if(a[0]==='crop'){keep('crop',a[1])}sift()}
  else if(d.jump){S.tab=d.jump;S.q='';S.prod='';S.topic='';one('#find').value='';sift()}});
one('#find').addEventListener('input',function(e){S.q=e.target.value;sift()});
/* coming back to this page keeps the tab and the words he had typed */
try{var nv=performance.getEntriesByType('navigation')[0];if(nv&&nv.type!=='navigate'){var os=JSON.parse(sessionStorage.getItem('van-baat-'+door));if(os)for(var ok1 in S)if(typeof os[ok1]==='string')S[ok1]=os[ok1];one('#find').value=S.q}}catch(e){}
paint();sift();
addEventListener('pageshow',function(e){if(!e.persisted)return;if(window.VANS&&VANS.refresh){VANS.refresh();paint()}else location.reload()});
})();
