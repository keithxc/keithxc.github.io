/* KeithMo (keithxc.github.io) — Strict 5-Language i18n Controller (en, zh-TW, ja, ko, de) */
(function () {
  "use strict";

  var SUPPORTED = ["en", "zh-TW", "ja", "ko", "de"];
  var LANG_KEY = "keithmo_lang";

  var DESKPORT_PATHS = {
    en: "/deskport/",
    "zh-TW": "/deskport/zh-TW/",
    ja: "/deskport/ja/",
    ko: "/deskport/ko/",
    de: "/deskport/de/"
  };

  var DARKROOM_SUFFIX = {
    en: "",
    "zh-TW": "-zh-Hant",
    ja: "-ja",
    ko: "-ko",
    de: "-de"
  };

  function getTable(lang) {
    var locales = window.KEITHMO_LOCALES || {};
    return locales[lang] || locales.en || {};
  }

  function pickLocale(tag) {
    if (!tag) return "en";
    var low = tag.toLowerCase();
    if (low.indexOf("zh-tw") === 0 || low.indexOf("zh-hant") === 0 || low.indexOf("zh-hk") === 0) return "zh-TW";
    if (low.indexOf("ja") === 0) return "ja";
    if (low.indexOf("ko") === 0) return "ko";
    if (low.indexOf("de") === 0) return "de";
    return "en";
  }

  function syncProductLinks(lang) {
    var dpHref = DESKPORT_PATHS[lang] || DESKPORT_PATHS.en;
    document.querySelectorAll('[data-product-link="deskport"]').forEach(function (a) {
      a.setAttribute("href", dpHref);
    });

    var drSuffix = DARKROOM_SUFFIX[lang] || "";
    var drIndex = drSuffix ? "/darkroom-kit-site/index" + drSuffix + ".html" : "/darkroom-kit-site/";
    document.querySelectorAll('[data-product-link="darkroom"]').forEach(function (a) {
      a.setAttribute("href", drIndex);
    });

    var drPrivacy = "/darkroom-kit-site/privacy" + drSuffix + ".html";
    document.querySelectorAll('[data-product-privacy="darkroom"]').forEach(function (a) {
      a.setAttribute("href", drPrivacy);
    });

    var drSupport = "/darkroom-kit-site/support" + drSuffix + ".html";
    document.querySelectorAll('[data-product-support="darkroom"]').forEach(function (a) {
      a.setAttribute("href", drSupport);
    });
  }

  function applyLang(lang) {
    if (SUPPORTED.indexOf(lang) < 0) lang = "en";
    document.documentElement.lang = lang;
    var dict = getTable(lang);

    if (dict["meta.title"]) {
      document.title = dict["meta.title"];
    }

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute("data-i18n");
      var val = dict[key];
      if (val) nodes[i].textContent = val;
    }

    var ariaNodes = document.querySelectorAll("[data-i18n-aria]");
    for (var j = 0; j < ariaNodes.length; j++) {
      var ariaKey = ariaNodes[j].getAttribute("data-i18n-aria");
      if (dict[ariaKey]) ariaNodes[j].setAttribute("aria-label", dict[ariaKey]);
    }

    syncProductLinks(lang);

    var picker = document.getElementById("langPicker");
    if (picker && picker.value !== lang) picker.value = lang;
  }

  window.KeithMoI18n = {
    getDict: function () {
      return getTable(document.documentElement.lang || "en");
    },
    applyLang: applyLang
  };

  var savedLang = null;
  try { savedLang = localStorage.getItem(LANG_KEY); } catch (e) {}
  applyLang(SUPPORTED.indexOf(savedLang) >= 0 ? savedLang : pickLocale(navigator.language));

  var langPicker = document.getElementById("langPicker");
  if (langPicker) {
    langPicker.addEventListener("change", function () {
      applyLang(langPicker.value);
      try { localStorage.setItem(LANG_KEY, langPicker.value); } catch (e) {}
    });
  }
})();
