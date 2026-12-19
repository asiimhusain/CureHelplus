(() => {
  const home = document.getElementById("landing-page");
  const guide = document.getElementById("ch-guide");
  const account = document.getElementById("patient-page");
  const film = document.getElementById("ch-film");
  const desktopFilmSrc = film.dataset.videoSrc;
  const mobileFilmSrc = film.dataset.mobileVideoSrc || desktopFilmSrc;
  const mobileQuery = window.matchMedia("(max-width: 760px)");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function syncFilm() {
    if (!home.classList.contains("active") || document.hidden ||
        document.body.classList.contains("app-booting") ||
        !account.hidden || guide.open || reducedMotionQuery.matches ||
        navigator.connection?.saveData) {
      film.pause();
      return;
    }

    const source = mobileQuery.matches ? mobileFilmSrc : desktopFilmSrc;
    const resolvedSource = new URL(source, document.baseURI).href;
    if (film.src !== resolvedSource) {
      film.pause();
      film.src = resolvedSource;
      film.load();
    }
    if (film.paused) film.play().catch(() => {});
  }

  film.loop = true;
  document.addEventListener("visibilitychange", syncFilm);
  mobileQuery.addEventListener?.("change", syncFilm);
  reducedMotionQuery.addEventListener?.("change", syncFilm);
  navigator.connection?.addEventListener?.("change", syncFilm);
  const observer = new MutationObserver(syncFilm);
  observer.observe(home, { attributes: true, attributeFilter: ["class"] });
  observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  observer.observe(account, { attributes: true, attributeFilter: ["class", "hidden"] });
  observer.observe(guide, { attributes: true, attributeFilter: ["open"] });
  syncFilm();

  document.getElementById("ch-explain").addEventListener("click", () => {
    guide.showModal();
    document.body.classList.add("ch-architecture-open");
    guide.querySelector("#ch-guide-title").focus({ preventScroll: true });
  });
  guide.querySelector(".ch-architecture-close").addEventListener("click", () => guide.close());
  guide.addEventListener("close", () => {
    document.body.classList.remove("ch-architecture-open");
    syncFilm();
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
