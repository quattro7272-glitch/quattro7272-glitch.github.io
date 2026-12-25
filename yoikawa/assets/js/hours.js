// 時の柱：今が何時で、どの場面かを出し続ける。ページ内リンクは履歴に積まない
(() => {
  const chapters = [...document.querySelectorAll("[data-chapter]")];
  const links = [...document.querySelectorAll(".hours__link")];
  const nowLabels = document.querySelectorAll(".js-now");
  const chapterLabel = document.querySelector(".js-chapter");
  const hours = document.querySelector(".js-hours");
  const toggle = document.querySelector(".js-hours-toggle");
  const dawn = document.querySelector(".js-dawn");
  const bones = document.querySelector(".js-bones");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let currentId = "";
  let hashTimer = 0;
  let isQueued = false;

  const setMenuOpen = (isOpen) => {
    hours.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  };

  const update = () => {
    isQueued = false;
    const line = window.innerHeight * 0.45;
    let section = chapters[0];
    chapters.forEach((candidate) => {
      if (candidate.getBoundingClientRect().top <= line) section = candidate;
    });
    const box = section.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (line - box.top) / box.height));
    const from = Number(section.dataset.from);
    const minutes = Math.round(from + (Number(section.dataset.to) - from) * progress) % 1440;
    const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    nowLabels.forEach((label) => { label.textContent = time; });
    // 朝の写真が夜を越えたら、文字を墨の色へ。骨組みの場面で夜の色へ戻す
    const dawnBox = dawn.getBoundingClientRect();
    document.body.classList.toggle("is-dawn", -dawnBox.top / (dawnBox.height - window.innerHeight) > 0.5
      && bones.getBoundingClientRect().top > window.innerHeight * 0.4);

    if (section.id === currentId) return;
    currentId = section.id;
    chapterLabel.textContent = section.dataset.chapter;
    links.forEach((link) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target.dataset.chapter === section.dataset.chapter) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      history.replaceState(null, "", section === chapters[0] ? location.pathname : `#${section.id}`);
    }, 400);
  };

  const requestUpdate = () => {
    if (isQueued) return;
    isQueued = true;
    requestAnimationFrame(update);
  };

  toggle.addEventListener("click", () => setMenuOpen(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && hours.classList.contains("is-open")) {
      setMenuOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".js-hours")) setMenuOpen(false);
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    setMenuOpen(false);
    const distance = Math.abs(target.getBoundingClientRect().top);
    // 遠い場面へは、途中を早送りせずに直接移る
    target.scrollIntoView({ behavior: reducedMotion.matches || distance > window.innerHeight * 3 ? "auto" : "smooth" });
    history.replaceState(null, "", link.hash === "#top" ? location.pathname : link.hash);
  });

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  update();

  // 写真に灯りが入る
  const lampObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-lit");
      lampObserver.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".js-lamp").forEach((photo) => lampObserver.observe(photo));
})();
