// 骨：写真と骨組みの境目を、なぞる・矢印キーで動かす
(() => {
  const section = document.querySelector(".js-bones");
  if (!section) return;
  const stage = section.querySelector(".js-bones-stage");
  const range = section.querySelector(".js-bones-range");
  const pairs = section.querySelectorAll(".js-bones-pair");
  const views = section.querySelectorAll(".js-bones-view");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const START = 50;
  let isTouched = false;

  const setCut = (percent) => section.style.setProperty("--cut", `${percent}%`);

  const moveTo = (event) => {
    isTouched = true;
    const box = stage.getBoundingClientRect();
    const percent = Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100));
    range.value = String(Math.round(percent));
    setCut(percent);
  };

  stage.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    moveTo(event);
  });
  stage.addEventListener("pointermove", (event) => {
    if (stage.hasPointerCapture(event.pointerId)) moveTo(event);
  });

  range.addEventListener("input", () => {
    isTouched = true;
    setCut(range.value);
  });

  views.forEach((view) => {
    view.addEventListener("click", () => {
      views.forEach((other) => other.setAttribute("aria-pressed", String(other === view)));
      pairs.forEach((pair) => { pair.hidden = pair.id !== view.dataset.pair; });
    });
  });

  // 見えたら、線が右から真ん中まで走って骨組みを見せる
  const sweep = () => {
    if (reducedMotion.matches) {
      setCut(START);
      return;
    }
    const startedAt = performance.now();
    const step = (now) => {
      if (isTouched) return;
      const progress = Math.min(1, Math.max(0, (now - startedAt) / 2200));
      setCut(100 - (100 - START) * (1 - (1 - progress) ** 3));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    sweep();
  }, { threshold: 0.45 });
  observer.observe(stage);
})();
