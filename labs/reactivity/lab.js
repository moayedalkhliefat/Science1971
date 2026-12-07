"use strict";
// ===== Reactivity Series & Displacement — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r1 = x => Math.round(x * 10) / 10;
// reactivity series (most → least); E° used for the temperature rise; n = ion charge
const MET = {
  K: { name: "Potassium", E: -2.93, n: 1, col: "#b0bec5", water: 10, acid: "danger" },
  Na: { name: "Sodium", E: -2.71, n: 1, col: "#cfd8dc", water: 8, acid: "danger" },
  Ca: { name: "Calcium", E: -2.87, n: 2, col: "#eceff1", water: 5, acid: "danger" },
  Mg: { name: "Magnesium", E: -2.37, n: 2, col: "#e0e0e0", water: 0.3, acid: 6 },
  Al: { name: "Aluminium", E: -1.66, n: 3, col: "#dfe6e9", water: 0, acid: 3 },
  Zn: { name: "Zinc", E: -0.76, n: 2, col: "#90a4ae", water: 0, acid: 3 },
  Fe: { name: "Iron", E: -0.44, n: 2, col: "#6d4c41", water: 0, acid: 2 },
  Pb: { name: "Lead", E: -0.13, n: 2, col: "#546e7a", water: 0, acid: 0.3 },
  Cu: { name: "Copper", E: 0.34, n: 2, col: "#d35400", water: 0, acid: 0 },
  Ag: { name: "Silver", E: 0.80, n: 1, col: "#bdbdbd", water: 0, acid: 0 }
};
const ORDER = Object.keys(MET), rank = k => ORDER.indexOf(k);
const SOL = { water: { name: "Cold water", col: "#e3f2fd" }, hcl: { name: "Dilute hydrochloric acid", col: "#f1f8e9" }, MgSO4: { name: "Magnesium sulfate", ion: "Mg", col: "#f5f5f5" }, ZnSO4: { name: "Zinc sulfate", ion: "Zn", col: "#f5f5f5" }, FeSO4: { name: "Iron(II) sulfate", ion: "Fe", col: "#dcedc8" }, CuSO4: { name: "Copper(II) sulfate", ion: "Cu", col: "#64b5f6" }, AgNO3: { name: "Silver nitrate", ion: "Ag", col: "#fafafa" } };
const SKEYS = Object.keys(SOL);
const ION = { K: "K⁺", Na: "Na⁺", Ca: "Ca²⁺", Mg: "Mg²⁺", Al: "Al³⁺", Zn: "Zn²⁺", Fe: "Fe²⁺", Pb: "Pb²⁺", Cu: "Cu²⁺", Ag: "Ag⁺" };
const wet = k => ["K", "Na", "Ca"].includes(k);
// result: { kind: "water"|"acid"|"disp"|"none"|"danger"|"wateronly", rate, dT }
function result(s) { const m = MET[s.metal], so = SOL[s.sol];
  if (s.sol === "water") return m.water > 0 ? { kind: "water", rate: m.water, dT: m.water >= 5 ? 8 : 0.5 } : { kind: "none", rate: 0, dT: 0 };
  if (s.sol === "hcl") return m.acid === "danger" ? { kind: "danger", rate: 0, dT: 0 } : m.acid > 0 ? { kind: "acid", rate: m.acid, dT: r1(m.acid * 1.5) } : { kind: "none", rate: 0, dT: 0 };
  if (wet(s.metal)) return { kind: "wateronly", rate: m.water, dT: 8 };
  if (rank(s.metal) < rank(so.ion)) return { kind: "disp", rate: 3, dT: r1(6 * (MET[so.ion].E - m.E)) };
  return { kind: "none", rate: 0, dT: 0 };
}
const reacts = s => result(s).kind !== "none";
const gcd = (a, b) => b ? gcd(b, a % b) : a;
function ionic(m, x) { const a = MET[m].n, b = MET[x].n, l = a * b / gcd(a, b), cm = l / a, cx = l / b; const c = v => v > 1 ? v : "";
  return `${c(cm)}${m} + ${c(cx)}${ION[x]} → ${c(cm)}${ION[m]} + ${c(cx)}${x}`; }
