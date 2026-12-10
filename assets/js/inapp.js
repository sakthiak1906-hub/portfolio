/* Instagram / Facebook / LinkedIn in-app browsers can't save files, and a page can't reliably open the real browser,
   so tapping a Swiss Grid Pro download shows a floating box that points at the ••• menu instead. */
(function () {
  if (!/Instagram|FBAN|FBAV|LinkedInApp/.test(navigator.userAgent)) return;
  var item = /LinkedInApp/.test(navigator.userAgent) ? 'Open in browser' : 'Open in external browser';
  var wrap = document.createElement('div');
  wrap.innerHTML =
    '<style>' +
    '.iab{position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.55)}' +
    '.iab__box{position:absolute;top:18px;right:12px;width:min(300px,calc(100% - 24px));padding:18px;border-radius:14px;background:#fff;color:#000;font:14px/1.5 Poppins,system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.3);animation:iab-float 2s ease-in-out infinite}' +
    '.iab__box::before{content:"";position:absolute;top:-8px;right:14px;border:8px solid transparent;border-top:0;border-bottom-color:#fff}' +
    '.iab__box p{margin:0 0 14px}' +
    '.iab__box button{border:0;border-radius:99px;padding:9px 18px;background:#000;color:#fff;font:600 13px Poppins,system-ui,sans-serif;cursor:pointer}' +
    '@keyframes iab-float{50%{transform:translateY(6px)}}' +
    '@media (prefers-reduced-motion:reduce){.iab__box{animation:none}}' +
    '</style>' +
    '<div class="iab" role="dialog" aria-modal="true" aria-label="Open in your browser">' +
    '<div class="iab__box"><p>Downloads don’t work inside this app. Tap <b>•••</b> at the top right, then <b>' + item + '</b>.</p>' +
    '<button type="button">Got it</button></div></div>';
  wrap.querySelector('button').onclick = function () { wrap.remove(); };
  // capture phase + preventDefault: runs before tools.js, which then skips its own download
  document.addEventListener('click', function (e) {
    if (!e.target.closest('a[data-dl]')) return;
    e.preventDefault();
    document.body.appendChild(wrap);
  }, true);
})();
