"use strict";
// ===== Galvanic Cells — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r3 = x => Math.round(x * 1000) / 1000;
const M = {
  Mg: { name: "Magnesium", E: -2.37, n: 2, ion: "Mg²⁺", sol: "MgSO₄", col: "#cfd8dc", sc: "#eceff1" },
  Zn: { name: "Zinc", E: -0.76, n: 2, ion: "Zn²⁺", sol: "ZnSO₄", col: "#90a4ae", sc: "#eceff1" },
  Fe: { name: "Iron", E: -0.44, n: 2, ion: "Fe²⁺", sol: "FeSO₄", col: "#6d4c41", sc: "#e8f5e9" },
  Pb: { name: "Lead", E: -0.13, n: 2, ion: "Pb²⁺", sol: "Pb(NO₃)₂", col: "#546e7a", sc: "#eceff1" },
  Cu: { name: "Copper", E: 0.34, n: 2, ion: "Cu²⁺", sol: "CuSO₄", col: "#d35400", sc: "#64b5f6" },
  Ag: { name: "Silver", E: 0.80, n: 1, ion: "Ag⁺", sol: "AgNO₃", col: "#b0bec5", sc: "#f5f5f5" }
};
const KEYS = Object.keys(M);
const TAB = " <span class=\"muted small\">(E°: " + Object.keys(M).map(k => k + " " + (M[k].E > 0 ? "+" : "") + M[k].E.toFixed(2)).join(", ") + " V)</span>";
const half = (k, c) => M[k].E + 0.0592 / M[k].n * Math.log10(c);
const EL = s => half(s.L, s.cL), ER = s => half(s.R, s.cR);
const volt = s => s.bridge ? r3(Math.abs(EL(s) - ER(s))) : 0;
const anode = s => Math.abs(EL(s) - ER(s)) < 1e-9 ? null : EL(s) < ER(s) ? "L" : "R"; // lower potential = oxidised
const E0 = (a, b) => r3(Math.abs(M[a].E - M[b].E));
const vs = (s, v) => s.lv >= 3 ? v.toFixed(3) : v.toFixed(2);
const ox = k => `${k} → ${M[k].ion} + ${M[k].n}e⁻`, red = k => `${M[k].ion} + ${M[k].n}e⁻ → ${k}`;
function beaker(x, k, c, role, show) {
  const m = M[k], op = 0.35 + 0.15 * (Math.log10(c) + 3);
  let g = `<path d="M${x},150 V320 a14,14 0 0 0 14,14 H${x + 146} a14,14 0 0 0 14,-14 V150" fill="none" stroke="#78909c" stroke-width="3"/><rect x="${x + 2}" y="190" width="156" height="142" rx="12" fill="${m.sc}" opacity="${op}"/>`;
  g += `<rect x="${x + 62}" y="110" width="36" height="190" rx="3" fill="${m.col}" stroke="#37474f" stroke-width="1.5"/>${T(x + 80, 210, k, { s: 16, c: "#fff" })}`;
  g += T(x + 80, 352, `${m.sol} (${c} M)`, { s: 12, c: "#546e7a" });
  if (show && role) g += T(x + 80, 374, role === "a" ? "ANODE (−) oxidation" : "CATHODE (+) reduction", { s: 12, c: role === "a" ? "#c62828" : "#1565c0" }) + T(x + 80, 394, role === "a" ? ox(k) : red(k), { s: 12, c: "#37474f" }) + T(x + 80, 412, role === "a" ? "electrode loses mass" : "electrode gains mass", { s: 11, c: "#90a4ae" });
  return g;
}
function render(s) {
  const show = s.reveal, v = volt(s), an = s.bridge ? anode(s) : null;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="540" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += beaker(60, s.L, s.cL, an ? (an === "L" ? "a" : "c") : null, show) + beaker(360, s.R, s.cR, an ? (an === "R" ? "a" : "c") : null, show);
  g += `<path d="M140,110 V60 H250 M330,60 H440 V110" fill="none" stroke="#455a64" stroke-width="3"/><rect x="250" y="38" width="80" height="44" rx="8" fill="#263238"/>${T(290, 67, show ? vs(s, v) + " V" : "— V", { s: 16, c: "#69f0ae" })}`;
  if (s.bridge) g += `<path d="M195,215 V140 Q195,118 217,118 H363 Q385,118 385,140 V215" fill="none" stroke="#fff3e0" stroke-width="22"/><path d="M195,215 V140 Q195,118 217,118 H363 Q385,118 385,140 V215" fill="none" stroke="#ffb74d" stroke-width="2"/>${T(290, 112, "salt bridge (KNO₃)", { s: 11, c: "#e65100" })}`;
  else g += T(290, 130, "no salt bridge — circuit incomplete", { s: 12, c: "#c62828" });
  if (show && an && v > 0) { const dir = an === "L" ? 1 : -1; [175, 215, 365, 405].forEach(x => g += `<path d="M${x},60 l${10 * dir},0 m${-4 * dir},-4 l${4 * dir},4 l${-4 * dir},4" stroke="#1565c0" stroke-width="2.5" fill="none"/>`); g += T(195, 50, "e⁻ flow " + (dir > 0 ? "→" : "←"), { s: 12, c: "#1565c0" }); }
  if (!show) g += T(290, 418, "press ▶ to connect the voltmeter", { s: 13, c: "#90a4ae" });
  // table
  g += `<g transform="translate(575,20)"><rect width="265" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(132, 28, "STANDARD ELECTRODE POTENTIALS", { s: 11, c: "#37474f" })}`;
  KEYS.slice().reverse().forEach((k, i) => { const y = 50 + i * 30, on = k === s.L || k === s.R; g += `<rect x="14" y="${y - 2}" width="237" height="26" rx="6" fill="${on ? "#fff8e1" : "#fafbfc"}" stroke="${on ? "#ffb300" : "#eceff1"}"/>${T(24, y + 16, `${M[k].ion} + ${M[k].n}e⁻ ⇌ ${k}`, { s: 12, c: "#37474f", a: "start" })}${T(242, y + 16, (M[k].E > 0 ? "+" : "") + M[k].E.toFixed(2) + " V", { s: 12, c: "#37474f", a: "end" })}`; });
  g += T(132, 250, "E°cell = E°(cathode) − E°(anode)", { s: 12, c: "#37474f" });
  if (show) { const c = an === "L" ? s.R : s.L, a = an === "L" ? s.L : s.R;
    g += s.L === s.R ? T(132, 276, "same metal: E°cell = 0 — any voltage comes from the concentrations", { s: 10, c: "#1565c0" }) : an ? T(132, 276, `= ${M[c].E.toFixed(2)} − (${M[a].E.toFixed(2)}) = ${E0(a, c).toFixed(2)} V`, { s: 12, c: "#1565c0" }) : T(132, 276, "same potentials → 0 V", { s: 12, c: "#1565c0" }); }
  g += T(132, 304, "more negative metal = anode (−)", { s: 11, c: "#78909c" }) + T(132, 322, "electrons flow anode → cathode in the wire", { s: 11, c: "#78909c" });
  if (s.lv >= 3) g += T(132, 352, "Nernst: E = E° + (0.0592 ÷ n) log[ion]", { s: 11, c: "#6a1b9a" }) + T(132, 370, `left ${EL(s).toFixed(3)} V · right ${ER(s).toFixed(3)} V`, { s: 11, c: "#6a1b9a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const CONC = [0.001, 0.01, 0.1, 1].map(v => ({ v, label: String(v) }));
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "L", type: "select", label: "Left electrode", options: KEYS.map(v => ({ v, label: M[v].name + " in " + M[v].sol })), lock: lk("L") },
  { id: "R", type: "select", label: "Right electrode", options: KEYS.map(v => ({ v, label: M[v].name + " in " + M[v].sol })), lock: lk("R") },
  { id: "bridge", type: "toggle", label: "Salt bridge in place", lock: lk("bridge") },
  { id: "cL", type: "choice", label: "Left [ion] (M)", options: CONC, hide: () => lv < 3, lock: lk("cL") },
  { id: "cR", type: "choice", label: "Right [ion] (M)", options: CONC, hide: () => lv < 3, lock: lk("cR") }]; };
