/* गैलरी प्रबंधन — एडमिन पैनल */
(function () {
  "use strict";

  var app = document.querySelector("#admin-app");
  if (!app) return;

  var MAX_BYTES = 2400000;

  var escape = function (value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  };

  var message = function (text, isError) {
    var p = document.createElement("p");
    p.className = "msg" + (isError ? " error" : "");
    p.setAttribute("role", "status");
    p.textContent = text;
    return p;
  };

  var loginView = function (configured, storageUnavailable) {
    app.innerHTML =
      '<div class="admin-card admin-card--login">' +
      "<h2>एडमिन लॉगिन</h2>" +
      '<p class="admin-hint admin-hint--tight">गैलरी में तस्वीरें जोड़ने के लिए पासवर्ड डालें।</p>' +
      '<form id="login-form" method="post">' +
      '<label for="password">पासवर्ड</label>' +
      '<input type="password" id="password" autocomplete="current-password" required>' +
      '<button class="btn btn--solid" type="submit">लॉगिन करें</button>' +
      "</form>" +
      "</div>";

    var form = app.querySelector("#login-form");
    var input = app.querySelector("#password");

    if (!configured) {
      form.querySelector("button").disabled = true;
      form.appendChild(message(storageUnavailable ? "Vercel पर गैलरी के लिए स्थायी स्टोरेज अभी सेट नहीं है। इसलिए एडमिन पैनल उपलब्ध नहीं है।" : "सर्वर पर एडमिन पासवर्ड सेट नहीं है। कृपया होस्टिंग में ADMIN_PASSWORD सेट करें।", true));
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var button = form.querySelector("button");
      button.disabled = true;
      fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: input.value })
      })
        .then(function (response) {
          return response.json().then(function (data) {
            return { ok: response.ok, data: data };
          });
        })
        .then(function (result) {
          if (!result.ok) throw new Error(result.data.error || "लॉगिन नहीं हो सका।");
          panelView();
        })
        .catch(function (error) {
          button.disabled = false;
          var old = form.querySelector(".msg");
          if (old) old.remove();
          form.appendChild(message(error.message, true));
          input.select();
        });
    });
  };

  var panelView = function () {
    app.innerHTML =
      '<div class="admin-card">' +
      '<div class="admin-toolbar">' +
      "<h2>गैलरी की तस्वीरें</h2>" +
      '<button class="btn" type="button" id="logout">लॉगआउट</button>' +
      "</div>" +
      '<label for="file">नई तस्वीर चुनें (JPEG या PNG)</label>' +
      '<input type="file" id="file" accept="image/jpeg,image/png,image/webp">' +
      '<p class="admin-hint admin-hint--tight">तस्वीर ब्राउज़र में ही छोटी की जाती है, इसके बाद सर्वर पर सुरक्षित रहती है। एक बार में एक तस्वीर अपलोड करें।</p>' +
      '<div class="admin-grid" id="admin-gallery"></div>' +
      "</div>";

    var gallery = app.querySelector("#admin-gallery");
    var input = app.querySelector("#file");

    app.querySelector("#logout").addEventListener("click", function () {
      fetch("/api/logout", { method: "POST" }).finally(function () {
        loginView(true);
      });
    });

    input.addEventListener("change", function () {
      var file = input.files && input.files[0];
      if (!file) return;
      input.disabled = true;
      gallery.appendChild(message("तस्वीर तैयार की जा रही है…", false));

      compress(file)
        .then(function (dataUrl) {
          var note = gallery.querySelector(".msg");
          if (note) note.textContent = "अपलोड हो रही है…";
          return fetch("/api/gallery", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: dataUrl })
          }).then(function (response) {
            return response.json().then(function (data) {
              return { ok: response.ok, data: data };
            });
          });
        })
        .then(function (result) {
          if (!result.ok) throw new Error(result.data.error || "तस्वीर अपलोड नहीं हो सकी।");
          input.value = "";
          loadList(gallery);
        })
        .catch(function (error) {
          var note = gallery.querySelector(".msg");
          if (note) note.remove();
          gallery.parentNode.insertBefore(message(error.message, true), gallery);
          input.disabled = false;
        });
    });

    loadList(gallery);
  };

  var loadList = function (gallery) {
    var note = gallery.querySelector(".msg");
    if (note) note.remove();
    gallery.innerHTML = '<p class="msg msg--wide">तस्वीरें लोड हो रही हैं…</p>';

    fetch("/api/gallery", { headers: { Accept: "application/json" } })
      .then(function (response) {
        return response.json();
      })
      .then(function (images) {
        var input = app.querySelector("#file");
        if (input) input.disabled = false;

        if (!Array.isArray(images) || !images.length) {
          gallery.innerHTML = '<p class="msg msg--wide">अभी गैलरी में कोई तस्वीर नहीं है।</p>';
          return;
        }

        gallery.innerHTML = images
          .map(function (item) {
            return (
              '<div class="admin-item">' +
              '<img src="' + escape(item.url) + '" alt="गैलरी की तस्वीर" loading="lazy">' +
              '<button type="button" data-id="' + escape(item.id) + '">हटाएँ</button>' +
              "</div>"
            );
          })
          .join("");

        gallery.querySelectorAll("button[data-id]").forEach(function (button) {
          button.addEventListener("click", function () {
            if (!window.confirm("यह तस्वीर गैलरी से हमेशा के लिए हट जाएगी। आगे बढ़ें?")) return;
            button.disabled = true;
            fetch("/api/gallery/" + encodeURIComponent(button.dataset.id), { method: "DELETE" })
              .then(function (response) {
                if (!response.ok) throw new Error("तस्वीर हटाई नहीं जा सकी।");
                loadList(gallery);
              })
              .catch(function (error) {
                button.disabled = false;
                gallery.parentNode.insertBefore(message(error.message, true), gallery);
              });
          });
        });
      })
      .catch(function () {
        gallery.innerHTML = '<p class="msg error msg--wide">तस्वीरों की सूची लोड नहीं हो सकी।</p>';
      });
  };

  /* छवि को ब्राउज़र में छोटा करके JPEG में बदलना */
  var compress = function (file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();

      img.onload = function () {
        var maxSide = 1600;
        var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));

        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);

        var quality = 0.86;
        var dataUrl = canvas.toDataURL("image/jpeg", quality);

        while (dataUrl.length * 0.75 > MAX_BYTES && quality > 0.5) {
          quality -= 0.08;
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }

        if (dataUrl.length * 0.75 > MAX_BYTES) {
          reject(new Error("तस्वीर बहुत बड़ी है। कृपया छोटी तस्वीर चुनें।"));
          return;
        }

        resolve(dataUrl);
      };

      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("यह फ़ाइल छवि के रूप में नहीं खुल सकी।"));
      };

      img.src = url;
    });
  };

  fetch("/api/session", { headers: { Accept: "application/json" } })
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      if (data.authenticated) panelView();
      else loginView(Boolean(data.configured), Boolean(data.storageUnavailable));
    })
    .catch(function () {
      app.innerHTML =
        '<div class="admin-card"><p class="msg error">सर्वर से संपर्क नहीं हो सका। कृपया पेज को फिर से खोलें।</p></div>';
    });
})();
