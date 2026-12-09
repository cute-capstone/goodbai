/* GOOD拜 · 01 地下留痕 · CH.04 帶走祝福：祝福串飾 BLESSING CHARM
   流程：CH.03 蓋好的墓（tomb.js → window.GB_TOMB）上刻的紋樣變成 4 顆珠 → 墓完成後擲筊，祖先給第 5 顆 → 印出「墓＋串珠」收據
   （原本的三個問題已拿掉；QS 留著只為了舊的分析文字）
   網站給的只是「建議」，觀眾到攤位可以照著串，也可以換成自己想要的珠子。
   紋樣意義來自組員整理的資料；出處待組員補上。 */
(()=>{
const root=document.getElementById('charm'); if(!root) return;
const $=(s,e=root)=>e.querySelector(s), $$=(s,e=root)=>[...e.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 12 種墓上紋樣（01–06 可以做成珠子） ---------- */
const M=[
 {id:'bat',no:'01',nm:'蝙蝠',w:'福氣',kind:'bead',t:'「蝠」與「福」同音，象徵福氣、幸福，寄託對家族平安順遂的祝願。',
  g:'M50 40C44 30 30 28 14 40c8 4 10 12 8 18 8-4 14-2 18 4 4-6 7-6 10-2 3-4 6-4 10 2 4-6 10-8 18-4-2-6 0-14 8-18C70 28 56 30 50 40ZM46 38l-2-6M54 38l2-6'},
 {id:'deer',no:'02',nm:'鹿',w:'福祿',kind:'bead',t:'「鹿」與「祿」同音，象徵福祿、富足，寄託生活安定、福澤延續的期盼。',
  g:'M50 84c-8-8-8-20-4-28h8c4 8 4 20-4 28ZM46 56C40 46 34 40 26 36M34 42l-6 6M30 38l2-10M54 56c6-10 12-16 20-20M66 42l6 6M70 38l-2-10M44 60l-6-2M56 60l6-2'},
 {id:'lotus',no:'03',nm:'蓮花',w:'清廉',kind:'bead',t:'「蓮」與「廉」同音，象徵清廉、高潔。在仁武、鳥松部分墓例中，也作為女性亡者墓前的柱頭裝飾。',
  g:'M50 28c-8 12-8 28 0 40 8-12 8-28 0-40ZM50 68c-12-4-22-14-26-26 12 0 22 10 26 26ZM50 68c12-4 22-14 26-26-12 0-22 10-26 26ZM30 76q20-10 40 0'},
 {id:'peach',no:'04',nm:'仙桃',w:'長壽',kind:'bead',t:'傳統寓意中的仙桃象徵長壽，寄託對長久生命與健康的祝願。',
  g:'M50 32c-14 6-28 18-24 34 4 14 18 18 24 16 6 2 20-2 24-16 4-16-10-28-24-34ZM50 34q-6 22 0 46M50 32c4-8 12-12 20-10-4 8-12 10-20 10Z'},
 {id:'crane',no:'05',nm:'松鶴',w:'長壽',kind:'bead',t:'松與鶴組合象徵長壽，代表對生命長久、健康安康的期盼。',
  g:'M40 80c-4-14 0-28 12-30s18 6 14 14-16 8-20 2M52 50c-2-10 0-20 8-26 4-2 8 0 6 4l8 2h-8M50 72l-2 16M56 72l2 16M18 30l12-10 12 10M18 38l12-10 12 10M30 20v26'},
 // 06 原本是石榴；珠子設計圖裡沒有石榴，改用葫蘆（多籽、諧音福祿），待組員確認
 {id:'pom',no:'06',nm:'葫蘆',w:'福祿、多子',kind:'bead',t:'葫蘆多籽、藤蔓綿長，諧音「福祿」，寄託家族子孫綿延、福祿延續的祝願。',
  g:'M50 24c-5 0-7 3-7 6 0 4 4 6 4 9-10 3-18 11-18 23 0 12 10 21 21 21s21-9 21-21c0-12-8-20-18-23 0-3 4-5 4-9 0-3-2-6-7-6ZM50 24v-8M50 18c4-4 10-4 13-1M36 52h28'},
 {id:'duck',no:'07',nm:'鴛鴦',w:'恩愛',kind:'tomb',t:'鴛鴦象徵恩愛，寄託夫妻和睦、感情長久的祝願。',
  g:'M18 64c0-10 10-14 18-10 2-8 10-10 14-4-2 6-6 8-8 10 10 0 14 6 8 12H22c-4-2-4-6-4-8ZM82 64c0-10-10-14-18-10-2-8-10-10-14-4 2 6 6 8 8 10-10 0-14 6-8 12h28c4-2 4-6 4-8ZM16 82q10-4 20 0t20 0 20 0'},
 {id:'peony',no:'08',nm:'牡丹',w:'富貴',kind:'tomb',t:'牡丹象徵富貴，代表對生活富足、家運興盛的期盼。',
  g:'M50 34c-8 0-14 8-10 16-8-2-14 6-10 14s14 8 20 2c6 6 16 6 20-2s-2-16-10-14c4-8-2-16-10-16ZM44 54c2-6 10-6 12 0 0 6-12 6-12 0ZM50 66v18M50 76c-6-2-12 0-16 4M50 76c6-2 12 0 16 4'},
 {id:'lion',no:'09',nm:'石獅',w:'守護、辟邪',kind:'guard',t:'在仁武、鳥松墓作中，石獅具有辟邪的功能，常設於外側柱頭，象徵守護。',
  g:'M30 84V60c0-16 10-26 22-26s18 10 16 20c-2 6-8 8-12 6v10h14l2 14ZM44 84V70M48 44h.01M36 50a4 4 0 1 0 .01 0M34 62a4 4 0 1 0 .01 0'},
 {id:'lamp',no:'10',nm:'燈籠',w:'指引',kind:'guard',t:'在仁武、鳥松墓作中，燈籠具有指引的意涵，常設於外側立柱。',
  g:'M50 16v8M40 24h20M36 28c-8 12-8 32 0 44h28c8-12 8-32 0-44ZM40 28c-4 14-4 30 0 44M60 28c4 14 4 30 0 44M50 28v44M42 72v6h16v-6M50 78v12'},
 {id:'vase',no:'11',nm:'花瓶',w:'平安富貴',kind:'tomb',t:'「瓶」與「平」諧音，象徵平安富貴。內埔墓葬調查亦有記錄此類紋飾。',
  g:'M42 24h16M44 24c0 8-4 10-8 14-10 10-10 28 0 38 4 4 8 6 8 10h12c0-4 4-6 8-10 10-10 10-28 0-38-4-4-8-6-8-14M34 54h32M50 24V12M50 16c-4-4-8-4-10-2M50 16c4-4 8-4 10-2'},
 {id:'dragon',no:'12',nm:'龍',w:'集祥、聚水',kind:'tomb',t:'龍具有集祥的寓意；部分臺灣墓葬的龍首吐水構件，也與招雨、聚水及聚財觀念有關。',
  g:'M18 70c10-20 26 6 36-14 8-16 20-12 26-22M80 34l6-4M80 34l4 6M22 62l-4-4M32 60l-2-6M44 66v-6M54 56l4-4M66 46l2-6M82 32h.01M30 82c-2 4 2 6 2 2ZM42 84c-2 4 2 6 2 2Z'}];
const BY=Object.fromEntries(M.map(m=>[m.id,m]));
const BEADS=M.filter(m=>m.kind==='bead');
const KIND={bead:'給生者的祝福 · 可以帶走',guard:'給亡者的守護 · 留在墓上',tomb:'墓上的紋樣 · 不在這次的串飾裡'};

/* ---------- 珠子：每一種有自己的外形（前衛的彩光量體）＋刻上的紋樣 ---------- */
const petals=(n,r1,r2)=>{ let d=''; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, b=(i+.5)/n*Math.PI*2, c=(i+1)/n*Math.PI*2;
  const P=(r,t)=>`${(50+r*Math.cos(t)).toFixed(1)} ${(50+r*Math.sin(t)).toFixed(1)}`;
  d+=(i?'':'M'+P(r2,a))+`Q${P(r1*1.18,b)} ${P(r2,c)}`; } return d+'Z'; };
const SHAPE={
  bat:'M50 30C40 18 18 18 6 38c8 6 8 18 4 28 14-4 24 0 30 10 4-6 7-6 10-2 3-4 6-4 10 2 6-10 16-14 30-10-4-10-4-22 4-28C82 18 60 18 50 30Z',
  deer:'M32 8h36l24 24v36L68 92H32L8 68V32Z',
  lotus:petals(8,46,26),
  peach:'M50 14C30 22 6 36 10 60c4 24 28 34 40 30 12 4 36-6 40-30 4-24-20-38-40-46Z',
  crane:'M50 4c14 0 26 10 26 24v44c0 14-12 24-26 24S24 86 24 72V28C24 14 36 4 50 4Z',
  pom:'M50 18c22 0 40 16 40 40S72 96 50 96 10 82 10 58s18-40 40-40Z'};
const FACETS={deer:'M32 8 50 30 68 8M92 32 70 50 92 68M68 92 50 70 32 92M8 68 30 50 8 32M50 30 70 50 50 70 30 50Z',
  crane:'M24 34h52M24 66h52',pom:'M34 22l-4-12 10 8 10-12 10 12 10-8-4 12',lotus:'',bat:'M50 30v46',peach:'M50 16q-10 36 0 74'};
const TINT={bat:['#f4dcff','#b8a6ff','#ffc9ea'],deer:['#eaf4ff','#9fbfff','#e2dcff'],lotus:['#fff0f8','#ff9fd8','#ffe0f1'],
  peach:['#fff3ea','#ffadc4','#ffd7b4'],crane:['#eefff6','#9fe8c4','#dfeaff'],pom:['#ffe6ec','#ff86aa','#ffcadb']};
let uid=0;
// 組員設計的串珠圖（assets/beads）：有圖就用圖，沒有才用下面的向量珠
const BEAD_IMG=new Set(['bat','deer','lotus','peach','crane','pom']);
function bead(id,opt={}){ if(BEAD_IMG.has(id)) return `<img class="bead bead-img bead-${id}" src="assets/beads/${id}.webp" alt="" aria-hidden="true" draggable="false">`; return beadSvg(id,opt); }
function beadSvg(id,{glyph=true}={}){ const u='cb'+(uid++), [a,b,c]=TINT[id], m=BY[id];
  return `<svg class="bead bead-${id}" viewBox="-6 -6 112 112" aria-hidden="true"><defs>
    <linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>
    <radialGradient id="${u}h" cx=".32" cy=".26" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}s" cx=".7" cy=".78" r=".6"><stop offset="0" stop-color="#4b4a7a" stop-opacity=".28"/><stop offset="1" stop-color="#4b4a7a" stop-opacity="0"/></radialGradient>
    <clipPath id="${u}c"><path d="${SHAPE[id]}"/></clipPath></defs>
    <path d="${SHAPE[id]}" fill="url(#${u}a)"/>
    <g clip-path="url(#${u}c)"><rect x="-6" y="-6" width="112" height="112" fill="url(#${u}s)"/>
      <path class="bd-fc" d="${FACETS[id]}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>
      <rect class="bd-sheen" x="-60" y="-6" width="40" height="112" fill="#fff" opacity=".35" transform="skewX(-18)"/>
      <rect x="-6" y="-6" width="112" height="112" fill="url(#${u}h)"/></g>
    ${glyph?`<g transform="translate(50 50) scale(.56) translate(-50 -50)" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${m.g}" stroke="#4b4a7a" stroke-opacity=".35" stroke-width="5" transform="translate(1.2 1.8)"/>
      <path d="${m.g}" stroke="#fff" stroke-width="4.2"/></g>`:''}
    <path d="${SHAPE[id]}" fill="none" stroke="#717071" stroke-opacity=".45" stroke-width=".9"/></svg>`; }
const glyph=id=>`<svg class="glyph" viewBox="0 0 100 100" aria-hidden="true"><path d="${BY[id].g}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- 三個問題：生者的心願 ---------- */
const QS=[
 {k:'wish',pos:'①',role:'心願珠',q:'你最希望他擁有什麼？',o:[['平安順遂，有福氣','bat'],['生活安定富足','deer'],['做一個清白正直的人','lotus'],['身體健康','peach'],['長長久久，陪伴很久','crane'],['家族延續，子孫興旺','pom']]},
 {k:'whom',pos:'②',role:'對象珠',q:'你想把祝福帶給誰？',o:[['自己','bat'],['爸媽、長輩','crane'],['伴侶','lotus'],['孩子、下一代','pom'],['朋友','peach'],['已經離開的人','deer']]},
 {k:'mem',pos:'③',role:'記憶珠',q:'你最想記得他的什麼？',o:[['他的笑聲','bat'],['他煮的飯菜','deer'],['他教我的道理','lotus'],['他手心的溫度','peach'],['一起度過的時間','crane'],['他留下來的家','pom']]}];

const S={step:0,open:new Set(),ans:{},anc:null,jiao:null,take:null};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const T=()=>window.GB_TOMB||null;   // CH.03 蓋好的墓

/* ---------- 版面 ---------- */
const STEPS=['成珠','擲筊','收據'];   // 紋樣成珠 → 墓完成後擲筊 → 印收據
root.innerHTML=`
  <ol class="cm-steps" aria-label="步驟">${STEPS.map((s,i)=>`<li data-i="${i}"><span class="mono">0${i+1}</span>${s}</li>`).join('')}</ol>
  <div class="cm-stage" aria-live="polite"></div>`;
const stage=$('.cm-stage');
const setStep=i=>{ S.step=i; $$('.cm-steps li').forEach((l,k)=>{ l.classList.toggle('on',k===i); l.classList.toggle('done',k<i); });
  stage.classList.remove('in'); void stage.offsetWidth; stage.classList.add('in'); [beads,jiao,result][i](); };
// 墓改了：回到第一步重新成珠
document.addEventListener('gb-tomb',()=>{ S.anc=null; S.jiao=null; setStep(0); });

/* ===== 01 成珠：墓上的紋樣變成 4 顆珠，第 5 格留給祖先 ===== */
function beads(){
  const t=T();
  if(!t){ stage.innerHTML=`<div class="cm-empty"><p class="mono cm-k">STEP 01 · BEADS</p><h4>還沒有墓</h4><p>先在「未來辨識」蓋一座墓，刻在墓上的紋樣會變成你的珠子。</p>
      <div class="row"><button type="button" class="btn" data-go="u3">去蓋一座墓 →</button></div></div>`; return; }
  stage.innerHTML=`<div class="cm-ask2">
    <div class="cm-q2 in"><p class="mono cm-k">STEP 01 · BEADS</p><h4>墓上的祝福，取下來</h4>
      <p class="cm-sub">${t.type.nm} · ${t.fut.nm}</p>
      <ol class="cm-list2 cm-static">${t.beads.map((b,i)=>`<li><div class="cm-row"><span class="mono">${'ABCD'[i]}</span><b>${BY[b.b].nm}<small>｜${BY[b.b].w}</small></b><em>${b.from?`刻「${b.from}」`:'補上還沒有的祝福'}</em></div></li>`).join('')}
        <li><div class="cm-row dim"><span class="mono">E</span><b>？</b><em>擲筊，請祖先給</em></div></li></ol>
      <div class="cm-q2-foot"><button type="button" class="linkbtn" data-go="u3">← 改墓</button><button type="button" class="btn" data-next>擲筊 →</button></div></div>
    <aside class="cm-slots five" aria-label="已得到的珠子">${t.beads.map((b,i)=>`<div class="cm-slot2 got pop" style="animation-delay:${i*.12}s"><i>${bead(b.b)}</i><span class="mono">${'①②③④'[i]}</span></div>`).join('')}
      <div class="cm-slot2 on"><i></i><span class="mono">⑤</span><small>祖先珠</small></div></aside></div>`;
  $('[data-next]',stage).onclick=()=>setStep(1);
}

/* ===== 01 挖掘：撥開墓上的土 ===== */
function dig(){
  stage.innerHTML=`<div class="cm-dig">
    <div class="cm-board-wrap"><div class="cm-board">${M.map(m=>`<button type="button" class="cm-tile k-${m.kind}" data-id="${m.id}" tabindex="-1" aria-label="${m.no} ${m.nm}">${glyph(m.id)}<span class="mono">${m.no}</span><b>${m.nm}</b></button>`).join('')}</div>
      <canvas class="cm-soil" aria-label="被土蓋住的墓石：按住拖曳把土撥開"></canvas></div>
    <aside class="cm-side">
      <p class="mono cm-k">STEP 01 · EXCAVATE</p>
      <h4>撥開墓上的土</h4>
      <p>按住拖曳，把蓋在墓石上的土撥開。祖先刻在墓上的祝福，有些留給後代，有些留給長眠的人。</p>
      <div class="cm-info"><p class="dim">撥開一個紋樣，看看它是給誰的。</p></div>
      <p class="cm-count mono">已挖出 <b>0</b> / 12</p>
      <div class="row"><button type="button" class="btn" data-next disabled>帶著祝福往下</button><button type="button" class="linkbtn" data-all>直接撥開全部</button></div>
    </aside></div>`;
  const cv=$('.cm-soil'), ctx=cv.getContext('2d'), board=$('.cm-board'), info=$('.cm-info'), next=$('[data-next]');
  let W=0,H=0,dpr=1;
  const paint=()=>{ const r=board.getBoundingClientRect(); dpr=Math.min(2,devicePixelRatio||1); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#dddbdc'); g.addColorStop(1,'#c4c2c5'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    // 等高線般的地層（細灰線）＋土粒
    ctx.strokeStyle='rgba(113,112,113,.28)'; ctx.lineWidth=.8;
    for(let y=14;y<H+40;y+=16){ ctx.beginPath(); for(let x=0;x<=W;x+=12){ const yy=y+Math.sin(x/70+y/37)*6+Math.sin(x/23+y)*1.6; x?ctx.lineTo(x,yy):ctx.moveTo(x,yy); } ctx.stroke(); }
    for(let i=0;i<W*H/90;i++){ ctx.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'90,88,92'},${(Math.random()*.35).toFixed(2)})`; ctx.fillRect(Math.random()*W,Math.random()*H,1.2,1.2); }
    ctx.fillStyle='rgba(113,112,113,.85)'; ctx.font='10px "Space Mono",monospace'; ctx.textAlign='center';
    ctx.fillText('· 按住拖曳，撥開墓上的土 ·  DRAG TO EXCAVATE',W/2,H/2);
    S.open.forEach(id=>clearTile(id)); };
  const tileRect=id=>{ const b=board.getBoundingClientRect(), t=$(`.cm-tile[data-id="${id}"]`).getBoundingClientRect(); return [t.left-b.left,t.top-b.top,t.width,t.height]; };
  const clearTile=id=>{ const [x,y,w,h]=tileRect(id); ctx.save(); ctx.globalCompositeOperation='destination-out'; ctx.fillRect(x-3,y-3,w+6,h+6); ctx.restore(); };
  const show=id=>{ const m=BY[id];
    info.innerHTML=`<div class="cm-card k-${m.kind}">${m.kind==='bead'?bead(id):(['lion','lamp','dragon'].includes(id)?`<img class="bead" src="assets/beads/${id}.webp" alt="" aria-hidden="true">`:glyph(id))}<div><span class="mono">${m.no} · ${KIND[m.kind]}</span><b>${m.nm}<em>｜${m.w}</em></b><p>${m.t}</p></div></div>`;
    $$('.cm-tile').forEach(t=>t.classList.toggle('sel',t.dataset.id===id)); };
  const reveal=id=>{ if(S.open.has(id)) return; S.open.add(id); clearTile(id); const t=$(`.cm-tile[data-id="${id}"]`); t.classList.add('open'); t.tabIndex=0; show(id);
    if(S.open.size===M.length) ctx.clearRect(0,0,W,H);
    $('.cm-count b').textContent=S.open.size; next.disabled=S.open.size<6; if(S.open.size>=6) next.textContent='帶著祝福往下 →'; };
  const check=()=>{ if(!W) return; M.forEach(m=>{ if(S.open.has(m.id)) return; const [x,y,w,h]=tileRect(m.id); let c=0,n=0;
      const d=ctx.getImageData(x*dpr,y*dpr,Math.max(1,w*dpr),Math.max(1,h*dpr)).data, step=4*Math.max(1,Math.round(6*dpr));
      for(let i=3;i<d.length;i+=step){ n++; if(d[i]<40) c++; } if(n&&c/n>.42) reveal(m.id); }); };
  let down=false, last=null, ct=0, moved=0, start=null;
  const brush=(x,y)=>{ ctx.save(); ctx.globalCompositeOperation='destination-out'; const g=ctx.createRadialGradient(x,y,0,x,y,26); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(.6,'rgba(0,0,0,.85)'); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,26,0,Math.PI*2); ctx.fill(); ctx.restore(); };
  const at=e=>{ const r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; };
  cv.addEventListener('pointerdown',e=>{ down=true; moved=0; start=at(e); last=start; cv.setPointerCapture(e.pointerId); brush(...last); });
  cv.addEventListener('pointermove',e=>{ if(!down) return; const p=at(e), dx=p[0]-last[0], dy=p[1]-last[1], d=Math.hypot(dx,dy); moved+=d;
    for(let s=0;s<d;s+=8) brush(last[0]+dx*s/d,last[1]+dy*s/d); brush(...p); last=p;
    const n=performance.now(); if(n-ct>140){ ct=n; check(); } });
  const up=e=>{ if(!down) return; down=false; check();
    if(moved<6){ const [x,y]=start; const hit=M.find(m=>{ const [tx,ty,tw,th]=tileRect(m.id); return S.open.has(m.id)&&x>=tx&&x<=tx+tw&&y>=ty&&y<=ty+th; }); if(hit) show(hit.id); } };
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
  $$('.cm-tile').forEach(t=>t.addEventListener('click',()=>S.open.has(t.dataset.id)&&show(t.dataset.id)));
  $('[data-all]').onclick=()=>{ M.forEach((m,i)=>setTimeout(()=>reveal(m.id),RM?0:i*70)); };
  next.onclick=()=>setStep(1);
  requestAnimationFrame(paint); const ro=new ResizeObserver(()=>{ if(!board.isConnected){ ro.disconnect(); return; } if(Math.abs(board.getBoundingClientRect().width-W)>2) paint(); }); ro.observe(board);
  S.open.forEach(id=>{ const t=$(`.cm-tile[data-id="${id}"]`); t.classList.add('open'); t.tabIndex=0; }); if(S.open.size){ $('.cm-count b').textContent=S.open.size; next.disabled=S.open.size<6; }
}

