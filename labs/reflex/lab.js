"use strict";
// ===== Reaction Time & Reflex Arc — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const STIM = { hot: { ic: "🔥", n: "hand touches a hot plate", rec: "pain receptors in skin", eff: "biceps muscle", act: "hand pulls away", cns: "spinal cord", ms: 35 }, knee: { ic: "🔨", n: "tap below the kneecap", rec: "stretch receptors", eff: "thigh muscle", act: "leg kicks", cns: "spinal cord", ms: 30 }, blink: { ic: "💨", n: "dust blows at the eye", rec: "receptors in the cornea", eff: "eyelid muscle", act: "eye blinks", cns: "brainstem", ms: 40 } };
const DMG = { none: "no damage", sensory: "sensory neurone", relay: "relay neurone", motor: "motor neurone" };
const COND = { normal: ["normal", 1], caffeine: ["after coffee", 0.85], tired: ["very tired", 1.2], phone: ["using a phone", 1.4] };
const TR = [1.18, 0.93, 1.06, 0.97, 1.02, 0.95, 1.04, 0.98, 1.01, 0.99];
const r1 = x => Math.round(x * 10) / 10, r3 = x => Math.round(x * 1000) / 1000;
const felt = s => s.dmg !== "sensory";
const moves = s => s.dmg !== "sensory" && s.dmg !== "motor" && !(s.route === "reflex" && s.dmg === "relay");
const rtime = s => s.route === "reflex" ? STIM[s.stim].ms : 250;
const base = s => 0.2 * COND[s.cond][1] * (s.hand === "non" ? 1.1 : 1);
const trials = s => TR.slice(0, s.n).map(f => base(s) * f);
const mean = s => { const t = trials(s); return t.reduce((a, b) => a + b, 0) / t.length; };
const dist = t => 0.5 * 9.8 * t * t * 100;
const L = s => Math.round(s.len * 10) / 10, V = s => s.fib === "my" ? 100 : 1;
const ntime = s => L(s) / V(s) * 1000 + 0.5 * s.syn + 5;
function arc(s, show) { const st2 = STIM[s.stim], ok2 = moves(s); const col = (k, c) => s.dmg === k ? "#b0bec5" : c;
  let g = `<rect x="235" y="215" width="100" height="90" rx="18" fill="#eceff1" stroke="#90a4ae" stroke-width="2"/>` + T(285, 322, st2.cns, { s: 12, c: "#546e7a" });
  g += `<ellipse cx="285" cy="90" rx="70" ry="42" fill="#f8bbd0" stroke="#ad1457" stroke-width="2"/>` + T(285, 95, "🧠 brain", { s: 13, c: "#880e4f" });
  g += `<rect x="40" y="250" width="120" height="100" rx="14" fill="#fff3e0" stroke="#ffb74d" stroke-width="2"/><text x="100" y="298" font-size="34" text-anchor="middle">${st2.ic}</text>` + T(100, 336, "receptor", { s: 11, c: "#e65100" });
  g += `<rect x="410" y="250" width="120" height="100" rx="14" fill="#ffebee" stroke="#e57373" stroke-width="2"/><text x="470" y="298" font-size="34" text-anchor="middle">💪</text>` + T(470, 336, "effector", { s: 11, c: "#c62828" });
  g += `<path d="M160,300 C200,300 210,250 245,250" fill="none" stroke="${col("sensory", "#1e88e5")}" stroke-width="5"/>` + T(178, 272, "sensory", { s: 11, c: "#1565c0" });
  g += `<path d="M248,252 L322,252" fill="none" stroke="${col("relay", "#8e24aa")}" stroke-width="5"/>` + T(285, 244, "relay", { s: 11, c: "#6a1b9a" });
  g += `<path d="M325,250 C360,250 370,300 410,300" fill="none" stroke="${col("motor", "#e53935")}" stroke-width="5"/>` + T(392, 272, "motor", { s: 11, c: "#c62828" });
  g += `<path d="M270,215 V132" stroke="#78909c" stroke-width="3" stroke-dasharray="${s.route === "think" ? "0" : "6 5"}"/><path d="M300,132 V215" stroke="#78909c" stroke-width="3" stroke-dasharray="${s.route === "think" ? "0" : "6 5"}"/>` + T(216, 175, "to brain ↑", { s: 10, c: "#78909c" }) + T(356, 175, "↓ from brain", { s: 10, c: "#78909c" });
  if (s.dmg !== "none") { const pos = { sensory: [200, 280], relay: [285, 252], motor: [370, 280] }[s.dmg]; g += `<text x="${pos[0]}" y="${pos[1] + 8}" font-size="22" text-anchor="middle">✂️</text>`; }
  g += T(285, 380, st2.n + " · " + (s.route === "reflex" ? "reflex route" : "thinking route (via the brain)"), { s: 12, c: "#37474f" });
  if (show) { g += T(285, 406, ok2 ? "✔ " + st2.act + " after " + rtime(s) + " ms" : "✘ no movement", { s: 14, c: ok2 ? "#2e7d32" : "#c62828" }) + T(285, 426 - 4, "", {}); }
  return g; }
