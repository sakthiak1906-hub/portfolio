/* Tools page: [data-dl] links (.jsx, .pdf) always save as a file and never open in the browser.
   On click the file's bytes load from assets/js/tools-files/<name>.js (a script tag, so it works from file:// and on any host),
   then save as a download. Without JS the plain <a download target="_blank"> link is used. */
(function () {
  function save(blob, name) {
    var u = URL.createObjectURL(blob), l = document.createElement('a');
    l.href = u; l.download = name; document.body.appendChild(l); l.click(); l.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }
  function plain(a, name) { var l = document.createElement('a'); l.href = a.href; l.download = name; document.body.appendChild(l); l.click(); l.remove(); }
  function fromB64(b64, name) {
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    save(new Blob([bytes], { type: 'application/octet-stream' }), name);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-dl]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || !window.URL) return;
    e.preventDefault();
    var name = a.getAttribute('href').split('/').pop(), have = window.TOOL_FILES && window.TOOL_FILES[name];
    if (have) return fromB64(have, name);
    var s = document.createElement('script');
    s.src = a.getAttribute('data-embed');
    s.onload = function () { window.TOOL_FILES && window.TOOL_FILES[name] ? fromB64(window.TOOL_FILES[name], name) : plain(a, name); };
    s.onerror = function () { plain(a, name); };
    document.head.appendChild(s);
  });
})();

/* Instagram / Facebook in-app browsers can't save files: offer a way out to the real browser.
   Android uses an intent: link; x-safari-https: on iOS is unofficial, so the banner also gives the manual steps. */
(function () {
  var ua = navigator.userAgent, box = document.getElementById('iab');
  if (!box || !/Instagram|FBAN|FBAV/.test(ua)) return;
  var url = location.host + location.pathname + location.search;
  document.getElementById('iab-open').href = /Android/i.test(ua)
    ? 'intent://' + url + '#Intent;scheme=https;end'
    : 'x-safari-https://' + url;
  document.getElementById('iab-close').onclick = function () { box.hidden = true; };
  box.hidden = false;
})();
