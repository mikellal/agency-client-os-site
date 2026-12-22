// Free First Offer Kit access panel. Free downloads require a registered
// ForgeLab AI account with a verified email; there is no email-only download.
"use strict";
document.addEventListener("DOMContentLoaded", async function () {
  const F = window.FLAccounts;
  const loading = document.getElementById("kit-loading");
  const loggedOut = document.getElementById("kit-logged-out");
  const unverified = document.getElementById("kit-unverified");
  const verified = document.getElementById("kit-verified");
  const msg = document.getElementById("kit-msg");
  if (!F) { loading.textContent = "Could not load. Refresh the page, or email support@forgelabai.tech."; return; }

  const me = await F.api("/me");
  loading.hidden = true;
  if (me.status !== 200 || !me.data.user) {
    loggedOut.hidden = false;
    return;
  }
  const u = me.data.user;
  if (u.emailVerified) {
    verified.hidden = false;
    document.getElementById("kit-who").textContent = "Signed in as " + u.email + " — your email is verified.";
    return;
  }
  unverified.hidden = false;
  document.getElementById("kit-unverified-who").textContent =
    "Signed in as " + u.email + ", but your email is not verified yet. Click the verification link we emailed you (valid 24 hours), then refresh this page.";
  const ts = F.initTurnstile(document.getElementById("turnstile"));
  document.getElementById("kit-resend").addEventListener("click", async function () {
    if (!ts.token()) return F.setMsg(msg, "Please complete the security check, then try again.", "err");
    F.busy(this, true, "Sending…");
    const r = await F.api("/resend-verification", { email: u.email, turnstileToken: ts.token() });
    F.busy(this, false); ts.reset();
    F.setMsg(msg, r.data.message || "A new verification link is on its way to " + u.email + ".",
      r.status < 400 ? "ok" : "err");
  });
});
