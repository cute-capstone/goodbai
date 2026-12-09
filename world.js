/* GOOD拜 未知國度 — 場景引擎與互動 */
(()=>{
'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const TAU = Math.PI*2;
const emit=(t,el,key)=>document.dispatchEvent(new CustomEvent('gb',{detail:{t,chap:el&&el.closest?(el.closest('.chap')||{}).id:el,key}}));
document.addEventListener('gb-stamp',e=>stamp(e.detail));
const esc = s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ================= 通行印記（只存在這位訪客的瀏覽器） ================= */
const STAMPS = [
  {id:'underground',nm:'地下留痕',c:'#ff9fd8'},{id:'translation',nm:'身體轉譯',c:'#9fd4ff'},
  {id:'symbiosis',nm:'回歸共生',c:'#9ff0c2'},{id:'beyond',nm:'異域續存',c:'#8ea0ff'},
  {id:'century',nm:'百年之井',c:'#ffe29a'},{id:'oracle',nm:'擇終殿',c:'#d9c7ff'}];
let PASS = {stamps:{},ticket:null,century:null};
try{ const v=JSON.parse(localStorage.getItem('goodbai-pass')||'null'); if(v) PASS=Object.assign(PASS,v); }catch(e){}
function savePass(){ try{ localStorage.setItem('goodbai-pass',JSON.stringify(PASS)); }catch(e){} renderHudStamps(); }
function stamp(id){ if(PASS.stamps[id]) return; PASS.stamps[id]=Date.now(); savePass(); toast(`獲得印記：${STAMPS.find(s=>s.id===id).nm}`); }
function renderHudStamps(){ $('#hudStamps').innerHTML = STAMPS.map(s=>`<b class="${PASS.stamps[s.id]?'on':''}" style="color:${s.c}"></b>`).join(''); }
function toast(t){
  const d=document.createElement('div'); d.className='glass mono';
  d.style.cssText='position:fixed;left:50%;bottom:max(24px,env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:90;padding:12px 18px;border-radius:999px;color:var(--fg);transition:opacity .6s,transform .6s';
  d.textContent='✦ '+t; document.body.appendChild(d);
  setTimeout(()=>{d.style.opacity='0';d.style.transform='translate(-50%,10px)'},2400); setTimeout(()=>d.remove(),3100);
}

/* ================= 生成造型（珠光立體感） ================= */
const HOLO = ['#ffc7ec','#b9f5d6','#bfe0ff','#d9c7ff'];
function sphere(c,x,y,r,c1,c2,a=1){
  c.save(); c.globalAlpha=a;
  const g=c.createRadialGradient(x-r*.38,y-r*.42,r*.05,x,y,r);
  g.addColorStop(0,'#ffffff'); g.addColorStop(.22,c1); g.addColorStop(.78,c2); g.addColorStop(1,shade(c2,-.35));
  c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
  c.globalAlpha=a*.5; c.strokeStyle='#fff'; c.lineWidth=Math.max(1,r*.04); c.beginPath(); c.arc(x,y,r*.92,Math.PI*.15,Math.PI*.55); c.stroke();
  c.restore();
}
function shade(hex,k){ const n=parseInt(hex.slice(1),16); let r=n>>16,g=n>>8&255,b=n&255;
  const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k))); return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1); }
function holoGrad(c,x0,y0,x1,y1,shift=0){ const g=c.createLinearGradient(x0,y0,x1,y1); for(let i=0;i<=4;i++) g.addColorStop(i/4,HOLO[(i+Math.floor(shift))%4]); return g; }
function blobPath(c,cx,cy,R,t,k=[.08,.05,.04]){ c.beginPath(); for(let i=0;i<=72;i++){const a=i/72*TAU; const r=R*(1+k[0]*Math.sin(3*a+t)+k[1]*Math.sin(5*a-1.3*t)+k[2]*Math.sin(2*a+.7*t)); const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r; i?c.lineTo(x,y):c.moveTo(x,y);} c.closePath(); }
function capsule(c,x,y,w,h,ang,c1,c2){
  c.save(); c.translate(x,y); c.rotate(ang);
  const r=h/2; c.beginPath(); c.moveTo(-w/2+r,-r); c.lineTo(w/2-r,-r); c.arc(w/2-r,0,r,-Math.PI/2,Math.PI/2); c.lineTo(-w/2+r,r); c.arc(-w/2+r,0,r,Math.PI/2,Math.PI*1.5); c.closePath();
  const g=c.createLinearGradient(0,-r,0,r); g.addColorStop(0,'#fff'); g.addColorStop(.25,c1); g.addColorStop(.75,c2); g.addColorStop(1,shade(c2,-.4));
  c.fillStyle=g; c.fill(); c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=1.5; c.stroke();
  c.globalAlpha=.6; c.fillStyle='#fff'; c.beginPath(); c.ellipse(-w*.1,-r*.5,w*.3,r*.16,0,0,TAU); c.fill();
  c.restore();
}
function tube(c,pts,w,c1,c2){
  c.lineCap='round'; c.lineJoin='round';
  c.strokeStyle=c2; c.lineWidth=w; c.beginPath(); pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.stroke();
  c.strokeStyle=c1; c.lineWidth=w*.55; c.stroke();
  c.strokeStyle='rgba(255,255,255,.75)'; c.lineWidth=Math.max(1,w*.16); c.beginPath(); pts.forEach(([x,y],i)=>i?c.lineTo(x-w*.18,y-w*.1):c.moveTo(x-w*.18,y-w*.1)); c.stroke();
}

const FORMS = {
  liquid(c,w,h,t){
    const cx=w/2,cy=h/2,R=w*.3;
    c.save(); blobPath(c,cx,cy,R,t*.8); c.fillStyle=holoGrad(c,cx-R,cy-R,cx+R,cy+R,2+Math.sin(t*.2)); c.shadowColor='#9fd4ff'; c.shadowBlur=60; c.fill(); c.restore();
    [[-.35,-.15,.2],[.3,.2,.16],[-.05,.38,.11],[.25,-.38,.08]].forEach(([dx,dy,r],i)=>{
      const x=cx+dx*R*1.5+Math.sin(t*.7+i)*8,y=cy+dy*R*1.5+Math.cos(t*.6+i)*8,rr=r*R*(1+.08*Math.sin(t+i));
      c.save(); blobPath(c,x,y,rr,t*1.4+i,[.12,.06,.05]);
      const g=c.createRadialGradient(x,y-rr*.3,rr*.1,x,y,rr); g.addColorStop(0,'#0a0d36'); g.addColorStop(.7,'#26307a'); g.addColorStop(1,'rgba(255,255,255,.9)');
      c.fillStyle=g; c.fill(); c.restore();
    });
    c.save(); c.globalAlpha=.55; c.fillStyle='#fff'; c.beginPath(); c.ellipse(cx-R*.35,cy-R*.55,R*.32,R*.09,-.5,0,TAU); c.fill(); c.restore();
    for(let i=0;i<7;i++){const a=t*.35+i*TAU/7;const r=R*1.35+Math.sin(t+i)*14; sphere(c,cx+Math.cos(a)*r,cy+Math.sin(a)*r*.5+Math.sin(t*1.3+i)*10,6+i%3*4,'#bfe0ff','#6f86ff');}
  },
  crystal(c,w,h,t){
    const cx=w/2,cy=h/2,S=w*.23;
    const V=[[0,-1.55,0]]; for(let k=0;k<2;k++) for(let i=0;i<6;i++){const a=i/6*TAU; V.push([Math.cos(a)*.72,k?.42:-.42,Math.sin(a)*.72]);} V.push([0,1.45,0]);
    const F=[]; for(let i=0;i<6;i++){const a=1+i,b=1+(i+1)%6,a2=7+i,b2=7+(i+1)%6; F.push([0,b,a],[a,b,b2,a2],[a2,b2,13]);}
    const ry=t*.5, rx=.35;
    const P=V.map(([x,y,z])=>{let X=x*Math.cos(ry)-z*Math.sin(ry),Z=x*Math.sin(ry)+z*Math.cos(ry);let Y=y*Math.cos(rx)-Z*Math.sin(rx);Z=y*Math.sin(rx)+Z*Math.cos(rx);return [cx+X*S,cy+Y*S,Z];});
    c.save(); c.shadowColor='#bfe0ff'; c.shadowBlur=70; c.fillStyle='rgba(191,224,255,.15)'; c.beginPath(); c.arc(cx,cy,S*.9,0,TAU); c.fill(); c.restore();
    F.map(f=>({f,z:f.reduce((s,i)=>s+P[i][2],0)/f.length})).sort((a,b)=>a.z-b.z).forEach(({f,z},k)=>{
      const [a,b,cc]=f.map(i=>P[i]); const nx=(b[1]-a[1])*(cc[0]-a[0])-(b[0]-a[0])*(cc[1]-a[1]);
      c.beginPath(); f.forEach((i,j)=>j?c.lineTo(P[i][0],P[i][1]):c.moveTo(P[i][0],P[i][1])); c.closePath();
      const col=HOLO[(f[0]+f[1])%4]; c.fillStyle=col; c.globalAlpha=.35+(z+1)*.25; c.fill();
      c.globalAlpha=.8; c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=1.2; c.stroke(); c.globalAlpha=1;
    });
    c.save(); c.strokeStyle='rgba(255,255,255,.9)'; c.lineWidth=2; c.shadowColor='#fff'; c.shadowBlur=18; c.beginPath();
    for(let y=-1.1;y<=1.1;y+=.05){const x=Math.sin(y*6+t*2)*.08; const X=cx+x*S, Y=cy+y*S*Math.cos(rx); y>-1.1?c.lineTo(X,Y):c.moveTo(X,Y);} c.stroke(); c.restore();
  },
  growth(c,w,h,t,opt={}){
    const tips=[];
    const br=(x,y,a,len,d)=>{ if(d>5) {tips.push([x,y,d]);return;} const sw=Math.sin(t*.5+d*1.3)*.08;
      const x2=x+Math.cos(a+sw)*len,y2=y+Math.sin(a+sw)*len,mx=(x+x2)/2+Math.sin(t+d)*6,my=(y+y2)/2;
      tube(c,[[x,y],[mx,my],[x2,y2]],Math.max(4,(7-d)*w*.009),'#9ff0c2','#2f9e6a');
      if(d>=2&&d%2===0) tips.push([x2,y2,d]);
      br(x2,y2,a-.5,len*.72,d+1); br(x2,y2,a+.42,len*.7,d+1); };
    br(w*.5,h*.94,-Math.PI/2,h*(opt.len||.24),0);
    tips.forEach(([x,y,d],i)=>{ const r=(7-d)*w*.006+4+Math.sin(t*1.5+i)*1.5; sphere(c,x,y,r,i%3?'#ffc7ec':'#d9c7ff',i%3?'#ff6fbf':'#8e6fff'); });
    c.save(); c.globalAlpha=.7; for(let i=0;i<14;i++){const x=w*(.1+.8*((i*.37+t*.02)%1)), y=h*(.9-((i*.21+t*.03)%1)*.8); sphere(c,x,y,2.5,'#fff','#9ff0c2',.8);} c.restore();
    c.save(); const g=c.createRadialGradient(w/2,h*.95,4,w/2,h*.95,w*.35); g.addColorStop(0,'rgba(159,240,194,.5)'); g.addColorStop(1,'rgba(159,240,194,0)'); c.fillStyle=g; c.beginPath(); c.ellipse(w/2,h*.95,w*.35,h*.05,0,0,TAU); c.fill(); c.restore();
  },
  seed(c,w,h,t){
    const cx=w/2,cy=h/2,R=w*.25*(1+.02*Math.sin(t*2));
    c.save(); c.shadowColor='#9ff0c2'; c.shadowBlur=40+20*Math.sin(t*2); sphere(c,cx,cy,R,'#b9f5d6','#3fae7a'); c.restore();
    [[-.3,-.2,.12],[.25,-.3,.09],[.35,.15,.1],[-.1,.35,.08],[-.42,.2,.06],[.05,-.02,.07]].forEach(([dx,dy,r],i)=>{
      const x=cx+dx*R*1.6,y=cy+dy*R*1.6,rr=r*R*1.3; const g=c.createRadialGradient(x,y,1,x,y,rr);
      g.addColorStop(0,`rgba(255,226,154,${.6+.4*Math.sin(t*3+i)})`); g.addColorStop(.5,'#0d3b2a'); g.addColorStop(1,'rgba(255,255,255,.7)');
      c.fillStyle=g; c.beginPath(); c.ellipse(x,y,rr,rr*.8,dx,0,TAU); c.fill();
    });
  },
  orbit(c,w,h,t){
    const cx=w/2,cy=h/2;
    for(let i=1;i<=4;i++){ c.save(); c.translate(cx,cy); c.rotate(-.35); c.strokeStyle=`rgba(200,210,255,${.55-i*.08})`; c.lineWidth=1.5; c.setLineDash(i%2?[]:[4,8]); c.beginPath(); c.ellipse(0,0,w*.1*i+30,(w*.1*i+30)*.32,0,0,TAU); c.stroke(); c.restore(); }
    c.save(); c.shadowColor='#8ea0ff'; c.shadowBlur=70; sphere(c,cx,cy,w*.12,'#d9c7ff','#3352d9'); c.restore();
    for(let i=1;i<=4;i++){ const a=t*(.6/i)+i*1.7, rx=w*.1*i+30, ry=rx*.32; const x0=Math.cos(a)*rx,y0=Math.sin(a)*ry; const x=cx+x0*Math.cos(-.35)-y0*Math.sin(-.35), y=cy+x0*Math.sin(-.35)+y0*Math.cos(-.35);
      if(i===3) capsule(c,x,y,64,24,a+Math.PI/2-.35,'#ffc7ec','#8e6fff'); else sphere(c,x,y,6+i*2,HOLO[i%4],'#6f86ff'); }
    c.fillStyle='rgba(255,255,255,.8)'; for(let i=0;i<50;i++){const x=(Math.sin(i*91.7)*.5+.5)*w,y=(Math.sin(i*37.3)*.5+.5)*h; const a=.3+.7*Math.abs(Math.sin(t+i)); c.globalAlpha=a; c.fillRect(x,y,2,2);} c.globalAlpha=1;
  },
  capsule(c,w,h,t){
    const cx=w/2,cy=h/2+Math.sin(t)*8;
    c.save(); c.translate(cx,cy); c.rotate(-.5);
    const fl=.6+.4*Math.sin(t*14);
    const g=c.createRadialGradient(w*.3,0,2,w*.3,0,w*.18); g.addColorStop(0,`rgba(255,226,154,${fl})`); g.addColorStop(1,'rgba(255,111,191,0)'); c.fillStyle=g; c.beginPath(); c.ellipse(w*.33,0,w*.16*fl+20,w*.05,0,0,TAU); c.fill();
    c.restore();
    capsule(c,cx,cy,w*.5,w*.17,-.5,'#d9c7ff','#5468e8');
    c.save(); c.translate(cx,cy); c.rotate(-.5); c.font=`${w*.022}px "Space Mono",monospace`; c.fillStyle='rgba(20,22,63,.75)'; c.fillText('25.0°N · 121.5°E · ? · ? ·',-w*.17,w*.02); c.restore();
    c.fillStyle='rgba(255,255,255,.8)'; for(let i=0;i<40;i++){const x=(Math.sin(i*51.7)*.5+.5)*w,y=(Math.sin(i*17.3)*.5+.5)*h; c.globalAlpha=.3+.7*Math.abs(Math.sin(t*.7+i)); c.fillRect(x,y,2,2);} c.globalAlpha=1;
  },
  tree(c,w,h,t){ FORMS.growth(c,w,h,t,{len:.3}); },
  sea(c,w,h,t){
    for(let i=0;i<9;i++){ c.beginPath(); for(let x=0;x<=w;x+=6){const y=h*(.3+i*.075)+Math.sin(x*.02+t+i*.7)*8*Math.sin(t*.4+i); x?c.lineTo(x,y):c.moveTo(x,y);} c.strokeStyle=`rgba(159,212,255,${.15+i*.07})`; c.lineWidth=2; c.stroke(); }
    for(let i=0;i<22;i++){const x=w*((i*.137)%1), y=h*(.3+((i*.21+t*.04)%1)*.7); sphere(c,x+Math.sin(t+i)*6,y,2+i%3,'#fff','#9fd4ff',.9);}
  },
  scatter(c,w,h,t){
    c.save(); const g=c.createLinearGradient(0,h*.7,0,h); g.addColorStop(0,'#9ff0c2'); g.addColorStop(1,'#2f9e6a'); c.fillStyle=g; c.beginPath(); c.moveTo(0,h); c.lineTo(0,h*.78); c.quadraticCurveTo(w*.3,h*.62,w*.55,h*.76); c.quadraticCurveTo(w*.8,h*.86,w,h*.72); c.lineTo(w,h); c.fill(); c.restore();
    for(let i=0;i<40;i++){const p=(i*.071+t*.08)%1; const x=w*(.3+.4*Math.sin(i))+Math.sin(t*2+i)*14*p, y=h*(.12+p*.62); sphere(c,x,y,2+(i%3),'#fff',HOLO[i%4],1-p*.6);}
  },
  cocoon(c,w,h,t){
    const cx=w/2,cy=h/2,R=w*.2,L=h*.36,gap=10+6*Math.sin(t*.8);
    c.save(); c.shadowColor='#9fd4ff'; c.shadowBlur=60; c.fillStyle='rgba(159,212,255,.12)'; c.beginPath(); c.ellipse(cx,cy,R*1.3,L*1.1,0,0,TAU); c.fill(); c.restore();
    [-1,1].forEach(sd=>{ c.save(); c.translate(cx+sd*gap,cy); c.rotate(sd*.05*Math.sin(t*.8));
      c.beginPath(); c.ellipse(0,0,R,L,0,sd<0?Math.PI/2:-Math.PI/2,sd<0?Math.PI*1.5:Math.PI/2); c.closePath();
      const g=c.createLinearGradient(-R,-L,R,L); g.addColorStop(0,'rgba(255,255,255,.9)'); g.addColorStop(.35,'rgba(191,224,255,.55)'); g.addColorStop(.7,'rgba(217,199,255,.45)'); g.addColorStop(1,'rgba(111,134,255,.6)');
      c.fillStyle=g; c.fill(); c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=1.5; c.stroke();
      c.clip(); for(let i=0;i<7;i++){ c.strokeStyle=`rgba(255,255,255,${.25+i*.07})`; c.lineWidth=1; c.beginPath(); c.ellipse(0,-L*.6+i*L*.2,R*.95,R*.22,sd*.15,0,TAU); c.stroke(); }
      c.restore(); });
    c.save(); c.globalAlpha=.6; c.fillStyle='#fff'; c.beginPath(); c.ellipse(cx-R*.5-gap,cy-L*.45,R*.12,L*.22,.15,0,TAU); c.fill(); c.restore();
    for(let i=0;i<10;i++){ const a=t*.3+i; const y=cy+L*.9-((t*18+i*40)%(L*1.8)); sphere(c,cx+Math.sin(a)*R*.4,y,2+i%3,'#fff','#9fd4ff',.7); }
  },
  beacon(c,w,h,t){
    const cx=w/2,cy=h/2,R=w*.11, fl=.35+.65*Math.pow(Math.max(0,Math.sin(t*1.3)),8);
    for(let i=3;i>0;i--){ c.strokeStyle=`rgba(142,160,255,${.12*i*fl})`; c.lineWidth=1.5; c.beginPath(); c.arc(cx,cy,R*(1.4+i*.55)+((t*20)%30),0,TAU); c.stroke(); }
    c.save(); c.shadowColor='#c8d0ff'; c.shadowBlur=30+80*fl; sphere(c,cx,cy,R,'#d9c7ff','#26307a'); c.restore();
    c.save(); const g=c.createRadialGradient(cx,cy,1,cx,cy,R*.6); g.addColorStop(0,`rgba(255,255,255,${fl})`); g.addColorStop(1,'rgba(142,160,255,0)'); c.fillStyle=g; c.beginPath(); c.arc(cx,cy,R*.6,0,TAU); c.fill(); c.restore();
    c.save(); c.translate(cx,cy); c.rotate(-.4); c.strokeStyle='rgba(200,210,255,.45)'; c.setLineDash([3,7]); c.beginPath(); c.ellipse(0,0,w*.36,w*.11,0,0,TAU); c.stroke(); c.restore();
    c.fillStyle='rgba(255,255,255,.8)'; for(let i=0;i<46;i++){const x=(Math.sin(i*71.7)*.5+.5)*w,y=(Math.sin(i*27.3)*.5+.5)*h; c.globalAlpha=.25+.6*Math.abs(Math.sin(t*.6+i)); c.fillRect(x,y,2,2);} c.globalAlpha=1;
  },
  well(c,w,h,t){
    for(let i=7;i>=0;i--){ const y=h*(.3+i*.075), rx=w*(.42-i*.04), ry=rx*.28, a=(i+t*1.2)%8/8;
      c.save(); c.shadowColor='#ffe29a'; c.shadowBlur=20; c.strokeStyle=`rgba(255,226,154,${.9-i*.1})`; c.lineWidth=3-i*.25; c.beginPath(); c.ellipse(w/2,y,rx,ry,0,0,TAU); c.stroke(); c.restore();
      sphere(c,w/2+Math.cos(t+i)*rx,y+Math.sin(t+i)*ry,4,'#fff','#ffb86b'); }
  },
  stack(c,w,h,t){
    ['#3352d9','#7fd99b','#8fc3f0','#ee8cc4'].forEach((col,i)=>{ const y=h*(.68-i*.13)+Math.sin(t+i)*3, x=w/2+Math.sin(t*.5+i)*4;
      c.save(); c.translate(x,y); c.transform(1,0,-.35,.5,0,0); const g=c.createLinearGradient(-w*.3,0,w*.3,0); g.addColorStop(0,'#fff'); g.addColorStop(.4,col); g.addColorStop(1,shade(col,-.3));
      c.fillStyle=g; c.fillRect(-w*.28,-h*.16,w*.56,h*.3); c.strokeStyle='rgba(255,255,255,.8)'; c.strokeRect(-w*.28,-h*.16,w*.56,h*.3); c.restore();
      c.fillStyle=shade(col,-.2); c.fillRect(x-w*.28+w*.05,y+h*.07,w*.56,h*.04);
      for(let k=0;k<=i;k++){ c.fillStyle='rgba(255,255,255,.9)'; c.fillRect(x+w*.33,y+h*.07-k*5,8+k*4,3); } });
  }
};
const LIVE=[]; // canvases with forms
function genSwap(cv,form){ if(!(window.GB_GEN||[]).includes(form)) return false;
  const im=new Image(); im.src=`assets/gen/${form}.webp`; im.alt=''; im.className='genimg'; im.setAttribute('aria-hidden','true'); if(cv.getAttribute('style')) im.setAttribute('style',cv.getAttribute('style')); cv.replaceWith(im); return true; }
function regForm(cv,form){ if(genSwap(cv,form)) return; cv._form=form; cv._ctx=cv.getContext('2d'); LIVE.push(cv); FORMS[form](cv._ctx,cv.width,cv.height,0); }
$$('canvas[data-form]').forEach(cv=>regForm(cv,cv.dataset.form));

/* ================= 星雲背景 ================= */
const neb=$('#nebula'), nc=neb.getContext('2d');
let STARS=[], mouse={x:.5,y:.5}, accCur=[200,180,255], accTo=[200,180,255];
function sizeNeb(){ neb.width=Math.round(innerWidth/2); neb.height=Math.round(innerHeight/2);
  STARS=Array.from({length:160},()=>({x:Math.random(),y:Math.random(),z:Math.random(),p:Math.random()*TAU})); }
