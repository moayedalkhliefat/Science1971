"use strict";
// ===== Bacterial Growth & Antibiotics — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const GEN = { 4: Infinity, 25: 1, 37: 0.33, 60: -1 }; // generation time (h); negative = dying
const sci = x => { if (x < 1) return "0"; const e = Math.floor(Math.log10(x)), m = Math.round(x / Math.pow(10, e) * 10) / 10; return e < 3 ? String(Math.round(x)) : (m === 10 ? "10" : fmt(m) + " × 10") + "^" + e; };
const sup = s => s.replace(/\^(\d+)/, (a, d) => d.split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join(""));
const big = x => sup(sci(x));
// hourly populations: S (sensitive), Rp (penicillin-resistant), Rt (tetracycline-resistant)
function model(s) {
  const K = s.nut === "high" ? 1e9 : 1e7; let S = s.n0, P = s.lv >= 3 ? s.n0 * 1e-3 : 0, Q = s.lv >= 3 ? s.n0 * 1e-3 : 0; const out = [[S, P, Q]];
  for (let h = 1; h <= 24; h++) { for (let k = 0; k < 10; k++) { const t = h - 1 + k / 10, g = GEN[s.T];
      const r = g === Infinity ? 0 : g < 0 ? -1.2 : t < 2 ? 0 : Math.log(2) / g, lg = r > 0 ? 1 - (S + P + Q) / K : 1, base = r * lg;
      let rS = base, rP = base, rQ = base;
      const eff = d => d === 0.5 ? base * 0.5 : d === 1 ? Math.min(0, base) : -0.8;
      if (s.abx !== "none" && t >= s.tA && r >= 0) { if (s.abx === "pen" || s.abx === "both") { rS = eff(s.dose); rQ = eff(s.dose); } if (s.abx === "tet" || s.abx === "both") { rS = Math.min(rS, eff(s.dose)); rP = eff(s.dose); } }
      S *= Math.exp(rS * 0.1); P *= Math.exp(rP * 0.1); Q *= Math.exp(rQ * 0.1); if (S < 0.5) S = 0; if (P < 0.5) P = 0; if (Q < 0.5) Q = 0; }
    out.push([S, P, Q]); }
  return out;
}
const tot = (m, h) => m[h][0] + m[h][1] + m[h][2];
function graph(m, x, y, w, h, o) { o = o || {};
  const X = t => x + t / 24 * w, Y = v => y + h - Math.min(10, Math.log10(Math.max(1, v))) / 10 * h;
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fafbfc" stroke="#e0e6ea"/>`;
  if (!o.mini) { [0, 2, 4, 6, 8, 10].forEach(e => g += `<line x1="${x}" y1="${Y(Math.pow(10, e))}" x2="${x + w}" y2="${Y(Math.pow(10, e))}" stroke="#eceff1"/>${T(x - 6, Y(Math.pow(10, e)) + 4, e ? "10" + String(e).split("").map(d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("") : "1", { s: 10, c: "#90a4ae", a: "end" })}`); [0, 6, 12, 18, 24].forEach(t => g += T(X(t), y + h + 14, t + " h", { s: 10, c: "#90a4ae" })); }
  if (o.tA != null) g += `<rect x="${X(o.tA)}" y="${y}" width="${x + w - X(o.tA)}" height="${h}" fill="#e1bee7" opacity=".25"/>` + (o.mini ? "" : T(X(o.tA) + 4, y + 14, "antibiotic", { s: 10, c: "#6a1b9a", a: "start" }));
  const line = (f, c, d) => `<polyline points="${m.map((v, t) => X(t).toFixed(1) + "," + Y(f(v)).toFixed(1)).join(" ")}" fill="none" stroke="${c}" stroke-width="${o.mini ? 2.5 : 3}" ${d ? 'stroke-dasharray="6 4"' : ""}/>`;
  if (o.split) g += line(v => v[0], "#1e88e5") + line(v => v[1], "#e53935") + line(v => v[2], "#fb8c00");
  else g += line(v => v[0] + v[1] + v[2], "#2e7d32");
  return g;
}
function render(s) {
  const show = s.reveal, m = model(s), split = s.lv >= 3;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(285, 44, "Number of bacteria (log scale) over 24 hours", { s: 13, c: "#37474f" })}`;
  g += show ? graph(m, 80, 60, 440, 300, { tA: s.abx !== "none" ? s.tA : null, split }) : `<rect x="80" y="60" width="440" height="300" fill="#fafbfc" stroke="#e0e6ea"/>` + T(300, 215, "press ▶ to incubate", { s: 14, c: "#90a4ae" });
  if (show && split) g += `<line x1="90" y1="398" x2="114" y2="398" stroke="#1e88e5" stroke-width="3"/>${T(118, 402, "not resistant", { s: 11, c: "#37474f", a: "start" })}<line x1="230" y1="398" x2="254" y2="398" stroke="#e53935" stroke-width="3"/>${T(258, 402, "penicillin-resistant", { s: 11, c: "#37474f", a: "start" })}<line x1="390" y1="398" x2="414" y2="398" stroke="#fb8c00" stroke-width="3"/>${T(418, 402, "tetracycline-resistant", { s: 11, c: "#37474f", a: "start" })}`;
  if (show && s.lv === 1 && s.T !== 60 && s.T !== 4) g += T(100, 345, "lag", { s: 11, c: "#78909c" }) + T(200, 200, "log (exponential)", { s: 11, c: "#78909c" }) + T(420, 90, "stationary", { s: 11, c: "#78909c" });
  // dish + readouts
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "CULTURE", { s: 13, c: "#37474f" })}${T(137, 50, s.T + " °C · " + s.nut + " nutrients · start " + s.n0, { s: 11, c: "#78909c" })}`;
  g += `<circle cx="137" cy="120" r="52" fill="#fff8e1" stroke="#bcaaa4" stroke-width="3"/>`;
  if (show) { const n = Math.min(40, Math.round(Math.log10(Math.max(1, tot(m, 24))) * 4)); for (let i = 0; i < n; i++) { const a = i * 2.39, r = 8 + (i * 17) % 40; const sp = split ? m[24][1] / Math.max(1, tot(m, 24)) : 0; g += `<circle cx="${137 + Math.cos(a) * r}" cy="${120 + Math.sin(a) * r}" r="3.5" fill="${split && i / n < sp ? "#e53935" : "#8bc34a"}"/>`; }
    g += T(137, 200, "after 6 h: " + big(tot(m, 6)), { s: 13, c: "#37474f" }) + T(137, 222, "after 12 h: " + big(tot(m, 12)), { s: 13, c: "#37474f" }) + T(137, 246, "after 24 h: " + big(tot(m, 24)), { s: 15, c: "#2e7d32" });
    if (split) g += T(137, 272, "resistant at 24 h: " + (tot(m, 24) ? Math.round((m[24][1] + m[24][2]) / tot(m, 24) * 100) : 0) + "%", { s: 13, c: "#c62828" }); }
  g += T(137, 316, s.T === 37 ? "generation time ≈ 20 min" : s.T === 25 ? "generation time ≈ 60 min" : s.T === 4 ? "too cold to divide" : "too hot — enzymes denature", { s: 11, c: "#546e7a" });
  if (s.abx !== "none") g += T(137, 340, { pen: "penicillin", tet: "tetracycline", both: "penicillin + tetracycline" }[s.abx] + " at " + s.dose + "× MIC from " + s.tA + " h", { s: 11, c: "#6a1b9a" });
  g += T(137, 366, "MIC = lowest dose that stops growth", { s: 10, c: "#90a4ae" }) + T(137, 384, "N = N₀ × 2ⁿ  (n = generations)", { s: 11, c: "#37474f" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "T", type: "choice", label: "Temperature", options: [4, 25, 37, 60].map(v => ({ v, label: v + " °C" })), lock: lk("T") },
  { id: "nut", type: "choice", label: "Nutrients", options: [{ v: "low", label: "low" }, { v: "high", label: "high" }], lock: lk("nut") },
  { id: "abx", type: "choice", label: "Antibiotic", options: [{ v: "none", label: "none" }, { v: "pen", label: "penicillin" }].concat(lv >= 3 ? [{ v: "tet", label: "tetracycline" }, { v: "both", label: "both" }] : []), hide: () => lv < 2, lock: lk("abx") },
  { id: "dose", type: "choice", label: "Dose", options: [0.5, 1, 4].map(v => ({ v, label: v + "× MIC" })), hide: s => lv < 2 || s.abx === "none", lock: lk("dose") },
  { id: "tA", type: "choice", label: "Add it at", options: [2, 4, 8, 12].map(v => ({ v, label: v + " h" })), hide: s => lv < 2 || s.abx === "none", lock: lk("tA") }]; };
