/* ==========================================================================
   Interactions — reveals, cursor, scroll-spy, tabs, filters, previews,
   design-system playground
   ========================================================================== */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------------------------------------------------------
     1. Scroll reveal
     --------------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal, .reveal-mask, [data-reveal]");
  if ("IntersectionObserver" in window && !reduce) {
    // A fully clip-pathed element never reports as intersecting, so masked
    // reveals are observed through their parent instead.
    const targets = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (targets.get(entry.target) || []).forEach((el) => el.classList.add("is-in"));
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -3% 0px", threshold: 0 });
    revealEls.forEach((el) => {
      const t = el.classList.contains("reveal-mask") ? el.parentElement : el;
      if (!targets.has(t)) { targets.set(t, []); io.observe(t); }
      targets.get(t).push(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------------------------------------------------------------
     2. Cursor label on project media ("View")
     --------------------------------------------------------------- */
  const targets = document.querySelectorAll("[data-cursor]");
  if (finePointer && !reduce && targets.length) {
    const cursor = document.createElement("div");
    cursor.className = "cursor";
    cursor.setAttribute("aria-hidden", "true");
    document.body.appendChild(cursor);
    let x = -200, y = -200, cx = x, cy = y, raf = null;
    const loop = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      cursor.style.setProperty("--x", cx + "px");
      cursor.style.setProperty("--y", cy + "px");
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : null;
    };
    window.addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
    targets.forEach((t) => {
      t.addEventListener("pointerenter", () => { cursor.textContent = t.dataset.cursor || "View"; cursor.classList.add("is-active"); });
      t.addEventListener("pointerleave", () => cursor.classList.remove("is-active"));
    });
  }

  /* ---------------------------------------------------------------
     3. Case-study table of contents: scroll-spy
     --------------------------------------------------------------- */
  const tocLinks = document.querySelectorAll(".cs-toc a[href^='#']");
  if (tocLinks.length && "IntersectionObserver" in window) {
    const map = new Map();
    tocLinks.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) map.set(s, a); });
    const setActive = (a) => {
      tocLinks.forEach((l) => { l.classList.remove("is-active"); l.removeAttribute("aria-current"); });
      a.classList.add("is-active"); a.setAttribute("aria-current", "true");
    };
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(map.get(e.target)); });
    }, { rootMargin: "-35% 0px -60% 0px" });
    map.forEach((_, s) => spy.observe(s));
  }

  /* ---------------------------------------------------------------
     4. Tabs (WAI-ARIA pattern, roving tabindex, arrow keys)
     --------------------------------------------------------------- */
  document.querySelectorAll("[data-tabs]").forEach((wrap) => {
    const tabs = [...wrap.querySelectorAll('[role="tab"]')];
    const nodes = [...document.querySelectorAll(`[data-tab-node][data-tabs-for="${wrap.id}"]`)];
    const select = (tab, focus = true) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      nodes.forEach((n) => n.classList.toggle("is-active", n.dataset.tabNode === tab.id));
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab, false));
      tab.addEventListener("keydown", (e) => {
        let n = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") n = tabs[0];
        if (e.key === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n); }
      });
    });
    // Fetch the hidden panels' screenshots once the tabs are near, so switching is instant
    const shots = wrap.querySelectorAll('[role="tabpanel"] img[loading="lazy"]');
    if (shots.length && "IntersectionObserver" in window) {
      const near = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        shots.forEach((img) => { img.loading = "eager"; });
      }, { rootMargin: "300px 0px" });
      near.observe(wrap);
    }
    // Diagram nodes act as shortcuts to tabs
    nodes.forEach((node) => {
      const go = () => { const t = document.getElementById(node.dataset.tabNode); if (t) { select(t, false); t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); } };
      node.addEventListener("click", go);
      node.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  });

  /* ---------------------------------------------------------------
     5. Work index: filters + hover preview
     --------------------------------------------------------------- */
  const filterBtns = document.querySelectorAll("[data-filter]");
  if (filterBtns.length) {
    const rows = document.querySelectorAll("[data-type]");
    const status = document.getElementById("filter-status");
    filterBtns.forEach((btn) => btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let shown = 0;
      rows.forEach((r) => {
        const match = f === "all" || r.dataset.type.split(" ").includes(f);
        r.classList.toggle("is-filtered", !match);
        if (match) shown++;
      });
      if (status) status.textContent = `Showing ${shown} project${shown === 1 ? "" : "s"}`;
    }));
  }

  const preview = document.querySelector(".hover-preview");
  if (preview && finePointer && !reduce) {
    const img = preview.querySelector("img");
    let x = 0, y = 0, cx = 0, cy = 0, raf = null;
    const loop = () => {
      cx += (x - cx) * 0.16; cy += (y - cy) * 0.16;
      preview.style.setProperty("--x", cx + 24 + "px");
      preview.style.setProperty("--y", cy - preview.offsetHeight / 2 + "px");
      raf = requestAnimationFrame(loop);
    };
    document.querySelectorAll("[data-preview]").forEach((row) => {
      row.addEventListener("pointerenter", (e) => {
        img.src = row.dataset.preview;
        x = cx = e.clientX; y = cy = e.clientY;
        preview.classList.add("is-active");
        if (!raf) raf = requestAnimationFrame(loop);
      });
      row.addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; });
      row.addEventListener("pointerleave", () => { preview.classList.remove("is-active"); cancelAnimationFrame(raf); raf = null; });
    });
  }

  /* ---------------------------------------------------------------
     6. Friction design-system playground
     --------------------------------------------------------------- */
  document.querySelectorAll("[data-fds]").forEach((fds) => {
    const stage = fds.querySelector(".fds-stage");
    fds.querySelectorAll("[data-set]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [prop, value] = btn.dataset.set.split(":");
        if (prop === "theme") stage.dataset.stageTheme = value;
        else fds.dataset[prop] = value;
        btn.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });
    fds.querySelectorAll(".fds-switch").forEach((sw) => {
      sw.addEventListener("click", () => sw.setAttribute("aria-checked", String(sw.getAttribute("aria-checked") !== "true")));
    });
  });
  /* ---------- Hero portrait: while the pointer is over the photo, the glow follows it (gentle parallax) ---------- */
  const blend = document.querySelector(".portrait--blend");
  if (blend && finePointer && !reduce) {
    let frame = 0;
    blend.addEventListener("pointermove", (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = blend.getBoundingClientRect();
        const clamp = (v) => Math.max(-1, Math.min(1, v));
        const x = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2));
        const y = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2));
        const set = (k, v) => blend.style.setProperty(k, v.toFixed(1) + "px");
        set("--gx", x * 40); set("--gy", y * 30);
        set("--px", x * -10); set("--py", y * -6);
        set("--bx", x * 18); set("--by", y * 14);
      });
    });
    blend.addEventListener("pointerleave", () => {
      cancelAnimationFrame(frame);
      ["--gx", "--gy", "--px", "--py", "--bx", "--by"].forEach((k) => blend.style.removeProperty(k));
    });
  }
})();

