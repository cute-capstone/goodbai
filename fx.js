/* GOOD拜 未知國度 — 關卡系統、可互動元件與全站動態
   world.js 在每個互動完成時送出 'gb' 事件 {t:類型, chap:章節 id, key}，這裡負責記錄任務、通關、解封。 */
(()=>{
'use strict';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches, FINE=matchMedia('(pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const TAU=Math.PI*2;
const KEY='goodbai-levels';
let ST={clear:{},asks:[]};
try{ const v=JSON.parse(localStorage.getItem(KEY)||'null'); if(v) ST=Object.assign(ST,v); }catch(e){}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(ST)); }catch(e){} };

const REALMS={underground:['u1','u2','u3','u4'],translation:['t1','t2','t3','t4'],symbiosis:['s1','s2','s3','s4'],beyond:['b1','b2','b3','b4']};
const RNAME={underground:'地下留痕',translation:'身體轉譯',symbiosis:'回歸共生',beyond:'異域續存'};
const CNAME=['未來訊號','歷史追溯','時代變遷','未來辨識'];
/* 每關任務：[事件類型, 需要幾個（0＝依頁面數量）, 說明] */
const Q={
  u1:[['scan',1,'深度掃描樣本'],['ask',1,'按住提問，收進問題簿']],
  u2:[['reel',4,'點完土葬四個步驟'],['relic',3,'鑑定 3 件遺物'],['xray',1,'用 X 光透視墓室']],
  u3:[['pin',5,'點開墓體 5 個光點'],['relic',3,'鑑定 3 件材料'],['chip',0,'點亮 {n} 個時代壓力'],['ask',1,'按住提問，收進問題簿']],
  u4:[['move',1,'讓保存艙避開一次淹水'],['card',0,'解碼 {n} 張機制卡'],['chain',1,'完成反向解讀']],
  t1:[['scan',1,'讀取殼上的線'],['ask',1,'按住提問，收進問題簿']],
  t2:[['mode',3,'試過火、水、天三種轉化']],
  t3:[['card',0,'解碼 {n} 張變遷卡']],
  t4:[['open',1,'陪伴到滿七開殼'],['card',0,'解碼 {n} 張機制卡'],['chain',1,'完成反向解讀']],
  s1:[['scan',1,'偵測生命跡象'],['ask',1,'按住提問，收進問題簿']],
  s2:[['card',0,'解碼 {n} 種自然葬']],
  s3:[['chip',0,'點亮 {n} 個時代壓力'],['ask',1,'按住提問，收進問題簿']],
  s4:[['implant',1,'植入一顆癭種'],['handover',1,'看一間癭室轉手給新住戶'],['card',0,'解碼 {n} 張卡片'],['chain',1,'完成反向解讀']],
  b1:[['scan',1,'解碼訊標'],['ask',1,'按住提問，收進問題簿']],
  b2:[['card',0,'解碼 {n} 種異域紀念']],
  b3:[['chip',0,'點亮 {n} 個時代壓力'],['echo',3,'和回聲室說 3 句話']],
  b4:[['recv',3,'收到 3 則訊標訊息'],['card',0,'解碼 {n} 張機制卡'],['chain',1,'完成反向解讀']]
};
const PROG={}; Object.keys(Q).forEach(c=>{ PROG[c]={}; Q[c].forEach(([t])=>PROG[c][t]=new Set()); });
const realmOf=c=>Object.keys(REALMS).find(r=>REALMS[r].includes(c));
const idxOf=c=>REALMS[realmOf(c)].indexOf(c);
const need=(c,t,n)=>{ if(n) return n; const ch=document.getElementById(c);
  if(t==='card') return $$('.card.code',ch).length; if(t==='chip') return $$('.chip',ch).length; return 1; };

