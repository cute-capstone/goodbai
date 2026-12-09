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
  // 滑鼠／陀螺儀：神龕立體傾斜
  addEventListener('pointermove',e=>{ if($('#gate').hidden||RM) return; const x=e.clientX/innerWidth-.5, y=e.clientY/innerHeight-.5;
    shrine.style.transform=`rotateY(${x*14}deg) rotateX(${-y*10}deg)`; });

}

/* ================= 標語：輪播＋解碼字效 ================= */
const TG=[['But your choices are still ','online','.'],['A hundred years from now, someone will ','dig you up','.'],['How do you want to be ','remembered','?'],['Your farewell has only just ','gone live','.']];
const GLY='ABCDEFGHJKLMNOPRSTUVWXYZ0123456789#/*+';
const tgEl=$('#tgLine'); let tgI=0;
function tgShow(k){ if(!tgEl) return; const [a,em,b]=TG[k], full=a+em+b; const N=full.length; let f=0;
  const paint=n=>{ let h=''; for(let i=0;i<N;i++){ const ch=i<n?full[i]:(i<n+6?GLY[(Math.random()*GLY.length)|0]:''); const inEm=i>=a.length&&i<a.length+em.length;
      h+=(inEm?'<em>':'')+(i>=n&&ch?`<span class="tg-x">${ch}</span>`:ch)+(inEm?'</em>':''); } tgEl.innerHTML=h.replace(/<\/em><em>/g,''); };
  if(RM){ tgEl.innerHTML=`${a}<em>${em}</em>${b}`; return; }
  const tick=()=>{ f++; paint(f); if(f<N) requestAnimationFrame(tick); else tgEl.innerHTML=`${a}<em>${em}</em>${b}`; }; tick(); }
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
  tOk=!e.target.closest('#intro,canvas,input,textarea,.lab,#xray,#hot,.map,.reel,.ug-rail,.ug-probe,.dock,#beacon,#chry,#gallLab,.chat'); },{passive:true});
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
  move:['#lab','拉桿','把「降雨強度」往右拉，或按「模擬暴雨」，看保存艙自己搬到安全的墓室，搬過一次就算完成'],
  probe:['#ugProbe .ug-hold','按住','按住「掃描」不放，掃描線會一層層往地底推進；掃到最底（−14m）就完成'],
  life:['#ugLife .ug-rail','拖曳','把時間軸從左拖到最右邊（或點最後一格），看完一座墓的一生就完成'],
  era:['#ugEra .ug-rail','拖曳','把年代拉桿拖到最右邊的「今天」就完成'],
  type:['#tbRead .tb-types','點墓型','點任一種墓型看它說了什麼；讀過 3 種就算完成'],
  tomb:['#tomb','蓋墓','選一種墓型，把紋樣放到模型上，再選一百年後的情境，就算蓋好'],
  charm:['#charm','擲筊','把紋樣變成珠子、擲筊，印出收據就算完成'],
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

