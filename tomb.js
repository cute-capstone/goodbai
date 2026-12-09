/* GOOD拜 · 01 地下留痕
   CH.01 歷史追溯：五種地方墓型（第一冊 2-2 臺灣地方性墓型，p.15–30）
   CH.03 未來辨識：蓋一座你的墓（墓型 → 紋樣 → 一百年後）。完成後把結果交給 charm.js（window.GB_TOMB ＋ 'gb-tomb' 事件）
   非珠子紋樣→珠子的對應依意義推薦（why）；「這座墓上有」依第一冊插圖；臺南依 p.29 內文 */
(()=>{
const read=document.getElementById('tbRead'), build=document.getElementById('tomb'); if(!read||!build) return;
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const emit=(t,el,key)=>document.dispatchEvent(new CustomEvent('gb',{detail:{t,chap:el.closest('.chap').id,key}}));
const TBD='<span class="tb-tbd">待確認</span>';

const TYPES=[
 {id:'zhuqian',nm:'竹塹金形墓',en:'Hsinchu',see:'時代',pg:'p.15–16',say:'同一個金形輪廓，換了材料與工法，讀得出年代。',parts:'碑碣 / 墓耳 / 太極龜',on:['vase','peony']},
 {id:'miaoli',nm:'苗栗墓型',en:'Miaoli',see:'地理',pg:'p.17–20',say:'河邊卵石圍出圓埕，石縫讓水滲走。',parts:'卵石圍埕 / 伸手加柱 / 瓶型輪廓',on:['peony']},
 {id:'taipei',nm:'臺北山麓墓',en:'Taipei',see:'地形・家族',pg:'p.21–24',say:'依山坡而建，姓氏盾牌標示家族，龍首把雨水排出。',parts:'姓氏盾牌 / 後宅 / 龍首出水',on:['dragon','peony']},
 {id:'liudui',nm:'六堆墓型',en:'Liudui',see:'信仰',pg:'p.25–28',say:'圓埕開口，后土與龍神守在兩側。',parts:'低陷圓埕 / 后土・龍神 / 墓環',on:['dragon','peony']},
 {id:'tainan',nm:'臺南墓型',en:'Tainan',see:'土地・排水',pg:'p.29–30',say:'早期以寬碑擋土，後來墓肩與墓龜環撐起封土；棺木多高、土怎麼擋、水往哪排，都寫在墓的形狀上。',parts:'寬幅碑牌 / 墓肩 / 墓龜環',on:['lotus','peony']}];

/* 紋樣（意義沿用 charm.js）；bead＝推薦的珠子；why＝為什麼是這顆 */
const PATS=[
 {id:'bat',nm:'蝙蝠',w:'福氣',t:'「蝠」與「福」同音。',bead:'bat'},
 {id:'deer',nm:'鹿',w:'福祿',t:'「鹿」與「祿」同音。',bead:'deer'},
 {id:'lotus',nm:'蓮花',w:'清廉',t:'「蓮」與「廉」同音。',bead:'lotus'},
 {id:'peach',nm:'仙桃',w:'長壽',t:'寄託長久生命與健康。',bead:'peach'},
 {id:'crane',nm:'松鶴',w:'長壽',t:'松與鶴，生命長久。',bead:'crane'},
 {id:'pom',nm:'葫蘆',w:'福祿・多子',t:'多籽、藤長，子孫綿延。',bead:'pom'},
 {id:'duck',nm:'鴛鴦',w:'恩愛',t:'夫妻和睦，感情長久。',bead:'crane',why:'白頭偕老'},
 {id:'peony',nm:'牡丹',w:'富貴',t:'生活富足，家運興盛。',bead:'deer',why:'富貴即福祿'},
 {id:'lion',nm:'石獅',w:'守護',t:'設於柱頭，辟邪守護。',bead:'bat',why:'辟邪納福'},
 {id:'lamp',nm:'燈籠',w:'指引',t:'設於立柱，為亡者指路。',bead:'lotus',why:'蓮燈引路'},
 {id:'vase',nm:'花瓶',w:'平安',t:'「瓶」與「平」同音。',bead:'peach',why:'平安長壽'},
 {id:'dragon',nm:'龍',w:'集祥・聚水',t:'龍首吐水，聚水聚財。',bead:'pom',why:'葫蘆聚氣收福'}];
const BEAD_NM={bat:'蝙蝠珠',deer:'鹿珠',lotus:'蓮花珠',peach:'仙桃珠',crane:'松鶴珠',pom:'葫蘆珠'};
const GLYPH={duck:'M18 64c0-10 10-14 18-10 2-8 10-10 14-4-2 6-6 8-8 10 10 0 14 6 8 12H22c-4-2-4-6-4-8ZM82 64c0-10-10-14-18-10-2-8-10-10-14-4 2 6 6 8 8 10-10 0-14 6-8 12h28c4-2 4-6 4-8ZM16 82q10-4 20 0t20 0 20 0',
 peony:'M50 34c-8 0-14 8-10 16-8-2-14 6-10 14s14 8 20 2c6 6 16 6 20-2s-2-16-10-14c4-8-2-16-10-16ZM44 54c2-6 10-6 12 0 0 6-12 6-12 0ZM50 66v18M50 76c-6-2-12 0-16 4M50 76c6-2 12 0 16 4',
 lion:'M30 84V60c0-16 10-26 22-26s18 10 16 20c-2 6-8 8-12 6v10h14l2 14ZM44 84V70M48 44h.01M36 50a4 4 0 1 0 .01 0M34 62a4 4 0 1 0 .01 0',
 lamp:'M50 16v8M40 24h20M36 28c-8 12-8 32 0 44h28c8-12 8-32 0-44ZM40 28c-4 14-4 30 0 44M60 28c4 14 4 30 0 44M50 28v44M42 72v6h16v-6M50 78v12',
 vase:'M42 24h16M44 24c0 8-4 10-8 14-10 10-10 28 0 38 4 4 8 6 8 10h12c0-4 4-6 8-10 10-10 10-28 0-38-4-4-8-6-8-14M34 54h32M50 24V12M50 16c-4-4-8-4-10-2M50 16c4-4 8-4 10-2',
 dragon:'M18 70c10-20 26 6 36-14 8-16 20-12 26-22M80 34l6-4M80 34l4 6M22 62l-4-4M32 60l-2-6M44 66v-6M54 56l4-4M66 46l2-6M82 32h.01M30 82c-2 4 2 6 2 2ZM42 84c-2 4 2 6 2 2Z'};
/* 紋樣的樣子：墓上的模型擺件（浮雕刻在石板上；圓雕是立體擺件；龍首從墓耳伸出吐水） */
const KIND_TX={bat:'浮雕',deer:'浮雕',peony:'浮雕',crane:'浮雕',duck:'浮雕',lion:'圓雕',lamp:'圓雕',vase:'圓雕',peach:'圓雕',pom:'圓雕',lotus:'圓雕',dragon:'出水龍首'};
const icon=p=>`<img src="assets/orn/${p.id}.png" alt="">`;

const FUTS=[
 {id:'flood',nm:'會淹水',r:'墓室分層，保存艙自己搬到安全的房間。'},
 {id:'reclaim',nm:'要被收回',r:'整艙遷出，墓的樣子留在收據上。'},
 {id:'nobody',nm:'沒人來掃墓',r:'祝福跟著帶串珠的人走。'}];
const BEADS=4, MINP=1;   // 紋樣不限個數；前 4 個變成 4 顆珠，第 5 顆由擲筊決定（charm.js）
const S={type:null,pats:[],fut:null};
const img=t=>`assets/tombs/tomb-${t.id}.webp`;

/* ===== CH.01 讀墓型 ===== */
read.innerHTML=`
  <div class="tb-read3">
    <div><span class="tb-k">Era · p.15</span><b>時代</b><p>同一個輪廓，換了材料就換了年代。</p></div>
    <div><span class="tb-k">Land · p.19</span><b>地理</b><p>附近有什麼石頭，墓就用什麼。</p></div>
    <div><span class="tb-k">Belief · p.27</span><b>信仰</b><p>家族與信仰，決定墓上放什麼。</p></div>
  </div>
  <div class="tb-types">${TYPES.map((t,i)=>`<button type="button" class="tb-type" data-id="${t.id}" aria-pressed="false"><span class="im"><img src="${img(t)}" alt="${esc(t.nm)}" loading="lazy"></span><span class="t"><span class="tb-k">${pad(i+1)} · ${t.en}</span><b>${esc(t.nm)}</b></span></button>`).join('')}</div>
  <div class="tb-detail" hidden></div>`;
const det=$('.tb-detail',read);
$$('.tb-type',read).forEach(b=>b.onclick=()=>{ const t=TYPES.find(x=>x.id===b.dataset.id);
  $$('.tb-type',read).forEach(x=>x.setAttribute('aria-pressed',String(x===b))); b.classList.add('seen');
  det.hidden=false; det.classList.remove('tb-in'); void det.offsetWidth; det.classList.add('tb-in');
  det._off&&det._off(); det._off=null;
  det.innerHTML=`<figure class="tb-fig"><div class="tb-pane"><img src="${img(t)}" alt="${esc(t.nm)}"><div class="tb-3d" hidden aria-label="${esc(t.nm)}的模型，可拖曳旋轉、滾輪縮放"></div></div><div class="tb-view" role="group" aria-label="檢視方式"><button type="button" data-v="img" aria-pressed="true">插圖</button><button type="button" data-v="3d" aria-pressed="false">模型</button></div></figure><div><span class="tb-k">${t.en} · 看得出${esc(t.see)}</span><h4>${esc(t.nm)}</h4><p class="say">${esc(t.say)}</p>
    <dl><div><dt>構件</dt><dd>${esc(t.parts)}</dd></div><div><dt>延伸</dt><dd>第一冊 ${t.pg}${t.todo?' <span class="tb-tbd">細節頁待補</span>':''}</dd></div></dl>
    <button type="button" class="tb-use" data-use="${t.id}">用這種墓型蓋一座 →</button></div>`;
  $('[data-use]',det).onclick=()=>{ pickType(t.id); window.gbUGShow&&window.gbUGShow('u3'); };
  /* 插圖 ⇄ 模型：插圖和同角度的正面模型交溶，再把鏡頭轉到斜側面；切回去時反過來 */
  const fig=$('.tb-fig',det), box3=$('.tb-3d',fig), pic=$('img',fig); let ctl3=null, busy=false;
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anim=(el,kf,ms)=>{ if(calm){ Object.assign(el.style,{opacity:'',filter:'',transform:''}); return Promise.resolve(); } const a=el.animate(kf,{duration:ms,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}); return a.finished; };
  const ease='cubic-bezier(.4,0,.2,1)';
  $$('[data-v]',fig).forEach(b=>b.onclick=async()=>{ const v=b.dataset.v; if(busy||b.getAttribute('aria-pressed')==='true') return; busy=true;
    $$('[data-v]',fig).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    if(v==='3d'){ fig.classList.add('is-3d'); box3.hidden=false; box3.style.transition='none'; box3.style.opacity='0';
      if(!ctl3){ box3.classList.add('loading');
        try{ if(!window.GBTombModel) await import('./tombmodel.js'); ctl3=window.GBTombModel.mount(box3,t.id); det._off=()=>{ ctl3&&ctl3.dispose(); ctl3=null; }; }
        catch(e){ console.warn(e); box3.textContent='這台裝置無法顯示模型。'; }
        box3.classList.remove('loading'); }
      if(ctl3) await ctl3.pose('front',0);
      // 1. 插圖和正面的模型疊在一起交溶（插圖稍微放大、變模糊）
      box3.style.transition=calm?'none':`opacity .7s ${ease}`; requestAnimationFrame(()=>{ box3.style.opacity='1'; });
      await anim(pic,[{opacity:1,filter:'blur(0)',transform:'scale(1)'},{opacity:0,filter:'blur(6px)',transform:'scale(1.03)'}],750);
      pic.hidden=true;
      // 2. 鏡頭從正面慢慢轉到斜側面，讓人看出它有厚度
      if(ctl3) await ctl3.pose('three',1500); }
    else { // 反過來：先轉回正面，再交溶回插圖
      if(ctl3) await ctl3.pose('front',900);
      pic.hidden=false; box3.style.transition=calm?'none':`opacity .7s ${ease}`; box3.style.opacity='0';
      await anim(pic,[{opacity:0,filter:'blur(6px)',transform:'scale(1.03)'},{opacity:1,filter:'blur(0)',transform:'scale(1)'}],750);
      box3.hidden=true; fig.classList.remove('is-3d'); }
    busy=false; });
  emit('type',read,t.id); });

/* ===== CH.03 蓋墓 ===== */
build.innerHTML=`
  <div class="tb-blk"><p class="tb-h"><span class="tb-k">A</span>墓型</p><div class="tb-mini">${TYPES.map(t=>`<button type="button" class="tb-m" data-id="${t.id}" aria-pressed="false"><img src="${img(t)}" alt=""><span>${esc(t.nm)}</span></button>`).join('')}</div></div>
  <div class="tb-deco"><div class="tb-stage"><div class="tb-3d" aria-label="你的墓的模型：選紋樣後點模型表面放上去，拖曳可轉動"></div><p class="tb-hint" aria-live="polite">先選墓型，模型會出現在這裡。</p>
    <div class="tb-tools" hidden><b class="tt-nm"></b>
      <button type="button" data-t="m" aria-pressed="false">鏡射</button>
      <label><span>大小</span><input type="range" data-t="s" min="40" max="250" step="5" value="100"><output>100%</output></label>
      <label><span>旋轉</span><input type="range" data-t="r" min="-180" max="180" step="5" value="0"><output>0°</output></label>
      <button type="button" data-t="del">拿掉</button></div></div>
  <div class="tb-blk"><p class="tb-h"><span class="tb-k">B</span>紋樣<em>選幾個都可以，點模型把它放上去；前 ${BEADS} 個會變成串飾上的珠子</em></p>
    <div class="tb-pats"></div>
    <div class="tb-legend tb-k"><span><i></i>書中這座墓上有</span><span class="tb-pc">墓上 0 件</span></div>
    <p class="tb-note"><span class="tb-k">點一個紋樣</span></p></div></div>
  <div class="tb-blk"><p class="tb-h"><span class="tb-k">C</span>一百年後，這塊地</p>
    <ul class="tb-futs">${FUTS.map((f,i)=>`<li><button type="button" class="tb-opt" data-id="${f.id}" aria-pressed="false"><span class="tb-k">${'ABC'[i]}</span><b>${f.nm}</b><span>${f.r}</span></button></li>`).join('')}</ul></div>
  <div class="tb-blk tb-visit" hidden><p class="tb-h"><span class="tb-k">D</span>誰來拜你<em>拍照時會偵測人臉，鏡頭裡有幾張臉，就有幾個紙紮人來拜你</em></p>
    <div class="tv-cam" hidden><video playsinline muted></video><canvas aria-hidden="true"></canvas><p class="tv-st" aria-live="polite"></p></div>
    <div class="tv-row"><button type="button" data-v="cam">開相機</button><button type="button" data-v="shot" hidden>拍照</button><button type="button" data-v="up">上傳／用手機拍一張</button><input type="file" accept="image/*" capture="user" class="tv-file" hidden><button type="button" data-v="paper">不拍，放一個紙紮人</button><button type="button" data-v="view" aria-pressed="false" hidden>從墓裡看出去</button></div>
    <ol class="tv-list"></ol>
    <p class="tv-note">相機和照片只在這台裝置上處理，不會上傳；QR code 帶走的墓只有紙紮臉。</p></div>
  <div class="tb-done" hidden><p><span class="tb-k">Your tomb</span><b class="tb-sum"></b></p><button type="button" class="btn" data-go="u4">帶走祝福 →</button></div>`;
const lab=document.getElementById('lab');

const stage=$('.tb-stage',build), box3=$('.tb-3d',stage), hint=$('.tb-hint',stage); let M=null;
/* 墓上的擺件：同一種紋樣可以放很多個。S.items＝[{uid,pid,tf}]；S.pats＝出現過的紋樣（依第一次放的順序，前 4 種變成珠子） */
S.items=[];
const syncPats=()=>{ S.pats=[...new Set(S.items.map(x=>x.pid))]; $('.tb-pc',build).textContent=`墓上 ${S.items.length} 件・${S.pats.length} 種紋樣`; };
const say=t=>{ hint.innerHTML=t; };
/* 選中的擺件：鏡射、大小、旋轉、拿掉 */
const tools=$('.tb-tools',stage); let selU=null;
function showTools(uid,tf,pid){ selU=uid; tools.hidden=!uid; if(!uid) return; const p=PATS.find(x=>x.id===pid), n=S.items.filter(x=>x.pid===pid).findIndex(x=>x.uid===uid)+1;
  $('.tt-nm',tools).textContent=`${p.nm}${S.items.filter(x=>x.pid===pid).length>1?' #'+n:''}・${KIND_TX[pid]}`;
  $('[data-t="m"]',tools).setAttribute('aria-pressed',String(!!tf.m));
  const s=$('[data-t="s"]',tools), r=$('[data-t="r"]',tools); s.value=Math.round(tf.s*100); r.value=tf.r; s.nextElementSibling.textContent=s.value+'%'; r.nextElementSibling.textContent=r.value+'°'; }
function setTf(v){ if(!selU||!M) return; const it=S.items.find(x=>x.uid===selU); if(it) it.tf={...it.tf,...v}; M.transform(selU,v); check(); }
$('[data-t="m"]',tools).onclick=e=>{ const on=e.currentTarget.getAttribute('aria-pressed')!=='true'; e.currentTarget.setAttribute('aria-pressed',String(on)); setTf({m:on}); };
$('[data-t="s"]',tools).oninput=e=>{ e.target.nextElementSibling.textContent=e.target.value+'%'; setTf({s:e.target.value/100}); };
$('[data-t="r"]',tools).oninput=e=>{ e.target.nextElementSibling.textContent=e.target.value+'°'; setTf({r:+e.target.value}); };
$('[data-t="del"]',tools).onclick=()=>{ if(!selU) return; const it=S.items.find(x=>x.uid===selU), p=PATS.find(x=>x.id===it.pid);
  S.items=S.items.filter(x=>x.uid!==selU); M&&M.remove(selU); showTools(null); syncPats(); say(`拿掉了一件<b>${p.nm}</b>。`); pats(); check(); };
async function stageFor(id){ M&&M.dispose(); M=null; S.items=[]; syncPats(); showTools(null); stage.classList.add('on'); box3.classList.add('loading');
  try{ if(!window.GBTombModel) await import('./tombmodel.js');
    if(S.type.id!==id) return;
    M=window.GBTombModel.mount(box3,id,{decorate:true,onSelect:(uid,tf,pid)=>showTools(uid,tf,pid),onPlace:(uid,pid)=>{ S.items.push({uid,pid,tf:{m:false,s:1,r:0}}); syncPats();
      const p=PATS.find(x=>x.id===pid), vb={浮雕:'刻在',圓雕:'放在',出水龍首:'裝在'}[KIND_TX[pid]];
      showTools(uid,{m:false,s:1,r:0},pid);
      say(`<b>${p.nm}</b>${vb}墓上了。下方可以鏡射、調大小、旋轉；再點一次紋樣可以再放一件，點模型上的擺件可以改選它。`); pats(); check(); }});
    say(`這是${esc(S.type.nm)}的模型。選一個紋樣，再點模型上想放的位置；同一種可以放很多件。`);
  }catch(e){ console.warn(e); say('這台裝置無法顯示模型，紋樣仍然會記下來。'); }
  box3.classList.remove('loading'); }
function pickType(id){ S.type=TYPES.find(t=>t.id===id); $$('.tb-m',build).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===id))); stageFor(id); pats(); check(); }
$$('.tb-m',build).forEach(b=>b.onclick=()=>pickType(b.dataset.id));

