// 客室：振り返ると、反対側の眺めに変わる
(() => {
  document.querySelectorAll(".js-room").forEach((room) => {
    const button = room.querySelector(".js-turn");
    const images = [...room.querySelectorAll(".room__image")];
    const show = (isTurned) => {
      images.forEach((image, index) => {
        const isShown = index === Number(isTurned);
        image.classList.toggle("is-shown", isShown);
        image.setAttribute("aria-hidden", String(!isShown));
      });
      button.setAttribute("aria-pressed", String(isTurned));
    };
    show(false);
    button.addEventListener("click", () => show(button.getAttribute("aria-pressed") !== "true"));
  });
})();
