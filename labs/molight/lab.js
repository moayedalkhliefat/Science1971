"use strict";
// ===== Molecules & Light — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r2 = x => Math.round(x * 100) / 100;
const MOL = {
  CO: { f: "CO", name: "carbon monoxide", polar: true, ir: true, brk: 111, prod: "C + O" },
  N2: { f: "N₂", name: "nitrogen", polar: false, ir: false, brk: 127, prod: "N + N" },
  O2: { f: "O₂", name: "oxygen", polar: false, ir: false, brk: 243, prod: "O + O" },
  CO2: { f: "CO₂", name: "carbon dioxide", polar: false, ir: true, brk: 170, prod: "CO + O" },
  H2O: { f: "H₂O", name: "water", polar: true, ir: true, brk: 240, prod: "H + OH" },
  NO2: { f: "NO₂", name: "nitrogen dioxide", polar: true, ir: true, brk: 413, prod: "NO + O" },
  O3: { f: "O₃", name: "ozone", polar: true, ir: true, brk: 320, prod: "O₂ + O" },
  CH4: { f: "CH₄", name: "methane", polar: false, ir: true, brk: 145, prod: "CH₃ + H" }
};
const KEYS = Object.keys(MOL);
const ATOMS = { CO: [["C", -15, 0], ["O", 15, 0]], N2: [["N", -15, 0], ["N", 15, 0]], O2: [["O", -15, 0], ["O", 15, 0]], CO2: [["O", -30, 0], ["C", 0, 0], ["O", 30, 0]], H2O: [["O", 0, -6], ["H", -24, 14], ["H", 24, 14]], NO2: [["N", 0, -8], ["O", -26, 12], ["O", 26, 12]], O3: [["O", 0, -8], ["O", -26, 12], ["O", 26, 12]], CH4: [["C", 0, 0], ["H", -24, -18], ["H", 24, -18], ["H", -24, 18], ["H", 24, 18]] };
const ACOL = { C: "#37474f", O: "#e53935", N: "#1e88e5", H: "#eceff1" }, AR = { C: 15, O: 15, N: 15, H: 10 };
const PH = { micro: { name: "Microwave", lam: 1e7, col: "#9e9e9e" }, ir: { name: "Infrared", lam: 10000, col: "#c62828" }, vis: { name: "Visible", lam: 500, col: "#43a047" }, uv: { name: "Ultraviolet", lam: 250, col: "#7b1fa2" } };
const LAMS = [120, 200, 240, 300, 400, 500, 700, 10000, 1e7];
const lamOf = s => s.lv >= 3 ? s.lam : PH[s.ph].lam;
const eV = l => 1240 / l;
const band = l => l >= 1e6 ? "microwave" : l >= 1000 ? "infrared" : l > 400 ? "visible" : "ultraviolet";
const lamTxt = l => l >= 1e6 ? "1 cm" : l >= 1000 ? (l / 1000) + " µm" : l + " nm";
function resp(m, l) { const M = MOL[m]; if (l >= 1e6) return M.polar ? "rotate" : "pass"; if (l >= 1000) return M.ir ? "vibrate" : "pass"; if (l <= M.brk) return "break"; if (m === "NO2" && l <= 700) return "glow"; return "pass"; }
const breaks = (m, l) => resp(m, l) === "break";
function molecule(m, cx, cy, sc, r) { sc = sc || 1; let g = "";
  const at = ATOMS[m]; at.forEach((a, i) => { if (i && (m === "CO2" || m === "H2O" || m === "NO2" || m === "O3" || m === "CH4")) { const c = at[0][0] === "O" && m === "CO2" ? at[1] : at[0]; if (a !== c) g += `<line x1="${cx + c[1] * sc}" y1="${cy + c[2] * sc}" x2="${cx + a[1] * sc}" y2="${cy + a[2] * sc}" stroke="#78909c" stroke-width="${4 * sc}"/>`; } });
  if (at.length === 2) g += `<line x1="${cx + at[0][1] * sc}" y1="${cy}" x2="${cx + at[1][1] * sc}" y2="${cy}" stroke="#78909c" stroke-width="${4 * sc}"/>`;
  at.forEach(a => g += `<circle cx="${cx + a[1] * sc}" cy="${cy + a[2] * sc}" r="${AR[a[0]] * sc}" fill="${ACOL[a[0]]}" stroke="#263238" stroke-width="${1.2 * sc}"/>${T(cx + a[1] * sc, cy + a[2] * sc + 4 * sc, a[0], { s: 11 * sc, c: a[0] === "H" ? "#37474f" : "#fff" })}`);
  return `<g transform="rotate(${r || 0} ${cx} ${cy})">${g}</g>`; }
