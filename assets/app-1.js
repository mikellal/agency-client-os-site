
"use strict";
const $=s=>document.querySelector(s), money=n=>"$"+Number(n||0).toLocaleString(undefined,{maximumFractionDigits:0});
const sampleData=()=>({leads:[
{id:1,name:"Sarah Mitchell",company:"Bloom Skincare",value:8500,stage:"Proposal",due:"2026-12-18"},
{id:2,name:"Omar Haddad",company:"FitFuel Gyms",value:6200,stage:"Qualified",due:"2026-12-16"},
{id:3,name:"Lena Brooks",company:"Northwind Dental",value:12000,stage:"Won",due:"2026-12-10"},
{id:4,name:"Marco Ruiz",company:"Casa Verde Hotels",value:9800,stage:"New",due:"2026-12-20"},
{id:5,name:"Priya Nair",company:"CloudNest SaaS",value:15000,stage:"Proposal",due:"2026-12-19"}],
campaigns:[
{id:1,name:"Winter Glow Launch",channel:"Instagram",reach:148200,leads:842,spend:1260},
{id:2,name:"Search — Dental Implants",channel:"Google Ads",reach:38200,leads:391,spend:2140},
{id:3,name:"Retargeting Q4",channel:"Facebook",reach:76400,leads:512,spend:890},
{id:4,name:"Newsletter December",channel:"Email",reach:18900,leads:204,spend:60}],
sales:[
{id:1,rep:"Alex Carter",month:"2026-12",amount:18980,target:20000},
{id:2,rep:"Maya Chen",month:"2026-12",amount:16450,target:18000},
{id:3,rep:"Jordan Lee",month:"2026-12",amount:11230,target:15000}]});
let state;
try{state=JSON.parse(localStorage.getItem("aco_data_v1"))||null}catch(e){state=null}
if(!state||!state.mine)state={mode:"sample",sample:sampleData(),mine:{leads:[],campaigns:[],sales:[]}};
let editId={leads:null,campaigns:null,sales:null};
const db=()=>state[state.mode];
const save=()=>localStorage.setItem("aco_data_v1",JSON.stringify(state));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function render(){
 const d=db();
 $("#sampleToggle").checked=state.mode==="sample";
 const open=d.leads.filter(l=>!["Won","Lost"].includes(l.stage));
 const pipe=open.reduce((a,l)=>a+ +l.value,0), won=d.leads.filter(l=>l.stage==="Won").reduce((a,l)=>a+ +l.value,0);
 const reach=d.campaigns.reduce((a,c)=>a+ +c.reach,0), mLeads=d.campaigns.reduce((a,c)=>a+ +c.leads,0);
 const sales=d.sales.reduce((a,s)=>a+ +s.amount,0), target=d.sales.reduce((a,s)=>a+ +s.target,0);
 $("#kpis").innerHTML=[[money(pipe),"Open pipeline"],[money(won),"Won deals"],[reach.toLocaleString(),"Campaign reach"],[mLeads.toLocaleString(),"Marketing leads"],[money(sales),"Sales this period"],[(target?Math.round(sales/target*100):0)+"%","Of sales target"],[open.length,"Open leads"],[d.campaigns.length,"Active campaigns"]]
 .map(x=>`<div class="card kpi"><b>${x[0]}</b><span>${x[1]}</span></div>`).join("");
 const stages=["New","Qualified","Proposal","Won","Lost"];
 $("#pipeChart").innerHTML=stages.map(st=>{const v=d.leads.filter(l=>l.stage===st).reduce((a,l)=>a+ +l.value,0);const mx=Math.max(1,...stages.map(s2=>d.leads.filter(l=>l.stage===s2).reduce((a,l)=>a+ +l.value,0)));
 return `<p><b>${st}</b> · ${money(v)}</p><div class="bar"><i style="width:${Math.round(v/mx*100)}%"></i></div>`}).join("");
 drawChart(d);
 $("#leadRows").innerHTML=d.leads.map(l=>`<tr><td>${esc(l.name)}</td><td>${esc(l.company)}</td><td>${money(l.value)}</td><td>${esc(l.stage)}</td><td>${esc(l.due)}</td><td><button class="btn ghost small" data-edit="leads:${l.id}">Edit</button> <button class="btn danger small" data-del="leads:${l.id}">Delete</button></td></tr>`).join("")||`<tr><td colspan="6" class="mut">No leads yet — add one above or import CSV.</td></tr>`;
 $("#campRows").innerHTML=d.campaigns.map(c=>`<tr><td>${esc(c.name)}</td><td>${esc(c.channel)}</td><td>${(+c.reach).toLocaleString()}</td><td>${(+c.leads).toLocaleString()}</td><td>${money(c.spend)}</td><td>${c.leads?money(c.spend/c.leads):"—"}</td><td><button class="btn ghost small" data-edit="campaigns:${c.id}">Edit</button> <button class="btn danger small" data-del="campaigns:${c.id}">Delete</button></td></tr>`).join("")||`<tr><td colspan="7" class="mut">No campaigns yet.</td></tr>`;
 $("#saleRows").innerHTML=d.sales.map(s=>{const p=s.target?Math.min(100,Math.round(s.amount/s.target*100)):0;return `<div style="margin:14px 0"><b>${esc(s.rep)}</b> · ${esc(s.month)} · ${money(s.amount)} / ${money(s.target)} (${p}%) <button class="btn ghost small" data-edit="sales:${s.id}">Edit</button> <button class="btn danger small" data-del="sales:${s.id}">Delete</button><div class="bar" style="margin-top:6px"><i style="width:${p}%"></i></div></div>`}).join("")||`<p class="mut">No sales records yet.</p>`;
 $("#reportBox").innerHTML=`<p><b>Pipeline:</b> ${money(pipe)} open across ${open.length} leads · <b>Won:</b> ${money(won)}</p>
 <p><b>Marketing:</b> ${reach.toLocaleString()} reach, ${mLeads.toLocaleString()} leads${mLeads?", "+money(d.campaigns.reduce((a,c)=>a+ +c.spend,0)/mLeads)+" average cost per lead":""}</p>
 <p><b>Sales:</b> ${money(sales)} of ${money(target)} target (${target?Math.round(sales/target*100):0}%)</p>`;
 save();
}
function drawChart(d){
 const cv=$("#mktChart"),ctx=cv.getContext("2d");ctx.clearRect(0,0,cv.width,cv.height);
 const by={};d.campaigns.forEach(c=>by[c.channel]=(by[c.channel]||0)+ +c.reach);
 const rows=Object.entries(by),mx=Math.max(1,...rows.map(r=>r[1]));
 rows.forEach((r,i)=>{const y=24+i*52,h=30,w=(cv.width-170)*r[1]/mx;
 ctx.fillStyle="#0e7490";ctx.fillRect(130,y,w,h);ctx.fillStyle="#102a33";ctx.font="14px system-ui";
 ctx.fillText(r[0],8,y+20);ctx.fillText(r[1].toLocaleString(),140+w,y+20);});
 if(!rows.length){ctx.fillStyle="#5b7480";ctx.font="15px system-ui";ctx.fillText("No campaign data yet",20,40);}
}
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>{
 document.querySelectorAll("#tabs button").forEach(x=>x.classList.toggle("on",x===b));
 document.querySelectorAll("section").forEach(s=>s.classList.toggle("on",s.id===b.dataset.t));});
