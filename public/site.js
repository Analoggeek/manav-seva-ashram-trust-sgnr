/* मानव सेवा आश्रम ट्रस्ट — साइट की गतिविधियाँ */
(function () {
  "use strict";

  /* ------------------------------------------------------------ mobile nav */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");

  if (toggle && nav) {
    var setNav = function (open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "बंद करें" : "मेन्यू";
    };

    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    document.addEventListener("click", function (event) {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (event.target.closest("#site-nav") || event.target.closest(".nav-toggle")) return;
      setNav(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setNav(false);
        toggle.focus();
      }
    });
  }

  /* Animate sections only when they enter view. No content depends on animation. */
  if ("IntersectionObserver" in window && window.matchMedia && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var motionObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("motion-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll("main section:not(.hero):not(.page-head), .event-card").forEach(function (element) {
      motionObserver.observe(element);
    });
  }

  /* --------------------------------------------------------------- gallery */
  var grid = document.querySelector("#gallery");
  var box = document.querySelector("#lightbox");

  var esc = function (value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  };

  if (grid && box) {
    var images = [];
    var index = 0;
    var lastFocus = null;
    var picture = box.querySelector("img");
    var counter = box.querySelector(".counter");

    var show = function (i) {
      if (!images.length) return;
      index = (i + images.length) % images.length;
      var item = images[index];
      picture.src = item.url;
      picture.alt = "गैलरी की तस्वीर " + (index + 1);
      counter.textContent = index + 1 + " / " + images.length;
    };

    var open = function (i, trigger) {
      lastFocus = trigger || null;
      show(i);
      box.hidden = false;
      document.body.classList.add("is-locked");
      box.querySelector(".close").focus();
    };

    var close = function () {
      box.hidden = true;
      document.body.classList.remove("is-locked");
      picture.removeAttribute("src");
      if (lastFocus) lastFocus.focus();
    };

    box.querySelector(".close").addEventListener("click", close);
    box.querySelector(".prev").addEventListener("click", function () { show(index - 1); });
    box.querySelector(".next").addEventListener("click", function () { show(index + 1); });
    box.addEventListener("click", function (event) {
      if (event.target === box) close();
    });

    document.addEventListener("keydown", function (event) {
      if (box.hidden) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") show(index - 1);
      if (event.key === "ArrowRight") show(index + 1);
    });

    var render = function () {
      if (!images.length) {
        grid.innerHTML =
          '<div class="empty-state">' +
          "<h3>तस्वीरें जल्द जुड़ेंगी</h3>" +
          "<p>आयोजन की तस्वीरें इस पेज पर साझा की जाएँगी। तब तक ट्रस्ट का सूचना पत्रक देख सकते हैं।</p>" +
          '<a class="btn" href="/trust-banner.jpg" target="_blank" rel="noopener">सूचना पत्रक देखें</a>' +
          "</div>";
        return;
      }

      grid.innerHTML = images
        .map(function (item, i) {
          return (
            '<button class="shot" type="button" data-index="' + i + '" aria-label="तस्वीर ' + (i + 1) + ' बड़ी करके देखें">' +
            '<img src="' + esc(item.url) + '" alt="मानव सेवा आश्रम ट्रस्ट की तस्वीर ' + (i + 1) + '" loading="lazy">' +
            "</button>"
          );
        })
        .join("");

      grid.querySelectorAll(".shot").forEach(function (button) {
        button.addEventListener("click", function () {
          open(Number(button.dataset.index), button);
        });
      });
    };

    fetch("/api/gallery", { headers: { Accept: "application/json" } })
      .then(function (response) {
        if (!response.ok) {
          return response.json().catch(function () { return {}; }).then(function (data) {
            throw new Error(data.storageUnavailable ? "storageUnavailable" : "gallery request failed");
          });
        }
        return response.json();
      })
      .then(function (data) {
        images = Array.isArray(data) ? data : [];
        render();
      })
      .catch(function (error) {
        grid.innerHTML =
          '<div class="empty-state">' +
          "<h3>तस्वीरें अभी उपलब्ध नहीं हैं</h3>" +
          (error.message === "storageUnavailable" ? "<p>गैलरी के लिए स्थायी स्टोरेज की व्यवस्था की जा रही है।</p>" : "<p>कनेक्शन की जाँच करके पेज को फिर से खोलें।</p>") +
          '<a class="btn" href="/gallery">फिर कोशिश करें</a>' +
          "</div>";
      });
  }

  /* ------------------------------------------------------------- donation */
  var upiCopyButton = document.querySelector("[data-copy-upi]");

  if (upiCopyButton) {
    var upiCopyStatus = upiCopyButton.closest(".donation-upi").querySelector(".donation-upi__status");

    var upiCopyFallback = function (text) {
      var field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      var copied = false;
      try {
        copied = document.execCommand("copy");
      } catch (error) {}
      document.body.removeChild(field);
      upiCopyButton.focus();
      return copied;
    };

    var upiCopySuccess = function () {
      if (upiCopyStatus) upiCopyStatus.textContent = "UPI ID कॉपी हो गई";
    };
    var upiCopyFailure = function () {
      if (upiCopyStatus) upiCopyStatus.textContent = "कॉपी नहीं हो सकी — कृपया UPI ID मैन्युअल कॉपी करें";
    };

    upiCopyButton.addEventListener("click", function () {
      var upiId = upiCopyButton.getAttribute("data-copy-upi");
      var useFallback = function () {
        if (upiCopyFallback(upiId)) upiCopySuccess();
        else upiCopyFailure();
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          navigator.clipboard.writeText(upiId).then(upiCopySuccess, useFallback);
        } catch (error) {
          useFallback();
        }
      } else {
        useFallback();
      }
    });
  }

  /* --------------------------------------------------------- service worker */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    });
  }
})();