/* ===== 02 祈願：三個問題 ===== */
function ask(){
  // 一次一題：左邊是題目，右邊是三格珠位；選了答案，珠子才落進格子（先不讓人看到答案對應哪顆珠子）
  let qi=QS.findIndex(q=>!S.ans[q.k]); if(qi<0) qi=QS.length-1;
  stage.innerHTML=`<div class="cm-ask2">
    <div class="cm-q2"></div>
    <aside class="cm-slots" aria-label="已得到的珠子">${QS.map(q=>`<div class="cm-slot2" data-k="${q.k}"><i></i><span class="mono">${q.pos}</span><small>${q.role}</small></div>`).join('')}</aside></div>`;
  const box=$('.cm-q2');
  const slots=()=>QS.forEach(q=>{ const s=$(`.cm-slot2[data-k="${q.k}"]`), i=$('i',s); s.classList.toggle('on',QS.indexOf(q)===qi);
    if(S.ans[q.k]){ if(i.dataset.id!==S.ans[q.k]){ i.innerHTML=bead(S.ans[q.k]); i.dataset.id=S.ans[q.k]; s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); } s.classList.add('got'); }
    else { i.innerHTML=''; delete i.dataset.id; s.classList.remove('got'); } });
  const show=()=>{ const q=QS[qi];
    box.innerHTML=`<p class="mono cm-k">STEP 01 · WISH　${String(qi+1).padStart(2,'0')} / ${String(QS.length).padStart(2,'0')}</p>
      <h4>${q.q}</h4>
      <ol class="cm-list2">${q.o.map(([t,id],k)=>`<li><button type="button" data-k="${k}" aria-pressed="${S.ans[q.k+'T']===t}"><span class="mono">${'ABCDEF'[k]}</span><b>${t}</b><em aria-hidden="true">→</em></button></li>`).join('')}</ol>
      <div class="cm-q2-foot">${qi?'<button type="button" class="linkbtn" data-prev>← 上一題</button>':'<span></span>'}${QS.every(x=>S.ans[x.k])?'<button type="button" class="btn" data-go>請祖先回應 →</button>':''}</div>`;
    box.classList.remove('in'); void box.offsetWidth; box.classList.add('in'); slots();
    $$('.cm-list2 button',box).forEach(b=>b.onclick=()=>{ const [t,id]=q.o[+b.dataset.k]; S.ans[q.k]=id; S.ans[q.k+'T']=t;
      $$('.cm-list2 button',box).forEach(x=>x.setAttribute('aria-pressed',String(x===b))); slots();
      setTimeout(()=>{ if(qi<QS.length-1){ qi++; show(); } else setStep(1); },RM?0:520); });
    const pv=$('[data-prev]',box); if(pv) pv.onclick=()=>{ qi--; show(); };
    const g=$('[data-go]',box); if(g) g.onclick=()=>setStep(1); };
  show();
}

