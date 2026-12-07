"use strict";
// ===== Breathing & Lung Volume — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
// level 1: chest model
const vol = s => 2.5 + 0.35 * s.d + (s.ribs === "out" ? 0.6 : 0);
const flow = s => vol(s) > 2.5 + 1e-9 ? "in" : vol(s) < 2.5 - 1e-9 ? "out" : "none";
// level 2: spirometer
const vent = s => s.tv * s.rate, alv = s => Math.max(0, s.tv - 0.15) * s.rate;
// level 3: forced expiration
const COND = { healthy: { name: "healthy", fvc: 4.5, fev: 3.8, fevI: 3.8 }, asthma: { name: "asthma", fvc: 4.2, fev: 2.5, fevI: 3.4 }, emph: { name: "emphysema", fvc: 3.6, fev: 1.9, fevI: 2.1 } };
const fev = s => s.inh ? COND[s.cond].fevI : COND[s.cond].fev, fvc = s => COND[s.cond].fvc, ratio = s => r2(fev(s) / fvc(s));
function chest(s, show) {
  const w = s.ribs === "out" ? 1.12 : 1, dy = s.d * 9, lv = vol(s), ls = 0.75 + (lv - 2.5) * 0.22;
  let g = `<path d="M${285 - 130 * w},120 Q${285 - 150 * w},230 ${285 - 120 * w},330 L${285 + 120 * w},330 Q${285 + 150 * w},230 ${285 + 130 * w},120 Q285,80 ${285 - 130 * w},120Z" fill="#fff3e0" stroke="#bcaaa4" stroke-width="3"/>`;
  for (let i = 0; i < 5; i++) g += `<path d="M${285 - 128 * w},${140 + i * 36} Q285,${120 + i * 36} ${285 + 128 * w},${140 + i * 36}" fill="none" stroke="#d7ccc8" stroke-width="5"/>`;
  g += `<line x1="285" y1="60" x2="285" y2="150" stroke="#90a4ae" stroke-width="10"/><path d="M285,150 L240,180 M285,150 L330,180" stroke="#90a4ae" stroke-width="8"/>`;
  g += `<ellipse cx="${240 - 6 * ls}" cy="230" rx="${55 * ls}" ry="${80 * ls}" fill="#f48fb1" opacity=".85"/><ellipse cx="${330 + 6 * ls}" cy="230" rx="${55 * ls}" ry="${80 * ls}" fill="#f48fb1" opacity=".85"/>`;
  g += `<path d="M${285 - 120 * w},330 Q285,${250 + s.d * 18} ${285 + 120 * w},330" fill="none" stroke="#c62828" stroke-width="6"/>${T(285 + 150 * w, 330, "diaphragm", { s: 11, c: "#c62828", a: "start" })}`;
  g += T(285 + 150 * w, 150, "ribs " + (s.ribs === "out" ? "up & out" : "down & in"), { s: 11, c: "#8d6e63", a: "start" });
  if (show) { const f = flow(s); if (f !== "none") g += `<path d="M300,${f === "in" ? 40 : 100} v${f === "in" ? 50 : -50}" stroke="${f === "in" ? "#1565c0" : "#e65100"}" stroke-width="5"/><path d="M300,${f === "in" ? 96 : 44} l-8,${f === "in" ? -12 : 12} h16z" fill="${f === "in" ? "#1565c0" : "#e65100"}"/>` + T(316, 70, f === "in" ? "air in" : "air out", { s: 13, c: f === "in" ? "#1565c0" : "#e65100", a: "start" }); }
  return g;
}
function trace(s, x, y, w, h) { let d = ""; for (let i = 0; i <= 300; i++) { const t = i / 300 * 30, v = 2.5 + s.tv / 2 * Math.sin(2 * Math.PI * s.rate / 60 * t); d += (d ? "L" : "M") + (x + i / 300 * w).toFixed(1) + "," + (y + h - (v / 6) * h).toFixed(1); }
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fafbfc" stroke="#e0e6ea"/>`; [0, 2, 4, 6].forEach(v => g += T(x - 6, y + h - v / 6 * h + 4, v + " L", { s: 10, c: "#90a4ae", a: "end" })); [0, 10, 20, 30].forEach(t => g += T(x + t / 30 * w, y + h + 14, t + " s", { s: 10, c: "#90a4ae" }));
  return g + `<path d="${d}" fill="none" stroke="#1565c0" stroke-width="2.5"/>`; }
