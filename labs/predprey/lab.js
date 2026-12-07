"use strict";
// ===== Predator–Prey Populations — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const FOOD = { low: 1000, med: 2000, high: 4000 }, HUNT = { none: 0, some: 0.25, heavy: 0.6 };
// rabbits R and foxes F, yearly values for 40 years (Lotka–Volterra with limited food)
function model(s) {
  let R = s.R0, F = s.F0; const out = [[R, F]]; const a = 1, b = 0.01, c = 0.1, d = 0.5 + HUNT[s.hunt], K = FOOD[s.food];
  for (let y = 1; y <= 40; y++) { for (let k = 0; k < 50; k++) { const dR = a * R * (1 - R / K) - b * R * F, dF = c * b * R * F - d * F; R = Math.max(0, R + dR * 0.02); F = Math.max(0, F + dF * 0.02); if (F < 0.5) F = 0; if (R < 0.5) R = 0; }
    if (s.dis && y === 10) R *= 0.1; out.push([R, F]); }
  return out;
}
const st8 = m => { const Rs = m.map(x => x[0]), Fs = m.map(x => x[1]), avg = a => a.slice(20).reduce((t, v) => t + v, 0) / 21;
  return { Rmax: Math.max(...Rs), Fmax: Math.max(...Fs), R40: Rs[40], F40: Fs[40], aR: avg(Rs), aF: avg(Fs), pR: Rs.indexOf(Math.max(...Rs)), pF: Fs.indexOf(Math.max(...Fs)), Rs, Fs }; };
const stats = s => st8(model(s));
function graph(m, x, y, w, h, o) { o = o || {};
  const X = t => x + t / 40 * w, top = o.top || 2000, Y = v => y + h - Math.min(1, v / top) * h, Yf = v => y + h - Math.min(1, v / (top / 10)) * h;
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fafbfc" stroke="#e0e6ea"/>`;
  if (!o.mini) { [0, 0.5, 1].forEach(f => g += T(x - 6, Y(top * f) + 4, Math.round(top * f), { s: 10, c: "#8d6e63", a: "end" }) + T(x + w + 6, Y(top * f) + 4, Math.round(top * f / 10), { s: 10, c: "#e65100", a: "start" })); [0, 10, 20, 30, 40].forEach(t => g += T(X(t), y + h + 14, t, { s: 10, c: "#90a4ae" })); g += T(x - 30, y - 8, "rabbits", { s: 10, c: "#8d6e63", a: "start" }) + T(x + w + 30, y - 8, "foxes", { s: 10, c: "#e65100", a: "end" }); }
  if (o.dis) g += `<line x1="${X(10)}" y1="${y}" x2="${X(10)}" y2="${y + h}" stroke="#8e24aa" stroke-dasharray="4 3"/>` + (o.mini ? "" : T(X(10) + 4, y + 14, "disease", { s: 10, c: "#8e24aa", a: "start" }));
  g += `<polyline points="${m.map((v, t) => X(t).toFixed(1) + "," + Y(v[0]).toFixed(1)).join(" ")}" fill="none" stroke="#8d6e63" stroke-width="${o.mini ? 2.5 : 3}"/>`;
  g += `<polyline points="${m.map((v, t) => X(t).toFixed(1) + "," + Yf(v[1]).toFixed(1)).join(" ")}" fill="none" stroke="#e65100" stroke-width="${o.mini ? 2.5 : 3}" stroke-dasharray="7 4"/>`;
  return g;
}
function render(s) {
  const show = s.reveal, m = model(s), a = st8(m), top = FOOD[s.food] > 2000 ? 4000 : 2000;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(285, 44, "Rabbits (solid) and foxes (dashed) over 40 years", { s: 13, c: "#37474f" })}`;
  g += show ? graph(m, 80, 70, 410, 290, { top, dis: s.dis }) : `<rect x="80" y="70" width="410" height="290" fill="#fafbfc" stroke="#e0e6ea"/>` + T(285, 220, "press ▶ to run 40 years", { s: 14, c: "#90a4ae" });
  g += T(285, 400, "🐇 × " + s.R0 + " and 🦊 × " + s.F0 + " at the start · food: " + s.food + (s.hunt !== "none" ? " · fox hunting: " + s.hunt : "") + (s.dis ? " · rabbit disease in year 10" : ""), { s: 12, c: "#546e7a" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "POPULATION DATA", { s: 13, c: "#37474f" })}`;
  if (show) g += T(137, 62, "rabbits: peak " + Math.round(a.Rmax) + " (year " + a.pR + ")", { s: 13, c: "#8d6e63" }) + T(137, 84, "foxes: peak " + Math.round(a.Fmax) + " (year " + a.pF + ")", { s: 13, c: "#e65100" }) + T(137, 112, "after 40 years:", { s: 12, c: "#78909c" }) + T(137, 134, Math.round(a.R40) + " rabbits, " + Math.round(a.F40) + " foxes", { s: 15, c: "#37474f" }) + T(137, 160, "average (years 20–40): " + Math.round(a.aR) + " 🐇 · " + Math.round(a.aF) + " 🦊", { s: 11, c: "#546e7a" });
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 230, "More rabbits → foxes have food → more foxes", { s: 10, c: "#37474f" }) + T(137, 248, "More foxes → more rabbits eaten → fewer rabbits", { s: 10, c: "#37474f" }) + T(137, 266, "Fewer rabbits → foxes starve → fewer foxes", { s: 10, c: "#37474f" }) + T(137, 290, "The fox peak comes AFTER the rabbit peak", { s: 11, c: "#e65100" });
  g += T(137, 330, "Food limits the rabbits (carrying capacity:", { s: 10, c: "#78909c" }) + T(137, 346, "low 1000, medium 2000, high 4000)", { s: 10, c: "#78909c" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "R0", type: "range", label: "Rabbits at the start", min: 0, max: 2000, step: 100, nudge: 100, unit: "", lock: lk("R0") },
  { id: "F0", type: "range", label: "Foxes at the start", min: 0, max: 200, step: 10, nudge: 10, unit: "", lock: lk("F0") },
  { id: "food", type: "choice", label: "Food for rabbits", options: ["low", "med", "high"].map(v => ({ v, label: v === "med" ? "medium" : v })), lock: lk("food") },
  { id: "hunt", type: "choice", label: "Fox hunting", options: ["none", "some", "heavy"].map(v => ({ v, label: v })), hide: () => lv < 2, lock: lk("hunt") },
  { id: "dis", type: "toggle", label: "Rabbit disease in year 10", hide: () => lv < 2, lock: lk("dis") }]; };