/* ---------- 章節包裝：任務列、封印 ---------- */
function setupChap(c){
  const ch=document.getElementById(c); if(!ch) return;
  const head=$('.chap-h',ch); const body=document.createElement('div'); body.className='chap-body';
  [...ch.children].filter(e=>e!==head).forEach(e=>body.appendChild(e));
  const stage=document.createElement('div'); stage.className='chap-stage'; stage.appendChild(body);
  const i=idxOf(c), r=realmOf(c);
  const bar=document.createElement('div'); bar.className='lvbar glass';
  bar.innerHTML=`<div class="lv-ring"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" class="bg"/><circle cx="24" cy="24" r="20" class="fg"/></svg><b>0${i+1}</b></div>
    <div class="lv-txt"><span class="mono">LEVEL 0${i+1} / 04 · ${CNAME[i]}</span><ul></ul></div><span class="lv-state mono">任務進行中</span>`;
  const seal=document.createElement('div'); seal.className='seal';
  seal.innerHTML=`<div class="seal-in"><svg class="rune" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="92"/><circle r="74" class="d"/><circle r="40"/>${'留轉歸移存化生遷'.split('').map((g,k)=>`<text transform="rotate(${k*45}) translate(0 -80) rotate(${-k*45})" text-anchor="middle" dy="5">${g}</text>`).join('')}<path d="M0-40L12-12 40 0 12 12 0 40-12 12-40 0-12-12Z"/></svg>
    <p class="mono">LEVEL 0${i+1} · SEALED</p><b class="serif">第 ${i+1} 關・${CNAME[i]}　封印中</b><span>通過上一關「${CNAME[i-1]||''}」，封印就會解開。</span>
    <div class="row"><button class="btn ghost" data-goprev>回到上一關</button><button class="linkbtn" data-unseal>直接解封</button></div></div>`;
  stage.appendChild(seal);
  head.after(bar); bar.after(stage);
  $('[data-goprev]',seal).onclick=()=>{ const p=document.getElementById(REALMS[r][i-1]); p&&p.scrollIntoView({behavior:RM?'auto':'smooth'}); };
  $('[data-unseal]',seal).onclick=()=>unlock(c,true);
  if(i>0 && !ST.clear[REALMS[r][i-1]] && !ST.clear[c]) ch.classList.add('locked');
  if(ST.clear[c]) ch.classList.add('cleared');
}
function renderBar(c){
  const ch=document.getElementById(c); if(!ch) return; const bar=$('.lvbar',ch); if(!bar) return;
  let done=0; const items=Q[c].map(([t,n,l])=>{ const N=need(c,t,n), got=Math.min(N,PROG[c][t].size), ok=got>=N||!!ST.clear[c]; if(ok) done++;
    return `<li data-t="${t}" class="${ok?'ok':''}"><i></i>${l.replace('{n}',N)}${N>1&&!ok?` <em>${got}/${N}</em>`:''}</li>`; });
  $('ul',bar).innerHTML=items.join('');
  const p=ST.clear[c]?1:done/Q[c].length; $('.fg',bar).style.strokeDashoffset=String(125.7*(1-p));
  $('.lv-state',bar).textContent=ST.clear[c]?'已通關 ✓':`${done} / ${Q[c].length} 任務`;
  bar.classList.toggle('done',!!ST.clear[c]);
  const nav=$(`[data-chapnav] a[data-to="${c}"]`); if(nav){ nav.classList.toggle('ok',!!ST.clear[c]); nav.classList.toggle('lk',ch.classList.contains('locked')); }
  renderMap(realmOf(c));
  return done===Q[c].length;
}
function renderMap(r){ const m=document.querySelector(`#${r} .lv-map`); if(!m) return;
  $$('button',m).forEach((b,i)=>{ const c=REALMS[r][i], ch=document.getElementById(c); b.className=ST.clear[c]?'ok':ch&&ch.classList.contains('locked')?'lk':'on'; });
  const n=REALMS[r].filter(c=>ST.clear[c]).length; $('.lv-count',m).textContent=`已通過 ${n} / 4 關`; }
function unlock(c,manual){ const ch=document.getElementById(c); if(!ch||!ch.classList.contains('locked')) return;
  ch.classList.add('unsealing'); setTimeout(()=>{ ch.classList.remove('locked','unsealing'); renderBar(c); },RM?0:900);
  if(manual) toast('封印已解開'); }
