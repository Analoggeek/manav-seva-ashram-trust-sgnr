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
      '<p class="admin-hint admin-hint--tight">गैलरी में तस्वीरें जोड़ने के लिए एडमिन ID और पासवर्ड डालें।</p>' +
      '<form id="login-form" method="post">' +
      '<label for="admin-id">एडमिन ID</label>' +
      '<input type="text" id="admin-id" autocomplete="username" required>' +
      '<label for="password">पासवर्ड</label>' +
      '<input type="password" id="password" autocomplete="current-password" required>' +
      '<button class="btn btn--solid" type="submit">लॉगिन करें</button>' +
      "</form>" +
      "</div>";

    var form = app.querySelector("#login-form");
    var idInput = app.querySelector("#admin-id");
    var input = app.querySelector("#password");

    if (!configured || storageUnavailable) {
      form.querySelector("button").disabled = true;
      var setupMessage = !configured
        ? "सर्वर पर एडमिन पासवर्ड सेट नहीं है। कृपया होस्टिंग में ADMIN_PASSWORD सेट करें।"
        : "Vercel पर गैलरी के लिए स्थायी स्टोरेज अभी सेट नहीं है। इसलिए एडमिन पैनल उपलब्ध नहीं है।";
      form.appendChild(message(setupMessage, true));
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var button = form.querySelector("button");
      button.disabled = true;
      fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: idInput.value.trim(), password: input.value })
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
      '<label for="file">तस्वीरें चुनें (JPEG, PNG या WebP)</label>' +
      '<input type="file" id="file" accept="image/jpeg,image/png,image/webp" multiple>' +
      '<p class="admin-hint admin-hint--tight">एक या एक से अधिक तस्वीरें चुनें। ब्राउज़र में उच्च गुणवत्ता पर compress करके उन्हें गैलरी collage की तरह जोड़ा जाएगा।</p>' +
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
      var files = Array.prototype.slice.call(input.files || []);
      if (!files.length) return;
      input.disabled = true;
      gallery.appendChild(message("तस्वीरें तैयार की जा रही हैं…", false));
      var errors = [];

      var uploadAt = function (index) {
        if (index >= files.length) {
          input.value = "";
          input.disabled = false;
          loadList(gallery);
          if (errors.length) gallery.parentNode.insertBefore(message(errors.join(" "), true), gallery);
          return;
        }

        var note = gallery.querySelector(".msg");
        if (note) note.textContent = "तस्वीरें तैयार की जा रही हैं…";
        compress(files[index])
          .then(function (dataUrl) {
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
            uploadAt(index + 1);
          })
          .catch(function (error) {
            errors.push(error.message);
            uploadAt(index + 1);
          });
      };

      uploadAt(0);
    });

    loadList(gallery);
  };

  var loadList = function (gallery) {
    var note = gallery.querySelector(".msg");
    if (note) note.remove();
    gallery.innerHTML = '<p class="msg msg--wide">तस्वीरें लोड हो रही हैं…</p>';

    fetch("/api/gallery", { headers: { Accept: "application/json" } })
      .then(function (response) {
        return response.json().then(function (data) {
          if (!response.ok) throw new Error(data.error || "तस्वीरों की सूची लोड नहीं हो सकी।");
          return data;
        });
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

  /* उच्च गुणवत्ता पर WebP/JPEG compression; size के लिए पहले resize करें. */
  var compress = function (file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      var finished = false;

      var finish = function (error, dataUrl) {
        if (finished) return;
        finished = true;
        URL.revokeObjectURL(url);
        if (error) reject(error);
        else resolve(dataUrl);
      };

      img.onerror = function () {
        finish(new Error("यह फ़ाइल छवि के रूप में नहीं खुल सकी।"));
      };

      img.onload = function () {
        try {
          var width = img.naturalWidth || img.width;
          var height = img.naturalHeight || img.height;
          var longest = Math.max(width, height);
          if (!longest) throw new Error("यह फ़ाइल छवि के रूप में नहीं खुल सकी।");

          var probe = document.createElement("canvas");
          var supportsWebP = probe.toDataURL("image/webp").indexOf("data:image/webp") === 0;
          var type = supportsWebP ? "image/webp" : "image/jpeg";
          var scales = [1800, 1500, 1200].map(function (side) {
            return Math.min(1, side / longest);
          });
          var qualities = [0.92, 0.88, 0.82];

          var render = function (scale, quality) {
            var canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(width * scale));
            canvas.height = Math.max(1, Math.round(height * scale));
            var ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("तस्वीर तैयार नहीं हो सकी।");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            return canvas.toDataURL(type, quality);
          };
          var fits = function (dataUrl) { return dataUrl.length * 0.75 <= MAX_BYTES; };

          var tryQualities = function (qualityIndex) {
            var dataUrl = render(scales[scales.length - 1], qualities[qualityIndex]);
            if (fits(dataUrl)) {
              finish(null, dataUrl);
            } else if (qualityIndex < qualities.length - 1) {
              tryQualities(qualityIndex + 1);
            } else {
              finish(new Error("तस्वीर बहुत बड़ी है। कृपया छोटी तस्वीर चुनें।"));
            }
          };
          var tryScales = function (scaleIndex) {
            var dataUrl = render(scales[scaleIndex], qualities[0]);
            if (fits(dataUrl)) {
              finish(null, dataUrl);
            } else if (scaleIndex < scales.length - 1) {
              tryScales(scaleIndex + 1);
            } else {
              tryQualities(0);
            }
          };

          tryScales(0);
        } catch (error) {
          finish(error);
        }
      };

      img.src = url;
    });
  };

  fetch("/api/session", { headers: { Accept: "application/json" } })
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      if (data.authenticated && !data.storageUnavailable) panelView();
      else loginView(Boolean(data.configured), Boolean(data.storageUnavailable));
    })
    .catch(function () {
      app.innerHTML =
        '<div class="admin-card"><p class="msg error">सर्वर से संपर्क नहीं हो सका। कृपया पेज को फिर से खोलें।</p></div>';
    });
})();
