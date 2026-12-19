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
  function clear() {
    nodes.forEach((node, i) => {
      node.removeAttribute("data-state");
      descriptions[i].textContent = original[i];
    });
    output.textContent = copy.idle;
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
    try {
      for (const [i, node] of nodes.entries()) {
        node.setAttribute("data-state", "active");
        if (map && i === 1) map.dataset.phase = "routing";
        if (!reduced.matches) await wait(560);
        descriptions[i].textContent = steps[i];
        node.setAttribute("data-state", "done");
      }
      output.textContent = `${decision} → ${copy.queue}: ${queue} → ${copy.task}: ${task}.`;
      if (map) {
        map.dataset.phase = "done";
        mapOutcome.textContent = output.textContent;
      }
    } finally {
      select.disabled = false;
      run.removeAttribute("aria-disabled");
    }
  });
  run.disabled = false;
})();
