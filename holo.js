/* GOOD拜 未知國度 — 生圖全像動畫（進場凝聚、流光、光暈、星芒、立體傾斜、點擊翻轉）＋封印解法清單 */
(()=>{
'use strict';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches, FINE=matchMedia('(pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

/* ================= 生圖：包成全像物件 ================= */
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('gw-on'); io.unobserve(e.target); } }),{threshold:.25});
function wrap(img){
  if(img.dataset.gw) return; img.dataset.gw=1;
  const src=img.getAttribute('src');
  const w=document.createElement('span'); w.className='genimg gw'; w.setAttribute('aria-hidden','true');
  if(img.getAttribute('style')) w.setAttribute('style',img.getAttribute('style'));
  w.style.setProperty('--src',`url("${src}")`);
  const sparks=Array.from({length:7},(_,i)=>`<i style="left:${12+Math.random()*76}%;top:${8+Math.random()*80}%;--d:${(Math.random()*3).toFixed(2)}s;--s:${(.6+Math.random()*.9).toFixed(2)}"></i>`).join('');
  w.innerHTML=`<span class="gw-in"><span class="gw-glow"></span><span class="gw-ring"></span></span><span class="gw-spark">${sparks}</span>`;
  img.removeAttribute('style'); img.className='gw-img'; img.removeAttribute('aria-hidden');
  img.replaceWith(w); const inn=$('.gw-in',w); inn.insertBefore(img,$('.gw-ring',inn));
  const sh=document.createElement('span'); sh.className='gw-sheen'; inn.appendChild(sh);
  w.style.animationDelay=(-Math.random()*6).toFixed(2)+'s';
  if(RM){ w.classList.add('gw-on'); return; }
  io.observe(w);
  if(FINE){
    const host=w.closest('a,button,.card,.art,.spec-stage')||w;
    host.addEventListener('pointermove',e=>{ const r=w.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      inn.style.transform=`rotateY(${x*22}deg) rotateX(${-y*18}deg) scale(1.04)`; w.style.setProperty('--mx',(x+.5)*100+'%'); w.style.setProperty('--my',(y+.5)*100+'%'); w.classList.add('gw-hot'); });
    host.addEventListener('pointerleave',()=>{ inn.style.transform=''; w.classList.remove('gw-hot'); });
  }
  w.closest('.spec-stage,.art,.card')&&w.addEventListener('click',()=>{ w.classList.remove('gw-spin'); void w.offsetWidth; w.classList.add('gw-spin'); });
}
const scan=()=>$$('img.genimg').forEach(wrap);
scan();
new MutationObserver(ms=>{ if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches('img.genimg')||n.querySelector&&n.querySelector('img.genimg'))))) scan(); }).observe(document.body,{childList:true,subtree:true});
addEventListener('hashchange',()=>setTimeout(()=>{ $$('.scene:not([hidden]) .gw').forEach(w=>{ w.classList.remove('gw-on'); void w.offsetWidth; io.observe(w); }); },420));

/* ================= 封印：清楚寫出「怎麼解」 ================= */
const REALMS={underground:['u1','u2','u3','u4'],translation:['t1','t2','t3','t4'],symbiosis:['s1','s2','s3','s4'],beyond:['b1','b2','b3','b4']};
const CN=['未來訊號','歷史追溯','時代變遷','未來辨識'];
function renderSeals(){
  Object.values(REALMS).forEach(ids=>ids.forEach((id,i)=>{ if(!i) return; const ch=document.getElementById(id), prev=document.getElementById(ids[i-1]); if(!ch||!prev) return;
    const seal=$('.seal-in',ch); if(!seal) return; const lis=$$('.lvbar li[data-t]',prev); if(!lis.length) return;
    const left=lis.filter(l=>!l.classList.contains('ok')).length;
    let box=$('.seal-todo',seal); if(!box){ box=document.createElement('div'); box.className='seal-todo'; const sp=$(':scope > span',seal); sp?sp.replaceWith(box):seal.appendChild(box);
      const un=$('[data-unseal]',seal); if(un) un.textContent='不想玩？直接解封'; const gp=$('[data-goprev]',seal); if(gp) gp.textContent=`回到第 ${i} 關`; }
    box.innerHTML=`<p class="seal-how"><b>解封方法</b>　完成第 ${i} 關「${CN[i-1]}」的任務${left?`，還差 <em>${left}</em> 件`:''}：</p>
      <ol>${lis.map(l=>`<li class="${l.classList.contains('ok')?'ok':''}"><button type="button" data-seal-go="${ids[i-1]}" data-t="${l.dataset.t}"><i></i><span>${l.childNodes.length?l.textContent.replace(/\s*→\s*$/,'').replace(/\d+\/\d+$/,'').trim():''}</span><small>${l.classList.contains('ok')?'已完成':'去完成 →'}</small></button></li>`).join('')}</ol>`;
  }));
}
document.addEventListener('click',e=>{ const b=e.target.closest('[data-seal-go]'); if(!b) return; const li=$(`#${b.dataset.sealGo} .lvbar li[data-t="${b.dataset.t}"]`); li&&li.click(); });
document.addEventListener('gb',()=>setTimeout(renderSeals,200));
setTimeout(renderSeals,0);
})();
