"use strict";
// ===== The Mole & Avogadro — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const NA = 6.02e23, VM = 24;
const SUB = {
  C: { f: "C", name: "Carbon", M: 12, atoms: 1, unit: "atoms", col: "#37474f" },
  Mg: { f: "Mg", name: "Magnesium", M: 24, atoms: 1, unit: "atoms", col: "#cfd8dc" },
  Fe: { f: "Fe", name: "Iron", M: 56, atoms: 1, unit: "atoms", col: "#795548" },
  H2O: { f: "H₂O", name: "Water", M: 18, atoms: 3, unit: "molecules", col: "#64b5f6" },
  NaCl: { f: "NaCl", name: "Sodium chloride", M: 58.5, atoms: 2, unit: "formula units", col: "#fafafa" },
  CaCO3: { f: "CaCO₃", name: "Calcium carbonate", M: 100, atoms: 5, unit: "formula units", col: "#f5f5f5" },
  CO2: { f: "CO₂", name: "Carbon dioxide", M: 44, atoms: 3, unit: "molecules", col: "#b0bec5", gas: true },
  CH4: { f: "CH₄", name: "Methane", M: 16, atoms: 5, unit: "molecules", col: "#c5e1a5", gas: true },
  O2: { f: "O₂", name: "Oxygen", M: 32, atoms: 2, unit: "molecules", col: "#bbdefb", gas: true }
};
const KEYS = Object.keys(SUB);
const r3 = x => Math.round(x * 1000) / 1000;
const mol = s => s.m / SUB[s.sub].M;
const sci = x => { if (!x) return "0"; const e = Math.floor(Math.log10(x) + 1e-9), m = Math.round(x / Math.pow(10, e) * 100) / 100; return fmt(m) + " × 10" + String(e).split("").map(d => d === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join(""); };
// reactions for level 3
const RX = { Mg: { eq: "2Mg + O₂ → 2MgO", prod: "MgO", Mp: 40, ratio: 1, gas: null }, CaCO3: { eq: "CaCO₃ → CaO + CO₂", prod: "CaO", Mp: 56, ratio: 1, gas: "CO₂" } };
function render(s) {
  const S = SUB[s.sub], show = s.reveal, n = mol(s), rx = s.react && RX[s.sub];
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  // balance
  g += `<rect x="150" y="330" width="240" height="60" rx="10" fill="#455a64"/><rect x="200" y="345" width="140" height="32" rx="6" fill="#0b2e13"/>${T(270, 368, fmt(s.m) + " g", { s: 20, c: "#69f0ae" })}<rect x="170" y="318" width="200" height="12" rx="4" fill="#90a4ae"/>`;
  if (S.gas) { const h = Math.min(200, 30 + s.m * 2.5); g += `<rect x="225" y="${318 - h}" width="90" height="${h}" rx="12" fill="${S.col}" opacity=".5" stroke="#78909c" stroke-width="2"/>${T(270, 310 - h / 2, S.f + " gas", { s: 14, c: "#37474f" })}`; }
  else { const w = Math.min(180, 30 + Math.sqrt(s.m) * 14); g += `<path d="M${270 - w / 2},318 Q270,${318 - w * 0.7} ${270 + w / 2},318Z" fill="${S.col}" stroke="#78909c" stroke-width="2"/>`; }
  g += T(270, 56, S.name + " (" + S.f + "), M = " + S.M + " g/mol", { s: 15, c: "#37474f" });
  if (rx) g += T(270, 84, (s.sub === "Mg" ? "🔥 burned in oxygen: " : "🔥 heated strongly: ") + rx.eq, { s: 13, c: "#e65100" });
  // particle box (1 dot ≈ 0.05 mol)
  const dots = Math.min(60, Math.round(n * 20));
  g += `<rect x="60" y="110" width="80" height="80" rx="8" fill="#fafbfc" stroke="#cfd8dc"/>${T(100, 206, "particles", { s: 10, c: "#90a4ae" })}`;
  if (show) for (let i = 0; i < dots; i++) g += `<circle cx="${68 + (i % 8) * 9.4}" cy="${118 + Math.floor(i / 8) * 9.4}" r="3" fill="${S.gas ? "#78909c" : "#5c6bc0"}"/>`;
  if (!show) g += T(270, 420, "press ▶ to count the particles", { s: 12, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "COUNTING BY WEIGHING", { s: 13, c: "#37474f" })}`;
  if (show) {
    g += T(137, 62, "n = m ÷ M = " + fmt(s.m) + " ÷ " + S.M, { s: 12, c: "#546e7a" }) + T(137, 88, "= " + fmt(r3(n)) + " mol", { s: 20, c: "#e65100" });
    g += T(137, 118, sci(n * NA) + " " + S.unit, { s: 13, c: "#1565c0" }) + (S.atoms > 1 ? T(137, 138, "= " + sci(n * NA * S.atoms) + (S.unit === "formula units" ? " ions/atoms" : " atoms"), { s: 12, c: "#1565c0" }) : "");
    if (S.gas) g += T(137, 164, "volume at RTP: " + fmt(Math.round(n * VM * 100) / 100) + " dm³", { s: 14, c: "#2e7d32" });
    if (rx) { const np = n * rx.ratio; g += T(137, 194, "makes " + fmt(Math.round(np * rx.Mp * 100) / 100) + " g of " + rx.prod, { s: 14, c: "#6a1b9a" }) + (rx.gas ? T(137, 216, "and " + fmt(Math.round(np * VM * 100) / 100) + " dm³ of " + rx.gas, { s: 13, c: "#2e7d32" }) : ""); }
  } else g += T(137, 120, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 286, "1 mol = 6.02 × 10²³ particles", { s: 12, c: "#37474f" }) + T(137, 306, "(Avogadro's constant)", { s: 10, c: "#90a4ae" }) + T(137, 330, "n = m ÷ M", { s: 13, c: "#37474f" }) + T(137, 352, "1 mol of any gas = 24 dm³ at RTP", { s: 11, c: "#37474f" }) + T(137, 378, "each dot ≈ 0.05 mol", { s: 10, c: "#90a4ae" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "sub", type: "select", label: "Substance", options: KEYS.map(v => ({ v, label: SUB[v].name + " " + SUB[v].f + " (M = " + SUB[v].M + ")" })), lock: lk("sub") },
  { id: "m", type: "range", label: "Mass on the balance", min: 0, max: 120, step: 0.5, nudge: 0.5, unit: "g", lock: lk("m") },
  { id: "react", type: "toggle", label: "Burn / heat it (Mg or CaCO₃)", hide: () => lv < 3, lock: lk("react") }]; };
const st = (lv, o) => Object.assign({ lv, sub: "Fe", m: 10, react: false }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 700); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => Math.abs(a - b) <= t;
const said = s => `${fmt(s.m)} g of ${SUB[s.sub].f} = ${fmt(r3(mol(s)))} mol.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "⚖️ Mole challenge", prompt: "Weigh it out, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Moles n = mass ÷ molar mass (M from the relative atomic/formula mass). 1 mol contains 6.02 × 10²³ particles. Multiply by the atoms in the formula to count atoms. 1 mol of any gas fills 24 dm³ at room temperature and pressure." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("mo-sim", diff, uses, mk);
const C = {
  fe1: () => simQ(1, "Weigh out exactly <b>1 mole of iron</b>.", st(1, { m: 10 }), s => ok(near(mol(s), 1, 1e-9), "56 g — the relative atomic mass in grams.", said(s)), { m: 56 }, { lock: ["sub"], wrong: { m: 55 } }),
  w05: () => simQ(1, "Weigh out <b>0.5 mol of water</b>.", st(1, { sub: "H2O", m: 18 }), s => ok(near(mol(s), 0.5, 1e-9), "0.5 × 18 = 9 g.", said(s)), { m: 9 }, { lock: ["sub"], wrong: { m: 18 } }),
  c2: () => simQ(1, "Weigh out <b>2 mol of carbon</b>.", st(1, { sub: "C", m: 12 }), s => ok(near(mol(s), 2, 1e-9), "2 × 12 = 24 g.", said(s)), { m: 24 }, { lock: ["sub"], wrong: { m: 12 } }),
  m32: () => simQ(1, "The balance shows <b>32 g</b>. Choose the substance so that this is exactly <b>1 mole</b>.", st(1, { m: 32 }), s => ok(near(mol(s), 1, 1e-9), "Oxygen O₂: M = 2 × 16 = 32 g/mol.", said(s)), { sub: "O2" }, { lock: ["m"], wrong: { sub: "CH4" } }),
  co2: () => simQ(2, "Weigh out <b>6.02 × 10²³ molecules</b> of carbon dioxide.", st(2, { sub: "CO2", m: 10 }), s => ok(near(mol(s), 1, 1e-9), "That's 1 mole: 44 g.", said(s)), { m: 44 }, { lock: ["sub"], wrong: { m: 22 } }),
  mgHalf: () => simQ(2, "Weigh out <b>3.01 × 10²³ atoms</b> of magnesium.", st(2, { sub: "Mg", m: 24 }), s => ok(near(mol(s), 0.5, 1e-9), "Half of Avogadro's number = 0.5 mol = 12 g.", said(s)), { m: 12 }, { lock: ["sub"], wrong: { m: 24 } }),
  atoms: () => simQ(2, "Weigh out water that contains <b>1.806 × 10²⁴ atoms</b> in total.", st(2, { sub: "H2O", m: 54 }), s => ok(near(mol(s) * 3, 3, 1e-9), "3 mol of atoms ÷ 3 atoms per molecule = 1 mol of H₂O = 18 g.", said(s) + ` That's ${sci(mol(s) * NA * 3)} atoms.`), { m: 18 }, { lock: ["sub"], wrong: { m: 54 } }),
  caco3: () => simQ(2, "The balance shows <b>50 g</b>. Choose the substance so it is exactly <b>0.5 mol</b>.", st(2, { sub: "NaCl", m: 50 }), s => ok(near(mol(s), 0.5, 1e-9), "Calcium carbonate: M = 40 + 12 + 48 = 100.", said(s)), { sub: "CaCO3" }, { lock: ["m"], wrong: { sub: "NaCl" } }),
  v12: () => simQ(3, "Weigh out the carbon dioxide that fills <b>12 dm³</b> at RTP.", st(3, { sub: "CO2", m: 44 }), s => ok(near(mol(s) * VM, 12, 1e-9), "12 ÷ 24 = 0.5 mol → 0.5 × 44 = 22 g.", said(s)), { m: 22 }, { lock: ["sub", "react"], wrong: { m: 44 } }),
  ch4: () => simQ(3, "<b>8 g</b> of a gas fills <b>12 dm³</b> at RTP. Which gas is it?", st(3, { sub: "O2", m: 8 }), s => ok(SUB[s.sub].gas && near(mol(s) * VM, 12, 1e-9), "0.5 mol in 8 g → M = 16: methane.", said(s)), { sub: "CH4" }, { lock: ["m", "react"], wrong: { sub: "O2" } }),
  mgo: () => simQ(3, "Burn magnesium to make <b>10 g of magnesium oxide</b>.", st(3, { sub: "Mg", react: true, m: 12 }), s => ok(near(mol(s) * 40, 10, 1e-9), "10 ÷ 40 = 0.25 mol MgO ← 0.25 mol Mg = 6 g.", said(s) + ` → ${fmt(Math.round(mol(s) * 40 * 100) / 100)} g MgO.`), { m: 6 }, { lock: ["sub", "react"], wrong: { m: 5 } }),
  caco: () => simQ(3, "Heat calcium carbonate to give off <b>2.4 dm³</b> of CO₂ at RTP.", st(3, { sub: "CaCO3", react: true, m: 20 }), s => ok(near(mol(s) * VM, 2.4, 1e-9), "2.4 ÷ 24 = 0.1 mol CO₂ ← 0.1 mol CaCO₃ = 10 g.", said(s) + ` → ${fmt(Math.round(mol(s) * 2400) / 100)} dm³ CO₂.`), { m: 10 }, { lock: ["sub", "react"], wrong: { m: 5 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("mo-pick", diff, 2, () => {
    let pool, f = diff === 1 ? (p => p.m / SUB[p.sub].M) : diff === 2 ? (p => p.m / SUB[p.sub].M) : (p => p.m / SUB[p.sub].M * SUB[p.sub].atoms);
    for (let t = 0; t < 80; t++) { pool = E.shuffle(KEYS.slice()).slice(0, 4).map(k => ({ sub: k, m: choice([6, 9, 12, 16, 18, 22, 24, 32, 44, 56]) })); const v = pool.map(f).map(r3), mx = Math.max(...v); if (v.filter(x => x === mx).length === 1) break; }
    const v = pool.map(f), mx = Math.max(...v);
    const what = diff === 1 ? "the <b>most moles</b>" : diff === 2 ? "the <b>most particles</b> (molecules or formula units)" : "the <b>most atoms</b>";
    return { kind: "pick", title: "👆 Which has the most?", prompt: "Click the sample that contains " + what + ".", answer: ["k" + v.indexOf(mx)], names: Object.fromEntries(pool.map((p, i) => ["k" + i, p.m + " g " + SUB[p.sub].f])),
      visual: s2 => svgW(pool.map((p, i) => { const x = 15 + i * 212; return card(x, `<path d="M${x + 48},170 Q${x + 98},90 ${x + 148},170Z" fill="${SUB[p.sub].col}" stroke="#78909c" stroke-width="2"/>` + T(x + 98, 210, p.m + " g of " + SUB[p.sub].f, { s: 16, c: "#37474f" }) + T(x + 98, 236, "M = " + SUB[p.sub].M, { s: 13, c: "#1565c0" }), "k" + i, s2); }).join("")),
      explain: pool.map((p, i) => "ABCD"[i] + ": " + fmt(r3(p.m / SUB[p.sub].M)) + " mol" + (diff === 3 ? " × " + SUB[p.sub].atoms + " atoms" : "")).join("; ") + ".", summary: "Comparing amounts" };
  }),
  num: diff => E.diaT("mo-num", diff, 2, () => {
    const k = choice(diff === 3 ? ["CO2", "CH4", "O2"] : KEYS), m = choice([4, 8, 11, 16, 22, 36, 44, 88]), n = m / SUB[k].M;
    if (diff === 1) return { kind: "num", title: "🧮 Moles", prompt: `How many moles are in <b>${m} g</b> of ${SUB[k].name.toLowerCase()} (${SUB[k].f}, M = ${SUB[k].M})?`, visual: render(st(1, { sub: k, m })), fields: [{ label: "Moles", unit: "mol", answer: r3(n), tol: 0.002 }], explain: `${m} ÷ ${SUB[k].M} = ${fmt(r3(n))} mol.`, summary: "n = m/M" };
    if (diff === 2) { const ans = Math.round(n * 6.02 * 100) / 100;
      return { kind: "num", title: "🧮 Number of particles", prompt: `How many ${SUB[k].unit} are in <b>${m} g</b> of ${SUB[k].f} (M = ${SUB[k].M})? Give the answer in units of 10²³.`, visual: render(st(2, { sub: k, m })), fields: [{ label: "Particles", unit: "× 10²³", answer: ans, tol: Math.max(0.02, ans * 0.01) }], explain: `${fmt(r3(n))} mol × 6.02 × 10²³ = ${fmt(ans)} × 10²³.`, summary: "N = n × Nₐ" }; }
    const ans = Math.round(n * 24 * 100) / 100;
    return { kind: "num", title: "🧮 Gas volume", prompt: `What volume does <b>${m} g</b> of ${SUB[k].f} gas (M = ${SUB[k].M}) occupy at RTP? (24 dm³/mol)`, visual: render(st(3, { sub: k, m })), fields: [{ label: "Volume", unit: "dm³", answer: ans, tol: Math.max(0.02, ans * 0.01) }], explain: `${fmt(r3(n))} mol × 24 = ${fmt(ans)} dm³.`, summary: "V = n × 24" };
  }),
  mcq: diff => E.diaT("mo-mcq", diff, 2, () => { const q = choice([
      { ask: "Why do 12 g of carbon and 24 g of magnesium contain the same number of atoms?", ok: "Each is 1 mole, and a mole always contains 6.02 × 10²³ particles", bad: ["Magnesium atoms are smaller", "They have the same density", "Carbon atoms are heavier"], ex: "A Mg atom is twice as heavy as a C atom, so twice the mass has the same count." },
      { ask: "1 mol of H₂O contains how many atoms?", ok: "3 × 6.02 × 10²³", bad: ["6.02 × 10²³", "18 × 6.02 × 10²³", "2 × 6.02 × 10²³"], ex: "Each molecule has 2 H + 1 O." },
      { ask: "Why does 1 mol of every gas have the same volume at RTP?", ok: "Gas particles are so far apart that their own size hardly matters", bad: ["All gas molecules have the same mass", "Gases are weightless", "Gases have the same density"], ex: "Avogadro's law: equal volumes contain equal numbers of particles." },
      { ask: "The molar mass of CO₂ is…", ok: "44 g/mol", bad: ["28 g/mol", "12 g/mol", "32 g/mol"], ex: "12 + 2 × 16 = 44." },
      { ask: "Which contains the most molecules?", ok: "2 g of hydrogen gas (H₂)", bad: ["16 g of oxygen gas (O₂)", "14 g of nitrogen gas (N₂)", "22 g of CO₂"], ex: "2 g H₂ = 1 mol; the others are 0.5 mol." },
      { ask: "Chemists use moles because…", ok: "atoms are far too small and numerous to count one by one", bad: ["moles are lighter than grams", "atoms have no mass", "it makes reactions faster"], ex: "We count particles by weighing." }]);
    return { kind: "mcq", title: "📘 Mole ideas", prompt: "Think about moles, mass and particles.", visual: render(st(Math.min(3, diff), { sub: choice(KEYS), m: 24, reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "The mole" }; })
};
const LEVELS = {
  1: { intro: "Atoms are too small to count — so chemists weigh them. 1 mole is the relative formula mass in grams.", pool: () => [S(1, 1, C.fe1), S(2, 1, C.c2), S(2, 1, C.w05), S(3, 1, C.m32), D.pick(1), D.num(1), D.mcq(2)] },
  2: { intro: "One mole of anything contains 6.02 × 10²³ particles — Avogadro's constant.", pool: () => [S(1, 1, C.co2), S(2, 1, C.mgHalf), S(3, 1, C.atoms), S(3, 1, C.caco3), D.pick(2), D.num(2), D.mcq(3)] },
  3: { intro: "Use moles to predict gas volumes (24 dm³/mol at RTP) and the masses made in reactions.", pool: () => [S(1, 1, C.v12), S(2, 1, C.ch4), S(3, 1, C.mgo), S(3, 1, C.caco), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a substance and put some on the balance. Press ▶ to count the moles and particles.",
  state: () => st(3), controls: () => ctls(3), render, run, runLabel: "▶ Count",
  goals: () => [{ txt: "Weigh out exactly 1 mole of something", test: (s, m) => m.o }, { txt: "Weigh a gas and see its volume", test: (s, m) => m.g }, { txt: "Burn magnesium or heat calcium carbonate", test: (s, m) => m.r }],
  track: (s, m, ran) => { if (!ran) return; if (near(mol(s), 1, 1e-9)) m.o = 1; if (SUB[s.sub].gas && s.m > 0) m.g = 1; if (s.react && RX[s.sub] && s.m > 0) m.r = 1; },
  facts: () => "📘 Amedeo <b>Avogadro</b> suggested in 1811 that equal volumes of gases contain equal numbers of particles. His constant, 6.02 × 10²³, was named after him."
});
E.start({ labId: "mole", total: 7, plan: { sim: 4, dia: 3 }, emoji: "⚖️", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["⚖️", "🧪", "⚛️", "✨"],
  exploreDemo: () => [{ set: { sub: "Fe", m: 56, react: false }, run: true }, { set: { sub: "CO2", m: 22 }, run: true }, { set: { sub: "Mg", m: 6, react: true }, run: true }] });
})();