/* ===== 03 擲筊：祖先的回應 ===== */
const BLOCK=(flat)=>`<svg viewBox="0 0 120 60" aria-hidden="true"><defs><linearGradient id="jg${flat?1:0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${flat?'#fff':'#ffd0e4'}"/><stop offset="1" stop-color="${flat?'#e9e8ea':'#ff9fc4'}"/></linearGradient></defs>
  ${flat?'<path d="M6 34Q60 2 114 34Q60 40 6 34Z" fill="url(#jg1)" stroke="#717071" stroke-width="1"/><path d="M14 33Q60 30 106 33" stroke="#717071" stroke-opacity=".4" fill="none"/>'
        :'<path d="M6 30Q60 62 114 30Q60 0 6 30Z" fill="url(#jg0)" stroke="#717071" stroke-width="1"/><path d="M30 22Q60 12 90 22" stroke="#fff" stroke-opacity=".8" stroke-width="3" fill="none" stroke-linecap="round"/>'}</svg>`;
function jiao(){
  stage.innerHTML=`<div class="cm-jiao">
    <div><p class="mono cm-k">STEP 02 · ANCESTOR</p><h4>墓蓋好了，擲筊</h4>
      <p>請祖先回應，給你第五顆珠。</p>
      <ul class="cm-rule"><li><b>聖筊</b>一平一凸：祖先同意，送你一顆珠子</li><li><b>笑筊</b>兩平：再擲一次</li><li><b>陰筊</b>兩凸：給你一顆墓上沒有的祝福</li></ul>
      <div class="row"><button type="button" class="btn" data-throw>擲筊</button><button type="button" class="linkbtn" data-back>← 看珠子</button></div></div>
    <div class="cm-floor"><div class="cm-blk b1">${BLOCK(1)}</div><div class="cm-blk b2">${BLOCK(0)}</div><p class="cm-say mono">雙手合起筊杯，想著要祝福的人</p></div></div>`;
  const b1=$('.b1'), b2=$('.b2'), say=$('.cm-say'), btn=$('[data-throw]'), floor=$('.cm-floor');
  $('[data-back]').onclick=()=>setStep(0);
  let J=null; jiao3D(floor).then(j=>{ J=j; });   // 3D 筊杯（載不到 three.js 時用平面圖）
  btn.onclick=()=>{ btn.disabled=true; const f1=Math.random()<.5, f2=Math.random()<.5;
    if(J){ J.toss(f1,f2); } else [b1,b2].forEach(b=>{ b.classList.remove('land'); void b.offsetWidth; b.classList.add('toss'); }); say.textContent='⋯';
    setTimeout(()=>{ if(!J){ b1.innerHTML=BLOCK(f1); b2.innerHTML=BLOCK(f2); [b1,b2].forEach(b=>{ b.classList.remove('toss'); b.classList.add('land'); }); }
      const mine=(T()?T().beads:[]).map(b=>b.b);
      if(f1!==f2){ S.jiao='聖筊'; S.anc=pick(BEADS).id; done(`聖筊・祖先同意了，送你一顆「${BY[S.anc].nm}」`); }
      else if(f1&&f2){ S.jiao=null; say.innerHTML='<b>笑筊</b>・祖先笑了，再擲一次'; btn.disabled=false; btn.textContent='再擲一次'; }
      else { S.jiao='陰筊'; S.anc=pick(BEADS.filter(b=>!mine.includes(b.id))).id; done(`陰筊・祖先另有想法，留給你一顆「${BY[S.anc].nm}」`); }
    },RM?0:(J?2200:1100)); };
  const done=t=>{ say.innerHTML=`<span class="cm-gift">${bead(S.anc)}</span>${t}<br><small>${BY[S.anc].nm}｜${BY[S.anc].w}</small>`;
    btn.outerHTML='<button type="button" class="btn" data-next>看收據 →</button>';
    const go=()=>{ clearTimeout(auto); if(S.step===1) setStep(2); }; const auto=setTimeout(go,RM?600:2600); $('[data-next]').onclick=go; };
}

