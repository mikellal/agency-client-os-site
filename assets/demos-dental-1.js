
const $=id=>document.getElementById(id);
const photos=[0,1,2,3].map(i=>$('ph'+i)),dots=[...document.querySelectorAll('#dots i')];
const caps=['01 — Morning at Brightline','02 — The smile, up close','03 — Clear aligner, crafted','04 — Evening, confident'];
const heads=['A smile worth<br>walking in for.','Closer than<br>you think.','Gentle, precise,<br>almost invisible.','Leave smiling.<br>Stay that way.'];
const subs=['Step through the archway and follow one smile — from the quiet of the lounge to the light at the end of treatment.',
'Natural enamel, natural texture. We plan around the smile you already have, not a template.',
'A clear aligner, made for one mouth only. Treatment that fits your life, not the other way round.',
'Warm light, an easy smile, and a plan to keep it. That is the whole point of Brightline.'];
/* Camera keyframes per scene: [localT, scale, translateY%, rotateDeg, blurPx, brightness]
   Enter = scale explodes toward the focal point + blur + darkness.
   Exit  = next scene starts huge/blurred/dark and pulls back to reveal. */
const KEYS=[
 // clinic lounge: hold, then dive through the glowing archway
 [[0,1.04,0,0,0,1],[.38,1.18,-1,0,0,.99],[.72,1.95,-3,-.5,1,.94],[1,3.7,-6,-1.2,6,.62]],
 // smile: pull back out of the teeth to reveal, hold, dive back in
 [[0,3.6,5,1,6,.62],[.34,1.2,1,.25,1,.98],[.52,1.13,0,0,0,1],[.78,1.9,-1.5,-.45,1,.9],[1,4.0,-3,-1,7,.5]],
 // aligner macro: emerge from the glow, hold, dive into the tray
 [[0,3.9,4,.9,7,.55],[.36,1.2,.8,.2,1,.98],[.54,1.13,0,0,0,1],[.8,1.95,-1.5,-.4,1,1.07],[1,4.2,-3,-.9,7,1.34]],
 // result portrait: burst out of the warm light, pull back and settle
 [[0,3.0,3.5,.7,7,1.34],[.42,1.15,.5,.12,1.5,1.07],[.7,1.05,0,0,0,1],[1,1.0,0,0,0,1]]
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
/* light motes rushing past the camera; speed follows scroll velocity */
const cv=$('air'),ctx=cv.getContext('2d');let W,H,motes=[];
function sizeCv(){const s=$('stage');W=cv.width=s.clientWidth;H=cv.height=s.clientHeight;
  motes=Array.from({length:80},()=>({a:Math.random()*6.283,r:Math.random(),s:.5+Math.random()}));}
sizeCv();addEventListener('resize',sizeCv);
let vel=0,warmth=0;
function drawAir(){
  ctx.clearRect(0,0,W,H);
  const speed=.0011+Math.abs(vel)*.55;
  for(const m of motes){
    m.r+=speed*m.s; if(m.r>1){m.r=.02;m.a=Math.random()*6.283;}
    const x=W/2+Math.cos(m.a)*m.r*W*.72, y=H*.45+Math.sin(m.a)*m.r*H*.72;
    const len=2+m.r*m.r*(6+Math.abs(vel)*900);
    ctx.strokeStyle='rgba('+Math.round(lerp(226,255,warmth))+','+Math.round(lerp(242,224,warmth))+','+Math.round(lerp(232,178,warmth))+','+(.04+m.r*.26)+')';
    ctx.lineWidth=1+m.r*1.5;ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+Math.cos(m.a)*len,y+Math.sin(m.a)*len);ctx.stroke();
  }
}
const journey=$('journey'),bright=$('bright'),brightFill=$('brightFill'),cap=$('cap'),
      headline=$('headline'),sub=$('sub'),ride=$('ride'),copy=$('copy'),
      iris=$('iris'),tun1=$('tun1'),tun2=$('tun2');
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
    im.style.transform='scale('+k[1]+') translateY('+k[2]+'%) rotate('+k[3]+'deg)';
    im.style.filter='blur('+k[4]+'px) brightness('+k[5]+') saturate('+lerp(.94,1.04,p)+') contrast(1.04)';
  });
  /* aperture closes only at internal pass-through boundaries (.25/.5/.75);
     fully open at the very start and end of the journey */
  const distB=Math.min(Math.abs(p-.25),Math.abs(p-.5),Math.abs(p-.75));
  const open=smooth(clamp(distB/.075));
  iris.style.setProperty('--iris',(26+open*50)+'%');
  /* light tunnels rush past smile->aligner and aligner->result */
  const rush=(c,w)=>clamp(1-Math.abs(p-c)/w);
  const r1=rush(.50,.085),r2=rush(.75,.085);
  tun1.style.opacity=r1*.92; tun1.style.transform='scale('+(.55+r1*2.3)+') rotate('+(r1*6)+'deg)';
  tun2.style.opacity=r2*.9;  tun2.style.transform='scale('+(.55+r2*2.3)+') rotate('+(-r2*5)+'deg)';
  warmth=clamp((p-.5)/.45);
  const b=Math.round(62+smooth(clamp((p-.08)/.84))*36);
  bright.textContent=b+'%'; brightFill.style.width=b+'%';
  /* copy is passed by the camera: rises in, then scales past and blurs out */
  const isFirst=seg===0,isLast=seg===3;
  const cin=isFirst?1:smooth(clamp(local/.22));
  const cout=isLast?0:smooth(clamp((local-.66)/.24));
  copy.style.opacity=cin*(1-cout);
  copy.style.transform='translateY('+(lerp(46,0,cin)-cout*70)+'px) scale('+(lerp(.94,1,cin)+cout*.28)+')';
  copy.style.filter='blur('+(cout*7+(1-cin)*5)+'px)';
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
    const e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    scrollTo(0,startY+(endY-startY)*e);
    if(k<1)auto=requestAnimationFrame(step);else auto=null;};
  auto=requestAnimationFrame(step);};