const st = (lv, o) => Object.assign({ lv, T: 37, nut: "high", n0: 1000, abx: "none", dose: 4, tA: 4 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => { const m = model(s); return `After 24 h: ${big(tot(m, 24))} bacteria` + (s.lv >= 3 && tot(m, 24) ? `, ${Math.round((m[24][1] + m[24][2]) / tot(m, 24) * 100)}% resistant.` : "."); };
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🦠 Bacteria challenge", prompt: "Set up the culture, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Bacteria divide by binary fission: warm (37 °C) and well fed → fast exponential growth until nutrients run out (stationary phase). Antibiotics below the MIC only slow growth; at the MIC they stop it; above it they kill. Resistant bacteria survive and take over — natural selection." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("bc-sim", diff, uses, mk);
const C = {
  fast: () => simQ(1, "Make the bacteria grow <b>fastest</b>.", st(1, { T: 25 }), s => ok(s.T === 37, "37 °C — body temperature — is the optimum for these bacteria: they divide every 20 minutes.", said(s)), { T: 37 }, { lock: ["nut"], wrong: { T: 25 } }),
  fridge: () => simQ(1, "<b>Stop</b> the bacteria growing <b>without killing</b> them — like a fridge.", st(1), s => ok(Math.abs(tot(model(s), 24) - s.n0) < 1, "4 °C: enzymes work too slowly for the bacteria to divide — they are not dead.", said(s)), { T: 4 }, { lock: ["nut"], wrong: { T: 25 } }),
  kill: () => simQ(1, "<b>Kill</b> the bacteria using temperature (as in pasteurising).", st(1), s => ok(tot(model(s), 24) === 0, "60 °C denatures their enzymes and kills them.", said(s)), { T: 60 }, { lock: ["nut"], wrong: { T: 37 } }),
  nut: () => simQ(1, "Make the <b>stationary phase</b> reach 10⁹ bacteria.", st(1, { nut: "low" }), s => ok(tot(model(s), 24) > 9e8, "More nutrients → the population grows until 10⁹ before food runs out.", said(s)), { nut: "high" }, { lock: ["T"], wrong: { nut: "low" } }),
  k4: () => simQ(2, "Add penicillin at 4 h. Choose the dose that makes the number fall <b>below 100</b> by 24 h.", st(2, { abx: "pen", dose: 1 }), s => ok(tot(model(s), 24) < 100, "4× MIC: penicillin kills the bacteria (bactericidal).", said(s)), { dose: 4 }, { lock: ["T", "nut", "abx", "tA"], wrong: { dose: 1 } }),
  stat: () => simQ(2, "Add penicillin at 4 h. Choose the dose that <b>stops growth</b> but does <b>not</b> reduce the number.", st(2, { abx: "pen", dose: 4 }), s => { const m = model(s); return ok(tot(m, 24) > 0 && Math.abs(tot(m, 24) / tot(m, 4) - 1) < 0.05, "1× MIC: the minimum inhibitory concentration just stops growth.", said(s)); }, { dose: 1 }, { lock: ["T", "nut", "abx", "tA"], wrong: { dose: 4 } }),
  late: () => simQ(2, "4× MIC penicillin. Find the <b>latest</b> time you can add it and still get <b>below 1000</b> bacteria by 24 h.", st(2, { abx: "pen", tA: 2 }), s => ok(s.tA === 8 && tot(model(s), 24) < 1000, "8 h. Added at 12 h, there are already 10⁹ bacteria — too many to clear in time.", tot(model(s), 24) >= 1000 ? said(s) : "That works — but a later time also works."), { tA: 8 }, { lock: ["T", "nut", "abx", "dose"], wrong: { tA: 12 } }),
  low: () => simQ(2, "Show why a <b>too-low dose</b> is useless: the bacteria still reach 10⁹ even with penicillin.", st(2, { abx: "pen", dose: 4 }), s => ok(s.abx !== "none" && tot(model(s), 24) > 9e8, "0.5× MIC only slows them down — the infection carries on.", said(s)), { dose: 0.5 }, { lock: ["T", "nut", "abx", "tA"], wrong: { dose: 1 } }),
  sel: () => simQ(3, "Use <b>penicillin</b> (4× MIC) and see who survives: make <b>most</b> of the bacteria at 24 h resistant.", st(3), s => { const m = model(s); return ok(tot(m, 24) > 0 && m[24][1] / tot(m, 24) > 0.5, "Penicillin kills the others; the few penicillin-resistant bacteria multiply — natural selection.", said(s)); }, { abx: "pen" }, { lock: ["T", "nut", "dose", "tA"], wrong: { abx: "none" } }),
  both: () => simQ(3, "This culture has <b>two</b> kinds of resistant bacteria. <b>Kill every type</b>.", st(3, { abx: "pen" }), s => ok(tot(model(s), 24) === 0, "Using both antibiotics together (combination therapy) leaves no survivors.", said(s)), { abx: "both" }, { lock: ["T", "nut", "dose", "tA"], wrong: { abx: "pen" } }),
  tetW: () => simQ(3, "Choose one antibiotic so that the <b>tetracycline-resistant</b> bacteria take over.", st(3), s => { const m = model(s); return ok(tot(m, 24) > 0 && m[24][2] / tot(m, 24) > 0.5, "Using tetracycline selects for bacteria that resist it.", said(s)); }, { abx: "tet" }, { lock: ["T", "nut", "dose", "tA"], wrong: { abx: "pen" } }),
  sub: () => simQ(3, "Penicillin is being used. Choose a dose so the <b>non-resistant</b> bacteria <b>survive</b> too (an incomplete treatment).", st(3, { abx: "pen" }), s => ok(s.abx === "pen" && model(s)[24][0] > 1e7, "At 0.5× MIC even the sensitive bacteria keep growing — that's how resistance spreads without curing.", said(s)), { dose: 0.5 }, { lock: ["T", "nut", "abx", "tA"], wrong: { dose: 4 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("bc-pick", diff, 2, () => {
    if (diff === 1) { const ph = E.shuffle(["lag", "log", "stat", "death"]), pos = { lag: [270, 235], log: [380, 150], stat: [520, 62], death: [680, 120] }, NM = { lag: "lag phase", log: "log (exponential) phase", stat: "stationary phase", death: "death phase" }, ask = choice(["lag", "log", "stat", "death"]);
      const Q = { lag: "the bacteria are getting ready but <b>not yet dividing</b>", log: "the number <b>doubles</b> at a steady rate", stat: "births and deaths are <b>balanced</b>", death: "nutrients are used up and <b>more die than are made</b>" };
      return { kind: "pick", title: "👆 Growth curve", prompt: "Click the phase where " + Q[ask] + ".", answer: ["k" + ph.indexOf(ask)], names: Object.fromEntries(ph.map((p, i) => ["k" + i, NM[p]])),
        visual: s2 => svgW(`<path d="M200,250 H300 C350,250 400,80 470,60 H600 C650,60 700,120 760,170" fill="none" stroke="#2e7d32" stroke-width="4"/><path d="M200,30 V270 H780" fill="none" stroke="#90a4ae" stroke-width="2"/>${T(480, 292, "time", { s: 12, c: "#78909c" })}${T(150, 150, "log N", { s: 12, c: "#78909c" })}` + ph.map((p, i) => `<g class="pk" data-k="k${i}"><circle cx="${pos[p][0]}" cy="${pos[p][1]}" r="20" fill="#5c6bc0" ${E.ring(s2["k" + i])}/>${T(pos[p][0], pos[p][1] + 6, "ABCD"[i], { s: 15, c: "#fff" })}</g>`).join("")),
        explain: "Lag → log (exponential) → stationary → death.", summary: "Growth phases" }; }
    if (diff === 2) { const zones = E.shuffle([0, 6, 12, 20]), ask = choice(["best", "res"]), names = ["P", "T", "S", "E"];
      return { kind: "pick", title: "👆 Antibiotic discs", prompt: ask === "best" ? "Each paper disc holds a different antibiotic. Click the <b>most effective</b> one." : "Click the antibiotic that these bacteria are <b>resistant</b> to.", answer: ["k" + zones.indexOf(ask === "best" ? 20 : 0)], names: Object.fromEntries(zones.map((z, i) => ["k" + i, "disc " + names[i] + " (clear zone " + z * 2 + " mm)"])),
        visual: s2 => svgW(`<circle cx="430" cy="150" r="135" fill="#c5e1a5" stroke="#bcaaa4" stroke-width="4"/>` + zones.map((z, i) => { const x = 430 + [-70, 70, -70, 70][i], y = 150 + [-60, -60, 60, 60][i]; return `<g class="pk" data-k="k${i}"><circle cx="${x}" cy="${y}" r="${12 + z * 1.6}" fill="#fffde7"/><circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="#90a4ae" ${E.ring(s2["k" + i])}/>${T(x, y + 5, names[i], { s: 13, c: "#37474f" })}</g>`; }).join("")),
        explain: "The bigger the clear zone of inhibition, the more effective the antibiotic. No clear zone = resistant.", summary: "Zones of inhibition" }; }
    const cases = E.shuffle([{ k: "sel", s: st(3, { abx: "pen" }), split: true }, { k: "none", s: st(3), split: true }, { k: "both", s: st(3, { abx: "both" }), split: true }, { k: "low", s: st(3, { abx: "pen", dose: 0.5 }), split: true }]);
    return { kind: "pick", title: "👆 Natural selection", prompt: "Blue = not resistant, red/orange = resistant. Click the graph that shows <b>antibiotic resistance being selected</b> (resistant bacteria take over).", answer: ["k" + cases.findIndex(c => c.k === "sel")], names: Object.fromEntries(cases.map((c, i) => ["k" + i, "graph " + "ABCD"[i]])),
      visual: s2 => svgW(cases.map((c, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 44, "Graph " + "ABCD"[i], { s: 15, c: "#37474f" }) + graph(model(c.s), x + 16, 64, 164, 190, { mini: true, split: true, tA: c.s.abx !== "none" ? 4 : null }), "k" + i, s2); }).join("")),
      explain: "After the antibiotic (shaded), the blue line falls but a red line rises to the top: the resistant bacteria have been selected.", summary: "Resistance" };
  }),
  num: diff => E.diaT("bc-num", diff, 2, () => {
    if (diff === 1) { const n0 = choice([10, 50, 100]), g = choice([20, 30]), h = choice([2, 3, 4]), n = h * 60 / g, ans = n0 * Math.pow(2, n);
      return { kind: "num", title: "🧮 Exponential growth", prompt: `<b>${n0}</b> bacteria divide every <b>${g} minutes</b>. How many after <b>${h} hours</b>? (N = N₀ × 2ⁿ)`, visual: render(st(1, { reveal: true })), fields: [{ label: "Number", unit: "bacteria", answer: ans, tol: 0 }], explain: `${h * 60} ÷ ${g} = ${n} generations; ${n0} × 2^${n} = ${ans}.`, summary: "N = N₀2ⁿ" }; }
    if (diff === 2) { const n = choice([6, 8, 10]), t = choice([2, 4]), ans = Math.round(t * 60 / n);
      return { kind: "num", title: "🧮 Generation time", prompt: `A culture grows from <b>1000</b> to <b>${1000 * Math.pow(2, n)}</b> bacteria in <b>${t} hours</b>. Find the mean generation time.`, visual: render(st(1, { reveal: true })), fields: [{ label: "Generation time", unit: "min", answer: ans, tol: 0.5 }], explain: `${1000 * Math.pow(2, n)} ÷ 1000 = 2^${n} → ${n} generations in ${t * 60} min → ${ans} min each.`, summary: "Generation time" }; }
    const d = choice([10, 14, 20, 24]), ans = Math.round(Math.PI * (d / 2) * (d / 2));
    return { kind: "num", title: "🧮 Zone of inhibition", prompt: `The clear zone around an antibiotic disc has a diameter of <b>${d} mm</b>. Find its area (πr²).`, visual: render(st(2, { abx: "pen", reveal: true })), fields: [{ label: "Area", unit: "mm²", answer: ans, tol: 1 }], explain: `r = ${d / 2} mm; π × ${d / 2}² = ${ans} mm².`, summary: "πr²" };
  }),
  mcq: diff => E.diaT("bc-mcq", diff, 2, () => { const q = choice([
      { ask: "Why should you finish a course of antibiotics?", ok: "So all the bacteria are killed and the more resistant ones don't survive and spread", bad: ["So the antibiotic doesn't go to waste", "Antibiotics kill viruses at the end", "It makes your immune system weaker"], ex: "Stopping early leaves the toughest bacteria alive." },
      { ask: "How does antibiotic resistance first appear?", ok: "A random mutation in a bacterium's DNA", bad: ["Bacteria learn from the antibiotic", "The antibiotic changes the bacterium on purpose", "Patients become resistant"], ex: "The antibiotic then selects the mutants." },
      { ask: "Why are agar plates incubated at 25 °C in school labs, not 37 °C?", ok: "To reduce the chance of growing pathogens that infect humans", bad: ["Bacteria die at 37 °C", "Agar melts at 37 °C", "25 °C grows more bacteria"], ex: "Human pathogens grow best near body temperature." },
      { ask: "What causes the stationary phase?", ok: "Nutrients run low and waste builds up, so births = deaths", bad: ["All bacteria die", "The bacteria stop needing food", "The temperature rises"], ex: "The population reaches its carrying capacity." },
      { ask: "Why are doctors careful not to prescribe antibiotics for viral infections?", ok: "They don't work on viruses and overuse speeds up resistance", bad: ["They make viruses stronger", "They are too expensive", "They only work on fungi"], ex: "Unnecessary use gives resistant bacteria an advantage." },
      { ask: "MRSA is dangerous because it is…", ok: "resistant to many common antibiotics", bad: ["a virus", "resistant to soap", "only found in animals"], ex: "Methicillin-resistant Staphylococcus aureus." }]);
    return { kind: "mcq", title: "📘 Microbe ideas", prompt: "Think about growth, antibiotics and natural selection.", visual: render(st(Math.min(3, diff), { reveal: true, abx: diff >= 2 ? "pen" : "none" })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Bacteria" }; })
};
const LEVELS = {
  1: { intro: "Bacteria divide by binary fission. Temperature and nutrients decide how fast — and how far — they grow.", pool: () => [S(1, 1, C.fast), S(2, 1, C.nut), S(2, 1, C.fridge), S(3, 1, C.kill), D.pick(1), D.num(1), D.mcq(2)] },
  2: { intro: "Antibiotics slow, stop or kill bacteria depending on the dose (compared with the MIC) and when they are given.", pool: () => [S(1, 1, C.k4), S(2, 1, C.stat), S(3, 1, C.late), S(3, 1, C.low), D.pick(2), D.num(2), D.mcq(2)] },
  3: { intro: "A few bacteria carry resistance genes. Antibiotics kill the rest — and the resistant ones take over.", pool: () => [S(1, 1, C.sel), S(2, 1, C.both), S(3, 1, C.tetW), S(3, 1, C.sub), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Change the temperature, nutrients and antibiotic. Press ▶ to grow the culture for 24 hours.",
  state: () => st(3), controls: () => ctls(3), render, run, runLabel: "▶ Incubate",
  goals: () => [{ txt: "Grow to more than 10⁸ bacteria", test: (s, m) => m.g }, { txt: "Kill all the bacteria", test: (s, m) => m.k }, { txt: "Let resistant bacteria take over", test: (s, m) => m.r }],
  track: (s, m, ran) => { if (!ran) return; const md = model(s), t = tot(md, 24); if (t > 1e8) m.g = 1; if (t === 0) m.k = 1; if (t > 0 && (md[24][1] + md[24][2]) / t > 0.5) m.r = 1; },
  facts: () => "📘 Alexander <b>Fleming</b> discovered penicillin in 1928 when mould killed bacteria on a forgotten plate. In his 1945 Nobel speech he warned about resistance."
});
E.start({ labId: "bacteria", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🦠", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🦠", "💊", "🧫", "✨"],
  exploreDemo: () => [{ set: { T: 37, nut: "high", abx: "none" }, run: true }, { set: { abx: "both", dose: 4, tA: 4 }, run: true }, { set: { abx: "pen" }, run: true }] });
})();
