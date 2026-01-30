// script.js
// =========================
// Dynamic CV interaction
// - No content changes
// - Enhances: click, keyboard, smooth expand, active marker, URL hash
// =========================

(() => {
  const layout = document.getElementById("layout");
  const chromeMarker = document.querySelector(".active-marker");
  const panels = Array.from(document.querySelectorAll(".panel"));

  // Map index -> radio id from data-tab
  const byIndex = (i) => panels.find(p => Number(p.dataset.index) === i);

  function setColumns(activeIndex) {
    // open/closed ratios
    const open = getComputedStyle(document.documentElement).getPropertyValue("--open").trim() || "2.75fr";
    const closed = getComputedStyle(document.documentElement).getPropertyValue("--closed").trim() || "1fr";

    // set vars --c0..--c6
    for (let i = 0; i < panels.length; i++) {
      layout.style.setProperty(`--c${i}`, i === activeIndex ? open : closed);
    }
  }

  function setActiveMarker(activeIndex) {
    if (!chromeMarker) return;

    // marker aligns with the active panel header area (approx: top chrome aligns with grid)
    const panel = byIndex(activeIndex);
    if (!panel) return;

    const r = panel.getBoundingClientRect();
    const chrome = document.querySelector(".chrome").getBoundingClientRect();

    // place marker under corresponding column area in chrome
    const x = Math.max(0, r.left - chrome.left);
    const w = Math.max(40, r.width);

    document.documentElement.style.setProperty("--marker-x", `${x}px`);
    document.documentElement.style.setProperty("--marker-w", `${w}px`);
  }

  function setActiveState(activeIndex, { focusOpen = false, updateHash = true } = {}) {
    panels.forEach(p => p.classList.remove("is-active"));
    const active = byIndex(activeIndex);
    if (!active) return;

    active.classList.add("is-active");
    setColumns(activeIndex);

    // check corresponding radio (fallback semantics)
    const radioId = active.dataset.tab;
    const radio = document.getElementById(radioId);
    if (radio) radio.checked = true;

    // update hash (nice shareable URLs)
    if (updateHash) {
      const slug = radioId.replace("tab-", "");
      history.replaceState(null, "", `#${slug}`);
    }

    // marker
    setActiveMarker(activeIndex);

    // optional focus
    if (focusOpen) {
      const open = active.querySelector(".open");
      if (open) open.focus({ preventScroll: true });
    }
  }

  function indexFromHash() {
    const h = (location.hash || "").replace("#", "").trim();
    if (!h) return 0;
    const id = `tab-${h}`;
    const idx = panels.findIndex(p => p.dataset.tab === id);
    return idx >= 0 ? idx : 0;
  }

  // Click handling: clicking closed label should open that panel
  function wireClicks() {
    panels.forEach((panel) => {
      const idx = Number(panel.dataset.index);
      const closed = panel.querySelector(".closed");
      if (!closed) return;

      closed.addEventListener("click", () => {
        setActiveState(idx, { focusOpen: false, updateHash: true });
      });

      // keyboard open (Enter / Space) from closed label
      closed.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setActiveState(idx, { focusOpen: true, updateHash: true });
        }
      });
    });
  }

  // Arrow navigation across sections
  function wireKeyboardNav() {
    window.addEventListener("keydown", (e) => {
      const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
      if (!keys.includes(e.key)) return;

      // ignore if user is typing in an input/textarea (none now, but future-proof)
      const t = e.target;
      const tag = (t && t.tagName) ? t.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea") return;

      const current = panels.findIndex(p => p.classList.contains("is-active"));
      let next = current >= 0 ? current : 0;

      if (e.key === "ArrowLeft") next = Math.max(0, current - 1);
      if (e.key === "ArrowRight") next = Math.min(panels.length - 1, current + 1);
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = panels.length - 1;

      if (next !== current) {
        e.preventDefault();
        setActiveState(next, { focusOpen: false, updateHash: true });
      }
    });
  }

  // Recalc marker on resize
  function wireResize() {
    window.addEventListener("resize", () => {
      const current = panels.findIndex(p => p.classList.contains("is-active"));
      setActiveMarker(current >= 0 ? current : 0);
    });
  }

  // Optional: subtle parallax on active panel image (About + Reco photo)
  function wireParallax() {
    const strength = 10; // px
    window.addEventListener("mousemove", (e) => {
      const active = panels.find(p => p.classList.contains("is-active"));
      if (!active) return;

      const img = active.querySelector(".about-photo img, .reco-photo img");
      if (!img) return;

      const rect = active.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;

      img.style.transform = `translate(${dx * strength}px, ${dy * strength}px) scale(1.01)`;
    });

    window.addEventListener("mouseleave", () => {
      panels.forEach(p => {
        const img = p.querySelector(".about-photo img, .reco-photo img");
        if (img) img.style.transform = "";
      });
    });
  }

  // Init
  const startIndex = indexFromHash();
  setActiveState(startIndex, { focusOpen: false, updateHash: false });

  wireClicks();
  wireKeyboardNav();
  wireResize();
  wireParallax();
})();
