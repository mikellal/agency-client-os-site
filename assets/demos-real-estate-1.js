
const $=id=>document.getElementById(id);
const photos=[0,1,2,3].map(i=>$('ph'+i)),dots=[...document.querySelectorAll('#dots i')];
const caps=['01 — Arrival at dusk','02 — The living room','03 — Marble & brass','04 — Golden hour, outside'];
const heads=['Walk in.<br>Feel at home.','Light,<br>all day long.','Details you<br>can touch.','Evenings,<br>outside.'];
const subs=['Follow the path at dusk, through the front door, and room by room — the way a buyer actually falls for a home.',
'The camera pulls back inside: double-height glass, a floating staircase, and the garden framed like a painting.',
'Marble under your hand, brass catching the light. Kitchens sell houses — so we linger here.',
'Out through the glass to the pool terrace as the sky turns gold. This is the moment buyers say yes.'];
const KEYS=[
 [[0,1.04,0,0,0,1],[.38,1.18,-1,0,0,.99],[.72,1.95,-4,-.6,1,.92],[1,3.7,-9,-1.4,6,.58]],
 [[0,3.6,6,1.2,6,.58],[.34,1.22,1,.3,1,.98],[.52,1.14,0,0,0,1],[.78,1.9,-2,-.5,1,.94],[1,4.0,-5,-1.2,7,.55]],
 [[0,3.9,5,1,7,.6],[.36,1.2,1,.2,1,.99],[.54,1.13,0,0,0,1],[.8,1.95,-2,-.4,1,1.04],[1,4.2,-4,-1,7,1.22]],
 [[0,3.1,4,.8,7,1.3],[.42,1.16,.6,.15,1.5,1.08],[.7,1.05,0,0,0,1],[1,1.0,0,0,0,1]]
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
    ctx.strokeStyle=`rgba(${Math.round(lerp(215,255,warmth))},${Math.round(lerp(225,196,warmth))},${Math.round(lerp(245,125,warmth))},${.05+m.r*.30})`;
    ctx.lineWidth=1+m.r*1.6;ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+Math.cos(m.a)*len,y+Math.sin(m.a)*len);ctx.stroke();
  }
}
const journey=$('journey'),estimate=$('estimate'),cap=$('cap'),headline=$('headline'),sub=$('sub'),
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
    im.style.filter=`blur(${k[4]}px) brightness(${k[5]}) saturate(${lerp(.95,1.08,p)}) contrast(1.05)`;
  });
  const distB=Math.min(Math.abs(p-.25),Math.abs(p-.5),Math.abs(p-.75));
  const open=smooth(clamp(distB/.075));
  iris.style.setProperty('--iris',(26+open*50)+'%');
  const rush=(c,w)=>clamp(1-Math.abs(p-c)/w);
  const r1=rush(.50,.085),r2=rush(.75,.085);
  tun1.style.opacity=r1*.9;  tun1.style.transform=`scale(${.55+r1*2.3}) rotate(${r1*7}deg)`;
  tun2.style.opacity=r2*.9;  tun2.style.transform=`scale(${.55+r2*2.3}) rotate(${-r2*6}deg)`;
  warmth=clamp((p-.35)/.6);
  estimate.textContent='$'+Math.round(685+smooth(p)*57)+'k';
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
  shownP=reduced?targetP:shownP+(targetP-shownP)*.085;
  if(Math.abs(targetP-shownP)<.00005)shownP=targetP;
  vel=shownP-before;
  render(shownP);drawAir();
  requestAnimationFrame(loop);
})();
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
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const chips=[...document.querySelectorAll('#chips .chip')],cards=[...document.querySelectorAll('.listing')];
chips.forEach(ch=>ch.onclick=()=>{
  chips.forEach(c=>{c.classList.toggle('sel',c===ch);c.setAttribute('aria-pressed',c===ch?'true':'false');});
  const f=ch.dataset.filter;let shown=0;
  cards.forEach(card=>{const show=f==='all'||card.dataset.cat.split(' ').includes(f);
    card.hidden=!show;if(show)shown++;});
  $('listingNote').textContent=`Showing ${shown} of ${cards.length} sample listings.`;
});
function calcMortgage(){
  const price=+$('price').value,downPct=+$('down').value,rate=+$('rate').value;
  const downAmt=price*downPct/100,loan=price-downAmt,r=rate/100/12,n=360;
  const monthly=loan>0?loan*r/(1-Math.pow(1+r,-n)):0;
  $('priceOut').textContent=money(price);
  $('downOut').textContent=downPct+'% · '+money(downAmt);
  $('rateOut').textContent=rate.toFixed(3).replace(/0+$/,'').replace(/\.$/,'.0')+'%';
  $('monthly').innerHTML=money(monthly)+'<span style="font-size:18px;color:#ffffff99"> /mo</span>';
  $('loanNote').textContent=`Loan amount ${money(loan)} · 30-year fixed at ${rate.toFixed(2)}% · sample figures, taxes & insurance not included.`;
}
['price','down','rate'].forEach(id=>$(id).addEventListener('input',calcMortgage));
calcMortgage();
function calcValuation(){
  const beds=+$('beds').value,baths=+$('baths').value;
  const mid=285000+beds*82000+baths*43000;
  $('valuation').textContent='$'+Math.round(mid*.94/1000)+'k – $'+Math.round(mid*1.06/1000)+'k';
}
['beds','baths'].forEach(id=>$(id).addEventListener('change',calcValuation));
calcValuation();
$('tourBtn').onclick=()=>{$('tourNote').textContent='Demo only — no tour was booked. Your real site would confirm a private tour by email here.';};
