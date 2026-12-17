(function () {
  'use strict';
  var TOTAL = 680.47;

  // ?capture=1 → render the frame at exact Figma size, scale 1, top-left at (0,0),
  // with no animations, no loader cycling and no auto-advance timers.
  var CAPTURE = /[?&]capture=1(&|$)/.test(location.search);
  if (CAPTURE) document.documentElement.classList.add('capture');

  /* ---------- Templates for repeated content ---------- */
  // Cart list: 6 items; items 1 and 5 show the struck-through original price
  var cartList = document.getElementById('cartList');
  var cartHtml = '';
  for (var i = 0; i < 6; i++) {
    var strike = (i === 0 || i === 4) ? '<p class="strike">$526.82</p>' : '';
    cartHtml +=
      '<div class="cart-item">' +
        '<img class="thumb" src="assets/product.jpg" alt="">' +
        '<div class="info">' +
          '<div class="row1"><p>PULLOVER</p><p class="price">$226.82</p></div>' +
          '<div class="meta">' +
            '<div class="meta-line first"><div class="inner">' +
              '<p class="t14n">UPC: GWF00101F0035151027234</p><p class="dot">·</p><p class="t14">Code: GWF00101_F003515</p>' +
            '</div>' + strike + '</div>' +
            '<div class="meta-line">' +
              '<p class="t14">Quantity: 1</p><p class="dot">·</p><p class="t14">Assoc: Admin 120</p><p class="dot">·</p><p class="t14">Tax Rate: 22%</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }
  cartList.insertAdjacentHTML('beforeend', cartHtml);

  var statusHtml =
    '<div class="conn"><img src="assets/cloud.svg" width="24" height="24" alt=""><p>XY Connect</p></div>' +
    '<div class="conn"><img src="assets/print.svg" width="24" height="24" alt=""><p>Test Printer</p></div>';

  document.querySelectorAll('[data-tpl="status"]').forEach(function (el) { el.innerHTML = statusHtml; });

  /* ---------- State ---------- */
  var cashIn = null; // number or null
  var cashInEl = document.getElementById('cashIn');
  var changeEl = document.getElementById('change');
  var dueEl = document.getElementById('dueToCustomer');
  var cashScreen = document.getElementById('screen-cash');
  var loaderText = document.getElementById('loaderText');

  function fmt(n) { return n.toFixed(2); }
  function fmtIn(n) { return (Math.round(n * 100) % 100 === 0) ? String(Math.round(n)) : fmt(n); }

  function renderCash() {
    if (cashIn === null) {
      cashInEl.textContent = 'Enter Amount';
      cashInEl.className = 'v ph';
      changeEl.textContent = '0';
      changeEl.className = 'v ph510';
    } else {
      var change = Math.max(0, Math.round((cashIn - TOTAL) * 100) / 100);
      cashInEl.textContent = fmtIn(cashIn);
      cashInEl.className = 'v reg';
      changeEl.textContent = fmt(change);
      changeEl.className = 'v';
      dueEl.textContent = '$' + fmt(change);
    }
  }

  /* ---------- Routing ---------- */
  var LOADERS = {
    'processing': 'Processing Payment....',
    'receipt-creating': 'Creating Receipt...',
    'printing': 'Printing SM Receipt Template T8010000000157...'
  };
  var NEXT = { 'processing': 'receipt-creating', 'receipt-creating': 'printing', 'printing': 'receipt-options' };
  var timer = null;

  /* ---------- gradient-loader: Figma states 1→2→3→4, ~320ms each ---------- */
  var loaderEl = document.getElementById('gloader');
  var loaderTick = null, loaderState = 1;
  function setLoader(on) {
    clearInterval(loaderTick); loaderTick = null;
    loaderState = 1;
    loaderEl.setAttribute('data-state', '1');
    if (on && !CAPTURE) {
      loaderTick = setInterval(function () {
        loaderState = loaderState % 4 + 1;
        loaderEl.setAttribute('data-state', String(loaderState));
      }, 320);
    }
  }

  function route() {
    clearTimeout(timer);
    var h = (location.hash || '#cart').slice(1);
    var screenId;
    if (h === 'cart' || h === 'payment-method' || h === 'receipt-options') {
      screenId = h;
    } else if (h === 'cash') {
      screenId = 'cash';
      if (!routedInternally) cashIn = null;
    } else if (h === 'cash-800') {
      screenId = 'cash';
      cashIn = 800;
    } else if (LOADERS[h]) {
      screenId = 'cash';
      if (cashIn === null) cashIn = 800;
    } else {
      screenId = 'cart'; h = 'cart';
    }
    if (h === 'receipt-options' && cashIn === null) cashIn = 800;
    routedInternally = false;

    document.querySelectorAll('.screen').forEach(function (s) {
      s.classList.toggle('active', s.id === 'screen-' + screenId);
    });
    cashScreen.classList.toggle('loading', !!LOADERS[h]);
    setLoader(!!LOADERS[h]);
    if (LOADERS[h]) {
      loaderText.textContent = LOADERS[h];
      if (!CAPTURE) timer = setTimeout(function () { go(NEXT[h]); }, 1500);
    }
    renderCash();
    fit();
    window.scrollTo(0, 0);
  }

  var routedInternally = false;
  function go(h) {
    routedInternally = true;
    if (location.hash === '#' + h) route(); else location.hash = h;
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go]');
    if (t) {
      e.preventDefault();
      var dest = t.getAttribute('data-go');
      if (dest === 'cash' && t.classList.contains('tile')) cashIn = null;
      if (dest === 'cart') cashIn = null;
      if (dest === 'cash-800' && cashIn !== null && cashIn !== 800) dest = 'cash';
      go(dest);
      return;
    }
    var q = e.target.closest('[data-amt]');
    if (q) {
      var a = q.getAttribute('data-amt');
      cashIn = a === 'exact' ? TOTAL : Number(a);
      renderCash();
      // keep hash in sync: 800 has its own Figma state
      history.replaceState(null, '', cashIn === 800 ? '#cash-800' : '#cash');
      return;
    }
    if (e.target.closest('#applyBtn')) {
      if (cashIn === null) return; // nothing entered yet
      go('processing');
    }
  });

  window.addEventListener('hashchange', route);

  /* ---------- Fill the window ----------
     Zoom s <= 1 so the logical canvas is >= 1024 wide and >= 1076 tall (tallest Figma frame);
     the canvas then takes the whole window (logical size = window / s): no side bars, no
     scrolling. At a 1440x1076 window this is exactly the Figma frame. */
  var inner = document.getElementById('stageInner');
  function fit() {
    if (CAPTURE) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.min(1, vw / 1024, vh / 1076);
    inner.style.setProperty('--lw', (vw / s) + 'px');
    inner.style.setProperty('--lh', (vh / s) + 'px');
    inner.style.transform = s < 1 ? 'scale(' + s + ')' : '';
  }
  window.addEventListener('resize', fit);

  route();
})();
