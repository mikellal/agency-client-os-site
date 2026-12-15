// ForgeLab AI — secure dynamic cart checkout for Pocketsflow.
// Cloudflare Worker. The Pocketsflow API key lives ONLY in Worker secrets
// (wrangler secret put POCKETSFLOW_API_KEY). Never put it in frontend code.
//
// Flow: frontend sends ONLY {items:[{name, qty, variantPriceCents?}], customerEmail?}
// Prices are looked up in the server-side catalog; any client-sent price is
// ignored except as a mismatch check. The Worker then creates (or reuses from
// KV cache) a fixed-price Pocketsflow product at the exact cart total and a
// checkout session for it, returning the hosted checkout URL.
const catalog = {
 "version": "2026-12-16",
 "currency": "USD",
 "products": [
  {
   "sku": "ai-automation-mega-bundle",
   "name": "AI Automation Mega Bundle",
   "currency": "USD",
   "pricesCents": [
    6999
   ]
  },
  {
   "sku": "ai-business-club-monthly-subscription",
   "name": "AI Business Club — Monthly Subscription",
   "currency": "USD",
   "pricesCents": [
    1900
   ],
   "subscription": true
  },
  {
   "sku": "ai-business-courses-bundle",
   "name": "AI Business Courses Bundle",
   "currency": "USD",
   "pricesCents": [
    4999
   ]
  },
  {
   "sku": "ai-content-system",
   "name": "AI Content System",
   "currency": "USD",
   "pricesCents": [
    1400
   ]
  },
  {
   "sku": "ai-customer-support-toolkit",
   "name": "AI Customer Support Toolkit",
   "currency": "USD",
   "pricesCents": [
    1900
   ]
  },
  {
   "sku": "ai-digital-marketing-content-systems",
   "name": "AI Digital Marketing & Content Systems",
   "currency": "USD",
   "pricesCents": [
    1900,
    2499,
    3900,
    19900
   ]
  },
  {
   "sku": "ai-email-marketing-toolkit",
   "name": "AI Email Marketing Toolkit",
   "currency": "USD",
   "pricesCents": [
    1900
   ]
  },
  {
   "sku": "ai-productivity-planner-toolkit",
   "name": "AI Productivity Planner Toolkit",
   "currency": "USD",
   "pricesCents": [
    1400
   ]
  },
  {
   "sku": "ai-prompts-for-business",
   "name": "AI Prompts for Business",
   "currency": "USD",
   "pricesCents": [
    1900
   ]
  },
  {
   "sku": "ai-seo-content-toolkit",
   "name": "AI SEO Content Toolkit",
   "currency": "USD",
   "pricesCents": [
    2400
   ]
  },
  {
   "sku": "ai-sales-scripts-toolkit",
   "name": "AI Sales Scripts Toolkit",
   "currency": "USD",
   "pricesCents": [
    1900
   ]
  },
  {
   "sku": "ai-video-shorts-system",
   "name": "AI Video Shorts System",
   "currency": "USD",
   "pricesCents": [
    2900
   ]
  },
  {
   "sku": "ai-ebooks-bundle",
   "name": "AI eBooks Bundle",
   "currency": "USD",
   "pricesCents": [
    2999
   ]
  },
  {
   "sku": "adpulse",
   "name": "AdPulse",
   "currency": "USD",
   "pricesCents": [
    3900
   ]
  },
  {
   "sku": "agency-client-os",
   "name": "Agency Client OS",
   "currency": "USD",
   "pricesCents": [
    4900,
    7900
   ]
  },
  {
   "sku": "agencylaunch-theme",
   "name": "AgencyLaunch Theme",
   "currency": "USD",
   "pricesCents": [
    5900
   ]
  },
  {
   "sku": "all-in-one-ai-business-bundle",
   "name": "All-in-One AI Business Bundle",
   "currency": "USD",
   "pricesCents": [
    17999
   ]
  },
  {
   "sku": "arcadeforge",
   "name": "ArcadeForge",
   "currency": "USD",
   "pricesCents": [
    2400
   ]
  },
  {
   "sku": "aurumbank",
   "name": "AurumBank",
   "currency": "USD",
   "pricesCents": [
    3900
   ]
  },
  {
   "sku": "blockrealm",
   "name": "BlockRealm",
   "currency": "USD",
   "pricesCents": [
    2500
   ]
  },
  {
   "sku": "bookora-flutter-booking",
   "name": "Bookora (Flutter Booking)",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "build-sell-digital-products-with-ai-tools",
   "name": "Build & Sell Digital Products with AI Tools",
   "currency": "USD",
   "pricesCents": [
    1900,
    2499,
    3900,
    19900
   ]
  },
  {
   "sku": "campuscore",
   "name": "CampusCore",
   "currency": "USD",
   "pricesCents": [
    3900
   ]
  },
  {
   "sku": "cardforge",
   "name": "CardForge",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "certforge-certificate-generator",
   "name": "CertForge — Certificate Generator",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "chatforge",
   "name": "ChatForge",
   "currency": "USD",
   "pricesCents": [
    3900
   ]
  },
  {
   "sku": "chatgpt-ai-agents-automation",
   "name": "ChatGPT & AI Agents Automation",
   "currency": "USD",
   "pricesCents": [
    1900,
    2499,
    3900,
    19900
   ]
  },
  {
   "sku": "cineforge",
   "name": "CineForge",
   "currency": "USD",
   "pricesCents": [
    2900
   ]
  },
  {
   "sku": "citepulse",
   "name": "CitePulse",
   "currency": "USD",
   "pricesCents": [
    2900
   ]
  },
  {
   "sku": "content-creator-growth-bundle",
   "name": "Content Creator Growth Bundle",
   "currency": "USD",
   "pricesCents": [
    5999
   ]
  },
  {
   "sku": "depotdash",
   "name": "DepotDash",
   "currency": "USD",
   "pricesCents": [
    4900
   ]
  },
  {
   "sku": "digital-product-creator-bundle",
   "name": "Digital Product Creator Bundle",
   "currency": "USD",
   "pricesCents": [
    7999
   ]
  },
  {
   "sku": "digital-product-launch-kit",
   "name": "Digital Product Launch Kit",
   "currency": "USD",
   "pricesCents": [
    4900
   ]
  },
  {
   "sku": "docuforge",
   "name": "DocuForge",
   "currency": "USD",
   "pricesCents": [
    2900
   ]
  },
  {
   "sku": "ecommerce-seller-bundle",
   "name": "Ecommerce Seller Bundle",
   "currency": "USD",
   "pricesCents": [
    6999
   ]
  },
  {
   "sku": "eventforge",
   "name": "EventForge",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "excel-business-dashboard",
   "name": "Excel Business Dashboard",
   "currency": "USD",
   "pricesCents": [
    3900
   ]
  },
  {
   "sku": "fixora-flutter-home-services",
   "name": "Fixora (Flutter Home Services)",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "freelancer-agency-bundle",
   "name": "Freelancer Agency Bundle",
   "currency": "USD",
   "pricesCents": [
    5999
   ]
  },
  {
   "sku": "freelancer-client-system",
   "name": "Freelancer Client System",
   "currency": "USD",
   "pricesCents": [
    3900
   ]
  },
  {
   "sku": "importforge-woocommerce-importer-ai-seo",
   "name": "ImportForge — WooCommerce Importer + AI SEO",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "instagram-content-system",
   "name": "Instagram Content System",
   "currency": "USD",
   "pricesCents": [
    1900
   ]
  },
  {
   "sku": "landing-page-website-redesign",
   "name": "Landing Page / Website Redesign",
   "currency": "USD",
   "pricesCents": [
    5000,
    10000,
    20000
   ]
  },
  {
   "sku": "launch-your-first-digital-product-in-14-days",
   "name": "Launch Your First Digital Product in 14 Days",
   "currency": "USD",
   "pricesCents": [
    1900
   ]
  },
  {
   "sku": "loyalty-wallet-qr-scanner",
   "name": "Loyalty Wallet + QR Scanner",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "loyaltyforge",
   "name": "LoyaltyForge",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "luxury-shopify-store-design",
   "name": "Luxury Shopify Store Design",
   "currency": "USD",
   "pricesCents": [
    8000,
    10000,
    20000
   ]
  },
  {
   "sku": "luxury-website-templates-bundle",
   "name": "Luxury Website Templates Bundle",
   "currency": "USD",
   "pricesCents": [
    14999
   ]
  },
  {
   "sku": "mailpulse",
   "name": "MailPulse",
   "currency": "USD",
   "pricesCents": [
    2900
   ]
  },
  {
   "sku": "medicore",
   "name": "MediCore",
   "currency": "USD",
   "pricesCents": [
    3900
   ]
  },
  {
   "sku": "noir-luxury-perfume-website-template",
   "name": "NOIR Luxury Perfume Website Template",
   "currency": "USD",
   "pricesCents": [
    7900
   ]
  },
  {
   "sku": "novaris-agency-website-template",
   "name": "NOVARIS Agency Website Template",
   "currency": "USD",
   "pricesCents": [
    5900
   ]
  },
  {
   "sku": "pageforge",
   "name": "PageForge",
   "currency": "USD",
   "pricesCents": [
    2400
   ]
  },
  {
   "sku": "pinforge",
   "name": "PinForge",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "pockettill-flutter-pos",
   "name": "PocketTill (Flutter POS)",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "postforge",
   "name": "PostForge",
   "currency": "USD",
   "pricesCents": [
    2000
   ]
  },
  {
   "sku": "promptforge",
   "name": "PromptForge",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "qrfork",
   "name": "QRFork",
   "currency": "USD",
   "pricesCents": [
    3900
   ]
  },
  {
   "sku": "queryforge",
   "name": "QueryForge",
   "currency": "USD",
   "pricesCents": [
    3100
   ]
  },
  {
   "sku": "rankforge",
   "name": "RankForge",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "replayforge",
   "name": "ReplayForge",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "resumeforge",
   "name": "ResumeForge",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "saffron-restaurant-website-template",
   "name": "SAFFRON Restaurant Website Template",
   "currency": "USD",
   "pricesCents": [
    5900
   ]
  },
  {
   "sku": "shopify-conversion-checklist",
   "name": "Shopify Conversion Checklist",
   "currency": "USD",
   "pricesCents": [
    1900
   ]
  },
  {
   "sku": "shopify-store-that-sells",
   "name": "Shopify Store That Sells",
   "currency": "USD",
   "pricesCents": [
    1900
   ]
  },
  {
   "sku": "shopify-theme-customization",
   "name": "Shopify Theme Customization",
   "currency": "USD",
   "pricesCents": [
    8000,
    10000,
    20000
   ]
  },
  {
   "sku": "signforge",
   "name": "SignForge",
   "currency": "USD",
   "pricesCents": [
    2000
   ]
  },
  {
   "sku": "slideforge",
   "name": "SlideForge",
   "currency": "USD",
   "pricesCents": [
    2900
   ]
  },
  {
   "sku": "social-media-templates",
   "name": "Social Media Templates",
   "currency": "USD",
   "pricesCents": [
    2900
   ]
  },
  {
   "sku": "telegramforge",
   "name": "TelegramForge",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "tillforge",
   "name": "TillForge",
   "currency": "USD",
   "pricesCents": [
    3900
   ]
  },
  {
   "sku": "toolnova",
   "name": "ToolNova",
   "currency": "USD",
   "pricesCents": [
    2900
   ]
  },
  {
   "sku": "uptimeforge",
   "name": "UptimeForge",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "velaire-luxury-fashion-website-template",
   "name": "VELAIRE Luxury Fashion Website Template",
   "currency": "USD",
   "pricesCents": [
    7900
   ]
  },
  {
   "sku": "vibeforge",
   "name": "VibeForge",
   "currency": "USD",
   "pricesCents": [
    2900
   ]
  },
  {
   "sku": "voiceforge",
   "name": "VoiceForge",
   "currency": "USD",
   "pricesCents": [
    2800
   ]
  },
  {
   "sku": "woocommerce-wordpress-store",
   "name": "WooCommerce / WordPress Store",
   "currency": "USD",
   "pricesCents": [
    8000,
    10000,
    20000
   ]
  }
 ]
};

