(() => {
  const body = document.body;
  const root = document.getElementById("app-root");
  const landing = document.getElementById("landing-page");
  const guide = document.getElementById("ch-guide");
  const film = document.getElementById("ch-film");
  let appRequest;
  let architectureRequest;
  let appReady = false;
  let restoring = false;
  let painted = false;
  let pendingClick;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error("Could not load " + src));
      };
      document.head.append(script);
    });
  }

  function loadApp() {
    if (appRequest) return appRequest;
    const preload = document.createElement("link");
    preload.rel = "preload";
    preload.as = "script";
    preload.href = body.dataset.appScript;
    document.head.append(preload);
    appRequest = (async () => {
      if (!document.getElementById("dashboard")) {
        const response = await fetch(body.dataset.appContent);
        if (!response.ok) throw new Error("Could not load application content");
        const template = document.createElement("template");
        template.innerHTML = await response.text();
        const content = template.content;
        root.append(content.querySelector("#patient-page"), content.querySelector("#dashboard"));
        root.after(content);
      }
      await loadScript(body.dataset.appScript);
      await window.cureHelpReady;
      appReady = true;
    })().catch(error => {
      body.classList.remove("app-booting");
      appRequest = null;
      throw error;
    }).finally(() => {
      preload.remove();
      syncFilm();
    });
    return appRequest;
  }

  document.addEventListener("click", event => {
    const trigger = event.target.closest("#start-onboarding, #landing-login-link, #landing-signup-link, .landing-docs-link");
    if (appReady || !trigger) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    pendingClick = trigger;
    loadApp().then(() => {
      if (trigger !== pendingClick) return;
      pendingClick = null;
      trigger.click();
    }).catch(console.error);
  }, true);

  const theme = matchMedia("(prefers-color-scheme: dark)");
  theme.addEventListener("change", event => {
    document.documentElement.dataset.theme = event.matches ? "dark" : "light";
  });
  const params = new URLSearchParams(location.search);
  let savedPage;
  try {
    savedPage = sessionStorage.getItem("currentPage");
  } catch (_) {
    // Storage can be disabled.
  }
  if (body.classList.contains("app-booting") || ["dashboard", "patient"].includes(savedPage)
      || ["reset_token", "verified", "google_auth", "return_to"].some(key => params.has(key))) {
    restoring = true;
    loadApp().catch(console.error).finally(() => {
      restoring = false;
      syncFilm();
    });
  }

  document.getElementById("ch-explain").addEventListener("click", async () => {
    architectureRequest ||= loadScript(body.dataset.architectureScript).catch(error => {
      architectureRequest = null;
      console.error(error);
    });
    await architectureRequest;
    if (guide.open || !landing.classList.contains("active")) return;
    guide.showModal();
    document.body.classList.add("ch-architecture-open");
    guide.querySelector("#ch-guide-title").focus({ preventScroll: true });
  });
  guide.querySelector(".ch-architecture-close").addEventListener("click", () => guide.close());
  guide.addEventListener("close", () => {
    document.body.classList.remove("ch-architecture-open");
  });

  root.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;
    const account = event.target.closest("#patient-page");
    if (!account) return;
    const fields = [...account.querySelectorAll("button:enabled, input:enabled")]
      .filter(field => field.getClientRects().length);
    const first = fields[0];
    const last = fields[fields.length - 1];
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });

  function syncFilm() {
    if (!painted || restoring || (appRequest && !appReady) || document.hidden || !landing.classList.contains("active")) {
      film.pause();
      return;
    }
    if (!film.getAttribute("src")) {
      film.src = matchMedia("(max-width: 760px)").matches ? film.dataset.mobileSrc : film.dataset.desktopSrc;
    }
    film.play().catch(() => {}); // Leave the poster visible if playback is blocked.
  }

  function startFilmAfterPaint() {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      new MutationObserver(syncFilm).observe(landing, { attributes: true, attributeFilter: ["class"] });
      document.addEventListener("visibilitychange", syncFilm);
      const startFilm = () => {
        painted = true;
        syncFilm();
      };
      if (window.requestIdleCallback) window.requestIdleCallback(startFilm, { timeout: 1500 });
      else setTimeout(startFilm, 0);
    }));
  }

  if (document.readyState === "complete") startFilmAfterPaint();
  else window.addEventListener("load", startFilmAfterPaint, { once: true });
})();
