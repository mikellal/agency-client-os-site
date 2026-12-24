/* ForgeLab privacy-safe analytics hooks.
   - No cookies, no personal data, no form content, no payment data.
   - Respects Do Not Track.
   - Cloudflare Web Analytics: set CF_WA_TOKEN below (Ans pastes token from
     Cloudflare dashboard > Web Analytics). Empty = not loaded.
   - Custom events: sent only if EVENT_ENDPOINT is set (requires approved
     worker change; empty = events are no-ops, optionally console in debug). */
(function () {
  "use strict";
  var CF_WA_TOKEN = "efc744e788984fb3b466f4d8b4785bf0"; /* <-- Ans: paste Cloudflare Web Analytics token */
  var EVENT_ENDPOINT = ""; /* <-- set only after approved worker endpoint exists */
  var DEBUG = /[?&]fl-analytics-debug=1/.test(location.search);
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;

  if (CF_WA_TOKEN) {
    var s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: CF_WA_TOKEN }));
    document.head.appendChild(s);
  }

  function send(name, props) {
    var payload = { event: name, path: location.pathname, props: props || {} };
    if (DEBUG) console.info("[fl-analytics]", payload);
    if (!EVENT_ENDPOINT) return;
    try {
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) navigator.sendBeacon(EVENT_ENDPOINT, body);
      else fetch(EVENT_ENDPOINT, { method: "POST", body: body, keepalive: true, headers: { "Content-Type": "application/json" } });
    } catch (e) { /* analytics must never break the page */ }
  }
  window.flTrack = send;

  /* First-touch campaign attribution for this session (no cookies, no personal
     data): utm_* from the landing link, landing page and referrer origin.
     Propagated into /request-review/ links and attached to the lead itself,
     so a request shows which email/introduction brought it. */
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  function readAttribution() {
    try { return JSON.parse(sessionStorage.getItem("fl_attribution") || "{}"); }
    catch (e) { return {}; }
  }
  (function captureAttribution() {
    var q = new URLSearchParams(location.search), found = {}, has = false;
    UTM_KEYS.forEach(function (k) { var v = q.get(k); if (v) { found[k] = v.slice(0, 120); has = true; } });
    var stored = readAttribution();
    if (has && !stored.utm_source && !stored.utm_campaign) {
      found.landing_page = location.pathname;
      try { found.referrer = document.referrer ? new URL(document.referrer).origin : ""; }
      catch (e) { found.referrer = ""; }
      try { sessionStorage.setItem("fl_attribution", JSON.stringify(found)); } catch (e) {}
    }
  })();
  window.flAttribution = readAttribution;
  function attributionProps() {
    var a = readAttribution(), out = {};
    UTM_KEYS.forEach(function (k) { if (a[k]) out[k] = a[k]; });
    return out;
  }

  var path = location.pathname;
  var productMatch = path.match(/^\/products\/([^\/]+)\/?$/);
  if (path === "/") send("homepage_view");
  else if (path === "/marketplace/") send("marketplace_view");
  else if (path === "/products/") send("product_view", { scope: "catalog" });
  else if (productMatch) send("product_view", { scope: "product", slug: productMatch[1] });
  else if (path === "/shopify-cro/" || path.indexOf("/services/") === 0)
    send("service_page_view", Object.assign({ service: path }, attributionProps()));
  else if (path === "/request-review/")
    send("request_review_view", Object.assign(
      { service: new URLSearchParams(location.search).get("service") || "" }, attributionProps()));

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a") : null;
    if (a) {
      var href = a.getAttribute("href") || "";
      var tracked = a.getAttribute("data-track");
      if (tracked) send("cta_click", Object.assign({ cta: tracked, href: href.split("?")[0] }, attributionProps()));
      if (href.indexOf("/request-review/") !== -1) {
        /* carry campaign parameters through to the form, even if the
           landing link's parameters are no longer in the address bar */
        try {
          var u = new URL(a.href), at = readAttribution(), changed = false;
          UTM_KEYS.forEach(function (k) {
            if (at[k] && !u.searchParams.get(k)) { u.searchParams.set(k, at[k]); changed = true; }
          });
          if (changed) a.href = u.toString();
          send("request_review_click", Object.assign(
            { service: u.searchParams.get("service") || "", from: location.pathname }, attributionProps()));
        } catch (err) { /* never block navigation for analytics */ }
      } else if (href.indexOf("mailto:") === 0) {
        send("email_click", Object.assign({ from: location.pathname }, attributionProps()));
      }
    }
    if (a && /\/sell\/?$/.test(a.getAttribute("href") || "")) send("become_seller_click");
    var add = e.target.closest ? e.target.closest(".fl-add") : null;
    if (add) send("add_to_cart", { product: add.getAttribute("data-name") || "", price: add.getAttribute("data-price") || "" });
    if (e.target.id === "fl-checkout" || (e.target.closest && e.target.closest("#fl-checkout"))) send("checkout_initiation");
  }, true);

  var done = document.getElementById("seller-done");
  if (done && window.MutationObserver) {
    var fired = false;
    new MutationObserver(function () {
      if (!fired && /Application received/.test(done.textContent || "")) {
        fired = true;
        send("seller_application_success");
      }
    }).observe(done, { childList: true, characterData: true, subtree: true });
  }
})();
