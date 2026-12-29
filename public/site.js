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

  /* ------------------------------------------------------- section history */
  var standalone = Boolean(
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true
  );
  var standaloneRootGuard = false;
  var nextFrame = window.requestAnimationFrame
    ? function (callback) { return window.requestAnimationFrame(callback); }
    : function (callback) { return window.setTimeout(callback, 16); };
  var historyScrollFrame = null;
  var lightboxPopHandler = null;

  var currentHistoryState = function (extra) {
    var state = {};
    var previous = window.history.state;
    if (previous && typeof previous === "object") {
      Object.keys(previous).forEach(function (key) { state[key] = previous[key]; });
    }
    state.manav = true;
    state.path = location.pathname;
    state.hash = location.hash;
    state.scrollY = Math.round(window.scrollY || window.pageYOffset || 0);
    if (extra) Object.keys(extra).forEach(function (key) { state[key] = extra[key]; });
    return state;
  };

  var saveHistory = function (extra) {
    if (!window.history || !window.history.replaceState) return;
    window.history.replaceState(currentHistoryState(extra), "", location.href);
  };

  var targetFromHash = function (hash) {
    if (!hash || hash.charAt(0) !== "#") return null;
    try {
      return document.getElementById(decodeURIComponent(hash.slice(1)));
    } catch (error) {
      return null;
    }
  };

  var restoreHistoryState = function (state) {
    if (!state || !state.manav) return;
    nextFrame(function () {
      var target = targetFromHash(state.hash);
      if (target) target.scrollIntoView();
      else window.scrollTo(0, state.scrollY || 0);
    });
  };

  if ("scrollRestoration" in window.history) window.history.scrollRestoration = "auto";
  if (window.history && window.history.replaceState) {
    if (standalone && window.history.state && window.history.state.rootGuard) {
      standaloneRootGuard = true;
      saveHistory();
    } else if (standalone && window.history.length <= 1 && (!window.history.state || !window.history.state.manav)) {
      /* Only a directly opened PWA needs a second entry; normal page history stays intact. */
      standaloneRootGuard = true;
      window.history.replaceState(currentHistoryState({ root: true, rootGuard: true }), "", location.href);
      window.history.pushState(currentHistoryState({ root: false, rootGuard: true }), "", location.href);
    } else {
      saveHistory();
    }
  }

  window.addEventListener("scroll", function () {
    if (historyScrollFrame !== null) return;
    historyScrollFrame = nextFrame(function () {
      historyScrollFrame = null;
      saveHistory();
    });
  }, false);
  window.addEventListener("pagehide", function () { saveHistory(); }, false);

  window.addEventListener("popstate", function (event) {
    if (lightboxPopHandler && lightboxPopHandler(event)) return;
    var state = event.state;
    if (state && state.manav) {
      restoreHistoryState(state);
      if (standaloneRootGuard && state.root) {
        window.history.pushState(currentHistoryState({ root: false, rootGuard: true }), "", location.href);
      }
      return;
    }
    if (standaloneRootGuard) window.history.pushState(currentHistoryState({ root: false, rootGuard: true }), "", location.href);
  }, false);

  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
    if (!link || event.defaultPrevented || link.target === "_blank" || link.hasAttribute("download")) return;
    if (typeof event.button === "number" && event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    var url;
    try { url = new URL(link.href, location.href); } catch (error) { return; }
    if (url.origin !== location.origin) return;
    saveHistory();
    if (url.pathname !== location.pathname || !url.hash) return;

    event.preventDefault();
    window.history.pushState(currentHistoryState({ hash: url.hash, scrollY: 0, root: false }), "", url.href);
    var target = targetFromHash(url.hash);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, false);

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
      if (lightboxHistoryActive && window.history && window.history.replaceState) {
        try {
          window.history.replaceState(currentHistoryState({ lightboxIndex: index }), "", location.href);
        } catch (_) { /* History is an enhancement; the lightbox still works without it. */ }
      }
    };

    var lightboxHistoryActive = false;

    var hide = function () {
      box.hidden = true;
      document.body.classList.remove("is-locked");
      picture.removeAttribute("src");
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    };

    var open = function (i, trigger, fromHistory) {
      lastFocus = trigger || lastFocus || null;
      if (!fromHistory) lightboxHistoryActive = false;
      show(i);
      box.hidden = false;
      document.body.classList.add("is-locked");
      box.querySelector(".close").focus();

      if (!fromHistory && window.history && window.history.pushState) {
        /* Keep a same-page entry so Back closes the lightbox before navigating away. */
        saveHistory({ lightbox: false, lightboxIndex: null });
        try {
          window.history.pushState(currentHistoryState({ lightbox: true, lightboxIndex: index }), "", location.href);
          lightboxHistoryActive = true;
        } catch (error) {
          lightboxHistoryActive = false;
        }
      } else if (fromHistory) {
        lightboxHistoryActive = true;
      }
    };

    var close = function () {
      var goBack = lightboxHistoryActive;
      lightboxHistoryActive = false;
      hide();
      if (goBack && window.history && window.history.back) window.history.back();
    };

    lightboxPopHandler = function (event) {
      var state = event.state;
      if (state && state.manav && state.lightbox && images.length) {
        var requested = Number(state.lightboxIndex);
        if (!Number.isInteger(requested) || requested < 0 || requested >= images.length) requested = 0;
        if (box.hidden) {
          var trigger = grid.querySelector('.shot[data-index="' + requested + '"]');
          open(requested, trigger, true);
        } else {
          lightboxHistoryActive = true;
          show(requested);
        }
        return true;
      }
      if (!box.hidden) {
        lightboxHistoryActive = false;
        hide();
      }
      return false;
    };

    box.querySelector(".close").addEventListener("click", close);
    box.querySelector(".prev").addEventListener("click", function () { show(index - 1); });
    box.querySelector(".next").addEventListener("click", function () { show(index + 1); });
    box.addEventListener("click", function (event) {
      if (event.target === box) close();
    });

    document.addEventListener("keydown", function (event) {
      if (box.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(index - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        show(index + 1);
      }
      if (event.key === "Tab") {
        var focusable = Array.prototype.slice.call(box.querySelectorAll("button:not([disabled])"));
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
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
