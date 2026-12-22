// ForgeLab AI accounts frontend. Talks to the accounts Worker at
// /api/accounts/* (same origin). Session cookie fl_session is HttpOnly;
// the readable fl_csrf cookie is echoed as X-CSRF-Token on POSTs.
"use strict";
const ACCOUNTS_LIVE = true;
// TODO(parent): replace with the production Turnstile sitekey before publish.
const TURNSTILE_SITEKEY = "REPLACE_WITH_TURNSTILE_SITEKEY";
const API = "/api/accounts";

function csrfToken() {
  const m = document.cookie.match(/(?:^|; )fl_csrf=([^;]*)/);
  return m ? decodeURIComponent(m[1]) : "";
}

async function api(path, body, method) {
  method = method || (body === undefined ? "GET" : "POST");
  try {
    const r = await fetch(API + path, {
      method: method,
      credentials: "same-origin",
      headers: method === "GET" ? {} : {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken()
      },
      body: method === "GET" ? undefined : JSON.stringify(body || {})
    });
    return { status: r.status, data: await r.json().catch(function () { return {}; }) };
  } catch (e) {
    return { status: 0, data: { message: "Network error. Check your connection and try again." } };
  }
}

function attribution() {
  const q = new URLSearchParams(location.search);
  const out = { landing_page: location.pathname };
  ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach(function (k) {
    if (q.get(k)) out[k] = q.get(k);
  });
  try {
    const s = sessionStorage.getItem("fl_attribution");
    if (s) return JSON.parse(s);
    sessionStorage.setItem("fl_attribution", JSON.stringify(out));
  } catch (e) { /* storage unavailable */ }
  return out;
}

// Explicit Turnstile render. Returns {token(), reset()} for the widget in el.
// Fails closed with a visible note while the sitekey placeholder is in place.
function initTurnstile(el) {
  const state = { token: "", id: null };
  if (!el) return { token: function () { return ""; }, reset: function () {} };
  if (!TURNSTILE_SITEKEY || TURNSTILE_SITEKEY.indexOf("REPLACE_") === 0) {
    el.innerHTML = "";
    const note = document.createElement("p");
    note.className = "ts-note";
    note.textContent = "Security check is being configured. Please try again shortly.";
    el.appendChild(note);
    return { token: function () { return ""; }, reset: function () {} };
  }
  function render() {
    if (!window.turnstile) { setTimeout(render, 150); return; }
    state.id = window.turnstile.render(el, {
      sitekey: TURNSTILE_SITEKEY,
      theme: "dark",
      callback: function (t) { state.token = t; },
      "expired-callback": function () { state.token = ""; },
      "error-callback": function () { state.token = ""; }
    });
  }
  render();
  return {
    token: function () {
      if (state.token) return state.token;
      if (window.turnstile && state.id !== null) {
        try { return window.turnstile.getResponse(state.id) || ""; } catch (e) { return ""; }
      }
      return "";
    },
    reset: function () {
      state.token = "";
      if (window.turnstile && state.id !== null) {
        try { window.turnstile.reset(state.id); } catch (e) { /* noop */ }
      }
    }
  };
}

function setMsg(el, text, kind) {
  if (!el) return;
  el.textContent = text || "";
  el.className = "msg" + (kind ? " " + kind : "");
}

function busy(btn, on, label) {
  if (!btn) return;
  if (on) { btn.dataset.label = btn.textContent; btn.textContent = label || "Please wait…"; btn.disabled = true; }
  else { if (btn.dataset.label) btn.textContent = btn.dataset.label; btn.disabled = false; }
}

function safeNext() {
  const n = new URLSearchParams(location.search).get("next") || "";
  return /^\/(?!\/)/.test(n) ? n : "/account/";
}

window.FLAccounts = { api: api, initTurnstile: initTurnstile, setMsg: setMsg, busy: busy, LIVE: ACCOUNTS_LIVE };

