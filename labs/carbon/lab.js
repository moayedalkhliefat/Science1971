"use strict";
// ===== Carbon Cycle — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const P0 = 415, GT = 2.12, DEF = { none: 0, some: 1.5, heavy: 4 }, r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
const H = s => s.fossil + DEF[s.def];
const net = s => 0.5 * H(s) - s.plant - (s.dec ? 0 : 60);
const rate = s => net(s) / GT;
const ppmAt = (s, y) => Math.max(0, P0 + rate(s) * y);
const ppm = s => ppmAt(s, s.years);
const pH = p => 8.1 - 0.00075 * (p - P0);
const flows = s => ({ src: [["respiration (plants, animals)", 60, "#ef6c00"], ["decomposers", s.dec ? 60 : 0, "#8d6e63"], ["ocean releases", 90, "#0288d1"], ["burning fossil fuels", s.fossil, "#37474f"], ["deforestation", DEF[s.def], "#c62828"]],
  snk: [["photosynthesis", 120 + 0.25 * H(s), "#2e7d32"], ["ocean dissolves", 90 + 0.25 * H(s), "#0277bd"], ["new forests", s.plant, "#558b2f"]] });
function arr(x, y1, y2, w, col, val) { const up = y2 < y1, hd = up ? `M${x - 7 - w / 2},${y2 + 10} L${x},${y2} L${x + 7 + w / 2},${y2 + 10}` : `M${x - 7 - w / 2},${y2 - 10} L${x},${y2} L${x + 7 + w / 2},${y2 - 10}`;
  return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${col}" stroke-width="${w}"/><path d="${hd}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>` + T(x + 8 + w / 2, (y1 + y2) / 2 + 4, fmt(r1(val)), { s: 10, c: col, a: "start" }); }
const wd = v => Math.max(1.5, Math.min(9, v / 14));
function scene(s) {
  let g = `<rect x="30" y="30" width="510" height="44" rx="8" fill="#e3f2fd"/>` + T(285, 57, "ATMOSPHERE · CO₂ " + P0 + " ppm today", { s: 12, c: "#1565c0" });
  g += `<rect x="30" y="206" width="330" height="22" fill="#a1887f"/><rect x="30" y="228" width="330" height="20" fill="#3e2723"/>` + T(195, 242, "fossil fuels: coal, oil, gas", { s: 10, c: "#fff" });
  g += `<rect x="380" y="150" width="160" height="98" rx="8" fill="#4fc3f7"/>` + T(460, 225, "🌊 ocean", { s: 13, c: "#01579b" });
  g += `<rect x="96" y="160" width="10" height="46" fill="#6d4c41"/><circle cx="101" cy="146" r="30" fill="#43a047"/>` + T(62, 196, "plants", { s: 10, c: "#2e7d32" });
  if (DEF[s.def] > 0) g += `<text x="140" y="${200}" font-size="${s.def === "heavy" ? 26 : 18}" text-anchor="middle">🔥</text><text x="160" y="200" font-size="16" text-anchor="middle">🪵</text>`;
  for (let i = 0; i < s.plant; i++) g += `<text x="${170 + i * 16}" y="174" font-size="18" text-anchor="middle">🌲</text>`;
  g += `<text x="212" y="204" font-size="24" text-anchor="middle">🐄</text><text x="262" y="206" font-size="16" text-anchor="middle">${s.dec ? "🍄" : "🍂"}</text>` + T(262, 221, s.dec ? "decomposers" : "no decomposers", { s: 9, c: "#fff" });
  g += `<rect x="300" y="160" width="46" height="46" fill="#90a4ae"/><rect x="330" y="128" width="10" height="34" fill="#78909c"/>` + T(323, 188, "power", { s: 9, c: "#263238" }) + T(323, 199, "station", { s: 9, c: "#263238" });
  g += arr(60, 78, 116, wd(120 + 0.25 * H(s)), "#2e7d32", 120 + 0.25 * H(s)) + arr(118, 116, 78, wd(60), "#ef6c00", 60);
  if (DEF[s.def] > 0) g += arr(148, 178, 78, wd(DEF[s.def] * 6), "#c62828", DEF[s.def]);
  if (s.plant > 0) g += arr(186, 78, 150, wd(s.plant * 6), "#558b2f", s.plant);
  if (s.dec) g += arr(275, 192, 78, wd(60), "#8d6e63", 60);
  if (s.fossil > 0) g += arr(335, 124, 78, wd(s.fossil * 6), "#37474f", s.fossil);
  g += arr(420, 78, 146, wd(90 + 0.25 * H(s)), "#0277bd", 90 + 0.25 * H(s)) + arr(490, 146, 78, wd(90), "#0288d1", 90);
  return g;
}
function graph(s, show) { const x0 = 80, x1 = 525, y0 = 405, y1 = 282, Y = s.years, pe = ppm(s);
  const lo = Math.min(300, Math.floor(Math.min(P0, pe) / 50) * 50), hi = Math.max(500, Math.ceil(Math.max(P0, pe) / 50) * 50), X = t => x0 + t / Y * (x1 - x0), Yp = p => y0 - (p - lo) / (hi - lo) * (y0 - y1);
  let g = `<rect x="${x0}" y="${y1}" width="${x1 - x0}" height="${y0 - y1}" fill="#fafafa" stroke="#cfd8dc"/>` + T(300, 274, "CO₂ in the air over the next " + Y + " years (ppm)", { s: 11, c: "#37474f" });
  [lo, (lo + hi) / 2, hi].forEach(v => g += T(x0 - 6, Yp(v) + 4, v, { s: 10, c: "#90a4ae", a: "end" }));
  [0, Y / 2, Y].forEach(t => g += T(X(t), y0 + 14, t + " y", { s: 10, c: "#90a4ae" }));
  g += `<line x1="${x0}" y1="${Yp(P0)}" x2="${x1}" y2="${Yp(P0)}" stroke="#90a4ae" stroke-dasharray="4 4"/>`;
  if (show) { let d = ""; for (let k = 0; k <= Y * 12; k++) { const t = k / 12, p = Math.max(0, ppmAt(s, t) + 3 * Math.sin(2 * Math.PI * t)); d += (d ? " L" : "M") + `${X(t).toFixed(1)},${Yp(p).toFixed(1)}`; }
    g += `<path d="${d}" fill="none" stroke="#e53935" stroke-width="1.6"/>` + T(x1 - 4, Math.max(y1 + 12, Math.min(y0 - 6, Yp(pe) - 8)), fmt(Math.round(pe)) + " ppm", { s: 11, c: "#c62828", a: "end" });
    if (pe <= 0) g += T(300, 340, "CO₂ runs out → plants starve!", { s: 13, c: "#c62828" }); }
  else g += T(300, 350, "press ▶ to run " + Y + " years", { s: 12, c: "#90a4ae" });
  return g;
}
function render(s) {
  const show = s.reveal, f = flows(s);
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>` + scene(s) + graph(s, show);
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 28, "CARBON BUDGET (GtC per year)", { s: 12, c: "#37474f" })}`;
  let y = 50; g += T(18, y, "INTO the air", { s: 11, c: "#546e7a", a: "start" }); y += 17;
  f.src.forEach(([n, v, c]) => { g += `<rect x="18" y="${y - 9}" width="9" height="9" fill="${c}"/>` + T(32, y, n, { s: 11, c: "#37474f", a: "start" }) + T(258, y, "+" + fmt(r1(v)), { s: 11, c: "#37474f", a: "end" }); y += 16; });
  y += 4; g += T(18, y, "OUT of the air", { s: 11, c: "#546e7a", a: "start" }); y += 17;
  f.snk.forEach(([n, v, c]) => { g += `<rect x="18" y="${y - 9}" width="9" height="9" fill="${c}"/>` + T(32, y, n, { s: 11, c: "#37474f", a: "start" }) + T(258, y, "−" + fmt(r1(v)), { s: 11, c: "#37474f", a: "end" }); y += 16; });
  g += `<line x1="18" y1="${y - 6}" x2="258" y2="${y - 6}" stroke="#90a4ae"/>`; y += 12;
  g += T(18, y, "net into the air", { s: 12, c: "#37474f", a: "start" }) + T(258, y, (net(s) > 0 ? "+" : "") + fmt(r2(net(s))), { s: 12, c: net(s) > 0 ? "#c62828" : "#2e7d32", a: "end" });
  y += 22;
  if (show) { g += T(137, y, (rate(s) > 0 ? "+" : "") + fmt(r2(rate(s))) + " ppm per year", { s: 15, c: rate(s) > 0 ? "#c62828" : rate(s) < 0 ? "#2e7d32" : "#37474f" }); y += 22;
    g += T(137, y, "after " + s.years + " years: " + fmt(Math.round(ppm(s))) + " ppm", { s: 12, c: "#37474f" }); y += 18;
    g += T(137, y, "ocean pH: " + (ppm(s) > 0 ? pH(ppm(s)).toFixed(2) : "—") + " (today 8.10)", { s: 12, c: "#0277bd" }); }
  else g += T(137, y + 14, "?", { s: 26, c: "#90a4ae" });
  g += T(137, 388, "1 ppm of CO₂ = 2.12 GtC · ocean + land absorb", { s: 9.5, c: "#78909c" }) + T(137, 401, "about half of human emissions", { s: 9.5, c: "#78909c" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "fossil", type: "range", label: "Burning fossil fuels", min: 0, max: 15, step: 0.5, nudge: 0.5, unit: "GtC/yr", lock: lk("fossil") },
  { id: "def", type: "choice", label: "Deforestation", options: [{ v: "none", label: "none" }, { v: "some", label: "some" }, { v: "heavy", label: "heavy" }], lock: lk("def") },
  { id: "plant", type: "choice", label: "New forests", options: [0, 1, 2, 3].map(v => ({ v, label: v ? v + " GtC/yr" : "none" })), lock: lk("plant") },
  { id: "dec", type: "toggle", label: "Decomposers working", hide: () => lv >= 2, lock: lk("dec") },
  { id: "years", type: "range", label: "Years ahead", min: 10, max: 100, step: 10, nudge: 10, unit: "years", hide: () => lv < 3, lock: lk("years") }]; };
const st = (lv, o) => Object.assign({ lv, fossil: 10, def: "some", plant: 0, dec: true, years: 50 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => Math.abs(a - b) <= t;
const said = s => `CO₂ changes by ${fmt(r2(rate(s)))} ppm per year → ${fmt(Math.round(ppm(s)))} ppm after ${s.years} years.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🌳 Carbon challenge", prompt: "Set the human activities, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Respiration, decomposition and burning add CO₂; photosynthesis and the ocean remove it. Naturally they balance. Oceans and land soak up about half of what humans add, so net into the air = ½ × (fossil + deforestation) − new forests. 1 ppm = 2.12 GtC." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("cc-sim", diff, uses, mk);
const all = ["fossil", "def", "plant", "dec", "years"], but = (...k) => all.filter(x => !k.includes(x));
const CH = {
  flat: () => simQ(1, "Stop the CO₂ in the air from <b>rising</b> (no new forests allowed).", st(1, { def: "none" }), s => ok(rate(s) <= 0, "With no burning, the natural cycle is balanced: what goes in comes out.", said(s)), { fossil: 0 }, { lock: but("fossil"), wrong: { fossil: 0.5 } }),
  dec: () => simQ(1, "Thought experiment: make the CO₂ in the air <b>fall</b> without changing any human activity.", st(1, { fossil: 0, def: "none" }), s => ok(rate(s) < 0, "Without decomposers, carbon stays locked in dead leaves and bodies, while plants keep removing CO₂ — soon there would be none left!", said(s)), { dec: false }, { lock: but("dec"), wrong: { dec: true } }),
  fast: () => simQ(1, "Make the CO₂ rise as <b>fast</b> as possible.", st(1, { fossil: 5, def: "none" }), s => ok(s.fossil === 15 && s.def === "heavy", "Maximum burning plus heavy deforestation: both add carbon to the air.", said(s)), { fossil: 15, def: "heavy" }, { lock: but("fossil", "def"), wrong: { def: "some" } }),
  offset: () => simQ(1, "Fossil fuels are burned at 3 GtC per year. Plant enough <b>new forest</b> to stop the CO₂ rising.", st(1, { fossil: 3, def: "none" }), s => ok(rate(s) <= 0, "Half of the 3 GtC stays in the air (1.5 GtC); 2 GtC of new forest more than removes it.", said(s)), { plant: 2 }, { lock: but("plant"), wrong: { plant: 1 } }),
  r2: () => simQ(2, "Make the CO₂ rise by <b>2.0 ppm per year</b> (±0.1), like the last decade.", st(2, { fossil: 4, def: "none" }), s => ok(near(rate(s), 2, 0.1), "½ × 8.5 = 4.25 GtC → 4.25 ÷ 2.12 = 2.0 ppm per year.", said(s)), { fossil: 8.5 }, { lock: but("fossil"), wrong: { fossil: 8 } }),
  defh: () => simQ(2, "Fossil fuels: 8 GtC per year. Choose the deforestation that makes CO₂ rise by about <b>2.8 ppm per year</b> (±0.1).", st(2, { fossil: 8, def: "none" }), s => ok(near(rate(s), 2.8, 0.1), "Heavy: ½ × (8 + 4) = 6 GtC → 2.83 ppm per year.", said(s)), { def: "heavy" }, { lock: but("def"), wrong: { def: "some" } }),
  p500: () => simQ(2, "Choose the fossil fuel burning so the air reaches <b>500 ppm</b> (±5) in 50 years.", st(2, { fossil: 3, def: "none" }), s => ok(near(ppm(s), 500, 5), "+85 ppm in 50 years = 1.7 ppm per year → about 7 GtC of fossil fuel per year.", said(s)), { fossil: 7 }, { lock: but("fossil"), wrong: { fossil: 6.5 } }),
  b2: () => simQ(2, "Fossil fuels 10 GtC/yr and heavy deforestation. Plant forests so CO₂ rises by <b>less than 2 ppm per year</b>.", st(2, { fossil: 10, def: "heavy" }), s => ok(rate(s) < 2, "½ × 14 − 3 = 4 GtC → 1.9 ppm per year.", said(s)), { plant: 3 }, { lock: but("plant"), wrong: { plant: 2 } }),
  u450: () => simQ(3, "With some deforestation, choose the fossil fuel burning that keeps CO₂ <b>below 450 ppm</b> after 50 years — as much burning as possible.", st(3, { fossil: 10 }), s => ok(ppm(s) < 450 && ppmAt(Object.assign({}, s, { fossil: s.fossil + 0.5 }), 50) >= 450, "1 GtC/yr: ½ × 2.5 ÷ 2.12 × 50 = 29.5 ppm → 444.5 ppm. 1.5 GtC/yr would reach 450.4.", said(s)), { fossil: 1 }, { lock: but("fossil"), wrong: { fossil: 1.5 } }),
  ph8: () => simQ(3, "Fossil fuels 10 GtC/yr. Find the <b>first</b> decade when the ocean pH falls to <b>8.00 or lower</b>.", st(3, { def: "none", years: 10 }), s => ok(pH(ppm(s)) <= 8 && pH(ppmAt(s, s.years - 10)) > 8, "After 60 years: 556 ppm → pH 7.99. More CO₂ dissolves → more carbonic acid.", `pH ${pH(ppm(s)).toFixed(3)} after ${s.years} years.`), { years: 60 }, { lock: but("years"), wrong: { years: 70 } }),
  dbl: () => simQ(3, "Fossil fuels 12 GtC/yr and heavy deforestation. Find the first decade when CO₂ reaches <b>560 ppm</b> — double the pre-industrial 280 ppm.", st(3, { fossil: 12, def: "heavy", years: 10 }), s => ok(ppm(s) >= 560 && ppmAt(s, s.years - 10) < 560, "3.77 ppm per year → 560 ppm after about 38 years, so in the 40-year run.", said(s)), { years: 40 }, { lock: but("years"), wrong: { years: 30 } }),
  fall: () => simQ(3, "Fossil fuels 4 GtC/yr, no deforestation. Plant forests so that in 80 years CO₂ has <b>fallen by at least 20 ppm</b>.", st(3, { fossil: 4, def: "none", years: 80 }), s => ok(ppm(s) <= P0 - 20, "½ × 4 − 3 = −1 GtC per year → −0.47 ppm per year → −38 ppm in 80 years.", said(s)), { plant: 3 }, { lock: but("plant"), wrong: { plant: 2 } })
};
const PROC = { photo: ["photosynthesis", "☀️🌳", "out", "Plants take in CO₂ to make glucose"], resp: ["respiration", "🐄💨", "in", "Animals and plants release CO₂"], comb: ["combustion", "🏭🔥", "in", "Burning fuels releases CO₂"], dec: ["decomposition", "🍄🍂", "in", "Decomposers respire as they break down dead matter"], ocean: ["dissolving in the ocean", "🌊⬇", "out", "CO₂ dissolves in sea water"], fossil: ["fossilisation", "🪨⏳", "out", "Dead matter buried for millions of years"] };
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const pcard = (x, k) => `<text x="${x + 98}" y="140" font-size="52" text-anchor="middle">${PROC[k][1]}</text>` + T(x + 98, 200, PROC[k][0], { s: 14, c: "#37474f" });
const D = {
  pick: diff => E.diaT("cc-pick", diff, 2, () => {
    if (diff < 3) { let ks; for (let t = 0; t < 80; t++) { ks = E.shuffle(Object.keys(PROC)).slice(0, 4); const n = ks.filter(k => PROC[k][2] === "out").length; if (diff === 1 ? n === 1 : n >= 1 && n <= 3) break; }
      const want = diff === 1 ? "out" : "in";
      return { kind: "pick", many: diff === 2, title: diff === 1 ? "👆 Carbon sink" : "👆 Carbon sources", prompt: diff === 1 ? "Click the process that <b>removes</b> carbon from the air." : "Click <b>every</b> process that <b>adds</b> CO₂ to the air.", answer: ks.map((k, i) => PROC[k][2] === want ? "k" + i : null).filter(Boolean), names: Object.fromEntries(ks.map((k, i) => ["k" + i, PROC[k][0]])),
        visual: s2 => svgW(ks.map((k, i) => card(15 + i * 212, pcard(15 + i * 212, k), "k" + i, s2)).join("")), explain: ks.map(k => PROC[k][0] + ": " + PROC[k][3]).join(". ") + ".", summary: "Processes in the carbon cycle" }; }
    let cs; for (let t = 0; t < 100; t++) { cs = [0, 1, 2, 3].map(() => st(2, { fossil: choice([2, 4, 6, 8]), def: choice(["none", "some", "heavy"]), plant: choice([0, 1, 2, 3]) })); const n = cs.filter(c => rate(c) <= 0).length; if (n >= 1 && n <= 3 && cs.every(c => Math.abs(net(c)) >= 0.25 || net(c) === 0)) break; }
    return { kind: "pick", many: true, title: "👆 Net zero", prompt: "Oceans and land absorb half of human emissions. Click <b>every</b> country plan where the CO₂ in the air <b>stops rising</b>.", answer: cs.map((c, i) => rate(c) <= 0 ? "k" + i : null).filter(Boolean), names: Object.fromEntries(cs.map((c, i) => ["k" + i, "plan " + "ABCD"[i]])),
      visual: s2 => svgW(cs.map((c, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 50, "plan " + "ABCD"[i], { s: 18, c: "#37474f" }) + T(x + 98, 100, "🏭 fossil fuels: " + c.fossil, { s: 13, c: "#37474f" }) + T(x + 98, 135, "🔥 deforestation: " + DEF[c.def], { s: 13, c: "#c62828" }) + T(x + 98, 170, "🌲 new forests: −" + c.plant, { s: 13, c: "#2e7d32" }) + T(x + 98, 230, "(GtC per year)", { s: 11, c: "#78909c" }), "k" + i, s2); }).join("")),
      explain: cs.map((c, i) => "ABCD"[i] + ": ½ × " + H(c) + " − " + c.plant + " = " + fmt(net(c))).join("; ") + ".", summary: "Net zero" };
  }),
  num: diff => E.diaT("cc-num", diff, 2, () => {
    if (diff === 1) { const p = choice([400, 410, 420, 430]), ans = r1(p * GT);
      return { kind: "num", title: "🧮 Carbon in the air", prompt: `The air contains <b>${p} ppm</b> of CO₂. 1 ppm = 2.12 GtC. How much carbon is in the atmosphere?`, visual: render(st(1, { reveal: true })), fields: [{ label: "Carbon", unit: "GtC", answer: ans, tol: 0.5 }], explain: `${p} × 2.12 = ${fmt(ans)} GtC.`, summary: "ppm to GtC" }; }
    if (diff === 2) { const f = choice([6, 8, 10, 12]), ans = r2(0.5 * f / GT);
      return { kind: "num", title: "🧮 Yearly rise", prompt: `Humans emit <b>${f} GtC</b> per year. Half stays in the air. By how many ppm does CO₂ rise each year? (1 ppm = 2.12 GtC)`, visual: render(st(2, { fossil: f, def: "none", reveal: true })), fields: [{ label: "Rise", unit: "ppm/yr", answer: ans, tol: 0.02 }], explain: `½ × ${f} = ${f / 2} GtC ÷ 2.12 = ${fmt(ans)} ppm per year.`, summary: "Airborne fraction" }; }
    const r = choice([1.5, 2, 2.5]), tgt = choice([450, 475, 500]), ans = r1((tgt - P0) / r);
    return { kind: "num", title: "🧮 Years to a target", prompt: `CO₂ is ${P0} ppm and rising by <b>${r} ppm per year</b>. How many years until it reaches <b>${tgt} ppm</b>?`, visual: render(st(3, { reveal: true })), fields: [{ label: "Time", unit: "years", answer: ans, tol: 0.2 }], explain: `(${tgt} − ${P0}) ÷ ${r} = ${fmt(ans)} years.`, summary: "Carbon budget" };
  }),
  mcq: diff => E.diaT("cc-mcq", diff, 2, () => { const q = choice([
      { ask: "Why does CO₂ at Mauna Loa fall every Northern Hemisphere summer?", ok: "Plants photosynthesise more in summer and take in CO₂", bad: ["Oceans boil off CO₂ in summer", "People burn less fuel in summer only", "Decomposers stop working in summer"], ex: "The yearly 'breathing' of the biosphere makes the wiggle in the Keeling curve." },
      { ask: "Why do decomposers matter in the carbon cycle?", ok: "They return carbon from dead matter to the air as CO₂", bad: ["They photosynthesise", "They make fossil fuels quickly", "They absorb CO₂ from the ocean"], ex: "Without them carbon would stay locked in dead bodies." },
      { ask: "Burning fossil fuels upsets the cycle because…", ok: "it releases carbon that was locked away for millions of years", bad: ["fossil fuels contain no carbon", "it removes oxygen only", "plants cannot photosynthesise at night"], ex: "This carbon was not part of the fast cycle any more." },
      { ask: "More CO₂ dissolving in the ocean makes sea water…", ok: "more acidic (lower pH), harming shells and coral", bad: ["more alkaline", "saltier", "warmer only"], ex: "CO₂ + H₂O ⇌ H₂CO₃ (carbonic acid)." },
      { ask: "Deforestation adds CO₂ to the air because…", ok: "trees are burned or rot, and fewer trees are left to photosynthesise", bad: ["trees produce CO₂ in photosynthesis", "wood contains no carbon", "soil absorbs more CO₂ afterwards"], ex: "It adds a source and removes a sink." },
      { ask: "How does carbon end up as limestone and fossil fuels?", ok: "Dead organisms and shells are buried and compressed over millions of years", bad: ["Plants make coal in one season", "CO₂ freezes into rock", "Volcanoes make oil"], ex: "This slow part of the cycle stores most of Earth's carbon." }]);
    return { kind: "mcq", title: "📘 Carbon cycle ideas", prompt: "Think about carbon sources and sinks.", visual: render(st(Math.min(3, diff), { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Carbon cycle" }; })
};
const LEVELS = {
  1: { intro: "Carbon moves between the air, living things, the soil, fossil fuels and the ocean. Upset the balance and see what happens.", pool: () => [S(1, 1, CH.flat), S(2, 1, CH.dec), S(2, 1, CH.fast), S(3, 1, CH.offset), D.pick(1), D.pick(2), D.mcq(1)] },
  2: { intro: "Measure the rise in ppm per year. About half of what humans emit stays in the air.", pool: () => [S(1, 1, CH.r2), S(2, 1, CH.defh), S(3, 1, CH.p500), S(3, 1, CH.b2), D.num(1), D.num(2), D.mcq(2)] },
  3: { intro: "Plan the future: carbon budgets, ocean acidification and net zero.", pool: () => [S(1, 1, CH.fall), S(2, 1, CH.u450), S(3, 1, CH.ph8), S(3, 1, CH.dbl), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Change fossil fuel burning, deforestation, new forests and decomposers. Press ▶ to run 50 years and watch the CO₂.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Run 50 years",
  goals: () => [{ txt: "Make CO₂ rise", test: (s, m) => m.r }, { txt: "Keep CO₂ steady", test: (s, m) => m.f }, { txt: "Make CO₂ fall", test: (s, m) => m.d }],
  track: (s, m, ran) => { if (!ran) return; if (rate(s) > 0) m.r = 1; if (rate(s) === 0) m.f = 1; if (rate(s) < 0) m.d = 1; },
  facts: () => "📘 Charles David <b>Keeling</b> began measuring CO₂ on Mauna Loa, Hawaii, in 1958. It was 315 ppm then — today it is over 420 ppm."
});
E.start({ labId: "carbon", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🌳", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🌳", "🌍", "🍃", "✨"],
  exploreDemo: () => [{ set: { fossil: 10 }, run: true }, { set: { fossil: 0, def: "none" }, run: true }, { set: { plant: 2 }, run: true }] });
})();
