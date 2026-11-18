/* GOOD拜 未知國度 — 開場主視覺動畫、場景導航列（點／鍵盤／滑動）、光圈轉場、玩法提示 */
(()=>{
'use strict';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const TAU=Math.PI*2;
const veil=$('#veil');
const setV=(x,y)=>{ veil.style.setProperty('--vx',x+'px'); veil.style.setProperty('--vy',y+'px'); };

/* ================= 開場主視覺 ================= */
const shrine=$('#shrine');
if(shrine){
  // 曼陀羅：三圈旋轉的經輪＋八瓣
  const m=$('.sh-mandala',shrine);
  const petals=Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45})" d="M0 -30 C 14 -44, 12 -62, 0 -72 C -12 -62, -14 -44, 0 -30 Z" stroke-width="1"/>`).join('');
  const ticks=Array.from({length:72},(_,i)=>`<path transform="rotate(${i*5})" d="M0 -88 L0 ${i%6?-85:-80}" stroke-width="1"/>`).join('');
  const words='留存轉化回歸移轉'.split('').map((g,i)=>`<text transform="rotate(${i*45+22.5}) translate(0 -77)">${g}</text>`).join('');
  m.innerHTML=`<g class="r1"><circle r="90" stroke-width="1.2"/>${ticks}</g><g class="r2"><circle r="80" stroke-width=".8" stroke-dasharray="2 5"/>${words}</g><g class="r3">${petals}<circle r="30" stroke-width="1"/></g>`;

  // 環繞光粒：前後兩層 canvas，有遠近
  const cb=$('.sh-back',shrine), cf=$('.sh-front',shrine), xb=cb.getContext('2d'), xf=cf.getContext('2d');
  let W=0,H=0; const DPR=Math.min(2,devicePixelRatio||1);
  const size=()=>{ const r=cb.getBoundingClientRect(); W=r.width; H=r.height; [cb,cf].forEach(c=>{c.width=W*DPR;c.height=H*DPR;}); [xb,xf].forEach(x=>x.setTransform(DPR,0,0,DPR,0,0)); };
  size(); addEventListener('resize',size);
  const COLS=['255,159,216','159,212,255','159,240,194','217,199,255','255,226,154'];
  const ORB=Array.from({length:26},(_,i)=>({a:i/26*TAU,ring:i%3,s:.6+Math.random()*.8,c:COLS[i%5]}));
  let SP=[]; let boost=0, petal=0;
  const spark=(n,burst)=>{ for(let i=0;i<n;i++) SP.push({x:.5+(Math.random()-.5)*(burst?.16:.4),y:burst?.5:.86,vx:(Math.random()-.5)*(burst?.012:.0012),vy:-(burst?.004+Math.random()*.012:.0015+Math.random()*.002),l:1,r:1+Math.random()*2.6,c:COLS[(Math.random()*5)|0]}); };
  const dot=(x,c,X,Y,R,al)=>{ const g=x.createRadialGradient(X,Y,0,X,Y,R*3); g.addColorStop(0,`rgba(255,255,255,${al})`); g.addColorStop(.3,`rgba(${c},${al*.8})`); g.addColorStop(1,`rgba(${c},0)`); x.fillStyle=g; x.beginPath(); x.arc(X,Y,R*3,0,TAU); x.fill(); };
  let last=performance.now();
  function frame(t){
    const dt=Math.min(50,t-last); last=t;
    if(!$('#gate').hidden && W){
      xb.clearRect(0,0,W,H); xf.clearRect(0,0,W,H); boost*=.96;
      ORB.forEach(o=>{ o.a+=dt*.00022*(1+o.ring*.35)*(1+boost*4)*(o.ring===1?-1:1);
        const rx=W*(.24+o.ring*.07), ry=H*(.05+o.ring*.018), cy=H*(.5+o.ring*.06-.05);
        const X=W/2+Math.cos(o.a)*rx, Y=cy+Math.sin(o.a)*ry+Math.sin(o.a*3+t*.001)*4, z=Math.sin(o.a);
        dot(z>0?xf:xb,o.c,X,Y,(2+z*1.2)*o.s*(1+boost),.55+.4*z); });
      if(!RM && Math.random()<.35+boost) spark(1);
      SP=SP.filter(p=>(p.l-=dt*.00035)>0);
      SP.forEach(p=>{ p.x+=p.vx*dt*.06; p.y+=p.vy*dt*.06; p.vx*=.995; dot(p.vy<-.006?xf:xb,p.c,p.x*W,p.y*H,p.r,p.l*.9); });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 滑鼠／陀螺儀：神龕立體傾斜
  addEventListener('pointermove',e=>{ if($('#gate').hidden||RM) return; const x=e.clientX/innerWidth-.5, y=e.clientY/innerHeight-.5;
    shrine.style.transform=`rotateY(${x*14}deg) rotateX(${-y*10}deg)`; $('.sh-mandala',shrine).style.translate=`${-x*18}px ${-y*12}px`; });

  // 蓮花每折一瓣：主視覺閃光、光粒加速；八瓣全開：升起
  const lotus=$('#lotus');
  lotus&&lotus.addEventListener('click',()=>{ petal=Math.min(8,petal+1); boost=Math.min(1.2,boost+.5); spark(18,true);
    shrine.classList.remove('pulse'); void shrine.offsetWidth; shrine.classList.add('pulse'); clearTimeout(shrine._pt); shrine._pt=setTimeout(()=>shrine.classList.remove('pulse'),800);
    if(!RM){ const w=document.createElement('i'); w.className='sh-wave'; w.style.setProperty('--wc',`rgb(${COLS[petal%5]})`); shrine.appendChild(w); setTimeout(()=>w.remove(),1500); }
    const r=lotus.getBoundingClientRect(); setV(r.left+r.width/2,r.top+r.height/2);
    if(petal===8){ $('#gate').classList.add('ascend'); spark(60,true); boost=2; } });
  addEventListener('hashchange',()=>{ if(location.hash==='#gate'||!location.hash){ $('#gate').classList.remove('ascend'); petal=0; } });
}

/* ================= 標語：輪播＋解碼字效 ================= */
const TG=[['但你的選擇，還在','線上','。'],['一百年後，有人會','挖到你','。'],['你想被','怎麼記得','？'],['告別，才剛剛','上線','。']];
const GLY='留轉歸移存化生遷墓祭香燈魂骨蓮光';
const tgEl=$('#tgLine'); let tgI=0;
function tgShow(k){ if(!tgEl) return; const [a,em,b]=TG[k], full=a+em+b; const N=full.length; let f=0;
  const paint=n=>{ let h=''; for(let i=0;i<N;i++){ const ch=i<n?full[i]:(i<n+6?GLY[(Math.random()*GLY.length)|0]:''); const inEm=i>=a.length&&i<a.length+em.length;
      h+=(inEm?'<em>':'')+(i>=n&&ch?`<span class="tg-x">${ch}</span>`:ch)+(inEm?'</em>':''); } tgEl.innerHTML=h.replace(/<\/em><em>/g,''); };
  if(RM){ tgEl.innerHTML=`${a}<em>${em}</em>${b}`; return; }
  const tick=()=>{ f++; paint(Math.floor(f/2)); if(Math.floor(f/2)<N) requestAnimationFrame(tick); else tgEl.innerHTML=`${a}<em>${em}</em>${b}`; }; tick(); }
if(tgEl){ setTimeout(()=>tgShow(0),500); setInterval(()=>{ if($('#gate').hidden||document.hidden) return; tgI=(tgI+1)%TG.length; tgShow(tgI); },4600); }

/* 章節頁籤：黏在頂端時才出現背後柔霧 */
let stT=0; const stuck=()=>{ stT=0; const hud=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hud'))||56;
  $$('.scene:not([hidden]) .chapnav').forEach(n=>n.classList.toggle('stuck',n.getBoundingClientRect().top<=hud+1&&scrollY>200)); };
addEventListener('scroll',()=>{ if(!stT) stT=requestAnimationFrame(stuck); },{passive:true}); addEventListener('hashchange',()=>setTimeout(stuck,500));

/* ================= 場景導航列 ================= */
const SC=$$('.scene').map(s=>({id:s.id,nm:s.dataset.name.split(' · ')[0],en:(s.dataset.name.split(' · ')[1]||'').toUpperCase(),c:s.dataset.acc}));
const REALMS={underground:['u1','u2','u3','u4'],translation:['t1','t2','t3','t4'],symbiosis:['s1','s2','s3','s4'],beyond:['b1','b2','b3','b4']};
const dock=document.createElement('nav'); dock.className='dock'; dock.setAttribute('aria-label','場景切換');
dock.innerHTML=`<button class="dk-arrow" data-dir="-1" aria-label="上一個場景">‹</button><div class="dk-track">${SC.map((s,i)=>`<a href="#${s.id}" data-s="${s.id}" class="${REALMS[s.id]?'realm':''}" style="--c:${s.c}" aria-label="${s.nm}"><i></i><span class="dk-lb">${s.nm}<small>${String(i+1).padStart(2,'0')} · ${s.en}</small></span></a>`).join('')}</div><button class="dk-arrow" data-dir="1" aria-label="下一個場景">›</button><div class="dk-now" aria-live="polite"></div><span class="dk-key" aria-hidden="true">← →</span>`;
document.body.appendChild(dock);
const cur=()=>{ const id=(location.hash||'#gate').slice(1); const i=SC.findIndex(s=>s.id===id); return i<0?0:i; };
let lastIdx=cur();
function renderDock(){
  let st={clear:{}}; try{ st=Object.assign(st,JSON.parse(localStorage.getItem('goodbai-levels')||'{}')); }catch(e){}
  const i=cur();
  $$('.dk-track a',dock).forEach((a,k)=>{ const id=a.dataset.s; a.classList.toggle('on',k===i); a.setAttribute('aria-current',k===i?'page':'false');
    if(REALMS[id]){ const n=REALMS[id].filter(c=>st.clear&&st.clear[c]).length; a.style.setProperty('--p',n/4); a.classList.toggle('done',n===4); $('small',a).textContent=`${String(k+1).padStart(2,'0')} · 已通過 ${n} / 4 關`; } });
  $('.dk-now',dock).innerHTML=`<span>${String(i+1).padStart(2,'0')} / ${String(SC.length).padStart(2,'0')}</span><b>${SC[i].nm}</b>`;
  $('[data-dir="-1"]',dock).disabled=i===0; $('[data-dir="1"]',dock).disabled=i===SC.length-1;
  document.documentElement.style.setProperty('--sdir',Math.sign(i-lastIdx)); lastIdx=i;
}
const step=(d,x,y)=>{ const i=cur()+d; if(i<0||i>=SC.length) return; setV(x??(d>0?innerWidth-30:30),y??innerHeight/2); location.hash=SC[i].id; };
$$('.dk-arrow',dock).forEach(b=>b.onclick=e=>step(+b.dataset.dir,e.clientX,e.clientY));
addEventListener('hashchange',renderDock); document.addEventListener('gb',()=>setTimeout(renderDock,1300)); renderDock();

// 任何點擊都記住位置：光圈從這裡擴散
document.addEventListener('click',e=>{ if(e.clientX||e.clientY) setV(e.clientX,e.clientY); },true);

// 鍵盤 ← →
addEventListener('keydown',e=>{ if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey) return; const t=e.target;
  if(t.closest&&t.closest('input,textarea,select,[contenteditable],.lab,#beacon,#chry,#gallLab,#lab')) return;
  if(e.key==='ArrowRight'){ step(1); } else if(e.key==='ArrowLeft'){ step(-1); } });

// 手機：左右滑動
let tx=null,ty=0,tt=0,tOk=true;
addEventListener('touchstart',e=>{ const t=e.touches[0]; tx=t.clientX; ty=t.clientY; tt=performance.now();
  tOk=!e.target.closest('canvas,input,textarea,.lab,#xray,#hot,.map,.reel,.dock,#beacon,#chry,#gallLab,.chat'); },{passive:true});
addEventListener('touchend',e=>{ if(tx===null||!tOk) return; const t=e.changedTouches[0], dx=t.clientX-tx, dy=t.clientY-ty;
  if(Math.abs(dx)>90&&Math.abs(dy)<60&&performance.now()-tt<650) step(dx<0?1:-1,t.clientX,t.clientY); tx=null; },{passive:true});

/* ================= 玩法提示：每個任務都標出「在哪裡、怎麼做」 ================= */
const HOW={
  scan:['[data-scan]','點按鈕','按下面的掃描按鈕，等黑色視窗裡的文字跑完就算完成'],
  ask:['.ask','按住','用滑鼠或手指按住下面這段問題「不要放」，旁邊的圓圈跑滿一圈（約 1.3 秒）就收進問題簿'],
  reel:['#reel','點選','依序點下方 ①②③④ 四個步驟按鈕，四個都點過就算完成'],
  relic:['[data-relic]','點圖片','點下面任何一件遺物的圖片，右側會滑出鑑定抽屜；看過 3 件就算完成',1],
  xray:['#xray','移動','把滑鼠移到照片上來回移動（手機用手指拖），透鏡會看見墓室內部；移動一段距離就算完成'],
  pin:['#hot','點光點','點照片上的數字光點 1～5，每點一個右邊會出現說明；5 個都點過就算完成'],
  chip:['.chip','點亮','點下面每一個標籤，讓它亮起來；全部亮起就算完成',1],
  move:['#lab','按按鈕','按實驗台的「模擬暴雨」或「地下水上升」，看保存艙自己搬到安全的墓室，搬過一次就算完成'],
  card:['.card.code','翻卡片','點每一張卡片，翻開背面的機制說明；全部翻開就算完成',1],
  chain:['[data-chain]','依序點','從最左邊第一格開始往右點，點到最後一格就完成反向解讀'],
  mode:['#modes','切換','點火、水、天三個按鈕，三種轉化都試過就算完成'],
  open:['#chry','陪伴','每一個「七」選一句話（或自己寫），按「留下這句，前進七日」；走到第 49 天開殼就算完成'],
  implant:['#gallLab','點枝條','直接點樹枝植入癭種，再拖動年份滑桿或按「快轉 5 年」；看到螞蟻、山雀或苔蘚搬進空癭就算完成'],
  echo:['#prompts','說話','點選下面任一句話送出，和回聲室說 3 句就算完成'],
  recv:['#beacon','等收訊','訊標會自己繞行，經過家人城市時會收到訊息（可按「加快軌道」）；收到 3 則就算完成']
};
function findT(ch,t){ const h=HOW[t]; if(!h) return null; const el=$(h[0],ch); if(!el) return null;
  if(h[3]){ // 多個項目：標在第一組項目的正上方（它的容器）
    const p=el.parentElement; return p&&p!==ch&&!p.classList.contains('chap-body')?p:el; }
  return el; }
function setupHow(){
  $$('.chap').forEach(ch=>{ const bar=$('.lvbar',ch); if(!bar) return;
    if(!$('.lv-tip',bar)){ const tip=document.createElement('p'); tip.className='lv-tip'; tip.textContent='點任務名稱 → 直接帶你到要玩的地方'; $('.lv-txt',bar).appendChild(tip); }
    const seen=new Set();
    $$('li[data-t]',bar).forEach(li=>{ const t=li.dataset.t, el=findT(ch,t); if(!el||seen.has(el)) return; seen.add(el);
      const h=HOW[t]; const pill=document.createElement('div'); pill.className='how'; pill.dataset.t=t; pill.innerHTML=`<b>${h[1]}</b><span>${h[2]}</span><em class="how-n"></em>`;
      if(el.matches('[data-scan]')&&el.closest('.row')) el.closest('.row').before(pill); else el.before(pill); });
    syncHow(ch); });
}
function syncHow(ch){ $$('.how',ch).forEach(p=>{ const li=$(`.lvbar li[data-t="${p.dataset.t}"]`,ch); const done=!!(li&&li.classList.contains('ok'))||ch.classList.contains('cleared');
  const was=p.classList.contains('done'); p.classList.toggle('done',done); const em=li&&$('em',li); $('.how-n',p).textContent=done?'完成！':(em?em.textContent:'');
  if(done&&!was&&p.dataset.ready){ p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); } p.dataset.ready=1; }); }