function pats(){ const on=S.type?S.type.on:[];
  $('.tb-pats',build).innerHTML=PATS.map(p=>{ const k=S.pats.indexOf(p.id), n=S.items.filter(x=>x.pid===p.id).length;
    return `<button type="button" class="tb-pat${n?' placed':''}" data-id="${p.id}" aria-pressed="${n>0}" aria-label="${p.nm}，墓上 ${n} 件">${on.includes(p.id)&&k<0?'<i class="dot"></i>':''}<span class="no">${k>=0&&k<BEADS?pad(k+1):''}</span><span class="ic">${icon(p)}</span><b>${p.nm}</b><span class="w">${p.w}</span><span class="kd">${KIND_TX[p.id]}</span>${n?`<span class="cnt">×${n}</span>`:''}</button>`; }).join('');
  $$('.tb-pat',build).forEach(b=>b.onclick=()=>{ const id=b.dataset.id, p=PATS.find(x=>x.id===id);
    if(M&&S.fut){ M.unfinish(); S.fut=null; visit.hidden=true; stopCam(); $$('.tb-opt',build).forEach(x=>x.setAttribute('aria-pressed','false')); }
    if(M){ M.arm(id); say(`手上拿著<b>${p.nm}</b>（${KIND_TX[id]}）：點模型上想放的位置。`); }
    else { // 沒有模型時：點一下加入、再點一下拿掉
      const has=S.items.some(x=>x.pid===id); S.items=has?S.items.filter(x=>x.pid!==id):[...S.items,{uid:id+'-0',pid:id,tf:{m:false,s:1,r:0}}]; syncPats(); }
    $('.tb-note',build).innerHTML=`<b>${p.nm}</b>${esc(p.t)}　<span class="tb-k">→ ${BEAD_NM[p.bead]}${p.why?'・'+esc(p.why):''}</span>`;
    pats(); check(); }); }
