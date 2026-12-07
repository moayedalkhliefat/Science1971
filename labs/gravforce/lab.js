"use strict";
// ===== Gravity Force Lab — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const G = 6.674e-11, r2 = x => Math.round(x * 100) / 100, r3s = x => Number(x.toPrecision(3));
const Fn = s => G * s.m1 * s.m2 / (s.r * s.r) * 1e9; // nanonewtons
const gP = s => 9.81 * s.M / Math.pow(s.R + s.h, 2); // N/kg on/above a planet (Earth units)
const rad = m => 14 + Math.cbrt(m) * 3.2;
function arrow(x1, y, len, col, dir) { const x2 = x1 + dir * len; return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${col}" stroke-width="5"/><path d="M${x2},${y} l${-dir * 12},-8 v16z" fill="${col}"/>`; }
function pairScene(s, show) {
  const X = 70 + 0, scale = 42, x1 = 90, x2 = x1 + s.r * scale, y = 210, F = Fn(s), L = Math.max(14, Math.min(150, 12 + Math.log10(1 + F) * 28, (x2 - x1) / 2 - 8));
  let g = `<line x1="40" y1="330" x2="520" y2="330" stroke="#90a4ae"/>`;
  for (let i = 0; i <= 10; i++) g += `<line x1="${x1 + i * scale}" y1="324" x2="${x1 + i * scale}" y2="336" stroke="#90a4ae"/>${i % 2 ? "" : T(x1 + i * scale, 352, i + " m", { s: 10, c: "#90a4ae" })}`;
  g += `<line x1="${x1}" y1="300" x2="${x2}" y2="300" stroke="#546e7a" stroke-dasharray="4 4"/>${T((x1 + x2) / 2, 294, "r = " + fmt(s.r) + " m", { s: 12, c: "#546e7a" })}`;
  g += `<circle cx="${x1}" cy="${y}" r="${rad(s.m1)}" fill="#1e88e5"/>${T(x1, y + 5, s.m1 + " kg", { s: 12, c: "#fff" })}<circle cx="${x2}" cy="${y}" r="${rad(s.m2)}" fill="#e53935"/>${T(x2, y + 5, s.m2 + " kg", { s: 12, c: "#fff" })}`;
  const ay = y - Math.max(rad(s.m1), rad(s.m2)) - 22;
  if (show) g += arrow(x1, ay, L, "#64b5f6", 1) + arrow(x2, ay, L, "#ef9a9a", -1) + T(x1, ay - 14, "F on 1", { s: 12, c: "#64b5f6", a: "start" }) + T(x2, ay - 14, "F on 2", { s: 12, c: "#ef9a9a", a: "end" });
  return g;
}
function planetScene(s, show) {
  const R = 30 + s.R * 25, cx = 200, cy = 270, hy = cy - R - s.h * 25;
  let g = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#5c8dd6"/><path d="M${cx - R * 0.6},${cy - R * 0.3} q${R * 0.3},${-R * 0.25} ${R * 0.6},0 t${R * 0.5},${R * 0.1}" fill="none" stroke="#81c784" stroke-width="${R * 0.18}" stroke-linecap="round" opacity=".7"/>`;
  g += `<text x="${cx}" y="${hy}" font-size="26" text-anchor="middle">🧑‍🚀</text>`;
  if (s.h > 0) g += `<line x1="${cx + 30}" y1="${cy - R}" x2="${cx + 30}" y2="${hy}" stroke="#ffca28" stroke-dasharray="4 4"/>${T(cx + 38, (cy - R + hy) / 2, "h = " + fmt(s.h) + " R⊕", { s: 12, c: "#ffca28", a: "start" })}`;
  g += T(cx, cy + 6, fmt(s.M) + " M⊕", { s: 14, c: "#fff" }) + T(cx, cy + 24, "radius " + fmt(s.R) + " R⊕", { s: 11, c: "#e3f2fd" });
  if (show) g += `<line x1="${cx - 30}" y1="${hy - 4}" x2="${cx - 30}" y2="${hy - 4 + Math.min(90, gP(s) * 5)}" stroke="#ffca28" stroke-width="5"/><path d="M${cx - 30},${hy + 4 + Math.min(90, gP(s) * 5)} l-8,-12 h16z" fill="#ffca28"/>`;
  return g;
}
function render(s) {
  const show = s.reveal, pl = s.lv >= 3;
  let g = `<rect width="860" height="450" fill="#0d1b3e"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#122550" stroke="#2c3e70" stroke-width="2"/>`;
  for (let i = 0; i < 30; i++) g += `<circle cx="${30 + (i * 151) % 510}" cy="${30 + (i * 97) % 390}" r="1.2" fill="#fff" opacity=".45"/>`;
  g += pl ? planetScene(s, show) : pairScene(s, show);
  if (!show) g += T(285, 410, "press ▶ to measure", { s: 13, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, pl ? "GRAVITATIONAL FIELD" : "GRAVITATIONAL FORCE", { s: 13, c: "#37474f" })}`;
  if (show && !pl) { const F = Fn(s);
    g += T(137, 72, "F = " + fmt(r3s(F)) + " nN", { s: 22, c: "#e65100" }) + T(137, 96, "= " + (F * 1e-9).toExponential(2).replace(/e([+-])(\d+)/, (m, sg, d) => " × 10" + (sg === "-" ? "⁻" : "") + d.split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("")) + " N", { s: 12, c: "#78909c" }) + T(137, 126, "force on each mass is the same size,", { s: 11, c: "#546e7a" }) + T(137, 142, "in opposite directions (Newton's 3rd law)", { s: 11, c: "#546e7a" }); }
  else if (show) g += T(137, 72, "g = " + fmt(r2(gP(s))) + " N/kg", { s: 22, c: "#e65100" }) + T(137, 102, "60 kg astronaut weighs " + fmt(Math.round(60 * gP(s))) + " N", { s: 13, c: "#37474f" }) + T(137, 126, "(on Earth: 589 N)", { s: 11, c: "#78909c" });
  else g += T(137, 90, "?", { s: 28, c: "#90a4ae" });
  g += pl ? T(137, 240, "g = GM ÷ r²", { s: 16, c: "#37474f" }) + T(137, 266, "r = distance from the planet's centre", { s: 11, c: "#78909c" }) + T(137, 290, "In Earth units: g = 9.81 × M ÷ (R + h)²", { s: 11, c: "#37474f" }) + T(137, 318, "M⊕ = Earth's mass, R⊕ = Earth's radius", { s: 10, c: "#90a4ae" })
    : T(137, 240, "F = G m₁ m₂ ÷ r²", { s: 16, c: "#37474f" }) + T(137, 266, "G = 6.67 × 10⁻¹¹ N m² kg⁻²", { s: 11, c: "#78909c" }) + T(137, 290, "double one mass → double F", { s: 11, c: "#37474f" }) + T(137, 310, "double the distance → F ÷ 4", { s: 11, c: "#37474f" }) + T(137, 330, "(inverse-square law)", { s: 10, c: "#90a4ae" });
  g += T(137, 392, "1 nN = 10⁻⁹ N", { s: 10, c: "#90a4ae" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return lv < 3 ? [
  { id: "m1", type: "range", label: "Mass 1 (blue)", min: 50, max: 1000, step: 50, nudge: 50, unit: "kg", lock: lk("m1") },
  { id: "m2", type: "range", label: "Mass 2 (red)", min: 50, max: 1000, step: 50, nudge: 50, unit: "kg", lock: lk("m2") },
  { id: "r", type: "range", label: "Distance between centres", min: 1, max: 10, step: 0.5, nudge: 0.5, unit: "m", lock: lk("r") }] : [
  { id: "M", type: "range", label: "Planet mass", min: 0.1, max: 10, step: 0.1, nudge: 0.1, unit: "Earth masses", lock: lk("M") },
  { id: "R", type: "range", label: "Planet radius", min: 0.5, max: 3, step: 0.1, nudge: 0.1, unit: "Earth radii", lock: lk("R") },
  { id: "h", type: "range", label: "Height above surface", min: 0, max: 3, step: 0.1, nudge: 0.1, unit: "Earth radii", lock: lk("h") }]; };
const st = (lv, o) => Object.assign({ lv, m1: 200, m2: 400, r: 2, M: 1, R: 1, h: 0 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 700); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => Math.abs(a - b) <= t;
const saidF = s => `F = ${fmt(r3s(Fn(s)))} nN.`, saidG = s => `g = ${fmt(r2(gP(s)))} N/kg.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🌍 Gravity challenge", prompt: "Set it up, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "F = G m₁ m₂ ÷ r²: force ∝ each mass and ∝ 1 ÷ distance². Field strength g = GM ÷ r², where r is measured from the planet's centre (R + h)." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("gf-sim", diff, uses, mk);
const C = {
  dbl: () => { const F0 = Fn(st(1)); return simQ(1, `F = ${fmt(r3s(F0))} nN. <b>Double the force</b> by changing <b>mass 1</b> only.`, st(1), s => ok(near(Fn(s), 2 * F0, 0.01), "Double m₁ → double F (F ∝ m₁).", saidF(s)), { m1: 400 }, { lock: ["m2", "r"], wrong: { m1: 300 } }); },
  quarter: () => { const F0 = Fn(st(1)); return simQ(1, `F = ${fmt(r3s(F0))} nN. Make the force <b>4 times smaller</b> by changing only the <b>distance</b>.`, st(1), s => ok(near(Fn(s), F0 / 4, 0.01), "Double the distance → F ÷ 2² = F ÷ 4.", saidF(s)), { r: 4 }, { lock: ["m1", "m2"], wrong: { r: 3 } }); },
  f667: () => simQ(1, "The masses are <b>10 m</b> apart. Choose the masses to make the force <b>66.7 nN</b> (±0.5).", st(1, { m1: 300, m2: 300, r: 10 }), s => ok(near(Fn(s), 66.74, 0.5), "m₁ × m₂ = 100 000 kg² gives 6.67 × 10⁻¹¹ × 100 000 ÷ 100 = 6.67 × 10⁻⁸ N.", saidF(s)), { m1: 500, m2: 200 }, { lock: ["r"], wrong: { m1: 300, m2: 400 } }),
  max: () => simQ(1, "Make the <b>strongest</b> gravitational force possible.", st(1), s => ok(near(Fn(s), Fn(st(1, { m1: 1000, m2: 1000, r: 1 })), 0.01), "Biggest masses, closest together: 66 700 nN — still tiny!", saidF(s)), { m1: 1000, m2: 1000, r: 1 }, { wrong: { m1: 1000, m2: 1000, r: 1.5 } }),
  r10: () => simQ(2, "Two 500 kg masses. Set the distance so F = <b>167 nN</b> (±1).", st(2, { m1: 500, m2: 500, r: 5 }), s => ok(near(Fn(s), 166.85, 1), "r = 10 m: 6.67 × 10⁻¹¹ × 250 000 ÷ 100 = 1.67 × 10⁻⁷ N.", saidF(s)), { r: 10 }, { lock: ["m1", "m2"], wrong: { r: 9.5 } }),
  m2: () => simQ(2, "m₁ = 800 kg, r = 4 m. Choose m₂ so F = <b>1000 nN</b> (±10).", st(2, { m1: 800, m2: 100, r: 4 }), s => ok(near(Fn(s), 1000, 10), "m₂ = F r² ÷ (G m₁) = 10⁻⁶ × 16 ÷ (6.67 × 10⁻¹¹ × 800) ≈ 300 kg.", saidF(s)), { m2: 300 }, { lock: ["m1", "r"], wrong: { m2: 250 } }),
  nine: () => { const s0 = st(2, { r: 1.5 }), F0 = Fn(s0); return simQ(2, `F = ${fmt(r3s(F0))} nN. <b>Triple the distance</b> and check that F becomes 9 times smaller.`, s0, s => ok(near(Fn(s), F0 / 9, 0.01), "3 × the distance → F ÷ 3² = F ÷ 9.", saidF(s)), { r: 4.5 }, { lock: ["m1", "m2"], wrong: { r: 4 } }); },
  same: () => { const s0 = st(2, { m1: 100, m2: 200, r: 2 }), F0 = Fn(s0); return simQ(2, `F = ${fmt(r3s(F0))} nN. Make mass 1 <b>four times bigger</b>, then change the distance so the force is <b>the same</b> as before.`, s0, s => ok(s.m1 === 400 && near(Fn(s), F0, 0.01), "4 × the mass is cancelled by 2 × the distance (2² = 4).", s.m1 !== 400 ? "Mass 1 must be 400 kg." : saidF(s)), { m1: 400, r: 4 }, { lock: ["m2"], wrong: { m1: 400, r: 3 } }); },
  g39: () => simQ(3, "A small planet half Earth's radius. Choose its mass so g = <b>3.9 N/kg</b> (±0.1) at the surface.", st(3, { R: 0.5, M: 0.5 }), s => ok(near(gP(s), 3.92, 0.1), "9.81 × 0.1 ÷ 0.5² = 3.9 N/kg — close to Mars.", saidG(s)), { M: 0.1 }, { lock: ["R", "h"], wrong: { M: 0.15 } }),
  earthG: () => simQ(3, "A planet with <b>4 Earth masses</b>. Choose its radius so surface g equals Earth's <b>9.81 N/kg</b>.", st(3, { M: 4, R: 1 }), s => ok(near(gP(s), 9.81, 0.05), "R = 2: 9.81 × 4 ÷ 2² = 9.81 N/kg.", saidG(s)), { R: 2 }, { lock: ["M", "h"], wrong: { R: 1.5 } }),
  height: () => simQ(3, "Earth. Find the height where g is <b>one quarter</b> of the surface value.", st(3), s => ok(near(gP(s), 9.81 / 4, 0.02), "h = 1 R⊕: the distance from the centre doubles, so g ÷ 4.", saidG(s)), { h: 1 }, { lock: ["M", "R"], wrong: { h: 0.5 } }),
  heavy: () => simQ(3, "Choose a planet (radius = Earth's) where a 60 kg astronaut weighs <b>1177 N</b> (±10).", st(3), s => ok(near(60 * gP(s), 1177, 10), "M = 2 M⊕: g = 19.6 N/kg, weight = 60 × 19.6 = 1177 N.", `Weight = ${fmt(Math.round(60 * gP(s)))} N.`), { M: 2 }, { lock: ["R", "h"], wrong: { M: 1.5 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#122550" stroke="#2c3e70" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#0d1b3e"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("gf-pick", diff, 2, () => {
    if (diff === 1) { let pool, want = choice(["strongest", "weakest"]);
      for (let t = 0; t < 60; t++) { pool = [0, 1, 2, 3].map(() => st(1, { m1: choice([100, 200, 400, 800]), m2: choice([100, 200, 400]), r: choice([1, 2, 3, 4]) })); const f = pool.map(Fn).map(r3s), ex = want === "strongest" ? Math.max(...f) : Math.min(...f); if (f.filter(v => v === ex).length === 1 && new Set(f).size === 4) break; }
      const f = pool.map(Fn), ex = want === "strongest" ? Math.max(...f) : Math.min(...f);
      return { kind: "pick", title: "👆 Which pair?", prompt: `Click the pair with the <b>${want}</b> gravitational force.`, answer: ["k" + f.indexOf(ex)], names: Object.fromEntries(pool.map((p, i) => ["k" + i, `${p.m1} kg & ${p.m2} kg, ${p.r} m`])),
        visual: s2 => svgW(pool.map((p, i) => { const x = 15 + i * 212; return card(x, `<circle cx="${x + 50}" cy="120" r="${rad(p.m1) * 0.7}" fill="#1e88e5"/><circle cx="${x + 50 + 28 * p.r + 20}" cy="120" r="${rad(p.m2) * 0.7}" fill="#e53935"/>` + T(x + 98, 46, "Pair " + "ABCD"[i], { s: 15, c: "#fff" }) + T(x + 98, 200, `${p.m1} kg and ${p.m2} kg`, { s: 13, c: "#bbdefb" }) + T(x + 98, 226, `distance ${p.r} m`, { s: 13, c: "#ffe082" }), "k" + i, s2); }).join("")),
        explain: "F ∝ m₁m₂ ÷ r²: " + pool.map((p, i) => "ABCD"[i] + " " + fmt(r3s(Fn(p))) + " nN").join(", ") + ".", summary: "Comparing forces" }; }
    if (diff === 2) { const kinds = E.shuffle(["ok", "unequal", "away", "same"]);
      const draw = (x, k) => { const a1 = k === "away" ? -1 : 1, a2 = k === "same" ? 1 : k === "away" ? 1 : -1, l1 = k === "unequal" ? 30 : 50, l2 = k === "unequal" ? 70 : 50; return `<circle cx="${x + 50}" cy="140" r="18" fill="#1e88e5"/><circle cx="${x + 146}" cy="140" r="26" fill="#e53935"/>` + arrow(x + 50, 100, l1, "#90caf9", a1) + arrow(x + 146, 100, l2, "#ef9a9a", a2); };
      return { kind: "pick", title: "👆 Force arrows", prompt: "Which diagram shows the gravitational forces between the two masses <b>correctly</b>?", answer: ["k" + kinds.indexOf("ok")], names: Object.fromEntries(kinds.map((k, i) => ["k" + i, "diagram " + "ABCD"[i]])),
        visual: s2 => svgW(kinds.map((k, i) => { const x = 15 + i * 212; return card(x, draw(x, k) + T(x + 98, 46, "Diagram " + "ABCD"[i], { s: 15, c: "#fff" }) + T(x + 98, 230, "small mass · big mass", { s: 11, c: "#90a4ae" }), "k" + i, s2); }).join("")),
        explain: "Gravity always attracts, and the two forces are equal and opposite — even when the masses are different.", summary: "Newton's 3rd law" }; }
    const kinds = E.shuffle(["inv", "lin", "const", "up"]), path = (x, k) => { let d = ""; for (let i = 0; i <= 30; i++) { const r = 1 + i / 10, v = k === "inv" ? 1 / (r * r) : k === "lin" ? 1 - (r - 1) / 3.2 : k === "const" ? 0.5 : (r - 1) / 3.2; d += (d ? "L" : "M") + (x + 30 + (r - 1) / 3 * 140) + "," + (240 - v * 160); } return d; };
    return { kind: "pick", title: "👆 Force–distance graph", prompt: "Click the graph that shows how gravitational force <b>F</b> changes with distance <b>r</b>.", answer: ["k" + kinds.indexOf("inv")], names: Object.fromEntries(kinds.map((k, i) => ["k" + i, "graph " + "ABCD"[i]])),
      visual: s2 => svgW(kinds.map((k, i) => { const x = 15 + i * 212; return card(x, `<path d="M${x + 30},70 V240 H${x + 180}" fill="none" stroke="#90a4ae" stroke-width="2"/><path d="${path(x, k)}" fill="none" stroke="#ffca28" stroke-width="3"/>` + T(x + 98, 46, "Graph " + "ABCD"[i], { s: 15, c: "#fff" }) + T(x + 180, 262, "r", { s: 13, c: "#90a4ae" }) + T(x + 20, 76, "F", { s: 13, c: "#90a4ae" }), "k" + i, s2); }).join("")),
      explain: "Inverse square: F falls steeply at first, then levels off towards zero but never reaches it.", summary: "Inverse-square law" };
  }),
  num: diff => E.diaT("gf-num", diff, 2, () => {
    if (diff === 1) { const s = st(1, { m1: choice([100, 200, 500, 1000]), m2: choice([50, 100, 400]), r: choice([1, 2, 5, 10]) }), F = r3s(Fn(s));
      return { kind: "num", title: "🧮 Newton's law of gravitation", prompt: `m₁ = <b>${s.m1} kg</b>, m₂ = <b>${s.m2} kg</b>, r = <b>${s.r} m</b>. G = 6.67 × 10⁻¹¹. Give F in nN (× 10⁻⁹ N).`, visual: render(s), fields: [{ label: "Force", unit: "nN", answer: F, tol: Math.max(0.05, F * 0.02) }], explain: `F = 6.67 × 10⁻¹¹ × ${s.m1} × ${s.m2} ÷ ${s.r}² = ${fmt(F)} nN.`, summary: "F = Gm₁m₂/r²" }; }
    if (diff === 2) { const F0 = choice([36, 48, 72, 100]), k = choice([2, 3, 4]), ans = r2(F0 / (k * k));
      return { kind: "num", title: "🧮 Inverse square", prompt: `Two masses attract with <b>${F0} nN</b>. The distance between them is made <b>${k} times</b> bigger.`, visual: render(st(1, { reveal: true })), fields: [{ label: "New force", unit: "nN", answer: ans, tol: 0.05 }], explain: `${F0} ÷ ${k}² = ${fmt(ans)} nN.`, summary: "Inverse square" }; }
    const p = choice([["the Moon", 7.35e22, 1.74e6, 1.62], ["Mars", 6.42e23, 3.39e6, 3.73], ["Jupiter", 1.90e27, 6.99e7, 25.9], ["Mercury", 3.30e23, 2.44e6, 3.70]]), ans = r2(6.67e-11 * p[1] / (p[2] * p[2]));
    return { kind: "num", title: "🧮 Surface gravity", prompt: `${p[0][0].toUpperCase() + p[0].slice(1)}: M = <b>${p[1].toExponential(2).replace("e+", " × 10^")} kg</b>, radius = <b>${p[2].toExponential(2).replace("e+", " × 10^")} m</b>. Find g = GM ÷ r².`, visual: render(st(3, { reveal: true })), fields: [{ label: "g", unit: "N/kg", answer: ans, tol: Math.max(0.05, ans * 0.02) }], explain: `6.67 × 10⁻¹¹ × M ÷ r² = ${fmt(ans)} N/kg.`, summary: "g = GM/r²" };
  }),
  mcq: diff => E.diaT("gf-mcq", diff, 2, () => { const q = choice([
      { ask: "A 1 kg apple and the Earth pull on each other. Which force is bigger?", ok: "They are equal in size", bad: ["Earth's pull on the apple", "The apple's pull on Earth", "It depends on the height"], ex: "Newton's 3rd law — but the Earth's acceleration is tiny." },
      { ask: "Why don't we notice the gravity between two people?", ok: "Their masses are small, so the force is tiny (about 10⁻⁷ N)", bad: ["Gravity only acts on planets", "People are not made of matter", "Air blocks gravity"], ex: "G is very small; you need huge masses to notice." },
      { ask: "Astronauts in the ISS (400 km up) feel weightless because…", ok: "they are in free fall around the Earth", bad: ["there is no gravity in space", "the ISS has no mass", "the Sun cancels Earth's gravity"], ex: "g at the ISS is still about 8.7 N/kg." },
      { ask: "If both masses are doubled and the distance is doubled, the force…", ok: "stays the same", bad: ["doubles", "quadruples", "halves"], ex: "×2 × 2 ÷ 2² = ×1." },
      { ask: "Mass and weight differ because…", ok: "mass is the amount of matter; weight is the gravitational force on it", bad: ["they are the same thing", "weight never changes", "mass changes on the Moon"], ex: "W = mg; g changes from place to place." },
      { ask: "Henry Cavendish's 1798 experiment was the first to…", ok: "measure the gravitational force between lead spheres (and find G)", bad: ["discover the Moon", "prove the Earth is round", "measure the speed of light"], ex: "This let him 'weigh the Earth'." }]);
    return { kind: "mcq", title: "📘 Gravity ideas", prompt: "Think about masses, distance and Newton's laws.", visual: render(st(diff >= 3 ? 3 : 1, { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Gravitation" }; })
};
const LEVELS = {
  1: { intro: "Every mass attracts every other mass. Change the masses and their distance and measure the force.", pool: () => [S(1, 1, C.dbl), S(2, 1, C.quarter), S(2, 1, C.max), S(3, 1, C.f667), D.pick(1), D.pick(2), D.mcq(2)] },
  2: { intro: "Newton's law of gravitation: F = G m₁ m₂ ÷ r². The inverse-square law makes distance very important.", pool: () => [S(1, 1, C.nine), S(2, 1, C.r10), S(3, 1, C.m2), S(3, 1, C.same), D.pick(3), D.num(1), D.num(2)] },
  3: { intro: "A planet's gravitational field strength: g = GM ÷ r². Build planets and climb above them.", pool: () => [S(1, 1, C.height), S(2, 1, C.g39), S(2, 1, C.earthG), S(3, 1, C.heavy), D.num(3), D.mcq(3), D.mcq(2)] }
};
const explore = E.exploreSim({
  intro: "Change the two masses and the distance. Press ▶ to measure the force.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Measure",
  goals: () => [{ txt: "Measure the force", test: (s, m) => m.a }, { txt: "Make the force bigger than 10 000 nN", test: (s, m) => m.b }, { txt: "Make the force smaller than 100 nN", test: (s, m) => m.c }],
  track: (s, m, ran) => { if (!ran) return; m.a = 1; if (Fn(s) > 10000) m.b = 1; if (Fn(s) < 100) m.c = 1; },
  facts: () => "📘 Isaac <b>Newton</b> realised (1687) that the force pulling an apple down also holds the Moon in orbit — the same law everywhere."
});
E.start({ labId: "gravforce", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🌍", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🌍", "🍎", "🌙", "⭐"],
  exploreDemo: () => [{ set: { m1: 200, m2: 400, r: 2 }, run: true }, { set: { m1: 1000, m2: 1000, r: 1 }, run: true }, { set: { m1: 50, m2: 50, r: 10 }, run: true }] });
})();