document.addEventListener('gb',e=>{ const ch=document.getElementById(e.detail.chap); if(!ch) return; setTimeout(()=>syncHow(ch),60); const p=$(`.how[data-t="${e.detail.t}"]`,ch); if(p&&!p.classList.contains('done')){ p.classList.remove('tick'); void p.offsetWidth; p.classList.add('tick'); } });
document.addEventListener('click',e=>{ const li=e.target.closest('.lvbar li[data-t]'); if(!li) return; const ch=li.closest('.chap'); const el=findT(ch,li.dataset.t); if(!el) return;
  if(ch.classList.contains('locked')){ $('.seal',ch)&&$('.seal',ch).scrollIntoView({behavior:RM?'auto':'smooth',block:'center'}); return; }
  const pill=$(`.how[data-t="${li.dataset.t}"]`,ch)||el; pill.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});
  el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); setTimeout(()=>el.classList.remove('ping'),2400); });
setupHow();

/* 第一次登上每座島：三步玩法卡 */
const COACH='goodbai-coach';
function coach(id){ if(!REALMS[id]) return; let seen={}; try{ seen=JSON.parse(localStorage.getItem(COACH)||'{}'); }catch(e){}
  if(seen.any) return; seen.any=1; try{ localStorage.setItem(COACH,JSON.stringify(seen)); }catch(e){}
  const c=document.createElement('div'); c.className='coach'; c.setAttribute('role','dialog'); c.setAttribute('aria-label','怎麼玩');
  c.innerHTML=`<div class="coach-in"><span class="mono">HOW TO PLAY · 怎麼玩</span><h3>每座島有四關，一關一關解開</h3><ol>
    <li><span>看每章上方的<em>任務條</em>：這一關要完成哪幾件事。點任務名稱，會直接帶你到那裡。</span></li>
    <li><span>找到<em>深色小標籤</em>（點一下／按住／移動⋯）的地方動手玩；完成的任務會打勾。</span></li>
    <li><span>任務全部完成就<em>通關</em>，下一關的封印自動解開。四關都過，蓋上這座島的印記。</span></li></ol>
    <button class="btn">開始探索</button><p class="mono" style="margin-top:12px;text-align:center;opacity:.6">底部導航列可隨時換場景 · 鍵盤 ← → · 手機左右滑</p></div>`;
  document.body.appendChild(c); const close=()=>c.remove(); $('.btn',c).onclick=close; c.onclick=e=>{ if(e.target===c) close(); };
  addEventListener('keydown',function k(e){ if(e.key==='Escape'){ close(); removeEventListener('keydown',k); } }); $('.btn',c).focus(); }
addEventListener('hashchange',()=>setTimeout(()=>coach((location.hash||'').slice(1)),900));
coach((location.hash||'').slice(1));
})();
