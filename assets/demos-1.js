
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
document.querySelectorAll('.ba input').forEach(r=>r.oninput=()=>r.parentElement.style.setProperty('--x',r.value+'%'));
function chips(id,cb){const w=document.getElementById(id);if(!w)return;w.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{w.querySelectorAll('.chip').forEach(x=>x.classList.remove('on'));c.classList.add('on');cb(c.dataset.v)})}
const $=id=>document.getElementById(id),fmt=n=>'$'+Math.round(n).toLocaleString();
const bar=document.createElement('div');bar.className='progress';document.body.prepend(bar);
let ticking=false;function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;
const max=document.documentElement.scrollHeight-innerHeight;
document.documentElement.style.setProperty('--pagep',max>0?scrollY/max:0);
document.documentElement.style.setProperty('--herop',Math.min(scrollY/innerHeight,1));})}
addEventListener('scroll',onScroll,{passive:true});onScroll();
