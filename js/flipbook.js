/* ==========================================================================
   MICHELS DIGITAL MENU FLIPBOOK — ENGINE
   --------------------------------------------------------------------------
   This is part of the PROTECTED MASTER TEMPLATE.
   It contains NO menu content itself — everything it displays comes from
   menu-content.js (title, pages, PDF link, contact details, colours).

   You should not need to edit this file to launch a new menu. If Tanya
   needs a new menu, edit menu-content.js in that project's folder instead.

   TWO-PAGE SPREADS: on screens wider than 900px the book shows two pages
   side by side, like an open book — the cover and the very last page are
   always shown alone, and everything in between pairs up (2+3, 4+5, ...).
   On screens 900px and narrower it automatically falls back to one page
   at a time, since two portrait pages side by side would be too small to
   read on a phone. The 900px breakpoint here must match the one in
   style.css (search for "900px" in both files if it ever needs changing).
   ========================================================================== */

(function () {
  "use strict";

  // menu-content.js must define window.MENU_CONTENT before this file runs.
  const DATA = window.MENU_CONTENT;

  const els = {
    stage: document.getElementById("mf-stage"),
    loading: document.getElementById("mf-loading"),
    error: document.getElementById("mf-error"),
    errorMessage: document.getElementById("mf-error-message"),
    retryBtn: document.getElementById("mf-retry-btn"),
    bookWrap: document.getElementById("mf-book-wrap"),
    book: document.getElementById("mf-book"),
    spreadCurrentA: document.getElementById("page-current-a"),
    spreadCurrentB: document.getElementById("page-current-b"),
    spreadFlipping: document.getElementById("spread-flipping"),
    spreadFlippingA: document.getElementById("page-flipping-a"),
    spreadFlippingB: document.getElementById("page-flipping-b"),
    btnPrev: document.getElementById("btn-prev"),
    btnNext: document.getElementById("btn-next"),
    tapPrev: document.getElementById("tapzone-prev"),
    tapNext: document.getElementById("tapzone-next"),
    pageJumpInput: document.getElementById("page-jump-input"),
    pageTotal: document.getElementById("page-total"),
    btnThumbnails: document.getElementById("btn-thumbnails"),
    drawer: document.getElementById("thumb-drawer"),
    thumbGrid: document.getElementById("thumb-grid"),
    btnCloseThumbs: document.getElementById("btn-close-thumbs"),
    btnZoom: document.getElementById("btn-zoom"),
    zoomModal: document.getElementById("zoom-modal"),
    zoomContent: document.getElementById("zoom-content"),
    zoomImage: document.getElementById("zoom-image"),
    zoomImageB: document.getElementById("zoom-image-b"),
    zoomViewport: document.getElementById("zoom-viewport"),
    btnCloseZoom: document.getElementById("btn-close-zoom"),
    btnZoomIn: document.getElementById("btn-zoom-in"),
    btnZoomOut: document.getElementById("btn-zoom-out"),
    btnZoomReset: document.getElementById("btn-zoom-reset"),
    btnFullscreen: document.getElementById("btn-fullscreen"),
    btnDownload: document.getElementById("btn-download"),
    btnShare: document.getElementById("btn-share"),
    btnEnquiry: document.getElementById("btn-enquiry"),
    headerLogo: document.getElementById("header-logo"),
    menuTitle: document.getElementById("menu-title"),
    menuSubtitle: document.getElementById("menu-subtitle"),
    statusBadge: document.getElementById("status-badge"),
    contactPhone: document.getElementById("contact-phone"),
    contactPhoneLabel: document.getElementById("contact-phone-label"),
    contactEmail: document.getElementById("contact-email"),
    contactEmailLabel: document.getElementById("contact-email-label"),
    contactWebsite: document.getElementById("contact-website"),
    contactWebsiteLabel: document.getElementById("contact-website-label"),
    announcer: document.getElementById("sr-announcer"),
  };

  const mqWide = window.matchMedia("(min-width: 901px)"); // keep in sync with style.css 900px breakpoint

  let spreads = [];          // array of page-index arrays, e.g. [[0],[1,2],[3,4],...,[17]]
  let currentSpreadIndex = 0;
  let isFlipping = false;
  let zoomLevel = 1;
  let panX = 0, panY = 0;
  let isPanning = false, panStartX = 0, panStartY = 0;

  // -------------------------------------------------------------------
  // VALIDATION + SETUP
  // -------------------------------------------------------------------
  function init() {
    if (!DATA || !Array.isArray(DATA.pages) || DATA.pages.length === 0) {
      showError("This menu has no pages configured yet. Check menu-content.js.");
      return;
    }

    applyBranding();
    applyContactDetails();
    buildThumbnails();
    els.pageTotal.textContent = DATA.pages.length;
    els.pageJumpInput.max = DATA.pages.length;

    buildSpreads();

    preloadImage(DATA.pages[0].image)
      .then(() => {
        renderSpread(0, { announce: false });
        els.loading.hidden = true;
        els.bookWrap.hidden = false;
        // Preload the next spread quietly so the first flip feels instant
        const nextSpread = spreads[1];
        if (nextSpread) nextSpread.forEach((i) => preloadImage(DATA.pages[i].image));
      })
      .catch(() => showError("The first page image could not be loaded. Check your internet connection and try again."));

    bindEvents();
    setCssHeightVars();
    window.addEventListener("resize", setCssHeightVars);
    mqWide.addEventListener("change", handleModeChange);
  }

  function setCssHeightVars() {
    document.documentElement.style.setProperty("--mf-header-h", document.querySelector(".mf-header").offsetHeight + "px");
    document.documentElement.style.setProperty("--mf-toolbar-h", document.querySelector(".mf-toolbar").offsetHeight + "px");
    document.documentElement.style.setProperty("--mf-contact-h", document.querySelector(".mf-contact-strip").offsetHeight + "px");
  }

  function showError(message) {
    els.loading.hidden = true;
    els.bookWrap.hidden = true;
    els.error.hidden = false;
    els.errorMessage.textContent = message;
    announce(message);
  }

  function announce(msg) {
    els.announcer.textContent = msg;
  }

  function preloadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = () => reject(src);
      img.src = src;
    });
  }

  // -------------------------------------------------------------------
  // SPREAD PAIRING
  // -------------------------------------------------------------------
  // Builds the list of "spreads" (one or two page indices shown together).
  // The cover (first page) and the very last page are always shown alone,
  // like the front/back cover of a real book; everything in between pairs
  // up left-right. On narrow screens every page is its own spread.
  //
  // A page can opt out of pairing by setting `spreadAlone: true` in
  // menu-content.js — it will show by itself and reset which side (left
  // or right) every following page falls on. This is how a full-page
  // photo gets forced onto the right-hand page instead of wherever it
  // would otherwise have landed.
  function buildSpreads() {
    const n = DATA.pages.length;
    spreads = [];
    if (n === 0) return;

    if (!mqWide.matches) {
      for (let i = 0; i < n; i++) spreads.push([i]);
      return;
    }

    let i = 0;
    while (i < n) {
      const isFirstOrLast = i === 0 || i === n - 1;
      const forcedAlone = !!DATA.pages[i].spreadAlone;
      const nextForcedAlone = i + 1 < n && !!DATA.pages[i + 1].spreadAlone;

      if (isFirstOrLast || forcedAlone || i + 1 >= n || nextForcedAlone) {
        spreads.push([i]);
        i += 1;
      } else {
        spreads.push([i, i + 1]);
        i += 2;
      }
    }
  }

  function spreadIndexForPage(pageIndex) {
    for (let s = 0; s < spreads.length; s++) {
      if (spreads[s].indexOf(pageIndex) !== -1) return s;
    }
    return 0;
  }

  function handleModeChange() {
    const anchorPage = spreads[currentSpreadIndex] ? spreads[currentSpreadIndex][0] : 0;
    buildSpreads();
    currentSpreadIndex = spreadIndexForPage(anchorPage);
    renderSpread(currentSpreadIndex, { announce: false });
  }

  // -------------------------------------------------------------------
  // BRANDING / CONTENT FROM menu-content.js
  // -------------------------------------------------------------------
  function applyBranding() {
    const meta = DATA.meta || {};
    document.title = meta.title || "Michels Digital Menu";
    els.menuTitle.textContent = meta.title || "Michels Menu";
    els.menuSubtitle.textContent = meta.subtitle || "";
    if (meta.logo) {
      els.headerLogo.src = meta.logo;
      els.headerLogo.alt = "Michels Catering & Events logo";
    }

    if (meta.status) {
      const label = meta.status.charAt(0).toUpperCase() + meta.status.slice(1);
      els.statusBadge.textContent = label;
      els.statusBadge.hidden = false;
      els.statusBadge.className = "mf-header__status mf-header__status--" + meta.status.toLowerCase();
    }

    if (meta.brandColorPrimary) {
      document.documentElement.style.setProperty("--michels-navy", meta.brandColorPrimary);
    }
    if (meta.brandColorPrimaryDark) {
      document.documentElement.style.setProperty("--michels-navy-dark", meta.brandColorPrimaryDark);
    }
    if (meta.brandColorAccent) {
      document.documentElement.style.setProperty("--michels-gold", meta.brandColorAccent);
    }

    if (DATA.pdf) {
      els.btnDownload.href = DATA.pdf;
      const fileName = (meta.shortTitle || "Michels-Menu").replace(/\s+/g, "-") + ".pdf";
      els.btnDownload.setAttribute("download", fileName);
    } else {
      els.btnDownload.hidden = true;
    }
  }

  function applyContactDetails() {
    const c = DATA.contact || {};

    if (c.phone && !/placeholder/i.test(c.phone)) {
      els.contactPhone.href = "tel:" + c.phone.replace(/[^\d+]/g, "");
      els.contactPhoneLabel.textContent = c.phone;
    } else {
      els.contactPhone.hidden = true;
    }

    if (c.email && !/placeholder/i.test(c.email)) {
      els.contactEmail.href = "mailto:" + c.email;
      els.contactEmailLabel.textContent = c.email;
    } else {
      els.contactEmail.hidden = true;
    }

    if (c.website) {
      els.contactWebsite.href = c.website;
      els.contactWebsiteLabel.textContent = "Visit our website";
    } else {
      els.contactWebsite.hidden = true;
    }

    const emailIsReal = c.email && !/placeholder/i.test(c.email);
    if (c.enquiryUrl) {
      els.btnEnquiry.href = c.enquiryUrl;
      els.btnEnquiry.textContent = c.enquiryLabel || "Enquire Now";
    } else if (emailIsReal) {
      els.btnEnquiry.href = "mailto:" + c.email + "?subject=" + encodeURIComponent((DATA.meta && DATA.meta.title) || "Menu Enquiry");
      els.btnEnquiry.textContent = c.enquiryLabel || "Enquire Now";
    } else if (c.website) {
      // No real email or enquiry link yet — send people to the website
      // rather than create a broken mailto: link to placeholder text.
      els.btnEnquiry.href = c.website;
      els.btnEnquiry.textContent = c.enquiryLabel || "Enquire Now";
    } else {
      els.btnEnquiry.hidden = true;
    }
  }

  // -------------------------------------------------------------------
  // PAGE RENDERING + FLIP ANIMATION
  // -------------------------------------------------------------------
  function setSpreadImages(imgA, imgB, indices) {
    const p1 = DATA.pages[indices[0]];
    imgA.src = p1.image;
    imgA.alt = p1.alt || ("Menu page " + (indices[0] + 1));
    imgA.hidden = false;

    if (indices.length === 2) {
      const p2 = DATA.pages[indices[1]];
      imgB.src = p2.image;
      imgB.alt = p2.alt || ("Menu page " + (indices[1] + 1));
      imgB.hidden = false;
    } else {
      imgB.hidden = true;
      imgB.removeAttribute("src");
    }
  }

  function updateBookAspect(pageCount) {
    els.book.classList.toggle("mf-book--double", pageCount === 2);
  }

  function spreadAnnouncement(indices) {
    if (indices.length === 1) {
      const p = DATA.pages[indices[0]];
      return "Page " + (indices[0] + 1) + " of " + DATA.pages.length + (p.alt ? ": " + p.alt : "");
    }
    return "Pages " + (indices[0] + 1) + " and " + (indices[1] + 1) + " of " + DATA.pages.length;
  }

  function renderSpread(spreadIndex, opts) {
    opts = opts || {};
    const indices = spreads[spreadIndex];
    setSpreadImages(els.spreadCurrentA, els.spreadCurrentB, indices);
    updateBookAspect(indices.length);
    els.pageJumpInput.value = indices[0] + 1;
    updateArrowState();
    updateThumbActive();
    if (opts.announce !== false) {
      announce(spreadAnnouncement(indices));
    }
    // Warm the cache for neighbouring spreads so flips feel instant
    const nextSpread = spreads[spreadIndex + 1];
    const prevSpread = spreads[spreadIndex - 1];
    if (nextSpread) nextSpread.forEach((i) => preloadImage(DATA.pages[i].image));
    if (prevSpread) prevSpread.forEach((i) => preloadImage(DATA.pages[i].image));
  }

  function goToSpread(newIndex, direction) {
    if (isFlipping) return;
    if (newIndex < 0 || newIndex >= spreads.length) return;

    const currentIndices = spreads[currentSpreadIndex];
    const nextIndices = spreads[newIndex];
    isFlipping = true;

    // The flipping layer shows whichever spread is being covered by the
    // turn: the spread we're leaving when going forward, the spread we're
    // revealing when going backward.
    if (direction === "next") {
      setSpreadImages(els.spreadFlippingA, els.spreadFlippingB, currentIndices);
    } else {
      setSpreadImages(els.spreadFlippingA, els.spreadFlippingB, nextIndices);
    }
    updateBookAspect(nextIndices.length);

    els.spreadFlipping.classList.remove("is-flipping-next", "is-flipping-prev");
    // Force reflow so the animation restarts cleanly every time
    void els.spreadFlipping.offsetWidth;
    els.spreadFlipping.classList.add(direction === "next" ? "is-flipping-next" : "is-flipping-prev");

    const finish = () => {
      els.spreadFlipping.classList.remove("is-flipping-next", "is-flipping-prev");
      currentSpreadIndex = newIndex;
      renderSpread(currentSpreadIndex);
      isFlipping = false;
      els.spreadFlipping.removeEventListener("animationend", finish);
    };
    els.spreadFlipping.addEventListener("animationend", finish);
  }

  function nextPage() { goToSpread(currentSpreadIndex + 1, "next"); }
  function prevPage() { goToSpread(currentSpreadIndex - 1, "prev"); }

  function updateArrowState() {
    els.btnPrev.disabled = currentSpreadIndex === 0;
    els.btnNext.disabled = currentSpreadIndex === spreads.length - 1;
    els.tapPrev.disabled = els.btnPrev.disabled;
    els.tapNext.disabled = els.btnNext.disabled;
  }

  // -------------------------------------------------------------------
  // THUMBNAILS
  // -------------------------------------------------------------------
  function buildThumbnails() {
    els.thumbGrid.innerHTML = "";
    DATA.pages.forEach((page, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mf-thumb";
      btn.setAttribute("data-index", i);
      btn.setAttribute("aria-label", "Go to page " + (i + 1) + (page.alt ? ": " + page.alt : ""));
      btn.innerHTML =
        '<img src="' + page.image + '" alt="" loading="lazy">' +
        '<span class="mf-thumb__num">' + (i + 1) + "</span>";
      btn.addEventListener("click", () => {
        const targetSpread = spreadIndexForPage(i);
        if (targetSpread !== currentSpreadIndex) {
          goToSpread(targetSpread, targetSpread > currentSpreadIndex ? "next" : "prev");
        }
        closeThumbnails();
      });
      els.thumbGrid.appendChild(btn);
    });
  }

  function updateThumbActive() {
    const current = spreads[currentSpreadIndex] || [];
    els.thumbGrid.querySelectorAll(".mf-thumb").forEach((el, i) => {
      el.classList.toggle("is-current", current.indexOf(i) !== -1);
    });
  }

  function openThumbnails() {
    els.drawer.hidden = false;
    els.btnThumbnails.setAttribute("aria-expanded", "true");
  }
  function closeThumbnails() {
    els.drawer.hidden = true;
    els.btnThumbnails.setAttribute("aria-expanded", "false");
  }

  // -------------------------------------------------------------------
  // ZOOM MODAL
  // -------------------------------------------------------------------
  function openZoom() {
    const indices = spreads[currentSpreadIndex];
    setSpreadImages(els.zoomImage, els.zoomImageB, indices);
    els.zoomContent.classList.toggle("mf-zoom-modal__content--double", indices.length === 2);
    zoomLevel = 1; panX = 0; panY = 0;
    applyZoomTransform();
    els.zoomModal.hidden = false;
  }
  function closeZoom() { els.zoomModal.hidden = true; }
  function applyZoomTransform() {
    els.zoomContent.style.transform = "translate(" + panX + "px," + panY + "px) scale(" + zoomLevel + ")";
  }
  function zoomIn() { zoomLevel = Math.min(zoomLevel + 0.4, 4); applyZoomTransform(); }
  function zoomOut() { zoomLevel = Math.max(zoomLevel - 0.4, 1); if (zoomLevel === 1) { panX = 0; panY = 0; } applyZoomTransform(); }
  function zoomReset() { zoomLevel = 1; panX = 0; panY = 0; applyZoomTransform(); }

  // -------------------------------------------------------------------
  // FULLSCREEN
  // -------------------------------------------------------------------
  function toggleFullscreen() {
    const stageWrap = document.body;
    if (!document.fullscreenElement) {
      (stageWrap.requestFullscreen || stageWrap.webkitRequestFullscreen || function(){}).call(stageWrap);
    } else {
      (document.exitFullscreen || document.webkitExitFullscreen || function(){}).call(document);
    }
  }

  // -------------------------------------------------------------------
  // SHARE
  // -------------------------------------------------------------------
  async function shareMenu() {
    const shareData = {
      title: (DATA.meta && DATA.meta.title) || "Michels Menu",
      text: "Take a look at this menu from Michels Catering & Events.",
      url: window.location.href,
    };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch (e) { /* user cancelled — no error needed */ }
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareData.url);
        announce("Link copied to clipboard.");
        flashToolbarMessage("Link copied!");
      } catch (e) {
        announce("Could not copy the link automatically. Please copy it from the address bar.");
      }
    } else {
      window.prompt("Copy this link to share:", shareData.url);
    }
  }

  function flashToolbarMessage(msg) {
    const original = els.btnShare.querySelector("span").textContent;
    els.btnShare.querySelector("span").textContent = msg;
    setTimeout(() => { els.btnShare.querySelector("span").textContent = original; }, 1800);
  }

  // -------------------------------------------------------------------
  // EVENT BINDING
  // -------------------------------------------------------------------
  function bindEvents() {
    els.btnPrev.addEventListener("click", prevPage);
    els.btnNext.addEventListener("click", nextPage);
    els.tapPrev.addEventListener("click", prevPage);
    els.tapNext.addEventListener("click", nextPage);

    els.pageJumpInput.addEventListener("change", () => {
      const target = parseInt(els.pageJumpInput.value, 10) - 1;
      if (!isNaN(target) && target >= 0 && target < DATA.pages.length) {
        const targetSpread = spreadIndexForPage(target);
        goToSpread(targetSpread, targetSpread > currentSpreadIndex ? "next" : "prev");
      } else {
        els.pageJumpInput.value = spreads[currentSpreadIndex][0] + 1;
      }
      // Give focus back to the page so arrow-key navigation works again
      // immediately after jumping to a page number.
      els.pageJumpInput.blur();
    });

    els.btnThumbnails.addEventListener("click", () => {
      els.drawer.hidden ? openThumbnails() : closeThumbnails();
    });
    els.btnCloseThumbs.addEventListener("click", closeThumbnails);

    els.btnZoom.addEventListener("click", openZoom);
    els.btnCloseZoom.addEventListener("click", closeZoom);
    els.btnZoomIn.addEventListener("click", zoomIn);
    els.btnZoomOut.addEventListener("click", zoomOut);
    els.btnZoomReset.addEventListener("click", zoomReset);
    els.zoomViewport.addEventListener("wheel", (e) => {
      e.preventDefault();
      e.deltaY < 0 ? zoomIn() : zoomOut();
    }, { passive: false });

    // Simple drag-to-pan when zoomed in
    els.zoomViewport.addEventListener("mousedown", (e) => {
      if (zoomLevel <= 1) return;
      isPanning = true; panStartX = e.clientX - panX; panStartY = e.clientY - panY;
    });
    window.addEventListener("mousemove", (e) => {
      if (!isPanning) return;
      panX = e.clientX - panStartX; panY = e.clientY - panStartY;
      applyZoomTransform();
    });
    window.addEventListener("mouseup", () => { isPanning = false; });

    els.btnFullscreen.addEventListener("click", toggleFullscreen);
    els.btnShare.addEventListener("click", shareMenu);
    els.retryBtn.addEventListener("click", () => { location.reload(); });

    // Keyboard navigation
    document.addEventListener("keydown", (e) => {
      if (!els.zoomModal.hidden) {
        if (e.key === "Escape") closeZoom();
        return;
      }
      if (!els.drawer.hidden && e.key === "Escape") { closeThumbnails(); return; }
      if (document.activeElement === els.pageJumpInput) return;

      if (e.key === "ArrowRight") nextPage();
      if (e.key === "ArrowLeft") prevPage();
      if (e.key === "Home") goToSpread(0, "prev");
      if (e.key === "End") goToSpread(spreads.length - 1, "next");
    });

    // Touch swipe on the book itself
    let touchStartX = null;
    els.bookWrap.addEventListener("touchstart", (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    els.bookWrap.addEventListener("touchend", (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) { dx < 0 ? nextPage() : prevPage(); }
      touchStartX = null;
    }, { passive: true });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