/* ---------- 3D 筊杯：three.js。彎月形、一面平一面凸，紅漆木紋＋柔光反射；拋起翻轉、落地彈兩下，凸面朝下的會搖晃後停住 ---------- */
let THREEP=null;
const loadThree=()=>THREEP||(THREEP=window.THREE?Promise.resolve(window.THREE):new Promise((ok,no)=>{ const s=document.createElement('script');
  s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; s.onload=()=>ok(window.THREE); s.onerror=no; document.head.appendChild(s); }));
async function jiao3D(floor){
  let T; try{ T=await loadThree(); }catch(e){ return null; } if(!floor.isConnected) return null;
  const W=()=>floor.clientWidth, H=()=>floor.clientHeight;
  const ren=new T.WebGLRenderer({antialias:true,alpha:true}); ren.setPixelRatio(Math.min(2,devicePixelRatio||1)); ren.setSize(W(),H());
  ren.shadowMap.enabled=true; ren.shadowMap.type=T.PCFSoftShadowMap; ren.outputEncoding=T.sRGBEncoding;
  ren.toneMapping=T.ACESFilmicToneMapping; ren.toneMappingExposure=1;
  ren.domElement.className='cm-j3'; floor.prepend(ren.domElement); floor.classList.add('j3');
  const sc=new T.Scene(), cam=new T.PerspectiveCamera(30,W()/H(),.1,60); cam.position.set(0,6.2,6.6); cam.lookAt(0,.2,.2);

  // 反射環境：柔光箱，讓漆面有真實的高光
  const env=new T.Scene(); env.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({color:0x6d6a68,side:T.BackSide})));
  [[0,9,4,14,5],[-9,4,-3,4,8],[8,5,6,5,6]].forEach(([x,y,z,w,h])=>{ const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); env.add(m); });
  const pm=new T.PMREMGenerator(ren); sc.environment=pm.fromScene(env,.04).texture;
  const key=new T.DirectionalLight(0xfff6ee,1.15); key.position.set(3,8,4); key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.radius=6; key.shadow.bias=-.0005;
  Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:20}); sc.add(key, new T.AmbientLight(0xffffff,.25));
  const ground=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.22})); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; sc.add(ground);

  // 木紋貼圖（細長的纖維，跟著筊的長邊走）
  const tc=document.createElement('canvas'); tc.width=1024; tc.height=256; const tx=tc.getContext('2d'); tx.fillStyle='#fff'; tx.fillRect(0,0,1024,256);
  for(let i=0;i<220;i++){ const y=Math.random()*256, a=.012+Math.random()*.035; tx.strokeStyle=`rgba(60,10,10,${a})`; tx.lineWidth=1+Math.random()*2.5; tx.beginPath();
    for(let x=0;x<=1024;x+=16){ const yy=y+Math.sin(x/90+i)*3+Math.sin(x/23+i*3)*.8; x?tx.lineTo(x,yy):tx.moveTo(x,yy); } tx.stroke(); }
  const grain=new T.CanvasTexture(tc); grain.encoding=T.sRGBEncoding; grain.anisotropy=8;
  const lacquer=new T.MeshPhysicalMaterial({color:0x8f0f1c,map:grain,roughness:.3,metalness:0,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.7});
  const face=new T.MeshPhysicalMaterial({color:0x6e0f18,map:grain,roughness:.62,clearcoat:.25,clearcoatRoughness:.45,envMapIntensity:.45});

  lacquer.color.convertSRGBToLinear(); face.color.convertSRGBToLinear();   // 顏色用 sRGB 寫，轉成線性才不會發白
  /* 筊杯的形狀：沿一條彎月形的脊線，截面是「上面圓、底面平」的半橢圓，往兩端收尖
     u：沿長邊 0→1；v：截面一圈。上半（v 0→π）是凸面；平面另外做一片，邊緣才會俐落 */
  const Rs=1.7, th0=.78, Wd=.56, Ht=.5, NU=120, NV=40;
  const at=u=>{ const th=-th0+2*th0*u, s=Math.pow(Math.sin(Math.PI*u),.5), sh=Math.pow(Math.sin(Math.PI*u),.75);
    return {px:Rs*Math.sin(th), pz:Rs-Rs*Math.cos(th)-.24, nx:Math.sin(th), nz:-Math.cos(th), w:Wd*s+.012, h:Ht*sh*(1+.12*Math.cos(Math.PI*u*2))}; };
  const grid=(fn,nu,nv)=>{ const pos=[],uv=[],idx=[]; for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++){ const p=fn(i/nu,j/nv); pos.push(...p); uv.push(i/nu,j/nv); }
    for(let i=0;i<nu;i++) for(let j=0;j<nv;j++){ const a=i*(nv+1)+j, b=a+nv+1; idx.push(a,b,a+1,b,b+1,a+1); }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const domeG=grid((u,v)=>{ const a=at(u), t=Math.PI*v, r=a.w*Math.cos(t), y=a.h*Math.pow(Math.sin(t),.85); return [a.px+a.nx*r, y, a.pz+a.nz*r]; },NU,NV);
  const faceG=grid((u,v)=>{ const a=at(u), r=a.w*(1-2*v); return [a.px+a.nx*r, 0, a.pz+a.nz*r]; },NU,8);
  const make=()=>{ const g=new T.Group(), a=new T.Mesh(domeG,lacquer), b=new T.Mesh(faceG,face); a.castShadow=b.castShadow=true; b.material.side=T.DoubleSide; g.add(a,b); sc.add(g); return g; };
  const B=[make(),make()], REST={flat:Ht,round:0};
  B.forEach((b,i)=>{ b.position.set(i?1.25:-1.25,i?REST.flat:0,i?.15:-.1); b.rotation.set(i?Math.PI:0,i?-.5:.4,0); });
  const draw=()=>ren.render(sc,cam); draw();
  const ro=new ResizeObserver(()=>{ if(!floor.isConnected){ ro.disconnect(); return; } ren.setSize(W(),H()); cam.aspect=W()/H(); cam.updateProjectionMatrix(); draw(); }); ro.observe(floor);

  // 落地的「叩」聲（只在網站聲音打開時）
  let AC=null; const clack=v=>{ if(document.getElementById('soundBtn')?.getAttribute('aria-pressed')!=='true') return;
    try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); const n=AC.createBuffer(1,AC.sampleRate*.06,AC.sampleRate), d=n.getChannelData(0);
      for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,6); const s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain();
      f.type='bandpass'; f.frequency.value=1700+Math.random()*500; f.Q.value=3; g.gain.value=.5*v; s.buffer=n; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); }catch(e){} };

  const ease=t=>1-Math.pow(1-t,3), lerp=(a,b,t)=>a+(b-a)*t;
  let raf=0;
  return { toss(f1,f2){ cancelAnimationFrame(raf); const t0=performance.now();
    // 時間軸（毫秒）：拋出 0–820、彈跳 820–1250、安定 1250–2100
    const plan=B.map((b,i)=>{ const flat=i?f2:f1, base=flat?Math.PI:0, from=b.rotation.x, spins=2+Math.floor(Math.random()*2);
      const to=base+2*Math.PI*Math.ceil((from+spins*2*Math.PI-base)/(2*Math.PI));
      return {b,flat,from,to,d:i*70, p0:[(i?.35:-.35),3.4,3.2], p1:[(i?1:-1)*(1+Math.random()*.6),flat?REST.flat:REST.round,(Math.random()-.4)*1.1],
        rz0:(Math.random()-.5)*2, ry0:b.rotation.y, ry1:(Math.random()-.5)*1.6, rock:flat?(.28+Math.random()*.12)*(Math.random()<.5?-1:1):0,
        slide:[(Math.random()-.5)*.35,(Math.random()-.5)*.3], hit:[0,0]}; });
    const step=n=>{ let all=true;
      plan.forEach(p=>{ const ms=n-t0-p.d; if(ms<2100) all=false; const b=p.b;
        if(ms<0) return;
        if(ms<820){ const t=ms/820, e=ease(t);
          b.position.set(lerp(p.p0[0],p.p1[0],e), lerp(p.p0[1],p.p1[1],t)+Math.sin(Math.PI*t)*1.6*(1-t*.3), lerp(p.p0[2],p.p1[2],e));
          b.rotation.x=lerp(p.from,p.to,1-Math.pow(1-t,2)); b.rotation.z=p.rz0*(1-t); b.rotation.y=lerp(p.ry0,p.ry1,e); }
        else if(ms<1250){ const t=(ms-820)/430, k=t<.62?t/.62:(t-.62)/.38, hh=t<.62?.34:.09;
          if(!p.hit[0]){ p.hit[0]=1; clack(1); } if(t>=.62&&!p.hit[1]){ p.hit[1]=1; clack(.45); }
          b.position.set(p.p1[0]+p.slide[0]*t, p.p1[1]+Math.sin(Math.PI*k)*hh, p.p1[2]+p.slide[1]*t);
          b.rotation.x=p.to+Math.sin(Math.PI*k)*(t<.62?.22:.07)*(p.flat?1:-1); b.rotation.z=Math.sin(Math.PI*k)*.12*(t<.62?1:.3); b.rotation.y=p.ry1+t*.12; }
        else { const t=Math.min(1,(ms-1250)/850), damp=Math.exp(-4.2*t);
          b.position.set(p.p1[0]+p.slide[0], p.p1[1], p.p1[2]+p.slide[1]); b.rotation.y=p.ry1+.12;
          // 凸面朝下的那塊會左右搖晃幾下才停；平面朝下的貼地不動
          b.rotation.x=p.to+p.rock*damp*Math.sin(t*Math.PI*5.5); b.rotation.z=p.flat?p.rock*.35*damp*Math.cos(t*Math.PI*5.5):0; } });
      draw(); if(!all) raf=requestAnimationFrame(step); };
    raf=requestAnimationFrame(step); } };
}