function ruler(s, show) { const y0 = 70, px = 10; let g = `<rect x="240" y="${y0}" width="46" height="${30 * px}" fill="#fff8e1" stroke="#f9a825" stroke-width="2"/>`;
  for (let c = 0; c <= 30; c++) g += `<line x1="240" y1="${y0 + c * px}" x2="${240 + (c % 5 ? 8 : 16)}" y2="${y0 + c * px}" stroke="#8d6e63"/>` + (c % 5 ? "" : T(278, y0 + c * px + 4, c, { s: 10, c: "#5d4037" }));
  g += T(263, y0 - 10, "0 cm at the fingers", { s: 10, c: "#546e7a" }) + `<text x="210" y="${y0 + 12}" font-size="26" text-anchor="middle">🤏</text>` + T(120, y0 + 6, "partner lets go", { s: 11, c: "#546e7a" });
  if (show) { trials(s).forEach((t, i) => { const d = dist(t); g += `<circle cx="${305 + (i % 5) * 14}" cy="${y0 + Math.min(32, d) * px}" r="4.5" fill="${d > 30 ? "#e53935" : "#1e88e5"}"/>`; });
    const dm = dist(mean(s)); g += `<line x1="230" y1="${y0 + Math.min(32, dm) * px}" x2="390" y2="${y0 + Math.min(32, dm) * px}" stroke="#2e7d32" stroke-width="2.5"/>` + T(396, y0 + Math.min(32, dm) * px + 4, "mean " + fmt(r1(dm)) + " cm", { s: 12, c: "#2e7d32", a: "start" });
    if (dm > 30) g += T(285, 400, "✘ the ruler fell right through — missed!", { s: 13, c: "#c62828" }); }
  g += T(285, 420, COND[s.cond][0] + " · " + (s.hand === "non" ? "non-dominant" : "dominant") + " hand · " + s.n + " trial" + (s.n > 1 ? "s" : ""), { s: 12, c: "#37474f" });
  return g; }
