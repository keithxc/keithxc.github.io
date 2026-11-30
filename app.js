/* KeithMo (keithxc.github.io) — Interactive Controller
 * - 2-state OS-reverting color-scheme toggle synchronized across tabs
 * - Accessible category filter bar with horizontal fade fallback
 * - Native <dialog> scroll-snap mobile drawer with IO + Safari/Firefox fallbacks
 */
(function () {
  "use strict";

  var THEME_KEY = "keithmo_theme";

  function getDict() {
    return window.KeithMoI18n ? window.KeithMoI18n.getDict() : {};
  }

  /* ==================== 1. Color-Scheme Toggle ==================== */
  var metaScheme = document.querySelector('meta[name="color-scheme"]');
  var darkMQ = window.matchMedia("(prefers-color-scheme: dark)");

  function getStoredTheme() {
    try {
      var v = localStorage.getItem(THEME_KEY);
      return v === "light" || v === "dark" ? v : null;
    } catch (e) {
      return null;
    }
  }

  function applyTheme(stored) {
    if (metaScheme) metaScheme.content = stored || "light dark";
  }

  var themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var stored = getStoredTheme();
      var sys = darkMQ.matches ? "dark" : "light";
      var rendered = stored || sys;
      var target = rendered === "dark" ? "light" : "dark";
      if (target === sys) {
        try { localStorage.removeItem(THEME_KEY); } catch (e) {}
        applyTheme(null);
      } else {
        try { localStorage.setItem(THEME_KEY, target); } catch (e) {}
        applyTheme(target);
      }
    });
  }

  window.addEventListener("storage", function (e) {
    if (e.key === THEME_KEY) applyTheme(getStoredTheme());
  });

  /* ==================== 2. Software Category Filter ==================== */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-pill"));
  var cards = Array.prototype.slice.call(document.querySelectorAll("#softwareGrid .app-card"));
  var statusEl = document.getElementById("filterStatus");

  function applyFilter(filterKey, announce) {
    var visibleCount = 0;
    cards.forEach(function (card) {
      var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
      var show = filterKey === "all" || tags.indexOf(filterKey) >= 0;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    filterBtns.forEach(function (btn) {
      var active = btn.getAttribute("data-filter") === filterKey;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (announce && statusEl) {
      var dict = getDict();
      var tpl = dict["filter.status"] || "Showing {n} apps.";
      statusEl.textContent = tpl.replace("{n}", String(visibleCount));
    }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-filter") || "all";
      applyFilter(key, true);
      if (btn.scrollIntoView) {
        try {
          btn.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
        } catch (e) {
          btn.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }
    });
  });

  /* ==================== 3. Mobile Navigation Drawer (<dialog>) ==================== */
  var drawer = document.getElementById("navDrawer");
  var openBtn = document.getElementById("menuToggle");
  var closeBtn = document.getElementById("drawerClose");

  if (drawer && openBtn && closeBtn) {
    var scroller = drawer.querySelector(".drawer-scroller");
    var sheet = drawer.querySelector(".drawer-sheet");
    var supportsScrollTimeline = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"));
    var supportsInitialTarget = !!(window.CSS && CSS.supports && CSS.supports("scroll-initial-target", "nearest"));

    function onDrawerOpened() {
      openBtn.setAttribute("aria-expanded", "true");
    }

    function onDrawerClosed() {
      if (drawer.open) drawer.close();
      openBtn.setAttribute("aria-expanded", "false");
    }

    function openDrawer() {
      if (!drawer.open) drawer.showModal();
      if (!supportsInitialTarget && scroller) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            scroller.scrollTo({ left: 0, behavior: "auto" });
          });
        });
      } else if (scroller) {
        scroller.scrollTo({ left: 0, behavior: "auto" });
      }
    }

    function closeDrawer() {
      if (!drawer.open) return;
      if (scroller) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
      } else {
        onDrawerClosed();
      }
    }

    if (scroller && sheet && "IntersectionObserver" in window) {
      var visibleThreshold = Math.min(0.05, 1 / Math.max(window.innerWidth || 320, 320));
      var drawerObserver = new IntersectionObserver(
        function (entries) {
          if (!drawer.open) return;
          var entry = entries[entries.length - 1];
          if (entry.intersectionRatio < visibleThreshold) onDrawerClosed();
          if (entry.intersectionRatio >= 0.99) onDrawerOpened();
        },
        { root: drawer, threshold: [visibleThreshold, 0.99] }
      );
      drawerObserver.observe(sheet);
    }

    if (!supportsScrollTimeline && scroller && sheet) {
      scroller.addEventListener("scroll", function () {
        var width = sheet.offsetWidth || 1;
        var ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
        drawer.style.setProperty("--drawer-backdrop", String(ratio));
      }, { passive: true });
    }

    openBtn.addEventListener("click", openDrawer);
    closeBtn.addEventListener("click", closeDrawer);

    drawer.addEventListener("click", function (event) {
      if (sheet && !sheet.contains(event.target)) closeDrawer();
    });

    drawer.addEventListener("cancel", function (event) {
      if (event.cancelable) {
        event.preventDefault();
        closeDrawer();
      } else {
        openBtn.setAttribute("aria-expanded", "false");
      }
    });

    drawer.querySelectorAll("a[href^='#']").forEach(function (link) {
      link.addEventListener("click", closeDrawer);
    });
  }
})();
