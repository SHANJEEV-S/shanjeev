/* ==========================================================================
   Theme — light / dark
   The initial theme is set by a tiny inline script in <head> (to avoid a
   flash). This file wires the toggle, persistence and OS-change listening.
   ========================================================================== */
(function () {
  const root = document.documentElement;
  const KEY = "theme";
  const media = window.matchMedia("(prefers-color-scheme: dark)");

  const stored = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const store = (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode */ } };

  function apply(theme) {
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#121216" : "#F6F4EF");
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      const dark = theme === "dark";
      btn.setAttribute("aria-pressed", String(dark));
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      btn.setAttribute("title", dark ? "Switch to light theme" : "Switch to dark theme");
    });
  }

  apply(root.dataset.theme || (media.matches ? "dark" : "light"));

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme-toggle]");
    if (!btn) return;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    store(next);
  });

  // Follow the OS only until the visitor makes an explicit choice
  const onChange = (e) => { if (!stored()) apply(e.matches ? "dark" : "light"); };
  if (media.addEventListener) media.addEventListener("change", onChange);
  else if (media.addListener) media.addListener(onChange);
})();
