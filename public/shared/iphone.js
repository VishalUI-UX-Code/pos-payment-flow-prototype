/* Shared iPhone mockup: scale the device down to fit short windows (never above 1). */
(function () {
  'use strict';
  var root = document.documentElement;
  var DEVICE_W = 414, DEVICE_H = 868;   // 390x844 screen + 12px bezel
  var PAD = 24, FOOT = 36 + 20;         // window padding, caption row + gap
  function fit() {
    var s = Math.min(1, (window.innerHeight - PAD * 2 - FOOT) / DEVICE_H, (window.innerWidth - PAD * 2) / DEVICE_W);
    root.style.setProperty('--iphone-scale', String(Math.max(0.3, s)));
  }
  fit();
  window.addEventListener('resize', fit);
})();