function nerve(s, show) { const my = s.fib === "my"; let g = T(285, 70, (my ? "myelinated" : "unmyelinated") + " nerve fibre · " + fmt(L(s)) + " m long", { s: 13, c: "#37474f" });
  g += `<line x1="50" y1="130" x2="520" y2="130" stroke="#ffb74d" stroke-width="8"/>`;
  if (my) for (let x = 60; x < 510; x += 42) g += `<rect x="${x}" y="118" width="34" height="24" rx="10" fill="#fff9c4" stroke="#fbc02d" stroke-width="2"/>`;
  g += T(285, 168, my ? "impulse jumps between the gaps (nodes of Ranvier): about 100 m/s" : "no myelin: about 1 m/s", { s: 11, c: "#546e7a" });
  for (let i = 0; i < s.syn; i++) g += `<circle cx="${90 + i * 90}" cy="210" r="16" fill="#e1bee7" stroke="#8e24aa" stroke-width="2"/>` + T(90 + i * 90, 215, "S", { s: 12, c: "#4a148c" });
  g += T(285, 248, s.syn + " synapse" + (s.syn > 1 ? "s" : "") + " × 0.5 ms (chemical transmitter crosses the gap)", { s: 11, c: "#546e7a" });
  if (show) { const tc = L(s) / V(s) * 1000, ts = 0.5 * s.syn, tot = ntime(s), sc = 460 / Math.max(tot, 1); let x = 50;
    [[tc, "#ffb74d", "conduction"], [ts, "#ab47bc", "synapses"], [5, "#78909c", "receptor + muscle"]].forEach(([v, c]) => { g += `<rect x="${x}" y="290" width="${Math.max(2, v * sc)}" height="30" fill="${c}"/>`; x += Math.max(2, v * sc); });
    g += T(285, 345, "conduction " + fmt(r1(tc)) + " ms + synapses " + fmt(ts) + " ms + 5 ms", { s: 12, c: "#37474f" }) + T(285, 380, "total " + fmt(r1(tot)) + " ms", { s: 18, c: "#1565c0" }); }
  return g; }
