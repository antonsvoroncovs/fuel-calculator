
const $ = (id) => document.getElementById(id);

const fieldIds = [
  "rob_vlsfo","rob_mgo","distance_outside","distance_eca","speed",
  "me_vlsfo","dg_vlsfo","boiler_vlsfo","me_mgo","dg_mgo","boiler_mgo"
];

function n(id, label) {
  const raw = $(id).value.trim().replace(",", ".");
  if (raw === "") throw new Error(`Please enter a value for:\n${label}`);
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new Error(`Invalid number entered for:\n${label}`);
  if (value < 0) throw new Error("Negative input values are not allowed.");
  return value;
}

function calculate() {
  const rob_vlsfo = n("rob_vlsfo", "Current ROB VLSFO");
  const rob_mgo = n("rob_mgo", "Current ROB MGO");
  const distance_outside_eca = n("distance_outside", "Distance OUTSIDE ECA");
  const distance_eca = n("distance_eca", "Distance INSIDE ECA");
  const speed = n("speed", "Average speed");

  if (speed <= 0) throw new Error("Average speed must be greater than zero.");

  const me_vlsfo = n("me_vlsfo", "Main Engine VLSFO consumption");
  const dg_vlsfo = n("dg_vlsfo", "Diesel Generators VLSFO consumption");
  const boiler_vlsfo = n("boiler_vlsfo", "Boiler VLSFO consumption");
  const me_mgo = n("me_mgo", "Main Engine MGO consumption");
  const dg_mgo = n("dg_mgo", "Diesel Generators MGO consumption");
  const boiler_mgo = n("boiler_mgo", "Boiler MGO consumption");

  const hours_outside_eca = distance_outside_eca / speed;
  const days_outside_eca = hours_outside_eca / 24;
  const hours_eca = distance_eca / speed;
  const days_eca = hours_eca / 24;
  const total_hours = hours_outside_eca + hours_eca;
  const total_days = total_hours / 24;

  const me_vlsfo_used = me_vlsfo * days_outside_eca;
  const dg_vlsfo_used = dg_vlsfo * days_outside_eca;
  const boiler_vlsfo_used = boiler_vlsfo * days_outside_eca;
  const total_vlsfo_used = me_vlsfo_used + dg_vlsfo_used + boiler_vlsfo_used;

  const me_mgo_used = me_mgo * days_eca;
  const dg_mgo_used = dg_mgo * days_eca;
  const boiler_mgo_used = boiler_mgo * days_eca;
  const total_mgo_used = me_mgo_used + dg_mgo_used + boiler_mgo_used;

  const rob_vlsfo_arrival = rob_vlsfo - total_vlsfo_used;
  const rob_mgo_arrival = rob_mgo - total_mgo_used;

  const vlsfo_status = rob_vlsfo_arrival < 0
    ? `WARNING: NOT ENOUGH VLSFO!\nVLSFO SHORTAGE: ${Math.abs(rob_vlsfo_arrival).toFixed(2)} MT`
    : "VLSFO STATUS: OK";

  const mgo_status = rob_mgo_arrival < 0
    ? `WARNING: NOT ENOUGH MGO!\nMGO SHORTAGE: ${Math.abs(rob_mgo_arrival).toFixed(2)} MT`
    : "MGO STATUS: OK";

  const result = `CHIEF ENGINEER FUEL CALCULATION

========================================
PASSAGE INFORMATION
========================================

Distance OUTSIDE ECA: ${distance_outside_eca.toFixed(2)} nm
Distance INSIDE ECA:  ${distance_eca.toFixed(2)} nm
Average speed:        ${speed.toFixed(2)} knots

Outside ECA time:     ${days_outside_eca.toFixed(2)} days
Inside ECA time:      ${days_eca.toFixed(2)} days
Total passage time:   ${total_days.toFixed(2)} days

========================================
VLSFO
========================================

ROB before passage:   ${rob_vlsfo.toFixed(2)} MT

Main Engine used:     ${me_vlsfo_used.toFixed(2)} MT
Diesel Generators:    ${dg_vlsfo_used.toFixed(2)} MT
Boiler:               ${boiler_vlsfo_used.toFixed(2)} MT

TOTAL VLSFO USED:     ${total_vlsfo_used.toFixed(2)} MT

ROB ON ARRIVAL:       ${rob_vlsfo_arrival.toFixed(2)} MT

${vlsfo_status}

========================================
MGO
========================================

ROB before passage:   ${rob_mgo.toFixed(2)} MT

Main Engine used:     ${me_mgo_used.toFixed(2)} MT
Diesel Generators:    ${dg_mgo_used.toFixed(2)} MT
Boiler:               ${boiler_mgo_used.toFixed(2)} MT

TOTAL MGO USED:       ${total_mgo_used.toFixed(2)} MT

ROB ON ARRIVAL:       ${rob_mgo_arrival.toFixed(2)} MT

${mgo_status}`;

  $("result").textContent = result;
  const card = $("resultCard");
  card.classList.remove("hidden", "ok", "warn");
  card.classList.add((rob_vlsfo_arrival < 0 || rob_mgo_arrival < 0) ? "warn" : "ok");
  card.scrollIntoView({ behavior: "smooth", block: "start" });

  localStorage.setItem("fuelcalc_last_inputs",
    JSON.stringify(Object.fromEntries(fieldIds.map(id => [id, $(id).value]))));
  localStorage.setItem("fuelcalc_last_result", result);
}

$("fuelForm").addEventListener("submit", (e) => {
  e.preventDefault();
  try { calculate(); }
  catch (err) { alert(err.message); }
});

$("newBtn").addEventListener("click", () => {
  fieldIds.forEach(id => $(id).value = "");
  $("result").textContent = "";
  $("resultCard").className = "card result-card hidden";
  localStorage.removeItem("fuelcalc_last_inputs");
  localStorage.removeItem("fuelcalc_last_result");
  $("rob_vlsfo").focus();
  window.scrollTo({top: 0, behavior: "smooth"});
});

$("pdfBtn").addEventListener("click", () => {
  if ($("resultCard").classList.contains("hidden")) {
    alert("Please make a calculation first.");
    return;
  }
  window.print();
});

window.addEventListener("load", () => {
  try {
    const saved = JSON.parse(localStorage.getItem("fuelcalc_last_inputs") || "{}");
    fieldIds.forEach(id => { if (saved[id] !== undefined) $(id).value = saved[id]; });
    const last = localStorage.getItem("fuelcalc_last_result");
    if (last) {
      $("result").textContent = last;
      $("resultCard").classList.remove("hidden");
    }
  } catch (_) {}

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }
});

function updateBadge() {
  $("offlineBadge").textContent = navigator.onLine ? "OFFLINE READY" : "OFFLINE MODE";
}
window.addEventListener("online", updateBadge);
window.addEventListener("offline", updateBadge);
updateBadge();
