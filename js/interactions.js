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
