(function () {
  'use strict';
  var root = document.documentElement;
  // ?capture=1 → fixed 1440x1115 frame at (0,0), scale 1, no motion, loader frozen on state 1.
  var CAPTURE = /[?&]capture=1(&|$)/.test(location.search);
  if (CAPTURE) root.classList.add('capture');

  /* ---------- Repeated content ---------- */
  var TASKS = [
    ['imgStore', 'Store pickup', '2', 'Orders waiting to be picked up'],
    ['imgLocalShipping', 'Pending shipments', '4', 'Items pending shipment'],
    ['imgPublic', 'Pending ecom shipments', '64', 'Items need your attention'],
    ['imgBarcodeScanner', 'Receiving', '2', 'Items waiting to be received'],
    ['imgAddShoppingCart', 'Pending cashier checkout', '8', 'Carts be processed by cashier']
  ];
  document.getElementById('tasks').innerHTML = TASKS.map(function (t) {
    return '<div class="card"><span class="tile"><img src="assets/' + t[0] + '.svg" width="38" height="38" alt=""></span>' +
      '<div class="content"><div class="hdr"><p>' + t[1] + '</p></div>' +
      '<p class="task-main"><span class="n">' + t[2] + ' </span><span class="t">' + t[3] + '</span></p></div></div>';
  }).join('');

  var METRICS = [[['WTD', '4.500,00 €', 'Week'], ['MTD', '1.250,25 €', 'Month']],
                 [['Spring', '3.120,50 €', 'Week'], ['YTD', '2.450,75 €', 'Year']]];
  document.getElementById('metricRows').innerHTML = METRICS.map(function (row) {
    return '<div class="row">' + row.map(function (m) {
      return '<div class="metric"><div class="m-top"><div class="m-text"><p class="m-name">' + m[0] + '</p><p class="m-val">' + m[1] + '</p></div>' +
        '<img src="assets/imgHelpTooltip.svg" width="22" height="22" alt=""></div>' +
        '<div class="m-chg"><img src="assets/imgArrowUpward.svg" width="18" height="18" alt=""><p><span class="up">8.5%  </span><span class="per">' + m[2] + '</span></p></div></div>';
    }).join('') + '</div>';
  }).join('');

  /* ---------- Fit: fill the window, zoom s = min(1, w/1024, h/1115) ---------- */
  var inner = document.getElementById('stageInner');
  function fit() {
    if (CAPTURE) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.min(1, vw / 1024, vh / 1115);
    inner.style.setProperty('--lw', (vw / s) + 'px');
    inner.style.setProperty('--lh', (vh / s) + 'px');
    inner.style.transform = s < 1 ? 'scale(' + s + ')' : '';
  }
  window.addEventListener('resize', fit);
  fit();

  /* ---------- Launch Clienteling in its own tab ----------
     Named target 'xy-clienteling': the first click opens a new tab, later clicks re-focus that same tab.
     Plain <a target="xy-clienteling"> links still work without JS. */
  var CL_URL = '/clienteling/', CL_NAME = 'xy-clienteling';
  function launchClienteling() {
    // Look the named tab up first so an already-open Clienteling is focused, not reloaded (keeps its state).
    var url = window.xyKeepVersion ? window.xyKeepVersion(CL_URL) : CL_URL;   // keep ?version=qa
    var w = window.open('', CL_NAME);
    if (!w) { location.href = url; return null; }      // popup blocked → open in this tab
    var needsNav;
    try { needsNav = w.location.pathname.indexOf(CL_URL) !== 0; } catch (e) { needsNav = true; }
    if (needsNav) w.location.replace(url);           // new (about:blank) tab, or tab that left Clienteling
    try { w.focus(); } catch (e) {}
    return w;
  }
  window.launchClienteling = launchClienteling;
  function bindLaunch(el, after) {
    el.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // let the browser handle modifier clicks
      e.preventDefault();
      launchClienteling();
      if (after) after();
    });
  }


  /* ---------- Switch environment: ⇄ button + "SWITCH TO" popover ---------- */
  var appsBtn = document.getElementById('appsBtn');
  var sw = document.getElementById('appSwitcher');
  var swPos = document.getElementById('swPos');
  var swCl = document.getElementById('swClienteling');
  var ROWS = [swPos, swCl];
  if (window.xyKeepVersion) swCl.setAttribute('href', window.xyKeepVersion(swCl.getAttribute('href')));
  function setSwitcher(open, fromHash) {
    sw.hidden = !open;
    appsBtn.setAttribute('aria-expanded', String(open));
    if (open && !CAPTURE && !fromHash) swCl.focus({ preventScroll: true });
  }
  function closeSwitcher(refocus) {
    setSwitcher(false);
    if (location.hash === '#app-switcher') history.replaceState(null, '', '#home');
    if (refocus) appsBtn.focus({ preventScroll: true });
  }
  bindLaunch(swCl, function () { closeSwitcher(false); });
  // XY POS is the current environment: picking it just closes the menu
  swPos.addEventListener('click', function () { closeSwitcher(true); });
  appsBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (sw.hidden) { history.replaceState(null, '', '#app-switcher'); setSwitcher(true); }
    else closeSwitcher(true);
  });
  document.addEventListener('click', function (e) {
    if (!sw.hidden && !sw.contains(e.target) && !appsBtn.contains(e.target)) closeSwitcher(false);
  });
  document.addEventListener('keydown', function (e) {
    if (sw.hidden) return;
    if (e.key === 'Escape') { closeSwitcher(true); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      var i = ROWS.indexOf(document.activeElement);
      var n = i < 0 ? (e.key === 'ArrowDown' ? 0 : ROWS.length - 1) : (i + (e.key === 'ArrowDown' ? 1 : ROWS.length - 1)) % ROWS.length;
      ROWS[n].focus();
    }
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === swPos) { e.preventDefault(); closeSwitcher(true); }
  });

  /* ---------- Routing: #home, #baseline (original Figma), #app-switcher (popover open) ---------- */
  var home = document.getElementById('screen-home');
  function route() {
    var h = (location.hash || '#home').slice(1);
    if (h === 'opening-clienteling') { history.replaceState(null, '', '#home'); h = 'home'; } // retired in-page handoff
    root.classList.toggle('baseline', h === 'baseline');
    home.classList.add('active');
    setSwitcher(h === 'app-switcher', true);
  }
  window.addEventListener('hashchange', route);
  route();
})();
