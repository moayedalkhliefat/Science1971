"use strict";
// ===== Calorimetry & Specific Heat — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
const MAT = { water: { name: "Water", c: 4200, col: "#64b5f6", liq: true }, oil: { name: "Cooking oil", c: 2000, col: "#fdd835", liq: true }, al: { name: "Aluminium", c: 900, col: "#cfd8dc" }, fe: { name: "Iron", c: 450, col: "#78909c" }, cu: { name: "Copper", c: 385, col: "#d35400" } };
const METALS = ["al", "fe", "cu"];
const FUEL = { meth: { name: "Methanol CH₃OH", M: 32, H: 726 }, eth: { name: "Ethanol C₂H₅OH", M: 46, H: 1367 }, prop: { name: "Propan-1-ol C₃H₇OH", M: 60, H: 2021 }, but: { name: "Butan-1-ol C₄H₉OH", M: 74, H: 2676 } };
// level 1: electric heater
const dT1 = s => s.P * s.t * 60 * (s.lid ? 1 : 0.7) / (s.m * MAT[s.mat].c);
// level 2: hot metal (100 °C) into water (20 °C)
const Tf = s => (s.mm * MAT[s.metal].c * 100 + s.mw * 4200 * 20) / (s.mm * MAT[s.metal].c + s.mw * 4200);
// level 3: spirit burner heating 200 g of water (c = 4.18 J/g/°C)
const q3 = s => (s.shield ? 0.8 : 0.4) * s.fm / FUEL[s.fuel].M * FUEL[s.fuel].H * 1000;
const dT3 = s => q3(s) / (200 * 4.18);
const Hexp = s => -Math.round(200 * 4.18 * dT3(s) / (s.fm / FUEL[s.fuel].M) / 1000);
function thermo(x, y, T0, Tt, show) { const h = Math.min(150, Math.max(4, (show ? Tt : T0) * 1.4));
  return `<rect x="${x - 6}" y="${y - 160}" width="12" height="160" rx="6" fill="#fff" stroke="#90a4ae" stroke-width="2"/><rect x="${x - 3}" y="${y - h}" width="6" height="${h}" fill="#e53935"/><circle cx="${x}" cy="${y + 6}" r="10" fill="#e53935"/>` + T(x + 14, y - h + 4, fmt(r1(show ? Tt : T0)) + " °C", { s: 12, c: "#c62828", a: "start" }); }