pats();

$$('.tb-opt',build).forEach(b=>b.onclick=()=>{ S.fut=FUTS.find(f=>f.id===b.dataset.id); $$('.tb-opt',build).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  visit.hidden=!M; if(M){ showTools(null); M.finish(S.fut.id); if(S.vis.length) M.setVisitors(S.vis.map(v=>({act:v.act,face:v.face}))); say(`完成了。這座墓渲染成 GOOD拜 的樣子，正在演出「${S.fut.nm}」的一百年後。想再改，點任一個紋樣就會回到模型。`); }
  if(lab){ lab.hidden=S.fut.id!=='flood'; if(!lab.hidden) lab.scrollIntoView({behavior:'smooth',block:'nearest'}); }
  check(); });

/* 紋樣 → 4 顆珠；不足補上還沒有的祝福 */
function beads(){ const o=S.pats.slice(0,BEADS).map(id=>{ const p=PATS.find(x=>x.id===id); return {b:p.bead,from:p.nm,guess:!!p.guess}; });
  const fill=Object.keys(BEAD_NM).filter(b=>!o.some(x=>x.b===b)); while(o.length<BEADS) o.push({b:fill.shift()||'bat',from:null}); return o; }
/* 蓋好的墓：存成一組設計（墓型＋一百年後＋每件擺件），給開頭的主視覺、收據的 QR code、掃碼後的 3D／AR 頁用 */
const VIEWER='https://claude.ai/artifact/BrfeHxjy9TXy3LQCbPtjw4';
/* ===== D 誰來拜你：拍照偵測人臉 → 每張臉一個紙紮人，各自選動作 ===== */
const ACTS=[['pray','拜拜'],['burn','燒紙錢'],['sweep','掃墓'],['hang','掛紙']];
const visit=$('.tb-visit',build), camBox=$('.tv-cam',visit), vid=$('video',camBox), ov=$('canvas',camBox), st=$('.tv-st',camBox), vlist=$('.tv-list',visit);
S.vis=[]; let stream=null, fdet=null, live=false, faces=[];
const TV='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14', FMODEL='https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
function pushVis(){ M&&M.setVisitors(S.vis.map(v=>({act:v.act,face:v.face}))); renderVis(); check(); }
function renderVis(){ vlist.innerHTML=''; S.vis.forEach((v,i)=>{ const li=document.createElement('li');
  const th=document.createElement('canvas'); th.width=th.height=64; const tx=th.getContext('2d'); tx.beginPath(); tx.arc(32,32,31,0,7); tx.clip(); if(v.face) tx.drawImage(v.face,0,0,64,64); else { tx.fillStyle='#f6f2ea'; tx.fillRect(0,0,64,64); }
  li.append(th); const nm=document.createElement('b'); nm.textContent=v.face?`第 ${i+1} 位`:`第 ${i+1} 位・紙紮臉`; li.append(nm);
  const g=document.createElement('span'); g.className='tv-acts'; g.setAttribute('role','group'); g.setAttribute('aria-label',`第 ${i+1} 位的動作`);
  ACTS.forEach(([k,t])=>{ const b=document.createElement('button'); b.type='button'; b.textContent=t; b.setAttribute('aria-pressed',String(v.act===k)); b.onclick=()=>{ v.act=k; pushVis(); }; g.append(b); });
  const x=document.createElement('button'); x.type='button'; x.className='tv-x'; x.textContent='拿掉'; x.onclick=()=>{ S.vis.splice(i,1); pushVis(); };
  li.append(g,x); vlist.append(li); }); $('[data-v="view"]',visit).hidden=!S.vis.length; }