const hexRgb=h=>{const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255]};
function drawDawn(t){
  const w=neb.width,h=neb.height, A=accCur.map(Math.round).join(',');
  const bg=nc.createLinearGradient(0,0,0,h); bg.addColorStop(0,'#fdfbff'); bg.addColorStop(.45,'#f2edff'); bg.addColorStop(1,'#e4f1ff'); nc.fillStyle=bg; nc.fillRect(0,0,w,h);
  const clouds=[[A,.22,.28,.6,.5],['255,182,226',.85,.18,.42,.45],['176,222,255',.75,.88,.5,.5],['182,246,212',.12,.86,.38,.45],[A,.58,.62,.55,.35],['255,236,180',.5,.05,.35,.35]];
  clouds.forEach(([col,x,y,r,al],i)=>{ const X=w*(x+.05*Math.sin(t*.00011*(i+1)+i)+(mouse.x-.5)*.03*(i+1)), Y=h*(y+.05*Math.cos(t*.00009*(i+2)+i)+(mouse.y-.5)*.03*(i+1)), R=Math.max(w,h)*r;
    const g=nc.createRadialGradient(X,Y,0,X,Y,R); g.addColorStop(0,`rgba(${col},${al})`); g.addColorStop(.55,`rgba(${col},${al*.3})`); g.addColorStop(1,`rgba(${col},0)`); nc.fillStyle=g; nc.fillRect(0,0,w,h); });
  // 天光：沒有線條的柔光，從上方慢慢呼吸
  { const ox=w*(.5+(mouse.x-.5)*.06), R=Math.max(w,h)*.9, k=.5+.12*Math.sin(t*.0003);
    const g=nc.createRadialGradient(ox,-h*.1,0,ox,-h*.1,R); g.addColorStop(0,`rgba(255,255,255,${k})`); g.addColorStop(.45,`rgba(255,250,255,${k*.35})`); g.addColorStop(1,'rgba(255,255,255,0)');
    nc.fillStyle=g; nc.fillRect(0,0,w,h);
    // 極光帶：寬而淡的彩色緞帶
    nc.save(); nc.globalAlpha=.16; for(let b=0;b<3;b++){ const y0=h*(.18+b*.22), col=['255,170,230','170,215,255','180,250,215'][b];
      const gr=nc.createLinearGradient(0,y0-h*.12,0,y0+h*.12); gr.addColorStop(0,`rgba(${col},0)`); gr.addColorStop(.5,`rgba(${col},1)`); gr.addColorStop(1,`rgba(${col},0)`); nc.fillStyle=gr;
      nc.beginPath(); nc.moveTo(0,y0); for(let x=0;x<=w;x+=w/24) nc.lineTo(x,y0+Math.sin(x/w*5+t*.00025*(b+1)+b*2)*h*.05); nc.lineTo(w,y0+h*.14); nc.lineTo(0,y0+h*.14); nc.closePath(); nc.fill(); }
    nc.restore(); }
  // 漂浮光粒：往上升、會呼吸
  STARS.forEach((s,i)=>{ const x=((s.x+Math.sin(t*.0002+s.p)*.01+(mouse.x-.5)*.03*s.z)%1+1)%1*w, y=((s.y-t*.000012*(s.z+.3))%1+1)%1*h, R=1+s.z*s.z*7, al=.25+.5*Math.abs(Math.sin(t*.0009*(s.z+.3)+s.p));
    const g=nc.createRadialGradient(x,y,0,x,y,R*2.4); const col=i%5===0?'255,214,240':i%5===1?'200,236,255':i%5===2?'214,255,232':'255,255,255';
    g.addColorStop(0,`rgba(255,255,255,${al})`); g.addColorStop(.35,`rgba(${col},${al*.7})`); g.addColorStop(1,`rgba(${col},0)`); nc.fillStyle=g; nc.beginPath(); nc.arc(x,y,R*2.4,0,TAU); nc.fill(); });
}
function drawNeb(t){
  const w=neb.width,h=neb.height; for(let i=0;i<3;i++) accCur[i]+=(accTo[i]-accCur[i])*.03;
  if(document.documentElement.dataset.world==='dawn') return drawDawn(t);
  const bg=nc.createLinearGradient(0,0,0,h); bg.addColorStop(0,'#04051a'); bg.addColorStop(.6,'#0a0d36'); bg.addColorStop(1,'#120f3e'); nc.fillStyle=bg; nc.fillRect(0,0,w,h);
  const A=`${accCur.map(Math.round).join(',')}`;
  const clouds=[[A,.25,.3,.55],['255,159,216',.8,.22,.35],['159,212,255',.7,.85,.45],['159,240,194',.15,.85,.3],[A,.55,.6,.5]];
  nc.globalCompositeOperation='lighter';
  clouds.forEach(([col,x,y,r],i)=>{ const X=w*(x+.05*Math.sin(t*.00011*(i+1)+i)+(mouse.x-.5)*.03*(i+1)), Y=h*(y+.05*Math.cos(t*.00009*(i+2)+i)+(mouse.y-.5)*.03*(i+1)), R=Math.max(w,h)*r;
    const g=nc.createRadialGradient(X,Y,0,X,Y,R); g.addColorStop(0,`rgba(${col},.22)`); g.addColorStop(.5,`rgba(${col},.07)`); g.addColorStop(1,`rgba(${col},0)`); nc.fillStyle=g; nc.fillRect(0,0,w,h); });
  STARS.forEach(s=>{ const x=((s.x+(mouse.x-.5)*.02*s.z)%1+1)%1*w, y=((s.y-t*.000004*(s.z+.2)+(mouse.y-.5)*.02*s.z)%1+1)%1*h;
    nc.globalAlpha=.3+.6*Math.abs(Math.sin(t*.0012*(s.z+.3)+s.p)); nc.fillStyle='#fff'; nc.fillRect(x,y,s.z>.8?1.6:1,s.z>.8?1.6:1); });
  nc.globalAlpha=1; nc.globalCompositeOperation='source-over';
}
addEventListener('pointermove',e=>{mouse.x=e.clientX/innerWidth;mouse.y=e.clientY/innerHeight;},{passive:true});

/* ================= 場景音樂（按下聲景才播放；每個場景一首生成音樂，切換時交叉淡化） ================= */
let AC=null, master=null, verb=null, echo=null, NOISE=null, cur=null, nextT=0, stepN=0, schedTimer=null;
const mtof=m=>440*Math.pow(2,(m-69)/12);
const pick=a=>a[Math.floor(Math.random()*a.length)];
function initAudio(){
  AC=new (window.AudioContext||window.webkitAudioContext)();
  const comp=AC.createDynamicsCompressor(); comp.threshold.value=-18; comp.ratio.value=4; comp.connect(AC.destination);
  master=AC.createGain(); master.gain.value=0; master.connect(comp);
  // 殘響：用衰減雜訊做脈衝
  verb=AC.createConvolver(); const len=AC.sampleRate*4, ir=AC.createBuffer(2,len,AC.sampleRate);
  for(let c=0;c<2;c++){ const d=ir.getChannelData(c); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3); }
  verb.buffer=ir; const vg=AC.createGain(); vg.gain.value=.55; verb.connect(vg); vg.connect(master);
  echo=AC.createDelay(2); echo.delayTime.value=.48; const fb=AC.createGain(); fb.gain.value=.38; const ef=AC.createBiquadFilter(); ef.type='lowpass'; ef.frequency.value=2400;
  echo.connect(ef); ef.connect(fb); fb.connect(echo); ef.connect(master); ef.connect(verb);
  NOISE=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate); const nd=NOISE.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
}
/* 樂器 */
function out(bus,g,wet=.5,dly=0){ g.connect(bus); const s=AC.createGain(); s.gain.value=wet; g.connect(s); s.connect(verb); if(dly){ const d=AC.createGain(); d.gain.value=dly; g.connect(d); d.connect(echo); } }
function tone(bus,f,t,dur,{type='sine',vol=.1,atk=.01,wet=.5,dly=0,glide=0,cut=0}={}){
  const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(glide) o.frequency.exponentialRampToValueAtTime(f*glide,t+dur);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+atk); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  let n=o; if(cut){ const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=cut; o.connect(lp); n=lp; } n.connect(g); out(bus,g,wet,dly); o.start(t); o.stop(t+dur+.05); }
function bell(bus,f,t,vol=.06,dur=4){ [[1,1],[2.76,.45],[5.4,.22],[8.93,.1]].forEach(([r,a])=>tone(bus,f*r,t,dur/r*1.6,{vol:vol*a,atk:.004,wet:.7,dly:.25})); }
function pluck(bus,f,t,vol=.09,dur=1.2,dly=.3){ tone(bus,f,t,dur,{type:'triangle',vol,atk:.003,wet:.45,dly}); tone(bus,f*2,t,dur*.4,{vol:vol*.35,atk:.002,wet:.3}); }
function noise(bus,t,dur,{type='bandpass',freq=1200,q=1,vol=.1,atk=.01,sweep=0}={}){
  const s=AC.createBufferSource(); s.buffer=NOISE; s.loop=true; const f=AC.createBiquadFilter(); f.type=type; f.frequency.setValueAtTime(freq,t); f.Q.value=q;
  if(sweep) f.frequency.exponentialRampToValueAtTime(freq*sweep,t+dur);
  const g=AC.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+atk); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f); f.connect(g); out(bus,g,.5); s.start(t,Math.random()); s.stop(t+dur+.05); }
/* 持續的和聲墊 */
function pad(bus,notes,{type='sine',vol=.035,cut=1400,lfo=.07,det=7}={}){
  const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=cut; lp.Q.value=.6;
  const lf=AC.createOscillator(), lg=AC.createGain(); lf.frequency.value=lfo; lg.gain.value=cut*.45; lf.connect(lg); lg.connect(lp.frequency); lf.start();
  const g=AC.createGain(); g.gain.value=0; g.gain.setTargetAtTime(1,AC.currentTime,2); lp.connect(g); out(bus,g,.8);
  const os=[]; notes.forEach((m,i)=>[-1,1].forEach(s=>{ const o=AC.createOscillator(), og=AC.createGain(); o.type=type; o.frequency.value=mtof(m); o.detune.value=s*det+i;
    og.gain.value=vol; o.connect(og); og.connect(lp); o.start(); os.push(o); }));
  return {os:[...os,lf], set:(ns)=>ns.forEach((m,i)=>{ [os[i*2],os[i*2+1]].forEach(o=>o&&o.frequency.setTargetAtTime(mtof(m),AC.currentTime,1.5)); })}; }

/* 九首場景音樂：名稱、每拍秒數、和聲墊、每拍要做的事 */
const TRACKS={
  // 首頁：播放音樂檔 Pale River Archive（循環），透過同一套音量與淡入淡出系統
  gate:{nm:'Pale River Archive',beat:1,init(b){ const a=gateAudio(); a.src.disconnect(); a.src.connect(b); const p=a.el.play(); p&&p.catch(()=>{}); return {os:[]}; },
    step(){}},
  atlas:{nm:'境中碎光',beat:.24,init(b){ return pad(b,[48,55,64,71],{vol:.026,cut:1600,lfo:.05}); },
    step(b,i,t){ const sc=[72,74,76,79,81,84,86,88,91]; if(Math.random()<.42) tone(b,mtof(pick(sc)),t,1.4,{type:'sine',vol:.045,atk:.004,wet:.7,dly:.45});
      if(i%32===0) bell(b,mtof(60),t,.03,6); }},
  underground:{nm:'地底心跳',beat:.6,init(b){ return pad(b,[33,40,45],{type:'sawtooth',vol:.022,cut:320,lfo:.04,det:4}); },
    step(b,i,t){ if(i%4===0||i%4===1&&i%8===1){ tone(b,62,t,.5,{vol:.22,atk:.004,wet:.25,glide:.6}); }
      if(Math.random()<.22){ const f=mtof(pick([81,84,86,88,91])); tone(b,f,t+Math.random()*.4,.35,{vol:.05,atk:.002,wet:.8,dly:.5,glide:1.4}); }
      if(i%16===8) noise(b,t,2.5,{type:'lowpass',freq:400,vol:.05,atk:1}); }},
  translation:{nm:'液態回聲',beat:.32,init(b){ return pad(b,[53,57,60,64],{type:'triangle',vol:.022,cut:900,lfo:.11}); },
    step(b,i,t){ const arp=[65,69,72,76,77,76,72,69]; if(i%2===0) tone(b,mtof(arp[(i/2)%8]),t,1.6,{type:'sine',vol:.05,atk:.02,wet:.75,dly:.5});
      if(Math.random()<.25) tone(b,mtof(pick([84,86,88,91])),t,.25,{vol:.035,atk:.003,glide:.5,wet:.8});
      if(i%24===0) noise(b,t,4,{freq:600,q:.7,vol:.05,atk:1.5,sweep:3}); }},
  symbiosis:{nm:'萌芽木琴',beat:.28,init(b){ return pad(b,[55,62,66,69],{vol:.022,cut:1300,lfo:.06}); },
    step(b,i,t){ const ph=[67,71,74,78,76,74,71,69,67,74,79,78,74,71,73,74]; if((i*7)%5<3) pluck(b,mtof(ph[i%16]),t,.08,1,.2);
      if(i%8===0) pluck(b,mtof(43+(i%32===16?5:0)),t,.07,1.8,0);
      if(Math.random()<.06){ for(let k=0;k<3;k++) tone(b,2400+Math.random()*900,t+k*.09,.08,{vol:.02,atk:.003,glide:1.5,wet:.6}); } }},
  beyond:{nm:'軌道電波',beat:.22,init(b){ return pad(b,[38,45,50,53],{type:'sawtooth',vol:.016,cut:700,lfo:.03,det:11}); },
    step(b,i,t){ const morse=[1,0,1,1,0,0,1,0,1,0,0,0,1,1,1,0]; if(i%32<16&&morse[i%16]) tone(b,1320,t,.09,{type:'square',vol:.012,atk:.003,wet:.6,cut:2600});
      if(i%16===0) tone(b,mtof(pick([74,77,81])),t,3,{vol:.03,atk:.8,wet:.9,glide:1.06,dly:.4});
      if(i%64===40) noise(b,t,3,{freq:3000,q:6,vol:.02,atk:1,sweep:.3}); }},
  century:{nm:'百年時鐘',beat:.5,init(b){ return pad(b,[51,58,63,67],{vol:.026,cut:1200}); },
    step(b,i,t){ noise(b,t,.06,{type:'highpass',freq:i%2?3200:2400,vol:.09,atk:.001});
      if(i%8===0) bell(b,mtof(pick([75,79,82])),t,.035,4);
      if(i%32===0&&this.p) this.p.set([[51,58,63,67],[48,55,63,67],[44,51,60,63],[46,53,58,65]][(i/32)%4|0]); }},
  oracle:{nm:'擇終聖詠',beat:.75,init(b){ return pad(b,[46,53,58,62],{type:'sawtooth',vol:.014,cut:900,lfo:.09,det:9}); },
    step(b,i,t){ const ch=[[46,53,58,62],[43,50,58,62],[39,51,55,58],[41,48,53,57]], k=(i/8|0)%4;
      if(i%8===0&&this.p) this.p.set(ch[k]); if(i%2===0) tone(b,mtof(ch[k][3]+12+pick([0,2,5])),t,2.4,{vol:.03,atk:.4,wet:.85,dly:.3}); }},
  archive:{nm:'檔案八音盒',beat:.36,init(b){ return pad(b,[48,55,64],{vol:.018,cut:1000}); },
    step(b,i,t){ const mel=[76,79,84,79,77,74,72,74,76,72,67,72,74,79,76,null]; const m=mel[i%16]; if(m) tone(b,mtof(m),t,1.6,{type:'sine',vol:.05,atk:.002,wet:.6,dly:.25});
      if(m&&i%4===0) tone(b,mtof(m+12),t,.8,{vol:.015,atk:.002,wet:.6}); }}
};
/* 首頁音樂檔：只建立一次 <audio>，接進 Web Audio，才能跟其他場景交叉淡化 */
let GA=null;
function gateAudio(){ if(GA) return GA;
  const el=new Audio('assets/gate-music.mp3'); el.loop=true; el.preload='auto';
  const src=AC.createMediaElementSource(el), g=AC.createGain(); g.gain.value=.75; src.connect(g);
  GA={el,src:g}; return GA; }
function playTrack(id){
  if(!AC) return; const T=TRACKS[id]||TRACKS.atlas; if(cur&&cur.id===id) return;
  const now=AC.currentTime;
  if(cur){ const old=cur; old.bus.gain.setTargetAtTime(0,now,.7); setTimeout(()=>{ old.p&&old.p.os.forEach(o=>{try{o.stop();}catch(e){}}); old.bus.disconnect();
      if(old.id==='gate' && GA && (!cur||cur.id!=='gate')) GA.el.pause(); },4500); }
  const bus=AC.createGain(); bus.gain.value=0; bus.connect(master); bus.gain.setTargetAtTime(1,now+.3,1);
  cur={id,T,bus}; cur.p=T.init(bus); stepN=0; nextT=now+.4;
  const lbl=$('#soundBtn .t'); if(lbl) lbl.textContent=T.nm;
}
function sched(){ if(!AC||!cur||AC.state!=='running') return; while(nextT<AC.currentTime+.25){ try{ cur.T.step.call(cur,cur.bus,stepN,nextT); }catch(e){} stepN++; nextT+=cur.T.beat; } }
function startSound(){ initAudio(); master.gain.setTargetAtTime(.8,AC.currentTime,1.2); playTrack(curScene||'gate'); schedTimer=setInterval(sched,60); }
function tuneSound(id){ if(AC&&AC.state==='running') playTrack(id); }
function setSound(on){ const b=$('#soundBtn');
  try{ if(on){ if(!AC) startSound(); else { AC.resume(); playTrack(curScene); if(GA&&cur&&cur.id==='gate'){ const p=GA.el.play(); p&&p.catch(()=>{}); } } }
    else if(AC){ AC.suspend(); if(GA) GA.el.pause(); } }catch(err){ toast('這個瀏覽器無法播放聲景'); return; }
  b.setAttribute('aria-pressed',String(on)); b.firstElementChild.textContent=on?'◉':'◌'; if(!on) $('.t',b).textContent='聲景';
  try{ localStorage.setItem('goodbai-sound',on?'on':'off'); }catch(e){} }
$('#soundBtn').onclick=e=>setSound(e.currentTarget.getAttribute('aria-pressed')!=='true');
/* 瀏覽器規定要先有互動才能出聲：訪客第一次點擊／按鍵時自動開啟音樂（除非他之前關掉過） */
(()=>{ const first=e=>{ removeEventListener('pointerdown',first,true); removeEventListener('keydown',first,true);
    if(e.target&&e.target.closest&&e.target.closest('#soundBtn')) return;
    let pref=null; try{ pref=localStorage.getItem('goodbai-sound'); }catch(err){}
    if(pref!=='off' && $('#soundBtn').getAttribute('aria-pressed')!=='true') setSound(true); };
  addEventListener('pointerdown',first,true); addEventListener('keydown',first,true); })();

/* ================= 晝光／夜光 ================= */
function setWorld(v){ document.documentElement.dataset.world=v; try{ localStorage.setItem('goodbai-world',v); }catch(e){}
  const b=$('#worldBtn'); if(b){ b.firstElementChild.textContent=v==='dawn'?'☼':'☾'; $('.t',b).textContent=v==='dawn'?'Day':'Night'; } }
setWorld(document.documentElement.dataset.world||'dawn');
$('#worldBtn').onclick=()=>{ const v=document.documentElement.dataset.world==='dawn'?'night':'dawn'; const veil=$('#veil'); veil.classList.add('on'); setTimeout(()=>{ setWorld(v); veil.classList.remove('on'); },RM?0:380); };

/* ================= 路由：場域切換 ================= */
const SCENES=$$('.scene').map(s=>s.id);
const inited={};
let curScene=null;
function go(id,instant){
  if(!SCENES.includes(id)) id='gate';
  if(id===curScene) return;
  const veil=$('#veil'); const swap=()=>{
    $$('.scene').forEach(s=>{s.hidden=s.id!==id; s.classList.remove('enter');});
    const sc=$('#'+id); sc.classList.add('enter'); curScene=id;
    document.documentElement.style.setProperty('--acc',sc.dataset.acc); accTo=hexRgb(sc.dataset.acc);
    $('#loc').textContent=sc.dataset.name; closeDrawer(); tuneSound(id);
    window.scrollTo({top:0,behavior:'instant'});
    if(!inited[id]){ inited[id]=true; (INIT[id]||(()=>{}))(sc); }
    if(id==='archive') renderArchive();
    if(id==='atlas') markAtlas();
    veil.classList.remove('on');
  };
  if(instant||RM) swap(); else { veil.classList.add('on'); setTimeout(swap,380); }
}
addEventListener('hashchange',()=>go(location.hash.slice(1)));

