"use strict";
// ===== Flower Parts & Pollination — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const IDEAL = { insect: { petals: "big", nectar: true, scent: true, parts: "in", pollen: "sticky" }, wind: { petals: "small", nectar: false, scent: false, parts: "out", pollen: "light" } };
const FEAT = ["petals", "nectar", "scent", "parts", "pollen"], SUCC = [5, 15, 30, 50, 75, 95];
const match = s => FEAT.filter(k => s[k] === IDEAL[s.target][k]).length, succ = s => SUCC[match(s)];
const PLANT = { pea: { n: "pea", ov: 8, self: true, ic: "🫛" }, apple: { n: "apple", ov: 10, self: false, ic: "🍎" }, tomato: { n: "tomato", ov: 80, self: true, ic: "🍅" } };
const SRCP = { own: "its own flowers", cross: "another plant, same species", other: "a different species" };
const compat = s => s.src !== "other" && !(s.src === "own" && !PLANT[s.plant].self);
const tubes = s => compat(s) ? Math.floor(0.8 * s.grains) : 0, seeds = s => Math.min(PLANT[s.plant].ov, tubes(s));
const fS = s => s.suc === 0 ? 0 : Math.exp(-Math.pow((s.suc - 15) / 9, 2)), fT = s => s.temp < 5 ? 0 : s.temp <= 30 ? (s.temp - 5) / 25 : s.temp <= 40 ? 1 - (s.temp - 30) / 10 : 0;
const rate = s => 8 * fS(s) * fT(s), len = s => rate(s) * s.time;
const r1 = x => Math.round(x * 10) / 10;
function flower(s, show) { const big = s.petals === "big", out = s.parts === "out", cx = 220, cy = 210; let g = "";
  const pc = big ? "#f06292" : "#aed581";
  for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * Math.PI / 180, R = big ? 70 : 34; g += `<ellipse cx="${cx + R * 0.75 * Math.cos(a)}" cy="${cy + R * 0.75 * Math.sin(a)}" rx="${big ? 46 : 18}" ry="${big ? 28 : 10}" transform="rotate(${i * 72} ${cx + R * 0.75 * Math.cos(a)} ${cy + R * 0.75 * Math.sin(a)})" fill="${pc}" stroke="${big ? "#c2185b" : "#689f38"}" stroke-width="2"/>`; }
  g += `<circle cx="${cx}" cy="${cy}" r="20" fill="${big ? "#ffeb3b" : "#c5e1a5"}"/>`;
  if (s.nectar) g += `<path d="M${cx - 6},${cy + 4} q6,-14 12,0 a6,6 0 0 1 -12,0z" fill="#4fc3f7"/>`;
  if (s.scent) for (let i = 0; i < 3; i++) g += `<path d="M${cx - 30 + i * 30},${cy - 90} q8,-10 0,-20 q-8,-10 0,-20" fill="none" stroke="#ba68c8" stroke-width="2.5"/>`;
  const L = out ? 95 : 32; [-40, -15, 15, 40].forEach(d => { const a = (d - 90) * Math.PI / 180, ex = cx + L * Math.sin(-a + Math.PI / 2) * 0 + L * Math.cos(a) * (out ? 1.1 : 1), ey = cy + L * Math.sin(a) * (out ? -0.2 : 1);
    g += `<line x1="${cx}" y1="${cy}" x2="${ex}" y2="${out ? cy + 70 + Math.abs(d) * 0.6 : ey}" stroke="#795548" stroke-width="2"/><ellipse cx="${ex}" cy="${out ? cy + 74 + Math.abs(d) * 0.6 : ey}" rx="7" ry="4" fill="#ff8f00"/>`; });
  if (out) g += `<path d="M${cx},${cy} L${cx},${cy - 80}" stroke="#689f38" stroke-width="3"/>` + [-1, 0, 1].map(k => `<path d="M${cx},${cy - 80 + k * 8} l${-22},${-10} M${cx},${cy - 80 + k * 8} l22,-10" stroke="#9ccc65" stroke-width="2"/>`).join("");
  else g += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 24}" stroke="#689f38" stroke-width="3"/><circle cx="${cx}" cy="${cy - 27}" r="5" fill="#cddc39" stroke="#827717"/>`;
  const pg = s.pollen === "light" ? 14 : 5; for (let i = 0; i < pg; i++) g += `<circle cx="${380 + (i * 37) % 120}" cy="${110 + Math.floor(i * 37 / 120) * 26 + (i % 3) * 5}" r="${s.pollen === "light" ? 3 : 6}" fill="${s.pollen === "light" ? "#fff59d" : "#ffb300"}" stroke="#f57f17"/>`;
  g += T(440, 92, s.pollen === "light" ? "lots of small, light pollen" : "fewer large, sticky pollen", { s: 10, c: "#5d4037" });
  g += `<text x="440" y="270" font-size="46" text-anchor="middle">${s.target === "insect" ? "🐝" : "🌬️"}</text>` + T(440, 300, s.target === "insect" ? "pollinated by insects" : "pollinated by wind", { s: 12, c: "#37474f" });
  if (show) { const p = succ(s); g += `<rect x="60" y="360" width="450" height="22" rx="11" fill="#eceff1"/><rect x="60" y="360" width="${4.5 * p}" height="22" rx="11" fill="${p >= 90 ? "#43a047" : p >= 50 ? "#ffb300" : "#e53935"}"/>` + T(285, 405, "pollination success: " + p + "% of flowers", { s: 14, c: "#37474f" }); }
  return g; }