/* ===== 04 合十：按住承接 ===== */
const GASSHO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4c-1 0-1.7.8-1.9 2L9.3 11.2 6.7 14.7l2.1 5.9H12z"/><path d="M12 3.4c1 0 1.7.8 1.9 2l.8 5.8 2.6 3.5-2.1 5.9H12z"/><path d="M9.3 11.2l1.3 2.6M14.7 11.2l-1.3 2.6M8.3 18.4h7.4"/></svg>';
// 第五顆：補上串裡還沒有的祝福（原本在合十那一步產生）
function take(){ const have=new Set([...QS.map(q=>S.ans[q.k]),S.anc]); const miss=BEADS.filter(b=>!have.has(b.id)); S.take=(miss.length?pick(miss):BY[S.ans.wish]).id; }
function gassho(){
  stage.innerHTML=`<div class="cm-gassho"><p class="mono cm-k">STEP 04 · RECEIVE</p><h4>雙手合十，承接這份祝福</h4>
    <p>按住下面的圓，直到光圈走完。最後一顆珠子，會補上你還沒有的那一份祝福。</p>
    <button type="button" class="cm-hold" aria-label="按住承接"><svg class="ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" class="t"/><circle cx="60" cy="60" r="54" class="p" pathLength="1"/></svg>${GASSHO}<span class="mono">按住 HOLD</span></button>
    <button type="button" class="linkbtn" data-back>← 重新擲筊</button></div>`;
  const h=$('.cm-hold'); let p=0, on=false, last=0, raf=0;
  const tick=t=>{ const dt=Math.min(.05,(t-(last||t))/1000); last=t; p=Math.max(0,Math.min(1,p+(on?dt/2:-dt*1.5))); h.style.setProperty('--p',p.toFixed(3));
    if(p>=1){ const have=new Set([...QS.map(q=>S.ans[q.k]),S.anc]); const miss=BEADS.filter(b=>!have.has(b.id)); S.take=(miss.length?pick(miss):BY[S.ans.wish]).id; h.classList.add('done'); setTimeout(()=>setStep(4),RM?0:500); return; }
    if(on||p>0) raf=requestAnimationFrame(tick); else last=0; };
  const go=v=>{ on=v; h.classList.toggle('on',v); if(!raf||v){ cancelAnimationFrame(raf); last=0; raf=requestAnimationFrame(tick); } };
  h.addEventListener('pointerdown',e=>{ h.setPointerCapture(e.pointerId); go(true); }); h.addEventListener('pointerup',()=>go(false)); h.addEventListener('pointercancel',()=>go(false)); h.addEventListener('lostpointercapture',()=>go(false));
  h.addEventListener('keydown',e=>{ if((e.key===' '||e.key==='Enter')&&!e.repeat){ e.preventDefault(); go(true); } }); h.addEventListener('keyup',()=>go(false));
  $('[data-back]').onclick=()=>setStep(2);
}