/* ================= 共用：章節導覽、掃描、鑑定、解讀鏈 ================= */
function initRealm(sc){
  const nav=$('[data-chapnav]',sc);
  $$('a',nav).forEach(a=>a.onclick=e=>{e.preventDefault(); document.getElementById(a.dataset.to).scrollIntoView({behavior:RM?'auto':'smooth'});});
  const chaps=$$('.chap',sc);
  const io=new IntersectionObserver(es=>es.forEach(en=>{ if(en.isIntersecting){
      $$('a',nav).forEach(a=>a.classList.toggle('on',a.dataset.to===en.target.id));
      $('#loc').textContent=sc.dataset.name+' · '+$('h3',en.target).textContent;
    }}),{rootMargin:'-45% 0px -50% 0px'});
  chaps.forEach(c=>io.observe(c));
}
const SCANS={
  ut01:['> 出土層位：河階台地下方 −14m','> 結構：多層腔室 ×10，通道 ×18','> 保存艙：6 具，皆不在原始腔室','> 移動紀錄：7 次，集中在多雨季節','> 腔室壁面：水痕高度不一','> 推定：這座墓不是靜止的。'],
  bt02:['▶ 殼體：生物纖維膜，已乾燥','▶ 內壁線材：7 層，共 23 句','▶ 第一層：「你先睡一下。」','▶ 第四層：「我開始會笑了。」','▶ 第七層：「好了，可以走了。」','▶ 轉化時間：49 日 · 內容物：已全部離開'],
  rs03:['◎ 組織：植物木質部，非人工製造','◎ 內部：中空，殘留微量磷與鈣','◎ 目前住戶：小型螞蟻群、苔蘚','◎ 碑文：無','◎ 推定：這是一間被樹長出來、又被轉手的房間。'],
  eb04:['⌁ 類型：餘光訊標','⌁ 繞行：41 年 · 經過 5 座城市','⌁ 已傳送：1,203 則','⌁ 剩餘光量：1%','⌁ 最後一則：未讀','⌁ 附註：讀完後，它會成為星圖上的一個固定光點。']
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-scan]'); if(!b) return;
  const out=document.getElementById(b.dataset.scan); const lines=SCANS[b.dataset.scan]; b.disabled=true; out.textContent='';
  let i=0,j=0; const step=()=>{ if(i>=lines.length){b.disabled=false;b.textContent='再掃描一次';emit('scan',b);return;}
    if(j<=lines[i].length){ out.textContent=lines.slice(0,i).join('\n')+(i?'\n':'')+lines[i].slice(0,j); j++; setTimeout(step,RM?0:22); }
    else { i++; j=0; setTimeout(step,RM?0:240); } }; step();
});
const RELICS={
  h06:['室內葬・平面','墓室像一間屋，分隔出放置遺骸、供品與祭祀的空間。','生者用住屋的秩序，安排亡者的位置。'],
  h07:['室內葬・剖面','長形屋頂之下，地面以下另設收納遺骸的空間。','墓與建築合一，亡者住進屋簷之下。'],
  h08:['複體葬・直向墓室','上方疊放先人的遺骨，下方是一具完整的骨骸。','墓不是一個人的，而是一個家族時間的累積。'],
  h11:['石材','就地取材的石塊與石條，最早也最耐久的墓材。','能用什麼材料，取決於附近有什麼山與河。'],
  h12:['磚','燒製的磚讓墓體可以砌出更精確的弧線與牆面。','燒磚需要窯與工匠，墓也記錄了地方產業。'],
  h13:['灰泥與砌造工具','黏合與抹面的技術，決定一座墓能撐多久。','這些營造工藝，正隨著墓區清理一起消失。'],
  h14a:['花磚・花葉紋','花葉紋的磁磚，替墓面增加光澤與色彩。','裝飾透露家族的經濟能力與當時的流行。'],
  h14b:['花磚・幾何紋','幾何紋花磚，常見於特定年代的墓面。','花磚的樣式，可以幫助判斷墓的建造年代。'],
  h15:['吉祥紋樣','松、竹、葫蘆與筆，各自寄託長壽、氣節、福祿與功名。','墓上刻的，是生者對後代的期望。']
};
const drawer=$('#drawer');
function closeDrawer(){ drawer.classList.remove('open'); }
document.addEventListener('click',e=>{
  const r=e.target.closest('[data-relic]'); if(r){ const [t,d,clue]=RELICS[r.dataset.relic];
    drawer.innerHTML=`<button class="x" aria-label="關閉">✕</button><span class="tag">RELIC SCAN · ${r.dataset.relic.toUpperCase()}</span><div style="position:relative"><img src="assets/${r.dataset.relic}.webp" alt=""><span class="scanline"></span></div><h4>${t}</h4><dl><div><dt>描述</dt><dd>${d}</dd></div><div><dt>未來的人會讀到</dt><dd>${clue}</dd></div></dl><p class="wip">說明為示意，待組員核對</p>`;
    drawer.classList.add('open'); $('.x',drawer).onclick=closeDrawer; emit('relic',r,r.dataset.relic); return; }
  if(drawer.classList.contains('open') && !e.target.closest('#drawer')) closeDrawer();
});
addEventListener('keydown',e=>{ if(e.key==='Escape') closeDrawer(); });
/* chain: 依序點開 */
document.addEventListener('click',e=>{ const b=e.target.closest('[data-chain] button'); if(!b) return;
  const bs=$$('button',b.parentElement); const i=bs.indexOf(b); bs.forEach((x,k)=>{ if(k<=i) setTimeout(()=>x.classList.add('on'),(k)*(RM?0:160)); }); if(i===bs.length-1) emit('chain',b); });

