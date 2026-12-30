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

  var SERVICE_ALIASES = {
    snow: "snow",
    mowing: "mowing",
    mow: "mowing",
    landscaping: "landscaping",
    landscape: "landscaping",
    cleanup: "cleanup_spring",
    cleanup_spring: "cleanup_spring",
    spring: "cleanup_spring",
    cleanup_fall: "cleanup_fall",
    fall: "cleanup_fall",
    aeration: "aeration",
    overseeding: "overseeding",
    trimming: "trimming",
    fertilization: "fertilization",
    commercial: "commercial",
    mulch_rock: "mulch_rock",
    sod: "sod"
  };

  document.addEventListener("DOMContentLoaded", function () {
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());

    if (/thank-you\.html$/i.test(window.location.pathname)) {
      try {
        if (sessionStorage.getItem("kslr_lead") === "1") {
          track("generate_lead");
          sessionStorage.removeItem("kslr_lead");
        }
      } catch (_) {}
    }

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

    var galleryGrid = document.getElementById("galleryGrid");
    var galleryMore = document.getElementById("galleryMore");
    if (galleryGrid && galleryMore) {
      galleryMore.addEventListener("click", function () {
        var expanded = galleryGrid.classList.toggle("is-expanded");
        galleryMore.textContent = expanded ? "Show Fewer Photos" : "Show More Photos";
        galleryMore.setAttribute("aria-expanded", expanded ? "true" : "false");
      });
    }

    var form = document.getElementById("contactForm");
    if (form) {
      var msg = document.getElementById("formMsg");
      var other = document.getElementById("service_other");
      var otherWrap = document.getElementById("otherWrap");
      var servicesError = document.getElementById("servicesError");
      var submittedOk = false;
      other &&
        other.addEventListener("change", function () {
          otherWrap.classList.toggle("hidden", !other.checked);
        });
      function hasAnyServiceSelected() {
        return !!form.querySelector('input[name="services"]:checked');
      }
      function applyQueryPrefill() {
        var params = new URLSearchParams(window.location.search);
        var service = (params.get("service") || "").toLowerCase();
        var mapped = SERVICE_ALIASES[service];
        if (mapped) {
          var box = form.querySelector('input[name="services"][value="' + mapped + '"]');
          if (box) box.checked = true;
        }
        var town = (params.get("town") || "").toLowerCase();
        var townField = form.querySelector('[name="town"]');
        if (town && townField) {
          var options = Array.prototype.slice.call(townField.options || []);
          var match = options.find(function (opt) {
            return opt.value.toLowerCase() === town || opt.textContent.toLowerCase().indexOf(town) !== -1;
          });
          if (match) townField.value = match.value;
        }
        if (service === "commercial") {
          var commercialType = form.querySelector('input[name="property_type"][value="Commercial / HOA"]');
          if (commercialType) commercialType.checked = true;
        }
      }
      applyQueryPrefill();

      function showFormError(text, field) {
        msg.textContent = text;
        msg.style.color = "#b91c1c";
        if (field) field.focus();
        msg.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      form.querySelectorAll("input, textarea, select").forEach(function (field) {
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
        if (submittedOk) return;
        var name = form.querySelector('input[name="name"]');
        if (!name.value.trim()) {
          showFormError("Please enter your full name.", name);
          return;
        }
        var email = form.querySelector('input[name="email"]');
        var phone = form.querySelector('input[name="phone"]');
        var emailVal = (email.value || "").trim();
        var phoneVal = (phone.value || "").trim();
        if (!emailVal && !phoneVal) {
          showFormError("Please enter a phone number or an email so we can reach you.", phone);
          return;
        }
        if (emailVal && !email.checkValidity()) {
          showFormError("Please enter a valid email, or leave email blank and use a phone number.", email);
          return;
        }
        var address = form.querySelector('input[name="address"]');
        if (!address.value.trim()) {
          showFormError("Please enter the property address.", address);
          return;
        }
        var propertyType = form.querySelector('input[name="property_type"]:checked');
        if (!propertyType) {
          showFormError("Please choose Residential or Commercial / HOA.", form.querySelector('input[name="property_type"]'));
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
        var submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;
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
            submittedOk = true;
            try { sessionStorage.setItem("kslr_lead", "1"); } catch (_) {}
            window.location.href = "https://kslawnranger.com/thank-you.html";
            return;
          }
          try { sessionStorage.setItem("kslr_lead", "1"); } catch (_) {}
          form.submit();
        } catch (_) {
          try { sessionStorage.setItem("kslr_lead", "1"); } catch (_) {}
          form.submit();
        }
      });
    }
  });
})();
