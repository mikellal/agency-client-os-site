
const $=id=>document.getElementById(id);
const photos=[0,1,2,3].map(i=>$('ph'+i)),dots=[...document.querySelectorAll('#dots i')];
const caps=['01 — The dining room','02 — The signature plate','03 — Into the fire','04 — Dessert, last pour'];
const heads=['Dinner,<br>before you sit down.','The signature,<br>still steaming.','Born in<br>open fire.','Save room<br>for the finish.'];
const subs=['Follow the flavor from a candlelit table to the signature plate, into the open fire — and out to dessert.',
'Seared duck, glossy cherry jus, steam rising through candlelight. The camera slips in with it.',
'Charcoal, embers and the chef\u2019s hands — every plate at Ember & Oak passes through real flame.',
'Chocolate, gold leaf and an amber pour. Your table is waiting just below.'];
/* Camera keyframes per scene: [localT, scale, translateY%, rotateDeg, blurPx, brightness]
   Enter = scale explodes toward the focal point + blur + glow/darkness.
   Exit  = next scene starts huge/blurred and pulls back to reveal. */
const KEYS=[
 // dining room: hold, then dive to the hero table and its candle
 [[0,1.04,0,0,0,1],[.38,1.18,-1,0,0,.99],[.72,1.95,-4,-.6,1,.92],[1,3.8,-8,-1.4,6,.62]],
 // dish: pull back out of the candle glow to reveal, hold, dive into the steam
 [[0,3.7,6,1.2,6,.62],[.34,1.22,1,.3,1,.98],[.52,1.14,0,0,0,1],[.78,1.9,-2,-.5,1,1.05],[1,4.0,-5,-1.2,7,1.22]],
 // fire: emerge from the steam into the kitchen, hold, dive into the flame
 [[0,3.9,5,1,7,1.22],[.36,1.2,1,.2,1,1],[.54,1.13,0,0,0,1],[.8,1.95,-2,-.4,1,1.12],[1,4.2,-4,-1,7,1.45]],
 // dessert: burst out of the flame glow, pull back and settle
 [[0,3.1,4,.8,7,1.4],[.42,1.16,.6,.15,1.5,1.08],[.7,1.05,0,0,0,1],[1,1.0,0,0,0,1]]
];
/* iris centre (stage %) for each scene's focal point */
const FOCAL=[[50,66],[50,54],[32,46],[52,56]];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
function sample(keys,t){
  for(let i=0;i<keys.length-1;i++){const a=keys[i],b=keys[i+1];
    if(t<=b[0]||i===keys.length-2){const k=smooth(clamp((t-a[0])/Math.max(.0001,b[0]-a[0])));
      return a.map((v,j)=>j===0?t:lerp(v,b[j],k));}}
  return keys[keys.length-1];
}
/* embers rushing past the camera; speed follows scroll velocity, heat peaks at the fire */
const cv=$('embers'),ctx=cv.getContext('2d');let W,H,embers=[];
function sizeCv(){const s=$('stage');W=cv.width=s.clientWidth;H=cv.height=s.clientHeight;
  embers=Array.from({length:90},()=>({a:Math.random()*6.283,r:Math.random(),s:.5+Math.random()}));}
