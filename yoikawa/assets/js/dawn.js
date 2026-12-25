// 朝：表紙と同じ眺めが、スクロールで夜から朝へ変わる
(() => {
  const dawn = document.querySelector(".js-dawn");
  const title = document.querySelector(".js-dawn-title");
  if (!dawn) return;
  const update = () => {
    const box = dawn.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight)));
    const morning = Math.min(1, Math.max(0, (progress - 0.18) / 0.5));
    dawn.style.setProperty("--morning", (morning * morning * (3 - 2 * morning)).toFixed(3));
    title.classList.toggle("is-near", progress > 0.62);
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