function tubesView(s, show) { let g = `<circle cx="160" cy="210" r="130" fill="#f1f8e9" stroke="#689f38" stroke-width="4"/>` + T(160, 64, "microscope view", { s: 11, c: "#558b2f" });
  const Lpx = Math.min(1, len(s) / 1000) * 150; for (let i = 0; i < 6; i++) { const x = 80 + (i % 3) * 70, y = 140 + Math.floor(i / 3) * 80, burst = show && s.suc === 0;
    g += `<circle cx="${x}" cy="${y}" r="${burst ? 12 : 10}" fill="${burst ? "none" : "#ffca28"}" stroke="#f57f17" stroke-width="2" ${burst ? 'stroke-dasharray="3 3"' : ""}/>`;
    if (show && !burst && Lpx > 0) g += `<path d="M${x + 8},${y + 4} q${Lpx * 0.3},${20} ${Math.min(Lpx * 0.6, 110 - (i % 3) * 30)},${Lpx * 0.25}" fill="none" stroke="#8d6e63" stroke-width="2.5"/>`; }
  g += `<line x1="330" y1="330" x2="480" y2="330" stroke="#37474f" stroke-width="3"/>` + T(405, 350, "scale: 1 mm = 1000 µm", { s: 10, c: "#546e7a" });
  g += T(405, 110, "sucrose " + s.suc + "%", { s: 14, c: "#6a1b9a" }) + T(405, 135, "temperature " + s.temp + " °C", { s: 14, c: "#c62828" }) + T(405, 160, "time " + s.time + " min", { s: 14, c: "#1565c0" });
  if (show) g += T(405, 215, s.suc === 0 ? "pollen grains BURST" : "tube length " + fmt(Math.round(len(s))) + " µm", { s: 15, c: s.suc === 0 ? "#c62828" : "#2e7d32" }) + T(405, 240, s.suc === 0 ? "(water rushed in by osmosis)" : "growth " + fmt(r1(rate(s))) + " µm per minute", { s: 11, c: "#546e7a" });
  return g; }
