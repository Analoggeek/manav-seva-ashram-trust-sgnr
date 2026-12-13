/* गैलरी प्रबंधन — /admin
 * • तस्वीरें ब्राउज़र में ही compress होती हैं (canvas → JPEG)
 * • लॉगिन सर्वर-साइड session cookie (HttpOnly, SameSite=Strict)
 * • कोई third-party लाइब्रेरी नहीं
 */
(function () {
  'use strict';

  var LANG = document.body.getAttribute('data-lang') || 'hi';
  var TEXT = {
    hi: {
      empty: 'अभी कोई तस्वीर नहीं है।',
      del: 'हटाएँ',
      confirmDel: 'यह तस्वीर हटानी है? इसे वापस नहीं लाया जा सकेगा।',
      done: 'तस्वीर जुड़ गई।',
      removed: 'तस्वीर हटा दी गई।',
      error: 'कुछ गलत हो गया। कृपया दोबारा कोशिश करें।',
      badFile: 'यह फ़ाइल तस्वीर नहीं है।',
      uploading: 'अपलोड हो रहा है…',
      upload: 'अपलोड करें',
      tooMany: 'एक बार में 12 तस्वीरें तक।',
      compressing: 'तैयार हो रहा है…'
    },
    en: {
      empty: 'No photos yet.',
      del: 'Remove',
      confirmDel: 'Remove this photo? This cannot be undone.',
      done: 'Photo added.',
      removed: 'Photo removed.',
      error: 'Something went wrong. Please try again.',
      badFile: 'That file is not an image.',
      uploading: 'Uploading…',
      upload: 'Upload',
      tooMany: 'Up to 12 photos at a time.',
      compressing: 'Preparing…'
    }
  }[LANG];

  var MAX_EDGE = 1600; // longest side of the stored photo
  var QUALITY = 0.82;
  var MAX_ITEMS = 12;

  var loginBox = document.getElementById('admin-login');
  var appBox = document.getElementById('admin-app');
  var flash = document.getElementById('flash');
  var queue = [];
  var flashTimer;

  function say(message) {
    if (!flash) return;
    flash.textContent = message;
    flash.hidden = false;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () {
      flash.hidden = true;
    }, 5000);
  }

  function api(path, options) {
    return fetch(path, Object.assign({ credentials: 'same-origin' }, options)).then(function (res) {
      return res.json().then(function (data) {
        if (!res.ok) throw Object.assign(new Error(data && data.error ? data.error : 'Request failed'), { status: res.status });
        return data;
      });
    });
  }

  /* ---------------------------------------------------------- compression */
  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('decode'));
      };
      img.src = url;
    });
  }

  function compress(file) {
    return loadImage(file).then(function (img) {
      var scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
      var width = Math.max(1, Math.round(img.naturalWidth * scale));
      var height = Math.max(1, Math.round(img.naturalHeight * scale));
      var canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      return {
        dataUrl: canvas.toDataURL('image/jpeg', QUALITY),
        width: width,
        height: height,
        name: file.name,
        bytes: Math.round((canvas.toDataURL('image/jpeg', QUALITY).length * 3) / 4)
      };
    });
  }

  /* --------------------------------------------------------------- render */
  function renderQueue() {
    var list = document.getElementById('queue');
    var button = document.getElementById('upload-btn');
    if (!list) return;
    list.innerHTML = '';
    queue.forEach(function (item, index) {
      var fig = document.createElement('figure');
      fig.className = 'queue-item';
      var img = document.createElement('img');
      img.src = item.dataUrl;
      img.alt = item.name;
      var cap = document.createElement('figcaption');
      cap.textContent = Math.round((item.dataUrl.length * 3) / 4 / 1024) + ' kB';
      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'queue-del';
      remove.setAttribute('aria-label', TEXT.del + ' ' + item.name);
      remove.textContent = '×';
      remove.addEventListener('click', function () {
        queue.splice(index, 1);
        renderQueue();
      });
      fig.appendChild(img);
      fig.appendChild(cap);
      fig.appendChild(remove);
      list.appendChild(fig);
    });
    if (button) button.disabled = queue.length === 0;
  }

  function renderList(items) {
    var list = document.getElementById('admin-list');
    if (!list) return;
    list.innerHTML = '';
    if (!items.length) {
      var p = document.createElement('p');
      p.className = 'admin-empty';
      p.textContent = TEXT.empty;
      list.appendChild(p);
      return;
    }
    var grid = document.createElement('ul');
    grid.className = 'admin-grid';
    items.forEach(function (item) {
      var li = document.createElement('li');
      var img = document.createElement('img');
      img.src = item.src;
      img.alt = (item.title && (item.title[LANG] || item.title.hi)) || '';
      img.loading = 'lazy';
      var meta = document.createElement('p');
      meta.textContent = (item.title && (item.title[LANG] || item.title.hi)) || item.id;
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn--sm';
      del.textContent = TEXT.del;
      del.addEventListener('click', function () {
        if (!window.confirm(TEXT.confirmDel)) return;
        api('/api/admin/images/' + encodeURIComponent(item.id), { method: 'DELETE' })
          .then(function () {
            say(TEXT.removed);
            loadList();
          })
          .catch(function () {
            say(TEXT.error);
          });
      });
      li.appendChild(img);
      li.appendChild(meta);
      li.appendChild(del);
      grid.appendChild(li);
    });
    list.appendChild(grid);
  }

  function loadList() {
    return api('/api/gallery').then(function (data) {
      renderList(data.items || []);
    }).catch(function () {
      renderList([]);
    });
  }

  /* --------------------------------------------------------------- upload */
  function addFiles(files) {
    var picked = Array.prototype.slice.call(files).filter(function (f) {
      return /^image\//.test(f.type);
    });
    if (!picked.length) {
      say(TEXT.badFile);
      return;
    }
    var room = MAX_ITEMS - queue.length;
    if (picked.length > room) {
      say(TEXT.tooMany);
      picked = picked.slice(0, room);
    }
    Promise.all(
      picked.map(function (file) {
        return compress(file).catch(function () {
          say(TEXT.badFile);
          return null;
        });
      })
    ).then(function (results) {
      results.forEach(function (item) {
        if (item) queue.push(item);
      });
      renderQueue();
    });
  }

  /* ------------------------------------------------------------- bootstrap */
  function show(authenticated, configured) {
    if (!configured) {
      loginBox.hidden = false;
      appBox.hidden = true;
      var note = loginBox.querySelector('.admin-note');
      if (note) note.textContent = LANG === 'en'
        ? 'ADMIN_PASSWORD is not set on the server, so sign-in is disabled. Start the server with ADMIN_PASSWORD and reload.'
        : 'सर्वर पर ADMIN_PASSWORD सेट नहीं है, इसलिए लॉगिन बंद है। सर्वर चलाते समय ADMIN_PASSWORD दें और फिर से खोलें।';
      var form = document.getElementById('login-form');
      if (form) form.querySelector('button').disabled = true;
      return;
    }
    loginBox.hidden = authenticated;
    appBox.hidden = !authenticated;
    if (authenticated) loadList();
  }

  api('/api/admin/session')
    .then(function (data) {
      show(data.authenticated, data.configured);
    })
    .catch(function () {
      show(false, false);
    });

  var loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = document.getElementById('admin-pass');
      api('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: input.value })
      })
        .then(function () {
          input.value = '';
          show(true, true);
        })
        .catch(function (error) {
          say(error.message || TEXT.error);
        });
    });
  }

  var logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      api('/api/admin/logout', { method: 'POST' }).then(function () {
        show(false, true);
      });
    });
  }

  /* file input + drag & drop */
  var fileInput = document.getElementById('file-input');
  var pickBtn = document.getElementById('pick-btn');
  var drop = document.getElementById('drop');

  if (pickBtn && fileInput) {
    pickBtn.addEventListener('click', function () {
      fileInput.click();
    });
    fileInput.addEventListener('change', function () {
      addFiles(fileInput.files);
      fileInput.value = '';
    });
  }

  if (drop) {
    ['dragenter', 'dragover'].forEach(function (type) {
      drop.addEventListener(type, function (event) {
        event.preventDefault();
        drop.classList.add('is-over');
      });
    });
    ['dragleave', 'drop'].forEach(function (type) {
      drop.addEventListener(type, function (event) {
        event.preventDefault();
        drop.classList.remove('is-over');
      });
    });
    drop.addEventListener('drop', function (event) {
      if (event.dataTransfer && event.dataTransfer.files) addFiles(event.dataTransfer.files);
    });
  }

  var uploadForm = document.getElementById('upload-form');
  if (uploadForm) {
    uploadForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!queue.length) return;
      var button = document.getElementById('upload-btn');
      button.disabled = true;
      button.textContent = TEXT.uploading;

      var meta = {
        titleHi: document.getElementById('title-hi').value,
        titleEn: document.getElementById('title-en').value,
        noteHi: document.getElementById('note-hi').value,
        noteEn: document.getElementById('note-en').value
      };

      var chain = Promise.resolve();
      var done = 0;
      queue.forEach(function (item) {
        chain = chain.then(function () {
          return api('/api/admin/images', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              image: item.dataUrl,
              width: item.width,
              height: item.height,
              titleHi: meta.titleHi,
              titleEn: meta.titleEn,
              noteHi: meta.noteHi,
              noteEn: meta.noteEn
            })
          }).then(function () {
            done += 1;
          });
        });
      });

      chain
        .then(function () {
          queue = [];
          renderQueue();
          uploadForm.reset();
          say(TEXT.done + ' (' + done + ')');
          loadList();
        })
        .catch(function (error) {
          say(error.message || TEXT.error);
        })
        .finally(function () {
          button.textContent = TEXT.upload;
          button.disabled = queue.length === 0;
        });
    });
  }
})();