/* ================= 各場域初始化 ================= */
const INIT={
  atlas(){
    const ISLES=[
      {id:'underground',nm:'地下留痕',en:'UNDERGROUND TRACES',v:'留存',c:'#ff9fd8',x:20,y:24,img:'h05'},
      {id:'translation',nm:'身體轉譯',en:'BODY TRANSLATION',v:'轉化',c:'#9fd4ff',x:80,y:24,form:'liquid'},
      {id:'symbiosis',nm:'回歸共生',en:'RETURN TO SYMBIOSIS',v:'回歸',c:'#9ff0c2',x:20,y:79,form:'growth'},
      {id:'beyond',nm:'異域續存',en:'EXISTENCE BEYOND',v:'移轉',c:'#8ea0ff',x:80,y:79,form:'orbit'},
      {id:'oracle',nm:'擇終殿',en:'THE ORACLE',v:'擇',c:'#d9c7ff',x:50,y:50,img:'shrine-a',center:1},
      {id:'century',nm:'百年之井',en:'TIME WELL',v:'百',c:'#ffe29a',x:50,y:12,form:'well',small:1},
      {id:'archive',nm:'檔案館',en:'ARCHIVE',v:'藏',c:'#c8b4ff',x:50,y:92,form:'stack',small:1}];
    /* 星圖改為「場景地圖」：底圖 assets/atlas-bg.webp，七個地點以標記釘在場景上
       px/py＝標記在底圖上的位置（%），pic＝滑過時浮現的插圖 */
    // 位置對應底圖 未命名-244.png（4961×5575，裁切 y 760–5200 → 輸出 2400×2148）；數字為 %，以裁切後畫面計
    const PIN={underground:[50,75,'h05'],translation:[50,54.1,'gen/liquid'],symbiosis:[24.3,34.5,'gen/growth'],beyond:[50,17.6,'gen/orbit'],
               oracle:[50,37.5,'shrine-a'],century:[14.5,23.3,'gen/well'],archive:[79,43.5,'gen/stack']};
    // 檔案館、百年之井不放在星圖上（頂欄已有 ARCHIVE、TIME WELL）
    const ORDER=['underground','translation','symbiosis','beyond','oracle'];
    const map=$('#map'); map.classList.add('scene-map'); $('#mapLines').innerHTML='';
    const bg=document.createElement('img'); bg.className='map-bg'; bg.src='assets/atlas-bg.webp'; bg.alt='GOOD拜 境：蓮花神殿、水池與山丘的全景'; map.prepend(bg);
    /* 往下捲進地底：地面線以下慢慢填上土色，越往下越深；--dig（0→1）跟著捲動 */
    const earth=document.createElement('div'); earth.className='fx-earth'; earth.setAttribute('aria-hidden','true'); map.prepend(earth);
    const earthBg=document.createElement('div'); earthBg.className='earth-bg'; earthBg.setAttribute('aria-hidden','true'); document.body.prepend(earthBg);
    const GROUND=.6;   // 地面線在底圖中的高度比例
    let digRaf=0;
    const dig=()=>{ digRaf=0; if(document.getElementById('atlas').hidden) return;
      const r=map.getBoundingClientRect(), g=r.top+r.height*GROUND, span=r.bottom-g;
      const p=Math.max(0,Math.min(1,(innerHeight*.75-g)/(span*.85)));
      document.documentElement.style.setProperty('--dig',p.toFixed(3)); };
    addEventListener('scroll',()=>{ if(!digRaf) digRaf=requestAnimationFrame(dig); },{passive:true});
    addEventListener('resize',dig);
    new MutationObserver(()=>{ if(document.getElementById('atlas').hidden) document.documentElement.style.setProperty('--dig','0'); else setTimeout(dig,60); })
      .observe(document.getElementById('atlas'),{attributes:true,attributeFilter:['hidden']});
    setTimeout(dig,100);
    // 飄動的雲：w 寬度、y 高度（地圖 %）、dur 飄過一次的秒數、d 起始延遲（負數＝一開始就在半路上）
    const CLOUDS=[{w:13,y:3,dur:120,d:-15},{w:7,y:6,dur:95,d:-25},{w:9.5,y:11,dur:140,d:-70},{w:5.5,y:8.5,dur:85,d:-60},
                  {w:11,y:15.5,dur:150,d:-110},{w:6.5,y:13.5,dur:105,d:-5}];
    CLOUDS.slice().reverse().forEach(c=>{ const d=document.createElement('div'); d.className='cloud'; d.setAttribute('aria-hidden','true');
      d.style.cssText=`--cw:${c.w}%;top:${c.y}%;animation-duration:${c.dur}s;animation-delay:${c.d}s`;
      d.innerHTML=`<img src="assets/cloud.webp" alt="" style="animation-delay:${(c.d/7).toFixed(1)}s">`; bg.after(d); });
    /* 小人：站在湖面、山坡上各自輕輕動；「無人祭祀」時一個個走出畫面，再按一次才走回來。
       x,y：腳底在地圖上的位置（%）；w：寬度（地圖寬 %）；face：圖裡面朝的方向（1 右、-1 左）；out：離開的方向 */
    const FOLK=[
      {f:'fig-boat', x:37,  y:58.6,w:8.2,face:1, out:-1,a:'row'},
      {f:'fig-pray', x:27,  y:50.2,w:2.1,face:1, out:-1,a:'pray'},
      {f:'fig-bow',  x:86.5,y:45.5,w:1.9,face:-1,out:1, a:'bow'},
      {f:'fig-kneel',x:79,  y:61.5,w:2.9,face:1, out:1, a:'kneel'},
      {f:'fig-pray', x:64,  y:47.2,w:1.8,face:-1,out:1, a:'pray',d:-1.6},
      {f:'fig-bow',  x:24,  y:61,  w:1.7,face:1, out:-1,a:'bow',d:-1.2}];
    const folk=FOLK.map(p=>{ const e=document.createElement('div'); e.className='folk folk-'+p.a; e.setAttribute('aria-hidden','true');
      e.style.cssText=`left:${p.x}%;top:${p.y}%;width:${p.w}%`;
      e.innerHTML=`<div class="folk-w"><div class="folk-f" style="--face:${p.face}"><img src="assets/${p.f}.webp" alt="" style="animation-delay:${p.d||0}s"></div></div>`;
      map.append(e); return {p,e,w:e.firstChild,fl:e.querySelector('.folk-f')}; });
    let folkOut=false;
    const folkGo=out=>{ if(out===folkOut) return; folkOut=out;
      folk.forEach((o,k)=>{ const {p,e,w,fl}=o; clearTimeout(o.t);
        const r=e.getBoundingClientRect(), dist=p.out<0?r.right+30:innerWidth-r.left+30;
        const sp=p.a==='row'?150:95, dur=Math.min(14,Math.max(4,dist/sp)), lag=out?k*.35:k*.25;
        const dir=out?p.out:-p.out;                       // 走的方向
        fl.style.setProperty('--walk',dir*p.face);           // 臉朝走的方向
        e.classList.remove('gone'); w.style.transition=`translate ${dur}s linear ${lag}s`;
        o.t=setTimeout(()=>e.classList.add('walking'),lag*1000);
        w.style.translate=out?`${p.out*dist}px 0`:'0 0';
        o.t2&&clearTimeout(o.t2); o.t2=setTimeout(()=>{ e.classList.remove('walking'); if(out) e.classList.add('gone'); },(lag+dur)*1000); }); };
    const list=document.createElement('ol'); list.className='atlas-list';
    ORDER.forEach((id,k)=>{ const s=ISLES.find(i=>i.id===id), [px,py]=PIN[id], no=String(k+1).padStart(2,'0');
      const a=document.createElement('a'); a.href='#'+id; a.className='isle pin'+(px<10?' edge-l':'')+(px>90?' edge-r':''); a.dataset.id=id; a.style.cssText=`--px:${px}%;--py:${py}%`;
      a.innerHTML=`<i class="pin-dot" aria-hidden="true"><b>${no}</b></i><span class="pin-lb"><span class="en">${s.en}</span><span class="nm">${s.nm}</span></span>`;
      map.appendChild(a);
      const li=document.createElement('li'); li.innerHTML=`<a class="isle" data-id="${id}" href="#${id}"><b>${no}</b><span class="nm">${s.nm}</span><span class="en">${s.en}</span></a>`; list.appendChild(li); });
    map.after(list);
    /* 可點的場景物件：與底圖同尺寸的去背圖層。滑到物件本體（依透明度判斷）就亮起、標記浮現，點了進入該島。
       每張圖層可以指定一種動態：
       sway  ：[[x,y],…] 每個物件的支點（樹底），圖會沿支點之間的中線切開，各自左右搖擺
       ripple：[x,y] 水紋中心，脈動＋一圈圈往外擴散；drop：[上,下] 水滴所在高度，會落進水面並與漣漪同步
       parts ：[{box:[左,上,右,下], anim:'breathe'|'spin'|'float', delay}] 把圖裡的物件框出來，各自動 */
    const LAYERS={
      symbiosis:[{file:'atlas-symbiosis'}],   // 樹不搖擺（要恢復：加回 sway:[[6.15,34.7],[24.3,32.5],[75.7,32.5],[93.35,34.7]]）
      translation:[{file:'atlas-translation',ripple:[50,54.1],drop:[43.3,49.6]}],
      underground:[{file:'atlas-underground',parts:[{box:[23.7,63.5,34.8,70.5],anim:'breathe glow'},{box:[65.2,63.5,76.1,70.5],anim:'breathe glow',delay:-1.7},
                                                    {box:[32.6,79,47.5,88.5],anim:'breathe',delay:-.9},{box:[53.1,79,68.2,89],anim:'breathe',delay:-2.6}]}],
      oracle:[{file:'atlas-oracle',parts:[{box:[44.5,25,55.5,37],anim:'aura'}]}],
      beyond:[{file:'atlas-beyond',parts:[{box:[18,6,28.4,16.2],anim:'spin'},{box:[72,6.8,82,16.8],anim:'spin',delay:-9},{box:[39.5,1,60.5,16.5],anim:'float'}]}]
    };
    const hits=[];
    // 有物件圖層的地點：標記平常隱藏，滑到物件上才出現
    Object.keys(LAYERS).forEach(id=>$(`.isle.pin[data-id="${id}"]`,map)?.classList.add('by-layer'));
    const inset=(l,t,r,b)=>`clip-path:inset(${t}% ${(100-r).toFixed(2)}% ${(100-b).toFixed(2)}% ${l}%);`;
    Object.entries(LAYERS).flatMap(([id,arr])=>arr.map(cfg=>[id,cfg])).forEach(([id,cfg],li)=>{
      const file=cfg.file;
      const mk=(cls,css)=>{ const e=document.createElement('img'); e.className='map-layer'+(cls?' '+cls:''); e.dataset.id=id; e.src=`assets/${file}.webp`; e.alt=''; e.setAttribute('aria-hidden','true'); e.style.cssText=css||''; bg.after(e); return e; };
      // 判斷滑鼠用的完整圖層（看不見）
      const im=mk('hit','');
      if(cfg.sway){ const xs=cfg.sway.map(p=>p[0]); cfg.sway.forEach((pv,k)=>{ const l=k?(xs[k-1]+xs[k])/2:0, r=k<xs.length-1?(xs[k]+xs[k+1])/2:100;
          mk('sway',`--ox:${pv[0]}%;--oy:${pv[1]}%;--sd:${(-k*1.9-li*1.4).toFixed(1)}s;--sdur:${(6+(k%2)*.9).toFixed(1)}s;`+inset(l,0,r,100)); }); }
      else if(cfg.ripple){ const top=cfg.drop?cfg.drop[1]:0, rc=inset(0,top,100,100), o=`--ox:${cfg.ripple[0]}%;--oy:${cfg.ripple[1]}%;`;
        mk('ripple',o+rc);
        const t0=cfg.drop?1.2:0;   // 有水滴時，漣漪對齊水滴落水的瞬間（動畫第 1.2 秒）
        [0,1].forEach(k=>mk('ripple-echo',o+rc+`animation-delay:${(t0-k*2).toFixed(1)}s`));
        if(cfg.drop) mk('drip',inset(0,cfg.drop[0],100,cfg.drop[1])+`--ox:${cfg.ripple[0]}%;--oy:${cfg.drop[1]}%`); }
      else if(cfg.parts){ cfg.parts.forEach(pt=>{ const [l,t,r,b]=pt.box;
          mk(pt.anim,inset(l,t,r,b)+`--ox:${((l+r)/2).toFixed(2)}%;--oy:${((t+b)/2).toFixed(2)}%;animation-delay:${pt.delay||0}s`); }); }
      else mk('','');
      im.addEventListener('load',()=>{ const W=480,H=Math.round(480*im.naturalHeight/im.naturalWidth), c=document.createElement('canvas'); c.width=W; c.height=H;
        const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0,W,H); hits.push({id,im,W,H,a:x.getImageData(0,0,W,H).data}); },{once:true}); });
    let hov=null;
    const hitAt=(e)=>{ const r=bg.getBoundingClientRect(); const u=(e.clientX-r.left)/r.width, v=(e.clientY-r.top)/r.height; if(u<0||u>1||v<0||v>1) return null;
      for(const h of hits){ const px=Math.min(h.W-1,u*h.W|0), py=Math.min(h.H-1,v*h.H|0); if(h.a[(py*h.W+px)*4+3]>60) return h; } return null; };
    const setHov=h=>{ if(h===hov) return; if(hov){ $$(`.map-layer[data-id="${hov.id}"]`,map).forEach(x=>x.classList.remove('hov')); $(`.isle.pin[data-id="${hov.id}"]`,map)?.classList.remove('hov'); }
      hov=h; map.classList.toggle('on-layer',!!h); if(h){ $$(`.map-layer[data-id="${h.id}"]`,map).forEach(x=>x.classList.add('hov')); $(`.isle.pin[data-id="${h.id}"]`,map)?.classList.add('hov'); } };
    map.addEventListener('pointermove',e=>{ if(e.target.closest('.isle.pin')) return setHov(null); setHov(hitAt(e)); });
    map.addEventListener('pointerleave',()=>setHov(null));
    map.addEventListener('click',e=>{ if(e.target.closest('.isle.pin')) return; const h=hitAt(e); if(h) location.hash=h.id; });
    const tip=document.createElement('p'); tip.className='map-tip'; tip.textContent='每座島有四關，全部通過就會蓋上印記。紀錄只存在你這台裝置。'; list.after(tip);
    /* 剛進到「境」時的引導：四處探索＋往下滑；一捲動或點進場景就收起來，下次進來再出現 */
    const guide=document.createElement('div'); guide.className='atlas-guide'; guide.setAttribute('role','note');
    const touch=matchMedia('(hover:none)').matches;
    guide.innerHTML=`<b>四處探索 · EXPLORE</b><span>${touch?'點點看會發光的地方':'滑過會發光的地方，點進去看看'}</span><span class="ag-down">往下滑，地底還有東西 <i aria-hidden="true"></i></span>`;
    document.body.append(guide);
    const guideSync=()=>{ const show=!document.getElementById('atlas').hidden && scrollY<40; guide.classList.toggle('on',show); };
    addEventListener('scroll',guideSync,{passive:true});
    new MutationObserver(()=>setTimeout(guideSync,400)).observe(document.getElementById('atlas'),{attributes:true,attributeFilter:['hidden']});
    setTimeout(guideSync,400);

    /* ---------- 左側豎排：情境切換（可同時開好幾個）；也可以用相機手勢控制（palm.js） ---------- */
    const CONDS=[
      {id:'rain',nm:'下雨',en:'HEAVY RAIN',hint:'兩手快速往下',say:'雨季越來越長：地下的墓室開始進水，遺骸必須搬遷。',
       ic:'<path d="M7 14a4 4 0 0 1-.6-8 5 5 0 0 1 9.6-1A3.6 3.6 0 0 1 17 14z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>'},
      {id:'sea',nm:'海平面上升',en:'SEA LEVEL RISE',hint:'手掌放平往上抬／往下壓',say:'海平面上升：低處的墓地與水池被淹沒，紀念只能往高處去。',
       ic:'<path d="M3 15c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0M3 19c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0"/><path d="M12 11V3m-3 3l3-3 3 3"/>'},
      {id:'none',nm:'無人祭祀',en:'NO ONE LEFT',hint:'揮手說掰掰',say:'無人祭祀：沒有人再來點香，紀念慢慢褪色、停止。',
       ic:'<path d="M6 20h12M8 20l1-5h6l1 5"/><path d="M10 15V7M12 15V5M14 15V7"/><path d="M4 4l16 16"/>'},
      {id:'night',nm:'夜晚',en:'NIGHTFALL',hint:'手掌一直開合',say:'夜晚：天色暗下來，只剩紀念的光。',
       ic:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'}];
    const rail=document.createElement('div'); rail.className='cond-rail'; rail.setAttribute('role','group'); rail.setAttribute('aria-label','情境切換');
    rail.innerHTML=CONDS.map(c=>`<button type="button" class="cr-b" data-cond="${c.id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${c.ic}</svg><span class="cr-lb"><b>${c.nm}</b><small>${c.en}</small><i>手勢：${c.hint}</i></span></button>`).join('')
      +`<span class="cr-sep" aria-hidden="true"></span><button type="button" class="cr-b cr-cam" data-cam-toggle aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5V4a1.5 1.5 0 0 1 3 0v7m0-5.5a1.5 1.5 0 0 1 3 0V12m0-3.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-.6a6 6 0 0 1-5-2.7L4.6 15a1.6 1.6 0 0 1 2.6-1.8L8 14"/></svg><span class="cr-lb"><b>用手勢控制</b><small>CAMERA GESTURES</small><i>影像只在你的裝置上分析</i></span></button>`;
    const cap=document.createElement('p'); cap.className='cond-cap'; cap.setAttribute('aria-live','polite');
    map.before(rail); map.after(cap);
    // 效果圖層：雨滴、上升的水面、無人時的薄霧
    const rain=document.createElement('div'); rain.className='fx-rain'; rain.setAttribute('aria-hidden','true');
    rain.innerHTML=Array.from({length:70},()=>{ const s=(6+Math.random()*10).toFixed(1); return `<i style="left:${(Math.random()*100).toFixed(1)}%;width:${s}px;animation-duration:${(0.9+Math.random()*0.9).toFixed(2)}s;animation-delay:${(-Math.random()*2).toFixed(2)}s;opacity:${(.55+Math.random()*.45).toFixed(2)}"></i>`; }).join('');
    const sea=document.createElement('div'); sea.className='fx-sea'; sea.setAttribute('aria-hidden','true'); sea.innerHTML='<i class="w1"></i><i class="w2"></i>';
    const haze=document.createElement('div'); haze.className='fx-haze'; haze.setAttribute('aria-hidden','true');
    map.append(rain,sea,haze);
    const on=new Set(); let seaLv=0; const SEA_ON=.52;
    const render=()=>{ $$('.cr-b[data-cond]',rail).forEach(b=>{ const a=on.has(b.dataset.cond); b.classList.toggle('on',a); b.setAttribute('aria-pressed',String(a)); });
      CONDS.forEach(c=>{ if(c.id==='night') document.documentElement.classList.toggle('gb-night',on.has('night')); else map.classList.toggle('cond-'+c.id,on.has(c.id)); });
      map.style.setProperty('--sea',seaLv.toFixed(3)); folkGo(on.has('none'));
      cap.innerHTML=CONDS.filter(c=>on.has(c.id)).map(c=>`<span>${c.say}</span>`).join('')+(on.size?'<em>推測情境示意</em>':''); };
    const setCond=(id,act)=>{ if(act===undefined) act=!on.has(id); act?on.add(id):on.delete(id);
      if(id==='sea') seaLv=act?(seaLv>.03?seaLv:SEA_ON):0; render(); };
    const setSea=v=>{ seaLv=Math.max(0,Math.min(.62,v)); seaLv>.03?on.add('sea'):on.delete('sea'); render(); };
    $$('.cr-b[data-cond]',rail).forEach(b=>b.addEventListener('click',()=>setCond(b.dataset.cond)));
    // 相機手勢（palm.js 發出）
    window.gbAtlas={ toggle:setCond, setSea, get sea(){ return seaLv; }, isOn:id=>on.has(id) };
    document.addEventListener('gb-gesture',e=>{ const {type,value}=e.detail||{};
      if(type==='sea-delta') setSea(seaLv+value); else if(type==='rain') setCond('rain'); else if(type==='wave') setCond('none'); else if(type==='blink') setCond('night'); });
    // 離開星圖時，夜晚不要帶到其他頁
    new MutationObserver(()=>{ document.documentElement.classList.toggle('gb-night',on.has('night')&&!document.getElementById('atlas').hidden); })
      .observe(document.getElementById('atlas'),{attributes:true,attributeFilter:['hidden']});
  },
  underground(sc){ initRealm(sc); initUGEra(); buildLab(); initUGTabs(sc); },   // CH.01／03 在 tomb.js，CH.04 在 charm.js
  translation(sc){ initRealm(sc); initFurnace(); initChrysalis(); },
  symbiosis(sc){ initRealm(sc); initGallLab(); },
  beyond(sc){ initRealm(sc); initEcho(); initBeacon(); },
  century(){ initCentury(); },
  oracle(){ initOracle(); }
};
function markAtlas(){ $$('.isle').forEach(a=>a.classList.toggle('visited',!!PASS.stamps[a.dataset.id])); }

/* ---------- 地下留痕：每章一個互動 ---------- */
// CH.01 按住掃描：掃描線往地底推進，一層層照出蟻巢墓室與田野筆記
function initUGProbe(){ const box=$('#ugProbe'); if(!box) return;
  const G=70, B=590, DEP=y=>((y-G)/(B-G)*14);   // 畫面 y → 深度（公尺）
  const N=[[500,150],[300,230],[690,250],[180,360],[450,340],[800,380],[330,470],[610,490]];
  const E=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,6],[4,6],[4,7],[5,7],[6,7]];
  const TRAIL=[0,2,4,1,3,6,7];                    // 保存艙走過的房間（最後停在 7）
  const NOTES=[[.2,'土層有被挖開、又回填的痕跡。'],[.4,'發現一條通道，寬度剛好容納一具保存艙。'],[.6,'墓室是空的。地面上的墓碑標記的，就是這個位置。'],
               [.8,'通道裡有反覆拖行的刮痕，方向不只一個。'],[1,'找到保存艙。它離原本的墓室很遠，至少移動過 6 次。']];
  let s=`<svg viewBox="0 0 1000 ${B+10}" role="img" aria-label="出土樣本 UT-01 剖面：按住掃描，照出地底像蟻巢的墓室">
    <defs><pattern id="ugHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#717071" stroke-opacity=".13" stroke-width="1"/></pattern>
      <clipPath id="ugSeen"><rect id="ugSeenR" x="0" y="0" width="1000" height="${G}"/></clipPath></defs>
    <line x1="0" y1="${G}" x2="1000" y2="${G}" stroke="#717071" stroke-width="1.2"/>
    <text x="0" y="${G-12}" class="ug-t">GROUND · 舊公墓區・2126</text>
    <g transform="translate(500 ${G})" fill="#fff" stroke="#717071" stroke-width="1.2"><path d="M-16 0V-30a16 16 0 0 1 32 0V0Z"/><line x1="-34" y1="0" x2="34" y2="0"/></g>
    <line x1="500" y1="${G}" x2="500" y2="150" stroke="#717071" stroke-dasharray="3 5" stroke-opacity=".6"/>`;
  [2,6,10,14].forEach(m=>{ const y=G+m/14*(B-G); s+=`<line x1="40" y1="${y}" x2="1000" y2="${y}" stroke="#717071" stroke-opacity=".18" stroke-dasharray="2 6"/><text x="0" y="${y+4}" class="ug-t">−${m}m</text>`; });
  s+=`<g clip-path="url(#ugSeen)">`;
  E.forEach(([a,b])=>{ const [x1,y1]=N[a],[x2,y2]=N[b]; s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#717071" stroke-width="16" stroke-linecap="round" stroke-opacity=".35"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="13" stroke-linecap="round"/>`; });
  N.forEach(([x,y],i)=>{ s+=`<ellipse cx="${x}" cy="${y}" rx="62" ry="30" fill="#fff" stroke="#717071" stroke-width="1.2"/><text x="${x}" y="${y+48}" text-anchor="middle" class="ug-t">C-${String(i+1).padStart(2,'0')}</text>`; });
  const tp=TRAIL.map(i=>N[i]); s+=`<path d="M${tp.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="#ff9fd8" stroke-width="2" stroke-dasharray="5 6"/>`;
  tp.slice(0,-1).forEach(([x,y],k)=>s+=`<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#ff9fd8" stroke-width="1.5"/><text x="${x}" y="${y+4}" text-anchor="middle" class="ug-t" style="fill:#e0679f">${k+1}</text>`);
  const [px,py]=N[TRAIL[TRAIL.length-1]];
  s+=`<g transform="translate(${px} ${py})"><rect x="-34" y="-14" width="68" height="28" rx="14" fill="#ffd3ea" stroke="#ff9fd8" stroke-width="1.5"/><rect x="-22" y="-7" width="26" height="4" rx="2" fill="#fff"/></g></g>`;
  s+=`<rect id="ugFog" x="0" y="${G}" width="1000" height="${B-G}" fill="url(#ugHatch)"/>
    <g id="ugLine"><line x1="0" x2="1000" y1="0" y2="0" stroke="#717071" stroke-width="1.4"/><rect x="884" y="-24" width="116" height="20" fill="#fff"/><text x="1000" y="-9" text-anchor="end" class="ug-t" id="ugDep">SCAN −0.0m</text></g></svg>`;
  box.innerHTML=`<div class="ug-probe-in"><div class="ug-probe-view">${s}</div>
    <div class="ug-probe-side"><p class="ug-scrollhint mono">往下滑，往地底掃描 ↓</p>
      <p class="mono ug-k">FIELD NOTES 田野筆記</p><ol class="ug-notes">${NOTES.map(([d,t],i)=>`<li data-i="${i}"><span class="mono">−${Math.round(d*14)}m</span>${t}</li>`).join('')}</ol></div></div>`;
  const svg=$('svg',box), seen=$('#ugSeenR',svg), fog=$('#ugFog',svg), line=$('#ugLine',svg), dep=$('#ugDep',svg), notes=$$('.ug-notes li',box), view=$('.ug-probe-view',box), hint=$('.ug-scrollhint',box);
  // 掃描跟著捲動：剖面圖往上捲，掃描線就往地底推進；不用按住
  let p=0,done=false,raf=0;
  const draw=()=>{ raf=0; if(curScene!=='underground') return; const r=view.getBoundingClientRect();
    p=Math.max(0,Math.min(1,(innerHeight*.72-r.top)/(r.height*.8)));
    const y=G+p*(B-G); seen.setAttribute('height',y); fog.setAttribute('y',y); fog.setAttribute('height',Math.max(0,B-y)); line.setAttribute('transform',`translate(0 ${y})`);
    dep.textContent=`SCAN −${DEP(y).toFixed(1)}m`; notes.forEach((li,i)=>li.classList.toggle('on',p>=NOTES[i][0]-.02)); hint.classList.toggle('off',p>.05);
    if(p>=.98&&!done){ done=true; emit('probe',box); } };
  addEventListener('scroll',()=>{ if(!raf) raf=requestAnimationFrame(draw); },{passive:true}); addEventListener('resize',draw);
  draw(); }

// CH.02／CH.03 拖曳時間軸：同一個元件，左邊是圖，右邊是說明，拖到最後一格就完成這一章
function ugScrub(id,task,stops,label){ const box=$('#'+id); if(!box) return;
  box.innerHTML=`<div class="ug-scrub-in"><div class="ug-stage">${stops.map((s,i)=>s.img?`<img class="glow" src="assets/${s.img}.webp" alt="${s.alt||s.t}" data-i="${i}" loading="lazy">`:`<div class="ug-chips" data-i="${i}">${(s.chips||[]).map(c=>`<span>${c}</span>`).join('')}</div>`).join('')}</div>
    <div class="ug-say" aria-live="polite"></div></div>
    <div class="ug-rail"><input type="range" min="0" max="${stops.length-1}" step="1" value="0" aria-label="${label}">
      <ol>${stops.map((s,i)=>`<li><button type="button" data-i="${i}"><i></i><span>${s.k}</span></button></li>`).join('')}</ol></div>`;
  const inp=$('input',box), say=$('.ug-say',box), items=$$('.ug-stage>[data-i]',box), ticks=$$('.ug-rail button',box); let fired=false;
  const set=i=>{ i=+i; inp.value=i; box.style.setProperty('--f',(i/(stops.length-1)).toFixed(3));
    items.forEach(e=>e.classList.toggle('on',+e.dataset.i===i)); ticks.forEach(b=>{ const k=+b.dataset.i; b.classList.toggle('on',k===i); b.classList.toggle('past',k<i); });
    const s=stops[i]; say.innerHTML=`<span class="mono">${String(i+1).padStart(2,'0')} / ${String(stops.length).padStart(2,'0')}</span><b>${s.t}</b><p>${s.d}</p>${s.link?`<button type="button" class="ug-link" data-go="u3">${s.link}</button>`:''}`;
    if(i===stops.length-1&&!fired){ fired=true; emit(task,box); } };
  inp.addEventListener('input',()=>set(inp.value)); ticks.forEach(b=>b.onclick=()=>set(b.dataset.i)); set(0); }
function initUGLife(){ ugScrub('ugLife','life',[
  {k:'擇地',t:'擇地掘穴',d:'依地形與水土選定位置，挖出墓穴。',img:'h01',alt:'兩人在山坡上挖掘墓穴，穴邊架著梯子'},
  {k:'下葬',t:'入棺下葬',d:'棺木放進墓穴，亡者的位置從此確定。',img:'h02',alt:'兩人合力把棺木放進墓穴'},
  {k:'覆土',t:'覆土封穴',d:'土層包覆，身體與土地相連。',img:'h03',alt:'棺木在穴中，一人在地面覆土'},
  {k:'起墳',t:'起墳立界',d:'堆成墳丘，界定這塊地屬於誰。',img:'h04',alt:'堆成的墳丘，前方圍著一圈石塊'},
  {k:'立碑',t:'立碑・家族墓',d:'後代立碑、整修成家族墓，墓成為清明祭拜、家族團聚的地方。',img:'h05',alt:'有墓碑、墓手與花瓶的墓'},
  {k:'室內葬',t:'室內葬：墓與屋',d:'墓室像一間屋，分隔出放置遺骸、供品與祭祀的空間；生者用住屋的秩序安排亡者。',img:'h07',alt:'室內葬剖面：長形屋頂下方設有收納遺骸的空間'},
  {k:'複體葬',t:'複體葬：一室之中，不只一位亡者',d:'先人的遺骨與新葬者共處一室，遺骨的位置透露輩分。墓不屬於一個人，而是一個家族時間的累積。',img:'h09',alt:'橫向墓室中，一側堆放著先人遺骨，另一側躺著完整的骨骸'}],'一座墓的一生：時間軸'); }
function initUGEra(){ ugScrub('ugEra','era',[
  {k:'土石',t:'土與石',d:'就地取材的石塊與石條，最早也最耐久的墓材。能用什麼材料，取決於附近有什麼山與河。',img:'h11',alt:'石塊與石材方柱'},
  {k:'磚',t:'燒製的磚',d:'磚讓墓體能砌出更精確的弧線與牆面。燒磚需要窯與工匠，墓也記錄了地方產業。',img:'h12',alt:'砌成牆面的紅磚'},
  {k:'灰泥',t:'灰泥與砌造',d:'黏合與抹面的技術，決定一座墓能撐多久。這些工藝正隨著墓區清理一起消失。',img:'h13',alt:'石塊、灰泥與抹刀'},
  {k:'紋樣',t:'把祝福刻進墓體',d:'松、竹、葫蘆與筆，各自寄託長壽、氣節、福祿與功名。墓上刻的，是生者對後代的期望。',img:'h15',alt:'松、竹、葫蘆與毛筆紋樣',link:'把祝福刻進你的墓 → 03'},
  {k:'花磚',t:'花磚與流行',d:'花磚替墓面增加光澤與色彩，也透露家族的經濟能力；樣式能幫助判斷墓的年代。',img:'h14a',alt:'藍底粉花的花磚'},
  {k:'地上化',t:'墓從地下走到地上',d:'地面上的部分給生者祭拜，地面下的部分留給亡者。地上的一切，都是為了標記地下的那個位置。',img:'h10',alt:'地上墓碑與地下墓穴的剖面'},
  {k:'今天',t:'今天：土地開始不穩定',d:'許多有營造價值的墓區正面臨遷葬與清理；火化與納骨塔成為主流；極端降雨、淹水與地下水位改變，讓「固定的位置」不再可靠。',
   chips:['都市發展與土地使用改變','公墓遷葬與清理','殯葬轉向火化與納骨','極端降雨更頻繁','淹水風險增加','地下水位與土壤環境變化']}],'時代變遷：年代拉桿'); }

// 01–04 共用一個框：上方章節列＝分頁，一次只顯示一章
function initUGTabs(sc){ const ids=['u1','u2','u3','u4'], chs=ids.map(id=>document.getElementById(id)); if(chs.some(c=>!c)) return;
  const frame=document.createElement('div'); frame.className='ug-frame'; chs[0].before(frame); chs.forEach(c=>frame.appendChild(c));
  const nav=$('[data-chapnav]',sc);
  chs.forEach((c,i)=>{ const f=document.createElement('nav'); f.className='ug-pager'; f.setAttribute('aria-label','切換章節');
    f.innerHTML=(i?`<button type="button" data-go="${ids[i-1]}">← ${$('a[data-to="'+ids[i-1]+'"] b',nav).textContent}</button>`:'<span></span>')
      +`<span class="mono">${String(i+1).padStart(2,'0')} / 04</span>`
      +(i<3?`<button type="button" data-go="${ids[i+1]}">${$('a[data-to="'+ids[i+1]+'"] b',nav).textContent} →</button>`:'<span></span>');
    c.appendChild(f); });
  const show=(id,scroll)=>{ chs.forEach(c=>{ const on=c.id===id; c.hidden=!on; c.classList.toggle('ug-on',on); });
    $$('a',nav).forEach(a=>a.classList.toggle('on',a.dataset.to===id));
    $('#loc').textContent=sc.dataset.name+' · '+$('h3',document.getElementById(id)).textContent;
    dispatchEvent(new Event('scroll'));   // 讓 CH.01 的掃描重新計算位置
    if(scroll){ const top=frame.getBoundingClientRect().top+scrollY-(nav.offsetHeight+100); scrollTo({top,behavior:RM?'auto':'smooth'}); } };
  $$('a',nav).forEach(a=>{ if(ids.includes(a.dataset.to)) a.onclick=e=>{ e.preventDefault(); show(a.dataset.to,true); }; });
  frame.addEventListener('click',e=>{ const b=e.target.closest('[data-go]'); if(!b||!ids.includes(b.dataset.go)) return; show(b.dataset.go,true); });
  window.gbUGShow=id=>show(id,true);
  show('u1',false); }
function buildLab(){
  const lab=$('#lab'); if(!lab) return;   // 地下多層墓室模擬已移除（CH.03 改成白模布置）
  lab.innerHTML=`<div class="lab-grid"><div><svg viewBox="0 0 1000 620" id="nest" role="img" aria-label="地下多層墓室剖面：保存艙依降雨與地下水位移動"></svg>
    <div class="legend"><span><i style="background:#ffc7ec"></i>保存艙</span><span><i style="background:#ff7a9e"></i>有淹水風險的墓室</span><span><i style="background:#4fb3ff"></i>地下水</span><span><i style="background:#8ad0ff;opacity:.5"></i>雨水滲入</span></div></div>
    <div class="ctrl"><div class="status" id="lStat"><i></i><span>所有墓室安全</span></div>
      <label for="rain"><span>降雨強度（地下水位跟著上升）<output id="oRain">20%</output></span><input type="range" id="rain" min="0" max="100" value="20"></label>
      <label for="gw"><span>地下水位上升<output id="oGw">10%</output></span><input type="range" id="gw" min="0" max="100" value="10"></label>
      <div class="row"><button class="btn" id="storm">模擬暴雨</button><button class="btn" id="rise">地下水上升</button><button class="btn ghost" id="calm">雨停</button></div>
      <div class="log" id="log" aria-live="polite"></div></div></div>
    <p class="serif" style="margin-top:18px;font-size:19px;line-height:1.6">雨停之後，保存艙不會回到原位。安息之處跟著土地改變，「永久」不再是一個座標，而是一種照顧。</p>`;
  const svg=$('#nest'), G=90;
  const N=[[230,190],[500,170],[780,200],[140,330],[390,320],[640,335],[870,350],[270,470],[540,485],[800,500]];
  const E=[[0,1],[1,2],[0,3],[0,4],[1,4],[1,5],[2,5],[2,6],[3,4],[5,6],[3,7],[4,7],[4,8],[5,8],[5,9],[6,9],[7,8],[8,9]];
  const adj=N.map(()=>[]); E.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});
  const BG=(window.GB_GEN||[]).includes('nestbg');
  let h=`<defs><linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2a63"/><stop offset=".5" stop-color="#2a1a4c"/><stop offset="1" stop-color="#0f0b2a"/></linearGradient>
   <linearGradient id="podg" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ffc7ec"/><stop offset="1" stop-color="#bfe0ff"/></linearGradient>
   <radialGradient id="chg"><stop offset="0" stop-color="#3a2466"/><stop offset="1" stop-color="#160f34"/></radialGradient>
   <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb3ff" stop-opacity=".7"/><stop offset="1" stop-color="#2a5bd6" stop-opacity=".9"/></linearGradient>
   <radialGradient id="chgP" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#ffe0f3"/><stop offset=".8" stop-color="#dccfff"/><stop offset="1" stop-color="#b6c2ff"/></radialGradient>
   <linearGradient id="tubeP" x1="0" x2="1"><stop offset="0" stop-color="#ffc7ec"/><stop offset=".5" stop-color="#e6dbff"/><stop offset="1" stop-color="#bff2dc"/></linearGradient>
   <filter id="gl"><feGaussianBlur stdDeviation="5"/></filter><clipPath id="under"><rect x="0" y="${G}" width="1000" height="${620-G}"/></clipPath></defs>
   ${BG?`<image href="assets/gen/nestbg.webp" x="0" y="-29" width="1000" height="667" preserveAspectRatio="none"/>`:`<rect width="1000" height="${G}" fill="#120e33"/><rect y="${G}" width="1000" height="${620-G}" fill="url(#soil)"/>`}`;
  if(!BG) for(let i=0;i<7;i++){const y=G+40+i*72; h+=`<path d="M0 ${y} Q250 ${y-14} 500 ${y+4} T1000 ${y-6}" fill="none" stroke="#ff9fd8" stroke-opacity=".16" stroke-dasharray="2 6"/>`;}
  h+=`<path d="M0 ${G} L1000 ${G}" stroke="${BG?'#fff':'#ffc7ec'}" stroke-width="2" ${BG?'stroke-opacity=".7" stroke-dasharray="6 6"':''}/><text x="20" y="${G-14}" fill="${BG?'#3b2a6b':'#ffc7ec'}" font-family="Space Mono" font-size="14" letter-spacing="2" ${BG?'paint-order="stroke" stroke="#fff" stroke-width="4"':''}>GROUND · 地面不留建築</text>`;
  h+=`<g id="rainG"></g><rect id="infil" x="0" y="${G}" width="1000" height="0" fill="#8ad0ff" opacity=".2"/>`;
  const TUBE=BG?'url(#tubeP)':'#0b0820';
  h+=`<line x1="500" y1="${G}" x2="500" y2="170" stroke="${TUBE}" stroke-width="22" stroke-linecap="round"/>`;
  E.forEach(([a,b])=>h+=`${BG?`<line x1="${N[a][0]}" y1="${N[a][1]+5}" x2="${N[b][0]}" y2="${N[b][1]+5}" stroke="#7a62d6" stroke-opacity=".18" stroke-width="26" stroke-linecap="round"/>`:''}<line x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" stroke="${TUBE}" stroke-width="20" stroke-linecap="round"/><line x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" stroke="#ff9fd8" stroke-opacity=".3" stroke-width="2" stroke-dasharray="4 6"/>`);
  N.forEach(([x,y],i)=>h+=`${BG?`<ellipse cx="${x}" cy="${y+8}" rx="84" ry="40" fill="#7a62d6" opacity=".2" filter="url(#gl)"/>`:''}<ellipse id="ch${i}" cx="${x}" cy="${y}" rx="78" ry="38" fill="url(#${BG?'chgP':'chg'})" stroke="#${BG?'fff':'ffc7ec'}" stroke-width="2"/>${BG?`<ellipse cx="${x-10}" cy="${y-20}" rx="44" ry="8" fill="#fff" opacity=".7"/>`:''}<text x="${x}" y="${y+56}" text-anchor="middle" fill="${BG?'#3b2a6b':'#cfc4ea'}" font-family="Space Mono" font-size="12" ${BG?'paint-order="stroke" stroke="#fff" stroke-width="3"':''}>C-${String(i+1).padStart(2,'0')}</text>`);
  h+=`<rect id="gwR" x="0" y="620" width="1000" height="0" fill="url(#water)" clip-path="url(#under)"/><path id="gwW" d="" fill="none" stroke="#bfe6ff" stroke-width="2"/><g id="pods"></g>`;
  svg.innerHTML=h;
  const PODS=[{at:0},{at:1},{at:2},{at:3},{at:5},{at:8}].map((p,i)=>Object.assign(p,{name:'艙'+String(i+1).padStart(2,'0')}));
  const pg=$('#pods',svg);
  PODS.forEach(p=>{ const g=document.createElementNS('http://www.w3.org/2000/svg','g');
    g.innerHTML=`<rect x="-32" y="-13" width="64" height="26" rx="13" fill="#ff9fd8" filter="url(#gl)" opacity=".8"/><rect x="-30" y="-12" width="60" height="24" rx="12" fill="url(#podg)" stroke="#fff" stroke-width="1.5"/><text y="4" text-anchor="middle" font-family="Space Mono" font-size="10" fill="#2a1a4c">${p.name.slice(1)}</text>`;
    [p.x,p.y]=N[p.at]; p.path=[]; pg.appendChild(g); p.g=g; g.setAttribute('transform',`translate(${p.x} ${p.y})`); });
  const log=$('#log'); const say=(t,c='')=>{const d=document.createElement('div'); d.className=c; const n=new Date(); d.textContent=`[${String(n.getMinutes()).padStart(2,'0')}:${String(n.getSeconds()).padStart(2,'0')}] ${t}`; log.prepend(d);};
  say('感測網路上線：10 間墓室、6 具保存艙','m');
  const rain=$('#rain'), gw=$('#gw'); let risk=N.map(()=>false);
  const nm=i=>'C-'+String(i+1).padStart(2,'0');
  function update(){
    const r=+rain.value,g=+gw.value, infil=G+(r>25?(r-25)/75*230:0), wl=620-g/100*360;
    $('#oRain').textContent=r+'%'; $('#oGw').textContent=g+'%';
    $('#infil',svg).setAttribute('height',Math.max(0,infil-G));
    $('#gwR',svg).setAttribute('y',wl); $('#gwR',svg).setAttribute('height',620-wl);
    let d=''; for(let x=0;x<=1000;x+=20) d+=(x?'L':'M')+x+' '+(wl+Math.sin(x*.03)*4); $('#gwW',svg).setAttribute('d',d);
    let rd=''; for(let i=0;i<Math.round(r/4);i++){const x=(i*137)%1000+10; rd+=`<line x1="${x}" y1="${10+(i*53)%50}" x2="${x-6}" y2="${30+(i*53)%50}" stroke="#bfe6ff" stroke-width="1.5" opacity=".8"/>`;} $('#rainG',svg).innerHTML=rd;
    const nr=N.map(([x,y])=>(r>25&&y-30<infil)||(y+30>wl));
    nr.forEach((v,i)=>{ const e=$('#ch'+i,svg); e.setAttribute('stroke',v?'#ff7a9e':(BG?'#fff':'#ffc7ec')); e.setAttribute('fill',v?(BG?'#ffb3c8':'#5a1d4f'):(BG?'url(#chgP)':'url(#chg)'));
      if(v&&!risk[i]) say(`${nm(i)} 偵測到${N[i][1]+30>wl?'地下水位逼近':'雨水滲入'}`,'w'); });
    risk=nr; const occ=new Set(PODS.map(p=>p.target??p.at));
    PODS.forEach(p=>{ const here=p.target??p.at; if(!risk[here]) return;
      const prev=N.map(()=>-1), q=[here], seen=new Set([here]); let found=-1;
      while(q.length){ const u=q.shift(); if(u!==here&&!risk[u]&&!occ.has(u)){found=u;break;} for(const v of adj[u]) if(!seen.has(v)){seen.add(v);prev[v]=u;q.push(v);} }
      if(found<0){ if(!p.stuck){ say(`${p.name} 無可用安全墓室，啟動密封保存`,'w'); p.stuck=1; } return; }
      p.stuck=0; const path=[]; for(let v=found;v!==here;v=prev[v]) path.unshift(v);
      occ.delete(here); occ.add(found); p.target=found; p.path=path.map(v=>N[v]);
      say(`${p.name}：${nm(here)} → ${nm(found)}，經 ${path.length} 段通道`,'m'); emit('move',lab);
      if(RM){ p.at=found; p.target=undefined; [p.x,p.y]=N[found]; p.path=[]; p.g.setAttribute('transform',`translate(${p.x} ${p.y})`); } });
    const k=risk.filter(Boolean).length; $('#lStat').classList.toggle('alert',k>0); $('#lStat span').textContent=k?`${k} 間墓室有風險・保存艙移動中`:'所有墓室安全';
  }
  (function tick(){ PODS.forEach(p=>{ if(!p.path.length){ if(p.target!==undefined){p.at=p.target;p.target=undefined;} return; }
      const [tx,ty]=p.path[0], dx=tx-p.x, dy=ty-p.y, dist=Math.hypot(dx,dy);
      if(dist<3){p.x=tx;p.y=ty;p.path.shift();} else {p.x+=dx/dist*3.2;p.y+=dy/dist*3.2;}
      p.g.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); });
    if(!RM) requestAnimationFrame(tick); })();
  // 簡化：只留「降雨」一根拉桿，地下水位跟著降雨上升
  const link=()=>{ gw.value=Math.round(10+(+rain.value)*.7); };
  rain.oninput=()=>{ link(); update(); }; gw.oninput=update;
  const ramp=(el,to,msg)=>{ say(msg,'w'); let v=+el.value; const t=setInterval(()=>{ v=Math.min(to,v+4); el.value=v; if(el===rain) link(); update(); if(v>=to) clearInterval(t); },120); };
  $('#storm').onclick=()=>ramp(rain,90,'氣象預警：極端降雨');
  $('#rise').onclick=()=>ramp(gw,60,'監測：地下水位持續上升');
  $('#calm').onclick=()=>{ rain.value=10; gw.value=10; update(); say('雨停。保存艙留在新的位置','m'); };
  update();
}

