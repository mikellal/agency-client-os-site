/* Ask ForgeLab — free on-site assistant. Rule-based, no paid API.
   Answers only from published ForgeLab AI site content. Lead capture via
   ForgeLab Cloudflare Worker endpoint; records in KV and emails the team. */
(function(){
"use strict";
if(window.__askForgeLab)return;window.__askForgeLab=1;
var SUPPORT="support@forgelabai.tech";
var CATALOG=[
["ForgeLab Premium Growth System","$1,499","Flexible general version of the same $1,499 core service: website/store + 30-day AI content + client & lead system + library + launch support + sales-copy polish. Contract/invoice before deposit; 50/50; 5–7 business days after deposit + assets/access.","/premium/"],
["Premium Specialized (Clinics, Real Estate, Restaurants, Coaches)","$1,499","Same $1,499 core service as Premium, tailored to clinics/dental/cosmetic, real estate, restaurants/cafes or coaches/creators. Not a bigger package. Contract/invoice before deposit; 50/50; 5–7 business days after deposit + assets/access.","/premium-specialized/"],
["GEO Audit","$297","Audit $297 · Fix Pack $497 · Monitoring $99/mo. Audit delivered in 3 business days.","/geo-audit/"],
["AI Receptionist","$499 setup + $79/mo","Answers on WhatsApp, Instagram and your website 24/7, books appointments, sends payment links. Live in 3–5 days. Cancel anytime.","/ai-receptionist/"],
["All-in-One AI Business Bundle","$179.99","Bundle","/products/all-in-one-ai-business-bundle/"],["Luxury Website Templates Bundle","$149.99","Bundle","/products/luxury-website-templates-bundle/"],
["AI Business Courses Bundle","$49.99","Bundle","/products/ai-business-courses-bundle/"],["AI eBooks Bundle","$29.99","Bundle","/products/ai-ebooks-bundle/"],
["AI Business Club — Monthly Subscription","$19/mo","Subscription","/products/ai-business-club-monthly-subscription/"],["AI Automation Mega Bundle","$69.99","Bundle","/products/ai-automation-mega-bundle/"],
["Content Creator Growth Bundle","$59.99","Bundle","/products/content-creator-growth-bundle/"],["Ecommerce Seller Bundle","$69.99","Bundle","/products/ecommerce-seller-bundle/"],
["Freelancer Agency Bundle","$59.99","Bundle","/products/freelancer-agency-bundle/"],["Digital Product Creator Bundle","$79.99","Bundle","/products/digital-product-creator-bundle/"],
["ChatGPT & AI Agents Automation (course)","$24.99","Course","/products/chatgpt-and-ai-agents-automation/"],["AI Digital Marketing & Content Systems (course)","$24.99","Course","/products/ai-digital-marketing-and-content-systems/"],
["Build & Sell Digital Products with AI Tools (course)","$24.99","Course","/products/build-and-sell-digital-products-with-ai-tools/"],
["Launch Your First Digital Product in 14 Days (eBook)","$19","eBook","/products/launch-your-first-digital-product-in-14-days/"],["Shopify Store That Sells (eBook)","$19","eBook","/products/shopify-store-that-sells/"],
["AI Content System (eBook)","$14","eBook","/products/ai-content-system/"],
["NOIR Luxury Perfume Website Template","$79","Template","/products/noir-luxury-perfume-website-template/"],["VELAIRE Luxury Fashion Website Template","$79","Template","/products/velaire-luxury-fashion-website-template/"],
["NOVARIS Agency Website Template","$59","Template","/products/novaris-agency-website-template/"],["SAFFRON Restaurant Website Template","$59","Template","/products/saffron-restaurant-website-template/"],
["AI Prompts for Business","$19","Toolkit","/products/ai-prompts-for-business/"],["Instagram Content System","$19","Toolkit","/products/instagram-content-system/"],
["Freelancer Client System","$39","Toolkit","/products/freelancer-client-system/"],["Excel Business Dashboard","$39","Toolkit","/products/excel-business-dashboard/"],
["Shopify Conversion Checklist","$19","Toolkit","/products/shopify-conversion-checklist/"],["Social Media Templates","$29","Toolkit","/products/social-media-templates/"],
["AI Video Shorts System","$29","Toolkit","/products/ai-video-shorts-system/"],["Digital Product Launch Kit","$49","Toolkit","/products/digital-product-launch-kit/"],
["AI Email Marketing Toolkit","$19","Toolkit","/products/ai-email-marketing-toolkit/"],["AI Sales Scripts Toolkit","$19","Toolkit","/products/ai-sales-scripts-toolkit/"],
["AI SEO Content Toolkit","$24","Toolkit","/products/ai-seo-content-toolkit/"],["AI Customer Support Toolkit","$19","Toolkit","/products/ai-customer-support-toolkit/"],
["AI Productivity Planner Toolkit","$14","Toolkit","/products/ai-productivity-planner-toolkit/"],
["AgencyLaunch Theme","$59","Web app/theme","/products/agencylaunch-theme/"],["AdPulse","$39","Web app","/products/adpulse/"],["ArcadeForge","$24","Web app","/products/arcadeforge/"],
["AurumBank","$39","Web app","/products/aurumbank/"],["BlockRealm","$25","Web app","/products/blockrealm/"],["CampusCore","$39","Web app","/products/campuscore/"],
["CardForge","$28","Web app","/products/cardforge/"],["CertForge — Certificate Generator","$28","Web app","/products/certforge-certificate-generator/"],["ChatForge","$39","Web app","/products/chatforge/"],
["CineForge","$29","Web app","/products/cineforge/"],["CitePulse","$29","Web app","/products/citepulse/"],["DepotDash","$49","Web app","/products/depotdash/"],
["DocuForge","$29","Web app","/products/docuforge/"],["EventForge","$28","Web app","/products/eventforge/"],["Bookora (Flutter Booking)","$28","App","/products/bookora-flutter-booking/"],
["Fixora (Flutter Home Services)","$28","App","/products/fixora-flutter-home-services/"],["Loyalty Wallet + QR Scanner","$28","App","/products/loyalty-wallet-plus-qr-scanner/"],
["PocketTill (Flutter POS)","$28","App","/products/pockettill-flutter-pos/"],["ImportForge — WooCommerce Importer + AI SEO","$28","Plugin","/products/importforge-woocommerce-importer-plus-ai-seo/"],
["LoyaltyForge","$28","Web app","/products/loyaltyforge/"],["MailPulse","$29","Web app","/products/mailpulse/"],["MediCore","$39","Web app","/products/medicore/"],
["PageForge","$24","Web app","/products/pageforge/"],["PinForge","$28","Web app","/products/pinforge/"],["PostForge","$20","Web app","/products/postforge/"],
["PromptForge","$28","Web app","/products/promptforge/"],["QRFork","$39","Web app","/products/qrfork/"],["QueryForge","$31","Web app","/products/queryforge/"],
["RankForge","$28","Web app","/products/rankforge/"],["ReplayForge","$28","Web app","/products/replayforge/"],["ResumeForge","$28","Web app","/products/resumeforge/"],
["SignForge","$20","Web app","/products/signforge/"],["SlideForge","$29","Web app","/products/slideforge/"],["TelegramForge","$28","Web app","/products/telegramforge/"],
["TillForge","$39","Web app","/products/tillforge/"],["ToolNova","$29","Web app","/products/toolnova/"],["UptimeForge","$28","Web app","/products/uptimeforge/"],
["VibeForge","$29","Web app","/products/vibeforge/"],["VoiceForge","$28","Web app","/products/voiceforge/"],["Agency Client OS","$49","System","/products/agency-client-os/"],
["Luxury Shopify Store Design (service)","$80","Service","/products/luxury-shopify-store-design/"],["Shopify Theme Customization (service)","$80","Service","/products/shopify-theme-customization/"],
["WooCommerce / WordPress Store (service)","$80","Service","/products/woocommerce-wordpress-store/"],["Landing Page / Website Redesign (service)","$50","Service","/products/landing-page-website-redesign/"]
];
/* Styles live in /ask-forgelab.css, linked in each page head (CSP-safe; no style injection). */
var btn=document.createElement("button");btn.id="af-btn";btn.textContent="● Ask ForgeLab";btn.setAttribute("aria-label","Ask ForgeLab chat");
var panel=document.createElement("div");panel.id="af-panel";panel.setAttribute("role","dialog");panel.setAttribute("aria-label","Ask ForgeLab");
panel.innerHTML='<div id="af-head"><b>Ask ForgeLab</b><button id="af-close" aria-label="Close">×</button></div>'
+'<div id="af-msgs"></div><div id="af-quick"></div><div id="af-turnstile" style="margin:8px 12px"></div>'
+'<form id="af-form"><input id="af-input" placeholder="Ask about Premium, prices, products…" autocomplete="off"><button id="af-send">Send</button></form>';
document.body.appendChild(btn);document.body.appendChild(panel);
var msgs=panel.querySelector("#af-msgs"),input=panel.querySelector("#af-input"),quick=panel.querySelector("#af-quick");
var awaitingEmail=false,lastTopic="General enquiry",greeted=false,afTsId=null,afTsTries=0;
function renderTurnstile(){if(afTsId!==null)return;if(!window.turnstile||!turnstile.render){if(afTsTries++<20)setTimeout(renderTurnstile,500);return;}try{afTsId=turnstile.render("#af-turnstile",{sitekey:"0x4AAAAAAGzgbwW1pdDhG4SB",theme:"dark"});}catch(e){}}
function add(text,who){var d=document.createElement("div");d.className="af-m "+(who==="user"?"af-user":"af-bot");
 d.innerHTML=text.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/\[(.+?)\]\((https?:[^)\s]+|\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
 msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;}
function chips(list){quick.innerHTML="";list.forEach(function(q){var b=document.createElement("button");b.textContent=q;
 b.onclick=function(){handle(q)};quick.appendChild(b);});}
var MAIN=["Show products & prices","Sell on ForgeLab — keep 85%?","Premium $1,499 — what's included?","GEO Audit $297","AI Receptionist $499","Talk to the team"];
function catalogSearch(q){var words=q.toLowerCase().split(/[^a-z0-9]+/).filter(function(w){return w.length>2});
 var hits=CATALOG.map(function(p){var s=0,name=p[0].toLowerCase();
  words.forEach(function(w){if(name.indexOf(w)>-1)s+=2;else if(p[2].toLowerCase().indexOf(w)>-1)s+=1;});return[p,s];})
  .filter(function(x){return x[1]>1}).sort(function(a,b){return b[1]-a[1]}).slice(0,5).map(function(x){return x[0];});
 if(!hits.length)return null;
 return hits.map(function(p){return "• "+p[0]+" — "+p[1]+"\n"+p[2]+" [View]("+p[3]+")";}).join("\n\n");}
function answer(raw){var q=" "+raw.toLowerCase()+" ";
 function has(){for(var i=0;i<arguments.length;i++)if(q.indexOf(arguments[i])>-1)return true;return false;}
 if(has("talk to","contact","human","team","email you","support")){awaitingEmail=true;lastTopic="Contact request";
  return "Happy to connect you. What's your email? We'll reply from "+SUPPORT+" with the details and next steps in writing.";}
 if(has("difference","different","vs","versus","compare")&&has("premium")){lastTopic="Premium vs Premium Specialized";
  return "Premium and Premium Specialized are the same core service at the same $1,499 price — not two different packages. Both include website/store ($699), 30-day AI content ($249), client & lead system ($199), ForgeLab library ($149), launch support ($104) and sales-copy polish ($99). Both are 50/50, with written scope, contract and invoice before any deposit, delivered in 5–7 business days after the deposit plus your assets/access.\n\nPremium is the flexible general version for ecommerce, local services, agencies, creators and other businesses. Premium Specialized tailors the messaging, demo, booking/order path and content to clinics/dental/cosmetic, real estate, restaurants/cafes, or coaches/creators. Specialized is not bigger, does not cost more, and has no hidden extra features. [Premium](/premium/#premium-vs-specialized) · [Premium Specialized](/premium-specialized/#premium-vs-specialized)";}
 if(has("premium specialized","clinic","dental","real estate","restaurant","coach")){lastTopic="Premium Specialized";
  return "Premium Specialized is the same $1,499 core service as Premium, tailored for clinics/dental/cosmetic, real estate, restaurants/cafes and coaches/creators. It includes the same six parts: website/store, 30-day AI content, client & lead system, ForgeLab library, launch support and sales-copy polish. It is not a bigger package and has no hidden extra features — the difference is industry tailoring. Written scope, contract and invoice come before any deposit; payment is $749.50 to start and $749.50 after delivery, in 5–7 business days after the deposit plus your assets/access. [See Premium Specialized](/premium-specialized/)";}
 if(has("premium","done for you","done-for-you","growth system")){lastTopic="Premium Growth System";
  if(has("price","cost","how much","pay","payment","deposit"))return "Premium is $1,499 total: $749.50 to start and $749.50 only after delivery. You receive the written scope, delivery timeline, cancellation/refund terms, contract and invoice to review before paying any deposit. Cancel before work starts for a full deposit refund. After work starts, completed work may be retained and undelivered scope is refunded; if agreed scope cannot be delivered, you are refunded for the undelivered part. [Apply for Premium](/premium/#apply)";
  if(has("long","days","delivery","timeline","when"))return "Premium is delivered in 5–7 business days after both the deposit is received and we receive your brand assets, product details and access. Final mobile + desktop checks and a walkthrough are included.";
  if(has("guarantee","sales","results","refund"))return "No honest builder can guarantee your sales. What's guaranteed is the delivered system described on the Premium page — built, checked on mobile and desktop, handed over with a walkthrough. Cancel before work starts for a full deposit refund. After work starts, completed work may be retained and undelivered scope is refunded; if agreed scope cannot be delivered, you are refunded for the undelivered part.";
  if(has("start","apply","begin","order","buy")){awaitingEmail=true;return "To start: apply on the Premium page, review the demos and the written scope/contract/invoice we email you, then pay $749.50 to start your build — the remaining $749.50 is due only after delivery. [Apply here](/premium/#apply)\n\nWant us to email you the details first? Drop your email here.";}
  return "The Premium Growth System is $1,499 total, allocated as: website/store $699, 30-day AI content $249, client & lead system $199, library $149, launch support $104, sales copy polish $99. It includes:\n1) Done-for-you website/store\n2) 30-day AI content system\n3) Client & lead system with dashboard\n4) Full ForgeLab library (courses, templates, toolkits)\n5) Sales copy polish\n6) Launch support + walkthrough\n\n$749.50 to start, $749.50 after delivery, 5–7 days. [See Premium](/premium/)";}
 if(has("geo","chatgpt recommend","ai recommend","llms","schema","generative engine")){lastTopic="GEO Audit & Fix";
  return "GEO Audit is $297 (delivered in 3 business days): buyer-prompt tests across AI answers, mention/citation scores, competitor comparison and a prioritized fix list.\nFix Pack is $497 (audit fee credited) — schema, llms.txt, answer-ready pages, FAQ and citation signals.\nMonitoring is $99/mo, cancel anytime. No one can guarantee AI answers; we install the proven signals and measure monthly. [GEO Audit & Fix](/geo-audit/)";}
 if(has("receptionist","whatsapp","instagram dm","booking","answer customers","24/7")){lastTopic="AI Receptionist";
  return "AI Receptionist: $499 setup + $79/mo, cancel anytime. It answers in seconds on WhatsApp, Instagram DMs and your website — prices, hours, bookings and payment links — trained on your business, with instant human handover for anything sensitive. Live in 3–5 days after your details arrive. Monthly care covers hosting, monitoring, updates and a monthly report. [AI Receptionist](/ai-receptionist/)";}
 if(has("sell on","seller","selling","marketplace","list my","list a product")){lastTopic="Marketplace seller";
  return "ForgeLab is an emerging, marketplace-first store: the homepage (/) is the marketplace, /marketplace/ is the category and seller hub, and /products/ is the full catalog. ForgeLab AI Direct is the only seller live today, with 81 products across 7 stocked categories (Software & Apps, Bundles, Toolkits, Services, Website Templates, Courses, E-books); the other planned categories are upcoming with no products yet, and founding sellers are onboarding across 27 categories in total (7 stocked today, 20 upcoming). The proposed revenue share is 85% to the seller and 15% to ForgeLab, calculated before applicable fees — payment processing, taxes and payout/transfer fees may reduce the net amount. Payouts run through Pocketsflow Revenue Splits and are conditional on seller eligibility, identity verification, successful activation of the revenue-splitting arrangement, and a supported payout method; creating a Pocketsflow account alone does not guarantee payment. Listing is intended to be free and non-exclusive. [Become a seller](/sell/) · [Marketplace categories](/marketplace/)";}
 if(has("categor","what categories","empty categor")){lastTopic="Categories";
  return "7 categories have products today, all from ForgeLab AI Direct: Software & Apps (39), Toolkits (14), Bundles (10), Services (8), Website Templates (4), Courses (3) and E-books (3) — 81 products in total. The other 20 planned founding-seller categories (for example Graphics & Design, UI/UX, Audio, Video, Photography) have no products yet and are shown as upcoming, not as stocked shelves. [Marketplace categories](/marketplace/)";}
 if(has("services","done-for-you services","your services")){lastTopic="Services";
  return "ForgeLab services live at [Services](/services/): Premium Growth System $1,499 done-for-you, GEO Audit $297 (Fix $497, monitoring $99/mo) and AI Receptionist $499 + $79/mo. The homepage is now the marketplace; services keep their own page.";}
 if(has("affiliate","commission","partner","resell","earn")){lastTopic="Partner / affiliate";
  return "Partners earn $750 per Premium sale, plus a $1,000 bonus for 15 Premium sales in one calendar month. Commission is paid after the client receives delivery, pays in full, and the refund window passes. Want the partner details by email? Share your email here.";}
 if(has("free checklist","checklist","free sample","free"))return "Free sample: a free one-page mini GEO report by email — whether AI search can find and recommend your business, your top 3 gaps, and the next step. No payment or obligation; send your website/business name via [Free Checklist](/free-checklist/) or support@forgelabai.tech.";
 if(has("bundle"))return "Bundles:\n"+CATALOG.filter(function(p){return p[2]==="Bundle"}).map(function(p){return "• "+p[0]+" — "+p[1]}).join("\n")+"\n[See all products](/products/)";
 if(has("course"))return "Courses ($24.99 each):\n• ChatGPT & AI Agents Automation\n• AI Digital Marketing & Content Systems\n• Build & Sell Digital Products with AI Tools\nBundle of courses: $49.99. [See products](/products/)";
 if(has("template","shopify","woocommerce","wordpress","landing")){var c=catalogSearch(raw);if(c)return c+"\n\nFull catalog: [Products](/products/)";}
 if(has("product","catalog","price list","prices","what do you sell","show")){lastTopic="Products";
  return "The ForgeLab homepage (/) is the marketplace, /marketplace/ is the category and seller hub, and /products/ is the full catalog of 81 products — all from ForgeLab AI Direct, the only seller live today, across 7 stocked categories. Each product has its own page under /products/<name>/ with cover, screenshots and price. Founding sellers are onboarding (proposed 85% seller share before applicable fees, payouts conditional on eligibility/verification and Pocketsflow activation, no traffic or sales guaranteed: [Sell](/sell/)). Done-for-you services live at [Services](/services/).\nStart here:\n• Premium Growth System — $1,499 (done for you)\n• GEO Audit — $297 · Fix $497 · Monitoring $99/mo\n• AI Receptionist — $499 + $79/mo\n• Bundles from $29.99 · Courses $24.99 · Templates from $59 · Toolkits from $14 · Web apps from $20\n\n81 products with screenshots and intro videos: [Products & prices](/products/)\nAsk me about any product by name.";}
 if(has("refund","guarantee"))return "For Premium/GEO/Receptionist builds: if agreed scope cannot be delivered, you're refunded for the undelivered part. Digital-product refund requests are reviewed case by case under our refund policy: refunds are granted for non-delivery, materially broken or incomplete files we cannot fix, or material difference from the description; change-of-mind after download is not guaranteed. [Refund policy](/marketplace/refund-policy/) We don't guarantee sales or AI recommendations — no honest builder can.";
 if(has("hello","hi ","hey"))return "Hi! ForgeLab is an emerging marketplace for digital products — 81 ForgeLab AI Direct products live today. Ask me about products and prices, selling on ForgeLab (proposed 85% seller share before applicable fees, conditions apply), or our services: Premium ($1,499), GEO Audit ($297), AI Receptionist ($499 + $79/mo).";
 var found=catalogSearch(raw);if(found)return found+"\n\nWant details by email? Share your email and we'll send them.";
 awaitingEmail=true;
 return "I don't want to guess on that. Leave your email and the team will reply from "+SUPPORT+" — or ask me about Premium, GEO, AI Receptionist, or a product by name.";}
function sendLead(email){var ts=panel.querySelector('[name="cf-turnstile-response"]');if(!ts||!ts.value){awaitingEmail=true;renderTurnstile();add("Please complete the security check in this panel, then send your email again.");return;}
add("Sending…","bot");
 var body=new FormData();body.append("email",email);body.append("topic",lastTopic);
 body.append("message","Ask ForgeLab lead — topic: "+lastTopic+" — page: "+location.href);
 body.append("_subject","Ask ForgeLab lead: "+lastTopic);body.append("_captcha","false");body.append("cf-turnstile-response",ts.value);
 fetch("https://forgelab-leads.mikellaly1520.workers.dev/application",{method:"POST",body:body,headers:{"Accept":"application/json"}})
 .then(function(r){if(!r.ok)throw 0;return r.json();})
 .then(function(){add("Done — we'll email you at "+email+" from "+SUPPORT+". Anything else? Ask about Premium, GEO or products.");chips(MAIN);})
 .catch(function(){add("I couldn't send that automatically. Tap to email us directly: [Email "+SUPPORT+"](mailto:"+SUPPORT+"?subject="+encodeURIComponent("Ask ForgeLab: "+lastTopic)+"&body="+encodeURIComponent("Hi ForgeLab, my email is "+email+". I'm interested in: "+lastTopic))}).finally(function(){if(window.turnstile&&turnstile.reset&&afTsId!==null){try{turnstile.reset(afTsId);}catch(e){}}});}
function handle(text){text=(text||"").trim();if(!text)return;add(text,"user");input.value="";
 setTimeout(function(){
  if(awaitingEmail){var m=text.match(/[^\s@]+@[^\s@]+\.[^\s@]+/);
   if(m){awaitingEmail=false;sendLead(m[0]);return;}
   if(!/^(no|later|skip)/i.test(text)){add("That doesn't look like an email — mind checking it? Or tap a topic below.");chips(MAIN);return;}
   awaitingEmail=false;}
  add(answer(text),"bot");chips(MAIN);
 },250);}
btn.onclick=function(){var open=panel.style.display==="flex";panel.style.display=open?"none":"flex";
 if(!open&&!greeted){greeted=true;add("Hi, I'm Ask ForgeLab. ForgeLab is an emerging marketplace for digital products: 81 ForgeLab AI Direct products live today (the only seller so far), founding sellers onboarding with a proposed 85% revenue share before applicable fees, payouts conditional on eligibility, verification and Pocketsflow activation. Ask me about products, selling, or our done-for-you services (Premium $1,499, GEO, AI Receptionist) — or tap below.");chips(MAIN);}
 if(!open){renderTurnstile();input.focus();}};
panel.querySelector("#af-close").onclick=function(){panel.style.display="none";};
panel.querySelector("#af-form").onsubmit=function(e){e.preventDefault();handle(input.value);};
})();