function stopCam(){ live=false; stream&&stream.getTracks().forEach(t=>t.stop()); stream=null; camBox.hidden=true; $('[data-v="shot"]',visit).hidden=true; $('[data-v="cam"]',visit).hidden=false; }
async function startCam(){ $('[data-v="cam"]',visit).hidden=true; camBox.hidden=false; st.textContent='開啟相機中⋯';
  try{ stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false}); vid.srcObject=stream; await vid.play(); }
  catch(e){ camBox.hidden=true; $('[data-v="cam"]',visit).hidden=false; say('這個頁面沒辦法直接開相機（網頁環境不允許）。請按「上傳／用手機拍一張」：手機或平板會直接打開前鏡頭，電腦可以選一張照片。'); return; }
  st.textContent='載入人臉偵測⋯';
  try{ if(!fdet){ const {FilesetResolver,FaceDetector}=await import(`${TV}/vision_bundle.mjs`); const fs=await FilesetResolver.forVisionTasks(`${TV}/wasm`);
      fdet=await FaceDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:FMODEL,delegate:'GPU'},runningMode:'VIDEO',minDetectionConfidence:.6}); } }
  catch(e){ console.warn(e); fdet=null; }
  $('[data-v="shot"]',visit).hidden=false; live=true; loop(); }