$("#sampleToggle").onchange=e=>{state.mode=e.target.checked?"sample":"mine";render();};
function bindForm(formId,mod,fields){
 $(formId).onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target),rec={};
 fields.forEach(f=>rec[f]=fd.get(f));
 ["value","reach","leads","spend","amount","target"].forEach(f=>{if(f in rec)rec[f]=Number(rec[f]||0)});
 if(editId[mod]){Object.assign(db()[mod].find(r=>r.id===editId[mod]),rec);editId[mod]=null;}
 else{rec.id=Date.now();db()[mod].push(rec);}
 e.target.reset();render();};
}
bindForm("#leadForm","leads",["name","company","value","stage","due"]);
bindForm("#campForm","campaigns",["name","channel","reach","leads","spend"]);
bindForm("#saleForm","sales",["rep","month","amount","target"]);
document.body.addEventListener("click",e=>{
 const del=e.target.dataset.del,ed=e.target.dataset.edit;
 if(del){const[mod,id]=del.split(":");state[state.mode][mod]=db()[mod].filter(r=>r.id!=id);render();}
 if(ed){const[mod,id]=ed.split(":");const rec=db()[mod].find(r=>r.id==id);editId[mod]=rec.id;
  const form={leads:"#leadForm",campaigns:"#campForm",sales:"#saleForm"}[mod];
  Object.entries(rec).forEach(([k,v])=>{const el=$(form+" [name='"+k+"']");if(el)el.value=v;});
  document.querySelector(`#tabs button[data-t="${{leads:"crm",campaigns:"mkt",sales:"sales"}[mod]}"]`).click();}
});
const csvEsc=v=>`"${String(v??"").replace(/"/g,'""')}"`;
$("#exportBtn").onclick=()=>{
 const mod=$("#csvModule").value,rows=db()[mod];
 const cols=rows.length?Object.keys(rows[0]).filter(c=>c!=="id"):{leads:["name","company","value","stage","due"],campaigns:["name","channel","reach","leads","spend"],sales:["rep","month","amount","target"]}[mod];
 const csv=[cols.join(","),...rows.map(r=>cols.map(c=>csvEsc(r[c])).join(","))].join("\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="agency-client-os-"+mod+".csv";a.click();URL.revokeObjectURL(a.href);};
$("#importFile").onchange=e=>{
 const f=e.target.files[0];if(!f)return;const mod=$("#csvModule").value;
 f.text().then(t=>{const lines=t.trim().split(/\r?\n/);if(lines.length<2)return;
 const cols=lines[0].split(",").map(c=>c.trim().replace(/^"|"$/g,""));
 lines.slice(1).forEach(line=>{const vals=line.match(/("([^"]|"")*"|[^,]*)/g).filter((_,i)=>i%2===0).map(v=>v.replace(/^"|"$/g,"").replace(/""/g,'"'));
 const rec={id:Date.now()+Math.random()};cols.forEach((c,i)=>{rec[c]=isNaN(vals[i])||vals[i]===""?vals[i]:Number(vals[i]);});
 if(mod==="leads"&&!rec.stage)rec.stage="New";db()[mod].push(rec);});
 render();alert("CSV imported into "+mod+".");});e.target.value="";};
$("#copyReport").onclick=()=>navigator.clipboard.writeText($("#reportBox").innerText).then(()=>alert("Report copied."));

// License keys: ACO-XXXX-XXXX-XXXX, last 2 chars are a base36 checksum of the 10-char payload.
function validKey(raw){
 const k=String(raw||"").trim().toUpperCase();
 if(!/^ACO-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(k))return false;
 const body=k.replace(/-/g,"").slice(3),payload=body.slice(0,10),chk=body.slice(10);
 const C="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";let s=0;
 for(let i=0;i<payload.length;i++)s+=(i+1)*payload.charCodeAt(i);
 s%=1296;return chk===C[Math.floor(s/36)]+C[s%36];
}
function licUI(){
 const lic=localStorage.getItem("aco_license");
 $("#licPill").textContent=lic?"Licensed ✓ "+lic.slice(0,8)+"…":"Demo mode";
}
$("#activateBtn").onclick=()=>$("#gate").classList.add("on");
$("#licDemo").onclick=()=>$("#gate").classList.remove("on");
$("#licGo").onclick=()=>{
 const k=$("#licKey").value.trim().toUpperCase();
 if(validKey(k)){localStorage.setItem("aco_license",k);$("#licErr").innerHTML="<span class='ok'>License activated. Thank you!</span>";licUI();
 setTimeout(()=>$("#gate").classList.remove("on"),700);}
 else $("#licErr").textContent="That key is not valid. Check it and try again, or email support.";
};
if(!localStorage.getItem("aco_license")&&!sessionStorage.getItem("aco_demo_seen")){$("#gate").classList.add("on");sessionStorage.setItem("aco_demo_seen","1");}
licUI();render();

;document.querySelector("[data-print]")?.addEventListener("click",()=>window.print());
