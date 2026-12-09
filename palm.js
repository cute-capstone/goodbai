/* GOOD拜 未知國度 — 相機手勢
   按下任何 [data-cam-toggle] 按鈕並允許相機後，用 MediaPipe 手部偵測（在觀眾自己的瀏覽器裡執行，影像不上傳）。
   ・首頁：雙手合十＝按住中央取景框（長按進入）
   ・星圖：
       兩手快速往下          → 下雨（再做一次關掉）
       手掌放平往上抬／往下壓 → 海平面跟著上升／下降
       揮手說掰掰            → 人消失（無人祭祀）；再揮一次回來
       手掌一直開合          → 夜晚（背景變 #265cda）；再開合一次回到白天
   相機在首頁與星圖之間保持開啟，到其他頁面會自動關閉。模型只在按下按鈕後才下載。 */
const TV='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const box=document.getElementById('palmCam');
const video=box.querySelector('video'), cv=box.querySelector('canvas'), ctx=cv.getContext('2d'), stat=box.querySelector('.pc-st');
let stream=null, landmarker=null, running=false, raf=0;

const say=t=>{ if(stat.textContent!==t) stat.textContent=t; };
const flash=t=>{ say(t); box.classList.add('fired'); clearTimeout(flash._t); flash._t=setTimeout(()=>box.classList.remove('fired'),900); };
const scene=()=>!document.getElementById('gate').hidden?'gate':(!document.getElementById('atlas').hidden?'atlas':'other');
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const extCount=lm=>{ const w=lm[0]; let n=0; [[8,6],[12,10],[16,14],[20,18]].forEach(([t,p])=>{ if(dist(lm[t],w)>dist(lm[p],w)*1.12) n++; }); return n; };
const isOpen=lm=>extCount(lm)>=4 && dist(lm[4],lm[5])>dist(lm[5],lm[9])*0.9;
const isClosed=lm=>extCount(lm)<=1;
// 手掌放平：手指朝向偏水平，或手指朝鏡頭（從鏡頭看手掌被壓扁）
const isFlat=lm=>{ const dx=lm[9].x-lm[0].x, dy=lm[9].y-lm[0].y, len=Math.hypot(dx,dy), width=dist(lm[5],lm[17]);
  return isOpen(lm) && (Math.abs(dy)<Math.abs(dx)*.75 || len<width*1.15); };

/* ---------- 手勢辨識（星圖） ---------- */
const hist=[];            // 最近 2.5 秒：{t, hands:[{x,y,open,closed,flat}]}
const cool={};            // 每種手勢的冷卻時間
const ready=(k,ms)=>{ const n=performance.now(); if(n<(cool[k]||0)) return false; cool[k]=n+ms; return true; };
let lastSeaY=null;
function gestures(hands,now){
  hist.push({t:now,hands:hands.map(lm=>({x:lm[0].x,y:lm[0].y,open:isOpen(lm),closed:isClosed(lm),flat:isFlat(lm)}))});
  while(hist.length && now-hist[0].t>2500) hist.shift();
  const fire=(type,value,label)=>{ document.dispatchEvent(new CustomEvent('gb-gesture',{detail:{type,value}})); if(label) flash(label); };
  const recent=ms=>hist.filter(h=>now-h.t<=ms);

  // 1. 下雨：兩隻手同時在 0.5 秒內快速往下
  if(hands.length===2){ const r=recent(500).filter(h=>h.hands.length===2);
    if(r.length>=4){ const a=r[0].hands, b=r[r.length-1].hands; const sortX=h=>h.slice().sort((p,q)=>p.x-q.x); const A=sortX(a), B=sortX(b);
      if(B[0].y-A[0].y>.14 && B[1].y-A[1].y>.14 && ready('rain',1800)) fire('rain',null,'下雨 · RAIN'); }
    lastSeaY=null; return; }
  if(hands.length!==1){ lastSeaY=null; return; }
  const one=recent(2500).filter(h=>h.hands.length===1).map(h=>({t:h.t,...h.hands[0]}));

  // 2. 手掌開合：2.5 秒內開↔合切換 4 次以上 → 夜晚／白天
  let flips=0, prev=null; one.forEach(s=>{ const st=s.open?'o':(s.closed?'c':null); if(st&&prev&&st!==prev) flips++; if(st) prev=st; });
  if(flips>=4 && ready('blink',2600)){ hist.length=0; fire('blink',null,window.gbAtlas?.isOn('night')?'早上 · MORNING':'夜晚 · NIGHT'); return; }

  // 3. 揮手掰掰：1.4 秒內張開的手左右來回 3 次以上，上下移動不大 → 人消失／回來
  const w=one.filter(s=>now-s.t<=1400 && s.open);
  if(w.length>=8){ let turns=0, dir=0, ext=w[0].x, ys=w.map(s=>s.y);
    for(let i=1;i<w.length;i++){ const d=w[i].x-w[i-1].x; if(Math.abs(d)<.004) continue; const nd=Math.sign(d);
      if(dir&&nd!==dir){ if(Math.abs(w[i-1].x-ext)>.05) turns++; ext=w[i-1].x; } dir=nd; }
    if(turns>=3 && Math.max(...ys)-Math.min(...ys)<.18 && ready('wave',2200)){ hist.length=0; fire('wave',null,window.gbAtlas?.isOn('none')?'人回來了 · RETURN':'掰掰 · BYE'); return; } }

  // 4. 手掌放平上下移動 → 海平面（連續）
  const cur=one[one.length-1];
  if(cur && cur.flat){ if(lastSeaY!==null){ const dy=cur.y-lastSeaY; const dx=Math.abs(cur.x-(one[one.length-2]?.x??cur.x));
      if(Math.abs(dy)>.003 && Math.abs(dy)>dx*1.2){ fire('sea-delta',-dy*1.35); document.querySelector('#atlas .map')?.classList.add('sea-live'); say(dy<0?'海平面上升 · RISE':'海平面下降 · FALL'); } }
    lastSeaY=cur.y; }
  else { lastSeaY=null; document.querySelector('#atlas .map')?.classList.remove('sea-live'); }
}

