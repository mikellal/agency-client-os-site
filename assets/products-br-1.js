
const vm=document.getElementById('vmodal'),vp=document.getElementById('vplayer'),vt=document.getElementById('vtitle');
document.querySelectorAll('.vbtn').forEach(b=>b.onclick=()=>{vt.textContent=b.dataset.title;vp.poster=b.dataset.poster||'';vp.src=b.dataset.video;vm.classList.add('open');vp.play().catch(()=>{})});
function closeV(){vm.classList.remove('open');vp.pause();vp.removeAttribute('src');vp.load()}
document.getElementById('vclose').onclick=closeV;vm.onclick=e=>{if(e.target===vm)closeV()};
const lb=document.getElementById('lbox'),li=document.getElementById('limg');
document.querySelectorAll('.shots img,.card>img').forEach(im=>im.onclick=()=>{li.src=im.src;li.alt=im.alt;lb.classList.add('open')});
lb.onclick=()=>lb.classList.remove('open');
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeV();lb.classList.remove('open')}});
