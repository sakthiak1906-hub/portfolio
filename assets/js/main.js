/* Progressive enhancement: hero variant switch, filters, lightbox, Visual Archive, magnetic CTA,
   reveal-on-scroll, lazy looping videos. Everything is vanilla JS; the page is fully pre-rendered without it. */
(function () {
  'use strict';
  var P = window.PORTFOLIO, C = window.Components, IMG = window.IMAGES;
  var root = document.documentElement;
  var qs = new URLSearchParams(location.search);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');
  if (qs.has('noanim')) root.classList.add('noanim');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ── Theme (light / dark): saved choice, else default light; favicon follows ── */
  var tbtn = $('#theme-toggle'), fav = $('#favicon');
  function applyTheme(th, save) {
    root.setAttribute('data-theme', th);
    if (save) { try { localStorage.setItem('theme', th); } catch (e) {} }
    var tc = $('#theme-color'); if (tc) tc.setAttribute('content', th === 'dark' ? '#0c0c0c' : '#ffffff');
    if (tbtn) { tbtn.setAttribute('aria-pressed', String(th === 'dark')); tbtn.setAttribute('aria-label', th === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); }
    // drop the media-query icons and use one that matches the site theme (white mark on dark, black on light)
    $$('link[rel=icon]').forEach(function (l) { if (l !== fav) l.remove(); });
    if (fav) { fav.removeAttribute('media'); fav.href = 'assets/img/favicon-' + (th === 'dark' ? 'dark' : 'light') + '.png'; }
  }
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
  if (tbtn) tbtn.addEventListener('click', function () { applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true); });

  /* ── Hero layout: config value P.heroLayout, overridden by ?hero=a..e ── */
  function setHero(key) {
    key = String(key || '').toLowerCase();
    var cur = $('#top');
    if (!P.heroLayouts[key] || !cur || cur.getAttribute('data-hero') === key) return;
    cur.outerHTML = C.SiteHero(key);
    watchHero();
  }
  window.setHero = setHero;
  var heroIO;
  function watchHero() {
    var h = $('#top'); if (!h || !('IntersectionObserver' in window)) return;
    if (heroIO) heroIO.disconnect();
    heroIO = new IntersectionObserver(function (e) { root.classList.toggle('is-scrolled', !e[0].isIntersecting); }, { threshold: 0.02 });
    heroIO.observe(h);
  }
  setHero(qs.get('hero') || P.heroLayout);
  watchHero();

  /* ── Work filter pills (show/hide whole projects + the Visual Archive block) ── */
  var pills = $$('.work-bar .pill');
  pills.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      pills.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('.card, .archive-cta').forEach(function (el) {
        var cats = (el.getAttribute('data-categories') || '').split(',');
        el.hidden = !(f === 'all' || cats.indexOf(f) > -1);
      });
    });
  });

  /* ── Project view router: #/<id> opens one project full screen; anything else returns home ── */
  var openId = null;
  function route() {
    var m = /^#\/([\w-]+)$/.exec(location.hash), el = m && document.getElementById(m[1]);
    if (el && !el.hasAttribute('data-view')) el = null;
    $$('.project.is-open').forEach(function (p) { if (p !== el) { p.classList.remove('is-open'); $$('video', p).forEach(function (v) { v.pause(); }); } });
    if (el) { el.classList.add('is-open'); el.scrollTop = 0; root.classList.add('no-scroll'); openId = el.id; trim(el); var b = $('.pv-back', el); if (b) b.focus({ preventScroll: true }); }
    else { if (!drawer || !drawer.classList.contains('open')) root.classList.remove('no-scroll'); openId = null; }
  }
  /* Trim empty bands off text/detail pages: crop the 16:9 canvas to the content (desktop only) */
  function trim(scope) {
    $$('.page--detail, .page--text', scope).forEach(function (pg) {
      var inner = $('.page__inner', pg);
      if (!inner || $('.strip, .page__bg', pg)) return;
      if (window.innerWidth <= 900) { pg.style.aspectRatio = ''; inner.style.cssText = ''; return; }
      pg.style.aspectRatio = ''; inner.style.cssText = '';
      var r = pg.getBoundingClientRect(); if (!r.width) return;
      var k = 1456 / r.width, top = 1e9, bot = 0;
      $$('p,h3,h4,li,img,video', pg).forEach(function (e) { var b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2) return; top = Math.min(top, (b.top - r.top) * k); bot = Math.max(bot, (b.bottom - r.top) * k); });
      if (!bot) return;
      var a = Math.max(0, Math.round(top - 60)), z = Math.min(819, Math.round(bot + 60));
      if (z - a > 780) return;
      pg.style.aspectRatio = '1456 / ' + (z - a);
      inner.style.cssText = 'inset:auto;left:0;width:100%;height:calc(var(--u) * 819);top:calc(var(--u) * -' + a + ')';
    });
  }
  var trimT; window.addEventListener('resize', function () { clearTimeout(trimT); trimT = setTimeout(function () { var o = $('.project.is-open'); if (o) trim(o); }, 150); });
  window.addEventListener('hashchange', route);

  /* ── Lightbox ── */
  var lb = $('#lightbox'), lbImg = $('#lightbox-img'), lbClose = $('#lightbox-close'), lbFrom = null;
  function openLb(src, alt, from) { lbFrom = from || null; lbImg.src = src; lbImg.alt = alt || ''; lb.classList.add('active'); lbClose.focus(); }
  function closeLb() { lb.classList.remove('active'); lbImg.removeAttribute('src'); if (lbFrom && lbFrom.focus) lbFrom.focus(); }
  document.addEventListener('click', function (e) {
    var z = e.target.closest('[data-lightbox]');
    if (z) openLb(z.getAttribute('data-lightbox'), z.getAttribute('data-alt'), z);
  });
  lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });

  /* ── Visual Archive (existing media, built on first open) ── */
  var drawer = $('#archive-drawer'), board = $('#archive-board'), built = false, opener = null;
  var ROT = [-2.4, 1.6, -0.9, 2.2, -1.6, 0.8, 2.6, -2, 1.1, -0.5];
  function item(src, cat, n) {
    var isVid = /\.(mp4|webm)$/i.test(src), d = document.createElement('div'); d.className = 'tile'; d.setAttribute('data-cat', cat);
    d.style.setProperty('--r', ROT[n % ROT.length] + 'deg'); d.style.setProperty('--d', (n % 12) * 45 + 'ms');
    if (isVid) {
      var v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
      v.setAttribute('data-src', src); v.setAttribute('aria-label', 'Looping showreel clip'); v.setAttribute('width', 1920); v.setAttribute('height', 1080);
      if (reduce) v.controls = true; d.appendChild(v);
    } else {
      var m = IMG.archive[src] || {}, b = document.createElement('button'), i = document.createElement('img');
      b.type = 'button'; b.className = 'zoom'; b.setAttribute('data-lightbox', src); b.setAttribute('data-alt', 'Archive work');
      b.setAttribute('aria-label', 'Enlarge archive image');
      i.src = src; i.alt = 'Visual archive work'; i.loading = 'lazy'; i.decoding = 'async';
      if (m.w) { i.width = m.w; i.height = m.h; }
      b.appendChild(i); d.appendChild(b);
    }
    var tag = document.createElement('span'); tag.className = 'tile__tag'; tag.textContent = cat === 'left' ? P.archive.leftTitle : P.archive.rightTitle; d.appendChild(tag);
    if (!reduce) {
      d.addEventListener('pointermove', function (e) {
        var r = d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        
      });
      d.addEventListener('pointerleave', function () { d.style.setProperty('--tx', '0deg'); d.style.setProperty('--ty', '0deg'); });
    }
    return d;
  }
  function build() {
    if (built) return; built = true;
    // interleave the two sets so the board reads as one mixed collage
    var L = P.archive.left, R = P.archive.right, n = 0, i = 0, j = 0, ratio = L.length / R.length;
    while (i < L.length || j < R.length) {
      if (j >= R.length || (i < L.length && i <= j * ratio)) board.appendChild(item(L[i++], 'left', n++));
      else board.appendChild(item(R[j++], 'right', n++));
    }
    observeVideos(board);
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { root: drawer, rootMargin: '0px 0px -6% 0px' });
      $$('.tile', board).forEach(function (t) { io.observe(t); });
    } else $$('.tile', board).forEach(function (t) { t.classList.add('in'); });
  }
  var reelV = $('#reel-video'), reelB = $('#reel-play');
  function stopReel() { if (reelV && !reelV.paused) reelV.pause(); }
  function playReel() {
    if (!reelV) return;
    if (!reelV.src) reelV.src = reelV.getAttribute('data-reel');
    reelV.controls = true; reelV.muted = false; reelB.hidden = true; $('.reel-feature__bar').classList.add('is-playing');
    var p = reelV.play(); if (p && p.catch) p.catch(function () { reelV.muted = true; reelV.play(); });
  }
  if (reelB) reelB.addEventListener('click', playReel);
  if (reelV) reelV.addEventListener('click', function () { if (!reelV.controls) playReel(); });
  function archFilter(k) {
    $$('[data-arch]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-arch') === k)); });
    $$('.tile', board).forEach(function (t) { var show = k === 'all' || t.getAttribute('data-cat') === k; t.hidden = !show; if (show) t.classList.add('in'); });
    var rf = $('#arch-reel'); if (rf) { rf.hidden = !(k === 'all' || k === 'right'); if (rf.hidden) stopReel(); }
    drawer.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }
  $$('[data-arch]').forEach(function (b) { b.addEventListener('click', function () { archFilter(b.getAttribute('data-arch')); }); });
  var sh = $('#arch-shuffle');
  if (sh) sh.addEventListener('click', function () {
    build();
    var t = $$('.tile', board);
    for (var k = t.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)), x = t[k]; t[k] = t[r]; t[r] = x; }
    board.classList.add('shuffling');
    setTimeout(function () {
      t.forEach(function (e, idx) { e.style.setProperty('--r', ROT[(idx + Math.floor(Math.random() * 7)) % ROT.length] + 'deg'); board.appendChild(e); });
      board.classList.remove('shuffling');
    }, reduce ? 0 : 280);
  });
  function openArchive(from) { build(); opener = from; drawer.removeAttribute('inert'); drawer.classList.add('open'); root.classList.add('no-scroll'); drawer.scrollTop = 0; $('.drawer__close').focus({ preventScroll: true }); }
  function closeArchive() {
    drawer.classList.remove('open'); drawer.setAttribute('inert', ''); root.classList.remove('no-scroll');
    $$('video', drawer).forEach(function (v) { v.pause(); });
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }
  $$('[data-open-archive]').forEach(function (b) { b.addEventListener('click', function () { openArchive(b); }); });
  $$('[data-close-archive]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); closeArchive(); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (lb.classList.contains('active')) closeLb(); else if (drawer.classList.contains('open')) closeArchive(); else if (openId) location.hash = '#work';
  });

  /* ── Lazy looping videos: load + play only while on screen (saves bandwidth) ── */
  var vio = null;
  function observeVideos(scope) {
    var vids = $$('video[data-src]', scope); if (!vids.length) return;
    if (reduce || !('IntersectionObserver' in window)) { vids.forEach(function (v) { v.controls = true; v.preload = 'none'; v.poster = ''; if (!v.src) v.src = v.getAttribute('data-src'); }); return; }
    vio = vio || new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (!v.src) v.src = v.getAttribute('data-src'); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else if (v.src) v.pause();
      });
    }, { rootMargin: '200px 0px', threshold: 0.1 });
    vids.forEach(function (v) { vio.observe(v); });
  }
  observeVideos(document);
  route();

  /* ── Reveal on scroll (CSS gates this behind reduced-motion / ?noanim) ── */
  var rv = ['.cols', '.reel'];
  rv.forEach(function (s) { $$(s).forEach(function (el) { el.classList.add('reveal'); }); });
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }); }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { rio.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('in'); }); }

  /* ── Magnetic CTA (fine pointers only, not for reduced motion) ── */
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    $$('.magnetic').forEach(function (m) {
      m.addEventListener('mousemove', function (e) { var r = m.getBoundingClientRect(); m.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.12 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.12 + 'px)'; });
      m.addEventListener('mouseleave', function () { m.style.transform = ''; });
    });
  }
})();
