"use strict";
// ===== Quadrat Sampling & Biodiversity — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const hsh = (x, y, k) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const SP = ["daisy", "dandelion", "buttercup", "clover", "poppy", "orchid"];
const COL = { daisy: ["#ffffff", "#9e9e9e"], dandelion: ["#fdd835", "#f9a825"], buttercup: ["#ff8f00", "#e65100"], clover: ["#ec407a", "#ad1457"], poppy: ["#e53935", "#b71c1c"], orchid: ["#7e57c2", "#4527a0"] };
const PL = { daisy: "daisies", dandelion: "dandelions", buttercup: "buttercups", clover: "clover plants", poppy: "poppies", orchid: "orchids" };
const HAB = { field: "school field", lawn: "mown lawn", meadow: "wildflower meadow" };
function cell(hab, x, y, k) { const r = hsh(x, y, k + 1), sp = SP[k];
  if (hab === "field") { if (sp === "daisy") return 1 + Math.floor(r * 4); if (sp === "dandelion") return y <= 1 ? 5 + Math.floor(r * 4) : (r < 0.25 ? 1 : 0);
    if (sp === "buttercup") return Math.max(0, Math.floor(x * 0.9 + r * 2) - 2); if (sp === "clover") return hsh(Math.floor(x / 3), Math.floor(y / 3), 9) < 0.35 ? 3 + Math.floor(r * 5) : 0; if (sp === "poppy") return 0; return (x === 7 && y === 8) || (x === 2 && y === 6) ? 1 : 0; }
  if (hab === "lawn") { if (sp === "daisy") return 6 + Math.floor(r * 6); if (sp === "clover") return r < 0.2 ? 2 : 0; if (sp === "dandelion") return r < 0.1 ? 1 : 0; return 0; }
  if (sp === "orchid") return r < 0.12 ? 1 : 0; return 1 + Math.floor(r * 3); }