function render(s) {
  const show = s.reveal, lv = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += lv >= 3 ? nerve(s, show) : lv === 2 ? ruler(s, show) : arc(s, show);
  if (!show) g += T(285, lv === 2 ? 390 : 405, "press ▶ to test", { s: 13, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "RESULT", { s: 13, c: "#37474f" })}`;
  if (show) { let y = 62; const Ln = (t, o) => { g += T(137, y, t, o); y += o.gap || 22; };
    if (lv === 1) { Ln(moves(s) ? "response: " + STIM[s.stim].act : "response: none", { s: 13, c: moves(s) ? "#2e7d32" : "#c62828" }); Ln(moves(s) ? "time: " + rtime(s) + " ms" : "time: —", { s: 13, c: "#37474f" }); Ln(felt(s) ? "felt by the brain: yes (a little later)" : "felt by the brain: no", { s: 12, c: felt(s) ? "#6a1b9a" : "#c62828" });
      Ln("damage: " + DMG[s.dmg], { s: 12, c: "#546e7a", gap: 34 }); Ln("receptor: " + STIM[s.stim].rec, { s: 11, c: "#546e7a" }); Ln("effector: " + STIM[s.stim].eff, { s: 11, c: "#546e7a" }); }
    else if (lv === 2) { Ln("reaction times (s):", { s: 12, c: "#37474f" }); const t = trials(s).map(v => v.toFixed(3)); Ln(t.slice(0, 5).join("  "), { s: 11, c: "#546e7a", gap: 18 }); if (t.length > 5) Ln(t.slice(5).join("  "), { s: 11, c: "#546e7a", gap: 18 });
      y += 8; Ln("mean t = " + mean(s).toFixed(3) + " s", { s: 16, c: "#1565c0", gap: 26 }); Ln("ruler falls d = ½gt² = " + fmt(r1(dist(mean(s)))) + " cm", { s: 12, c: "#2e7d32" }); }
    else { Ln("speed: " + V(s) + " m/s", { s: 13, c: "#37474f" }); Ln("t = length ÷ speed", { s: 11, c: "#78909c" }); Ln("+ 0.5 ms per synapse + 5 ms", { s: 11, c: "#78909c", gap: 30 }); Ln("total: " + fmt(r1(ntime(s))) + " ms", { s: 22, c: "#1565c0" }); } }
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 300, "stimulus → receptor → sensory", { s: 11, c: "#37474f" }) + T(137, 318, "→ relay → motor → effector", { s: 11, c: "#37474f" }) + T(137, 344, "reflexes are fast and automatic:", { s: 11, c: "#546e7a" }) + T(137, 362, "the brain is not involved", { s: 11, c: "#546e7a" }) + T(137, 388, "ruler drop: t = √(2d ÷ g)", { s: 12, c: "#37474f" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const Lk = k => lock && lock.includes(k) ? () => true : null; return lv === 1 ? [
  { id: "stim", type: "choice", label: "Stimulus", options: Object.keys(STIM).map(v => ({ v, label: STIM[v].ic + " " + v })), lock: Lk("stim") },
  { id: "route", type: "choice", label: "Route", options: [{ v: "reflex", label: "reflex" }, { v: "think", label: "think first (brain)" }], lock: Lk("route") },
  { id: "dmg", type: "choice", label: "Damage", options: Object.keys(DMG).map(v => ({ v, label: DMG[v] })), lock: Lk("dmg") }] : lv === 2 ? [
  { id: "cond", type: "choice", label: "Condition", options: Object.keys(COND).map(v => ({ v, label: COND[v][0] })), lock: Lk("cond") },
  { id: "hand", type: "choice", label: "Hand", options: [{ v: "dom", label: "dominant" }, { v: "non", label: "non-dominant" }], lock: Lk("hand") },
  { id: "n", type: "range", label: "Number of trials", min: 1, max: 10, step: 1, nudge: 1, unit: "", lock: Lk("n") }] : [
  { id: "fib", type: "choice", label: "Nerve fibre", options: [{ v: "my", label: "myelinated" }, { v: "un", label: "unmyelinated" }], lock: Lk("fib") },
  { id: "len", type: "range", label: "Nerve length", min: 0.2, max: 5, step: 0.2, nudge: 0.2, unit: "m", lock: Lk("len") },
  { id: "syn", type: "range", label: "Synapses", min: 1, max: 5, step: 1, nudge: 1, unit: "", lock: Lk("syn") }]; };
const st = (lv, o) => Object.assign({ lv, stim: "hot", route: "reflex", dmg: "none", cond: "normal", hand: "dom", n: 10, fib: "my", len: 1, syn: 3 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🦵 Nervous system challenge", prompt: "Set up the test, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Reflex arc: receptor → sensory neurone → relay neurone (spinal cord) → motor neurone → effector — no thinking, so it is fast. Ruler drop: d = ½gt², so t = √(2d ÷ g). Myelinated fibres conduct at about 100 m/s; each synapse adds about 0.5 ms." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("rx-sim", diff, uses, mk);
const said1 = s => `${moves(s) ? "Moves" : "No movement"}; ${felt(s) ? "felt" : "not felt"}.`;
const said2 = s => `Mean ${mean(s).toFixed(3)} s → ${fmt(r1(dist(mean(s))))} cm.`;
const said3 = s => `Total ${fmt(r1(ntime(s)))} ms.`;
const CH = {
  fast: () => simQ(1, "Make the <b>fastest</b> possible response to the hot plate.", st(1, { route: "think" }), s => ok(moves(s) && s.route === "reflex", "Reflex: 35 ms — the brain is not involved.", moves(s) ? `${rtime(s)} ms — thinking takes time.` : said1(s)), { route: "reflex" }, { lock: ["stim", "dmg"], wrong: { route: "think" } }),
  motor: () => simQ(1, "Damage one neurone so the person <b>feels</b> the heat but the hand <b>does not move</b>.", st(1), s => ok(felt(s) && !moves(s), "The message still reaches the brain, but cannot reach the muscle.", said1(s)), { dmg: "motor" }, { lock: ["stim", "route"], wrong: { dmg: "sensory" } }),
  sens: () => simQ(1, "Damage one neurone so the hand <b>does not move</b> and <b>nothing is felt</b>.", st(1), s => ok(!felt(s) && !moves(s), "With the sensory neurone cut, no impulse leaves the receptor at all.", said1(s)), { dmg: "sensory" }, { lock: ["stim", "route"], wrong: { dmg: "motor" } }),
  blink: () => simQ(1, "Choose the reflex whose relay neurone is in the <b>brainstem</b>, not the spinal cord.", st(1, { stim: "knee" }), s => ok(s.stim === "blink" && moves(s), "The blink reflex is a cranial reflex — still automatic and fast.", said1(s)), { stim: "blink" }, { lock: ["route", "dmg"], wrong: { stim: "knee" } }),
  caf: () => simQ(2, "Make the mean catch distance <b>less than 15 cm</b> (10 trials, dominant hand).", st(2), s => ok(dist(mean(s)) < 15, "Caffeine is a stimulant: 0.172 s → 14.5 cm.", said2(s)), { cond: "caffeine" }, { lock: ["hand", "n"], wrong: { cond: "normal" } }),
  miss: () => simQ(2, "Show that being distracted makes you <b>miss</b> a 30 cm ruler completely.", st(2), s => ok(dist(mean(s)) > 30, "Using a phone: 0.28 s → the ruler falls 39 cm.", said2(s)), { cond: "phone" }, { lock: ["hand", "n"], wrong: { cond: "tired" } }),
  rel: () => simQ(2, "The true reaction time is 0.200 s. Use the <b>fewest</b> trials so the mean is within <b>0.005 s</b> of it.", st(2, { n: 1 }), s => { const w = q => Math.abs(mean(q) - 0.2) <= 0.005; return ok(w(s) && (s.n === 1 || !w(Object.assign({}, s, { n: s.n - 1 }))), "6 trials: the slow first try is averaged out. Repeats make a mean more reliable.", w(s) ? "Within 0.005 s — but could fewer trials do?" : said2(s)); }, { n: 6 }, { lock: ["cond", "hand"], wrong: { n: 5 } }),
  non: () => simQ(2, "Normal conditions. Make the mean reaction time <b>above 0.21 s</b>.", st(2), s => ok(mean(s) > 0.21, "The non-dominant hand is less practised: about 10% slower.", said2(s)), { hand: "non" }, { lock: ["cond", "n"], wrong: { hand: "dom" } }),
  my: () => simQ(3, "An arm reflex: 1 m of nerve and 3 synapses. Choose the fibre so the response takes <b>under 20 ms</b>.", st(3, { fib: "un" }), s => ok(ntime(s) < 20, "Myelinated: 10 + 1.5 + 5 = 16.5 ms.", said3(s)), { fib: "my" }, { lock: ["len", "syn"], wrong: { fib: "un" } }),
  t30: () => simQ(3, "Myelinated fibre, 3 synapses. Find the nerve length that makes the response take <b>30 ms</b> (±0.5).", st(3), s => ok(Math.abs(ntime(s) - 30) <= 0.5, "2.4 m: 24 + 1.5 + 5 = 30.5 ms.", said3(s)), { len: 2.4 }, { lock: ["fib", "syn"], wrong: { len: 2.2 } }),
  syn: () => simQ(3, "2 m of myelinated nerve. Add the <b>fewest</b> synapses so the response takes <b>at least 27 ms</b>.", st(3, { len: 2, syn: 1 }), s => ok(ntime(s) >= 27 && (s.syn === 1 || ntime(Object.assign({}, s, { syn: s.syn - 1 })) < 27), "4 synapses: 20 + 2 + 5 = 27 ms.", ntime(s) >= 27 ? "Enough — but could fewer do?" : said3(s)), { syn: 4 }, { lock: ["fib", "len"], wrong: { syn: 3 } }),
  un: () => simQ(3, "Unmyelinated fibre, 3 synapses. Choose a length so the response takes <b>400 to 450 ms</b>.", st(3, { fib: "un", len: 1 }), s => ok(ntime(s) >= 400 && ntime(s) <= 450, "0.4 m at 1 m/s = 400 ms, + 6.5 ms.", said3(s)), { len: 0.4 }, { lock: ["fib", "syn"], wrong: { len: 0.6 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
function neu(x, k) { const y = 150, a = "#5c6bc0"; let g = "";
  const den = (cx, cy) => [0, 60, 120, 180, 240, 300].map(d => `<line x1="${cx}" y1="${cy}" x2="${cx + 18 * Math.cos(d * Math.PI / 180)}" y2="${cy + 18 * Math.sin(d * Math.PI / 180)}" stroke="${a}" stroke-width="2"/>`).join("");
  const ends = cx => [-14, 0, 14].map(d => `<line x1="${cx}" y1="${y}" x2="${cx + 12}" y2="${y + d}" stroke="${a}" stroke-width="2"/>`).join("");
  if (k === "motor") g = den(x + 35, y) + `<circle cx="${x + 35}" cy="${y}" r="12" fill="#c5cae9" stroke="${a}" stroke-width="2"/><circle cx="${x + 35}" cy="${y}" r="4" fill="${a}"/><line x1="${x + 47}" y1="${y}" x2="${x + 165}" y2="${y}" stroke="${a}" stroke-width="3"/>` + ends(x + 165);
  else if (k === "sensory") g = den(x + 22, y) + `<line x1="${x + 22}" y1="${y}" x2="${x + 165}" y2="${y}" stroke="${a}" stroke-width="3"/><line x1="${x + 95}" y1="${y}" x2="${x + 95}" y2="${y - 32}" stroke="${a}" stroke-width="2"/><circle cx="${x + 95}" cy="${y - 44}" r="12" fill="#c5cae9" stroke="${a}" stroke-width="2"/><circle cx="${x + 95}" cy="${y - 44}" r="4" fill="${a}"/>` + ends(x + 165);
  else if (k === "relay") g = den(x + 98, y) + `<circle cx="${x + 98}" cy="${y}" r="12" fill="#c5cae9" stroke="${a}" stroke-width="2"/><circle cx="${x + 98}" cy="${y}" r="4" fill="${a}"/><line x1="${x + 60}" y1="${y}" x2="${x + 140}" y2="${y}" stroke="${a}" stroke-width="3"/>` + ends(x + 140) + `<line x1="${x + 60}" y1="${y}" x2="${x + 48}" y2="${y - 12}" stroke="${a}" stroke-width="2"/><line x1="${x + 60}" y1="${y}" x2="${x + 48}" y2="${y + 12}" stroke="${a}" stroke-width="2"/>`;
  else g = `<text x="${x + 98}" y="${y + 18}" font-size="56" text-anchor="middle">💪</text>`;
  return g; }
const REF = [["😉", "blinking when dust hits the eye", 1], ["🦵", "knee jerk when tapped", 1], ["🔥", "pulling a hand off a flame", 1], ["👁️", "pupil shrinking in bright light", 1], ["🤧", "sneezing at pepper", 1], ["⚽", "deciding to kick a ball", 0], ["✍️", "writing your name", 0], ["🥤", "choosing a drink", 0]];
const SLOW = [["🍺", "drinking alcohol", 1], ["😴", "lack of sleep", 1], ["📱", "using a phone", 1], ["💊", "some sedative medicines", 1], ["☕", "caffeine", 0], ["🔁", "practising the task", 0], ["🎯", "concentrating", 0]];
const D = {
  pick: diff => E.diaT("rx-pick", diff, 2, () => {
    if (diff === 1) { const ks = E.shuffle(["sensory", "relay", "motor", "muscle"]), ask = choice(["sensory", "relay", "motor"]);
      return { kind: "pick", title: "👆 Neurone types", prompt: `Click the <b>${ask} neurone</b>.`, answer: ["k" + ks.indexOf(ask)], names: Object.fromEntries(ks.map((k, i) => ["k" + i, "picture " + "ABCD"[i]])),
        visual: s2 => svgW(ks.map((k, i) => card(15 + i * 212, neu(15 + i * 212, k) + T(15 + i * 212 + 98, 45, "ABCD"[i], { s: 16, c: "#37474f" }), "k" + i, s2)).join("")), explain: "Motor: cell body at one end, long axon to the muscle. Sensory: cell body on a short side branch. Relay: short, inside the brain or spinal cord.", summary: "Neurone shapes" }; }
    const LST = diff === 2 ? REF : SLOW; let ks; for (let t = 0; t < 60; t++) { ks = E.shuffle(LST).slice(0, 4); const n = ks.filter(k => k[2]).length; if (n >= 1 && n <= 3) break; }
    return { kind: "pick", many: true, title: diff === 2 ? "👆 Reflex actions" : "👆 Slower reactions", prompt: diff === 2 ? "Click <b>every</b> action that is a <b>reflex</b>." : "Click <b>every</b> factor that makes reaction time <b>longer</b>.", answer: ks.map((k, i) => k[2] ? "k" + i : null).filter(Boolean), names: Object.fromEntries(ks.map((k, i) => ["k" + i, k[1]])),
      visual: s2 => svgW(ks.map((k, i) => { const x = 15 + i * 212; return card(x, `<text x="${x + 98}" y="140" font-size="56" text-anchor="middle">${k[0]}</text>` + T(x + 98, 205, k[1], { s: 12.5, c: "#37474f" }), "k" + i, s2); }).join("")),
      explain: diff === 2 ? "Reflexes are automatic and protect the body; decisions need the brain." : "Depressants and distraction slow you down; stimulants and practice speed you up.", summary: diff === 2 ? "Reflex or voluntary" : "Reaction time factors" };
  }),
  num: diff => E.diaT("rx-num", diff, 2, () => {
    if (diff === 1) { const d = choice([15, 18, 20, 24]), ans = r3(Math.sqrt(2 * d / 100 / 9.8));
      return { kind: "num", title: "🧮 Ruler drop", prompt: `The ruler fell <b>${d} cm</b> before it was caught. Find the reaction time. t = √(2d ÷ g), g = 9.8 m/s² (use d in metres).`, visual: render(st(2, { reveal: true })), fields: [{ label: "t", unit: "s", answer: ans, tol: 0.003 }], explain: `√(2 × ${d / 100} ÷ 9.8) = ${ans} s.`, summary: "t = √(2d/g)" }; }
    if (diff === 2) { const Lm = choice([0.8, 1.2, 1.5]), v = choice([50, 80, 100]), ans = r1(Lm / v * 1000);
      return { kind: "num", title: "🧮 Impulse time", prompt: `A nerve impulse travels <b>${Lm} m</b> at <b>${v} m/s</b>. How long does it take, in milliseconds?`, visual: render(st(3, { reveal: true })), fields: [{ label: "t", unit: "ms", answer: ans, tol: 0.1 }], explain: `${Lm} ÷ ${v} = ${fmt(Lm / v)} s = ${fmt(ans)} ms.`, summary: "time = distance ÷ speed" }; }
    const d1 = choice([0.2, 0.3]), d2 = d1 + choice([0.4, 0.6]), v = choice([50, 60, 100]), t1 = r1(d1 / v * 1000 + 3), t2 = r1(d2 / v * 1000 + 3);
    return { kind: "num", title: "🧮 Measuring nerve speed", prompt: `A nerve is stimulated <b>${d1} m</b> from a muscle: it twitches after <b>${t1} ms</b>. Stimulated <b>${d2} m</b> away: <b>${t2} ms</b>. Find the conduction speed.`, visual: render(st(3, { reveal: true })), fields: [{ label: "v", unit: "m/s", answer: v, tol: 1 }], explain: `Extra distance ${fmt(r1((d2 - d1) * 10) / 10)} m in ${fmt(r1(t2 - t1))} ms → ${fmt((d2 - d1).toFixed(1))} ÷ ${fmt((t2 - t1) / 1000)} = ${v} m/s. The muscle's own delay cancels out.`, summary: "Two-point method" };
  }),
  mcq: diff => E.diaT("rx-mcq", diff, 2, () => { const q = choice([
      { ask: "Why are reflexes faster than voluntary actions?", ok: "The impulse does not have to go to the brain for a decision", bad: ["Reflex neurones have no synapses at all", "Reflexes use hormones", "Muscles contract on their own"], ex: "Few synapses and a short path through the spinal cord." },
      { ask: "What crosses the gap at a synapse?", ok: "A chemical neurotransmitter", bad: ["An electric spark", "Blood", "A hormone from the pancreas"], ex: "It diffuses across and binds to receptors on the next neurone." },
      { ask: "Why does each synapse slow the impulse a little?", ok: "Diffusion of the transmitter across the gap takes time", bad: ["The impulse must be re-sent from the brain", "Synapses are very long", "Myelin is missing there"], ex: "About 0.5 ms per synapse." },
      { ask: "Why is the ruler-drop test repeated several times?", ok: "To calculate a mean and make the result more reliable", bad: ["To make the ruler fall faster", "To tire the person out", "Because the first result is always exact"], ex: "Repeats reduce the effect of random errors." },
      { ask: "Myelin speeds up impulses because…", ok: "the impulse jumps from one gap (node) to the next", bad: ["it makes the axon shorter", "it adds more synapses", "it carries hormones"], ex: "Saltatory conduction." },
      { ask: "How does a reflex help survival?", ok: "It protects the body from harm before you have time to think", bad: ["It lets you choose carefully", "It stores memories", "It keeps you warm"], ex: "E.g. pulling away from a burn." }]);
    return { kind: "mcq", title: "📘 Nervous system ideas", prompt: "Think about pathways and timing.", visual: render(st(Math.min(3, diff), { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Reflexes and reactions" }; })
};
const LEVELS = {
  1: { intro: "Follow the reflex arc: receptor → sensory → relay → motor → effector. Cut a neurone and see what happens.", pool: () => [S(1, 1, CH.fast), S(2, 1, CH.blink), S(2, 1, CH.motor), S(3, 1, CH.sens), D.pick(1), D.num(1), D.mcq(1)] },
  2: { intro: "Measure reaction time with the ruler-drop test: d = ½gt².", pool: () => [S(1, 1, CH.caf), S(2, 1, CH.non), S(3, 1, CH.miss), S(3, 1, CH.rel), D.pick(2), D.num(2), D.mcq(2)] },
  3: { intro: "Time a nerve impulse: fibre speed, nerve length and synapses.", pool: () => [S(1, 1, CH.my), S(2, 1, CH.un), S(3, 1, CH.t30), S(3, 1, CH.syn), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a stimulus, the route and any damage. Press ▶ to test the reflex.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Test",
  goals: () => [{ txt: "Trigger a fast reflex", test: (s, m) => m.r }, { txt: "Feel it but can't move", test: (s, m) => m.f }, { txt: "Use the slower thinking route", test: (s, m) => m.t }],
  track: (s, m, ran) => { if (!ran) return; if (moves(s) && s.route === "reflex") m.r = 1; if (felt(s) && !moves(s)) m.f = 1; if (moves(s) && s.route === "think") m.t = 1; },
  facts: () => "📘 Charles <b>Sherrington</b>, who studied reflexes such as the knee jerk, coined the word <b>synapse</b> in 1897."
});
E.start({ labId: "reflex", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🦵", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🦵", "⚡", "🧠", "✨"],
  exploreDemo: () => [{ set: { stim: "hot" }, run: true }, { set: { dmg: "motor" }, run: true }, { set: { dmg: "none", route: "think" }, run: true }] });
})();