function obs(s) { const r = result(s), m = MET[s.metal];
  if (r.kind === "danger") return ["⚠️ far too dangerous — explodes!", "never done in a school lab"];
  if (r.kind === "water") return r.rate >= 8 ? ["floats, fizzes, melts into a ball" + (s.metal === "K" ? ", lilac flame" : ""), `2${s.metal} + 2H₂O → 2${s.metal}OH + H₂`] : r.rate >= 5 ? ["sinks and fizzes steadily, solution turns cloudy", "Ca + 2H₂O → Ca(OH)₂ + H₂"] : ["a few tiny bubbles — very slow", "(reacts well with steam)"];
  if (r.kind === "acid") return [r.rate >= 6 ? "fizzes rapidly, gets warm" : r.rate >= 2 ? "steady bubbles of hydrogen" : "very slow, a few bubbles", `${s.metal} + acid → ${s.metal} chloride + hydrogen`];
  if (r.kind === "wateronly") return ["it reacts with the WATER instead (fizzing)", "no metal is displaced"];
  if (r.kind === "disp") { const x = SOL[s.sol].ion; return [`${MET[x].name.toLowerCase()} is deposited${x === "Cu" ? ", blue colour fades" : ""}`, ionic(s.metal, x)]; }
  return ["no reaction", s.sol === "hcl" ? "less reactive than hydrogen" : "the metal is not reactive enough"]; }
