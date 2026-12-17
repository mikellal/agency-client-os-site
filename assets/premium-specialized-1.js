
var N=[
{t:"Clinic Growth System",h:"A calmer smile, booked in 30 seconds.",p:"Treatment pages with prices, doctor proof, reviews and evening-slot booking — built for dental, aesthetic and medical clinics that live on filled calendars.",b:"Book a visit"},
{t:"Real Estate Growth System",h:"Listings that turn into viewings.",p:"Property pages with galleries, area guides, mortgage calculators and instant viewing requests — plus lead follow-up so no buyer goes cold.",b:"Book a viewing"},
{t:"Restaurant Growth System",h:"Tables booked. Orders flowing.",p:"Menu, reservations, private events and delivery links in one mouth-watering site, with content that fills quiet weeknights.",b:"Reserve a table"},
{t:"Coach & Creator Growth System",h:"Calls booked while you create.",p:"Offer pages, application forms, content engine and client system — so your audience becomes booked calls and paid programs.",b:"Apply to work together"}];
var panel=document.getElementById('nichePanel');
function show(i){var n=N[i];panel.innerHTML='<div class="eyebrow">'+n.t+'</div><h2 style="margin-top:12px">'+n.h+'</h2><p class="lead">'+n.p+'</p><p><a class="btn" href="#apply">'+n.b+' — Start Your Build</a></p><p class="small">Demo structure — your build uses your brand, services and prices.</p>';
document.querySelectorAll('.tab').forEach(function(b,j){b.classList.toggle('on',i===j)})}
document.querySelectorAll('.tab').forEach(function(b){b.addEventListener('click',function(){show(+b.dataset.n)})});show(0);
