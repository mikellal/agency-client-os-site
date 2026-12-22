/* ForgeLab privacy-safe analytics hooks.
   - No cookies, no personal data, no form content, no payment data.
   - Respects Do Not Track.
   - Cloudflare Web Analytics: set CF_WA_TOKEN below (Ans pastes token from
     Cloudflare dashboard > Web Analytics). Empty = not loaded.
   - Custom events: sent only if EVENT_ENDPOINT is set (requires approved
     worker change; empty = events are no-ops, optionally console in debug). */
(function () {
  "use strict";
  var CF_WA_TOKEN = ""; /* <-- Ans: paste Cloudflare Web Analytics token */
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

  var path = location.pathname;
  var productMatch = path.match(/^\/products\/([^\/]+)\/?$/);
  if (path === "/") send("homepage_view");
  else if (path === "/marketplace/") send("marketplace_view");
  else if (path === "/products/") send("product_view", { scope: "catalog" });
  else if (productMatch) send("product_view", { scope: "product", slug: productMatch[1] });

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a") : null;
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