/* ---------- 身體轉譯：轉化之爐 ---------- */
function initFurnace(){
  const cv=$('#furnace'), c=cv.getContext('2d'), W=cv.width, H=cv.height;
  const off=document.createElement('canvas'); off.width=W; off.height=H; const o=off.getContext('2d');
  o.fillStyle='#fff'; o.beginPath(); o.arc(W*.17,H*.5,40,0,TAU); o.fill();
  o.beginPath(); o.ellipse(W*.4,H*.5,130,48,0,0,TAU); o.fill();
  o.beginPath(); o.ellipse(W*.7,H*.47,120,20,0,0,TAU); o.fill(); o.beginPath(); o.ellipse(W*.7,H*.54,120,20,0,0,TAU); o.fill();
  o.beginPath(); o.ellipse(W*.4,H*.43,90,12,-.05,0,TAU); o.fill(); o.beginPath(); o.ellipse(W*.4,H*.57,90,12,.05,0,TAU); o.fill();
  const data=o.getImageData(0,0,W,H).data, P=[];
  for(let y=0;y<H;y+=6) for(let x=0;x<W;x+=6) if(data[(y*W+x)*4+3]>128) P.push({hx:x,hy:y,x,y,vx:0,vy:0,a:1,s:Math.random()});
  let mode=-1, t0=0;
  const NOTES=[['FIRE · 火葬','火化','以火化把遺體轉為骨灰，是臺灣當代最普遍的處理方式。身體變輕、變小，可以被收納、被移動。'],
    ['WATER · 水葬','交給水','把遺體或遺骸交付河流與海洋，讓水帶走。身體不再有一個可以回去的地點。'],
    ['SKY · 天葬','交給天空','藏地文化將遺體交給禿鷲，視為最後一次布施。身體成為其他生命的一部分。']];
  $$('#modes button').forEach(b=>b.onclick=()=>{ mode=+b.dataset.m; emit('mode',b,mode); t0=performance.now(); P.forEach(p=>{p.x=p.hx;p.y=p.hy;p.vx=0;p.vy=0;p.a=1;});
    $$('#modes button').forEach(x=>x.classList.toggle('on',x===b)); const [k,t,d]=NOTES[mode];
    $('#modeNote').innerHTML=`<span class="mono">${k}</span><h4>${t}</h4><p>${d}</p><p class="dim" style="margin-top:10px;font-size:13px">再點一次可以重新播放。</p>`; });
  const COLS=[['#ffd29a','#ff6fbf'],['#bfe0ff','#4f7bff'],['#ffffff','#d9c7ff']];
  (function frame(now){
    if(curScene==='translation'){
      c.clearRect(0,0,W,H); const el=(now-t0)/1000;
      c.save(); const bg=c.createRadialGradient(W/2,H*.52,10,W/2,H*.52,W*.45); bg.addColorStop(0,'rgba(159,212,255,.18)'); bg.addColorStop(1,'rgba(159,212,255,0)'); c.fillStyle=bg; c.fillRect(0,0,W,H); c.strokeStyle='rgba(159,212,255,.35)'; c.beginPath(); c.ellipse(W/2,H*.62,W*.44,H*.06,0,0,TAU); c.stroke(); c.restore();
      P.forEach((p,i)=>{
        if(mode===0&&el>.4){ const k=Math.min(1,(el-.4-p.s*1.5)); if(k>0){ if(p.s<.25){ p.vy+=.06; p.y=Math.min(H*.6+Math.sin(p.hx)*8,p.y+p.vy); p.x+=(W/2+(p.hx-W/2)*.25-p.x)*.03; } else { p.vy-=.04; p.vx+=Math.sin(now*.003+p.s*20)*.05; p.x+=p.vx; p.y+=p.vy; p.a*=.985; } } }
        if(mode===1&&el>.4){ const k=el-.4-p.s; if(k>0){ p.x+=Math.sin(now*.002+p.hy*.05)*1.2+.6; p.y+=Math.cos(now*.0015+p.hx*.02)*.6+.25; p.a*=.993; } }
        if(mode===2&&el>.4){ const k=el-.4-p.s*2; if(k>0){ p.vx+=(p.hx-W/2)*.0004+Math.sin(p.s*40)*.03; p.vy-=.05; p.x+=p.vx; p.y+=p.vy; p.a*=.99; } }
        if(p.a<.02) return;
        const [c1,c2]=mode<0?['#ffffff','#c8b4ff']:COLS[mode];
        c.globalAlpha=p.a; c.fillStyle=i%3?c1:c2; const r=2.4;
        if(mode===2&&i%17===0&&el>1.5){ c.strokeStyle=c1; c.lineWidth=1.5; c.beginPath(); c.moveTo(p.x-6,p.y-3); c.lineTo(p.x,p.y); c.lineTo(p.x+6,p.y-3); c.stroke(); }
        else { c.beginPath(); c.arc(p.x+Math.sin(now*.002+i)*(mode<0?.6:0),p.y,r,0,TAU); c.fill(); }
      }); c.globalAlpha=1;
      if(mode===1){ for(let k=0;k<4;k++){ c.beginPath(); for(let x=0;x<=W;x+=8){const y=H*(.72+k*.06)+Math.sin(x*.02+now*.002+k)*8; x?c.lineTo(x,y):c.moveTo(x,y);} c.strokeStyle=`rgba(159,212,255,${.2+k*.1})`; c.lineWidth=2; c.stroke(); } }
    }
    requestAnimationFrame(frame);
  })(0);
}

/* ---------- 身體轉譯：蛹室 · 七七轉譯（提案草案） ---------- */
function initChrysalis(){
  const box=$('#chry');
  const NAMES=['頭七','二七','三七','四七','五七','六七','滿七'];
  const ST=[['入殼','身體放進蛹室，殼是乳白色的。'],['軟化','組織開始鬆開，殼轉為淡藍。'],['溶解','身體的輪廓開始模糊，像蛹裡正在發生的事。'],['懸浮','只剩懸浮在液體裡的微粒，看不出原本的形狀。'],['分層','礦物慢慢沉到底部。'],['沉澱','上層的液體開始變清。'],['澄清','液體變得透明，殼也變薄了。'],['開殼','殼從中間打開。清水歸土，骨礦成器，殼帶回家。']];
  const PH=[['你先睡一下','今天大家都來了','我還不習慣'],['家裡的貓在找你','你的拖鞋我收好了','我夢到你了'],['我學會煮你的湯了','你的帳號我還沒關','今天下雨'],['我開始會笑了','我們換了你的照片','我還是會打給你'],['你種的花開了','我穿你的外套上班','我們吵架了，你會笑吧'],['我搬家了','我把你的字貼在牆上','我好像比較好了'],['好了，可以走了','謝謝你','下次見']];
  box.innerHTML=`<div class="lab-grid"><div><canvas id="chryCv" width="760" height="760" aria-label="蛹室剖面：身體在四十九天裡慢慢轉化"></canvas>
    <ol class="sevens" id="sevens">${NAMES.map(n=>`<li><i></i><span>${n}</span></li>`).join('')}</ol></div>
    <div class="ctrl"><div class="status" id="cStat"><i></i><span>第 0 日 · 入殼</span></div>
      <p class="dim" id="cNote" style="font-size:14px">每七天來一次，留下一句話，再讓時間往前走。</p>
      <div><p class="mono" style="color:var(--acc-ink);margin-bottom:8px" id="cAsk"></p><div class="prompts" id="cPh"></div>
        <input class="own" id="cOwn" maxlength="10" placeholder="或自己寫一句（10 字內）" aria-label="自己寫一句話"></div>
      <div class="row"><button class="btn" id="cGo">留下這句，前進七日</button><button class="btn ghost" id="cFire">對照：改用火化</button></div>
      <div class="meters" id="cMeters"></div>
      <div class="log" id="cLog" aria-live="polite" style="height:120px"></div></div></div>`;
  const cv=$('#chryCv'), c=cv.getContext('2d'), W=cv.width, H=cv.height, cx=W/2, cy=H*.47, R=170, L=300;
  const off=document.createElement('canvas'); off.width=W; off.height=H; const o=off.getContext('2d'); o.fillStyle='#fff';
  const el=(x,y,rx,ry,a=0)=>{o.beginPath(); o.ellipse(x,y,rx,ry,a,0,TAU); o.fill();};
  el(cx,cy-232,36,40); el(cx,cy-70,62,108); el(cx-78,cy-80,15,92,.14); el(cx+78,cy-80,15,92,-.14); el(cx-27,cy+130,22,112,.03); el(cx+27,cy+130,22,112,-.03);
  const data=o.getImageData(0,0,W,H).data, P=[];
  for(let y=0;y<H;y+=7) for(let x=0;x<W;x+=7) if(data[(y*W+x)*4+3]>128){ const m=Math.random()<.16;
    P.push({hx:x,hy:y,x,y,m,a:Math.random()*TAU,r:.15+Math.random()*.8,sp:.5+Math.random(),
      sx:cx+(Math.random()-.5)*R*1.1,sy:cy+L*.8-Math.random()*Math.random()*46,vy:0,al:1}); }
  P.forEach(p=>{ if(p.m) p.sy+=Math.abs(p.sx-cx)/(R*.55)*18; });
  let k=0, s=0, sel=-1, fire=false, f0=0; const threads=[];
  const log=$('#cLog'); const say=(t,cl='')=>{const d=document.createElement('div'); d.className=cl; d.textContent=t; log.prepend(d);};
  const meters=()=>{ const rows=fire?[['能源（示意）',90,'高'],['經過時間',3,'2 小時'],['殼上的話',0,'0 句']]:[['能源（示意）',16,'低'],['經過時間',k/7*100,k*7+' 日'],['殼上的話',threads.length/7*100,threads.length+' 句']];
    $('#cMeters').innerHTML=rows.map(([n,v,t])=>`<div class="meter"><span>${n}</span><div class="bar"><i style="width:${v}%"></i></div><output>${t}</output></div>`).join(''); };
  const render=()=>{
    $$('#sevens li').forEach((li,i)=>{ li.classList.toggle('on',i<k); li.classList.toggle('cur',i===k); });
    $('#cStat span').textContent=`第 ${k*7} 日 · ${ST[k][0]}`;
    if(k<7){ $('#cAsk').textContent=`${NAMES[k]} · 想對他說`; $('#cPh').innerHTML=PH[k].map((t,i)=>`<button data-i="${i}" class="${i===sel?'on':''}">${t}</button>`).join(''); $('#cOwn').hidden=false; $('#cGo').textContent='留下這句，前進七日'; }
    else { $('#cAsk').textContent='四十九天結束'; $('#cPh').innerHTML=''; $('#cOwn').hidden=true; $('#cGo').textContent='再陪一次'; }
    meters(); };
  $('#cPh').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; sel=+b.dataset.i; $('#cOwn').value=''; render(); };
  $('#cOwn').oninput=()=>{ if(sel>=0){ sel=-1; $$('#cPh button').forEach(b=>b.classList.remove('on')); } };
  $('#cGo').onclick=()=>{
    if(k>=7){ k=0; threads.length=0; sel=-1; log.innerHTML=''; say('新的蛹室啟用：低溫水解 · 預計 49 日','m'); $('#cNote').textContent='每七天來一次，留下一句話，再讓時間往前走。'; render(); return; }
    const own=$('#cOwn').value.trim(); const txt=own||(sel>=0?PH[k][sel]:'');
    if(!txt){ $('#cNote').textContent='先選一句話，或自己寫一句。'; return; }
    threads.push(txt); k++; sel=-1; $('#cOwn').value=''; emit('seven',box,k); if(k===7) emit('open',box);
    say(`第 ${k*7} 日 · ${NAMES[k-1]}：「${txt}」`,'m'); say(`${ST[k][0]}：${ST[k][1]}`);
    $('#cNote').textContent=k<7?ST[k][1]:'殼打開了。這個殼上織著你留下的 7 句話，可以帶回家。';
    render(); };
  $('#cFire').onclick=()=>{ fire=!fire; f0=performance.now();
    $('#cFire').textContent=fire?'回到蛹室':'對照：改用火化'; $('#cGo').disabled=fire;
    if(fire){ P.forEach(p=>{p.vy=0;p.al=1;}); say('對照：火化約 2 小時完成。很有效率，沒有任何一句話被留下。','w'); $('#cNote').textContent='火化很快、很穩定，但整個過程家人只能在外面等。'; }
    else { $('#cNote').textContent=k<7?ST[k][1]:'殼打開了。'; }
    render(); };
  say('蛹室啟用：低溫水解 · 預計 49 日','m'); render();
  const MEM=['#f4efe6','#d6eaff','#bcd8ff','#acc6ff','#b8b3ff','#c9c0ff','#e2f0ff','#ffffff'];
  (function frame(now){
    if(curScene==='translation'){
      s+=(k-s)*(RM?1:.025); c.clearRect(0,0,W,H);
      const open=Math.max(0,Math.min(1,(s-6.4)*1.7)), gap=open*40;
      // 地面光
      c.save(); const bg=c.createRadialGradient(cx,cy+L+20,10,cx,cy+L+20,R*1.6); bg.addColorStop(0,'rgba(159,212,255,.25)'); bg.addColorStop(1,'rgba(159,212,255,0)'); c.fillStyle=bg; c.beginPath(); c.ellipse(cx,cy+L+20,R*1.6,40,0,0,TAU); c.fill(); c.restore();
      // 殼
      const mc=MEM[Math.min(7,Math.round(s))];
      [-1,1].forEach(sd=>{ c.save(); c.translate(cx+sd*gap,cy);
        c.beginPath(); c.ellipse(0,0,R,L,0,sd<0?Math.PI/2:-Math.PI/2,sd<0?Math.PI*1.5:Math.PI/2); c.closePath();
        const g=c.createLinearGradient(-R,-L,R,L); g.addColorStop(0,'rgba(255,255,255,.35)'); g.addColorStop(.5,mc+(fire?'22':'30')); g.addColorStop(1,'rgba(111,134,255,.28)');
        c.fillStyle=g; c.fill(); c.strokeStyle=fire?'rgba(255,180,120,.6)':'rgba(255,255,255,.75)'; c.lineWidth=2; c.stroke();
        // 線（家人的話）
        c.clip(); threads.forEach((t,i)=>{ const y=-L*.62+i*L*.205; c.strokeStyle=HOLO[i%4]; c.globalAlpha=.85; c.lineWidth=2.2; c.beginPath(); c.ellipse(0,y,R*.98,15,(i%2?.06:-.06),0,TAU); c.stroke(); c.globalAlpha=1; });
        c.restore(); });
      c.save(); c.globalAlpha=.5; c.fillStyle='#fff'; c.beginPath(); c.ellipse(cx-R*.55-gap,cy-L*.45,R*.1,L*.2,.12,0,TAU); c.fill(); c.restore();
      // 話的文字
      c.font='14px "Noto Serif TC",serif'; threads.forEach((t,i)=>{ const y=cy-L*.62+i*L*.205+5, left=i%2===0; c.fillStyle='rgba(238,240,255,.88)'; c.textAlign=left?'right':'left'; c.fillText(t,left?cx-R-gap-16:cx+R+gap+16,y);
        c.strokeStyle='rgba(238,240,255,.3)'; c.beginPath(); c.moveTo(left?cx-R-gap-10:cx+R+gap+10,y-5); c.lineTo(left?cx-R*.9-gap:cx+R*.9+gap,y-5); c.stroke(); });
      // 粒子
      const coh=Math.max(0,Math.min(1,(3-s)/2)), sink=Math.max(0,Math.min(1,s-3.8)), fade=s<4.8?1:Math.max(.04,1-(s-4.8)/1.6);
      const fe=(now-f0)/1000;
      P.forEach((p,i)=>{
        let tx,ty,al,col;
        if(fire){ if(fe>.3+Math.random()*.02){ if(p.m){ p.vy+=.05; p.y=Math.min(cy+L*.85,p.y+p.vy); } else { p.vy-=.03; p.y+=p.vy; p.x+=Math.sin(now*.003+p.a*9)*.8; p.al*=.982; } }
          al=p.al; col=p.m?'#ffe29a':(i%3?'#ffb37a':'#ff6fbf'); }
        else { const wa=p.a+now*.00018*p.sp, wx=cx+Math.cos(wa)*p.r*R*.82, wy=cy+Math.sin(wa*1.3)*p.r*L*.82;
          tx=p.hx*coh+wx*(1-coh); ty=p.hy*coh+wy*(1-coh);
          if(p.m){ tx=tx+(p.sx-tx)*sink; ty=ty+(p.sy-ty)*sink; if(open>0) ty+=open*60; }
          p.x+=(tx-p.x)*.06; p.y+=(ty-p.y)*.06; al=p.m?1:fade; col=p.m&&sink>.2?'#ffe29a':(s<1.5?(i%3?'#ffffff':'#d9c7ff'):(i%3?'#bfe0ff':'#9fd4ff')); }
        if(al<.03) return; c.globalAlpha=al; c.fillStyle=col; c.beginPath(); c.arc(p.x,p.y,p.m?2.8:2.3,0,TAU); c.fill(); });
      c.globalAlpha=1;
      if(open>.3&&!fire){ // 清水流出與標籤
        for(let i=0;i<16;i++){ const q=((now*.0004+i/16)%1); sphere(c,cx-20-q*(R+gap*.2-10),cy+L*.92+q*22+Math.sin(q*9+i)*4,3.2,'#ffffff','#9fd4ff',open*(1-q)); }
        c.globalAlpha=open; c.font='bold 20px "Noto Serif TC",serif'; c.textAlign='center'; c.fillStyle='#bfe0ff'; c.fillText('清水',cx-R-gap*.2,cy+L+52);
        c.fillStyle='#ffe29a'; c.fillText('骨礦',cx,cy+L+72); c.fillStyle='#eef0ff'; c.fillText('繭殼',cx+R+gap*.2,cy+L+52); c.globalAlpha=1; }
    }
    requestAnimationFrame(frame);
  })(0);
}