function loop(){ if(!live) return; const w=vid.videoWidth, h=vid.videoHeight; if(w){ ov.width=w; ov.height=h; const x=ov.getContext('2d'); x.clearRect(0,0,w,h);
    if(fdet){ try{ faces=fdet.detectForVideo(vid,performance.now()).detections||[]; }catch(e){ faces=[]; }
      x.strokeStyle='#fff'; x.lineWidth=Math.max(2,w/320); faces.forEach(f=>{ const b=f.boundingBox; x.strokeRect(b.originX,b.originY,b.width,b.height); });
      st.textContent=faces.length?`偵測到 ${faces.length} 張臉，按「拍照」`:'把臉放進畫面裡'; }
    else st.textContent='這台裝置沒辦法偵測人臉，按「拍照」會用整張畫面當一張臉'; }
  requestAnimationFrame(loop); }
/* 共用：在一張畫面上找臉，裁成紙紮人的臉 */
let fimg=null;
async function loadDet(mode){ const {FilesetResolver,FaceDetector}=await import(`${TV}/vision_bundle.mjs`); const fs=await FilesetResolver.forVisionTasks(`${TV}/wasm`);
  return FaceDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:FMODEL,delegate:'GPU'},runningMode:mode,minDetectionConfidence:.55}); }
function addFaces(frame,boxes,mirror){ const w=frame.width,h=frame.height;
  if(!boxes.length) boxes=[{originX:w*.25,originY:h*.1,width:w*.5,height:h*.6}];
  boxes.slice(0,8).sort((a,b)=>mirror?b.originX-a.originX:a.originX-b.originX).forEach(b=>{ const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d');
    const sz=Math.max(b.width,b.height)*1.55, cx=b.originX+b.width/2, cy=b.originY+b.height*.45;
    if(mirror){ x.translate(256,0); x.scale(-1,1); } x.filter='grayscale(.3) sepia(.18) contrast(1.06) brightness(1.04)';
    x.drawImage(frame,cx-sz/2,cy-sz/2,sz,sz,0,0,256,256); S.vis.push({face:c,act:ACTS[S.vis.length%ACTS.length][0]}); });
  return Math.min(8,boxes.length); }
