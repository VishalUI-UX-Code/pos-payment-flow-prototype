(function () {
  'use strict';
  var root = document.documentElement;
  // ?capture=1 → exact Figma frame 390x844 at (0,0): status bar + original store text, no loader, no motion.
  var CAPTURE = /[?&]capture=1(&|$)/.test(location.search);
  if (CAPTURE) root.classList.add('capture');
  // ?device=phone → the native Clienteling app on the POS phone: same device frame as /mobile/, iOS status bar
  // with the "◀ XY POS" back-to-app breadcrumb, no desktop loader, app-open animation on arrival.
  var PHONE = !CAPTURE && /[?&]device=phone(&|$)/.test(location.search);
  root.classList.toggle('phone', PHONE);

  var STORE_POS = 'XY Palermo Via Roma';   // same store as the POS session
  var STORE_FIGMA = 'GA Saint Honoré';     // original Figma copy (#baseline / capture)
  var LOADER_MS = 1800;

  var loading = document.getElementById('screen-loading');
  var home = document.getElementById('screen-home');
  var storeName = document.getElementById('storeName');

  /* ---------- Gradient loader: states 1→4, 320ms each ---------- */
  var loaderEl = document.getElementById('gloader');
  var tick = null, st = 1;
  function loader(on) {
    clearInterval(tick); tick = null; st = 1;
    loaderEl.setAttribute('data-state', '1');
    if (on && !CAPTURE) tick = setInterval(function () { st = st % 4 + 1; loaderEl.setAttribute('data-state', String(st)); }, 320);
  }

  function show(name) {
    var isLoading = name === 'loading';
    loading.classList.toggle('active', isLoading);
    home.classList.toggle('active', !isLoading);
    loading.setAttribute('aria-hidden', String(!isLoading));
    home.setAttribute('aria-hidden', String(isLoading));
    loader(isLoading);
    var original = CAPTURE || name === 'baseline';
    storeName.textContent = original ? STORE_FIGMA : STORE_POS;
    storeName.parentNode.setAttribute('aria-label', 'Store: ' + storeName.textContent);
  }

  /* ---------- Cancel: close this tab; if the browser refuses (tab not opened by script) go to POS ---------- */
  document.getElementById('cancelBtn').addEventListener('click', function () {
    clearTimeout(bootTimer);
    window.close();
    setTimeout(function () { if (!window.closed) location.href = window.xyKeepVersion ? window.xyKeepVersion('/home/') : '/home/'; }, 150);
  });

  /* ---------- Boot ---------- */
  var bootTimer = null;
  var h = (location.hash || '').slice(1);
  if (PHONE) {
    // wrap the app in the phone device frame (mirrors public/mobile: .device > .phone)
    var appEl = document.getElementById('app');
    var device = document.createElement('div'); device.className = 'device';
    var phone = document.createElement('div'); phone.className = 'phone';
    appEl.parentNode.insertBefore(device, appEl);
    device.appendChild(phone); phone.appendChild(appEl);
    appEl.classList.add('app-open');
    appEl.addEventListener('animationend', function () { appEl.classList.remove('app-open'); });
    document.getElementById('iosBack').addEventListener('click', function () {
      try { sessionStorage.setItem('xy-app-return', 'pos'); } catch (e) {}
      location.href = '/mobile/#cart';
    });
    history.replaceState(null, '', location.pathname + location.search + '#home');
    show('home');
  } else if (CAPTURE) {
    show(h === 'loading' ? 'loading' : (h === 'baseline' ? 'baseline' : 'home'));
  } else {
    // every load starts on the loader, then crossfades (200ms) to the Clienteling home
    history.replaceState(null, '', location.pathname + location.search + '#loading');
    show('loading');
    document.getElementById('cancelBtn').focus({ preventScroll: true });
    bootTimer = setTimeout(function () {
      var target = h === 'baseline' ? 'baseline' : 'home';
      history.replaceState(null, '', location.pathname + location.search + '#' + target);
      show(target);
    }, LOADER_MS);
  }
  window.addEventListener('hashchange', function () {
    var x = (location.hash || '#home').slice(1);
    clearTimeout(bootTimer);
    if (PHONE && x === 'loading') x = 'home';   // no desktop loader on the phone
    show(x === 'loading' ? 'loading' : (x === 'baseline' ? 'baseline' : 'home'));
  });

  /* ---------- Carousel: wheel (vertical → horizontal) + mouse drag; scroll-snap does the rest ---------- */
  var car = document.getElementById('carousel');
  car.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && car.scrollWidth > car.clientWidth) {
      var max = car.scrollWidth - car.clientWidth;
      if ((e.deltaY > 0 && car.scrollLeft < max) || (e.deltaY < 0 && car.scrollLeft > 0)) {
        e.preventDefault();
        car.scrollBy({ left: e.deltaY, behavior: 'smooth' });
      }
    }
  }, { passive: false });
  var drag = null;
  car.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, left: car.scrollLeft, moved: false };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 3) { drag.moved = true; car.classList.add('dragging'); }
    if (drag.moved) car.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', function () {
    if (!drag) return;
    var moved = drag.moved; drag = null;
    if (moved) {
      // re-enable snapping and settle on the nearest card
      var left = car.scrollLeft;
      car.classList.remove('dragging');
      car.scrollLeft = left;
      var step = 181, target = Math.round(left / step) * step;
      car.scrollTo({ left: target, behavior: 'smooth' });
    }
  });
})();
