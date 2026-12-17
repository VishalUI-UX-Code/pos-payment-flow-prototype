/* Floating prototype settings (gear, bottom-left). Included on every prototype page; hidden in ?capture=1 mode.
   VERSION: Design | QA — QA = the change-environment flow in the live POS dev app's colours
     (/shared/version.js sets html.xy-qa; only home, phone and clienteling have a QA version).
     Switching reloads the same page + screen with ?version=design|qa.
   DEVICE: Desktop | Phone — the same screen on the other device.
   Desktop ↔ Phone pairs:
     /home/            ↔ /phone/#home          (POS homepage + switch environment)
     /desktop/#screen  ↔ /mobile/#screen       (payment flow; same screen names)
     /clienteling/     ↔ /phone/#clienteling   (Clienteling opened from POS) */
(function () {
  'use strict';
  if (/[?&]capture=1(&|$)/.test(location.search)) return;

  var path = location.pathname.replace(/index\.html$/, '');
  var hash = (location.hash || '').slice(1);
  var isPhone = /^\/(phone|mobile)\//.test(path);
  var hasQA = /^\/(home|phone|clienteling)\//.test(path);   // pages with a QA version
  var isQA = hasQA && document.documentElement.classList.contains('xy-qa');
  function keep(url) { return window.xyKeepVersion ? window.xyKeepVersion(url) : url; }

  function versionUrl(v) {
    try { localStorage.setItem('xyVersion', v); } catch (e) {}
    var q = location.search.replace(/^\?/, '').split('&').filter(function (p) { return p && !/^version=/.test(p); });
    q.push('version=' + v);
    return location.pathname + '?' + q.join('&') + location.hash;
  }

  function counterpart(target) {
    if (target === 'phone') {
      if (path.indexOf('/desktop/') === 0) return '/mobile/' + (hash ? '#' + hash : '#cart');
      if (path.indexOf('/clienteling/') === 0) return '/phone/#clienteling';
      return '/phone/#home';
    }
    if (path.indexOf('/mobile/') === 0) {
      var h = hash === 'cash-keypad' ? 'cash' : hash;
      return '/desktop/' + (h ? '#' + h : '');
    }
    if (path.indexOf('/phone/') === 0 && hash === 'clienteling') return '/clienteling/#home';
    return '/home/#home';
  }

  var css = document.createElement('style');
  css.textContent = [
    '.vs-root{position:fixed;left:20px;bottom:20px;z-index:2147483000;font:500 14px/1.2 system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;color:#fafafa;-webkit-font-smoothing:antialiased}',
    '.vs-fab{position:relative;width:44px;height:44px;border-radius:50%;border:1px solid #ffffff26;background:#262626;color:#fafafa;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 8px 24px #00000066;transition:background-color .12s ease,transform .2s ease}',
    '.vs-fab:hover{background:#333}',
    '.vs-fab[aria-expanded="true"] svg{transform:rotate(60deg)}',
    '.vs-fab svg{transition:transform .25s ease}',
    '.vs-fab:focus-visible,.vs-opt:focus-visible{outline:2px solid #3b82f6;outline-offset:2px}',
    '.vs-panel{position:absolute;left:0;bottom:56px;width:232px;padding:12px;border-radius:12px;background:#262626;border:1px solid #ffffff1a;box-shadow:0 12px 32px #00000066;animation:vs-pop .14s ease-out}',
    '.vs-panel[hidden]{display:none}',
    '@keyframes vs-pop{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}',
    '.vs-head{font-size:12px;font-weight:500;letter-spacing:.04em;text-transform:uppercase;color:#a3a3a3;margin:2px 2px 10px}',
    '.vs-head+.vs-seg+.vs-head,.vs-note+.vs-head{margin-top:16px}',
    '.vs-seg{display:flex;gap:4px;padding:4px;border-radius:10px;background:#171717}',
    '.vs-opt{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;height:36px;border:0;border-radius:8px;background:transparent;color:#a3a3a3;font:inherit;cursor:pointer;transition:background-color .12s ease,color .12s ease}',
    '.vs-opt:hover{color:#fafafa}',
    '.vs-opt[aria-checked="true"]{background:#3b82f6;color:#fff;cursor:default}',
    '.vs-opt[data-version="qa"][aria-checked="true"]{background:#8c88ff}',
    '.vs-opt:disabled{color:#525252;cursor:not-allowed}',
    '.vs-opt .vs-dot{width:8px;height:8px;border-radius:50%;flex:none}',
    '.vs-note{margin:10px 2px 0;font-size:12px;font-weight:400;line-height:1.35;color:#a3a3a3}',
    '.vs-link{display:block;margin:8px 2px 0;font-size:12px;font-weight:400;color:#93c5fd;text-decoration:none}',
    '.vs-link:hover{text-decoration:underline}',
    '@media (max-width:430px){.vs-root{left:12px;bottom:12px}.vs-fab{width:40px;height:40px}}'
  ].join('');
  document.head.appendChild(css);

  var gear = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87a.47.47 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>';
  var monitor = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21 2H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h7v2H8v2h8v-2h-2v-2h7c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H3V4h18v12z"/></svg>';
  var phone = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17 1.01 7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z"/></svg>';

  var dotD = '<span class="vs-dot" style="background:#3b82f6" aria-hidden="true"></span>';
  var dotQ = '<span class="vs-dot" style="background:#8c88ff" aria-hidden="true"></span>';

  var root = document.createElement('div');
  root.className = 'vs-root';
  root.innerHTML =
    '<div class="vs-panel" id="vsPanel" role="dialog" aria-label="Prototype view" hidden>' +
      '<p class="vs-head" id="vsVerHead">Version</p>' +
      '<div class="vs-seg" role="radiogroup" aria-labelledby="vsVerHead">' +
        '<button class="vs-opt" type="button" role="radio" data-version="design" aria-checked="' + !isQA + '">' + dotD + 'Design</button>' +
        '<button class="vs-opt" type="button" role="radio" data-version="qa" aria-checked="' + isQA + '"' +
          (hasQA ? '' : ' disabled aria-disabled="true" aria-describedby="vsQaNote" title="QA colours cover the change-environment flow"') + '>' + dotQ + 'QA</button>' +
      '</div>' +
      (hasQA ? '' : '<p class="vs-note" id="vsQaNote">QA colours cover the change-environment flow.</p>') +
      '<p class="vs-head" id="vsDevHead">Device</p>' +
      '<div class="vs-seg" role="radiogroup" aria-labelledby="vsDevHead">' +
        '<button class="vs-opt" type="button" role="radio" data-view="desktop" aria-checked="' + !isPhone + '">' + monitor + 'Desktop</button>' +
        '<button class="vs-opt" type="button" role="radio" data-view="phone" aria-checked="' + isPhone + '">' + phone + 'Phone</button>' +
      '</div>' +
      '<p class="vs-note">Both switches keep the current screen.</p>' +
      '<a class="vs-link" href="/all.html">All prototype screens →</a>' +
    '</div>' +
    '<button class="vs-fab" type="button" aria-label="Prototype settings" aria-expanded="false" aria-controls="vsPanel" title="Prototype settings">' + gear + '</button>';

  function mount() {
    document.body.appendChild(root);
    var fab = root.querySelector('.vs-fab');
    var panel = root.querySelector('.vs-panel');
    function setOpen(open) {
      panel.hidden = !open;
      fab.setAttribute('aria-expanded', String(open));
    }
    fab.addEventListener('click', function (e) { e.stopPropagation(); setOpen(panel.hidden); });
    panel.addEventListener('click', function (e) {
      e.stopPropagation();
      var opt = e.target.closest('.vs-opt');
      if (!opt || opt.disabled || opt.getAttribute('aria-checked') === 'true') return;
      if (opt.hasAttribute('data-version')) location.href = versionUrl(opt.getAttribute('data-version'));
      else location.href = keep(counterpart(opt.getAttribute('data-view')));
    });
    document.addEventListener('click', function () { if (!panel.hidden) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { setOpen(false); fab.focus(); }
    });
    // keep the current hash fresh for the counterpart mapping
    window.addEventListener('hashchange', function () { hash = (location.hash || '').slice(1); });
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