async function fromFile(file){ if(!file) return; say('讀取照片、找臉中⋯');
  const im=new Image(); im.src=URL.createObjectURL(file); await im.decode();
  const fr=document.createElement('canvas'), k=Math.min(1,1600/Math.max(im.width,im.height)); fr.width=Math.round(im.width*k); fr.height=Math.round(im.height*k); fr.getContext('2d').drawImage(im,0,0,fr.width,fr.height);
  let boxes=[]; try{ if(!fimg) fimg=await loadDet('IMAGE'); boxes=(fimg.detect(fr).detections||[]).map(d=>d.boundingBox); }catch(e){ console.warn(e); }
  const n=addFaces(fr,boxes,false); pushVis(); URL.revokeObjectURL(im.src);
  say(boxes.length?`照片裡有 ${n} 張臉，${n} 個紙紮人來拜你了。每一位可以選動作。`:'照片裡沒偵測到臉，先把整張照片當一張臉放上去；可以拿掉再換一張。'); }
async function shoot(){ const btn=$('[data-v="shot"]',visit); btn.disabled=true;
  for(const n of [3,2,1]){ st.textContent=`${n}⋯`; await new Promise(r=>setTimeout(r,700)); }
  const w=vid.videoWidth, h=vid.videoHeight, frame=document.createElement('canvas'); frame.width=w; frame.height=h; frame.getContext('2d').drawImage(vid,0,0);
  const boxes=fdet?faces.map(f=>f.boundingBox):[];
  if(!boxes.length&&fdet){ st.textContent='沒拍到臉，再試一次，或改放紙紮人。'; btn.disabled=false; return; }
  addFaces(frame,boxes,true);
  btn.disabled=false; stopCam(); pushVis(); say(`拍到 ${Math.max(1,boxes.length)} 張臉，${Math.max(1,boxes.length)} 個紙紮人來拜你了。每一位可以選拜拜、燒紙錢、掃墓或掛紙。`); }