['touchstart','wheel','pointerdown'].forEach(ev=>addEventListener(ev,e=>{if(e.target!==ride)stopAuto();},{passive:true}));
$('replay').onclick=()=>scrollTo({top:0,behavior:reduced?'auto':'smooth'});
/* booking */
const services=[
 ['Professional whitening','One calm visit, shade-matched to you.',299],
 ['Clear aligners','Discreet straightening, planned digitally.',2999],
 ['Single implant','A permanent replacement that feels like your own tooth.',1899],
 ['Porcelain veneer','Hand-finished, per tooth, natural translucency.',899]
];
let selSvc=0,selDay='Tomorrow';
const svcBox=$('services'),dayBox=$('days'),summary=$('summary');
function paint(){
  svcBox.innerHTML=services.map((s,i)=>'<button class="svc '+(i===selSvc?'sel':'')+'" data-i="'+i+'"><span>'+s[0]+'<small>'+s[1]+'</small></span><b>$'+s[2].toLocaleString()+'</b></button>').join('');
  svcBox.querySelectorAll('.svc').forEach(b=>b.onclick=()=>{selSvc=+b.dataset.i;paint();});
  dayBox.innerHTML=['Today','Tomorrow','This week'].map(d=>'<button class="day '+(d===selDay?'sel':'')+'">'+d+'</button>').join('');
  dayBox.querySelectorAll('.day').forEach(b=>b.onclick=()=>{selDay=b.textContent;paint();});
  summary.textContent=services[selSvc][0]+' · $'+services[selSvc][2].toLocaleString()+' sample price · '+selDay+'.';
}
$('confirm').onclick=()=>{summary.textContent='Demo only — no booking was sent. On your real site, this would confirm by email and add the visit to your calendar.';};
paint();
