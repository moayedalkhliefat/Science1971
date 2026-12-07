"use strict";
// ===== Generator & Transformer — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;
const A = 0.01, RL = 6, PST = 10e6, VG = 25000;
const V0 = s => s.N * s.B * A * 2 * Math.PI * s.f;                 // generator peak voltage
const Vs = s => s.sup === "ac" ? s.Vp * s.Ns / s.Np : 0;           // transformer secondary
const Is = s => Vs(s) / RL, Ip = s => Vs(s) * Is(s) / s.Vp;
const Vgrid = s => VG * s.k, Igrid = s => PST / Vgrid(s), loss = s => Igrid(s) * Igrid(s) * s.R;
const kW = w => w >= 1e6 ? fmt(r2(w / 1e6)) + " MW" : fmt(r1(w / 1000)) + " kW";
const nice = v => [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(x => x >= v) || 1000;
function scope(s, x, y, w, h, amp, f, o) { o = o || {}; const top = o.scale || nice(amp * 1.05);
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#0b2e13"/>`;
  for (let i = 1; i < 10; i++) g += `<line x1="${x + i * w / 10}" y1="${y}" x2="${x + i * w / 10}" y2="${y + h}" stroke="#1b5e20"/>`;
  for (let i = 1; i < 4; i++) g += `<line x1="${x}" y1="${y + i * h / 4}" x2="${x + w}" y2="${y + i * h / 4}" stroke="#1b5e20"/>`;
  let d = ""; for (let i = 0; i <= 200; i++) { const t = i / 200 * 0.2; d += (d ? "L" : "M") + (x + i / 200 * w).toFixed(1) + "," + (y + h / 2 - amp / top * h / 2 * Math.sin(2 * Math.PI * f * t)).toFixed(1); }
  g += `<path d="${d}" fill="none" stroke="#69f0ae" stroke-width="2"/>`;
  if (!o.mini) g += T(x + w - 6, y + 14, "±" + top + " V full height · 0.2 s across", { s: 10, c: "#a5d6a7", a: "end" });
  return g;
}
function genScene(s, show) {
  let g = `<rect x="60" y="110" width="80" height="140" rx="8" fill="#e53935"/>${T(100, 188, "N", { s: 30, c: "#fff" })}<rect x="330" y="110" width="80" height="140" rx="8" fill="#1e88e5"/>${T(370, 188, "S", { s: 30, c: "#fff" })}`;
  g += `<path d="M170,140 L300,120 L300,240 L170,220 Z" fill="none" stroke="#d35400" stroke-width="${2 + s.N / 100}"/>${T(235, 104, s.N + " turns", { s: 12, c: "#d35400" })}`;
  g += `<line x1="235" y1="240" x2="235" y2="300" stroke="#546e7a" stroke-width="4"/><ellipse cx="235" cy="300" rx="22" ry="7" fill="none" stroke="#b0bec5" stroke-width="5"/><ellipse cx="235" cy="318" rx="22" ry="7" fill="none" stroke="#b0bec5" stroke-width="5"/>${T(290, 314, "slip rings", { s: 11, c: "#78909c", a: "start" })}`;
  g += T(235, 76, "B = " + s.B + " T · " + s.f + " turns per second", { s: 12, c: "#37474f" });
  g += show ? scope(s, 60, 340, 420, 80, V0(s), s.f) : `<rect x="60" y="340" width="420" height="80" rx="8" fill="#0b2e13"/>` + T(270, 386, "press ▶ to spin the coil", { s: 13, c: "#a5d6a7" });
  return g;
}
function trScene(s, show) {
  const np = Math.max(2, Math.min(12, Math.round(s.Np / 100))), ns = Math.max(2, Math.min(12, Math.round(s.Ns / 100)));
  let g = `<rect x="160" y="90" width="220" height="220" rx="10" fill="none" stroke="#78909c" stroke-width="26"/>${T(270, 205, "iron core", { s: 12, c: "#78909c" })}`;
  for (let i = 0; i < np; i++) g += `<ellipse cx="160" cy="${120 + i * 160 / np}" rx="24" ry="6" fill="none" stroke="#d35400" stroke-width="3"/>`;
  for (let i = 0; i < ns; i++) g += `<ellipse cx="380" cy="${120 + i * 160 / ns}" rx="24" ry="6" fill="none" stroke="#1565c0" stroke-width="3"/>`;
  g += T(160, 76, "primary " + s.Np + " turns", { s: 12, c: "#d35400" }) + T(380, 76, "secondary " + s.Ns + " turns", { s: 12, c: "#1565c0" });
  g += `<rect x="40" y="170" width="80" height="60" rx="8" fill="#37474f"/>${T(80, 196, s.sup.toUpperCase(), { s: 15, c: s.sup === "ac" ? "#69f0ae" : "#ffcc80" })}${T(80, 216, s.Vp + " V", { s: 13, c: "#fff" })}<path d="M120,190 H136 M120,210 H136" stroke="#455a64" stroke-width="3"/>`;
  const glow = show ? Math.min(1, Vs(s) / 15) : 0;
  g += `<path d="M404,190 H450 V170 M404,210 H450 V230" fill="none" stroke="#455a64" stroke-width="3"/><circle cx="470" cy="200" r="${20 + glow * 14}" fill="#ffeb3b" opacity="${glow * 0.7}"/><circle cx="470" cy="200" r="18" fill="#fffde7" stroke="#37474f" stroke-width="2"/>${T(470, 248, "6 Ω lamp", { s: 11, c: "#78909c" })}`;
  if (show) g += T(270, 350, s.sup === "dc" ? "DC → the field does not change → no induced voltage!" : "changing field in the core induces a voltage in the secondary", { s: 12, c: s.sup === "dc" ? "#c62828" : "#2e7d32" });
  else g += T(270, 400, "press ▶ to switch on", { s: 13, c: "#90a4ae" });
  return g;
}
function gridScene(s, show) {
  let g = `<rect x="40" y="200" width="70" height="80" fill="#90a4ae"/><rect x="55" y="160" width="16" height="44" fill="#78909c"/>${T(75, 300, "power station", { s: 11, c: "#546e7a" })}${T(75, 316, "25 kV", { s: 11, c: "#546e7a" })}`;
  g += `<rect x="130" y="215" width="44" height="50" rx="6" fill="#d35400"/>${T(152, 245, "×" + s.k, { s: 14, c: "#fff" })}${T(152, 290, "step-up", { s: 11, c: "#d35400" })}`;
  for (let i = 0; i < 3; i++) { const x = 220 + i * 90; g += `<path d="M${x},280 L${x + 14},150 L${x + 28},280 M${x + 2},190 H${x + 26}" fill="none" stroke="#546e7a" stroke-width="3"/>`; }
  g += `<path d="M174,170 Q265,200 324,160 T470,170" fill="none" stroke="#37474f" stroke-width="2"/>${T(320, 132, "cables: " + s.R + " Ω", { s: 12, c: "#37474f" })}`;
  if (show && loss(s) > 2e5) g += `<path d="M174,170 Q265,200 324,160 T470,170" fill="none" stroke="#ff7043" stroke-width="5" opacity=".6"/>${T(320, 112, "🔥 cables heating up", { s: 12, c: "#e64a19" })}`;
  g += `<rect x="470" y="215" width="44" height="50" rx="6" fill="#1565c0"/>${T(492, 245, "↓", { s: 16, c: "#fff" })}${T(492, 290, "step-down", { s: 11, c: "#1565c0" })}${T(492, 340, "🏠🏠🏠", { s: 18 })}`;
  if (!show) g += T(285, 400, "press ▶ to send 10 MW", { s: 13, c: "#90a4ae" });
  return g;
}
function render(s) {
  const show = s.reveal, L = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += L === 1 ? genScene(s, show) : L === 2 ? trScene(s, show) : gridScene(s, show);
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, L === 1 ? "AC GENERATOR" : L === 2 ? "TRANSFORMER" : "NATIONAL GRID", { s: 13, c: "#37474f" })}`;
  if (show) {
    if (L === 1) g += T(137, 72, "peak voltage " + fmt(r1(V0(s))) + " V", { s: 18, c: "#e65100" }) + T(137, 100, "frequency " + s.f + " Hz", { s: 16, c: "#1565c0" }) + T(137, 122, "(one cycle every " + fmt(r3(1 / s.f)) + " s)", { s: 11, c: "#78909c" });
    else if (L === 2) g += T(137, 66, "secondary: " + fmt(r1(Vs(s))) + " V", { s: 18, c: "#1565c0" }) + T(137, 92, "lamp current: " + fmt(r3(Is(s))) + " A", { s: 13, c: "#37474f" }) + T(137, 114, "primary current: " + fmt(r3(Ip(s))) + " A", { s: 13, c: "#d35400" }) + T(137, 136, "power: " + fmt(r1(Vs(s) * Is(s))) + " W in = out", { s: 12, c: "#78909c" });
    else g += T(137, 64, "cable voltage: " + fmt(Vgrid(s) / 1000) + " kV", { s: 15, c: "#d35400" }) + T(137, 88, "current: " + fmt(r1(Igrid(s))) + " A", { s: 15, c: "#37474f" }) + T(137, 114, "lost in cables: " + kW(loss(s)), { s: 15, c: "#c62828" }) + T(137, 138, "(" + fmt(r2(loss(s) / PST * 100)) + " % of 10 MW)", { s: 12, c: "#78909c" });
  } else g += T(137, 100, "?", { s: 28, c: "#90a4ae" });
  g += L === 1 ? T(137, 250, "peak V = N B A ω,  ω = 2πf", { s: 13, c: "#37474f" }) + T(137, 272, "coil area A = 0.01 m²", { s: 11, c: "#78909c" }) + T(137, 296, "faster → bigger AND more frequent", { s: 11, c: "#546e7a" })
    : L === 2 ? T(137, 250, "Vs ÷ Vp = Ns ÷ Np", { s: 14, c: "#37474f" }) + T(137, 274, "ideal: Vp × Ip = Vs × Is", { s: 13, c: "#37474f" }) + T(137, 298, "only works with AC", { s: 11, c: "#c62828" })
    : T(137, 250, "P = V × I  →  I = P ÷ V", { s: 13, c: "#37474f" }) + T(137, 274, "power lost = I² R", { s: 13, c: "#c62828" }) + T(137, 298, "×10 voltage → ÷100 loss", { s: 11, c: "#546e7a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return lv === 1 ? [
  { id: "N", type: "range", label: "Turns on the coil", min: 50, max: 500, step: 50, nudge: 50, unit: "", lock: lk("N") },
  { id: "B", type: "choice", label: "Magnet strength", options: [0.1, 0.2, 0.4].map(v => ({ v, label: v + " T" })), lock: lk("B") },
  { id: "f", type: "range", label: "Rotation speed", min: 5, max: 50, step: 5, nudge: 5, unit: "turns/s", lock: lk("f") }] : lv === 2 ? [
  { id: "sup", type: "choice", label: "Supply", options: [{ v: "ac", label: "AC" }, { v: "dc", label: "DC" }], lock: lk("sup") },
  { id: "Vp", type: "choice", label: "Supply voltage", options: [12, 24, 230].map(v => ({ v, label: v + " V" })), lock: lk("Vp") },
  { id: "Np", type: "range", label: "Primary turns", min: 50, max: 2000, step: 50, nudge: 50, unit: "", lock: lk("Np") },
  { id: "Ns", type: "range", label: "Secondary turns", min: 10, max: 2000, step: 10, nudge: 10, unit: "", lock: lk("Ns") }] : [
  { id: "k", type: "choice", label: "Step-up ratio", options: [1, 4, 10, 16].map(v => ({ v, label: "×" + v + " (" + 25 * v + " kV)" })), lock: lk("k") },
  { id: "R", type: "range", label: "Cable resistance", min: 1, max: 20, step: 1, nudge: 1, unit: "Ω", lock: lk("R") }]; };
const st = (lv, o) => Object.assign({ lv, N: 100, B: 0.2, f: 10, sup: "ac", Vp: 230, Np: 1000, Ns: 100, k: 1, R: 10 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => Math.abs(a - b) <= t;
const said = s => s.lv === 1 ? `Peak ${fmt(r1(V0(s)))} V at ${s.f} Hz.` : s.lv === 2 ? `Secondary ${fmt(r1(Vs(s)))} V, primary current ${fmt(r3(Ip(s)))} A.` : `${fmt(Vgrid(s) / 1000)} kV: loss ${kW(loss(s))} (${fmt(r2(loss(s) / PST * 100))} %).`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🔌 Generator & transformer challenge", prompt: "Set it up, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Generator: peak V = N B A × 2πf — more turns, a stronger magnet or faster spinning give more voltage; faster spinning also raises the frequency. Transformer: Vs ÷ Vp = Ns ÷ Np, and Vp Ip = Vs Is (ideal). Grid: high voltage → small current → small I²R loss." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("tr-sim", diff, uses, mk);
const C = {
  dbl: () => { const v = V0(st(1)); return simQ(1, `Peak voltage is ${fmt(r1(v))} V. <b>Double it</b> without changing the speed or the magnet.`, st(1), s => ok(near(V0(s), 2 * v, 0.05) && s.f === 10, "Twice the turns → twice the induced voltage.", said(s)), { N: 200 }, { lock: ["B", "f"], wrong: { N: 150 } }); },
  f50: () => simQ(1, "Make AC with a frequency of <b>50 Hz</b>, like UAE mains electricity.", st(1), s => ok(s.f === 50, "50 turns per second → 50 cycles per second.", said(s)), { f: 50 }, { lock: ["N", "B"], wrong: { f: 40 } }),
  v25: () => simQ(1, "100 turns spinning 20 times a second. Choose the magnet to get a peak of <b>25.1 V</b>.", st(1, { f: 20, B: 0.1 }), s => ok(near(V0(s), 25.13, 0.2), "0.2 T: 100 × 0.2 × 0.01 × 2π × 20 = 25.1 V.", said(s)), { B: 0.2 }, { lock: ["N", "f"], wrong: { B: 0.4 } }),
  fast: () => { const v = V0(st(1)); return simQ(1, `Spin the coil <b>twice as fast</b> and see what happens to the peak voltage and the frequency.`, st(1), s => ok(s.f === 20 && near(V0(s), 2 * v, 0.05), "Faster spinning → the flux changes faster → bigger voltage AND higher frequency.", said(s)), { f: 20 }, { lock: ["N", "B"], wrong: { f: 15 } }); },
  s12: () => simQ(2, "230 V mains, 1000 primary turns. Choose the secondary turns to light a <b>12 V</b> lamp (±0.5 V).", st(2), s => ok(near(Vs(s), 12, 0.5), "Ns ≈ 1000 × 12 ÷ 230 ≈ 52 → 50 turns gives 11.5 V.", said(s)), { Ns: 50 }, { lock: ["sup", "Vp", "Np"], wrong: { Ns: 60 } }),
  dc: () => simQ(2, "This transformer gives <b>no output</b>. Fix it.", st(2, { sup: "dc", Vp: 24, Np: 500, Ns: 250 }), s => ok(Vs(s) > 0, "A transformer needs AC: only a changing current makes a changing magnetic field.", said(s)), { sup: "ac" }, { lock: ["Vp", "Np", "Ns"], wrong: { sup: "dc" } }),
  up10: () => simQ(2, "12 V supply, 100 primary turns. Make a <b>step-up</b> transformer giving <b>120 V</b>.", st(2, { Vp: 12, Np: 100, Ns: 100 }), s => ok(near(Vs(s), 120, 0.1), "10× the turns → 10× the voltage: 1000 turns.", said(s)), { Ns: 1000 }, { lock: ["sup", "Vp", "Np"], wrong: { Ns: 900 } }),
  ip: () => simQ(2, "230 V supply, 1000 primary turns, 6 Ω lamp. Make the <b>primary current about 0.10 A</b> (±0.005).", st(2), s => ok(near(Ip(s), 0.1, 0.005), "Ns = 50: Vs = 11.5 V, Is = 1.92 A, P = 22 W → Ip = 22 ÷ 230 = 0.096 A.", said(s)), { Ns: 50 }, { lock: ["sup", "Vp", "Np"], wrong: { Ns: 60 } }),
  v400: () => simQ(3, "Send the power along the <b>400 kV</b> super-grid.", st(3), s => ok(Vgrid(s) === 400000, "25 kV × 16 = 400 kV.", said(s)), { k: 16 }, { lock: ["R"], wrong: { k: 10 } }),
  loss1: () => simQ(3, "Keep the cable loss at <b>1% or less</b> using the <b>smallest</b> step-up.", st(3), s => ok(s.k === 4 && loss(s) <= 0.01 * PST, "×4 → 100 kV → 100 A → 100² × 10 = 100 kW = 1%.", loss(s) > 0.01 * PST ? said(s) : "That works — but a smaller step-up also keeps the loss at 1%."), { k: 4 }, { lock: ["R"], wrong: { k: 10 } }),
  x16: () => { const s0 = st(3, { k: 4 }); return simQ(3, `At ×4 the loss is ${kW(loss(s0))}. Make the voltage <b>4 times higher</b> and check the loss falls <b>16 times</b>.`, s0, s => ok(s.k === 16 && near(loss(s), loss(s0) / 16, 1), "4× the voltage → ¼ the current → (¼)² = 1/16 of the loss.", said(s)), { k: 16 }, { lock: ["R"], wrong: { k: 10 } }); },
  r20: () => simQ(3, "At ×10 (250 kV), choose the cable resistance that wastes <b>32 kW</b>.", st(3, { k: 10 }), s => ok(near(loss(s), 32000, 1), "I = 10 MW ÷ 250 kV = 40 A; 40² × 20 = 32 kW.", said(s)), { R: 20 }, { lock: ["k"], wrong: { R: 10 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("tr-pick", diff, 2, () => {
    if (diff === 1) { let pool; for (let t = 0; t < 60; t++) { pool = [0, 1, 2, 3].map(() => ({ Np: choice([100, 200, 500, 1000]), Ns: choice([50, 100, 400, 2000]) })).filter(p => p.Np !== p.Ns); const n = pool.filter(p => p.Ns > p.Np).length; if (pool.length === 4 && n >= 1 && n <= 3) break; }
      return { kind: "pick", many: true, title: "👆 Step-up or step-down?", prompt: "Click <b>every step-up</b> transformer.", answer: pool.map((p, i) => p.Ns > p.Np ? "k" + i : null).filter(Boolean), names: Object.fromEntries(pool.map((p, i) => ["k" + i, p.Np + " → " + p.Ns + " turns"])),
        visual: s2 => svgW(pool.map((p, i) => { const x = 15 + i * 212; return card(x, `<rect x="${x + 48}" y="70" width="100" height="100" rx="6" fill="none" stroke="#78909c" stroke-width="14"/>` + T(x + 98, 46, "Transformer " + "ABCD"[i], { s: 14, c: "#37474f" }) + T(x + 98, 206, "primary: " + p.Np, { s: 14, c: "#d35400" }) + T(x + 98, 232, "secondary: " + p.Ns, { s: 14, c: "#1565c0" }), "k" + i, s2); }).join("")),
        explain: "Step-up: more turns on the secondary than the primary.", summary: "Turns ratio" }; }
    if (diff === 2) { const tr = E.shuffle([{ k: "o", a: 10, f: 10 }, { k: "a", a: 20, f: 10 }, { k: "f", a: 10, f: 20 }, { k: "b", a: 20, f: 20 }]).filter(o => o.k !== "o"); tr.unshift({ k: "o", a: 10, f: 10 });
      const ask = choice(["b", "a"]);
      return { kind: "pick", title: "👆 Read the oscilloscope", prompt: `Trace A is the generator's output. Click the trace when ${ask === "b" ? "the coil is turned <b>twice as fast</b>" : "the coil has <b>twice as many turns</b> (same speed)"}.`, answer: ["k" + tr.findIndex(o => o.k === ask)], names: Object.fromEntries(tr.map((o, i) => ["k" + i, "trace " + "ABCD"[i]])),
        visual: s2 => svgW(tr.map((o, i) => { const x = 15 + i * 212; return card(x, scope(null, x + 12, 70, 172, 150, o.a, o.f, { mini: true, scale: 25 }) + T(x + 98, 46, "Trace " + "ABCD"[i], { s: 15, c: "#37474f" }), "k" + i, s2); }).join("")),
        explain: "More turns → taller wave only. Faster → taller AND more waves on the screen.", summary: "Generator output" }; }
    const Z = E.shuffle(["st", "up", "cab", "dn"]), pos = { st: [110, 160], up: [300, 160], cab: [500, 100], dn: [700, 160] }, NM = { st: "power station", up: "step-up transformer", cab: "cables on pylons", dn: "step-down transformer" }, ask = choice(["cab", "dn", "up"]);
    return { kind: "pick", title: "👆 The National Grid", prompt: ask === "cab" ? "Click where the <b>voltage is highest</b>." : ask === "dn" ? "Click where the voltage is <b>reduced</b> to a safe level for homes." : "Click where the voltage is <b>increased</b> to cut losses.", answer: ["k" + Z.indexOf(ask)], names: Object.fromEntries(Z.map((z, i) => ["k" + i, NM[z]])),
      visual: s2 => svgW(`<path d="M110,170 H300 Q400,80 500,110 T700,170 H820" fill="none" stroke="#546e7a" stroke-width="3"/>${T(820, 200, "🏠", { s: 26 })}` + Z.map((z, i) => `<g class="pk" data-k="k${i}"><circle cx="${pos[z][0]}" cy="${pos[z][1]}" r="30" fill="${{ st: "#90a4ae", up: "#d35400", cab: "#37474f", dn: "#1565c0" }[z]}" ${E.ring(s2["k" + i])}/>${T(pos[z][0], pos[z][1] + 7, "ABCD"[i], { s: 20, c: "#fff" })}</g>`).join("") + T(430, 280, "power station → … → homes", { s: 12, c: "#90a4ae" })),
      explain: "Station (25 kV) → step-up → high-voltage cables (up to 400 kV) → step-down → 230 V homes.", summary: "Grid layout" };
  }),
  num: diff => E.diaT("tr-num", diff, 2, () => {
    if (diff === 1) { const Vp = choice([230, 120, 24]), Np = choice([500, 1000, 2000]), Ns = choice([50, 100, 250, 4000]), ans = r2(Vp * Ns / Np);
      return { kind: "num", title: "🧮 Turns ratio", prompt: `A transformer has <b>${Np}</b> primary turns and <b>${Ns}</b> secondary turns. The primary voltage is <b>${Vp} V</b>.`, visual: render(st(2, { Vp: Vp === 120 ? 230 : Vp, Np, Ns: Math.min(2000, Ns) })), fields: [{ label: "Secondary voltage", unit: "V", answer: ans, tol: Math.max(0.05, ans * 0.01) }], explain: `Vs = ${Vp} × ${Ns} ÷ ${Np} = ${fmt(ans)} V.`, summary: "Vs/Vp = Ns/Np" }; }
    if (diff === 2) { const Vs2 = choice([12, 6, 24]), I2 = choice([2, 3, 5]), ans = r3(Vs2 * I2 / 230);
      return { kind: "num", title: "🧮 Primary current", prompt: `An ideal transformer runs from <b>230 V</b> and supplies <b>${Vs2} V</b> at <b>${I2} A</b>. Vp Ip = Vs Is.`, visual: render(st(2, { reveal: true })), fields: [{ label: "Primary current", unit: "A", answer: ans, tol: 0.002 }], explain: `Ip = ${Vs2} × ${I2} ÷ 230 = ${fmt(ans)} A.`, summary: "Power conservation" }; }
    const P = choice([1, 2, 5]), V = choice([10, 25, 50]), R = choice([2, 5, 10]), I = P * 1e6 / (V * 1e3), ans = r1(I * I * R / 1000);
    return { kind: "num", title: "🧮 Power lost in cables", prompt: `<b>${P} MW</b> is sent at <b>${V} kV</b> through cables of <b>${R} Ω</b>. Find the power lost (I = P ÷ V, loss = I²R).`, visual: render(st(3, { reveal: true })), fields: [{ label: "Power lost", unit: "kW", answer: ans, tol: Math.max(0.1, ans * 0.01) }], explain: `I = ${P * 1e6} ÷ ${V * 1e3} = ${fmt(I)} A; ${fmt(I)}² × ${R} = ${fmt(ans)} kW.`, summary: "I²R loss" };
  }),
  mcq: diff => E.diaT("tr-mcq", diff, 2, () => { const q = choice([
      { ask: "Why does a transformer not work with a DC supply?", ok: "DC makes a constant magnetic field, so no voltage is induced", bad: ["DC is too strong", "The iron core melts", "DC only flows in the secondary"], ex: "Induction needs a CHANGING magnetic field." },
      { ask: "Why is electricity sent across the country at very high voltage?", ok: "The current is smaller, so much less energy is wasted heating the cables", bad: ["High voltage travels faster", "Homes need 400 kV", "It makes the cables lighter"], ex: "Loss = I²R." },
      { ask: "Why is the transformer core made of soft iron?", ok: "It is easily magnetised and demagnetised, linking the field to the secondary", bad: ["It conducts electricity between the coils", "It is cheap and heavy", "It stores charge"], ex: "Laminations reduce eddy-current heating." },
      { ask: "What does a generator's slip-ring connection produce?", ok: "Alternating current (AC)", bad: ["Direct current (DC)", "No current", "Static electricity"], ex: "A split-ring commutator would give DC (a dynamo)." },
      { ask: "Increasing the rotation speed of a generator…", ok: "increases both the peak voltage and the frequency", bad: ["only increases the frequency", "only increases the voltage", "reduces the voltage"], ex: "The flux changes faster and more often." },
      { ask: "A step-down transformer…", ok: "has fewer secondary turns and gives a larger secondary current", bad: ["increases the voltage", "increases the power", "has more secondary turns"], ex: "Power in = power out (ideal), so lower V means higher I." }]);
    return { kind: "mcq", title: "📘 Induction ideas", prompt: "Think about changing magnetic fields.", visual: render(st(Math.min(3, diff), { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Generators and transformers" }; })
};
const LEVELS = {
  1: { intro: "Spin a coil in a magnetic field and it makes alternating current. Watch the trace on the oscilloscope.", pool: () => [S(1, 1, C.f50), S(2, 1, C.dbl), S(2, 1, C.fast), S(3, 1, C.v25), D.pick(2), D.mcq(2), D.mcq(1)] },
  2: { intro: "A transformer changes AC voltage. The turns ratio sets the output: Vs ÷ Vp = Ns ÷ Np.", pool: () => [S(1, 1, C.dc), S(2, 1, C.up10), S(3, 1, C.s12), S(3, 1, C.ip), D.pick(1), D.num(1), D.num(2)] },
  3: { intro: "The National Grid sends 10 MW from a 25 kV power station. Choose the voltage and cables to cut the I²R losses.", pool: () => [S(1, 1, C.v400), S(2, 1, C.x16), S(3, 1, C.loss1), S(3, 1, C.r20), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Change the coil's turns, the magnet and the spinning speed. Press ▶ to see the output on the oscilloscope.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Spin",
  goals: () => [{ txt: "Make a peak voltage over 50 V", test: (s, m) => m.v }, { txt: "Make a frequency of 50 Hz", test: (s, m) => m.f }, { txt: "Try a weaker magnet", test: (s, m) => m.b }],
  track: (s, m, ran) => { if (!ran) return; if (V0(s) > 50) m.v = 1; if (s.f === 50) m.f = 1; if (s.B === 0.1) m.b = 1; },
  facts: () => "📘 Michael <b>Faraday</b> discovered electromagnetic induction in 1831. Almost all the world's electricity is still made by spinning coils and magnets."
});
E.start({ labId: "transformer", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🔌", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🔌", "⚡", "🧲", "✨"],
  exploreDemo: () => [{ set: { N: 300, B: 0.4, f: 50 }, run: true }, { set: { B: 0.1 }, run: true }] });
})();