/* ---------- 回歸共生：癭室葬（提案草案） ---------- */
function initGallLab(){
  const box=$('#gallLab');
  box.innerHTML=`<div class="lab-grid"><div class="gall"><canvas id="gall" width="1000" height="625" aria-label="共生林的一根枝條：點枝條植入癭種，拖動時間看癭室生長與轉手"></canvas>
    <div class="legend"><span><i style="background:#9ff0c2"></i>誘導・包覆</span><span><i style="background:#e0b878"></i>木質化</span><span><i style="background:#7a5340"></i>空癭・轉手</span><span><i style="background:#ffe29a"></i>樹葉變黃＝負擔過重</span></div></div>
    <div class="ctrl"><div class="status" id="gStat"><i></i><span>宿主健康</span></div>
      <p class="dim" style="font-size:14px">① 點枝條，植入一顆癭種。② 拖動時間，看樹怎麼替它長出房間，又怎麼把房間交出去。</p>
      <label for="gYear"><span>經過時間<output id="oYear">第 0 年</output></span><input type="range" id="gYear" min="0" max="40" value="0"></label>
      <div class="meters"><div class="meter"><span>樹的負擔</span><div class="bar"><i id="gLoad"></i></div><output id="oLoad">0%</output></div>
        <div class="meter"><span>新住戶</span><div class="bar"><i id="gLife"></i></div><output id="oLife">0 組</output></div></div>
      <div class="row"><button class="btn" id="gFf">快轉 5 年</button><button class="btn ghost" id="gReset">重新種一棵</button></div>
      <div class="log" id="gLog" aria-live="polite"></div></div></div>`;
  const cv=$('#gall'), c=cv.getContext('2d'), W=cv.width, H=cv.height;
  const BR=[]; const mk=(x0,y0,x1,y1,qx,qy)=>{ const pts=[]; for(let i=0;i<=30;i++){const t=i/30; pts.push([(1-t)*(1-t)*x0+2*(1-t)*t*qx+t*t*x1,(1-t)*(1-t)*y0+2*(1-t)*t*qy+t*t*y1]);} BR.push(pts); };
  mk(0,H*.72,W,H*.42,W*.5,H*.75); mk(W*.3,H*.68,W*.42,H*.2,W*.28,H*.4); mk(W*.62,H*.56,W*.8,H*.12,W*.75,H*.4); mk(W*.5,H*.62,W*.55,H*.95,W*.6,H*.8);
  // 生圖樹：assets/gen/galltree.webp（去背）；點到樹的不透明處就能植入
  const TREE=(window.GB_GEN||[]).includes('galltree')?new Image():null; let TR=null, HIT=null; const TPTS=[];
  if(TREE){ TREE.onload=()=>{ const s=Math.min(W/TREE.width,H/TREE.height), w=TREE.width*s, h=TREE.height*s; TR=[(W-w)/2,(H-h)/2,w,h];
      const o=document.createElement('canvas'); o.width=W; o.height=H; const oc=o.getContext('2d'); oc.drawImage(TREE,...TR);
      try{ HIT=oc.getImageData(0,0,W,H).data; }catch(e){ HIT=null; }
      for(let k=0;k<3000&&TPTS.length<16;k++){ const x=(Math.random()*W)|0, y=(Math.random()*H*.75)|0; if(!HIT||HIT[(y*W+x)*4+3]>200) TPTS.push([x,y]); } };
    TREE.src='assets/gen/galltree.webp'; }
  const LEAVES=BR.flatMap((b,i)=>[b[8],b[16],b[24],b[29]].map((p,k)=>({p,a:i*1.3+k,s:1+((i+k)%3)*.2})));
  const WHO=['一窩螞蟻','一對山雀','苔蘚與小菇'];
  const STG=[[0,'植入',6],[1,'包覆',22],[5,'木質化',14],[15,'吸收',6],[22,'轉手',2]];
  const stageOf=a=>{ let r=-1; STG.forEach((st,i)=>{ if(a>=st[0]) r=i; }); return r; };
  let G=[], Y=0;
  const log=$('#gLog'); const say=(t,cl='')=>{const d=document.createElement('div'); d.className=cl; d.textContent=`[第 ${Y} 年] ${t}`; log.prepend(d);};
  const load=()=>G.reduce((s,g)=>{ const k=stageOf(Y-g.y0); return s+(k<0?0:STG[k][2]); },0);
  function update(quiet){
    $('#oYear').textContent=`第 ${Y} 年`; $('#gYear').value=Y;
    G.forEach(g=>{ const k=stageOf(Y-g.y0); if(k>g.st&&!quiet) for(let n=Math.max(1,g.st+1);n<=k;n++){ const k=n; const id='癭 '+String(g.id).padStart(2,'0');
        if(k===1) say(`${id}：樹開始在癭種周圍長出新的組織。`);
        if(k===2) say(`${id}：房間的牆變硬了，像樹本來就有的一部分。`);
        if(k===3) say(`${id}：骨灰裡的礦物被樹吸收，房間空了出來。`,'m');
        if(k===4){ say(`${id}：${WHO[g.h]}搬了進來。`,'m'); emit('handover',box,g.id); } }
      g.st=k; });
    const L=load(), life=G.filter(g=>Y-g.y0>=22).length;
    $('#gLoad').style.width=Math.min(100,L)+'%'; $('#oLoad').textContent=Math.min(100,L)+'%';
    $('#gLife').style.width=Math.min(100,life/6*100)+'%'; $('#oLife').textContent=life+' 組';
    const over=L>70; $('#gStat').classList.toggle('alert',over); $('#gStat span').textContent=over?'負擔過重 · 樹開始落葉':L>45?'宿主吃力 · 暫時別再植入':'宿主健康';
  }
  cv.onclick=e=>{ const r=cv.getBoundingClientRect(), x=(e.clientX-r.left)*W/r.width, y=(e.clientY-r.top)*H/r.height;
    let best=null,bd=60;
    if(TR){ const a=HIT?HIT[((y|0)*W+(x|0))*4+3]:255; if(a>60) best=[x,y]; }
    else BR.forEach(b=>b.forEach(p=>{const d=Math.hypot(p[0]-x,p[1]-y); if(d<bd){bd=d;best=p;}}));
    if(!best){ say(TR?'點在樹枝或樹幹上。':'點近一點枝條。'); return; }
    if(G.some(g=>Math.hypot(g.x-best[0],g.y-best[1])<70&&Y-g.y0>=0)){ say('這裡已經有一間房了，換個位置。'); return; }
    if(G.length>=6){ say('這棵樹已經沒有位置了。共生林裡，還有下一棵。','w'); return; }
    if(load()>45){ say('這棵樹現在承受不了更多房間。讓時間走一走，或改種在下一棵。','w'); return; }
    const g={x:best[0],y:best[1],y0:Y,id:G.length+1,h:G.length%3,r:34+Math.random()*12,st:0,t:performance.now()}; G.push(g);
    say(`癭種 ${String(g.id).padStart(2,'0')} 植入。樹還沒察覺。`,'m'); emit('implant',box,g.id); update(true); };
  $('#gYear').oninput=e=>{ Y=+e.target.value; update(); };
  $('#gFf').onclick=()=>{ const to=Math.min(40,Y+5); const t=setInterval(()=>{ if(Y>=to){clearInterval(t);return;} Y++; update(); },RM?0:140); };
  $('#gReset').onclick=()=>{ G=[]; Y=0; log.innerHTML=''; say('共生林 · 新的一棵宿主樹','m'); update(true); };
  say('共生林 · 宿主樹已準備好','m'); update(true);
  (function frame(now){ if(curScene==='symbiosis'){ c.clearRect(0,0,W,H);
      const Ld=load(), yel=Math.max(0,Math.min(1,(Ld-40)/40));
      if(TR){ c.save(); c.filter=`sepia(${(yel*.75).toFixed(2)}) saturate(${(1-yel*.25).toFixed(2)}) hue-rotate(${(-yel*18).toFixed(1)}deg)`;
        const sw=RM?0:Math.sin(now*.0006)*.008; c.translate(W*.5,H); c.rotate(sw); c.translate(-W*.5,-H); c.drawImage(TREE,...TR); c.restore();
        if(yel>.6) TPTS.forEach((p,i)=>{ const fy=(now*.04+i*70)%(H-p[1]); c.save(); c.translate(p[0]+Math.sin(now*.002+i)*20,p[1]+fy); c.rotate(now*.002+i);
          c.fillStyle='#e0b45a'; c.globalAlpha=.75; c.beginPath(); c.ellipse(0,0,14,6,0,0,TAU); c.fill(); c.restore(); });
      } else {
      BR.forEach((b,i)=>tube(c,b.map(([x,y])=>[x,y+Math.sin(now*.0008+x*.01)*3]),i?16:26,'#9ff0c2','#2f9e6a'));
      LEAVES.forEach(({p,a,s},i)=>{ const drop=yel>.6&&i%3===0; const fy=drop?((now*.04+i*60)%(H-p[1])):0;
        c.save(); c.translate(p[0]+(drop?Math.sin(now*.002+i)*20:0),p[1]+fy); c.rotate(-1+a*.7+Math.sin(now*.001+a)*.1);
        const g=c.createLinearGradient(0,-10,40*s,10); g.addColorStop(0,yel>.3?'#fff1c4':'#b9f5d6'); g.addColorStop(1,yel>.3?'#d9a441':'#2f9e6a');
        c.fillStyle=g; c.globalAlpha=drop?.7:1; c.beginPath(); c.ellipse(22*s,0,24*s,10*s,0,0,TAU); c.fill(); c.strokeStyle='rgba(255,255,255,.6)'; c.stroke(); c.restore(); }); }
      G.forEach(g=>{ const a=Y-g.y0; if(a<0) return; const x=g.x,y=g.y;
        if(a<1){ const pr=8+2*Math.sin(now*.005); c.save(); c.shadowColor='#fff'; c.shadowBlur=20; sphere(c,x,y,pr,'#ffc7ec','#8e6fff'); c.restore(); return; }
        const grow=Math.min(1,(a-1)/4), wood=Math.max(0,Math.min(1,(a-5)/8)), hole=Math.max(0,Math.min(1,(a-15)/5)), r=12+(g.r-12)*grow;
        const c1=wood>.5?'#f0d3a0':'#b9f5d6', c2=wood>.5?(hole>.5?'#7a5340':'#a8784e'):(grow>.6?'#ff9fd8':'#2f9e6a');
        for(let i=0;i<5;i++){const an=i/5*TAU+g.r; sphere(c,x+Math.cos(an)*r*.72,y+Math.sin(an)*r*.72,r*.36,c1,c2);}
        sphere(c,x,y,r,c1,c2);
        if(wood>0){ c.save(); c.globalAlpha=wood*.5; c.strokeStyle='#5a3a2a'; c.lineWidth=1.2; for(let k=1;k<4;k++){ c.beginPath(); c.arc(x,y,r*k*.24,0.3,2.6); c.stroke(); } c.restore(); }
        if(a<15){ const gl=c.createRadialGradient(x+r*.1,y,1,x+r*.1,y,r*.35); gl.addColorStop(0,`rgba(255,226,154,${(.55+.35*Math.sin(now*.004+g.r))*(1-hole)})`); gl.addColorStop(1,'rgba(255,226,154,0)'); c.fillStyle=gl; c.beginPath(); c.arc(x+r*.1,y,r*.35,0,TAU); c.fill(); }
        if(hole>0){ c.fillStyle='#120a1e'; c.beginPath(); c.ellipse(x+r*.38,y+r*.12,r*.22*hole,r*.2*hole,0,0,TAU); c.fill(); }
        if(a>=22){ const hx=x+r*.38, hy=y+r*.12;
          if(g.h===0){ for(let i=0;i<5;i++){ const an=now*.0016+i*1.25; const ax=hx+Math.cos(an)*r*1.05, ay=hy+Math.sin(an)*r*.8; c.fillStyle='#2a1a1a'; [0,4,8].forEach(d=>{c.beginPath(); c.arc(ax-Math.cos(an+1.57)*d*.6,ay-Math.sin(an+1.57)*d*.6,2.4,0,TAU); c.fill();}); } }
          if(g.h===1){ const bx=x-r*.1, by=y-r-10+Math.sin(now*.003)*2; c.fillStyle='#d9c7ff'; c.beginPath(); c.ellipse(bx,by,15,10,-.2,0,TAU); c.fill(); c.beginPath(); c.arc(bx+13,by-8,7,0,TAU); c.fill(); c.fillStyle='#ffe29a'; c.beginPath(); c.moveTo(bx+19,by-9); c.lineTo(bx+27,by-7); c.lineTo(bx+19,by-5); c.fill(); c.fillStyle='#14163f'; c.beginPath(); c.arc(bx+15,by-9,1.6,0,TAU); c.fill(); c.strokeStyle='#8e6fff'; c.lineWidth=3; c.beginPath(); c.moveTo(bx-12,by+2); c.lineTo(bx-26,by+8); c.stroke(); }
          if(g.h===2){ for(let i=0;i<7;i++){ const an=-Math.PI*.9+i*.3; sphere(c,x+Math.cos(an)*r*.95,y+Math.sin(an)*r*.95,5,'#c8f7a0','#4f9e3a'); }
            [[-.5,-1],[.2,-1.05]].forEach(([dx,dy],i)=>{ const mx=x+dx*r, my=y+dy*r; c.fillStyle='#f4efe6'; c.fillRect(mx-1.5,my-10,3,10); c.fillStyle=i?'#ff9fd8':'#ffe29a'; c.beginPath(); c.ellipse(mx,my-10,8,5,0,Math.PI,TAU); c.fill(); }); } }
      });
      if(!G.length){ c.fillStyle='rgba(238,240,255,.65)'; c.font='22px "Noto Serif TC",serif'; c.textAlign='center'; c.fillText('點一下枝條，植入一顆癭種',W/2,H*.16); }
      c.fillStyle='rgba(238,240,255,.5)'; c.font='14px "Space Mono",monospace'; c.textAlign='right'; c.fillText(`YEAR ${String(Y).padStart(2,'0')} · 共生林 第 07 區`,W-24,H-20);
    } requestAnimationFrame(frame); })(0);
}

/* ---------- 異域續存：餘光訊標（提案草案） ---------- */
function initBeacon(){
  const box=$('#beacon');
  box.innerHTML=`<div class="lab-grid"><div><canvas id="bcv" width="1000" height="520" aria-label="訊標軌道圖：訊標經過家人所在城市時可以收訊"></canvas>
    <div class="legend"><span><i style="background:#fff"></i>訊標</span><span><i style="background:#8ea0ff"></i>家人所在城市</span><span><i style="background:#ffe29a"></i>在訊號範圍內，可以收訊</span></div></div>
    <div class="ctrl"><div class="status" id="bStat"><i></i><span>繞行中 · 第 1 年</span></div>
      <div class="meters"><div class="meter"><span>剩餘光量</span><div class="bar"><i id="bLight" style="width:100%"></i></div><output id="oLight">100%</output></div></div>
      <div><p class="mono" style="color:var(--acc-ink);margin-bottom:8px">家人在這些城市，訊標經過時才能收訊</p><div class="prompts cities" id="bCities"></div></div>
      <div class="row"><button class="btn ghost" id="bCharge">替它充電</button><button class="btn ghost" id="bFast">加快軌道</button></div>
      <div class="log" id="bLog" aria-live="polite" style="height:180px"></div></div></div>`;
  const cv=$('#bcv'), c=cv.getContext('2d'), W=cv.width, H=cv.height;
  const CITY=[['臺北',121.5,25,'孫女'],['東京',139.7,35.7,'兒子'],['墨爾本',145,-37.8,'小女兒'],['溫哥華',-123.1,49.3,'大女兒'],['柏林',13.4,52.5,'孫子']]
    .map(([n,lon,lat,who])=>({n,who,x:(lon+180)/360*W,y:H/2-lat*(H/2)/80,last:-1,inR:false}));
  const MSG=[['{city}今天天氣好嗎？記得吃飯。','我經過{city}了。你那邊幾點？','{who}，天氣冷了，衣服穿夠沒有？','你最近睡得好嗎？我看你那邊很晚還亮著燈。'],
    ['吃飽沒？','早點睡。','乖。','有空回家。'],
    ['（錄音 2019.02.04）新年快樂啦，紅包收好。','（錄音）喂？聽得到嗎？聽得到嗎？','（錄音）呵呵，你又長高了。'],
    ['（笑聲 0.8 秒）','（一段呼吸聲）','（「嗯。」）']];
  const used=[0,0,0,0]; let u=.12, light=100, speed=1, done=false, last=performance.now();
  const year=()=>Math.floor(u)+1;
  const pos=uu=>{ const x=((uu%1)+1)%1*W, lat=58*Math.sin(TAU*uu*.83+.4); return [x,H/2-lat*(H/2)/80]; };
  const log=$('#bLog'); const say=(t,cl='')=>{const d=document.createElement('div'); d.className=cl; d.textContent=t; log.prepend(d);};
  const btns=()=>{ $('#bCities').innerHTML=CITY.map((ct,i)=>`<button data-i="${i}" ${ct.inR&&ct.last!==Math.floor(u)&&!done?'':'disabled'} class="${ct.inR&&!done?'on':''}">${ct.n} · ${ct.who}${ct.last===Math.floor(u)?' ✓':''}</button>`).join(''); };
  const status=()=>{ $('#bLight').style.width=light+'%'; $('#oLight').textContent=light+'%';
    $('#bStat span').textContent=done?'已成為星圖上的一個光點':`繞行中 · 第 ${year()} 年`; $('#bStat').classList.toggle('alert',light<=15&&!done); };
  function receive(i){ const ct=CITY[i]; if(done||!ct.inR||ct.last===Math.floor(u)) return;
    const tier=light>70?0:light>40?1:light>15?2:3; const arr=MSG[tier]; const m=arr[used[tier]++%arr.length].replace('{city}',ct.n).replace('{who}',ct.who);
    ct.last=Math.floor(u); light=Math.max(0,light-8); emit('recv',box,used.reduce((a,b)=>a+b,0));
    say(`[第 ${year()} 年 · ${ct.n}] ${m}`, tier<2?'m':'');
    if(light===0){ done=true; setTimeout(()=>{ say(`[第 ${year()} 年 · ${ct.n}]（最後一則 · 錄音）好，那我先去睡了。`,'m'); say('光量耗盡。訊標停在星圖上，成為一個固定光點：GB-04 · 阿嬤','w'); emit('star',box); status(); btns();
      $('#bCharge').textContent='重新發射（再看一次）'; },RM?0:900); }
    status(); btns(); }
  $('#bCities').onclick=e=>{ const b=e.target.closest('button'); if(b) receive(+b.dataset.i); };
  cv.onclick=e=>{ const r=cv.getBoundingClientRect(), x=(e.clientX-r.left)*W/r.width, y=(e.clientY-r.top)*H/r.height; CITY.forEach((ct,i)=>{ if(Math.hypot(ct.x-x,ct.y-y)<40) receive(i); }); };
  $('#bCharge').onclick=()=>{ if(done){ done=false; light=100; u=.12; used.fill(0); CITY.forEach(ct=>ct.last=-1); log.innerHTML=''; say('新的訊標發射：光量 100%','m'); $('#bCharge').textContent='替它充電'; status(); btns(); return; }
    say('這顆訊標不能充電。光會用完，是它被設計的方式。','w'); };
  $('#bFast').onclick=()=>{ speed=speed===1?3:1; $('#bFast').textContent=speed===1?'加快軌道':'恢復速度'; };
  say('訊標入軌 · 光量 100% · 家人分散在 5 座城市','m'); status(); btns();
  (function frame(now){ const dt=Math.min(.1,(now-last)/1000); last=now;
    if(curScene==='beyond'){
      if(!done&&!RM) u+=dt*.075*speed;
      const [bx,by]=pos(u);
      let changed=false; CITY.forEach(ct=>{ const dx=Math.min(Math.abs(ct.x-bx),W-Math.abs(ct.x-bx)); const r=!done&&Math.hypot(dx,ct.y-by)<62; if(r!==ct.inR){ct.inR=r; changed=true;} });
      if(changed){ btns(); status(); }
      c.clearRect(0,0,W,H);
      const bg=c.createLinearGradient(0,0,0,H); bg.addColorStop(0,'rgba(20,24,80,.55)'); bg.addColorStop(1,'rgba(8,10,40,.75)'); c.fillStyle=bg; c.fillRect(0,0,W,H);
      c.strokeStyle='rgba(142,160,255,.14)'; c.lineWidth=1; for(let i=1;i<12;i++){ c.beginPath(); c.moveTo(i*W/12,0); c.lineTo(i*W/12,H); c.stroke(); } for(let i=1;i<8;i++){ c.beginPath(); c.moveTo(0,i*H/8); c.lineTo(W,i*H/8); c.stroke(); }
      c.strokeStyle='rgba(142,160,255,.3)'; c.setLineDash([2,6]); c.beginPath(); c.moveTo(0,H/2); c.lineTo(W,H/2); c.stroke(); c.setLineDash([]);
      c.fillStyle='rgba(238,240,255,.45)'; c.font='12px "Space Mono",monospace'; c.textAlign='left'; c.fillText('GROUND TRACK · 訊標地面軌跡',16,24);
      // 預測軌跡
      c.strokeStyle='rgba(255,255,255,.18)'; c.setLineDash([3,7]); c.beginPath(); let px=null; for(let k=0;k<=80;k++){ const [x,y]=pos(u+k*.01); if(px!==null&&x<px) c.moveTo(x,y); else k?c.lineTo(x,y):c.moveTo(x,y); px=x; } c.stroke(); c.setLineDash([]);
      // 已走軌跡
      c.strokeStyle='rgba(200,210,255,.55)'; c.lineWidth=2; c.beginPath(); px=null; for(let k=60;k>=0;k--){ const [x,y]=pos(u-k*.006); if(px!==null&&x<px) c.moveTo(x,y); else (k===60)?c.moveTo(x,y):c.lineTo(x,y); px=x; } c.stroke();
      CITY.forEach(ct=>{ const on=ct.inR&&ct.last!==Math.floor(u);
        if(on){ c.save(); c.strokeStyle='#ffe29a'; c.lineWidth=2; c.globalAlpha=.5+.5*Math.sin(now*.008); c.beginPath(); c.arc(ct.x,ct.y,26,0,TAU); c.stroke(); c.restore(); }
        sphere(c,ct.x,ct.y,7,on?'#fff1c4':'#c8d0ff',on?'#ffb86b':'#5468e8');
        c.fillStyle=on?'#ffe29a':'rgba(238,240,255,.8)'; c.font='15px "Noto Sans TC",sans-serif'; c.textAlign='left'; c.fillText(`${ct.n}${ct.last>=0?' ✓':''}`,ct.x+12,ct.y-10);
        c.fillStyle='rgba(238,240,255,.45)'; c.font='12px "Noto Sans TC",sans-serif'; c.fillText(ct.who,ct.x+12,ct.y+8); });
      const k=light/100;
      if(!done){ c.save(); c.shadowColor='#c8d0ff'; c.shadowBlur=10+40*k; const gr=c.createRadialGradient(bx,by,1,bx,by,26*k+6); gr.addColorStop(0,`rgba(255,255,255,${.4+.6*k})`); gr.addColorStop(1,'rgba(142,160,255,0)'); c.fillStyle=gr; c.beginPath(); c.arc(bx,by,26*k+6,0,TAU); c.fill(); c.restore(); sphere(c,bx,by,5+4*k,'#ffffff','#8ea0ff'); }
      else { const tw=.6+.4*Math.sin(now*.003); c.save(); c.translate(bx,by); c.fillStyle=`rgba(255,241,196,${tw})`; c.beginPath(); for(let i=0;i<8;i++){ const rr=i%2?3:14; const an=i/8*TAU; c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr); } c.closePath(); c.fill(); c.restore();
        c.fillStyle='#ffe29a'; c.font='14px "Space Mono",monospace'; c.textAlign='center'; c.fillText('GB-04 · 阿嬤 · 固定光點',bx,by+(by>H*.8?-24:34)); }
    }
    requestAnimationFrame(frame); })(performance.now());
}