function render(s) {
  const show = s.reveal, L = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  let side = "";
  if (L === 1) { const m = MAT[s.mat], d = dT1(s);
    g += `<rect x="150" y="330" width="240" height="40" rx="8" fill="#37474f"/>${T(270, 356, "electric heater " + s.P + " W", { s: 13, c: "#ffcc80" })}`;
    g += m.liq ? `<path d="M170,180 V320 a10,10 0 0 0 10,10 H360 a10,10 0 0 0 10,-10 V180" fill="none" stroke="#78909c" stroke-width="3"/><rect x="172" y="${330 - 40 - s.m * 50}" width="196" height="${38 + s.m * 50}" fill="${m.col}" opacity=".6"/>` : `<rect x="${270 - 50 - s.m * 15}" y="${330 - 60 - s.m * 25}" width="${100 + s.m * 30}" height="${60 + s.m * 25}" rx="6" fill="${m.col}" stroke="#546e7a" stroke-width="2"/>`;
    if (s.lid) g += `<rect x="160" y="165" width="220" height="12" rx="4" fill="#ffe0b2" stroke="#ef6c00"/>${T(270, 158, "insulated + lid", { s: 11, c: "#ef6c00" })}`; else if (show) g += T(270, 150, "〰 heat escapes 〰", { s: 12, c: "#ef6c00" });
    g += thermo(440, 320, 20, 20 + d, show) + T(270, 400, `${m.name}, ${fmt(s.m)} kg · heated ${fmt(s.t)} min`, { s: 13, c: "#37474f" });
    side = show ? T(137, 76, "energy supplied = P × t", { s: 12, c: "#546e7a" }) + T(137, 100, fmt(s.P * s.t * 60) + " J", { s: 18, c: "#e65100" }) + T(137, 130, "temperature rise", { s: 12, c: "#546e7a" }) + T(137, 156, fmt(r1(d)) + " °C", { s: 22, c: "#c62828" }) + T(137, 182, s.lid ? "(all energy kept)" : "(30% lost to the room)", { s: 11, c: "#78909c" }) : "";
    side += T(137, 250, "Q = m c ΔT", { s: 16, c: "#37474f" }) + T(137, 274, `c(${m.name}) = ${m.c} J/kg°C`, { s: 12, c: "#1565c0" });
  } else if (L === 2) { const m = MAT[s.metal], tf = Tf(s);
    g += `<path d="M180,190 V330 a10,10 0 0 0 10,10 H350 a10,10 0 0 0 10,-10 V190" fill="none" stroke="#78909c" stroke-width="3"/><rect x="182" y="${340 - 40 - s.mw * 50}" width="176" height="${38 + s.mw * 50}" fill="#64b5f6" opacity=".55"/>`;
    const by = show ? 300 - s.mm * 12 : 90; g += `<rect x="${245 - s.mm * 10}" y="${by}" width="${50 + s.mm * 20}" height="${30 + s.mm * 12}" rx="6" fill="${m.col}" stroke="#546e7a" stroke-width="2"/>`;
    if (!show) g += T(270, 80, "100 °C (from boiling water)", { s: 12, c: "#c62828" });
    g += thermo(430, 330, 20, tf, show) + T(270, 400, `${fmt(s.mm)} kg ${m.name} at 100 °C → ${fmt(s.mw)} kg water at 20 °C`, { s: 12, c: "#37474f" });
    side = show ? T(137, 76, "final temperature", { s: 12, c: "#546e7a" }) + T(137, 104, fmt(r1(tf)) + " °C", { s: 22, c: "#c62828" }) + T(137, 134, "metal lost " + fmt(Math.round(s.mm * m.c * (100 - tf))) + " J", { s: 12, c: "#37474f" }) + T(137, 154, "water gained " + fmt(Math.round(s.mw * 4200 * (tf - 20))) + " J", { s: 12, c: "#37474f" }) : "";
    side += T(137, 250, "heat lost = heat gained", { s: 14, c: "#37474f" }) + T(137, 272, `c(${m.name}) = ${m.c}, c(water) = 4200 J/kg°C`, { s: 11, c: "#1565c0" });
  } else { const f = FUEL[s.fuel], d = dT3(s);
    g += `<path d="M215,320 h90 l-10,50 h-70z" fill="#e1f5fe" stroke="#78909c" stroke-width="2"/><rect x="250" y="300" width="20" height="22" fill="#8d6e63"/>${show ? `<path d="M260,300 q-14,-26 0,-52 q14,26 0,52z" fill="#ff9800" opacity=".85"/>` : ""}`;
    g += `<rect x="200" y="160" width="120" height="90" rx="8" fill="#ffccbc" stroke="#d35400" stroke-width="3"/><rect x="203" y="180" width="114" height="68" fill="#64b5f6" opacity=".55"/>${T(260, 152, "copper can: 200 g water", { s: 11, c: "#d35400" })}`;
    if (s.shield) g += `<path d="M175,140 V360 M345,140 V360" stroke="#90a4ae" stroke-width="8"/><rect x="195" y="152" width="130" height="8" fill="#b0bec5"/>${T(260, 380, "draught shield + lid", { s: 11, c: "#546e7a" })}`;
    g += thermo(430, 330, 20, 20 + d, show) + T(270, 404, `${f.name} · ${fmt(s.fm)} g burned`, { s: 12, c: "#37474f" });
    side = show ? T(137, 70, "ΔT = " + fmt(r1(d)) + " °C", { s: 18, c: "#c62828" }) + T(137, 96, "q = mcΔT = " + fmt(Math.round(200 * 4.18 * d)) + " J", { s: 12, c: "#37474f" }) + T(137, 116, "n = " + fmt(s.fm) + " ÷ " + f.M + " = " + (s.fm / f.M).toFixed(4) + " mol", { s: 12, c: "#37474f" }) + T(137, 144, "ΔH (experiment) = " + Hexp(s) + " kJ/mol", { s: 14, c: "#e65100" }) + T(137, 166, "data book: −" + f.H + " kJ/mol", { s: 12, c: "#1565c0" }) : "";
    side += T(137, 250, "ΔH = −q ÷ n", { s: 15, c: "#37474f" }) + T(137, 272, "heat is lost to the air → value too small", { s: 11, c: "#78909c" });
  }
  if (!show) g += T(285, 425, "press ▶ to heat", { s: 12, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, L === 1 ? "HEATING" : L === 2 ? "METHOD OF MIXTURES" : "ENTHALPY OF COMBUSTION", { s: 13, c: "#37474f" })}${show ? side : T(137, 130, "?", { s: 28, c: "#90a4ae" }) + side}`;
  g += T(137, 320, "specific heat capacity c = energy", { s: 11, c: "#546e7a" }) + T(137, 336, "to warm 1 kg by 1 °C", { s: 11, c: "#546e7a" }) + T(137, 364, "high c → warms up slowly", { s: 11, c: "#78909c" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return lv === 1 ? [
  { id: "mat", type: "select", label: "Substance", options: Object.keys(MAT).map(v => ({ v, label: MAT[v].name + " (c = " + MAT[v].c + ")" })), lock: lk("mat") },
  { id: "m", type: "range", label: "Mass", min: 0.5, max: 2, step: 0.25, nudge: 0.25, unit: "kg", lock: lk("m") },
  { id: "P", type: "choice", label: "Heater power", options: [50, 100, 200].map(v => ({ v, label: v + " W" })), lock: lk("P") },
  { id: "t", type: "range", label: "Heating time", min: 0.5, max: 10, step: 0.5, nudge: 0.5, unit: "min", lock: lk("t") },
  { id: "lid", type: "toggle", label: "Insulation and lid", lock: lk("lid") }] : lv === 2 ? [
  { id: "metal", type: "choice", label: "Metal block (100 °C)", options: METALS.map(v => ({ v, label: MAT[v].name })), lock: lk("metal") },
  { id: "mm", type: "range", label: "Mass of metal", min: 0.25, max: 2, step: 0.25, nudge: 0.25, unit: "kg", lock: lk("mm") },
  { id: "mw", type: "range", label: "Mass of water (20 °C)", min: 0.25, max: 2, step: 0.125, nudge: 0.125, unit: "kg", lock: lk("mw") }] : [
  { id: "fuel", type: "select", label: "Fuel", options: Object.keys(FUEL).map(v => ({ v, label: FUEL[v].name })), lock: lk("fuel") },
  { id: "fm", type: "range", label: "Mass of fuel burned", min: 0.1, max: 2, step: 0.1, nudge: 0.1, unit: "g", lock: lk("fm") },
  { id: "shield", type: "toggle", label: "Draught shield and lid", lock: lk("shield") }]; };
const st = (lv, o) => Object.assign({ lv, mat: "water", m: 1, P: 100, t: 5, lid: true, metal: "fe", mm: 1, mw: 1, fuel: "eth", fm: 0.5, shield: false }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => Math.abs(a - b) <= t;
const said = s => s.lv === 1 ? `ΔT = ${fmt(r1(dT1(s)))} °C.` : s.lv === 2 ? `Final temperature ${fmt(r1(Tf(s)))} °C.` : `ΔT = ${fmt(r1(dT3(s)))} °C; ΔH = ${Hexp(s)} kJ/mol.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🌡️ Calorimetry challenge", prompt: "Set it up, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Q = m c ΔT. Energy from a heater = power × time (seconds). When a hot object goes into water, heat lost = heat gained. For a fuel: q = mcΔT of the water, n = mass ÷ M, ΔH = −q ÷ n." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("ca-sim", diff, uses, mk);
const C = {
  w10: () => simQ(1, "Heat <b>1 kg of water</b> by exactly <b>10 °C</b> with the 100 W heater.", st(1), s => ok(near(dT1(s), 10, 0.05), "7 min = 420 s: 100 × 420 = 42 000 J = 1 × 4200 × 10.", said(s)), { t: 7 }, { lock: ["mat", "m", "P", "lid"], wrong: { t: 6 } }),
  hot: () => simQ(1, "Same mass, power and time. Choose the substance that gets <b>hottest</b>.", st(1), s => ok(s.mat === "cu", "Copper has the lowest specific heat capacity (385 J/kg°C).", `${MAT[s.mat].name}: ΔT = ${fmt(r1(dT1(s)))} °C.`), { mat: "cu" }, { lock: ["m", "P", "t", "lid"], wrong: { mat: "fe" } }),
  al40: () => simQ(1, "Heat <b>0.5 kg of aluminium</b> by <b>40 °C</b> with the 200 W heater.", st(1, { mat: "al", m: 0.5, P: 200, t: 3 }), s => ok(near(dT1(s), 40, 0.1), "Q = 0.5 × 900 × 40 = 18 000 J → 18 000 ÷ 200 = 90 s.", said(s)), { t: 1.5 }, { lock: ["mat", "m", "P", "lid"], wrong: { t: 1 } }),
  lid: () => simQ(1, "Without changing the heater or the time, make the temperature rise <b>bigger</b>.", st(1, { lid: false }), s => ok(s.lid, "Insulation and a lid stop energy escaping to the surroundings.", said(s)), { lid: true }, { lock: ["mat", "m", "P", "t"], wrong: { lid: false } }),
  fe30: () => simQ(2, "1 kg of iron at 100 °C. Choose the mass of water so the final temperature is <b>30 °C</b>.", st(2), s => ok(near(Tf(s), 30, 0.1), "1 × 450 × 70 = m × 4200 × 10 → m = 0.75 kg.", said(s)), { mw: 0.75 }, { lock: ["metal", "mm"], wrong: { mw: 0.5 } }),
  warm: () => simQ(2, "1 kg of each metal at 100 °C into 1 kg of water. Which warms the water <b>most</b>?", st(2), s => ok(s.metal === "al", "Aluminium stores the most energy per kg per °C (c = 900).", said(s)), { metal: "al" }, { lock: ["mm", "mw"], wrong: { metal: "fe" } }),
  ident: () => simQ(2, "An unknown 1 kg block at 100 °C warms 1 kg of water to <b>27.7 °C</b>. Which metal is it?", st(2, { metal: "al" }), s => ok(s.metal === "fe", "Iron: (45 000 + 84 000) ÷ (450 + 4200) = 27.7 °C.", said(s)), { metal: "fe" }, { lock: ["mm", "mw"], wrong: { metal: "cu" } }),
  rise5: () => simQ(2, "1 kg of copper at 100 °C. Choose the mass of water so its temperature rises by exactly <b>5 °C</b> (to 25 °C).", st(2, { metal: "cu" }), s => ok(near(Tf(s), 25, 0.1), "385 × 75 = m × 4200 × 5 → m = 1.375 kg.", said(s)), { mw: 1.375 }, { lock: ["metal", "mm"], wrong: { mw: 1.25 } }),
  e20: () => simQ(3, "Burn ethanol (with the draught shield) to raise 200 g of water by <b>20 °C</b> (±0.5).", st(3, { shield: true }), s => ok(near(dT3(s), 20, 0.5), "About 0.7 g of ethanol.", said(s)), { fm: 0.7 }, { lock: ["fuel", "shield"], wrong: { fm: 0.6 } }),
  shield: () => simQ(3, "Make the experimental ΔH of ethanol <b>closer to the data-book value</b>.", st(3), s => ok(s.shield, "Less heat escapes to the air, so more of the fuel's energy reaches the water.", said(s)), { shield: true }, { lock: ["fuel", "fm"], wrong: { shield: false } }),
  perg: () => simQ(3, "Choose the fuel that gives the <b>biggest temperature rise per gram</b>.", st(3, { fm: 1 }), s => ok(s.fuel === "but", "Butan-1-ol: 2676 ÷ 74 = 36 kJ per gram — longer chains release more energy per gram.", said(s)), { fuel: "but" }, { lock: ["fm", "shield"], wrong: { fuel: "prop" } }),
  h1094: () => simQ(3, "Get an experimental ΔH of <b>−1094 kJ/mol</b>.", st(3, { fuel: "meth" }), s => ok(Hexp(s) === -1094, "Ethanol with the shield: 80% of −1367 = −1094 kJ/mol.", said(s)), { fuel: "eth", shield: true }, { lock: ["fm"], wrong: { fuel: "eth", shield: false } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("ca-pick", diff, 2, () => {
    if (diff === 1) { const pool = E.shuffle(Object.keys(MAT)).slice(0, 4), want = choice(["most", "least"]), cs = pool.map(k => MAT[k].c), ex = want === "most" ? Math.min(...cs) : Math.max(...cs);
      return { kind: "pick", title: "👆 Which warms up most?", prompt: `1 kg of each gets the same energy. Click the one whose temperature rises the <b>${want}</b>.`, answer: ["k" + cs.indexOf(ex)], names: Object.fromEntries(pool.map((k, i) => ["k" + i, MAT[k].name])),
        visual: s2 => svgW(pool.map((k, i) => { const x = 15 + i * 212; return card(x, `<rect x="${x + 58}" y="70" width="80" height="80" rx="8" fill="${MAT[k].col}" stroke="#546e7a"/>` + T(x + 98, 196, MAT[k].name, { s: 15, c: "#37474f" }) + T(x + 98, 224, "c = " + MAT[k].c + " J/kg°C", { s: 13, c: "#1565c0" }), "k" + i, s2); }).join("")),
        explain: "ΔT = Q ÷ (mc): the smaller c, the bigger the rise.", summary: "Specific heat" }; }
    if (diff === 2) { const pool = E.shuffle(Object.keys(MAT)).slice(0, 4), cs = pool.map(k => MAT[k].c), mx = Math.max(...cs);
      return { kind: "pick", title: "👆 Heating graphs", prompt: "Equal masses were heated with the same heater. Click the line of the substance with the <b>highest specific heat capacity</b>.", answer: ["k" + cs.indexOf(mx)], names: Object.fromEntries(pool.map((k, i) => ["k" + i, MAT[k].name])),
        visual: s2 => svgW(`<rect x="200" y="20" width="460" height="260" fill="#fff" stroke="#cfd8dc"/>${T(430, 296, "time", { s: 12, c: "#78909c" })}${T(186, 30, "T", { s: 13, c: "#78909c" })}` + pool.map((k, i) => { const sl = 385 / MAT[k].c, x2 = 640, y2 = Math.max(30, 270 - 230 * sl), x2b = y2 === 30 ? 210 + (240 / (230 * sl)) * 430 : x2; return `<g class="pk" data-k="k${i}"><line x1="210" y1="270" x2="${x2b}" y2="${y2}" stroke="${["#e53935", "#1e88e5", "#43a047", "#8e24aa"][i]}" stroke-width="5"/><circle cx="${x2b}" cy="${y2}" r="16" fill="${["#e53935", "#1e88e5", "#43a047", "#8e24aa"][i]}" ${E.ring(s2["k" + i])}/>${T(x2b, y2 + 5, "ABCD"[i], { s: 13, c: "#fff" })}</g>`; }).join("")),
        explain: "The shallowest line warms most slowly — it needs the most energy per °C: the highest c.", summary: "Reading heating graphs" }; }
    const sets = E.shuffle([{ k: "best", nm: "polystyrene cup with lid", d: (x) => `<path d="M${x + 60},90 h76 l-10,120 h-56z" fill="#fafafa" stroke="#90a4ae" stroke-width="3"/><rect x="${x + 55}" y="82" width="86" height="10" fill="#ffe0b2" stroke="#ef6c00"/>` }, { k: "glass", nm: "glass beaker, no lid", d: x => `<path d="M${x + 60},90 V210 H${x + 136} V90" fill="#e3f2fd" stroke="#78909c" stroke-width="3"/>` }, { k: "metal", nm: "metal can, no lid", d: x => `<rect x="${x + 60}" y="90" width="76" height="120" fill="#cfd8dc" stroke="#546e7a" stroke-width="3"/>` }, { k: "open", nm: "polystyrene cup, no lid", d: x => `<path d="M${x + 60},90 h76 l-10,120 h-56z" fill="#fafafa" stroke="#90a4ae" stroke-width="3"/>` }]);
    return { kind: "pick", title: "👆 Best calorimeter", prompt: "Which set-up <b>loses the least heat</b> to the surroundings?", answer: ["k" + sets.findIndex(o => o.k === "best")], names: Object.fromEntries(sets.map((o, i) => ["k" + i, o.nm])),
      visual: s2 => svgW(sets.map((o, i) => { const x = 15 + i * 212; return card(x, o.d(x) + T(x + 98, 46, "Set-up " + "ABCD"[i], { s: 15, c: "#37474f" }) + T(x + 98, 246, o.nm, { s: 11, c: "#546e7a" }), "k" + i, s2); }).join("")),
      explain: "Polystyrene is a poor conductor, and a lid stops heat escaping by convection and evaporation.", summary: "Reducing heat loss" };
  }),
  num: diff => E.diaT("ca-num", diff, 2, () => {
    if (diff === 1) { const k = choice(Object.keys(MAT)), m = choice([0.5, 1, 2]), d = choice([10, 20, 25, 40]), ans = r1(m * MAT[k].c * d / 1000);
      return { kind: "num", title: "🧮 Energy needed", prompt: `How much energy heats <b>${m} kg</b> of ${MAT[k].name.toLowerCase()} by <b>${d} °C</b>? (c = ${MAT[k].c} J/kg°C)`, visual: render(st(1, { mat: k, m })), fields: [{ label: "Energy", unit: "kJ", answer: ans, tol: 0.1 }], explain: `${m} × ${MAT[k].c} × ${d} = ${fmt(ans * 1000)} J = ${fmt(ans)} kJ.`, summary: "Q = mcΔT" }; }
    if (diff === 2) { const k = choice(["al", "fe", "cu", "oil"]), m = 1, P = 50, t = choice([2, 4, 5]), d = r1(P * t * 60 / (m * MAT[k].c));
      return { kind: "num", title: "🧮 Find c", prompt: `A <b>${P} W</b> heater warms a <b>1 kg</b> block for <b>${t} min</b>. Its temperature rises by <b>${d} °C</b>. Find c.`, visual: render(st(1, { mat: k, P, t, reveal: true })), fields: [{ label: "c", unit: "J/kg°C", answer: Math.round(P * t * 60 / d), tol: Math.max(5, MAT[k].c * 0.02) }], explain: `E = ${P} × ${t * 60} = ${P * t * 60} J; c = E ÷ (mΔT) = ${Math.round(P * t * 60 / d)} J/kg°C (${MAT[k].name}).`, summary: "Measuring c" }; }
    const d = choice([6.4, 6.8, 6.6, 13.2]), n = d > 10 ? 0.1 : 0.05, ans = r1(100 * 4.18 * d / n / 1000);
    return { kind: "num", title: "🧮 Enthalpy of neutralisation", prompt: `50 cm³ of acid and 50 cm³ of alkali (<b>${n} mol</b> of water formed) are mixed in a polystyrene cup. The temperature rises by <b>${d} °C</b>. Assume 100 g of solution, c = 4.18 J/g°C. Give the <b>size</b> of ΔH.`, visual: render(st(3, { reveal: true })), fields: [{ label: "|ΔH|", unit: "kJ/mol", answer: ans, tol: 0.5 }], explain: `q = 100 × 4.18 × ${d} = ${fmt(r1(418 * d))} J; ÷ ${n} mol = ${fmt(ans)} kJ/mol → ΔH = −${fmt(ans)} kJ/mol.`, summary: "ΔH from ΔT" };
  }),
  mcq: diff => E.diaT("ca-mcq", diff, 2, () => { const q = choice([
      { ask: "Why does the sea stay cooler than the sand on a sunny day?", ok: "Water has a much higher specific heat capacity", bad: ["Water reflects all sunlight", "Sand is wetter", "Water has a lower specific heat capacity"], ex: "Water needs 4200 J to warm 1 kg by 1 °C — about 5× more than sand." },
      { ask: "Experimental enthalpies of combustion are usually less negative than data-book values because…", ok: "heat is lost to the surroundings and combustion is incomplete", bad: ["the fuel has too much energy", "the thermometer is too accurate", "water absorbs too much heat"], ex: "Some energy heats the air, the can and the room." },
      { ask: "Why is water used in heating systems and car radiators?", ok: "It can carry a lot of energy for a small temperature change", bad: ["It is a metal", "It has a low specific heat capacity", "It does not expand"], ex: "High c = good energy store." },
      { ask: "In the method of mixtures, the final temperature is reached when…", ok: "heat lost by the hot object equals heat gained by the water", bad: ["the water boils", "both have the same specific heat", "the object stops being hot"], ex: "Conservation of energy (if no heat is lost)." },
      { ask: "Why do longer-chain alcohols release more energy per mole?", ok: "More bonds are broken and more CO₂ and H₂O bonds are made", bad: ["They are lighter", "They contain less carbon", "They burn more slowly"], ex: "Each extra CH₂ adds about −650 kJ/mol." },
      { ask: "Which is the correct unit of specific heat capacity?", ok: "J/kg°C", bad: ["J/kg", "W/°C", "kg/J°C"], ex: "Energy per kilogram per degree." }]);
    return { kind: "mcq", title: "📘 Heat ideas", prompt: "Think about Q = mcΔT and heat losses.", visual: render(st(diff >= 3 ? 3 : 1, { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Calorimetry" }; })
};
const LEVELS = {
  1: { intro: "Heat different substances with an electric heater. Q = m c ΔT tells you how much the temperature rises.", pool: () => [S(1, 1, C.lid), S(2, 1, C.hot), S(2, 1, C.w10), S(3, 1, C.al40), D.pick(1), D.num(1), D.mcq(2)] },
  2: { intro: "Drop a hot metal block into cold water. Heat lost by the metal = heat gained by the water.", pool: () => [S(1, 1, C.warm), S(2, 1, C.ident), S(3, 1, C.fe30), S(3, 1, C.rise5), D.pick(2), D.num(2), D.mcq(3)] },
  3: { intro: "Burn fuels under a can of water to find their enthalpy of combustion: ΔH = −mcΔT ÷ n.", pool: () => [S(1, 1, C.shield), S(2, 1, C.perg), S(3, 1, C.e20), S(3, 1, C.h1094), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a substance, its mass, the heater power and the time. Try with and without insulation.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Heat",
  goals: () => [{ txt: "Heat two different substances", test: (s, m) => (m.k || []).length >= 2 }, { txt: "Get a rise of more than 50 °C", test: (s, m) => m.b }, { txt: "Heat without insulation", test: (s, m) => m.n }],
  track: (s, m, ran) => { if (!ran) return; m.k = m.k || []; if (!m.k.includes(s.mat)) m.k.push(s.mat); if (dT1(s) > 50) m.b = 1; if (!s.lid) m.n = 1; },
  facts: () => "📘 Food labels use <b>calories</b>: 1 kcal is the energy to warm 1 kg of water by 1 °C — about 4.2 kJ."
});
E.start({ labId: "calor", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🌡️", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🌡️", "🔥", "💧", "✨"],
  exploreDemo: () => [{ set: { mat: "water", m: 1, P: 100, t: 5, lid: true }, run: true }, { set: { mat: "cu", lid: false }, run: true }] });
})();
