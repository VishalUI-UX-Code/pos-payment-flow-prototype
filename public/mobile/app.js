(function () {
  'use strict';

  var DUE = 680.47;
  var ROUTES = ['cart', 'payment-method', 'cash', 'cash-keypad',
    'cash-800', 'processing', 'receipt-creating', 'printing', 'receipt-options'];
  var PARENT = {
    'payment-method': 'cart',
    'cash': 'payment-method', 'cash-keypad': 'cash', 'cash-800': 'payment-method',
    'processing': 'cash-800', 'receipt-creating': 'cash-800', 'printing': 'cash-800', 'receipt-options': 'cart'
  };
  var PROC = {
    'processing': { msg: 'Processing Payment....', next: 'receipt-creating', l24: false },
    'receipt-creating': { msg: 'Creating Receipt...', next: 'printing', l24: false },
    'printing': { msg: 'Printing SM Receipt Template T8010000000157...', next: 'receipt-options', l24: true }
  };

  // ?capture=1 renders the bare Figma frame: exact size, no motion, no timers.
  var CAPTURE = document.documentElement.classList.contains('capture');

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var cashVal = '';          // digits typed / chosen in Cash In
  var depth = 0;             // in-app history entries pushed by us
  var autoFlow = false;      // loaders auto-advance only when started from "Apply Payment"
  var procTimer = null;
  var loaderTimer = null, loaderFrame = 0;
  var CAPTIONS = {
    'cart': 'Cart', 'payment-method': 'Choose payment method', 'cash': 'Cash', 'cash-keypad': 'Cash – keypad',
    'cash-800': 'Cash – $800 received', 'processing': 'Processing payment', 'receipt-creating': 'Creating receipt',
    'printing': 'Printing receipt', 'receipt-options': 'Receipt options'
  };

  function startLoader() {
    var el = $('#loader');
    stopLoader();
    loaderFrame = 0;
    el.className = 'loader s1';
    if (CAPTURE) return;            // frozen at state 1
    loaderTimer = setInterval(function () {   // Figma state=1 -> 2 -> 3 -> 4, ~320ms each
      loaderFrame = (loaderFrame + 1) % 4;
      el.className = 'loader s' + (loaderFrame + 1);
    }, 320);
  }
  function stopLoader() { clearInterval(loaderTimer); loaderTimer = null; }

  function current() {
    var h = location.hash.replace('#', '');
    return ROUTES.indexOf(h) >= 0 ? h : 'cart';
  }
  function go(route) {
    if (current() === route) { render(); return; }
    depth++;
    location.hash = route;
  }
  function replace(route) {
    history.replaceState(null, '', '#' + route);
    render();
  }
  function back() {
    clearTimeout(procTimer); autoFlow = false;
    if (depth > 0) { depth--; history.back(); }
    else replace(PARENT[current()] || 'cart');
  }

  // ---------- cash helpers ----------
  function changeFor(v) {
    if (!v) return '0';
    var c = parseFloat(v) - DUE;
    return (c > 0 ? c : 0).toFixed(2);
  }
  function renderCash() {
    var el = $('#cashin'), ch = $('#change');
    if (cashVal) { el.textContent = cashVal; el.className = 'v'; ch.textContent = changeFor(cashVal); ch.className = 'v'; }
    else { el.textContent = 'Enter Amount'; el.className = 'v ph'; ch.textContent = '0'; ch.className = 'v muted'; }
  }

  // ---------- render ----------
  function showScreen(id) {
    $$('.screen').forEach(function (s) { s.classList.toggle('active', s.id === 's-' + id); });
  }

  function render() {
    var r = current();
    var cap = document.getElementById('caption');   // label under the iPhone mockup
    if (cap) cap.innerHTML = '<b>XY POS</b> · ' + (CAPTIONS[r] || r);
    clearTimeout(procTimer);
    if (!PROC[r]) stopLoader();
    $('#phone').classList.toggle('tall', r === 'cart');   // capture: cart frame is 390x1482

    if (r === 'cash' || r === 'cash-keypad' || r === 'cash-800') {
      if (r === 'cash-800') cashVal = '800';
      showScreen('cash');
      $('#s-cash').classList.toggle('kp', r === 'cash-keypad');
      renderCash();
      return;
    }

    if (PROC[r]) {
      showScreen('proc');
      var v = cashVal || '800';
      $('#proc-cashin').textContent = v;
      $('#proc-change').textContent = changeFor(v);
      var m = $('#proc-msg');
      m.textContent = PROC[r].msg;
      m.classList.toggle('l24', PROC[r].l24);
      if (!loaderTimer) startLoader();
      if (autoFlow && !CAPTURE) {
        procTimer = setTimeout(function () { replace(PROC[r].next); }, 1500);
      }
      return;
    }

    if (r === 'receipt-options') {
      autoFlow = false;
      $('#ro-due').textContent = '$' + changeFor(cashVal || '800');
      $('#s-receipt-options .ro-scroll').scrollTop = 0;
    }
    if (r === 'cart') $('#s-cart .cart-scroll').scrollTop = 0;
    showScreen(r);
  }

  // ---------- events ----------
  document.addEventListener('click', function (e) {
    var t = e.target;
    var el;

    if ((el = t.closest('[data-back]'))) { back(); return; }

    if ((el = t.closest('[data-go]'))) {
      var to = el.dataset.go;
      if (to === 'cash') cashVal = '';
      if (to === 'cart') { autoFlow = false; }
      go(to);
      return;
    }

    // --- cash screen ---
    if (t.closest('#s-cash')) {
      if ((el = t.closest('[data-k]'))) {
        var k = el.dataset.k;
        if (k === 'del') cashVal = cashVal.slice(0, -1);
        else if (cashVal.length < 7 && !(cashVal === '' && k === '0')) cashVal += k;
        renderCash();
        return;
      }
      if (t.closest('#keypad')) return;
      if (t.closest('#cashin-row')) {
        if (current() !== 'cash-keypad') go('cash-keypad');
        return;
      }
      if ((el = t.closest('[data-q]'))) {
        var q = el.dataset.q;
        cashVal = q === 'exact' ? DUE.toFixed(2) : q;
        if (current() === 'cash-keypad') { $('#s-cash').classList.remove('kp'); }
        replace(cashVal === '800' ? 'cash-800' : 'cash');
        return;
      }
      if (t.closest('#apply')) {
        if (!cashVal) cashVal = DUE.toFixed(2);
        autoFlow = true;
        go('processing');
        return;
      }
      if (current() === 'cash-keypad' && t.closest('.pay-main')) {
        // tapping outside the field dismisses the keypad
        replace(cashVal === '800' ? 'cash-800' : 'cash');
        return;
      }
    }
  });

  // physical keyboard support while the keypad is open
  document.addEventListener('keydown', function (e) {
    if (current() !== 'cash-keypad') return;
    if (/^[0-9]$/.test(e.key)) { if (cashVal.length < 7 && !(cashVal === '' && e.key === '0')) cashVal += e.key; renderCash(); }
    else if (e.key === 'Backspace') { cashVal = cashVal.slice(0, -1); renderCash(); }
    else if (e.key === 'Escape' || e.key === 'Enter') replace(cashVal === '800' ? 'cash-800' : 'cash');
  });

  window.addEventListener('hashchange', function () {
    var r = current();
    if (r === 'cash-800') cashVal = '800';
    render();
  });
  window.addEventListener('popstate', function () { if (depth < 0) depth = 0; });

  render();
})();
