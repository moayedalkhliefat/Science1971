"use strict";
// ===== Fluid Flow (Bernoulli) — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r2 = x => Math.round(x * 100) / 100, r1 = x => Math.round(x * 10) / 10;
const A1 = 20, RHO = 1000, g = 9.81;
const v2 = s => s.v1 * A1 / s.A2;
const Q = s => 0.1 * A1 * s.v1;                              // L/s
const dP = s => 0.5 * RHO * (v2(s) * v2(s) - s.v1 * s.v1);  // Pa
const hcm = s => dP(s) / (RHO * g) * 100;
const vout = s => Math.sqrt(2 * g * s.h), range = s => 2 * Math.sqrt(s.h * s.y), Qt = s => s.a * 0.1 * vout(s);
function arrow(x, y, len, col) { return `<line x1="${x}" y1="${y}" x2="${x + len}" y2="${y}" stroke="${col}" stroke-width="4"/><path d="M${x + len},${y} l-10,-7 v14z" fill="${col}"/>`; }
function pipe(s, show, mano) {
  const cy = 250, H1 = 100, H2 = Math.max(10, s.A2 * 5);
  let g = `<path d="M40,${cy - H1 / 2} H200 L240,${cy - H2 / 2} H320 L360,${cy - H1 / 2} H520 V${cy + H1 / 2} H360 L320,${cy + H2 / 2} H240 L200,${cy + H1 / 2} H40 Z" fill="#bbdefb" stroke="#1565c0" stroke-width="3"/>`;
  g += T(120, cy + H1 / 2 + 22, "A₁ = " + A1 + " cm²", { s: 12, c: "#1565c0" }) + T(280, cy + Math.max(H2 / 2, 20) + 22, "A₂ = " + s.A2 + " cm²", { s: 12, c: "#1565c0" });
  if (show) { g += arrow(70, cy, Math.min(110, s.v1 * 30), "#0d47a1") + arrow(250, cy, Math.min(150, v2(s) * 12 + 10), "#e65100") + arrow(400, cy, Math.min(110, s.v1 * 30), "#0d47a1");
    g += T(120, cy + H1 / 2 + 42, "v₁ = " + fmt(s.v1) + " m/s", { s: 13, c: "#0d47a1" }) + T(280, cy + Math.max(H2 / 2, 20) + 42, "v₂ = " + fmt(r2(v2(s))) + " m/s", { s: 13, c: "#e65100" }); }
  if (mano) { const base = 120, top = cy - H1 / 2, h1 = base, h2 = Math.max(4, base - hcm(s) * 1.2);
    [[120, h1, top], [280, h2, cy - H2 / 2]].forEach(([x, h, yb]) => { g += `<rect x="${x - 9}" y="${yb - 170}" width="18" height="170" fill="#fff" stroke="#78909c" stroke-width="2"/>`; if (show) g += `<rect x="${x - 7}" y="${yb - Math.min(168, h)}" width="14" height="${Math.min(168, h)}" fill="#42a5f5"/>`; });
    if (show) g += T(200, 70, "height difference: " + fmt(r1(hcm(s))) + " cm", { s: 12, c: "#6a1b9a" }); }
  return g;
}
function tank(s, show) {
  const sc = 50, gy = 400, hy = gy - s.y * sc, top = hy - s.h * sc, x0 = 60, x1 = 180;
  let g = `<line x1="30" y1="${gy}" x2="530" y2="${gy}" stroke="#8d6e63" stroke-width="4"/><rect x="${x0}" y="${top - 20}" width="${x1 - x0}" height="${hy - top + 30}" fill="none" stroke="#546e7a" stroke-width="3"/><rect x="${x0 + 2}" y="${top}" width="${x1 - x0 - 4}" height="${hy - top + 8}" fill="#64b5f6" opacity=".7"/>`;
  g += `<rect x="${x0 + 10}" y="${hy + 10}" width="${x1 - x0 - 20}" height="${gy - hy - 10}" fill="#cfd8dc" stroke="#90a4ae"/>`;
  g += `<line x1="${x1 + 10}" y1="${top}" x2="${x1 + 10}" y2="${hy}" stroke="#6a1b9a" stroke-dasharray="4 3"/>${T(x1 + 16, (top + hy) / 2, "h = " + fmt(s.h) + " m", { s: 12, c: "#6a1b9a", a: "start" })}`;
  g += `<line x1="${x0 - 10}" y1="${hy}" x2="${x0 - 10}" y2="${gy}" stroke="#795548" stroke-dasharray="4 3"/>${T(x0 - 14, (hy + gy) / 2, fmt(s.y) + " m", { s: 11, c: "#795548", a: "end" })}`;
  if (show) { const R = range(s); let d = `M${x1},${hy + 4}`; for (let i = 1; i <= 30; i++) { const xm = R * i / 30, ym = s.y * (xm / R) * (xm / R); d += ` L${(x1 + xm * sc).toFixed(1)},${(hy + 4 + ym * sc).toFixed(1)}`; } g += `<path d="${d}" fill="none" stroke="#1e88e5" stroke-width="${2 + s.a}"/>${T(x1 + R * sc, gy + 20, fmt(r2(R)) + " m", { s: 12, c: "#1565c0" })}`; }
  return g;
}
function render(s) {
  const show = s.reveal, L = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += L < 3 ? pipe(s, show, L === 2) : tank(s, show);
  if (L === 1) g += T(285, 56, "Water flows through a pipe that narrows", { s: 14, c: "#37474f" });
  if (!show) g += T(285, 425, "press ▶ to turn on the water", { s: 12, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, L === 1 ? "CONTINUITY" : L === 2 ? "BERNOULLI" : "TORRICELLI", { s: 13, c: "#37474f" })}`;
  if (show) {
    if (L === 1) g += T(137, 66, "wide part: " + fmt(s.v1) + " m/s", { s: 14, c: "#0d47a1" }) + T(137, 92, "narrow part: " + fmt(r2(v2(s))) + " m/s", { s: 16, c: "#e65100" }) + T(137, 122, "flow rate: " + fmt(r2(Q(s))) + " L/s", { s: 14, c: "#2e7d32" }) + T(137, 142, "(the same everywhere)", { s: 11, c: "#78909c" });
    else if (L === 2) g += T(137, 66, "narrow part: " + fmt(r2(v2(s))) + " m/s", { s: 14, c: "#e65100" }) + T(137, 94, "pressure drop: " + fmt(Math.round(dP(s))) + " Pa", { s: 16, c: "#c62828" }) + T(137, 120, "manometer difference: " + fmt(r1(hcm(s))) + " cm", { s: 13, c: "#6a1b9a" });
    else g += T(137, 66, "jet speed: " + fmt(r2(vout(s))) + " m/s", { s: 16, c: "#1565c0" }) + T(137, 92, "lands " + fmt(r2(range(s))) + " m away", { s: 14, c: "#37474f" }) + T(137, 118, "flow rate: " + fmt(r2(Qt(s))) + " L/s", { s: 14, c: "#2e7d32" });
  } else g += T(137, 100, "?", { s: 28, c: "#90a4ae" });
  g += L === 1 ? T(137, 250, "A₁ v₁ = A₂ v₂", { s: 16, c: "#37474f" }) + T(137, 274, "flow rate Q = A × v", { s: 12, c: "#546e7a" }) + T(137, 296, "narrower → faster", { s: 12, c: "#546e7a" })
    : L === 2 ? T(137, 250, "P₁ − P₂ = ½ρ(v₂² − v₁²)", { s: 14, c: "#37474f" }) + T(137, 274, "faster flow → LOWER pressure", { s: 12, c: "#c62828" }) + T(137, 296, "h = ΔP ÷ (ρ g)", { s: 12, c: "#546e7a" })
    : T(137, 250, "v = √(2 g h)", { s: 16, c: "#37474f" }) + T(137, 274, "deeper hole → faster jet", { s: 12, c: "#546e7a" }) + T(137, 296, "range = v × √(2y ÷ g) = 2√(hy)", { s: 11, c: "#546e7a" }) + T(137, 318, "Q = hole area × v", { s: 11, c: "#546e7a" });
  g += T(137, 380, "water: ρ = 1000 kg/m³, g = 9.81 m/s²", { s: 10, c: "#90a4ae" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return lv < 3 ? [
  { id: "v1", type: "range", label: "Speed in the wide part", min: 0.5, max: 3, step: 0.5, nudge: 0.5, unit: "m/s", lock: lk("v1") },
  { id: "A2", type: "range", label: "Area of the narrow part", min: 2, max: 20, step: 1, nudge: 1, unit: "cm²", lock: lk("A2") }] : [
  { id: "h", type: "range", label: "Water depth above the hole", min: 0.2, max: 5, step: 0.1, nudge: 0.1, unit: "m", lock: lk("h") },
  { id: "y", type: "range", label: "Hole height above the ground", min: 0.2, max: 2, step: 0.1, nudge: 0.1, unit: "m", lock: lk("y") },
  { id: "a", type: "range", label: "Hole area", min: 1, max: 5, step: 1, nudge: 1, unit: "cm²", lock: lk("a") }]; };
const st = (lv, o) => Object.assign({ lv, v1: 1, A2: 10, h: 1, y: 1, a: 2 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 700); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => Math.abs(a - b) <= t;
const said = s => s.lv === 1 ? `Narrow part ${fmt(r2(v2(s)))} m/s, flow ${fmt(r2(Q(s)))} L/s.` : s.lv === 2 ? `ΔP = ${fmt(Math.round(dP(s)))} Pa (${fmt(r1(hcm(s)))} cm).` : `Jet ${fmt(r2(vout(s)))} m/s, lands ${fmt(r2(range(s)))} m, ${fmt(r2(Qt(s)))} L/s.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "💧 Fluid flow challenge", prompt: "Set the flow, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Continuity: A₁v₁ = A₂v₂ — the same volume passes every point each second. Bernoulli: where the water moves faster, its pressure is lower: ΔP = ½ρ(v₂² − v₁²). Torricelli: water leaves a hole at depth h with v = √(2gh)." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("bn-sim", diff, uses, mk);
const C = {
  v4: () => simQ(1, "Water enters at 1 m/s. Make it flow at <b>4 m/s</b> in the narrow part.", st(1), s => ok(near(v2(s), 4, 0.01), "A₂ = 20 ÷ 4 = 5 cm²: a quarter of the area → 4 × the speed.", said(s)), { A2: 5 }, { lock: ["v1"], wrong: { A2: 4 } }),
  q4: () => simQ(1, "Make the flow rate <b>4 L/s</b>.", st(1), s => ok(near(Q(s), 4, 0.01), "Q = A × v = 20 cm² × 2 m/s = 0.004 m³/s = 4 L/s.", said(s)), { v1: 2 }, { lock: ["A2"], wrong: { v1: 1.5 } }),
  same: () => simQ(1, "Make the water move at the <b>same speed</b> in both parts of the pipe.", st(1), s => ok(near(v2(s), s.v1, 1e-9), "Same area → same speed.", said(s)), { A2: 20 }, { lock: ["v1"], wrong: { A2: 18 } }),
  v6: () => simQ(1, "Water enters at 1.5 m/s. Make it reach <b>6 m/s</b> in the narrow part.", st(1, { v1: 1.5 }), s => ok(near(v2(s), 6, 0.01), "1.5 × 20 ÷ 5 = 6 m/s.", said(s)), { A2: 5 }, { lock: ["v1"], wrong: { A2: 6 } }),
  p75: () => simQ(2, "Water enters at 1 m/s. Make the pressure drop <b>7500 Pa</b>.", st(2), s => ok(near(dP(s), 7500, 5), "v₂ = 4 m/s: ½ × 1000 × (16 − 1) = 7500 Pa.", said(s)), { A2: 5 }, { lock: ["v1"], wrong: { A2: 6 } }),
  h15: () => simQ(2, "Make the manometer tubes differ by <b>15.3 cm</b> (±0.3).", st(2, { A2: 15 }), s => ok(near(hcm(s), 15.29, 0.3), "v₂ = 2 m/s → ΔP = 1500 Pa → h = 1500 ÷ (1000 × 9.81) = 0.153 m.", said(s)), { A2: 10 }, { lock: ["v1"], wrong: { A2: 8 } }),
  zero: () => simQ(2, "Make the two manometer tubes show the <b>same height</b>.", st(2), s => ok(near(dP(s), 0, 0.01), "No change in speed → no change in pressure.", said(s)), { A2: 20 }, { lock: ["v1"], wrong: { A2: 19 } }),
  quad: () => { const P0 = dP(st(2)); return simQ(2, `ΔP is ${fmt(Math.round(P0))} Pa. Change only the inflow speed to make it <b>4 times bigger</b>.`, st(2), s => ok(near(dP(s), 4 * P0, 5), "Double the speed → v² is 4 × bigger → 4 × the pressure drop.", said(s)), { v1: 2 }, { lock: ["A2"], wrong: { v1: 1.5 } }); },
  v7: () => simQ(3, "Make water leave the hole at <b>7.0 m/s</b> (±0.1).", st(3), s => ok(near(vout(s), 7, 0.1), "h = 7² ÷ (2 × 9.81) ≈ 2.5 m.", said(s)), { h: 2.5 }, { lock: ["y", "a"], wrong: { h: 2.4 } }),
  x2: () => simQ(3, "The hole is 0.5 m above the ground. Make the jet land <b>2.0 m</b> away.", st(3, { y: 0.5 }), s => ok(near(range(s), 2, 0.02), "range = 2√(h × 0.5) = 2 → h = 2 m.", said(s)), { h: 2 }, { lock: ["y", "a"], wrong: { h: 1.8 } }),
  q1: () => simQ(3, "Depth 1.25 m. Choose the hole size for a flow of <b>1.0 L/s</b> (±0.02).", st(3, { h: 1.25, a: 4 }), s => ok(near(Qt(s), 1, 0.02), "v = 4.95 m/s; 2 cm² × 4.95 m/s ≈ 0.99 L/s.", said(s)), { a: 2 }, { lock: ["h", "y"], wrong: { a: 3 } }),
  dbl: () => { const v0 = vout(st(3)); return simQ(3, `The jet leaves at ${fmt(r2(v0))} m/s. Make it leave <b>twice as fast</b>.`, st(3), s => ok(near(vout(s), 2 * v0, 0.02), "v ∝ √h: 4 × the depth → 2 × the speed.", said(s)), { h: 4 }, { lock: ["y", "a"], wrong: { h: 2 } }); }
};
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("bn-pick", diff, 2, () => {
    if (diff < 3) { const ws = E.shuffle([30, 60, 90, 120]), want = diff === 1 ? choice(["fastest", "slowest"]) : "lowest";
      const xs = [100, 280, 460, 640], ex = want === "slowest" ? Math.max(...ws) : Math.min(...ws);
      let path = ""; xs.forEach((x, i) => { path += `<rect x="${x}" y="${150 - ws[i] / 2}" width="140" height="${ws[i]}" fill="#bbdefb" stroke="#1565c0" stroke-width="2"/>`; });
      return { kind: "pick", title: diff === 1 ? "👆 Speed in a pipe" : "👆 Pressure in a pipe", prompt: diff === 1 ? `Water flows through this pipe. Click the section where it flows <b>${want}</b>.` : "Click the section where the water pressure is <b>lowest</b>.", answer: ["k" + ws.indexOf(ex)], names: Object.fromEntries(ws.map((w, i) => ["k" + i, "section " + "ABCD"[i]])),
        visual: s2 => svgW(`<path d="M60,150 H800" stroke="#90caf9" stroke-width="2"/>` + path + xs.map((x, i) => `<g class="pk" data-k="k${i}"><rect x="${x}" y="${150 - ws[i] / 2}" width="140" height="${ws[i]}" fill="transparent" ${E.ring(s2["k" + i])}/>${T(x + 70, 150 + ws[i] / 2 + 24, "ABCD"[i], { s: 16, c: "#37474f" })}</g>`).join("") + arrowSvg()),
        explain: diff === 1 ? "Narrow = fast, wide = slow (A × v is constant)." : "The narrowest part has the fastest flow — and so the lowest pressure.", summary: diff === 1 ? "Continuity" : "Bernoulli" }; }
    const ds = E.shuffle([0.5, 1.5, 2.5, 3.5]), want = choice(["fastest", "slowest"]), ex = want === "fastest" ? Math.max(...ds) : Math.min(...ds);
    return { kind: "pick", title: "👆 Holes in a tank", prompt: `Click the hole whose jet comes out <b>${want}</b>.`, answer: ["k" + ds.indexOf(ex)], names: Object.fromEntries(ds.map((d, i) => ["k" + i, "hole " + "ABCD"[i]])),
      visual: s2 => svgW(`<rect x="300" y="20" width="160" height="260" fill="#64b5f6" opacity=".6" stroke="#546e7a" stroke-width="3"/>` + E.shuffle([0, 1, 2, 3]).map((_, i) => { const y = 40 + ds[i] * 60; return `<g class="pk" data-k="k${i}"><circle cx="460" cy="${y}" r="14" fill="#0d47a1" ${E.ring(s2["k" + i])}/>${T(490, y + 5, "ABCD"[i], { s: 16, c: "#37474f", a: "start" })}</g>`; }).join("") + T(380, 296, "water surface at the top", { s: 11, c: "#78909c" })),
      explain: "v = √(2gh): the deepest hole has the most water pressure above it — fastest jet.", summary: "Torricelli" };
  }),
  num: diff => E.diaT("bn-num", diff, 2, () => {
    if (diff === 1) { const a1 = choice([12, 20, 30]), a2 = choice([3, 4, 6]), v = choice([1, 1.5, 2]), ans = r2(v * a1 / a2);
      return { kind: "num", title: "🧮 Continuity", prompt: `Water flows at <b>${v} m/s</b> in a pipe of area <b>${a1} cm²</b>, which narrows to <b>${a2} cm²</b>.`, visual: render(st(1, { v1: v, A2: a2 })), fields: [{ label: "Speed in narrow part", unit: "m/s", answer: ans, tol: 0.02 }], explain: `v₂ = ${v} × ${a1} ÷ ${a2} = ${fmt(ans)} m/s.`, summary: "A₁v₁ = A₂v₂" }; }
    if (diff === 2) { const a = choice([1, 2]), b = choice([3, 4, 5]), ans = Math.round(500 * (b * b - a * a));
      return { kind: "num", title: "🧮 Pressure difference", prompt: `Water (ρ = 1000 kg/m³) speeds up from <b>${a} m/s</b> to <b>${b} m/s</b>. Find P₁ − P₂ = ½ρ(v₂² − v₁²).`, visual: render(st(2, { reveal: true })), fields: [{ label: "Pressure drop", unit: "Pa", answer: ans, tol: 5 }], explain: `½ × 1000 × (${b * b} − ${a * a}) = ${ans} Pa.`, summary: "Bernoulli" }; }
    const h = choice([0.8, 1.25, 2, 3.2, 5]), ans = r2(Math.sqrt(2 * 9.81 * h));
    return { kind: "num", title: "🧮 Torricelli", prompt: `Water leaks from a hole <b>${h} m</b> below the surface of a tank. v = √(2gh), g = 9.81 m/s².`, visual: render(st(3, { h, reveal: true })), fields: [{ label: "Jet speed", unit: "m/s", answer: ans, tol: 0.05 }], explain: `√(2 × 9.81 × ${h}) = ${fmt(ans)} m/s.`, summary: "v = √(2gh)" };
  }),
  mcq: diff => E.diaT("bn-mcq", diff, 2, () => { const q = choice([
      { ask: "Why does putting your thumb over a hose make the water spray farther?", ok: "The smaller opening makes the water leave faster (continuity)", bad: ["It increases the water pressure in the tap", "It adds more water", "It makes the water heavier"], ex: "Same flow rate through a smaller area → higher speed." },
      { ask: "How does Bernoulli's principle help a plane wing make lift?", ok: "Air flows faster over the top, so the pressure there is lower", bad: ["Air pushes down on the top harder", "The engines push the wing up", "The wing is lighter than air"], ex: "The pressure difference pushes the wing up (the wing's angle also deflects air down)." },
      { ask: "Why does a shower curtain move inwards when the shower is on?", ok: "Fast-moving air inside has lower pressure than the still air outside", bad: ["The water pulls it", "Hot air is heavier", "Steam pushes it"], ex: "A Bernoulli effect." },
      { ask: "In a pipe that narrows, the flow rate (L/s)…", ok: "is the same in the wide and narrow parts", bad: ["is bigger in the narrow part", "is smaller in the narrow part", "drops to zero"], ex: "Water can't pile up or disappear." },
      { ask: "Why is a dam thicker at the bottom?", ok: "Water pressure increases with depth", bad: ["The water moves faster at the top", "Fish live at the bottom", "Concrete is cheaper there"], ex: "That's also why a deep hole gives a faster jet." },
      { ask: "Two boats moving fast side by side tend to…", ok: "be pushed together, because the fast water between them has low pressure", bad: ["be pushed apart", "stop", "sink"], ex: "Ships must keep a safe distance when passing." }]);
    return { kind: "mcq", title: "📘 Fluid ideas", prompt: "Think about speed and pressure in moving fluids.", visual: render(st(Math.min(3, diff), { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Fluid flow" }; })
};
function arrowSvg() { return `<path d="M40,150 h16 l-6,-6 m6,6 l-6,6" stroke="#1565c0" stroke-width="3" fill="none"/>`; }
const LEVELS = {
  1: { intro: "Water can't pile up in a pipe: where the pipe narrows, it must move faster. A₁v₁ = A₂v₂.", pool: () => [S(1, 1, C.same), S(2, 1, C.v4), S(2, 1, C.q4), S(3, 1, C.v6), D.pick(1), D.num(1), D.mcq(2)] },
  2: { intro: "Bernoulli: where a fluid moves faster, its pressure is lower. A Venturi meter shows it with manometer tubes.", pool: () => [S(1, 1, C.zero), S(2, 1, C.p75), S(3, 1, C.h15), S(3, 1, C.quad), D.pick(2), D.num(2), D.mcq(3)] },
  3: { intro: "Torricelli: water leaks from a tank at v = √(2gh) — just as if it had fallen through height h.", pool: () => [S(1, 1, C.dbl), S(2, 1, C.v7), S(3, 1, C.x2), S(3, 1, C.q1), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Change the inflow speed and the narrow part of the pipe. Press ▶ to see the speeds and pressures.",
  state: () => st(2), controls: () => ctls(2), render, run, runLabel: "▶ Water on",
  goals: () => [{ txt: "Make the narrow part 4× faster", test: (s, m) => m.f }, { txt: "Make a pressure drop over 10 000 Pa", test: (s, m) => m.p }, { txt: "Make both parts the same speed", test: (s, m) => m.s }],
  track: (s, m, ran) => { if (!ran) return; if (near(v2(s) / s.v1, 4, 0.01)) m.f = 1; if (dP(s) > 10000) m.p = 1; if (s.A2 === 20) m.s = 1; },
  facts: () => "📘 Daniel <b>Bernoulli</b> published his principle in 1738. Hospitals use Venturi tubes to mix oxygen with air for patients."
});
E.start({ labId: "bernoulli", total: 7, plan: { sim: 4, dia: 3 }, emoji: "💧", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["💧", "🌊", "✈️", "✨"],
  exploreDemo: () => [{ set: { v1: 1, A2: 5 }, run: true }, { set: { v1: 2, A2: 4 }, run: true }, { set: { A2: 20 }, run: true }] });
})();