sizeCv();addEventListener('resize',sizeCv);
let vel=0,heat=0;
function drawEmbers(){
  ctx.clearRect(0,0,W,H);
  const speed=.0012+Math.abs(vel)*.55;
  for(const m of embers){
    m.r+=speed*m.s; if(m.r>1){m.r=.02;m.a=Math.random()*6.283;}
    const x=W/2+Math.cos(m.a)*m.r*W*.72, y=H*.56+Math.sin(m.a)*m.r*H*.72;
    const len=2+m.r*m.r*(6+Math.abs(vel)*900);
    ctx.strokeStyle=`rgba(255,${Math.round(lerp(205,130,heat))},${Math.round(lerp(140,45,heat))},${.05+m.r*.32})`;
    ctx.lineWidth=1+m.r*1.6;ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+Math.cos(m.a)*len,y+Math.sin(m.a)*len);ctx.stroke();
  }
}
const journey=$('journey'),course=$('course'),cap=$('cap'),headline=$('headline'),sub=$('sub'),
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
    im.style.filter=`blur(${k[4]}px) brightness(${k[5]}) saturate(${lerp(1,1.12,p)}) contrast(1.05)`;
  });
  /* aperture closes only at internal pass-through boundaries (.25/.5/.75);
     fully open at the very start and end of the journey */
  const distB=Math.min(Math.abs(p-.25),Math.abs(p-.5),Math.abs(p-.75));
  const open=smooth(clamp(distB/.075));
  iris.style.setProperty('--iris',(26+open*50)+'%');
  const f0=FOCAL[seg],f1=FOCAL[Math.min(3,seg+1)],fk=smooth(local);
  iris.style.setProperty('--ix',lerp(f0[0],f1[0],fk)+'%');
  iris.style.setProperty('--iy',lerp(f0[1],f1[1],fk)+'%');
  /* steam/ember rush crossing dish->fire; warm burst fire->dessert */
  const rush=(c,w)=>clamp(1-Math.abs(p-c)/w);
  const r1=rush(.50,.085),r2=rush(.75,.085);
  tun1.style.opacity=r1*.95; tun1.style.transform=`scale(${.55+r1*2.3}) rotate(${r1*7}deg)`;
  tun2.style.opacity=r2*.9;  tun2.style.transform=`scale(${.55+r2*2.3}) rotate(${-r2*6}deg)`;
  heat=clamp(1-Math.abs(p-.62)/.38);
  /* copy is passed by the camera: rises in, then scales past and blurs out */
  const isFirst=seg===0,isLast=seg===3;
  const cin=isFirst?1:smooth(clamp(local/.22));
  const cout=isLast?0:smooth(clamp((local-.66)/.24));
  copy.style.opacity=cin*(1-cout);
  copy.style.transform=`translateY(${lerp(46,0,cin)-cout*70}px) scale(${lerp(.94,1,cin)+cout*.28})`;
  copy.style.filter=`blur(${cout*7+(1-cin)*5}px)`;
  copy.style.pointerEvents=cin*(1-cout)>.5?'auto':'none';
  if(seg!==cur){cur=seg;cap.textContent=caps[seg];headline.innerHTML=heads[seg];sub.textContent=subs[seg];
    course.textContent='0'+(seg+1)+' / 04';
    dots.forEach((d,i)=>d.classList.toggle('on',i===seg));
    ride.style.display=seg===0?'inline-flex':'none';}
}
(function loop(){
  const before=shownP;
  shownP=reduced?targetP:shownP+(targetP-shownP)*.085;   // inertia: camera glides, not glued to scroll
  if(Math.abs(targetP-shownP)<.00005)shownP=targetP;
  vel=shownP-before;
  render(shownP);drawEmbers();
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
/* live order builder — prices in cents so the running total is exact */
const menu=[
 ['Charred sourdough','Whipped ricotta, hot honey, thyme',1400],
 ['Burrata & heirloom tomato','Basil oil, aged balsamic, grilled bread',1800],
 ['Seared duck, cherry jus','The signature — ember carrots, parsnip silk',3800],
 ['Wood-fired ribeye','Ember onions, bone-marrow butter, for two',5200],
 ['Ember carrots','Romesco, dukkah, herb salad',1600],
 ['Chocolate & gold leaf','Dark chocolate dome, berries, cocoa nib',1500],
 ['Smoked amber cocktail','Zero-proof option available',1700]
];
const qty=menu.map(()=>0);
let selDay='Tomorrow',selTime='19:00',selGuests='2 guests';
const menuBox=$('menu'),summary=$('summary');
const money=c=>'$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2});
function totals(){let cents=0,n=0;menu.forEach((m,i)=>{cents+=m[2]*qty[i];n+=qty[i];});return{cents,n};}
function paint(){
  menuBox.innerHTML=menu.map((m,i)=>`<div class="item">
    <h3>${m[0]}</h3><span class="price">${money(m[2])}</span>
    <span class="desc">${m[1]}</span>
    <span class="stepper"><button type="button" data-a="-1" data-i="${i}" aria-label="Remove one ${m[0]}" ${qty[i]?'':'disabled'}>−</button><span class="qty">${qty[i]}</span><button type="button" class="plus" data-a="1" data-i="${i}" aria-label="Add one ${m[0]}">+</button></span>
  </div>`).join('');
  menuBox.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.i;qty[i]=Math.max(0,Math.min(20,qty[i]+ +b.dataset.a));paint();});
  const t=totals();
  $('total').textContent=money(t.cents);
  $('count').textContent=t.n?t.n+(t.n===1?' item':' items')+' · sample prices':'No items yet';
  const chips=(id,vals,sel,set)=>{const box=$(id);
    box.innerHTML=vals.map(v=>`<button type="button" class="chip ${v===sel?'sel':''}">${v}</button>`).join('');
    box.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{set(b.textContent);paint();});};
  chips('days',['Today','Tomorrow','This weekend'],selDay,v=>selDay=v);
  chips('times',['17:30','19:00','20:30','22:00'],selTime,v=>selTime=v);
  chips('guests',['2 guests','4 guests','6 guests'],selGuests,v=>selGuests=v);
  summary.textContent=t.n
    ?`${t.n} item${t.n===1?'':'s'} · ${money(t.cents)} sample total · ${selDay} at ${selTime} · ${selGuests}`
    :`Pick a day and time, add a dish or two — ${selDay} at ${selTime} · ${selGuests}.`;
}
$('confirm').onclick=()=>{const t=totals();
  summary.textContent=t.n
    ?`Demo only — no reservation was sent. Your real site would confirm ${selDay} at ${selTime} for ${selGuests}, ${t.n} item${t.n===1?'':'s'}, ${money(t.cents)} sample total, by email here.`
    :'Add at least one dish with the + button, then confirm. (Demo only — nothing is sent.)';};
paint();