function forced(list, x, y, w, h, mini) { let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fafbfc" stroke="#e0e6ea"/>`;
  if (!mini) { [0, 1, 2, 3, 4, 5].forEach(v => g += T(x - 6, y + h - v / 5 * h + 4, v, { s: 10, c: "#90a4ae", a: "end" })); [0, 1, 2, 3, 4, 5, 6].forEach(t => g += T(x + t / 6 * w, y + h + 14, t + " s", { s: 10, c: "#90a4ae" })); g += `<line x1="${x + w / 6}" y1="${y}" x2="${x + w / 6}" y2="${y + h}" stroke="#b0bec5" stroke-dasharray="4 3"/>` + T(x + w / 6 + 4, y + 12, "1 s", { s: 10, c: "#78909c", a: "start" }); }
  list.forEach(o => { const k = -Math.log(1 - Math.min(0.995, o.fev / o.fvc)); let d = ""; for (let i = 0; i <= 120; i++) { const t = i / 120 * 6, v = o.fvc * (1 - Math.exp(-k * t)); d += (d ? "L" : "M") + (x + t / 6 * w).toFixed(1) + "," + (y + h - v / 5 * h).toFixed(1); } g += `<path d="${d}" fill="none" stroke="${o.col}" stroke-width="${mini ? 2.5 : 3}"/>`; });
  return g; }