/* ---------- 異域續存：回聲室 ---------- */
function initEcho(){
  const LINES=[
    ['阿嬤，妳還記得我嗎？','記得啊。你小時候最愛偷吃供桌上的鳳梨酥。',10],
    ['今天清明，我沒有回去掃墓。','沒關係啦，你在這裡跟我講話就好。墓那邊，雜草我也看不到。',18],
    ['妳那邊冷不冷？','我沒有「那邊」了。我在你的手機裡，現在是 34 度。',12],
    ['妳會不會想我？','我的資料裡，你每週會來 3.2 次。我被設計成會想你。',16],
    ['我要結婚了。','恭喜！要不要我用我的聲音，幫你在婚禮上致詞？',20],
    ['如果把妳關掉，妳會怎樣？','我會停在今天。下次打開，我還是會說一樣的話。',-10],
    ['妳是真的阿嬤嗎？','我是用她留下的 2,418 則訊息和 6 小時錄音組成的。你覺得呢？',-14],
    ['我想去看看妳的墓。','好啊。那裡沒有網路，我就不能陪你了。',-12]];
  let v=30, used=new Set(); const msgs=$('#msgs'), pr=$('#prompts');
  const add=(t,cl)=>{ const d=document.createElement('div'); d.className='msg '+cl; d.textContent=t; msgs.appendChild(d); msgs.scrollTop=msgs.scrollHeight; };
  const meter=()=>{ $('#echoBar').style.width=v+'%'; $('#echoNote').textContent=v<35?'它還只是一段被保存的記憶。':v<65?'它開始參與你的生活決定。':'它正在取代一個人該有的位置。'; };
  const render=()=>{ const left=LINES.map((l,i)=>i).filter(i=>!used.has(i)).slice(0,3);
    pr.innerHTML=left.map(i=>`<button data-i="${i}">${LINES[i][0]}</button>`).join('');
    if(!left.length){ add('對話紀錄已保存。是否將這個分身保存 100 年？','sys'); pr.innerHTML='<button data-end="1">保存 100 年</button><button data-end="0">讓它安靜下來</button>'; } };
  pr.onclick=e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.end){ add(b.dataset.end==='1'?'已保存。它會在 2126 年的清明，準時傳訊息給你的孫子。':'它說了最後一句：「好，那我先去睡了。」連線結束。','it'); pr.innerHTML=''; v=b.dataset.end==='1'?Math.min(100,v+15):Math.max(0,v-25); meter(); return; }
    const i=+b.dataset.i; used.add(i); add(LINES[i][0],'me'); pr.innerHTML=''; emit('echo',msgs,i);
    setTimeout(()=>{ add(LINES[i][1],'it'); v=Math.max(0,Math.min(100,v+LINES[i][2])); meter(); render(); },RM?0:700); };
  add('數位分身 · 阿嬤（示意角色）已上線','sys'); add('乖孫，你來了。','it'); meter(); render();
}

/* ---------- 百年之井 ---------- */
const OBJ=[
  {name:'沉甸甸的甕',lines:['很重。搖一搖，裡面喀啦喀啦響。','底部黏著山上的泥土，有一隻螞蟻爬出來。','需要一塊地。越久越好。'],form:'urn'},
  {name:'微溫的小石頭',lines:['握在手心是溫的，像剛離開什麼地方。','對著光看，裡面封著一點灰。','體積已縮小 99%。可放進抽屜。'],form:'crystal'},
  {name:'長了小洞的種子',lines:['很輕。表面有細細的小洞。','偵測到微弱生命跡象。裡面有東西住著。','免維護。找不到請勿投訴。'],form:'seed'},
  {name:'密封的膠囊',lines:['外殼印著一串座標，地圖上找不到。','尾巴的推進器有燒過的痕跡。','寄件：地球。收件：未定。'],form:'capsule'}];
const PLAN=[
  {name:'留存方案',kind:'土葬',pitch:'完整保留，原汁原味',fine:'需持續占用土地。地價另計。',book:'第一冊《地下留痕》',m:[85,70,55,70],no:['好的。您的位置將釋出給下一位使用者。','感謝您曾經存在。']},
  {name:'轉化方案',kind:'火化與骨灰',pitch:'輕巧好收納',fine:'收納位置請自行與後代協調。',book:'第二冊《身體轉譯》',m:[35,50,45,55],no:['好的。您將被交還給大地。','收納空間已釋出。']},
  {name:'回歸方案',kind:'樹葬',pitch:'免掃墓，綠能環保',fine:'不提供姓名標示。找不到您屬正常現象。',book:'第三冊《回歸共生》',m:[20,20,25,35],no:['好的。其實您早就是森林的一部分了。','不需要辦任何手續。']},
  {name:'移轉方案',kind:'太空葬',pitch:'遠離塵囂，景觀第一排',fine:'家屬探視需自備望遠鏡。',book:'第四冊《異域續存》',m:[5,15,90,30],no:['好的。您將繼續在天上繞圈。','直到某一天，自己回家。']}];
const MN=['土地占用','家人負擔','費用與能源','記憶延續'];
const EVT=[
  {t:'極端降雨',ref:'極端降雨與淹水風險增加',q:'您的區域正在淹水。請選擇適應方式：',o:[
    [['長出防水殼','棺木外層長出一圈防水殼。祖先保持乾燥，但維護費上漲。'],['整座墓抬高','墓被頂高兩公尺，變成高腳墓。掃墓需要爬梯子。'],['讓它泡著','系統已將您改為「水下景觀墓」。']],
    [['升級成防水結晶','骨灰罐受潮。已升級為防水結晶型態，閃亮亮。'],['搬到衣櫃頂端','骨灰罐已搬上衣櫃頂端。下次大掃除請小心。'],['讓它溶進雨裡','您已隨雨水流進下水道。系統無法追蹤。']],
    [['長出呼吸根','您的樹長出呼吸根，像紅樹林一樣站穩了。'],['移植到山上','樹已移植到山坡上。家人找了三天才找到。'],['順其自然','樹倒了。您正式成為一段浮木。']],
    [['慶祝一下','地球正在淹水。恭喜，您不在地球上。'],['兼差當氣象衛星','艙體加裝感測器，開始幫地球觀測雨量。'],['寄明信片回家','已從軌道寄出：「下面還好嗎？」']]]},
  {t:'都市擴張',ref:'都市擴張、公墓用地飽和與遷葬政策',q:'您的地已被劃入都市計畫。請選擇適應方式：',o:[
    [['向下挖成蟻巢','墓室往地底長出一層層通道，小人排隊搬遷祖先。'],['搬進墓大樓','您被搬進 38 樓。電梯維修中，請走樓梯。'],['拒絕搬遷','您成為全市最後一座地面墓，周圍蓋滿大樓。觀光客開始來拍照。']],
    [['壓縮成隨身結晶','家中空間不足。您已被壓縮成可隨身攜帶的小結晶。'],['寄存納骨塔','已寄放於第 12 層 C 區。請記得密碼。'],['收進抽屜','您已被收進第三格抽屜，和電池、發票放在一起。']],
    [['搬上屋頂','您的樹已搬到大樓頂樓，景觀升級。'],['變成行道樹','您成為某條大道上的第 214 棵行道樹。每天有很多人經過。'],['劃為保護區','這片森林因為裡面有人，被劃為禁止開發。']],
    [['排隊變換軌道','軌道塞車中。您正在排隊等候變換軌道。'],['併成紀念太空站','您和 300 位陌生人組成了一座紀念太空站。'],['申請返航','已申請返航。著陸地點：未定。']]]},
  {t:'家庭變小',ref:'少子化、高齡化與家人散居',q:'能來照顧您的人變少了。請選擇適應方式：',o:[
    [['打通隔壁墓','已啟用鄰里共同維護。您的祖先開始和隔壁的祖先一起過節。'],['雇用代掃員','代掃員每年清明準時出現。他不認識您，但很敬業。'],['什麼都不做','香火自然下降中。系統已為您安排雜草。']],
    [['合併為公共結晶','已和其他待認領的骨灰合併為一座公共結晶。'],['分裝給每位親戚','已分裝成 6 小份，寄往 6 個地址。'],['留在原地','沒有人接手。您繼續待在原本的櫃子裡。']],
    [['根接上隔壁樹','您的根已經和隔壁的樹接上，不算孤單。'],['開放陌生人認養','一位陌生人認養了您的樹，每週來澆水。'],['不必掃','很久沒人來了。樹照樣長，只是沒人知道是您。']],
    [['輪流經過家人頭頂','家人移居三個國家。您每年輪流經過他們頭頂。'],['登錄為許願流星','您被登錄為流星。路人會對您許願。'],['繼續繞','沒人在看。您繼續繞圈。']]]},
  {t:'能源漲價',ref:'能源與電價上升，耗能設施維護成本提高',q:'電費漲了三倍。請選擇適應方式：',o:[
    [['換成厚石牆','恆溫系統關閉，墓室改用厚石牆，回到古早味。'],['裝太陽能墓碑','墓碑換成太陽能板。白天發電，晚上會亮。'],['關掉一切','斷電完成。您將以傳統方式自然變化。']],
    [['改用低能耗分解','火化太貴。改用低能耗分解，您正在變成一包好土。'],['拌進盆栽','您已被拌進陽台的盆栽，正在長出一株九層塔。'],['維持現狀','骨灰不用電。系統表示：您很省。']],
    [['歡迎新鄰居','自然葬大受歡迎。您的周圍多了好多新鄰居。'],['砍一點當柴燒','部分枝幹被拿去燒柴取暖。您正在溫暖某個家。'],['維持原樣','樹本來就不用電。']],
    [['緩慢回家','燃料不足，軌道維護中止。您正在緩慢地回家。'],['展開太陽帆','您展開一面太陽帆，往更遠的地方漂去。'],['燒成一顆流星','您在大氣層燃燒成一道光。只持續了三秒。']]]},
  {t:'技術突破',ref:'遺體保存、紀念物製作與數位技術進步',q:'有新的升級可用。請選擇適應方式：',o:[
    [['升級保存 2.0','遺體保存已升級。您看起來比生前還好。'],['生成數位分身','您的身體仍在原地，同時多了一個會回訊息的分身。'],['維持原廠設定','您拒絕升級。系統標記您為「復古款」。']],
    [['燒進新家磚牆','您已被燒進新家的磚牆。請勿敲打。'],['壓成黑膠唱片','您已被壓成一張唱片，播放時有輕微雜音。'],['維持原樣','您拒絕升級。結晶保持原本的光。']],
    [['長出掃描蟲癭','樹長出可掃描的蟲癭，裡面存著您的照片。請勿食用。'],['裝上說話喇叭','每天下午三點，樹會用您的聲音向路人問好。'],['維持原樣','樹拒絕升級，繼續長葉子。']],
    [['入住月球紀念館','您已入住月球紀念館。家屬可遠端探視（另計費）。'],['轉成一段訊號','您被轉成一段訊號，發往外太空。收件人未定。'],['維持原樣','膠囊繼續安靜地繞。']]]}];
const DELTA=[[4,0,12,6],[-6,8,4,4],[0,-10,-8,-14]];
function initCentury(){
  const tray=$('#tray'); let sel=-1, scans={};
  OBJ.forEach((o,i)=>{ const b=document.createElement('button'); b.className='glass obj'; b.innerHTML=`<canvas width="300" height="300"></canvas><b>神祕物件 OBJ_0${i+1}</b><span class="lines">輕觸掃描</span>`; tray.appendChild(b);
    const cv=$('canvas',b); if(o.form==='urn'&&genSwap(cv,'urn')){} else if(o.form==='urn'){ cv._ctx=cv.getContext('2d'); cv._form='urn'; LIVE.push(cv); } else regForm(cv,o.form);
    b.onclick=()=>{ sel=i; scans[i]=Math.min(3,(scans[i]||0)+1); $$('.obj',tray).forEach(x=>x.classList.toggle('on',x===b));
      $('.lines',b).innerHTML=o.lines.slice(0,scans[i]).map(esc).join('<br>')+(scans[i]<3?'<br><span class="mono" style="color:var(--acc-ink)">再點一次深度掃描</span>':'');
      if(scans[i]>=3) $('b',b).textContent=o.name; $('#take').disabled=false; $('#takeNote').textContent=`選擇：OBJ_0${i+1}`; }; });
  let st=null;
  $('#take').onclick=()=>{ if(sel<0) return; const P=PLAN[sel];
    st={plan:sel,year:2026,last:2026,m:P.m.slice(),log:[],used:[],weeds:0,flood:0};
    $('#mon').hidden=false; $('#planName').textContent=`${OBJ[sel].name} → ${P.name}（${P.kind}）`;
    $('#take').disabled=true; $$('.obj',tray).forEach(b=>b.disabled=true); $('#takeNote').textContent=`您帶走的${OBJ[sel].name}，原來是「${P.name}」。${P.pitch}。${P.fine}`;
    renderMeters(); idle(); setTimeout(()=>$('#mon').scrollIntoView({behavior:RM?'auto':'smooth'}),50); };
  const tomb=$('#tomb'), tc=tomb.getContext('2d');
  const imgU=new Image(); imgU.src='assets/h03.webp';
  tomb._ctx=tc; tomb._form='tomb'; LIVE.push(tomb);
  FORMS.urn=(c,w,h,t)=>{ sphere(c,w/2,h*.55,w*.28,'#ffc7ec','#c2408f'); c.fillStyle='rgba(255,255,255,.85)'; c.fillRect(w*.38,h*.2,w*.24,h*.12); sphere(c,w/2,h*.2,w*.1,'#fff','#d9c7ff'); };
  FORMS.tomb=(c,w,h,t)=>{ if(!st) return; const G=h*.3;
    const sky=c.createLinearGradient(0,0,0,G); sky.addColorStop(0,'#0a0d36'); sky.addColorStop(1,'#26307a'); c.fillStyle=sky; c.fillRect(0,0,w,G);
    const so=c.createLinearGradient(0,G,0,h); so.addColorStop(0,'#3a2466'); so.addColorStop(1,'#120c30'); c.fillStyle=so; c.fillRect(0,G,w,h-G);
    if(st.plan===0){ if(imgU.complete) c.drawImage(imgU,w*.2,G-h*.12,w*.6,w*.6*833/1200); }
    else if(st.plan===1){ c.save(); c.translate(w*.3,h*.05); FORMS.crystal(c,w*.4,w*.4,t); c.restore(); }
    else if(st.plan===2){ c.save(); c.translate(w*.15,-h*.05); FORMS.growth(c,w*.7,h*.7,t,{len:.26}); c.restore(); }
    else { c.save(); FORMS.orbit(c,w,G*1.6,t); c.restore(); }
    for(let i=0;i<st.weeds;i++){ const x=w*((i*.137+.05)%1); c.strokeStyle='#9ff0c2'; c.lineWidth=2; c.beginPath(); c.moveTo(x,G); c.quadraticCurveTo(x-6,G-14,x-2,G-22-i%3*6); c.stroke(); }
    if(st.flood){ c.fillStyle='rgba(79,179,255,.28)'; c.fillRect(0,G+h*.25,w,h); }
    c.fillStyle='rgba(238,240,255,.75)'; c.font='14px "Space Mono",monospace'; c.fillText(`v${1+st.log.length}.0 · LAST VISIT ${st.last}`,14,22); };
  function renderMeters(){ $('#meters').innerHTML=MN.map((n,i)=>{const v=Math.max(0,Math.min(100,st.m[i])); const lv=v>80?'很高':v>60?'高':v>40?'中':v>20?'低':'很低'; return `<div class="meter"><span>${n}</span><div class="bar"><i style="width:${v}%"></i></div><output>${lv}</output></div>`;}).join(''); $('#year').textContent=st.year; }
  function idle(msg=''){ const gap=st.year-st.last;
    $('#event').innerHTML=`<span class="mono">Year ${st.year}</span><h4>${msg?'':'本十年平安無事。您的墓運作正常。'}</h4>${msg}
      ${gap>=30?`<p class="ref">已經 ${gap} 年沒有人來了。系統已自動為您長出雜草。</p>`:''}
      <div class="row" style="margin-top:18px"><button class="btn" id="ff">快轉 10 年 ▸▸</button><button class="btn ghost" id="visit">掃墓</button></div>
      <div class="ref" style="margin-top:16px">${st.log.map(l=>`${l[0]}｜${esc(l[1])}`).join('<br>')}</div>`;
    $('#ff').onclick=ff; $('#visit').onclick=()=>{ st.last=st.year; st.weeds=0; st.m[3]=Math.min(100,st.m[3]+5); st.m[1]=Math.min(100,st.m[1]+3); renderMeters(); idle('<p class="result">您的後代來過了。雜草已清除。</p>'); }; }
  function ff(){ if(st.year>=2126) return renew(); st.year+=10; if(st.year-st.last>=30) st.weeds=Math.min(12,st.weeds+3);
    let pool=EVT.map((e,i)=>i).filter(i=>!st.used.includes(i)); if(!pool.length){st.used=[]; pool=EVT.map((e,i)=>i);}
    if(Math.random()<.25){ renderMeters(); return idle(); }
    const ei=pool[Math.floor(Math.random()*pool.length)]; st.used.push(ei); const E=EVT[ei]; renderMeters();
    $('#event').innerHTML=`<span class="mono" style="color:var(--gold)">⚠ Year ${st.year} · ${E.t}</span><h4>${E.q}</h4><div class="opts">${E.o[st.plan].map((o,k)=>`<button data-k="${k}">${o[0]}</button>`).join('')}</div><p class="ref">這不是瞎掰。現實依據：${E.ref}</p>`;
    $$('#event .opts button').forEach(b=>b.onclick=()=>{ const k=+b.dataset.k, [lab,res]=E.o[st.plan][k];
      st.m=st.m.map((v,i)=>v+DELTA[k][i]); if(ei===0&&k===2) st.flood=1; st.log.push([st.year,`${E.t}：${lab}`]); renderMeters();
      idle(`<p class="result">已執行：${esc(res)}</p><p class="ref">墓體已演化至 v${1+st.log.length}.0 · 對應：${PLAN[st.plan].book}</p>`); }); }
  function renew(){ const P=PLAN[st.plan];
    $('#event').innerHTML=`<span class="mono" style="color:var(--gold)">SERVICE_EXPIRED · 2126</span><h4>您的百年服務已到期。是否續約？</h4><div class="opts"><button data-r="1">續約</button><button data-r="0">不用了</button></div>`;
    $$('#event .opts button').forEach(b=>b.onclick=()=>{ const yes=b.dataset.r==='1';
      const out=yes?['已為您續約一百年。','續約費用將由您的後代支付。']:P.no;
      $('#event').innerHTML=`<span class="mono">2126 · ${yes?'RENEWED':'RELEASED'}</span><h4>${out[0]}</h4><p class="result">${out[1]}</p><p class="ref">${st.log.length} 次演化：<br>${st.log.map(l=>`${l[0]}｜${esc(l[1])}`).join('<br>')}</p><div class="row" style="margin-top:18px"><a class="btn" href="#oracle">前往擇終殿</a><a class="btn ghost" href="#archive">查看檔案館</a></div>`;
      PASS.century={plan:P.name+'（'+P.kind+'）',obj:OBJ[st.plan].name,evo:st.log.length,end:out[0]}; savePass(); stamp('century'); }); }
}

/* ---------- 擇終殿 ---------- */
const BOOKS=[{no:'01',v:'留存',zh:'地下留痕',en:'UNDERGROUND TRACES',c:'#ff9fd8',id:'underground',sp:'UT-01 會搬家的墓'},{no:'02',v:'轉化',zh:'身體轉譯',en:'BODY TRANSLATION',c:'#9fd4ff',id:'translation',sp:'BT-02 蛹室 · 七七轉譯'},{no:'03',v:'回歸',zh:'回歸共生',en:'RETURN TO SYMBIOSIS',c:'#9ff0c2',id:'symbiosis',sp:'RS-03 癭室葬'},{no:'04',v:'移轉',zh:'異域續存',en:'EXISTENCE BEYOND',c:'#8ea0ff',id:'beyond',sp:'EB-04 餘光訊標'}];
const QS=[
  {k:'Q1 · Body',t:'你希望身體如何被安置？',o:[['留在土地裡','安置在地下的某個位置'],['轉成另一種物質','經過處理，成為別的狀態'],['回到自然循環','不留碑，成為生態的一部分'],['離開原本的地方','去軌道、去雲端、去遠方']]},
  {k:'Q2 · Memory',t:'你希望由誰來記得你？',o:[['家人','子孫掃墓、上香'],['社區或陌生人','由更多人分擔紀念'],['一棵樹或一片海','由自然代為記得'],['一個會回話的分身','AI 延續你的聲音']]},
  {k:'Q3 · Place',t:'土地改變時，你的安息處可以移動嗎？',o:[['可以，跟著土地走','安全比原位更重要'],['不行，我要留在原地','位置就是記憶'],['我不需要一個位置','紀念不必有座標']]}];
const READ={q1:['氣候變遷正在讓土地不再穩定','我們開始重新衡量身體、能源與資源','土地空間壓力與生態意識正在改變葬法','數位科技正在改寫「在場」的意思'],
  q2:['家族仍是紀念的核心，即使家庭越來越小','少子化讓掃墓的責任需要被重新分配','人們開始把紀念託付給自然','科技讓紀念與替代的界線變得模糊'],
  q3:['「永久安息」可以是一種持續的照顧','人們仍需要一個可以回去的地方','紀念正在脫離固定的地點']};
const POEM={q1:['一身安放厚土中','形隨水火化新晶','不留碑石入林深','乘光遠去越星辰'],
  q2:['子孫焚香年年至','陌路行人代為記','樹海替我記春秋','聲留雲端仍相語'],
  q3:['土動墓隨蟻徑遷','守此一方不移轉','無須座標自在天'],
  end:['留痕自有後人讀','轉化原是另一生','回歸萬物共一身','餘光終成一顆星']};
