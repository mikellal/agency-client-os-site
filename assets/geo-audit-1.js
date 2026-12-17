
document.getElementById('runGeo').addEventListener('click',function(){
var name=document.getElementById('biz').value.trim()||'Your Business';
var rows=[['Mentioned in AI answers','— / 10 buyer prompts',0],['Cited as a source','— / 10 prompts',0],['Schema & llms.txt','Checked in audit',0],['Competitor comparison','Included',0]];
var html='<div class="eyebrow">Sample structure</div><h2 style="margin-top:12px">GEO Report — '+name.replace(/</g,'&lt;')+'</h2>';
rows.forEach(function(r){html+='<p><strong>'+r[0]+':</strong> '+r[1]+'</p>'});
html+='<p class="small">This preview shows structure only — no fake scores. Your $297 audit contains your real results.</p>';
document.getElementById('geoPanel').innerHTML=html;});
