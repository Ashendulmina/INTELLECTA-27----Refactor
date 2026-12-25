(function () {
  const keys = [1, 2, 3, 4, 5, 6].map((n) => ({
    mod: n,
    key: `refactor_module_${n}_v1`
  }));

  function readProgress() {
    let totalAnswered = 0;
    let nextModule = null;

    keys.forEach(({ mod, key }) => {
      let count = 0;
      try {
        const raw = JSON.parse(localStorage.getItem(key) || "{}");
        const answers = raw && typeof raw.answers === "object" ? raw.answers : {};
        count = Object.keys(answers).length;
      } catch {
        count = 0;
      }

      totalAnswered += count;
      const badge = document.querySelector(`[data-status="${mod}"]`);
      if (badge) {
        badge.textContent = `${Math.min(count, 3)}/3`;
        badge.classList.toggle("is-done", count >= 3);
      }

      if (nextModule === null && count < 3) {
        nextModule = mod;
      }
    });

    const cta = document.getElementById("primaryCta");
    if (cta && totalAnswered > 0 && nextModule !== null) {
      cta.href = `./module-${nextModule}.html`;
      cta.textContent = `Continue module ${nextModule}`;
    }
  }

  const resetBtn = document.getElementById("resetProgressBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      keys.forEach(({ key }) => {
        try {
          localStorage.removeItem(key);
        } catch {}
      });
      readProgress();
      const cta = document.getElementById("primaryCta");
      if (cta) {
        cta.href = "#modules";
        cta.textContent = "Open modules";
      }
    });
  }

  function initStagger() {
    const items = Array.from(document.querySelectorAll("[data-stagger]"));
    if (!items.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const groups = new Map();
    items.forEach((el) => {
      const parent = el.closest("section") || document.body;
      const index = groups.get(parent) || 0;
      el.style.setProperty("--stagger-delay", `${Math.min(index * 70, 350)}ms`);
      groups.set(parent, index + 1);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  readProgress();
  window.addEventListener("pageshow", readProgress);
  initStagger();
})();