function fert(s, show) { const P = PLANT[s.plant]; let g = `<path d="M180,70 L180,210" stroke="#8bc34a" stroke-width="18"/><ellipse cx="180" cy="62" rx="26" ry="12" fill="#cddc39" stroke="#827717" stroke-width="2"/><ellipse cx="180" cy="300" rx="120" ry="95" fill="#dcedc8" stroke="#689f38" stroke-width="3"/>`;
  for (let i = 0; i < Math.min(s.grains, 60); i++) g += `<circle cx="${160 + (i * 13) % 44}" cy="${48 + Math.floor(i / 4) % 4 * 6}" r="3" fill="#ffb300"/>`;
  g += T(180, 40, s.grains + " pollen grains", { s: 11, c: "#5d4037" }) + T(260, 66, "stigma", { s: 10, c: "#827717", a: "start" }) + T(200, 140, "style", { s: 10, c: "#558b2f", a: "start" }) + T(320, 380, "ovary", { s: 10, c: "#558b2f", a: "start" });
  const ov = P.ov, cols = ov > 20 ? 10 : 4, rows = Math.ceil(ov / cols), sd = seeds(s);
  for (let i = 0; i < ov; i++) { const c = i % cols, r = Math.floor(i / cols), x = 180 + (c - (cols - 1) / 2) * (ov > 20 ? 19 : 40), y = 300 + (r - (rows - 1) / 2) * (ov > 20 ? 18 : 40); g += `<circle cx="${x}" cy="${y}" r="${ov > 20 ? 6 : 12}" fill="${show && i < sd ? "#43a047" : "#fff"}" stroke="#558b2f" stroke-width="1.5"/>`; }
  if (show) for (let i = 0; i < Math.min(tubes(s), 8); i++) g += `<path d="M${168 + i * 3},72 L${168 + i * 3},210" stroke="#8d6e63" stroke-width="1.2"/>`;
  g += `<text x="430" y="120" font-size="44" text-anchor="middle">${P.ic}</text>` + T(430, 155, P.n + ": " + P.ov + " ovules", { s: 13, c: "#37474f" }) + T(430, 180, "pollen from " + SRCP[s.src], { s: 11, c: "#546e7a" });
  if (show) g += T(430, 230, seeds(s) + " seed" + (seeds(s) === 1 ? "" : "s"), { s: 22, c: seeds(s) ? "#2e7d32" : "#c62828" }) + T(430, 256, "green = fertilised ovule", { s: 10, c: "#546e7a" });
  return g; }
