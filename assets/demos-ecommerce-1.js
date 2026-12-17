
const $=id=>document.getElementById(id);
const photos=[0,1,2,3].map(i=>$('ph'+i)),dots=[...document.querySelectorAll('#dots i')];
const caps=['01 — The dial','02 — Inside the movement','03 — On the wrist','04 — Yours, presented'];
const heads=['Time,<br>cut in emerald.','Gold gears.<br>Ruby heart.','Worn where<br>decisions happen.','Arrives<br>like a ceremony.'];
const subs=['One watch, examined the way a boutique never lets you — from the dial, through the movement, to the wrist it was made for.','The camera dives through the sapphire into gold gears and ruby jewels — every part finished by hand, nothing hidden.','Pull back out and it is already at the table — emerald catching candlelight with every gesture.','Burst back through the light to the lacquer box it arrives in. Then make it yours below.'];
const KEYS=[
[[0,1.04,0,0,0,1],[.38,1.18,-1,0,0,.98],[.72,1.95,-3,-.6,1,.9],[1,3.7,-6,-1.4,6,.55]],
[[0,3.6,4,1.2,6,.55],[.34,1.22,1,.3,1,.97],[.52,1.14,0,0,0,1],[.78,1.95,-1,-.5,1,.9],[1,4.0,-3,-1.2,7,.5]],
[[0,3.8,5,1,7,.5],[.36,1.2,1,.2,1,.98],[.54,1.13,0,0,0,1],[.8,1.9,2,-.4,1,1.05],[1,4.1,4,-1,7,1.3]],
[[0,3.1,3,.8,7,1.3],[.42,1.16,.6,.15,1.5,1.06],[.7,1.05,0,0,0,1],[1,1.0,0,0,0,1]]];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
function sample(keys,t){for(let i=0;i<keys.length-1;i++){const a=keys[i],b=keys[i+1];if(t<=b[0]||i===keys.length-2){const k=smooth(clamp((t-a[0])/Math.max(.0001,b[0]-a[0])));return a.map((v,j)=>j===0?t:lerp(v,b[j],k));}}return keys[keys.length-1];}
const cv=$('air'),ctx=cv.getContext('2d');let W,H,motes=[];
function sizeCv(){const s=$('stage');W=cv.width=s.clientWidth;H=cv.height=s.clientHeight;motes=Array.from({length:90},()=>({a:Math.random()*6.283,r:Math.random(),s:.5+Math.random()}));}
sizeCv();addEventListener('resize',sizeCv);
let vel=0,warmth=0;
function drawAir(){ctx.clearRect(0,0,W,H);const speed=.0012+Math.abs(vel)*.55;
for(const m of motes){m.r+=speed*m.s;if(m.r>1){m.r=.02;m.a=Math.random()*6.283;}
const x=W/2+Math.cos(m.a)*m.r*W*.72,y=H*.52+Math.sin(m.a)*m.r*H*.72,len=2+m.r*m.r*(6+Math.abs(vel)*900);
ctx.strokeStyle='rgba('+Math.round(lerp(225,255,warmth))+','+Math.round(lerp(212,214,warmth))+','+Math.round(lerp(190,160,warmth))+','+(.05+m.r*.30)+')';
ctx.lineWidth=1+m.r*1.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(m.a)*len,y+Math.sin(m.a)*len);ctx.stroke();}}
const journey=$('journey'),zoom=$('zoom'),cap=$('cap'),headline=$('headline'),sub=$('sub'),ride=$('ride'),copy=$('copy'),iris=$('iris'),tun1=$('tun1'),tun2=$('tun2');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let targetP=0,shownP=0,cur=-1;
function readScroll(){const r=journey.getBoundingClientRect(),total=journey.offsetHeight-innerHeight;targetP=clamp(-r.top/total);}
addEventListener('scroll',readScroll,{passive:true});readScroll();shownP=targetP;
function render(p){const seg=Math.min(3,Math.floor(p*4)),local=clamp(p*4-seg);let curScale=1;
photos.forEach((im,i)=>{if(i!==seg){im.style.opacity=0;return;}const k=sample(KEYS[i],local);curScale=k[1];im.style.opacity=1;
im.style.transform='scale('+k[1]+') translateY('+k[2]+'%) rotate('+k[3]+'deg)';
im.style.filter='blur('+k[4]+'px) brightness('+k[5]+') saturate('+lerp(.94,1.06,p)+') contrast(1.04)';});
const distB=Math.min(Math.abs(p-.25),Math.abs(p-.5),Math.abs(p-.75)),open=smooth(clamp(distB/.075));
iris.style.setProperty('--iris',(26+open*50)+'%');
const rush=(c,w)=>clamp(1-Math.abs(p-c)/w),r1=rush(.50,.085),r2=rush(.75,.085);
tun1.style.opacity=r1*.95;tun1.style.transform='scale('+(.55+r1*2.3)+') rotate('+(r1*7)+'deg)';
tun2.style.opacity=r2*.9;tun2.style.transform='scale('+(.55+r2*2.3)+') rotate('+(-r2*6)+'deg)';
warmth=clamp((p-.55)/.4);
zoom.textContent=Math.pow(Math.max(1,curScale),1.55).toFixed(1)+'×';
const cin=seg===0?1:smooth(clamp(local/.22)),cout=seg===3?0:smooth(clamp((local-.66)/.24));
copy.style.opacity=cin*(1-cout);
copy.style.transform='translateY('+(lerp(46,0,cin)-cout*70)+'px) scale('+(lerp(.94,1,cin)+cout*.28)+')';
copy.style.filter='blur('+(cout*7+(1-cin)*5)+'px)';
if(seg!==cur){cur=seg;cap.textContent=caps[seg];headline.innerHTML=heads[seg];sub.textContent=subs[seg];
dots.forEach((d,i)=>d.classList.toggle('on',i===seg));ride.style.display=seg===0?'inline-flex':'none';}}
(function loop(){const before=shownP;shownP=reduced?targetP:shownP+(targetP-shownP)*.085;
if(Math.abs(targetP-shownP)<.00005)shownP=targetP;vel=shownP-before;render(shownP);drawAir();requestAnimationFrame(loop);})();
let auto=null;function stopAuto(){if(auto)cancelAnimationFrame(auto);auto=null;}
ride.onclick=()=>{stopAuto();const startY=scrollY,endY=journey.offsetTop+journey.offsetHeight-innerHeight,t0=performance.now(),dur=reduced?600:9500;
const step=t=>{const k=clamp((t-t0)/dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,startY+(endY-startY)*e);
if(k<1)auto=requestAnimationFrame(step);else auto=null;};auto=requestAnimationFrame(step);};
['touchstart','wheel','pointerdown'].forEach(ev=>addEventListener(ev,e=>{if(e.target!==ride)stopAuto();},{passive:true}));
$('replay').onclick=()=>scrollTo({top:0,behavior:reduced?'auto':'smooth'});
const COLORS=[{name:'Noir Leather',price:2490,css:'linear-gradient(135deg,#3a3a3a,#0c0c0c)'},{name:'Emerald Alligator',price:2740,css:'linear-gradient(135deg,#14684a,#062e20)'},{name:'Cognac Calf',price:2590,css:'linear-gradient(135deg,#b06a35,#5f3416)'},{name:'Gold Bracelet',price:3290,css:'linear-gradient(135deg,#f0d28a,#a87c2e)'}];
const SIZES=[38,40,42],SOLD_OUT=[],CARE=120,SHIP_FREE_OVER=3000,SHIP=45;
let selColor=0,selSize=40,qty=1;
const money=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2});
function totals(){const unit=COLORS[selColor].price,subtotal=unit*qty+($('care').checked?CARE:0),shipping=subtotal>=SHIP_FREE_OVER?0:SHIP;return{unit,subtotal,shipping,total:subtotal+shipping};}
function paint(){
$('swatches').innerHTML=COLORS.map((c,i)=>'<button class="swatch '+(i===selColor?'sel':'')+'" data-i="'+i+'" aria-label="'+c.name+'" aria-pressed="'+(i===selColor)+'"><i style="background:'+c.css+'"></i></button>').join('');
$('swatches').querySelectorAll('.swatch').forEach(b=>b.onclick=()=>{selColor=+b.dataset.i;paint();});
$('sizes').innerHTML=SIZES.map(s=>{const out=SOLD_OUT.includes(s);return '<button class="size '+(s===selSize?'sel':'')+'" data-s="'+s+'" '+(out?'disabled aria-label="US '+s+' sold out"':'aria-pressed="'+(s===selSize)+'"')+'>'+s+'mm</button>';}).join('');
$('sizes').querySelectorAll('.size:not(:disabled)').forEach(b=>b.onclick=()=>{selSize=+b.dataset.s;paint();});
const t=totals();$('colorName').textContent=COLORS[selColor].name;$('sizeName').textContent=selSize+'mm';$('qty').textContent=qty;$('unitPrice').textContent=money(t.unit);
$('lines').innerHTML='<div><span>Emerald Automatic · '+COLORS[selColor].name+' · '+selSize+'mm × '+qty+'</span><span>'+money(t.unit*qty)+'</span></div>'+($('care').checked?'<div><span>Caseback engraving</span><span>'+money(CARE)+'</span></div>':'')+'<div><span>Shipping</span><span>'+(t.shipping===0?'Insured · Free':money(t.shipping))+'</span></div><div class="total"><span>Total</span><span>'+money(t.total)+'</span></div>';
$('add').textContent='Add to cart — '+money(t.total);}
$('qMinus').onclick=()=>{qty=Math.max(1,qty-1);paint();};
$('qPlus').onclick=()=>{qty=Math.min(5,qty+1);paint();};
$('care').onchange=paint;
$('add').onclick=()=>{const t=totals(),cart=$('cart');
cart.innerHTML='Added to cart: <b>Emerald Automatic · '+COLORS[selColor].name+' · '+selSize+'mm × '+qty+($('care').checked?' + engraving':'')+'</b><br>Exact total <b>'+money(t.total)+'</b> ('+money(t.subtotal)+' + '+(t.shipping===0?'free insured delivery':money(t.shipping)+' shipping')+'). Demo only — no checkout, nothing was charged.';
cart.classList.add('show');};
paint();
