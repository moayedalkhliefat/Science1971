"use strict";
// ===== Kepler's Laws — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r2 = x => Math.round(x * 100) / 100;
const per = s => Math.sqrt(Math.pow(s.a, 3) / s.M); // years (a in AU, M in solar masses)
const rp = s => s.a * (1 - s.e), ra = s => s.a * (1 + s.e);
const vAt = (s, r) => 29.8 * Math.sqrt(s.M * (2 / r - 1 / s.a)); // km/s
const vp = s => vAt(s, rp(s)), va = s => vAt(s, ra(s));
const far = s => 0.5 + s.e / Math.PI; // fraction of the year spent in the half of the orbit away from the star
const ecc = (Mm, e) => { let x = Mm; for (let i = 0; i < 30; i++) x -= (x - e * Math.sin(x) - Mm) / (1 - e * Math.cos(x)); return x; };
function geo(s, box) { const b = s.a * Math.sqrt(1 - s.e * s.e), k = Math.min(box.w / (2 * s.a), box.h / (2 * b)); const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  return { k, b, cx, cy, sx: cx - s.a * s.e * k, pos: t => { const Ea = ecc(2 * Math.PI * t, s.e); return [cx - s.a * k * Math.cos(Ea), cy - b * k * Math.sin(Ea)]; } }; }
function orbit(s, box, o) { o = o || {}; const G = geo(s, box);
  let g = `<ellipse cx="${G.cx}" cy="${G.cy}" rx="${s.a * G.k}" ry="${G.b * G.k}" fill="none" stroke="#7986cb" stroke-width="2" stroke-dasharray="${o.dash ? "6 5" : "none"}"/>`;
  if (o.slices) [0, 0.5].forEach(t0 => { let d = `M${G.sx},${G.cy}`; for (let i = 0; i <= 12; i++) { const p = G.pos(t0 - 1 / 24 + i / 12 / 12); d += ` L${p[0].toFixed(1)},${p[1].toFixed(1)}`; } g += `<path d="${d} Z" fill="#ffca28" opacity=".45" stroke="#ff8f00"/>`; });
  if (o.dots) for (let i = 0; i < 12; i++) { const p = G.pos(i / 12); g += `<circle cx="${p[0]}" cy="${p[1]}" r="${i === 0 ? 8 : 5}" fill="${i === 0 ? "#1e88e5" : "#90caf9"}" stroke="#fff" stroke-width="1.5"/>`; }
  if (o.star !== false) g += `<circle cx="${G.sx}" cy="${G.cy}" r="${10 + 4 * Math.log2(s.M * 2)}" fill="#ffb300" stroke="#ff6f00" stroke-width="2"/>`;
  return { g, G };
}
function render(s) {
  const show = s.reveal, box = { x: 50, y: 70, w: 460, h: 300 };
  let g = `<rect width="860" height="450" fill="#0d1b3e"/><rect x="20" y="20" width="520" height="410" rx="16" fill="#122550" stroke="#2c3e70" stroke-width="2"/>`;
  for (let i = 0; i < 40; i++) g += `<circle cx="${30 + (i * 137) % 500}" cy="${30 + (i * 89) % 390}" r="${i % 5 ? 1 : 1.6}" fill="#fff" opacity=".5"/>`;
  const O = orbit(s, box, { slices: show && s.areas, dots: show });
  g += O.g;
  const G = O.G, P1 = [G.sx - rp(s) * G.k, G.cy], P2 = [G.sx + ra(s) * G.k, G.cy];
  g += `<line x1="${P1[0]}" y1="${G.cy}" x2="${P2[0]}" y2="${G.cy}" stroke="#5c6bc0" stroke-dasharray="3 4"/>`;
  g += T(P1[0], G.cy + 26, "perihelion", { s: 11, c: "#bbdefb" }) + T(P2[0], G.cy + 26, "aphelion", { s: 11, c: "#bbdefb" });
  const bar = G.k; g += `<line x1="50" y1="405" x2="${50 + bar}" y2="405" stroke="#fff" stroke-width="3"/>${T(56 + bar, 409, "1 AU", { s: 11, c: "#fff", a: "start" })}`;
  g += T(280, 46, `star: ${s.M} × Sun's mass`, { s: 13, c: "#ffe082" });
  if (show) g += T(530, 405, s.areas ? "yellow slices: equal times → equal areas" : "dots: where the planet is every 1/12 of its period", { s: 11, c: "#bbdefb", a: "end" });
  else g += T(280, 405, "press ▶ to launch the planet", { s: 13, c: "#90a4ae" });
  g += `<g transform="translate(555,20)"><rect width="285" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(142, 30, "ORBIT DATA", { s: 13, c: "#37474f" })}`;
  const row = (y, l, v, c) => T(20, y, l, { s: 13, c: "#546e7a", a: "start" }) + T(265, y, v, { s: 14, c: c || "#1f2a44", a: "end" });
  g += row(62, "semi-major axis a", fmt(s.a) + " AU") + row(86, "eccentricity e", fmt(s.e));
  if (show) g += row(118, "period T", fmt(r2(per(s))) + " years", "#e65100") + row(144, "perihelion distance", fmt(r2(rp(s))) + " AU") + row(166, "aphelion distance", fmt(r2(ra(s))) + " AU") + row(196, "speed at perihelion", fmt(r2(vp(s))) + " km/s", "#1565c0") + row(218, "speed at aphelion", fmt(r2(va(s))) + " km/s", "#1565c0") + row(248, "time in far half", Math.round(far(s) * 1000) / 10 + " %");
  else g += T(142, 170, "?", { s: 28, c: "#90a4ae" });
  g += T(142, 300, "1st law: ellipse, star at one focus", { s: 11, c: "#37474f" }) + T(142, 320, "2nd law: equal areas in equal times", { s: 11, c: "#37474f" }) + T(142, 340, "3rd law: T² = a³ ÷ M", { s: 11, c: "#37474f" }) + T(142, 362, "(T in years, a in AU, M in Sun masses)", { s: 10, c: "#90a4ae" }) + T(142, 388, "rp = a(1 − e)   ra = a(1 + e)", { s: 11, c: "#78909c" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "a", type: "range", label: "Semi-major axis a", min: 0.4, max: 5, step: 0.1, nudge: 0.1, unit: "AU", lock: lk("a") },
  { id: "e", type: "range", label: "Eccentricity e", min: 0, max: 0.8, step: 0.05, nudge: 0.05, unit: "", lock: lk("e") },
  { id: "M", type: "choice", label: "Star mass (Suns)", options: [0.5, 1, 2].map(v => ({ v, label: v + " M☉" })), hide: () => lv < 3, lock: lk("M") },
  { id: "areas", type: "toggle", label: "Show equal-time slices", hide: () => lv < 2, lock: lk("areas") }]; };
