(function () {
  'use strict';

  // ── T040: Theme Toggle ──────────────────────────────────────────────

  function readTheme() {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  }

  function saveTheme(theme) {
    try { localStorage.setItem('theme', theme); } catch (e) { /* storage blocked */ }
  }

  function initTheme() {
    var saved = readTheme();
    if (saved) {
      document.documentElement.setAttribute('data-theme', saved);
    }
    updateThemeLabel();
  }

  function updateThemeLabel() {
    var toggle = document.getElementById('theme-toggle');
    if (!toggle) return;
    var light = document.documentElement.getAttribute('data-theme') === 'light';
    toggle.setAttribute('aria-checked', light ? 'true' : 'false');
  }

  function applyTheme(next) {
    document.documentElement.setAttribute('data-theme', next);
    saveTheme(next);
    updateThemeLabel();
  }

  // The finger reaches in and flicks the lever; the theme changes at the
  // moment of contact (FLICK_CONTACT_MS), so the lever and the page move together.
  var FLICK_CONTACT_MS = 300;
  var flipping = false;

  function toggleTheme() {
    var toggle = document.getElementById('theme-toggle');
    var next = document.documentElement.getAttribute('data-theme') === 'light'
      ? 'dark' : 'light';
    var reduce = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    markUsed();
    if (reduce || !toggle) { applyTheme(next); return; }
    if (flipping) return;
    flipping = true;

    toggle.classList.remove('is-hinting');
    var cls = next === 'light' ? 'is-flipping-up' : 'is-flipping-down';
    toggle.classList.add(cls);
    setTimeout(function () { applyTheme(next); }, FLICK_CONTACT_MS);
    setTimeout(function () {
      toggle.classList.remove(cls);
      flipping = false;
    }, 640);
  }

  // Until a visitor has used the switch, the finger demonstrates it once per
  // session: a short lean-in and double tap a few seconds after load.
  var HINT_DELAY_MS = 2500;
  var HINT_MS = 1700;

  function markUsed() {
    try { localStorage.setItem('switchUsed', '1'); } catch (e) { /* blocked */ }
  }

  function scheduleHint(toggle) {
    try {
      if (localStorage.getItem('switchUsed') ||
          sessionStorage.getItem('switchHinted')) return;
      sessionStorage.setItem('switchHinted', '1');
    } catch (e) { return; }
    if (window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    setTimeout(function () {
      if (flipping || toggle.matches(':hover, :focus-visible')) return;
      toggle.classList.add('is-hinting');
      setTimeout(function () {
        toggle.classList.remove('is-hinting');
      }, HINT_MS);
    }, HINT_DELAY_MS);
  }

  // ── Init ────────────────────────────────────────────────────────────

  initTheme();

  document.addEventListener('DOMContentLoaded', function () {
    var themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', toggleTheme);
      scheduleHint(themeToggle);
    }

  });
})();