const st = o => Object.assign({ R0: 300, F0: 20, food: "med", hunt: "none", dis: false }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => { const a = stats(s); return `After 40 years: ${Math.round(a.R40)} rabbits, ${Math.round(a.F40)} foxes (peaks in years ${a.pR} and ${a.pF}).`; };
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🦊 Predator–prey challenge", prompt: "Set up the ecosystem, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Rabbits grow until food limits them; foxes need rabbits to survive. The two populations rise and fall in cycles, with the fox peak lagging behind the rabbit peak. Changing one population (hunting, disease, food) changes the other." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("pp-sim", diff, uses, mk);
const C = {
  noFox: () => simQ(1, "Show what happens with <b>no predators</b>: the rabbits grow until food stops them (about 2000).", st(), s => ok(stats(s).R40 >= 1990, "No foxes → the rabbits reach the carrying capacity set by their food.", said(s)), { F0: 0 }, { lock: ["R0", "food"], wrong: { F0: 10 } }),
  foxDie: () => simQ(1, "Make the <b>foxes die out</b>.", st(), s => ok(stats(s).F40 === 0 && s.F0 > 0, "With no rabbits to eat, the foxes starve.", s.F0 === 0 ? "Start with some foxes." : said(s)), { R0: 0 }, { lock: ["F0", "food"], wrong: { R0: 100 } }),
  boom: () => simQ(1, "Make the rabbits <b>boom</b>: a peak above <b>1300</b>.", st(), s => ok(stats(s).Rmax > 1300, "Lots of rabbits and very few foxes → a big boom before the foxes catch up.", said(s) + ` Peak ${Math.round(stats(s).Rmax)}.`), { R0: 1000, F0: 10 }, { lock: ["food"], wrong: { R0: 300, F0: 20 } }),
  f50: () => simQ(1, "Make the foxes <b>settle at about 50</b> (±3).", st(), s => ok(Math.abs(stats(s).F40 - 50) <= 3, "Less food for the rabbits → fewer foxes can be supported.", said(s)), { food: "low" }, { lock: ["R0", "F0"], wrong: { food: "med" } }),
  hunt: () => simQ(2, "Hunt the foxes so the rabbits <b>settle above 1000</b>.", st(), s => ok(stats(s).R40 > 1000, "Heavy hunting → fewer foxes → many more rabbits survive.", said(s)), { hunt: "heavy" }, { lock: ["R0", "F0", "food", "dis"], wrong: { hunt: "some" } }),
  dis: () => simQ(2, "A disease kills most rabbits in year 10. Show that the <b>foxes crash</b> too (below 30 within 10 years).", st(), s => ok(Math.min(...stats(s).Fs.slice(11, 21)) < 30, "Fewer rabbits → the foxes starve a few years later.", `Lowest fox number in years 11–20: ${Math.round(Math.min(...stats(s).Fs.slice(11, 21)))}.`), { dis: true }, { lock: ["R0", "F0", "food", "hunt"], wrong: { dis: false } }),
  food: () => simQ(2, "Give the rabbits <b>more food</b>. Which population really rises? Make the foxes <b>average above 80</b>.", st(), s => ok(stats(s).aF > 80, "More food lets more rabbits be born — but the extra rabbits are eaten, so the foxes increase most.", said(s) + ` Fox average ${Math.round(stats(s).aF)}.`), { food: "high" }, { lock: ["R0", "F0", "hunt", "dis"], wrong: { food: "med" } }),
  r750: () => simQ(2, "Make the rabbits <b>settle at 750</b> (±10) by hunting foxes.", st(), s => ok(Math.abs(stats(s).R40 - 750) <= 10, "Some hunting raises the foxes' death rate, so the balance shifts to more rabbits.", said(s)), { hunt: "some" }, { lock: ["R0", "F0", "food", "dis"], wrong: { hunt: "heavy" } }),
  lag2: () => simQ(3, "Start with <b>500 rabbits</b>. Choose how many foxes to add so the rabbits <b>never go above 700</b>.", st({ R0: 500, F0: 10 }), s => ok(Math.max(...stats(s).Rs) <= 700, "Enough foxes from the start keep the rabbits in check — small cycles near the balance point.", `The rabbits reached ${Math.round(stats(s).Rmax)}.`), { F0: 50 }, { lock: ["R0", "food", "hunt", "dis"], wrong: { F0: 30 } }),
  f45: () => simQ(3, "Make the foxes <b>settle at 45</b> (±2).", st({ hunt: "some" }), s => ok(Math.abs(stats(s).F40 - 45) <= 2, "Heavy hunting: the balance has fewer foxes and more rabbits.", said(s)), { hunt: "heavy" }, { lock: ["R0", "F0", "food", "dis"], wrong: { hunt: "some" } }),
  k4000: () => simQ(3, "Make the rabbits reach a population of <b>4000</b> (±20) after 40 years.", st({ food: "high" }), s => ok(Math.abs(stats(s).R40 - 4000) <= 20, "High food and no predators: rabbits reach the carrying capacity of 4000.", said(s)), { food: "high", F0: 0 }, { lock: ["R0", "hunt", "dis"], wrong: { food: "high", F0: 10 } }),
  calm: () => simQ(3, "Medium food. Choose starting numbers so the populations hardly cycle at all (rabbits stay between <b>450 and 550</b>).", st({ R0: 1000, F0: 10 }), s => { const a = stats(s); return ok(Math.max(...a.Rs) <= 550 && Math.min(...a.Rs) >= 450, "500 rabbits and about 75 foxes is the balance point (equilibrium).", `Rabbits ranged from ${Math.round(Math.min(...a.Rs))} to ${Math.round(Math.max(...a.Rs))}.`); }, { R0: 500, F0: 70 }, { lock: ["food", "hunt", "dis"], wrong: { R0: 500, F0: 20 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("pp-pick", diff, 2, () => {
    if (diff === 1) { const m = model(st({ R0: 1000, F0: 10 })), a = st8(m), pts = E.shuffle([{ k: "rp", t: a.pR, v: a.Rs[a.pR], f: false }, { k: "fp", t: a.pF, v: a.Fs[a.pF], f: true }, { k: "rl", t: 7, v: a.Rs[7], f: false }, { k: "fl", t: 1, v: a.Fs[1], f: true }]), ask = choice(["rp", "fp"]);
      const X = t => 120 + t / 40 * 620, Y = v => 270 - Math.min(1, v / 2000) * 240, Yf = v => 270 - Math.min(1, v / 200) * 240;
      return { kind: "pick", title: "👆 Read the cycle", prompt: ask === "rp" ? "Click the point where the <b>rabbits</b> reach their peak." : "Click the point where the <b>foxes</b> reach their peak.", answer: ["k" + pts.findIndex(p => p.k === ask)], names: Object.fromEntries(pts.map((p, i) => ["k" + i, "point " + "ABCD"[i]])),
        visual: s2 => svgW(graph(m, 120, 30, 620, 240, { mini: true }) + T(80, 40, "🐇 solid", { s: 12, c: "#8d6e63" }) + T(80, 60, "🦊 dashed", { s: 12, c: "#e65100" }) + pts.map((p, i) => `<g class="pk" data-k="k${i}"><circle cx="${X(p.t)}" cy="${p.f ? Yf(p.v) : Y(p.v)}" r="15" fill="#5c6bc0" ${E.ring(s2["k" + i])}/>${T(X(p.t), (p.f ? Yf(p.v) : Y(p.v)) + 5, "ABCD"[i], { s: 13, c: "#fff" })}</g>`).join("")),
        explain: `Rabbits peak in year ${a.pR}; foxes peak later, in year ${a.pF}.`, summary: "Population cycles" }; }
    const cases = E.shuffle([{ k: "hunt", s: st({ hunt: "heavy" }), nm: "foxes hunted" }, { k: "dis", s: st({ dis: true }), nm: "rabbit disease in year 10" }, { k: "nofox", s: st({ F0: 0 }), nm: "no foxes" }, { k: "norm", s: st(), nm: "no change" }]);
    const ask = diff === 2 ? choice(["dis", "nofox"]) : choice(["hunt", "dis"]);
    const Q = { dis: "a <b>disease</b> killed most rabbits in year 10", nofox: "there were <b>no foxes</b> at all", hunt: "the foxes were <b>hunted</b> heavily" };
    return { kind: "pick", title: "👆 What happened?", prompt: "Click the graph where " + Q[ask] + ".", answer: ["k" + cases.findIndex(c => c.k === ask)], names: Object.fromEntries(cases.map((c, i) => ["k" + i, c.nm])),
      visual: s2 => svgW(cases.map((c, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 44, "Graph " + "ABCD"[i], { s: 15, c: "#37474f" }) + graph(model(c.s), x + 16, 64, 164, 190, { mini: true, top: 2000 }), "k" + i, s2); }).join("")),
      explain: "Disease: a sudden drop at year 10 and a fox crash after. No foxes: rabbits climb to 2000. Hunting: more rabbits, fewer foxes.", summary: "Interpreting graphs" };
  }),
  num: diff => E.diaT("pp-num", diff, 2, () => {
    if (diff === 1) { const a = choice([200, 400, 500]), b = choice([600, 800, 1000]), ans = Math.round((b - a) / a * 1000) / 10;
      return { kind: "num", title: "🧮 Percentage change", prompt: `The rabbit population rose from <b>${a}</b> to <b>${b}</b>. Find the percentage increase.`, visual: render(st({ reveal: true })), fields: [{ label: "Increase", unit: "%", answer: ans, tol: 0.1 }], explain: `(${b} − ${a}) ÷ ${a} × 100 = ${fmt(ans)} %.`, summary: "% change" }; }
    if (diff === 2) { const m1 = choice([20, 30, 40]), n2 = choice([25, 30, 50]), r2 = choice([5, 6, 10]), ans = Math.round(m1 * n2 / r2);
      return { kind: "num", title: "🧮 Mark–release–recapture", prompt: `Ecologists catch and mark <b>${m1}</b> foxes. Later they catch <b>${n2}</b>, of which <b>${r2}</b> are marked. Estimate the population (N = M × n ÷ r).`, visual: render(st({ reveal: true })), fields: [{ label: "Population", unit: "foxes", answer: ans, tol: 1 }], explain: `${m1} × ${n2} ÷ ${r2} = ${ans} foxes.`, summary: "Lincoln index" }; }
    const R = choice([400, 500, 800]), F = choice([40, 50, 80]), ans = Math.round(0.01 * R * F);
    return { kind: "num", title: "🧮 Predation rate", prompt: `Each fox catches rabbits at a rate of <b>0.01 × (number of rabbits)</b> per year. How many rabbits are eaten per year when there are <b>${R}</b> rabbits and <b>${F}</b> foxes?`, visual: render(st({ reveal: true })), fields: [{ label: "Rabbits eaten", unit: "per year", answer: ans, tol: 1 }], explain: `0.01 × ${R} × ${F} = ${ans}.`, summary: "Predation" };
  }),
  mcq: diff => E.diaT("pp-mcq", diff, 2, () => { const q = choice([
      { ask: "Why does the predator peak come after the prey peak?", ok: "Predators need time to breed after food becomes plentiful", bad: ["Predators eat only old prey", "Prey breed more slowly", "They are not related"], ex: "More food → more fox cubs survive, but that takes time." },
      { ask: "If a disease kills most rabbits, what happens next?", ok: "The fox population falls because there is less food", bad: ["Foxes increase", "Nothing happens to foxes", "Rabbits increase straight away"], ex: "Populations in a food chain are interdependent." },
      { ask: "What limits the rabbits when there are no foxes?", ok: "Food (and space) — the carrying capacity", bad: ["Nothing — they grow for ever", "Foxes", "Sunlight only"], ex: "Competition for limited resources." },
      { ask: "The real data for Canadian lynx and snowshoe hares showed cycles of about…", ok: "10 years", bad: ["1 month", "100 years", "1 day"], ex: "From Hudson's Bay Company fur records." },
      { ask: "Removing a top predator from an ecosystem often…", ok: "lets its prey increase and overgraze their food", bad: ["has no effect", "makes all populations fall", "increases the predator's food supply only"], ex: "e.g. wolves and deer in Yellowstone." },
      { ask: "Predator–prey cycles are an example of…", ok: "interdependence (each population affects the other)", bad: ["mutation", "photosynthesis", "competition between foxes only"], ex: "A change in one population changes the other." }]);
    return { kind: "mcq", title: "📘 Population ideas", prompt: "Think about food chains and interdependence.", visual: render(st({ reveal: true, R0: 1000, F0: 10 })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Populations" }; })
};
const LEVELS = {
  1: { intro: "Rabbits eat grass; foxes eat rabbits. Watch the two populations rise and fall together.", pool: () => [S(1, 1, C.noFox), S(2, 1, C.foxDie), S(2, 1, C.boom), S(3, 1, C.f50), D.pick(1), D.num(1), D.mcq(2)] },
  2: { intro: "Humans and nature change the balance: hunting, disease and food supply all ripple through the food chain.", pool: () => [S(1, 1, C.hunt), S(2, 1, C.dis), S(3, 1, C.food), S(3, 1, C.r750), D.pick(2), D.num(2), D.mcq(3)] },
  3: { intro: "Find the balance point (equilibrium), the time lag between peaks and the carrying capacity.", pool: () => [S(1, 1, C.lag2), S(2, 1, C.f45), S(3, 1, C.k4000), S(3, 1, C.calm), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose how many rabbits and foxes to start with and how much food there is. Press ▶ to run 40 years.",
  state: () => st(), controls: () => ctls(3), render, run, runLabel: "▶ Run 40 years",
  goals: () => [{ txt: "See the populations cycle", test: (s, m) => m.c }, { txt: "Let the rabbits grow with no foxes", test: (s, m) => m.n }, { txt: "Try hunting or disease", test: (s, m) => m.h }],
  track: (s, m, ran) => { if (!ran) return; if (s.F0 > 0 && s.R0 > 0) m.c = 1; if (s.F0 === 0 && s.R0 > 0) m.n = 1; if (s.hunt !== "none" || s.dis) m.h = 1; },
  facts: () => "📘 Fur-trade records kept for nearly a century show <b>lynx and snowshoe hare</b> numbers in Canada rising and falling in cycles of about 10 years."
});
E.start({ labId: "predprey", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🦊", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🦊", "🐇", "🌿", "✨"],
  exploreDemo: () => [{ set: { R0: 300, F0: 20 }, run: true }, { set: { F0: 0 }, run: true }, { set: { hunt: "some", F0: 20 }, run: true }] });
})();
