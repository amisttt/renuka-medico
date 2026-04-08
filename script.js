(function () {
  "use strict";

  /* ══════════════════════════════════════════════
     NAVBAR — scroll shadow + hamburger toggle
  ══════════════════════════════════════════════ */
  var navbar      = document.getElementById("navbar");
  var hamburger   = document.getElementById("hamburger");
  var mobileMenu  = document.getElementById("mobileMenu");
  var hamOpen     = hamburger.querySelector(".ham-open");
  var hamClose    = hamburger.querySelector(".ham-close");
  var menuOpen    = false;

  window.addEventListener("scroll", function () {
    navbar.classList.toggle("scrolled", window.scrollY > 10);
  }, { passive: true });

  function toggleMenu() {
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle("open", menuOpen);
    mobileMenu.setAttribute("aria-hidden", String(!menuOpen));
    hamburger.setAttribute("aria-expanded", String(menuOpen));
    hamOpen.style.display  = menuOpen ? "none" : "";
    hamClose.style.display = menuOpen ? ""     : "none";
  }

  hamburger.addEventListener("click", toggleMenu);

  /* Contact Us buttons → scroll to #order */
  function scrollToOrder() {
    var el = document.getElementById("order");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  document.getElementById("contactBtn").addEventListener("click", scrollToOrder);
  document.getElementById("mobileContactBtn").addEventListener("click", function () {
    scrollToOrder();
    if (menuOpen) toggleMenu();
  });


  /* ══════════════════════════════════════════════
     HERO CAROUSEL
  ══════════════════════════════════════════════ */
  var slides = [
    {
      gradient: "gradient-hero",
      tag: "LIMITED OFFER",
      heading: "Get Flat 22% Off",
      highlight: " on Medicines*",
      sub: "Order now and save more on all branded medicines.",
      cta: "Order Now",
      ctaHref: "https://wa.me/917700991918",
      image: "assets/hero.png",
      imageAlt: "Medicine products"
    },
    {
      gradient: "gradient-hero-teal",
      tag: "TRUSTED BRANDS",
      heading: "Top Health Brands",
      highlight: " at Your Doorstep",
      sub: "MuscleBlaze, Cetaphil, and more — delivered fast.",
      cta: "Explore Deals",
      ctaHref: "#deals",
      image: "assets/muscleblaze.jpg",
      imageAlt: "Health brands"
    },
    {
      gradient: "gradient-hero-blue",
      tag: "EXPRESS DELIVERY",
      heading: "Fast Delivery",
      highlight: " in Your City",
      sub: "Free* express delivery on orders. No waiting, no hassle.",
      cta: "Get in Touch",
      ctaHref: "#order",
      image: "assets/cetaphil.jpg",
      imageAlt: "Express delivery"
    }
  ];

  var activeSlide    = 0;
  var transitioning  = false;
  var autoTimer      = null;

  var heroSection   = document.getElementById("heroSection");
  var heroContent   = document.getElementById("heroContent");
  var heroTag       = document.getElementById("heroTag");
  var heroHeading   = document.getElementById("heroHeading");
  var heroHighlight = document.getElementById("heroHighlight");
  var heroSub       = document.getElementById("heroSub");
  var heroCta       = document.getElementById("heroCta");
  var heroImg       = document.getElementById("heroImg");
  var dots          = document.querySelectorAll(".dot");

  function applySlide(idx) {
    var s = slides[idx];
    /* gradient */
    heroSection.className = "hero " + s.gradient;
    /* text */
    heroTag.textContent       = s.tag;
    heroHeading.textContent   = s.heading;
    heroHighlight.textContent = s.highlight;
    heroSub.textContent       = s.sub;
    heroCta.textContent       = s.cta;
    heroCta.href              = s.ctaHref;
    /* image */
    heroImg.src     = s.image;
    heroImg.alt     = s.imageAlt;
    /* dots */
    dots.forEach(function (d, i) {
      d.classList.toggle("dot-active", i === idx);
      d.setAttribute("aria-selected", String(i === idx));
    });
  }

  function goTo(idx) {
    if (transitioning || idx === activeSlide) return;
    transitioning = true;
    heroContent.classList.add("fading");
    setTimeout(function () {
      activeSlide = idx;
      applySlide(idx);
      heroContent.classList.remove("fading");
      transitioning = false;
    }, 300);
  }

  function next() { goTo((activeSlide + 1) % slides.length); }
  function prev() { goTo((activeSlide - 1 + slides.length) % slides.length); }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, 4000);
  }
  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  document.getElementById("heroNext").addEventListener("click", function () { stopAuto(); next(); startAuto(); });
  document.getElementById("heroPrev").addEventListener("click", function () { stopAuto(); prev(); startAuto(); });

  dots.forEach(function (d) {
    d.addEventListener("click", function () {
      stopAuto();
      goTo(parseInt(d.dataset.slide, 10));
      startAuto();
    });
  });

  /* Touch / swipe support */
  var touchStartX = 0;
  heroSection.addEventListener("touchstart", function (e) {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  heroSection.addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) {
      stopAuto();
      if (dx < 0) next(); else prev();
      startAuto();
    }
  }, { passive: true });

  applySlide(0);
  startAuto();


  /* ══════════════════════════════════════════════
     SCROLL REVEAL (IntersectionObserver)
  ══════════════════════════════════════════════ */
  var revealEls = document.querySelectorAll(".section-reveal");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    /* fallback: reveal all */
    revealEls.forEach(function (el) { el.classList.add("revealed"); });
  }


  /* ══════════════════════════════════════════════
     ORDER FORM — validation + submit
  ══════════════════════════════════════════════ */
  var form       = document.getElementById("orderForm");
  var success    = document.getElementById("orderSuccess");
  var submitBtn  = document.getElementById("submitBtn");
  var submitLbl  = document.getElementById("submitLabel");
  var spinIcon   = document.getElementById("spinIcon");

  var fieldName  = document.getElementById("fieldName");
  var fieldPhone = document.getElementById("fieldPhone");
  var fieldMsg   = document.getElementById("fieldMsg");

  var errName    = document.getElementById("errName");
  var errPhone   = document.getElementById("errPhone");
  var errMsg     = document.getElementById("errMsg");

  function setError(input, errEl, msg) {
    errEl.textContent = msg;
    if (msg) {
      input.classList.add("error");
    } else {
      input.classList.remove("error");
    }
  }

  function validate() {
    var ok = true;
    var name  = fieldName.value.trim();
    var phone = fieldPhone.value.trim();
    var msg   = fieldMsg.value.trim();

    if (!name) {
      setError(fieldName, errName, "Name is required"); ok = false;
    } else {
      setError(fieldName, errName, "");
    }

    if (!phone) {
      setError(fieldPhone, errPhone, "Phone is required"); ok = false;
    } else if (!/^[0-9+\s\-]{7,15}$/.test(phone)) {
      setError(fieldPhone, errPhone, "Enter a valid phone number"); ok = false;
    } else {
      setError(fieldPhone, errPhone, "");
    }

    if (!msg) {
      setError(fieldMsg, errMsg, "Message is required"); ok = false;
    } else {
      setError(fieldMsg, errMsg, "");
    }

    return ok;
  }

  /* Clear errors on input */
  fieldName.addEventListener("input",  function () { if (errName.textContent)  setError(fieldName,  errName,  ""); });
  fieldPhone.addEventListener("input", function () { if (errPhone.textContent) setError(fieldPhone, errPhone, ""); });
  fieldMsg.addEventListener("input",   function () { if (errMsg.textContent)   setError(fieldMsg,   errMsg,   ""); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;

    /* Show loading */
    submitBtn.disabled    = true;
    spinIcon.style.display = "";
    submitLbl.textContent  = "Submitting...";

    /* Simulate async submit (1.2s) then show success */
    setTimeout(function () {
      form.style.display    = "none";
      success.style.display = "flex";
    }, 1200);
  });


  /* ══════════════════════════════════════════════
     FOOTER YEAR
  ══════════════════════════════════════════════ */
  var yearEl = document.getElementById("footerYear");
  if (yearEl) {
    yearEl.textContent = "Copyright " + new Date().getFullYear() + " Renuka Medico";
  }

})();
