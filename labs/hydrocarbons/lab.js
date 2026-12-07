"use strict";
// ===== Organic Chemistry: Hydrocarbons — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const PRE = ["meth", "eth", "prop", "but", "pent", "hex", "hept", "oct"];
const BP = { ane: [-162, -89, -42, -0.5, 36, 69, 98, 126], ene: [null, -104, -48, -6, 30, 63, 94, 121] };
const SUBD = "₀₁₂₃₄₅₆₇₈₉", sub = n => n === 1 ? "" : String(n).split("").map(d => SUBD[d]).join("");
const nH = (ser, n) => ser === "ane" ? 2 * n + 2 : 2 * n;
const name = (ser, n) => PRE[n - 1] + (ser === "ane" ? "ane" : n >= 4 ? "-1-ene" : "ene");
const Name = (ser, n) => name(ser, n)[0].toUpperCase() + name(ser, n).slice(1);
const formula = (ser, n) => "C" + sub(n) + "H" + sub(nH(ser, n));
const O2 = (ser, n) => n + nH(ser, n) / 4;
const bp = (ser, n) => BP[ser][n - 1];
const state = (ser, n) => bp(ser, n) < 25 ? "gas" : "liquid";
const Mr = (ser, n) => 12 * n + nH(ser, n);
const coef = x => x === 1 ? "" : Number.isInteger(x) ? String(x) : x * 2 % 1 === 0 ? (x * 2) + "/2" : String(x);
function equation(ser, n) { let a = 1, o = O2(ser, n), c = n, w = nH(ser, n) / 2; if (!Number.isInteger(o)) { a = 2; o *= 2; c *= 2; w *= 2; }
  return `${a === 1 ? "" : a}${formula(ser, n)} + ${o}O₂ → ${c === 1 ? "" : c}CO₂ + ${w === 1 ? "" : w}H₂O`; }