const st = o => Object.assign({ a: 1, e: 0.3, M: 1, areas: false }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => Math.abs(a - b) <= t + 1e-9;
const said = s => `a = ${fmt(s.a)} AU, e = ${fmt(s.e)}: T = ${fmt(r2(per(s)))} y, ${fmt(r2(rp(s)))}–${fmt(r2(ra(s)))} AU, ${fmt(r2(va(s)))}–${fmt(r2(vp(s)))} km/s.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🪐 Orbit challenge", prompt: "Shape the orbit, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Perihelion = a(1 − e), aphelion = a(1 + e). The planet is fastest at perihelion: v_p ÷ v_a = (1 + e) ÷ (1 − e). Period: T² = a³ ÷ M (years, AU, solar masses) — eccentricity does not change T." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("kp-sim", diff, uses, mk);
const C = {
  circle: () => simQ(1, "Make the orbit a perfect <b>circle</b>.", st({ e: 0.5 }), s => ok(s.e === 0, "e = 0: both foci meet at the centre — a circle.", `e = ${fmt(s.e)}: still an ellipse.`), { e: 0 }, { lock: ["a"], wrong: { e: 0.05 } }),
  earth: () => simQ(1, "Make an <b>Earth-like</b> orbit: circular, <b>1 AU</b> from a Sun-like star. Check its period.", st({ a: 2, e: 0.3 }), s => ok(near(s.a, 1, 0.001) && s.e === 0, "T = √(1³) = 1 year — just like Earth.", said(s)), { a: 1, e: 0 }, { wrong: { a: 1.5, e: 0 } }),
  aph3: () => simQ(1, "a = 2 AU. Make the <b>farthest</b> distance from the star (aphelion) <b>3.0 AU</b>.", st({ a: 2, e: 0.2 }), s => ok(near(ra(s), 3, 0.001), "2 × (1 + 0.5) = 3.0 AU.", `Aphelion = ${fmt(r2(ra(s)))} AU.`), { e: 0.5 }, { lock: ["a"], wrong: { e: 0.4 } }),
  per06: () => simQ(1, "a = 1 AU. Make the <b>closest</b> distance (perihelion) <b>0.6 AU</b>.", st({ e: 0 }), s => ok(near(rp(s), 0.6, 0.001), "1 × (1 − 0.4) = 0.6 AU.", `Perihelion = ${fmt(r2(rp(s)))} AU.`), { e: 0.4 }, { lock: ["a"], wrong: { e: 0.3 } }),
  ratio3: () => simQ(2, "Make the planet <b>3 times faster</b> at perihelion than at aphelion.", st({ a: 2, e: 0.2 }), s => ok(near(vp(s) / va(s), 3, 0.01), "(1 + 0.5) ÷ (1 − 0.5) = 3.", `v_p ÷ v_a = ${fmt(r2(vp(s) / va(s)))}.`), { e: 0.5 }, { lock: ["a"], wrong: { e: 0.4 } }),
  vp45: () => simQ(2, "a = 1 AU. Make the speed at perihelion about <b>45.5 km/s</b> (±0.5).", st({ e: 0.1 }), s => ok(near(vp(s), 45.5, 0.5), "e = 0.4: 29.8 × √(1.4 ÷ 0.6) = 45.5 km/s.", `v_p = ${fmt(r2(vp(s)))} km/s.`), { e: 0.4 }, { lock: ["a"], wrong: { e: 0.35 } }),
  va10: () => simQ(2, "a = 2 AU. Make the planet crawl: speed at aphelion <b>below 10 km/s</b>.", st({ a: 2, e: 0.2 }), s => ok(va(s) < 10, `e = ${fmt(s.e)}: ${fmt(r2(va(s)))} km/s at aphelion. Far away = slow.`, `v_a = ${fmt(r2(va(s)))} km/s.`), { e: 0.65 }, { lock: ["a"], wrong: { e: 0.6 } }),
  far75: () => simQ(2, "Make the planet spend <b>more than 75%</b> of its year in the half of its orbit <b>far</b> from the star.", st({ a: 3, e: 0.3, areas: true }), s => ok(far(s) > 0.75, "e = 0.8: it races past the star and crawls far away — Kepler's 2nd law.", `${Math.round(far(s) * 1000) / 10}% of the year in the far half.`), { e: 0.8 }, { lock: ["a"], wrong: { e: 0.75 } }),
  t8: () => simQ(3, "Sun-like star. Make the period <b>8 years</b>.", st({ a: 2, e: 0.2 }), s => ok(s.M === 1 && near(per(s), 8, 0.05), "a = 4 AU: T = √(4³) = 8 years.", `T = ${fmt(r2(per(s)))} years.`), { a: 4 }, { lock: ["M"], wrong: { a: 3.5 } }),
  m2: () => simQ(3, "The star has <b>2 solar masses</b>. Make the period <b>1.0 year</b> (±0.05).", st({ M: 2, a: 1 }), s => ok(near(per(s), 1, 0.05), "a = 1.3 AU: √(1.3³ ÷ 2) = 1.05 years. A heavier star pulls harder, so planets orbit faster.", `T = ${fmt(r2(per(s)))} years.`), { a: 1.3 }, { lock: ["M"], wrong: { a: 1.2 } }),
  star: () => simQ(3, "The planet is at a = 2 AU. Choose the star so the period is <b>4 years</b>.", st({ a: 2, M: 2 }), s => ok(near(per(s), 4, 0.01), "M = 0.5: T = √(8 ÷ 0.5) = 4 years.", `T = ${fmt(r2(per(s)))} years.`), { M: 0.5 }, { lock: ["a", "e"], wrong: { M: 1 } }),
  eInd: () => simQ(3, "a = 2 AU, Sun-like star. Make the orbit <b>very stretched (e ≥ 0.5)</b> and check the period stays <b>2.83 years</b>.", st({ a: 2, e: 0.1 }), s => ok(s.e >= 0.5 && near(per(s), 2.83, 0.01), "T depends only on a (and M) — not on the shape.", s.e < 0.5 ? `e = ${fmt(s.e)} is not stretched enough.` : said(s)), { e: 0.6 }, { lock: ["a", "M"], wrong: { e: 0.3 } })
};
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#0d1b3e"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("kp-pick", diff, 2, () => {
    if (diff === 1) { const s = st({ a: 2, e: 0.6 }), box = { x: 240, y: 30, w: 380, h: 240 }, G = geo(s, box), want = choice(["fastest", "slowest"]);
      const ts = E.shuffle([0, 0.5, 0.25, 0.75]), names = { 0: "perihelion", 0.5: "aphelion", 0.25: "side", 0.75: "other side" };
      return { kind: "pick", title: "👆 Fast or slow?", prompt: `Click the point where the planet moves <b>${want}</b>.`, answer: ["k" + ts.indexOf(want === "fastest" ? 0 : 0.5)], names: Object.fromEntries(ts.map((t, i) => ["k" + i, "point " + "ABCD"[i] + " (" + names[t] + ")"])),
        visual: s2 => svgW(orbit(s, box).g + ts.map((t, i) => { const p = G.pos(t); return `<g class="pk" data-k="k${i}"><circle cx="${p[0]}" cy="${p[1]}" r="20" fill="#1e88e5" ${E.ring(s2["k" + i])}/>${T(p[0], p[1] + 6, "ABCD"[i], { s: 16, c: "#fff" })}</g>`; }).join("")),
        explain: "Closest to the star (perihelion) = fastest; farthest (aphelion) = slowest. The line to the star sweeps equal areas in equal times.", summary: "2nd law" }; }
    if (diff === 2) { const s = st({ a: 2, e: 0.6 }), box = { x: 240, y: 30, w: 380, h: 240 }, G = geo(s, box);
      const pts = E.shuffle([{ k: "f", x: G.sx, y: G.cy }, { k: "c", x: G.cx, y: G.cy }, { k: "m", x: G.cx, y: G.cy - G.b * G.k * 0.5 }, { k: "o", x: G.cx + s.a * G.k * 0.45, y: G.cy + G.b * G.k * 0.45 }]);
      return { kind: "pick", title: "👆 Where is the star?", prompt: "This is a planet's orbit. Click where the <b>star</b> must be.", answer: ["k" + pts.findIndex(p => p.k === "f")], names: Object.fromEntries(pts.map((p, i) => ["k" + i, "point " + "ABCD"[i]])),
        visual: s2 => svgW(orbit(s, box, { star: false }).g + `<circle cx="${G.pos(0.1)[0]}" cy="${G.pos(0.1)[1]}" r="8" fill="#90caf9"/>` + pts.map((p, i) => `<g class="pk" data-k="k${i}"><circle cx="${p.x}" cy="${p.y}" r="18" fill="#ffb300" opacity=".85" ${E.ring(s2["k" + i])}/>${T(p.x, p.y + 6, "ABCD"[i], { s: 15, c: "#1f2a44" })}</g>`).join("")),
        explain: "Kepler's 1st law: the orbit is an ellipse with the star at one focus — not at the centre.", summary: "1st law" }; }
    const as = E.shuffle([0.4, 1, 1.5, 2, 3, 4, 5.2, 9.5]).slice(0, 4), bad = Math.floor(Math.random() * 4);
    const Ts = as.map((a, i) => r2(Math.pow(a, 1.5) * (i === bad ? choice([1.5, 0.6]) : 1)));
    return { kind: "pick", title: "👆 Spot the impossible planet", prompt: "These planets all orbit a <b>Sun-like star</b>. Click the one whose data <b>break Kepler's 3rd law</b>.", answer: ["k" + bad], names: Object.fromEntries(as.map((a, i) => ["k" + i, "planet " + "ABCD"[i]])),
      visual: s2 => svgW(as.map((a, i) => { const x = 15 + i * 212; return `<g class="pk" data-k="k${i}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#122550" stroke="#2c3e70" stroke-width="2"/><circle cx="${x + 98}" cy="95" r="${14 + a * 3}" fill="#64b5f6"/>${T(x + 98, 45, "Planet " + "ABCD"[i], { s: 15, c: "#fff" })}${T(x + 98, 190, "a = " + a + " AU", { s: 15, c: "#bbdefb" })}${T(x + 98, 220, "T = " + fmt(Ts[i]) + " years", { s: 15, c: "#ffe082" })}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2["k" + i])}/></g>`; }).join("")),
      explain: "Check T² = a³: " + as.map((a, i) => "ABCD"[i] + " " + fmt(r2(Ts[i] * Ts[i])) + " vs " + fmt(r2(a * a * a))).join("; ") + ".", summary: "3rd law" };
  }),
  num: diff => E.diaT("kp-num", diff, 2, () => {
    if (diff === 1) { const a = choice([4, 9, 1.5, 2.5, 5.2]), ans = r2(Math.pow(a, 1.5));
      return { kind: "num", title: "🧮 Period from distance", prompt: `A planet orbits a Sun-like star with <b>a = ${a} AU</b>. Use T² = a³ (years, AU).`, visual: render(st({ a: Math.min(5, a), e: 0.2 })), fields: [{ label: "Period T", unit: "years", answer: ans, tol: Math.max(0.02, ans * 0.01) }], explain: `T = √(${a}³) = ${fmt(ans)} years.`, summary: "T² = a³" }; }
    if (diff === 2) { const c = choice([["an asteroid", 8], ["Mars", 1.88], ["Jupiter", 11.86], ["a comet", 27], ["Saturn", 29.46]]), ans = r2(Math.pow(c[1], 2 / 3));
      return { kind: "num", title: "🧮 Distance from period", prompt: `${c[0][0].toUpperCase() + c[0].slice(1)} takes <b>${c[1]} years</b> to orbit the Sun. Find a using a³ = T².`, visual: render(st({ a: Math.min(5, ans), e: 0.1 })), fields: [{ label: "Semi-major axis a", unit: "AU", answer: ans, tol: Math.max(0.02, ans * 0.01) }], explain: `a = ∛(${c[1]}²) = ${fmt(ans)} AU.`, summary: "a from T" }; }
    const c = choice([["Mercury", 0.31, 0.47, 59], ["Halley's Comet", 0.59, 35.1, 54.6], ["Mars", 1.38, 1.67, 26.5], ["Pluto", 29.7, 49.3, 6.1]]), ans = r2(c[3] * c[1] / c[2]);
    return { kind: "num", title: "🧮 Speed at aphelion", prompt: `${c[0]}: perihelion <b>${c[1]} AU</b> at <b>${c[3]} km/s</b>; aphelion <b>${c[2]} AU</b>. Equal areas in equal times means v_p × r_p = v_a × r_a.`, visual: render(st({ a: 2, e: 0.5 })), fields: [{ label: "Speed at aphelion", unit: "km/s", answer: ans, tol: Math.max(0.05, ans * 0.02) }], explain: `v_a = ${c[3]} × ${c[1]} ÷ ${c[2]} = ${fmt(ans)} km/s.`, summary: "2nd law calculation" };
  }),
  mcq: diff => E.diaT("kp-mcq", diff, 2, () => { const q = choice([
      { ask: "Kepler's 2nd law (equal areas in equal times) means a planet…", ok: "moves fastest when it is closest to the star", bad: ["moves at a constant speed", "moves fastest when farthest away", "stops at aphelion"], ex: "A short radius must sweep quickly to cover the same area." },
      { ask: "Where is the star in a planet's elliptical orbit?", ok: "At one focus of the ellipse", bad: ["At the centre", "On the orbit", "At both foci"], ex: "Kepler's 1st law." },
      { ask: "A planet 4 times farther from the Sun than Earth has a year that is…", ok: "8 Earth years long", bad: ["4 years", "16 years", "2 years"], ex: "T = √(4³) = √64 = 8." },
      { ask: "Why does a heavier star give shorter periods at the same distance?", ok: "Its stronger gravity makes planets move faster", bad: ["Its orbits are bigger", "It spins faster", "Light from it is brighter"], ex: "T² = a³ ÷ M." },
      { ask: "Which law did Newton later explain with his law of gravitation?", ok: "All three of Kepler's laws", bad: ["Only the 1st law", "None of them", "Only the 3rd law, and only for Earth"], ex: "An inverse-square force gives ellipses, equal areas and T² ∝ a³." },
      { ask: "Changing only the eccentricity (same a) changes…", ok: "the speeds and distances, but not the period", bad: ["the period only", "nothing at all", "the mass of the star"], ex: "T depends only on a and M." }]);
    return { kind: "mcq", title: "📘 Kepler's laws", prompt: "Think about ellipses, areas and periods.", visual: render(st({ a: 2, e: 0.5, areas: true, reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Kepler's laws" }; })
};
const LEVELS = {
  1: { intro: "Kepler's 1st law: planets move in ellipses with the star at one focus. Shape an orbit with a and e.", pool: () => [S(1, 1, C.circle), S(2, 1, C.per06), S(2, 1, C.aph3), S(3, 1, C.earth), D.pick(2), D.num(1), D.mcq(2)] },
  2: { intro: "Kepler's 2nd law: the line to the star sweeps equal areas in equal times — fast near, slow far.", pool: () => [S(1, 1, C.ratio3), S(2, 1, C.vp45), S(3, 1, C.va10), S(3, 1, C.far75), D.pick(1), D.num(3), D.mcq(3)] },
  3: { intro: "Kepler's 3rd law: T² = a³ ÷ M. Bigger orbits take much longer; heavier stars make them faster.", pool: () => [S(1, 1, C.t8), S(2, 1, C.m2), S(3, 1, C.star), S(3, 1, C.eInd), D.pick(3), D.num(2), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Change the size and shape of the orbit and the star's mass. Press ▶ to see where the planet is at equal time steps.",
  state: () => st(), controls: () => ctls(3), render, run, runLabel: "▶ Launch",
  goals: () => [{ txt: "Launch a circular orbit", test: (s, m) => m.c }, { txt: "Launch a very stretched orbit (e ≥ 0.6)", test: (s, m) => m.s }, { txt: "Launch an orbit with a period over 5 years", test: (s, m) => m.p }],
  track: (s, m, ran) => { if (!ran) return; if (s.e === 0) m.c = 1; if (s.e >= 0.6) m.s = 1; if (per(s) > 5) m.p = 1; },
  facts: () => "📘 Johannes <b>Kepler</b> found his laws (1609–1619) from Tycho Brahe's careful observations of <b>Mars</b> — decades before Newton explained why."
});
E.start({ labId: "kepler", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🪐", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🪐", "⭐", "☄️", "🌍"],
  exploreDemo: () => [{ set: { a: 1, e: 0 }, run: true }, { set: { a: 3, e: 0.6 }, run: true }] });
})();