function clear(c){
  if(ST.clear[c]) return; ST.clear[c]=Date.now(); save();
  const ch=document.getElementById(c); ch.classList.add('cleared'); renderBar(c);
  const r=realmOf(c), i=idxOf(c), nx=REALMS[r][i+1];
  if(nx) unlock(nx);
  const all=REALMS[r].every(k=>ST.clear[k]);
  if(all) document.dispatchEvent(new CustomEvent('gb-stamp',{detail:r}));
  celebrate(i, nx?`第 ${i+2} 關「${CNAME[i+1]}」已解封`:(all?`四關全數通過・獲得「${RNAME[r]}」印記`:'這座島的最後一關'), nx?()=>document.getElementById(nx).scrollIntoView({behavior:RM?'auto':'smooth'}):()=>{location.hash='atlas';}, nx?'前往下一關 ↓':'回到星圖');
  renderArchiveFx();
}
document.addEventListener('gb',e=>{ const {t,chap,key}=e.detail||{}; if(!chap||!Q[chap]||!PROG[chap][t]) return;
  PROG[chap][t].add(String(key??'1')); if(renderBar(chap)) clear(chap); });

/* ---------- 通關演出 ---------- */
const fxc=document.createElement('canvas'); fxc.className='fx-canvas'; fxc.setAttribute('aria-hidden','true'); document.body.appendChild(fxc);
const fx=fxc.getContext('2d'); let PARTS=[], trail=[];
const sizeFx=()=>{ fxc.width=innerWidth*devicePixelRatio; fxc.height=innerHeight*devicePixelRatio; }; sizeFx(); addEventListener('resize',sizeFx);
const accRGB=()=>{ const h=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#c8b4ff'; const n=parseInt(h.slice(1),16); return [n>>16,n>>8&255,n&255]; };
const COLS=['#ffc7ec','#b9f5d6','#bfe0ff','#d9c7ff','#ffffff','#ffe29a'];
function burst(x,y,n=18,pow=4){ if(RM) return; for(let i=0;i<n;i++){ const a=Math.random()*TAU, v=pow*(.4+Math.random()); PARTS.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:1,d:.012+Math.random()*.02,r:1.5+Math.random()*3,c:COLS[i%COLS.length]}); } }
function celebrate(i,sub,act,label){
  const ov=document.createElement('div'); ov.className='lvclear'; ov.setAttribute('role','status');
  ov.innerHTML=`<div class="lc-in"><p class="mono">LEVEL 0${i+1} · ${CNAME[i]}</p><b>CLEAR</b><span class="serif">${sub}</span><button class="btn">${label}</button></div>`;
  document.body.appendChild(ov); requestAnimationFrame(()=>ov.classList.add('on'));
  const W=innerWidth,H=innerHeight; for(let k=0;k<6;k++) setTimeout(()=>burst(W*(.2+Math.random()*.6),H*(.3+Math.random()*.4),40,7),k*140);
  chime();
  const close=()=>{ ov.classList.remove('on'); setTimeout(()=>ov.remove(),500); };
  $('button',ov).onclick=e=>{ e.stopPropagation(); close(); setTimeout(act,250); };
  ov.onclick=close; setTimeout(close,5200);
}
let AC=null; function chime(){ if($('#soundBtn')?.getAttribute('aria-pressed')!=='true') return;
  try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); [523.25,659.25,783.99,1046.5].forEach((f,k)=>{ const o=AC.createOscillator(), g=AC.createGain(); o.type='sine'; o.frequency.value=f; g.gain.setValueAtTime(0,AC.currentTime+k*.09); g.gain.linearRampToValueAtTime(.12,AC.currentTime+k*.09+.02); g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+k*.09+1.4); o.connect(g); g.connect(AC.destination); o.start(AC.currentTime+k*.09); o.stop(AC.currentTime+k*.09+1.5); }); }catch(e){} }
function toast(t){ const d=document.createElement('div'); d.className='fx-toast glass mono'; d.textContent=t; document.body.appendChild(d); setTimeout(()=>d.classList.add('on'),20); setTimeout(()=>{d.classList.remove('on'); setTimeout(()=>d.remove(),500);},2600); }

