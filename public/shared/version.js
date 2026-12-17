/* Prototype version flag: "design" (Figma colours, default) or "qa" (colours of the live POS dev app).
   Loaded synchronously in <head> of the change-environment pages (home, phone, clienteling) so
   html.xy-qa is set before first paint (no flash).
     ?version=qa / ?version=design  → use it and remember it (localStorage "xyVersion")
     no param                       → the remembered choice, else design
     ?capture=1                     → only the query param counts (pixel diffs stay on Design) and nothing is stored */
(function () {
  'use strict';
  var KEY = 'xyVersion';
  var q = location.search;
  var capture = /[?&]capture=1(&|$)/.test(q);
  var m = /[?&]version=(qa|design)(&|$)/.exec(q);
  var v = null;
  if (m) {
    v = m[1];
    if (!capture) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  } else if (!capture) {
    try { v = localStorage.getItem(KEY); } catch (e) {}
  }
  var qa = v === 'qa';
  if (qa) document.documentElement.classList.add('xy-qa');
  window.xyVersion = qa ? 'qa' : 'design';

  /* Keep ?version=qa on links / window.open / location changes when the current URL carries it
     (localStorage already carries the choice; this makes shared URLs explicit too). */
  window.xyKeepVersion = function (url) {
    if (!/[?&]version=qa(&|$)/.test(location.search) || /[?&]version=/.test(url)) return url;
    var i = url.indexOf('#'), base = i < 0 ? url : url.slice(0, i), hash = i < 0 ? '' : url.slice(i);
    return base + (base.indexOf('?') < 0 ? '?' : '&') + 'version=qa' + hash;
  };
})();
