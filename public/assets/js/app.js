/* मानव सेवा आश्रम (ट्रस्ट) — site behaviour
 * • mobile menu (keyboard + escape aware)
 * • PWA install: native prompt when offered, instructions otherwise
 * • install dialog tabs
 * • year stamp, offline retry, service-worker update
 * No analytics, no tracking, no form storage.
 */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;
  var LANG = body.getAttribute('data-lang') || 'hi';
  var COPY = {
    hi: {
      installed: 'ऐप इंस्टॉल हो गया — होम स्क्रीन पर देखें।',
      dismissed: 'इंस्टॉल रद्द हुआ। जब चाहें फिर से बटन दबा सकते हैं।',
      already: 'यह ऐप पहले से इंस्टॉल है।',
      update: 'नई जानकारी उपलब्ध है।',
      updateBtn: 'अपडेट करें'
    },
    en: {
      installed: 'App installed — look for it on your home screen.',
      dismissed: 'Install cancelled. You can tap the button again any time.',
      already: 'This app is already installed.',
      update: 'A new version is available.',
      updateBtn: 'Update'
    }
  }[LANG] || {};

  /* --------------------------------------------------------- mobile menu */
  var menuBtn = doc.querySelector('.js-menu');
  var nav = doc.getElementById('site-nav');

  function setMenu(open) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute(
      'aria-label',
      open ? menuBtn.getAttribute('data-close') || 'Close' : menuBtn.getAttribute('data-open') || 'Menu'
    );
  }

  if (menuBtn && nav) {
    menuBtn.setAttribute('data-open', menuBtn.getAttribute('aria-label') || 'Menu');
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    doc.addEventListener('click', function (event) {
      if (menuBtn.getAttribute('aria-expanded') !== 'true') return;
      if (event.target.closest('#site-nav') || event.target.closest('.js-menu')) return;
      setMenu(false);
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1000) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------- toast */
  var toast = doc.getElementById('toast');
  var toastTimer;
  function showToast(message) {
    if (!toast || !message) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 4200);
  }

  /* -------------------------------------------------------------- install */
  var installDialog = doc.getElementById('install-dialog');
  var installButtons = doc.querySelectorAll('.js-install');
  var deferredPrompt = null;
  var isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    window.navigator.standalone === true;

  if (isStandalone) body.classList.add('is-installed');

  function isIos() {
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  }

  function openDialog(tab) {
    if (!installDialog) return;
    if (tab) selectTab(tab);
    if (typeof installDialog.showModal === 'function') {
      if (!installDialog.open) installDialog.showModal();
      var focusTarget = installDialog.querySelector('.js-dialog-close');
      if (focusTarget) focusTarget.focus();
    } else {
      // Very old browsers: fall back to a new window with instructions.
      window.location.hash = '#install-top';
    }
  }

  function selectTab(name) {
    if (!installDialog) return;
    installDialog.querySelectorAll('.seat-tab').forEach(function (btn) {
      var on = btn.id === 'seat-tab-' + name;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.tabIndex = on ? 0 : -1;
    });
    installDialog.querySelectorAll('.seat-panel').forEach(function (panel) {
      panel.hidden = panel.id !== 'seat-panel-' + name;
    });
  }

  installButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (isStandalone) {
        showToast(COPY.already);
        return;
      }
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function (choice) {
          showToast(choice.outcome === 'accepted' ? COPY.installed : COPY.dismissed);
          deferredPrompt = null;
        });
        return;
      }
      openDialog(isIos() ? 'ios' : 'android');
    });
  });

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    body.classList.add('is-installed');
    showToast(COPY.installed);
  });

  window.addEventListener('blur', function () {
    // iOS Safari has no event when the prompt is dismissed; resetting soon after
    // interaction keeps the button useful without holding a stale event.
    setTimeout(function () {
      if (deferredPrompt && deferredPrompt.__used) deferredPrompt = null;
    }, 0);
  });

  /* dialog internals: close, escape, tablist keyboard support */
  if (installDialog) {
    installDialog.querySelectorAll('.js-dialog-close').forEach(function (btn) {
      btn.addEventListener('click', function () {
        installDialog.close();
      });
    });

    installDialog.addEventListener('click', function (event) {
      // A click on the ::backdrop reports the dialog itself as the target.
      if (event.target === installDialog) installDialog.close();
    });

    var tabs = Array.prototype.slice.call(installDialog.querySelectorAll('.seat-tab'));
    installDialog.querySelector('.seat-tabs').addEventListener('keydown', function (event) {
      var index = tabs.indexOf(doc.activeElement);
      if (index < 0) return;
      var next = null;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    });

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        selectTab(tab.id.replace('seat-tab-', ''));
      });
    });
  }

  /* ---------------------------------------------------------- gallery viewer */
  var galleryList = doc.querySelector('.shots');
  var viewer = doc.getElementById('viewer');

  /* Live feed: server uploads (/api/gallery) are merged into the static list so
     an admin upload shows up without rebuilding the site. Form data is never
     cached — the service worker skips /api/ entirely. */
  function loadLive(rebuild) {
    if (!galleryList) return;
    fetch('/api/gallery', { credentials: 'omit' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) { if (data && data.items && data.items.length) rebuild(data.items); })
      .catch(function () { /* offline: keep the static list */ });
  }

  if (galleryList && viewer) {
    var slides = Array.prototype.slice.call(viewer.querySelectorAll('.slide'));
    var indexLabel = viewer.querySelector('.js-viewer-index');
    var prevBtn = viewer.querySelector('.js-viewer-prev');
    var nextBtn = viewer.querySelector('.js-viewer-next');
    var current = 0;
    var lastTrigger = null;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.hidden = i !== current;
        var img = slide.querySelector('img');
        if (img && i !== current) img.loading = 'lazy';
        if (img && i === current) img.loading = 'eager';
      });
      if (indexLabel) indexLabel.textContent = String(current + 1);
      if (prevBtn) prevBtn.disabled = slides.length < 2;
      if (nextBtn) nextBtn.disabled = slides.length < 2;
      // keep the focusable controls in sync for screen readers
      var cap = slides[current].querySelector('.slide-title');
      if (cap && viewer.getAttribute('aria-labelledby') === 'viewer-title') {
        viewer.setAttribute('aria-label', cap.textContent);
      }
    }

    function open(index, trigger) {
      lastTrigger = trigger || null;
      show(index);
      if (typeof viewer.showModal === 'function') {
        viewer.showModal();
      } else {
        viewer.setAttribute('open', '');
      }
      doc.documentElement.classList.add('is-viewing');
      var close = viewer.querySelector('.js-viewer-close');
      if (close) close.focus();
    }

    function close() {
      if (typeof viewer.close === 'function' && viewer.open) viewer.close();
      else viewer.removeAttribute('open');
      doc.documentElement.classList.remove('is-viewing');
      if (lastTrigger) lastTrigger.focus();
    }

    galleryList.addEventListener('click', function (event) {
      var btn = event.target.closest('.shot-btn');
      if (!btn) return;
      open(Number(btn.getAttribute('data-index')) || 0, btn);
    });

    viewer.addEventListener('click', function (event) {
      if (event.target === viewer) close(); // backdrop
    });

    viewer.querySelector('.js-viewer-close').addEventListener('click', close);
    if (prevBtn) prevBtn.addEventListener('click', function () { show(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { show(current + 1); });

    viewer.addEventListener('cancel', function () {
      // let the native close happen, then restore focus on the thumbnail
      doc.documentElement.classList.remove('is-viewing');
      if (lastTrigger) setTimeout(function () { lastTrigger.focus(); }, 0);
    });

    doc.addEventListener('keydown', function (event) {
      if (!viewer.hasAttribute('open') && !viewer.open) return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
      if (event.key === 'Home') { event.preventDefault(); show(0); }
      if (event.key === 'End') { event.preventDefault(); show(slides.length - 1); }
    });

    /* swipe left / right on touch screens */
    var touchX = null;
    viewer.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) touchX = e.touches[0].clientX;
    }, { passive: true });
    viewer.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = (e.changedTouches[0].clientX || 0) - touchX;
      touchX = null;
      if (Math.abs(dx) < 45) return;
      show(dx < 0 ? current + 1 : current - 1);
    }, { passive: true });

    if (slides.length < 2) {
      if (prevBtn) prevBtn.hidden = true;
      if (nextBtn) nextBtn.hidden = true;
    }

    /* merge server-side uploads into this gallery */
    function appendLive(items) {
      var limit = Number(galleryList.getAttribute('data-limit')) || 0;
      var staticCount = slides.length;
      var merged = items.filter(function (item) {
        return !Array.prototype.some.call(galleryList.querySelectorAll('img'), function (img) {
          return img.getAttribute('src') === item.src;
        });
      });
      var room = limit ? Math.max(0, limit - staticCount) : merged.length;
      merged.slice(0, room).forEach(function (item, order) {
        var index = slides.length;
        var title = (item.title && (item.title[LANG] || item.title.hi)) || '';
        var note = (item.note && (item.note[LANG] || item.note.hi)) || '';

        var li = doc.createElement('li');
        li.className = 'shot';
        var btn = doc.createElement('button');
        btn.className = 'shot-btn';
        btn.type = 'button';
        btn.setAttribute('data-index', String(index));
        btn.setAttribute('aria-haspopup', 'dialog');
        btn.setAttribute('aria-controls', 'viewer');
        var img = doc.createElement('img');
        img.src = item.src;
        img.alt = title;
        img.loading = order < 2 ? 'eager' : 'lazy';
        if (item.width) img.width = item.width;
        if (item.height) img.height = item.height;
        var cap = doc.createElement('span');
        cap.className = 'shot-cap';
        cap.innerHTML = '<span class="shot-title"></span><span class="shot-date"></span>';
        cap.querySelector('.shot-title').textContent = title;
        cap.querySelector('.shot-date').textContent = item.date || '';
        btn.appendChild(img);
        btn.appendChild(cap);
        li.appendChild(btn);
        galleryList.appendChild(li);

        var fig = doc.createElement('figure');
        fig.className = 'slide';
        fig.setAttribute('data-slide', String(index));
        fig.hidden = true;
        var fimg = doc.createElement('img');
        fimg.src = item.src;
        fimg.alt = title;
        var fcap = doc.createElement('figcaption');
        fcap.className = 'slide-cap';
        fcap.innerHTML = '<span class="slide-title"></span>' + (note ? '<span class="slide-note"></span>' : '');
        fcap.querySelector('.slide-title').textContent = title;
        if (note) fcap.querySelector('.slide-note').textContent = note;
        fig.appendChild(fimg);
        fig.appendChild(fcap);
        viewer.querySelector('.viewer-frames').appendChild(fig);
        slides.push(fig);
      });

      var counter = viewer.querySelector('.viewer-count');
      if (counter && slides.length) {
        counter.innerHTML = '<span class="js-viewer-index">1</span> / ' + slides.length;
        indexLabel = viewer.querySelector('.js-viewer-index');
      }
      if (prevBtn) prevBtn.hidden = slides.length < 2;
      if (nextBtn) nextBtn.hidden = slides.length < 2;
    }

    loadLive(appendLive);
  }

  /* ------------------------------------------------------------- offline */
  doc.querySelectorAll('.js-retry').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (navigator.onLine) window.location.reload();
      else showToast(LANG === 'en' ? 'Still offline. Please check your connection.' : 'अभी भी ऑफ़लाइन है। कृपया कनेक्शन जाँचें।');
    });
  });

  window.addEventListener('online', function () {
    if (doc.querySelector('.js-retry')) window.location.reload();
  });

  /* ---------------------------------------------------------------- year */
  doc.querySelectorAll('.js-year').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ------------------------------------------------------ service worker */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then(function (registration) {
          registration.addEventListener('updatefound', function () {});
          registration.onupdatefound = function () {
            var worker = registration.installing;
            if (!worker) return;
            worker.addEventListener('statechange', function () {
              if (worker.state === 'installed' && navigator.serviceWorker.controller) {
                showToast(COPY.update + ' ' + COPY.updateBtn);
              }
            });
          };
        })
        .catch(function () {
          /* offline support simply stays unavailable */
        });
    });
  }
})();
