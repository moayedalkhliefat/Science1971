"use strict";
// ===== Circular Motion — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, GR = 9.81;
const MU = { dry: { name: "dry road", mu: 0.8 }, wet: { name: "wet road", mu: 0.4 }, ice: { name: "icy road", mu: 0.1 } };
const Fc = s => s.m * s.v * s.v / s.r, ac = s => s.v * s.v / s.r, per = s => 2 * Math.PI * s.r / s.v;
const CAR = 1000, vmax = s => Math.sqrt(MU[s.road].mu * GR * s.r), skid = s => s.v > vmax(s) + 1e-9;
const RIDER = 60, Ntop = s => RIDER * (s.v * s.v / s.r - GR), vbot = s => Math.sqrt(s.v * s.v + 4 * GR * s.r), Nbot = s => RIDER * (vbot(s) * vbot(s) / s.r + GR);
function arrow(x1, y1, x2, y2, col, w) { const a = Math.atan2(y2 - y1, x2 - x1); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w || 4}"/><path d="M${x2},${y2} l${-12 * Math.cos(a - 0.4)},${-12 * Math.sin(a - 0.4)} l${12 * Math.cos(a - 0.4) - 12 * Math.cos(a + 0.4)},${12 * Math.sin(a - 0.4) - 12 * Math.sin(a + 0.4)}z" fill="${col}"/>`; }
function ballScene(s, show) {
  const cx = 280, cy = 230, R = 50 + s.r * 70, bx = cx + R * Math.cos(-0.6), by = cy + R * Math.sin(-0.6);
  let g = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#90a4ae" stroke-dasharray="6 5"/><circle cx="${cx}" cy="${cy}" r="6" fill="#37474f"/><line x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}" stroke="#8d6e63" stroke-width="2"/>`;
  g += `<circle cx="${bx}" cy="${by}" r="${10 + s.m * 4}" fill="#e53935"/>${T(cx, cy + 22, "r = " + fmt(s.r) + " m", { s: 12, c: "#546e7a" })}`;
  if (show) { const tx = -Math.sin(-0.6), ty = Math.cos(-0.6), L = Math.min(120, 20 + s.v * 12), F = Math.min(110, 15 + Math.sqrt(Fc(s)) * 6); g += arrow(bx, by, bx + tx * -L, by + ty * -L, "#1565c0") + T(bx - tx * L + 10, by - ty * L, "v", { s: 14, c: "#1565c0", a: "start" }) + arrow(bx, by, bx + (cx - bx) / R * F, by + (cy - by) / R * F, "#e65100") + T(bx + (cx - bx) / R * F - 16, by + (cy - by) / R * F + 4, "F", { s: 14, c: "#e65100" }); }
  return g + T(280, 56, "Ball (" + s.m + " kg) whirled on a string — seen from above", { s: 13, c: "#37474f" });
}
function carScene(s, show) {
  const cx = 120, cy = 400, R = 60 + s.r * 2.6, a = -0.9, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
  let g = `<path d="M${cx + R - 30},${cy} A${R - 30},${R - 30} 0 0 0 ${cx},${cy - R + 30} L${cx},${cy - R - 30} A${R + 30},${R + 30} 0 0 1 ${cx + R + 30},${cy} Z" fill="${s.road === "ice" ? "#e1f5fe" : s.road === "wet" ? "#90a4ae" : "#78909c"}"/><path d="M${cx + R},${cy} A${R},${R} 0 0 0 ${cx},${cy - R}" fill="none" stroke="#fff" stroke-dasharray="10 8" stroke-width="2"/>`;
  if (show && skid(s)) g += `<line x1="${x}" y1="${y}" x2="${x + Math.sin(a) * 150}" y2="${y - Math.cos(a) * 150}" stroke="#c62828" stroke-dasharray="6 4" stroke-width="3"/>`;
  g += `<g transform="translate(${x},${y}) rotate(${a * 180 / Math.PI + 90 + 180})"><rect x="-12" y="-22" width="24" height="44" rx="6" fill="#1e88e5"/><rect x="-9" y="-14" width="18" height="10" fill="#bbdefb"/></g>`;
  if (show) { const F = Math.min(110, 40 + Math.sqrt(Math.min(Fc({ m: CAR, v: s.v, r: s.r }), MU[s.road].mu * CAR * GR)) / 1.5); g += arrow(x, y, x + (cx - x) / R * F, y + (cy - y) / R * F, "#e65100") + T(x + (cx - x) / R * F + 24, y + (cy - y) / R * F, "friction", { s: 11, c: "#e65100" }); }
  g += T(300, 60, "Car (1000 kg) on a bend of radius " + s.r + " m — " + MU[s.road].name, { s: 13, c: "#37474f" });
  if (show) g += T(330, 380, skid(s) ? "💥 SKIDS — friction can't supply the centripetal force" : "✔ holds the road", { s: 13, c: skid(s) ? "#c62828" : "#2e7d32" });
  return g;
}
function loopScene(s, show) {
  const cx = 280, cy = 220, R = 40 + s.r * 7;
  let g = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#8d6e63" stroke-width="8"/><line x1="60" y1="${cy + R + 4}" x2="500" y2="${cy + R + 4}" stroke="#8d6e63" stroke-width="8"/>`;
  g += `<rect x="${cx - 14}" y="${cy - R + 4}" width="28" height="16" rx="4" fill="#e53935"/>${T(cx, cy - R + 36, "top", { s: 11, c: "#546e7a" })}<rect x="${cx - 14}" y="${cy + R - 20}" width="28" height="16" rx="4" fill="#e53935"/>${T(cx, cy + R - 26, "bottom", { s: 11, c: "#546e7a" })}`;
  if (show) { const nt = Ntop(s); if (nt < 0) g += T(cx, cy - R - 16, "⚠️ falls off the track at the top!", { s: 13, c: "#c62828" }); else g += arrow(cx + 40, cy - R + 6, cx + 40, cy - R + 6 + Math.min(70, 10 + nt / 15), "#6a1b9a") + T(cx + 50, cy - R + 30, "N", { s: 12, c: "#6a1b9a", a: "start" });
    g += arrow(cx + 40, cy + R - 6, cx + 40, cy + R - 6 - Math.min(90, 10 + Nbot(s) / 30), "#6a1b9a") + T(cx + 50, cy + R - 40, "N", { s: 12, c: "#6a1b9a", a: "start" }); }
  return g + T(280, 56, "Roller-coaster loop of radius " + s.r + " m (60 kg rider)", { s: 13, c: "#37474f" });
}
function render(s) {
  const show = s.reveal, L = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += L === 1 ? ballScene(s, show) : L === 2 ? carScene(s, show) : loopScene(s, show);
  if (!show) g += T(285, 425, "press ▶ to start", { s: 12, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, L === 1 ? "BALL ON A STRING" : L === 2 ? "CAR ON A BEND" : "LOOP-THE-LOOP", { s: 13, c: "#37474f" })}`;
  if (show) {
    if (L === 1) g += T(137, 66, "tension (centripetal force): " + fmt(r2(Fc(s))) + " N", { s: 13, c: "#e65100" }) + T(137, 92, "acceleration: " + fmt(r2(ac(s))) + " m/s²", { s: 13, c: "#37474f" }) + T(137, 118, "period: " + fmt(r2(per(s))) + " s per turn", { s: 13, c: "#1565c0" });
    else if (L === 2) g += T(137, 66, "force needed: " + fmt(Math.round(Fc({ m: CAR, v: s.v, r: s.r }))) + " N", { s: 13, c: "#e65100" }) + T(137, 90, "max friction: " + fmt(Math.round(MU[s.road].mu * CAR * GR)) + " N", { s: 13, c: "#37474f" }) + T(137, 114, "top safe speed: " + fmt(r2(vmax(s))) + " m/s", { s: 13, c: "#1565c0" });
    else g += T(137, 66, "speed at top: " + fmt(s.v) + " m/s", { s: 13, c: "#37474f" }) + T(137, 90, "track force at top: " + (Ntop(s) < 0 ? "none — falls!" : fmt(Math.round(Ntop(s))) + " N"), { s: 13, c: "#6a1b9a" }) + T(137, 114, "speed at bottom: " + fmt(r2(vbot(s))) + " m/s", { s: 13, c: "#37474f" }) + T(137, 138, "track force at bottom: " + fmt(Math.round(Nbot(s))) + " N", { s: 13, c: "#6a1b9a" }) + T(137, 162, "feels " + fmt(r1(Nbot(s) / (RIDER * GR))) + " g at the bottom", { s: 13, c: "#e65100" });
  } else g += T(137, 100, "?", { s: 28, c: "#90a4ae" });
  g += L === 1 ? T(137, 250, "F = m v² ÷ r", { s: 16, c: "#37474f" }) + T(137, 274, "a = v² ÷ r,  T = 2πr ÷ v", { s: 12, c: "#546e7a" }) + T(137, 298, "force points to the centre", { s: 11, c: "#546e7a" })
    : L === 2 ? T(137, 250, "friction ≤ μ m g", { s: 15, c: "#37474f" }) + T(137, 274, "skid if m v² ÷ r > μ m g", { s: 12, c: "#546e7a" }) + T(137, 296, "max speed = √(μ g r)", { s: 12, c: "#546e7a" }) + T(137, 318, "μ: dry 0.8, wet 0.4, ice 0.1", { s: 11, c: "#90a4ae" })
    : T(137, 250, "top: N + mg = m v² ÷ r", { s: 13, c: "#37474f" }) + T(137, 272, "bottom: N − mg = m v² ÷ r", { s: 13, c: "#37474f" }) + T(137, 296, "v(bottom)² = v(top)² + 4gr", { s: 12, c: "#546e7a" }) + T(137, 318, "stay on track if v(top) ≥ √(g r)", { s: 12, c: "#c62828" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return lv === 1 ? [
  { id: "m", type: "choice", label: "Mass of ball", options: [0.5, 1, 2].map(v => ({ v, label: v + " kg" })), lock: lk("m") },
  { id: "r", type: "range", label: "Radius", min: 0.3, max: 2, step: 0.1, nudge: 0.1, unit: "m", lock: lk("r") },
  { id: "v", type: "range", label: "Speed", min: 1, max: 10, step: 0.1, nudge: 0.1, unit: "m/s", lock: lk("v") }] : lv === 2 ? [
  { id: "road", type: "choice", label: "Road", options: Object.keys(MU).map(v => ({ v, label: MU[v].name })), lock: lk("road") },
  { id: "r", type: "range", label: "Radius of bend", min: 20, max: 100, step: 5, nudge: 5, unit: "m", lock: lk("r") },
  { id: "v", type: "range", label: "Speed", min: 5, max: 30, step: 1, nudge: 1, unit: "m/s", lock: lk("v") }] : [
  { id: "r", type: "range", label: "Loop radius", min: 4, max: 20, step: 0.5, nudge: 0.5, unit: "m", lock: lk("r") },
  { id: "v", type: "range", label: "Speed at the top", min: 3, max: 20, step: 0.1, nudge: 0.1, unit: "m/s", lock: lk("v") }]; };
const st = (lv, o) => Object.assign(lv === 1 ? { lv, m: 1, r: 1, v: 3 } : lv === 2 ? { lv, road: "dry", r: 50, v: 15 } : { lv, r: 10, v: 12 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 700); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => Math.abs(a - b) <= t;
const said = s => s.lv === 1 ? `F = ${fmt(r2(Fc(s)))} N, T = ${fmt(r2(per(s)))} s.` : s.lv === 2 ? `${s.v} m/s: needs ${fmt(Math.round(Fc({ m: CAR, v: s.v, r: s.r })))} N, max ${fmt(Math.round(MU[s.road].mu * CAR * GR))} N → ${skid(s) ? "skids" : "safe"}.` : `Top: ${Ntop(s) < 0 ? "falls" : fmt(Math.round(Ntop(s))) + " N"}; bottom: ${fmt(r1(Nbot(s) / (RIDER * GR)))} g.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🎡 Circular motion challenge", prompt: "Set it up, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Moving in a circle needs a force towards the centre: F = mv² ÷ r. Double the speed → 4 × the force. On a bend, friction provides it (at most μmg). At the top of a loop, gravity and the track together provide it; if v² ÷ r < g the rider falls." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("cm-sim", diff, uses, mk);
const C = {
  f20: () => simQ(1, "2 kg ball, radius 1.6 m. Make the tension <b>20 N</b> (±0.2).", st(1, { m: 2, r: 1.6 }), s => ok(near(Fc(s), 20, 0.2), "v = 4 m/s: 2 × 16 ÷ 1.6 = 20 N.", said(s)), { v: 4 }, { lock: ["m", "r"], wrong: { v: 3.5 } }),
  quad: () => { const F0 = Fc(st(1)); return simQ(1, `The tension is ${fmt(r2(F0))} N. Make it <b>4 times bigger</b> by changing only the speed.`, st(1), s => ok(near(Fc(s), 4 * F0, 0.05), "Double the speed → v² is 4 × bigger.", said(s)), { v: 6 }, { lock: ["m", "r"], wrong: { v: 4.5 } }); },
  t1: () => simQ(1, "Radius 0.8 m. Make the ball go round <b>once every second</b> (±0.02 s).", st(1, { r: 0.8 }), s => ok(near(per(s), 1, 0.02), "v = 2π × 0.8 ÷ 1 ≈ 5.0 m/s.", said(s)), { v: 5 }, { lock: ["m", "r"], wrong: { v: 4.5 } }),
  a20: () => simQ(1, "Speed 4 m/s. Choose the radius for an acceleration of <b>20 m/s²</b>.", st(1, { v: 4 }), s => ok(near(ac(s), 20, 0.05), "a = v² ÷ r → r = 16 ÷ 20 = 0.8 m.", said(s)), { r: 0.8 }, { lock: ["m", "v"], wrong: { r: 1 } }),
  wet: () => simQ(2, "Wet road, bend of 40 m. Drive as <b>fast as possible</b> without skidding (whole m/s).", st(2, { road: "wet", r: 40, v: 8 }), s => ok(s.v === 12 && !skid(s), "√(0.4 × 9.81 × 40) = 12.5 m/s → 12 m/s is the fastest safe whole number.", skid(s) ? said(s) : "Safe — but you can go a bit faster."), { v: 12 }, { lock: ["road", "r"], wrong: { v: 13 } }),
  ice: () => simQ(2, "Radius 50 m at 10 m/s. Choose the road surface that makes the car <b>skid</b>.", st(2, { r: 50, v: 10 }), s => ok(skid(s), "On ice the maximum safe speed is only √(0.1 × 9.81 × 50) = 7 m/s.", said(s)), { road: "ice" }, { lock: ["r", "v"], wrong: { road: "wet" } }),
  rmin: () => simQ(2, "Dry road at 20 m/s. Choose the <b>tightest</b> bend (smallest radius) that doesn't skid.", st(2, { v: 20, r: 80 }), s => ok(s.r === 55 && !skid(s), "r ≥ v² ÷ (μg) = 400 ÷ 7.85 = 51 m → 55 m.", skid(s) ? said(s) : "Safe — but a tighter bend also works."), { r: 55 }, { lock: ["road", "v"], wrong: { r: 50 } }),
  f8k: () => simQ(2, "Bend of 50 m. Choose the speed that needs exactly <b>8000 N</b> of friction.", st(2, { r: 50, v: 15 }), s => ok(near(Fc({ m: CAR, v: s.v, r: s.r }), 8000, 1), "1000 × 20² ÷ 50 = 8000 N.", said(s)), { v: 20 }, { lock: ["road", "r"], wrong: { v: 19 } }),
  min: () => simQ(3, "Loop of 10 m. Go round at the <b>minimum safe speed</b> at the top (to 0.1 m/s).", st(3), s => ok(Ntop(s) >= 0 && near(s.v, 10, 1e-9), "√(9.81 × 10) = 9.9 m/s — just a little faster (10.0) keeps you on the track.", Ntop(s) < 0 ? said(s) : "Safe — but slower still works."), { v: 10 }, { lock: ["r"], wrong: { v: 9.9 } }),
  float: () => simQ(3, "Speed at the top is 7 m/s. Choose the loop radius so the rider feels <b>weightless</b> at the top (track force ≈ 0).", st(3, { v: 7 }), s => ok(Math.abs(Ntop(s)) < 5, "r = 5 m: v² ÷ r = 9.8 m/s² = g, so gravity alone provides the centripetal force.", said(s)), { r: 5 }, { lock: ["v"], wrong: { r: 4.5 } }),
  g7: () => simQ(3, "Loop of 10 m. Make the rider feel <b>7 g</b> at the bottom (±0.05).", st(3), s => ok(near(Nbot(s) / (RIDER * GR), 7, 0.05), "v(top) = 14 m/s → v(bottom)² = 196 + 392.4 → 7 g.", said(s)), { v: 14 }, { lock: ["r"], wrong: { v: 13 } }),
  w1: () => simQ(3, "Loop of 5 m. Make the track push on the rider at the top with a force <b>equal to their weight</b> (589 N, ±5).", st(3, { r: 5, v: 7 }), s => ok(near(Ntop(s), RIDER * GR, 5), "v² ÷ r = 2g → v = √(2 × 9.81 × 5) = 9.9 m/s.", said(s)), { v: 9.9 }, { lock: ["r"], wrong: { v: 9.5 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("cm-pick", diff, 2, () => {
    if (diff === 1) { const cx = 330, cy = 150, R = 110, bx = cx + R, by = cy, ask = choice(["force", "break"]);
      const dirs = E.shuffle([{ k: "in", dx: -1, dy: 0 }, { k: "tan", dx: 0, dy: -1 }, { k: "out", dx: 1, dy: 0 }, { k: "back", dx: 0, dy: 1 }]);
      return { kind: "pick", title: "👆 Which way?", prompt: ask === "force" ? "The ball moves anticlockwise. Click the arrow showing the direction of the <b>centripetal force</b>." : "The ball moves anticlockwise. The string <b>breaks</b> now. Click the direction the ball moves.", answer: ["k" + dirs.findIndex(d => d.k === (ask === "force" ? "in" : "tan"))], names: Object.fromEntries(dirs.map((d, i) => ["k" + i, "arrow " + "ABCD"[i]])),
        visual: s2 => svgW(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#90a4ae" stroke-dasharray="6 5"/><circle cx="${cx}" cy="${cy}" r="5" fill="#37474f"/><line x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}" stroke="#8d6e63" stroke-width="2"/><circle cx="${bx}" cy="${by}" r="14" fill="#e53935"/>` + dirs.map((d, i) => { const x2 = bx + d.dx * 80, y2 = by + d.dy * 80; return `<g class="pk" data-k="k${i}">${arrow(bx + d.dx * 18, by + d.dy * 18, x2, y2, "#5c6bc0", 5)}<circle cx="${x2 + d.dx * 22}" cy="${y2 + d.dy * 22}" r="16" fill="#5c6bc0" ${E.ring(s2["k" + i])}/>${T(x2 + d.dx * 22, y2 + d.dy * 22 + 5, "ABCD"[i], { s: 13, c: "#fff" })}</g>`; }).join("") + T(620, 270, "seen from above", { s: 12, c: "#90a4ae" })),
        explain: "The force points to the centre. With no force, the ball moves off in a straight line along the tangent (Newton's 1st law).", summary: "Direction of force" }; }
    if (diff === 2) { let pool; for (let t = 0; t < 80; t++) { pool = [0, 1, 2, 3].map(() => st(2, { road: choice(["dry", "wet", "ice"]), r: choice([20, 40, 60, 80]), v: choice([8, 12, 16, 20]) })); const n = pool.filter(skid).length; if (n >= 1 && n <= 3) break; }
      return { kind: "pick", many: true, title: "👆 Who skids?", prompt: "Click <b>every</b> car that will <b>skid</b> on its bend.", answer: pool.map((p, i) => skid(p) ? "k" + i : null).filter(Boolean), names: Object.fromEntries(pool.map((p, i) => ["k" + i, `${MU[p.road].name}, r ${p.r} m, ${p.v} m/s`])),
        visual: s2 => svgW(pool.map((p, i) => { const x = 15 + i * 212; return card(x, `<path d="M${x + 40},180 A110,110 0 0 1 ${x + 150},70" fill="none" stroke="${p.road === "ice" ? "#81d4fa" : "#78909c"}" stroke-width="22"/>` + T(x + 98, 46, "Car " + "ABCD"[i], { s: 15, c: "#37474f" }) + T(x + 98, 214, MU[p.road].name + " (μ " + MU[p.road].mu + ")", { s: 12, c: "#37474f" }) + T(x + 98, 238, "r = " + p.r + " m, v = " + p.v + " m/s", { s: 12, c: "#1565c0" }), "k" + i, s2); }).join("")),
        explain: pool.map((p, i) => "ABCD"[i] + ": max " + fmt(r1(vmax(p))) + " m/s").join("; ") + ".", summary: "Maximum speed" }; }
    const pts = E.shuffle([{ k: "top", x: 430, y: 40 }, { k: "bot", x: 430, y: 260 }, { k: "side", x: 540, y: 150 }, { k: "flat", x: 160, y: 270 }]), ask = choice(["heavy", "light"]);
    return { kind: "pick", title: "👆 Heavy or light?", prompt: `The coaster goes round the loop fast enough to stay on the track. Click where the rider feels <b>${ask === "heavy" ? "heaviest" : "lightest"}</b>.`, answer: ["k" + pts.findIndex(p => p.k === (ask === "heavy" ? "bot" : "top"))], names: Object.fromEntries(pts.map((p, i) => ["k" + i, "point " + "ABCD"[i]])),
      visual: s2 => svgW(`<circle cx="430" cy="150" r="110" fill="none" stroke="#8d6e63" stroke-width="8"/><line x1="60" y1="264" x2="800" y2="264" stroke="#8d6e63" stroke-width="8"/>` + pts.map((p, i) => `<g class="pk" data-k="k${i}"><circle cx="${p.x}" cy="${p.y}" r="18" fill="#e53935" ${E.ring(s2["k" + i])}/>${T(p.x, p.y + 5, "ABCD"[i], { s: 13, c: "#fff" })}</g>`).join("")),
      explain: "At the bottom the track must push up hard (N = mg + mv²/r); at the top gravity helps, so the track pushes least.", summary: "Apparent weight" };
  }),
  num: diff => E.diaT("cm-num", diff, 2, () => {
    if (diff === 1) { const m = choice([0.5, 1, 2, 1200]), v = m > 10 ? choice([10, 15, 20]) : choice([2, 3, 4, 5]), r = m > 10 ? choice([25, 40, 50]) : choice([0.5, 1, 2]), ans = r2(m * v * v / r);
      return { kind: "num", title: "🧮 Centripetal force", prompt: `A <b>${m} kg</b> ${m > 10 ? "car" : "ball"} moves at <b>${v} m/s</b> in a circle of radius <b>${r} m</b>. F = mv² ÷ r.`, visual: render(st(m > 10 ? 2 : 1, {})), fields: [{ label: "Force", unit: "N", answer: ans, tol: Math.max(0.05, ans * 0.01) }], explain: `${m} × ${v}² ÷ ${r} = ${fmt(ans)} N.`, summary: "F = mv²/r" }; }
    if (diff === 2) { const r = choice([0.5, 1.2, 2, 3]), Tp = choice([0.5, 1, 2]), ans = r2(2 * Math.PI * r / Tp);
      return { kind: "num", title: "🧮 Speed from period", prompt: `An object goes round a circle of radius <b>${r} m</b> once every <b>${Tp} s</b>. v = 2πr ÷ T.`, visual: render(st(1, { r: Math.min(2, r), reveal: true })), fields: [{ label: "Speed", unit: "m/s", answer: ans, tol: 0.05 }], explain: `2π × ${r} ÷ ${Tp} = ${fmt(ans)} m/s.`, summary: "v = 2πr/T" }; }
    const road = choice(["dry", "wet", "ice"]), r = choice([30, 50, 80, 100]), ans = r2(Math.sqrt(MU[road].mu * 9.81 * r));
    return { kind: "num", title: "🧮 Maximum speed on a bend", prompt: `A car takes a bend of radius <b>${r} m</b> on a ${MU[road].name} (μ = ${MU[road].mu}). Max speed = √(μ g r).`, visual: render(st(2, { road, r: Math.min(100, r), reveal: true })), fields: [{ label: "Max speed", unit: "m/s", answer: ans, tol: 0.05 }], explain: `√(${MU[road].mu} × 9.81 × ${r}) = ${fmt(ans)} m/s.`, summary: "v = √(μgr)" };
  }),
  mcq: diff => E.diaT("cm-mcq", diff, 2, () => { const q = choice([
      { ask: "Why is an object moving in a circle at constant speed accelerating?", ok: "Its direction — and so its velocity — keeps changing", bad: ["Its speed increases", "It is losing mass", "It is not accelerating"], ex: "Acceleration = change in velocity, a vector." },
      { ask: "What provides the centripetal force for the Moon orbiting the Earth?", ok: "Gravity", bad: ["Friction", "Air resistance", "Magnetism"], ex: "The force always comes from something real — tension, friction, gravity…" },
      { ask: "Why do roads have banked (tilted) bends?", ok: "Part of the road's push points to the centre, so less friction is needed", bad: ["To drain the rain only", "To slow cars down", "To make the bend longer"], ex: "Race tracks bank steeply for high speeds." },
      { ask: "There is no 'centrifugal force' pushing you outwards on a ride. What you feel is…", ok: "your body trying to keep going straight (inertia) while the seat pushes you inwards", bad: ["gravity pulling sideways", "air pushing you out", "magnetism"], ex: "In the ground frame only the inward force exists." },
      { ask: "Halving the radius at the same speed makes the centripetal force…", ok: "twice as big", bad: ["half as big", "four times as big", "the same"], ex: "F ∝ 1/r." },
      { ask: "A washing-machine spin cycle dries clothes because…", ok: "water is not held in the circle by the holes, so it carries on in a straight line", bad: ["water is heated", "the drum pushes the water out", "water is lighter than clothes"], ex: "The drum supplies the force to the clothes, not to the water at the holes." }]);
    return { kind: "mcq", title: "📘 Circular motion ideas", prompt: "Think about the force towards the centre.", visual: render(st(Math.min(3, diff), { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Circular motion" }; })
};
const LEVELS = {
  1: { intro: "To move in a circle, something must pull towards the centre. Whirl a ball on a string: F = mv² ÷ r.", pool: () => [S(1, 1, C.quad), S(2, 1, C.f20), S(2, 1, C.a20), S(3, 1, C.t1), D.pick(1), D.num(1), D.mcq(2)] },
  2: { intro: "On a bend, friction between tyres and road provides the centripetal force — up to μmg. Too fast and the car skids.", pool: () => [S(1, 1, C.ice), S(2, 1, C.f8k), S(3, 1, C.wet), S(3, 1, C.rmin), D.pick(2), D.num(3), D.mcq(3)] },
  3: { intro: "In a vertical loop, gravity and the track share the job. Go too slowly at the top and you fall off.", pool: () => [S(1, 1, C.min), S(2, 1, C.float), S(3, 1, C.g7), S(3, 1, C.w1), D.pick(3), D.num(2), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Change the road, the radius of the bend and the speed. Press ▶ to drive round.",
  state: () => st(2), controls: () => ctls(2), render, run, runLabel: "▶ Drive",
  goals: () => [{ txt: "Drive round safely", test: (s, m) => m.s }, { txt: "Make the car skid", test: (s, m) => m.k }, { txt: "Try the icy road", test: (s, m) => m.i }],
  track: (s, m, ran) => { if (!ran) return; if (skid(s)) m.k = 1; else m.s = 1; if (s.road === "ice") m.i = 1; },
  facts: () => "📘 Fighter pilots in tight turns can feel 9 g — special suits squeeze their legs so blood stays in the brain."
});
E.start({ labId: "circular", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🎡", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🎡", "🎢", "🚗", "✨"],
  exploreDemo: () => [{ set: { road: "dry", r: 50, v: 15 }, run: true }, { set: { road: "ice" }, run: true }] });
})();
