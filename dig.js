/* 地下留痕：往下滑像往地下挖。
   ・地表線以下鋪出土層剖面（表土 → 回填土 → 黏土 → 砂礫 → 岩盤），越深顏色越深
   ・中間是開挖的探坑，內容在坑裡讀起來仍然清楚
   ・左側深度尺跟著捲動；往下捲時有土屑從上方落下 */
(()=>{
const sec=document.getElementById('underground'); if(!sec) return;
const hero=sec.querySelector('.realm-hero');
const MAXD=8, NCH=4;   // 最深 8 公尺（示意）；四章各挖 2 公尺
const LAYERS=[
  {t:0,   c:'#9b9a9c', n:'表土 TOPSOIL'},
  {t:.06, c:'#7d7c7e', n:'回填土 BACKFILL'},
  {t:.25, c:'#5c5b5d', n:'黏土 CLAY'},
  {t:.5,  c:'#3f3e40', n:'砂礫 GRAVEL'},
  {t:.75, c:'#262628', n:'岩盤 BEDROCK'}];
/* 現在在第幾章（一次只顯示一章；每換一章就往下挖一層） */
const chs=['u1','u2','u3','u4'].map(id=>document.getElementById(id));
const chapIdx=()=>Math.max(0,chs.findIndex(c=>c&&!c.hidden));
const layerAt=f=>{ let L=LAYERS[0]; LAYERS.forEach(x=>{ if(f>=x.t) L=x; }); return L; };
const NS='http://www.w3.org/2000/svg';
const earth=document.createElement('div'); earth.className='ug-earth'; earth.setAttribute('aria-hidden','true');
sec.prepend(earth);
const gauge=document.createElement('div'); gauge.className='ug-gauge'; gauge.setAttribute('aria-hidden','true');
gauge.innerHTML='<span class="rule"><i></i></span><b>0.0 m</b><small>表土 TOPSOIL</small>';
document.body.append(gauge);
const dust=document.createElement('canvas'); dust.id='ugDust'; dust.setAttribute('aria-hidden','true'); sec.append(dust);

let top0=0, H=0, W=0;
function rnd(seed){ return ()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }; }
const el=(n,a)=>{ const e=document.createElementNS(NS,n); for(const k in a) e.setAttribute(k,a[k]); return e; };

function draw(){
  const sr=sec.getBoundingClientRect(), hr=hero.getBoundingClientRect();
  const nav=sec.querySelector('[data-chapnav]'), wrap=sec.querySelector('.wrap');
  top0=nav&&wrap?Math.round(wrap.offsetTop+nav.offsetTop+nav.offsetHeight+18):Math.round(hr.bottom-sr.top+10); W=sec.clientWidth; H=sec.scrollHeight-top0;
  if(H<200||!W) return;
  earth.style.top=top0+'px'; earth.style.height=H+'px'; earth.innerHTML='';
  const r=rnd(20261209+chapIdx()*977), s=el('svg',{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:'none'});
  /* 畫法：地質柱狀圖。每一層土用一種線條圖例表示，白底黑線，不上顏色 */
  const INK='#2b2b2d', defs=el('defs',{});
  const pat=(id,w,h,kids,rot)=>{ const p=el('pattern',{id,width:w,height:h,patternUnits:'userSpaceOnUse'}); if(rot) p.setAttribute('patternTransform',`rotate(${rot})`); kids.forEach(k=>p.append(k)); defs.append(p); };
  const ln=(x1,y1,x2,y2,w=.7)=>el('line',{x1,y1,x2,y2,stroke:INK,'stroke-width':w,'stroke-linecap':'round'});
  const dot=(cx,cy,rr)=>el('circle',{cx,cy,r:rr,fill:INK});
  const ring=(cx,cy,rr)=>el('circle',{cx,cy,r:rr,fill:'none',stroke:INK,'stroke-width':.7});
  pat('ugP0',22,22,[dot(3,4,.75),dot(14,9,.6),dot(8,17,.7),dot(19,19,.5)]);                                   // 表土：疏點
  pat('ugP1',30,24,[ln(2,5,8,3),ln(16,8,23,9),ln(6,15,11,18),ln(20,19,27,16),dot(26,4,.7),dot(13,13,.6)]);      // 回填土：亂向短線
  pat('ugP2',40,7,[ln(0,3.5,26,3.5,.75),ln(31,3.5,40,3.5,.75)]);                                               // 黏土：水平斷線
  pat('ugP3',20,18,[ring(5,5,2.4),dot(14,4,.9),ring(15,13,1.6),dot(4,14,.7),dot(10,10,.5)]);                   // 砂礫：圈＋點
  pat('ugP4',9,9,[ln(0,4.5,9,4.5,.8)],45); pat('ugP4b',9,9,[ln(0,4.5,9,4.5,.8)],-45);                          // 岩盤：交叉斜線
  s.append(defs);
  const ci=chapIdx(), f0=ci/NCH, f1=(ci+1)/NCH;
  const slice=LAYERS.map((L,i)=>({...L,i,y:(L.t-f0)/(f1-f0)})).filter(L=>L.y<1);
  const first=slice.filter(L=>L.y<=0).pop(); slice.forEach(L=>{ if(L.y<0) L.y=-1; }); if(first) first.y=0;
  s.append(el('rect',{x:0,y:0,width:W,height:H,fill:'#fff'}));
  slice.filter(L=>L.y>=0).forEach((L)=>{ const i=L.i;
    const y0=L.y*H, amp=i?8+i*2:3, ph=r()*6, f=.004+r()*.004;
    let top=`M0 ${y0}`; for(let x=0;x<=W;x+=20) top+=` L${x} ${(y0+Math.sin(x*f+ph)*amp+Math.sin(x*f*2.7+ph*2)*amp*.4).toFixed(1)}`;
    const d=top+` L${W} ${H} L0 ${H}Z`;
    s.append(el('path',{d,fill:'#fff'}));
    s.append(el('path',{d,fill:`url(#ugP${i})`,opacity:(.5+i*.1).toFixed(2)}));
    if(i===4) s.append(el('path',{d,fill:'url(#ugP4b)',opacity:.6}));
    if(L.y>0) s.append(el('path',{d:top,fill:'none',stroke:INK,'stroke-width':1.2}));
  });
  // 卵石：只畫輪廓，越深越多、越大
  const g=el('g',{fill:'#fff',stroke:INK,'stroke-width':.9});
  const n=Math.round(W*H/26000);
  for(let k=0;k<n;k++){ const y=r()*H, dep=(ci+y/H)/NCH; if(r()>.25+dep*.9) continue;
    const x=r()*W, sz=3+r()*(4+dep*16), rot=(r()*180).toFixed(0);
    g.append(el('ellipse',{cx:x.toFixed(1),cy:y.toFixed(1),rx:(sz*1.5).toFixed(1),ry:sz.toFixed(1),transform:`rotate(${rot} ${x.toFixed(0)} ${y.toFixed(0)})`})); }
  s.append(g);
  // 樹根：從地表往下長
  const roots=el('g',{fill:'none',stroke:INK,'stroke-linecap':'round'});
  const branch=(x,y,a,len,w,depth)=>{ if(depth>5||len<6) return; const x2=x+Math.cos(a)*len, y2=y+Math.sin(a)*len;
    roots.append(el('path',{d:`M${x.toFixed(1)} ${y.toFixed(1)} Q${((x+x2)/2+(r()-.5)*len*.4).toFixed(1)} ${((y+y2)/2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,'stroke-width':w.toFixed(2)}));
    const k=1+(r()<.55?1:0); for(let j=0;j<k;j++) branch(x2,y2,a+(r()-.5)*1.1,len*(.6+r()*.25),w*.68,depth+1); };
  const nr=Math.max(4,Math.round(W/180));
  if(ci===0) for(let k=0;k<nr;k++) branch(r()*W,0,Math.PI/2+(r()-.5)*.5,40+r()*60,1.6,0);
  s.append(roots);
  earth.append(s);
  const pit=document.createElement('div'); pit.className='pit'; earth.append(pit);
  const gl=document.createElement('div'); gl.className='ug-gl'; gl.innerHTML=ci?`<span>−${(ci*MAXD/NCH).toFixed(2)} m · 第 ${ci+1} 層</span><span>繼續往下 ↓ CH.0${ci+1}</span>`:'<span>GL ±0.00 m · 地表</span><span>挖掘開始 ↓ EXCAVATION</span>'; earth.append(gl);
  slice.filter(L=>L.y>0).forEach(L=>{ const t=document.createElement('span'); t.className='ug-layer-tag'; t.style.top=(L.y*H+18)+'px'; t.textContent=L.n; earth.append(t); });
  if(first){ const t=document.createElement('span'); t.className='ug-layer-tag'; t.style.top='110px'; t.textContent=first.n; earth.append(t); }
}

/* 深度尺與土屑 */
const rule=gauge.querySelector('i'), num=gauge.querySelector('b'), lab=gauge.querySelector('small');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cx=dust.getContext('2d'); let parts=[], lastY=scrollY, raf=0;
function fitDust(){ dust.width=innerWidth*Math.min(devicePixelRatio,2); dust.height=innerHeight*Math.min(devicePixelRatio,2); }
function tick(){
  raf=0;
  if(sec.hidden){ gauge.classList.remove('on'); return; }
  const er=earth.getBoundingClientRect(), mid=innerHeight*.5;
  const p=Math.min(1,Math.max(0,(mid-er.top)/(er.height||1)));
  const inEarth=er.top<mid&&er.bottom>innerHeight*.3;
  gauge.classList.toggle('on',inEarth);
    const f=(chapIdx()+p)/NCH;
  gauge.querySelector('.rule').style.setProperty('--p',f.toFixed(4));
  num.textContent='−'+(f*MAXD).toFixed(1)+' m'; lab.textContent=layerAt(f).n;
  // 往下捲：從畫面上緣兩側掉下土屑
  const dy=scrollY-lastY; lastY=scrollY;
  if(!still&&inEarth&&dy>0){ const k=Math.min(14,Math.round(dy/18)+1), d=Math.min(devicePixelRatio,2);
    for(let i=0;i<k;i++){ const side=Math.random()<.5, x=side?Math.random()*innerWidth*.18:innerWidth*(.82+Math.random()*.18);
      parts.push({x:x*d,y:-10,vx:(Math.random()-.5)*.6*d,vy:(1+Math.random()*2)*d,r:(1+Math.random()*2.6)*d,c:layerAt((chapIdx()+.5)/NCH).c,life:1}); } }
  if(parts.length) anim();
}
let animOn=false;
function anim(){ if(animOn) return; animOn=true;
  const step=()=>{ cx.clearRect(0,0,dust.width,dust.height);
    parts=parts.filter(q=>q.life>0&&q.y<dust.height+20);
    parts.forEach(q=>{ q.vy+=.12; q.x+=q.vx; q.y+=q.vy; q.life-=.008;
      cx.globalAlpha=Math.max(0,q.life); cx.fillStyle=q.c; cx.beginPath(); cx.arc(q.x,q.y,q.r,0,Math.PI*2); cx.fill();
      cx.strokeStyle='rgba(30,30,32,.4)'; cx.lineWidth=1; cx.stroke(); });
    cx.globalAlpha=1;
    if(parts.length) requestAnimationFrame(step); else animOn=false; };
  requestAnimationFrame(step); }
addEventListener('scroll',()=>{ if(!raf) raf=requestAnimationFrame(tick); },{passive:true});

/* 島的內容會展開收合，高度改變時重畫 */
let t; const redraw=()=>{ clearTimeout(t); t=setTimeout(()=>{ if(!sec.hidden){ draw(); tick(); } },120); };
new ResizeObserver(redraw).observe(sec);
addEventListener('resize',()=>{ fitDust(); redraw(); });
new MutationObserver(()=>{ if(!sec.hidden) redraw(); else gauge.classList.remove('on'); }).observe(sec,{attributes:true,attributeFilter:['hidden']});
/* 換章＝往下挖一層：土層往上推、土屑落下 */
let lastCh=chapIdx();
new MutationObserver(()=>{ const c=chapIdx(); if(c===lastCh) return; const down=c>lastCh; lastCh=c;
  draw(); tick(); earth.classList.remove('dig','up'); void earth.offsetWidth; earth.classList.add(down?'dig':'up');
  if(!still&&down){ const d=Math.min(devicePixelRatio,2); for(let i=0;i<70;i++) parts.push({x:Math.random()*innerWidth*d,y:(-20-Math.random()*innerHeight*.3)*d,vx:(Math.random()-.5)*d,vy:(1+Math.random()*3)*d,r:(1+Math.random()*3)*d,c:layerAt((c+.3)/NCH).c,life:1}); anim(); }
}).observe(sec,{subtree:true,attributes:true,attributeFilter:['hidden']});

/* 章節編排：章號改成這章挖到的深度、章名拆成直書主名＋一句副標、換章連結改成「往下挖／回上一層」 */
function restyle(){
  chs.forEach((c,i)=>{ if(!c||c.dataset.ugStyled) return; const h=c.querySelector('.chap-h'), h3=h&&h.querySelector('h3'), n=h&&h.querySelector('.n'); if(!h3) return;
    c.dataset.ugStyled='1';
    const band=`${i*MAXD/NCH}–${(i+1)*MAXD/NCH} m`;
    if(n){ n.textContent=band; n.setAttribute('aria-label','深度 '+band); }
    const [main,sub]=h3.textContent.split('：');
    if(sub){ h3.textContent=main; const p=document.createElement('p'); p.className='ug-sub'; p.textContent=sub; h3.after(p); } });
  const nav=sec.querySelector('[data-chapnav]');
  if(nav) nav.querySelectorAll('a').forEach((a,i)=>{ const m=a.querySelector('.mono'); if(m&&!m.dataset.d){ m.dataset.d=1; m.textContent=`${i*MAXD/NCH}–${(i+1)*MAXD/NCH} m`; } });
  sec.querySelectorAll('.ug-pager button[data-go]').forEach(b=>{ if(b.dataset.dir) return;
    const to=chs.findIndex(c=>c&&c.id===b.dataset.go), from=chs.findIndex(c=>c&&c.contains(b)), down=to>from, name=b.textContent.replace(/[←→]/g,'').trim();
    b.dataset.dir=down?'down':'up'; b.innerHTML=`<small>${down?'往下挖':'回到上一層'}</small>${name}`; });
  sec.querySelectorAll('.tb-read3 .tb-k').forEach(k=>{ const m=k.textContent.match(/p\.\s?\d+/); if(m&&k.textContent!==m[0]) k.textContent=m[0]; });
}
new MutationObserver(()=>{ if(!sec.hidden) restyle(); }).observe(sec,{childList:true,subtree:true});
restyle();
fitDust(); redraw();
})();
