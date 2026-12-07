"use strict";
// ===== Immune System & Antibodies — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const PATH = { measles: { name: "Measles virus", short: "measles", g: 2, virus: true, col: "#e53935", ag: "tri" }, fluA: { name: "Flu A virus", short: "flu A", g: 2, virus: true, col: "#8e24aa", ag: "sq" }, fluB: { name: "Flu B virus (new strain)", short: "flu B", g: 2, virus: true, col: "#3949ab", ag: "zig" }, strep: { name: "Streptococcus bacteria", short: "Strep", g: 2.5, virus: false, col: "#2e7d32", ag: "round" } };
const VAC = { none: "No vaccine", measles: "Measles vaccine", fluA: "Flu A vaccine" };
const ILL = 20, DAYS = 20;
// day-by-day model: pathogens multiply; antibodies (active + injected) destroy them
function model(s) {
  const pre = s.vac === s.path, P = PATH[s.path];
  const go = active => { const t0 = pre ? 2 : 7, tp = pre ? 5 : 12, pk = pre ? 1000 : 100, rest = pre ? 400 : 30;
    const act = t => !active ? 0 : t < t0 ? 0 : t <= tp ? pk * (t - t0) / (tp - t0) : pk - (pk - rest) * Math.min(1, (t - tp) / 18);
    const pas = t => s.inj ? 300 * Math.pow(0.5, t / 5) : 0;
    const hit = t => act(t) + (s.path === "measles" ? pas(t) : 0);
    const p = [1]; for (let t = 0; t < DAYS; t++) { let f = P.g * Math.exp(-hit(t + 1) / 25); if (s.abx && !P.virus && t >= 2) f *= 0.12; const v = p[t] * f; p.push(v < 0.01 ? 0 : v); }
    return { p, act: [...Array(DAYS + 1).keys()].map(act), pas: [...Array(DAYS + 1).keys()].map(pas), t0 };
  };
  let r = go(true); const responded = pre || r.p[r.t0] > 0; if (!responded) r = go(false);
  const ill = r.p.filter(v => v >= ILL).length, onset = responded ? r.t0 : null;
  return Object.assign(r, { ill, onset, memory: pre || responded, peakP: Math.max(...r.p), peakA: Math.round(Math.max(...r.act)) });
}
function chart(vals, x, y, w, h, o) {
  const X = d => x + d / DAYS * w, Y = o.log ? v => y + h - Math.max(0, Math.log10(Math.max(1, v)) / 3) * h : v => y + h - Math.min(1, v / o.max) * h;
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fafbfc" stroke="#e0e6ea"/>`;
  (o.log ? [1, 10, 100, 1000] : [0, 500, 1000]).forEach(v => g += `<line x1="${x}" y1="${Y(v)}" x2="${x + w}" y2="${Y(v)}" stroke="#eceff1"/>${T(x - 6, Y(v) + 4, v, { s: 10, c: "#90a4ae", a: "end" })}`);
  [0, 5, 10, 15, 20].forEach(d => g += T(X(d), y + h + 14, d, { s: 10, c: "#90a4ae" }));
  if (o.line) g += `<line x1="${x}" y1="${Y(o.line)}" x2="${x + w}" y2="${Y(o.line)}" stroke="#c62828" stroke-dasharray="6 4"/>${T(x + w - 4, Y(o.line) - 5, "ill above this line", { s: 10, c: "#c62828", a: "end" })}`;
  o.series.forEach(sr => { const pts = sr.v.map((v, d) => X(d).toFixed(1) + "," + Y(v).toFixed(1)).join(" "); g += `<polyline points="${pts}" fill="none" stroke="${sr.c}" stroke-width="2.5" ${sr.dash ? 'stroke-dasharray="5 4"' : ""}/>`; });
  g += T(x, y - 8, o.title, { s: 12, c: "#37474f", a: "start" });
  return g;
}
function antibody(x, y, ag, sc, col) { sc = sc || 1; const tip = { tri: "l6,-10 l6,10", sq: "v-10 h12 v10", zig: "l4,-8 l4,8 l4,-8", round: "a6,6 0 0 1 12,0" }[ag];
  return `<g transform="translate(${x},${y}) scale(${sc})" fill="none" stroke="${col || "#1565c0"}" stroke-width="4" stroke-linecap="round"><path d="M0,30 V0 L-18,-22 M0,0 L18,-22"/><path d="M-30,-30 ${tip}" transform="rotate(-40 -24 -30)"/><path d="M12,-34 ${tip}" transform="rotate(40 18 -30)"/></g>`; }