const API = "https://api.pocketsflow.com";
const MAX_ITEMS = 20, MAX_QTY = 10, MAX_TOTAL_CENTS = 500000, MAX_BODY = 16384;
const bySku = new Map(catalog.products.map(p => [p.sku, p]));
const byName = new Map(catalog.products.map(p => [norm(p.name), p]));

export function norm(s){return String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/&amp;/g,"&").replace(/[^a-z0-9]+/g," ").trim();}
export function slug(s){return norm(s).replace(/ /g,"-");}

export function validateCart(input){
  if(!input || !Array.isArray(input.items) || input.items.length===0) throw err(400,"Cart is empty.");
  if(input.items.length>MAX_ITEMS) throw err(400,"Too many items.");
  const lines=[]; let total=0;
  for(const it of input.items){
    const product = bySku.get(slug(it?.sku||"")) || byName.get(norm(it?.name));
    if(!product) throw err(400,`Unknown product: ${String(it?.name||it?.sku||"").slice(0,80)}`);
    if(product.subscription) throw err(409,"Subscriptions are checked out separately.");
    const qty = it.qty ?? 1;
    if(!Number.isInteger(qty)||qty<1||qty>MAX_QTY) throw err(400,"Invalid quantity.");
    let unit;
    if(product.pricesCents.length===1) unit=product.pricesCents[0];
    else {
      unit = it.variantPriceCents ?? (it.price!=null?Math.round(Number(it.price)*100):null);
      if(!product.pricesCents.includes(unit)) throw err(400,`Choose a valid option for ${product.name}.`);
    }
    // Tamper check: a client-sent price that disagrees with the catalog is rejected, never trusted.
    if(it.price!=null && Math.round(Number(it.price)*100)!==unit) throw err(400,"Price mismatch. Refresh the page and try again.");
    total += unit*qty;
    lines.push({sku:product.sku,name:product.name,qty,unitCents:unit});
  }
  if(total<=0||total>MAX_TOTAL_CENTS) throw err(400,"Invalid cart total.");
  // Merge identical lines, canonical order for hashing/caching.
  const merged=new Map();
  for(const l of lines){const k=l.sku+"|"+l.unitCents; const e=merged.get(k); if(e)e.qty+=l.qty; else merged.set(k,{...l});}
  const items=[...merged.values()].sort((a,b)=>a.sku.localeCompare(b.sku)||a.unitCents-b.unitCents);
  return {items,totalCents:total,currency:"USD"};
}
function err(status,msg){const e=new Error(msg);e.status=status;return e;}