/* ---------- 游標光與點擊粒子 ---------- */
let mx=-99,my=-99;
addEventListener('pointermove',e=>{ mx=e.clientX; my=e.clientY; if(FINE&&!RM) trail.push({x:mx,y:my,l:1}); if(trail.length>26) trail.shift(); },{passive:true});
addEventListener('pointerdown',e=>{ if(e.target.closest('button,a,.chip,canvas,.relic,.card.code,input')) burst(e.clientX,e.clientY,14,3.2); },{passive:true});
(function loop(){
  const d=devicePixelRatio; fx.setTransform(d,0,0,d,0,0); fx.clearRect(0,0,innerWidth,innerHeight);
  if(!RM){
    const [r,g,b]=accRGB();
    if(FINE&&trail.length){ trail.forEach((p,i)=>{ p.l*=.9; const k=i/trail.length; fx.fillStyle=`rgba(${r},${g},${b},${p.l*k*.35})`; fx.beginPath(); fx.arc(p.x,p.y,2+k*7,0,TAU); fx.fill(); });
      const gr=fx.createRadialGradient(mx,my,0,mx,my,60); gr.addColorStop(0,`rgba(${r},${g},${b},.22)`); gr.addColorStop(1,`rgba(${r},${g},${b},0)`); fx.fillStyle=gr; fx.beginPath(); fx.arc(mx,my,60,0,TAU); fx.fill(); }
    PARTS=PARTS.filter(p=>p.l>0); PARTS.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=.06; p.vx*=.985; p.l-=p.d; fx.globalAlpha=Math.max(0,p.l); fx.fillStyle=p.c; fx.beginPath(); fx.arc(p.x,p.y,p.r,0,TAU); fx.fill(); }); fx.globalAlpha=1;
  }
  requestAnimationFrame(loop);
})();

/* ---------- 可互動：卡片解碼、時代壓力、按住提問 ---------- */
function setupCards(){
  $$('.realm .chap .grid4 > .glass.card, .realm .chap .grid3 > .glass.card').forEach(card=>{
    card.classList.add('code'); card.tabIndex=0; card.setAttribute('role','button');
    const h=document.createElement('span'); h.className='decode mono'; h.textContent='點擊解碼'; card.appendChild(h);
    const open=()=>{ if(card.classList.contains('open')) return; card.classList.add('open'); h.textContent='已解碼';
      const ch=card.closest('.chap'), k=$$('.card.code',ch).indexOf(card);
      document.dispatchEvent(new CustomEvent('gb',{detail:{t:'card',chap:ch.id,key:k}})); };
    card.addEventListener('click',open); card.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(); } });
  });
}
function setupChips(){
  $$('.realm .chap .chips').forEach(box=>{
    const chips=$$('.chip',box), m=document.createElement('div'); m.className='pmeter';
    m.innerHTML=`<span class="mono">時代壓力</span><div class="bar"><i></i></div><output>0 / ${chips.length}</output>`; box.after(m);
    box.insertAdjacentHTML('beforebegin','<p class="mono hint">點亮每一個正在發生的變化 ↓</p>');
    chips.forEach((c,k)=>{ c.tabIndex=0; c.setAttribute('role','button'); c.style.setProperty('--k',k);
      const on=()=>{ if(c.classList.contains('lit')) return; c.classList.add('lit'); const n=$$('.chip.lit',box).length;
        $('i',m).style.width=n/chips.length*100+'%'; $('output',m).textContent=`${n} / ${chips.length}`;
        if(n===chips.length){ m.classList.add('full'); const ask=box.closest('.split')?.querySelector('.ask')||box.closest('.chap').querySelector('.ask'); ask&&ask.classList.add('pulse'); }
        const ch=box.closest('.chap'); document.dispatchEvent(new CustomEvent('gb',{detail:{t:'chip',chap:ch.id,key:k}})); };
      c.addEventListener('click',on); c.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); on(); } }); });
  });
}
function setupAsks(){
  $$('.realm .chap .ask').forEach(ask=>{
    const text=ask.textContent.trim(); const b=document.createElement('button'); b.className='hold';
    b.innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" class="bg"/><circle cx="20" cy="20" r="16" class="fg"/></svg><span>按住，收下這個問題</span>`; ask.appendChild(b);
    const ch=ask.closest('.chap'); let t0=0, raf=0;
    const keep=()=>{ ask.classList.add('kept'); $('span',b).textContent='已收進問題簿'; b.disabled=true;
      if(!ST.asks.some(a=>a.q===text)){ ST.asks.push({q:text,c:ch.id}); save(); renderArchiveFx(); }
      const r=b.getBoundingClientRect(); burst(r.left+20,r.top+r.height/2,36,5);
      document.dispatchEvent(new CustomEvent('gb',{detail:{t:'ask',chap:ch.id}})); };
    const tick=()=>{ const p=Math.min(1,(performance.now()-t0)/1300); b.style.setProperty('--p',p); if(p>=1){ keep(); return; } raf=requestAnimationFrame(tick); };
    const stop=()=>{ cancelAnimationFrame(raf); if(!ask.classList.contains('kept')) b.style.setProperty('--p',0); };
    b.addEventListener('pointerdown',e=>{ if(b.disabled) return; e.preventDefault(); t0=performance.now(); tick(); });
    ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop));
    b.addEventListener('click',e=>{ if(e.detail===0&&!b.disabled) keep(); });
    if(ST.asks.some(a=>a.q===text)){ ask.classList.add('kept'); $('span',b).textContent='已收進問題簿'; b.disabled=true; b.style.setProperty('--p',1);
      setTimeout(()=>document.dispatchEvent(new CustomEvent('gb',{detail:{t:'ask',chap:ch.id}})),0); }
  });
}
/* 每座島的英雄區：四關地圖 */
function setupMaps(){
  Object.keys(REALMS).forEach(r=>{ const host=$(`#${r} .realm-hero > div`); if(!host) return;
    const m=document.createElement('div'); m.className='lv-map';
    m.innerHTML=`<p class="mono lv-count"></p><div>${REALMS[r].map((c,i)=>`<button data-c="${c}"><i>0${i+1}</i><span>${CNAME[i]}</span></button>`).join('<em></em>')}</div>`;
    host.appendChild(m); $$('button',m).forEach(b=>b.onclick=()=>document.getElementById(b.dataset.c).scrollIntoView({behavior:RM?'auto':'smooth'}));
  });
}

