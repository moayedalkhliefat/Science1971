"use strict";
// ===== Quantum Tunneling — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const K = 5.1231, PART = { e: { name: "electron", m: 1, emo: "🔵" }, p: { name: "proton", m: 1836, emo: "🔴" } };
const r2 = x => Math.round(x * 100) / 100;
function trans(s) { const Ee = s.E, V = s.V, a = r2(s.a), m = PART[s.part].m;
  if (Ee < V) { const x = K * Math.sqrt(m * (V - Ee)) * a; if (x > 300) return 0; const sh = Math.sinh(x); return 1 / (1 + V * V * sh * sh / (4 * Ee * (V - Ee))); }
  if (Ee === V) { const x = K * Math.sqrt(m * V) * a; return 1 / (1 + x * x / 4); }
  const sn = Math.sin(K * Math.sqrt(m * (Ee - V)) * a); return 1 / (1 + V * V * sn * sn / (4 * Ee * (Ee - V))); }
const kap = s => K * Math.sqrt(PART[s.part].m * Math.max(0, s.V - s.E));
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sci = x => { if (x <= 0) return "0"; const e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); return (m.toFixed(1) === "10.0" ? "1.0 × 10" + String(e + 1).split("").map(c => SUP[c]).join("") : m.toFixed(1) + " × 10" + String(e).split("").map(c => SUP[c]).join("")); };
const pct = t => t >= 0.001 ? fmt(Math.round(t * 1000) / 10) + " %" : t < 1e-300 ? "≈ 0 %" : sci(t * 100) + " %";
const per1000 = t => t * 1000 >= 1 ? fmt(Math.round(t * 1000)) : "less than 1";
function render(s) {
  const show = s.reveal, t = trans(s), base = 330, sc = 22, bx = 240, bw = 150 * r2(s.a), yE = base - sc * s.E, yV = base - sc * s.V, A = 24, lw = 70 / Math.sqrt(s.E), x1 = bx + bw;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += T(285, 46, PART[s.part].name + " · E = " + fmt(s.E) + " eV hits a " + fmt(s.V) + " eV barrier " + fmt(r2(s.a)) + " nm wide", { s: 13, c: "#37474f" });
  g += `<line x1="40" y1="${base}" x2="530" y2="${base}" stroke="#90a4ae" stroke-width="2"/><line x1="40" y1="${base}" x2="40" y2="90" stroke="#90a4ae" stroke-width="2"/>${T(52, 82, "energy (eV)", { s: 11, c: "#78909c", a: "start" })}`;
  [0, 5, 10].forEach(v => g += T(32, base - sc * v + 4, v, { s: 10, c: "#90a4ae", a: "end" }));
  g += `<rect x="${bx}" y="${yV}" width="${bw}" height="${base - yV}" fill="#ffcc80" stroke="#ef6c00" stroke-width="2"/>${T(bx + bw / 2, yV - 8, "V₀ = " + fmt(s.V) + " eV", { s: 12, c: "#e65100" })}`;
  g += `<path d="M${bx},${base + 16} h${bw} M${bx},${base + 10} v12 M${x1},${base + 10} v12" stroke="#546e7a" stroke-width="1.5"/>${T(bx + bw / 2, base + 32, "a = " + fmt(r2(s.a)) + " nm", { s: 12, c: "#546e7a" })}`;
  g += `<line x1="40" y1="${yE}" x2="530" y2="${yE}" stroke="#1565c0" stroke-width="1.5" stroke-dasharray="6 5"/>${T(110, yE - 30, "E = " + fmt(s.E) + " eV", { s: 12, c: "#1565c0" })}`;
  let p = `M40,${yE}`; for (let x = 40; x <= bx; x += 3) p += ` L${x},${yE - A * Math.sin(2 * Math.PI * (x - 40) / lw)}`;
  if (show) { const ph = 2 * Math.PI * (bx - 40) / lw, y0 = Math.sin(ph), aOut = A * Math.sqrt(t);
    for (let x = bx; x <= x1; x += 3) { const f = (x - bx) / Math.max(1, bw); p += s.E < s.V ? ` L${x},${yE - A * y0 * Math.pow(Math.max(Math.sqrt(t), 1e-6), f)}` : ` L${x},${yE - A * Math.sin(ph + 2 * Math.PI * (x - bx) / (70 / Math.sqrt(s.E - s.V + 0.01)))}`; }
    let q = ""; for (let x = x1; x <= 530; x += 3) q += (q ? " L" : "M") + `${x},${yE - aOut * Math.sin(2 * Math.PI * (x - x1) / lw)}`;
    g += `<path d="${p}" fill="none" stroke="#1e88e5" stroke-width="2.5"/><path d="${q}" fill="none" stroke="#1e88e5" stroke-width="2.5"/>`;
    const nT = Math.round(20 * t); for (let i = 0; i < 20; i++) { const through = i < nT, cx = through ? x1 + 18 + (i % 5) * 22 : 60 + (i % 7) * 22, cy = 372 + Math.floor((through ? i : i - nT) / (through ? 5 : 7)) * 14; g += `<circle cx="${cx}" cy="${cy}" r="5" fill="${s.part === "e" ? "#1e88e5" : "#e53935"}"/>`; }
    g += T(140, 420, "↩ bounced back: " + (20 - nT) + " of 20", { s: 11, c: "#546e7a" }) + T(x1 + 70, 420, "got through: " + nT + " of 20 →", { s: 11, c: "#2e7d32" });
  } else g += `<path d="${p}" fill="none" stroke="#1e88e5" stroke-width="2.5"/>` + T(285, 410, "press ▶ to fire the " + PART[s.part].name + "s", { s: 12, c: "#90a4ae" }) + T((x1 + 530) / 2, yE + 6, "?", { s: 22, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "RESULT", { s: 13, c: "#37474f" })}`;
  g += T(137, 54, s.E < s.V ? "classically: NONE can get over" : "classically: ALL get over", { s: 11, c: "#78909c" });
  if (show) { g += T(137, 86, "transmitted T = " + pct(t), { s: 16, c: "#2e7d32" }) + T(137, 110, "reflected R = " + pct(1 - t), { s: 13, c: "#c62828" }) + T(137, 136, "out of 1000: " + per1000(t) + " get through", { s: 12, c: "#37474f" });
    if (s.E < s.V) g += T(137, 160, "κ = " + fmt(Math.round(kap(s) * 10) / 10) + " nm⁻¹ · 2κa = " + fmt(Math.round(2 * kap(s) * r2(s.a) * 100) / 100), { s: 11, c: "#6a1b9a" });
    g += T(137, 182, s.E < s.V ? (t >= 1e-6 ? "TUNNELLING!" : "practically nothing tunnels") : t > 0.999 ? "perfect transmission (resonance)" : "some reflect even above the barrier", { s: 12, c: "#e65100" }); }
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 250, "inside the barrier the wave decays:", { s: 11, c: "#37474f" }) + T(137, 270, "κ = √(2m(V₀ − E)) ÷ ħ", { s: 13, c: "#37474f" }) + T(137, 290, "electron: κ = 5.12 √(V₀ − E) nm⁻¹", { s: 11, c: "#78909c" }) + T(137, 314, "T ≈ e^(−2κa)", { s: 14, c: "#1565c0" });
  g += T(137, 342, "thinner or lower barrier → more tunnel", { s: 11, c: "#546e7a" }) + T(137, 360, "heavier particle → far fewer tunnel", { s: 11, c: "#546e7a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "part", type: "choice", label: "Particle", options: Object.keys(PART).map(v => ({ v, label: PART[v].emo + " " + PART[v].name })), lock: lk("part") },
  { id: "E", type: "range", label: "Particle energy E", min: 0.5, max: 10, step: 0.5, nudge: 0.5, unit: "eV", lock: lk("E") },
  { id: "V", type: "range", label: "Barrier height V₀", min: 1, max: 10, step: 0.5, nudge: 0.5, unit: "eV", lock: lk("V") },
  { id: "a", type: "range", label: "Barrier width a", min: 0.1, max: 1, step: 0.05, nudge: 0.05, unit: "nm", lock: lk("a") }]; };
const st = (lv, o) => Object.assign({ lv, part: "e", E: 2, V: 5, a: 0.3 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => `T = ${pct(trans(s))} (${per1000(trans(s))} of 1000 got through).`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🌀 Tunnelling challenge", prompt: "Set up the barrier, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "A quantum particle is a wave. Inside a barrier higher than its energy the wave decays (T ≈ e^(−2κa)), so a thin, low barrier lets some through. Heavier particles have a much bigger κ. Above the barrier some waves still reflect, except at special energies (resonance)." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("qt-sim", diff, uses, mk);
const all = ["part", "E", "V", "a"], but = (...k) => all.filter(x => !k.includes(x));
const CH = {
  t10: () => simQ(1, "Electrons (2 eV) meet a 5 eV barrier. Change the width so that <b>at least 10%</b> tunnel through.", st(1, { a: 0.8 }), s => ok(s.E < s.V && trans(s) >= 0.1, "A 0.2 nm barrier lets about 10% through — classically it would be 0%.", said(s)), { a: 0.2 }, { lock: but("a"), wrong: { a: 0.25 } }),
  heavy: () => simQ(1, "Same barrier, same energy. Show that a heavier particle tunnels far less: make <b>fewer than 1 in a million</b> get through.", st(1, { V: 4 }), s => ok(trans(s) < 1e-6, "A proton is 1836× heavier: κ is 43× bigger, so T is about 10⁻⁸⁰.", said(s)), { part: "p" }, { lock: but("part"), wrong: { part: "e" } }),
  e30: () => simQ(1, "Barrier 6 eV, 0.2 nm. Raise the electron energy so that <b>at least 30%</b> get through — but keep E <b>below</b> the barrier.", st(1, { V: 6, a: 0.2, E: 1 }), s => ok(s.E < s.V && trans(s) >= 0.3, "E = 5.5 eV: V₀ − E is small, so κ is small and the wave hardly decays.", s.E >= s.V ? "E must stay below V₀." : said(s)), { E: 5.5 }, { lock: but("E"), wrong: { E: 5 } }),
  lower: () => simQ(1, "1 eV electrons, 0.5 nm barrier. Lower the barrier until <b>at least 5%</b> tunnel — it must stay <b>higher</b> than E.", st(1, { E: 1, a: 0.5, V: 5 }), s => ok(s.E < s.V && trans(s) >= 0.05, "V₀ = 1.5 eV gives about 9%.", s.E >= s.V ? "The barrier must stay higher than 1 eV." : said(s)), { V: 1.5 }, { lock: but("V"), wrong: { V: 2 } }),
  n200: () => simQ(2, "3 eV electrons, 5 eV barrier. Fire 1000: make <b>between 150 and 250</b> get through.", st(2, { E: 3, a: 0.5 }), s => { const n = trans(s) * 1000; return ok(n >= 150 && n <= 250, "0.2 nm: T = 19% → 192 of 1000.", said(s)); }, { a: 0.2 }, { lock: but("a"), wrong: { a: 0.25 } }),
  x100: () => simQ(2, "3 eV electrons, 5 eV barrier: at 0.1 nm, 606 of 1000 get through. Find the width that lets <b>about 100× fewer</b> through (5 to 7 of 1000).", st(2, { E: 3, a: 0.1 }), s => { const n = trans(s) * 1000; return ok(n >= 5 && n <= 7, "0.45 nm: about 6 of 1000. Width up 0.35 nm → T down ~100×.", said(s)); }, { a: 0.45 }, { lock: but("a"), wrong: { a: 0.4 } }),
  above: () => simQ(2, "The electrons have <b>more</b> energy than the 5 eV barrier. Show that some still bounce back: make <b>R at least 50%</b>.", st(2, { E: 9 }), s => ok(s.E > s.V && 1 - trans(s) >= 0.5, "Just above the barrier the wave partly reflects at the edges — impossible classically.", s.E <= s.V ? "E must be above V₀." : `R = ${pct(1 - trans(s))}.`), { E: 5.5 }, { lock: but("E"), wrong: { E: 7 } }),
  v1e4: () => simQ(2, "1 eV electrons, 0.5 nm barrier. Raise the barrier until <b>fewer than 1 in 10 000</b> get through.", st(2, { E: 1, a: 0.5, V: 2 }), s => ok(trans(s) < 1e-4, "V₀ = 5 eV: T ≈ 9 × 10⁻⁵.", said(s)), { V: 5 }, { lock: but("V"), wrong: { V: 4 } }),
  res: () => simQ(3, "4 eV barrier, 0.5 nm. Find an energy <b>above</b> the barrier that gives <b>perfect transmission</b> (T above 99.9%).", st(3, { V: 4, a: 0.5, E: 7 }), s => ok(s.E > s.V && trans(s) > 0.999, "Resonance: a whole number of half-wavelengths fits in the barrier, so reflections cancel.", said(s)), { E: 5.5 }, { lock: but("E"), wrong: { E: 6 } }),
  stm: () => simQ(3, "STM: the gap between tip and surface is the barrier (E = 1 eV, V₀ = 5 eV). At 0.6 nm the current is 1 unit. Move the tip so the current is <b>50 to 70 times bigger</b>.", st(3, { E: 1, a: 0.6 }), s => { const r = trans(s) / trans(st(3, { E: 1, a: 0.6 })); return ok(r >= 50 && r <= 70, "0.4 nm: current × 60. A tiny height change → a huge current change, so the STM can see single atoms.", `Current × ${fmt(Math.round(r * 10) / 10)}.`); }, { a: 0.4 }, { lock: but("a"), wrong: { a: 0.5 } }),
  wide: () => simQ(3, "A 5 eV barrier <b>1.0 nm</b> wide. Choose the electron energy (below V₀) so that <b>at least 0.1%</b> still tunnel.", st(3, { a: 1, E: 2 }), s => ok(s.E < s.V && trans(s) >= 0.001, "E = 4.5 eV: V₀ − E is only 0.5 eV, so κ is small.", s.E >= s.V ? "E must stay below V₀." : said(s)), { E: 4.5 }, { lock: but("E"), wrong: { E: 4 } }),
  half: () => simQ(3, "1 eV electrons, 0.3 nm barrier. Choose the barrier height so that <b>about one third</b> (30% to 40%) get through (V₀ above E).", st(3, { E: 1, a: 0.3, V: 5 }), s => ok(s.E < s.V && trans(s) >= 0.3 && trans(s) <= 0.4, "V₀ = 1.5 eV: about 34% of the electrons tunnel.", s.E >= s.V ? "V₀ must be above 1 eV." : said(s)), { V: 1.5 }, { lock: but("V"), wrong: { V: 2.5 } })
};
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
function mini(x, s, lab) { const base = 230, sc = 15, bx = x + 70, bw = 110 * s.a, yE = base - sc * s.E, yV = base - sc * s.V;
  return `<line x1="${x + 12}" y1="${base}" x2="${x + 186}" y2="${base}" stroke="#90a4ae" stroke-width="2"/><rect x="${bx}" y="${yV}" width="${bw}" height="${base - yV}" fill="#ffcc80" stroke="#ef6c00" stroke-width="2"/><line x1="${x + 12}" y1="${yE}" x2="${x + 186}" y2="${yE}" stroke="#1565c0" stroke-width="2" stroke-dasharray="5 4"/>` +
    T(x + 98, 40, lab, { s: 16, c: "#37474f" }) + T(x + 98, 256, "E " + fmt(s.E) + " · V₀ " + fmt(s.V) + " eV", { s: 11, c: "#546e7a" }) + T(x + 98, 274, "width " + fmt(s.a) + " nm", { s: 11, c: "#546e7a" }); }
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const D = {
  pick: diff => E.diaT("qt-pick", diff, 2, () => {
    let cs;
    if (diff === 1) { for (let t = 0; t < 80; t++) { cs = [0, 1, 2, 3].map(() => st(1, { E: 2, V: choice([3, 5, 8]), a: choice([0.2, 0.4, 0.6, 0.8]) })); const ts = cs.map(trans), mx = Math.max(...ts); if (new Set(cs.map(c => c.V + "/" + c.a)).size === 4 && ts.filter(v => v > mx / 3).length === 1) break; }
      const ts = cs.map(trans), best = ts.indexOf(Math.max(...ts));
      return { kind: "pick", title: "👆 Easiest to tunnel", prompt: "2 eV electrons meet four barriers. Click the barrier they tunnel through <b>most easily</b>.", answer: ["k" + best], names: Object.fromEntries(cs.map((c, i) => ["k" + i, "barrier " + "ABCD"[i]])),
        visual: s2 => svgW(cs.map((c, i) => card(15 + i * 212, mini(15 + i * 212, c, "ABCD"[i]), "k" + i, s2)).join("")), explain: "The lowest and thinnest barrier gives the smallest 2κa, so the biggest T.", summary: "Barrier height and width" }; }
    if (diff === 2) { for (let t = 0; t < 80; t++) { cs = [0, 1, 2, 3].map(() => st(1, { E: choice([2, 3, 4, 5, 6]), V: choice([3, 4, 5]), a: choice([0.3, 0.5]) })); const n = cs.filter(c => c.E < c.V).length; if (n >= 1 && n <= 3 && cs.every(c => c.E !== c.V)) break; }
      return { kind: "pick", many: true, title: "👆 Only by tunnelling", prompt: "Click <b>every</b> case where electrons can get through <b>only by tunnelling</b> (classically impossible).", answer: cs.map((c, i) => c.E < c.V ? "k" + i : null).filter(Boolean), names: Object.fromEntries(cs.map((c, i) => ["k" + i, "case " + "ABCD"[i]])),
        visual: s2 => svgW(cs.map((c, i) => card(15 + i * 212, mini(15 + i * 212, c, "ABCD"[i]), "k" + i, s2)).join("")), explain: "Tunnelling means E is below the top of the barrier (V₀).", summary: "Classical vs quantum" }; }
    for (let t = 0; t < 200; t++) { cs = [0, 1, 2, 3].map(() => st(1, { E: choice([1, 2, 3]), V: choice([4, 5, 6]), a: choice([0.1, 0.2, 0.3, 0.5, 0.8]) })); const ts = cs.map(trans), n = ts.filter(v => v >= 0.01).length; if (n >= 1 && n <= 3 && ts.every(v => v >= 0.03 || v <= 0.003) && new Set(cs.map(c => c.E + "/" + c.V + "/" + c.a)).size === 4) break; }
    return { kind: "pick", many: true, title: "👆 At least 1%", prompt: "Click <b>every</b> barrier where <b>at least 1%</b> of the electrons get through. Use κ = 5.12 √(V₀ − E) nm⁻¹ and T ≈ e^(−2κa).", answer: cs.map((c, i) => trans(c) >= 0.01 ? "k" + i : null).filter(Boolean), names: Object.fromEntries(cs.map((c, i) => ["k" + i, "barrier " + "ABCD"[i]])),
      visual: s2 => svgW(cs.map((c, i) => card(15 + i * 212, mini(15 + i * 212, c, "ABCD"[i]), "k" + i, s2)).join("")), explain: "1% needs 2κa below about 4.6. " + cs.map((c, i) => "ABCD"[i] + ": 2κa = " + fmt(Math.round(2 * kap(c) * c.a * 10) / 10)).join(", ") + ".", summary: "Estimating T" };
  }),
  num: diff => E.diaT("qt-num", diff, 2, () => {
    if (diff === 1) { const t = choice([0.02, 0.05, 0.08, 0.12]), n = choice([500, 2000, 5000]), ans = Math.round(t * n);
      return { kind: "num", title: "🧮 How many get through?", prompt: `The transmission is <b>T = ${t * 100}%</b>. <b>${fmt(n)}</b> electrons are fired at the barrier. How many tunnel through?`, visual: render(st(1, { reveal: true })), fields: [{ label: "Electrons through", unit: "", answer: ans, tol: 0 }], explain: `${t} × ${fmt(n)} = ${ans}.`, summary: "Probability × number" }; }
    if (diff === 2) { const Ee = choice([1, 2, 3]), V = choice([4, 5, 6, 7]), ans = Math.round(5.12 * Math.sqrt(V - Ee) * 100) / 100;
      return { kind: "num", title: "🧮 Decay constant", prompt: `An electron with <b>E = ${Ee} eV</b> meets a barrier <b>V₀ = ${V} eV</b>. Find κ = 5.12 × √(V₀ − E).`, visual: render(st(2, { E: Ee, V, reveal: true })), fields: [{ label: "κ", unit: "nm⁻¹", answer: ans, tol: 0.05 }], explain: `5.12 × √${V - Ee} = ${fmt(ans)} nm⁻¹.`, summary: "κ" }; }
    const d = choice([0.05, 0.1, 0.15, 0.2]), ans = Math.round(Math.exp(2 * 10 * d) * 100) / 100;
    return { kind: "num", title: "🧮 STM current", prompt: `In a scanning tunnelling microscope κ = 10 nm⁻¹. The tip moves <b>${d} nm closer</b>. The current rises by a factor e^(2κΔd). Find the factor.`, visual: render(st(3, { E: 1, a: 0.5, reveal: true })), fields: [{ label: "Factor", unit: "×", answer: ans, tol: Math.max(0.02, ans * 0.01) }], explain: `e^(2 × 10 × ${d}) = e^${fmt(2 * 10 * d)} = ${fmt(ans)}.`, summary: "STM sensitivity" };
  }),
  mcq: diff => E.diaT("qt-mcq", diff, 2, () => { const q = choice([
      { ask: "Why can an electron pass through a barrier higher than its energy?", ok: "It behaves as a wave that does not drop to zero inside the barrier", bad: ["It borrows energy from the barrier forever", "The barrier has holes in it", "It always has more energy than it seems"], ex: "The wave decays exponentially inside, so a thin barrier leaves some wave on the other side." },
      { ask: "Why can't you walk through a wall by tunnelling?", ok: "Your huge mass makes the probability unimaginably small", bad: ["Walls are made of protons", "Tunnelling only works on Mondays", "Humans are not made of atoms"], ex: "κ grows with √m: for a person T is effectively zero." },
      { ask: "The Sun can fuse hydrogen at 15 million °C, although protons repel. This needs…", ok: "protons tunnelling through the electrical (Coulomb) barrier", bad: ["the protons to stop moving", "gravity to cancel the charge", "electrons to turn into protons"], ex: "Without tunnelling the Sun would need to be far hotter." },
      { ask: "A scanning tunnelling microscope (STM) can image single atoms because…", ok: "the tunnelling current changes enormously with tiny changes in gap", bad: ["it uses very bright light", "it uses X-rays", "atoms glow when touched"], ex: "About 10× more current for every 0.1 nm closer." },
      { ask: "Alpha decay happens because the alpha particle…", ok: "tunnels out through the nuclear energy barrier", bad: ["is pushed out by electrons", "has more energy than the barrier", "is a photon"], ex: "Gamow explained alpha decay by tunnelling in 1928." },
      { ask: "Doubling a barrier's width roughly…", ok: "squares the (small) transmission — far fewer get through", bad: ["halves the transmission", "doubles the transmission", "has no effect"], ex: "T ≈ e^(−2κa): doubling a squares e^(−2κa)." }]);
    return { kind: "mcq", title: "📘 Tunnelling ideas", prompt: "Think about waves inside barriers.", visual: render(st(diff >= 3 ? 3 : 1, { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Quantum tunnelling" }; })
};
const LEVELS = {
  1: { intro: "Fire quantum particles at a barrier higher than their energy. Classically none get through — but some do!", pool: () => [S(1, 1, CH.t10), S(2, 1, CH.heavy), S(2, 1, CH.e30), S(3, 1, CH.lower), D.pick(1), D.pick(2), D.mcq(1)] },
  2: { intro: "Measure the transmission T and the reflection R. Tunnelling is extremely sensitive to the barrier width.", pool: () => [S(1, 1, CH.n200), S(2, 1, CH.v1e4), S(3, 1, CH.x100), S(3, 1, CH.above), D.num(1), D.num(2), D.mcq(2)] },
  3: { intro: "Use tunnelling like a physicist: the STM microscope, resonances and barrier design.", pool: () => [S(1, 1, CH.half), S(2, 1, CH.wide), S(3, 1, CH.stm), S(3, 1, CH.res), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose the particle, its energy and the barrier. Press ▶ to fire them and see how many tunnel through.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Fire",
  goals: () => [{ txt: "Tunnel at least 1% through a higher barrier", test: (s, m) => m.t }, { txt: "See particles bounce back even with E > V₀", test: (s, m) => m.r }, { txt: "Try a heavy proton", test: (s, m) => m.p }],
  track: (s, m, ran) => { if (!ran) return; if (s.E < s.V && trans(s) >= 0.01) m.t = 1; if (s.E > s.V && trans(s) < 0.9) m.r = 1; if (s.part === "p") m.p = 1; },
  facts: () => "📘 Flash memory in phones and USB sticks stores data by making electrons <b>tunnel</b> through a thin insulating layer."
});
E.start({ labId: "tunnel", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🌀", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🌀", "⚛️", "🔵", "✨"],
  exploreDemo: () => [{ set: { E: 2, V: 5, a: 0.3 }, run: true }, { set: { E: 5.5 }, run: true }, { set: { part: "p" }, run: true }] });
})();