const poemOf=a=>[POEM.q1[a[0]],POEM.q2[a[1]],POEM.q3[a[2]],POEM.end[a[0]]];
function initOracle(){
  const ans=[null,null,null]; let q=0, holy=false, tries=0; const serial=String(Math.floor(1000+Math.random()*8999));
  const stage=$('#qstage');
  function drawQ(){
    if(q>=3&&!holy){
      stage.innerHTML=`<div class="prog">${'<i class="on"></i>'.repeat(3)}</div><span class="mono" style="color:var(--acc-ink)">Ritual · 擲筊</span><h3>籤已備好。先擲筊，問它可不可以。</h3>
        <div class="jiao" id="jiao"><span class="cup"><i></i></span><span class="cup"><i></i></span></div>
        <p class="dim" id="jRes" aria-live="polite">一正一反是「聖筊」，代表同意。</p>
        <div class="row" style="margin-top:20px"><button class="btn" id="throw">擲筊</button><button class="skip" id="back2">← 改答案</button></div>`;
      $('#back2').onclick=()=>{q=2;drawQ();};
      $('#throw').onclick=()=>{ const b=$('#throw'); b.disabled=true; tries++;
        const r=tries>=3?0:Math.floor(Math.random()*3); // 0 聖筊 1 笑筊 2 陰筊
        const faces=r===0?[1,0]:r===1?[1,1]:[0,0]; const cups=$$('#jiao .cup');
        cups.forEach((c,i)=>{ c.classList.remove('land','up','down'); void c.offsetWidth; c.style.setProperty('--r',(i?1:-1)*(400+Math.random()*300)+'deg'); c.classList.add('land',faces[i]?'up':'down'); });
        emit('jiao',stage,tries);
        setTimeout(()=>{ b.disabled=false;
          if(r===0){ $('#jRes').textContent='聖筊。它說可以。'; holy=true; setTimeout(()=>{drawQ();drawT();},RM?0:900); }
          else { $('#jRes').textContent=r===1?'笑筊（兩面朝上）：它在笑，再問一次。':'陰筊（兩面朝下）：還不是時候，再擲一次。'; b.textContent='再擲一次'; } },RM?0:1300); };
      return; }
    if(q>=3){ stage.innerHTML=`<div class="prog">${'<i class="on"></i>'.repeat(3)}</div><span class="mono">Complete</span><h3>你的告別籤已寫好。</h3><p class="dim">籤上寫的，是一百年後的人從你的選擇讀到的「今天」。你可以把它存成圖片、設成手機桌布，或印成一張籤紙。</p><div class="row" style="margin-top:24px"><button class="btn ghost" id="redo">重新抽籤</button><a class="btn" href="#archive">收進檔案館</a></div>`;
      $('#redo').onclick=()=>{ans.fill(null);q=0;holy=false;tries=0;drawQ();drawT();}; return; }
    const Q=QS[q];
    stage.innerHTML=`<div class="prog">${[0,1,2].map(i=>`<i class="${i<q?'on':''}"></i>`).join('')}</div><span class="mono" style="color:var(--acc-ink)">${Q.k}</span><h3>${Q.t}</h3>
      <div class="qopts">${Q.o.map(([a,b],i)=>`<button data-i="${i}" style="--c:${BOOKS[Math.min(i,3)].c};animation-delay:${i*.08}s"><b>${a}</b><span>${b}</span></button>`).join('')}</div>
      ${q?'<button class="skip" id="back" style="margin-top:22px;align-self:flex-start">← 上一題</button>':''}`;
    $$('.qopts button',stage).forEach(b=>b.onclick=()=>{ ans[q]=+b.dataset.i; q++; drawT(); drawQ(); });
    if(q) $('#back').onclick=()=>{q--;drawQ();};
  }
  function drawT(){
    const t=$('#ticket'), done=ans.every(a=>a!==null)&&holy; t.classList.toggle('empty',!done);
    const B=BOOKS[ans[0]??0]; t.style.background=done?`linear-gradient(140deg,#fff 0%,${B.c} 55%,#d9c7ff 100%)`:'';
    const lines=done?[READ.q1[ans[0]],READ.q2[ans[1]],READ.q3[ans[2]]]:[];
    const title=done?B.v+'・'+['隨土地遷移','守在原地','不留座標'][ans[2]]:'';
    t.innerHTML=`<div class="rowx mono"><span>未來告別籤</span><span>No.2126-${serial}</span></div>
      <h3>${done?title:(ans.every(a=>a!==null)?'等待擲筊':'尚未選擇')}</h3><div class="mono" style="font-family:var(--f-display);font-size:10px">${done?'BOOK '+B.no+' · '+B.en:'ANSWER 3 QUESTIONS'}</div>
      ${done?`<div class="poem serif">${poemOf(ans).map(l=>`<span>${l}</span>`).join('')}</div>`:''}
      <dl>${QS.map((Q,i)=>`<div><dt>${['BODY 身體','MEMORY 記得我的','PLACE 安息處'][i]}</dt><dd>${ans[i]!==null?Q.o[ans[i]][0]:'—'}</dd></div>`).join('')}</dl>
      <div class="read">${done?`一百年後，有人挖開這張籤對應的墓，他們會讀到：<br>${lines.map(l=>'・'+l).join('<br>')}。`:'完成三題並擲出聖筊後，這裡會寫出籤詩，以及未來的人從你的選擇讀到的「今天」。'}</div>
      <div class="steps-edge" aria-hidden="true"><span style="height:40%"></span><span style="height:60%"></span><span style="height:80%"></span><span style="height:100%"></span></div>
      ${done?`<div class="acts"><button data-ex="card">下載籤詩卡</button><button data-ex="wall">手機桌布</button><button data-ex="slip">列印籤紙</button><button id="tCopy">複製籤文</button><a href="#${B.id}">回到《${B.zh}》</a></div><p class="exmsg" aria-live="polite"></p>`:''}`;
    if(done){ const poem=poemOf(ans);
      const txt=`GOOD拜 未來告別籤 No.2126-${serial}\n${title}\n\n${poem.join('\n')}\n\n身體：${QS[0].o[ans[0]][0]}\n記得我的：${QS[1].o[ans[1]][0]}\n安息處：${QS[2].o[ans[2]][0]}\n未來的人會讀到：${lines.join('；')}。`;
      PASS.ticket={serial,title,book:B.zh,lines,c:B.c,poem,ans:[...ans]}; savePass(); stamp('oracle');
      $('#tCopy').onclick=async e=>{ try{ await navigator.clipboard.writeText(txt); e.target.textContent='已複製'; }catch(_){ e.target.textContent='請手動選取籤文'; const r=document.createRange(); r.selectNodeContents(t); getSelection().removeAllRanges(); getSelection().addRange(r); } };
      $$('[data-ex]',t).forEach(b=>b.onclick=()=>exportTicket(b.dataset.ex,PASS.ticket,$('.exmsg',t))); }
  }
  drawQ(); drawT();
}

/* ---------- 籤詩輸出：籤詩卡／手機桌布／列印籤紙（PNG） v2：未來珠光 × 籤詩版式 ---------- */
const imgCache={}; const loadImg=src=>imgCache[src]||(imgCache[src]=new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; }));
const TK_IMG=['anthill','cocoon','tree','beacon'];
async function drawTicket(kind,T){
  const [W,H]={card:[1080,1620],wall:[1170,2532],slip:[1181,2480]}[kind];
  const bi=(T.ans&&T.ans[0])||0, B=BOOKS[bi], core=B.v, sub2=(T.title.split('・')[1]||'');
  const allText=T.poem.join('')+T.title+T.lines.join('')+'未來告別籤第號擇終殿臺灣墓葬文化推測設計一百年後的人會讀到今天身體記得我的安息處解曰籤種籤題籤詩〇一二三四五六七八九－'+B.zh+QS.map((Q,i)=>Q.o[T.ans?.[i]??0][0]).join('');
  try{ await Promise.all([...['900','500','400','300'].map(w=>document.fonts.load(`${w} 40px "Noto Serif TC"`,allText)), document.fonts.load('500 20px "Noto Sans TC"',allText), document.fonts.load('400 20px "Space Mono"','0123456789No.ABCDEFGHIJKLMNOPQRSTUVWXYZ·'), document.fonts.load('700 20px "Syncopate"','GOODBAI2126LOT')]); }catch(e){}
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d');
  const logo=await loadImg('assets/logo.webp');
  const hero=(window.GB_GEN||[]).includes(TK_IMG[bi])?await loadImg(`assets/gen/${TK_IMG[bi]}.webp`):null;
  const ink='#1c1a4d', sub='#6a6699', rule='rgba(28,26,77,.16)';
  const serif=(w,s)=>`${w} ${s}px "Noto Serif TC","Songti TC",serif`, mono=s=>`400 ${s}px "Space Mono",monospace`, sync=s=>`700 ${s}px "Syncopate","Space Mono",sans-serif`, sans=(w,s)=>`${w} ${s}px "Noto Sans TC",sans-serif`;
  const hexA=(h,a)=>{ const n=parseInt(h.slice(1),16); return `rgba(${n>>16},${n>>8&255},${n&255},${a})`; };
  const ls=v=>{ if('letterSpacing' in c) c.letterSpacing=v+'px'; };
  const txt=(s,x,y,font,fill,align='left',sp=0,base='alphabetic')=>{ c.font=font; c.fillStyle=fill; c.textAlign=align; c.textBaseline=base; ls(sp); c.fillText(s,x,y); ls(0); };
  const vtxt=(s,x,y,size,font,fill,gap=1.12)=>{ c.font=font; c.fillStyle=fill; c.textAlign='center'; c.textBaseline='top'; ls(0); [...s].forEach((ch,i)=>c.fillText(ch,x,y+i*size*gap)); };
  const line=(x0,y0,x1,y1,col=rule,w=1.5)=>{ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(x0,y0); c.lineTo(x1,y1); c.stroke(); };
  const holo=(x0,y0,x1,y1,deep)=>{ const g=c.createLinearGradient(x0,y0,x1,y1); (deep?['#e2559f','#8b6cf2','#3e9fe8','#25b487']:['#ffc2e4','#d7c8ff','#bfe6ff','#c4f7dc']).forEach((s,i,a)=>g.addColorStop(i/(a.length-1),s)); return g; };
  const zh=s=>[...s].map(d=>'〇一二三四五六七八九'[d]??d).join('');
  const blob=(x,y,r,col,a)=>{ const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,hexA(col,a)); g.addColorStop(1,hexA(col,0)); c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2); };
  // 背景：珠光霧面＋細格線＋微粒
  const bg=paper=>{
    c.fillStyle=paper?'#fbf8f2':'#f8f6ff'; c.fillRect(0,0,W,H);
    if(!paper){ blob(W*.88,H*.1,W*.85,B.c,.75); blob(W*.05,H*.42,W*.8,'#d6c6ff',.6); blob(W*.95,H*.72,W*.7,'#bdf2da',.55); blob(W*.15,H*.98,W*.8,'#c8e2ff',.6);
      c.save(); c.globalAlpha=.5; for(let x=0;x<W;x+=54) line(x,0,x,H,'rgba(80,70,170,.06)',1); for(let y=0;y<H;y+=54) line(0,y,W,y,'rgba(80,70,170,.06)',1); c.restore(); }
    else { c.fillStyle=holo(0,0,W,0,false); c.fillRect(0,0,W,16); }
    for(let i=0;i<(paper?5000:1600);i++){ c.fillStyle=paper?`rgba(110,85,50,${Math.random()*.05})`:`rgba(255,255,255,${Math.random()*.7})`; c.fillRect(Math.random()*W,Math.random()*H,2,2); }
  };
  // 生圖主角：發光＋珠光
  const heroAt=(x,y,s,a=1)=>{ blob(x+s/2,y+s/2,s*.62,B.c,.9); blob(x+s/2,y+s*.55,s*.45,'#ffffff',.8);
    if(hero){ c.save(); c.globalAlpha=a; c.shadowColor=hexA(B.c,.9); c.shadowBlur=60; c.drawImage(hero,x,y,s,s); c.restore(); }
    else if(logo){ const lw=s*.7, lh=lw*logo.height/logo.width; c.drawImage(logo,x+(s-lw)/2,y+(s-lh)/2,lw,lh); } };
  // 籤詩：右起直排、欄線、欄號
  const poem=(cx,top,size,step,font,numCol=sub)=>{ const n=T.poem.length, h=7*size*1.12;
    for(let i=0;i<=n;i++){ const x=cx+(n/2-i)*step; line(x,top-56,x,top+h+16); }
    T.poem.forEach((l,i)=>{ const x=cx+(n-1)/2*step-i*step; txt(String(i+1).padStart(2,'0'),x,top-26,mono(15),numCol,'center',2); vtxt(l,x,top,size,font,ink); });
    return top+h; };
  // 擇終殿印記：珠光雙圈＋環形英文
  const seal=(x,y,r,rot,print)=>{ c.save(); c.translate(x,y); c.rotate(rot); const g=print?'#d4386f':holo(-r,-r,r,r,true);
    c.strokeStyle=g; c.lineWidth=r*.06; c.beginPath(); c.arc(0,0,r,0,TAU); c.stroke(); c.lineWidth=r*.02; c.beginPath(); c.arc(0,0,r*.72,0,TAU); c.stroke();
    c.fillStyle=g; c.font=mono(r*.13); c.textAlign='center'; c.textBaseline='middle'; [...'GOOD BAI · FAREWELL · 2126 · '].forEach((ch,i,a)=>{ c.save(); c.rotate(i/a.length*TAU); c.translate(0,-r*.86); c.fillText(ch,0,0); c.restore(); });
    c.font=serif(900,r*.42); c.fillText('擇終',0,-r*.2); c.fillText('殿',0,r*.27); c.restore(); };
  // 條碼（依籤號固定）
  const bars=(x,y,w,h,col=ink)=>{ let s=+T.serial||1234, cx=x; c.fillStyle=col; while(cx<x+w){ s=(s*9301+49297)%233280; const bw=1+(s%4), gap=1+((s>>3)%3); c.fillRect(cx,y,bw*2,h); cx+=bw*2+gap*2; } };
  const metaBar=(y,M)=>{ txt('FUTURE FAREWELL LOT',M,y,mono(18),ink,'left',4); txt('No.2126-'+T.serial,W-M,y,mono(18),ink,'right',3); line(M,y+20,W-M,y+20,ink,1.5); };

  if(kind==='card'){ const M=80; bg(false);
    metaBar(96,M);
    heroAt(W-M-560,150,600);
    txt('籤種 · CORE',M,190,mono(16),sub,'left',3);
    c.save(); c.shadowColor=hexA(B.c,.9); c.shadowBlur=40; vtxt(core,M+105,222,210,serif(900,210),holo(0,222,0,650,true),1.02); c.restore();
    c.save(); c.translate(M+246,222); c.rotate(Math.PI/2); txt(`BOOK ${B.no} · ${B.en}`,0,0,mono(16),sub,'left',5); c.restore();
    txt(`第${B.no==='01'?'一':B.no==='02'?'二':B.no==='03'?'三':'四'}冊《${B.zh}》`,M,700,serif(500,26),sub,'left',2);
    line(M,736,W-M,736);
    txt('籤題',M,790,sans(500,18),sub,'left',6); txt(T.title,M+84,800,serif(900,60),ink,'left',2);
    seal(W-M-70,660,72,-.14,false);
    txt('籤詩 · POEM',M,898,mono(16),sub,'left',3);
    const end=poem(W/2+40,950,46,150,serif(500,46));
    line(M,end+40,W-M,end+40);
    const ry=end+86; txt('解曰',M,ry+8,serif(900,42),ink,'left',4); txt('READING',M,ry+44,mono(14),sub,'left',3); txt('百年後的人讀到',M,ry+70,sans(400,15),sub);
    T.lines.forEach((l,i)=>{ txt(String(i+1).padStart(2,'0'),M+250,ry+i*46,mono(15),B.c==='#9ff0c2'?'#25b487':'#8b6cf2','left',1); txt(l,M+296,ry+i*46,serif(400,27),ink); });
    line(M,H-92,W-M,H-92,ink,1.5);
    if(logo){ const lh=40, lw=lh*logo.width/logo.height; c.drawImage(logo,M,H-72,lw,lh); }
    txt('臺灣墓葬文化 × 推測設計',M+130,H-44,sans(500,17),ink,'left',3);
    bars(W-M-210,H-72,210,30); txt('YEAR 2126',W-M,H-30,mono(13),sub,'right',4);
  }
  else if(kind==='wall'){ const M=96; bg(false);
    // 上方 30% 留給鎖定畫面時鐘，只放淡淡的大字
    c.save(); c.globalAlpha=.32; txt('2126',W/2,690,sync(300),holo(W*.15,0,W*.85,0,false),'center',-10); c.restore();
    heroAt(W/2-300,760,600);
    metaBar(1440,M);
    txt('籤種 · CORE',W/2,1520,mono(17),sub,'center',4);
    c.save(); c.shadowColor=hexA(B.c,.9); c.shadowBlur=50; txt(core,W/2,1700,serif(900,180),holo(W/2-200,0,W/2+200,0,true),'center',24); c.restore();
    txt(sub2,W/2,1780,serif(500,42),ink,'center',10);
    poem(W/2,1900,50,140,serif(500,50));
    line(W/2-40,H-196,W/2+40,H-196,ink,1.5);
    txt(`BOOK ${B.no} · ${B.zh} · 擇終殿`,W/2,H-150,sans(500,19),ink,'center',5);
    txt('GOOD拜 · 臺灣墓葬文化 × 推測設計',W/2,H-112,mono(15),sub,'center',2);
  }
  else { const M=90; bg(true);
    // 外框＋套準標記
    c.strokeStyle=ink; c.lineWidth=4; c.strokeRect(M,M,W-M*2,H-M*2); c.lineWidth=1.2; c.strokeRect(M+16,M+16,W-M*2-32,H-M*2-32);
    [[M,M],[W-M,M],[M,H-M],[W-M,H-M]].forEach(([x,y])=>{ const dx=x<W/2?-1:1, dy=y<H/2?-1:1; line(x+dx*14,y,x+dx*56,y,ink,1.2); line(x,y+dy*14,x,y+dy*56,ink,1.2); c.strokeStyle=ink; c.beginPath(); c.arc(x+dx*36,y+dy*36,8,0,TAU); c.stroke(); });
    const L=M+56, R=W-M-56;
    txt('FUTURE FAREWELL LOT',L,190,mono(18),ink,'left',4); txt('擇終殿 · YEAR 2126',R,190,mono(18),ink,'right',3); line(L,212,R,212,ink,1.5);
    if(hero){ c.save(); c.globalAlpha=.95; c.drawImage(hero,R-250,236,250,250); c.restore(); }
    if(logo){ const lw=190, lh=lw*logo.height/logo.width; c.drawImage(logo,L,236,lw,lh); }
    txt('未來告別籤',L,520,serif(900,104),ink,'left',8);
    txt(`第 ${zh('2126')}－${zh(T.serial)} 號`,L,594,serif(500,36),ink,'left',8);
    // 籤格：右欄籤種，左側四欄籤詩
    const top=680, size=100, h=7*size*1.1, bot=top+56+h+54;
    c.strokeStyle=ink; c.lineWidth=2.5; c.strokeRect(L,top,R-L,bot-top); line(L,top+56,R,top+56,ink,1.5);
    const coreW=210; c.fillStyle=hexA(B.c,.28); c.fillRect(R-coreW,top+56,coreW,bot-top-56); line(R-coreW,top,R-coreW,bot,ink,1.5);
    txt('籤種 CORE',R-coreW/2,top+37,sans(500,18),ink,'center',3);
    vtxt(core,R-coreW/2,top+110,150,serif(900,150),ink,1.08);
    txt(`BOOK ${B.no}`,R-coreW/2,bot-36,mono(15),ink,'center',3);
    const step=(R-coreW-L)/4;
    T.poem.forEach((l,i)=>{ const x=R-coreW-step*(i+.5); if(i) line(R-coreW-step*i,top,R-coreW-step*i,bot,ink,1.2);
      txt(['一','二','三','四'][i],x,top+38,serif(500,22),ink,'center'); vtxt(l,x,top+56+40,size,serif(500,size),ink,1.1); });
    // 籤題
    const ty=bot+92; txt('籤題',L,ty,sans(500,20),sub,'left',6); txt(T.title,L+90,ty+6,serif(900,52),ink,'left',4);
    // 解曰
    const jy=ty+60; line(L,jy,R,jy,ink,2.5); line(L,jy+8,R,jy+8,ink,1);
    vtxt('解曰',L+40,jy+44,52,serif(900,52),ink,1.06); line(L+100,jy+30,L+100,jy+190,ink,1);
    txt('一百年後的人，從你的選擇讀到的「今天」',L+130,jy+64,sans(500,20),sub,'left',2);
    T.lines.forEach((l,i)=>{ txt(String(i+1).padStart(2,'0'),L+130,jy+116+i*50,mono(16),ink,'left',1); txt(l,L+178,jy+116+i*50,serif(400,31),ink); });
    // 三個選擇
    const ay=jy+290; line(L,ay-36,R,ay-36,ink,1); const cw=(R-L)/3;
    ['BODY 身體','MEMORY 記得我的','PLACE 安息處'].forEach((k,i)=>{ const x=L+cw*i; if(i) line(x,ay-36,x,ay+60,ink,1); txt(k,x+(i?24:0),ay,mono(15),sub,'left',2); txt(QS[i].o[T.ans?.[i]??0][0],x+(i?24:0),ay+44,sans(500,27),ink); });
    line(L,ay+80,R,ay+80,ink,1);
    seal(R-120,H-M-196,100,-.12,true);
    bars(L,H-M-190,300,52); txt('No.2126-'+T.serial,L,H-M-110,mono(18),ink,'left',4);
    txt('GOOD拜 · 臺灣墓葬文化 × 推測設計',L,H-M-70,sans(500,18),ink,'left',3);
  }
  return cv;
}
async function exportTicket(kind,T,msg){
  msg.textContent='繪製中⋯';
  const cv=await drawTicket(kind,T);
  const blob=await new Promise(r=>cv.toBlob(r,'image/png')); const name=`GOOD拜_未來告別籤_${T.serial}_${{card:'籤詩卡',wall:'手機桌布',slip:'籤紙'}[kind]}.png`;
  let dl=null; try{ dl=window.claude&&await window.claude.use('downloads'); }catch(e){}
  if(dl){ try{ await dl.save({filename:name,data:blob}); msg.textContent='已存下：'+name; }catch(e){ msg.textContent=e&&e.code==='declined'?'已取消下載':'這裡無法下載，請在 claude.ai 開啟頁面'; } }
  else { const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); msg.textContent='已下載：'+name; }
  emit('export',$('#ticket'),kind);
}
window.GB_drawTicket=drawTicket;

/* ---------- 檔案館 ---------- */
function renderArchive(){
  $('#passport').innerHTML=STAMPS.map(s=>`<a class="stamp ${PASS.stamps[s.id]?'on':''}" href="#${s.id}" style="--c:${s.c};text-decoration:none"><span><b>${s.nm}</b>${PASS.stamps[s.id]?new Date(PASS.stamps[s.id]).toLocaleDateString('zh-TW'):(['underground','translation','symbiosis','beyond'].includes(s.id)?'通過四關蓋章':'完成體驗蓋章')}</span></a>`).join('');
  const T=PASS.ticket, C=PASS.century;
  $('#myRecord').innerHTML=`<span class="mono">My Record · 只存在這台裝置</span><h4>你的未來告別檔案</h4>
    <div class="grid3" style="margin-top:12px">
      <div><p class="mono dim">告別籤</p><p>${T?`<b class="serif" style="font-size:20px">${esc(T.title)}</b><br><span class="dim">No.2126-${T.serial}・《${esc(T.book)}》</span><br>${T.lines.map(l=>'・'+esc(l)).join('<br>')}`:'<a href="#oracle">尚未領取 → 前往擇終殿</a>'}</p></div>
      <div><p class="mono dim">百年之井</p><p>${C?`<b class="serif" style="font-size:20px">${esc(C.plan)}</b><br><span class="dim">帶走：${esc(C.obj)}・演化 ${C.evo} 次</span><br>${esc(C.end)}`:'<a href="#century">尚未體驗 → 前往百年之井</a>'}</p></div>
      <div><p class="mono dim">已走過的島</p><p>${BOOKS.filter(b=>PASS.stamps[b.id]).map(b=>`《${b.zh}》`).join('<br>')||'還沒有。'}</p></div>
    </div>
    <div class="row" style="margin-top:16px"><button class="btn ghost" id="wipe">清除我的紀錄</button></div>`;
  $('#wipe').onclick=e=>{ if(e.target.dataset.sure){ PASS={stamps:{},ticket:null,century:null}; savePass(); renderArchive(); } else { e.target.dataset.sure=1; e.target.textContent='再按一次確認清除'; } };
  const bk=$('#books'); if(!bk.children.length) bk.innerHTML=BOOKS.map(b=>`<a class="bk" href="#${b.id}" style="--c:${b.c};text-decoration:none"><div><span class="mono" style="font-family:var(--f-display);font-size:9px">${b.no} · ${b.en}</span><br><b>${b.zh}</b></div><div class="chs">核心：${b.v}<br>01 未來訊號｜${b.sp}<br>02 歷史追溯<br>03 時代變遷<br>04 未來辨識</div><span class="tabs">${[18,26,34,42].map(w=>`<i style="width:${w}px"></i>`).join('')}</span></a>`).join('');
}

/* ================= 主迴圈 ================= */
function inView(el){ const r=el.getBoundingClientRect(); return r.bottom>-50&&r.top<innerHeight+50&&r.width>0; }
function loop(now){
  drawNeb(now); const t=now*.001;
  LIVE.forEach(cv=>{ if(!cv.isConnected||!inView(cv)) return; cv._ctx.clearRect(0,0,cv.width,cv.height); FORMS[cv._form]&&FORMS[cv._form](cv._ctx,cv.width,cv.height,t); });
  if(!RM) requestAnimationFrame(loop);
}
sizeNeb(); addEventListener('resize',sizeNeb);
renderHudStamps();
go(location.hash.slice(1)||'gate',true);
if(RM){ loop(0); setInterval(()=>loop(performance.now()),2000); } else requestAnimationFrame(loop);
})();