function wave(x1, x2, y, l, col) { const wl = l >= 1e6 ? 90 : l >= 1000 ? 50 : l > 400 ? 26 : 16; let d = ""; for (let x = x1; x <= x2; x += 2) d += (d ? "L" : "M") + x + "," + (y + 10 * Math.sin((x - x1) / wl * 2 * Math.PI)).toFixed(1); return `<path d="${d}" fill="none" stroke="${col}" stroke-width="3"/>`; }
function render(s) {
  const show = s.reveal, l = lamOf(s), r = resp(s.mol, l), col = l >= 1e6 ? "#9e9e9e" : l >= 1000 ? "#c62828" : l > 400 ? "#43a047" : "#7b1fa2";
  let g = `<rect width="860" height="450" fill="#0d1b3e"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#122550" stroke="#2c3e70" stroke-width="2"/>`;
  g += `<rect x="40" y="180" width="70" height="60" rx="10" fill="#37474f" stroke="#90a4ae"/>${T(75, 216, "lamp", { s: 12, c: "#fff" })}${T(75, 262, lamTxt(l), { s: 12, c: col })}`;
  const cx = 330, cy = 210;
  if (!show) g += wave(115, 230, cy, l, col) + molecule(s.mol, cx, cy, 1.6) + T(285, 410, "press ▶ to fire photons", { s: 13, c: "#90a4ae" });
  else {
    g += wave(115, 270, cy, l, col);
    if (r === "rotate") g += molecule(s.mol, cx, cy, 1.6, 35) + `<path d="M${cx - 70},${cy - 40} A80,80 0 0 1 ${cx + 70},${cy - 40}" fill="none" stroke="#ffca28" stroke-width="3"/><path d="M${cx + 70},${cy - 40} l-4,-12 l-8,10z" fill="#ffca28"/>`;
    else if (r === "vibrate") g += `<g opacity=".35">${molecule(s.mol, cx - 6, cy, 1.75)}</g>` + molecule(s.mol, cx + 4, cy, 1.5) + T(cx, cy + 70, "〰 stretching & bending 〰", { s: 12, c: "#ffca28" });
    else if (r === "break") { const [a, b] = MOL[s.mol].prod.split(" + "); g += `<circle cx="${cx - 60}" cy="${cy - 30}" r="22" fill="#90caf9" opacity=".25"/><circle cx="${cx + 70}" cy="${cy + 30}" r="18" fill="#ef9a9a" opacity=".3"/>` + T(cx - 60, cy - 24, a, { s: 18, c: "#fff" }) + T(cx + 70, cy + 36, b, { s: 18, c: "#fff" }) + T(cx, cy + 90, "💥 bond broken", { s: 14, c: "#ff8a80" }); }
    else if (r === "glow") g += `<circle cx="${cx}" cy="${cy}" r="62" fill="#ffeb3b" opacity=".3"/>` + molecule(s.mol, cx, cy, 1.6) + T(cx, cy + 80, "electrons excited — absorbs this colour", { s: 12, c: "#fff59d" });
    else g += molecule(s.mol, cx, cy, 1.6) + wave(390, 520, cy, l, col) + T(cx, cy + 80, "photon passes straight through", { s: 12, c: "#b0bec5" });
  }
  g += T(330, 60, MOL[s.mol].f + " (" + MOL[s.mol].name + ")", { s: 16, c: "#fff" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "PHOTON & MOLECULE", { s: 13, c: "#37474f" })}`;
  g += T(137, 58, band(l) + " · λ = " + lamTxt(l), { s: 13, c: "#37474f" }) + T(137, 80, "photon energy = " + (eV(l) < 0.01 ? eV(l).toExponential(1) : fmt(r2(eV(l)))) + " eV", { s: 13, c: "#1565c0" });
  if (show) { const txt = { rotate: ["ROTATES", "polar molecule spins faster → heats up"], vibrate: ["VIBRATES", "bonds stretch and bend (absorbs IR)"], break: ["BREAKS APART", MOL[s.mol].f + " → " + MOL[s.mol].prod], glow: ["ABSORBS (excited)", "electron jumps to a higher level"], pass: ["NOTHING", "the photon is not absorbed"] }[r];
    g += T(137, 124, txt[0], { s: 18, c: r === "pass" ? "#78909c" : "#e65100" }) + T(137, 148, txt[1], { s: 11, c: "#546e7a" }); }
  else g += T(137, 130, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 230, "microwave → rotation (polar only)", { s: 11, c: "#37474f" }) + T(137, 250, "infrared → vibration (greenhouse gases)", { s: 11, c: "#37474f" }) + T(137, 270, "visible → electrons excited (coloured gas)", { s: 11, c: "#37474f" }) + T(137, 290, "ultraviolet → bonds can break", { s: 11, c: "#37474f" });
  g += T(137, 330, "E (eV) = 1240 ÷ λ (nm)", { s: 12, c: "#1565c0" }) + T(137, 352, "shorter λ → more energy per photon", { s: 11, c: "#78909c" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "mol", type: "select", label: "Molecule", options: KEYS.map(v => ({ v, label: MOL[v].f + " " + MOL[v].name })), lock: lk("mol") },
  { id: "ph", type: "choice", label: "Light", options: Object.keys(PH).map(v => ({ v, label: PH[v].name })), hide: () => lv >= 3, lock: lk("ph") },
  { id: "lam", type: "select", label: "Wavelength", options: LAMS.map(v => ({ v, label: lamTxt(v) + " (" + band(v) + ")" })), hide: () => lv < 3, lock: lk("lam") }]; };
const st = (lv, o) => Object.assign({ lv, mol: "CO2", ph: "vis", lam: 500 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => `${MOL[s.mol].f} with ${lamTxt(lamOf(s))} light: ${{ rotate: "rotates", vibrate: "vibrates", break: "breaks apart", glow: "absorbs and is excited", pass: "nothing happens" }[resp(s.mol, lamOf(s))]}.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🌈 Molecules & light challenge", prompt: "Choose the molecule and the light, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Microwaves make polar molecules rotate. Infrared makes bonds vibrate — but only in molecules whose charge distribution changes (CO₂, H₂O, CH₄… not N₂ or O₂). Visible light excites electrons in coloured gases like NO₂. Ultraviolet photons can carry enough energy to break bonds." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("ml-sim", diff, uses, mk);
const R = s => resp(s.mol, lamOf(s));
const C = {
  rot: () => simQ(1, "Use <b>microwaves</b> to make a molecule <b>rotate</b>.", st(1, { ph: "micro", mol: "N2" }), s => ok(R(s) === "rotate", `${MOL[s.mol].f} is polar — the oscillating field twists it.`, said(s)), { mol: "H2O" }, { lock: ["ph"], wrong: { mol: "N2" } }),
  vib: () => simQ(1, "Make carbon dioxide <b>vibrate</b>.", st(1), s => ok(R(s) === "vibrate", "Infrared: CO₂'s bonds bend and stretch — that's why it is a greenhouse gas.", said(s)), { ph: "ir" }, { lock: ["mol"], wrong: { ph: "vis" } }),
  brk: () => simQ(1, "Use <b>ultraviolet</b> light to <b>break</b> a molecule apart.", st(1, { ph: "uv" }), s => ok(R(s) === "break", `${MOL[s.mol].f} → ${MOL[s.mol].prod}.`, said(s)), { mol: "O3" }, { lock: ["ph"], wrong: { mol: "CO2" } }),
  pass: () => simQ(1, "Find a molecule that <b>infrared passes straight through</b>.", st(1, { ph: "ir", mol: "CH4" }), s => ok(R(s) === "pass", `${MOL[s.mol].f} has two identical atoms, so stretching it doesn't change its charge distribution — no IR absorption.`, said(s)), { mol: "N2" }, { lock: ["ph"], wrong: { mol: "CH4" } }),
  ghg: () => simQ(2, "Earth gives off infrared. Choose a <b>carbon-containing</b> gas that absorbs it (a greenhouse gas).", st(2, { ph: "ir", mol: "O2" }), s => ok(R(s) === "vibrate" && /C/.test(s.mol) && s.mol !== "CO", `${MOL[s.mol].f} absorbs IR and re-emits it in all directions — warming the planet.`, said(s)), { mol: "CH4" }, { lock: ["ph"], wrong: { mol: "O2" } }),
  ozone: () => simQ(2, "In the stratosphere, choose the gas that absorbs harmful <b>UV</b> and protects life.", st(2, { ph: "uv", mol: "O2" }), s => ok(s.mol === "O3" && R(s) === "break", "Ozone absorbs UV and splits (O₃ → O₂ + O) — the ozone layer.", said(s)), { mol: "O3" }, { lock: ["ph"], wrong: { mol: "O2" } }),
  brown: () => simQ(2, "Find the gas that absorbs <b>visible</b> light — the brown gas in city smog.", st(2, { ph: "vis", mol: "O3" }), s => ok(R(s) === "glow", "NO₂ absorbs blue-green light, so it looks brown.", said(s)), { mol: "NO2" }, { lock: ["ph"], wrong: { mol: "O3" } }),
  oven: () => simQ(2, "Choose the molecule and light that a <b>microwave oven</b> uses to heat food.", st(2), s => ok(s.mol === "H2O" && R(s) === "rotate", "Microwaves spin water molecules; they bump into others and the food heats up.", said(s)), { mol: "H2O", ph: "micro" }, { wrong: { mol: "H2O", ph: "ir" } }),
  o2: () => simQ(3, "Find the <b>longest</b> wavelength that splits oxygen O₂.", st(3, { mol: "O2", lam: 500 }), s => ok(s.lam === 240 && breaks("O2", s.lam), "240 nm (5.2 eV) — O₂ needs about 5.1 eV to break.", breaks("O2", s.lam) ? "That works — but a longer wavelength also works." : said(s)), { lam: 240 }, { lock: ["mol"], wrong: { lam: 300 } }),
  no2: () => simQ(3, "Find the <b>longest</b> wavelength that splits NO₂.", st(3, { mol: "NO2", lam: 700 }), s => ok(s.lam === 400 && breaks("NO2", s.lam), "400 nm (3.1 eV) — sunlight splitting NO₂ starts the chemistry of smog.", breaks("NO2", s.lam) ? "That works — but a longer wavelength also works." : said(s)), { lam: 400 }, { lock: ["mol"], wrong: { lam: 500 } }),
  e413: () => simQ(3, "Fire photons with an energy of <b>4.13 eV</b>.", st(3, { mol: "O3" }), s => ok(s.lam === 300, "1240 ÷ 300 = 4.13 eV.", `${lamTxt(s.lam)} → ${fmt(r2(eV(s.lam)))} eV.`), { lam: 300 }, { lock: ["mol"], wrong: { lam: 240 } }),
  uvb: () => simQ(3, "Choose the wavelength that <b>ozone absorbs but oxygen does not</b> — the UV-B that only the ozone layer stops.", st(3, { mol: "O3" }), s => ok(breaks("O3", s.lam) && !breaks("O2", s.lam), "300 nm: enough to split O₃ (needs λ < 320 nm) but not O₂ (λ < 243 nm).", breaks("O2", s.lam) ? "O₂ absorbs that too." : said(s)), { lam: 300 }, { lock: ["mol"], wrong: { lam: 240 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("ml-pick", diff, 2, () => {
    if (diff < 3) { const test = diff === 1 ? (k => MOL[k].ir) : (k => MOL[k].polar); let pool; for (let t = 0; t < 60; t++) { pool = E.shuffle(KEYS.slice()).slice(0, 4); const n = pool.filter(test).length; if (n >= 1 && n <= 3) break; }
      return { kind: "pick", many: true, title: diff === 1 ? "👆 Greenhouse gases" : "👆 Polar molecules", prompt: diff === 1 ? "Click <b>every</b> molecule that absorbs <b>infrared</b>." : "Click <b>every</b> molecule that a <b>microwave</b> can make rotate.", answer: pool.map((k, i) => test(k) ? "k" + i : null).filter(Boolean), names: Object.fromEntries(pool.map((k, i) => ["k" + i, MOL[k].f])),
        visual: s2 => svgW(pool.map((k, i) => { const x = 15 + i * 212; return card(x, molecule(k, x + 98, 120, 1.4) + T(x + 98, 210, MOL[k].f, { s: 18, c: "#37474f" }) + T(x + 98, 236, MOL[k].name, { s: 12, c: "#78909c" }), "k" + i, s2); }).join("")),
        explain: diff === 1 ? "Molecules with different atoms (or that bend) absorb IR; N₂ and O₂ don't." : "Polar molecules (uneven charge: CO, H₂O, NO₂, O₃) rotate; symmetric ones (N₂, O₂, CO₂, CH₄) don't.", summary: diff === 1 ? "IR absorbers" : "Polarity" }; }
    const regs = E.shuffle(["micro", "ir", "vis", "uv"]), ask = choice(["uv", "micro"]), X0 = 120, W = 155;
    return { kind: "pick", title: "👆 Electromagnetic spectrum", prompt: ask === "uv" ? "Click the region whose photons can <b>break chemical bonds</b>." : "Click the region with the <b>lowest-energy</b> photons.", answer: ["k" + regs.indexOf(ask)], names: Object.fromEntries(regs.map((r, i) => ["k" + i, PH[r].name])),
      visual: s2 => svgW(regs.map((r, i) => `<g class="pk" data-k="k${i}"><rect x="${X0 + i * W}" y="90" width="${W - 8}" height="110" rx="12" fill="${PH[r].col}" opacity=".85" ${E.ring(s2["k" + i])}/>${T(X0 + i * W + (W - 8) / 2, 140, "ABCD"[i], { s: 22, c: "#fff" })}${T(X0 + i * W + (W - 8) / 2, 170, lamTxt(PH[r].lam), { s: 13, c: "#fff" })}</g>`).join("") + T(430, 240, "(regions shuffled — read the wavelengths)", { s: 12, c: "#90a4ae" })),
      explain: "Energy ∝ 1/λ: microwaves (cm) lowest; ultraviolet (hundreds of nm) highest here.", summary: "Photon energy" };
  }),
  num: diff => E.diaT("ml-num", diff, 2, () => {
    if (diff === 1) { const l = choice([200, 250, 310, 400, 620]), ans = r2(1240 / l);
      return { kind: "num", title: "🧮 Photon energy (eV)", prompt: `Find the energy of a <b>${l} nm</b> photon. E (eV) = 1240 ÷ λ (nm).`, visual: render(st(3, { lam: 300 })), fields: [{ label: "Energy", unit: "eV", answer: ans, tol: 0.02 }], explain: `1240 ÷ ${l} = ${fmt(ans)} eV.`, summary: "E = hc/λ" }; }
    if (diff === 2) { const l = choice([200, 300, 400, 500]), ans = r2(6.63e-34 * 3e8 / (l * 1e-9) * 1e19);
      return { kind: "num", title: "🧮 Photon energy (J)", prompt: `Find the energy of a <b>${l} nm</b> photon in joules. E = hc ÷ λ (h = 6.63 × 10⁻³⁴, c = 3.00 × 10⁸). Give it in units of 10⁻¹⁹ J.`, visual: render(st(3, { lam: 400 })), fields: [{ label: "Energy", unit: "× 10⁻¹⁹ J", answer: ans, tol: 0.03 }], explain: `6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ ${l} × 10⁻⁹ = ${fmt(ans)} × 10⁻¹⁹ J.`, summary: "E in joules" }; }
    const b = choice([["O=O", 498], ["O–O in O₃", 364], ["Cl–Cl", 242], ["C–H", 413]]), ans = Math.round(119600 / b[1]);
    return { kind: "num", title: "🧮 Longest wavelength", prompt: `The ${b[0]} bond energy is <b>${b[1]} kJ/mol</b>. Find the longest wavelength that can break one bond. λ (nm) = 119 600 ÷ E (kJ/mol).`, visual: render(st(3, { mol: "O3", lam: 300 })), fields: [{ label: "λ max", unit: "nm", answer: ans, tol: 2 }], explain: `119 600 ÷ ${b[1]} = ${ans} nm.`, summary: "Bond-breaking λ" };
  }),
  mcq: diff => E.diaT("ml-mcq", diff, 2, () => { const q = choice([
      { ask: "Why are N₂ and O₂ (99% of the air) not greenhouse gases?", ok: "Their vibrations don't change their charge distribution, so they don't absorb IR", bad: ["They are too heavy", "They absorb all the visible light", "They are not in the atmosphere"], ex: "Identical atoms → no dipole change." },
      { ask: "How does UV light damage skin?", ok: "Its photons carry enough energy to break bonds in DNA", bad: ["It is very hot", "It makes skin cells rotate", "It is a type of sound"], ex: "That's why sunscreen and the ozone layer matter." },
      { ask: "Why does the ozone layer matter?", ok: "O₃ absorbs UV-B and UV-C before they reach the surface", bad: ["It traps infrared", "It makes the sky blue", "It produces oxygen for breathing"], ex: "CFCs destroyed ozone; the Montreal Protocol (1987) banned them." },
      { ask: "Microwave ovens heat food mainly because…", ok: "polar water molecules rotate in the changing field", bad: ["microwaves break bonds", "they make food radioactive", "they excite electrons"], ex: "Rotational energy spreads as heat." },
      { ask: "A photon of shorter wavelength has…", ok: "more energy", bad: ["less energy", "the same energy", "no energy"], ex: "E = hc/λ." },
      { ask: "Methane is a stronger greenhouse gas per molecule than CO₂. This means each CH₄ molecule…", ok: "traps more infrared energy", bad: ["breaks bonds in sunlight", "blocks ultraviolet", "reflects visible light"], ex: "About 80× more over 20 years." }]);
    return { kind: "mcq", title: "📘 Light & molecules", prompt: "Think about photon energy and what molecules do with it.", visual: render(st(Math.min(2, diff), { mol: choice(KEYS), ph: choice(Object.keys(PH)), reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Molecules & light" }; })
};
const LEVELS = {
  1: { intro: "Fire different kinds of light at molecules. Each type of photon does something different — or nothing.", pool: () => [S(1, 1, C.rot), S(2, 1, C.vib), S(2, 1, C.pass), S(3, 1, C.brk), D.pick(1), D.mcq(2), D.mcq(3)] },
  2: { intro: "These interactions explain the greenhouse effect, the ozone layer, smog and microwave ovens.", pool: () => [S(1, 1, C.oven), S(2, 1, C.ghg), S(2, 1, C.ozone), S(3, 1, C.brown), D.pick(2), D.pick(3), D.num(1)] },
  3: { intro: "Choose the exact wavelength. Breaking a bond needs a photon with enough energy: E = hc ÷ λ.", pool: () => [S(1, 1, C.e413), S(2, 1, C.o2), S(3, 1, C.no2), S(3, 1, C.uvb), D.num(1), D.num(2), D.num(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a molecule and a kind of light. Press ▶ to fire photons at it.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Fire",
  goals: () => [{ txt: "Make a molecule rotate", test: (s, m) => m.r }, { txt: "Make a molecule vibrate", test: (s, m) => m.v }, { txt: "Break a molecule apart", test: (s, m) => m.b }],
  track: (s, m, ran) => { if (!ran) return; const x = R(s); if (x === "rotate") m.r = 1; if (x === "vibrate") m.v = 1; if (x === "break") m.b = 1; },
  facts: () => "📘 John <b>Tyndall</b> showed in 1859 that CO₂ and water vapour absorb heat radiation while N₂ and O₂ do not — the start of greenhouse science."
});
E.start({ labId: "molight", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🌈", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🌈", "☀️", "⚛️", "✨"],
  exploreDemo: () => [{ set: { mol: "H2O", ph: "micro" }, run: true }, { set: { mol: "CO2", ph: "ir" }, run: true }, { set: { mol: "O3", ph: "uv" }, run: true }] });
})();
