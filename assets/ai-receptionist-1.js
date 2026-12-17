
(function(){
var play=document.getElementById('waPlay'),chat=document.getElementById('waChat'),empty=document.getElementById('waEmpty');
var handoff=document.getElementById('waHandoff'),teamEmpty=document.getElementById('waTeamEmpty'),state=document.getElementById('waTeamState');
var labels=[].slice.call(document.querySelectorAll('[data-step-label]')),audit=[].slice.call(document.querySelectorAll('#waAudit span'));
var timers=[],playing=false,played=false;
var steps=[
 {at:250,step:0,audit:0,html:'<div class="wa-bubble in">Hi, do you have teeth whitening tomorrow? How much is it?<small>11:47 PM · sample customer</small></div>'},
 {at:1250,step:1,typing:true},
 {at:2050,step:1,html:'<div class="wa-bubble out">Hi Sara — whitening is $149 and takes about 60 minutes. Tomorrow we have 11:00 AM or 4:00 PM. Which works for you?<small>11:47 PM ✓✓</small></div>'},
 {at:3550,step:2,audit:1,html:'<div class="wa-bubble in">11 AM please. I’m Sara M. No sensitivity.<small>11:48 PM</small></div>'},
 {at:4550,step:2,typing:true},
 {at:5350,step:3,html:'<div class="wa-bubble out">Booked ✓ Tomorrow at 11:00 AM for teeth whitening. We’ll send a reminder here before your visit.<small>11:48 PM ✓✓</small></div>'},
 {at:6450,step:3,audit:2,html:'<div class="wa-system">✓ Sample booking created · #DEMO-1047</div>'},
 {at:7350,step:4,audit:3,handoff:true}
];
function clearTimers(){timers.forEach(clearTimeout);timers=[]}
function reset(){clearTimers();chat.innerHTML='';chat.appendChild(empty);empty.style.display='block';handoff.hidden=true;teamEmpty.style.display='block';state.textContent='Waiting';state.classList.remove('done');labels.forEach(function(x){x.classList.remove('on')});audit.forEach(function(x,i){x.classList.remove('done');x.textContent='○ '+x.textContent.replace(/^[○✓]\s*/,'')});}
function mark(step,a){labels.forEach(function(x,i){x.classList.toggle('on',i<=step)});if(a!==undefined){audit[a].classList.add('done');audit[a].textContent='✓ '+audit[a].textContent.replace(/^[○✓]\s*/,'');}}
function run(){if(playing)return;playing=true;played=true;reset();empty.style.display='none';play.textContent='Playing sample flow…';play.disabled=true;
 steps.forEach(function(s){timers.push(setTimeout(function(){mark(s.step,s.audit);
  if(s.typing){var t=document.createElement('div');t.className='wa-typing';t.id='waTyping';t.textContent='•••';chat.appendChild(t);}
  else{var t=document.getElementById('waTyping');if(t)t.remove();if(s.html)chat.insertAdjacentHTML('beforeend',s.html);}
  if(s.handoff){teamEmpty.style.display='none';handoff.hidden=false;state.textContent='✓ Team notified';state.classList.add('done');playing=false;play.disabled=false;play.textContent='↻ Replay sample flow';}
  chat.scrollTop=chat.scrollHeight;
 },s.at));});}
play.addEventListener('click',run);
if('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 var io=new IntersectionObserver(function(e){if(e[0].isIntersecting&&!played){io.disconnect();setTimeout(run,450);}},{threshold:.35});io.observe(document.getElementById('demo'));}
})();