function render(s) {
  const show = s.reveal, r = result(s), so = SOL[s.sol], m = MET[s.metal];
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  let liq = so.col; if (show && r.kind === "disp" && so.ion === "Cu") liq = s.metal === "Fe" ? "#dcedc8" : "#e3f2fd"; if (show && r.kind === "disp" && so.ion === "Ag" && s.metal === "Cu") liq = "#bbdefb";
  g += `<path d="M150,120 V350 a14,14 0 0 0 14,14 H336 a14,14 0 0 0 14,-14 V120" fill="none" stroke="#78909c" stroke-width="3"/><rect x="152" y="170" width="196" height="192" rx="12" fill="${liq}" opacity=".8"/>`;
  const small = wet(s.metal) && (s.sol === "water" || r.kind === "wateronly");
  if (small) g += `<rect x="${show && r.rate >= 8 ? 225 : 235}" y="${show && r.rate >= 8 ? 162 : 320}" width="30" height="18" rx="8" fill="${m.col}" stroke="#546e7a"/>`;
  else { g += `<rect x="236" y="90" width="28" height="240" rx="4" fill="${m.col}" stroke="#546e7a" stroke-width="1.5"/>`; if (show && r.kind === "disp") { const x = SOL[s.sol].ion; g += `<rect x="232" y="175" width="36" height="155" rx="6" fill="${MET[x].col}" opacity=".85"/>` + (x === "Ag" ? Array.from({ length: 8 }, (_, i) => `<path d="M${236 + (i % 4) * 8},${190 + i * 16} l-10,-6 m10,6 l-8,8" stroke="#9e9e9e" stroke-width="2"/>`).join("") : ""); } }
  if (show && r.rate > 0 && r.kind !== "disp") for (let i = 0; i < Math.min(16, Math.round(r.rate * 2)); i++) g += `<circle cx="${200 + (i * 37) % 100}" cy="${330 - (i * 29) % 150}" r="${2.5 + (i % 3)}" fill="#fff" stroke="#90a4ae"/>`;
  if (show && s.metal === "K" && s.sol === "water") g += `<path d="M240,160 q-12,-30 0,-56 q14,28 0,56z" fill="#b388ff" opacity=".8"/>`;
  if (show && r.kind === "danger") g += T(250, 100, "💥 STOP!", { s: 26, c: "#c62828" });
  // thermometer
  const h = Math.min(170, (20 + (show ? r.dT : 0)) * 3.2); g += `<rect x="404" y="140" width="12" height="190" rx="6" fill="#fff" stroke="#90a4ae" stroke-width="2"/><rect x="407" y="${330 - h}" width="6" height="${h}" fill="#e53935"/><circle cx="410" cy="336" r="10" fill="#e53935"/>${T(424, 334 - h, fmt(r1(20 + (show ? r.dT : 0))) + " °C", { s: 12, c: "#c62828", a: "start" })}`;
  g += T(250, 392, m.name + " in " + so.name.toLowerCase(), { s: 14, c: "#37474f" });
  if (!show) g += T(250, 418, "press ▶ to add the metal", { s: 12, c: "#90a4ae" });
  else { const o = obs(s); g += T(250, 60, o[0], { s: 14, c: r.kind === "none" ? "#78909c" : r.kind === "danger" ? "#c62828" : "#2e7d32" }) + T(250, 418, o[1], { s: 13, c: "#1565c0" }); }
  // series panel
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 26, "REACTIVITY SERIES", { s: 12, c: "#37474f" })}${T(137, 42, "most reactive ↓", { s: 10, c: "#90a4ae" })}`;
  const list = ORDER.slice(0, 8).concat(["H"]).concat(ORDER.slice(8));
  list.forEach((k, i) => { const y = 54 + i * 31, me = k === s.metal, ion = SOL[s.sol].ion === k, h2 = k === "H"; g += `<rect x="16" y="${y}" width="243" height="26" rx="6" fill="${me ? "#fff3e0" : ion ? "#e3f2fd" : h2 ? "#fafafa" : "#f7f9fb"}" stroke="${me ? "#ff9800" : ion ? "#1e88e5" : "#eceff1"}" ${h2 ? 'stroke-dasharray="4 3"' : ""}/>${T(28, y + 18, h2 ? "(hydrogen)" : MET[k].name, { s: 12, c: h2 ? "#90a4ae" : "#37474f", a: "start" })}${me ? T(250, y + 18, "your metal", { s: 10, c: "#e65100", a: "end" }) : ion ? T(250, y + 18, "in solution", { s: 10, c: "#1565c0", a: "end" }) : ""}`; });
  g += T(137, 400, "A metal displaces any metal below it", { s: 10, c: "#546e7a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "metal", type: "select", label: "Metal", options: ORDER.map(v => ({ v, label: MET[v].name })), lock: lk("metal") },
  { id: "sol", type: "select", label: "Add it to", options: SKEYS.filter(k => lv >= 2 || k === "water" || k === "hcl").map(v => ({ v, label: SOL[v].name })), lock: lk("sol") }]; };