const GRID = {}; const grid = hab => GRID[hab] || (GRID[hab] = Array.from({ length: 100 }, (_, i) => SP.map((_, k) => cell(hab, i % 10, Math.floor(i / 10), k))));
const PERM = (() => { let a = Array.from({ length: 100 }, (_, i) => i), s = 988; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; for (let i = 99; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const cells = s => s.method === "random" ? PERM.slice(0, s.n) : s.method === "path" ? Array.from({ length: Math.min(20, s.n) }, (_, i) => (i % 2) * 10 + Math.floor(i / 2)) : (() => { const n = Math.min(10, s.n); return n === 1 ? [50] : Array.from({ length: n }, (_, i) => 50 + Math.round(i * 9 / (n - 1))); })();
const K = s => SP.indexOf(s.sp);
const truth = s => grid(s.hab).reduce((a, c) => a + c[K(s)], 0);
const counts = s => cells(s).map(i => grid(s.hab)[i][K(s)]);
const est = s => { const c = counts(s); return c.reduce((a, b) => a + b, 0) / c.length * 100; };
const err = s => truth(s) ? Math.abs(est(s) - truth(s)) / truth(s) : (est(s) ? 1 : 0);
const tot = s => SP.map((_, k) => cells(s).reduce((a, i) => a + grid(s.hab)[i][k], 0));
const simpson = s => { const t = tot(s), N = t.reduce((a, b) => a + b, 0); return N < 2 ? 0 : 1 - t.reduce((a, n) => a + n * (n - 1), 0) / (N * (N - 1)); };
const rich = s => tot(s).filter(v => v > 0).length;
const r1 = x => Math.round(x * 10) / 10, r3 = x => Math.round(x * 1000) / 1000;
const MTH = { random: "random", transect: "transect", path: "by eye, near the path" };
const X0 = 64, Y0 = 72, CS = 33;
function field(s, show) { const G = grid(s.hab);
  let g = `<rect x="${X0}" y="${Y0 - 16}" width="${CS * 10}" height="14" fill="#d7ccc8"/>` + T(X0 + CS * 5, Y0 - 5, "footpath", { s: 9, c: "#5d4037" });
  g += `<rect x="${X0 - 14}" y="${Y0}" width="12" height="${CS * 10}" fill="#2e7d32"/><rect x="${X0 + CS * 10 + 2}" y="${Y0}" width="12" height="${CS * 10}" fill="#4fc3f7"/>`;
  g += T(X0 + 10, Y0 + CS * 10 + 16, "🌳 dry hedge", { s: 10, c: "#2e7d32", a: "start" }) + T(X0 + CS * 10, Y0 + CS * 10 + 16, "wet ditch 💧", { s: 10, c: "#0277bd", a: "end" });
  g += `<rect x="${X0}" y="${Y0}" width="${CS * 10}" height="${CS * 10}" fill="${s.hab === "lawn" ? "#81c784" : "#a5d6a7"}"/>`;
  for (let i = 1; i < 10; i++) g += `<line x1="${X0 + i * CS}" y1="${Y0}" x2="${X0 + i * CS}" y2="${Y0 + CS * 10}" stroke="#81c784" stroke-width=".7"/><line x1="${X0}" y1="${Y0 + i * CS}" x2="${X0 + CS * 10}" y2="${Y0 + i * CS}" stroke="#81c784" stroke-width=".7"/>`;
  G.forEach((c, i) => { const x = i % 10, y = Math.floor(i / 10); c.forEach((n, k) => { for (let j = 0; j < Math.min(n, 6); j++) { const px = X0 + x * CS + 4 + hsh(x * 10 + j, y, k + 20) * (CS - 8), py = Y0 + y * CS + 4 + hsh(y * 10 + j, x, k + 40) * (CS - 8); g += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${SP[k] === "orchid" ? 3.6 : 2.5}" fill="${COL[SP[k]][0]}" stroke="${COL[SP[k]][1]}" stroke-width=".7"/>`; } }); });
  if (show) { if (s.method === "transect") g += `<line x1="${X0}" y1="${Y0 + 5.5 * CS}" x2="${X0 + CS * 10}" y2="${Y0 + 5.5 * CS}" stroke="#ff6f00" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    cells(s).forEach(i => g += `<rect x="${X0 + (i % 10) * CS + 1}" y="${Y0 + Math.floor(i / 10) * CS + 1}" width="${CS - 2}" height="${CS - 2}" fill="none" stroke="#ff6f00" stroke-width="3"/>`); }
  let y = Y0 + 10; g += T(430, y, "KEY", { s: 11, c: "#37474f", a: "start" }); y += 20;
  SP.forEach(k => { g += `<circle cx="436" cy="${y - 4}" r="5" fill="${COL[k][0]}" stroke="${COL[k][1]}"/>` + T(446, y, k, { s: 11, c: k === s.sp ? "#e65100" : "#37474f", a: "start" }); y += 18; });
  g += T(430, y + 14, "1 square = 1 m²", { s: 10, c: "#546e7a", a: "start" }) + T(430, y + 30, "field = 100 m²", { s: 10, c: "#546e7a", a: "start" }) + `<rect x="430" y="${y + 42}" width="14" height="14" fill="none" stroke="#ff6f00" stroke-width="3"/>` + T(450, y + 54, "quadrat", { s: 10, c: "#e65100", a: "start" });
  return g; }
function render(s) {
  const show = s.reveal, L = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += T(285, 42, HAB[s.hab] + " · counting " + PL[s.sp] + " · " + Math.min(s.n, s.method === "transect" ? 10 : s.method === "path" ? 20 : 30) + " quadrats (" + MTH[s.method] + ")", { s: 12, c: "#37474f" }) + field(s, show);
  if (!show) g += T(240, Y0 + CS * 5, "press ▶ to place the quadrats", { s: 13, c: "#263238" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "SAMPLE RESULTS", { s: 13, c: "#37474f" })}`;
  if (show) { const c = counts(s), sum = c.reduce((a, b) => a + b, 0);
    g += T(137, 56, "counts: " + c.slice(0, 10).join(", ") + (c.length > 10 ? ", …" : ""), { s: 11, c: "#37474f" }) + T(137, 76, "total " + sum + " in " + c.length + " quadrats · mean " + fmt(r1(sum / c.length)), { s: 11, c: "#37474f" });
    if (s.method === "transect") { g += T(137, 100, "transect: hedge → ditch", { s: 12, c: "#e65100" }); const mx = Math.max(1, ...c), bw = 220 / c.length;
      c.forEach((v, i) => g += `<rect x="${27 + i * bw}" y="${200 - v / mx * 80}" width="${bw - 4}" height="${v / mx * 80}" fill="${COL[s.sp][0]}" stroke="${COL[s.sp][1]}"/>` + T(27 + i * bw + bw / 2 - 2, 214, v, { s: 9, c: "#546e7a" }));
      g += T(137, 232, "dry hedge  →  wet ditch", { s: 10, c: "#78909c" }); }
    else { g += T(137, 108, "estimate ≈ " + fmt(Math.round(est(s))) + " " + PL[s.sp], { s: 15, c: "#1565c0" }) + T(137, 132, "true number: " + truth(s), { s: 12, c: "#37474f" });
      g += T(137, 154, "error: " + fmt(r1(err(s) * 100)) + " %", { s: 13, c: err(s) <= 0.1 ? "#2e7d32" : err(s) <= 0.25 ? "#ef6c00" : "#c62828" });
      if (s.method === "path") g += T(137, 176, "biased: not a fair sample of the field", { s: 11, c: "#c62828" }); }
    if (L >= 3) g += T(137, 262, "Simpson's index D = " + r3(simpson(s)).toFixed(3), { s: 14, c: "#6a1b9a" }) + T(137, 282, "species found in sample: " + rich(s), { s: 12, c: "#6a1b9a" }); }
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 330, "estimate = mean per quadrat × area", { s: 11, c: "#37474f" }) + T(137, 350, "more quadrats → more reliable", { s: 11, c: "#546e7a" }) + T(137, 376, "D = 1 − Σn(n − 1) ÷ N(N − 1)", { s: 12, c: "#6a1b9a" }) + T(137, 394, "D near 1 = high biodiversity", { s: 10, c: "#78909c" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "hab", type: "choice", label: "Habitat", options: Object.keys(HAB).map(v => ({ v, label: HAB[v] })), hide: () => lv < 3, lock: lk("hab") },
  { id: "sp", type: "select", label: "Species to count", options: SP.filter(k => lv >= 3 || k !== "poppy").map(v => ({ v, label: v })), lock: lk("sp") },
  { id: "method", type: "choice", label: "Placing the quadrats", options: Object.keys(MTH).map(v => ({ v, label: MTH[v] })), lock: lk("method") },
  { id: "n", type: "range", label: "Number of quadrats", min: 1, max: 30, step: 1, nudge: 1, unit: "", lock: lk("n") }]; };
const st = (lv, o) => Object.assign({ lv, hab: "field", sp: "daisy", method: "random", n: 5 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => s.method === "transect" ? "That was a transect, not a population estimate." : `Estimate ${fmt(Math.round(est(s)))}, true ${truth(s)} (error ${fmt(r1(err(s) * 100))}%).`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🌼 Quadrat challenge", prompt: "Plan your sample, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Random quadrats give a fair (unbiased) sample; more quadrats give a more reliable estimate, especially for clumped species. Estimate = mean per quadrat × field area. A transect shows how a species changes across a gradient. Simpson's index D: closer to 1 = more diverse." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("qd-sim", diff, uses, mk);
const all = ["hab", "sp", "method", "n"], but = (...k) => all.filter(x => !k.includes(x));
const within = (s, p) => s.method === "random" && err(s) <= p;
const CH = {
  d20: () => simQ(1, "Use random quadrats to estimate the number of <b>daisies</b> to within <b>20%</b>.", st(1, { n: 1 }), s => ok(within(s, 0.2), "Daisies are spread evenly, so 10 random quadrats give a close estimate.", said(s)), { n: 10 }, { lock: but("n"), wrong: { n: 1 } }),
  bias: () => simQ(1, "Show why quadrats must be placed at <b>random</b>: get a dandelion estimate at least <b>double</b> the true number.", st(1, { sp: "dandelion", n: 10 }), s => ok(est(s) >= 2 * truth(s), "Dandelions grow by the trampled path. Choosing spots there gives a biased, far-too-high estimate.", said(s)), { method: "path" }, { lock: but("method"), wrong: { method: "random" } }),
  tran: () => simQ(1, "Find out how <b>buttercups</b> change from the dry hedge to the wet ditch.", st(1, { sp: "buttercup", n: 10 }), s => ok(s.method === "transect", "A transect samples along a line across the gradient: buttercups increase towards the wet ditch.", "Random quadrats can't show the change across the field."), { method: "transect" }, { lock: but("method"), wrong: { method: "random" } }),
  clov: () => simQ(1, "Estimate the number of <b>clover</b> plants to within <b>25%</b> using random quadrats.", st(1, { sp: "clover", n: 2 }), s => ok(within(s, 0.25), "Clover grows in patches — you need several quadrats to hit them fairly.", said(s)), { n: 7 }, { lock: but("n"), wrong: { n: 4 } }),
  d5: () => simQ(2, "Estimate the <b>daisies</b> to within <b>5%</b>.", st(2, { n: 3 }), s => ok(within(s, 0.05), "10 quadrats: estimate 280, true 274 (2% error).", said(s)), { n: 10 }, { lock: but("n"), wrong: { n: 9 } }),
  dand: () => simQ(2, "Dandelions are <b>clumped</b> by the path. Estimate them to within <b>10%</b> using random quadrats.", st(2, { sp: "dandelion", n: 4 }), s => ok(within(s, 0.1), "A clumped species needs many more quadrats than an evenly spread one.", said(s)), { n: 14 }, { lock: but("n"), wrong: { n: 12 } }),
  orch: () => simQ(2, "Only two rare <b>orchids</b> grow here. Find one with random quadrats — using the <b>fewest</b> quadrats possible.", st(2, { sp: "orchid", n: 5 }), s => { const f = q => counts(q).some(v => v > 0); return ok(s.method === "random" && f(s) && !f(Object.assign({}, s, { n: s.n - 1 })), "The 13th quadrat finds an orchid. Rare species are easily missed by small samples.", f(s) ? "You found one — but could you have done it with fewer?" : "No orchid in your sample yet."); }, { n: 13 }, { lock: but("n"), wrong: { n: 12 } }),
  butt: () => simQ(2, "Estimate the <b>buttercups</b> to within <b>10%</b> using random quadrats.", st(2, { sp: "buttercup", n: 1 }), s => ok(within(s, 0.1), "9 quadrats: within 1% of the true 276.", said(s)), { n: 9 }, { lock: but("n"), wrong: { n: 8 } }),
  best: () => simQ(3, "Use 10 random quadrats in each habitat. Find the habitat with the <b>highest biodiversity</b>.", st(3, { n: 10 }), s => ok(s.hab === "meadow", "Meadow: D = 0.82 — six species in similar numbers.", `${HAB[s.hab]}: D = ${r3(simpson(s)).toFixed(3)}.`), { hab: "meadow" }, { lock: but("hab"), wrong: { hab: "field" } }),
  low: () => simQ(3, "Find the habitat with <b>very low</b> biodiversity: Simpson's D <b>below 0.2</b>.", st(3, { hab: "meadow", n: 10 }), s => ok(simpson(s) < 0.2, "Mowing lets daisies dominate: D = 0.08.", `${HAB[s.hab]}: D = ${r3(simpson(s)).toFixed(3)}.`), { hab: "lawn" }, { lock: but("hab"), wrong: { hab: "field" } }),
  rich: () => simQ(3, "In the meadow, find <b>all 6 species</b> using the <b>fewest</b> random quadrats.", st(3, { hab: "meadow", n: 1 }), s => ok(rich(s) === 6 && rich(Object.assign({}, s, { n: s.n - 1 })) < 6, "3 quadrats already contain all six species, including an orchid.", rich(s) === 6 ? "All found — but could you use fewer?" : `Only ${rich(s)} species found.`), { n: 3 }, { lock: but("n"), wrong: { n: 2 } }),
  pop: () => simQ(3, "Estimate the <b>poppies</b> in the meadow to within <b>10%</b>.", st(3, { hab: "meadow", sp: "poppy", n: 1 }), s => ok(within(s, 0.1), "14 quadrats: estimate 186, true 189.", said(s)), { n: 14 }, { lock: but("n"), wrong: { n: 10 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const minimap = (x, inner, lab) => `<rect x="${x + 28}" y="50" width="140" height="140" fill="#a5d6a7" stroke="#81c784"/>${inner}` + T(x + 98, 36, lab, { s: 15, c: "#37474f" });
const D = {
  pick: diff => E.diaT("qd-pick", diff, 2, () => {
    if (diff === 1) { const ms = E.shuffle(["random", "path", "corner", "transect"]), ask = choice(["random", "transect"]);
      const q = (x, m) => { let g = ""; const pos = m === "random" ? [[12, 30], [80, 18], [50, 70], [110, 95], [20, 110], [95, 55]] : m === "path" ? [[5, 3], [30, 3], [55, 3], [80, 3], [105, 3], [125, 3]] : m === "corner" ? [[100, 100], [118, 100], [100, 118], [118, 118], [82, 118], [118, 82]] : [[2, 65], [26, 65], [50, 65], [74, 65], [98, 65], [122, 65]];
        pos.forEach(([a, b]) => g += `<rect x="${x + 28 + a}" y="${50 + b}" width="15" height="15" fill="none" stroke="#ff6f00" stroke-width="2.5"/>`); return g; };
      return { kind: "pick", title: ask === "random" ? "👆 A fair sample" : "👆 Across a gradient", prompt: ask === "random" ? "Which way of placing quadrats gives a <b>fair estimate</b> for the whole field?" : "Which way of placing quadrats shows how plants <b>change from one side of the field to the other</b>?", answer: ["k" + ms.indexOf(ask)], names: Object.fromEntries(ms.map((m, i) => ["k" + i, "method " + "ABCD"[i]])),
        visual: s2 => svgW(ms.map((m, i) => card(15 + i * 212, minimap(15 + i * 212, q(15 + i * 212, m), "ABCD"[i]), "k" + i, s2)).join("")), explain: ask === "random" ? "Random positions (e.g. from random-number coordinates) avoid bias." : "A line transect samples at regular intervals across the gradient.", summary: "Sampling methods" }; }
    if (diff === 2) { let ty; for (let t = 0; t < 40; t++) { ty = [0, 1, 2, 3].map(() => choice(["even", "random", "clumped"])); const n = ty.filter(v => v === "clumped").length; if (n >= 1 && n <= 3) break; }
      const dots = (x, t, sd) => { let g = ""; for (let i = 0; i < 36; i++) { let a, b; if (t === "even") { a = 10 + (i % 6) * 23; b = 10 + Math.floor(i / 6) * 23; } else if (t === "random") { a = 6 + hsh(i, sd, 3) * 128; b = 6 + hsh(sd, i, 4) * 128; } else { const c = [[30, 40], [105, 100], [100, 30]][i % 3]; a = c[0] + (hsh(i, sd, 5) - 0.5) * 34; b = c[1] + (hsh(sd, i, 6) - 0.5) * 34; } g += `<circle cx="${(x + 28 + a).toFixed(1)}" cy="${(50 + b).toFixed(1)}" r="3.5" fill="#fdd835" stroke="#f9a825"/>`; } return g; };
      return { kind: "pick", many: true, title: "👆 Clumped plants", prompt: "Click <b>every</b> field where the plants have a <b>clumped</b> distribution.", answer: ty.map((t, i) => t === "clumped" ? "k" + i : null).filter(Boolean), names: Object.fromEntries(ty.map((t, i) => ["k" + i, "field " + "ABCD"[i]])),
        visual: s2 => svgW(ty.map((t, i) => card(15 + i * 212, minimap(15 + i * 212, dots(15 + i * 212, t, i + 1), "ABCD"[i]), "k" + i, s2)).join("")), explain: "Clumped plants grow in groups (good soil, seeds dropped nearby). They need many more quadrats to estimate.", summary: "Distributions" }; }
    let vs; for (let t = 0; t < 200; t++) { vs = [0, 1, 2, 3].map(() => [0, 1, 2, 3].map(() => choice([0, 2, 5, 10, 20, 40]))); const ds = vs.map(Dsim), mx = Math.max(...ds); if (vs.every(v => v.reduce((a, b) => a + b, 0) >= 10) && ds.filter(d => d > mx - 0.08).length === 1) break; }
    const ds = vs.map(Dsim), best = ds.indexOf(Math.max(...ds));
    return { kind: "pick", title: "👆 Most diverse", prompt: "Each habitat sample shows the number of each of four species. Click the habitat with the <b>highest Simpson's index</b>.", answer: ["k" + best], names: Object.fromEntries(vs.map((v, i) => ["k" + i, "habitat " + "ABCD"[i]])),
      visual: s2 => svgW(vs.map((v, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 44, "habitat " + "ABCD"[i], { s: 15, c: "#37474f" }) + v.map((n, j) => `<circle cx="${x + 40}" cy="${82 + j * 44}" r="9" fill="${COL[SP[j]][0]}" stroke="${COL[SP[j]][1]}"/>` + T(x + 58, 87 + j * 44, SP[j] + ": " + n, { s: 14, c: "#37474f", a: "start" })).join(""), "k" + i, s2); }).join("")),
      explain: vs.map((v, i) => "ABCD"[i] + ": D = " + ds[i].toFixed(2)).join(", ") + ". Many species in similar numbers → high D.", summary: "Simpson's index" };
  }),
  num: diff => E.diaT("qd-num", diff, 2, () => {
    if (diff === 1) { const c = [0, 1, 2, 3, 4].map(() => choice([1, 2, 3, 4, 5, 6])), A = choice([100, 200, 500, 1000]), ans = c.reduce((a, b) => a + b, 0) / 5 * A;
      return { kind: "num", title: "🧮 Population estimate", prompt: `Five 1 m² quadrats contain <b>${c.join(", ")}</b> daisies. The field is <b>${A} m²</b>. Estimate the number of daisies.`, visual: render(st(1, { reveal: true })), fields: [{ label: "Estimate", unit: "daisies", answer: ans, tol: 0 }], explain: `Mean = ${c.reduce((a, b) => a + b, 0)} ÷ 5 = ${fmt(c.reduce((a, b) => a + b, 0) / 5)} per m² × ${A} = ${fmt(ans)}.`, summary: "Mean × area" }; }
    if (diff === 2) { const tot2 = choice([12, 18, 25, 30]), A = choice([200, 400, 800]), ans = tot2 / (10 * 0.25) * A;
      return { kind: "num", title: "🧮 Small quadrats", prompt: `Ten quadrats, each <b>0.5 m × 0.5 m</b>, contain <b>${tot2}</b> buttercups in total. The meadow is <b>${A} m²</b>. Estimate the number of buttercups.`, visual: render(st(2, { sp: "buttercup", n: 10, reveal: true })), fields: [{ label: "Estimate", unit: "buttercups", answer: ans, tol: 0 }], explain: `Area sampled = 10 × 0.25 = 2.5 m². Density = ${tot2} ÷ 2.5 = ${fmt(tot2 / 2.5)} per m² × ${A} = ${fmt(ans)}.`, summary: "Quadrat area" }; }
    let v; for (let t = 0; t < 50; t++) { v = [0, 1, 2].map(() => choice([2, 4, 5, 6, 8, 10, 12])); if (new Set(v).size === 3) break; } const ans = Math.round(Dsim(v) * 1000) / 1000, N = v.reduce((a, b) => a + b, 0);
    return { kind: "num", title: "🧮 Simpson's index", prompt: `A sample contains <b>${v[0]}</b> daisies, <b>${v[1]}</b> clover and <b>${v[2]}</b> buttercups. Calculate D = 1 − Σn(n − 1) ÷ N(N − 1).`, visual: render(st(3, { reveal: true })), fields: [{ label: "D", unit: "", answer: ans, tol: 0.01 }], explain: `N = ${N}; Σn(n − 1) = ${v.map(n => n * (n - 1)).join(" + ")} = ${v.reduce((a, n) => a + n * (n - 1), 0)}; N(N − 1) = ${N * (N - 1)}; D = ${ans}.`, summary: "Calculating D" };
  }),
  mcq: diff => E.diaT("qd-mcq", diff, 2, () => { const q = choice([
      { ask: "Why should quadrats be placed at random coordinates?", ok: "To avoid bias — every part of the field has the same chance of being sampled", bad: ["To find the most plants", "So the quadrats do not overlap the path", "Because it is quicker"], ex: "Choosing by eye picks interesting spots." },
      { ask: "Why does taking more quadrats improve an estimate?", ok: "Unusual quadrats have less effect on the mean", bad: ["Each quadrat gets bigger", "Plants grow while you sample", "It removes all errors"], ex: "The mean becomes more representative (more reliable)." },
      { ask: "When should you use a transect instead of random quadrats?", ok: "To see how a species changes along a gradient, e.g. from shade to light", bad: ["To count every plant", "To estimate a total population", "When the field is square"], ex: "Sample at regular intervals along a line." },
      { ask: "What does a Simpson's index close to 1 mean?", ok: "High biodiversity: many species in similar numbers", bad: ["Only one species", "Very few plants", "The quadrats were too small"], ex: "D close to 0 means one species dominates." },
      { ask: "Why might a mown lawn have low biodiversity?", ok: "Mowing favours a few low-growing species like daisies", bad: ["Lawns get no light", "Mowing adds new species", "Grass is not a plant"], ex: "Tall flowers never get to grow and seed." },
      { ask: "Why can't quadrats be used to count animals like rabbits?", ok: "They move around — use capture–recapture instead", bad: ["Rabbits are too small", "Rabbits only live in meadows", "Quadrats scare plants"], ex: "Quadrats suit plants and slow-moving animals." }]);
    return { kind: "mcq", title: "📘 Sampling ideas", prompt: "Think about fair, reliable samples.", visual: render(st(Math.min(3, diff), { n: 10, reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Ecological sampling" }; })
};
function Dsim(v) { const N = v.reduce((a, b) => a + b, 0); return N < 2 ? 0 : 1 - v.reduce((a, n) => a + n * (n - 1), 0) / (N * (N - 1)); }
const LEVELS = {
  1: { intro: "You can't count every plant in a field — so sample it with quadrats. Where you put them matters!", pool: () => [S(1, 1, CH.d20), S(2, 1, CH.bias), S(2, 1, CH.tran), S(3, 1, CH.clov), D.pick(1), D.num(1), D.mcq(1)] },
  2: { intro: "How many quadrats are enough? Clumped and rare species need bigger samples.", pool: () => [S(1, 1, CH.butt), S(2, 1, CH.d5), S(3, 1, CH.dand), S(3, 1, CH.orch), D.pick(2), D.num(2), D.mcq(2)] },
  3: { intro: "Compare habitats with Simpson's diversity index and species richness.", pool: () => [S(1, 1, CH.best), S(2, 1, CH.low), S(3, 1, CH.rich), S(3, 1, CH.pop), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a species, how to place the quadrats and how many. Press ▶ to sample and compare your estimate with the true number.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Sample",
  goals: () => [{ txt: "Estimate a species within 10%", test: (s, m) => m.e }, { txt: "Find a rare orchid", test: (s, m) => m.o }, { txt: "Run a transect", test: (s, m) => m.t }],
  track: (s, m, ran) => { if (!ran) return; if (s.method === "random" && err(s) <= 0.1) m.e = 1; if (s.sp === "orchid" && counts(s).some(v => v > 0)) m.o = 1; if (s.method === "transect") m.t = 1; },
  facts: () => "📘 The square quadrat was first used by ecologists Frederic <b>Clements</b> and Roscoe Pound in Nebraska in the 1890s."
});
E.start({ labId: "quadrat", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🌼", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🌼", "🌿", "🐞", "✨"],
  exploreDemo: () => [{ set: { n: 10 }, run: true }, { set: { sp: "orchid", n: 13 }, run: true }, { set: { method: "transect" }, run: true }] });
})();
