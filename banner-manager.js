/* Smart Image Banner Manager — Main App display (v1)
 * Uses existing communityClient / communityUser. No extra Supabase client.
 * Frequency + scheduling enforced client-side; RLS guarantees only published
 * in-window campaigns are readable.
 */
(function () {
  "use strict";

  var LS_PREFIX = "st_banner_hist_";
  var SESSION_KEY = "st_banner_session_shown";
  var OPEN_KEY = "st_banner_open_token";
  var shownThisBoot = false;
  var activeTimer = null;
  var bootToken = String(Date.now()) + "-" + Math.random().toString(36).slice(2, 8);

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

  function localDay() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }

  function readLocalHist(id) {
    try {
      var raw = localStorage.getItem(LS_PREFIX + id);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeLocalHist(id, data) {
    try {
      localStorage.setItem(LS_PREFIX + id, JSON.stringify(data));
    } catch (e) {}
  }

  function sessionMap() {
    try {
      var raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function markSession(id) {
    try {
      var m = sessionMap();
      m[id] = true;
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(m));
    } catch (e) {}
  }

  function wasSessionShown(id) {
    return !!sessionMap()[id];
  }

  function ensureOpenToken() {
    try {
      if (!sessionStorage.getItem(OPEN_KEY)) {
        sessionStorage.setItem(OPEN_KEY, bootToken);
      }
      return sessionStorage.getItem(OPEN_KEY);
    } catch (e) {
      return bootToken;
    }
  }

  function shouldShow(banner, hist) {
    var freq = banner.frequency || "once_per_session";
    var now = Date.now();
    if (freq === "every_open") {
      // Once per genuine document load / app open. shownThisBoot prevents
      // duplicate shows from re-entrant init in the same load.
      return true;
    }
    if (freq === "once_per_session") {
      return !wasSessionShown(banner.id);
    }
    if (freq === "once_per_day") {
      var day = localDay();
      if (hist && hist.day === day) return false;
      if (hist && hist.last_shown_at) {
        var ld = new Date(hist.last_shown_at);
        if (!isNaN(ld) && ld.toDateString() === new Date().toDateString()) return false;
      }
      return true;
    }
    if (freq === "once_per_user") {
      if (hist && (hist.show_count > 0 || hist.last_shown_at)) return false;
      return true;
    }
    if (freq === "every_x_hours") {
      var hours = Number(banner.frequency_hours) || 24;
      if (!hist || !hist.last_shown_at) return true;
      var last = new Date(hist.last_shown_at).getTime();
      if (isNaN(last)) return true;
      return now - last >= hours * 3600 * 1000;
    }
    return true;
  }

  async function loadHistoryMap(ids) {
    var map = {};
    var u = user();
    var c = client();
    if (u && c && ids.length) {
      try {
        var r = await c
          .from("banner_display_history")
          .select("banner_id,last_shown_at,show_count")
          .eq("user_id", u.id)
          .in("banner_id", ids);
        if (!r.error && r.data) {
          r.data.forEach(function (row) {
            map[row.banner_id] = {
              last_shown_at: row.last_shown_at,
              show_count: row.show_count,
              day: row.last_shown_at ? new Date(row.last_shown_at).toISOString().slice(0, 10) : null
            };
          });
        }
      } catch (e) {}
    }
    ids.forEach(function (id) {
      if (!map[id]) {
        var local = readLocalHist(id);
        if (local) map[id] = local;
      }
    });
    return map;
  }

  async function recordShow(banner) {
    var nowIso = new Date().toISOString();
    var prev = readLocalHist(banner.id) || {};
    var next = {
      last_shown_at: nowIso,
      show_count: (prev.show_count || 0) + 1,
      day: localDay()
    };
    writeLocalHist(banner.id, next);
    markSession(banner.id);

    var u = user();
    var c = client();
    if (u && c) {
      try {
        if (typeof c.rpc === "function") {
          await c.rpc("banner_record_show", { p_banner_id: banner.id });
        } else {
          await c.from("banner_display_history").upsert(
            {
              banner_id: banner.id,
              user_id: u.id,
              last_shown_at: nowIso,
              show_count: next.show_count
            },
            { onConflict: "banner_id,user_id" }
          );
        }
      } catch (e) {}
    }
  }

  function ensureModal() {
    var el = document.getElementById("stBannerModal");
    if (el) return el;
    el = document.createElement("div");
    el.id = "stBannerModal";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-hidden", "true");
    el.innerHTML =
      '<div class="st-banner-backdrop" data-st-banner-dismiss="1"></div>' +
      '<div class="st-banner-card" role="document">' +
      '  <button type="button" class="st-banner-close" id="stBannerClose" aria-label="Close">×</button>' +
      '  <div class="st-banner-media"><img id="stBannerImg" alt=""></div>' +
      '  <div class="st-banner-body">' +
      '    <h3 id="stBannerTitle"></h3>' +
      '    <p id="stBannerDesc"></p>' +
      "  </div>" +
      '  <div class="st-banner-progress" id="stBannerProgress" hidden></div>' +
      "</div>";
    document.body.appendChild(el);

    if (!document.getElementById("stBannerStyles")) {
      var style = document.createElement("style");
      style.id = "stBannerStyles";
      style.textContent =
        "#stBannerModal{position:fixed;inset:0;z-index:10050;display:none;align-items:center;justify-content:center;padding:16px}" +
        "#stBannerModal.open{display:flex}" +
        "#stBannerModal .st-banner-backdrop{position:absolute;inset:0;background:rgba(6,10,20,.72);backdrop-filter:blur(6px)}" +
        "#stBannerModal .st-banner-card{position:relative;z-index:1;width:min(560px,100%);max-height:min(90vh,720px);overflow:auto;border-radius:18px;background:linear-gradient(160deg,#151e34,#0f1628);border:1px solid rgba(155,140,255,.28);box-shadow:0 24px 60px rgba(0,0,0,.45);color:#eef3ff}" +
        "#stBannerModal .st-banner-close{position:absolute;top:10px;right:10px;z-index:2;width:36px;height:36px;border-radius:999px;border:1px solid rgba(255,255,255,.15);background:rgba(0,0,0,.45);color:#fff;font-size:22px;line-height:1;cursor:pointer}" +
        "#stBannerModal .st-banner-media{background:#0a1020}" +
        "#stBannerModal .st-banner-media img{display:block;width:100%;max-height:min(52vh,420px);object-fit:contain;background:#0a1020}" +
        "#stBannerModal .st-banner-body{padding:14px 16px 18px}" +
        "#stBannerModal .st-banner-body h3{margin:0 0 6px;font:700 17px/1.3 system-ui,sans-serif}" +
        "#stBannerModal .st-banner-body h3:empty,#stBannerModal .st-banner-body p:empty{display:none}" +
        "#stBannerModal .st-banner-body p{margin:0;color:#9aa8c7;font-size:13px;line-height:1.45;white-space:pre-wrap}" +
        "#stBannerModal .st-banner-progress{height:3px;background:linear-gradient(90deg,#8d80ff,#5b9fe9);transform-origin:left center;transform:scaleX(1)}" +
        "@media (max-width:520px){#stBannerModal{padding:10px}#stBannerModal .st-banner-card{border-radius:14px}}";
      document.head.appendChild(style);
    }
    return el;
  }

  function hideBanner() {
    var el = document.getElementById("stBannerModal");
    if (!el) return;
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
    if (activeTimer) {
      clearTimeout(activeTimer);
      activeTimer = null;
    }
    var bar = document.getElementById("stBannerProgress");
    if (bar) {
      bar.hidden = true;
      bar.style.transition = "none";
      bar.style.transform = "scaleX(1)";
    }
  }

  function showBanner(banner) {
    if (shownThisBoot) return;
    shownThisBoot = true;
    ensureOpenToken();

    var el = ensureModal();
    var img = document.getElementById("stBannerImg");
    var title = document.getElementById("stBannerTitle");
    var desc = document.getElementById("stBannerDesc");
    var closeBtn = document.getElementById("stBannerClose");
    var bar = document.getElementById("stBannerProgress");

    img.onload = null;
    img.onerror = function () {
      hideBanner();
      shownThisBoot = false;
    };
    img.alt = banner.title || "Banner";
    img.src = banner.image_url;
    title.textContent = banner.title || "";
    desc.textContent = banner.description || "";

    var allowClose = banner.allow_manual_close !== false;
    closeBtn.style.display = allowClose ? "" : "none";

    function onDismiss(ev) {
      if (!allowClose) return;
      if (ev) ev.preventDefault();
      hideBanner();
    }

    closeBtn.onclick = onDismiss;
    el.querySelector(".st-banner-backdrop").onclick = function (ev) {
      if (allowClose) onDismiss(ev);
    };

    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");

    recordShow(banner);

    var secs = banner.auto_close_seconds;
    if (secs && secs > 0) {
      bar.hidden = false;
      bar.style.transition = "none";
      bar.style.transform = "scaleX(1)";
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          bar.style.transition = "transform " + secs + "s linear";
          bar.style.transform = "scaleX(0)";
        });
      });
      activeTimer = setTimeout(function () {
        hideBanner();
      }, secs * 1000);
    } else {
      bar.hidden = true;
    }
  }

  async function fetchEligible() {
    var c = client();
    if (!c) return [];
    try {
      var r = await c.rpc("banner_get_eligible");
      if (!r.error && Array.isArray(r.data)) return r.data;
    } catch (e) {}
    try {
      var nowIso = new Date().toISOString();
      var q = await c
        .from("banner_campaigns")
        .select("*")
        .eq("status", "published")
        .order("priority", { ascending: false })
        .order("created_at", { ascending: false });
      if (q.error) return [];
      return (q.data || []).filter(function (b) {
        if (b.starts_at && new Date(b.starts_at).getTime() > Date.now()) return false;
        if (b.ends_at && new Date(b.ends_at).getTime() <= Date.now()) return false;
        return true;
      });
    } catch (e) {
      return [];
    }
  }

  async function tryShow() {
    if (shownThisBoot) return;
    if (document.visibilityState === "hidden") return;
    var list = await fetchEligible();
    if (!list.length) return;
    var ids = list.map(function (b) { return b.id; });
    var histMap = await loadHistoryMap(ids);
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (!b.image_url) continue;
      if (shouldShow(b, histMap[b.id])) {
        showBanner(b);
        return;
      }
    }
  }

  function schedule() {
    // Defer slightly so auth/community can settle; do not block startup.
    setTimeout(function () {
      tryShow();
    }, 1800);
    setTimeout(function () {
      if (!shownThisBoot) tryShow();
    }, 5000);
  }

  // Re-check after community auth settles (once_per_user needs user id)
  var hooked = false;
  function hookAuth() {
    if (hooked) return;
    try {
      if (typeof window.communityApplySession === "function") {
        hooked = true;
        var orig = window.communityApplySession;
        window.communityApplySession = function () {
          var r = orig.apply(this, arguments);
          setTimeout(function () {
            if (!shownThisBoot) tryShow();
          }, 600);
          return r;
        };
      }
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      ensureOpenToken();
      hookAuth();
      schedule();
    });
  } else {
    ensureOpenToken();
    hookAuth();
    schedule();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && !shownThisBoot) {
      setTimeout(function () {
        if (!shownThisBoot) tryShow();
      }, 400);
    }
  });

  window.stBannerManager = {
    refresh: function () {
      shownThisBoot = false;
      return tryShow();
    },
    hide: hideBanner
  };
})();
