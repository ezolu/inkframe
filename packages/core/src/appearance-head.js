// Applies a saved Light or Dark before the page is first painted, and one that
// is made in another tab. Load it in the <head> as it is: not as a module, and
// with no "defer" or "async". The key and the attribute are also in appearance.ts.
(() => {
  const apply = () => {
    try {
      const saved = localStorage.getItem("ink-appearance");
      const { dataset } = document.documentElement;
      if (saved === "light" || saved === "dark") dataset.inkAppearance = saved;
      else delete dataset.inkAppearance;
    } catch {
      // Where nothing may be stored, the page keeps what it has.
    }
  };
  apply();
  addEventListener("storage", apply);
  // Back and Forward can show a page as it was before the choice.
  addEventListener("pageshow", (event) => {
    if (event.persisted) apply();
  });
})();