/* ================= 入境：長按進入下一頁 ================= */
const hb=document.getElementById('holdBtn');
if(hb){
  const root=document.documentElement, lb=document.getElementById('holdLb'), sub=document.getElementById('holdSub'), idleLb=document.getElementById('holdIdle'), HOLD=2200;
  const label=(a,b)=>{ if(b==='KEEP HOLDING'){ idleLb.textContent=b; return; } lb.textContent=a; sub.textContent=b; }, idle=()=>{ idleLb.textContent='HOLD TO ENTER'; };
  let p=0, on=false, raf=0, last=0, done=false, lbT=0, buzzT=0;
  const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;   // 前後慢、中間快，拉近感比較自然
  // 震動：幅度隨進度指數成長（一開始幾乎感覺不到，最後很劇烈）
  const shake=v=>{ if(RM||v<=0){ root.style.setProperty('--shx','0px'); root.style.setProperty('--shy','0px'); root.style.setProperty('--shr','0deg'); return; }
    const a=Math.pow(v,2.4)*26+v*1.2, r=Math.pow(v,3)*2.2, j=()=>Math.random()*2-1;
    root.style.setProperty('--shx',(j()*a).toFixed(2)+'px'); root.style.setProperty('--shy',(j()*a).toFixed(2)+'px'); root.style.setProperty('--shr',(j()*r).toFixed(2)+'deg'); };
  const set=v=>{ p=v; const e=ease(v); root.style.setProperty('--ghp',e.toFixed(3)); root.classList.toggle('gh-live',v>0.001&&!done); root.style.setProperty('--ghw',(Math.pow(v,3.2)*.75).toFixed(3));
    shake(on?v:v*.4);
    if(on) label(String(Math.round(v*100)).padStart(3,'0'),'ENTERING'); };
  const tick=t=>{ const dt=last?Math.min(250,t-last):16; last=t;   // 用真實經過時間計算，畫面慢時進度也不會卡住
    set(Math.max(0,Math.min(1,p+(on?dt/HOLD:-dt/500))));
    if(on && navigator.vibrate && t-buzzT>140){ buzzT=t; try{ navigator.vibrate(Math.round(6+p*45)); }catch(e){} }   // 手機：越按越強的震動回饋
    if(p>=1){ finish(); return; }
    if(on||p>0) raf=requestAnimationFrame(tick); else { raf=0; last=0; shake(0); } };
  const loop=()=>{ if(!raf){ last=0; raf=requestAnimationFrame(tick); } };
  const start=e=>{ if(done) return; if(e&&e.button>0) return; e&&e.preventDefault();
    // 鎖定這次按壓：畫面震動、放大時按鈕會移開游標，不鎖定的話瀏覽器會判定「離開按鈕」而中斷
    if(e&&e.pointerId!=null){ try{ hb.setPointerCapture(e.pointerId); }catch(err){} }
    clearTimeout(lbT); idle(); on=true; root.classList.add('gh-on','gh-live'); loop(); };
  const stop=()=>{ if(!on) return; on=false; root.classList.remove('gh-on');
    if(!done){ if(p>0.02) label('HOLD','KEEP HOLDING'); clearTimeout(lbT); lbT=setTimeout(()=>{ if(!on) idle(); },1500); } loop(); };
  function finish(){ done=true; on=false; cancelAnimationFrame(raf); raf=0; shake(0); root.classList.remove('gh-on'); root.classList.add('gh-done');
    try{ navigator.vibrate&&navigator.vibrate(120); }catch(e){}
    const r=hb.getBoundingClientRect(); setV(r.left+r.width/2,r.top+r.height/2);
    setTimeout(()=>{ location.hash='atlas'; },RM?0:650); }
  hb.addEventListener('pointerdown',start);
  addEventListener('pointerup',stop); addEventListener('pointercancel',stop); hb.addEventListener('lostpointercapture',stop);
  hb.addEventListener('contextmenu',e=>e.preventDefault());
  // 鍵盤：按住 Enter／空白鍵
  hb.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&!e.repeat){ e.preventDefault(); start(); } });
  hb.addEventListener('keyup',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); stop(); } });
  hb.addEventListener('blur',stop);
  // 給手掌偵測（palm.js）用：偵測到張開的手掌＝按住，手放下＝放開
  window.gbHold={ start:()=>start(), stop:()=>stop(), get active(){ return on; }, get done(){ return done; } };
  // 回到首頁時重置
  new MutationObserver(()=>{ if(!document.getElementById('gate').hidden){ done=false; root.classList.remove('gh-done','gh-on','gh-live'); set(0); idle(); }
      else { root.classList.remove('gh-on'); root.style.setProperty('--ghp','0'); root.style.setProperty('--ghw','0'); shake(0); } })
    .observe(document.getElementById('gate'),{attributes:true,attributeFilter:['hidden']});
  // 保險：轉場還沒完成就又回到首頁時，也要重置
  addEventListener('hashchange',()=>setTimeout(()=>{ const h=location.hash; if(done && (!h||h==='#gate') && !document.getElementById('gate').hidden){
    done=false; root.classList.remove('gh-done','gh-on','gh-live'); set(0); idle(); } },500));
}

/* ================= 入境：背景影片只在首頁播放 ================= */
const gv=document.getElementById('gateVideo');
if(gv){
  const show=()=>gv.classList.add('ready');
  gv.addEventListener('playing',show); if(gv.readyState>=3) show();
  const sync=()=>{ const onGate=!document.getElementById('gate').hidden && !document.hidden;
    if(onGate){ const p=gv.play(); p&&p.catch(()=>{}); } else gv.pause(); };
  new MutationObserver(sync).observe(document.getElementById('gate'),{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',sync); sync();
}
})();