/* ==========================================================================
   Case-study helpers — reading progress, phone/tablet contents, lightbox
   ========================================================================== */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Reading progress (case studies only) ---------- */
  const content = document.querySelector(".cs-content");
  if (content) {
    const bar = document.createElement("div");
    bar.className = "read-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    let ticking = false;
    const update = () => {
      const r = content.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      bar.style.setProperty("--p", p.toFixed(4));
      ticking = false;
    };
    window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- 2. Contents for tablet and phone (built from the sidebar list) ---------- */
  const toc = document.querySelector(".cs-toc");
  if (toc && content) {
    const links = [...toc.querySelectorAll("a[href^='#']")];
    const details = document.createElement("details");
    details.className = "cs-toc-mobile";
    const summary = document.createElement("summary");
    summary.innerHTML = '<span><span class="mono">Contents · </span><span data-toc-current></span></span>';
    details.appendChild(summary);
    const ol = document.createElement("ol");
    links.forEach((a) => {
      const li = document.createElement("li");
      const copy = a.cloneNode(true);
      copy.classList.remove("is-active");
      copy.removeAttribute("aria-current");
      li.appendChild(copy);
      ol.appendChild(li);
    });
    details.appendChild(ol);
    content.prepend(details);
    const current = summary.querySelector("[data-toc-current]");
    const label = (a) => (a.textContent || "").replace(/^\s*\d+\s*/, "").trim();
    current.textContent = links[0] ? label(links[0]) : "";
    ol.addEventListener("click", (e) => { if (e.target.closest("a")) details.open = false; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && details.open) { details.open = false; summary.focus(); } });

    if ("IntersectionObserver" in window) {
      const mobileLinks = [...ol.querySelectorAll("a")];
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const id = "#" + en.target.id;
          mobileLinks.forEach((m) => {
            const on = m.getAttribute("href") === id;
            m.classList.toggle("is-active", on);
            if (on) { m.setAttribute("aria-current", "true"); current.textContent = label(m); } else m.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-35% 0px -60% 0px" });
      links.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });
    }
  }

  /* ---------- 3. Lightbox: open any case-study screen full size ---------- */
  const imgs = [...document.querySelectorAll(".cs-cover img, .cs-content img")].filter((img) => !img.closest("a, button, .fds"));
  if (!imgs.length || typeof HTMLDialogElement === "undefined") return;

  const icon = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
  const dlg = document.createElement("dialog");
  dlg.className = "lightbox";
  dlg.setAttribute("aria-label", "Image viewer");
  dlg.innerHTML =
    '<div class="lightbox__bar"><span data-lb-count></span><div class="lightbox__actions">' +
    '<button class="lightbox__btn" type="button" data-lb-zoom aria-label="Zoom to full size" title="Zoom (Z)">' + icon('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/>') + "</button>" +
    '<button class="lightbox__btn" type="button" data-lb-close aria-label="Close" title="Close (Esc)">' + icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>') + "</button>" +
    "</div></div>" +
    '<div class="lightbox__stage"><img alt=""></div>' +
    '<p class="lightbox__caption" data-lb-caption></p>' +
    '<button class="lightbox__btn lightbox__nav lightbox__nav--prev" type="button" data-lb-prev aria-label="Previous image" title="Previous (←)">' + icon('<path d="m15 18-6-6 6-6"/>') + "</button>" +
    '<button class="lightbox__btn lightbox__nav lightbox__nav--next" type="button" data-lb-next aria-label="Next image" title="Next (→)">' + icon('<path d="m9 18 6-6-6-6"/>') + "</button>";
  document.body.appendChild(dlg);

  const big = dlg.querySelector(".lightbox__stage img");
  const cap = dlg.querySelector("[data-lb-caption]");
  const count = dlg.querySelector("[data-lb-count]");
  const zoomBtn = dlg.querySelector("[data-lb-zoom]");
  const prevBtn = dlg.querySelector("[data-lb-prev]");
  const nextBtn = dlg.querySelector("[data-lb-next]");
  let index = 0, opener = null;

  const captionFor = (img) => {
    const fig = img.closest("figure");
    const fc = fig && fig.querySelector("figcaption");
    // Captions are often a title span + a description span: join them readably
    const parts = fc ? (fc.children.length ? [...fc.children].map((c) => c.textContent) : [fc.textContent]) : [];
    const text = parts.map((t) => t.replace(/\s+/g, " ").trim()).filter(Boolean).join(" — ");
    return text || img.alt || "";
  };
  const setZoom = (on) => {
    dlg.classList.toggle("is-zoomed", on);
    zoomBtn.setAttribute("aria-pressed", String(on));
    zoomBtn.setAttribute("aria-label", on ? "Fit to screen" : "Zoom to full size");
  };
  const show = (i) => {
    index = (i + imgs.length) % imgs.length;
    const src = imgs[index];
    setZoom(false);
    big.src = src.currentSrc || src.src;
    big.alt = src.alt || "";
    cap.textContent = captionFor(src);
    count.textContent = imgs.length > 1 ? `${index + 1} / ${imgs.length}` : "";
    prevBtn.hidden = nextBtn.hidden = imgs.length < 2;
    dlg.querySelector(".lightbox__stage").scrollTo(0, 0);
  };
  const open = (i) => {
    opener = imgs[i];
    show(i);
    document.documentElement.classList.add("lightbox-open");
    dlg.showModal();
    dlg.querySelector("[data-lb-close]").focus();
  };
  const close = () => dlg.close();
  dlg.addEventListener("close", () => {
    document.documentElement.classList.remove("lightbox-open");
    big.removeAttribute("src");
    if (opener) opener.focus({ preventScroll: true });
  });

  imgs.forEach((img, i) => {
    img.classList.add("zoomable");
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-haspopup", "dialog");
    img.setAttribute("aria-label", "Open image full size" + (img.alt ? ": " + img.alt : ""));
    img.addEventListener("click", () => open(i));
    img.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } });
  });

  dlg.querySelector("[data-lb-close]").addEventListener("click", close);
  prevBtn.addEventListener("click", () => show(index - 1));
  nextBtn.addEventListener("click", () => show(index + 1));
  zoomBtn.addEventListener("click", () => setZoom(!dlg.classList.contains("is-zoomed")));
  big.addEventListener("click", () => setZoom(!dlg.classList.contains("is-zoomed")));
  // Click on the dark area (not the image or controls) closes
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.classList.contains("lightbox__stage")) close(); });
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    else if (e.key === "z" || e.key === "Z") setZoom(!dlg.classList.contains("is-zoomed"));
  });
  // Swipe left/right on touch screens (ignored while zoomed, so panning works)
  let sx = null;
  dlg.addEventListener("touchstart", (e) => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  dlg.addEventListener("touchend", (e) => {
    if (sx === null || dlg.classList.contains("is-zoomed")) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    sx = null;
  }, { passive: true });
})();

