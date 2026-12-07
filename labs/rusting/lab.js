"use strict";
// ===== Rusting & Corrosion — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const ENV = { dry: { name: "dry air (calcium chloride)", base: 0, water: false, o2: true }, boiled: { name: "boiled water under oil", base: 0, water: true, o2: false }, tap: { name: "tap water + air", base: 10, water: true, o2: true }, salt: { name: "salt water + air", base: 25, water: true, o2: true } };
const PROT = { none: "bare iron", paint: "painted", galv: "galvanised (zinc coat)", tin: "tin-plated", mg: "magnesium block attached", cu: "copper wire attached" };
const factor = s => ({ none: 1, paint: s.scratch ? 0.3 : 0, galv: 0, tin: s.scratch ? 1.6 : 0, mg: 0, cu: 1.6 })[s.prot];
const rate = s => ENV[s.env].base * factor(s);
const rust = s => Math.round(rate(s) * s.days * 10) / 10;
const sacr = s => ENV[s.env].base > 0 && (s.prot === "mg" || (s.prot === "galv" && s.scratch));
function tube(x, s, show, sc) { sc = sc || 1; const e = ENV[s.env], rr = show ? rust(s) : 0, rc = Math.min(1, rr / 150);
  let g = `<g transform="translate(${x},0) scale(${sc},1)">`;
  g += `<path d="M-40,70 V330 a40,40 0 0 0 80,0 V70" fill="#fafafa" stroke="#78909c" stroke-width="3"/>`;
  if (s.env !== "dry") g += `<rect x="-38" y="${s.env === "boiled" ? 170 : 190}" width="76" height="${s.env === "boiled" ? 190 : 170}" rx="6" fill="${s.env === "salt" ? "#b3e5fc" : "#e3f2fd"}"/>`;
  if (s.env === "boiled") g += `<rect x="-38" y="150" width="76" height="22" fill="#fdd835" opacity=".75"/>`;
  if (s.env === "dry") g += Array.from({ length: 12 }, (_, i) => `<circle cx="${-28 + (i % 6) * 11}" cy="${352 - Math.floor(i / 6) * 10}" r="5" fill="#eceff1" stroke="#b0bec5"/>`).join("");
  if (s.env === "dry" || s.env === "boiled") g += `<rect x="-46" y="56" width="92" height="20" rx="4" fill="#8d6e63"/>`;
  const coat = { paint: "#1e88e5", galv: "#b0bec5", tin: "#eceff1" }[s.prot];
  g += `<rect x="-7" y="110" width="14" height="${s.env === "dry" ? 220 : 220}" rx="3" fill="${coat || "#607d8b"}" stroke="#37474f"/><rect x="-14" y="104" width="28" height="9" rx="3" fill="${coat || "#607d8b"}" stroke="#37474f"/>`;
  if (s.scratch && coat) g += `<line x1="-6" y1="240" x2="6" y2="262" stroke="#455a64" stroke-width="3"/>`;
  if (rc > 0) for (let i = 0; i < Math.round(4 + rc * 18); i++) g += `<circle cx="${-5 + (i * 7) % 11}" cy="${s.scratch && coat ? 236 + (i * 11) % 34 : 130 + (i * 37) % 190}" r="${2.5 + rc * 3}" fill="#a0522d" opacity="${0.5 + rc * 0.5}"/>`;
  if (s.prot === "mg") g += `<rect x="8" y="250" width="20" height="26" fill="${show && sacr(s) ? "#cfd8dc" : "#e0e0e0"}" stroke="#78909c"/>${show && sacr(s) ? `<circle cx="18" cy="262" r="4" fill="#fff" opacity=".9"/>` : ""}`;
  if (s.prot === "cu") g += `<path d="M7,150 q16,20 0,40 q-16,20 0,40" fill="none" stroke="#d35400" stroke-width="4"/>`;
  return g + "</g>";
}
function render(s) {
  const show = s.reveal, e = ENV[s.env];
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += tube(285, s, show) + T(285, 48, "Iron nail · " + PROT[s.prot] + (s.scratch ? " (scratched)" : "") + " · " + s.days + " days", { s: 13, c: "#37474f" });
  g += T(285, 400, e.name, { s: 13, c: "#546e7a" });
  if (!show) g += T(285, 422, "press ▶ to leave it for " + s.days + " days", { s: 12, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "AFTER " + s.days + " DAYS", { s: 13, c: "#37474f" })}`;
  g += T(137, 58, "water " + (e.water ? "✔" : "✘") + "   oxygen " + (e.o2 ? "✔" : "✘") + "   salt " + (s.env === "salt" ? "✔" : "✘"), { s: 13, c: "#37474f" });
  if (show) { const r = rust(s);
    g += T(137, 94, r > 0 ? "🟤 " + fmt(r) + " mg of rust" : "no rust", { s: 20, c: r > 0 ? "#a0522d" : "#2e7d32" }) + T(137, 118, "(" + fmt(rate(s)) + " mg per day)", { s: 11, c: "#78909c" });
    if (sacr(s)) g += T(137, 146, (s.prot === "mg" ? "magnesium" : "zinc") + " corrodes instead (sacrificial)", { s: 11, c: "#6a1b9a" });
    if (s.prot === "tin" && s.scratch && e.base > 0) g += T(137, 146, "iron is more reactive than tin → iron rusts faster", { s: 11, c: "#c62828" });
    if (s.prot === "cu" && e.base > 0) g += T(137, 146, "iron is more reactive than copper → iron corrodes faster", { s: 11, c: "#c62828" }); }
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 230, "Rusting needs water AND oxygen:", { s: 11, c: "#37474f" }) + T(137, 250, "iron + water + oxygen →", { s: 11, c: "#37474f" }) + T(137, 266, "hydrated iron(III) oxide", { s: 11, c: "#37474f" }) + T(137, 288, "4Fe + 3O₂ + 2xH₂O → 2Fe₂O₃·xH₂O", { s: 11, c: "#1565c0" });
  g += T(137, 320, "Barriers: paint, oil, plastic, tin", { s: 11, c: "#546e7a" }) + T(137, 338, "Sacrificial: zinc, magnesium (more reactive)", { s: 11, c: "#546e7a" }) + T(137, 356, "Salt speeds rusting up", { s: 11, c: "#546e7a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "env", type: "select", label: "Conditions", options: Object.keys(ENV).map(v => ({ v, label: ENV[v].name })), lock: lk("env") },
  { id: "prot", type: "select", label: "Protection", options: Object.keys(PROT).filter(k => lv >= 2 || ["none", "paint", "galv"].includes(k)).map(v => ({ v, label: PROT[v] })), lock: lk("prot") },
  { id: "scratch", type: "toggle", label: "Scratch the coating", hide: () => lv < 2, lock: lk("scratch") },
  { id: "days", type: "range", label: "Time", min: 1, max: 14, step: 1, nudge: 1, unit: "days", hide: () => lv < 3, lock: lk("days") }]; };
const st = (lv, o) => Object.assign({ lv, env: "tap", prot: "none", scratch: false, days: 7 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => `${fmt(rust(s))} mg of rust after ${s.days} days.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🔩 Rusting challenge", prompt: "Set up the test tube, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Iron rusts only when both water and oxygen are present; salt speeds it up. Coatings work as barriers until scratched. A more reactive metal (zinc, magnesium) in contact corrodes instead of the iron (sacrificial protection); a less reactive one (tin, copper) makes the iron corrode faster." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("ru-sim", diff, uses, mk);
const C = {
  rust: () => simQ(1, "Make the nail <b>rust</b>.", st(1, { env: "dry" }), s => ok(rust(s) > 0, "Water and oxygen are both present.", said(s)), { env: "tap" }, { lock: ["prot"], wrong: { env: "boiled" } }),
  noO2: () => simQ(1, "Show that <b>water alone</b> is not enough — with no oxygen the nail stays clean.", st(1), s => ok(s.env === "boiled" && rust(s) === 0, "Boiling removes dissolved oxygen, and the oil stops more dissolving.", s.env === "dry" ? "That tube has no water." : said(s)), { env: "boiled" }, { lock: ["prot"], wrong: { env: "tap" } }),
  fast: () => simQ(1, "Make the nail rust <b>fastest</b>.", st(1), s => ok(s.env === "salt" && rate(s) === 25, "Salt water conducts and speeds up the electrochemical reactions.", said(s)), { env: "salt" }, { lock: ["prot"], wrong: { env: "tap" } }),
  paint: () => simQ(1, "The nail is in salt water. Stop it rusting with a <b>coating</b>.", st(1, { env: "salt" }), s => ok(rust(s) === 0 && s.prot !== "none", `${PROT[s.prot]}: water and oxygen can't reach the iron.`, said(s)), { prot: "paint" }, { lock: ["env"], wrong: { prot: "none" } }),
  scr: () => simQ(2, "The coating is <b>scratched</b> and the nail is in salt water. Choose a protection that <b>still works</b>.", st(2, { env: "salt", scratch: true, prot: "tin" }), s => ok(rust(s) === 0, `${PROT[s.prot]}: the more reactive metal corrodes instead of the iron.`, said(s)), { prot: "galv" }, { lock: ["env", "scratch"], wrong: { prot: "tin" } }),
  tin: () => { const bare = rust(st(2)); return simQ(2, `Bare iron in tap water makes ${bare} mg of rust in a week. Show that a <b>scratched tin-plated</b> nail rusts <b>even faster</b>.`, st(2), s => ok(s.prot === "tin" && s.scratch && rust(s) > bare, "Iron is more reactive than tin: at the scratch the iron corrodes faster than if it were bare.", s.prot !== "tin" ? "Use the tin-plated nail." : said(s)), { prot: "tin", scratch: true }, { lock: ["env"], wrong: { prot: "paint", scratch: true } }); },
  sac: () => simQ(2, "Protect <b>bare</b> iron in salt water — like a ship's hull — by attaching a metal block.", st(2, { env: "salt", prot: "none" }), s => ok(rust(s) === 0 && (s.prot === "mg"), "Magnesium is more reactive, so it corrodes instead — replace it every few years.", said(s)), { prot: "mg" }, { lock: ["env", "scratch"], wrong: { prot: "cu" } }),
  worse: () => simQ(2, "Attach a metal that makes the iron rust <b>faster</b>.", st(2), s => ok(s.prot === "cu" && rust(s) > rust(st(2)), "Copper is less reactive than iron, so the iron corrodes faster where they touch.", said(s)), { prot: "cu" }, { lock: ["env", "scratch"], wrong: { prot: "mg" } }),
  r70: () => simQ(3, "Bare iron in tap water. Leave it long enough to form <b>70 mg</b> of rust.", st(3, { days: 3 }), s => ok(rust(s) === 70, "10 mg per day × 7 days.", said(s)), { days: 7 }, { lock: ["env", "prot", "scratch"], wrong: { days: 6 } }),
  r50: () => simQ(3, "Bare iron in salt water. Form <b>50 mg</b> of rust.", st(3, { env: "salt", days: 7 }), s => ok(rust(s) === 50, "25 mg per day × 2 days.", said(s)), { days: 2 }, { lock: ["env", "prot", "scratch"], wrong: { days: 3 } }),
  cu200: () => simQ(3, "Salt water with copper wire attached. Form <b>200 mg</b> of rust.", st(3, { env: "salt", prot: "cu", days: 2 }), s => ok(rust(s) === 200, "25 × 1.6 = 40 mg per day → 5 days.", said(s)), { days: 5 }, { lock: ["env", "prot", "scratch"], wrong: { days: 4 } }),
  e30: () => simQ(3, "Bare iron, 3 days. Choose the conditions that give exactly <b>30 mg</b> of rust.", st(3, { days: 3, env: "dry" }), s => ok(rust(s) === 30, "Tap water: 10 mg/day × 3.", said(s)), { env: "tap" }, { lock: ["prot", "days", "scratch"], wrong: { env: "salt" } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const mini = (x, s) => `<g transform="translate(0,-40) scale(1,0.85)">${tube(x + 98, s, true, 0.8)}</g>`;
const D = {
  pick: diff => E.diaT("ru-pick", diff, 2, () => {
    if (diff === 1) { const envs = E.shuffle(Object.keys(ENV));
      return { kind: "pick", many: true, title: "👆 Which nails rust?", prompt: "Click <b>every</b> test tube in which the nail rusts (after a week).", answer: envs.map((e, i) => ENV[e].base > 0 ? "k" + i : null).filter(Boolean), names: Object.fromEntries(envs.map((e, i) => ["k" + i, ENV[e].name])),
        visual: s2 => svgW(envs.map((e, i) => { const x = 15 + i * 212; return card(x, `<g transform="translate(${x + 98},40) scale(.62)"><g transform="translate(${-(x + 98)},0)">${tube(x + 98, st(1, { env: e }), false)}</g></g>` + T(x + 98, 268, ENV[e].name, { s: 10, c: "#546e7a" }), "k" + i, s2); }).join("")),
        explain: "Rust needs water and oxygen: tap water and salt water. Calcium chloride removes water; boiling + oil removes oxygen.", summary: "Conditions for rusting" }; }
    if (diff === 2) { const ms = E.shuffle(["paint", "galv", "tin", "mg"]), works = k => k === "galv" || k === "mg";
      return { kind: "pick", many: true, title: "👆 Scratch test", prompt: "Each nail is <b>scratched</b> and left in salt water. Click <b>every</b> method that <b>still protects</b> the iron.", answer: ms.map((k, i) => works(k) ? "k" + i : null).filter(Boolean), names: Object.fromEntries(ms.map((k, i) => ["k" + i, PROT[k]])),
        visual: s2 => svgW(ms.map((k, i) => { const x = 15 + i * 212; return card(x, `<g transform="translate(${x + 98},40) scale(.62)"><g transform="translate(${-(x + 98)},0)">${tube(x + 98, st(2, { env: "salt", prot: k, scratch: true }), false)}</g></g>` + T(x + 98, 268, PROT[k], { s: 10, c: "#546e7a" }), "k" + i, s2); }).join("")),
        explain: "Zinc and magnesium are more reactive than iron, so they corrode instead even when the iron is exposed.", summary: "Sacrificial protection" }; }
    const ms = E.shuffle([["Zn", "zinc", true], ["Mg", "magnesium", true], ["Cu", "copper", false], ["Sn", "tin", false]]);
    return { kind: "pick", many: true, title: "👆 Sacrificial metals", prompt: "Click <b>every</b> metal you could bolt onto a steel pipe to stop it rusting by <b>sacrificial protection</b>.", answer: ms.map((m, i) => m[2] ? "k" + i : null).filter(Boolean), names: Object.fromEntries(ms.map((m, i) => ["k" + i, m[1]])),
      visual: s2 => svgW(ms.map((m, i) => { const x = 15 + i * 212; return card(x, `<rect x="${x + 58}" y="70" width="80" height="100" rx="10" fill="${m[0] === "Cu" ? "#d35400" : "#cfd8dc"}" stroke="#546e7a" stroke-width="2"/>` + T(x + 98, 132, m[0], { s: 30, c: "#263238" }) + T(x + 98, 214, m[1], { s: 15, c: "#37474f" }), "k" + i, s2); }).join("")),
      explain: "Only metals MORE reactive than iron (zinc, magnesium) are sacrificed.", summary: "Reactivity and corrosion" };
  }),
  num: diff => E.diaT("ru-num", diff, 2, () => {
    if (diff === 1) { const r = choice([8, 10, 12, 25]), d = choice([3, 5, 7, 10]), ans = r * d;
      return { kind: "num", title: "🧮 Rust formed", prompt: `A nail forms rust at <b>${r} mg per day</b>. How much rust after <b>${d} days</b>?`, visual: render(st(3, { days: d })), fields: [{ label: "Rust", unit: "mg", answer: ans, tol: 0 }], explain: `${r} × ${d} = ${ans} mg.`, summary: "Rate × time" }; }
    if (diff === 2) { const m0 = choice([4, 5, 8]), inc = choice([0.06, 0.1, 0.12, 0.2]), ans = Math.round(inc / m0 * 1000) / 10;
      return { kind: "num", title: "🧮 Mass increase", prompt: `A <b>${m0}.00 g</b> nail weighs <b>${(m0 + inc).toFixed(2)} g</b> after rusting (oxygen and water have been added). Find the percentage increase in mass.`, visual: render(st(2, { reveal: true })), fields: [{ label: "Increase", unit: "%", answer: ans, tol: 0.1 }], explain: `${inc} ÷ ${m0} × 100 = ${fmt(ans)} %.`, summary: "% mass change" }; }
    const fe = choice([1.12, 2.8, 5.6, 11.2]), ans = Math.round(fe / 56 / 2 * 160 * 100) / 100;
    return { kind: "num", title: "🧮 Mass of iron oxide", prompt: `<b>${fe} g</b> of iron (Ar 56) is completely oxidised: 4Fe + 3O₂ → 2Fe₂O₃. What mass of Fe₂O₃ (Mr 160) forms?`, visual: render(st(3, { reveal: true })), fields: [{ label: "Mass of Fe₂O₃", unit: "g", answer: ans, tol: 0.02 }], explain: `${fe} ÷ 56 = ${fmt(fe / 56)} mol Fe → ÷ 2 = ${fmt(fe / 112)} mol Fe₂O₃ × 160 = ${fmt(ans)} g.`, summary: "Reacting masses" };
  }),
  mcq: diff => E.diaT("ru-mcq", diff, 2, () => { const q = choice([
      { ask: "Why does the nail in boiled water with oil on top not rust?", ok: "Boiling removes dissolved oxygen and the oil stops air dissolving back in", bad: ["The water is too hot", "Oil reacts with iron", "Boiled water has no hydrogen"], ex: "No oxygen → no rust." },
      { ask: "Why is galvanised steel still protected when scratched?", ok: "Zinc is more reactive than iron, so the zinc corrodes instead", bad: ["Zinc grows back", "Scratches fill with paint", "Iron stops being reactive"], ex: "Sacrificial protection." },
      { ask: "Food cans are tin-plated rather than galvanised because…", ok: "tin is unreactive and non-toxic, while zinc could get into the food", bad: ["tin is cheaper than iron", "tin rusts", "zinc is magnetic"], ex: "But a dented, scratched can rusts quickly." },
      { ask: "Cars rust faster in countries that salt their roads in winter because…", ok: "salt water speeds up corrosion", bad: ["salt removes the paint chemically", "cold makes iron more reactive", "salt contains oxygen"], ex: "Dissolved ions make the water a better electrolyte." },
      { ask: "Rusting is an example of…", ok: "oxidation — iron loses electrons", bad: ["reduction of iron", "neutralisation", "thermal decomposition"], ex: "Fe → Fe³⁺ + 3e⁻." },
      { ask: "Why is aluminium used for aircraft even though it is more reactive than iron?", ok: "A thin, tough oxide layer forms and protects it from further corrosion", bad: ["Aluminium never reacts with oxygen", "Aircraft are painted gold", "It is less reactive than gold"], ex: "Unlike rust, aluminium oxide does not flake off." }]);
    return { kind: "mcq", title: "📘 Corrosion ideas", prompt: "Think about water, oxygen and reactivity.", visual: render(st(Math.min(3, diff), { env: choice(Object.keys(ENV)), reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Rusting" }; })
};
const LEVELS = {
  1: { intro: "The classic experiment: iron nails in four test tubes. Which conditions make rust?", pool: () => [S(1, 1, C.rust), S(2, 1, C.noO2), S(2, 1, C.fast), S(3, 1, C.paint), D.pick(1), D.mcq(2), D.mcq(1)] },
  2: { intro: "Barriers stop rust until they are scratched. A more reactive metal protects iron by corroding first.", pool: () => [S(1, 1, C.sac), S(2, 1, C.scr), S(3, 1, C.tin), S(3, 1, C.worse), D.pick(2), D.pick(3), D.mcq(3)] },
  3: { intro: "Measure how fast rust forms and calculate the masses involved.", pool: () => [S(1, 1, C.r70), S(2, 1, C.r50), S(3, 1, C.cu200), S(3, 1, C.e30), D.num(1), D.num(2), D.num(3)] }
};
const explore = E.exploreSim({
  intro: "Choose the conditions and the protection, scratch the coating and set the time. Press ▶ to wait.",
  state: () => st(3), controls: () => ctls(3), render, run, runLabel: "▶ Wait",
  goals: () => [{ txt: "Make a nail rust", test: (s, m) => m.r }, { txt: "Keep a nail rust-free in water", test: (s, m) => m.n }, { txt: "Try a scratched coating", test: (s, m) => m.s }],
  track: (s, m, ran) => { if (!ran) return; if (rust(s) > 0) m.r = 1; if (rust(s) === 0 && ENV[s.env].water) m.n = 1; if (s.scratch && ["paint", "galv", "tin"].includes(s.prot)) m.s = 1; },
  facts: () => "📘 The <b>Iron Pillar of Delhi</b> has stood for about 1600 years with very little rust, thanks to a protective layer that forms on its high-phosphorus iron."
});
E.start({ labId: "rusting", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🔩", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🔩", "🧪", "🛳️", "✨"],
  exploreDemo: () => [{ set: { env: "tap", prot: "none", scratch: false }, run: true }, { set: { prot: "galv" }, run: true }, { set: { scratch: true }, run: true }] });
})();
