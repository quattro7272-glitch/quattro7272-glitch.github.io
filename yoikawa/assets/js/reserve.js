// 予約：選んだ内容を、一泊の文にして見せる（制作見本なので送信はしない）
(() => {
  const form = document.querySelector(".js-reserve");
  if (!form) return;
  const summary = form.querySelector(".js-reserve-summary");
  const error = form.querySelector(".js-reserve-error");
  const done = form.querySelector(".js-reserve-done");
  const dateField = form.elements.date;
  const toInputValue = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  const readable = (date) => date.toLocaleDateString("ja-JP", { month: "long", day: "numeric", weekday: "short" });
  const tomorrow = addDays(new Date(), 1);
  dateField.min = toInputValue(tomorrow);
  dateField.value = toInputValue(addDays(tomorrow, 13));

  const update = () => {
    done.textContent = "";
    if (!dateField.value || dateField.value < dateField.min) {
      error.textContent = "渡る日は、明日より後の日をお選びください。";
      dateField.setAttribute("aria-invalid", "true");
      summary.textContent = "";
      return false;
    }
    error.textContent = "";
    dateField.removeAttribute("aria-invalid");
    const arrival = new Date(`${dateField.value}T00:00:00`);
    const nights = Number(form.elements.nights.value);
    const guests = Number(form.elements.guests.value);
    const room = form.querySelector('input[name="room"]:checked');
    const total = Number(room.dataset.price) * nights * guests;
    summary.textContent = `${readable(arrival)}の夕暮れに橋を渡り、「${room.value}」で過ごして、${readable(addDays(arrival, nights))}の朝霧に帰る。二食つき、合わせて${total.toLocaleString("ja-JP")}円から。`;
    return true;
  };

  form.addEventListener("input", update);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!update()) {
      dateField.focus();
      return;
    }
    done.textContent = "ここから先は制作見本のため、ご予約の受付はありません。";
  });

  document.querySelectorAll(".js-pick").forEach((link) => {
    link.addEventListener("click", () => {
      const choice = form.querySelector(`input[name="room"][value="${link.dataset.room}"]`);
      if (choice) { choice.checked = true; update(); }
    });
  });
  update();
})();
