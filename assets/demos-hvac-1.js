
const $=id=>document.getElementById(id);
const photos=[0,1,2,3].map(i=>$('ph'+i)),dots=[...document.querySelectorAll('#dots i')];
const caps=['01 — Before sunrise','02 — Down through the register','03 — Through the duct, into the furnace','04 — Back out, warm'];
const heads=['Cold house.<br>Warmth, on its way.','Down through<br>the register.','Through the duct.<br>Into the fire.','72 degrees.<br>Exactly right.'];
const subs=['Follow the air from a frosty room, down through the register and the duct, into the furnace — and back out as comfort.',
'The camera slips between the slats, following the return air into the dark below the floor.',
'Sealed ductwork carries every degree to a quiet, high-efficiency furnace.',
'Warm air pours back into the room. Evening light, a lit fireplace, home again.'];
/* Camera keyframes per scene: [localT, scale, translateY%, rotateDeg, blurPx, brightness]
   Enter = scale explodes toward the focal point + blur + darkness.
   Exit  = next scene starts huge/blurred/dark and pulls back to reveal. */
const KEYS=[
 // cold room: hold, then dive to the floor register
 [[0,1.04,0,0,0,1],[.38,1.18,-1,0,0,.98],[.72,1.95,-4,-.6,1,.9],[1,3.7,-9,-1.4,6,.55]],
 // vent: pull back out of the slats to reveal, hold, push back in
 [[0,3.6,6,1.2,6,.55],[.34,1.22,1,.3,1,.97],[.52,1.14,0,0,0,1],[.78,1.9,-2,-.5,1,.88],[1,4.0,-5,-1.2,7,.45]],
 // furnace: emerge from duct darkness toward flame, hold, dive into flame
 [[0,3.9,5,1,7,.5],[.36,1.2,1,.2,1,.98],[.54,1.13,0,0,0,1],[.8,1.95,-2,-.4,1,1.08],[1,4.2,-4,-1,7,1.38]],
 // warm room: burst out of the glow, pull back and settle
 [[0,3.1,4,.8,7,1.38],[.42,1.16,.6,.15,1.5,1.08],[.7,1.05,0,0,0,1],[1,1.0,0,0,0,1]]
];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
function sample(keys,t){
  for(let i=0;i<keys.length-1;i++){const a=keys[i],b=keys[i+1];
    if(t<=b[0]||i===keys.length-2){const k=smooth(clamp((t-a[0])/Math.max(.0001,b[0]-a[0])));
      return a.map((v,j)=>j===0?t:lerp(v,b[j],k));}}
  return keys[keys.length-1];
}
/* dust motes rushing past the camera; speed follows scroll velocity */
const cv=$('air'),ctx=cv.getContext('2d');let W,H,motes=[];
function sizeCv(){const s=$('stage');W=cv.width=s.clientWidth;H=cv.height=s.clientHeight;
  motes=Array.from({length:90},()=>({a:Math.random()*6.283,r:Math.random(),s:.5+Math.random()}));}
sizeCv();addEventListener('resize',sizeCv);
let vel=0,warmth=0;
function drawAir(){
  ctx.clearRect(0,0,W,H);
  const speed=.0012+Math.abs(vel)*.55;
  for(const m of motes){
    m.r+=speed*m.s; if(m.r>1){m.r=.02;m.a=Math.random()*6.283;}
    const x=W/2+Math.cos(m.a)*m.r*W*.72, y=H*.56+Math.sin(m.a)*m.r*H*.72;
    const len=2+m.r*m.r*(6+Math.abs(vel)*900);
    ctx.strokeStyle=`rgba(${Math.round(lerp(190,255,warmth))},${Math.round(lerp(215,190,warmth))},${Math.round(lerp(240,120,warmth))},${.05+m.r*.30})`;
    ctx.lineWidth=1+m.r*1.6;ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+Math.cos(m.a)*len,y+Math.sin(m.a)*len);ctx.stroke();
  }
}
const journey=$('journey'),temp=$('temp'),cap=$('cap'),headline=$('headline'),sub=$('sub'),
      ride=$('ride'),copy=$('copy'),iris=$('iris'),tun1=$('tun1'),tun2=$('tun2');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let targetP=0,shownP=0,cur=-1;
function readScroll(){const r=journey.getBoundingClientRect(),total=journey.offsetHeight-innerHeight;
  targetP=clamp(-r.top/total);}
