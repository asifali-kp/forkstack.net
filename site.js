/* ForkStack marketing site behaviour. Progressive enhancement: every feature
 * no-ops when its markup is absent. ES5 only. */
(function () {
  'use strict';

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var forEach = Array.prototype.forEach;

  // 1. HEADER: scroll state, desktop dropdowns, mobile menu.
  (function () {
    var header = document.querySelector('.site-header[data-header]');
    if (header) {
      var onScroll = function () {
        if (window.scrollY > 8) {
          header.classList.add('is-scrolled');
        } else {
          header.classList.remove('is-scrolled');
        }
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    // Dropdowns ([data-dd]).
    var dropdowns = document.querySelectorAll('[data-dd]');
    if (dropdowns.length) {
      var canHover = window.matchMedia && matchMedia('(hover: hover)').matches;
      var ddEntries = [];

      var closeDd = function (entry) {
        if (entry.closeTimer) {
          clearTimeout(entry.closeTimer);
          entry.closeTimer = null;
        }
        entry.root.classList.remove('is-open');
        entry.trigger.setAttribute('aria-expanded', 'false');
      };

      var openDd = function (entry) {
        if (entry.closeTimer) {
          clearTimeout(entry.closeTimer);
          entry.closeTimer = null;
        }
        for (var i = 0; i < ddEntries.length; i++) {
          if (ddEntries[i] !== entry) closeDd(ddEntries[i]);
        }
        entry.root.classList.add('is-open');
        entry.trigger.setAttribute('aria-expanded', 'true');
      };

      forEach.call(dropdowns, function (dd) {
        var trigger = dd.querySelector('[data-dd-trigger]');
        var panel = dd.querySelector('[data-dd-panel]');
        if (!trigger || !panel) return;

        var entry = { root: dd, trigger: trigger, panel: panel, closeTimer: null, hoverOpenedAt: 0 };
        ddEntries.push(entry);

        trigger.addEventListener('click', function (e) {
          e.stopPropagation();
          if (dd.classList.contains('is-open')) {
            if (canHover && entry.hoverOpenedAt && Date.now() - entry.hoverOpenedAt < 400) {
              return;
            }
            closeDd(entry);
          } else {
            openDd(entry);
          }
        });

        if (canHover) {
          dd.addEventListener('mouseenter', function () {
            entry.hoverOpenedAt = Date.now();
            openDd(entry);
          });
          dd.addEventListener('mouseleave', function () {
            if (entry.closeTimer) clearTimeout(entry.closeTimer);
            entry.closeTimer = setTimeout(function () {
              entry.closeTimer = null;
              closeDd(entry);
            }, 120);
          });
        }
      });

      if (ddEntries.length) {
        document.addEventListener('click', function (e) {
          for (var i = 0; i < ddEntries.length; i++) {
            if (!ddEntries[i].root.contains(e.target)) {
              closeDd(ddEntries[i]);
            }
          }
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') {
            for (var i = 0; i < ddEntries.length; i++) {
              closeDd(ddEntries[i]);
            }
          }
        });
      }
    }

    // Mobile menu ([data-menu-btn] / [data-menu]).
    var menuBtn = document.querySelector('[data-menu-btn]');
    var menu = document.querySelector('[data-menu]');
    if (menuBtn && menu) {
      var setMenuOpen = function (open) {
        menu.hidden = !open;
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        document.body.style.overflow = open ? 'hidden' : '';
      };

      menuBtn.addEventListener('click', function () {
        setMenuOpen(menu.hidden);
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !menu.hidden) {
          setMenuOpen(false);
        }
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth > 960 && !menu.hidden) {
          setMenuOpen(false);
        }
      });
    }
  })();

  // 2. TABS ([data-tabs]).
  (function () {
    var tabRoots = document.querySelectorAll('[data-tabs]');
    if (!tabRoots.length) return;

    forEach.call(tabRoots, function (root) {
      var tabs = root.querySelectorAll('[role="tab"]');
      if (!tabs.length) return;

      var panels = [];
      forEach.call(tabs, function (t) {
        var id = t.getAttribute('aria-controls');
        var p = id ? document.getElementById(id) : null;
        if (p) panels.push(p);
      });

      var clearAnim = function (panel) {
        if (panel._enterTimer) {
          clearTimeout(panel._enterTimer);
          panel._enterTimer = null;
        }
        if (panel._onAnimEnd) {
          panel.removeEventListener('animationend', panel._onAnimEnd);
          panel._onAnimEnd = null;
        }
        panel.classList.remove('is-entering');
      };

      var select = function (tab, focus, animate) {
        forEach.call(tabs, function (t) {
          var isTarget = t === tab;
          t.setAttribute('aria-selected', isTarget ? 'true' : 'false');
          t.setAttribute('tabindex', isTarget ? '0' : '-1');
        });
        forEach.call(panels, function (p) {
          clearAnim(p);
          p.classList.remove('is-active');
        });
        var id = tab.getAttribute('aria-controls');
        var panel = id ? document.getElementById(id) : null;
        if (panel) {
          panel.classList.add('is-active');
          if (animate && !reduce) {
            panel.classList.add('is-entering');
            var onEnd = function () {
              clearAnim(panel);
            };
            panel._onAnimEnd = onEnd;
            panel.addEventListener('animationend', onEnd);
            panel._enterTimer = setTimeout(onEnd, 600);
          }
        }
        if (focus) tab.focus();
      };

      var initial = root.querySelector('[role="tab"][aria-selected="true"]') || tabs[0];
      select(initial, false, false);

      forEach.call(tabs, function (tab) {
        tab.addEventListener('click', function () {
          select(tab, false, true);
        });
      });

      root.addEventListener('keydown', function (e) {
        var idx = Array.prototype.indexOf.call(tabs, document.activeElement);
        if (idx === -1) return;
        var next = -1;
        if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next === -1) return;
        e.preventDefault();
        select(tabs[next], true, true);
      });
    });
  })();

  // 3. ASK DEMO ([data-ask]).
  (function () {
    var askRoots = document.querySelectorAll('[data-ask]');
    if (!askRoots.length) return;

    forEach.call(askRoots, function (root) {
      var chips = root.querySelectorAll('button[data-ask-q]');
      var current = root.querySelector('[data-ask-current]');
      var typing = root.querySelector('[data-ask-typing]');
      var answers = root.querySelectorAll('[data-ask-a]');
      if (!chips.length || !answers.length) return;

      var timer = null;
      var enterTimer = null;

      var findAnswer = function (key) {
        for (var i = 0; i < answers.length; i++) {
          if (answers[i].getAttribute('data-ask-a') === key) return answers[i];
        }
        return null;
      };

      forEach.call(chips, function (chip) {
        chip.addEventListener('click', function () {
          if (chip.getAttribute('aria-pressed') === 'true' && !timer) return;
          if (timer) { clearTimeout(timer); timer = null; }
          if (enterTimer) { clearTimeout(enterTimer); enterTimer = null; }

          var key = chip.getAttribute('data-ask-q');
          forEach.call(chips, function (c) {
            c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
          });
          if (current) current.textContent = chip.textContent;
          forEach.call(answers, function (a) {
            a.classList.remove('is-active', 'is-entering');
          });

          var target = findAnswer(key);
          if (reduce) {
            if (typing) typing.hidden = true;
            if (target) target.classList.add('is-active');
            return;
          }

          if (typing) typing.hidden = false;
          timer = setTimeout(function () {
            timer = null;
            if (typing) typing.hidden = true;
            if (target) {
              target.classList.add('is-active', 'is-entering');
              enterTimer = setTimeout(function () {
                enterTimer = null;
                target.classList.remove('is-entering');
              }, 400);
            }
          }, 650);
        });
      });
    });
  })();

  // 4. OFFLINE SIM ([data-offline-sim]).
  (function () {
    var simRoots = document.querySelectorAll('[data-offline-sim]');
    if (!simRoots.length) return;

    var amounts = [577.5, 312, 1240, 860.5, 455, 990];
    var formatInr = function (n) {
      var parts = n.toFixed(2).split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return '\u20B9' + parts.join('.');
    };

    forEach.call(simRoots, function (root) {
      var logEl = root.querySelector('[data-sim-log]');
      var toggleBtn = root.querySelector('[data-sim-toggle]');
      var billBtn = root.querySelector('[data-sim-bill]');
      var statusEl = root.querySelector('[data-sim-status]');
      var outboxEl = root.querySelector('[data-sim-outbox]');
      if (!logEl || !toggleBtn || !billBtn || !statusEl || !outboxEl) return;

      var online = true;
      var nextBill = 101;
      var amountIdx = 0;
      var queue = [];
      var syncTimer = null;

      var updateOutbox = function () {
        var n = queue.length;
        outboxEl.textContent = n === 0 ? '' : n + (n === 1 ? ' bill' : ' bills') + ' waiting to sync';
      };

      var addBill = function (animate) {
        var num = nextBill++;
        var amt = amounts[amountIdx % amounts.length];
        amountIdx++;

        var li = document.createElement('li');
        li.className = 'sim-row' + (animate && !reduce ? ' is-new' : '');

        var billSpan = document.createElement('span');
        billSpan.className = 'sim-bill';
        billSpan.textContent = 'Bill #' + num;

        var amtSpan = document.createElement('span');
        amtSpan.className = 'sim-amt';
        amtSpan.textContent = formatInr(amt);

        var chipSpan = document.createElement('span');
        if (online) {
          chipSpan.className = 'sim-chip is-synced';
          chipSpan.textContent = 'Synced';
        } else {
          chipSpan.className = 'sim-chip is-queued';
          chipSpan.textContent = 'Saved on device';
          queue.push(chipSpan);
        }

        li.appendChild(billSpan);
        li.appendChild(amtSpan);
        li.appendChild(chipSpan);
        logEl.insertBefore(li, logEl.firstChild);

        while (logEl.children.length > 6) {
          logEl.removeChild(logEl.lastElementChild);
        }
        updateOutbox();
      };

      var syncChip = function (chip) {
        chip.textContent = 'Synced';
        chip.classList.remove('is-queued');
        chip.classList.add('is-synced');
      };

      var syncNext = function () {
        if (!online || !queue.length) {
          syncTimer = null;
          if (online) statusEl.textContent = 'Online';
          return;
        }
        syncChip(queue.shift());
        updateOutbox();
        if (!queue.length) {
          syncTimer = null;
          statusEl.textContent = 'Online';
        } else {
          syncTimer = setTimeout(syncNext, 450);
        }
      };

      for (var i = 0; i < 5; i++) {
        addBill(false);
      }

      billBtn.addEventListener('click', function () {
        addBill(true);
      });

      toggleBtn.addEventListener('click', function () {
        online = !online;
        toggleBtn.setAttribute('aria-checked', online ? 'true' : 'false');
        if (online) {
          root.classList.remove('is-offline');
        } else {
          root.classList.add('is-offline');
        }

        if (!online) {
          if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
          statusEl.textContent = 'Offline \u2014 still billing';
        } else if (!queue.length) {
          statusEl.textContent = 'Online';
        } else if (reduce) {
          while (queue.length) {
            syncChip(queue.shift());
          }
          updateOutbox();
          statusEl.textContent = 'Online';
        } else {
          statusEl.textContent = 'Back online \u2014 syncing';
          syncTimer = setTimeout(syncNext, 450);
        }
      });
    });
  })();

  // 5. LIGHTBOX.
  (function () {
    if (typeof HTMLDialogElement === 'undefined' ||
        typeof HTMLDialogElement.prototype.showModal !== 'function') {
      return;
    }

    var imgs = document.querySelectorAll('main .mock img');
    if (!imgs.length) return;

    var hasHeroAncestor = function (el) {
      for (var p = el.parentElement; p; p = p.parentElement) {
        if (p.classList && p.classList.contains('hero')) return true;
      }
      return false;
    };

    var targets = [];
    forEach.call(imgs, function (img) {
      if (!hasHeroAncestor(img)) targets.push(img);
    });
    if (!targets.length) return;

    var dialog = null;
    var dialogImg = null;

    var getDialog = function () {
      if (dialog) return dialog;
      dialog = document.createElement('dialog');
      dialog.className = 'lightbox';
      dialog.setAttribute('aria-label', 'Screenshot');
      dialog.innerHTML = '<button type="button" class="lightbox-close" aria-label="Close">\u00d7</button><img alt="">';
      document.body.appendChild(dialog);
      dialogImg = dialog.querySelector('img');
      dialog.querySelector('.lightbox-close').addEventListener('click', function () {
        dialog.close();
      });
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog) dialog.close();
      });
      return dialog;
    };

    var open = function (target) {
      var dlg = getDialog();
      dialogImg.src = target.currentSrc || target.src;
      dialogImg.alt = target.alt || '';
      dlg.showModal();
    };

    forEach.call(targets, function (img) {
      img.setAttribute('tabindex', '0');
      img.addEventListener('click', function () { open(img); });
      img.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          open(img);
        }
      });
    });
  })();

  // 6. REVEAL ([data-reveal]).
  (function () {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;

    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        forEach.call(entries, function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

      forEach.call(els, function (el) { io.observe(el); });
    } else {
      forEach.call(els, function (el) { el.classList.add('is-visible'); });
    }
  })();

  // 7. COUNT-UP ([data-count]).
  (function () {
    if (reduce || !('IntersectionObserver' in window)) return;
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;

    var countUp = function (el, to) {
      var t0 = performance.now();
      var step = function (t) {
        var k = Math.min(1, (t - t0) / 1100);
        var eased = 1 - Math.pow(1 - k, 3);
        el.textContent = String(Math.round(to * eased));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    var io = new IntersectionObserver(function (entries) {
      forEach.call(entries, function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var val = parseInt(el.textContent.trim(), 10);
        countUp(el, val);
        io.unobserve(el);
      });
    }, { threshold: 0.6 });

    forEach.call(els, function (el) {
      if (/^\d+$/.test(el.textContent.trim())) {
        io.observe(el);
      }
    });
  })();

  // 8. DEMO STEPS.
  (function () {
    var steps = document.querySelectorAll('.demo-body .step');
    var links = document.querySelectorAll('.demo-steps a[data-step]');
    if (!steps.length || !links.length || !('IntersectionObserver' in window)) return;

    var byId = {};
    forEach.call(links, function (a) {
      byId[a.getAttribute('data-step')] = a;
    });

    var current = null;
    var rail = document.querySelector('.demo-steps');
    var io = new IntersectionObserver(function (entries) {
      forEach.call(entries, function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        if (id === current) return;
        current = id;
        forEach.call(links, function (a) { a.removeAttribute('aria-current'); });
        var active = byId[id];
        if (!active) return;
        active.setAttribute('aria-current', 'true');
        if (rail && rail.scrollHeight > rail.clientHeight) {
          var top = active.offsetTop - rail.clientHeight / 2;
          if (typeof rail.scrollTo === 'function') {
            rail.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
          } else {
            rail.scrollTop = top;
          }
        }
      });
    }, { rootMargin: '-20% 0px -65% 0px' });

    forEach.call(steps, function (s) { io.observe(s); });
  })();

  // 9. PRICING (per-country).
  (function () {
    var root = document.documentElement;
    var region = root.getAttribute('data-region');
    if (region !== 'in' && region !== 'ae') return;

    var priceEls = document.querySelectorAll('[data-price]');
    var textEls = document.querySelectorAll('[data-price-text]');
    if (!priceEls.length && !textEls.length) return;

    if (typeof window.fetch !== 'function') {
      root.setAttribute('data-region', 'none');
      return;
    }

    var formatMoney = function (data, value) {
      var sep = /^[A-Za-z]/.test(data.currency) ? ' ' : '';
      return data.currency + sep + value.toLocaleString(data.locale);
    };

    var validPlans = { counter: true, cafe: true, restaurant: true };
    var validKeys = { first: true, renew: true };

    fetch('/pricing/data/' + region + '.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        // The price list from the admin panel, when it answers in time; the file above is the fallback.
        var host = region === 'ae' ? 'https://api-ae.forkstack.net' : 'https://api.forkstack.net';
        var live = fetch(host + '/api/plans/prices?country=' + (region === 'ae' ? 'AE' : 'IN'))
          .then(function (res) { return res.ok ? res.json() : null; })
          .then(function (now) {
            Object.keys(data.plans).forEach(function (id) {
              var p = now && now.plans && now.plans[id];
              if (p && p.first > 0 && p.renew > 0) data.plans[id] = { first: p.first, renew: p.renew };
            });
          })
          .catch(function () {});
        var late = new Promise(function (done) { setTimeout(done, 2000); });
        return Promise.race([live, late]).then(function () { return data; });
      })
      .then(function (data) {
        if (!data || typeof data.currency !== 'string' || typeof data.locale !== 'string' ||
            !data.plans || !data.text) {
          throw new Error('Invalid pricing payload');
        }

        var priceUpdates = [];
        forEach.call(priceEls, function (el) {
          var attr = el.getAttribute('data-price') || '';
          var parts = attr.split('.');
          var plan = parts[0];
          var key = parts[1];
          if (parts.length !== 2 || !validPlans[plan] || !validKeys[key] ||
              !data.plans[plan] || typeof data.plans[plan][key] !== 'number') {
            throw new Error('Missing price key: ' + attr);
          }
          priceUpdates.push({ el: el, value: formatMoney(data, data.plans[plan][key]) });
        });

        var textUpdates = [];
        forEach.call(textEls, function (el) {
          var key = el.getAttribute('data-price-text') || '';
          if (typeof data.text[key] !== 'string') {
            throw new Error('Missing price text key: ' + key);
          }
          textUpdates.push({ el: el, value: data.text[key] });
        });

        for (var i = 0; i < priceUpdates.length; i++) {
          priceUpdates[i].el.textContent = priceUpdates[i].value;
        }
        for (var j = 0; j < textUpdates.length; j++) {
          textUpdates[j].el.textContent = textUpdates[j].value;
        }
      })
      .catch(function () {
        root.setAttribute('data-region', 'none');
      });
  })();

  // 10. YEAR ([data-year]).
  (function () {
    var yearEls = document.querySelectorAll('[data-year]');
    if (!yearEls.length) return;
    var year = String(new Date().getFullYear());
    forEach.call(yearEls, function (el) {
      el.textContent = year;
    });
  })();
})();
