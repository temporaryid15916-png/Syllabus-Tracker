/* Single-device session guard for Syllabus Tracker Main App
 * Uses existing communityClient. Requires SQL migration:
 * 20261212000200_single_device_session.sql
 */
(function () {
  "use strict";

  var LS_KEY = "st_single_session_key";
  var FLAG_KEY = "st_single_session_kicked";
  var CHECK_MS = 25000;
  var claimedForUser = null;
  var timer = null;
  var kicking = false;

  function client() {
    try {
      return typeof communityClient !== "undefined" && communityClient ? communityClient : null;
    } catch (e) {
      return null;
    }
  }

  function user() {
    try {
      return typeof communityUser !== "undefined" && communityUser ? communityUser : null;
    } catch (e) {
      return null;
    }
  }

  function deviceKey() {
    try {
      var k = localStorage.getItem(LS_KEY);
      if (k && k.length >= 16) return k;
      k =
        (window.crypto && crypto.randomUUID && crypto.randomUUID()) ||
        "ss-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
      localStorage.setItem(LS_KEY, k);
      return k;
    } catch (e) {
      return "ss-fallback-" + String(Date.now());
    }
  }

  function deviceLabel() {
    try {
      var ua = navigator.userAgent || "";
      var short = ua.slice(0, 80);
      return short || "browser";
    } catch (e) {
      return "browser";
    }
  }

  function statusMsg(msg, kind) {
    try {
      if (typeof communityStatus === "function") communityStatus(msg, kind || "error");
    } catch (e) {}
    try {
      if (typeof window.appToast === "function") window.appToast(msg, kind || "error");
    } catch (e) {}
  }

  function markKicked() {
    try {
      sessionStorage.setItem(FLAG_KEY, "1");
    } catch (e) {}
  }

  function consumeKickedFlag() {
    try {
      if (sessionStorage.getItem(FLAG_KEY) === "1") {
        sessionStorage.removeItem(FLAG_KEY);
        return true;
      }
    } catch (e) {}
    return false;
  }

  async function claim() {
    var c = client();
    var u = user();
    if (!c || !u) return false;
    var key = deviceKey();
    try {
      var r = await c.rpc("claim_single_session", {
        p_session_key: key,
        p_device_label: deviceLabel()
      });
      if (r.error) throw r.error;
      claimedForUser = u.id;
      return true;
    } catch (e) {
      console.warn("[single-session] claim failed", e);
      return false;
    }
  }

  async function checkStillActive() {
    var c = client();
    var u = user();
    if (!c || !u || kicking) return true;
    var key = deviceKey();
    try {
      var r = await c.rpc("check_single_session", { p_session_key: key });
      if (r.error) {
        // If RPC missing (migration not run), do not force logout.
        return true;
      }
      var data = r.data;
      if (data && data.ok === false && data.reason === "replaced") {
        return false;
      }
      return true;
    } catch (e) {
      return true;
    }
  }

  async function forceLogoutOtherDevice() {
    if (kicking) return;
    kicking = true;
    stopTimer();
    markKicked();
    var msg =
      "অন্য ডিভাইসে এই অ্যাকাউন্টে লগইন হওয়ায় এই ডিভাইস থেকে লগআউট করা হয়েছে। / Logged out because this account signed in on another device.";
    try {
      if (typeof communitySignOut === "function") {
        await communitySignOut();
      } else if (client()) {
        await client().auth.signOut();
      }
    } catch (e) {}
    statusMsg(msg, "error");
    try {
      alert(msg);
    } catch (e) {}
    kicking = false;
  }

  async function verify() {
    var u = user();
    if (!u) return;
    var ok = await checkStillActive();
    if (!ok) await forceLogoutOtherDevice();
  }

  function startTimer() {
    stopTimer();
    timer = setInterval(function () {
      if (document.visibilityState === "visible") verify();
    }, CHECK_MS);
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  async function onLoggedIn() {
    var u = user();
    if (!u) return;
    // New login or restored session: claim this device as the only active one.
    // Claiming on every fresh apply means the latest device wins.
    await claim();
    startTimer();
    setTimeout(verify, 2000);
  }

  function onLoggedOut() {
    claimedForUser = null;
    stopTimer();
    if (consumeKickedFlag()) {
      var msg =
        "অন্য ডিভাইসে এই অ্যাকাউন্টে লগইন হওয়ায় এই ডিভাইস থেকে লগআউট করা হয়েছে। / Logged out because this account signed in on another device.";
      setTimeout(function () {
        statusMsg(msg, "error");
      }, 300);
    }
  }

  function hookApplySession() {
    if (typeof window.communityApplySession !== "function") return false;
    if (window.communityApplySession.__singleSessionHooked) return true;
    var orig = window.communityApplySession;
    window.communityApplySession = function (session) {
      var prev = null;
      try {
        prev = communityUser ? communityUser.id : null;
      } catch (e) {}
      var result = orig.apply(this, arguments);
      var next = session && session.user ? session.user.id : null;
      if (next) {
        // Always claim on login/session apply so the newest device wins.
        setTimeout(onLoggedIn, 0);
      } else if (prev && !next) {
        onLoggedOut();
      }
      return result;
    };
    window.communityApplySession.__singleSessionHooked = true;
    return true;
  }

  function boot() {
    var tries = 0;
    (function wait() {
      tries++;
      if (!hookApplySession() && tries < 40) {
        setTimeout(wait, 250);
        return;
      }
      // If already logged in when this script loads
      setTimeout(function () {
        if (user()) onLoggedIn();
      }, 800);
    })();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && user()) verify();
  });
  window.addEventListener("focus", function () {
    if (user()) verify();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.stSingleSession = {
    claim: claim,
    verify: verify,
    deviceKey: deviceKey
  };
})();
