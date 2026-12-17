
document.getElementById('free-sample-form').addEventListener('submit',function(e){e.preventDefault();var form=e.target;if(!form.checkValidity()){form.reportValidity();return;}
var ts=form.querySelector('[name="cf-turnstile-response"]');
if(!ts||!ts.value){var d0=document.getElementById('free-sample-done');d0.style.display='block';d0.textContent='Please complete the security check above, then send again.';return;}
var done=document.getElementById('free-sample-done'),btn=form.querySelector('button[type="submit"]');btn.disabled=true;btn.textContent='Sending…';done.style.display='block';done.textContent='Sending your request from this page…';
var data=new FormData(form);data.append('_subject','Free sample request - ForgeLab AI');data.append('_template','table');data.append('_captcha','false');data.append('source_page',location.href);
fetch('https://forgelab-leads.mikellaly1520.workers.dev/application',{method:'POST',body:data,headers:{'Accept':'application/json'}})
.then(function(r){return r.json().catch(function(){return{};}).then(function(j){if(!r.ok||!(j.ok===true))throw 0;});})
.then(function(){form.reset();done.innerHTML='<strong>Request received.</strong> We will email your free one-page mini GEO report with the top 3 gaps and next step.';})
.catch(function(){done.innerHTML='<strong>Your request was not sent.</strong> Please try again, or email <a href="mailto:support@forgelabai.tech">support@forgelabai.tech</a>.';})
.finally(function(){if(window.turnstile&&turnstile.reset){try{turnstile.reset('#free-sample-turnstile');}catch(e){}}btn.disabled=false;btn.textContent='Send free sample request';});});