/* ---------- 動態：進場、文字、傾斜、光斑、視差 ---------- */
const RV='.chap-h,.lvbar,.specimen > *,.glass:not(.lvbar),.relic,.reel,.chain button,.ask,.chip,.outs > div,.next a,.tray,.bk,.stamp,.posters img,.about p,.sec-t,.atlas-head > *,.realm-hero > div > *,.realm-hero .art,.split > p,.lead,.pmeter,.hint,.xray,.hot';
function setupReveal(){
  const io=new IntersectionObserver(es=>es.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } }),{threshold:.08,rootMargin:'0px 0px -6% 0px'});
  $$(RV).forEach(el=>{ if(el.closest('#gate')||el.closest('.lvclear')||el.classList.contains('rv')) return;
    const sib=[...el.parentElement.children].filter(x=>x.matches(RV)); el.style.setProperty('--d',Math.min(6,sib.indexOf(el))*90+'ms');
    el.classList.add('rv'); if(RM) el.classList.add('in'); else io.observe(el); });
  $$('.chap-h h3, .realm-hero h2, .atlas-head h2').forEach(h=>{ if(h.dataset.split) return; h.dataset.split=1;
    const walk=n=>{ [...n.childNodes].forEach(x=>{ if(x.nodeType===3){ const f=document.createDocumentFragment(); [...x.textContent].forEach(ch=>{ const s=document.createElement('span'); s.className='ch'; s.textContent=ch; f.appendChild(s); }); x.replaceWith(f); } else if(x.nodeType===1&&!x.classList.contains('holo-text')) walk(x); }); };
    walk(h); $$('.ch',h).forEach((s,i)=>s.style.setProperty('--i',i)); });
}
const TILT='.card,.relic,.chain button,.bk,.stamp,.next a,.obj,.spec-stage,.lvbar';
addEventListener('pointermove',e=>{
  if(RM||!FINE) return;
  const g=e.target.closest('.glass'); if(g){ const r=g.getBoundingClientRect(); g.style.setProperty('--mx',(e.clientX-r.left)+'px'); g.style.setProperty('--my',(e.clientY-r.top)+'px'); }
  const t=e.target.closest(TILT); $$('.tilting').forEach(x=>{ if(x!==t){ x.style.rotate=''; x.classList.remove('tilting'); } });
  if(t){ const r=t.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; const deg=t.matches('.spec-stage')?10:7;
    t.classList.add('tilting'); t.style.rotate=`${(-y).toFixed(3)} ${x.toFixed(3)} 0 ${(Math.hypot(x,y)*deg).toFixed(2)}deg`; }
},{passive:true});
function parallax(){ if(!RM){ const vh=innerHeight;
    $$('.scene:not([hidden]) .realm-hero .art').forEach(a=>a.style.translate=`0 ${(scrollY*.18).toFixed(1)}px`);
    $$('.scene:not([hidden]) .chap-h .n').forEach(n=>{ const r=n.getBoundingClientRect(); if(r.bottom<-50||r.top>vh+50) return; n.style.translate=`0 ${((r.top-vh*.5)*-.12).toFixed(1)}px`; });
    $$('.scene:not([hidden]) .spec-stage').forEach(s=>{ const r=s.getBoundingClientRect(); if(r.bottom<0||r.top>vh) return; s.style.setProperty('--sp',((r.top-vh*.5)/vh).toFixed(3)); });
    const prog=document.documentElement.scrollHeight-vh; document.documentElement.style.setProperty('--scroll',prog>0?(scrollY/prog).toFixed(3):0); }
}
addEventListener('scroll',()=>requestAnimationFrame(parallax),{passive:true});

