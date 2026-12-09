/* 地下留痕開頭：蓋好墓之後，拱形墓主視覺換成「你蓋的墓」（渲染版＋一百年後的動態）
   設計存在 localStorage 'gb-mytomb'；CH.03 完成時會送出 'gb-mytomb' 事件 */
(()=>{
const host=document.getElementById('shrine3d'); if(!host) return;
const TYPES={zhuqian:'竹塹金形墓',miaoli:'苗栗墓型',taipei:'臺北山麓墓',liudui:'六堆墓型',tainan:'臺南墓型'};
const FUT={flood:'會淹水',reclaim:'要被收回',nobody:'沒人來掃墓'};
let ctrl=null, box=null, cap=null, last=null;
async function show(d){ if(!d||!TYPES[d.t]) return; last=d;
  try{ if(!window.GBTombModel) await import('./tombmodel.js'); }catch(e){ return; }
  if(!box){ box=document.createElement('div'); box.className='mine3d'; box.setAttribute('aria-label','你蓋的墓，可拖曳旋轉'); host.append(box);
    cap=document.createElement('p'); cap.className='mine-cap'; host.after(cap); }
  ctrl&&ctrl.dispose(); host.classList.add('is-mine'); box.hidden=false;
  const vis=(window.GB_TOMB&&window.GB_TOMB.visitors&&window.GB_TOMB.visitors.length)?window.GB_TOMB.visitors.map(v=>({act:v.act,face:v.face})):(d.v||[]).map(act=>({act}));
  ctrl=window.GBTombModel.mount(box,d.t,{design:d.i,render:true,fut:d.f,zoom:false,fit:1.2,visitors:vis});
  cap.innerHTML=''; const t=document.createElement('span'); t.textContent=`你蓋的墓・${TYPES[d.t]}・一百年後${FUT[d.f]||''}`;
  const b=document.createElement('button'); b.type='button'; b.textContent='看原本的主視覺';
  b.onclick=()=>{ const mine=host.classList.toggle('is-mine'); box.hidden=!mine; b.textContent=mine?'看原本的主視覺':'看我的墓'; };
  cap.append(t,b); }
let saved=null; try{ saved=JSON.parse(localStorage.getItem('gb-mytomb')||'null'); }catch(e){}
if(saved) show(saved);
document.addEventListener('gb-mytomb',e=>show(e.detail));
})();
