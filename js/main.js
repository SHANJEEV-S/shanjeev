/* ==========================================================================
   Main — configuration binding, navigation, utilities
   ========================================================================== */
(function () {
  const root = document.documentElement;
  const cfg = window.SITE_CONFIG || {};
  const base = root.dataset.root || ""; // "../" on case-study pages

  /* ---------------------------------------------------------------
     1. Bind personal details from js/config.js
     <a data-link="email|linkedin|github|resume">
     [data-link-text="email"]  → receives the display value
     [data-hide-if-empty]      → removed entirely if the value is missing
     --------------------------------------------------------------- */
  const pretty = {
    email: (v) => v,
    linkedin: (v) => v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
    github: (v) => v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
    resume: () => "Download PDF",
  };
  const hrefFor = (key, v) => {
    if (key === "email") return "mailto:" + v;
    if (key === "resume" && !/^(https?:)?\/\//.test(v)) return base + v.replace(/^\//, "");
    return v;
  };

  document.querySelectorAll("[data-link]").forEach((el) => {
    const key = el.dataset.link;
    const value = (cfg[key] || "").trim();
    if (value) {
      el.setAttribute("href", hrefFor(key, value));
      el.removeAttribute("aria-disabled");
      el.classList.remove("is-pending");
      if (key === "linkedin" || key === "github") { el.target = "_blank"; el.rel = "noopener noreferrer"; }
      if (key === "resume") el.setAttribute("download", "");
    } else if (el.hasAttribute("data-hide-if-empty")) {
      el.remove();
    } else {
      el.removeAttribute("href");
      el.setAttribute("aria-disabled", "true");
      el.classList.add("is-pending");
      const note = el.dataset.pendingLabel;
      if (note) el.setAttribute("title", note);
      const label = el.querySelector("[data-pending-text]");
      if (label) label.textContent = label.dataset.pendingText;
    }
  });

  document.querySelectorAll("[data-link-text]").forEach((el) => {
    const key = el.dataset.linkText;
    const value = (cfg[key] || "").trim();
    if (value) el.textContent = pretty[key] ? pretty[key](value) : value;
  });

  // [data-show-if="key"]: shown only when that value is set. Elements can start
  // with the hidden attribute so nothing flashes before this runs.
  document.querySelectorAll("[data-show-if]").forEach((el) => {
    el.hidden = !(cfg[el.dataset.showIf] || "").trim();
  });

  // Availability label (hero)
  const avail = cfg.availability || {};
  document.querySelectorAll("[data-availability]").forEach((el) => {
    if (avail.enabled && avail.label) {
      const t = el.querySelector("[data-availability-text]");
      if (t) t.textContent = avail.label;
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  });

  /* ---------------------------------------------------------------
     2. Copy email
     --------------------------------------------------------------- */
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    const email = (cfg.email || "").trim();
    if (!email) { btn.hidden = true; return; }
    btn.addEventListener("click", async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(email); ok = true; } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = email; ta.setAttribute("readonly", ""); ta.style.position = "absolute"; ta.style.left = "-9999px";
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        ta.remove();
      }
      const toast = btn.querySelector(".copy-btn__toast");
      if (toast) toast.textContent = ok ? "Copied" : "Copy failed";
      const live = document.getElementById("live-region");
      if (live) live.textContent = ok ? "Email address copied to clipboard" : "Could not copy the email address";
      btn.classList.add("is-copied");
      clearTimeout(btn._t);
      btn._t = setTimeout(() => btn.classList.remove("is-copied"), 1800);
    });
  });

  /* ---------------------------------------------------------------
     3. Header: scrolled state + hide on scroll down
     --------------------------------------------------------------- */
  const header = document.querySelector(".site-header");
  const toTop = document.querySelector(".back-to-top");
  let lastY = window.scrollY;
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", y > 8);
      const menuOpen = root.classList.contains("menu-open");
      header.classList.toggle("is-hidden", !menuOpen && y > 400 && y > lastY + 4);
      if (y < lastY - 4) header.classList.remove("is-hidden");
    }
    if (toTop) toTop.classList.toggle("is-visible", y > window.innerHeight * 1.2);
    lastY = y;
    ticking = false;
  }
  window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  // Keep header visible while keyboard focus is inside it
  if (header) header.addEventListener("focusin", () => header.classList.remove("is-hidden"));

  if (toTop) {
    toTop.addEventListener("click", () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      const target = document.getElementById("main");
      if (target) target.focus({ preventScroll: true });
    });
  }

  /* ---------------------------------------------------------------
     4. Mobile menu
     --------------------------------------------------------------- */
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const menu = document.getElementById("mobile-menu");
  if (menuBtn && menu) {
    const focusables = () => [menuBtn, ...menu.querySelectorAll("a[href], button:not([hidden])")];
    const setOpen = (open) => {
      root.classList.toggle("menu-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.toggleAttribute("inert", !open);
      menu.setAttribute("aria-hidden", String(!open));
      if (open) { const first = menu.querySelector("a[href]"); if (first) first.focus(); }
    };
    setOpen(false);
    menuBtn.addEventListener("click", () => setOpen(!root.classList.contains("menu-open")));
    menu.addEventListener("click", (e) => { if (e.target.closest("a[href]")) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (!root.classList.contains("menu-open")) return;
      if (e.key === "Escape") { setOpen(false); menuBtn.focus(); }
      if (e.key === "Tab") {
        const f = focusables();
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    window.matchMedia("(min-width: 1025px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
  }

  /* ---------------------------------------------------------------
     5. Small things
     --------------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  // Graceful placeholder if an image is missing (e.g. portrait not yet added)
  document.querySelectorAll("img[data-placeholder]").forEach((img) => {
    const fail = () => {
      const box = img.closest("[data-img-box]") || img.parentElement;
      img.remove();
      box.classList.add("img-missing");
      box.setAttribute("role", "img");
      box.setAttribute("aria-label", img.alt);
      box.insertAdjacentHTML("beforeend", "<span>" + img.dataset.placeholder + "</span>");
    };
    if (img.complete && img.naturalWidth === 0) fail();
    else img.addEventListener("error", fail, { once: true });
  });
})();