addEventListener('scroll',readScroll,{passive:true});readScroll();shownP=targetP;
function render(p){
  const seg=Math.min(3,Math.floor(p*4)),local=clamp(p*4-seg);
  photos.forEach((im,i)=>{
    if(i!==seg){im.style.opacity=0;return;}
    const k=sample(KEYS[i],local);
    im.style.opacity=1;
    im.style.transform=`scale(${k[1]}) translateY(${k[2]}%) rotate(${k[3]}deg)`;
    im.style.filter=`blur(${k[4]}px) brightness(${k[5]}) saturate(${lerp(.9,1.05,p)}) contrast(1.05)`;
  });
  /* aperture closes only at internal pass-through boundaries (.25/.5/.75);
     fully open at the very start and end of the journey */
  const distB=Math.min(Math.abs(p-.25),Math.abs(p-.5),Math.abs(p-.75));
  const open=smooth(clamp(distB/.075));
  iris.style.setProperty('--iris',(26+open*50)+'%');
  /* duct tunnel rushes past while crossing vent->furnace; warm tunnel furnace->room */
  const rush=(c,w)=>clamp(1-Math.abs(p-c)/w);
  const r1=rush(.50,.085),r2=rush(.75,.085);
  tun1.style.opacity=r1*.95; tun1.style.transform=`scale(${.55+r1*2.3}) rotate(${r1*7}deg)`;
  tun2.style.opacity=r2*.9;  tun2.style.transform=`scale(${.55+r2*2.3}) rotate(${-r2*6}deg)`;
  warmth=clamp((p-.55)/.4);
  temp.textContent=Math.round(58+clamp((p-.45)/.55)*14)+'°F';
  /* copy is passed by the camera: rises in, then scales past and blurs out */
  const isFirst=seg===0,isLast=seg===3;
  const cin=isFirst?1:smooth(clamp(local/.22));
  const cout=isLast?0:smooth(clamp((local-.66)/.24));
  copy.style.opacity=cin*(1-cout);
  copy.style.transform=`translateY(${lerp(46,0,cin)-cout*70}px) scale(${lerp(.94,1,cin)+cout*.28})`;
  copy.style.filter=`blur(${cout*7+(1-cin)*5}px)`;
  if(seg!==cur){cur=seg;cap.textContent=caps[seg];headline.innerHTML=heads[seg];sub.textContent=subs[seg];
    dots.forEach((d,i)=>d.classList.toggle('on',i===seg));
    ride.style.display=seg===0?'inline-flex':'none';}
}
(function loop(){
  const before=shownP;
  shownP=reduced?targetP:shownP+(targetP-shownP)*.085;   // inertia: camera glides, not glued to scroll
  if(Math.abs(targetP-shownP)<.00005)shownP=targetP;
  vel=shownP-before;
  render(shownP);drawAir();
  requestAnimationFrame(loop);
})();
/* one tap rides the whole journey; any touch/wheel hands control back */
let auto=null;function stopAuto(){if(auto)cancelAnimationFrame(auto);auto=null;}
ride.onclick=()=>{stopAuto();
  const startY=scrollY,endY=journey.offsetTop+journey.offsetHeight-innerHeight,t0=performance.now(),dur=reduced?600:9500;
  const step=t=>{const k=clamp((t-t0)/dur);
    /* ease with gentle plateaus at each scene so enter/exit beats land */
    const e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    scrollTo(0,startY+(endY-startY)*e);
    if(k<1)auto=requestAnimationFrame(step);else auto=null;};
  auto=requestAnimationFrame(step);};
['touchstart','wheel','pointerdown'].forEach(ev=>addEventListener(ev,e=>{if(e.target!==ride)stopAuto();},{passive:true}));
$('replay').onclick=()=>scrollTo({top:0,behavior:reduced?'auto':'smooth'});
/* booking */
const services=[['Seasonal tune-up',89],['No-heat repair visit',149],['Smart thermostat install',249],['New high-efficiency system',4999]];
let selSvc=0,selDay='Tomorrow';const svcBox=$('services'),dayBox=$('days'),summary=$('summary');
function paint(){svcBox.innerHTML=services.map((s,i)=>`<button class="svc ${i===selSvc?'sel':''}" data-i="${i}"><span>${s[0]}</span><b>$${s[1].toLocaleString()}</b></button>`).join('');
  svcBox.querySelectorAll('.svc').forEach(b=>b.onclick=()=>{selSvc=+b.dataset.i;paint();});
  dayBox.innerHTML=['Today','Tomorrow','This week'].map(d=>`<button class="day ${d===selDay?'sel':''}">${d}</button>`).join('');
  dayBox.querySelectorAll('.day').forEach(b=>b.onclick=()=>{selDay=b.textContent;paint();});
  summary.textContent=`${services[selSvc][0]} · $${services[selSvc][1].toLocaleString()} sample price · ${selDay} · target ${$('target').value}°F`;}
$('target').oninput=e=>{$('targetVal').textContent=e.target.value;paint();};
$('confirm').onclick=()=>{summary.textContent='Demo only — no booking was sent. Your real site would confirm by email here.';};
paint();