const st = (lv, o) => Object.assign({ lv, metal: "Zn", sol: lv >= 2 ? "CuSO4" : "hcl" }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => { const o = obs(s), r = result(s); return `${MET[s.metal].name} in ${SOL[s.sol].name.toLowerCase()}: ${o[0]}` + (r.dT ? ` (ΔT = ${fmt(r.dT)} °C).` : "."); };
const near = (a, b, t) => Math.abs(a - b) <= t;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🧪 Reactivity challenge", prompt: "Choose the metal and solution, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Metals above hydrogen react with dilute acid; only the most reactive react with cold water. A more reactive metal displaces a less reactive metal from its salt solution. The further apart the two metals are, the bigger the temperature rise (here ΔT ≈ 6 × the difference in E°)." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("rx-sim", diff, uses, mk);
const C = {
  ca: () => simQ(1, "Find the <b>least reactive</b> metal that still reacts <b>steadily</b> with cold water.", st(1, { sol: "water", metal: "Zn" }), s => ok(s.metal === "Ca", "Calcium fizzes steadily; magnesium barely reacts with cold water.", said(s)), { metal: "Ca" }, { lock: ["sol"], wrong: { metal: "Mg" } }),
  noAcid: () => simQ(1, "Find a metal that does <b>not</b> react with dilute hydrochloric acid.", st(1, { metal: "Mg" }), s => ok(!reacts(s), `${MET[s.metal].name} is below hydrogen in the series.`, said(s)), { metal: "Cu" }, { lock: ["sol"], wrong: { metal: "Pb" } }),
  fast: () => simQ(1, "Get the <b>fastest</b> reaction with acid that is <b>safe</b> to do in school.", st(1), s => ok(s.metal === "Mg", "Magnesium: rapid fizzing. K, Na and Ca would be far too violent.", result(s).kind === "danger" ? "Too dangerous!" : said(s)), { metal: "Mg" }, { lock: ["sol"], wrong: { metal: "Zn" } }),
  h2o: () => simQ(1, "Make <b>hydrogen</b> quickly from <b>cold water</b>.", st(1, { sol: "water", metal: "Fe" }), s => ok(result(s).kind === "water" && result(s).rate >= 5, "Group 1 and 2 metals react with water to make a hydroxide and hydrogen.", said(s)), { metal: "Na" }, { lock: ["sol"], wrong: { metal: "Mg" } }),
  cu: () => simQ(2, "Put a metal into copper(II) sulfate so that <b>copper metal</b> is deposited.", st(2, { metal: "Ag" }), s => ok(result(s).kind === "disp", `${MET[s.metal].name} is above copper, so it displaces it.`, result(s).kind === "wateronly" ? "That metal reacts with the water instead!" : said(s)), { metal: "Fe" }, { lock: ["sol"], wrong: { metal: "Ag" } }),
  ag: () => simQ(2, "Grow <b>silver crystals</b> on a metal in silver nitrate solution.", st(2, { sol: "AgNO3", metal: "Ag" }), s => ok(result(s).kind === "disp", "Silver is at the bottom — almost any metal displaces it. Copper gives a classic 'silver tree'.", said(s)), { metal: "Cu" }, { lock: ["sol"], wrong: { metal: "Ag" } }),
  feNo: () => simQ(2, "Find a solution that <b>iron does not react with</b>.", st(2, { metal: "Fe" }), s => ok(!reacts(s), "Iron is below zinc and magnesium, so it can't displace them.", said(s)), { sol: "ZnSO4" }, { lock: ["metal"], wrong: { sol: "CuSO4" } }),
  zn: () => simQ(2, "Choose a metal that <b>displaces zinc</b> from zinc sulfate.", st(2, { sol: "ZnSO4", metal: "Fe" }), s => ok(result(s).kind === "disp", `${MET[s.metal].name} is above zinc.`, result(s).kind === "wateronly" ? "That metal reacts with the water instead!" : said(s)), { metal: "Mg" }, { lock: ["sol"], wrong: { metal: "Fe" } }),
  big: () => simQ(3, "In copper(II) sulfate, get the <b>biggest temperature rise</b> from a displacement.", st(3), s => ok(s.metal === "Mg", "Magnesium is furthest above copper (that we can safely use): ΔT ≈ 16 °C.", said(s)), { metal: "Mg" }, { lock: ["sol"], wrong: { metal: "Al" } }),
  t66: () => simQ(3, "Choose a metal and solution that give a temperature rise of <b>6.6 °C</b> (±0.2).", st(3, { metal: "Fe" }), s => ok(result(s).kind === "disp" && near(result(s).dT, 6.6, 0.2), "Zinc in copper(II) sulfate: 6 × 1.10 = 6.6 °C — like a Daniell cell's 1.10 V.", said(s)), { metal: "Zn", sol: "CuSO4" }, { wrong: { metal: "Fe", sol: "CuSO4" } }),
  small: () => { const all = []; ORDER.forEach(m => SKEYS.forEach(so => { const r = result({ metal: m, sol: so }); if (r.kind === "disp") all.push(r.dT); })); const mn = Math.min(...all);
    return simQ(3, "Find the displacement reaction with the <b>smallest</b> temperature rise.", st(3, { metal: "Mg" }), s => ok(result(s).kind === "disp" && result(s).dT === mn, "Zinc in iron(II) sulfate: the two metals are close together in the series.", result(s).kind === "disp" ? `ΔT = ${fmt(result(s).dT)} °C — a smaller one exists.` : said(s)), { metal: "Zn", sol: "FeSO4" }, { wrong: { metal: "Cu", sol: "AgNO3" } }); },
  t97: () => simQ(3, "Choose a metal and solution that give a temperature rise of <b>9.7 °C</b> (±0.2).", st(3, { metal: "Fe" }), s => ok(result(s).kind === "disp" && near(result(s).dT, 9.66, 0.2), "Magnesium in zinc sulfate: 6 × 1.61 = 9.7 °C.", said(s)), { metal: "Mg", sol: "ZnSO4" }, { wrong: { metal: "Zn", sol: "AgNO3" } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const SAFE = ["Mg", "Al", "Zn", "Fe", "Pb", "Cu", "Ag"];
const D = {
  pick: diff => E.diaT("rx-pick", diff, 2, () => {
    if (diff === 1) { let pool; for (let t = 0; t < 80; t++) { pool = [0, 1, 2, 3].map(() => ({ metal: choice(SAFE), sol: choice(["MgSO4", "ZnSO4", "FeSO4", "CuSO4", "AgNO3"]) })).filter(p => SOL[p.sol].ion !== p.metal); const n = pool.filter(reacts).length; if (pool.length === 4 && n >= 1 && n <= 3) break; }
      return { kind: "pick", many: true, title: "👆 Displacement or not?", prompt: "Click <b>every</b> test tube where a <b>displacement</b> reaction happens.", answer: pool.map((p, i) => reacts(p) ? "k" + i : null).filter(Boolean), names: Object.fromEntries(pool.map((p, i) => ["k" + i, MET[p.metal].name + " + " + SOL[p.sol].name])),
        visual: s2 => svgW(pool.map((p, i) => { const x = 15 + i * 212; return card(x, `<path d="M${x + 70},50 V170 a28,28 0 0 0 56,0 V50" fill="${SOL[p.sol].col}" stroke="#78909c" stroke-width="3"/><rect x="${x + 92}" y="36" width="12" height="150" fill="${MET[p.metal].col}" stroke="#546e7a"/>` + T(x + 98, 230, MET[p.metal].name, { s: 14, c: "#37474f" }) + T(x + 98, 254, "in " + SOL[p.sol].name.toLowerCase(), { s: 12, c: "#78909c" }), "k" + i, s2); }).join("")),
        explain: "Displacement happens only when the metal is above the metal in the solution.", summary: "Displacement" }; }
    if (diff === 2) { const pool = E.shuffle(SAFE.slice()).slice(0, 4), want = choice(["most", "least"]), rk = pool.map(rank), ex = want === "most" ? Math.min(...rk) : Math.max(...rk);
      return { kind: "pick", title: "👆 Order of reactivity", prompt: `Click the <b>${want} reactive</b> metal.`, answer: ["k" + rk.indexOf(ex)], names: Object.fromEntries(pool.map((k, i) => ["k" + i, MET[k].name])),
        visual: s2 => svgW(pool.map((k, i) => { const x = 15 + i * 212; return card(x, `<rect x="${x + 58}" y="60" width="80" height="110" rx="10" fill="${MET[k].col}" stroke="#546e7a" stroke-width="2"/>` + T(x + 98, 128, k, { s: 30, c: "#263238" }) + T(x + 98, 214, MET[k].name, { s: 15, c: "#37474f" }), "k" + i, s2); }).join("")),
        explain: "Order: K, Na, Ca, Mg, Al, Zn, Fe, Pb, (H), Cu, Ag.", summary: "Reactivity series" }; }
    const slot = Math.floor(Math.random() * 4), clue = ["X displaces <b>magnesium</b> from magnesium sulfate.", "X displaces <b>zinc</b> but <b>not magnesium</b>.", "X displaces <b>copper</b> but <b>not zinc</b>.", "X does <b>not</b> displace copper."][slot];
    const ys = [40, 105, 170, 235], names = ["above magnesium", "between magnesium and zinc", "between zinc and copper", "below copper"];
    return { kind: "pick", title: "👆 Where does X go?", prompt: clue + " Click where metal X belongs in the series.", answer: ["k" + slot], names: Object.fromEntries(names.map((n, i) => ["k" + i, n])),
      visual: s2 => svgW(`<rect x="330" y="72" width="200" height="30" rx="8" fill="#e0e0e0"/>${T(430, 93, "Magnesium", { s: 15, c: "#37474f" })}<rect x="330" y="137" width="200" height="30" rx="8" fill="#90a4ae"/>${T(430, 158, "Zinc", { s: 15, c: "#fff" })}<rect x="330" y="202" width="200" height="30" rx="8" fill="#d35400"/>${T(430, 223, "Copper", { s: 15, c: "#fff" })}` + ys.map((y, i) => `<g class="pk" data-k="k${i}"><rect x="580" y="${y + 6}" width="120" height="26" rx="13" fill="#fff8e1" stroke="#ffb300" stroke-width="2" ${E.ring(s2["k" + i])}/>${T(640, y + 25, "X here?", { s: 13, c: "#e65100" })}</g>`).join("") + T(430, 40, "more reactive ↑", { s: 12, c: "#90a4ae" })),
      explain: "A metal displaces only metals below it, so X sits " + names[slot] + ".", summary: "Placing a metal" };
  }),
  num: diff => E.diaT("rx-num", diff, 2, () => {
    if (diff === 1) { const k = choice(["Mg", "Zn", "Fe"]), Mr = { Mg: 24, Zn: 65, Fe: 56 }[k], n = choice([0.05, 0.1, 0.2]), m = r1(n * Mr * 10) / 10;
      return { kind: "num", title: "🧮 Moles of metal", prompt: `How many moles are in <b>${fmt(m)} g</b> of ${MET[k].name.toLowerCase()}? (Ar = ${Mr})`, visual: render(st(2, { metal: k })), fields: [{ label: "Moles", unit: "mol", answer: Math.round(m / Mr * 1000) / 1000, tol: 0.002 }], explain: `${fmt(m)} ÷ ${Mr} = ${fmt(Math.round(m / Mr * 1000) / 1000)} mol.`, summary: "n = m/M" }; }
    if (diff === 2) { const k = choice(["Zn", "Fe", "Mg"]), Mr = { Mg: 24, Zn: 65, Fe: 56 }[k], m = choice([1.3, 2.8, 5.6, 6.5, 2.4]), ans = r1(m / Mr * 63.5 * 100) / 100;
      return { kind: "num", title: "🧮 Mass of copper", prompt: `<b>${m} g</b> of ${MET[k].name.toLowerCase()} (Ar ${Mr}) reacts completely with excess copper(II) sulfate. ${ionic(k, "Cu")}. What mass of copper (Ar 63.5) forms?`, visual: render(st(2, { metal: k, reveal: true })), fields: [{ label: "Mass of copper", unit: "g", answer: Math.round(m / Mr * 63.5 * 100) / 100, tol: 0.03 }], explain: `${m} ÷ ${Mr} = ${(m / Mr).toFixed(4)} mol → same moles of Cu × 63.5 = ${fmt(Math.round(m / Mr * 63.5 * 100) / 100)} g.`, summary: "Reacting masses" }; }
    const d = choice([4.7, 6.6, 9.7, 16.3]), ans = r1(50 * 4.18 * d) / 1;
    return { kind: "num", title: "🧮 Energy released", prompt: `A displacement in <b>50 cm³</b> of solution raises the temperature by <b>${d} °C</b>. Q = mcΔT with m = 50 g, c = 4.18 J/g°C.`, visual: render(st(3, { reveal: true })), fields: [{ label: "Energy", unit: "J", answer: Math.round(50 * 4.18 * d * 10) / 10, tol: 2 }], explain: `50 × 4.18 × ${d} = ${fmt(Math.round(50 * 4.18 * d * 10) / 10)} J.`, summary: "Q = mcΔT" };
  }),
  mcq: diff => E.diaT("rx-mcq", diff, 2, () => { const q = choice([
      { ask: "Why doesn't copper react with dilute hydrochloric acid?", ok: "Copper is less reactive than hydrogen", bad: ["Copper is a liquid", "The acid is too weak", "Copper is more reactive than hydrogen"], ex: "Only metals above hydrogen displace it from acids." },
      { ask: "In 'Mg + CuSO₄ → MgSO₄ + Cu', which species is oxidised?", ok: "Magnesium atoms (they lose electrons)", bad: ["Copper ions", "Sulfate ions", "Nothing — it is not redox"], ex: "Mg → Mg²⁺ + 2e⁻; Cu²⁺ + 2e⁻ → Cu." },
      { ask: "Why does aluminium seem less reactive than it really is?", ok: "It is covered by a thin, protective layer of aluminium oxide", bad: ["It is below iron", "It is a non-metal", "It does not have electrons"], ex: "Once the layer is broken it reacts quickly." },
      { ask: "Why can't sodium be used to displace copper from copper sulfate solution?", ok: "It reacts with the water in the solution first", bad: ["It is less reactive than copper", "It is too expensive", "It forms no ions"], ex: "Sodium + water → sodium hydroxide + hydrogen." },
      { ask: "Iron is extracted from its ore using carbon but aluminium is not, because…", ok: "aluminium is more reactive than carbon", bad: ["aluminium is less reactive than carbon", "carbon is a metal", "aluminium ore contains no oxygen"], ex: "Aluminium must be extracted by electrolysis." },
      { ask: "The further apart two metals are in the reactivity series…", ok: "the more energy is released when one displaces the other", bad: ["the slower the reaction", "the less heat is made", "the less likely they react"], ex: "This is also why their cell voltage is bigger." }]);
    return { kind: "mcq", title: "📘 Reactivity ideas", prompt: "Think about the reactivity series and electrons.", visual: render(st(2, { metal: choice(["Mg", "Zn", "Fe"]), reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Reactivity" }; })
};
const LEVELS = {
  1: { intro: "How quickly a metal reacts with water and acid shows its place in the reactivity series.", pool: () => [S(1, 1, C.noAcid), S(2, 1, C.fast), S(2, 1, C.h2o), S(3, 1, C.ca), D.pick(2), D.mcq(2), D.mcq(1)] },
  2: { intro: "A more reactive metal pushes a less reactive metal out of its salt solution — displacement.", pool: () => [S(1, 1, C.ag), S(2, 1, C.cu), S(2, 1, C.feNo), S(3, 1, C.zn), D.pick(1), D.pick(3), D.num(1)] },
  3: { intro: "Displacement releases energy. The further apart the metals, the bigger the temperature rise.", pool: () => [S(1, 1, C.big), S(2, 1, C.t66), S(3, 1, C.small), S(3, 1, C.t97), D.num(2), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a metal and a solution. Press ▶ to add the metal and watch what happens.",
  state: () => st(3), controls: () => ctls(3), render, run, runLabel: "▶ Add metal",
  goals: () => [{ txt: "Make a metal react with acid", test: (s, m) => m.a }, { txt: "Make a displacement reaction", test: (s, m) => m.d }, { txt: "Find a pair with no reaction", test: (s, m) => m.n }],
  track: (s, m, ran) => { if (!ran) return; const r = result(s); if (r.kind === "acid") m.a = 1; if (r.kind === "disp") m.d = 1; if (r.kind === "none") m.n = 1; },
  facts: () => "📘 The Statue of Liberty is copper. Its iron frame corroded where it touched the copper — a hidden displacement and cell reaction."
});
E.start({ labId: "reactivity", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🧪", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🧪", "⚗️", "🔥", "✨"],
  exploreDemo: () => [{ set: { metal: "Mg", sol: "hcl" }, run: true }, { set: { sol: "CuSO4" }, run: true }, { set: { metal: "Cu", sol: "ZnSO4" }, run: true }] });
})();
