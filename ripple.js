/* GOOD拜 未知國度 — 首頁影片：滑鼠經過時像水面一樣扭曲的波動（WebGL）
   做法：影片照常播放但不顯示，改由 canvas 用 shader 畫出來；滑鼠移動時在軌跡上丟出漣漪。
   不支援 WebGL、或使用者開了「減少動態效果」時，直接顯示原本的影片。 */
(()=>{
'use strict';
const video=document.getElementById('gateVideo');
if(!video || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

const cv=document.createElement('canvas');
cv.className='gate-video gate-gl'; cv.setAttribute('aria-hidden','true');
const gl=cv.getContext('webgl',{premultipliedAlpha:false,alpha:true,antialias:false});
if(!gl) return;

const VS=`attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}`;
const N=24;
const FS=`precision mediump float;
varying vec2 v;
uniform sampler2D tex;
uniform vec2 sc,of;          // 影片在畫布裡 contain 的縮放與位移
uniform float asp;           // 畫布寬高比（讓漣漪是正圓）
uniform float now;
uniform vec3 mouse;          // x,y,強度
uniform vec4 rip[${N}];      // x,y,出生時間,強度
vec2 warp(vec2 uv){
  vec2 o=vec2(0.);
  for(int i=0;i<${N};i++){
    vec4 r=rip[i]; if(r.w<=0.) continue;
    float age=now-r.z; if(age<0.||age>2.6) continue;
    vec2 d=uv-r.xy; d.x*=asp;
    float dist=length(d), rad=age*.22;
    float band=exp(-pow((dist-rad)*14.,2.));
    float amp=r.w*exp(-age*1.6)*band;
    o+=(dist>0.0001?d/dist:vec2(0.))*sin((dist-rad)*70.)*amp*.018;
  }
  // 游標下方的柔和凸透鏡
  vec2 m=uv-mouse.xy; m.x*=asp;
  float f=exp(-dot(m,m)*55.)*mouse.z;
  o-=m*f*.12;
  o.x/=asp;
  return o;
}
vec4 pick(vec2 uv){
  vec2 t=(uv-of)/sc;
  if(t.x<0.||t.y<0.||t.x>1.||t.y>1.) return vec4(0.);
  return texture2D(tex,t);
}
void main(){
  vec2 o=warp(v);
  float s=length(o)*4.;                      // 波越強，色散越明顯
  vec4 c=pick(v+o);
  float r=pick(v+o*(1.+s)).r, b=pick(v+o*(1.-s)).b;
  gl_FragColor=vec4(r,c.g,b,c.a);
}`;
const sh=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
let pr;
try{ pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw gl.getProgramInfoLog(pr); }
catch(e){ console.warn('ripple off:',e); return; }
gl.useProgram(pr);
const buf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf);
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const ap=gl.getAttribLocation(pr,'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
const tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex);
[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(([k,val])=>gl.texParameteri(gl.TEXTURE_2D,k,val));
const U=n=>gl.getUniformLocation(pr,n);
const uSc=U('sc'),uOf=U('of'),uAsp=U('asp'),uNow=U('now'),uMouse=U('mouse'),uRip=U('rip');

// 放進畫面：canvas 疊在影片原位置，影片本身隱藏但繼續播放（當作貼圖來源）
video.after(cv); video.classList.add('gl-src');
const ripples=new Float32Array(N*4); let ri=0;
const mouse={x:-1,y:-1,z:0,tz:0}; let lastDrop={x:-9,y:-9,t:0};
const t0=performance.now(); const T=()=>(performance.now()-t0)/1000;

function size(){ const r=cv.getBoundingClientRect(), d=Math.min(1,devicePixelRatio||1);   // 解析度上限 1×，比較省效能
  const w=Math.max(2,Math.round(r.width*d)), h=Math.max(2,Math.round(r.height*d));
  if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; gl.viewport(0,0,w,h); }
  const va=(video.videoWidth||1080)/(video.videoHeight||1430), ba=w/h;
  let sx=1,sy=1; if(ba>va) sx=va/ba; else sy=ba/va;
  gl.uniform2f(uSc,sx,sy); gl.uniform2f(uOf,(1-sx)/2,(1-sy)/2); gl.uniform1f(uAsp,ba); }
addEventListener('resize',size);

// 滑鼠／手指移動：每走一小段距離就丟一圈漣漪，移動越快越強
addEventListener('pointermove',e=>{
  if(document.getElementById('gate').hidden) return;
  const r=cv.getBoundingClientRect(); if(!r.width) return;
  const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
  const inside=x>-.05&&x<1.05&&y>-.05&&y<1.05;
  mouse.x=x; mouse.y=y; mouse.tz=inside?1:0;
  if(!inside) return;
  const now=T(), dx=(x-lastDrop.x)*r.width, dy=(y-lastDrop.y)*r.height, dist=Math.hypot(dx,dy);
  if(dist>22 || now-lastDrop.t>.35){
    const strength=Math.min(1,.35+dist/90);
    ripples.set([x,y,now,strength],ri*4); ri=(ri+1)%N; lastDrop={x,y,t:now};
  }
},{passive:true});
document.addEventListener('pointerleave',()=>{ mouse.tz=0; });
// 點一下：一圈比較大的漣漪
addEventListener('pointerdown',e=>{ const r=cv.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
  if(x>0&&x<1&&y>0&&y<1){ ripples.set([x,y,T(),1.4],ri*4); ri=(ri+1)%N; } },{passive:true});

let ok=false;
function frame(){
  requestAnimationFrame(frame);
  if(document.getElementById('gate').hidden || document.hidden) return;
  if(video.readyState<2) return;
  if(!ok){ ok=true; size(); cv.classList.add('ready'); }
  mouse.z+=(mouse.tz-mouse.z)*.08;
  gl.bindTexture(gl.TEXTURE_2D,tex);
  try{ gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video); }catch(e){ return; }
  gl.uniform1f(uNow,T()); gl.uniform3f(uMouse,mouse.x,mouse.y,mouse.z); gl.uniform4fv(uRip,ripples);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
}
requestAnimationFrame(frame);
new ResizeObserver(size).observe(cv);
})();
