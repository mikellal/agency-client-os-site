(function(){
var f=document.getElementById('review-form');if(!f)return;
var done=document.getElementById('review-done');
var map={'shopify-cro':0,'shopify-speed':1,'klaviyo-email-flows':2,'accessibility-ada-wcag':3,'catalog-cleanup':4,'product-descriptions':5,'theme-upgrade':6,'tiktok-shop-setup':7};
var q=new URLSearchParams(location.search).get('service');
if(q&&q in map){document.getElementById('service').selectedIndex=map[q];}
f.addEventListener('submit',function(e){e.preventDefault();
if(!f.checkValidity()){f.reportValidity();return;}
var ts=f.querySelector('[name="cf-turnstile-response"]');
if(!ts||!ts.value){done.textContent='Please complete the security check above, then send again.';return;}
var btn=f.querySelector('button[type="submit"]');
btn.disabled=true;var label=btn.textContent;btn.textContent='Sending...';
done.textContent='Sending your request securely from this page...';
var data=new FormData(f);
var svc=document.getElementById('service').value;
data.append('_subject','Shopify store review request - '+svc);
data.append('offer','Shopify store review request - '+svc);
data.append('source_page',location.href);
/* Attribution: which introduction/email brought this request. URL parameters
   win; otherwise the session's first-touch landing parameters. These fields
   are recorded with the lead and shown in the notification email. */
(function(){var q=new URLSearchParams(location.search);var stored={};
try{stored=JSON.parse(sessionStorage.getItem('fl_attribution')||'{}');}catch(e){}
['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){
var v=q.get(k)||stored[k];if(v)data.append(k,String(v).slice(0,120));});
if(stored.landing_page)data.append('landing_page',stored.landing_page);
if(stored.referrer)data.append('referrer',stored.referrer);})();
if(window.flTrack)window.flTrack('review_request_submit',{service:svc});
fetch('https://forgelab-leads.mikellaly1520.workers.dev/application',{method:'POST',body:data,headers:{'Accept':'application/json'}})
.then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok||!(j.ok===true))throw new Error('send failed');return j;});})
.then(function(){f.reset();done.innerHTML='<strong>Request received.</strong> Thank you - ForgeLab AI will reply by email with a fit check and, if it fits, the written scope, price and timeline before any invoice.';done.scrollIntoView({behavior:'smooth',block:'center'});if(window.flTrack)window.flTrack('review_request_success',{service:svc});})
.catch(function(){done.innerHTML='<strong>Your request was not sent.</strong> Please try again, or email <a href="mailto:support@forgelabai.tech"><b>support@forgelabai.tech</b></a> directly.';})
.finally(function(){if(window.turnstile&&turnstile.reset){try{turnstile.reset('#review-turnstile');}catch(e){}}btn.disabled=false;btn.textContent=label;});
});
})();
