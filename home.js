/* ForkStack home-only behaviour: hero KOT print animation and demo ticker.
 * Progressive enhancement: no-ops when elements are absent or reduced motion is set. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  var kotEl = document.querySelector('[data-hero-kot]');
  var tickerEl = document.querySelector('[data-ticker]');
  if (!kotEl && !tickerEl) return;

  var formatInr = function (n) {
    if (typeof Intl === 'object' && typeof Intl.NumberFormat === 'function') {
      return '\u20B9' + new Intl.NumberFormat('en-IN').format(n);
    }
    var s = String(Math.round(n));
    if (s.length <= 3) return '\u20B9' + s;
    var last3 = s.slice(-3);
    var rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return '\u20B9' + rest + ',' + last3;
  };

  // 1. Hero KOT print animation (slides down 0 -> 100% over 600ms every ~6s).
  var kotTimer = null;
  var runKotPrint = function () {
    if (!kotEl || document.hidden) return;
    kotEl.classList.remove('is-printing');
    void kotEl.offsetWidth;
    kotEl.classList.add('is-printing');
  };

  var startKotLoop = function () {
    if (!kotEl || kotTimer) return;
    kotTimer = setInterval(runKotPrint, 6000);
  };

  var stopKotLoop = function () {
    if (kotTimer) {
      clearInterval(kotTimer);
      kotTimer = null;
    }
  };

  // 2. Demo ticker slow increments (every 4-7s).
  var tickerTimer = null;
  var billsEl = tickerEl ? tickerEl.querySelector('[data-ticker-bills]') : null;
  var kotsEl = tickerEl ? tickerEl.querySelector('[data-ticker-kots]') : null;
  var revenueEl = tickerEl ? tickerEl.querySelector('[data-ticker-revenue]') : null;

  var bills = 41;
  var kots = 118;
  var revenue = 38420;
  var steps = [
    { b: 1, k: 2, r: 580 },
    { b: 1, k: 3, r: 840 },
    { b: 1, k: 2, r: 1120 },
    { b: 1, k: 3, r: 640 },
    { b: 1, k: 2, r: 950 }
  ];
  var stepIdx = 0;

  var scheduleTicker = function () {
    if (!billsEl || !kotsEl || !revenueEl || document.hidden || tickerTimer) return;
    var delay = 4400 + Math.floor(Math.random() * 2400);
    tickerTimer = setTimeout(function () {
      tickerTimer = null;
      if (document.hidden) return;
      var s = steps[stepIdx % steps.length];
      stepIdx++;
      bills += s.b;
      kots += s.k;
      revenue += s.r;
      billsEl.textContent = String(bills);
      kotsEl.textContent = String(kots);
      revenueEl.textContent = formatInr(revenue);
      scheduleTicker();
    }, delay);
  };

  var stopTicker = function () {
    if (tickerTimer) {
      clearTimeout(tickerTimer);
      tickerTimer = null;
    }
  };

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stopKotLoop();
      stopTicker();
    } else {
      startKotLoop();
      scheduleTicker();
    }
  });

  if (!document.hidden) {
    runKotPrint();
    startKotLoop();
    scheduleTicker();
  }
})();
