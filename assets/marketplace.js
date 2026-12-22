(function(){
"use strict";
var search=document.getElementById('mp-search');
if(search){
  var cards=Array.prototype.slice.call(document.querySelectorAll('[data-cat]'));
  var empty=document.getElementById('mp-empty');
  search.addEventListener('input',function(){
    var q=search.value.trim().toLowerCase(),visible=0;
    cards.forEach(function(c){
      var show=!q||c.getAttribute('data-cat').toLowerCase().indexOf(q)>-1;
      c.style.display=show?'':'none';if(show)visible++;
    });
    if(empty)empty.style.display=visible?'none':'block';
  });
  var go=document.getElementById('mp-search-go');
  if(go)go.addEventListener('click',function(){
    var q=search.value.trim();
    location.href='/products/'+(q?'?q='+encodeURIComponent(q):'');
  });
}
var form=document.getElementById('seller-form');
if(form){
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var done=document.getElementById('seller-done');
    var btn=form.querySelector('button[type="submit"]');
    var ts=form.querySelector('[name="cf-turnstile-response"]');
    done.style.display='block';
    if(!ts||!ts.value){done.textContent='Please complete the security check above, then send again.';return;}
    btn.disabled=true;btn.textContent='Sending…';
    done.textContent='Sending your application from this page…';
    var data=new FormData(form);
    data.append('_subject','Marketplace seller application - ForgeLab AI');
    data.append('_template','table');
    data.append('_captcha','false');
    data.append('source_page',location.href);
    data.append('application_type','marketplace-seller');
    fetch('https://forgelab-leads.mikellaly1520.workers.dev/application',{method:'POST',body:data,headers:{'Accept':'application/json'}})
    .then(function(r){return r.json().catch(function(){return{};}).then(function(j){if(!r.ok||!(j.ok===true))throw new Error('send failed');});})
    .then(function(){form.reset();done.innerHTML='<strong>Application received.</strong> We review every application manually and reply by email. No listing fee is charged.';})
    .catch(function(){done.innerHTML='<strong>Your application was not sent.</strong> Please try again, or email <a href="mailto:support@forgelabai.tech">support@forgelabai.tech</a>.';})
    .finally(function(){
      if(window.turnstile&&turnstile.reset){try{turnstile.reset('#seller-turnstile');}catch(err){}}
      btn.disabled=false;btn.textContent='Apply to sell on ForgeLab';
    });
  });
}
})();
