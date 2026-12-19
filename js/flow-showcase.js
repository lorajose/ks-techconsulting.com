(() => {
  "use strict";
  const panel = document.querySelector("[data-flow]");
  if (!panel) return;
  const run = panel.querySelector("[data-run]");
  const select = panel.querySelector("select");
  const nodes = [...panel.querySelectorAll(".flow-node")];
  const output = panel.querySelector("[data-flow-result]");
  const spanish = document.documentElement.lang === "es";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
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
    clear();
    run.setAttribute("aria-disabled", "true");
    select.disabled = true;
    output.textContent = copy.running;
    try {
      for (const [i, node] of nodes.entries()) {
        node.setAttribute("data-state", "active");
        if (!reduced.matches) await wait(560);
        descriptions[i].textContent = steps[i];
        node.setAttribute("data-state", "done");
      }
      output.textContent = `${decision} → ${copy.queue}: ${queue} → ${copy.task}: ${task}.`;
    } finally {
      select.disabled = false;
      run.removeAttribute("aria-disabled");
    }
  });
  run.disabled = false;
})();
