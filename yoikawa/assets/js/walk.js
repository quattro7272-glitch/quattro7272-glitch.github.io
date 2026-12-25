// 橋を歩く：スクロールの位置に合わせて、門から玄関までの絵を 1 枚ずつ出す
(() => {
  const walk = document.querySelector(".js-walk");
  const canvas = document.querySelector(".js-walk-canvas");
  if (!walk || !canvas) return;
  const context = canvas.getContext("2d");
  const lines = [...document.querySelectorAll(".js-walk-line")];
  const FRAME_COUNT = 132;
  const LOADERS = 6;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const portrait = matchMedia("(max-aspect-ratio: 4/5)");
  let frames = [];
  let shown = -1;
  let position = 0;
  let goal = 0;
  let isRunning = false;
  let generation = 0;

  const frameUrl = (index) => `assets/images/walk/${portrait.matches ? "t" : "w"}${String(index).padStart(3, "0")}.webp`;

  // 粗い間隔から先に読み、あとで間を埋める
  const loadingOrder = () => {
    const order = [];
    const seen = new Set();
    for (const step of [16, 8, 4, 2, 1]) {
      for (let index = 0; index < FRAME_COUNT; index += step) {
        if (!seen.has(index)) { seen.add(index); order.push(index); }
      }
    }
    return order;
  };

  const nearestFrame = (index) => {
    for (let offset = 0; offset < FRAME_COUNT; offset += 1) {
      if (frames[index - offset]) return index - offset;
      if (frames[index + offset]) return index + offset;
    }
    return -1;
  };

  const draw = () => {
    const wanted = Math.round(position * (FRAME_COUNT - 1));
    const index = nearestFrame(wanted);
    if (index < 0 || index === shown) return;
    shown = index;
    context.drawImage(frames[index], 0, 0, canvas.width, canvas.height);
  };

  const tick = () => {
    const gap = goal - position;
    position = reducedMotion.matches || Math.abs(gap) < 0.0006 ? goal : position + gap * 0.16;
    draw();
    isRunning = position !== goal;
    if (isRunning) requestAnimationFrame(tick);
  };

  const update = () => {
    const box = walk.getBoundingClientRect();
    const raw = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight)));
    // 動きを減らす設定の時は、五つの場面だけを見せる
    goal = reducedMotion.matches ? Math.round(raw * 4) / 4 : raw;
    lines.forEach((line) => {
      line.classList.toggle("is-near", raw >= Number(line.dataset.at) && raw < Number(line.dataset.until));
    });
    if (!isRunning) { isRunning = true; requestAnimationFrame(tick); }
  };

  const load = () => {
    generation += 1;
    const mine = generation;
    const queue = loadingOrder();
    frames = [];
    shown = -1;
    canvas.width = portrait.matches ? 700 : 1600;
    canvas.height = portrait.matches ? 1080 : 900;
    const next = async () => {
      while (queue.length > 0 && mine === generation) {
        const index = queue.shift();
        const image = new Image();
        image.src = frameUrl(index);
        try {
          await image.decode();
        } catch {
          continue;
        }
        if (mine !== generation) return;
        frames[index] = image;
        shown = -1;
        draw();
      }
    };
    for (let count = 0; count < LOADERS; count += 1) next();
  };

  portrait.addEventListener("change", load);
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  // 表紙の写真を先に読ませる
  if (document.readyState === "complete") load();
  else window.addEventListener("load", load, { once: true });
  update();
})();
