(function () {
  function track(name) {
    if (typeof window.gtag === "function") {
      window.gtag("event", name);
    }
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest("a[href]");
    if (!link) return;
    var href = (link.getAttribute("href") || "").toLowerCase();
    if (href.indexOf("tel:") === 0) track("phone_call_click");
    if (href.indexOf("sms:") === 0) track("text_message_click");
  });

  document.addEventListener("DOMContentLoaded", function () {
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());

    var backBtn = document.getElementById("backToTop");
    function onScrollUI() {
      var y = window.scrollY || document.documentElement.scrollTop;
      if (backBtn) backBtn.classList.toggle("show", y > 300);
    }
    window.addEventListener("scroll", onScrollUI, { passive: true });
    onScrollUI();
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    var menuBtn = document.getElementById("mobileMenuBtn");
    var menu = document.getElementById("mobileMenu");
    if (menuBtn && menu) {
      function openMenu() {
        menu.classList.add("open");
        menuBtn.setAttribute("aria-expanded", "true");
        document.documentElement.style.overflow = "hidden";
      }
      function closeMenu() {
        menu.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        document.documentElement.style.overflow = "";
      }
      menuBtn.addEventListener("click", function () {
        if (menu.classList.contains("open")) closeMenu();
        else openMenu();
      });
      menu.querySelector("[data-dismiss]") &&
        menu.querySelector("[data-dismiss]").addEventListener("click", closeMenu);
      menu.querySelectorAll("[data-link]").forEach(function (a) {
        a.addEventListener("click", closeMenu);
      });
      menu.addEventListener("click", function (e) {
        if (e.target === menu) closeMenu();
      });
      window.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeMenu();
      });
    }

    document.querySelectorAll("[data-ba]").forEach(function (el) {
      var resize = el.querySelector(".ba-resize");
      var handle = el.querySelector(".ba-handle");
      if (!resize || !handle) return;
      function setX(clientX) {
        var rect = el.getBoundingClientRect();
        var x = Math.max(0, Math.min(clientX - rect.left, rect.width));
        var pct = (x / rect.width) * 100;
        resize.style.width = pct + "%";
        handle.style.left = pct + "%";
      }
      function start(e) {
        e.preventDefault();
        function move(ev) {
          setX(ev.touches ? ev.touches[0].clientX : ev.clientX);
        }
        function up() {
          window.removeEventListener("mousemove", move);
          window.removeEventListener("touchmove", move);
          window.removeEventListener("mouseup", up);
          window.removeEventListener("touchend", up);
        }
        window.addEventListener("mousemove", move);
        window.addEventListener("touchmove", move, { passive: false });
        window.addEventListener("mouseup", up);
        window.addEventListener("touchend", up);
      }
      handle.addEventListener("mousedown", start);
      handle.addEventListener("touchstart", start, { passive: false });
    });

    var lbx = document.getElementById("lbx");
    var lbxImg = document.getElementById("lbx-img");
    if (lbx && lbxImg) {
      function openLbx(src, alt) {
        lbxImg.src = src;
        lbxImg.alt = alt || "Project photo";
        lbx.classList.add("show");
        document.documentElement.style.overflow = "hidden";
      }
      function closeLbx() {
        lbx.classList.remove("show");
        lbxImg.removeAttribute("src");
        document.documentElement.style.overflow = "";
      }
      document.querySelectorAll("#galleryGrid img").forEach(function (img) {
        img.addEventListener("click", function () {
          openLbx(img.src, img.alt);
        });
      });
      var closeBtn = lbx.querySelector(".close");
      if (closeBtn) closeBtn.addEventListener("click", closeLbx);
      lbx.addEventListener("click", function (e) {
        if (e.target === lbx) closeLbx();
      });
      window.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeLbx();
      });
    }

    var form = document.getElementById("contactForm");
    if (form) {
      var msg = document.getElementById("formMsg");
      var other = document.getElementById("service_other");
      var otherWrap = document.getElementById("otherWrap");
      var servicesError = document.getElementById("servicesError");
      other &&
        other.addEventListener("change", function () {
          otherWrap.classList.toggle("hidden", !other.checked);
        });
      function hasAnyServiceSelected() {
        return !!form.querySelector('input[name="services"]:checked');
      }
      var snowService = form.querySelector('input[name="services"][value="snow"]');
      if (new URLSearchParams(window.location.search).get("service") === "snow" && snowService) {
        snowService.checked = true;
      }
      function showFormError(text, field) {
        msg.textContent = text;
        msg.style.color = "#b91c1c";
        if (field) field.focus();
        msg.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      form.querySelectorAll("input, textarea").forEach(function (field) {
        field.addEventListener("input", function () {
          if (msg.textContent) msg.textContent = "";
        });
        field.addEventListener("change", function () {
          if (field.name === "services" && hasAnyServiceSelected()) {
            servicesError.classList.add("hidden");
          }
        });
      });
      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        var name = form.querySelector('input[name="name"]');
        if (!name.value.trim()) {
          showFormError("Please enter your full name.", name);
          return;
        }
        var email = form.querySelector('input[name="email"]');
        if (!email.checkValidity()) {
          showFormError("Please enter a valid email.", email);
          return;
        }
        var address = form.querySelector('input[name="address"]');
        if (!address.value.trim()) {
          showFormError("Please enter the property address.", address);
          return;
        }
        if (!hasAnyServiceSelected()) {
          msg.textContent = "";
          servicesError.classList.remove("hidden");
          servicesError.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        servicesError.classList.add("hidden");
        msg.textContent = "Sending…";
        msg.style.color = "#5d534f";
        var endpoint = form.getAttribute("action") || "https://formspree.io/f/mrblvwde";
        try {
          var res = await fetch(endpoint, {
            method: "POST",
            mode: "cors",
            headers: { Accept: "application/json" },
            body: new FormData(form),
          });
          var ok = res.ok;
          try {
            var js = await res.clone().json();
            if (js && (js.ok === true || js.success === true)) ok = true;
          } catch (_) {}
          if (ok) {
            window.location.href = form.querySelector('input[name="_redirect"]').value || "/thank-you.html";
            return;
          }
          form.submit();
        } catch (_) {
          form.submit();
        }
      });
    }

    var tabs = Array.prototype.slice.call(document.querySelectorAll(".reviews-tab"));
    if (tabs.length) {
      var panels = {
        google: document.getElementById("panel-google"),
        facebook: document.getElementById("panel-facebook"),
      };
      var grid = document.getElementById("fbReviewGrid");
      var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll(".fb-review-card")) : [];

      function refreshClamps() {
        cards.forEach(function (card) {
          var quote = card.querySelector(".fb-quote");
          var btn = card.querySelector(".fb-more");
          if (!quote || !btn) return;
          if (card.classList.contains("is-expanded")) {
            btn.hidden = false;
            btn.textContent = "Show less";
            return;
          }
          btn.textContent = "Read full review";
          btn.hidden = quote.scrollHeight <= quote.clientHeight + 2;
        });
      }

      function activateTab(platform) {
        tabs.forEach(function (tab) {
          var selected = tab.dataset.platform === platform;
          tab.setAttribute("aria-selected", selected ? "true" : "false");
          tab.tabIndex = selected ? 0 : -1;
        });
        Object.keys(panels).forEach(function (key) {
          var panel = panels[key];
          if (!panel) return;
          var active = key === platform;
          panel.classList.toggle("is-active", active);
          panel.setAttribute("aria-hidden", active ? "false" : "true");
        });
        if (platform === "facebook") requestAnimationFrame(refreshClamps);
        else requestAnimationFrame(function () { window.dispatchEvent(new Event("resize")); });
      }

      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          activateTab(tab.dataset.platform);
        });
      });
      cards.forEach(function (card) {
        var btn = card.querySelector(".fb-more");
        btn &&
          btn.addEventListener("click", function () {
            card.classList.toggle("is-expanded");
            refreshClamps();
          });
      });
      window.addEventListener("resize", refreshClamps);
      var prev = document.getElementById("fbPrev");
      var next = document.getElementById("fbNext");
      function scrollByCard(dir) {
        var card = grid && grid.querySelector(".fb-review-card");
        var amount = card ? card.getBoundingClientRect().width + 16 : 300;
        grid && grid.scrollBy({ left: dir * amount, behavior: "smooth" });
      }
      prev && prev.addEventListener("click", function () { scrollByCard(-1); });
      next && next.addEventListener("click", function () { scrollByCard(1); });
    }
  });
})();
