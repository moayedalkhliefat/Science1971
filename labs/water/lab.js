"use strict";
// ===== Water Treatment — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const SRC = { river: { n: "river water", ic: "🏞️", t: 120, b: 5000, salt: 300, pH: 7.4, debris: true }, ground: { n: "groundwater (well)", ic: "⛰️", t: 5, b: 50, salt: 400, pH: 7.2, debris: false }, sea: { n: "seawater", ic: "🌊", t: 10, b: 500, salt: 35000, pH: 8.1, debris: true } };
const FIL = { none: "none", sand: "sand", carbon: "sand + carbon" }, DES = { none: "none", distil: "distillation", ro: "reverse osmosis" };
const r2 = x => Math.round(x * 100) / 100;
function out(s) { const w = SRC[s.src]; let t = w.t, b = w.b, salt = w.salt;
  const blocked = w.debris && !s.screen;
  t *= 1 - (0.5 + 0.45 * Math.min(1, s.alum / 20));
  if (s.filter !== "none") { t *= 0.1; b *= 0.1; }
  if (s.desal !== "none") { t *= 0.01; b *= 0.001; salt = s.desal === "distil" ? 10 : salt * 0.01; }
  const demand = 0.3 + t * 0.05, res = Math.max(0, s.cl - demand);
  b = res >= 0.2 ? (t <= 1 ? 0 : Math.ceil(b * 0.01)) : s.cl > 0 ? Math.ceil(b * 0.2) : Math.ceil(b);
  const pH = r2(w.pH - 0.03 * s.alum + 0.03 * s.lime), en = r2(0.2 + (s.desal === "distil" ? 12 : s.desal === "ro" ? 3.5 : 0));
  return { blocked, t: r2(t), b, salt: Math.round(salt), res: r2(res), demand: r2(demand), pH, en, taste: s.filter === "carbon" }; }
const tests = o => [["clear: turbidity ≤ 1 NTU", o.t <= 1], ["no bacteria", o.b === 0], ["salt ≤ 500 mg/L", o.salt <= 500], ["chlorine left 0.2–1.0 mg/L", o.res >= 0.2 && o.res <= 1], ["pH 6.5–8.5", o.pH >= 6.5 && o.pH <= 8.5]];
const safe = s => { const o = out(s); return !o.blocked && tests(o).every(x => x[1]); };
function stage(x, on, ic, lab, sub) { return `<rect x="${x}" y="70" width="64" height="74" rx="10" fill="${on ? "#e3f2fd" : "#eceff1"}" stroke="${on ? "#1e88e5" : "#b0bec5"}" stroke-width="2" ${on ? "" : 'stroke-dasharray="5 4"'}/>` +
  `<text x="${x + 32}" y="106" font-size="24" text-anchor="middle" opacity="${on ? 1 : 0.35}">${ic}</text>` + T(x + 32, 130, lab, { s: 9.5, c: on ? "#0d47a1" : "#90a4ae" }) + (sub ? T(x + 32, 160, sub, { s: 9, c: "#546e7a" }) : ""); }