function molecule(ser, n, x0, y0, sp, sc) { sp = sp || 48; sc = sc || 1;
  let g = "";
  for (let i = 0; i < n; i++) { const x = x0 + i * sp; g += `<circle cx="${x}" cy="${y0}" r="${13 * sc}" fill="#37474f"/>${T(x, y0 + 5 * sc, "C", { s: 13 * sc, c: "#fff" })}`;
    if (i < n - 1) { if (ser === "ene" && i === 0) g += `<line x1="${x + 13 * sc}" y1="${y0 - 4 * sc}" x2="${x + sp - 13 * sc}" y2="${y0 - 4 * sc}" stroke="#37474f" stroke-width="${3 * sc}"/><line x1="${x + 13 * sc}" y1="${y0 + 4 * sc}" x2="${x + sp - 13 * sc}" y2="${y0 + 4 * sc}" stroke="#37474f" stroke-width="${3 * sc}"/>`; else g += `<line x1="${x + 13 * sc}" y1="${y0}" x2="${x + sp - 13 * sc}" y2="${y0}" stroke="#37474f" stroke-width="${3 * sc}"/>`; }
    // hydrogens: up and down unless used by the double bond
    let hs = ["u", "d"]; if (ser === "ene" && i === 1 && n > 2) hs = ["u"];
    if (i === 0 && ser === "ane") hs.push("l"); if (i === n - 1 && !(ser === "ene" && n === 2)) hs.push("r");
    hs.forEach(d => { const dx = d === "l" ? -30 * sc : d === "r" ? 30 * sc : 0, dy = d === "u" ? -32 * sc : d === "d" ? 32 * sc : 0; g += `<line x1="${x + dx * 0.45}" y1="${y0 + dy * 0.45}" x2="${x + dx * 0.72}" y2="${y0 + dy * 0.72}" stroke="#90a4ae" stroke-width="${2 * sc}"/><circle cx="${x + dx}" cy="${y0 + dy}" r="${8 * sc}" fill="#eceff1" stroke="#90a4ae"/>${T(x + dx, y0 + dy + 4 * sc, "H", { s: 10 * sc, c: "#37474f" })}`; });
  }
  return g;
}
function render(s) {
  const show = s.reveal, n = s.n, ser = s.ser, crack = s.crack && ser === "ane" && n >= 4;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  const sp = Math.min(56, 380 / Math.max(1, n)), x0 = 285 - (n - 1) * sp / 2;
  if (!crack) g += molecule(ser, n, x0, 120, sp);
  else { g += molecule("ane", n, 285 - (n - 1) * 20, 80, 40, 0.75) + `<path d="M285,118 v32" stroke="#e65100" stroke-width="3"/><path d="M285,152 l-7,-10 h14z" fill="#e65100"/>${T(300, 140, "heat + catalyst", { s: 11, c: "#e65100", a: "start" })}`;
    if (show) g += molecule("ane", n - 2, 60 + 20, 190, 36, 0.65) + T(80 + (n - 3) * 18, 230, "+", { s: 22, c: "#37474f" }) + molecule("ene", 2, 400, 190, 40, 0.75); }
  g += T(285, 48, Name(ser, n) + "  " + formula(ser, n), { s: 18, c: "#37474f" });
  // test area
  if (s.test === "br") { const pos = ser === "ene"; g += `<path d="M230,250 V370 a25,25 0 0 0 50,0 V250" fill="${show ? (pos ? "#fafafa" : "#ff9800") : "#ff9800"}" stroke="#78909c" stroke-width="3" opacity=".9"/>${T(255, 410, "bromine water", { s: 12, c: "#e65100" })}`;
    if (show) g += T(390, 320, pos ? "orange → colourless" : "stays orange", { s: 15, c: pos ? "#2e7d32" : "#e65100" }) + T(390, 342, pos ? "(C=C bond: unsaturated)" : "(no C=C: saturated)", { s: 12, c: "#78909c" }); }
  else if (s.test === "air" || s.test === "low") { const full = s.test === "air";
    g += `<rect x="225" y="350" width="60" height="30" rx="6" fill="#8d6e63"/>${T(255, 410, full ? "plenty of oxygen" : "too little oxygen", { s: 12, c: "#546e7a" })}`;
    if (show) g += `<path d="M255,350 q-26,-50 0,-100 q26,50 0,100z" fill="${full ? "#42a5f5" : "#ffb300"}" opacity=".85"/>` + (full ? "" : `<circle cx="250" cy="236" r="6" fill="#212121" opacity=".7"/><circle cx="262" cy="222" r="5" fill="#212121" opacity=".6"/>`) + T(390, 300, full ? "clean blue flame" : "smoky yellow flame + soot", { s: 14, c: full ? "#1565c0" : "#e65100" }) + T(390, 324, full ? "products: CO₂ + H₂O" : "products: CO + C (soot) + H₂O", { s: 12, c: "#37474f" }); }
  if (!show) g += T(285, 425, "press ▶ to build and test", { s: 12, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, ser === "ane" ? "ALKANE — CₙH₂ₙ₊₂" : "ALKENE — CₙH₂ₙ", { s: 13, c: "#37474f" })}`;
  if (show) {
    g += T(137, 62, Name(ser, n), { s: 18, c: "#e65100" }) + T(137, 86, formula(ser, n) + " · Mr = " + Mr(ser, n), { s: 13, c: "#37474f" }) + T(137, 110, "boiling point " + bp(ser, n) + " °C → " + state(ser, n) + " at 25 °C", { s: 12, c: "#37474f" });
    g += T(137, 132, ser === "ane" ? "saturated (only C–C single bonds)" : "unsaturated (has a C=C bond)", { s: 11, c: "#546e7a" });
    if (s.test === "air") g += T(137, 168, "complete combustion:", { s: 11, c: "#78909c" }) + T(137, 188, equation(ser, n), { s: 12, c: "#1565c0" }) + T(137, 210, "O₂ needed per mole: " + fmt(O2(ser, n)) + " mol", { s: 12, c: "#37474f" });
    if (crack) g += T(137, 246, "cracking:", { s: 11, c: "#78909c" }) + T(137, 266, formula("ane", n) + " → " + formula("ane", n - 2) + " + C₂H₄", { s: 13, c: "#6a1b9a" }) + T(137, 286, Name("ane", n - 2) + " + ethene", { s: 11, c: "#6a1b9a" });
  } else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 340, "Longer chain → stronger forces", { s: 11, c: "#546e7a" }) + T(137, 356, "between molecules → higher b.p.", { s: 11, c: "#546e7a" }) + T(137, 384, "Alkenes decolourise bromine water", { s: 11, c: "#2e7d32" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "ser", type: "choice", label: "Family", options: [{ v: "ane", label: "alkane" }, { v: "ene", label: "alkene" }], lock: lk("ser") },
  { id: "n", type: "range", label: "Carbon atoms", min: 1, max: 8, step: 1, nudge: 1, unit: "", lock: lk("n") },
  { id: "test", type: "choice", label: "Test", options: [{ v: "none", label: "none" }, { v: "br", label: "bromine water" }, { v: "air", label: "burn (lots of air)" }, { v: "low", label: "burn (little air)" }], hide: () => lv < 2, lock: lk("test") },
  { id: "crack", type: "toggle", label: "Crack it (heat + catalyst)", hide: () => lv < 3, lock: lk("crack") }]; };
const fix = s => { if (s.ser === "ene" && s.n < 2) s.n = 2; return s; };
const st = (lv, o) => Object.assign({ lv, ser: "ane", n: 3, test: "none", crack: false }, o || {});
const rnd = s => { fix(s); return render(s); };
const run = (s, box) => new Promise(res => { fix(s); s.reveal = true; box.innerHTML = render(s); setTimeout(res, 700); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => `${Name(s.ser, Math.max(s.ser === "ene" ? 2 : 1, s.n))} ${formula(s.ser, Math.max(s.ser === "ene" ? 2 : 1, s.n))}.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🛢️ Hydrocarbon challenge", prompt: "Build the molecule, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render: rnd, run, check: s => check(fix(s)), hint: "Alkanes: CₙH₂ₙ₊₂, single bonds only (saturated). Alkenes: CₙH₂ₙ, one C=C bond (unsaturated) — they turn bromine water from orange to colourless. Boiling point rises with chain length. Complete combustion: CₓHᵧ + (x + y/4) O₂ → x CO₂ + y/2 H₂O." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("hc-sim", diff, uses, mk);
const C = {
  butane: () => simQ(1, "Build <b>butane</b>.", st(1), s => ok(s.ser === "ane" && s.n === 4, "Butane C₄H₁₀ — camping-gas fuel.", said(s)), { ser: "ane", n: 4 }, { wrong: { ser: "ane", n: 3 } }),
  c3h6: () => simQ(1, "Build the hydrocarbon <b>C₃H₆</b>.", st(1, { n: 2 }), s => ok(s.ser === "ene" && s.n === 3, "Propene: 3 carbons, one C=C double bond.", said(s)), { ser: "ene", n: 3 }, { wrong: { ser: "ane", n: 3 } }),
  liq: () => simQ(1, "Build the <b>smallest alkane</b> that is a <b>liquid</b> at 25 °C.", st(1), s => ok(s.ser === "ane" && s.n === 5, "Pentane boils at 36 °C; butane (−0.5 °C) is still a gas.", said(s) + ` b.p. ${bp(s.ser, s.n)} °C.`), { n: 5 }, { lock: ["ser"], wrong: { n: 4 } }),
  h8: () => simQ(1, "Build an <b>unsaturated</b> hydrocarbon with <b>8 hydrogen atoms</b>.", st(1), s => ok(s.ser === "ene" && nH(s.ser, s.n) === 8, "But-1-ene, C₄H₈.", said(s)), { ser: "ene", n: 4 }, { wrong: { ser: "ane", n: 3 } }),
  br: () => simQ(2, "Get a <b>positive</b> bromine-water test with a 3-carbon hydrocarbon.", st(2, { test: "br" }), s => ok(s.ser === "ene", "Propene adds bromine across its C=C bond: orange → colourless.", "Propane is saturated — the bromine water stays orange."), { ser: "ene" }, { lock: ["n", "test"], wrong: { ser: "ane" } }),
  soot: () => simQ(2, "Burn propane so it makes <b>soot and carbon monoxide</b>.", st(2, { test: "air" }), s => ok(s.test === "low", "Incomplete combustion: not enough oxygen to make CO₂.", "With plenty of air it burns cleanly to CO₂ and H₂O."), { test: "low" }, { lock: ["ser", "n"], wrong: { test: "air" } }),
  bp98: () => simQ(2, "Build the alkane whose boiling point is <b>98 °C</b>.", st(2), s => ok(s.ser === "ane" && bp(s.ser, s.n) === 98, "Heptane, C₇H₁₆.", said(s) + ` b.p. ${bp(s.ser, s.n)} °C.`), { n: 7 }, { lock: ["ser", "test"], wrong: { n: 6 } }),
  c4: () => simQ(2, "Choose a fuel whose complete combustion makes <b>4 mol CO₂ and 5 mol H₂O</b> per mole.", st(2, { test: "air", n: 2 }), s => ok(s.n === 4 && nH(s.ser, s.n) === 10, "Butane C₄H₁₀: 4 C → 4 CO₂, 10 H → 5 H₂O.", said(s)), { ser: "ane", n: 4 }, { lock: ["test"], wrong: { ser: "ene", n: 4 } }),
  o65: () => simQ(3, "Find the hydrocarbon that needs exactly <b>6.5 mol O₂</b> per mole to burn completely.", st(3, { test: "air" }), s => ok(O2(s.ser, s.n) === 6.5, "Butane: 4 + 10/4 = 6.5 → 2C₄H₁₀ + 13O₂ → 8CO₂ + 10H₂O.", said(s) + ` needs ${fmt(O2(s.ser, s.n))} mol O₂.`), { ser: "ane", n: 4 }, { lock: ["test", "crack"], wrong: { ser: "ane", n: 3 } }),
  o9: () => simQ(3, "Find the <b>alkene</b> that needs <b>9 mol O₂</b> per mole.", st(3, { test: "air", ser: "ene" }), s => ok(s.ser === "ene" && O2(s.ser, s.n) === 9, "Hex-1-ene C₆H₁₂: 6 + 12/4 = 9.", said(s) + ` needs ${fmt(O2(s.ser, s.n))} mol O₂.`), { n: 6 }, { lock: ["ser", "test", "crack"], wrong: { n: 5 } }),
  crack: () => simQ(3, "Crack an alkane to make <b>hexane and ethene</b>.", st(3, { crack: true, n: 5 }), s => ok(s.ser === "ane" && s.n === 8, "C₈H₁₈ → C₆H₁₄ + C₂H₄. Cracking turns long chains into useful petrol and alkenes.", said(s) + ` cracks into ${Name("ane", Math.max(1, s.n - 2))} + ethene.`), { n: 8 }, { lock: ["ser", "crack", "test"], wrong: { n: 7 } }),
  eth: () => simQ(3, "Find the fuel that makes <b>2 mol CO₂ and 2 mol H₂O</b> per mole when it burns completely.", st(3, { test: "air", n: 3 }), s => ok(s.n === 2 && nH(s.ser, s.n) === 4, "Ethene C₂H₄ + 3O₂ → 2CO₂ + 2H₂O.", said(s)), { ser: "ene", n: 2 }, { lock: ["test", "crack"], wrong: { ser: "ane", n: 2 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const mini = (x, ser, n) => molecule(ser, n, x + 98 - (n - 1) * 15, 130, 30, 0.6);
const D = {
  pick: diff => E.diaT("hc-pick", diff, 2, () => {
    if (diff === 1) { let pool; for (let t = 0; t < 60; t++) { pool = [0, 1, 2, 3].map(() => { const ser = choice(["ane", "ene"]); return { ser, n: ser === "ene" ? choice([2, 3, 4, 5]) : choice([1, 2, 3, 4, 5]) }; }); const k = pool.filter(p => p.ser === "ene").length; if (k >= 1 && k <= 3 && new Set(pool.map(p => p.ser + p.n)).size === 4) break; }
      return { kind: "pick", many: true, title: "👆 Saturated or unsaturated?", prompt: "Click <b>every</b> molecule that would <b>decolourise bromine water</b>.", answer: pool.map((p, i) => p.ser === "ene" ? "k" + i : null).filter(Boolean), names: Object.fromEntries(pool.map((p, i) => ["k" + i, name(p.ser, p.n)])),
        visual: s2 => svgW(pool.map((p, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 46, "Molecule " + "ABCD"[i], { s: 14, c: "#37474f" }) + mini(x, p.ser, p.n) + T(x + 98, 232, formula(p.ser, p.n), { s: 15, c: "#37474f" }), "k" + i, s2); }).join("")),
        explain: "Only molecules with a C=C double bond (alkenes) decolourise bromine water.", summary: "Bromine test" }; }
    if (diff === 2) { const ns = E.shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4), want = choice(["highest", "lowest"]), ex = want === "highest" ? Math.max(...ns) : Math.min(...ns);
      return { kind: "pick", title: "👆 Boiling points", prompt: `Click the alkane with the <b>${want} boiling point</b>.`, answer: ["k" + ns.indexOf(ex)], names: Object.fromEntries(ns.map((n, i) => ["k" + i, name("ane", n)])),
        visual: s2 => svgW(ns.map((n, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 46, "Alkane " + "ABCD"[i], { s: 14, c: "#37474f" }) + molecule("ane", n, x + 98 - (n - 1) * 11, 130, 22, 0.5) + T(x + 98, 232, formula("ane", n), { s: 15, c: "#37474f" }), "k" + i, s2); }).join("")),
        explain: "Longer chains have stronger intermolecular forces, so they boil at higher temperatures.", summary: "Boiling point trend" }; }
    const ser = choice(["ane", "ene"]), n = ser === "ane" ? choice([2, 3, 4, 5]) : choice([2, 3, 4]), right = equation(ser, n);
    const o = O2(ser, n), k2 = Number.isInteger(o) ? 1 : 2, co = o * k2;
    const wrongs = [...new Set([co + 1, co - 1, co + 2, co - 2, n * k2].filter(v => v > 0 && v !== co))].slice(0, 3).map(v => right.replace(/\+ (\d+)O₂/, "+ " + v + "O₂"));
    const opts = E.shuffle([right].concat(wrongs));
    return { kind: "pick", title: "👆 Balanced equation", prompt: `Click the <b>balanced</b> equation for the complete combustion of ${name(ser, n)}.`, answer: ["k" + opts.indexOf(right)], names: Object.fromEntries(opts.map((e, i) => ["k" + i, e])),
      visual: s2 => svgW(opts.map((e, i) => `<g class="pk" data-k="k${i}"><rect x="140" y="${20 + i * 68}" width="580" height="56" rx="12" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(430, 56 + i * 68, e, { s: 18, c: "#37474f" })}<rect x="140" y="${20 + i * 68}" width="580" height="56" rx="12" fill="none" ${E.ring(s2["k" + i])}/></g>`).join("")),
      explain: `Count the atoms: ${right}.`, summary: "Balancing" };
  }),
  num: diff => E.diaT("hc-num", diff, 2, () => {
    const ser = choice(["ane", "ene"]), n = ser === "ane" ? choice([3, 4, 5, 6, 8]) : choice([2, 3, 4, 6]);
    if (diff === 1) return { kind: "num", title: "🧮 Relative formula mass", prompt: `Find Mr of <b>${name(ser, n)}, ${formula(ser, n)}</b>. (C = 12, H = 1)`, visual: render(st(2, { ser, n })), fields: [{ label: "Mr", unit: "", answer: Mr(ser, n), tol: 0 }], explain: `${n} × 12 + ${nH(ser, n)} × 1 = ${Mr(ser, n)}.`, summary: "Mr" };
    if (diff === 2) return { kind: "num", title: "🧮 Oxygen needed", prompt: `How many moles of O₂ are needed to burn <b>1 mol</b> of ${formula(ser, n)} completely?`, visual: render(st(2, { ser, n, test: "air" })), fields: [{ label: "O₂", unit: "mol", answer: O2(ser, n), tol: 0 }], explain: `${n} (for CO₂) + ${nH(ser, n)}/4 (for H₂O) = ${fmt(O2(ser, n))} mol.`, summary: "x + y/4" };
    const m = Math.round(Mr(ser, n) * 0.1 * 100) / 100, ans = Math.round(0.1 * n * 44 * 100) / 100;
    return { kind: "num", title: "🧮 Mass of CO₂", prompt: `<b>${fmt(m)} g</b> of ${formula(ser, n)} (Mr ${Mr(ser, n)}) burns completely. What mass of CO₂ (Mr 44) forms?`, visual: render(st(3, { ser, n, test: "air" })), fields: [{ label: "Mass of CO₂", unit: "g", answer: ans, tol: 0.05 }], explain: `${fmt(m)} ÷ ${Mr(ser, n)} = 0.1 mol → ${fmt(0.1 * n)} mol CO₂ × 44 = ${fmt(ans)} g.`, summary: "Reacting masses" };
  }),
  mcq: diff => E.diaT("hc-mcq", diff, 2, () => { const q = choice([
      { ask: "Why is carbon monoxide from incomplete combustion dangerous?", ok: "It binds to haemoglobin and stops blood carrying oxygen", bad: ["It is a greenhouse gas only", "It makes flames hotter", "It is acidic"], ex: "It is colourless and odourless — gas heaters need CO alarms." },
      { ask: "Why are long-chain hydrocarbons cracked?", ok: "To make smaller, more useful molecules like petrol and alkenes", bad: ["To make them burn less", "To turn them into alkanes only", "To make them thicker"], ex: "Short chains are in higher demand." },
      { ask: "Members of a homologous series…", ok: "have the same general formula and differ by CH₂", bad: ["all have the same boiling point", "all contain oxygen", "all have the same Mr"], ex: "e.g. CₙH₂ₙ₊₂ for alkanes." },
      { ask: "Why does bromine water lose its colour with ethene?", ok: "Bromine adds across the C=C bond, forming a colourless product", bad: ["Ethene dilutes the bromine", "Ethene burns the bromine", "The water evaporates"], ex: "C₂H₄ + Br₂ → C₂H₄Br₂ (addition)." },
      { ask: "Which alkane is used as natural gas?", ok: "Methane", bad: ["Octane", "Ethene", "Butene"], ex: "CH₄ — the simplest alkane." },
      { ask: "Why does octane boil at a higher temperature than methane?", ok: "Its bigger molecules have stronger intermolecular forces", bad: ["Its covalent bonds are stronger", "It contains oxygen", "It is an alkene"], ex: "Boiling breaks forces between molecules, not bonds inside them." }]);
    return { kind: "mcq", title: "📘 Hydrocarbon ideas", prompt: "Think about structure, bonding and combustion.", visual: render(st(2, { ser: choice(["ane", "ene"]), n: 4, reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Hydrocarbons" }; })
};
const LEVELS = {
  1: { intro: "Hydrocarbons contain only hydrogen and carbon. Build alkanes (single bonds) and alkenes (one C=C bond).", pool: () => [S(1, 1, C.butane), S(2, 1, C.c3h6), S(2, 1, C.liq), S(3, 1, C.h8), D.pick(1), D.pick(2), D.mcq(2)] },
  2: { intro: "Test them: bromine water for C=C bonds, and burning with plenty or too little oxygen.", pool: () => [S(1, 1, C.br), S(2, 1, C.soot), S(2, 1, C.bp98), S(3, 1, C.c4), D.num(1), D.num(2), D.mcq(3)] },
  3: { intro: "Balance combustion equations and crack long alkanes into shorter alkanes and alkenes.", pool: () => [S(1, 1, C.eth), S(2, 1, C.o65), S(3, 1, C.o9), S(3, 1, C.crack), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Build alkanes and alkenes, then test them with bromine water or burn them. Try cracking a long alkane.",
  state: () => st(3), controls: () => ctls(3), render: rnd, run, runLabel: "▶ Build",
  goals: () => [{ txt: "Build an alkene and test it with bromine water", test: (s, m) => m.b }, { txt: "Burn a hydrocarbon in too little air", test: (s, m) => m.l }, { txt: "Crack a long alkane", test: (s, m) => m.c }],
  track: (s, m, ran) => { if (!ran) return; fix(s); if (s.ser === "ene" && s.test === "br") m.b = 1; if (s.test === "low") m.l = 1; if (s.crack && s.ser === "ane" && s.n >= 4) m.c = 1; },
  facts: () => "📘 Crude oil is separated into fractions by <b>fractional distillation</b> — and the long-chain fractions are then cracked into petrol and the ethene used to make plastics."
});
E.start({ labId: "hydrocarbons", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🛢️", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🛢️", "🔥", "⚗️", "✨"],
  exploreDemo: () => [{ set: { ser: "ene", n: 3, test: "br", crack: false }, run: true }, { set: { test: "low" }, run: true }, { set: { ser: "ane", n: 8, crack: true, test: "none" }, run: true }] });
})();