async function sha256hex(s){
  const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
async function pf(env,path,body){
  const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort(),10000);
  try{
    const r=await fetch(API+path,{method:"POST",signal:ctl.signal,
      headers:{Authorization:`Bearer ${env.POCKETSFLOW_API_KEY}`,"Content-Type":"application/json"},
      body:JSON.stringify(body)});
    const data=await r.json().catch(()=>({}));
    if(!r.ok) throw err(502,"Payment provider error. Please try again.");
    return data;
  } finally { clearTimeout(t); }
}

export async function createCheckout(env,input,fetchImpl){
  const cart=validateCart(input);
  const canonical=JSON.stringify(cart.items.map(i=>[i.sku,i.unitCents,i.qty]));
  const hash=(await sha256hex(canonical)).slice(0,24);
  const summary=cart.items.map(i=>`${i.name} x${i.qty}`).join(", ");
  let productId = (env.CART_CACHE||env.CART_KV) ? await (env.CART_CACHE||env.CART_KV).get("cart:"+hash) : null;
  if(!productId){
    const product=await (fetchImpl||pf)(env,"/products",{
      name:("ForgeLab Cart — "+summary).slice(0,120),
      price:cart.totalCents/100,
      description:"ForgeLab AI order: "+summary+". Support: support@agencyclientos.dpdns.org",
      published:true, hasProductPage:"no", payWant:false,
      slug:"forgelab-cart-"+hash,
    });
    productId=product.id||product._id;
    if(!productId) throw err(502,"Payment provider error. Please try again.");
    if((env.CART_CACHE||env.CART_KV)) await (env.CART_CACHE||env.CART_KV).put("cart:"+hash,productId,{expirationTtl:60*60*24*30});
  }
  const session=await (fetchImpl||pf)(env,"/checkout/sessions",{
    productId,
    successUrl:env.SUCCESS_URL||"https://agencyclientos.dpdns.org/products/?paid=1",
    cancelUrl:env.CANCEL_URL||"https://agencyclientos.dpdns.org/products/",
    ...(input.customerEmail?{customerEmail:String(input.customerEmail).slice(0,254)}:{}),
    clientReferenceId:"cart-"+hash,
    metadata:{cartHash:hash,items:summary.slice(0,500),totalCents:String(cart.totalCents)},
  });
  if(!session.url) throw err(502,"Payment provider error. Please try again.");
  return {url:session.url,totalCents:cart.totalCents,currency:"USD",items:cart.items};
}

