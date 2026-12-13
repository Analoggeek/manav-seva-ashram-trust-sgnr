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
