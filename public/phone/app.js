(function () {
  'use strict';
  var kbdNav = false;
  document.addEventListener('keydown', function (e) { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') kbdNav = true; }, true);
  document.addEventListener('pointerdown', function () { kbdNav = false; }, true);
  var CAPTURE = /[?&]capture=1(&|$)/.test(location.search);
  var ROUTES = ['home', 'switch-env', 'opening', 'clienteling'];
  var CAPTION = {
    'home': '<b>XY POS</b> · Home',
    'switch-env': '<b>XY POS</b> · Switch environment',
    'opening': '<b>XY POS</b> · Opening Clienteling…',
    'clienteling': '<b>Clienteling</b> · opened from XY POS'
  };
  var OPEN_MS = 900, LOADER_MS = 320, SWITCH_MS = 300;

  var $ = function (s) { return document.querySelector(s); };
  var home = $('#s-home'), cl = $('#s-clienteling');
  var layer = $('#sheetLayer'), sheet = $('#sheet'), swBtn = $('#swBtn');
  var envCl = $('#envCl'), envClSub = $('#envClSub'), spin = $('#spin');
  var caption = $('#caption'), backPos = $('#backPos');
  var CL_SUB = envClSub.textContent;

  var depth = 0;          // history entries pushed by us
  var shown = null;       // route currently rendered
  var openTimer = null, spinTimer = null, switchTimer = null;

  function current() {
    var h = location.hash.slice(1);
    return ROUTES.indexOf(h) >= 0 ? h : 'home';
  }
  function go(r) { if (current() === r) return; depth++; location.hash = r; }
  function replace(r) { history.replaceState(null, '', '#' + r); render(); }
  function back(fallback) {
    if (depth > 0) { depth--; history.back(); } else replace(fallback);
  }
  var app = function (r) { return r === 'clienteling' ? 'cl' : 'pos'; };

  /* ---------- gradient loader in the Clienteling row: states 1→4, 320ms each ---------- */
  function spinner(on) {
    clearInterval(spinTimer); spinTimer = null;
    var s = 1; spin.className = 'spin s1';
    if (on && !CAPTURE) spinTimer = setInterval(function () { s = s % 4 + 1; spin.className = 'spin s' + s; }, LOADER_MS);
  }

  function setSheet(open, opening) {
    var was = layer.classList.contains('open');
    layer.classList.toggle('open', open);
    layer.setAttribute('aria-hidden', String(!open));
    swBtn.setAttribute('aria-expanded', String(open));
    sheet.style.transform = '';
    envCl.classList.toggle('opening', !!opening);
    envCl.toggleAttribute('aria-busy', !!opening);
    envClSub.textContent = opening ? 'Opening…' : CL_SUB;
    spinner(!!opening);
    // move focus into the sheet only for keyboard users (no focus ring after a tap/click, as in Figma)
    if (open && !was && !CAPTURE && kbdNav) setTimeout(function () { envCl.focus({ preventScroll: true }); }, 30);
    if (!open && was && layer.contains(document.activeElement)) swBtn.focus({ preventScroll: true });
  }
  // close the sheet without animating (it is under the incoming app)
  function resetSheet() {
    layer.style.transition = 'none'; layer.querySelectorAll('.scrim, .sheet').forEach(function (e) { e.style.transition = 'none'; });
    setSheet(false, false);
    void layer.offsetWidth;
    layer.style.transition = ''; layer.querySelectorAll('.scrim, .sheet').forEach(function (e) { e.style.transition = ''; });
  }

  function render() {
    var r = current(), prev = shown;
    shown = r;
    clearTimeout(openTimer); openTimer = null;
    caption.innerHTML = CAPTION[r];
    backPos.hidden = r !== 'clienteling';

    var incoming = app(r) === 'cl' ? cl : home, outgoing = incoming === cl ? home : cl;
    var switching = prev !== null && app(prev) !== app(r) && !CAPTURE;
    clearTimeout(switchTimer);
    [home, cl].forEach(function (s) { s.classList.remove('app-in', 'under'); });
    if (switching) {
      // iOS-style app switch: the incoming app scales up from 0.92 and fades in over the outgoing one
      outgoing.classList.add('under');
      void incoming.offsetWidth;
      incoming.classList.add('app-in');
      switchTimer = setTimeout(function () {
        outgoing.classList.remove('under'); incoming.classList.remove('app-in');
        if (app(r) === 'cl') resetSheet();
      }, SWITCH_MS);
    } else if (app(r) === 'cl') {
      resetSheet();
    }
    incoming.classList.add('active'); outgoing.classList.remove('active');
    incoming.removeAttribute('aria-hidden'); outgoing.setAttribute('aria-hidden', 'true');

    if (app(r) === 'pos') {
      setSheet(r !== 'home', r === 'opening');
      if (r === 'opening' && !CAPTURE) {
        // the deep link into the Clienteling app takes a moment, then iOS switches apps
        openTimer = setTimeout(function () { replace('clienteling'); }, OPEN_MS);
      }
    } else {
      $('#carousel').scrollLeft = 0;
    }
  }

  /* ---------- interactions ---------- */
  swBtn.addEventListener('click', function () { go('switch-env'); });
  function closeSheet() {
    var r = current();
    if (r === 'switch-env') back('home');
    else if (r === 'opening') replace('home');   // cancel the hand-off
  }
  $('#scrim').addEventListener('click', closeSheet);
  $('#cancel').addEventListener('click', closeSheet);
  $('#envPos').addEventListener('click', closeSheet);
  envCl.addEventListener('click', function () { if (current() === 'switch-env') replace('opening'); });
  backPos.addEventListener('click', function () {
    if (current() !== 'clienteling') return;
    back('home');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && (current() === 'switch-env' || current() === 'opening')) closeSheet();
  });

  // drag the grabber down to dismiss (> 60px)
  (function () {
    var grab = $('#grab'), y0 = null, dy = 0;
    grab.addEventListener('pointerdown', function (e) {
      if (current() !== 'switch-env') return;
      y0 = e.clientY; dy = 0; sheet.classList.add('dragging');
      grab.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    grab.addEventListener('pointermove', function (e) {
      if (y0 === null) return;
      var scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--iphone-scale')) || 1;
      dy = Math.max(0, (e.clientY - y0) / scale);
      sheet.style.transform = 'translateY(' + dy + 'px)';
    });
    function end() {
      if (y0 === null) return;
      y0 = null; sheet.classList.remove('dragging');
      if (dy > 60) closeSheet(); else sheet.style.transform = '';
    }
    grab.addEventListener('pointerup', end);
    grab.addEventListener('pointercancel', end);
  })();

  /* ---------- Clienteling carousel: wheel (vertical → horizontal) + mouse drag; scroll-snap settles ---------- */
  (function () {
    var car = $('#carousel'), drag = null;
    car.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        var max = car.scrollWidth - car.clientWidth;
        if ((e.deltaY > 0 && car.scrollLeft < max) || (e.deltaY < 0 && car.scrollLeft > 0)) {
          e.preventDefault();
          car.scrollBy({ left: e.deltaY, behavior: 'smooth' });
        }
      }
    }, { passive: false });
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
        var left = car.scrollLeft;
        car.classList.remove('dragging');
        car.scrollLeft = left;
        car.scrollTo({ left: Math.round(left / 181) * 181, behavior: 'smooth' });
      }
    });
  })();

  window.addEventListener('hashchange', render);
  // bfcache restore (browser Back from /mobile/): re-sync
  window.addEventListener('pageshow', function (e) { if (e.persisted) { shown = null; render(); } });
  render();
})();