/* ---------------------------------------------------------------
   Hero: the blue word plays once (simple → clear → intuitive → effortless)
   and settles back on "simple.", all within five seconds (WCAG 2.2.2).
   Screen readers always get "simple." from the hidden copy; with reduced
   motion the word never changes. Pauses off-screen and in background tabs.
   --------------------------------------------------------------- */
(function () {
  const rot = document.querySelector("[data-rotate]");
  if (!rot || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const words = rot.dataset.rotate.split("|");
  const text = rot.querySelector(".word__text");
  const mark = rot.querySelector(".word__mark");
  if (!text || words.length < 2) return;
  const HOLD = 1200, SWAP = 320, FIRST = 3400;
  let i = 0, timer = null, onScreen = true, ready = false, done = false;

  const swap = () => {
    text.textContent = words[i];
    rot.classList.remove("is-leaving");
    rot.classList.add("is-entering");
    if (mark) { mark.style.transition = "none"; mark.style.transform = "scaleX(0)"; }
    void rot.offsetWidth; // apply the start state before animating in
    requestAnimationFrame(() => {
      rot.classList.remove("is-entering");
      if (mark) { mark.style.transition = "transform .8s cubic-bezier(.16,1,.3,1) .1s"; mark.style.transform = "scaleX(1)"; }
    });
  };
  const step = () => {
    i = (i + 1) % words.length;
    done = i === 0; // back on the first word: stop here
    rot.classList.add("is-leaving");
    setTimeout(swap, SWAP);
    timer = done ? null : setTimeout(step, HOLD + SWAP);
  };
  const sync = () => {
    const run = ready && !done && onScreen && !document.hidden;
    if (run && !timer) timer = setTimeout(step, i === 0 ? 0 : HOLD);
    if (!run && timer) { clearTimeout(timer); timer = null; }
  };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => { onScreen = entries[0].isIntersecting; sync(); }).observe(rot);
  }
  document.addEventListener("visibilitychange", sync);
  // Let the headline's intro animation and underline finish first
  setTimeout(() => { ready = true; sync(); }, FIRST);
})();