/* ===== 05 建議：一串 5 顆 ===== */
// 串的順序：祖先珠放正中間（最大那顆），兩側是墓上紋樣變成的珠
function order(){ const b=T().beads, row=(i,x)=>[ '①②③④'[i], x.from?'紋樣珠':'補足珠', x.b, x.from?`墓上刻「${x.from}」`:'補上墓上沒有的祝福' ];
  return [row(0,b[0]),row(1,b[1]),['⑤','祖先珠',S.anc,`${S.jiao}・祖先的回應`],row(2,b[2]),row(3,b[3])]; }
/* 依選擇分析「你是什麼樣的人」：心願決定類型，對象、記憶、祖先的回應、重複的珠子各補一句 */
const TYPE={
  bat:['守福的人','THE KEEPER OF LUCK','你要的不是大富大貴，而是身邊的人平安順遂。你的愛很日常，像出門前的一句「小心」。'],
  deer:['築巢的人','THE NEST BUILDER','你在意的是安定。你習慣先把生活打理好，讓重要的人有地方可以回來。'],
  lotus:['守心的人','THE CLEAR HEART','你最看重的是做人的樣子。你相信乾淨正直，比什麼都更能留給下一代。'],
  peach:['照顧的人','THE CARETAKER','你最先想到的是身體好不好。你的祝福很具體：吃飽、睡好、別生病。'],
  crane:['陪伴的人','THE COMPANION','你想要的是「久」。不是一下子很好，而是很長很長的時間裡，都還在彼此身邊。'],
  pom:['傳承的人','THE CONTINUER','你看得比自己這一代更遠。你在意的是家會不會延續，故事有沒有人接下去。']};
const WHOM={'自己':'這一次，你先把祝福留給自己。照顧好自己，也是一種延續。','爸媽、長輩':'你心裡最常放著的是長輩；你知道陪伴的時間不是無限的。',
  '伴侶':'你把祝福給了身邊的那個人，你相信兩個人可以一起走很久。','孩子、下一代':'你的祝福往前走，留給還沒長大、或還沒出生的人。',
  '朋友':'對你來說，家人不只有血緣，一起走過的人也算。','已經離開的人':'你還在和離開的人說話。對你來說，告別並不是結束。'};
