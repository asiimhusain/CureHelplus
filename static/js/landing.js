(() => {
  const guide = document.getElementById("ch-guide");
  const account = document.getElementById("patient-page");

  document.getElementById("ch-explain").addEventListener("click", () => {
    guide.showModal();
    document.body.classList.add("ch-architecture-open");
    guide.querySelector("#ch-guide-title").focus({ preventScroll: true });
  });
  guide.querySelector(".ch-architecture-close").addEventListener("click", () => guide.close());
  guide.addEventListener("close", () => {
    document.body.classList.remove("ch-architecture-open");
  });

  account.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;
    const fields = [...account.querySelectorAll("button:enabled, input:enabled")]
      .filter(field => field.getClientRects().length);
    const first = fields[0];
    const last = fields[fields.length - 1];
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
})();