function render(s) {
  const show = s.reveal, lv = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += lv >= 3 ? fert(s, show) : lv === 2 ? tubesView(s, show) : flower(s, show);
  if (!show) g += T(285, 412, "press ▶ to test", { s: 13, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "RESULT", { s: 13, c: "#37474f" })}`;
  if (show) { let y = 62; const Ln = (t, o) => { g += T(137, y, t, o); y += o.gap || 22; };
    if (lv === 1) { Ln(succ(s) + "% pollinated", { s: 22, c: succ(s) >= 90 ? "#2e7d32" : "#c62828", gap: 30 }); Ln(match(s) + " of 5 features suit " + (s.target === "insect" ? "insects" : "wind"), { s: 12, c: "#37474f", gap: 26 });
      FEAT.forEach(k => { const m = s[k] === IDEAL[s.target][k]; Ln((m ? "✔ " : "✘ ") + k + ": " + (typeof s[k] === "boolean" ? (s[k] ? "yes" : "no") : s[k]), { s: 11, c: m ? "#2e7d32" : "#c62828", gap: 18 }); });
      if (s.target === "wind" && (s.nectar || s.scent || s.petals === "big")) Ln("wasted energy on attracting insects!", { s: 11, c: "#e65100" }); }
    else if (lv === 2) { Ln(s.suc === 0 ? "pollen burst" : fmt(Math.round(len(s))) + " µm", { s: 22, c: s.suc === 0 ? "#c62828" : "#2e7d32", gap: 30 }); Ln("rate: " + fmt(r1(rate(s))) + " µm/min", { s: 12, c: "#37474f" }); Ln(s.suc > 20 ? "high sucrose: water leaves by osmosis" : s.suc === 15 ? "sucrose: ideal" : "", { s: 11, c: "#6a1b9a" }); Ln(s.temp > 30 ? "above 30 °C enzymes start to denature" : "", { s: 11, c: "#c62828" }); }
    else { Ln("pollen tubes: " + tubes(s), { s: 13, c: "#37474f" }); Ln("seeds: " + seeds(s) + " of " + PLANT[s.plant].ov, { s: 16, c: "#2e7d32" }); Ln(compat(s) ? "pollen accepted" : s.src === "other" ? "rejected: wrong species" : "rejected: self-incompatible", { s: 12, c: compat(s) ? "#2e7d32" : "#c62828" }); Ln(seeds(s) ? "the ovary will grow into a fruit" : "no fruit forms", { s: 11, c: "#546e7a" }); } }
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 300, "pollination: pollen → stigma", { s: 11, c: "#37474f" }) + T(137, 318, "a pollen tube grows to an ovule", { s: 11, c: "#37474f" }) + T(137, 344, "double fertilisation: one male", { s: 10, c: "#546e7a" }) + T(137, 360, "nucleus + egg → embryo (2n), one +", { s: 10, c: "#546e7a" }) + T(137, 376, "2 polar nuclei → endosperm (3n)", { s: 10, c: "#546e7a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const L = k => lock && lock.includes(k); return lv === 1 ? [
  { id: "target", type: "choice", label: "Pollinator", options: [{ v: "insect", label: "🐝 insects" }, { v: "wind", label: "🌬️ wind" }], hide: () => L("target") },
  { id: "petals", type: "choice", label: "Petals", options: [{ v: "big", label: "big, bright" }, { v: "small", label: "small, green" }], hide: () => L("petals") },
  { id: "parts", type: "choice", label: "Anthers & stigma", options: [{ v: "in", label: "inside the flower" }, { v: "out", label: "hanging outside" }], hide: () => L("parts") },
  { id: "pollen", type: "choice", label: "Pollen", options: [{ v: "sticky", label: "sticky, spiky" }, { v: "light", label: "light, smooth" }], hide: () => L("pollen") },
  { id: "nectar", type: "toggle", label: "Nectar", hide: () => L("nectar") },
  { id: "scent", type: "toggle", label: "Scent", hide: () => L("scent") }] : lv === 2 ? [
  { id: "suc", type: "range", label: "Sucrose", min: 0, max: 30, step: 5, nudge: 5, unit: "%", hide: () => L("suc") },
  { id: "temp", type: "range", label: "Temperature", min: 10, max: 40, step: 5, nudge: 5, unit: "°C", hide: () => L("temp") },
  { id: "time", type: "range", label: "Time", min: 0, max: 180, step: 10, nudge: 10, unit: "min", hide: () => L("time") }] : [
  { id: "plant", type: "choice", label: "Plant", options: Object.keys(PLANT).map(v => ({ v, label: PLANT[v].ic + " " + v })), hide: () => L("plant") },
  { id: "src", type: "choice", label: "Pollen from", options: Object.keys(SRCP).map(v => ({ v, label: SRCP[v] })), hide: () => L("src") },
  { id: "grains", type: "range", label: "Pollen grains landing", min: 0, max: 100, step: 1, nudge: 1, unit: "", hide: () => L("grains") }]; };
const INS = IDEAL.insect, WND = IDEAL.wind;
const st = (lv, o) => Object.assign({ lv, target: "insect", petals: "big", nectar: true, scent: true, parts: "in", pollen: "sticky", suc: 10, temp: 25, time: 60, plant: "pea", src: "own", grains: 20 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🌸 Flower challenge", prompt: "Set up the flower or experiment, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Insect flowers: big bright petals, nectar, scent, parts inside, sticky pollen. Wind flowers: small petals, no nectar or scent, anthers and feathery stigmas hanging outside, lots of light pollen. Pollen tubes grow best in about 15% sucrose at about 30 °C. Each ovule needs its own pollen tube." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("fl-sim", diff, uses, mk);
const said1 = s => `${succ(s)}% pollinated (${match(s)} of 5 features suit ${s.target === "insect" ? "insects" : "wind"}).`;
const said2 = s => s.suc === 0 ? "The pollen burst." : `Tubes grew ${fmt(Math.round(len(s)))} µm.`;
const said3 = s => `${seeds(s)} seeds.`;
const CH = {
  ins: () => simQ(1, "Design a flower that is <b>at least 90%</b> pollinated by <b>bees</b>.", st(1, Object.assign({}, WND)), s => ok(succ(s) >= 90, "Every feature attracts insects or helps pollen stick to them.", said1(s)), Object.assign({}, INS), { lock: ["target"], wrong: { scent: false } }),
  wnd: () => simQ(1, "Design a grass flower that is <b>at least 90%</b> pollinated by the <b>wind</b>.", st(1, { target: "wind" }), s => ok(succ(s) >= 90, "Exposed anthers release clouds of light pollen; feathery stigmas catch it.", said1(s)), Object.assign({}, WND), { lock: ["target"], wrong: { pollen: "sticky" } }),
  fix: () => simQ(1, "This bee flower has <b>one</b> feature that suits the wind instead. Fix it.", st(1, { parts: "out" }), s => ok(succ(s) >= 90, "Anthers inside brush pollen onto the bee as it reaches the nectar.", said1(s)), { parts: "in" }, { lock: ["target", "petals", "pollen", "nectar", "scent"], wrong: { parts: "out" } }),
  waste: () => simQ(1, "This wind flower wastes energy attracting insects. Remove <b>everything</b> it does not need.", st(1, Object.assign({ target: "wind" }, WND, { petals: "big", nectar: true, scent: true })), s => ok(succ(s) >= 90, "No big petals, nectar or scent: the wind does not need them.", said1(s)), { petals: "small", nectar: false, scent: false }, { lock: ["target", "parts", "pollen"], wrong: { scent: true } }),
  suc: () => simQ(2, "At 25 °C for 60 minutes, find the sucrose concentration that grows the <b>longest</b> pollen tubes.", st(2, { suc: 0 }), s => ok(s.suc === 15, "15%: the same water potential as the stigma — no water gained or lost.", said2(s)), { suc: 15 }, { lock: ["temp", "time"], wrong: { suc: 20 } }),
  t400: () => simQ(2, "In 15% sucrose, choose the temperature that grows tubes of <b>at least 400 µm</b> in 60 minutes.", st(2, { suc: 15, temp: 15 }), s => ok(len(s) >= 400, "30 °C: enzymes work fastest — 8 µm per minute.", said2(s)), { temp: 30 }, { lock: ["suc", "time"], wrong: { temp: 25 } }),
  burst: () => simQ(2, "Show what happens to pollen in <b>pure water</b>.", st(2, { suc: 15 }), s => ok(s.suc === 0, "Water enters by osmosis until the grains burst — the stigma's sugary fluid prevents this.", said2(s)), { suc: 0 }, { lock: ["temp", "time"], wrong: { suc: 5 } }),
  mm: () => simQ(2, "The ovule is 1 mm (1000 µm) down the style. In the best conditions, find the <b>first</b> time when the tubes reach it.", st(2, { suc: 15, temp: 30, time: 60 }), s => ok(len(s) >= 1000 && len(Object.assign({}, s, { time: s.time - 10 })) < 1000, "8 µm/min → 1000 ÷ 8 = 125 min, so 130 min is the first reading.", len(s) >= 1000 ? "Reached — but could it be earlier?" : said2(s)), { time: 130 }, { lock: ["suc", "temp"], wrong: { time: 120 } }),
  pea: () => simQ(3, "Pea flowers pollinate themselves. Fill the pod — <b>all 8 ovules</b> — with the <b>fewest</b> pollen grains (80% grow tubes).", st(3, { grains: 2 }), s => ok(seeds(s) === 8 && seeds(Object.assign({}, s, { grains: s.grains - 1 })) < 8, "10 grains → 8 tubes → 8 seeds. Each ovule needs its own tube.", seeds(s) === 8 ? "Full — but fewer grains would do." : said3(s)), { grains: 10 }, { lock: ["plant", "src"], wrong: { grains: 9 } }),
  apple: () => simQ(3, "Apple trees reject their <b>own</b> pollen. Get the apple flower to make seeds.", st(3, { plant: "apple" }), s => ok(seeds(s) > 0, "Cross-pollination from another apple tree: self-incompatibility forces genetic variety.", said3(s)), { src: "cross" }, { lock: ["plant", "grains"], wrong: { src: "own" } }),
  sp: () => simQ(3, "50 grains land on a pea stigma, but <b>no seeds</b> form. Choose the pollen source that explains this.", st(3, { grains: 50 }), s => ok(seeds(s) === 0 && s.src === "other", "Pollen from another species is not recognised — its tubes don't grow.", said3(s)), { src: "other" }, { lock: ["plant", "grains"], wrong: { src: "cross" } }),
  tom: () => simQ(3, "Get a tomato with <b>at least 40 seeds</b>, using the <b>fewest</b> pollen grains.", st(3, { plant: "tomato", grains: 10 }), s => ok(seeds(s) >= 40 && seeds(Object.assign({}, s, { grains: s.grains - 1 })) < 40, "50 grains × 80% = 40 tubes → 40 seeds.", seeds(s) >= 40 ? "Enough — but fewer grains would do." : said3(s)), { grains: 50 }, { lock: ["plant", "src"], wrong: { grains: 45 } })
};
const PARTS = { stigma: [430, 74], style: [430, 140], ovary: [462, 236], ovule: [430, 245], anther: [358, 98], filament: [377, 150], petal: [505, 160], sepal: [500, 235] };
const LBL = { stigma: [430, 62], style: [440, 120], ovary: [470, 232], ovule: [430, 238], anther: [358, 88], filament: [368, 160], petal: [535, 140], sepal: [505, 222] };
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
function section() { return `<path d="M430,290 V270" stroke="#689f38" stroke-width="8"/><path d="M380,225 Q430,290 480,225" fill="#c5e1a5" stroke="#689f38" stroke-width="2"/><path d="M380,225 L350,240 M480,225 L510,240" stroke="#7cb342" stroke-width="6"/><path d="M400,225 Q330,170 345,120 Q400,170 410,222z M460,225 Q530,170 515,120 Q460,170 450,222z" fill="#f48fb1" stroke="#c2185b" stroke-width="2"/>` +
  `<ellipse cx="430" cy="240" rx="34" ry="30" fill="#dcedc8" stroke="#558b2f" stroke-width="2.5"/><circle cx="430" cy="245" r="8" fill="#fff" stroke="#558b2f" stroke-width="2"/><path d="M430,210 V80" stroke="#8bc34a" stroke-width="7"/><ellipse cx="430" cy="74" rx="16" ry="7" fill="#cddc39" stroke="#827717" stroke-width="2"/>` +
  `<path d="M405,222 L360,105 M455,222 L500,105" stroke="#a1887f" stroke-width="3"/><ellipse cx="358" cy="98" rx="10" ry="6" fill="#ff8f00"/><ellipse cx="502" cy="98" rx="10" ry="6" fill="#ff8f00"/>`; }
const WINDF = [["🪶", "feathery stigma outside", 1], ["💨", "huge amounts of light pollen", 1], ["🌾", "small green petals", 1], ["🎐", "anthers hanging out", 1], ["🍯", "nectar", 0], ["🌺", "big bright petals", 0], ["👃", "strong scent", 0], ["🍯", "sticky, spiky pollen", 0]];
const D = {
  pick: diff => E.diaT("fl-pick", diff, 2, () => {
    if (diff === 1) { const ks = E.shuffle(Object.keys(PARTS)).slice(0, 4), ask = choice(ks);
      return { kind: "pick", title: "👆 Parts of a flower", prompt: `Click the label that points to the <b>${ask}</b>.`, answer: ["k" + ks.indexOf(ask)], names: Object.fromEntries(ks.map((k, i) => ["k" + i, "label " + "ABCD"[i]])),
        visual: s2 => svgW(section() + ks.map((k, i) => { const [px, py] = PARTS[k], lx = i < 2 ? 160 : 700, ly = 70 + (i % 2) * 140; return `<line x1="${lx + (i < 2 ? 30 : -30)}" y1="${ly}" x2="${px}" y2="${py}" stroke="#37474f" stroke-width="1.5"/><g class="pk" data-k="k${i}"><circle cx="${lx}" cy="${ly}" r="28" fill="#fff" stroke="#37474f" stroke-width="2"/>${T(lx, ly + 7, "ABCD"[i], { s: 20, c: "#37474f" })}<circle cx="${lx}" cy="${ly}" r="28" fill="none" ${E.ring(s2["k" + i])}/></g>`; }).join("")), explain: "Stamen = anther + filament (male). Carpel = stigma + style + ovary containing ovules (female).", summary: "Flower structure" }; }
    if (diff === 2) { let ks; for (let t = 0; t < 60; t++) { ks = E.shuffle(WINDF).slice(0, 4); const n = ks.filter(k => k[2]).length; if (n >= 1 && n <= 3) break; }
      return { kind: "pick", many: true, title: "👆 Wind pollination", prompt: "Click <b>every</b> feature of a <b>wind-pollinated</b> flower.", answer: ks.map((k, i) => k[2] ? "k" + i : null).filter(Boolean), names: Object.fromEntries(ks.map((k, i) => ["k" + i, k[1]])),
        visual: s2 => svgW(ks.map((k, i) => { const x = 15 + i * 212; return card(x, `<text x="${x + 98}" y="140" font-size="56" text-anchor="middle">${k[0]}</text>` + T(x + 98, 205, k[1], { s: 12.5, c: "#37474f" }), "k" + i, s2); }).join("")), explain: "Wind flowers don't attract animals; they release and catch as much pollen as possible.", summary: "Adaptations" }; }
    const opts = E.shuffle([["ovule", "🥚"], ["ovary", "🫙"], ["petal", "🌸"], ["anther", "🟠"]]), ask = choice(["seed", "fruit"]), ans = ask === "seed" ? "ovule" : "ovary";
    return { kind: "pick", title: "👆 After fertilisation", prompt: `After fertilisation, which part develops into the <b>${ask}</b>?`, answer: ["k" + opts.findIndex(o => o[0] === ans)], names: Object.fromEntries(opts.map((o, i) => ["k" + i, o[0]])),
      visual: s2 => svgW(opts.map((o, i) => { const x = 15 + i * 212; return card(x, `<text x="${x + 98}" y="140" font-size="56" text-anchor="middle">${o[1]}</text>` + T(x + 98, 210, o[0], { s: 15, c: "#37474f" }), "k" + i, s2); }).join("")), explain: "Each fertilised ovule becomes a seed; the ovary wall becomes the fruit. Petals and anthers wither.", summary: "Seeds and fruits" };
  }),
  num: diff => E.diaT("fl-num", diff, 2, () => {
    if (diff === 1) { const n = choice([5, 10, 20, 40]), ov = choice([6, 12, 30]), g2 = choice([0.5, 0.8]), ans = Math.min(ov, Math.floor(n * g2));
      return { kind: "num", title: "🧮 How many seeds?", prompt: `<b>${n}</b> pollen grains land on a stigma and <b>${g2 * 100}%</b> grow tubes. The ovary has <b>${ov}</b> ovules. How many seeds can form?`, visual: render(st(3, { reveal: true })), fields: [{ label: "Seeds", unit: "", answer: ans, tol: 0 }], explain: `${n} × ${g2} = ${Math.floor(n * g2)} tubes; ${ov} ovules → ${ans} seeds (each needs one tube).`, summary: "One tube per ovule" }; }
    if (diff === 2) { const Lm = choice([300, 450, 600]), t = choice([30, 50, 60]), ans = r1(Lm / t);
      return { kind: "num", title: "🧮 Growth rate", prompt: `A pollen tube grew <b>${Lm} µm</b> in <b>${t} minutes</b>. What was its mean growth rate?`, visual: render(st(2, { suc: 15, temp: 25, reveal: true })), fields: [{ label: "Rate", unit: "µm/min", answer: ans, tol: 0.1 }], explain: `${Lm} ÷ ${t} = ${fmt(ans)} µm per minute.`, summary: "Rate = length ÷ time" }; }
    const sp = choice([["maize", 20], ["pea", 14], ["tomato", 24], ["wheat", 42]]), ask = choice(["endosperm", "embryo"]), ans = ask === "endosperm" ? sp[1] / 2 * 3 : sp[1];
    return { kind: "num", title: "🧮 Double fertilisation", prompt: `In ${sp[0]}, body cells have <b>2n = ${sp[1]}</b> chromosomes. How many chromosomes are in each cell of the <b>${ask}</b>?`, visual: render(st(3, { reveal: true })), fields: [{ label: "Chromosomes", unit: "", answer: ans, tol: 0 }], explain: ask === "endosperm" ? `Endosperm = male nucleus (n) + 2 polar nuclei (2n) = 3n = 3 × ${sp[1] / 2} = ${ans}.` : `Embryo = male nucleus (n) + egg (n) = 2n = ${ans}.`, summary: "Ploidy of seed tissues" };
  }),
  mcq: diff => E.diaT("fl-mcq", diff, 2, () => { const q = choice([
      { ask: "What is the difference between pollination and fertilisation?", ok: "Pollination moves pollen to a stigma; fertilisation is the fusion of nuclei", bad: ["They are the same thing", "Fertilisation happens first", "Pollination happens inside the ovule"], ex: "The pollen tube links the two." },
      { ask: "Why does cross-pollination benefit a species?", ok: "It increases genetic variation", bad: ["It needs fewer pollen grains", "It makes identical offspring", "It stops insects visiting"], ex: "Variation helps populations survive change." },
      { ask: "Why do wind-pollinated plants make huge amounts of pollen?", ok: "Most of it is lost — very little lands on the right stigma", bad: ["Wind pollen is heavy", "Insects eat most of it", "It is used as food by the plant"], ex: "Wind pollination is random." },
      { ask: "What does the pollen tube carry to the ovule?", ok: "The male nuclei (gametes)", bad: ["Water and sugar", "The whole pollen grain", "Chlorophyll"], ex: "Two male nuclei: one fertilises the egg, one the polar nuclei." },
      { ask: "Why is the endosperm important to the seed?", ok: "It stores food for the growing embryo", bad: ["It becomes the fruit", "It makes pollen", "It attracts insects"], ex: "E.g. the starchy part of a maize or wheat grain." },
      { ask: "Why are bees important to farmers?", ok: "Many crops need insect pollination to make fruits and seeds", bad: ["Bees fertilise the soil", "Bees kill weeds", "Bees make crops grow taller"], ex: "About a third of food crops depend on animal pollinators." }]);
    return { kind: "mcq", title: "📘 Flower ideas", prompt: "Think about pollen, tubes and seeds.", visual: render(st(Math.min(3, diff), { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Plant reproduction" }; })
};
const LEVELS = {
  1: { intro: "Design flowers for their pollinator: insects or the wind.", pool: () => [S(1, 1, CH.ins), S(2, 1, CH.wnd), S(2, 1, CH.fix), S(3, 1, CH.waste), D.pick(1), D.num(1), D.mcq(1)] },
  2: { intro: "Grow pollen tubes on agar: sucrose concentration, temperature and time.", pool: () => [S(1, 1, CH.burst), S(2, 1, CH.suc), S(3, 1, CH.t400), S(3, 1, CH.mm), D.pick(2), D.num(2), D.mcq(2)] },
  3: { intro: "From pollen to seeds: one tube per ovule, self-incompatibility and double fertilisation.", pool: () => [S(1, 1, CH.apple), S(2, 1, CH.sp), S(3, 1, CH.pea), S(3, 1, CH.tom), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose the pollinator and design the flower. Press ▶ to see how many flowers are pollinated.",
  state: () => st(1, Object.assign({}, WND)), controls: () => ctls(1), render, run, runLabel: "▶ Pollinate",
  goals: () => [{ txt: "Make a bee flower at least 90% pollinated", test: (s, m) => m.i }, { txt: "Make a wind flower at least 90% pollinated", test: (s, m) => m.w }, { txt: "Design a flower below 30%", test: (s, m) => m.b }],
  track: (s, m, ran) => { if (!ran) return; if (succ(s) >= 90 && s.target === "insect") m.i = 1; if (succ(s) >= 90 && s.target === "wind") m.w = 1; if (succ(s) < 30) m.b = 1; },
  facts: () => "📘 Bees see <b>ultraviolet</b>: many flowers have UV 'nectar guides' on their petals that we cannot see."
});
E.start({ labId: "flower", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🌸", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🌸", "🐝", "🌼", "✨"],
  exploreDemo: () => [{ set: { target: "insect" }, run: true }, { set: Object.assign({}, INS), run: true }, { set: Object.assign({ target: "wind" }, WND), run: true }] });
})();