const MEM={'他的笑聲':'你記得的是聲音。','他煮的飯菜':'你記得的是味道。','他教我的道理':'你記得的是一句話。','他手心的溫度':'你記得的是溫度。','一起度過的時間':'你記得的是一起的時間。','他留下來的家':'你記得的是一個地方。'};
// 分析：第一個刻下的紋樣決定類型；墓型、祖先的回應、重複的珠子各補一句
function analyze(){ const t=T(), first=t.beads[0].b, [nm,en,base]=TYPE[first], lines=[base, `你選了${t.type.nm}，一座看得出${t.type.see}的墓。`];
  const anc=BY[S.anc].nm;
  lines.push(S.jiao==='陰筊'?`祖先擲出陰筊，給了你墓上沒有的「${anc}」：也許你忘了替自己求${BY[S.anc].w}。`:`祖先擲出聖筊，同意你的墓，並多給你一份「${anc}」的${BY[S.anc].w}。`);
  const cnt={}; [...t.beads.map(b=>b.b),S.anc].forEach(b=>cnt[b]=(cnt[b]||0)+1);
  const dup=Object.entries(cnt).filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1])[0];
  if(dup) lines.push(`你的串裡有 ${dup[1]} 顆「${BY[dup[0]].nm}」：${BY[dup[0]].w}，是你最放不下的祝福。`);
  return {nm,en,lines:lines.filter(Boolean)}; }
// 收據底部的條碼（依編號產生，只是裝飾）
function barcode(code){ const s=code.replace(/\D/g,'')+'0742'; let x=0, bars='';
  for(let i=0;i<s.length*4;i++){ const v=(+s[i%s.length]*7+i*3)%5, w=1+(v%3), gap=1+((v+i)%2); bars+=`<rect x="${x}" y="0" width="${w}" height="40"/>`; x+=w+gap; }
  return `<div class="rc-bar"><svg viewBox="0 0 ${x} 40" preserveAspectRatio="none" aria-hidden="true">${bars}</svg><span>${code.replace(/\s·\s/,' ')}</span></div>`; }
// 串的幾何：一條下垂的線，5 顆主珠＋6 顆雲紋／浪紋小隔珠（組員設計圖）
const SPACER=['cloud1','wave1','cloud2','wave2','cloud3','wave1'];
function geo(){ const W=640,H=260, P=t=>[(1-t)**2*24+2*(1-t)*t*320+t*t*616,(1-t)**2*40+2*(1-t)*t*(H+20)+t*t*40];
  return {W,H,P,ts:[.16,.33,.5,.67,.84],sp:[.075,.245,.415,.585,.755,.925],S0:92,s1:34}; }
function strand(){ const o=order(), {W,H,P,ts,sp,S0,s1}=geo(), pc=(v,t)=>(v/t*100).toFixed(2)+'%';
  let h=`<div class="cm-strand" role="img" aria-label="建議的祝福串：${o.map(x=>BY[x[2]].nm).join('、')}" style="aspect-ratio:${W}/${H}">
    <svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M24 40Q320 ${H+20} 616 40" fill="none" stroke="#717071" stroke-width="1.2"/>
    <path d="M24 40v-26M616 40v-26" stroke="#717071" stroke-width="1"/><circle cx="24" cy="12" r="3" fill="#717071"/><circle cx="616" cy="12" r="3" fill="#717071"/></svg>`;
  sp.forEach((t,i)=>{ const [x,y]=P(t); h+=`<img class="cm-sp" src="assets/beads/${SPACER[i]}.webp" alt="" style="left:${pc(x,W)};top:${pc(y,H)};width:${pc(s1,W)}">`; });
  ts.forEach((t,i)=>{ const [x,y]=P(t), sz=i===2?S0*1.2:S0; h+=`<span class="cm-b" style="left:${pc(x,W)};top:${pc(y,H)};width:${pc(sz,W)}">${bead(o[i][2])}<i class="cm-pos">${o[i][0]}</i></span>`; });
  return h+'</div>'; }
function result(){
  const o=order(), code='GB-UG · '+o.map(x=>BEADS.findIndex(b=>b.id===x[2])+1).join('');
  const d=new Date(), z=n=>String(n).padStart(2,'0'), date=`${d.getFullYear()}.${z(d.getMonth()+1)}.${z(d.getDate())}`, time=`${z(d.getHours())}:${z(d.getMinutes())}`;
  const no=code.replace(/\s·\s/,'-')+'-'+z(d.getSeconds()), A=analyze();
  // 印表機：紙從出紙口一段一段吐出來，印完才出現「列印」等按鈕
  stage.innerHTML=`<div class="cm-result">
    <div class="cm-res-head"><p class="mono cm-k">STEP 03 · SUGGESTION</p><h4>祖先與你，一起串的建議</h4></div>
    <div class="cm-printer">
      <div class="cm-slot" aria-hidden="true"><i class="cm-led"></i><span class="mono cm-pst">PRINTING · 列印中</span><b class="cm-mouth"></b></div>
      <div class="cm-feed"><article class="cm-paper cm-rc" aria-label="祝福串飾建議收據">
        <header class="rc-top"><img src="assets/logo-lockup.webp" alt="GOOD拜" class="rc-logo"><b>祝福行 · BLESSING CHARM</b><span>01 地下留痕分店 · UNDERGROUND BRANCH</span></header>
        <div class="rc-rule"></div>
        <dl class="rc-meta"><div><dt>NO.</dt><dd>${no}</dd></div><div><dt>DATE</dt><dd>${date} ${time}</dd></div>
          <div><dt>收銀</dt><dd>祖先</dd></div><div><dt>櫃台</dt><dd>擲筊・${S.jiao}</dd></div></dl>
        <div class="rc-rule"></div>
        <section class="rc-tomb"><p class="rc-who-k">你的墓 · YOUR TOMB</p>
          <dl class="rc-meta"><div><dt>墓型</dt><dd>${T().type.nm}</dd></div><div><dt>看得出</dt><dd>${T().type.see}</dd></div>
            <div><dt>紋樣</dt><dd>${T().pats.map(p=>p.nm).join(' / ')}</dd></div><div><dt>一百年後</dt><dd>${T().fut.nm}</dd></div></dl>
          <p class="rc-l">${T().fut.r}</p>
          ${T().link&&window.GBQR?`<div class="rc-qr">${window.GBQR(T().link)}<p><b>掃描，帶走你的墓</b><small>3D 模型・可以放進相機畫面（AR）</small></p></div>`:''}</section>
        <div class="rc-rule dbl"></div>
        ${strand()}
        <div class="rc-rule"></div>
        <p class="rc-th"><span>POS</span><span>ITEM 品項</span><span>意義</span></p>
        <ol class="rc-items">${o.map(([pos,role,id,why])=>`<li>${bead(id)}<span class="rc-pos">${pos}</span><div><b>${BY[id].nm}<small>${role}</small></b><em>${why}</em></div><span class="rc-w">${BY[id].w}</span></li>`).join('')}</ol>
        <div class="rc-rule"></div>
        <dl class="rc-sum"><div><dt>主珠</dt><i class="ld"></i><dd>5</dd></div><div><dt>隔珠（雲紋・浪紋）</dt><i class="ld"></i><dd>6</dd></div><div class="tot"><dt>祝福 TOTAL</dt><i class="ld"></i><dd>∞</dd></div></dl>
        <div class="rc-rule"></div>
        <section class="rc-who"><p class="rc-who-k">分析 · WHO YOU ARE</p><b>${A.nm}</b><span>${A.en}</span>${A.lines.map((l,i)=>`<p class="${i?'rc-l':'rc-base'}">${l}</p>`).join('')}</section>
        <div class="rc-rule"></div>
        <dl class="rc-meta"><div><dt>付款方式</dt><dd>擲筊一次</dd></div><div><dt>延伸閱讀</dt><dd>第一冊 ${T().type.pg}</dd></div></dl>
        <div class="rc-rule dbl"></div>
        ${barcode(code)}
        <p class="rc-note">這是<b>建議</b>，不是規定。<br>到攤位時，你可以照著串，<br>也可以把任何一顆換成你想要的珠子。</p>
        <p class="rc-bye">墓會搬家，祝福不會走丟。<br>＊ GOOOOD BYE · 請保留此收據 ＊</p>
      </article></div>
    </div>
    <div class="row cm-after"><button type="button" class="btn" data-print>列印</button><button type="button" class="btn ghost" data-save>存成圖片</button><button type="button" class="linkbtn" data-redo>重新來一次</button></div></div>`;
  const pr=$('.cm-printer'), paper=$('.cm-paper'), after=$('.cm-after');
  const done=()=>{ pr.classList.add('done'); $('.cm-pst').textContent='DONE · 列印完成'; after.classList.add('on');
    document.dispatchEvent(new CustomEvent('gb',{detail:{t:'charm',chap:root.closest('.chap').id}})); };
  requestAnimationFrame(()=>{ pr.style.setProperty('--h',paper.offsetHeight+'px'); pr.classList.add('go'); });
  if(RM) done(); else $('.cm-feed').addEventListener('animationend',e=>{ if(e.animationName==='cmFeed') done(); });
  $('[data-redo]').onclick=()=>{ Object.assign(S,{anc:null,jiao:null}); setStep(0); };
  $('[data-save]').onclick=()=>savePng(o,code);
  // 列印：只印這張卡（其餘畫面在 @media print 裡隱藏）
  // 先把收據從出紙口撕下來（往下一扯、歪一點掉下去），撕完才打開列印視窗
  $('[data-print]').onclick=()=>{ const first=!pr.classList.contains('torn');
    if(first){ pr.classList.add('tearing'); $('.cm-pst').textContent='撕下收據 · TEAR OFF'; }
    setTimeout(()=>{ pr.classList.remove('tearing'); pr.classList.add('torn'); $('.cm-pst').textContent='READY · 可以再印一張';
      printReceipt(paper); },first&&!RM?1100:0); };
  document.dispatchEvent(new CustomEvent('gb-charm',{detail:{code,beads:o.map(x=>x[2])}}));
}
// 列印：複製畫面上的收據（同樣寬度），紙張大小設成收據大小，印出來跟畫面一模一樣
function printReceipt(paper){ const w=Math.ceil(paper.offsetWidth), h=Math.ceil(paper.offsetHeight);
  let box=document.getElementById('cmPrint'); if(!box){ box=document.createElement('div'); box.id='cmPrint'; document.body.appendChild(box); }
  box.innerHTML='<div class="charm"></div>'; const cl=paper.cloneNode(true); cl.style.width=w+'px'; box.firstChild.appendChild(cl);
  let ps=document.getElementById('cmPage'); if(!ps){ ps=document.createElement('style'); ps.id='cmPage'; document.head.appendChild(ps); }
  ps.textContent=`@media print{@page{size:${w+40}px ${h+40}px;margin:0}}`;
  const root=document.documentElement; root.classList.add('cm-printing');
  const off=()=>{ root.classList.remove('cm-printing'); ps.textContent=''; removeEventListener('afterprint',off); };
  addEventListener('afterprint',off); window.print(); setTimeout(off,1500); }
