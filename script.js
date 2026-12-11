/* =========================================================
   トワツ（ToWhats） — script.js  (shared by every page)
   1. Language (ja / en)
   2. Menu
   3. Scroll: the header gets a line, sections fade in
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function store(key, value) {
    try {
      if (value === undefined) { return window.localStorage.getItem(key); }
      window.localStorage.setItem(key, value);
    } catch (e) { /* storage unavailable */ }
    return null;
  }

  /* =========================================================
     1. Language
     Japanese is written in the HTML, English lives in data-en.
     ========================================================= */
  var TEXT = {
    ja: { menu: 'メニュー', open: 'メニューを開く', close: 'メニューを閉じる' },
    en: { menu: 'Menu', open: 'Open menu', close: 'Close menu' }
  };
  // Each page keeps its own <title>; <html data-title-en="…"> gives the English one.
  var TITLES = { ja: document.title, en: root.getAttribute('data-title-en') || document.title };

  var translatable = $$('[data-en]');
  translatable.forEach(function (el) { el.setAttribute('data-ja', el.innerHTML); });

  var lang = store('towhats-lang') === 'en' ? 'en' : 'ja';
  window.TOWHATS = window.TOWHATS || {};
  window.TOWHATS.lang = lang;

  function applyLang(next) {
    translatable.forEach(function (el) {
      el.innerHTML = el.getAttribute(next === 'en' ? 'data-en' : 'data-ja');
    });
    lang = next;
    root.lang = next;
    root.setAttribute('data-lang', next);
    document.title = TITLES[next];
    nav.setAttribute('aria-label', TEXT[next].menu);
    syncBurgerLabel();
    refreshWebFonts();
    // Parts drawn later by other scripts (blog lists) re-render on this.
    window.TOWHATS.lang = next;
    document.dispatchEvent(new CustomEvent('towhats:lang', { detail: next }));
  }

  // Morisawa's web fonts are subset to the characters on the page when it loads.
  // After swapping the language the new characters must be requested again.
  // (TypeSquare-style loader: Ts.loadFont(). Harmless no-op when it is absent.)
  function refreshWebFonts() {
    if (window.Ts && typeof window.Ts.loadFont === 'function') {
      window.Ts.loadFont();
    }
  }

  $('#langToggle').addEventListener('click', function () {
    var next = lang === 'ja' ? 'en' : 'ja';
    store('towhats-lang', next);
    applyLang(next);
  });

  /* =========================================================
     2. Menu (mobile)
     ========================================================= */
  var nav = $('#nav');
  var burger = $('#burger');

  function syncBurgerLabel() {
    var open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-label', TEXT[lang][open ? 'close' : 'open']);
  }

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    syncBurgerLabel();
  }

  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  $$('#nav a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setMenu(false); }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.header__bar')) { setMenu(false); }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 960) { setMenu(false); }
  });

  /* =========================================================
     3. Scroll
     ========================================================= */
  var reveals = $$('.reveal');
  var header = $('#header');

  function onScroll() {
    var vh = window.innerHeight;
    if (header) { header.classList.toggle('is-scrolled', window.scrollY > 40); }

    // Fade blocks in once they reach the lower part of the screen.
    for (var i = reveals.length - 1; i >= 0; i--) {
      if (reduceMotion || reveals[i].getBoundingClientRect().top < vh * 0.88) {
        reveals[i].classList.add('is-visible');
        reveals.splice(i, 1);
      }
    }
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) { return; }
    ticking = true;
    window.requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* =========================================================
     4. Photo rows: the arrow buttons move by one photo
     ========================================================= */
  $$('[data-scroll]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var track = btn.closest('section').querySelector('[data-scroller]');
      if (!track) { return; }
      var card = track.querySelector('li');
      var step = card ? card.getBoundingClientRect().width + 20 : 320;
      track.scrollBy({ left: step * Number(btn.getAttribute('data-scroll')), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* ---------- boot ---------- */
  var year = $('#year');
  if (year) { year.textContent = String(new Date().getFullYear()); }
  applyLang(lang);
  onScroll();
})();
