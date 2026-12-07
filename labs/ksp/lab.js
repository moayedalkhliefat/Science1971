"use strict";
// ===== Salts & Solubility (Ksp) — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const SALT = {
  AgCl: { f: "AgCl", K: 1.8e-10, a: 1, b: 1, cat: "Ag⁺", an: "Cl⁻", M: 143.4, col: "#f5f5f5", cn: "white" },
  BaSO4: { f: "BaSO₄", K: 1.1e-10, a: 1, b: 1, cat: "Ba²⁺", an: "SO₄²⁻", M: 233.4, col: "#fafafa", cn: "white" },
  CaF2: { f: "CaF₂", K: 3.9e-11, a: 1, b: 2, cat: "Ca²⁺", an: "F⁻", M: 78.1, col: "#eceff1", cn: "white" },
  PbI2: { f: "PbI₂", K: 7.1e-9, a: 1, b: 2, cat: "Pb²⁺", an: "I⁻", M: 461, col: "#fdd835", cn: "bright yellow" },
  Ag2CrO4: { f: "Ag₂CrO₄", K: 1.1e-12, a: 2, b: 1, cat: "Ag⁺", an: "CrO₄²⁻", M: 331.7, col: "#b23c17", cn: "brick red" }
};
const KEYS = Object.keys(SALT), CONC = [1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 0.1];
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sci = (x, d) => { if (x === 0) return "0"; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9), m = x / Math.pow(10, e); const ms = (Math.round(m * Math.pow(10, d == null ? 2 : d)) / Math.pow(10, d == null ? 2 : d)).toString(); if (e === 0) return ms; return (ms === "1" ? "" : ms + " × ") + "10" + String(e).split("").map(c => SUP[c]).join(""); };
const Qmix = s => { const S = SALT[s.salt]; return Math.pow(s.cat, S.a) * Math.pow(s.an, S.b); };
const ppt = s => Qmix(s) > SALT[s.salt].K;
const s0 = k => { const S = SALT[k]; return Math.pow(S.K / (Math.pow(S.a, S.a) * Math.pow(S.b, S.b)), 1 / (S.a + S.b)); };
// molar solubility with an optional common ion (solved by bisection)
const sol = s => { const S = SALT[s.salt], cc = s.add === "cat" ? s.ac : 0, ca = s.add === "an" ? s.ac : 0; let lo = 0, hi = s0(s.salt) * 1.0001;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Math.pow(S.a * m + cc, S.a) * Math.pow(S.b * m + ca, S.b) > S.K) hi = m; else lo = m; } return (lo + hi) / 2; };
const gpl = s => sol(s) * SALT[s.salt].M;
const kexpr = k => { const S = SALT[k]; return `Ksp = [${S.cat}]${S.a > 1 ? "²" : ""}[${S.an}]${S.b > 1 ? "²" : ""}`; };
function beaker(x, y, w, h, liq, solid, solidCol) {
  return `<path d="M${x},${y} V${y + h} a12,12 0 0 0 12,12 H${x + w - 12} a12,12 0 0 0 12,-12 V${y}" fill="none" stroke="#78909c" stroke-width="3"/><rect x="${x + 2}" y="${y + 30}" width="${w - 4}" height="${h - 18}" rx="10" fill="${liq}" opacity=".55"/>` + (solid ? `<path d="M${x + 8},${y + h + 8} Q${x + w / 2},${y + h - 22} ${x + w - 8},${y + h + 8}Z" fill="${solidCol}" stroke="#9e9e9e"/>` + Array.from({ length: 14 }, (_, i) => `<circle cx="${x + 20 + (i * 37) % (w - 40)}" cy="${y + 60 + (i * 53) % (h - 70)}" r="2.5" fill="${solidCol}" stroke="#bdbdbd" stroke-width=".6"/>`).join("") : "");
}
function render(s) {
  const S = SALT[s.salt], show = s.reveal, mix = s.lv < 2;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  if (mix) {
    g += T(285, 48, `Mix equal volumes to make ${S.f}`, { s: 14, c: "#37474f" });
    g += beaker(60, 80, 110, 120, "#e3f2fd", false) + T(115, 236, `[${S.cat}] = ${sci(s.cat)} M`, { s: 12, c: "#1565c0" }) + beaker(400, 80, 110, 120, "#fff8e1", false) + T(455, 236, `[${S.an}] = ${sci(s.an)} M`, { s: 12, c: "#e65100" });
    g += `<path d="M180,150 Q230,190 225,240 M390,150 Q340,190 345,240" fill="none" stroke="#90a4ae" stroke-width="2" marker-end=""/>${T(285, 120, "(concentrations after mixing)", { s: 11, c: "#90a4ae" })}`;
    g += beaker(215, 250, 140, 140, "#f3e5f5", show && ppt(s), S.col);
    if (show) g += T(285, 418, ppt(s) ? `${S.cn} precipitate of ${S.f} forms` : "stays clear — no precipitate", { s: 13, c: ppt(s) ? "#6a1b9a" : "#2e7d32" });
  } else {
    g += T(285, 48, `${S.f} in 1.00 L of ${s.add === "none" ? "pure water" : (s.add === "cat" ? S.cat : S.an) + " solution (" + s.ac + " M)"}`, { s: 14, c: "#37474f" });
    g += beaker(170, 100, 230, 250, s.add === "none" ? "#e3f2fd" : "#ede7f6", true, S.col);
    if (show) g += T(285, 404, `dissolved: ${sci(sol(s))} mol/L = ${sci(gpl(s))} g/L`, { s: 13, c: "#6a1b9a" }) + T(285, 422, "the rest stays as solid — the solution is saturated", { s: 11, c: "#78909c" });
  }
  if (!show) g += T(285, 418, "press ▶ to " + (mix ? "mix" : "stir until saturated"), { s: 13, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 28, S.f + "  (" + S.cn + " solid)", { s: 13, c: "#37474f" })}`;
  g += T(137, 54, kexpr(s.salt), { s: 13, c: "#37474f" }) + T(137, 78, "Ksp = " + sci(S.K), { s: 15, c: "#1565c0" });
  if (show && mix) { const q = Qmix(s); g += T(137, 116, "ion product Q = " + sci(q), { s: 15, c: "#e65100" }) + T(137, 142, q > S.K ? "Q > Ksp → precipitate" : "Q ≤ Ksp → no precipitate", { s: 14, c: q > S.K ? "#6a1b9a" : "#2e7d32" }); }
  else if (show) { const x = sol(s); g += T(137, 116, "molar solubility s", { s: 12, c: "#78909c" }) + T(137, 142, sci(x) + " mol/L", { s: 18, c: "#e65100" }) + T(137, 168, `[${S.cat}] = ${sci(S.a * x + (s.add === "cat" ? s.ac : 0))} M`, { s: 12, c: "#37474f" }) + T(137, 188, `[${S.an}] = ${sci(S.b * x + (s.add === "an" ? s.ac : 0))} M`, { s: 12, c: "#37474f" }); }
  else g += T(137, 140, "?", { s: 26, c: "#90a4ae" });
  g += T(137, 250, mix ? "Precipitate forms when Q > Ksp" : S.a === 1 && S.b === 1 ? "In water: Ksp = s²" : "In water: Ksp = 4s³", { s: 12, c: "#37474f" });
  g += T(137, 274, "A smaller Ksp does not always mean", { s: 11, c: "#78909c" }) + T(137, 290, "less soluble — compare s, not Ksp,", { s: 11, c: "#78909c" }) + T(137, 306, "when the formulas differ.", { s: 11, c: "#78909c" });
  if (s.lv >= 3) g += T(137, 340, "Common ion effect: adding an ion", { s: 11, c: "#6a1b9a" }) + T(137, 356, "already in the salt lowers solubility", { s: 11, c: "#6a1b9a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const copt = CONC.map(v => ({ v, label: sci(v, 0) + " M" }));
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "salt", type: "select", label: "Salt", options: KEYS.map(v => ({ v, label: SALT[v].f + " (Ksp " + SALT[v].K.toExponential(1) + ")" })), lock: lk("salt") },
  { id: "cat", type: "select", label: "Cation concentration", options: copt, hide: () => lv >= 2, lock: lk("cat") },
  { id: "an", type: "select", label: "Anion concentration", options: copt, hide: () => lv >= 2, lock: lk("an") },
  { id: "add", type: "choice", label: "Dissolve in", options: [{ v: "none", label: "pure water" }, { v: "cat", label: "+ cation" }, { v: "an", label: "+ anion" }], hide: () => lv < 3, lock: lk("add") },
  { id: "ac", type: "choice", label: "Added ion (M)", options: [0.001, 0.01, 0.1].map(v => ({ v, label: String(v) })), hide: s => lv < 3 || s.add === "none", lock: lk("ac") }]; };
const st = (lv, o) => Object.assign({ lv, salt: "AgCl", cat: 1e-3, an: 1e-3, add: "none", ac: 0.01 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const saidM = s => `Q = ${sci(Qmix(s))}, Ksp = ${sci(SALT[s.salt].K)}: ${ppt(s) ? "precipitate" : "no precipitate"}.`;
const saidS = s => `${SALT[s.salt].f}: s = ${sci(sol(s))} mol/L.`;
const simQ = (lv, goal, s0_, check, sl, o) => ({ title: "🧂 Solubility challenge", prompt: "Set it up, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0_, controls: ctls(lv, o && o.lock), render, run, check, hint: "Ion product Q uses the same expression as Ksp. Q > Ksp → precipitate. In pure water: AB salts Ksp = s², AB₂ or A₂B salts Ksp = 4s³. A common ion pushes the equilibrium back towards the solid, lowering s." },
  solution: sl, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S_ = (diff, uses, mk) => E.simT("ks-sim", diff, uses, mk);
const C = {
  agcl: () => simQ(1, "[Ag⁺] = 10⁻⁵ M. Choose the <b>smallest</b> chloride concentration that gives a <b>precipitate</b> of AgCl.", st(1, { cat: 1e-5, an: 1e-6 }), s => ok(ppt(s) && s.an === 1e-4, "10⁻⁵ × 10⁻⁴ = 10⁻⁹ > 1.8 × 10⁻¹⁰.", !ppt(s) ? saidM(s) : "A precipitate forms — but a smaller [Cl⁻] also works."), { an: 1e-4 }, { lock: ["salt", "cat"], wrong: { an: 1e-5 } }),
  clear: () => simQ(1, "Both ions are <b>10⁻³ M</b>. Choose the salt that does <b>not</b> precipitate.", st(1), s => ok(!ppt(s), "PbI₂: Q = 10⁻³ × (10⁻³)² = 10⁻⁹ < 7.1 × 10⁻⁹.", saidM(s)), { salt: "PbI2" }, { lock: ["cat", "an"], wrong: { salt: "CaF2" } }),
  red: () => simQ(1, "Make a <b>brick-red</b> precipitate.", st(1, { cat: 1e-2, an: 1e-2 }), s => ok(ppt(s) && s.salt === "Ag2CrO4", "Silver chromate — used as an indicator in chloride titrations.", ppt(s) ? `The precipitate is ${SALT[s.salt].cn}.` : saidM(s)), { salt: "Ag2CrO4" }, { lock: ["cat", "an"], wrong: { salt: "PbI2" } }),
  caf2: () => simQ(1, "CaF₂ with [Ca²⁺] = 10⁻³ M. Choose the <b>highest</b> fluoride concentration that gives <b>no precipitate</b>.", st(1, { salt: "CaF2", an: 1e-2 }), s => ok(!ppt(s) && s.an === 1e-4, "10⁻³ × (10⁻⁴)² = 10⁻¹¹ < 3.9 × 10⁻¹¹.", ppt(s) ? saidM(s) : "No precipitate — but a higher [F⁻] also stays clear."), { an: 1e-4 }, { lock: ["salt", "cat"], wrong: { an: 1e-5 } }),
  most: () => simQ(2, "Choose the salt with the <b>highest molar solubility</b> in water.", st(2), s => ok(s.salt === "PbI2", "PbI₂: s = (7.1 × 10⁻⁹ ÷ 4)^⅓ = 1.2 × 10⁻³ M.", saidS(s)), { salt: "PbI2" }, { wrong: { salt: "CaF2" } }),
  least: () => simQ(2, "Choose the salt with the <b>lowest molar solubility</b> in water. (Careful — it is not the smallest Ksp!)", st(2), s => ok(s.salt === "BaSO4", "BaSO₄: s = √(1.1 × 10⁻¹⁰) = 1.05 × 10⁻⁵ M. Ag₂CrO₄ has the smallest Ksp but s = 6.5 × 10⁻⁵ M.", saidS(s)), { salt: "BaSO4" }, { wrong: { salt: "Ag2CrO4" } }),
  s134: () => simQ(2, "Find the salt whose molar solubility in water is <b>1.34 × 10⁻⁵ M</b>.", st(2, { salt: "CaF2" }), s => ok(s.salt === "AgCl", "AgCl: √(1.8 × 10⁻¹⁰) = 1.34 × 10⁻⁵ M.", saidS(s)), { salt: "AgCl" }, { wrong: { salt: "BaSO4" } }),
  four: () => simQ(2, "Choose a salt for which <b>Ksp = 4s³</b>.", st(2), s => ok(SALT[s.salt].a + SALT[s.salt].b === 3, `${SALT[s.salt].f}: Ksp = s × (2s)² = 4s³ (or (2s)² × s).`, `${SALT[s.salt].f} gives 1 + 1 ions: Ksp = s².`), { salt: "CaF2" }, { wrong: { salt: "AgCl" } }),
  ag8: () => simQ(3, "Lower the solubility of AgCl to <b>1.8 × 10⁻⁸ M</b> by adding chloride ions.", st(3, { add: "an", ac: 0.001 }), s => ok(Math.abs(sol(s) / 1.8e-8 - 1) < 0.05, "0.01 M Cl⁻: s = 1.8 × 10⁻¹⁰ ÷ 0.01 = 1.8 × 10⁻⁸ M — 750 times less than in water.", saidS(s)), { ac: 0.01 }, { lock: ["salt", "add"], wrong: { ac: 0.001 } }),
  pbi: () => simQ(3, "Lower the solubility of PbI₂ <b>below 10⁻⁴ M</b> by adding iodide.", st(3, { salt: "PbI2", add: "an", ac: 0.001 }), s => ok(sol(s) < 1e-4, `0.01 M I⁻: s = 7.1 × 10⁻⁹ ÷ (0.01)² ≈ 7 × 10⁻⁵ M.`, saidS(s)), { ac: 0.01 }, { lock: ["salt", "add"], wrong: { ac: 0.001 } }),
  caf: () => simQ(3, "Lower the solubility of CaF₂ <b>below 10⁻⁶ M</b> using a 0.01 M common ion.", st(3, { salt: "CaF2" }), s => ok(sol(s) < 1e-6, "Adding F⁻ works better: its concentration is squared in Ksp. s = 3.9 × 10⁻¹¹ ÷ (0.01)² = 3.9 × 10⁻⁷ M.", saidS(s)), { add: "an", ac: 0.01 }, { lock: ["salt"], wrong: { add: "cat", ac: 0.01 } }),
  agcr: () => simQ(3, "Lower the solubility of Ag₂CrO₄ to about <b>1.1 × 10⁻⁸ M</b> using a 0.01 M common ion.", st(3, { salt: "Ag2CrO4" }), s => ok(sol(s) < 2e-8, "Add Ag⁺: s = 1.1 × 10⁻¹² ÷ (0.01)² = 1.1 × 10⁻⁸ M.", saidS(s)), { add: "cat", ac: 0.01 }, { lock: ["salt"], wrong: { add: "an", ac: 0.01 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("ks-pick", diff, 2, () => {
    if (diff === 1) { let pool; for (let t = 0; t < 80; t++) { pool = [0, 1, 2, 3].map(() => st(1, { salt: choice(KEYS), cat: choice(CONC.slice(1, 5)), an: choice(CONC.slice(1, 5)) })); const n = pool.filter(ppt).length; if (n >= 1 && n <= 3) break; }
      return { kind: "pick", many: true, title: "👆 Precipitate or not?", prompt: "Click <b>every</b> mixture in which a <b>precipitate</b> forms.", answer: pool.map((p, i) => ppt(p) ? "k" + i : null).filter(Boolean), names: Object.fromEntries(pool.map((p, i) => ["k" + i, SALT[p.salt].f])),
        visual: s2 => svgW(pool.map((p, i) => { const S = SALT[p.salt], x = 15 + i * 212; return card(x, T(x + 98, 46, "Mixture " + "ABCD"[i], { s: 15, c: "#37474f" }) + T(x + 98, 84, S.f + ": Ksp = " + sci(S.K), { s: 13, c: "#1565c0" }) + T(x + 98, 124, `[${S.cat}] = ${sci(p.cat)}`, { s: 13, c: "#37474f" }) + T(x + 98, 150, `[${S.an}] = ${sci(p.an)}`, { s: 13, c: "#37474f" }) + T(x + 98, 196, kexpr(p.salt), { s: 11, c: "#78909c" }), "k" + i, s2); }).join("")),
        explain: pool.map((p, i) => "ABCD"[i] + ": Q = " + sci(Qmix(p))).join("; ") + ".", summary: "Q vs Ksp" }; }
    if (diff === 2) { const pool = E.shuffle(KEYS.slice()).slice(0, 4), ss = pool.map(s0), mx = Math.max(...ss), want = choice(["most", "least"]), ex = want === "most" ? mx : Math.min(...ss);
      return { kind: "pick", title: "👆 Most or least soluble?", prompt: `Click the salt that is the <b>${want} soluble</b> (mol/L) in pure water.`, answer: ["k" + ss.indexOf(ex)], names: Object.fromEntries(pool.map((k, i) => ["k" + i, SALT[k].f])),
        visual: s2 => svgW(pool.map((k, i) => { const x = 15 + i * 212; return card(x, beaker(x + 48, 60, 100, 100, "#e3f2fd", true, SALT[k].col) + T(x + 98, 208, SALT[k].f, { s: 16, c: "#37474f" }) + T(x + 98, 236, "Ksp = " + sci(SALT[k].K), { s: 13, c: "#1565c0" }), "k" + i, s2); }).join("")),
        explain: pool.map(k => SALT[k].f + " s = " + sci(s0(k))).join("; ") + ". For AB₂ / A₂B use s = (Ksp ÷ 4)^⅓.", summary: "Comparing s" }; }
    const sols = E.shuffle([{ k: "w", nm: "pure water", add: "none", ac: 0 }, { k: "n", nm: "0.1 M NaNO₃", add: "none", ac: 0 }, { k: "c1", nm: "0.01 M NaCl", add: "an", ac: 0.01 }, { k: "c2", nm: "0.1 M NaCl", add: "an", ac: 0.1 }]);
    return { kind: "pick", title: "👆 Common ion effect", prompt: "Click the beaker in which <b>AgCl</b> is <b>least soluble</b>.", answer: ["k" + sols.findIndex(o => o.k === "c2")], names: Object.fromEntries(sols.map((o, i) => ["k" + i, o.nm])),
      visual: s2 => svgW(sols.map((o, i) => { const x = 15 + i * 212; return card(x, beaker(x + 48, 60, 100, 100, o.add === "an" ? "#ede7f6" : "#e3f2fd", true, "#f5f5f5") + T(x + 98, 208, "AgCl in", { s: 13, c: "#78909c" }) + T(x + 98, 234, o.nm, { s: 15, c: "#37474f" }), "k" + i, s2); }).join("")),
      explain: "The most Cl⁻ (0.1 M NaCl) pushes AgCl(s) ⇌ Ag⁺ + Cl⁻ furthest to the left. NaNO₃ has no common ion.", summary: "Common ion" };
  }),
  num: diff => E.diaT("ks-num", diff, 2, () => {
    if (diff === 1) { const k = choice(["AgCl", "BaSO4"]), s = Math.round(Math.sqrt(SALT[k].K) * 1e7) / 100, ans = Math.round(s * s * 100) / 100;
      return { kind: "num", title: "🧮 Ksp from solubility", prompt: `The solubility of ${SALT[k].f} in water is <b>${s} × 10⁻⁵ M</b>. Ksp = s². Give Ksp in units of 10⁻¹⁰.`, visual: render(st(2, { salt: k, reveal: true })), fields: [{ label: "Ksp", unit: "× 10⁻¹⁰", answer: ans, tol: 0.03 }], explain: `(${s} × 10⁻⁵)² = ${fmt(ans)} × 10⁻¹⁰.`, summary: "Ksp = s²" }; }
    if (diff === 2) { const k = choice(["CaF2", "PbI2", "Ag2CrO4"]), ans = Math.round(s0(k) * 1e6) / 100;
      return { kind: "num", title: "🧮 Solubility from Ksp", prompt: `${SALT[k].f}: Ksp = <b>${sci(SALT[k].K)}</b>. Use Ksp = 4s³. Give s in units of 10⁻⁴ mol/L.`, visual: render(st(2, { salt: k })), fields: [{ label: "s", unit: "× 10⁻⁴ M", answer: ans, tol: Math.max(0.02, ans * 0.02) }], explain: `s = (Ksp ÷ 4)^⅓ = ${fmt(ans)} × 10⁻⁴ M.`, summary: "s = (Ksp/4)^⅓" }; }
    const k = choice(["AgCl", "BaSO4"]), c = choice([0.01, 0.1]), ans = Math.round(SALT[k].K / c * 1e10) / 100;
    return { kind: "num", title: "🧮 Common ion", prompt: `${SALT[k].f} (Ksp = ${sci(SALT[k].K)}) dissolves in a solution with <b>${c} M ${SALT[k].an}</b>. s ≈ Ksp ÷ ${c}. Give s in units of 10⁻⁸ M.`, visual: render(st(3, { salt: k, add: "an", ac: c })), fields: [{ label: "s", unit: "× 10⁻⁸ M", answer: ans, tol: Math.max(0.02, ans * 0.02) }], explain: `${sci(SALT[k].K)} ÷ ${c} = ${fmt(ans)} × 10⁻⁸ M.`, summary: "Common ion effect" };
  }),
  mcq: diff => E.diaT("ks-mcq", diff, 2, () => { const q = choice([
      { ask: "A precipitate forms when…", ok: "the ion product Q is greater than Ksp", bad: ["Q equals zero", "Q is less than Ksp", "the solution is heated"], ex: "Q > Ksp → the solution is supersaturated, so solid comes out." },
      { ask: "Barium sulfate is swallowed for X-rays of the gut even though Ba²⁺ is toxic, because…", ok: "its Ksp is so small that almost no Ba²⁺ dissolves", bad: ["sulfate cancels the poison", "X-rays destroy the barium", "it is a gas"], ex: "s ≈ 10⁻⁵ M — and it passes straight through." },
      { ask: "Adding NaCl to a saturated AgCl solution…", ok: "makes more AgCl precipitate (common ion effect)", bad: ["dissolves more AgCl", "has no effect", "changes Ksp"], ex: "Le Chatelier: extra Cl⁻ shifts AgCl ⇌ Ag⁺ + Cl⁻ to the left." },
      { ask: "Which changes the VALUE of Ksp?", ok: "Temperature", bad: ["Adding a common ion", "Adding more solid", "Stirring"], ex: "Like every equilibrium constant, Ksp depends only on temperature." },
      { ask: "Why can't you compare Ksp values of AgCl and CaF₂ directly to see which is more soluble?", ok: "They produce different numbers of ions, so the Ksp expressions differ", bad: ["CaF₂ is not a salt", "Ksp values are always equal", "AgCl does not dissolve at all"], ex: "Convert each Ksp to s first." },
      { ask: "Hard water forms scale (CaCO₃) in kettles because heating…", ok: "lowers CaCO₃'s solubility so Q exceeds Ksp", bad: ["adds calcium", "makes CaCO₃ a gas", "removes water from the scale"], ex: "Hydrogencarbonate decomposes and CaCO₃ precipitates." }]);
    return { kind: "mcq", title: "📘 Solubility ideas", prompt: "Think about Ksp, Q and equilibrium.", visual: render(st(diff >= 3 ? 3 : 2, { salt: choice(KEYS), reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Solubility equilibria" }; })
};
const LEVELS = {
  1: { intro: "Mix two solutions. If the ion product Q is bigger than Ksp, a solid precipitate forms.", pool: () => [S_(1, 1, C.clear), S_(2, 1, C.agcl), S_(2, 1, C.red), S_(3, 1, C.caf2), D.pick(1), D.mcq(2), D.mcq(3)] },
  2: { intro: "Dissolve each salt until saturated. Ksp tells you its molar solubility s — but the formula matters.", pool: () => [S_(1, 1, C.most), S_(2, 1, C.s134), S_(2, 1, C.four), S_(3, 1, C.least), D.pick(2), D.num(1), D.num(2)] },
  3: { intro: "The common ion effect: dissolving a salt in a solution that already contains one of its ions lowers s.", pool: () => [S_(1, 1, C.ag8), S_(2, 1, C.pbi), S_(3, 1, C.caf), S_(3, 1, C.agcr), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a salt and the concentrations of its ions after mixing. Press ▶ to see whether a precipitate forms.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Mix",
  goals: () => [{ txt: "Make a precipitate", test: (s, m) => m.p }, { txt: "Mix without a precipitate", test: (s, m) => m.n }, { txt: "Make two different coloured precipitates", test: (s, m) => (m.c || []).length >= 2 }],
  track: (s, m, ran) => { if (!ran) return; m.c = m.c || []; if (ppt(s)) { m.p = 1; const cn = SALT[s.salt].cn; if (!m.c.includes(cn)) m.c.push(cn); } else m.n = 1; },
  facts: () => "📘 <b>Silver chromate</b>'s red precipitate is the end-point signal in Mohr's titration for measuring chloride in water."
});
E.start({ labId: "ksp", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🧂", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🧂", "🧪", "💎", "✨"],
  exploreDemo: () => [{ set: { salt: "AgCl", cat: 1e-3, an: 1e-3 }, run: true }, { set: { salt: "PbI2" }, run: true }, { set: { salt: "Ag2CrO4", cat: 1e-2, an: 1e-2 }, run: true }, { set: { salt: "PbI2" }, run: true }] });
})();
