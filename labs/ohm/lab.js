"use strict";
// ===== Ohm's Law & Resistance in a Wire — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;
const MAT = { nich: { name: "Nichrome", rho: 1.10e-6, col: "#78909c" }, con: { name: "Constantan", rho: 4.9e-7, col: "#a1887f" }, cu: { name: "Copper", rho: 1.7e-8, col: "#e67e22" } };
const area = d => Math.PI * Math.pow(d / 2000, 2); // d in mm → m²
const Rw = s => MAT[s.mat].rho * (s.L / 100) / area(s.d);
const I = (s, V) => { V = V == null ? s.V : V; if (s.comp === "lamp") return 0.3 * Math.pow(Math.abs(V) / 6, 0.6) * Math.sign(V); if (s.comp === "diode") return V > 0.6 ? (V - 0.6) / 2 : 0; return V / Rw(s); };
const Rnow = s => { const i = I(s); return i === 0 ? Infinity : s.V / i; };
const fR = R => !isFinite(R) ? "∞ (no current)" : R < 1 ? fmt(r3(R)) : fmt(r2(R));
const comp = s => s.comp || "wire";
function graph(s, x, y, w, h) {
  const neg = s.lv >= 3, vmin = neg ? -6 : 0, c = comp(s), imax = c === "lamp" ? 0.35 : c === "diode" ? 3 : Math.min(3, Math.max(1.2, 6 / Rw(s) * 1.1));
  const X = v => x + (v - vmin) / (6 - vmin) * w, Y = i => y + h / (neg ? 2 : 1) - Math.max(-1.05, Math.min(1.05, i / imax)) * (neg ? h / 2 : h);
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fafbfc" stroke="#e0e6ea"/><line x1="${X(0)}" y1="${y}" x2="${X(0)}" y2="${y + h}" stroke="#90a4ae"/><line x1="${x}" y1="${Y(0)}" x2="${x + w}" y2="${Y(0)}" stroke="#90a4ae"/>`;
  let d = ""; for (let v = vmin; v <= 6.0001; v += 0.1) d += (d ? "L" : "M") + X(v).toFixed(1) + "," + Y(I(s, v)).toFixed(1);
  g += `<path d="${d}" fill="none" stroke="#1565c0" stroke-width="2.5"/>`;
  if (s.reveal) g += `<circle cx="${X(s.V)}" cy="${Y(I(s))}" r="6" fill="#e65100" stroke="#fff" stroke-width="2"/>`;
  g += T(x + w, Y(0) + 16, "V", { s: 11, c: "#546e7a", a: "end" }) + T(X(0) + 6, y + 12, "I", { s: 11, c: "#546e7a", a: "start" }) + T(x + w / 2, y + h + 16, "current–voltage (I–V) graph", { s: 10, c: "#90a4ae" });
  return g;
}
function render(s) {
  const c = comp(s), show = s.reveal, i = I(s), big = c === "wire" && Math.abs(i) > 5;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="520" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  // circuit loop
  g += `<path d="M90,120 H470 V330 M90,120 V330 H220 M330,330 H470" fill="none" stroke="#455a64" stroke-width="3"/>`;
  g += `<rect x="220" y="312" width="110" height="36" rx="6" fill="#37474f"/>${T(275, 336, (s.V > 0 ? "+" : "") + fmt(s.V) + " V supply", { s: 13, c: "#fff" })}`;
  g += `<circle cx="470" cy="225" r="22" fill="#fff" stroke="#37474f" stroke-width="2"/>${T(470, 231, "A", { s: 15, c: "#37474f" })}`;
  // component between (130..430, 120)
  if (c === "wire") { const th = 2 + s.d * 9, m = MAT[s.mat], len = 70 + s.L * 1.3;
    g += `<rect x="${280 - len / 2 - 6}" y="96" width="${len + 12}" height="10" fill="#fff8e1" stroke="#ffcc80"/>${T(280, 92, s.L + " cm · " + s.d + " mm wide · " + m.name, { s: 12, c: "#5d4037" })}<line x1="${280 - len / 2}" y1="120" x2="${280 + len / 2}" y2="120" stroke="${m.col}" stroke-width="${th}" stroke-linecap="round"/>`;
    if (show && big) g += T(280, 150, "⚠️ huge current — the wire gets very hot!", { s: 12, c: "#c62828" }); }
  else if (c === "lamp") { const p = show ? Math.min(1, Math.abs(s.V * i) / 1.8) : 0;
    g += `<rect x="230" y="105" width="100" height="30" fill="#fff"/><circle cx="280" cy="120" r="${22 + p * 16}" fill="#ffeb3b" opacity="${p * 0.6}"/><circle cx="280" cy="120" r="20" fill="#fffde7" stroke="#37474f" stroke-width="2.5"/><path d="M266,120 l6,-8 l6,16 l6,-16 l6,8" fill="none" stroke="#ff8f00" stroke-width="2"/>${T(280, 92, "filament lamp", { s: 12, c: "#5d4037" })}`; }
  else g += `<rect x="240" y="100" width="80" height="40" fill="#fff"/><path d="M262,104 L262,136 L294,120Z" fill="#37474f"/><line x1="296" y1="102" x2="296" y2="138" stroke="#37474f" stroke-width="4"/><line x1="240" y1="120" x2="262" y2="120" stroke="#455a64" stroke-width="3"/><line x1="296" y1="120" x2="320" y2="120" stroke="#455a64" stroke-width="3"/>${T(280, 92, "diode (current flows → only)", { s: 12, c: "#5d4037" })}`;
  // voltmeter across component
  g += `<path d="M150,120 V200 H250 M310,200 H410 V120" fill="none" stroke="#7e57c2" stroke-width="2" stroke-dasharray="5 4"/><circle cx="280" cy="200" r="22" fill="#fff" stroke="#7e57c2" stroke-width="2"/>${T(280, 206, "V", { s: 15, c: "#7e57c2" })}`;
  if (show && i !== 0) { const dir = i > 0 ? 1 : -1; for (let k = 0; k < 4; k++) { const x = 120 + k * 95; g += `<path d="M${x},${255} l${12 * dir},0 l${-5 * dir},-5 M${x + 12 * dir},255 l${-5 * dir},5" stroke="#e65100" stroke-width="2" fill="none"/>`; } g += T(280, 278, "conventional current " + (i > 0 ? "→" : "←"), { s: 11, c: "#e65100" }); }
  if (!show) g += T(280, 400, "press ▶ to switch on and take readings", { s: 13, c: "#90a4ae" });
  // readings panel
  g += `<g transform="translate(555,20)"><rect width="285" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(142, 30, "READINGS", { s: 13, c: "#37474f" })}`;
  if (show) g += T(142, 60, "voltmeter: " + fmt(s.V) + " V", { s: 15, c: "#7e57c2" }) + T(142, 86, "ammeter: " + (Math.abs(i) >= 10 ? fmt(Math.round(i * 10) / 10) : fmt(r3(i))) + " A", { s: 15, c: "#e65100" }) + T(142, 114, "R = V ÷ I = " + fR(Rnow(s)) + " Ω", { s: 15, c: "#1565c0" });
  else g += T(142, 90, "?", { s: 26, c: "#90a4ae" });
  g += graph(s, 25, 140, 235, 170);
  g += T(142, 352, c === "wire" ? "R = ρL ÷ A,  A = π(d/2)²" : c === "lamp" ? "hot filament → R rises" : "diode: needs about 0.6 V forward", { s: 12, c: "#37474f" });
  if (c === "wire") g += T(142, 374, "ρ (" + MAT[s.mat].name + ") = " + (MAT[s.mat].rho * 1e8).toFixed(1).replace(/\.0$/, "") + " × 10⁻⁸ Ω m", { s: 11, c: "#78909c" });
  g += T(142, 396, "V = I × R", { s: 12, c: "#78909c" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "comp", type: "choice", label: "Component", options: [{ v: "wire", label: "〰️ Wire" }, { v: "lamp", label: "💡 Lamp" }, { v: "diode", label: "▶| Diode" }], hide: () => lv < 3, lock: lk("comp") },
  { id: "mat", type: "select", label: "Wire material", options: Object.keys(MAT).map(v => ({ v, label: MAT[v].name })), hide: s => comp(s) !== "wire", lock: lk("mat") },
  { id: "L", type: "range", label: "Length", min: 5, max: 200, step: 5, nudge: 5, unit: "cm", hide: s => comp(s) !== "wire", lock: lk("L") },
  { id: "d", type: "range", label: "Diameter", min: 0.1, max: 1, step: 0.1, nudge: 0.1, unit: "mm", hide: s => comp(s) !== "wire", lock: lk("d") },
  { id: "V", type: "range", label: "Supply voltage", min: lv >= 3 ? -6 : 0, max: 6, step: 0.1, nudge: 0.1, unit: "V", lock: lk("V") }]; };
