/* Deck behaviour: lazy videos, live-site iframes (click to interact), theme on case pages, nav state on home. */
(function () {
  'use strict';
  var root = document.documentElement, body = document.body;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = 'IntersectionObserver' in window;

  /* looping videos: load + play only while on screen; the film (controls) just loads its source */
  var STATIC = /[?&]static/.test(location.search);
  var vids = $$('video[data-src]');
  function arm(v) { if (STATIC) return; if (!v.src) v.src = v.getAttribute('data-src'); }
  if (!io || reduce) vids.forEach(function (v) { v.controls = true; arm(v); });
  else {
    vids.forEach(function (v) { if (v.hasAttribute('data-ctl')) v.controls = true; });
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { arm(v); if (!v.controls || v.loop) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
        else if (v.src && !v.paused) v.pause();
      });
    }, { rootMargin: '200px 0px', threshold: 0.15 });
    vids.forEach(function (v) { vio.observe(v); });
  }

  /* live sites: iframe src is set when the slide approaches the viewport; a shield keeps page scroll working until clicked */
  var frames = $$('.frame'), STATIC = /[?&]static/.test(location.search);
  function load(f) { if (STATIC) return; var i = f.querySelector('iframe'); if (i && !i.src) i.src = i.getAttribute('data-src'); }
  if (io) {
    var fio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { load(e.target); fio.unobserve(e.target); } }); }, { rootMargin: '700px 0px' });
    frames.forEach(function (f) { fio.observe(f); });
  } else frames.forEach(load);
  frames.forEach(function (f) {
    var sh = f.querySelector('.shield');
    sh.addEventListener('click', function () { f.classList.add('live'); });
    f.addEventListener('mouseleave', function () { f.classList.remove('live'); });
    sh.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { f.classList.add('live'); e.preventDefault(); } });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') frames.forEach(function (f) { f.classList.remove('live'); }); });

  /* home: show the small logo in the nav once the cover has scrolled away */
  var cv = document.getElementById('cover');
  if (cv && io) new IntersectionObserver(function (e) { root.classList.toggle('is-scrolled', !e[0].isIntersecting); }, { threshold: 0.02 }).observe(cv);
})();
