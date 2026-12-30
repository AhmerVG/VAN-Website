/* The personal part. Everything is kept on the reader's own phone (localStorage) and is sent nowhere. */
(function(){'use strict';
var D=document,R=D.documentElement,B=D.body,KEY='van-baat',door=B.dataset.door,kind=B.dataset.kind,id=B.dataset.id;
function load(){var m={prov:'',crop:'',read:[],open:0,seen:'',book:''};
  try{var o=JSON.parse(localStorage.getItem(KEY));if(o)for(var k in m)if(typeof o[k]===typeof m[k]&&Array.isArray(o[k])===Array.isArray(m[k]))m[k]=o[k]}catch(e){}
  if(!/^(punjab|sindh|kpk|balochistan)$/.test(m.prov))m.prov='';return m}
var m=load();
/* a shop or farmer page opened inside the product window takes the full screen again */
try{if(parent!==window&&parent.document.body.dataset.kind==='book'){parent.location.href=location.href;return}}catch(e){}
/* reads again before writing, so 2 open pages never wipe each other's memory */
function keep(k,v){m=load();if(k==='read'){if(m.read.indexOf(v)<0)m.read.push(v)}else m[k]=v;try{localStorage.setItem(KEY,JSON.stringify(m))}catch(e){}}
function all(s,r){return [].slice.call((r||D).querySelectorAll(s))}
function one(s){return D.querySelector(s)}

/* inside pages: remember what was opened, and a talk as read when its last slide is reached */
if(kind==='talk'){keep('open',+id);
  var c=one('.count'),done=function(){var p=c.textContent.split('/');if(p.length===2&&+p[0]===+p[1]&&m.read.indexOf(+id)<0)keep('read',+id)};
  if(c)new MutationObserver(done).observe(c,{childList:true,characterData:true,subtree:true});return}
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
    if(m.open&&un.indexOf(m.open)>=0){n=m.open;word='goon'}else if(!un.length){n=1;word='again'}else{n=un[0];if(m.read.length)word='goon'}
    pick=talks.filter(function(a){return +a.dataset.n===n})[0];
  }else{pick=all('.product').filter(function(a){return a.dataset.id===(m.seen||'potash')})[0];if(m.seen)word='goon'}
  if(!pick)return;
  box.href=pick.getAttribute('href');one('.cont .pic img').src=pick.querySelector('img').getAttribute('src');
  one('.cont b').textContent=pick.querySelector('b').textContent;one('.cont small').textContent=box.dataset[word];
}
var norm=function(t){return t.toLowerCase().replace(/[\u0610-\u061a\u064b-\u065f\u0670]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/ۃ|ة/g,'ہ').replace(/\s+/g,' ').trim()};
items.forEach(function(e){e._t=norm(e.textContent+' '+(e.dataset.words||''))});
function has(e,q){return q.split(' ').every(function(w){return e._t.indexOf(w)>=0})}
function sift(){
  all('[data-tab]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.tab===S.tab))});
  all('[data-chips]').forEach(function(b){b.hidden=b.dataset.chips!==S.tab});
  all('[data-set]').forEach(function(b){var a=b.dataset.set.split(':');b.setAttribute('aria-pressed',String(S[a[0]]===a[1]))});
  var q=S.tab==='q'?norm(S.q):'',shown=0;
  items.forEach(function(e){var d=e.dataset,ok=true;
    if(d.item==='ask')ok=S.tab==='q'&&(!q||has(e,q));
    else if(S.tab==='q')ok=!!q&&d.item!=='chat'&&has(e,q);
    else if(S.tab==='crop'&&S.crop)ok=d.item!=='talk'||!d.crop||d.crop===S.crop;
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
  else if(d.jump){S.tab=d.jump;S.q='';S.prod='';S.topic='';one('#find').value='';sift()}
  else if('wipe' in d){try{localStorage.removeItem(KEY)}catch(x){}location.reload()}});
one('#find').addEventListener('input',function(e){S.q=e.target.value;sift()});
paint();sift();
addEventListener('pageshow',function(e){if(e.persisted)location.reload()});
})();