function render(s) {
  const show = s.reveal, L = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  if (L === 1) g += chest(s, show);
  else if (L === 2) g += T(285, 48, "Spirometer trace (30 seconds)", { s: 14, c: "#37474f" }) + (show ? trace(s, 80, 70, 430, 290) : `<rect x="80" y="70" width="430" height="290" fill="#fafbfc" stroke="#e0e6ea"/>`);
  else g += T(285, 48, "Forced breath out (volume breathed out vs time)", { s: 14, c: "#37474f" }) + (show ? forced([{ fev: fev(s), fvc: fvc(s), col: "#c62828" }, { fev: 3.8, fvc: 4.5, col: "#b0bec5" }], 80, 70, 430, 290) + T(500, 82, "grey = healthy", { s: 11, c: "#90a4ae", a: "end" }) : `<rect x="80" y="70" width="430" height="290" fill="#fafbfc" stroke="#e0e6ea"/>`);
  if (!show) g += T(285, 425, "press ▶ to breathe", { s: 12, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, L === 1 ? "CHEST" : L === 2 ? "BREATHING" : "LUNG FUNCTION TEST", { s: 13, c: "#37474f" })}`;
  if (show) {
    if (L === 1) g += T(137, 66, "lung volume: " + fmt(r2(vol(s))) + " L", { s: 16, c: "#c2185b" }) + T(137, 92, "(resting 2.5 L)", { s: 11, c: "#78909c" }) + T(137, 120, flow(s) === "in" ? "pressure inside < air pressure → air in" : flow(s) === "out" ? "pressure inside > air pressure → air out" : "pressures equal → no air flow", { s: 11, c: "#37474f" });
    else if (L === 2) g += T(137, 64, "tidal volume: " + fmt(s.tv) + " L", { s: 13, c: "#37474f" }) + T(137, 86, "rate: " + s.rate + " breaths/min", { s: 13, c: "#37474f" }) + T(137, 116, "ventilation: " + fmt(r2(vent(s))) + " L/min", { s: 16, c: "#1565c0" }) + T(137, 142, "reaching the alveoli: " + fmt(r2(alv(s))) + " L/min", { s: 13, c: "#2e7d32" }) + T(137, 162, "(0.15 L each breath stays in the airways)", { s: 10, c: "#78909c" });
    else g += T(137, 64, COND[s.cond].name + (s.inh ? " + inhaler" : ""), { s: 14, c: "#37474f" }) + T(137, 92, "FEV₁ = " + fmt(fev(s)) + " L", { s: 14, c: "#c62828" }) + T(137, 114, "FVC = " + fmt(fvc(s)) + " L", { s: 14, c: "#37474f" }) + T(137, 142, "FEV₁ ÷ FVC = " + fmt(ratio(s)), { s: 16, c: ratio(s) < 0.7 ? "#c62828" : "#2e7d32" }) + T(137, 164, ratio(s) < 0.7 ? "below 0.7 → airways narrowed" : "normal (0.7 or more)", { s: 11, c: "#546e7a" });
  } else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += L === 1 ? T(137, 250, "Breathing in: diaphragm contracts", { s: 11, c: "#37474f" }) + T(137, 266, "and flattens; ribs move up and out", { s: 11, c: "#37474f" }) + T(137, 286, "→ volume ↑ → pressure ↓ → air in", { s: 11, c: "#1565c0" })
    : L === 2 ? T(137, 250, "ventilation = tidal volume × rate", { s: 12, c: "#37474f" }) + T(137, 272, "vital capacity ≈ 4.5 L (biggest breath)", { s: 11, c: "#546e7a" })
    : T(137, 250, "FEV₁: volume out in the first second", { s: 11, c: "#37474f" }) + T(137, 268, "FVC: total volume breathed out", { s: 11, c: "#37474f" }) + T(137, 290, "Inhalers relax the airway muscles", { s: 11, c: "#546e7a" }) + T(137, 306, "(asthma); emphysema damages alveoli", { s: 11, c: "#546e7a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return lv === 1 ? [
  { id: "d", type: "range", label: "Diaphragm moves down (− = pushed up)", min: -2, max: 4, step: 1, nudge: 1, unit: "cm", lock: lk("d") },
  { id: "ribs", type: "choice", label: "Intercostal muscles", options: [{ v: "in", label: "relaxed (ribs down)" }, { v: "out", label: "contract (ribs up & out)" }], lock: lk("ribs") }] : lv === 2 ? [
  { id: "tv", type: "range", label: "Tidal volume", min: 0.2, max: 3, step: 0.1, nudge: 0.1, unit: "L", lock: lk("tv") },
  { id: "rate", type: "range", label: "Breathing rate", min: 8, max: 40, step: 1, nudge: 1, unit: "per min", lock: lk("rate") }] : [
  { id: "cond", type: "choice", label: "Person", options: Object.keys(COND).map(v => ({ v, label: COND[v].name })), lock: lk("cond") },
  { id: "inh", type: "toggle", label: "Use a reliever inhaler first", lock: lk("inh") }]; };
const st = (lv, o) => Object.assign(lv === 1 ? { lv, d: 0, ribs: "in" } : lv === 2 ? { lv, tv: 0.5, rate: 12 } : { lv, cond: "healthy", inh: false }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 700); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => Math.abs(a - b) <= t;
const said = s => s.lv === 1 ? `Lung volume ${fmt(r2(vol(s)))} L — air ${flow(s) === "none" ? "doesn't move" : "flows " + flow(s)}.` : s.lv === 2 ? `Ventilation ${fmt(r2(vent(s)))} L/min, alveolar ${fmt(r2(alv(s)))} L/min.` : `FEV₁ ${fmt(fev(s))} L, FVC ${fmt(fvc(s))} L, ratio ${fmt(ratio(s))}.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🫁 Breathing challenge", prompt: "Set it up, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Inhaling: the diaphragm contracts (moves down) and the intercostal muscles lift the ribs → chest volume rises → pressure falls → air rushes in. Ventilation = tidal volume × breaths per minute. A forced breath test: FEV₁ ÷ FVC below 0.7 means narrowed airways." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("br-sim", diff, uses, mk);
const C = {
  dia: () => simQ(1, "Make air flow <b>into</b> the lungs using <b>only the diaphragm</b>.", st(1), s => ok(flow(s) === "in", "The diaphragm contracts and flattens: chest volume up, pressure down, air in.", said(s)), { d: 2 }, { lock: ["ribs"], wrong: { d: 0 } }),
  deep: () => simQ(1, "Take the <b>deepest</b> breath possible.", st(1), s => ok(near(vol(s), 4.5, 1e-9), "Diaphragm fully down AND ribs up and out: 4.5 L.", said(s)), { d: 4, ribs: "out" }, { wrong: { d: 4, ribs: "in" } }),
  out: () => simQ(1, "Breathe out <b>forcefully</b> — below the resting lung volume.", st(1, { d: 2 }), s => ok(vol(s) < 2.5 && s.ribs === "in", "Abdominal muscles push the diaphragm up: volume down, pressure up, air forced out.", said(s)), { d: -2 }, { lock: ["ribs"], wrong: { d: 0 } }),
  ribs: () => simQ(1, "The diaphragm stays relaxed. Breathe <b>in</b> using the <b>intercostal muscles</b>.", st(1), s => ok(flow(s) === "in", "External intercostals contract: ribs move up and out, chest volume rises.", said(s)), { ribs: "out" }, { lock: ["d"], wrong: { ribs: "in" } }),
  v6: () => simQ(2, "Resting at 12 breaths a minute. Make the ventilation <b>6 L/min</b>.", st(2, { tv: 0.3 }), s => ok(near(vent(s), 6, 0.01), "0.5 L × 12 = 6 L/min.", said(s)), { tv: 0.5 }, { lock: ["rate"], wrong: { tv: 0.6 } }),
  ex: () => simQ(2, "Running hard at 30 breaths a minute. Make the ventilation <b>60 L/min</b>.", st(2, { rate: 30 }), s => ok(near(vent(s), 60, 0.01), "2.0 L × 30 = 60 L/min — ten times the resting value.", said(s)), { tv: 2 }, { lock: ["rate"], wrong: { tv: 1.8 } }),
  alv: () => simQ(2, "12 breaths a minute. Get <b>4.2 L/min</b> of fresh air to the alveoli.", st(2, { tv: 0.3 }), s => ok(near(alv(s), 4.2, 0.01), "(0.5 − 0.15) × 12 = 4.2 L/min.", said(s)), { tv: 0.5 }, { lock: ["rate"], wrong: { tv: 0.4 } }),
  pant: () => simQ(2, "Breathe <b>30 times a minute</b> but keep the ventilation at <b>6 L/min</b>. (Then look at the alveolar air!)", st(2, { rate: 30 }), s => ok(near(vent(s), 6, 0.01), "0.2 L × 30 = 6 L/min — but only 1.5 L/min reaches the alveoli: shallow panting is inefficient.", said(s)), { tv: 0.2 }, { lock: ["rate"], wrong: { tv: 0.3 } }),
  asth: () => simQ(3, "Show an <b>asthma attack</b>: FEV₁ ÷ FVC below 0.7.", st(3), s => ok(s.cond === "asthma" && ratio(s) < 0.7, "Narrowed airways: air can't be pushed out quickly.", said(s)), { cond: "asthma" }, { lock: ["inh"], wrong: { cond: "healthy" } }),
  inh: () => simQ(3, "This person has asthma. Bring FEV₁ ÷ FVC back <b>above 0.7</b>.", st(3, { cond: "asthma" }), s => ok(ratio(s) >= 0.7, "The reliever inhaler relaxes the smooth muscle around the bronchioles.", said(s)), { inh: true }, { lock: ["cond"], wrong: { inh: false } }),
  emph: () => simQ(3, "The inhaler is used. Find the condition it <b>cannot fix</b> (ratio still below 0.7).", st(3, { inh: true }), s => ok(ratio(s) < 0.7, "Emphysema destroys alveoli and the elastic tissue — the damage is permanent.", said(s)), { cond: "emph" }, { lock: ["inh"], wrong: { cond: "asthma" } }),
  fvc: () => simQ(3, "Find the condition with the <b>smallest FVC</b> (least air breathed out in total).", st(3), s => ok(s.cond === "emph", "Emphysema: damaged, less elastic lungs hold and push out less air (3.6 L).", said(s)), { cond: "emph" }, { lock: ["inh"], wrong: { cond: "asthma" } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("br-pick", diff, 2, () => {
    if (diff === 1) { const parts = E.shuffle(["tr", "br", "al", "di"]), pos = { tr: [430, 40], br: [380, 110], al: [300, 170], di: [430, 270] }, NM = { tr: "trachea", br: "bronchus", al: "alveoli", di: "diaphragm" }, ask = choice(["al", "di", "tr"]);
      const Q = { al: "where <b>gas exchange</b> happens", di: "the muscle that <b>contracts and flattens</b> when you breathe in", tr: "the windpipe, held open by <b>rings of cartilage</b>" };
      return { kind: "pick", title: "👆 Parts of the breathing system", prompt: "Click " + Q[ask] + ".", answer: ["k" + parts.indexOf(ask)], names: Object.fromEntries(parts.map((p, i) => ["k" + i, NM[p]])),
        visual: s2 => svgW(`<line x1="430" y1="20" x2="430" y2="90" stroke="#90a4ae" stroke-width="12"/><path d="M430,90 L370,120 M430,90 L490,120" stroke="#90a4ae" stroke-width="9"/><ellipse cx="340" cy="170" rx="70" ry="80" fill="#f8bbd0"/><ellipse cx="520" cy="170" rx="70" ry="80" fill="#f8bbd0"/><path d="M250,265 Q430,225 610,265" fill="none" stroke="#c62828" stroke-width="6"/>` + parts.map((p, i) => `<g class="pk" data-k="k${i}"><circle cx="${pos[p][0]}" cy="${pos[p][1]}" r="17" fill="#5c6bc0" ${E.ring(s2["k" + i])}/>${T(pos[p][0], pos[p][1] + 5, "ABCD"[i], { s: 13, c: "#fff" })}</g>`).join("")),
        explain: "Trachea → bronchi → bronchioles → alveoli (gas exchange). The diaphragm sits under the lungs.", summary: "Breathing system" }; }
    if (diff === 2) { const segs = E.shuffle(["tv", "irv", "erv", "vc"]), NM = { tv: "tidal volume", irv: "inspiratory reserve volume", erv: "expiratory reserve volume", vc: "vital capacity" }, ask = choice(["tv", "vc"]);
      const X = { tv: 260, irv: 360, erv: 460, vc: 600 }, Y = { tv: [130, 170], irv: [60, 130], erv: [170, 230], vc: [60, 230] };
      let d = "M120,150"; for (let i = 0; i < 6; i++) d += ` q15,-20 30,0 t30,0`; d += " L330,60 L360,230 L390,150 q15,-20 30,0 t30,0 t30,0 t30,0";
      return { kind: "pick", title: "👆 Spirometer trace", prompt: `Click the arrow that shows the <b>${NM[ask]}</b>.`, answer: ["k" + segs.indexOf(ask)], names: Object.fromEntries(segs.map((g2, i) => ["k" + i, "arrow " + "ABCD"[i] + " (" + NM[g2] + ")"])),
        visual: s2 => svgW(`<path d="${d}" fill="none" stroke="#1565c0" stroke-width="3"/>` + segs.map((k, i) => `<g class="pk" data-k="k${i}"><line x1="${X[k]}" y1="${Y[k][0]}" x2="${X[k]}" y2="${Y[k][1]}" stroke="#e65100" stroke-width="3"/><circle cx="${X[k]}" cy="${(Y[k][0] + Y[k][1]) / 2}" r="15" fill="#e65100" ${E.ring(s2["k" + i])}/>${T(X[k], (Y[k][0] + Y[k][1]) / 2 + 5, "ABCD"[i], { s: 13, c: "#fff" })}</g>`).join("")),
        explain: "Tidal volume: a normal breath. Vital capacity: the deepest breath in to the deepest breath out.", summary: "Lung volumes" }; }
    const cs = E.shuffle([{ k: "h", fev: 3.8, fvc: 4.5, nm: "healthy" }, { k: "a", fev: 2.5, fvc: 4.2, nm: "asthma" }, { k: "e", fev: 1.9, fvc: 3.6, nm: "emphysema" }, { k: "ai", fev: 3.4, fvc: 4.2, nm: "asthma + inhaler" }]);
    return { kind: "pick", many: true, title: "👆 Narrowed airways?", prompt: "Click <b>every</b> forced-breath curve where FEV₁ ÷ FVC is <b>below 0.7</b>.", answer: cs.map((c, i) => c.fev / c.fvc < 0.7 ? "k" + i : null).filter(Boolean), names: Object.fromEntries(cs.map((c, i) => ["k" + i, c.nm])),
      visual: s2 => svgW(cs.map((c, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 44, "Curve " + "ABCD"[i], { s: 15, c: "#37474f" }) + forced([{ fev: c.fev, fvc: c.fvc, col: "#c62828" }], x + 18, 64, 160, 170, true) + T(x + 98, 256, `FEV₁ ${c.fev} L · FVC ${c.fvc} L`, { s: 11, c: "#546e7a" }), "k" + i, s2); }).join("")),
      explain: cs.map((c, i) => "ABCD"[i] + ": " + fmt(r2(c.fev / c.fvc))).join(", ") + ".", summary: "FEV₁/FVC" };
  }),
  num: diff => E.diaT("br-num", diff, 2, () => {
    if (diff === 1) { const tv = choice([0.4, 0.5, 0.6, 1.5, 2]), rate = choice([12, 15, 20, 30]), ans = r2(tv * rate);
      return { kind: "num", title: "🧮 Ventilation rate", prompt: `Tidal volume <b>${tv} L</b>, breathing rate <b>${rate} per minute</b>.`, visual: render(st(2, { tv, rate })), fields: [{ label: "Ventilation", unit: "L/min", answer: ans, tol: 0.05 }], explain: `${tv} × ${rate} = ${fmt(ans)} L/min.`, summary: "TV × rate" }; }
    if (diff === 2) { const c = choice(Object.keys(COND)), ans = Math.round(COND[c].fev / COND[c].fvc * 100);
      return { kind: "num", title: "🧮 FEV₁ ÷ FVC", prompt: `A patient breathes out <b>${COND[c].fev} L</b> in the first second and <b>${COND[c].fvc} L</b> in total. Give FEV₁ ÷ FVC as a percentage.`, visual: render(st(3, { cond: c, reveal: true })), fields: [{ label: "FEV₁ ÷ FVC", unit: "%", answer: ans, tol: 1 }], explain: `${COND[c].fev} ÷ ${COND[c].fvc} × 100 = ${ans}% ${ans < 70 ? "(below 70%: obstructed)" : "(normal)"}.`, summary: "Spirometry" }; }
    const v = choice([6, 8, 10, 40]), ans = r2(v * 0.05);
    return { kind: "num", title: "🧮 Oxygen absorbed", prompt: `Inhaled air is <b>21%</b> oxygen; exhaled air is <b>16%</b>. Ventilation is <b>${v} L/min</b>. How much oxygen is absorbed per minute?`, visual: render(st(2, { reveal: true })), fields: [{ label: "Oxygen", unit: "L/min", answer: ans, tol: 0.02 }], explain: `${v} × (0.21 − 0.16) = ${fmt(ans)} L/min.`, summary: "Gas exchange" };
  }),
  mcq: diff => E.diaT("br-mcq", diff, 2, () => { const q = choice([
      { ask: "Why does air enter the lungs when we breathe in?", ok: "Chest volume increases, so the pressure inside falls below atmospheric pressure", bad: ["The lungs suck air in by themselves", "Air pressure outside drops", "The diaphragm pushes air in"], ex: "Air moves from high to low pressure." },
      { ask: "How are alveoli adapted for gas exchange?", ok: "Huge surface area, walls one cell thick, and a good blood supply", bad: ["Thick walls and few capillaries", "They are made of cartilage", "They contain muscle"], ex: "Short diffusion distance and steep gradients." },
      { ask: "Why do we breathe faster and deeper during exercise?", ok: "To supply more oxygen and remove more carbon dioxide from respiring muscles", bad: ["To cool the lungs", "Because the lungs get smaller", "To stop the heart beating fast"], ex: "Ventilation can rise from 6 to over 100 L/min." },
      { ask: "Smoking damages the cilia in the airways. What happens as a result?", ok: "Mucus and microbes are not swept out, causing coughs and infections", bad: ["The lungs hold more air", "Gas exchange speeds up", "The diaphragm stops working"], ex: "'Smoker's cough' clears the mucus." },
      { ask: "In emphysema, the walls of the alveoli break down. This…", ok: "reduces the surface area for gas exchange", bad: ["increases the surface area", "makes the trachea wider", "has no effect on breathing"], ex: "Patients become breathless easily." },
      { ask: "What are the rings of cartilage in the trachea for?", ok: "To keep the airway open when the pressure falls", bad: ["To absorb oxygen", "To make mucus", "To pump air"], ex: "They stop it collapsing during breathing in." }]);
    return { kind: "mcq", title: "📘 Breathing ideas", prompt: "Think about pressure, volume and gas exchange.", visual: render(st(Math.min(3, diff), { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Breathing" }; })
};
const LEVELS = {
  1: { intro: "Breathing is a pressure change. Move the diaphragm and ribs to change the chest volume.", pool: () => [S(1, 1, C.dia), S(2, 1, C.ribs), S(2, 1, C.out), S(3, 1, C.deep), D.pick(1), D.mcq(2), D.mcq(1)] },
  2: { intro: "A spirometer measures each breath. Ventilation = tidal volume × breathing rate.", pool: () => [S(1, 1, C.v6), S(2, 1, C.ex), S(3, 1, C.alv), S(3, 1, C.pant), D.pick(2), D.num(1), D.num(3)] },
  3: { intro: "Doctors use a forced-breath test: FEV₁ ÷ FVC below 0.7 means the airways are narrowed.", pool: () => [S(1, 1, C.asth), S(2, 1, C.inh), S(3, 1, C.emph), S(3, 1, C.fvc), D.pick(3), D.num(2), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Move the diaphragm and the ribs. Press ▶ to see which way the air flows.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Breathe",
  goals: () => [{ txt: "Breathe in", test: (s, m) => m.i }, { txt: "Breathe out", test: (s, m) => m.o }, { txt: "Use the ribs", test: (s, m) => m.r }],
  track: (s, m, ran) => { if (!ran) return; if (flow(s) === "in") m.i = 1; if (flow(s) === "out") m.o = 1; if (s.ribs === "out") m.r = 1; },
  facts: () => "📘 Your lungs contain about <b>300–500 million alveoli</b> — spread flat, they would cover roughly half a tennis court."
});
E.start({ labId: "breathing", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🫁", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🫁", "💨", "🏃", "✨"],
  exploreDemo: () => [{ set: { d: 2, ribs: "in" }, run: true }, { set: { d: -2 }, run: true }, { set: { d: 0, ribs: "out" }, run: true }] });
})();
