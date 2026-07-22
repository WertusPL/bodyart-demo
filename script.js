/* ==========================================================================
   BODYART BIAŁYSTOK — script.js
   ========================================================================== */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------
     Nawigacja — przewijanie bez zmiany URL
     ------------------------------------------------------------------ */

  var navbar = document.getElementById("navbar");
  var NAV_OFFSET = 76;

  function scrollToSection(name) {
    var target = document.querySelector('[data-section="' + name + '"]');
    if (!target) return;

    var top = target.getBoundingClientRect().top + window.pageYOffset - NAV_OFFSET + 1;
    if (name === "hero") top = 0;

    window.scrollTo({
      top: top,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
  }

  document.querySelectorAll("[data-goto]").forEach(function (el) {
    el.addEventListener("click", function () {
      closeMobileMenu();
      scrollToSection(el.getAttribute("data-goto"));
    });
  });

  /* ------------------------------------------------------------------
     Navbar — tło po scrollu
     ------------------------------------------------------------------ */

  var scrollTicking = false;

  function onScroll() {
    navbar.classList.toggle("is-scrolled", window.pageYOffset > 24);
    scrollTicking = false;
  }

  window.addEventListener("scroll", function () {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  onScroll();

  /* ------------------------------------------------------------------
     Menu mobilne
     ------------------------------------------------------------------ */

  var hamburger = document.getElementById("hamburger");
  var mobileMenu = document.getElementById("mobileMenu");

  function openMobileMenu() {
    mobileMenu.classList.add("is-open");
    hamburger.classList.add("is-open");
    hamburger.setAttribute("aria-expanded", "true");
    hamburger.setAttribute("aria-label", "Zamknij menu");
    mobileMenu.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }

  function closeMobileMenu() {
    if (!mobileMenu.classList.contains("is-open")) return;
    mobileMenu.classList.remove("is-open");
    hamburger.classList.remove("is-open");
    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-label", "Otwórz menu");
    mobileMenu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  hamburger.addEventListener("click", function () {
    if (mobileMenu.classList.contains("is-open")) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  /* ------------------------------------------------------------------
     Galeria — filtry
     ------------------------------------------------------------------ */

  var filterButtons = document.querySelectorAll(".filter-btn");
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll(".masonry-item"));

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterButtons.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");

      var filter = btn.getAttribute("data-filter");

      galleryItems.forEach(function (item) {
        var match = filter === "all" || item.getAttribute("data-category") === filter;
        item.classList.toggle("is-hidden", !match);
      });
    });
  });

  /* ------------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------------ */

  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCounter = document.getElementById("lightboxCounter");
  var lightboxStage = document.getElementById("lightboxStage");
  var btnClose = document.getElementById("lightboxClose");
  var btnPrev = document.getElementById("lightboxPrev");
  var btnNext = document.getElementById("lightboxNext");

  var visibleItems = [];
  var currentIndex = 0;
  var lastFocused = null;

  function getVisibleItems() {
    return galleryItems.filter(function (item) {
      return !item.classList.contains("is-hidden");
    });
  }

  function renderLightbox() {
    var item = visibleItems[currentIndex];
    if (!item) return;
    var img = item.querySelector("img");
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCounter.textContent = (currentIndex + 1) + " / " + visibleItems.length;
  }

  function openLightbox(item) {
    visibleItems = getVisibleItems();
    currentIndex = visibleItems.indexOf(item);
    if (currentIndex < 0) currentIndex = 0;

    lastFocused = document.activeElement;
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    btnClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  function showPrev() {
    currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
    renderLightbox();
  }

  function showNext() {
    currentIndex = (currentIndex + 1) % visibleItems.length;
    renderLightbox();
  }

  galleryItems.forEach(function (item) {
    item.addEventListener("click", function () {
      openLightbox(item);
    });
  });

  btnClose.addEventListener("click", closeLightbox);
  btnPrev.addEventListener("click", showPrev);
  btnNext.addEventListener("click", showNext);

  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (mobileMenu.classList.contains("is-open") && e.key === "Escape") {
      closeMobileMenu();
      return;
    }
    if (!lightbox.classList.contains("is-open")) return;

    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showPrev();
    if (e.key === "ArrowRight") showNext();
  });

  /* Swipe na urządzeniach dotykowych */

  var touchStartX = 0;
  var touchStartY = 0;

  lightboxStage.addEventListener("touchstart", function (e) {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  lightboxStage.addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - touchStartX;
    var dy = e.changedTouches[0].clientY - touchStartY;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) {
        showPrev();
      } else {
        showNext();
      }
    }
  }, { passive: true });

  /* ------------------------------------------------------------------
     Reveal przy scrollowaniu — IntersectionObserver
     ------------------------------------------------------------------ */

  var revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    });

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     Rok w stopce
     ------------------------------------------------------------------ */

  document.getElementById("year").textContent = new Date().getFullYear();

})();