function render(s) {
  const show = s.reveal, w = SRC[s.src], o = out(s);
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += T(285, 46, "Treating " + w.n + " for drinking", { s: 13, c: "#37474f" });
  const xs = [30, 103, 176, 249, 322, 395, 468];
  g += `<line x1="62" y1="107" x2="500" y2="107" stroke="#8d6e63" stroke-width="8" opacity=".35"/>`;
  g += stage(xs[0], true, w.ic, "source", "") + stage(xs[1], s.screen, "🧺", "screening", "") + stage(xs[2], true, "🏺", "settling", s.alum ? "alum " + s.alum + " mg/L" : "no alum") + stage(xs[3], s.filter !== "none", "⏳", "filter", FIL[s.filter]);
  g += stage(xs[4], s.desal !== "none", s.desal === "distil" ? "♨️" : "🧂", "desalinate", s.desal === "none" ? "" : s.desal === "ro" ? "RO" : "distil") + stage(xs[5], s.cl > 0, "🧪", "chlorine", s.cl + " mg/L") + stage(xs[6], true, "🚰", "tap", "");
  if (s.lv >= 3) g += T(285, 180, "lime added: " + s.lime + " mg/L (raises pH)", { s: 10, c: "#546e7a" });
  if (show) { if (o.blocked) g += T(285, 210, "⚠️ Leaves and rubbish blocked the pumps!", { s: 14, c: "#c62828" });
    const rows = [["turbidity (NTU)", w.t, o.t, "≤ 1", o.t <= 1], ["bacteria (per 100 mL)", w.b, o.b, "0", o.b === 0], ["salt (mg/L)", w.salt, o.salt, "≤ 500", o.salt <= 500], ["chlorine left (mg/L)", 0, o.res, "0.2–1.0", o.res >= 0.2 && o.res <= 1], ["pH", w.pH, o.pH, "6.5–8.5", o.pH >= 6.5 && o.pH <= 8.5]];
    let y = 236; g += T(40, y, "test", { s: 11, c: "#546e7a", a: "start" }) + T(270, y, "raw", { s: 11, c: "#546e7a" }) + T(360, y, "at the tap", { s: 11, c: "#546e7a" }) + T(450, y, "limit", { s: 11, c: "#546e7a" });
    rows.forEach(r => { y += 28; g += `<rect x="34" y="${y - 18}" width="500" height="24" rx="5" fill="${r[4] ? "#e8f5e9" : "#ffebee"}"/>` + T(40, y, r[0], { s: 12, c: "#37474f", a: "start" }) + T(270, y, fmt(r[1]), { s: 12, c: "#795548" }) + T(360, y, fmt(r[2]), { s: 12, c: "#0d47a1" }) + T(450, y, r[3], { s: 12, c: "#546e7a" }) + T(515, y, r[4] ? "✔" : "✘", { s: 14, c: r[4] ? "#2e7d32" : "#c62828" }); });
    g += T(285, 412, "energy used: " + fmt(o.en) + " kWh per m³ of water" + (o.taste ? " · carbon removes tastes and smells" : ""), { s: 11, c: "#546e7a" }); }
  else g += T(285, 300, "press ▶ to run the treatment plant", { s: 13, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "IS IT SAFE TO DRINK?", { s: 13, c: "#37474f" })}`;
  if (show) { const ok2 = safe(s); g += T(137, 66, ok2 ? "✔ SAFE (potable)" : "✘ NOT SAFE", { s: 18, c: ok2 ? "#2e7d32" : "#c62828" });
    let y = 98; (o.blocked ? [["pumps clear of debris", false]] : []).concat(tests(o)).forEach(([t, p]) => { g += T(20, y, (p ? "✔ " : "✘ ") + t, { s: 11, c: p ? "#2e7d32" : "#c62828", a: "start" }); y += 20; });
    g += T(137, y + 12, "chlorine used up by dirt/microbes: " + fmt(o.demand) + " mg/L", { s: 10, c: "#78909c" }); }
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 300, "screen → settle (alum) → filter", { s: 11, c: "#37474f" }) + T(137, 318, "→ (desalinate) → chlorinate", { s: 11, c: "#37474f" }) + T(137, 344, "alum makes tiny particles clump (flocs)", { s: 10, c: "#546e7a" }) + T(137, 362, "chlorine left = dose − demand", { s: 10, c: "#546e7a" }) + T(137, 380, "cloudy water shields bacteria", { s: 10, c: "#546e7a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const L = k => lock && lock.includes(k); return [
  { id: "src", type: "choice", label: "Water source", options: Object.keys(SRC).map(v => ({ v, label: SRC[v].n.split(" ")[0] })), hide: () => L("src") },
  { id: "screen", type: "toggle", label: "Screening", hide: () => L("screen") },
  { id: "alum", type: "range", label: "Alum (coagulant)", min: 0, max: 40, step: 5, nudge: 5, unit: "mg/L", hide: () => L("alum") },
  { id: "filter", type: "choice", label: "Filter", options: Object.keys(FIL).map(v => ({ v, label: FIL[v] })), hide: () => L("filter") },
  { id: "desal", type: "choice", label: "Desalination", options: Object.keys(DES).map(v => ({ v, label: DES[v] })), hide: () => L("desal") },
  { id: "cl", type: "range", label: "Chlorine dose", min: 0, max: 3, step: 0.5, nudge: 0.5, unit: "mg/L", hide: () => L("cl") },
  { id: "lime", type: "range", label: "Lime (raises pH)", min: 0, max: 20, step: 5, nudge: 5, unit: "mg/L", hide: () => lv < 3 || L("lime") }]; };
const st = (lv, o) => Object.assign({ lv, src: "river", screen: true, alum: 20, filter: "sand", desal: "none", cl: 1, lime: 0 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => { const o = out(s); return o.blocked ? "The pumps are blocked by debris." : `Turbidity ${fmt(o.t)} NTU, bacteria ${o.b}, salt ${o.salt} mg/L, chlorine left ${fmt(o.res)} mg/L, pH ${fmt(o.pH)}.`; };
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🚰 Treatment challenge", prompt: "Set up the treatment plant, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Screening removes large debris. Alum makes small particles clump so they settle. Sand filters remove what is left. Desalination removes dissolved salt. Chlorine kills microbes — but dirt uses chlorine up and hides bacteria, so clear the water first and leave 0.2–1.0 mg/L chlorine." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("wt-sim", diff, uses, mk);
const all = ["src", "screen", "alum", "filter", "desal", "cl", "lime"], but = (...k) => all.filter(x => !k.includes(x));
const CH = {
  scr: () => simQ(1, "River water keeps <b>blocking the pumps</b> with leaves, plastic and fish. Add the stage that stops this.", st(1, { screen: false }), s => ok(!out(s).blocked, "Screens (metal grids) remove large objects first.", "Debris still reaches the pumps."), { screen: true }, { lock: but("screen"), wrong: { screen: false } }),
  bact: () => simQ(1, "Groundwater has been settled and filtered. Choose the chlorine dose so that <b>no bacteria</b> survive.", st(1, { src: "ground", cl: 0 }), s => ok(out(s).b === 0, "1 mg/L: after the dirt uses some up, enough chlorine is left to kill every microbe.", said(s)), { cl: 1 }, { lock: but("cl"), wrong: { cl: 0.5 } }),
  clear: () => simQ(1, "Settling with alum leaves the water slightly cloudy. Make it <b>clear</b> (turbidity 1 NTU or less).", st(1, { filter: "none" }), s => ok(out(s).t <= 1, "A sand filter traps the small particles left after settling.", said(s)), { filter: "sand" }, { lock: but("filter"), wrong: { filter: "none" } }),
  salt: () => simQ(1, "Make <b>seawater</b> drinkable: remove the dissolved salt (500 mg/L or less).", st(1, { src: "sea" }), s => ok(out(s).salt <= 500, "Filters can't remove dissolved salt — it needs desalination.", said(s)), { desal: "ro" }, { lock: but("desal"), wrong: { desal: "none" } }),
  alum: () => simQ(2, "River water, sand filter. Find the <b>smallest</b> alum dose that makes it clear (1 NTU or less).", st(2, { alum: 0 }), s => ok(out(s).t <= 1 && (s.alum === 0 || out(Object.assign({}, s, { alum: s.alum - 5 })).t > 1), "20 mg/L: 120 × 0.05 × 0.1 = 0.6 NTU. 15 mg/L leaves about 2 NTU.", out(s).t <= 1 ? "Clear — but could you use less alum?" : said(s)), { alum: 20 }, { lock: but("alum"), wrong: { alum: 25 } }),
  res: () => simQ(2, "Leave <b>0.2 to 1.0 mg/L</b> of chlorine in the treated river water, so it stays safe in the pipes.", st(2, { cl: 0 }), s => { const o = out(s); return ok(o.res >= 0.2 && o.res <= 1, `Dose 1 − demand ${fmt(o.demand)} = ${fmt(o.res)} mg/L left.`, said(s)); }, { cl: 1 }, { lock: but("cl"), wrong: { cl: 1.5 } }),
  shield: () => simQ(2, "Even with 2 mg/L chlorine, bacteria survive in this cloudy river water. Change the alum so that <b>no bacteria</b> survive.", st(2, { alum: 0, cl: 2 }), s => ok(out(s).b === 0, "Clear water: microbes can no longer hide inside particles.", said(s)), { alum: 20 }, { lock: but("alum"), wrong: { alum: 0 } }),
  ro: () => simQ(2, "Make seawater drinkable using the method that needs the <b>least energy</b>.", st(2, { src: "sea" }), s => ok(out(s).salt <= 500 && s.desal === "ro", "Reverse osmosis: about 3.5 kWh/m³ — distillation needs about 12.", out(s).salt <= 500 ? `Works, but uses ${fmt(out(s).en)} kWh/m³.` : said(s)), { desal: "ro" }, { lock: but("desal"), wrong: { desal: "distil" } }),
  full: () => simQ(3, "Design the whole plant: make river water <b>fully safe</b> to drink.", st(3, { screen: false, alum: 0, filter: "none", cl: 0 }), s => ok(safe(s), "Screen → alum → sand → chlorine: every test passes.", said(s)), { screen: true, alum: 20, filter: "sand", cl: 1 }, { lock: ["src", "desal", "lime"], wrong: { cl: 0 } }),
  ph: () => simQ(3, "Too much alum (40 mg/L) made the water acidic. Add the <b>least</b> lime that brings the pH back to 6.5–8.5.", st(3, { alum: 40, filter: "sand", cl: 1 }), s => { const p = out(s).pH; return ok(p >= 6.5 && p <= 8.5 && (s.lime === 0 || out(Object.assign({}, s, { lime: s.lime - 5 })).pH < 6.5), "10 mg/L of lime: 6.2 + 0.3 = 6.5.", `pH ${fmt(p)}.`); }, { lime: 10 }, { lock: but("lime"), wrong: { lime: 15 } }),
  seaf: () => simQ(3, "Make <b>seawater</b> fully safe using no more than <b>4 kWh per m³</b>.", st(3, { src: "sea", screen: false, desal: "none", cl: 0 }), s => ok(safe(s) && out(s).en <= 4, "Screen, settle, filter, reverse osmosis and chlorine — 3.7 kWh/m³.", safe(s) ? `Safe, but ${fmt(out(s).en)} kWh/m³.` : said(s)), { screen: true, desal: "ro", cl: 1 }, { lock: ["src", "alum", "filter", "lime"], wrong: { desal: "distil" } }),
  well: () => simQ(3, "Make <b>well water</b> fully safe using the <b>fewest</b> stages (no screen, no alum, no desalination).", st(3, { src: "ground", screen: false, alum: 0, filter: "none", cl: 0 }), s => ok(safe(s) && !s.screen && s.alum === 0 && s.desal === "none", "Groundwater is already filtered by rock: sand filter + chlorine is enough.", safe(s) ? "Safe — but you used extra stages." : said(s)), { filter: "sand", cl: 1 }, { lock: ["src", "lime"], wrong: { alum: 20 } })
};
const STG = { screen: ["🧺", "screening", "large objects like leaves and plastic"], coag: ["🏺", "coagulation", "tiny particles, by making them clump together"], filter: ["⏳", "sand filtration", "small solid particles"], desal: ["🧂", "desalination", "dissolved salt"], chlor: ["🧪", "chlorination", "harmful microbes"] };
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("wt-pick", diff, 2, () => {
    if (diff === 1) { const ks = E.shuffle(Object.keys(STG)).slice(0, 4), ask = choice(ks);
      return { kind: "pick", title: "👆 Which stage?", prompt: `Click the stage that removes <b>${STG[ask][2]}</b>.`, answer: ["k" + ks.indexOf(ask)], names: Object.fromEntries(ks.map((k, i) => ["k" + i, STG[k][1]])),
        visual: s2 => svgW(ks.map((k, i) => { const x = 15 + i * 212; return card(x, `<text x="${x + 98}" y="140" font-size="56" text-anchor="middle">${STG[k][0]}</text>` + T(x + 98, 210, STG[k][1], { s: 15, c: "#37474f" }), "k" + i, s2); }).join("")), explain: `${STG[ask][1]} removes ${STG[ask][2]}.`, summary: "Treatment stages" }; }
    if (diff === 2) { let cs; for (let t = 0; t < 100; t++) { cs = [0, 1, 2, 3].map(() => ({ t: choice([0.3, 0.8, 4]), b: choice([0, 0, 12]), salt: choice([150, 350, 2000]), res: choice([0.1, 0.4, 0.8, 2]) })); const n = cs.filter(c => c.t <= 1 && c.b === 0 && c.salt <= 500 && c.res >= 0.2 && c.res <= 1).length; if (n >= 1 && n <= 2) break; }
      const good = c => c.t <= 1 && c.b === 0 && c.salt <= 500 && c.res >= 0.2 && c.res <= 1;
      return { kind: "pick", many: true, title: "👆 Safe samples", prompt: "Limits: turbidity ≤ 1 NTU, no bacteria, salt ≤ 500 mg/L, chlorine left 0.2–1.0 mg/L. Click <b>every</b> sample that is safe to drink.", answer: cs.map((c, i) => good(c) ? "k" + i : null).filter(Boolean), names: Object.fromEntries(cs.map((c, i) => ["k" + i, "sample " + "ABCD"[i]])),
        visual: s2 => svgW(cs.map((c, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 50, "sample " + "ABCD"[i], { s: 16, c: "#37474f" }) + [["turbidity", c.t + " NTU"], ["bacteria", c.b], ["salt", c.salt + " mg/L"], ["chlorine", c.res + " mg/L"]].map(([a, b], j) => T(x + 20, 100 + j * 38, a, { s: 13, c: "#546e7a", a: "start" }) + T(x + 178, 100 + j * 38, String(b), { s: 13, c: "#0d47a1", a: "end" })).join(""), "k" + i, s2); }).join("")), explain: "Every limit must be met at the same time.", summary: "Potable water" }; }
    const ions = E.shuffle([["chloride", "#ffffff", "white"], ["bromide", "#fff3c4", "cream"], ["iodide", "#ffe066", "yellow"], ["none", null, "no change"]]), ask = choice(["chloride", "bromide", "iodide"]);
    return { kind: "pick", title: "👆 Testing for halide ions", prompt: `Dilute nitric acid and silver nitrate were added to four water samples. Click the sample that contains <b>${ask}</b> ions.`, answer: ["k" + ions.findIndex(z => z[0] === ask)], names: Object.fromEntries(ions.map((z, i) => ["k" + i, "tube " + "ABCD"[i]])),
      visual: s2 => svgW(ions.map((z, i) => { const x = 15 + i * 212; return card(x, `<path d="M${x + 78},50 v170 a20,20 0 0 0 40,0 v-170" fill="#e3f2fd" stroke="#78909c" stroke-width="3"/>` + (z[1] ? `<path d="M${x + 81},180 h34 v40 a17,17 0 0 1 -34,0z" fill="${z[1]}" stroke="#bdbdbd"/>` : "") + T(x + 98, 268, "tube " + "ABCD"[i] + ": " + z[2], { s: 13, c: "#37474f" }), "k" + i, s2); }).join("")), explain: "Silver chloride is white, silver bromide cream, silver iodide yellow.", summary: "Halide tests" };
  }),
  num: diff => E.diaT("wt-num", diff, 2, () => {
    if (diff === 1) { const d = choice([0.5, 1, 1.5, 2]), V = choice([2000, 5000, 20000]), ans = d * V / 1000;
      return { kind: "num", title: "🧮 How much chlorine?", prompt: `A plant treats <b>${fmt(V)} m³</b> of water a day at <b>${d} mg/L</b> of chlorine. 1 m³ = 1000 L. How many kg of chlorine is that?`, visual: render(st(1, { reveal: true })), fields: [{ label: "Chlorine", unit: "kg", answer: ans, tol: 0.01 }], explain: `${d} mg/L × ${fmt(V * 1000)} L = ${fmt(d * V * 1000)} mg = ${fmt(ans)} kg.`, summary: "Dose × volume" }; }
    if (diff === 2) { const dose = choice([1, 1.5, 2, 2.5]), dem = choice([0.3, 0.6, 0.9, 1.2]), ans = r2(dose - dem);
      return { kind: "num", title: "🧮 Chlorine left", prompt: `The chlorine dose is <b>${dose} mg/L</b>. Dirt and microbes use up <b>${dem} mg/L</b>. How much free chlorine is left?`, visual: render(st(2, { reveal: true })), fields: [{ label: "Left", unit: "mg/L", answer: ans, tol: 0.01 }], explain: `${dose} − ${dem} = ${fmt(ans)} mg/L${ans >= 0.2 && ans <= 1 ? " — in the safe range" : ans > 1 ? " — too much (taste)" : ""}.`, summary: "Residual chlorine" }; }
    const V = choice([100000, 200000, 500000]), ans = (12 - 3.5) * V / 1000;
    return { kind: "num", title: "🧮 Saving energy", prompt: `A city desalinates <b>${fmt(V)} m³</b> of seawater a day. Distillation uses 12 kWh/m³; reverse osmosis uses 3.5 kWh/m³. How many <b>MWh</b> per day does reverse osmosis save?`, visual: render(st(3, { src: "sea", desal: "ro", reveal: true })), fields: [{ label: "Saving", unit: "MWh", answer: ans, tol: 1 }], explain: `(12 − 3.5) × ${fmt(V)} = ${fmt(8.5 * V)} kWh = ${fmt(ans)} MWh.`, summary: "Desalination energy" };
  }),
  mcq: diff => E.diaT("wt-mcq", diff, 2, () => { const q = choice([
      { ask: "Why is chlorine added at the end of treatment, not the start?", ok: "Dirt would use it up and shield microbes from it", bad: ["Chlorine removes salt", "Chlorine makes particles settle", "It is cheaper at the start"], ex: "Clear the water first, then disinfect." },
      { ask: "Why is a small amount of chlorine left in tap water?", ok: "It keeps killing microbes in the pipes on the way to homes", bad: ["It improves the taste", "It makes the water clear", "It removes dissolved salt"], ex: "This is the 'residual' chlorine." },
      { ask: "Why can't a sand filter make seawater drinkable?", ok: "Salt is dissolved — its ions pass straight through", bad: ["Sand dissolves in seawater", "The salt grains are too big", "Seawater has no particles"], ex: "Only distillation or membranes (RO) remove dissolved ions." },
      { ask: "How does reverse osmosis work?", ok: "High pressure pushes water through a membrane that holds back the ions", bad: ["It boils the water", "It adds chemicals that eat salt", "It freezes the salt out"], ex: "The pressure is greater than the osmotic pressure." },
      { ask: "Why does the UAE rely so much on desalination?", ok: "There is very little fresh surface or groundwater", bad: ["Seawater is cleaner than rivers", "Desalination uses no energy", "It removes chlorine"], ex: "Most UAE drinking water comes from desalination plants." },
      { ask: "What is 'potable' water?", ok: "Water that is safe to drink", bad: ["Pure water with nothing dissolved", "Distilled water only", "Any clear water"], ex: "Potable water still contains some dissolved substances." }]);
    return { kind: "mcq", title: "📘 Water ideas", prompt: "Think about what each stage removes.", visual: render(st(Math.min(3, diff), { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Water treatment" }; })
};
const LEVELS = {
  1: { intro: "Turn river water, well water or seawater into safe drinking water, one stage at a time.", pool: () => [S(1, 1, CH.scr), S(2, 1, CH.clear), S(2, 1, CH.bact), S(3, 1, CH.salt), D.pick(1), D.num(1), D.mcq(1)] },
  2: { intro: "Get the doses right: alum, chlorine left over, and the energy cost of desalination.", pool: () => [S(1, 1, CH.res), S(2, 1, CH.alum), S(3, 1, CH.shield), S(3, 1, CH.ro), D.pick(2), D.num(2), D.mcq(2)] },
  3: { intro: "Design whole treatment plants: every test must pass, with the least energy and the fewest stages.", pool: () => [S(1, 1, CH.full), S(2, 1, CH.ph), S(3, 1, CH.seaf), S(3, 1, CH.well), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a water source and switch stages on and off. Press ▶ to test the water at the tap.",
  state: () => st(3, { screen: false, alum: 0, filter: "none", cl: 0 }), controls: () => ctls(3), render, run, runLabel: "▶ Treat",
  goals: () => [{ txt: "Make river water safe", test: (s, m) => m.r }, { txt: "Make seawater safe", test: (s, m) => m.s }, { txt: "See bacteria survive in cloudy water", test: (s, m) => m.c }],
  track: (s, m, ran) => { if (!ran) return; const o = out(s); if (safe(s) && s.src === "river") m.r = 1; if (safe(s) && s.src === "sea") m.s = 1; if (o.b > 0 && s.cl >= 1 && o.t > 1) m.c = 1; },
  facts: () => "📘 In 1854 John <b>Snow</b> traced a London cholera outbreak to one water pump — the start of safe public water supplies."
});
E.start({ labId: "water", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🚰", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🚰", "💧", "🌊", "✨"],
  exploreDemo: () => [{ set: { cl: 2 }, run: true }, { set: { screen: true, alum: 20, filter: "sand", cl: 1 }, run: true }, { set: { src: "sea", desal: "ro" }, run: true }] });
})();
