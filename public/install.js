/* PWA install prompt and an approximate, server-backed install counter. */
(function () {
  'use strict';
  var button = document.getElementById('install-app');
  var panel = document.getElementById('floating-install');
  var help = document.getElementById('install-help');
  var counter = document.getElementById('install-count');
  if (!button || !counter || !help || !panel) return;
  var promptEvent = null;
  var count = null;
  var pendingKey = 'manav-install-pending';
  var countedKey = 'manav-install-counted';
  function english() { return document.documentElement.lang === 'en'; }
  function renderCount() {
    counter.textContent = count === null ? (english() ? 'Approximate installs unavailable' : 'अनुमानित इंस्टॉल उपलब्ध नहीं') :
      (english() ? 'Approximate installs: ' + count.toLocaleString('en-IN') : 'अनुमानित इंस्टॉल: ' + count.toLocaleString('hi-IN'));
    counter.title = english() ? 'Approximate reported installations' : 'अनुमानित, रिपोर्ट किए गए इंस्टॉल';
  }
  function updateInstalled() {
    if ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true) {
      button.hidden = true;
      help.hidden = true;
      panel.classList.add('already-installed');
    }
  }
  function refreshCount() {
    return fetch('/api/install-count', { cache: 'no-store' }).then(function (response) {
      if (!response.ok) throw new Error('unavailable');
      return response.json();
    }).then(function (data) {
      if (!Number.isSafeInteger(data.count) || data.count < 0) throw new Error('invalid count');
      count = data.count;
      renderCount();
    }).catch(function () { count = null; renderCount(); });
  }
  function reportPending() {
    var id;
    try { id = localStorage.getItem(pendingKey); } catch (_) { return Promise.resolve(); }
    if (!id) return Promise.resolve();
    return fetch('/api/install-count', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id })
    }).then(function (response) {
      if (!response.ok) throw new Error('unavailable');
      return response.json();
    }).then(function (data) {
      try { localStorage.setItem(countedKey, '1'); localStorage.removeItem(pendingKey); } catch (_) {}
      if (Number.isSafeInteger(data.count) && data.count >= 0) { count = data.count; renderCount(); }
    }).catch(function () {});
  }
  window.addEventListener('beforeinstallprompt', function (event) { event.preventDefault(); promptEvent = event; });
  button.addEventListener('click', function () {
    if (promptEvent) {
      var event = promptEvent;
      promptEvent = null;
      event.prompt();
      Promise.resolve(event.userChoice).catch(function () {});
    } else {
      help.hidden = !help.hidden;
      button.setAttribute('aria-expanded', String(!help.hidden));
    }
  });
  window.addEventListener('appinstalled', function () {
    promptEvent = null;
    button.hidden = true;
    help.hidden = true;
    panel.classList.add('already-installed');
    try {
      if (!localStorage.getItem(countedKey) && !localStorage.getItem(pendingKey) && window.crypto && window.crypto.getRandomValues) {
        var bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        var id = Array.from(bytes, function (byte) { return byte.toString(16).padStart(2, '0'); }).join('');
        localStorage.setItem(pendingKey, id);
      }
    } catch (_) {}
    reportPending();
  });
  window.addEventListener('online', function () { reportPending().then(refreshCount); });
  new MutationObserver(renderCount).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  updateInstalled();
  reportPending().then(refreshCount);
})();
