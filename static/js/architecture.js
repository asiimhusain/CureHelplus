(() => {
  const graph = document.getElementById("ch-architecture-graph");
  if (!graph) return;

  const svgNS = "http://www.w3.org/2000/svg";
  const colors = {
    input: "#A67C18",
    interface: "#3498C5",
    service: "#168A87",
    storage: "#A67C18",
    response: "#3498C5"
  };

  // Manual positions keep Get started as the entry point and the outcomes on
  // the right. Upper and lower paths show real optional CureHelp workflows.
  const nodes = [
    { id: "getStarted", label: "Get started", x: 65, y: 310, category: "input" },
    { id: "login", label: "Login / signup", x: 250, y: 310, category: "interface" },
    { id: "googleSignIn", label: "Google sign-in", x: 250, y: 215, category: "interface" },
    { id: "authAPI", label: "Flask auth routes", x: 455, y: 310, category: "interface" },
    { id: "googleOAuth", label: "Google OAuth", x: 455, y: 215, category: "service" },
    { id: "authManager", label: "AuthManager", x: 455, y: 145, category: "service" },
    { id: "smtp", label: "SMTP OTP email", x: 660, y: 65, category: "service" },
    { id: "authStore", label: "PostgreSQL", x: 660, y: 145, category: "storage" },
    { id: "dashboard", label: "Dashboard UI", x: 660, y: 310, category: "response" },

    { id: "reportUpload", label: "Report upload", x: 850, y: 120, category: "input" },
    { id: "profileForm", label: "Profile form", x: 850, y: 285, category: "interface" },
    { id: "screeningForm", label: "Screening forms", x: 850, y: 405, category: "interface" },
    { id: "xrayUpload", label: "X-ray upload", x: 850, y: 500, category: "input" },
    { id: "chatSearch", label: "Chat / provider search", x: 850, y: 565, category: "interface" },

    { id: "profileAPI", label: "Flask profile API", x: 1050, y: 245, category: "interface" },
    { id: "predictionAPI", label: "Flask prediction APIs", x: 1050, y: 405, category: "interface" },
    { id: "chatAPI", label: "Chat / consultant APIs", x: 1050, y: 515, category: "interface" },
    { id: "pdfAPI", label: "Report / PDF API", x: 1050, y: 590, category: "interface" },

    { id: "reportParser", label: "report_parser.py", x: 1255, y: 120, category: "service" },
    { id: "profileManager", label: "ProfileManager", x: 1255, y: 245, category: "service" },
    { id: "tabularModels", label: "Diabetes / heart / anemia", x: 1255, y: 350, category: "service" },
    { id: "xrayModels", label: "Pneumonia / TB models", x: 1255, y: 430, category: "service" },
    { id: "guidance", label: "Risk guidance", x: 1255, y: 485, category: "service" },
    { id: "chatbot", label: "chatbot.py", x: 1255, y: 525, category: "service" },
    { id: "consultant", label: "consultant.py", x: 1255, y: 565, category: "service" },
    { id: "pdfGenerator", label: "makepdf.py", x: 1255, y: 605, category: "service" },

    { id: "autofill", label: "Autofilled fields", x: 1510, y: 120, category: "response", labelSide: "left" },
    { id: "profileStorage", label: "JSON / PostgreSQL", x: 1510, y: 245, category: "storage", labelSide: "left" },
    { id: "results", label: "Risk results", x: 1510, y: 365, category: "response", labelSide: "left" },
    { id: "history", label: "Saved history", x: 1510, y: 445, category: "storage", labelSide: "left" },
    { id: "chatResults", label: "Chat / provider results", x: 1510, y: 525, category: "response", labelSide: "left" },
    { id: "pdfDownload", label: "PDF download", x: 1510, y: 605, category: "response", labelSide: "left" },

    { id: "adminLogin", label: "Admin login (/admin)", x: 65, y: 690, category: "input" },
    { id: "adminSession", label: "Admin session gate", x: 250, y: 690, category: "service" },
    { id: "adminDashboard", label: "Operations dashboard", x: 455, y: 690, category: "interface" },
    { id: "adminMetrics", label: "Metrics aggregation", x: 850, y: 690, category: "service" },
    { id: "adminUserActions", label: "User controls", x: 1050, y: 655, category: "interface" },
    { id: "adminPatientActions", label: "Patient record controls", x: 1050, y: 725, category: "interface" },
    { id: "adminCharts", label: "admin.js / Chart.js", x: 1255, y: 690, category: "response" }
  ];

  // Connections correspond to UI actions, Flask calls, module dependencies,
  // stored outputs, and responses present in the project.
  const connections = [
    ["getStarted", "login"], ["login", "authAPI"],
    ["login", "googleSignIn"], ["googleSignIn", "googleOAuth"],
    ["authAPI", "authManager"], ["googleOAuth", "authManager"],
    ["authManager", "smtp"], ["authManager", "authStore"],
    ["authAPI", "dashboard"], ["googleOAuth", "dashboard"],

    ["dashboard", "profileForm"], ["dashboard", "screeningForm"],
    ["dashboard", "chatSearch"],
    ["profileForm", "reportUpload"], ["profileForm", "profileAPI"],
    ["reportUpload", "profileAPI"], ["profileAPI", "reportParser"],
    ["reportParser", "autofill"], ["profileAPI", "profileManager"],
    ["profileManager", "profileStorage"],
    ["profileForm", "screeningForm"],

    ["screeningForm", "predictionAPI"], ["screeningForm", "xrayUpload"],
    ["xrayUpload", "predictionAPI"],
    ["predictionAPI", "tabularModels"], ["predictionAPI", "xrayModels"],
    ["tabularModels", "guidance"], ["xrayModels", "guidance"],
    ["guidance", "results"], ["predictionAPI", "history"],

    ["chatSearch", "chatAPI"], ["chatAPI", "chatbot"],
    ["chatAPI", "consultant"], ["chatbot", "chatResults"],
    ["consultant", "chatResults"],

    ["results", "pdfAPI"], ["pdfAPI", "pdfGenerator"],
    ["pdfGenerator", "pdfDownload"],

    ["adminLogin", "adminSession"], ["adminSession", "adminDashboard"],
    ["adminDashboard", "adminMetrics"], ["adminMetrics", "authManager"],
    ["adminMetrics", "authStore"], ["adminMetrics", "profileManager"],
    ["adminDashboard", "adminUserActions"], ["adminUserActions", "authManager"],
    ["adminUserActions", "authStore"], ["adminUserActions", "profileStorage"],
    ["adminDashboard", "adminPatientActions"], ["adminPatientActions", "profileManager"],
    ["adminPatientActions", "profileStorage"], ["adminMetrics", "adminCharts"]
  ];

  const byId = new Map(nodes.map(node => [node.id, node]));
  const lineLayer = document.getElementById("ch-architecture-connections");
  const pulseLayer = document.getElementById("ch-architecture-pulses");
  const nodeLayer = document.getElementById("ch-architecture-nodes");
  const guide = document.getElementById("ch-guide");
  const viewport = graph.parentElement;
  const [zoomOut, zoomIn] = guide.querySelectorAll("[data-zoom-step]");
  const minZoom = 100;
  const maxZoom = 300;
  let zoom = minZoom;

  for (const button of [zoomOut, zoomIn]) {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-disabled") === "true") return;

      const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / graph.clientWidth;
      const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / graph.clientHeight;
      zoom += Number(button.dataset.zoomStep) * 25;
      graph.style.width = `${zoom}%`;
      graph.style.height = `${zoom}%`;
      viewport.scrollLeft = centerX * graph.clientWidth - viewport.clientWidth / 2;
      viewport.scrollTop = centerY * graph.clientHeight - viewport.clientHeight / 2;
      zoomOut.setAttribute("aria-disabled", String(zoom === minZoom));
      zoomIn.setAttribute("aria-disabled", String(zoom === maxZoom));
    });
  }

  function createSvg(tag, attributes) {
    const element = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
  }

  function connectionPath(from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    if (Math.abs(dx) < 1 || Math.abs(dy) < 1) {
      return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
    }
    const curve = Math.sign(dx) * Math.max(50, Math.abs(dx) * 0.45);
    return `M ${from.x} ${from.y} C ${from.x + curve} ${from.y}, ${to.x - curve} ${to.y}, ${to.x} ${to.y}`;
  }

  const edges = [];
  for (const [fromId, toId] of connections) {
    const from = byId.get(fromId);
    const to = byId.get(toId);
    if (!from || !to) throw new Error(`Unknown architecture connection: ${fromId} → ${toId}`);
    const path = createSvg("path", { d: connectionPath(from, to) });
    const pulse = createSvg("circle", { r: 1.5, visibility: "hidden" });
    lineLayer.append(path);
    pulseLayer.append(pulse);
    edges.push({ fromId, toId, path, pulse });
  }

  for (const node of nodes) {
    const group = createSvg("g", { "data-node-id": node.id });
    const dot = createSvg("circle", {
      cx: node.x, cy: node.y, r: 4.5, stroke: colors[node.category]
    });
    const isLeft = node.labelSide === "left";
    const label = createSvg("text", {
      x: isLeft ? node.x - 8 : node.x + 8,
      y: node.y + 0.5,
      "text-anchor": isLeft ? "end" : "start"
    });
    label.textContent = node.label;
    group.append(dot, label);
    nodeLayer.append(group);
  }

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const speed = 110; // SVG units per second.
  let schedule;
  let cycleSeconds = 0;
  let cycleStart = 0;
  let frameId = null;

  function prepareSchedule() {
    if (schedule) return;
    for (const edge of edges) {
      edge.length = Math.max(1, edge.path.getTotalLength());
      edge.duration = edge.length / speed;
    }

    // Earliest arrival at a node determines when its outgoing paths light up.
    // Branches split naturally, and the complete pulse wave repeats as one cycle.
    // The admin console has its own login route alongside patient onboarding.
    const arrival = new Map([["getStarted", 0], ["adminLogin", 0]]);
    for (let pass = 0; pass < nodes.length; pass++) {
      let changed = false;
      for (const edge of edges) {
        const start = arrival.get(edge.fromId);
        if (start === undefined) continue;
        const next = start + edge.duration;
        if (!arrival.has(edge.toId) || next < arrival.get(edge.toId)) {
          arrival.set(edge.toId, next);
          changed = true;
        }
      }
      if (!changed) break;
    }
    if (arrival.size !== nodes.length) {
      throw new Error("Every architecture node must be reachable from Get started.");
    }

    schedule = edges.map(edge => ({
      ...edge,
      start: arrival.get(edge.fromId),
      end: arrival.get(edge.fromId) + edge.duration
    }));
    cycleSeconds = Math.max(...schedule.map(edge => edge.end)) + 0.9;
  }

  function hidePulses() {
    for (const edge of edges) edge.pulse.setAttribute("visibility", "hidden");
  }

  function renderPulses(now) {
    if (!guide.open || document.hidden || reducedMotion?.matches) {
      frameId = null;
      hidePulses();
      return;
    }

    const elapsed = ((now - cycleStart) / 1000) % cycleSeconds;
    for (const edge of schedule) {
      if (elapsed < edge.start || elapsed > edge.end) {
        edge.pulse.setAttribute("visibility", "hidden");
        continue;
      }
      const progress = Math.min(1, (elapsed - edge.start) / edge.duration);
      const point = edge.path.getPointAtLength(edge.length * progress);
      edge.pulse.setAttribute("cx", point.x);
      edge.pulse.setAttribute("cy", point.y);
      edge.pulse.setAttribute("opacity", Math.min(1, progress * 8, (1 - progress) * 8).toFixed(2));
      edge.pulse.setAttribute("visibility", "visible");
    }
    frameId = requestAnimationFrame(renderPulses);
  }

  function syncAnimation() {
    if (!guide.open || document.hidden || reducedMotion?.matches) {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
      hidePulses();
      return;
    }
    if (frameId !== null) return;
    prepareSchedule();
    cycleStart = performance.now();
    frameId = requestAnimationFrame(renderPulses);
  }

  new MutationObserver(syncAnimation).observe(guide, {
    attributes: true,
    attributeFilter: ["open"]
  });
  document.addEventListener("visibilitychange", syncAnimation);
  if (reducedMotion?.addEventListener) {
    reducedMotion.addEventListener("change", syncAnimation);
  } else if (reducedMotion?.addListener) {
    reducedMotion.addListener(syncAnimation);
  }
  syncAnimation();
})();