/* ---------- 檔案館：通關紀錄與問題簿 ---------- */
function renderArchiveFx(){
  let box=$('#levels'); const rec=$('#myRecord'); if(!rec) return;
  if(!box){ box=document.createElement('div'); box.id='levels'; rec.after(box); }
  const total=Object.keys(Q).filter(c=>ST.clear[c]).length;
  box.innerHTML=`<h3 class="sec-t">通關紀錄 <span class="mono dim">${total} / 16</span></h3>
    <div class="lvgrid">${Object.keys(REALMS).map(r=>`<div class="lvrow" style="--c:${({underground:'#ff9fd8',translation:'#9fd4ff',symbiosis:'#9ff0c2',beyond:'#8ea0ff'})[r]}"><b class="serif">${RNAME[r]}</b>${REALMS[r].map((c,i)=>`<button data-c="${c}" data-r="${r}" class="${ST.clear[c]?'ok':''}"><i>0${i+1}</i><span>${CNAME[i]}</span></button>`).join('')}</div>`).join('')}</div>
    <h3 class="sec-t">問題簿 <span class="mono dim">${ST.asks.length} 題</span></h3>
    ${ST.asks.length?`<ol class="qbook">${ST.asks.map(a=>`<li class="glass"><span class="mono">${RNAME[realmOf(a.c)]} · ${CNAME[idxOf(a.c)]}</span><p class="serif"></p></li>`).join('')}</ol>`:'<p class="dim">在各關的提問上按住，問題就會收進這裡。</p>'}
    <div class="row" style="margin-top:20px"><button class="btn ghost" id="lvReset">重置關卡紀錄</button></div>`;
  $$('.qbook p',box).forEach((p,i)=>p.textContent=ST.asks[i].q);
  $$('.lvgrid button',box).forEach(b=>b.onclick=()=>{ location.hash=b.dataset.r; setTimeout(()=>document.getElementById(b.dataset.c).scrollIntoView({behavior:RM?'auto':'smooth'}),RM?50:900); });
  let armed=false; $('#lvReset',box).onclick=e=>{ if(!armed){ armed=true; e.target.textContent='再按一次確認重置'; return; }
    ST={clear:{},asks:[]}; save(); location.reload(); };
}

/* ---------- 生成插圖圖位：assets/gen/<名稱>.webp（清單在 gen.js） ---------- */
function setupGen(){ const G=window.GB_GEN||[]; if(!G.length) return;
  $$('img[data-gen]').forEach(im=>{ if(G.includes(im.dataset.gen)) im.src=`assets/gen/${im.dataset.gen}.webp`; }); }

/* ---------- 啟動 ---------- */
setupMaps();
Object.keys(Q).forEach(setupChap);
setupCards(); setupChips(); setupAsks(); setupGen();
Object.keys(Q).forEach(renderBar);
setupReveal(); renderArchiveFx(); parallax();
addEventListener('hashchange',()=>setTimeout(()=>{ parallax(); if(location.hash==='#archive') renderArchiveFx(); },500));
})();
