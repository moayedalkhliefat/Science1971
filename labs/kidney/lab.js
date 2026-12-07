"use strict";
// ===== Kidney & Excretion — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r1 = x => Math.round(x * 10) / 10;
const PROT = { low: 12, normal: 25, high: 40 };
const urine = s => Math.max(0.5, s.water - 0.5 - (s.sweat ? 1.5 : 0)); // L/day
const osm = s => Math.min(1200, Math.round(900 / urine(s)));          // mOsm/L
const adh = s => urine(s) <= 1 ? "high" : urine(s) < 2.5 ? "medium" : "low";
const gluU = s => s.glu > 10 ? Math.round((s.glu - 10) * 180 * 0.18 * 10) / 10 : 0; // g/day in urine
const bUrea = s => !s.fail ? 5 : !s.dial ? 30 : s.fu === "blood" ? 30 : 8;               // mmol/L in blood
const bGlu = s => s.fail && s.dial && s.fg === "none" ? 3 : s.glu;
const ucol = c => c > 900 ? "#e65100" : c > 600 ? "#f9a825" : c > 300 ? "#fdd835" : "#fff9c4";
function nephron(s, show) {
  let g = `<circle cx="110" cy="120" r="34" fill="#ffebee" stroke="#c62828" stroke-width="3"/><path d="M92,108 q18,-18 36,0 q-18,24 -36,0 M96,130 q14,10 28,0" fill="none" stroke="#e53935" stroke-width="5"/>`;
  g += T(110, 72, "glomerulus + capsule", { s: 11, c: "#c62828" });
  g += `<path d="M140,128 C200,150 160,190 220,190 C280,190 250,120 300,130 L300,330 Q315,360 330,330 L330,150 C360,120 400,170 380,200 C360,230 420,240 440,230 L440,380" fill="none" stroke="#8d6e63" stroke-width="12" stroke-linecap="round" opacity=".75"/>`;
  g += T(205, 222, "1st coiled tubule", { s: 10, c: "#5d4037" }) + T(315, 400, "loop of Henle", { s: 10, c: "#5d4037" }) + T(472, 300, "collecting", { s: 10, c: "#5d4037", a: "start" }) + T(472, 314, "duct", { s: 10, c: "#5d4037", a: "start" });
  if (show) {
    g += T(110, 176, "filtration:", { s: 11, c: "#37474f" }) + T(110, 190, "180 L/day", { s: 11, c: "#37474f" });
    g += T(262, 112, "glucose " + (s.glu > 10 ? "(only partly)" : "100%") + " reabsorbed ↑", { s: 10, c: s.glu > 10 ? "#c62828" : "#2e7d32" });
    g += T(472, 250, "ADH: " + adh(s), { s: 12, c: "#6a1b9a", a: "start" }) + T(472, 266, "water back ←", { s: 10, c: "#6a1b9a", a: "start" });
    g += `<rect x="425" y="384" width="30" height="34" rx="5" fill="${ucol(osm(s))}" stroke="#bdbdbd"/>` + T(380, 412, "urine", { s: 11, c: "#5d4037" });
  }
  return g;
}
function dialysis(s, show) {
  let g = `<rect x="70" y="150" width="400" height="140" rx="14" fill="#e3f2fd" stroke="#1565c0" stroke-width="2"/><line x1="70" y1="220" x2="470" y2="220" stroke="#90a4ae" stroke-width="4" stroke-dasharray="8 5"/>`;
  g += T(270, 140, "dialysis machine", { s: 13, c: "#1565c0" }) + T(270, 238, "partially permeable membrane", { s: 10, c: "#78909c" });
  g += `<rect x="72" y="160" width="396" height="56" fill="#ef9a9a" opacity=".55"/><rect x="72" y="224" width="396" height="64" fill="#b3e5fc" opacity=".7"/>`;
  g += T(270, 190, "blood →  (urea " + bUrea(s) + " mmol/L)", { s: 12, c: "#b71c1c" }) + T(270, 262, "← dialysis fluid: urea " + (s.fu === "none" ? "none" : "same as blood") + ", glucose " + (s.fg === "none" ? "none" : "normal"), { s: 11, c: "#0d47a1" });
  if (show && s.fu === "none") for (let i = 0; i < 6; i++) g += `<path d="M${110 + i * 60},205 v22" stroke="#6a1b9a" stroke-width="2" marker-end=""/><circle cx="${110 + i * 60}" cy="232" r="3" fill="#6a1b9a"/>`;
  if (show && s.fg === "none") for (let i = 0; i < 4; i++) g += `<circle cx="${140 + i * 80}" cy="234" r="4" fill="#fbc02d"/>`;
  g += T(270, 330, "Diffusion: urea moves from high to low concentration.", { s: 11, c: "#546e7a" }) + T(270, 348, "Useful substances stay if the fluid has the same amount.", { s: 11, c: "#546e7a" });
  return g;
}
function render(s) {
  const show = s.reveal;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += s.fail && s.dial ? dialysis(s, show) : nephron(s, show);
  if (s.fail && !s.dial) g += `<rect x="240" y="32" width="296" height="28" rx="8" fill="#ffebee"/>` + T(388, 51, "⚠️ kidneys damaged — only 15% working", { s: 12, c: "#c62828" });
  if (!show) g += T(285, 425, "press ▶ to run for one day", { s: 12, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 28, "ONE DAY", { s: 13, c: "#37474f" })}`;
  g += T(137, 50, `drinks ${fmt(s.water)} L${s.sweat ? " · hot day 🥵" : ""} · ${s.prot} protein`, { s: 11, c: "#78909c" });
  if (show) {
    if (!s.fail) {
      g += T(137, 80, "urine: " + fmt(r1(urine(s))) + " L/day", { s: 16, c: "#e65100" }) + T(137, 104, "concentration: " + osm(s) + " mOsm/L", { s: 13, c: "#37474f" }) + `<rect x="108" y="114" width="58" height="22" rx="6" fill="${ucol(osm(s))}" stroke="#bdbdbd"/>`;
      g += T(137, 158, "ADH released: " + adh(s), { s: 13, c: "#6a1b9a" }) + T(137, 184, "glucose in urine: " + fmt(gluU(s)) + " g/day", { s: 13, c: gluU(s) ? "#c62828" : "#2e7d32" }) + T(137, 208, "urea in urine: " + PROT[s.prot] + " g/day", { s: 13, c: "#37474f" });
    } else g += T(137, 86, "blood urea: " + bUrea(s) + " mmol/L", { s: 16, c: bUrea(s) > 10 ? "#c62828" : "#2e7d32" }) + T(137, 108, "(normal about 5)", { s: 11, c: "#78909c" }) + T(137, 136, "blood glucose: " + bGlu(s) + " mmol/L", { s: 14, c: bGlu(s) < 4 ? "#c62828" : "#2e7d32" }) + T(137, 162, bUrea(s) > 10 ? "⚠️ urea is poisoning the body" : bGlu(s) < 4 ? "⚠️ glucose is being lost" : "✔ blood cleaned safely", { s: 12, c: bUrea(s) > 10 || bGlu(s) < 4 ? "#c62828" : "#2e7d32" });
  } else g += T(137, 130, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 262, "Kidneys filter blood, then reabsorb", { s: 11, c: "#37474f" }) + T(137, 278, "all glucose and the water needed.", { s: 11, c: "#37474f" }) + T(137, 300, "ADH (from the pituitary) makes the", { s: 11, c: "#6a1b9a" }) + T(137, 316, "collecting duct take back more water.", { s: 11, c: "#6a1b9a" }) + T(137, 340, "Urea comes from excess amino acids", { s: 11, c: "#546e7a" }) + T(137, 356, "broken down in the liver.", { s: 11, c: "#546e7a" }) + T(137, 382, "Glucose spills into urine above 10 mmol/L", { s: 10, c: "#c62828" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "water", type: "range", label: "Water drunk", min: 0.5, max: 5, step: 0.5, nudge: 0.5, unit: "L/day", hide: s => s.fail, lock: lk("water") },
  { id: "sweat", type: "toggle", label: "Hot day — lots of sweating", hide: s => s.fail, lock: lk("sweat") },
  { id: "glu", type: "choice", label: "Blood glucose (mmol/L)", options: [5, 8, 12, 15].map(v => ({ v, label: String(v) })), hide: s => lv < 2 || s.fail, lock: lk("glu") },
  { id: "prot", type: "choice", label: "Protein in diet", options: ["low", "normal", "high"].map(v => ({ v, label: v })), hide: s => lv < 2 || s.fail, lock: lk("prot") },
  { id: "fail", type: "toggle", label: "Kidney failure", hide: () => lv < 3, lock: lk("fail") },
  { id: "dial", type: "toggle", label: "Use a dialysis machine", hide: s => lv < 3 || !s.fail, lock: lk("dial") },
  { id: "fu", type: "choice", label: "Urea in dialysis fluid", options: [{ v: "none", label: "none" }, { v: "blood", label: "same as blood" }], hide: s => lv < 3 || !s.dial || !s.fail, lock: lk("fu") },
  { id: "fg", type: "choice", label: "Glucose in dialysis fluid", options: [{ v: "normal", label: "normal" }, { v: "none", label: "none" }], hide: s => lv < 3 || !s.dial || !s.fail, lock: lk("fg") }]; };
const st = o => Object.assign({ water: 2, sweat: false, glu: 5, prot: "normal", fail: false, dial: false, fu: "none", fg: "normal" }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => s.fail ? `Blood urea ${bUrea(s)} mmol/L, blood glucose ${bGlu(s)} mmol/L.` : `Urine ${fmt(r1(urine(s)))} L/day, ${osm(s)} mOsm/L, ADH ${adh(s)}, glucose ${fmt(gluU(s))} g/day.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🫘 Kidney challenge", prompt: "Plan the day, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Less water in the body → more ADH → more water reabsorbed → less, more concentrated urine. Glucose is normally all reabsorbed, but above about 10 mmol/L some is left in the urine. Dialysis removes urea by diffusion: the fluid must have no urea but normal glucose and salts." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("kd-sim", diff, uses, mk);
const C = {
  pale: () => simQ(1, "Make the urine <b>pale and dilute</b>: below <b>300 mOsm/L</b>.", st({ water: 1.5 }), s => ok(osm(s) < 300, "Lots of water → little ADH → the kidneys let the extra water go.", said(s)), { water: 4 }, { lock: ["sweat"], wrong: { water: 3 } }),
  dark: () => simQ(1, "Someone drinks 2 L. Make their urine <b>very concentrated</b> (over 1000 mOsm/L) without changing the drink.", st(), s => ok(osm(s) > 1000, "Sweating loses water, so ADH rises and only a little dark urine is made.", said(s)), { sweat: true }, { lock: ["water"], wrong: { sweat: false } }),
  adhHi: () => simQ(1, "Make the pituitary release <b>lots of ADH</b>.", st(), s => ok(adh(s) === "high", "Drinking little → the blood becomes concentrated → high ADH → water is saved.", said(s)), { water: 1 }, { lock: ["sweat"], wrong: { water: 2 } }),
  vol2: () => simQ(1, "On a <b>hot day</b>, make the urine volume <b>2.0 L/day</b>.", st({ sweat: true }), s => ok(Math.abs(urine(s) - 2) < 0.01, "4 L in − 0.5 L (breath, faeces) − 1.5 L sweat = 2 L of urine.", said(s)), { water: 4 }, { lock: ["sweat"], wrong: { water: 3.5 } }),
  glu: () => simQ(2, "Show what happens in <b>untreated diabetes</b>: make glucose appear in the urine.", st(), s => ok(gluU(s) > 0, "Above 10 mmol/L the tubules can't reabsorb all the glucose.", said(s)), { glu: 15 }, { lock: ["water", "sweat", "prot"], wrong: { glu: 8 } }),
  noGlu: () => simQ(2, "Choose the <b>highest</b> blood glucose that still gives <b>no glucose</b> in the urine.", st({ glu: 15 }), s => ok(s.glu === 8 && gluU(s) === 0, "8 mmol/L: still below the threshold, so all of it is reabsorbed.", gluU(s) ? said(s) : "No glucose — but a higher level also gives none."), { glu: 8 }, { lock: ["water", "sweat", "prot"], wrong: { glu: 5 } }),
  urea: () => simQ(2, "Make the kidneys excrete the <b>most urea</b>.", st(), s => ok(s.prot === "high", "Excess amino acids are deaminated in the liver → urea → excreted.", said(s)), { prot: "high" }, { lock: ["water", "sweat", "glu"], wrong: { prot: "normal" } }),
  g65: () => simQ(2, "Make the urine contain about <b>65 g</b> of glucose a day.", st(), s => ok(Math.abs(gluU(s) - 64.8) < 1, "12 mmol/L: (12 − 10) × 180 L = 360 mmol ≈ 65 g of glucose.", said(s)), { glu: 12 }, { lock: ["water", "sweat", "prot"], wrong: { glu: 15 } }),
  fail: () => simQ(3, "Show <b>kidney failure</b>: urea builds up in the blood.", st(), s => ok(s.fail && bUrea(s) > 10, "With damaged kidneys, urea is not removed — it becomes toxic.", said(s)), { fail: true }, { wrong: { fail: false } }),
  dial: () => simQ(3, "This patient has kidney failure. Bring their blood urea <b>back near normal</b>.", st({ fail: true }), s => ok(bUrea(s) < 10 && bGlu(s) >= 4, "Dialysis: urea diffuses out of the blood into the urea-free fluid.", said(s)), { dial: true }, { lock: ["fail"], wrong: { dial: false } }),
  fu: () => simQ(3, "The dialysis is running but <b>no urea</b> is being removed. Fix the dialysis fluid.", st({ fail: true, dial: true, fu: "blood" }), s => ok(bUrea(s) < 10 && bGlu(s) >= 4, "No urea in the fluid → a concentration gradient → urea diffuses out.", said(s)), { fu: "none" }, { lock: ["fail", "dial", "fg"], wrong: { fu: "blood" } }),
  fg: () => simQ(3, "This dialysis fluid is pulling <b>glucose</b> out of the blood too. Fix it.", st({ fail: true, dial: true, fg: "none" }), s => ok(bGlu(s) >= 4 && bUrea(s) < 10, "Normal glucose in the fluid → no gradient → glucose stays in the blood.", said(s)), { fg: "normal" }, { lock: ["fail", "dial", "fu"], wrong: { fg: "none" } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("kd-pick", diff, 2, () => {
    if (diff < 3) { const parts = E.shuffle(["glom", "pct", "loop", "cd"]), Z = { glom: [250, 70], pct: [380, 120], loop: [470, 235], cd: [610, 220] }, NM = { glom: "glomerulus", pct: "first coiled tubule", loop: "loop of Henle", cd: "collecting duct" };
      const ask = diff === 1 ? choice(["glom", "cd"]) : choice(["pct", "loop"]), Q = { glom: "where blood is <b>filtered</b> under high pressure", cd: "where <b>ADH</b> makes more water be reabsorbed", pct: "where <b>all the glucose</b> is reabsorbed", loop: "the part that builds up a <b>salt gradient</b> so water can be reabsorbed" };
      return { kind: "pick", title: "👆 Parts of a nephron", prompt: "Click the part " + Q[ask] + ".", answer: ["k" + parts.indexOf(ask)], names: Object.fromEntries(parts.map((p, i) => ["k" + i, NM[p]])),
        visual: s2 => svgW(`<path d="M280,80 C340,100 330,140 380,140 C430,140 410,90 450,100 L450,250 Q470,285 490,250 L490,110 C530,90 560,130 545,150 C530,170 600,170 610,170 L610,290" fill="none" stroke="#bcaaa4" stroke-width="14" stroke-linecap="round"/><circle cx="250" cy="70" r="28" fill="#ffebee" stroke="#c62828" stroke-width="3"/>` + parts.map((p, i) => `<g class="pk" data-k="k${i}"><circle cx="${Z[p][0]}" cy="${Z[p][1]}" r="22" fill="#5c6bc0" opacity=".9" ${E.ring(s2["k" + i])}/>${T(Z[p][0], Z[p][1] + 6, "ABCD"[i], { s: 16, c: "#fff" })}</g>`).join("")),
        explain: "Glomerulus → filtration; first coiled tubule → glucose and most water reabsorbed; loop of Henle → salt gradient; collecting duct → ADH controls water.", summary: "Nephron" }; }
    const subs = E.shuffle([{ k: "glu", nm: "glucose", ok: true }, { k: "aa", nm: "amino acids", ok: true }, { k: "urea", nm: "urea", ok: false }, { k: "prot", nm: "protein", ok: false }]);
    return { kind: "pick", many: true, title: "👆 Filtered and reabsorbed", prompt: "Click <b>every</b> substance that is <b>filtered</b> into the nephron and then <b>completely reabsorbed</b> (healthy person).", answer: subs.map((o, i) => o.ok ? "k" + i : null).filter(Boolean), names: Object.fromEntries(subs.map((o, i) => ["k" + i, o.nm])),
      visual: s2 => svgW(subs.map((o, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 120, o.nm, { s: 20, c: "#37474f" }) + T(x + 98, 170, { glu: "C₆H₁₂O₆", aa: "building blocks of protein", urea: "CO(NH₂)₂", prot: "large molecules" }[o.k], { s: 12, c: "#78909c" }), "k" + i, s2); }).join("")),
      explain: "Glucose and amino acids are filtered but all reabsorbed. Urea stays in the urine. Proteins are too big to be filtered.", summary: "Selective reabsorption" };
  }),
  num: diff => E.diaT("kd-num", diff, 2, () => {
    if (diff === 1) { const u = choice([1, 1.5, 2, 2.5]), ans = Math.round((180 - u) / 180 * 1000) / 10;
      return { kind: "num", title: "🧮 Water reabsorbed", prompt: `The kidneys filter <b>180 L</b> a day and make <b>${u} L</b> of urine. What percentage of the filtered water is reabsorbed?`, visual: render(st({ reveal: true })), fields: [{ label: "Reabsorbed", unit: "%", answer: ans, tol: 0.1 }], explain: `(180 − ${u}) ÷ 180 × 100 = ${fmt(ans)} %.`, summary: "Reabsorption" }; }
    if (diff === 2) { const p = choice([0.2, 0.3, 0.4]), u = choice([12, 18, 20, 24]), ans = Math.round(u / p * 10) / 10;
      return { kind: "num", title: "🧮 Concentrating urea", prompt: `Plasma contains <b>${p} g/L</b> of urea; urine contains <b>${u} g/L</b>. How many times more concentrated is urea in urine?`, visual: render(st({ reveal: true })), fields: [{ label: "Times more concentrated", unit: "×", answer: ans, tol: 0.2 }], explain: `${u} ÷ ${p} = ${fmt(ans)} ×.`, summary: "Concentration factor" }; }
    const g0 = choice([5, 6, 4.5]), ans = Math.round(g0 * 180 * 180 / 1000);
    return { kind: "num", title: "🧮 Glucose filtered", prompt: `Blood glucose is <b>${g0} mmol/L</b> and <b>180 L</b> of plasma is filtered each day. Glucose = 180 g/mol. What mass of glucose is filtered (and reabsorbed) per day?`, visual: render(st({ glu: 5, reveal: true })), fields: [{ label: "Mass of glucose", unit: "g", answer: ans, tol: 2 }], explain: `${g0} × 180 = ${g0 * 180} mmol = ${fmt(g0 * 180 / 1000)} mol × 180 g/mol = ${ans} g.`, summary: "Filtered load" };
  }),
  mcq: diff => E.diaT("kd-mcq", diff, 2, () => { const q = choice([
      { ask: "Where is urea made?", ok: "In the liver, from excess amino acids", bad: ["In the kidneys", "In the bladder", "In the muscles from glucose"], ex: "Deamination in the liver; the kidneys only excrete it." },
      { ask: "On a hot day the urine is darker because…", ok: "more ADH is released, so more water is reabsorbed", bad: ["less ADH is released", "the kidneys stop working", "urea is made by sweat glands"], ex: "Less water leaves in urine to make up for water lost in sweat." },
      { ask: "Why is protein normally absent from urine?", ok: "Protein molecules are too large to pass through the filter", bad: ["Protein is reabsorbed in the bladder", "Protein is turned into glucose", "The liver removes all protein"], ex: "Protein in urine can be a sign of kidney damage." },
      { ask: "Why does dialysis fluid contain normal concentrations of glucose and salts?", ok: "So there is no concentration gradient and they are not lost from the blood", bad: ["To feed the kidneys", "To add extra glucose to the blood", "To make the fluid sterile"], ex: "Only urea (and excess salts/water) should diffuse out." },
      { ask: "An advantage of a kidney transplant over dialysis is…", ok: "the patient no longer needs long dialysis sessions and diet limits", bad: ["there is no risk of rejection", "no donor is needed", "it never needs medicine"], ex: "But the patient must take drugs to prevent rejection." },
      { ask: "ADH is released by…", ok: "the pituitary gland", bad: ["the kidney", "the pancreas", "the liver"], ex: "It is controlled by the brain's detection of blood concentration (negative feedback)." }]);
    return { kind: "mcq", title: "📘 Kidney ideas", prompt: "Think about filtration, reabsorption and ADH.", visual: render(st({ reveal: true, water: choice([1, 2, 4]) })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Excretion" }; })
};
const LEVELS = {
  1: { intro: "Your kidneys balance the water in your body. ADH from the brain tells them how much water to keep.", pool: () => [S(1, 1, C.pale), S(2, 1, C.adhHi), S(2, 1, C.dark), S(3, 1, C.vol2), D.pick(1), D.num(1), D.mcq(2)] },
  2: { intro: "Nephrons filter the blood, then take back everything useful. Some substances stay in the urine.", pool: () => [S(1, 1, C.urea), S(2, 1, C.glu), S(2, 1, C.noGlu), S(3, 1, C.g65), D.pick(2), D.num(2), D.mcq(3)] },
  3: { intro: "When kidneys fail, urea builds up. A dialysis machine cleans the blood by diffusion.", pool: () => [S(1, 1, C.fail), S(2, 1, C.dial), S(3, 1, C.fu), S(3, 1, C.fg), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Change how much water is drunk, the weather, blood glucose and diet. Try kidney failure and dialysis too.",
  state: () => st(), controls: () => ctls(3), render, run, runLabel: "▶ Run one day",
  goals: () => [{ txt: "Make dilute urine (drink lots)", test: (s, m) => m.d }, { txt: "Make concentrated urine", test: (s, m) => m.c }, { txt: "Try dialysis on a failed kidney", test: (s, m) => m.x }],
  track: (s, m, ran) => { if (!ran) return; if (!s.fail && osm(s) < 300) m.d = 1; if (!s.fail && osm(s) > 900) m.c = 1; if (s.fail && s.dial) m.x = 1; },
  facts: () => "📘 Your kidneys filter about <b>180 litres</b> of plasma every day — but you only make about 1.5 L of urine."
});
E.start({ labId: "kidney", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🫘", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🫘", "💧", "🧪", "✨"],
  exploreDemo: () => [{ set: { water: 4, sweat: false }, run: true }, { set: { water: 1 }, run: true }, { set: { fail: true }, run: false }, { set: { dial: true }, run: true }] });
})();
