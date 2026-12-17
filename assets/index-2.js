
(function(){
"use strict";
var KEY="forgelab_cart_v1", SUPPORT="support@forgelabai.tech", BRL_PER_USD=5.78;
var pt=document.documentElement.lang&&document.documentElement.lang.toLowerCase().indexOf("pt")===0;
var T=pt?{cart:"Carrinho",empty:"Seu carrinho está vazio.",remove:"Remover",total:"Total",name:"Seu nome",email:"E-mail para entrega",checkout:"Finalizar — pagar com segurança",note:"Pagamento seguro via Pocketsflow em USD. Preços em reais são convertidos a US$ 1 = R$ 5,78 e o total exato em USD é mostrado antes do pagamento.",err:"Preencha seu nome.",pay:"Continuar para o pagamento seguro",back:"Voltar ao carrinho",confirmTitle:"Antes de pagar",enterTotal:"Na página de pagamento, insira este total exato:",nameField:"No campo Name (nome), escreva exatamente:",copy:"Copiar",copied:"Copiado ✓",subject:"Pedido ForgeLab AI",hello:"Olá ForgeLab AI, quero comprar:",added:"Adicionado ✓",brlTotal:"Total em reais:",checkoutUSD:"Total no checkout (USD):",enterUSD:"Na página de pagamento, insira este total exato em dólares americanos (USD):",doNotEnterBRL:"Não insira o valor em reais no campo em USD.",rateNote:"Conversão fixa desta loja: US$ 1 = R$ 5,78. Seu banco/cartão pode aplicar a própria conversão e taxas, então o valor final em reais pode variar um pouco."}:
{cart:"Your cart",empty:"Your cart is empty.",remove:"Remove",total:"Total",name:"Your name",email:"Delivery email",checkout:"Checkout — pay securely",note:"Secure checkout via Pocketsflow in USD. BRL prices convert at US$1 = R$5.78 and the exact USD total is shown before payment.",err:"Please enter your name.",pay:"Continue to secure payment",back:"Back to cart",confirmTitle:"Before you pay",enterTotal:"On the payment page, enter this exact total:",nameField:"In the Name field, write exactly:",copy:"Copy",copied:"Copied ✓",subject:"ForgeLab AI order",hello:"Hi ForgeLab AI, I want to order:",added:"Added ✓",brlTotal:"Total in Brazilian reais:",checkoutUSD:"Checkout total (USD):",enterUSD:"On the payment page, enter this exact total in US dollars (USD):",doNotEnterBRL:"Do not enter the BRL amount in the USD field.",rateNote:"Store conversion: US$1 = R$5.78. Your bank/card may apply its own conversion and fees, so the final BRL amount may vary slightly."};
function clean(s,n){return String(s==null?"":s).replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,n||140)}
function validItem(x){
 if(!x||typeof x!=="object")return null;
 var name=clean(x.name,140), variant=clean(x.variant,60), cur=x.currency==="BRL"?"BRL":"USD";
 var price=Number(x.price), qty=Math.floor(Number(x.qty));
 if(!name||!isFinite(price)||price<0||price>100000||!isFinite(qty))return null;
 qty=Math.max(1,Math.min(99,qty));
 return {id:clean(x.id,180)||(name+"|"+variant+"|"+cur+"|"+price),name:name,variant:variant,currency:cur,price:Math.round(price*100)/100,qty:qty};
}
function load(){try{var a=JSON.parse(localStorage.getItem(KEY)||"[]");if(!Array.isArray(a))return[];return a.map(validItem).filter(Boolean).slice(0,100)}catch(e){return[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}}
var cart=load();
function money(cur,v){return cur==="BRL"?"R$ "+v.toFixed(2):"$"+v.toFixed(2)}
function totals(){var t={};cart.forEach(function(i){t[i.currency]=(t[i.currency]||0)+i.price*i.qty});return t}
function checkoutUSD(t){return Math.round(((t.USD||0)+((t.BRL||0)/BRL_PER_USD))*100)/100}
var FIXED_CHECKOUTS=[
 {names:["all-in-one ai business bundle"],price:179.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b0b25b65026bf701f85a"},
 {names:["ai business courses bundle"],price:49.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b0ea5b65026bf7020491"},
 {names:["ai ebooks bundle"],price:29.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b0fa5b65026bf7020b6e"},
 {names:["luxury website templates bundle"],price:149.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b1095b65026bf7020f36"},
 {names:["agency client os"],price:49,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b1265b65026bf702176f"},
 {names:["agency client os"],price:79,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b1385b65026bf7021d5a"},
 {names:["first sale sprint","first sale sprint: 50 ai prompts + templates to sell your digital product this week"],price:9,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b1485b65026bf70220f7"},
 {names:["ai business club","ai business club \u2014 monthly subscription","ai business club - monthly subscription"],price:19,url:"https://forgelabai.pocketsflow.com/checkout?subscriptionId=6b21b1605b65026bf7022d44"},
 {names:["ai automation mega bundle"],price:69.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b67e5b65026bf70338e6"},
 {names:["content creator growth bundle"],price:59.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b68f5b65026bf7033f4f"},
 {names:["ecommerce seller bundle"],price:69.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b6a55b65026bf70345a4"},
 {names:["freelancer agency bundle"],price:59.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b6b65b65026bf7034a1a"},
 {names:["digital product creator bundle"],price:79.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b6d65b65026bf7035101"},
 {names:["chatgpt & ai agents automation"],price:24.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b6ea5b65026bf7035547"},
 {names:["ai digital marketing & content systems"],price:24.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b6f95b65026bf70359b7"},
 {names:["build & sell digital products with ai tools"],price:24.99,url:"https://forgelabai.pocketsflow.com/checkout?productId=6b21b70d5b65026bf7035ed5"}
];
function fixedCheckout(){
 if(cart.length!==1||cart[0].qty!==1||cart[0].currency!=="USD")return "";
 var item=cart[0],name=item.name.toLowerCase();
 for(var i=0;i<FIXED_CHECKOUTS.length;i++){
  var f=FIXED_CHECKOUTS[i];
  if(Math.round(item.price*100)===Math.round(f.price*100)&&f.names.indexOf(name)!==-1)return f.url;
 }
 return "";
}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
var btn=el("button","","🛒 "+T.cart+" (0)");btn.id="fl-cart-btn";btn.type="button";btn.setAttribute("aria-label",T.cart);
var overlay=el("div");overlay.id="fl-cart-overlay";
var drawer=el("aside");drawer.id="fl-cart-drawer";drawer.setAttribute("aria-label",T.cart);
var head=el("div","fl-cart-head");head.appendChild(el("h2","",T.cart));
var x=el("button","fl-x","×");x.type="button";x.setAttribute("aria-label","Close");head.appendChild(x);
var items=el("div");items.id="fl-cart-items";
var foot=el("div","fl-cart-foot");
var totalsBox=el("div");foot.appendChild(totalsBox);
var nameLabel=el("label","fl-cart-form",T.name), nameInput=document.createElement("input");
nameInput.type="text";nameInput.maxLength=80;nameInput.autocomplete="name";nameInput.required=true;nameLabel.appendChild(nameInput);foot.appendChild(nameLabel);
var err=el("div","fl-err fl-cart-form");foot.appendChild(err);
var checkout=el("button","",T.checkout);checkout.id="fl-checkout";checkout.type="button";checkout.className="fl-cart-form";foot.appendChild(checkout);
foot.appendChild(el("div","fl-note fl-cart-form",T.note));
var confirmBox=el("div","fl-confirm");confirmBox.hidden=true;foot.appendChild(confirmBox);
drawer.appendChild(head);drawer.appendChild(items);drawer.appendChild(foot);
document.body.appendChild(btn);document.body.appendChild(overlay);document.body.appendChild(drawer);var toast=el("div");toast.id="fl-cart-toast";toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");document.body.appendChild(toast);var toastTimer=null;function showToast(msg){toast.textContent=msg;toast.classList.add("show");btn.classList.remove("fl-pulse");void btn.offsetWidth;btn.classList.add("fl-pulse");clearTimeout(toastTimer);toastTimer=setTimeout(function(){toast.classList.remove("show")},2200)}
var savedScrollY=0,isOpen=false;
function open(){if(isOpen)return;isOpen=true;savedScrollY=window.scrollY||window.pageYOffset||0;document.documentElement.classList.add("fl-cart-open");document.body.classList.add("fl-cart-open");document.body.style.top=(-savedScrollY)+"px";drawer.classList.add("open");overlay.classList.add("open")}
function close(){if(!isOpen)return;isOpen=false;drawer.classList.remove("open");overlay.classList.remove("open");document.documentElement.classList.remove("fl-cart-open");document.body.classList.remove("fl-cart-open");document.body.style.top="";window.scrollTo(0,savedScrollY)}
overlay.addEventListener("touchmove",function(e){e.preventDefault()},{passive:false});
btn.onclick=open;overlay.onclick=close;x.onclick=close;
document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
function render(){
 var count=cart.reduce(function(a,i){return a+i.qty},0);
 btn.textContent="🛒 "+T.cart+" ("+count+")";
 items.textContent="";
 if(!cart.length)items.appendChild(el("p","",T.empty));
 cart.forEach(function(item,idx){
  var box=el("div","fl-item");
  box.appendChild(el("div","fl-item-name",item.name));
  if(item.variant)box.appendChild(el("div","fl-item-var",item.variant));
  var row=el("div","fl-row"), qty=el("div","fl-qty");
  var minus=el("button","","−");minus.type="button";minus.setAttribute("aria-label","Decrease quantity");
  var q=el("span","",String(item.qty));
  var plus=el("button","","+");plus.type="button";plus.setAttribute("aria-label","Increase quantity");
  minus.onclick=function(){item.qty--;if(item.qty<1)cart.splice(idx,1);save();render()};
  plus.onclick=function(){item.qty=Math.min(99,item.qty+1);save();render()};
  qty.appendChild(minus);qty.appendChild(q);qty.appendChild(plus);row.appendChild(qty);
  row.appendChild(el("strong","",money(item.currency,item.price*item.qty)));
  var rem=el("button","fl-remove",T.remove);rem.type="button";
  rem.onclick=function(){cart.splice(idx,1);save();render()};
  row.appendChild(rem);box.appendChild(row);items.appendChild(box);
 });
 totalsBox.textContent="";
 var t=totals(), curs=Object.keys(t);
 if(!curs.length)totalsBox.appendChild(el("div","fl-total",T.total+": $0.00"));
 curs.forEach(function(cur){totalsBox.appendChild(el("div","fl-total",T.total+": "+money(cur,t[cur])))});
 if(t.BRL)totalsBox.appendChild(el("div","fl-total",T.checkoutUSD+" $"+checkoutUSD(t).toFixed(2)));
 checkout.disabled=!cart.length;
}
document.querySelectorAll(".fl-add").forEach(function(b){
 b.addEventListener("click",function(){
  var variant=clean(b.dataset.variant,60), price=Number(b.dataset.price), cur=b.dataset.currency==="BRL"?"BRL":"USD";
  var sel=b.parentElement?b.parentElement.querySelector(".fl-variant"):null;
  if(sel){var o=sel.options[sel.selectedIndex];price=Number(o.value);variant=clean(o.dataset.label,60)}
  var item=validItem({name:b.dataset.name,variant:variant,currency:cur,price:price,qty:1});
  if(!item)return;
  var found=cart.find(function(i){return i.id===item.id});
  if(found)found.qty=Math.min(99,found.qty+1);else cart.push(item);
  save();render();showToast(T.added+" — "+item.name);
  var old=b.textContent;b.textContent=T.added;setTimeout(function(){b.textContent=old},1200);
 });
});
checkout.onclick=function(){
 var direct=fixedCheckout();
 if(direct){err.textContent="";window.location.href=direct;return}
 var name=clean(nameInput.value,80);
 if(!cart.length||!name){err.textContent=T.err;return}
 if(cart.every(function(i){return i.currency==="USD"})){
  checkout.disabled=true;err.textContent="Preparing secure checkout…";
  fetch("https://forgelab-cart.mikellaly1520.workers.dev/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:cart.map(function(i){return{name:i.name,qty:i.qty,price:i.price}})})})
  .then(function(r){return r.json().then(function(d){if(!r.ok||!d.url)throw new Error(d.error||"Checkout failed");window.location.href=d.url})})
  .catch(function(e){checkout.disabled=false;err.textContent=e.message||"Checkout failed. Please try again."});
  return;
 }
 err.textContent="";
 confirmBox.textContent="";
 confirmBox.appendChild(el("h3","",T.confirmTitle));
 var t=totals();
 if(t.BRL){confirmBox.appendChild(el("p","",T.brlTotal+" "+money("BRL",t.BRL)));confirmBox.appendChild(el("p","",T.enterUSD));confirmBox.appendChild(el("div","fl-big","$"+checkoutUSD(t).toFixed(2)+" USD"));confirmBox.appendChild(el("p","",T.doNotEnterBRL));confirmBox.appendChild(el("p","",T.rateNote))}
 else{confirmBox.appendChild(el("p","",T.enterTotal));Object.keys(t).forEach(function(cur){confirmBox.appendChild(el("div","fl-big",money(cur,t[cur])))})}
 confirmBox.appendChild(el("p","",T.nameField));
 var nameText=(name+" \u2014 "+cart.map(function(i){return i.name+(i.variant?" ("+i.variant+")":"")+" x"+i.qty}).join(", ")).slice(0,300);
 confirmBox.appendChild(el("div","fl-namefield",nameText));
 var copyBtn=el("button","fl-secondary",T.copy);copyBtn.type="button";
 copyBtn.onclick=function(){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(nameText).then(function(){copyBtn.textContent=T.copied},function(){})} };
 confirmBox.appendChild(copyBtn);
 var pay=el("a","fl-pay",T.pay);pay.href="https://forgelabai.pocketsflow.com/forgelab-cart-checkout";pay.rel="noopener noreferrer";
 confirmBox.appendChild(pay);
 var back=el("button","fl-secondary",T.back);back.type="button";
 back.onclick=function(){confirmBox.hidden=true;foot.classList.remove("fl-confirming");foot.scrollTop=0};
 confirmBox.appendChild(back);
 confirmBox.hidden=false;foot.classList.add("fl-confirming");requestAnimationFrame(function(){foot.scrollTo({top:foot.scrollHeight,behavior:"smooth"});pay.focus({preventScroll:true})});
}
render();
})();
