/* ==========================================================================
   Memofun — Shared utilities
   Exposes window.App.utils
   Load with: <script src="assets/js/utils.js"></script>
   ========================================================================== */
(function () {
  'use strict';

  window.App = window.App || {};

  /** Shortcut for querySelector. */
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  /** Shortcut for querySelectorAll (returns an Array). */
  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /** true if the user prefers less animation. */
  function reducedMotion() {
    return window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /** Generates a short, non-cryptographic unique id for local records. */
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  var ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  /** Escapes free text before it is concatenated into an innerHTML string. */
  function escapeHtml(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (c) { return ESCAPE_MAP[c]; });
  }

  /** Card text for innerHTML: the bare tags of the deck format (technical.md
      §3) stay, and any other "<" is shown as text, so a deck file can never
      add an element or an attribute of its own. */
  function cardHtml(text) {
    return String(text == null ? '' : text).replace(/<(?!\/?(?:mark|b|i|u|br)\s*\/?>)/gi, '&lt;');
  }

  /** An icon that arrives in the URL is an emoji, never markup:
      App.suiteChrome draws a value that starts with "<" as HTML. */
  function iconParam(value) {
    return value && value.indexOf('<') === -1 ? value : '';
  }

  /** A `back` address that arrives in the URL, or '' when it leaves this
      site. The protocol is compared too, which rejects "javascript:". */
  function sameSiteUrl(value) {
    if (!value) return '';
    try {
      var url = new URL(value, window.location.href);
      return url.protocol === window.location.protocol && url.host === window.location.host ? value : '';
    } catch (e) {
      return '';
    }
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  /** Registers the service worker at `path` (relative to the current
      page) and, only on an actual update — not the first-ever install —
      reloads the page once the new version takes control, so an open
      tab never stays stuck on an old cached version. */
  function registerServiceWorker(path) {
    if (!('serviceWorker' in navigator)) return;
    var hadController = !!navigator.serviceWorker.controller;
    var reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
    /* updateViaCache: 'none' keeps the update check off the HTTP cache. */
    navigator.serviceWorker.register(path, { updateViaCache: 'none' })
      .then(function (registration) {
        /* Check for a new sw.js whenever the tab becomes visible again. */
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'visible') registration.update().catch(function () {});
        });
      })
      .catch(function () {});
  }

  window.App.utils = {
    $: $,
    $$: $$,
    reducedMotion: reducedMotion,
    uid: uid,
    escapeHtml: escapeHtml,
    cardHtml: cardHtml,
    iconParam: iconParam,
    sameSiteUrl: sameSiteUrl,
    downloadBlob: downloadBlob,
    registerServiceWorker: registerServiceWorker
  };
})();
