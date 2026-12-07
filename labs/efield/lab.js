"use strict";
// ===== Charges & Electric Fields — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r1 = x => Math.round(x * 10) / 10;
const KE = 8.99e4; // kN/C for q in µC and r in cm  (k q / r²)
const KV = 899;    // kV for q in µC and r in cm   (k q / r)
// charges on the x-axis: q1 at 0 cm, q2 at d cm; point P at x cm (on the axis)
const charges = s => [{ q: s.q1, x: 0 }, { q: s.q2, x: s.d }].filter(c => c.q !== 0);
const onCharge = s => charges(s).some(c => Math.abs(s.x - c.x) < 0.01);
const Ex = s => onCharge(s) ? NaN : charges(s).reduce((t, c) => t + KE * c.q * Math.sign(s.x - c.x) / Math.pow(s.x - c.x, 2), 0);
const Vp = s => onCharge(s) ? NaN : charges(s).reduce((t, c) => t + KV * c.q / Math.abs(s.x - c.x), 0);
const fE = v => !isFinite(v) ? "—" : fmt(Math.round(Math.abs(v)));
const dirE = v => Math.abs(v) < 0.5 ? "zero" : v > 0 ? "→ right" : "← left";
const X0 = 90, SC = 6; // px per cm, x from −10 to 65 cm
const px = x => X0 + (x + 10) * SC;
function field2D(s, x0, y0, w, h, scx, step) {
  const cs = charges(s); let g = "";
  for (let gx = x0 + step / 2; gx < x0 + w; gx += step) for (let gy = y0 + step / 2; gy < y0 + h; gy += step) {
    let ex = 0, ey = 0, near = false;
    cs.forEach(c => { const cx = scx(c.x), cy = y0 + h / 2, dx = gx - cx, dy = gy - cy, r2 = dx * dx + dy * dy; if (r2 < 260) near = true; const r = Math.sqrt(r2); ex += c.q * dx / (r2 * r); ey += c.q * dy / (r2 * r); });
    if (near) continue; const m = Math.hypot(ex, ey); if (m < 1e-9) continue;
    const L = step * 0.42, ux = ex / m * L, uy = ey / m * L, op = Math.min(1, 0.25 + Math.log10(1 + m * 3e4) / 3);
    g += `<line x1="${(gx - ux / 2).toFixed(1)}" y1="${(gy - uy / 2).toFixed(1)}" x2="${(gx + ux / 2).toFixed(1)}" y2="${(gy + uy / 2).toFixed(1)}" stroke="#7e57c2" stroke-width="1.6" opacity="${op.toFixed(2)}"/><circle cx="${(gx + ux / 2).toFixed(1)}" cy="${(gy + uy / 2).toFixed(1)}" r="1.8" fill="#7e57c2" opacity="${op.toFixed(2)}"/>`;
  }
  return g;
}
const chargeDot = (x, y, q, r) => `<circle cx="${x}" cy="${y}" r="${r || 18}" fill="${q > 0 ? "#e53935" : "#1e88e5"}" stroke="#fff" stroke-width="2"/>${T(x, y + 6, (q > 0 ? "+" : "−") + Math.abs(q), { s: r ? 12 : 15, c: "#fff" })}`;
function render(s) {
  const show = s.reveal, y = 210, e = Ex(s), v = Vp(s);
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += field2D(s, 30, 50, 510, 320, px, 30);
  g += `<line x1="40" y1="${y}" x2="530" y2="${y}" stroke="#b0bec5" stroke-dasharray="3 4"/>`;
  for (let c = -10; c <= 60; c += 10) g += `<line x1="${px(c)}" y1="382" x2="${px(c)}" y2="392" stroke="#90a4ae"/>${T(px(c), 408, c + " cm", { s: 10, c: "#90a4ae" })}`;
  g += `<line x1="${px(-10)}" y1="387" x2="${px(60)}" y2="387" stroke="#90a4ae"/>`;
  charges(s).forEach(c => g += chargeDot(px(c.x), y, c.q));
  if (s.q2 === 0) g += `<circle cx="${px(s.d)}" cy="${y}" r="16" fill="none" stroke="#cfd8dc" stroke-dasharray="4 3"/>`;
  g += `<circle cx="${px(s.x)}" cy="${y}" r="7" fill="#ff8f00" stroke="#fff" stroke-width="2"/>${T(px(s.x), y + 30, "P", { s: 14, c: "#e65100" })}`;
  if (show && isFinite(e) && Math.abs(e) > 0.5) { const L = Math.min(110, 20 + Math.log10(1 + Math.abs(e)) * 22), d = Math.sign(e), x1 = px(s.x); g += `<line x1="${x1}" y1="${y - 22}" x2="${x1 + d * L}" y2="${y - 22}" stroke="#e65100" stroke-width="5"/><path d="M${x1 + d * L},${y - 22} l${-d * 12},-8 v16z" fill="#e65100"/>${T(x1 + d * L / 2, y - 34, "E", { s: 13, c: "#e65100" })}`; }
  if (!show) g += T(285, 430, "press ▶ to measure at P", { s: 12, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "AT POINT P (x = " + s.x + " cm)", { s: 13, c: "#37474f" })}`;
  if (show) g += onCharge(s) ? T(137, 80, "P is on a charge!", { s: 15, c: "#c62828" }) : T(137, 70, "E = " + fE(e) + " kN/C", { s: 20, c: "#e65100" }) + T(137, 94, "direction: " + dirE(e), { s: 14, c: "#37474f" }) + (s.lv >= 3 ? T(137, 130, "V = " + fmt(r1(v)) + " kV", { s: 20, c: "#1565c0" }) + T(137, 154, "work to bring +1 µC here: " + fmt(Math.round(v) / 1000) + " J", { s: 11, c: "#546e7a" }) : "");
  else g += T(137, 90, "?", { s: 26, c: "#90a4ae" });
  g += T(137, 214, "E = kq ÷ r²   (a vector)", { s: 13, c: "#37474f" }) + T(137, 236, "field points away from +, towards −", { s: 11, c: "#546e7a" }) + T(137, 256, "add the fields of both charges", { s: 11, c: "#546e7a" });
  if (s.lv >= 3) g += T(137, 288, "V = kq ÷ r   (a scalar, has a sign)", { s: 13, c: "#1565c0" }) + T(137, 308, "W = qV", { s: 12, c: "#546e7a" });
  g += T(137, 346, "k = 8.99 × 10⁹ N m² C⁻²", { s: 11, c: "#78909c" }) + T(137, 366, "q1 at 0 cm · q2 at " + s.d + " cm", { s: 11, c: "#78909c" }) + T(137, 386, "arrows show the field direction", { s: 10, c: "#90a4ae" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const Q = [-4, -2, -1, 0, 1, 2, 4];
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "q1", type: "choice", label: "Charge q1 (µC)", options: Q.filter(v => v).map(v => ({ v, label: (v > 0 ? "+" : "") + v })), lock: lk("q1") },
  { id: "q2", type: "choice", label: "Charge q2 (µC)", options: Q.map(v => ({ v, label: v === 0 ? "none" : (v > 0 ? "+" : "") + v })), lock: lk("q2") },
  { id: "d", type: "range", label: "Position of q2", min: 10, max: 50, step: 5, nudge: 5, unit: "cm", lock: lk("d") },
  { id: "x", type: "range", label: "Point P", min: -10, max: 60, step: 5, nudge: 5, unit: "cm", lock: lk("x") }]; };
const st = (lv, o) => Object.assign({ lv, q1: 2, q2: 0, d: 40, x: 20 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 700); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => isFinite(a) && Math.abs(a - b) <= t;
const said = s => onCharge(s) ? "P is on a charge." : `E = ${fE(Ex(s))} kN/C (${dirE(Ex(s))})` + (s.lv >= 3 ? `, V = ${fmt(r1(Vp(s)))} kV.` : ".");
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "⚡ Electric field challenge", prompt: "Place the charges, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "E = kq ÷ r² points away from positive charges and towards negative ones. With two charges, add the two fields as vectors (they can cancel). Potential V = kq ÷ r is a scalar: add with signs. Here: E (kN/C) = 89 900 q ÷ r², V (kV) = 899 q ÷ r (q in µC, r in cm)." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("ef-sim", diff, uses, mk);
const C = {
  toward: () => simQ(1, "Only q1 is present. Make the field at P point <b>towards q1</b> (left).", st(1, { q1: 2 }), s => ok(Ex(s) < 0, "A negative charge pulls a positive test charge towards it, so E points towards it.", said(s)), { q1: -2 }, { lock: ["q2", "d", "x"], wrong: { q1: 1 } }),
  e225: () => simQ(1, "q1 = +1 µC alone. Move P so that E = <b>225 kN/C</b> (±3).", st(1, { q1: 1, x: 10 }), s => ok(near(Math.abs(Ex(s)), 224.75, 3), "r = 20 cm: 89 900 × 1 ÷ 20² = 225 kN/C.", said(s)), { x: 20 }, { lock: ["q1", "q2", "d"], wrong: { x: 25 } }),
  quarter: () => { const s0 = st(1, { x: 10 }), E0 = Math.abs(Ex(s0)); return simQ(1, `E = ${fE(E0)} kN/C at 10 cm. Move P so the field is <b>4 times weaker</b>.`, s0, s => ok(near(Math.abs(Ex(s)), E0 / 4, 1), "Twice as far → E ÷ 4 (inverse square).", said(s)), { x: 20 }, { lock: ["q1", "q2", "d"], wrong: { x: 15 } }); },
  mid: () => simQ(1, "Two equal charges (+2 µC at 0 and 40 cm). Find a point P where the field is <b>zero</b>.", st(1, { q2: 2, x: 10 }), s => ok(near(Ex(s), 0, 0.5), "At the midpoint the two equal fields point in opposite directions and cancel.", said(s)), { x: 20 }, { lock: ["q1", "q2", "d"], wrong: { x: 15 } }),
  right: () => simQ(2, "q1 = +2 µC at 0 cm, P at the midpoint (20 cm). Choose q2 at 40 cm so the field at P points <b>right</b> and is as <b>strong</b> as possible.", st(2, { q2: 2 }), s => ok(Ex(s) > 0 && near(Ex(s), Ex(st(2, { q2: -4 })), 1), "q2 = −4 µC: the + charge pushes and the − charge pulls in the same direction.", said(s)), { q2: -4 }, { lock: ["q1", "d", "x"], wrong: { q2: -2 } }),
  null1: () => simQ(2, "+1 µC at 0 cm and +4 µC at 30 cm. Find the <b>null point</b> (E = 0).", st(2, { q1: 1, q2: 4, d: 30, x: 15 }), s => ok(near(Ex(s), 0, 0.5), "x = 10 cm: 1 ÷ 10² = 4 ÷ 20². The null point is nearer the smaller charge.", said(s)), { x: 10 }, { lock: ["q1", "q2", "d"], wrong: { x: 15 } }),
  nullOut: () => simQ(2, "+4 µC at 0 cm and −1 µC at 30 cm. Find where E = 0 — it is <b>not between</b> them.", st(2, { q1: 4, q2: -1, d: 30, x: 20 }), s => ok(near(Ex(s), 0, 0.5), "x = 60 cm: 4 ÷ 60² = 1 ÷ 30². For opposite charges the null point is outside, beyond the smaller charge.", said(s)), { x: 60 }, { lock: ["q1", "q2", "d"], wrong: { x: 50 } }),
  q2find: () => simQ(2, "q1 = +1 µC at 0, P at 10 cm, q2 at 30 cm. Choose q2 so the field at P is <b>zero</b>.", st(2, { q1: 1, q2: 1, d: 30, x: 10 }), s => ok(near(Ex(s), 0, 0.5), "q2 = +4 µC: twice as far needs 2² = 4 times the charge.", said(s)), { q2: 4 }, { lock: ["q1", "d", "x"], wrong: { q2: 2 } }),
  v0: () => simQ(3, "+2 µC at 0 cm and −2 µC at 40 cm. Find a point between them where the <b>potential is zero</b>. (Is the field zero there too?)", st(3, { q2: -2, x: 10 }), s => ok(near(Vp(s), 0, 0.5) && s.x > 0 && s.x < 40, "At 20 cm V = 0, but E = 899 kN/C — potential and field are different things.", said(s)), { x: 20 }, { lock: ["q1", "q2", "d"], wrong: { x: 15 } }),
  v180: () => simQ(3, "q1 = +2 µC alone. Move P so that V = <b>180 kV</b> (±2).", st(3, { q1: 2, x: 20 }), s => ok(near(Vp(s), 179.8, 2), "r = 10 cm: 899 × 2 ÷ 10 = 180 kV.", said(s)), { x: 10 }, { lock: ["q1", "q2", "d"], wrong: { x: 15 } }),
  vOut: () => simQ(3, "+4 µC at 0 cm and −1 µC at 30 cm. Find a point <b>beyond</b> the −1 µC charge where V = 0.", st(3, { q1: 4, q2: -1, d: 30, x: 50 }), s => ok(near(Vp(s), 0, 0.5) && s.x > 30, "x = 40 cm: 4 ÷ 40 = 1 ÷ 10.", said(s)), { x: 40 }, { lock: ["q1", "q2", "d"], wrong: { x: 35 } }),
  work: () => simQ(3, "P is 10 cm from q1. Choose q1 so it takes <b>0.36 J</b> of work to bring a +1 µC charge from far away to P.", st(3, { q1: 1, x: 10 }), s => ok(near(Vp(s), 360, 2), "V = 899 × 4 ÷ 10 = 360 kV; W = qV = 10⁻⁶ × 3.6 × 10⁵ = 0.36 J.", said(s)), { q1: 4 }, { lock: ["q2", "d", "x"], wrong: { q1: 2 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("ef-pick", diff, 2, () => {
    if (diff === 1) { const kinds = E.shuffle([{ k: "pos", q1: 2, q2: 0 }, { k: "neg", q1: -2, q2: 0 }, { k: "like", q1: 2, q2: 2 }, { k: "dip", q1: 2, q2: -2 }]), ask = choice(["neg", "like", "dip"]);
      const nm = { pos: "a single positive charge", neg: "a single negative charge", like: "two like charges", dip: "a positive and a negative charge" };
      return { kind: "pick", title: "👆 Field patterns", prompt: `Click the field pattern of <b>${nm[ask]}</b>. (Charges are hidden — read the arrows!)`, answer: ["k" + kinds.findIndex(o => o.k === ask)], names: Object.fromEntries(kinds.map((o, i) => ["k" + i, nm[o.k]])),
        visual: s2 => svgW(kinds.map((o, i) => { const x = 15 + i * 212, sx = c => o.q2 ? x + 58 + c * 2.0 : x + 98; return card(x, T(x + 98, 44, "Pattern " + "ABCD"[i], { s: 15, c: "#37474f" }) + field2D({ q1: o.q1, q2: o.q2, d: 40 }, x + 4, 56, 188, 220, sx, 24) + `<circle cx="${sx(0)}" cy="166" r="10" fill="#b0bec5"/>` + (o.q2 ? `<circle cx="${sx(40)}" cy="166" r="10" fill="#b0bec5"/>` : ""), "k" + i, s2); }).join("")),
        explain: "Arrows point away from + and towards −. Like charges: the fields push apart with a null point between them. Opposite charges: arrows run from + to −.", summary: "Field patterns" }; }
    if (diff === 2) { const s = st(2, { q1: 2, q2: -2, d: 40 }), xs = E.shuffle([-10, 10, 30, 50]), want = choice(["right", "left"]);
      const ans = xs.map((x, i) => (want === "right" ? Ex(Object.assign({}, s, { x })) > 0 : Ex(Object.assign({}, s, { x })) < 0) ? "k" + i : null).filter(Boolean);
      return { kind: "pick", many: true, title: "👆 Which way?", prompt: `+2 µC (left) and −2 µC (right). Click <b>every</b> point where the field points to the <b>${want}</b>.`, answer: ans, names: Object.fromEntries(xs.map((x, i) => ["k" + i, "point " + "ABCD"[i] + " (" + x + " cm)"])),
        visual: s2 => svgW(`<line x1="40" y1="150" x2="820" y2="150" stroke="#cfd8dc" stroke-dasharray="4 4"/>` + chargeDot(250, 150, 2) + chargeDot(570, 150, -2) + xs.map((x, i) => { const X = 250 + x * 8; return `<g class="pk" data-k="k${i}"><circle cx="${X}" cy="150" r="20" fill="#ff8f00" ${E.ring(s2["k" + i])}/>${T(X, 156, "ABCD"[i], { s: 15, c: "#fff" })}</g>`; }).join("") + T(410, 250, "0 cm and 40 cm; points at −10, 10, 30, 50 cm", { s: 12, c: "#90a4ae" })),
        explain: "Between the charges both fields point towards −2 (right). Outside, the nearer charge wins.", summary: "Superposition" }; }
    const s = st(2, { q1: 1, q2: 4, d: 30 }), xs = E.shuffle([5, 10, 15, 20]);
    return { kind: "pick", title: "👆 Null point", prompt: "+1 µC at 0 cm and +4 µC at 30 cm. Click the point where the electric field is <b>zero</b>.", answer: ["k" + xs.indexOf(10)], names: Object.fromEntries(xs.map((x, i) => ["k" + i, x + " cm"])),
      visual: s2 => svgW(`<line x1="40" y1="150" x2="820" y2="150" stroke="#cfd8dc" stroke-dasharray="4 4"/>` + chargeDot(200, 150, 1) + chargeDot(200 + 30 * 16, 150, 4) + xs.map((x, i) => { const X = 200 + x * 16; return `<g class="pk" data-k="k${i}"><circle cx="${X}" cy="150" r="20" fill="#ff8f00" ${E.ring(s2["k" + i])}/>${T(X, 156, "ABCD"[i], { s: 15, c: "#fff" })}${T(X, 196, x + " cm", { s: 12, c: "#78909c" })}</g>`; }).join("")),
      explain: "1 ÷ x² = 4 ÷ (30 − x)² → 30 − x = 2x → x = 10 cm.", summary: "Null point" };
  }),
  num: diff => E.diaT("ef-num", diff, 2, () => {
    if (diff === 1) { const q = choice([1, 2, 3, 5]), r = choice([10, 15, 20, 30]), ans = Math.round(8.99e9 * q * 1e-6 / Math.pow(r / 100, 2) / 1000 * 10) / 10;
      return { kind: "num", title: "🧮 Field of a point charge", prompt: `A <b>+${q} µC</b> charge. Find E at <b>${r} cm</b> using E = kq ÷ r² (k = 8.99 × 10⁹). Give E in kN/C.`, visual: render(st(1, { q1: Math.min(4, q), x: Math.min(60, r) })), fields: [{ label: "E", unit: "kN/C", answer: ans, tol: Math.max(1, ans * 0.01) }], explain: `8.99 × 10⁹ × ${q} × 10⁻⁶ ÷ ${r / 100}² = ${fmt(ans)} kN/C.`, summary: "E = kq/r²" }; }
    if (diff === 2) { const E0 = choice([200, 500, 1500, 3000]), q = choice([2, 3, 5]), ans = Math.round(E0 * 1000 * q * 1e-6 * 1000) / 1000;
      return { kind: "num", title: "🧮 Force in a field", prompt: `A <b>${q} µC</b> charge sits where E = <b>${E0} kN/C</b>. Use F = qE.`, visual: render(st(2, { q1: 2, q2: -2, reveal: true })), fields: [{ label: "Force", unit: "N", answer: ans, tol: Math.max(0.002, ans * 0.01) }], explain: `${q} × 10⁻⁶ × ${E0} × 10³ = ${fmt(ans)} N.`, summary: "F = qE" }; }
    const q = choice([2, 3, 4]), r = choice([10, 20, 30]), V = 8.99e9 * q * 1e-6 / (r / 100), ans = Math.round(V * 1e-6 * 1000) / 1000;
    return { kind: "num", title: "🧮 Work from potential", prompt: `A <b>+${q} µC</b> charge is fixed. How much work is needed to bring a <b>+1 µC</b> charge from far away to <b>${r} cm</b> from it? V = kq ÷ r, W = qV.`, visual: render(st(3, { q1: q === 3 ? 2 : q, x: r, reveal: true })), fields: [{ label: "Work", unit: "J", answer: ans, tol: Math.max(0.002, ans * 0.01) }], explain: `V = 8.99 × 10⁹ × ${q} × 10⁻⁶ ÷ ${r / 100} = ${fmt(Math.round(V))} V; W = 10⁻⁶ × V = ${fmt(ans)} J.`, summary: "W = qV" };
  }),
  mcq: diff => E.diaT("ef-mcq", diff, 2, () => { const q = choice([
      { ask: "The direction of an electric field is defined as…", ok: "the direction of the force on a small positive test charge", bad: ["the direction electrons move", "always towards the larger charge", "from − to +"], ex: "So it points away from + and towards −." },
      { ask: "Why do field lines never cross?", ok: "The field has only one direction at each point", bad: ["They repel each other", "They are made of charge", "They would short-circuit"], ex: "Crossing lines would mean two directions at one point." },
      { ask: "At the midpoint between +Q and −Q…", ok: "V = 0 but E is not zero", bad: ["E = 0 and V = 0", "E = 0 but V is not zero", "both are infinite"], ex: "V adds as scalars (cancels); E adds as vectors (both point to −Q)." },
      { ask: "Doubling the distance from a point charge makes the potential…", ok: "half as big", bad: ["a quarter as big", "twice as big", "the same"], ex: "V ∝ 1/r, while E ∝ 1/r²." },
      { ask: "Closely spaced field lines show that…", ok: "the field is strong there", bad: ["the field is weak there", "there is no charge nearby", "the potential is zero"], ex: "Line density represents field strength." },
      { ask: "An electron is released in a uniform field pointing right. It accelerates…", ok: "to the left", bad: ["to the right", "upwards", "it does not move"], ex: "F = qE and the electron's charge is negative." }]);
    return { kind: "mcq", title: "📘 Field ideas", prompt: "Think about field direction, strength and potential.", visual: render(st(3, { q2: -2, reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Electric fields" }; })
};
const LEVELS = {
  1: { intro: "A charge creates an electric field around it. The arrows show which way a positive charge would be pushed.", pool: () => [S(1, 1, C.toward), S(2, 1, C.e225), S(2, 1, C.quarter), S(3, 1, C.mid), D.pick(1), D.num(1), D.mcq(2)] },
  2: { intro: "With two charges, add the two fields as vectors. Find where they add up — and where they cancel.", pool: () => [S(1, 1, C.right), S(2, 1, C.null1), S(3, 1, C.q2find), S(3, 1, C.nullOut), D.pick(2), D.pick(3), D.num(2)] },
  3: { intro: "Electric potential V = kq ÷ r is a scalar. Work to move a charge: W = qV.", pool: () => [S(1, 1, C.v180), S(2, 1, C.v0), S(3, 1, C.vOut), S(3, 1, C.work), D.num(3), D.mcq(3), D.mcq(2)] }
};
const explore = E.exploreSim({
  intro: "Choose the two charges, move q2 and the point P. Press ▶ to measure the field (and potential) at P.",
  state: () => st(3), controls: () => ctls(3), render, run, runLabel: "▶ Measure",
  goals: () => [{ txt: "Measure the field of a single charge", test: (s, m) => m.a }, { txt: "Make two opposite charges (a dipole)", test: (s, m) => m.b }, { txt: "Find a point where E = 0", test: (s, m) => m.c }],
  track: (s, m, ran) => { if (!ran) return; if (s.q2 === 0) m.a = 1; if (s.q1 * s.q2 < 0) m.b = 1; if (near(Ex(s), 0, 0.5)) m.c = 1; },
  facts: () => "📘 Michael <b>Faraday</b> invented the idea of field lines in the 1830s to picture invisible forces — Maxwell later turned them into equations."
});
E.start({ labId: "efield", total: 7, plan: { sim: 4, dia: 3 }, emoji: "⚡", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["⚡", "➕", "➖", "✨"],
  exploreDemo: () => [{ set: { q1: 2, q2: 0, x: 20 }, run: true }, { set: { q2: -2 }, run: true }, { set: { q2: 2, d: 40, x: 20 }, run: true }] });
})();
