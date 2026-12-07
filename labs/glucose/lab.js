"use strict";
// ===== Blood Sugar & Hormones — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r1 = x => Math.round(x * 10) / 10;
const WHO = { healthy: "Healthy person", t1: "Type 1 diabetes (no insulin made)", t2: "Type 2 diabetes (cells resist insulin)" };
const bump = (u, tau) => u > 0 ? (u / tau) * Math.exp(1 - u / tau) : 0;
// blood glucose (mmol/L) every 10 minutes for 8 hours; lunch at 1 h, exercise 3–4 h, glucagon 4–5 h
function model(s) {
  const dt = 1 / 6, G = [5]; let g = 5;
  for (let i = 1; i <= 48; i++) { const t = i * dt;
    const food = s.meal * 0.07 * bump(t - 1, 0.6);
    const sens = s.p === "t2" ? 0.55 : 1, sec = s.p === "healthy" ? 1.6 : s.p === "t2" ? 0.45 : 0;
    const own = sec * Math.max(0, g - 5) * sens, inj = s.ins * 0.35 * bump(t - 1, 1.2) * sens;
    const ex = s.ex && t >= 3 && t < 4 ? 1.6 : 0;
    const liver = (s.p !== "t1" && g < 5 ? 2.2 * (5 - g) : 0) + (s.p === "t2" ? 0.5 : 0) + (s.gcg && t >= 4 && t < 5 ? 3 : 0);
    g += dt * (food - own - inj - ex + liver); if (g < 1.5) g = 1.5; G.push(g); }
  return G;
}
const stats = s => { const G = model(s); return { max: r1(Math.max(...G)), min: r1(Math.min(...G)), end: r1(G[48]), G }; };
function graph(G, x, y, w, h, o) { o = o || {};
  const X = i => x + i / 48 * w, Y = v => y + h - (Math.min(14, v) - 0) / 14 * h;
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fafbfc" stroke="#e0e6ea"/><rect x="${x}" y="${Y(7.8)}" width="${w}" height="${Y(4) - Y(7.8)}" fill="#e8f5e9"/>`;
  g += `<line x1="${x}" y1="${Y(4)}" x2="${x + w}" y2="${Y(4)}" stroke="#c62828" stroke-dasharray="5 4"/><line x1="${x}" y1="${Y(11)}" x2="${x + w}" y2="${Y(11)}" stroke="#ef6c00" stroke-dasharray="5 4"/>`;
  if (!o.mini) { [0, 4, 8, 12].forEach(v => g += T(x - 6, Y(v) + 4, v, { s: 10, c: "#90a4ae", a: "end" })); [0, 2, 4, 6, 8].forEach(t => g += T(x + t / 8 * w, y + h + 14, t + " h", { s: 10, c: "#90a4ae" }));
    g += T(x + w - 4, Y(4) + 13, "hypo below 4", { s: 10, c: "#c62828", a: "end" }) + T(x + w - 4, Y(11) - 5, "high above 11", { s: 10, c: "#ef6c00", a: "end" }) + T(x + 6, Y(6) + 4, "normal", { s: 10, c: "#2e7d32", a: "start" }); }
  g += `<polyline points="${G.map((v, i) => X(i).toFixed(1) + "," + Y(v).toFixed(1)).join(" ")}" fill="none" stroke="${o.c || "#1565c0"}" stroke-width="${o.mini ? 2.5 : 3}"/>`;
  return g;
}
function render(s) {
  const show = s.reveal, st2 = stats(s), x = 70, w = 450, y = 70, h = 280, X = t => x + t / 8 * w;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(285, 46, "Blood glucose (mmol/L) over 8 hours", { s: 14, c: "#37474f" })}`;
  g += graph(show ? st2.G : [5], x, y, w, h);
  if (s.meal) g += T(X(1), y + h + 34, `🍽️ ${s.meal} g carbs`, { s: 11, c: "#5d4037" });
  if (s.ins) g += T(X(1), y + h + 50, `💉 ${s.ins} units`, { s: 11, c: "#1565c0" });
  if (s.ex) g += `<rect x="${X(3)}" y="${y}" width="${X(4) - X(3)}" height="${h}" fill="#ffca28" opacity=".18"/>` + T(X(3.5), y + h + 34, "🏃 run", { s: 11, c: "#e65100" });
  if (s.gcg) g += `<rect x="${X(4)}" y="${y}" width="${X(5) - X(4)}" height="${h}" fill="#ab47bc" opacity=".14"/>` + T(X(4.5), y + h + 50, "💉 glucagon", { s: 11, c: "#8e24aa" });
  if (!show) g += T(285, 210, "press ▶ to follow the day", { s: 14, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "PATIENT", { s: 13, c: "#37474f" })}${T(137, 52, WHO[s.p], { s: 11, c: "#546e7a" })}`;
  if (show) { const hypo = st2.min < 4, high = st2.max > 11;
    g += T(137, 86, `highest: ${fmt(st2.max)} mmol/L`, { s: 15, c: high ? "#ef6c00" : "#37474f" }) + T(137, 110, `lowest: ${fmt(st2.min)} mmol/L`, { s: 15, c: hypo ? "#c62828" : "#37474f" }) + T(137, 134, `at 8 h: ${fmt(st2.end)} mmol/L`, { s: 15, c: "#37474f" });
    g += T(137, 164, hypo ? "⚠️ HYPO — shaky, confused" : high ? "⚠️ too high (hyperglycaemia)" : "✔ stays in a safe range", { s: 13, c: hypo ? "#c62828" : high ? "#ef6c00" : "#2e7d32" }); }
  else g += T(137, 120, "?", { s: 28, c: "#90a4ae" });
  // feedback loop
  g += `<rect x="14" y="196" width="247" height="196" rx="12" fill="#f3f6fb"/>${T(137, 216, "NEGATIVE FEEDBACK", { s: 11, c: "#546e7a" })}`;
  g += T(137, 240, "glucose high → pancreas → INSULIN", { s: 11, c: "#1565c0" }) + T(137, 258, "liver & muscles store glycogen ↓", { s: 11, c: "#37474f" });
  g += T(137, 288, "glucose low → pancreas → GLUCAGON", { s: 11, c: "#8e24aa" }) + T(137, 306, "liver breaks down glycogen ↑", { s: 11, c: "#37474f" });
  g += T(137, 336, s.p === "t1" ? "Type 1: no insulin → inject it" : s.p === "t2" ? "Type 2: insulin works poorly" : "Healthy: automatic control", { s: 11, c: "#c62828" }) + T(137, 360, "1 unit of insulin ≈ 10 g of carbohydrate", { s: 10, c: "#78909c" }) + T(137, 378, "(for this patient)", { s: 10, c: "#90a4ae" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "p", type: "select", label: "Person", options: Object.keys(WHO).map(v => ({ v, label: WHO[v] })), lock: lk("p") },
  { id: "meal", type: "choice", label: "Lunch at 1 h", options: [0, 30, 60, 90].map(v => ({ v, label: v + " g" })), lock: lk("meal") },
  { id: "ins", type: "range", label: "Insulin injection at lunch", min: 0, max: 12, step: 1, nudge: 1, unit: "units", hide: () => lv < 2, lock: lk("ins") },
  { id: "ex", type: "toggle", label: "Go for a run (3–4 h)", lock: lk("ex") },
  { id: "gcg", type: "toggle", label: "Glucagon injection (4 h)", hide: () => lv < 3, lock: lk("gcg") }]; };
