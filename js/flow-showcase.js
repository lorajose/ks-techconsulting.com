(() => {
  "use strict";
  const panel = document.querySelector("[data-flow]");
  if (!panel) return;
  const run = panel.querySelector("[data-run]");
  const select = panel.querySelector("select");
  const nodes = [...panel.querySelectorAll(".flow-node")];
  const output = panel.querySelector("[data-flow-result]");
  const spanish = document.documentElement.lang === "es";
  const map = document.querySelector("[data-flow-map]");
  const mapOutcome = map?.querySelector("[data-map-outcome]");
  const initialOutcome = mapOutcome?.textContent;
  const signal = document.querySelector(".signal-shell");
  const toggle = signal?.querySelector(".signal-toggle");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (toggle) {
    signal.dataset.motion = "on";
    toggle.hidden = reduced.matches;
    reduced.addEventListener?.("change", () => { toggle.hidden = reduced.matches; });
    toggle.addEventListener("click", () => {
      const paused = toggle.getAttribute("aria-pressed") !== "true";
      toggle.setAttribute("aria-pressed", String(paused));
      signal.dataset.motion = paused ? "paused" : "on";
      toggle.textContent = spanish ? (paused ? "Reanudar animación" : "Pausar animación") : (paused ? "Resume animation" : "Pause animation");
    });
  }
  const samples = { urgent: { priority: "critical", category: "outage" }, billing: { priority: "normal", category: "billing" }, general: { priority: "normal", category: "support" } };
  const copy = spanish ? {
    idle: "Listo para ejecutar. Elige un caso arriba.",
    running: "Flow en ejecución…",
    create: "Caso de ejemplo guardado.",
    priority: "Prioridad crítica", billing: "Categoría: facturación", general: "Atención general",
    queue: "Cola", task: "Tarea", urgentQueue: "Soporte urgente", billingQueue: "Facturación", generalQueue: "Atención general",
    urgentTask: "Iniciar diagnóstico", billingTask: "Revisar la factura", generalTask: "Dar seguimiento al caso"
  } : {
    idle: "Ready to run. Choose any sample above.",
    running: "Flow is running…",
    create: "Sample case saved.",
    priority: "Critical priority", billing: "Category: billing", general: "Standard support",
    queue: "Queue", task: "Task", urgentQueue: "Urgent Support", billingQueue: "Billing", generalQueue: "General Support",
    urgentTask: "Start outage triage", billingTask: "Review the invoice", generalTask: "Follow up on the case"
  };
  const descriptions = nodes.map((node) => node.querySelector("small"));
  const original = descriptions.map((text) => text.textContent);
  const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
  const impact = document.querySelector("[data-impact]");
  const dashboard = [...(impact?.querySelectorAll(".metric") || [])].map((card) => ({
    value: card.querySelector("[data-impact-value]"),
    bar: card.querySelector(".compare-bar.after i")
  }));
  const impactStatus = impact?.querySelector("[data-impact-status]");
  const impactIdle = impactStatus?.textContent;
  const baseline = [20, 240, 86];
  const simulated = { urgent: [26, 60, 100], billing: [26, 90, 98], general: [26, 120, 96] };
  const metricText = (n, i) => i !== 1 ? `${n}%` :
    (n % 60 === 0 ? `${n / 60} ${spanish ? "h" : "hr"}` : `${n} min`);
  function showImpact(values, state) {
    dashboard.forEach(({value, bar}, i) => {
      value.textContent = metricText(values[i], i);
      bar.style.setProperty("--value", `${i === 1 ? values[i] / 2.4 : values[i]}%`);
    });
    if (impact) impact.dataset.impactState = state;
  }
  function clear() {
    nodes.forEach((node, i) => {
      node.removeAttribute("data-state");
      descriptions[i].textContent = original[i];
    });
    output.textContent = copy.idle;
    showImpact(baseline, "ready");
    if (impactStatus) impactStatus.textContent = impactIdle;
    if (map) {
      map.removeAttribute("data-path");
      map.removeAttribute("data-phase");
      mapOutcome.textContent = initialOutcome;
    }
  }
  select.addEventListener("change", clear);
  run.addEventListener("click", async () => {
    if (run.getAttribute("aria-disabled") === "true") return;
    const record = samples[select.value] || samples.general;
    const isCritical = record.priority === "critical";
    const isBilling = record.category === "billing";
    const decision = isCritical ? copy.priority : isBilling ? copy.billing : copy.general;
    const queue = isCritical ? copy.urgentQueue : isBilling ? copy.billingQueue : copy.generalQueue;
    const task = isCritical ? copy.urgentTask : isBilling ? copy.billingTask : copy.generalTask;
    const steps = [copy.create, decision, queue, task];
    const path = isCritical ? "urgent" : isBilling ? "billing" : "general";
    clear();
    if (map) {
      map.dataset.path = path;
      map.dataset.phase = "start";
      mapOutcome.textContent = copy.running;
    }
    run.setAttribute("aria-disabled", "true");
    select.disabled = true;
    output.textContent = copy.running;
    const target = simulated[path];
    const frames = [baseline, [20, 240, target[2]], [20, target[1], target[2]], target];
    if (impactStatus) impactStatus.textContent = spanish ? "Actualizando indicadores de ejemplo…" : "Updating sample metrics…";
    try {
      for (const [i, node] of nodes.entries()) {
        node.setAttribute("data-state", "active");
        if (map && i === 1) map.dataset.phase = "routing";
        if (!reduced.matches) await wait(560);
        descriptions[i].textContent = steps[i];
        node.setAttribute("data-state", "done");
        showImpact(frames[i], "running");
      }
      output.textContent = `${decision} → ${copy.queue}: ${queue} → ${copy.task}: ${task}.`;
      if (map) {
        map.dataset.phase = "done";
        mapOutcome.textContent = output.textContent;
      }
      if (impactStatus) impactStatus.textContent = spanish ? "Simulación completada. Indicadores actualizados." : "Simulation complete. Sample metrics updated.";
      if (impact) impact.dataset.impactState = "done";
    } finally {
      select.disabled = false;
      run.removeAttribute("aria-disabled");
    }
  });
  run.disabled = false;
  const agent = document.querySelector("[data-agent]");
  if (!agent) return;
  const stage = agent.querySelector(".agent-stage");
  const screen = agent.querySelector("[data-agent-display]");
  const status = agent.querySelector("[data-agent-status]");
  const start = agent.querySelector("[data-agent-run]");
  const approve = agent.querySelector("[data-agent-approve]");
  const initial = { screen: screen.textContent, status: status.textContent };
  const story = spanish ? {
    checking: ["SINCRONIZACIÓN INTERRUMPIDA", "Agentforce está revisando el incidente. Los registros siguen en cola."],
    approval: ["ESPERANDO APROBACIÓN", "Agentforce propone reintentar las tres actualizaciones. Aprueba para continuar."],
    retry: ["REINTENTANDO ENVÍO", "Flow envía las tres actualizaciones y verifica el resultado en Salesforce."],
    done: ["KS también integra IA", "Sincronización recuperada en la simulación: tres de tres actualizaciones verificadas."],
    replay: "Volver a ver la demo"
  } : {
    checking: ["SYNC INTERRUPTED", "Agentforce is reviewing the incident. The pending records remain in the queue."],
    approval: ["AWAITING APPROVAL", "Agentforce recommends retrying all three updates. Approve to continue."],
    retry: ["REPLAYING UPDATES", "Flow replays the three updates and verifies the result in Salesforce."],
    done: ["KS integrates AI, too", "Sync restored in the simulation: three of three updates verified."],
    replay: "Replay recovery demo"
  };
  function setStage(key) {
    stage.dataset.agentState = key;
    [screen.textContent, status.textContent] = story[key];
  }
  start.disabled = false;
  start.addEventListener("click", async () => {
    if (start.getAttribute("aria-disabled") === "true") return;
    start.setAttribute("aria-disabled", "true");
    stage.dataset.agentState = "ready";
    screen.textContent = initial.screen;
    status.textContent = initial.status;
    if (!reduced.matches) await wait(360);
    setStage("checking");
    if (!reduced.matches) await wait(1050);
    setStage("approval");
    approve.hidden = false;
  });
  approve.addEventListener("click", async () => {
    if (stage.dataset.agentState !== "approval") return;
    setStage("retry");
    approve.setAttribute("aria-disabled", "true");
    if (!reduced.matches) await wait(1200);
    setStage("done");
    start.textContent = story.replay;
    start.removeAttribute("aria-disabled");
    approve.removeAttribute("aria-disabled");
    if (document.activeElement === approve) start.focus();
    approve.hidden = true;
  });
})();