async function savePng(o,code){
  // 存成圖片：把畫面上的收據直接拍下來（跟列印同一張）；載不到截圖工具時才用舊的畫法
  const paper=root.querySelector('.cm-paper');
  try{ if(!window.html2canvas) await new Promise((ok,no)=>{ const s=document.createElement('script'); s.src='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'; s.onload=ok; s.onerror=no; document.head.appendChild(s); });
    const c=await window.html2canvas(paper,{backgroundColor:'#ffffff',scale:2,useCORS:true,
      onclone:d=>{ const p=d.querySelector('.cm-paper'); p.style.translate='none'; p.style.rotate='none'; p.style.animation='none'; }});
    // 跟畫面一樣：上下緣剪出撕紙的鋸齒
    const x=c.getContext('2d'), sc=c.width/paper.offsetWidth; x.globalCompositeOperation='destination-out';
    for(let px=6*sc;px<c.width+12*sc;px+=12*sc){ [0,c.height].forEach(py=>{ x.beginPath(); x.arc(px,py,5.2*sc,0,Math.PI*2); x.fill(); }); }
    const a=document.createElement('a'); a.download=`goodbai-charm-${code.replace(/\D/g,'')}.png`; a.href=c.toDataURL('image/png'); a.click(); return;
  }catch(e){ console.warn('charm png:',e); }
  return savePngDrawn(o,code); }
async function savePngDrawn(o,code){
  const W=1080,H=1440,c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
  x.fillStyle='#fff'; x.fillRect(0,0,W,H); x.strokeStyle='rgba(113,112,113,.35)'; x.lineWidth=2; x.strokeRect(40,40,W-80,H-80);
  // 串：用畫布直接畫線，再把珠子圖貼上去
  const g=geo(), k=(W-120)/g.W, ox=60, oy=230, load=src=>new Promise(r=>{ const im=new Image(); im.onload=()=>r(im); im.onerror=()=>r(null); im.src=src; });
  x.strokeStyle='#717071'; x.lineWidth=2; x.beginPath(); x.moveTo(ox+24*k,oy+40*k); x.quadraticCurveTo(ox+320*k,oy+(g.H+20)*k,ox+616*k,oy+40*k); x.stroke();
  for(const t of g.sp){ const [px,py]=g.P(t), i=g.sp.indexOf(t), im=await load(`assets/beads/${SPACER[i]}.webp`); if(im) x.drawImage(im,ox+px*k-g.s1*k/2,oy+py*k-g.s1*k/2,g.s1*k,g.s1*k); }
  for(let i=0;i<5;i++){ const [px,py]=g.P(g.ts[i]), sz=(i===2?g.S0*1.2:g.S0)*k, id=o[i][2], im=BEAD_IMG.has(id)?await load(`assets/beads/${id}.webp`):null;
    if(im) x.drawImage(im,ox+px*k-sz/2,oy+py*k-sz/2,sz,sz); }
  const mono='"Space Mono",monospace', sans='"Noto Sans TC",sans-serif'; x.fillStyle='#717071'; x.textAlign='center';
  x.font=`700 26px ${mono}`; x.fillText('GOOD拜 · BLESSING CHARM',W/2,120); x.font=`20px ${mono}`; x.fillText(code,W/2,160);
  o.forEach(([pos,role,id,why],i)=>{ const y=820+i*96; x.textAlign='left'; x.font=`18px ${mono}`; x.fillText(`${pos} ${role}`,120,y);
    x.font=`700 34px ${sans}`; x.fillText(`${BY[id].nm}｜${BY[id].w}`,320,y+4); x.font=`20px ${sans}`; x.fillText(why,320,y+40); });
  x.textAlign='center'; x.font=`20px ${sans}`; x.fillText('這是建議，不是規定。到攤位時，你可以換成你想要的珠子。',W/2,H-130);
  x.font=`18px ${mono}`; x.fillText('墓會搬家，祝福不會走丟。',W/2,H-90);
  const a=document.createElement('a'); a.download=`goodbai-charm-${code.replace(/\D/g,'')}.png`; a.href=c.toDataURL('image/png'); a.click(); }

setStep(0);
})();