const st = o => Object.assign({ p: "healthy", meal: 60, ins: 0, ex: false, gcg: false }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => { const a = stats(s); return `Highest ${fmt(a.max)}, lowest ${fmt(a.min)}, at 8 h ${fmt(a.end)} mmol/L.`; };
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🩸 Blood sugar challenge", prompt: "Plan the day, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Insulin lowers blood glucose (cells take it up; liver and muscles store glycogen). Glucagon raises it (liver breaks glycogen down). Exercise uses glucose. Normal is about 4–7.8 mmol/L; below 4 is a hypo." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("gl-sim", diff, uses, mk);
const C = {
  noIns: () => simQ(1, "Show what happens when the pancreas makes <b>no insulin</b>: glucose is still <b>above 11</b> at 8 h.", st(), s => ok(stats(s).end > 11, "Type 1: without insulin, glucose from lunch stays in the blood.", said(s)), { p: "t1" }, { lock: ["meal", "ex"], wrong: { p: "t2" } }),
  big: () => simQ(1, "Healthy person: make the glucose peak reach <b>8 mmol/L</b>.", st({ meal: 30 }), s => ok(stats(s).max >= 7.95, "A big 90 g lunch: insulin brings it back to 5 within about 2 hours.", said(s)), { meal: 90 }, { lock: ["p", "ex"], wrong: { meal: 60 } }),
  dip: () => simQ(1, "Healthy person: make blood glucose <b>dip below 4.5</b> mmol/L.", st(), s => ok(stats(s).min < 4.5, "Exercise with no lunch: muscles use glucose — then glucagon raises it again.", said(s)), { meal: 0, ex: true }, { lock: ["p"], wrong: { meal: 60, ex: true } }),
  t2: () => simQ(1, "Choose the person who <b>makes insulin</b> but whose cells <b>respond poorly</b>: glucose rises above 10 then falls only slowly.", st(), s => ok(s.p === "t2" && stats(s).max > 10, "Type 2 diabetes: insulin resistance — often linked to diet and lack of exercise.", s.p === "t1" ? "Type 1 makes no insulin at all." : said(s)), { p: "t2" }, { lock: ["meal", "ex"], wrong: { p: "t1" } }),
  d60: () => simQ(2, "Type 1, 60 g lunch. Choose the insulin dose that keeps glucose between <b>4.5 and 8</b> and back <b>below 6</b> by 8 h.", st({ p: "t1" }), s => { const a = stats(s); return ok(a.min >= 4.5 && a.max <= 8 && a.end < 6, "6 units — 1 unit per 10 g of carbohydrate.", said(s)); }, { ins: 6 }, { lock: ["p", "meal", "ex"], wrong: { ins: 4 } }),
  hypo: () => simQ(2, "Type 1, 60 g lunch. Show the danger of <b>too much insulin</b>: make glucose fall <b>below 3</b>.", st({ p: "t1", ins: 6 }), s => ok(stats(s).min < 3, "An overdose causes a severe hypo — the brain runs short of glucose.", said(s)), { ins: 10 }, { lock: ["p", "meal", "ex"], wrong: { ins: 6 } }),
  exH: () => simQ(2, "Type 1 with the right dose (6 units for 60 g). Show how <b>exercise</b> can cause a hypo (<b>below 4</b>).", st({ p: "t1", ins: 6 }), s => ok(stats(s).min < 4, "Exercise uses extra glucose — people with diabetes eat a snack or take less insulin before sport.", said(s)), { ex: true }, { lock: ["p", "meal", "ins"], wrong: { ex: false } }),
  d90: () => simQ(2, "Type 1 eats a <b>90 g</b> lunch. Keep glucose between <b>4.5 and 9</b> all day.", st({ p: "t1", meal: 90 }), s => { const a = stats(s); return ok(a.min >= 4.5 && a.max <= 9, "9 units for 90 g.", said(s)); }, { ins: 9 }, { lock: ["p", "meal", "ex"], wrong: { ins: 8 } }),
  gcg: () => simQ(3, "Type 1 took <b>8 units</b> — too much for 60 g. Without eating, use a <b>hormone</b> so glucose is <b>above 4</b> again at 8 h.", st({ p: "t1", ins: 8 }), s => ok(stats(s).end > 4 && s.ins === 8 && s.meal === 60, "Glucagon makes the liver break down glycogen into glucose.", said(s)), { gcg: true }, { lock: ["p", "meal", "ins", "ex"], wrong: { gcg: false } }),
  c30: () => simQ(3, "Type 1 has a <b>30 g</b> snack. Use the 1 unit : 10 g rule and stay between <b>4.5 and 7.8</b>.", st({ p: "t1", meal: 30, ins: 6 }), s => { const a = stats(s); return ok(s.ins === 3 && a.min >= 4.5 && a.max <= 7.8, "30 g ÷ 10 = 3 units.", said(s)); }, { ins: 3 }, { lock: ["p", "meal", "ex", "gcg"], wrong: { ins: 4 } }),
  t2ins: () => simQ(3, "Type 2, 60 g lunch. Their cells resist insulin, so it takes more. Get glucose <b>below 7</b> by 8 h.", st({ p: "t2" }), s => ok(stats(s).end < 7, "8 units: insulin resistance means larger doses are needed than in type 1.", said(s)), { ins: 8 }, { lock: ["p", "meal", "ex", "gcg"], wrong: { ins: 6 } }),
  skip: () => simQ(3, "Type 1 injected <b>6 units</b>. Show why insulin must match food: what causes a hypo now?", st({ p: "t1", ins: 6 }), s => ok(stats(s).min < 4 && s.ins === 6, s.meal === 0 ? "Skipping the meal after injecting insulin → dangerous hypo." : "Too little food for the insulin → hypo.", said(s)), { meal: 0 }, { lock: ["p", "ins", "ex", "gcg"], wrong: { meal: 60 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const ORG = {
  pan: { nm: "pancreas", d: (x, y) => `<path d="M${x - 60},${y + 10} C${x - 40},${y - 30} ${x + 10},${y - 20} ${x + 30},${y - 8} C${x + 50},${y + 2} ${x + 62},${y + 18} ${x + 50},${y + 26} C${x + 20},${y + 30} ${x - 20},${y + 30} ${x - 60},${y + 10}Z" fill="#f8bbd0" stroke="#ad1457" stroke-width="3"/>` },
  liv: { nm: "liver", d: (x, y) => `<path d="M${x - 65},${y - 20} C${x - 20},${y - 45} ${x + 50},${y - 40} ${x + 60},${y - 15} C${x + 50},${y + 20} ${x + 10},${y + 35} ${x - 60},${y + 20}Z" fill="#a1887f" stroke="#5d4037" stroke-width="3"/>` },
  kid: { nm: "kidney", d: (x, y) => `<path d="M${x - 10},${y - 45} C${x + 40},${y - 45} ${x + 40},${y + 45} ${x - 10},${y + 45} C${x - 45},${y + 45} ${x - 35},${y + 10} ${x - 15},${y} C${x - 35},${y - 10} ${x - 45},${y - 45} ${x - 10},${y - 45}Z" fill="#ef9a9a" stroke="#b71c1c" stroke-width="3"/>` },
  hrt: { nm: "heart", d: (x, y) => `<path d="M${x},${y + 45} C${x - 70},${y} ${x - 40},${y - 50} ${x},${y - 20} C${x + 40},${y - 50} ${x + 70},${y} ${x},${y + 45}Z" fill="#e57373" stroke="#b71c1c" stroke-width="3"/>` }
};
const D = {
  pick: diff => E.diaT("gl-pick", diff, 2, () => {
    if (diff === 1) { const pool = E.shuffle(Object.keys(ORG)), ask = choice(["pan", "liv"]);
      return { kind: "pick", title: "👆 Organs and hormones", prompt: ask === "pan" ? "Click the organ that <b>makes insulin and glucagon</b>." : "Click the organ that <b>stores glucose as glycogen</b> when insulin tells it to.", answer: ["k" + pool.indexOf(ask)], names: Object.fromEntries(pool.map((k, i) => ["k" + i, ORG[k].nm])),
        visual: s2 => svgW(pool.map((k, i) => { const x = 15 + i * 212; return card(x, ORG[k].d(x + 98, 140) + T(x + 98, 60, "Organ " + "ABCD"[i], { s: 15, c: "#37474f" }), "k" + i, s2); }).join("")),
        explain: "The pancreas releases insulin and glucagon; the liver (and muscles) store glycogen.", summary: "Glucose control organs" }; }
    const cases = E.shuffle([{ k: "h", s: st(), nm: "healthy" }, { k: "u", s: st({ p: "t1" }), nm: "type 1, no insulin" }, { k: "o", s: st({ p: "t1", ins: 10 }), nm: "type 1, insulin overdose" }, { k: "e", s: st({ p: "t1", ins: 6, ex: true }), nm: "type 1, insulin + exercise" }]);
    const want = diff === 2 ? "u" : "hypo", ans = cases.map((c, i) => (want === "u" ? c.k === "u" : stats(c.s).min < 4) ? "k" + i : null).filter(Boolean);
    return { kind: "pick", many: diff === 3, title: "👆 Read the graphs", prompt: diff === 2 ? "Each person ate a 60 g lunch. Click the graph of an <b>untreated type 1</b> diabetic." : "Click <b>every</b> graph where the person has a <b>hypo</b> (below 4 mmol/L).", answer: ans, names: Object.fromEntries(cases.map((c, i) => ["k" + i, c.nm])),
      visual: s2 => svgW(cases.map((c, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 46, "Graph " + "ABCD"[i], { s: 15, c: "#37474f" }) + graph(stats(c.s).G, x + 16, 70, 164, 180, { mini: true }) + T(x + 98, 272, "0 → 8 h", { s: 10, c: "#90a4ae" }), "k" + i, s2); }).join("")),
      explain: "Green band = normal (4–7.8), red dashes = 4 (hypo), orange dashes = 11 (high).", summary: "Glucose graphs" };
  }),
  num: diff => E.diaT("gl-num", diff, 2, () => {
    if (diff === 1) { const c = choice([40, 50, 70, 80, 120]);
      return { kind: "num", title: "🧮 Carb counting", prompt: `This patient needs <b>1 unit</b> of insulin for every <b>10 g</b> of carbohydrate. A meal has <b>${c} g</b> of carbs.`, visual: render(st({ p: "t1", meal: 60 })), fields: [{ label: "Insulin dose", unit: "units", answer: c / 10, tol: 0 }], explain: `${c} ÷ 10 = ${c / 10} units.`, summary: "Insulin to carb ratio" }; }
    if (diff === 2) { const g0 = choice([12, 14, 15, 16, 18]), tg = 6, sf = choice([2, 3]), ans = Math.round((g0 - tg) / sf * 10) / 10;
      return { kind: "num", title: "🧮 Correction dose", prompt: `Blood glucose is <b>${g0} mmol/L</b>; the target is <b>${tg}</b>. For this patient 1 unit lowers glucose by <b>${sf} mmol/L</b>.`, visual: render(st({ p: "t1", reveal: true })), fields: [{ label: "Correction dose", unit: "units", answer: ans, tol: 0.1 }], explain: `(${g0} − ${tg}) ÷ ${sf} = ${fmt(ans)} units.`, summary: "Correction dose" }; }
    const mg = choice([90, 126, 180, 72, 252]), ans = Math.round(mg / 18 * 10) / 10;
    return { kind: "num", title: "🧮 Units of glucose", prompt: `A US meter shows <b>${mg} mg/dL</b>. Convert to mmol/L (divide by 18).`, visual: render(st({ reveal: true })), fields: [{ label: "Blood glucose", unit: "mmol/L", answer: ans, tol: 0.1 }], explain: `${mg} ÷ 18 = ${fmt(ans)} mmol/L.`, summary: "Unit conversion" };
  }),
  mcq: diff => E.diaT("gl-mcq", diff, 2, () => { const q = choice([
      { ask: "Which hormone LOWERS blood glucose?", ok: "Insulin", bad: ["Glucagon", "Adrenaline", "Thyroxine"], ex: "Insulin makes cells take up glucose and the liver store glycogen." },
      { ask: "Why is glucose control an example of negative feedback?", ok: "A change in glucose causes a response that reverses the change", bad: ["Glucose keeps rising once it starts", "Only one hormone is involved", "The brain controls it directly"], ex: "High → insulin → lower; low → glucagon → higher." },
      { ask: "What is the main difference between type 1 and type 2 diabetes?", ok: "Type 1: the pancreas makes no insulin; type 2: cells do not respond well to insulin", bad: ["Type 1 is caused by eating sugar", "Type 2 can only be treated by insulin", "They are the same"], ex: "Type 2 is often controlled by diet, exercise and medicine." },
      { ask: "Glucagon raises blood glucose by…", ok: "making the liver convert glycogen into glucose", bad: ["digesting more food", "making the kidneys release sugar", "stopping cells from respiring"], ex: "Glycogen ⇄ glucose in the liver." },
      { ask: "Why can a hypo be dangerous?", ok: "The brain needs a steady supply of glucose to work", bad: ["The blood becomes too thick", "Muscles grow too fast", "It causes a fever"], ex: "Symptoms: shaking, sweating, confusion, unconsciousness." },
      { ask: "Glucose in the urine is a sign of diabetes because…", ok: "blood glucose is so high the kidneys cannot reabsorb it all", bad: ["the kidneys make glucose", "insulin turns into glucose", "the bladder stores sugar"], ex: "Above about 10 mmol/L, glucose spills into the urine." }]);
    return { kind: "mcq", title: "📘 Hormones and glucose", prompt: "Think about insulin, glucagon and feedback.", visual: render(st({ p: choice(Object.keys(WHO)), reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Glucose control" }; })
};
const LEVELS = {
  1: { intro: "After a meal, glucose enters the blood. The pancreas responds with hormones to bring it back to normal.", pool: () => [S(1, 1, C.big), S(2, 1, C.noIns), S(2, 1, C.dip), S(3, 1, C.t2), D.pick(1), D.mcq(2), D.mcq(3)] },
  2: { intro: "People with type 1 diabetes inject insulin. The dose must match the food — and the exercise.", pool: () => [S(1, 1, C.hypo), S(2, 1, C.d60), S(2, 1, C.exH), S(3, 1, C.d90), D.pick(2), D.num(1), D.mcq(3)] },
  3: { intro: "Glucagon rescues a hypo. Type 2 diabetes needs more insulin because the cells resist it.", pool: () => [S(1, 1, C.skip), S(2, 1, C.c30), S(3, 1, C.gcg), S(3, 1, C.t2ins), D.pick(3), D.num(2), D.num(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a person, their lunch, insulin and exercise. Press ▶ to follow their blood glucose for 8 hours.",
  state: () => st(), controls: () => ctls(3), render, run, runLabel: "▶ Run the day",
  goals: () => [{ txt: "Follow a healthy person after lunch", test: (s, m) => m.h }, { txt: "See glucose go above 11", test: (s, m) => m.hi }, { txt: "Cause a hypo (below 4)", test: (s, m) => m.lo }],
  track: (s, m, ran) => { if (!ran) return; const a = stats(s); if (s.p === "healthy" && s.meal) m.h = 1; if (a.max > 11) m.hi = 1; if (a.min < 4) m.lo = 1; },
  facts: () => "📘 Frederick <b>Banting</b> and Charles <b>Best</b> discovered insulin in 1921. Before that, type 1 diabetes was always fatal."
});
E.start({ labId: "glucose", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🩸", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🩸", "💉", "🍎", "✨"],
  exploreDemo: () => [{ set: { p: "healthy", meal: 60, ins: 0, ex: false }, run: true }, { set: { p: "t1" }, run: true }, { set: { ins: 10 }, run: true }] });
})();