/* ---------- 首頁：雙手合十＝長按 ---------- */
// 兩隻手：手腕靠近、指尖碰在一起、手指朝上
const upright=lm=>lm[12].y<lm[0].y-dist(lm[0],lm[9])*.5;
function isGassho(hands){
  if(hands.length>=2){ const [a,b]=hands, s=(dist(a[0],a[9])+dist(b[0],b[9]))/2;
    return upright(a)&&upright(b) && dist(a[12],b[12])<s*.75 && dist(a[9],b[9])<s*.9 && dist(a[0],b[0])<s*1.6; }
  // 合十時手掌重疊，偵測常常只剩一隻：手指朝上、從鏡頭看是側面（手掌變很窄）也算
  if(hands.length===1){ const a=hands[0]; return upright(a) && extCount(a)>=3 && dist(a[5],a[17])<dist(a[0],a[9])*.5; }
  return false;
}
let openFrames=0, lostFrames=0, holding=false;
function palmHold(hands){
  const ok=isGassho(hands); if(ok){ openFrames++; lostFrames=0; } else { lostFrames++; openFrames=0; }
  const H=window.gbHold; if(!H) return;
  if(!holding && openFrames>=3 && !H.done){ holding=true; H.start(); box.classList.add('on'); say('合十 · 保持不動 HOLD STILL'); }
  if(holding && lostFrames>=6){ holding=false; H.stop(); box.classList.remove('on'); }
  if(!holding) say(hands.length?'雙手靠攏合十 · BRING PALMS TOGETHER':'雙手合十 · PALMS TOGETHER');
}

function draw(hands){
  const W=cv.width=video.videoWidth||320, H=cv.height=video.videoHeight||240; ctx.clearRect(0,0,W,H);
  const g=scene()==='gate'&&isGassho(hands);
  hands.forEach(lm=>{ const o=g||isOpen(lm); ctx.fillStyle=o?'#fff':'rgba(255,255,255,.55)'; lm.forEach(p=>{ ctx.beginPath(); ctx.arc(p.x*W,p.y*H,o?4:3,0,Math.PI*2); ctx.fill(); }); });
}
let lastScene='';
function loop(){
  if(!running) return; raf=requestAnimationFrame(loop);
  if(video.readyState<2) return;
  let res; try{ res=landmarker.detectForVideo(video,performance.now()); }catch(e){ return; }
  const hands=res.landmarks||[]; draw(hands);
  const sc=scene(); if(sc!==lastScene){ lastScene=sc; hist.length=0; box.classList.toggle('atlas',sc==='atlas'); if(holding){ holding=false; window.gbHold?.stop(); } }
  if(sc==='gate') palmHold(hands);
  else if(sc==='atlas'){ if(!box.classList.contains('fired') && !document.querySelector('#atlas .map.sea-live')) say(hands.length?'手勢辨識中 · TRACKING':'舉起手 · SHOW YOUR HANDS'); gestures(hands,performance.now()); }
}

function syncButtons(){ document.querySelectorAll('[data-cam-toggle]').forEach(b=>{ b.classList.toggle('active',running); b.classList.toggle('on',running); b.setAttribute('aria-pressed',String(running));
  const t=b.querySelector('.pb-t'); if(t) t.textContent=running?'關閉相機':'雙手合十進入'; }); }
async function startCam(){
  if(running||stream) return stopCam();
  if(!navigator.mediaDevices?.getUserMedia){ alert('這個瀏覽器不支援相機。'); return; }
  box.hidden=false; box.classList.add('loading'); say('LOADING · 載入中…');
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
    video.srcObject=stream; await video.play();
    if(!landmarker){ const {FilesetResolver,HandLandmarker}=await import(`${TV}/vision_bundle.mjs`);
      const fs=await FilesetResolver.forVisionTasks(`${TV}/wasm`);
      landmarker=await HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:MODEL,delegate:'GPU'},runningMode:'VIDEO',numHands:2}); }
    running=true; box.classList.remove('loading'); syncButtons(); loop();
  }catch(e){ console.warn('palm:',e); stopCam(); alert(e&&e.name==='NotAllowedError'?'沒有取得相機權限，可以改用滑鼠操作。':'相機或手部偵測無法啟動，可以改用滑鼠操作。'); }
}
function stopCam(){
  running=false; cancelAnimationFrame(raf); lastScene='';
  if(holding){ holding=false; window.gbHold?.stop(); }
  if(stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; }
  video.srcObject=null; box.hidden=true; box.classList.remove('on','loading','atlas'); syncButtons();
}
document.addEventListener('click',e=>{ if(e.target.closest('[data-cam-toggle]')) startCam(); });
box.querySelector('.pc-x').addEventListener('click',stopCam);
// 只在首頁與星圖保持相機；到其他頁面就關閉
addEventListener('hashchange',()=>setTimeout(()=>{ if(running && scene()==='other') stopCam(); syncButtons(); },500));
addEventListener('pagehide',stopCam);