const st = (lv, o) => Object.assign({ lv, L: "Zn", R: "Cu", bridge: true, cL: 1, cR: 1 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => !s.bridge ? "No salt bridge: 0 V." : `${M[s.L].name} | ${M[s.R].name}: ${vs(s, volt(s))} V` + (anode(s) ? `, anode = ${M[anode(s) === "L" ? s.L : s.R].name}.` : ".");
const near = (a, b, t) => Math.abs(a - b) <= t;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🔋 Galvanic cell challenge", prompt: "Build the cell, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "The metal with the more negative E° is oxidised (anode, −) and loses mass; the other is the cathode (+), where metal is deposited. E°cell = E°cathode − E°anode. A salt bridge is needed to complete the circuit. Lower [ion] at the anode or higher [ion] at the cathode raises the voltage." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("gc-sim", diff, uses, mk);
const roleOf = (s, k) => { const a = anode(s); if (!a) return null; const an = a === "L" ? s.L : s.R; return k === an ? "a" : "c"; };
const C = {
  daniell: () => simQ(1, "The zinc–copper (Daniell) cell reads 0 V. Make it <b>produce a voltage</b>.", st(1, { bridge: false }), s => ok(volt(s) > 0, "The salt bridge lets ions flow, completing the circuit: 1.10 V.", said(s)), { bridge: true }, { lock: ["L", "R"], wrong: { bridge: false } }),
  fe078: () => simQ(1, "The left half-cell is <b>iron</b>. Choose the right electrode to make <b>0.78 V</b>.", st(1, { L: "Fe", R: "Ag" }), s => ok(near(volt(s), 0.78, 0.005), "Copper: 0.34 − (−0.44) = 0.78 V.", said(s)), { R: "Cu" }, { lock: ["L", "bridge"], wrong: { R: "Ag" } }),
  biggest: () => simQ(1, "Build the cell with the <b>biggest voltage</b> possible.", st(1), s => ok(near(volt(s), 3.17, 0.005), "Magnesium and silver: 0.80 − (−2.37) = 3.17 V — the furthest apart in the table.", said(s)), { L: "Mg", R: "Ag" }, { lock: ["bridge"], wrong: { L: "Mg", R: "Cu" } }),
  flowRL: () => simQ(1, "Left is <b>copper</b>. Choose the right electrode so electrons flow in the wire from <b>right to left</b>.", st(1, { L: "Cu", R: "Ag" }), s => ok(volt(s) > 0 && anode(s) === "R", `${M[s.R].name} is more negative than copper, so it is the anode and pushes electrons out.`, said(s)), { R: "Zn" }, { lock: ["L", "bridge"], wrong: { R: "Ag" } }),
  v047: () => simQ(2, "Build a cell that gives <b>0.47 V</b>.", st(2), s => ok(near(volt(s), 0.47, 0.005), "Lead and copper: 0.34 − (−0.13) = 0.47 V.", said(s)), { L: "Pb", R: "Cu" }, { lock: ["bridge"], wrong: { L: "Cu", R: "Ag" } }),
  pbLose: () => simQ(2, "Left is <b>lead</b>. Choose the right electrode so the <b>lead electrode loses mass</b>.", st(2, { L: "Pb", R: "Mg" }), s => ok(volt(s) > 0 && roleOf(s, "Pb") === "a", `Lead is the anode here: Pb → Pb²⁺ + 2e⁻.`, roleOf(s, "Pb") === "c" ? "Lead is the cathode — it gains mass." : said(s)), { R: "Cu" }, { lock: ["L", "bridge"], wrong: { R: "Zn" } }),
  znGain: () => simQ(2, "Left is <b>zinc</b>. Choose the right electrode so <b>zinc metal is deposited</b> on the zinc electrode.", st(2, { L: "Zn", R: "Cu" }), s => ok(volt(s) > 0 && roleOf(s, "Zn") === "c", "Only magnesium is more reactive: Zn²⁺ + 2e⁻ → Zn at the cathode.", roleOf(s, "Zn") === "a" ? "Zinc is the anode — it dissolves." : said(s)), { R: "Mg" }, { lock: ["L", "bridge"], wrong: { R: "Fe" } }),
  small: () => simQ(2, "Using two <b>different</b> metals, build the cell with the <b>smallest voltage</b>.", st(2), s => ok(s.L !== s.R && near(volt(s), 0.31, 0.005), "Iron and lead: −0.13 − (−0.44) = 0.31 V.", s.L === s.R ? "Use two different metals." : said(s)), { L: "Fe", R: "Pb" }, { lock: ["bridge"], wrong: { L: "Zn", R: "Fe" } }),
  concCell: () => simQ(3, "Both electrodes are <b>copper</b>. Change a concentration to get <b>at least 0.050 V</b>.", st(3, { L: "Cu", R: "Cu" }), s => ok(volt(s) >= 0.05, "A concentration cell: (0.0592 ÷ 2) × log(1 ÷ 0.001) = 0.089 V.", said(s)), { cL: 0.001 }, { lock: ["L", "R", "bridge"], wrong: { cL: 0.1 } }),
  raise: () => simQ(3, "Daniell cell (Zn | Cu). Change one concentration to raise the voltage to <b>at least 1.150 V</b>.", st(3), s => ok(volt(s) >= 1.15, "Less Zn²⁺ at the anode drives the oxidation: 1.10 + 0.0592 = 1.159 V.", said(s)), { cL: 0.01 }, { lock: ["L", "R", "bridge"], wrong: { cR: 0.01 } }),
  v104: () => simQ(3, "Daniell cell (Zn | Cu). Make it give <b>1.041 V</b> (±0.005).", st(3), s => ok(near(volt(s), 1.041, 0.005), "[Cu²⁺] = 0.01 M: 1.10 − (0.0592 ÷ 2) × log(1 ÷ 0.01) = 1.041 V.", said(s)), { cR: 0.01 }, { lock: ["L", "R", "bridge"], wrong: { cR: 0.1 } }),
  ag040: () => simQ(3, "Copper | silver cell. Change one concentration to get <b>0.401 V</b> (±0.005).", st(3, { L: "Cu", R: "Ag" }), s => ok(near(volt(s), 0.401, 0.005), "[Ag⁺] = 0.1 M: E(Ag) = 0.80 − 0.0592 = 0.741 V → 0.741 − 0.34 = 0.401 V.", said(s)), { cR: 0.1 }, { lock: ["L", "R", "bridge"], wrong: { cL: 0.1 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const mini = (x, a, b) => `<rect x="${x + 22}" y="110" width="66" height="90" rx="8" fill="${M[a].sc}" stroke="#78909c" stroke-width="2"/><rect x="${x + 108}" y="110" width="66" height="90" rx="8" fill="${M[b].sc}" stroke="#78909c" stroke-width="2"/><rect x="${x + 48}" y="80" width="14" height="100" fill="${M[a].col}"/><rect x="${x + 134}" y="80" width="14" height="100" fill="${M[b].col}"/><path d="M${x + 55},80 V62 H${x + 141} V80" fill="none" stroke="#455a64" stroke-width="2"/>${T(x + 55, 228, a, { s: 16, c: "#37474f" })}${T(x + 141, 228, b, { s: 16, c: "#37474f" })}${T(x + 98, 252, "left | right", { s: 11, c: "#90a4ae" })}`;
const D = {
  pick: diff => E.diaT("gc-pick", diff, 2, () => {
    if (diff === 1) { let pool, want = choice(["largest", "smallest"]);
      for (let t = 0; t < 60; t++) { pool = [0, 1, 2, 3].map(() => E.shuffle(KEYS.slice()).slice(0, 2)); const v = pool.map(p => E0(p[0], p[1])); const ex = want === "largest" ? Math.max(...v) : Math.min(...v); if (v.filter(x => x === ex).length === 1 && new Set(v).size === 4) break; }
      const v = pool.map(p => E0(p[0], p[1])), ex = want === "largest" ? Math.max(...v) : Math.min(...v);
      return { kind: "pick", title: "👆 Which cell?", prompt: `Click the cell with the <b>${want}</b> voltage (all 1 M, salt bridge in place).` + TAB, answer: ["k" + v.indexOf(ex)], names: Object.fromEntries(pool.map((p, i) => ["k" + i, p.join(" | ")])),
        visual: s2 => svgW(pool.map((p, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 46, "Cell " + "ABCD"[i], { s: 15, c: "#37474f" }) + mini(x, p[0], p[1]), "k" + i, s2); }).join("")),
        explain: pool.map((p, i) => "ABCD"[i] + " " + E0(p[0], p[1]).toFixed(2) + " V").join(", ") + ".", summary: "Comparing E°cell" }; }
    if (diff === 2) { let others = E.shuffle(["Mg", "Zn", "Fe", "Pb"]).slice(0, 3).concat(["Ag"]); others = E.shuffle(others); const pool = others.map(o => Math.random() < 0.5 ? ["Cu", o] : [o, "Cu"]);
      return { kind: "pick", many: true, title: "👆 Copper as the cathode", prompt: "Click <b>every</b> cell in which <b>copper is the cathode</b> (+) and gains mass." + TAB, answer: pool.map((p, i) => M[p[0] === "Cu" ? p[1] : p[0]].E < 0.34 ? "k" + i : null).filter(Boolean), names: Object.fromEntries(pool.map((p, i) => ["k" + i, p.join(" | ")])),
        visual: s2 => svgW(pool.map((p, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 46, "Cell " + "ABCD"[i], { s: 15, c: "#37474f" }) + mini(x, p[0], p[1]), "k" + i, s2); }).join("")),
        explain: "Copper is the cathode whenever the other metal has a more negative E° — every metal here except silver.", summary: "Anode and cathode" }; }
    let pool; for (let t = 0; t < 60; t++) { pool = [0, 1, 2, 3].map(() => E.shuffle(KEYS.slice()).slice(0, 2)); const n = pool.filter(p => M[p[0]].E < M[p[1]].E).length; if (n >= 1 && n <= 3) break; }
    return { kind: "pick", many: true, title: "👆 Electron flow", prompt: "Click <b>every</b> cell in which electrons flow through the wire from <b>left to right</b>." + TAB, answer: pool.map((p, i) => M[p[0]].E < M[p[1]].E ? "k" + i : null).filter(Boolean), names: Object.fromEntries(pool.map((p, i) => ["k" + i, p.join(" | ")])),
      visual: s2 => svgW(pool.map((p, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 46, "Cell " + "ABCD"[i], { s: 15, c: "#37474f" }) + mini(x, p[0], p[1]), "k" + i, s2); }).join("")),
      explain: "Electrons leave the anode — the metal with the more negative E° — and flow to the cathode.", summary: "Electron flow" };
  }),
  num: diff => E.diaT("gc-num", diff, 2, () => {
    if (diff === 1) { const p = E.shuffle(KEYS.slice()).slice(0, 2);
      return { kind: "num", title: "🧮 Cell voltage", prompt: `Calculate E°cell for a <b>${M[p[0]].name} | ${M[p[1]].name}</b> cell (1 M solutions).`, visual: render(st(2, { L: p[0], R: p[1] })), fields: [{ label: "E°cell", unit: "V", answer: E0(p[0], p[1]), tol: 0.01 }], explain: `Higher − lower: ${Math.max(M[p[0]].E, M[p[1]].E).toFixed(2)} − (${Math.min(M[p[0]].E, M[p[1]].E).toFixed(2)}) = ${E0(p[0], p[1]).toFixed(2)} V.`, summary: "E°cell" }; }
    if (diff === 2) { const x = choice([["Nickel", "Ni", -0.25], ["Tin", "Sn", -0.14], ["Chromium", "Cr", -0.74], ["Cobalt", "Co", -0.28]]), v = r3(0.34 - x[2]);
      return { kind: "num", title: "🧮 Unknown electrode potential", prompt: `A <b>${x[0]} | Copper</b> cell reads <b>${v.toFixed(2)} V</b>, and ${x[0].toLowerCase()} is the anode. E°(Cu²⁺/Cu) = +0.34 V. Find E° for ${x[1]}.`, visual: render(st(2, { L: "Zn", R: "Cu" })), fields: [{ label: `E°(${x[1]})`, unit: "V", answer: x[2], tol: 0.01 }], explain: `E°anode = E°cathode − E°cell = 0.34 − ${v.toFixed(2)} = ${x[2].toFixed(2)} V.`, summary: "Finding E°" }; }
    const c = choice([["Zn", 0.01, 1], ["Zn", 0.1, 1], ["Cu", 1, 0.1], ["Cu", 1, 0.01]]), s = st(3, { cL: c[1], cR: c[2] }), v = volt(s);
    return { kind: "num", title: "🧮 Nernst equation", prompt: `Daniell cell with <b>[Zn²⁺] = ${c[1]} M</b> and <b>[Cu²⁺] = ${c[2]} M</b>. Use E = 1.10 − (0.0592 ÷ 2) × log([Zn²⁺] ÷ [Cu²⁺]).`, visual: render(s), fields: [{ label: "Cell voltage", unit: "V", answer: v, tol: 0.003 }], explain: `log(${c[1]} ÷ ${c[2]}) = ${Math.log10(c[1] / c[2])}; E = 1.10 − 0.0296 × (${Math.log10(c[1] / c[2])}) = ${v.toFixed(3)} V.`, summary: "Nernst" };
  }),
  mcq: diff => E.diaT("gc-mcq", diff, 2, () => { const q = choice([
      { ask: "What is the job of the salt bridge?", ok: "It lets ions move between the half-cells to keep them electrically neutral", bad: ["It carries electrons between the beakers", "It stops the metals reacting", "It increases E°cell"], ex: "Electrons travel in the wire; ions travel through the salt bridge." },
      { ask: "At the anode of a galvanic cell…", ok: "the metal is oxidised and loses electrons", bad: ["metal ions gain electrons", "hydrogen is always made", "nothing happens"], ex: "Oxidation at the anode, reduction at the cathode (An Ox, Red Cat)." },
      { ask: "Why is magnesium bolted to steel ships (sacrificial protection)?", ok: "Magnesium has a more negative E°, so it is oxidised instead of iron", bad: ["Magnesium makes the ship lighter", "Magnesium is a good paint", "It stops electrons moving"], ex: "Mg is the anode and corrodes; iron becomes the cathode." },
      { ask: "Which change raises the voltage of a Zn | Cu cell?", ok: "Increasing [Cu²⁺] in the cathode half-cell", bad: ["Increasing [Zn²⁺]", "Using bigger electrodes", "Removing the salt bridge"], ex: "More Cu²⁺ pushes the reduction forward (Le Chatelier / Nernst)." },
      { ask: "A cell 'goes flat' when…", ok: "the reaction reaches equilibrium, so the voltage becomes 0", bad: ["all the electrons are used up", "the wire gets too hot", "the salt bridge turns blue"], ex: "At equilibrium E = 0 and no more net reaction happens." },
      { ask: "In the wire, electrons flow from…", ok: "the anode (−) to the cathode (+)", bad: ["the cathode to the anode", "the salt bridge to the anode", "the voltmeter to both electrodes"], ex: "The more negative electrode pushes electrons out." }]);
    return { kind: "mcq", title: "📘 Electrochemistry ideas", prompt: "Think about oxidation, reduction and E° values.", visual: render(st(2, { L: choice(["Zn", "Fe", "Mg"]), R: choice(["Cu", "Ag"]), reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Galvanic cells" }; })
};
const LEVELS = {
  1: { intro: "Two metals in their own salt solutions, joined by a wire and a salt bridge, make a battery.", pool: () => [S(1, 1, C.daniell), S(2, 1, C.fe078), S(2, 1, C.flowRL), S(3, 1, C.biggest), D.pick(1), D.num(1), D.mcq(2)] },
  2: { intro: "The more negative metal is the anode: it dissolves. Metal is deposited on the cathode.", pool: () => [S(1, 1, C.pbLose), S(2, 1, C.v047), S(2, 1, C.znGain), S(3, 1, C.small), D.pick(2), D.num(2), D.mcq(3)] },
  3: { intro: "Concentration changes the voltage too — the Nernst equation: E = E° + (0.0592 ÷ n) log[ion].", pool: () => [S(1, 1, C.concCell), S(2, 1, C.raise), S(3, 1, C.v104), S(3, 1, C.ag040), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Pick two half-cells, put the salt bridge in and read the voltmeter. Change the concentrations too.",
  state: () => st(3), controls: () => ctls(3), render, run, runLabel: "▶ Connect",
  goals: () => [{ txt: "Get a voltage from two different metals", test: (s, m) => m.v }, { txt: "Remove the salt bridge and see 0 V", test: (s, m) => m.b }, { txt: "Build two cells with different voltages", test: (s, m) => (m.l || []).length >= 2 }],
  track: (s, m, ran) => { if (!ran) return; const v = volt(s); if (v > 0 && s.L !== s.R) m.v = 1; if (!s.bridge) m.b = 1; m.l = m.l || []; if (v > 0 && !m.l.includes(v)) m.l.push(v); },
  facts: () => "📘 Alessandro <b>Volta</b> built the first battery in 1800 from zinc and copper discs. John <b>Daniell</b>'s 1836 cell powered early telegraphs."
});
E.start({ labId: "galvanic", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🔋", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🔋", "⚡", "🧪", "✨"],
  exploreDemo: () => [{ set: { L: "Zn", R: "Cu", bridge: true }, run: true }, { set: { bridge: false }, run: true }, { set: { L: "Mg", R: "Ag", bridge: true }, run: true }] });
})();