$('[data-v="cam"]',visit).onclick=startCam;
// 這個頁面如果不允許相機（例如嵌在 claude.ai 裡），就只留「上傳／用手機拍」
try{ const fp=document.permissionsPolicy||document.featurePolicy; if(fp&&!fp.allowsFeature('camera')) $('[data-v="cam"]',visit).hidden=true; }catch(e){}
$('[data-v="up"]',visit).onclick=()=>$('.tv-file',visit).click();
$('.tv-file',visit).onchange=e=>{ fromFile(e.target.files[0]); e.target.value=''; };
$('[data-v="shot"]',visit).onclick=shoot;
$('[data-v="paper"]',visit).onclick=()=>{ S.vis.push({face:null,act:ACTS[S.vis.length%ACTS.length][0]}); pushVis(); };
$('[data-v="view"]',visit).onclick=e=>{ const on=e.currentTarget.getAttribute('aria-pressed')!=='true'; e.currentTarget.setAttribute('aria-pressed',String(on)); e.currentTarget.textContent=on?'從前面看':'從墓裡看出去'; M&&M.view(on?'tomb':'front'); };
document.addEventListener('visibilitychange',()=>{ if(document.hidden) stopCam(); });
addEventListener('hashchange',stopCam);

const enc=d=>{ const u=new TextEncoder().encode(JSON.stringify(d)); let b=''; u.forEach(c=>b+=String.fromCharCode(c)); return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
function design(){ if(!M||!S.type||!S.fut) return null; const d={t:S.type.id,f:S.fut.id,i:M.state()}; if(S.vis&&S.vis.length) d.v=S.vis.map(x=>x.act); return d; }
function check(){ const ok=S.type&&S.pats.length>=MINP&&S.fut, d=$('.tb-done',build); d.hidden=!ok; if(!ok) return;
  $('.tb-sum',build).textContent=`${S.type.nm} · ${S.pats.map(id=>PATS.find(p=>p.id===id).nm).join(' / ')} · ${S.fut.nm}`;
  window.GB_TOMB={type:{id:S.type.id,nm:S.type.nm,see:S.type.see,pg:S.type.pg},pats:S.pats.map(id=>{ const p=PATS.find(x=>x.id===id); return {id,nm:p.nm,w:p.w}; }),fut:{...S.fut},beads:beads(),placed:S.items.map(x=>({id:x.pid,...x.tf}))};
  const dz=design(); if(dz){ window.GB_TOMB.design=dz; window.GB_TOMB.visitors=S.vis; window.GB_TOMB.link=VIEWER+'#d='+enc(dz); try{ localStorage.setItem('gb-mytomb',JSON.stringify(dz)); }catch(e){}
    document.dispatchEvent(new CustomEvent('gb-mytomb',{detail:dz})); }
  document.dispatchEvent(new CustomEvent('gb-tomb',{detail:window.GB_TOMB})); emit('tomb',build); }
})();
