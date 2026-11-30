/* Portfólio — lógica principal e easter egg. Lê os dados de data.js (window.PORTFOLIO). */
(function(){
'use strict';
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const lerp=(a,b,t)=>a+(b-a)*t;
const clone=o=>JSON.parse(JSON.stringify(o));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>{u=String(u||'').trim();return /^(https?:|mailto:|\/|#)/i.test(u)?u:'#'};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover)').matches;

if(!window.PORTFOLIO){
  document.body.classList.remove('loading');
  document.body.innerHTML='<p style="padding:4rem;font:1rem sans-serif;color:#fff">data.js não foi encontrado. Deixe o data.js na mesma pasta do index.html.</p>';
  return;
}

/* ===== dados (data.js + rascunho do editor) ===== */
const EDIT=/[?&]edit(=|&|$)/.test(location.search);
const KEY='portfolio-draft-v1';
const DEFAULT=clone(window.PORTFOLIO);
let DATA=clone(DEFAULT);
if(EDIT){ try{const d=localStorage.getItem(KEY); if(d) DATA=Object.assign(clone(DEFAULT),JSON.parse(d));}catch(e){} }
const saveDraft=()=>{ try{localStorage.setItem(KEY,JSON.stringify(DATA)); return true}catch(e){return false} };

/* ===== split de letras ===== */
function split(){
  $$('[data-split]:not([data-done])').forEach(el=>{
    el.dataset.done=1;
    const txt=el.textContent; el.textContent=''; el.setAttribute('aria-label',txt);
    [...txt].forEach((c,i)=>{
      const s=document.createElement('span');
      if(c===' '){s.className='sp';}else{s.className='ch';s.textContent=c;s.style.setProperty('--i',i);}
      s.setAttribute('aria-hidden','true');
      if(el.dataset.d) s.style.setProperty('--d',el.dataset.d+'ms');
      el.appendChild(s);
    });
  });
}

/* ===== render ===== */
let words=[], parallax=[], lastUptoReset=()=>{};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});

function render(){
  const p=DATA.profile||{}, first=p.first||'', last=p.last||'';
  const full=`${first} ${last}`.trim(), yr=new Date().getFullYear();
  document.title=`${full} — ${p.role||'Portfólio'}`;
  {const ini=((first[0]||'')+(last[0]||'')).toUpperCase(); $('#logo').innerHTML=ini?esc(ini)+'<span class="dot">.</span>':'•'; $('#logo').setAttribute('aria-label',(full||'Início')+' — topo');}
  $('#ldTag').innerHTML=`${esc(full)}<br>Portfólio — ${yr}`;
  $('#ftL').textContent=`© ${yr} ${full}`;
  $('#h1').innerHTML=`<span class="line"><span data-split>${esc(first)}</span></span><span class="line out"><span data-split data-d="250">${esc(last)}</span></span>`;
  $('#roleBox').innerHTML=`<b>${esc(p.role)}</b><br>${esc(p.tagline)}`+(p.resumePdf?`<br><a class="cv" href="${esc(safeUrl(p.resumePdf))}" download data-cursor>↓ Currículo (PDF)</a>`:'');

  $('#bigtext').innerHTML=String(p.about||'').split('**').map((seg,i)=>
    seg.split(/(\s+)/).map(t=>(t===''||/^\s+$/.test(t))?t:`<span class="w${i%2?' hl':''}">${esc(t)}</span>`).join('')).join('');
  $('#facts').innerHTML=(DATA.facts||[]).map((f,i)=>`<div class="fact rv" style="--d:${i*100}ms"><small>${esc(f.label)}</small><b>${esc(f.value)}</b></div>`).join('');

  const ph=String(p.photo||'').trim(), fig=$('#photo'), img=$('#photoImg'), grid=$('#aboutGrid');
  fig.style.setProperty('--pos',p.photoPosition||'50% 20%');
  img.alt=ph?`Foto de ${full}`:'';
  if(ph){
    fig.hidden=false; grid.classList.add('has-photo');
    img.onload=()=>fig.classList.remove('broken');
    img.onerror=()=>{
      console.warn('[portfólio] não consegui carregar a foto:',ph);
      if(EDIT){ fig.classList.add('broken'); fig.dataset.msg='Foto não encontrada:\n'+ph; }
      else { fig.hidden=true; grid.classList.remove('has-photo'); }
    };
    if(img.getAttribute('src')!==ph){ fig.classList.remove('broken'); img.src=ph; }
  } else { fig.hidden=true; grid.classList.remove('has-photo'); }

  let mq=(DATA.marquee&&DATA.marquee.length)?DATA.marquee.slice():['•'];
  while(mq.length<6) mq=mq.concat(mq);
  $('#marq').innerHTML=[0,1,2,3].flatMap(()=>mq).map(t=>`<span>${esc(t)}</span>`).join('');

  const hls=(DATA.highlights||[]).filter(h=>h&&h.title);
  $('#destaque').hidden=!hls.length;
  $('#hl').innerHTML=hls.map(h=>{const im=String(h.image||'').trim(); const pl=h.place?`<div class="hl-place">${esc(h.place)}${h.placeLabel?`<small>${esc(h.placeLabel)}</small>`:''}</div>`:'';
    return `<article class="hl-card rv${im?' has-img':''}">
    ${im?`<figure class="hl-img" style="--ipos:${esc(h.imagePosition||'50% 40%')}"><img src="${esc(/^\s*(javascript|vbscript|data):/i.test(im)?'':im)}" alt="${esc(h.imageAlt||h.title)}" loading="lazy" decoding="async" onerror="var c=this.closest('.hl-card');c.classList.remove('has-img');this.parentNode.remove()"></figure>`:''}
    ${(!im&&pl)?pl:''}
    <div class="hl-body">${im?pl:''}${h.label?`<div class="hl-kick">${esc(h.label)}</div>`:''}<h3>${esc(h.title)}</h3>${h.sub?`<div class="hl-sub">${esc(h.sub)}</div>`:''}
      ${h.text?`<p>${esc(h.text)}</p>`:''}
      ${(h.tags&&h.tags.length)?`<div class="hl-tags">${h.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>`:''}
      ${h.link?`<a class="hl-link" href="${esc(safeUrl(h.link))}" target="_blank" rel="noopener" data-cursor>${esc(h.linkLabel||'Saiba mais')} <b>→</b></a>${h.source?`<span class="hl-src">Fonte: ${esc(h.source)}</span>`:''}`:''}
    </div></article>`}).join('');

  const gh=String(p.github||'').replace(/\/+$/,''), handle=gh.split('/').pop();
  $('#track').innerHTML=(DATA.projects||[]).map((pr,i)=>{
    const tag=pr.link?'a':'div', attrs=pr.link?` href="${esc(safeUrl(pr.link))}" target="_blank" rel="noopener"`:'';
    const im=String(pr.image||'').trim();
    const fig=im?`<figure class="cimg" style="--ipos:${esc(pr.imagePosition||'50% 0%')}"><img src="${esc(im)}" alt="Captura de tela de ${esc(pr.title)}" decoding="async" onerror="var c=this.closest('.card');c.classList.remove('has-img');this.closest('.cimg').remove()"></figure>`:'';
    return `<${tag} class="card${im?' has-img':''}"${attrs} data-tilt data-cursor>
      ${fig}<div class="num">${String(i+1).padStart(2,'0')}</div>
      <div class="top">${pr.badge?`<span class="tag store">${esc(pr.badge)}</span>`:''}${(pr.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>
      <div class="txt"><h3>${esc(pr.title)}</h3><p>${esc(pr.desc)}</p>${pr.link?`<span class="go">${esc(pr.linkLabel||'Ver projeto')} <b>→</b></span>`:''}</div>
    </${tag}>`}).join('')+(gh?`
    <a class="card end-card" href="${esc(safeUrl(gh))}" target="_blank" rel="noopener" data-cursor>
      <h3>Tem mais<br>no GitHub</h3><span class="go">${esc(handle?'@'+handle:'GitHub')} <b>→</b></span>
    </a>`:'');

  $('#stackgrid').innerHTML=(DATA.stack||[]).map((s,i)=>`<span class="chip rv" style="--d:${Math.min(i,12)*40}ms">${esc(s)}</span>`).join('');
  const tlRows=a=>(a||[]).map(t=>`
    <div class="row rv"><div class="yr">${esc(t.yr)}</div><h4>${esc(t.title)}</h4><div class="where">${esc(t.where)}</div>
    <div class="more"><div>${esc(t.more)}</div></div></div>`).join('');
  $('#tl').innerHTML=tlRows(DATA.timeline);
  $('#academicBox').hidden=!(DATA.academic&&DATA.academic.length);
  $('#tla').innerHTML=tlRows(DATA.academic);

  $('#mail').href='mailto:'+(p.email||'');
  const av=String(p.availability||'').trim(); $('#avail').hidden=!av; $('#availTxt').textContent=av;
  $('#socials').innerHTML=[p.linkedin&&['LinkedIn',p.linkedin],p.github&&['GitHub',p.github],p.resumePdf&&['Currículo PDF',p.resumePdf],p.email&&[p.email,'mailto:'+p.email]]
    .filter(Boolean).map(([l,h])=>`<a href="${esc(safeUrl(h))}"${/^http/i.test(h)?' target="_blank" rel="noopener"':''}>${esc(l)}</a>`).join('');

  split();
  words=$$('#bigtext .w'); parallax=$$('[data-speed]'); lastUptoReset();
  $$('.rv:not(.in),[data-observe]:not(.in)').forEach(el=>io.observe(el));
  sizeHS(); fitBadge(); tick();
}

/* selo giratório: ajusta o espaçamento pra fechar o círculo */
function fitBadge(){
  const base=String((DATA.profile||{}).badge||'Disponível').trim()||'Disponível';
  let t=base+' · '; while(t.length<26) t+=base+' · ';
  const tp=$('#badgeText'); tp.textContent=t; tp.setAttribute('letter-spacing','0');
  try{ const len=tp.getComputedTextLength(); tp.setAttribute('letter-spacing',Math.max(0,(292-len)/[...t].length).toFixed(2)); }catch(e){}
}

/* ===== scroll horizontal ===== */
const hs=$('#projetos'), track=$('#track'), bar=$('#hsbar');
let dist=0;
function sizeHS(){
  const mq=$('#marq'); if(mq) mq.dataset.w='';
  if(innerWidth<900){hs.style.height='auto';dist=0;track.style.transform='';return}
  dist=Math.max(0,track.scrollWidth-innerWidth);
  hs.style.height=(dist+innerHeight)+'px';
}
addEventListener('resize',()=>{sizeHS();fitBadge()});

/* ===== relógio ===== */
function tick(){
  const p=DATA.profile||{}; let t;
  try{ t=new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:p.timezone||'America/Maceio'}).format(new Date()); }
  catch(e){ t=new Date().toLocaleTimeString('pt-BR'); }
  $('#clock').textContent=(p.clockLabel||'')+' '+t;
  $('#clock2').textContent=(p.location?p.location+' · ':'')+t;
}
setInterval(tick,1000);

/* ===== loader ===== */
(function(){
  const el=$('#count'); const t0=performance.now(), dur=reduce?10:1700;
  (function step(now){
    const p=Math.min(1,(now-t0)/dur); el.textContent=Math.round((1-Math.pow(1-p,3))*100);
    if(p<1) requestAnimationFrame(step);
    else setTimeout(()=>{document.body.classList.remove('loading');document.body.classList.add('ready')},250);
  })(t0);
})();

/* ===== cursor, tilt, magnético (delegados, funcionam após re-render) ===== */
const m={x:innerWidth/2,y:innerHeight/2}, c={x:m.x,y:m.y}, g={x:m.x,y:m.y};
const curEl=$('#cur'), dotEl=$('#dot');
let tiltEl=null, magEl=null;
const reset=el=>{el.style.transform=''};
addEventListener('pointermove',e=>{
  m.x=e.clientX;m.y=e.clientY;dotEl.style.transform=`translate(${m.x}px,${m.y}px)`;
  if(!fine||reduce||!e.target.closest) return;
  const card=e.target.closest('[data-tilt]');
  if(tiltEl&&tiltEl!==card) reset(tiltEl);
  tiltEl=card;
  if(card){
    const r=card.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    card.style.transform=`perspective(900px) rotateY(${(x-.5)*8}deg) rotateX(${(.5-y)*8}deg)`;
    card.style.setProperty('--mx',x*100+'%');card.style.setProperty('--my',y*100+'%');
  }
  const mag=e.target.closest('[data-magnetic]');
  if(magEl&&magEl!==mag) reset(magEl);
  magEl=mag;
  if(mag){ const r=mag.getBoundingClientRect(); mag.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.35}px,${(e.clientY-r.top-r.height/2)*.35}px)`; }
});
document.addEventListener('pointerover',e=>{ if(e.target.closest&&e.target.closest('a,button,[data-cursor]')) curEl.classList.add('big'); });
document.addEventListener('pointerout',e=>{ if(!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('a,button,[data-cursor]'))) curEl.classList.remove('big'); });

/* ===== loop principal ===== */
const nav=$('#nav'), prog=$('#prog'), glow=$('#glow'), marqEl=$('#marq'), about=$('#sobre');
let lastY=scrollY, vel=0, mx=0, acc=0, navHidden=false, lastUpto=-1;
lastUptoReset=()=>{lastUpto=-1};
(function loop(){
  const y=scrollY, dy=y-lastY; vel=lerp(vel,dy,.12);

  /* 1) leituras de layout (todas juntas, antes de escrever) */
  if(!marqEl.dataset.w) marqEl.dataset.w=marqEl.scrollWidth/4;
  const mw=+marqEl.dataset.w;
  const hr=dist?hs.getBoundingClientRect():null;
  const ar=about.getBoundingClientRect();

  /* 2) barra do topo: fica sempre visível (não esconde ao rolar) */
  if(dy!==0){ if((dy>0)!==(acc>0)) acc=0; acc+=dy; }
  let hide=navHidden;
  hide=false; /* barra do topo sempre visível */
  if(hide!==navHidden){ navHidden=hide; nav.classList.toggle('hide',hide); }

  /* 3) escritas */
  c.x=lerp(c.x,m.x,.18); c.y=lerp(c.y,m.y,.18); curEl.style.transform=`translate(${c.x}px,${c.y}px)`;
  g.x=lerp(g.x,m.x,.05); g.y=lerp(g.y,m.y,.05); glow.style.transform=`translate(${g.x}px,${g.y}px)`;
  prog.style.transform=`scaleX(${y/(document.documentElement.scrollHeight-innerHeight||1)})`;

  /* faixa: sempre rolando sozinha; o scroll da página só dá um empurrão extra */
  mx-=(reduce?1:2.4)+Math.abs(vel)*.6;
  if(mw>0&&-mx>=mw) mx+=mw;
  marqEl.style.transform=`translate3d(${mx}px,0,0)`;
  if(!reduce) parallax.forEach(el=>el.style.transform=`translate3d(0,${y*parseFloat(el.dataset.speed)*-1}px,0)`);

  if(hr){
    const p=Math.min(1,Math.max(0,-hr.top/(hs.offsetHeight-innerHeight||1)));
    track.style.transform=`translate3d(${-p*dist}px,0,0)`; bar.style.transform=`scaleX(${p})`;
  }

  const ap=Math.min(1,Math.max(0,(innerHeight*.85-ar.top)/(innerHeight*.9)));
  const upto=reduce?words.length:Math.floor(ap*1.15*words.length);
  if(upto!==lastUpto){ lastUpto=upto; for(let i=0;i<words.length;i++) words[i].classList.toggle('on',i<upto); }

  lastY=y; requestAnimationFrame(loop);
})();

/* âncoras suaves */
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const t=$(a.getAttribute('href')); if(!t)return; e.preventDefault();
  const top=a.getAttribute('href')==='#top'?0:t.getBoundingClientRect().top+scrollY;
  scrollTo({top,behavior:reduce?'auto':'smooth'});
}));

render();
document.fonts&&document.fonts.ready.then(()=>{sizeHS();fitBadge()});
addEventListener('load',()=>{sizeHS();fitBadge()});

/* editor: só carrega com ?edit e se o editor.js existir (não suba esse arquivo no deploy) */
if(EDIT){
  window.__PF={data:()=>DATA,setData:d=>{DATA=d},render,saveDraft,DEFAULT,KEY,clone,esc,$,$$};
  const s=document.createElement('script'); s.src='editor.js'; document.head.appendChild(s);
}
})();

/* ===== EASTER EGG: terminal hacker + snake (apague este bloco inteiro pra remover) ===== */
(function(){
'use strict';
const KONAMI=['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOUCH=matchMedia('(hover:none)').matches, STEP=TOUCH?4:2;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let root,out,game,cv,cvs,ctx,form,input,chips,scTxt;
let isOpen=false,mode='term',busy=false,skip=false,booted=false,rewarded=false,reward=false,prevFocus=null,inerted=[],mx=0;
const hist=[]; let hpos=0;
const data=()=>window.PORTFOLIO||{};
const prof=()=>data().profile||{};
const safe=u=>/^(https?:|mailto:)/i.test(String(u||''))?u:'#';
const FONT='VT323,"Courier New",monospace';

/* ---------- estilo (injetado só quando o egg é aberto) ---------- */
function injectCss(){
  if(document.getElementById('egg-css')) return;
  const l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=VT323&display=swap'; document.head.appendChild(l);
  const s=document.createElement('style'); s.id='egg-css'; s.textContent=`
html.egg-open{overflow:hidden}
#egg{position:fixed;inset:0;z-index:200;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 42%,#052112 0%,#020a05 55%,#010503 100%);color:#3dff75;
  font-family:${FONT};font-size:clamp(20px,2.6vw,28px);line-height:1.12;text-shadow:0 0 6px rgba(61,255,117,.55)}
#egg.on{display:flex;animation:eggIn .45s steps(7)}
#egg [hidden]{display:none!important}
#egg,#egg *{cursor:auto!important;box-sizing:border-box}
#egg button,#egg a{cursor:pointer!important}
@keyframes eggIn{from{opacity:0;filter:brightness(4) blur(2px)}to{opacity:1;filter:none}}
@keyframes eggFlick{0%,100%{opacity:1}47%{opacity:.96}50%{opacity:.9}53%{opacity:.97}}
#egg .eg-scr{position:relative;display:flex;flex-direction:column;gap:.5rem;width:min(980px,100vw);height:min(660px,100dvh);padding:1rem 1.3rem;overflow:hidden;
  border:0;border-radius:0;background:none;
  box-shadow:none;animation:eggFlick 6s infinite}