// Webhook: verify HMAC-SHA256 signature "t=<sec>,v1=<hex>" over "<t>.<rawBody>".
export async function verifyWebhook(secret,header,rawBody,nowSec=Math.floor(Date.now()/1000)){
  if(!secret||!header) return false;
  const parts=Object.fromEntries(header.split(",").map(p=>p.split("=").map(x=>x.trim())));
  const t=Number(parts.t); if(!t||Math.abs(nowSec-t)>300||!parts.v1) return false;
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const sig=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(`${t}.${rawBody}`));
  const hex=[...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,"0")).join("");
  if(hex.length!==parts.v1.length) return false;
  let diff=0; for(let i=0;i<hex.length;i++) diff|=hex.charCodeAt(i)^parts.v1.charCodeAt(i);
  return diff===0;
}

function cors(env,req){
  const allowed=(env.ALLOWED_ORIGINS||"https://agencyclientos.dpdns.org").split(",").map(s=>s.trim());
  const origin=req.headers.get("Origin")||"";
  return allowed.includes(origin)?{"Access-Control-Allow-Origin":origin,"Vary":"Origin"}:null;
}
function json(body,status,extra={}){
  return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff",...extra}});
}

export default {
  async fetch(req,env){
    const url=new URL(req.url);
    if(url.pathname==="/health") return json({ok:true,catalog:catalog.version,products:catalog.products.length},200);
    if(url.pathname==="/webhook"&&req.method==="POST"){
      const raw=await req.text();
      const ok=await verifyWebhook(env.POCKETSFLOW_WEBHOOK_SECRET,req.headers.get("X-Pocketsflow-Signature-V2"),raw);
      if(!ok) return json({error:"Invalid signature."},401);
      // order.completed etc. arrive here; sale email is already ON in Pocketsflow.
      // Fulfilment: metadata.items on the order lists exactly what was bought.
      return json({received:true},200);
    }
    if(url.pathname!=="/checkout") return json({error:"Not found."},404);
    const c=cors(env,req);
    if(req.method==="OPTIONS") return c?new Response(null,{status:204,headers:{...c,"Access-Control-Allow-Methods":"POST","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"86400"}}):json({error:"Origin not allowed."},403);
    if(req.method!=="POST") return json({error:"Method not allowed."},405);
    if(!c) return json({error:"Origin not allowed."},403);
    if(!env.POCKETSFLOW_API_KEY) return json({error:"Checkout is not configured yet."},503,c);
    if(!(req.headers.get("Content-Type")||"").includes("application/json")) return json({error:"JSON required."},415,c);
    const raw=await req.text();
    if(raw.length>MAX_BODY) return json({error:"Request too large."},413,c);
    // Light per-IP rate limit via KV (hashed IP, 30 checkouts/hour).
    if((env.CART_CACHE||env.CART_KV)){
      const ip=req.headers.get("CF-Connecting-IP")||"unknown";
      const k="rl:"+(await sha256hex(ip)).slice(0,16)+":"+Math.floor(Date.now()/3600000);
      const n=Number(await (env.CART_CACHE||env.CART_KV).get(k)||0);
      if(n>=30) return json({error:"Too many attempts. Try again later."},429,c);
      await (env.CART_CACHE||env.CART_KV).put(k,String(n+1),{expirationTtl:3700});
    }
    let input; try{input=JSON.parse(raw);}catch{return json({error:"Invalid JSON."},400,c);}
    try{ return json(await createCheckout(env,input),201,c); }
    catch(e){ return json({error:e.message||"Checkout failed."},e.status||500,c); }
  }
};