document.addEventListener("DOMContentLoaded", function () {
  const page = document.body.dataset.page;
  const msg = document.getElementById("msg");

  if (page === "register") {
    const ts = initTurnstile(document.getElementById("turnstile"));
    document.getElementById("f").addEventListener("submit", async function (e) {
      e.preventDefault();
      const btn = document.getElementById("submit");
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      if (password.length < 12) return setMsg(msg, "Password must be at least 12 characters.", "err");
      if (!document.getElementById("terms").checked) return setMsg(msg, "Please accept the terms and privacy policy.", "err");
      if (!ts.token()) return setMsg(msg, "Please complete the security check, then try again.", "err");
      busy(btn, true, "Creating account…"); setMsg(msg, "");
      const r = await api("/register", {
        email: email, password: password,
        displayName: document.getElementById("name").value.trim(),
        acceptTerms: true,
        marketingConsent: document.getElementById("marketing").checked,
        attribution: attribution(),
        turnstileToken: ts.token()
      });
      busy(btn, false); ts.reset();
      if (r.status === 202 || r.status === 200) {
        e.target.reset();
        setMsg(msg, "Almost done — check your inbox and click the verification link (valid 24 hours). Then sign in to download the free kit.", "ok");
      } else {
        setMsg(msg, r.data.message || "Something went wrong. Try again.", "err");
      }
    });
  }

  if (page === "login") {
    const ts = initTurnstile(document.getElementById("turnstile"));
    document.getElementById("f").addEventListener("submit", async function (e) {
      e.preventDefault();
      const btn = document.getElementById("submit");
      if (!ts.token()) return setMsg(msg, "Please complete the security check, then try again.", "err");
      busy(btn, true, "Signing in…"); setMsg(msg, "");
      const r = await api("/login", {
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value,
        turnstileToken: ts.token()
      });
      if (r.status === 200) { setMsg(msg, "Signed in. Redirecting…", "ok"); location.href = safeNext(); return; }
      busy(btn, false); ts.reset();
      setMsg(msg, r.data.message || "Sign in failed. Check your email and password.", "err");
    });
  }

  if (page === "verify") {
    const token = new URLSearchParams(location.search).get("token");
    history.replaceState(null, "", location.pathname);
    const resendBox = document.getElementById("resend-box");
    let ts = null;
    function showResend() {
      resendBox.hidden = false;
      if (!ts) ts = initTurnstile(document.getElementById("turnstile"));
    }
    (async function () {
      if (!token) { setMsg(msg, "This verification link is missing its token. Request a new one below.", "err"); showResend(); return; }
      const r = await api("/verify", { token: token });
      if (r.status === 200) {
        setMsg(msg, "Email verified. You can sign in now and download the free kit.", "ok");
        document.getElementById("after-verify").hidden = false;
      } else {
        setMsg(msg, r.data.message || "This verification link is invalid or expired.", "err");
        showResend();
      }
    })();
    document.getElementById("resend").addEventListener("submit", async function (e) {
      e.preventDefault();
      const btn = document.getElementById("resend-submit");
      if (!ts || !ts.token()) return setMsg(msg, "Please complete the security check, then try again.", "err");
      busy(btn, true, "Sending…");
      const r = await api("/resend-verification", {
        email: document.getElementById("resend-email").value.trim(),
        turnstileToken: ts.token()
      });
      busy(btn, false); if (ts) ts.reset();
      setMsg(msg, r.data.message || "If that email has an unverified account, a new verification link is on its way.", r.status < 400 ? "ok" : "err");
    });
  }

  if (page === "reset") {
    const token = new URLSearchParams(location.search).get("token");
    const requestForm = document.getElementById("request");
    const setForm = document.getElementById("setpw");
    if (token) {
      requestForm.hidden = true; setForm.hidden = false;
      document.getElementById("reset-intro").textContent = "Choose a new password for your account.";
    } else {
      const ts = initTurnstile(document.getElementById("turnstile"));
      requestForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const btn = document.getElementById("request-submit");
        if (!ts.token()) return setMsg(msg, "Please complete the security check, then try again.", "err");
        busy(btn, true, "Sending…"); setMsg(msg, "");
        const r = await api("/password/forgot", {
          email: document.getElementById("email").value.trim(),
          turnstileToken: ts.token()
        });
        busy(btn, false); ts.reset();
        setMsg(msg, r.data.message || "If an account exists for that email, a reset link is on its way (valid 1 hour).", r.status < 400 ? "ok" : "err");
      });
    }
    setForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const btn = document.getElementById("set-submit");
      const password = document.getElementById("password").value;
      if (password.length < 12) return setMsg(msg, "Password must be at least 12 characters.", "err");
      busy(btn, true, "Updating…"); setMsg(msg, "");
      const r = await api("/password/reset", { token: token, password: password });
      busy(btn, false);
      history.replaceState(null, "", location.pathname);
      if (r.status === 200) {
        setForm.reset(); setForm.hidden = true;
        setMsg(msg, "Password updated. Sign in with your new password.", "ok");
        document.getElementById("after-reset").hidden = false;
      } else {
        setMsg(msg, r.data.message || "This reset link is invalid or expired. Request a new one.", "err");
        requestForm.hidden = false;
      }
    });
  }

  if (page === "account") {
    (async function () {
      const me = await api("/me");
      if (me.status !== 200 || !me.data.user) { location.href = "/account/login/?next=/account/"; return; }
      const u = me.data.user;
      document.getElementById("who").textContent =
        (u.displayName ? u.displayName + " · " : "") + u.email;
      const badge = document.getElementById("verified-badge");
      badge.textContent = u.emailVerified ? "Email verified" : "Email not verified";
      badge.className = "badge" + (u.emailVerified ? " ok" : " warn");
      document.getElementById("marketing-state").textContent = u.marketingConsent
        ? "Marketing email: on (you opted in at registration). Every marketing email has a one-click unsubscribe."
        : "Marketing email: off. You did not opt in, and that never affects downloads.";

      const kitVerified = document.getElementById("kit-verified");
      const kitUnverified = document.getElementById("kit-unverified");
      if (u.emailVerified) {
        kitVerified.hidden = false;
      } else {
        kitUnverified.hidden = false;
        const ts = initTurnstile(document.getElementById("turnstile"));
        document.getElementById("resend-btn").addEventListener("click", async function () {
          const btn = this;
          if (!ts.token()) return setMsg(msg, "Please complete the security check, then try again.", "err");
          busy(btn, true, "Sending…");
          const r = await api("/resend-verification", { email: u.email, turnstileToken: ts.token() });
          busy(btn, false); ts.reset();
          setMsg(msg, r.data.message || "A new verification link is on its way to " + u.email + ".", r.status < 400 ? "ok" : "err");
        });
      }

      const w = await api("/wishlist");
      const list = document.getElementById("wishlist");
      const items = (w.data && w.data.items) || [];
      list.innerHTML = "";
      if (!items.length) {
        const li = document.createElement("li"); li.textContent = "Nothing saved yet."; list.appendChild(li);
      } else {
        items.forEach(function (i) {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = "/products/" + encodeURIComponent(i.product_slug) + "/";
          a.textContent = i.product_slug;
          li.appendChild(a); list.appendChild(li);
        });
      }

      const sa = await api("/seller-application");
      if (sa.data && sa.data.application) {
        document.getElementById("seller").textContent = "Application status: " + sa.data.application.status +
          ". Seller approval and payout eligibility are reviewed separately from your account.";
      }
      document.getElementById("apply").addEventListener("click", async function () {
        busy(this, true, "Applying…");
        const r = await api("/seller-application", {});
        busy(this, false);
        setMsg(msg, r.data.message || (r.data.status ? "Application: " + r.data.status : "Could not submit. Try again."),
          r.status < 400 ? "ok" : "err");
      });
      document.getElementById("logout").addEventListener("click", async function () {
        await api("/logout", {}); location.href = "/account/login/";
      });
      document.getElementById("logoutAll").addEventListener("click", async function () {
        await api("/logout-all", {}); location.href = "/account/login/";
      });
      document.getElementById("exportBtn").addEventListener("click", async function () {
        const p = prompt("Enter your password to export your account data:");
        if (!p) return;
        const r = await api("/export", { password: p });
        if (r.status === 200) {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([JSON.stringify(r.data.export, null, 2)], { type: "application/json" }));
          a.download = "forgelab-account-export.json"; a.click();
          setMsg(msg, "Export downloaded.", "ok");
        } else setMsg(msg, r.data.message || "Export failed.", "err");
      });
      document.getElementById("deactivateBtn").addEventListener("click", async function () {
        const p = prompt("Enter your password to deactivate your account:");
        if (!p) return;
        const r = await api("/deactivate", { password: p });
        setMsg(msg, r.status === 200 ? "Account deactivated." : (r.data.message || "Could not deactivate."),
          r.status === 200 ? "ok" : "err");
      });
      document.getElementById("deleteBtn").addEventListener("click", async function () {
        const p = prompt("Enter your password. This permanently deletes your account data:");
        if (!p) return;
        if (prompt("Type DELETE to confirm") !== "DELETE") return;
        const r = await api("/delete", { password: p, confirm: "DELETE" });
        setMsg(msg, r.data.message || "", r.status === 200 ? "ok" : "err");
        if (r.status === 200) location.href = "/account/register/";
      });
    })();
  }
});