@media(max-width:720px){#egg .eg-scr{width:100vw;height:100dvh;border:0;border-radius:0;padding:.8rem .9rem}}
#egg .eg-scan{position:absolute;inset:0;pointer-events:none;z-index:3;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0,rgba(0,0,0,.28) 1px,transparent 1px,transparent 3px)}
#egg .eg-bar{display:flex;justify-content:space-between;align-items:center;gap:1rem;color:rgba(61,255,117,.65);border:0;padding-bottom:.4rem;font-size:.85em}
#egg .eg-x,#egg .eg-chip{white-space:nowrap;font:inherit;color:inherit;background:none;border:0;border-radius:0;outline:0;padding:.05em .3em;text-shadow:inherit}
#egg .eg-chips .eg-chip::before{content:'[ '}
#egg .eg-chips .eg-chip::after{content:' ]'}
#egg .eg-x:hover,#egg .eg-chip:hover,#egg .eg-x:focus-visible,#egg .eg-chip:focus-visible{background:#3dff75;color:#010503;text-shadow:none;outline:none}
#egg .eg-out{flex:1;min-height:0;overflow-y:auto;white-space:pre-wrap;word-break:break-word;scrollbar-width:none;-ms-overflow-style:none}
#egg .eg-out::-webkit-scrollbar{display:none}
#egg .eg-out a{color:#b6ffca;text-decoration:underline}
#egg .eg-out .eg-cmd{color:#b6ffca}
#egg .eg-row{display:flex;gap:.6rem;align-items:center}
#egg .eg-ps{color:#b6ffca;white-space:nowrap}
#egg input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:#3dff75;font:inherit;text-shadow:inherit;caret-color:#3dff75;padding:0}
#egg .eg-chips{display:flex;gap:.5rem;flex-wrap:wrap}
#egg .eg-game{flex:1;min-height:0;display:flex;flex-direction:column;gap:.4rem}
#egg .eg-hud{display:flex;justify-content:space-between;align-items:center;gap:1rem;color:#b6ffca}
#egg .eg-cv{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
#egg .eg-game,#egg .eg-cv,#egg canvas{touch-action:none}
#egg canvas{display:block;touch-action:none;max-width:100%;max-height:100%}
#egg .eg-sc{white-space:nowrap}
@media(hover:none){
  #egg .eg-kbd{display:none}
  #egg{text-shadow:0 0 3px rgba(61,255,117,.5);overscroll-behavior:contain}
  #egg.on{animation:none}
  #egg{background:radial-gradient(ellipse at 50% 42%,#052112 0%,#020a05 70%)}
  #egg .eg-scr{animation:none;box-shadow:none;background:none}
  #egg .eg-out{-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
  #egg button{touch-action:manipulation}
}
@media(max-width:720px){#egg .eg-hm{display:none}}
@media(prefers-reduced-motion:reduce){#egg.on,#egg .eg-scr{animation:none}}
`;
  document.head.appendChild(s);
}

/* ---------- montagem ---------- */
function build(){
  if(root) return; injectCss();
  root=document.createElement('div'); root.id='egg'; root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true'); root.setAttribute('aria-label','Terminal escondido');
  root.innerHTML=`<div class="eg-scr">
    <div class="eg-bar"><span>MG-TERM v1.0<span class="eg-hm"> — sessão: visitante</span></span><button type="button" class="eg-x" data-k="exit" aria-label="Fechar terminal"><span class="eg-kbd">[ESC] </span>sair</button></div>
    <div class="eg-out" aria-live="polite"></div>
    <div class="eg-game" hidden><div class="eg-hud"><span class="eg-sc"></span><button type="button" class="eg-chip" data-k="back" aria-label="Voltar ao terminal"><span class="eg-kbd">[ESC] </span>terminal</button></div><div class="eg-cv"><canvas></canvas></div></div>
    <form class="eg-row" autocomplete="off"><label class="eg-ps" for="egg-in">visitante@mayck:~$</label><input id="egg-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Terminal"></form>
    <div class="eg-chips"><button type="button" class="eg-chip" data-k="help">help</button><button type="button" class="eg-chip" data-k="projetos">projetos</button><button type="button" class="eg-chip" data-k="snake">snake</button><button type="button" class="eg-chip" data-k="matrix">matrix</button><button type="button" class="eg-chip" data-k="clear">clear</button></div>
    <div class="eg-scan"></div></div>`;
  document.body.appendChild(root);
  out=root.querySelector('.eg-out'); game=root.querySelector('.eg-game'); cv=root.querySelector('.eg-cv'); cvs=root.querySelector('canvas');
  ctx=cvs.getContext('2d'); form=root.querySelector('.eg-row'); input=root.querySelector('input'); chips=root.querySelector('.eg-chips'); scTxt=root.querySelector('.eg-sc');
  form.addEventListener('submit',e=>{e.preventDefault(); const v=input.value; input.value=''; if(busy) return; if(v.trim()){hist.push(v);hpos=hist.length;} run(v);});
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowUp'){e.preventDefault(); if(hpos>0){hpos--;input.value=hist[hpos]||'';}}
    else if(e.key==='ArrowDown'){e.preventDefault(); if(hpos<hist.length-1){hpos++;input.value=hist[hpos];}else{hpos=hist.length;input.value='';}}
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-k]');
    if(b){ const k=b.dataset.k; if(k==='exit') return closeEgg(); if(k==='back') return toTerm(); if(!busy&&mode==='term') run(k); return; }
    if(mode==='term'&&e.target.closest('.eg-out')&&!String(getSelection())) input.focus();
  });
  root.addEventListener('pointerdown',()=>{ if(busy&&mode==='term') skip=true; },{passive:true});
  bindViewport();
  bindGame();
}

/* ---------- saída de texto ---------- */
async function line(c,o={}){
  if(!isOpen) return;
  const speed=o.speed==null?(reduce?0:12):o.speed;
  const d=document.createElement('div'); if(o.cls) d.className=o.cls; out.appendChild(d);
  if(c&&typeof c==='object'){
    const a=document.createElement('a'); a.href=safe(c.href); a.textContent=c.text;
    if(/^https?:/i.test(a.href)){a.target='_blank';a.rel='noopener';}
    d.append(c.pre||'',a,c.post||'');
  } else {
    const s=String(c);
    if(speed&&!skip&&!reduce&&s.length){
      for(let i=0;i<s.length;i++){
        if(!isOpen) return;
        if(skip){d.textContent=s;break;}
        d.textContent=s.slice(0,i+1);
        if(i%STEP===STEP-1) await sleep(speed);
      }
    } else d.textContent=s;
  }
  out.scrollTop=out.scrollHeight;
}
const say=async(arr,sp=5)=>{for(const l of arr){ if(!isOpen) return; await line(l,{speed:sp}); }};

/* ---------- comandos ---------- */
const CMDS={
  help:()=>say(['comandos:','  help       esta lista','  whoami     quem é o dono deste terminal','  ls         lista os arquivos (tente ls -a)','  projetos   lista os projetos','  stack      tecnologias que eu uso','  contato    como falar comigo','  snake      jogar snake','  matrix     chuva de código','  hack       invadir o mainframe','  clear      limpa a tela','  exit       volta pro site']),
  whoami:()=>{const p=prof();return say([`${p.first||''} ${p.last||''} — ${p.role||''}`.trim(),`base: ${p.location||'?'}`,'status: rodando em modo visitante']);},
  ls:a=>say([/-a/.test(a.join(' '))?'.  ..  .segredo  snake.exe  matrix.exe  projetos/  stack.txt  contato.txt':'snake.exe  matrix.exe  projetos/  stack.txt  contato.txt']),
  cat:a=>{const f=(a[0]||'').toLowerCase(); if(!f) return say(['uso: cat <arquivo>']); if(f==='stack.txt') return CMDS.stack(); if(f==='contato.txt') return CMDS.contato(); if(f==='.segredo') return say(['faça 10 pontos no snake e o terminal te dá um presente.']); return say([`cat: ${a[0]}: arquivo não encontrado`]);},
  projetos:async()=>{
    const ps=data().projects||[]; if(!ps.length) return say(['(nenhum projeto)']);
    for(let i=0;i<ps.length;i++){ const p=ps[i]; await line({pre:`  ${String(i+1).padStart(2,'0')}  `,href:p.link||'#',text:p.title,post:(p.tags&&p.tags.length)?`   [${p.tags.join(', ')}]`:''},{speed:0}); }
  },
  stack:()=>say([(data().stack||[]).join(' · ')||'(vazio)']),
  contato:async()=>{
    const p=prof();
    if(p.email) await line({pre:'email     ',href:'mailto:'+p.email,text:p.email},{speed:0});
    if(p.github) await line({pre:'github    ',href:p.github,text:p.github},{speed:0});
    if(p.linkedin) await line({pre:'linkedin  ',href:p.linkedin,text:p.linkedin},{speed:0});
  },
  snake:()=>startSnake(),
  matrix:()=>startMatrix(),
  hack:async()=>{
    const d=document.createElement('div'); out.appendChild(d);
    for(let i=0;i<=20;i++){ if(!isOpen) return; d.textContent='invadindo mainframe ['+'#'.repeat(i)+'.'.repeat(20-i)+'] '+(i*5)+'%'; out.scrollTop=out.scrollHeight; await sleep(skip||reduce?0:90); }
    await say(['','ACESSO NEGADO: isto é só um portfólio :)'],10);
  },
  clear:()=>{out.textContent='';},
  exit:()=>closeEgg(),
  sudo:()=>say(['visitante não consta no arquivo sudoers. Este incidente será reportado.']),
  rm:()=>say(['rm: permissão negada. boa tentativa :)'])
};
CMDS['snake.exe']=CMDS.snake; CMDS['matrix.exe']=CMDS.matrix;

async function run(raw){
  busy=true; skip=false; input.readOnly=true;
  await line('visitante@mayck:~$ '+raw,{speed:0,cls:'eg-cmd'});
  const parts=raw.trim().split(/\s+/).filter(Boolean);
  const name=(parts[0]||'').toLowerCase().replace(/^\.\//,'');
  if(name){
    const fn=Object.prototype.hasOwnProperty.call(CMDS,name)?CMDS[name]:null;
    try{ if(fn) await fn(parts.slice(1)); else await line(`comando não encontrado: ${parts[0]}. digite 'help'.`,{speed:6}); }catch(e){}
  }
  busy=false;
  if(isOpen&&mode==='term'){ input.readOnly=false; input.focus(); out.scrollTop=out.scrollHeight; }
}

async function boot(){
  busy=true; skip=false; input.readOnly=true; out.textContent='';
  const L=['MG-BIOS v1.337   (c) 1987-2026 MAYCK SYSTEMS','TESTE DE MEMORIA ........ 640K OK','CARREGANDO KERNEL ....... OK','MONTANDO /dev/portfolio . OK','','> ACESSO CONCEDIDO. BEM-VINDO, VISITANTE.',"> digite 'help' ou use os atalhos abaixo.",''];
  for(const l of L){ if(!isOpen) return; await line(l,{speed:l.startsWith('>')?18:8}); await sleep(skip||reduce?0:80); }
  booted=true; busy=false;
  if(isOpen&&mode==='term'){ input.readOnly=false; input.focus(); }
}

/* ---------- abrir / fechar ---------- */
function openEgg(){
  if(isOpen) return; build();
  isOpen=true; prevFocus=document.activeElement; mode='term';
  root.classList.add('on'); document.documentElement.classList.add('egg-open');
  inerted=[...document.body.children].filter(n=>n!==root&&n.tagName!=='SCRIPT'&&!n.inert); inerted.forEach(n=>{n.inert=true;});
  game.hidden=true; out.hidden=false; form.hidden=false; chips.hidden=false;
  if(!booted) boot(); else { busy=false; input.readOnly=false; input.focus(); out.scrollTop=out.scrollHeight; }
}
function closeEgg(){
  if(!isOpen) return; isOpen=false;
  cancelAnimationFrame(S.raf); cancelAnimationFrame(mx); mode='term';
  root.classList.remove('on'); document.documentElement.classList.remove('egg-open');
  inerted.forEach(n=>{n.inert=false;}); inerted=[];
  game.hidden=true; out.hidden=false; form.hidden=false; chips.hidden=false; busy=false; input.readOnly=false;
  if(prevFocus&&prevFocus.focus){ try{prevFocus.focus();}catch(e){} }
}
function toTerm(){
  cancelAnimationFrame(S.raf); cancelAnimationFrame(mx); mode='term';
  game.hidden=true; out.hidden=false; form.hidden=false; chips.hidden=false; busy=false; input.readOnly=false; input.focus();
  if(reward&&!rewarded){
    rewarded=true; busy=true; input.readOnly=true;
    (async()=>{
      await say(['','*** ACESSO NIVEL 2 LIBERADO ***','você passou dos 10 pontos. gostei. bora conversar?'],12);
      await CMDS.contato();
      busy=false; if(isOpen&&mode==='term'){ input.readOnly=false; input.focus(); }
    })();
  }
  out.scrollTop=out.scrollHeight;
}
function showGame(){ out.hidden=true; form.hidden=true; chips.hidden=true; game.hidden=false; }
function sizeCanvas(w,h){ const dpr=Math.min(2,window.devicePixelRatio||1); cvs.width=Math.floor(w*dpr); cvs.height=Math.floor(h*dpr); cvs.style.width=w+'px'; cvs.style.height=h+'px'; ctx.setTransform(dpr,0,0,dpr,0,0); }

/* ---------- SNAKE ---------- */
const S={cols:32,rows:18,cell:16,snake:[],dir:{x:1,y:0},q:[],food:{x:-1,y:-1},score:0,hi:0,state:'ready',acc:0,last:0,step:180,raf:0,bg:null,shown:''};
const getHi=()=>{try{return +localStorage.getItem('egg-snake-hi')||0;}catch(e){return 0;}};
const setHi=v=>{try{localStorage.setItem('egg-snake-hi',String(v));}catch(e){}};
function startSnake(){
  mode='snake'; showGame();
  const W=cv.clientWidth,H=cv.clientHeight;
  if(W/H<1){S.cols=18;S.rows=28;}else{S.cols=32;S.rows=18;}
  fitSnake(); newGame(); S.last=0; S.raf=requestAnimationFrame(loop);
  if(document.fonts&&document.fonts.load) document.fonts.load('20px VT323').then(()=>{S.bg=null;}).catch(()=>{});
}
function fitSnake(){
  const W=cv.clientWidth,H=cv.clientHeight;
  S.cell=Math.max(10,Math.floor(Math.min(W/S.cols,H/S.rows))); sizeCanvas(S.cols*S.cell,S.rows*S.cell); S.bg=null;
}
function buildBg(){
  const w=S.cols*S.cell,h=S.rows*S.cell,dpr=cvs.width/w;
  const c=document.createElement('canvas'); c.width=cvs.width; c.height=cvs.height; const g=c.getContext('2d'); g.scale(dpr,dpr);
  g.fillStyle='#010a04'; g.fillRect(0,0,w,h);
  g.font=`${Math.floor(S.cell*1.1)}px ${FONT}`; g.textAlign='center'; g.textBaseline='middle';
  for(let y=0;y<S.rows;y++)for(let x=0;x<S.cols;x++){
    const wall=x===0||y===0||x===S.cols-1||y===S.rows-1;
    g.fillStyle=wall?'rgba(61,255,117,.5)':'rgba(61,255,117,.11)';
    g.fillText(wall?'#':'.',(x+.5)*S.cell,(y+.55)*S.cell);
  }
  S.bg=c;
}
function newGame(){
  const cx=Math.floor(S.cols/2),cy=Math.floor(S.rows/2);
  S.snake=[{x:cx,y:cy},{x:cx-1,y:cy},{x:cx-2,y:cy}]; S.dir={x:1,y:0}; S.q=[]; S.score=0; S.step=180; S.acc=0; S.hit=0; S.state='ready'; S.hi=getHi();
  placeFood(); hudUpdate(true);
}
function placeFood(){
  const free=[];
  for(let y=1;y<S.rows-1;y++)for(let x=1;x<S.cols-1;x++) if(!S.snake.some(s=>s.x===x&&s.y===y)) free.push({x,y});
  S.food=free.length?free[Math.floor(Math.random()*free.length)]:{x:-1,y:-1};
}
function hudUpdate(force){
  const t=`SCORE ${String(S.score).padStart(3,'0')}   HI ${String(Math.max(S.hi,S.score)).padStart(3,'0')}`;
  if(force||t!==S.shown){ S.shown=t; scTxt.textContent=t; }
}
function turn(x,y){
  if(S.state==='dead') return;
  const last=S.q.length?S.q[S.q.length-1]:S.dir;
  const same=last.x===x&&last.y===y, rev=last.x===-x&&last.y===-y;
  if(S.state==='ready'&&rev&&!S.q.length){ S.snake.reverse(); S.dir={x,y}; }
  else if(!same&&!rev&&S.q.length<2) S.q.push({x,y});
  if(S.state==='ready'||S.state==='paused'){ S.state='run'; S.acc=0; }
}
function togglePause(){ if(S.state==='run') S.state='paused'; else if(S.state==='paused'||S.state==='ready'){ S.state='run'; S.acc=0; } }
function tick(){
  if(S.q.length) S.dir=S.q.shift();
  const h=S.snake[0],nx=h.x+S.dir.x,ny=h.y+S.dir.y,ate=nx===S.food.x&&ny===S.food.y;
  const body=ate?S.snake:S.snake.slice(0,-1);
  if(nx<=0||ny<=0||nx>=S.cols-1||ny>=S.rows-1||body.some(s=>s.x===nx&&s.y===ny)){
    S.hit=(S.hit||0)+1;
    if(S.hit<=Math.ceil(320/S.step)) return; /* folga: ~0,3s para virar antes de bater */
    S.state='dead'; if(S.score>S.hi){S.hi=S.score;setHi(S.hi);} if(S.score>=10&&!rewarded) reward=true; hudUpdate(true); return;
  }
  S.hit=0; S.snake.unshift({x:nx,y:ny});
  if(ate){ S.score++; S.step=Math.max(95,180-S.score*4); placeFood(); hudUpdate(); } else S.snake.pop();
}
function loop(ts){
  if(mode!=='snake') return;
  S.raf=requestAnimationFrame(loop);
  const dt=S.last?Math.min(100,ts-S.last):0; S.last=ts;
  if(S.state==='run'){ S.acc+=dt; while(S.acc>=S.step){ S.acc-=S.step; tick(); if(S.state!=='run') break; } }
  draw(ts);
}
function banner(lines){
  const w=S.cols*S.cell,h=S.rows*S.cell,bw=Math.min(w*.94,S.cell*30),avail=bw-S.cell*1.6;
  let big=Math.floor(S.cell*2),sm=Math.floor(S.cell*1.05);
  ctx.font=`${sm}px ${FONT}`; let mxw=0; lines.slice(1).forEach(l=>{mxw=Math.max(mxw,ctx.measureText(l).width);});
  if(mxw>avail) sm=Math.max(8,Math.floor(sm*avail/mxw));
  ctx.font=`${big}px ${FONT}`; const bigW=ctx.measureText(lines[0]).width; if(bigW>avail) big=Math.max(10,Math.floor(big*avail/bigW));
  const lh=sm*1.4,bh=big*1.3+(lines.length-1)*lh+S.cell*1.2,x=(w-bw)/2,y=(h-bh)/2;
  ctx.fillStyle='rgba(1,10,4,.9)'; ctx.fillRect(x,y,bw,bh);
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.shadowColor='rgba(61,255,117,.9)'; ctx.shadowBlur=S.cell*.4;
  ctx.fillStyle='#eafff0'; ctx.font=`${big}px ${FONT}`; ctx.fillText(lines[0],w/2,y+S.cell*.5+big*.65);
  ctx.fillStyle='#3dff75'; ctx.font=`${sm}px ${FONT}`;
  lines.slice(1).forEach((l,i)=>ctx.fillText(l,w/2,y+S.cell*.5+big*1.3+lh*(i+.6)));
  ctx.shadowBlur=0;
}
function draw(ts){
  if(!S.bg) buildBg();
  const w=S.cols*S.cell,h=S.rows*S.cell;
  ctx.clearRect(0,0,w,h); ctx.drawImage(S.bg,0,0,w,h);
  ctx.font=`${Math.floor(S.cell*1.1)}px ${FONT}`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.shadowColor='rgba(61,255,117,.9)'; ctx.shadowBlur=S.cell*.5;
  if(S.food.x>0){ ctx.fillStyle=(reduce||Math.floor(ts/250)%2===0)?'#ffffff':'#b6ffca'; ctx.fillText('$',(S.food.x+.5)*S.cell,(S.food.y+.55)*S.cell); }
  S.snake.forEach((s,i)=>{ ctx.fillStyle=i===0?'#eafff0':'#3dff75'; ctx.fillText(i===0?(S.state==='dead'?'X':'@'):'o',(s.x+.5)*S.cell,(s.y+.55)*S.cell); });
  ctx.shadowBlur=0;
  const touch=matchMedia('(hover:none)').matches;
  if(S.state==='ready') banner(['SNAKE.EXE',touch?'deslize para começar':'setas ou WASD para começar','coma os $ e fuja das paredes']);
  else if(S.state==='paused') banner(['PAUSADO',touch?'toque para continuar':'[P] continuar']);
  else if(S.state==='dead') banner(['GAME OVER',`SCORE ${S.score}   HI ${S.hi}`,S.score>=10?'ACESSO LIBERADO — volte ao terminal':(touch?'toque para jogar de novo':'[ENTER] de novo  ·  [ESC] terminal')]);
}
function snakeKey(e){
  const k=e.key.toLowerCase();
  const map={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
  if(map[k]){ e.preventDefault(); turn(map[k][0],map[k][1]); return; }
  if(k==='p'||k===' '){ e.preventDefault(); togglePause(); return; }
  if(k==='enter'&&S.state==='dead'){ e.preventDefault(); newGame(); }
}
function bindViewport(){
  const vv=window.visualViewport; if(!vv) return;
  const fit=()=>{ if(!isOpen) return; root.style.top=vv.offsetTop+'px'; root.style.height=vv.height+'px'; root.style.bottom='auto'; if(mode==='term') out.scrollTop=out.scrollHeight; };
  vv.addEventListener('resize',fit); vv.addEventListener('scroll',fit);
}
function bindGame(){
  let tx=0,ty=0,on=false,moved=false,btn=false;
  const TH=22;
  game.addEventListener('touchstart',e=>{
    btn=!!e.target.closest('button'); if(btn) return;
    const t=e.touches[0]; tx=t.clientX; ty=t.clientY; on=true; moved=false;
  },{passive:true});
  game.addEventListener('touchmove',e=>{
    if(btn||!on) return;
    if(e.cancelable) e.preventDefault();
    if(mode!=='snake') return;
    const t=e.touches[0],dx=t.clientX-tx,dy=t.clientY-ty;
    if(Math.max(Math.abs(dx),Math.abs(dy))<TH) return;
    moved=true;
    if(Math.abs(dx)>Math.abs(dy)) turn(dx>0?1:-1,0); else turn(0,dy>0?1:-1);
    tx=t.clientX; ty=t.clientY;
  },{passive:false});
  game.addEventListener('touchend',e=>{
    if(btn){ btn=false; return; }
    if(!on) return; on=false;
    if(mode==='matrix'){ toTerm(); return; }
    if(mode!=='snake'||moved) return;
    if(S.state==='dead'){ if(!reward||rewarded){newGame(); S.state='run';} else toTerm(); }
    else togglePause();
  },{passive:true});
  game.addEventListener('touchcancel',()=>{ on=false; btn=false; },{passive:true});
  cv.addEventListener('click',()=>{ if(mode==='matrix') toTerm(); });
  addEventListener('resize',()=>{ if(isOpen&&mode==='snake') fitSnake(); });
}

/* ---------- MATRIX ---------- */
function startMatrix(){
  if(reduce) return say(['animação desativada: seu sistema pede "reduzir movimento".']);
  mode='matrix'; showGame(); scTxt.textContent='MATRIX — toque ou tecle para sair';
  const W=cv.clientWidth,H=cv.clientHeight; sizeCanvas(W,H);
  const fs=18,cols=Math.floor(W/fs),drops=Array.from({length:cols},()=>Math.random()*-30),chars='01@#$%&*+=<>/\\|{}[]ABCDEFabcdef';
  let last=0; ctx.fillStyle='#010503'; ctx.fillRect(0,0,W,H);
  (function f(ts){
    if(mode!=='matrix') return; mx=requestAnimationFrame(f);
    if(ts-last<50) return; last=ts;
    ctx.fillStyle='rgba(1,5,3,.14)'; ctx.fillRect(0,0,W,H); ctx.font=`${fs}px ${FONT}`; ctx.textAlign='left'; ctx.textBaseline='top';
    for(let i=0;i<cols;i++){
      ctx.fillStyle=Math.random()<.04?'#eafff0':'#3dff75';
      ctx.fillText(chars[Math.floor(Math.random()*chars.length)],i*fs,drops[i]*fs);
      if(drops[i]*fs>H&&Math.random()>.975) drops[i]=0; drops[i]++;
    }
  })(0);
}

/* ---------- teclado global ---------- */
addEventListener('keydown',e=>{
  if(!isOpen) return;
  if(e.key==='Escape'){ e.preventDefault(); if(mode!=='term') toTerm(); else closeEgg(); return; }
  if(mode==='snake'){ snakeKey(e); return; }
  if(mode==='matrix'){ e.preventDefault(); toTerm(); return; }
  if(busy) skip=true;
},true);

/* ---------- gatilhos ---------- */
let ki=0;
addEventListener('keydown',e=>{
  if(isOpen) return;
  const t=e.target; if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable)){ki=0;return;}
  const k=(e.key||'').toLowerCase();
  if(k===KONAMI[ki]){ ki++; if(ki===KONAMI.length){ki=0;openEgg();} } else ki=(k===KONAMI[0])?1:0;
});
let taps=[]; const logo=document.getElementById('logo');
if(logo) logo.addEventListener('click',()=>{ const n=Date.now(); taps=taps.filter(t=>n-t<2500); taps.push(n); if(taps.length>=5){taps=[];openEgg();} });
try{ console.log('%c> psst... ↑ ↑ ↓ ↓ ← → ← → B A','color:#3dff75;background:#010503;font:14px monospace;padding:4px 8px'); }catch(e){}
})();