function pathogen(x, y, k, sc) { const P = PATH[k]; sc = sc || 1; const ag = { tri: "M-5,0 l5,-9 l5,9z", sq: "M-5,0 v-9 h10 v9z", zig: "M-6,0 l3,-8 l3,8 l3,-8 l3,8", round: "M-6,0 a6,6 0 0 1 12,0z" }[P.ag];
  let g = `<g transform="translate(${x},${y}) scale(${sc})">`;
  g += P.virus ? `<circle r="22" fill="${P.col}" opacity=".85"/>` : `<rect x="-30" y="-15" width="60" height="30" rx="15" fill="${P.col}" opacity=".85"/>`;
  for (let i = 0; i < 6; i++) { const a = i * 60, rr = P.virus ? 22 : 18; g += `<g transform="rotate(${a}) translate(0,${-rr})"><path d="${ag}" fill="${P.col}" stroke="#fff" stroke-width="1.5"/></g>`; }
  return g + "</g>"; }
function render(s) {
  const m = model(s), show = s.reveal;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  if (show) {
    g += chart(m.p, 70, 52, 450, 150, { log: true, line: ILL, title: "Pathogens in the body (log scale)", series: [{ v: m.p, c: PATH[s.path].col }] });
    const ser = [{ v: m.act, c: "#1565c0" }]; if (s.inj) ser.push({ v: m.pas, c: "#00897b", dash: true });
    g += chart(m.act, 70, 248, 450, 140, { max: 1300, title: "Antibodies in the blood" + (s.inj ? " (dashed = injected)" : ""), series: ser });
    g += T(295, 420, "days after infection", { s: 11, c: "#78909c" });
  } else g += pathogen(285, 190, s.path, 2.2) + T(285, 300, PATH[s.path].name, { s: 16, c: "#37474f" }) + T(285, 400, "press ▶ to start the infection", { s: 13, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "PATIENT RECORD", { s: 13, c: "#37474f" })}`;
  g += T(137, 56, PATH[s.path].name, { s: 13, c: PATH[s.path].col }) + T(137, 76, VAC[s.vac] + (s.abx ? " · antibiotics" : "") + (s.inj ? " · antibody injection" : ""), { s: 11, c: "#78909c" });
  if (show) {
    g += T(137, 112, m.ill ? `🤒 ill for ${m.ill} days` : "🙂 no illness", { s: 18, c: m.ill ? "#c62828" : "#2e7d32" });
    g += T(137, 142, m.onset != null ? `own antibodies appear: day ${m.onset}` : "own antibodies: none made", { s: 13, c: "#37474f" });
    g += T(137, 164, `antibody peak: ${m.peakA} units`, { s: 13, c: "#37474f" }) + T(137, 186, `pathogen peak: ${fmt(Math.round(m.peakP * 10) / 10)} units`, { s: 13, c: "#37474f" });
    g += T(137, 214, m.memory ? `🧠 memory cells for ${PATH[s.path].short}: YES` : `🧠 memory cells for ${PATH[s.path].short}: NO`, { s: 13, c: m.memory ? "#2e7d32" : "#c62828" });
  } else g += T(137, 150, "?", { s: 30, c: "#90a4ae" });
  g += pathogen(80, 300, s.path, 1) + antibody(190, 318, PATH[s.path].ag, 1.1) + T(137, 370, "each antibody fits ONE antigen shape", { s: 11, c: "#546e7a" }) + T(137, 390, "(like a key in a lock)", { s: 11, c: "#90a4ae" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "path", type: "select", label: "Infection", options: Object.keys(PATH).map(v => ({ v, label: PATH[v].name })), lock: lk("path") },
  { id: "vac", type: "select", label: "Vaccinated before?", options: Object.keys(VAC).map(v => ({ v, label: VAC[v] })), lock: lk("vac") },
  { id: "abx", type: "toggle", label: "Give antibiotics (from day 3)", hide: () => lv < 2, lock: lk("abx") },
  { id: "inj", type: "toggle", label: "Inject anti-measles antibodies (day 0)", hide: () => lv < 3, lock: lk("inj") }]; };
const st = o => Object.assign({ path: "measles", vac: "none", abx: false, inj: false }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => { const m = model(s); return (m.ill ? `Ill for ${m.ill} days` : "Not ill") + (m.onset != null ? `; own antibodies from day ${m.onset}` : "") + `; memory cells: ${m.memory ? "yes" : "no"}.`; };
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🛡️ Immunity challenge", prompt: "Set up the patient, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "First infection: B lymphocytes take about a week to make enough antibodies (primary response). Memory cells from a vaccine make antibodies faster and in larger amounts (secondary response). Antibodies only fit their own antigen. Antibiotics kill bacteria, not viruses." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("im-sim", diff, uses, mk);
const C = {
  noIll: () => simQ(1, "A measles infection is coming. Make sure the person does <b>not</b> become ill.", st(), s => ok(!model(s).ill, "The measles vaccine made memory cells — a fast secondary response stops the virus.", said(s)), { vac: "measles" }, { lock: ["path"], wrong: { vac: "fluA" } }),
  wrongVac: () => simQ(1, "Show that the <b>flu A vaccine</b> gives <b>no</b> protection against <b>measles</b>.", st(), s => ok(s.vac === "fluA" && model(s).ill > 0, "Flu A antibodies do not fit measles antigens, so the person is still ill.", s.vac !== "fluA" ? "Choose the flu A vaccine." : said(s)), { vac: "fluA" }, { lock: ["path"], wrong: { vac: "measles" } }),
  day2: () => simQ(1, "Flu A infection: make the person's own antibodies appear by <b>day 2</b>.", st({ path: "fluA" }), s => ok(model(s).onset != null && model(s).onset <= 2, "Memory cells from the flu A vaccine respond within 2 days.", said(s)), { vac: "fluA" }, { lock: ["path"], wrong: { vac: "none" } }),
  slow: () => simQ(1, "Show the slow <b>primary response</b>: own antibodies only appear after about a <b>week</b>.", st({ vac: "measles" }), s => ok(model(s).onset === 7, "No memory cells: it takes 7 days to make the right antibodies — so the person is ill.", said(s)), { vac: "none" }, { lock: ["path"], wrong: { vac: "measles" } }),
  fluB: () => simQ(2, "This person had the <b>flu A vaccine</b>. Choose a flu virus that <b>still makes them ill</b>.", st({ path: "fluA", vac: "fluA" }), s => ok(s.path === "fluB" && model(s).ill > 0, "Flu B has different antigens (it changed), so flu A memory cells don't recognise it.", said(s)), { path: "fluB" }, { lock: ["vac", "abx"], wrong: { path: "fluA" } }),
  abxB: () => simQ(2, "<b>Strep</b> infection, no vaccine. Stop the person becoming ill.", st({ path: "strep" }), s => ok(!model(s).ill, "Antibiotics kill bacteria before they reach harmful numbers.", said(s)), { abx: true }, { lock: ["path", "vac"], wrong: { abx: false } }),
  abxV: () => simQ(2, "Show that antibiotics <b>don't</b> work on viruses: give antibiotics for a <b>virus</b> infection and the person is still ill.", st({ path: "strep" }), s => ok(PATH[s.path].virus && s.abx && model(s).ill > 0, "Viruses have no cell wall or ribosomes for antibiotics to attack.", !s.abx ? "Give the antibiotics." : said(s)), { path: "fluA", abx: true }, { lock: ["vac"], wrong: { path: "strep", abx: true } }),
  longest: () => simQ(2, "No vaccine. Choose the infection (and treatment) that makes the person ill for the <b>longest</b> time.", st(), s => ok(model(s).ill === 7, "Strep bacteria multiply faster (×2.5 a day), so they reach higher numbers: ill for 7 days.", said(s)), { path: "strep" }, { lock: ["vac"], wrong: { path: "fluB" } }),
  inj: () => simQ(3, "Measles is coming and there is no time to vaccinate. Protect the person <b>straight away</b> — this is passive immunity.", st(), s => ok(!model(s).ill && s.inj && s.vac !== "measles", "Injected antibodies work at once, but no memory cells are made — protection fades.", s.vac === "measles" ? "That is a vaccine (active immunity). Use ready-made antibodies." : said(s)), { inj: true }, { lock: ["path", "abx"], wrong: { vac: "measles" } }),
  mem: () => simQ(3, "Protect against measles <b>and</b> make sure the person has <b>memory cells</b> for later.", st({ inj: true }), s => ok(!model(s).ill && model(s).memory, "A vaccine gives active immunity: memory cells last for years.", said(s)), { vac: "measles" }, { lock: ["path", "abx"], wrong: { vac: "fluA" } }),
  injFlu: () => simQ(3, "Show that anti-measles antibodies <b>do not</b> protect against <b>flu A</b>.", st(), s => ok(s.inj && s.path === "fluA" && model(s).ill > 0, "Antibodies are specific: they only bind measles antigens.", !s.inj ? "Inject the antibodies." : said(s)), { path: "fluA", inj: true }, { lock: ["vac", "abx"], wrong: { path: "measles", inj: true } }),
  strep: () => simQ(3, "This person had the <b>measles vaccine</b> and now has a <b>Strep</b> infection. Keep them from becoming ill.", st({ path: "strep", vac: "measles" }), s => ok(!model(s).ill, "Only antibiotics help here — measles memory cells and antibodies don't fit Strep.", said(s)), { abx: true }, { lock: ["path", "vac"], wrong: { abx: false, inj: true } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const CELL = {
  phago: { nm: "phagocyte", d: (x, y) => `<path d="M${x - 50},${y} C${x - 55},${y - 45} ${x + 30},${y - 60} ${x + 45},${y - 15} C${x + 60},${y + 30} ${x + 5},${y + 50} ${x - 25},${y + 35} Z" fill="#fff3e0" stroke="#ef6c00" stroke-width="3"/><ellipse cx="${x - 12}" cy="${y + 5}" rx="16" ry="11" fill="#ffcc80"/><rect x="${x + 14}" y="${y - 22}" width="26" height="12" rx="6" fill="#2e7d32"/><rect x="${x + 22}" y="${y + 6}" width="26" height="12" rx="6" fill="#2e7d32"/>` },
  bcell: { nm: "B lymphocyte (plasma cell)", d: (x, y) => `<circle cx="${x - 20}" cy="${y}" r="38" fill="#e3f2fd" stroke="#1565c0" stroke-width="3"/><circle cx="${x - 20}" cy="${y}" r="24" fill="#90caf9"/>${antibody(x + 40, y - 20, "tri", 0.55)}${antibody(x + 52, y + 26, "tri", 0.55)}` },
  rbc: { nm: "red blood cell", d: (x, y) => `<ellipse cx="${x}" cy="${y}" rx="46" ry="40" fill="#e53935"/><ellipse cx="${x}" cy="${y}" rx="22" ry="18" fill="#c62828"/>` },
  plt: { nm: "platelets", d: (x, y) => `<path d="M${x - 30},${y - 10} l14,-6 l8,12 l-10,10z M${x + 10},${y + 14} l16,-4 l4,14 l-14,4z M${x + 4},${y - 26} l10,2 l-2,12 l-10,-4z" fill="#ce93d8" stroke="#8e24aa" stroke-width="2"/>` }
};
const D = {
  pick: diff => E.diaT("im-pick", diff, 2, () => {
    if (diff === 1) { const pool = E.shuffle(Object.keys(CELL)), ask = choice(["bcell", "phago"]);
      return { kind: "pick", title: "👆 Blood cells", prompt: ask === "bcell" ? "Click the cell that <b>makes antibodies</b>." : "Click the cell that <b>engulfs and digests</b> pathogens (phagocytosis).", answer: ["k" + pool.indexOf(ask)], names: Object.fromEntries(pool.map((k, i) => ["k" + i, CELL[k].nm])),
        visual: s2 => svgW(pool.map((k, i) => { const x = 15 + i * 212; return card(x, CELL[k].d(x + 98, 130) + T(x + 98, 60, "Cell " + "ABCD"[i], { s: 15, c: "#37474f" }), "k" + i, s2); }).join("")),
        explain: "Lymphocytes (B cells) make antibodies; phagocytes engulf pathogens; red cells carry oxygen; platelets help clotting.", summary: "White blood cells" }; }
    if (diff === 2) { const ks = E.shuffle(["prim", "sec", "pas", "none"]), ask = choice(["sec", "pas"]);
      const cv = { prim: model(st()).act, sec: model(st({ vac: "measles" })).act, pas: model(st({ inj: true })).pas, none: Array(DAYS + 1).fill(0) };
      const nm = { prim: "primary response", sec: "secondary response", pas: "passive (injected) antibodies", none: "no response" };
      return { kind: "pick", title: "👆 Antibody graphs", prompt: ask === "sec" ? "Click the graph of a <b>secondary response</b> (memory cells)." : "Click the graph of <b>passive immunity</b> (antibodies injected on day 0).", answer: ["k" + ks.indexOf(ask)], names: Object.fromEntries(ks.map((k, i) => ["k" + i, nm[k]])),
        visual: s2 => svgW(ks.map((k, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 46, "Graph " + "ABCD"[i], { s: 15, c: "#37474f" }) + chart(cv[k], x + 38, 80, 145, 150, { max: 1100, title: "", series: [{ v: cv[k], c: "#1565c0" }] }) + T(x + 110, 268, "days 0–20", { s: 10, c: "#90a4ae" }), "k" + i, s2); }).join("")),
        explain: "Secondary: fast, very high. Primary: slow and low. Passive: high at once, then falls (no memory).", summary: "Immune responses" }; }
    const k = choice(Object.keys(PATH)), tips = E.shuffle(["tri", "sq", "zig", "round"]);
    return { kind: "pick", title: "👆 Lock and key", prompt: `Click the antibody that will bind to this <b>${PATH[k].name}</b>.`, answer: ["k" + tips.indexOf(PATH[k].ag)], names: Object.fromEntries(tips.map((a, i) => ["k" + i, "antibody " + "ABCD"[i]])),
      visual: s2 => svgW(`<rect x="15" y="15" width="150" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${pathogen(90, 150, k, 1.6)}${T(90, 255, "antigens", { s: 12, c: "#546e7a" })}` + tips.map((a, i) => { const x = 180 + i * 168; return `<g class="pk" data-k="k${i}"><rect x="${x}" y="15" width="155" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${antibody(x + 77, 170, a, 1.7)}${T(x + 77, 60, "Antibody " + "ABCD"[i], { s: 14, c: "#37474f" })}<rect x="${x}" y="15" width="155" height="270" rx="14" fill="none" ${E.ring(s2["k" + i])}/></g>`; }).join("")),
      explain: "The antibody's binding sites are complementary to one antigen shape only — it is specific.", summary: "Specificity" };
  }),
  num: diff => E.diaT("im-num", diff, 2, () => {
    if (diff === 1) { const n = choice([1, 2, 5, 10]), h = choice([1, 2, 3]), ans = n * Math.pow(2, 3 * h);
      return { kind: "num", title: "🧮 Bacteria multiply", prompt: `<b>${n}</b> bacteri${n === 1 ? "um divides" : "a divide"} every <b>20 minutes</b>. How many bacteria after <b>${h} hour${h > 1 ? "s" : ""}</b>?`, visual: render(st({ path: "strep" })), fields: [{ label: "Number of bacteria", unit: "", answer: ans, tol: 0 }], explain: `${h} h = ${3 * h} divisions: ${n} × 2^${3 * h} = ${ans}.`, summary: "Exponential growth" }; }
    if (diff === 2) { const c = choice([["measles", 15], ["polio", 6], ["flu", 2], ["mumps", 5]]), ans = Math.round((1 - 1 / c[1]) * 1000) / 10;
      return { kind: "num", title: "🧮 Herd immunity", prompt: `Each person with ${c[0]} infects about <b>R₀ = ${c[1]}</b> others. The fraction that must be immune for herd immunity is 1 − 1/R₀. Give it as a percentage.`, visual: render(st({ vac: "measles", reveal: true })), fields: [{ label: "Must be immune", unit: "%", answer: ans, tol: 0.5 }], explain: `1 − 1/${c[1]} = ${fmt(ans)} %.`, summary: "Herd immunity" }; }
    const t = choice([5, 10, 15, 20]), ans = Math.round(300 / Math.pow(2, t / 5) * 100) / 100;
    return { kind: "num", title: "🧮 Passive antibodies fade", prompt: `<b>300 units</b> of antibodies are injected. Their half-life in the blood is <b>5 days</b>. How many units are left after <b>${t} days</b>?`, visual: render(st({ inj: true, reveal: true })), fields: [{ label: "Antibodies left", unit: "units", answer: ans, tol: 0.5 }], explain: `${t / 5} half-lives: 300 ÷ 2^${t / 5} = ${fmt(ans)} units.`, summary: "Half-life" };
  }),
  mcq: diff => E.diaT("im-mcq", diff, 2, () => { const q = choice([
      { ask: "What is an antigen?", ok: "A molecule on a pathogen's surface that the immune system recognises", bad: ["A white blood cell", "A medicine that kills bacteria", "A type of red blood cell"], ex: "Antibodies bind to complementary antigens." },
      { ask: "Why is the second infection by the same pathogen usually mild or unnoticed?", ok: "Memory cells make antibodies faster and in larger amounts", bad: ["The pathogen is weaker the second time", "The body is warmer", "Red blood cells kill it"], ex: "This secondary response destroys the pathogen before symptoms." },
      { ask: "A vaccine usually contains…", ok: "dead or weakened pathogens (or their antigens)", bad: ["antibiotics", "ready-made antibodies only", "white blood cells"], ex: "The antigens trigger a primary response and memory cells, without illness." },
      { ask: "Why is a new flu vaccine needed most years?", ok: "Flu viruses mutate and change their antigens", bad: ["The old vaccine becomes poisonous", "Memory cells all die after a year", "Flu becomes a bacterium"], ex: "New antigens are not recognised by old memory cells." },
      { ask: "Why should antibiotics not be used for a cold?", ok: "Colds are caused by viruses, and overuse helps bacteria become resistant", bad: ["Antibiotics make colds worse", "Antibiotics only work on fungi", "Colds are caused by bacteria that are too small"], ex: "Antibiotics target bacterial structures; resistance spreads with misuse." },
      { ask: "Passive immunity (injected antibodies) is…", ok: "immediate but short-lived, because no memory cells are made", bad: ["slow but life-long", "the same as a vaccine", "only for bacteria"], ex: "Babies get passive immunity from breast milk." }]);
    return { kind: "mcq", title: "📘 Immunity ideas", prompt: "Think about antigens, antibodies and memory cells.", visual: render(st({ path: choice(Object.keys(PATH)), vac: choice(Object.keys(VAC)), reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Immunity" }; })
};
const LEVELS = {
  1: { intro: "Infect a patient and watch the pathogens and antibodies. Compare a first infection with one after a vaccine.", pool: () => [S(1, 1, C.noIll), S(2, 1, C.wrongVac), S(2, 1, C.day2), S(3, 1, C.slow), D.pick(1), D.mcq(2), D.num(1)] },
  2: { intro: "Antibodies are specific, and antibiotics only work on bacteria. Find out what protects whom.", pool: () => [S(1, 1, C.abxB), S(2, 1, C.fluB), S(2, 1, C.abxV), S(3, 1, C.longest), D.pick(2), D.num(2), D.mcq(3)] },
  3: { intro: "Active immunity (vaccine, memory cells) versus passive immunity (injected antibodies).", pool: () => [S(1, 1, C.inj), S(2, 1, C.mem), S(3, 1, C.injFlu), S(3, 1, C.strep), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose an infection, a vaccine and treatments. Press ▶ to follow the patient for 20 days.",
  state: () => st(), controls: () => ctls(3), render, run, runLabel: "▶ Infect",
  goals: () => [{ txt: "Make the patient ill (primary response)", test: (s, m) => m.i }, { txt: "Protect a patient with a vaccine", test: (s, m) => m.v }, { txt: "Try antibiotics on a bacterial infection", test: (s, m) => m.a }],
  track: (s, m, ran) => { if (!ran) return; const r = model(s); if (r.ill) m.i = 1; if (!r.ill && s.vac === s.path) m.v = 1; if (s.abx && s.path === "strep") m.a = 1; },
  facts: () => "📘 Edward <b>Jenner</b> made the first vaccine in 1796 using cowpox. Smallpox was declared wiped out in 1980 thanks to vaccination."
});
E.start({ labId: "immune", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🛡️", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🛡️", "💉", "🧬", "✨"],
  exploreDemo: () => [{ set: { path: "measles", vac: "none" }, run: true }, { set: { vac: "measles" }, run: true }, { set: { path: "strep", vac: "none", abx: true }, run: true }] });
})();