const st = (lv, o) => Object.assign({ lv, comp: "wire", mat: "nich", L: 100, d: 0.5, V: 1.5 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 700); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => `${fmt(s.V)} V → ${fmt(r3(I(s)))} A, R = ${fR(Rnow(s))} Ω.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🔌 Ohm's law challenge", prompt: "Set up the circuit, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "V = I × R. For a wire R = ρL ÷ A: double the length → double R; double the diameter → area ×4 → R ÷ 4. A lamp's resistance rises as it heats; a diode only conducts forwards, above about 0.6 V." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("ohm-sim", diff, uses, mk);
const near = (a, b, t) => Math.abs(a - b) <= t;
const C = {
  c05: () => simQ(1, "Make a current of <b>0.50 A</b> flow through the nichrome wire.", st(1), s => ok(near(I(s), 0.5, 0.01), "2.8 V ÷ 5.6 Ω = 0.50 A.", said(s)), { V: 2.8 }, { lock: ["mat", "L", "d"], wrong: { V: 2 } }),
  dbl: () => { const i0 = I(st(1)); return simQ(1, `The current is ${fmt(r3(i0))} A. <b>Double the current</b> without changing the wire.`, st(1), s => ok(near(I(s), 2 * i0, 0.01), "Double the voltage → double the current: the wire is ohmic.", said(s)), { V: 3 }, { lock: ["mat", "L", "d"], wrong: { V: 2.5 } }); },
  len2: () => { const s0 = st(1, { L: 50 }), R0 = Rw(s0); return simQ(1, `This wire is ${fmt(r2(R0))} Ω. <b>Double its resistance</b> by changing only its length.`, s0, s => ok(near(Rw(s), 2 * R0, 0.05), "Twice the length → twice the resistance (R ∝ L).", `R = ${fR(Rw(s))} Ω.`), { L: 100 }, { lock: ["mat", "d", "V"], wrong: { L: 80 } }); },
  best: () => simQ(1, "Choose the material that lets the <b>biggest current</b> flow.", st(1, { mat: "con" }), s => ok(s.mat === "cu", "Copper has the lowest resistivity — that's why it is used for cables.", `${MAT[s.mat].name}: ${fmt(r3(I(s)))} A.`), { mat: "cu" }, { lock: ["L", "d", "V"], wrong: { mat: "nich" } }),
  r10: () => simQ(2, "Make the nichrome wire's resistance <b>10 Ω</b> (±0.3).", st(2), s => ok(near(Rw(s), 10, 0.3), "180 cm: R = 1.10 × 10⁻⁶ × 1.8 ÷ 1.96 × 10⁻⁷ ≈ 10.1 Ω.", `R = ${fR(Rw(s))} Ω.`), { L: 180 }, { lock: ["mat", "d", "V"], wrong: { L: 150 } }),
  quarter: () => { const s0 = st(2, { d: 0.2 }), R0 = Rw(s0); return simQ(2, `This thin wire is ${fmt(r2(R0))} Ω. Make its resistance <b>4 times smaller</b> by changing only the diameter.`, s0, s => ok(near(Rw(s), R0 / 4, R0 * 0.02), "Double the diameter → 4× the area → R ÷ 4.", `R = ${fR(Rw(s))} Ω.`), { d: 0.4 }, { lock: ["mat", "L", "V"], wrong: { d: 0.3 } }); },
  match: () => simQ(2, "A constantan wire (100 cm, 0.5 mm) is <b>2.50 Ω</b>. Make a <b>nichrome</b> wire of the same diameter with the same resistance (±0.1 Ω).", st(2), s => ok(s.mat === "nich" && near(Rw(s), 2.5, 0.1), "Nichrome's ρ is 2.2× bigger, so it needs only ~45 cm.", `R = ${fR(Rw(s))} Ω.`), { L: 45 }, { lock: ["mat", "d", "V"], wrong: { L: 50 } }),
  i02: () => simQ(2, "With <b>6.0 V</b> and a <b>0.3 mm</b> nichrome wire, make the current <b>0.20 A</b> (±0.01).", st(2, { d: 0.3, V: 6 }), s => ok(near(I(s), 0.2, 0.01), "R needed = 6 ÷ 0.2 = 30 Ω → about 195 cm.", said(s)), { L: 195 }, { lock: ["mat", "d", "V"], wrong: { L: 180 } }),
  lamp15: () => simQ(3, "Filament lamp: set the voltage so its resistance is <b>15 Ω</b> (±0.3).", st(3, { comp: "lamp", V: 6 }), s => ok(comp(s) === "lamp" && near(Rnow(s), 15, 0.3), "At 3 V the lamp is 15 Ω, but at 6 V it is 20 Ω — non-ohmic.", said(s)), { V: 3 }, { lock: ["comp"], wrong: { V: 2.5 } }),
  rev: () => simQ(3, "Diode: <b>reverse-bias</b> it with at least <b>3 V</b> and show that no current flows.", st(3, { comp: "diode", V: 2 }), s => ok(comp(s) === "diode" && s.V <= -3 && I(s) === 0, "Reverse-biased: the diode's resistance is huge, so I = 0.", s.V > -3 ? "The voltage must be −3 V or less (reverse)." : said(s)), { V: -3 }, { lock: ["comp"], wrong: { V: 3 } }),
  dOn: () => simQ(3, "Diode: make a forward current of <b>0.50 A</b> (±0.01).", st(3, { comp: "diode", V: 0.5 }), s => ok(comp(s) === "diode" && near(I(s), 0.5, 0.01), "1.6 V: 0.6 V to switch on, then 1.0 V across its 2 Ω.", said(s)), { V: 1.6 }, { lock: ["comp"], wrong: { V: 1 } }),
  ohmic: () => simQ(3, "Choose the component and voltage so the resistance is <b>5.60 Ω at 4.0 V</b> — the same as at any voltage.", st(3, { comp: "lamp", V: 2 }), s => ok(comp(s) === "wire" && near(s.V, 4, 0.001) && near(Rnow(s), 5.6, 0.02), "The wire at constant temperature is ohmic: R stays 5.60 Ω.", s.V !== 4 ? "Set the supply to 4.0 V." : said(s)), { comp: "wire", V: 4 }, { wrong: { comp: "lamp", V: 4 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("ohm-pick", diff, 2, () => {
    if (diff < 3) { let pool, want = choice(["highest", "lowest"]);
      for (let t = 0; t < 50; t++) { pool = [0, 1, 2, 3].map(() => ({ mat: choice(["nich", "con"]), L: choice([50, 100, 150, 200]), d: choice([0.2, 0.4, 0.6]) })); const Rs = pool.map(Rw).map(r2), ex = want === "highest" ? Math.max(...Rs) : Math.min(...Rs); if (Rs.filter(r => r === ex).length === 1 && new Set(Rs).size === 4) break; }
      const Rs = pool.map(Rw), ex = want === "highest" ? Math.max(...Rs) : Math.min(...Rs);
      return { kind: "pick", title: "👆 Which wire?", prompt: `Click the wire with the <b>${want}</b> resistance.`, answer: [pool.map((w, i) => Rw(w) === ex ? "k" + i : null).filter(Boolean)[0]], names: Object.fromEntries(pool.map((w, i) => ["k" + i, MAT[w.mat].name + " " + w.L + " cm, " + w.d + " mm"])),
        visual: s2 => svgW(pool.map((w, i) => { const x = 15 + i * 212; return card(x, `<line x1="${x + 98 - w.L / 2.6}" y1="110" x2="${x + 98 + w.L / 2.6}" y2="110" stroke="${MAT[w.mat].col}" stroke-width="${2 + w.d * 12}" stroke-linecap="round"/>` + T(x + 98, 60, "Wire " + "ABCD"[i], { s: 15, c: "#37474f" }) + T(x + 98, 180, MAT[w.mat].name, { s: 14, c: "#37474f" }) + T(x + 98, 206, "length " + w.L + " cm", { s: 13, c: "#78909c" }) + T(x + 98, 230, "diameter " + w.d + " mm", { s: 13, c: "#78909c" }), "k" + i, s2); }).join("")),
        explain: "R = ρL ÷ A: " + pool.map((w, i) => "ABCD"[i] + " " + fmt(r2(Rw(w))) + " Ω").join(", ") + ".", summary: "R = ρL/A" }; }
    const kinds = E.shuffle([{ k: "r1", c: "wire", nm: "resistor (5.6 Ω)" }, { k: "r2", c: "wire2", nm: "resistor (11 Ω)" }, { k: "lamp", c: "lamp", nm: "filament lamp" }, { k: "diode", c: "diode", nm: "diode" }]);
    const ask = choice(["lamp", "diode", "ohm"]);
    const mk = c => c === "wire2" ? st(3, { L: 200 }) : st(3, { comp: c });
    return { kind: "pick", many: ask === "ohm", title: "👆 I–V graphs", prompt: ask === "ohm" ? "Click <b>every</b> graph of a component that obeys <b>Ohm's law</b>." : `Click the I–V graph of a <b>${ask === "lamp" ? "filament lamp" : "diode"}</b>.`, answer: kinds.map((o, i) => (ask === "ohm" ? o.c.startsWith("wire") : o.c === ask) ? "k" + i : null).filter(Boolean), names: Object.fromEntries(kinds.map((o, i) => ["k" + i, o.nm])),
      visual: s2 => svgW(kinds.map((o, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 46, "Graph " + "ABCD"[i], { s: 15, c: "#37474f" }) + graph(mk(o.c), x + 18, 66, 160, 170), "k" + i, s2); }).join("")),
      explain: "Ohmic: straight line through the origin. Lamp: curve that flattens (R rises). Diode: zero until ~0.6 V forwards.", summary: "I–V characteristics" };
  }),
  num: diff => E.diaT("ohm-num", diff, 2, () => {
    if (diff === 1) { const V = choice([1.5, 3, 4.5, 6]), R = choice([2, 3, 4, 5, 6, 8, 10, 12]), i = r3(V / R);
      return { kind: "num", title: "🧮 Ohm's law", prompt: `A resistor has <b>${V} V</b> across it and <b>${fmt(i)} A</b> through it.`, visual: render(st(1, { V })), fields: [{ label: "Resistance", unit: "Ω", answer: r2(V / i), tol: 0.1 }], explain: `R = V ÷ I = ${V} ÷ ${fmt(i)} = ${fmt(r2(V / i))} Ω.`, summary: "R = V/I" }; }
    if (diff === 2) { const w = st(2, { L: choice([50, 80, 120, 150]), d: choice([0.2, 0.4, 0.5]) }), R = r2(Rw(w));
      return { kind: "num", title: "🧮 Resistance of a wire", prompt: `Nichrome (ρ = 1.10 × 10⁻⁶ Ω m), length <b>${w.L} cm</b>, diameter <b>${w.d} mm</b>. Use R = ρL ÷ A with A = π(d/2)².`, visual: render(w), fields: [{ label: "Resistance", unit: "Ω", answer: R, tol: Math.max(0.05, R * 0.02) }], explain: `A = π × (${w.d / 2} × 10⁻³)² = ${(area(w.d) * 1e7).toFixed(3)} × 10⁻⁷ m²; R = 1.10 × 10⁻⁶ × ${w.L / 100} ÷ A = ${fmt(R)} Ω.`, summary: "R = ρL/A" }; }
    const m = choice(["nich", "con"]), w = st(3, { mat: m, L: 100, d: 0.5 }), R = r2(Rw(w)), rho = r2(R * area(0.5) / 1 * 1e7);
    return { kind: "num", title: "🧮 Find the resistivity", prompt: `A wire <b>1.00 m</b> long and <b>0.50 mm</b> in diameter has a resistance of <b>${fmt(R)} Ω</b>. Find its resistivity ρ = RA ÷ L (A = 1.96 × 10⁻⁷ m²).`, visual: render(w), fields: [{ label: "Resistivity", unit: "× 10⁻⁷ Ω m", answer: rho, tol: Math.max(0.05, rho * 0.02) }], explain: `ρ = ${fmt(R)} × 1.96 × 10⁻⁷ ÷ 1.00 = ${fmt(rho)} × 10⁻⁷ Ω m (${MAT[m].name}).`, summary: "Resistivity" };
  }),
  mcq: diff => E.diaT("ohm-mcq", diff, 2, () => { const q = choice([
      { ask: "Why does a filament lamp's resistance increase as the voltage increases?", ok: "The filament gets hotter, so its ions vibrate more and obstruct the electrons", bad: ["The wire gets longer", "The battery runs down", "Fewer electrons are in the wire"], ex: "Higher temperature → more collisions → higher resistance." },
      { ask: "Ohm's law says that for a conductor at constant temperature…", ok: "the current is directly proportional to the voltage", bad: ["the resistance is proportional to the current", "the voltage is always 1.5 V", "the current is the same in every component"], ex: "I ∝ V gives a straight I–V line through the origin." },
      { ask: "A wire is replaced by one twice as long and twice the diameter (same metal). Its resistance is…", ok: "half as big", bad: ["the same", "twice as big", "four times as big"], ex: "L × 2 and A × 4, so R × 2 ÷ 4 = R ÷ 2." },
      { ask: "Which property depends only on the material, not the wire's shape?", ok: "Resistivity", bad: ["Resistance", "Current", "Length"], ex: "ρ is a material property; R = ρL ÷ A depends on shape too." },
      { ask: "A diode is used in a phone charger mainly to…", ok: "let current flow in one direction only", bad: ["increase the voltage", "store charge", "measure current"], ex: "Diodes convert AC into DC (rectification)." },
      { ask: "Why are long power cables made thick?", ok: "A larger area gives a lower resistance, so less energy is wasted as heat", bad: ["Thick cables are cheaper", "To increase the resistance", "So birds can stand on them"], ex: "R ∝ 1/A; less resistance → less I²R loss." }]);
    return { kind: "mcq", title: "📘 Resistance ideas", prompt: "Think about V, I, R and resistivity.", visual: render(st(3, { comp: choice(["wire", "lamp", "diode"]), V: 3, reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Resistance" }; })
};
const LEVELS = {
  1: { intro: "Measure the voltage across a wire and the current through it. Ohm's law: V = I × R.", pool: () => [S(1, 1, C.c05), S(2, 1, C.dbl), S(2, 1, C.len2), S(3, 1, C.best), D.pick(1), D.num(1), D.mcq(2)] },
  2: { intro: "A wire's resistance depends on its material, length and thickness: R = ρL ÷ A.", pool: () => [S(1, 1, C.quarter), S(2, 1, C.r10), S(3, 1, C.match), S(3, 1, C.i02), D.pick(2), D.num(2), D.mcq(3)] },
  3: { intro: "Not everything obeys Ohm's law. Compare the I–V graphs of a wire, a filament lamp and a diode.", pool: () => [S(1, 1, C.rev), S(2, 1, C.lamp15), S(2, 1, C.dOn), S(3, 1, C.ohmic), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Change the wire, its length and thickness, or swap in a lamp or a diode. Press ▶ to switch on and read the meters.",
  state: () => st(3), controls: () => ctls(3), render, run, runLabel: "▶ Switch on",
  goals: () => [{ txt: "Take readings at two different voltages", test: (s, m) => (m.v || []).length >= 2 }, { txt: "Try a different length or diameter of wire", test: (s, m) => m.w }, { txt: "Switch on a lamp and a diode", test: (s, m) => m.l && m.d }],
  track: (s, m, ran) => { if (!ran) return; m.v = m.v || []; if (!m.v.includes(s.V)) m.v.push(s.V); if (comp(s) === "wire" && (s.L !== 100 || s.d !== 0.5)) m.w = 1; if (comp(s) === "lamp") m.l = 1; if (comp(s) === "diode") m.d = 1; },
  facts: () => "📘 Georg <b>Ohm</b> published his law in 1827. Nichrome is used in toasters and hair dryers because its high resistivity turns electrical energy into heat."
});
E.start({ labId: "ohm", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🔌", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🔌", "⚡", "💡", "🔋"],
  exploreDemo: () => [{ set: { comp: "wire", V: 2 }, run: true }, { set: { V: 4, L: 50 }, run: true }, { set: { comp: "lamp" }, run: true }, { set: { comp: "diode" }, run: true }] });
})();
