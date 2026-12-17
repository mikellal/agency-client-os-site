
(function(){
var f=document.getElementById('apply-form');if(!f)return;
var done=document.getElementById('apply-done');
f.addEventListener('submit',function(e){e.preventDefault();
if(!f.checkValidity()){f.reportValidity();return;}
var ts=f.querySelector('[name="cf-turnstile-response"]');
if(!ts||!ts.value){done.style.display='block';done.textContent='Please complete the security check above, then send again.';return;}
var buttons=f.querySelectorAll('button[type="submit"]');
buttons.forEach(function(b){b.disabled=true;b.dataset.label=b.textContent;b.textContent='Sending application…';});
done.style.display='block';done.textContent='Sending your application securely from this page…';
var data=new FormData(f);
data.append('_subject','AI Receptionist — $499 setup + $79/month application');
data.append('_template','table');
data.append('_captcha','false');
data.append('offer','AI Receptionist — $499 setup + $79/month application');
data.append('source_page',location.href);
fetch('https://forgelab-leads.mikellaly1520.workers.dev/application',{method:'POST',body:data,headers:{'Accept':'application/json'}})
.then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok||!(j.ok===true))throw new Error('send failed');return j;});})
.then(function(){f.reset();done.innerHTML='<strong>Application received.</strong> Thank you — ForgeLab AI will reply by email with fit, the written scope, delivery timeline, cancellation/refund terms, contract and invoice for your review before any deposit.';done.scrollIntoView({behavior:'smooth',block:'center'});})
.catch(function(){done.innerHTML='<strong>Your application was not sent.</strong> Please try again, or email <a href="mailto:support@forgelabai.tech"><b>support@forgelabai.tech</b></a> directly.';})
.finally(function(){if(window.turnstile&&turnstile.reset){try{turnstile.reset('#apply-turnstile');}catch(e){}}buttons.forEach(function(b){b.disabled=false;b.textContent=b.dataset.label;});});
});
})();
