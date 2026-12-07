"use strict";
// ===== Polymers — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const ADD = {
  ethene: { name: "ethene", poly: "poly(ethene)", sub: ["H", "H", "H", "H"], mr: 28, d: 0.95, tm: 130, use: "bags, bottles, cling film" },
  propene: { name: "propene", poly: "poly(propene)", sub: ["H", "H", "H", "CH₃"], mr: 42, d: 0.9, tm: 160, use: "ropes, crates, carpets" },
  chloro: { name: "chloroethene", poly: "PVC, poly(chloroethene)", sub: ["H", "H", "H", "Cl"], mr: 62.5, d: 1.38, tm: 80, use: "pipes, window frames" },
  tfe: { name: "tetrafluoroethene", poly: "PTFE (Teflon)", sub: ["F", "F", "F", "F"], mr: 100, d: 2.2, tm: 327, use: "non-stick pans" },
  styrene: { name: "phenylethene (styrene)", poly: "polystyrene", sub: ["H", "H", "H", "C₆H₅"], mr: 104, d: 1.05, tm: 100, use: "packaging, cups" } };
const COND = {
  nylon: { name: "diamine + dicarboxylic acid", poly: "nylon-6,6 (polyamide)", ma: 116, mb: 146, pair: true, link: "amide", d: 1.14, use: "clothes, ropes, toothbrush bristles", mon: "H₂N–▭–NH₂  +  HOOC–▭–COOH", unit: "–[ NH–▭–NH–CO–▭–CO ]ₙ–" },
  pet: { name: "diol + dicarboxylic acid", poly: "polyester (PET)", ma: 62, mb: 166, pair: true, link: "ester", d: 1.38, use: "drinks bottles, fleece", mon: "HO–▭–OH  +  HOOC–▭–COOH", unit: "–[ O–▭–O–CO–▭–CO ]ₙ–" },
  protein: { name: "amino acids (glycine)", poly: "protein (polypeptide)", ma: 75, pair: false, link: "peptide", d: 1.35, use: "muscle, enzymes, hair", mon: "H₂N–CH₂–COOH", unit: "–[ NH–CH₂–CO ]ₙ–" },
  starch: { name: "glucose", poly: "starch", ma: 180, pair: false, link: "glycosidic", d: 1.5, use: "energy store in plants", mon: "glucose  C₆H₁₂O₆", unit: "–[ C₆H₁₀O₅ ]ₙ–" } };
const isA = s => !!ADD[s.mon];
const water = s => isA(s) ? 0 : COND[s.mon].pair ? 2 * s.n - 1 : s.n - 1;
const Mr = s => { if (isA(s)) return Math.round(s.n * ADD[s.mon].mr * 10) / 10; const c = COND[s.mon]; return s.n * (c.ma + (c.pair ? c.mb : 0)) - 18 * water(s); };
const LDPE = s => s.mon === "ethene" && s.branch === "branched", plas = s => s.mon === "chloro" && s.plast;
const dens = s => isA(s) ? (LDPE(s) ? 0.92 : plas(s) ? 1.3 : ADD[s.mon].d) : COND[s.mon].d;
const setting = s => isA(s) && s.cross === "many";
const feel = s => setting(s) ? "hard and rigid — cannot be reshaped" : plas(s) ? "soft and flexible" : LDPE(s) ? "soft, flexible, low density (LDPE)" : s.mon === "ethene" ? "stiff, strong, high density (HDPE)" : "strong — long chains tangle";
const pname = s => isA(s) ? ADD[s.mon].poly : COND[s.mon].poly;
const mname = s => isA(s) ? ADD[s.mon].name : COND[s.mon].name;
function mol(x, y, sub, poly, single3) { const c1 = x - 25, c2 = x + 25;
  let g = poly || single3 ? `<line x1="${c1 + 9}" y1="${y}" x2="${c2 - 9}" y2="${y}" stroke="#37474f" stroke-width="2.5"/>` : `<line x1="${c1 + 9}" y1="${y - 4}" x2="${c2 - 9}" y2="${y - 4}" stroke="#37474f" stroke-width="2.5"/><line x1="${c1 + 9}" y1="${y + 4}" x2="${c2 - 9}" y2="${y + 4}" stroke="#37474f" stroke-width="2.5"/>`;
  g += T(c1, y + 6, "C", { s: 18, c: "#263238" }) + T(c2, y + 6, "C", { s: 18, c: "#263238" });
  [[c1, -1], [c1, 1], [c2, -1], [c2, 1]].forEach(([cx, d], i) => { g += `<line x1="${cx}" y1="${y + d * 11}" x2="${cx}" y2="${y + d * 28}" stroke="#37474f" stroke-width="2.5"/>` + T(cx, y + d * 40 + 5, sub[i], { s: 15, c: sub[i] === "H" ? "#546e7a" : "#c62828" }); });
  if (single3) g += `<line x1="${c1 - 10}" y1="${y}" x2="${c1 - 26}" y2="${y}" stroke="#37474f" stroke-width="2.5"/>${T(c1 - 36, y + 5, "H", { s: 15, c: "#546e7a" })}<line x1="${c2 + 10}" y1="${y}" x2="${c2 + 26}" y2="${y}" stroke="#37474f" stroke-width="2.5"/>${T(c2 + 38, y + 5, single3, { s: 15, c: single3 === "H" ? "#546e7a" : "#c62828" })}`;
  if (poly) g += `<line x1="${c1 - 10}" y1="${y}" x2="${c1 - 42}" y2="${y}" stroke="#37474f" stroke-width="2.5"/><line x1="${c2 + 10}" y1="${y}" x2="${c2 + 42}" y2="${y}" stroke="#37474f" stroke-width="2.5"/><path d="M${c1 - 28},${y - 52} h-8 v104 h8 M${c2 + 28},${y - 52} h8 v104 h-8" fill="none" stroke="#37474f" stroke-width="2.5"/>` + T(c2 + 46, y + 58, "n", { s: 15, c: "#37474f" });
  return g; }
function chains(s) { let g = ""; const cond = !isA(s);
  for (let i = 0; i < 5; i++) { const y = 228 + i * 36; let d = `M50,${y}`; for (let j = 1, x = 58; x <= 520; j++, x += 8) d += ` L${x},${y + (j % 2 ? -6 : 6)}`;
    g += `<path d="${d}" fill="none" stroke="${cond ? "#5e35b1" : "#1e88e5"}" stroke-width="2.5"${cond && COND[s.mon].pair ? ' stroke-dasharray="22 6"' : ""}/>`;
    if (LDPE(s)) for (let x = 70 + i * 9; x < 510; x += 46) g += `<path d="M${x},${y} l-6,-14 l6,-8" fill="none" stroke="#1e88e5" stroke-width="2.5"/>`;
    if (setting(s) && i < 4) for (let x = 80 + i * 23; x < 510; x += 70) g += `<line x1="${x}" y1="${y + 6}" x2="${x}" y2="${y + 30}" stroke="#e53935" stroke-width="3"/>`;
    if (plas(s) && i < 4) for (let x = 64 + i * 17; x < 510; x += 42) g += `<circle cx="${x}" cy="${y + 18}" r="5" fill="#66bb6a"/>`; }
  if (cond) g += T(285, 410, "💧 " + fmt(water(s)) + " water molecules given off", { s: 12, c: "#0277bd" });
  else g += T(285, 410, setting(s) ? "red = cross-links (covalent bonds between chains)" : plas(s) ? "green = plasticiser molecules push the chains apart" : LDPE(s) ? "branches stop the chains packing closely" : "long chains held together by weak intermolecular forces", { s: 11, c: "#546e7a" });
  return g; }
function render(s) {
  const show = s.reveal;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += T(285, 44, (isA(s) ? "Addition" : "Condensation") + " polymerisation · " + fmt(s.n) + " repeat units", { s: 13, c: "#37474f" });
  if (isA(s)) { const a = ADD[s.mon]; g += T(56, 116, "n", { s: 18, c: "#37474f" }) + mol(130, 110, a.sub) + T(130, 180, a.name, { s: 12, c: "#546e7a" });
    g += `<path d="M232,110 h56 m-10,-7 l10,7 l-10,7" fill="none" stroke="#37474f" stroke-width="2.5"/>`;
    g += show ? mol(410, 110, a.sub, true) + T(410, 180, a.poly, { s: 12, c: "#1565c0" }) : T(410, 118, "?", { s: 30, c: "#90a4ae" }); }
  else { const c = COND[s.mon]; g += T(285, 84, (c.pair ? "n " : "n ") + c.mon, { s: 15, c: "#263238" }) + `<path d="M285,96 v26 m-7,-10 l7,10 l7,-10" fill="none" stroke="#37474f" stroke-width="2.5"/>`;
    g += show ? T(285, 148, c.unit, { s: 16, c: "#1565c0" }) + T(285, 172, "+ (" + (c.pair ? "2n − 1" : "n − 1") + ") H₂O   ·   " + c.link + " links", { s: 13, c: "#0277bd" }) : T(285, 152, "?", { s: 30, c: "#90a4ae" }); }
  g += show ? chains(s) : T(285, 300, "press ▶ to polymerise", { s: 13, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "THE POLYMER", { s: 13, c: "#37474f" })}`;
  if (show) { let y = 62; const L = (t, o) => { g += T(137, y, t, o); y += (o.gap || 22); };
    L(pname(s), { s: 15, c: "#1565c0", gap: 28 });
    L("Mr of one chain: " + fmt(Mr(s)), { s: 13, c: "#37474f" });
    if (!isA(s)) L("water given off: " + fmt(water(s)) + " molecules", { s: 12, c: "#0277bd" });
    L("density: " + dens(s).toFixed(2) + " g/cm³", { s: 12, c: "#37474f" });
    if (isA(s) || s.mon === "nylon" || s.mon === "pet") L(setting(s) ? "heated: does NOT soften — it chars" : "heated: softens" + (isA(s) ? " at about " + (LDPE(s) ? 110 : plas(s) ? 60 : ADD[s.mon].tm) + " °C" : ""), { s: 11, c: setting(s) ? "#c62828" : "#e65100" });
    L(setting(s) ? "THERMOSETTING" : isA(s) || s.mon === "nylon" || s.mon === "pet" ? "THERMOSOFTENING" : "NATURAL POLYMER", { s: 12, c: "#6a1b9a" });
    if (isA(s)) L(feel(s), { s: 11, c: "#37474f" });
    L("uses: " + (isA(s) ? ADD[s.mon].use : COND[s.mon].use), { s: 11, c: "#546e7a" }); }
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 318, "Mr = n × Mr(monomer) for addition", { s: 11, c: "#37474f" }) + T(137, 338, "condensation: monomers join and", { s: 11, c: "#37474f" }) + T(137, 354, "give off small molecules (H₂O)", { s: 11, c: "#37474f" }) + T(137, 380, "cross-links → thermosetting", { s: 11, c: "#546e7a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "mon", type: "select", label: "Monomer", options: Object.keys(lv >= 3 ? COND : ADD).map(v => ({ v, label: lv >= 3 ? COND[v].name : ADD[v].name })), lock: lk("mon") },
  { id: "n", type: "range", label: "Chain length n", min: 100, max: 5000, step: 100, nudge: 100, unit: "units", lock: lk("n") },
  { id: "cross", type: "choice", label: "Cross-links between chains", options: [{ v: "none", label: "none" }, { v: "many", label: "many" }], hide: () => lv >= 3, lock: lk("cross") },
  { id: "branch", type: "choice", label: "Chain shape", options: [{ v: "straight", label: "straight" }, { v: "branched", label: "branched" }], hide: s => lv < 2 || lv >= 3 || s.mon !== "ethene", lock: lk("branch") },
  { id: "plast", type: "toggle", label: "Add plasticiser", hide: s => lv < 2 || lv >= 3 || s.mon !== "chloro", lock: lk("plast") }]; };
const st = (lv, o) => Object.assign({ lv, mon: lv >= 3 ? "nylon" : "ethene", n: 1000, cross: "none", branch: "straight", plast: false }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => `You made ${pname(s)}, Mr ${fmt(Mr(s))}.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🧶 Polymer challenge", prompt: "Choose the monomer and the chains, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Addition polymers form from monomers with a C=C double bond; nothing else is made, so Mr = n × Mr(monomer). Condensation polymers join two functional groups and give off water. Cross-links make a thermoset; branches lower the density; plasticisers make PVC flexible." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("po-sim", diff, uses, mk);
const all = ["mon", "n", "cross", "branch", "plast"], but = (...k) => all.filter(x => !k.includes(x));
const CH = {
  ptfe: () => simQ(1, "Make the polymer used to coat <b>non-stick frying pans</b>.", st(1), s => ok(s.mon === "tfe", "PTFE: the C–F bonds are very strong and other substances barely stick to it.", said(s)), { mon: "tfe" }, { lock: but("mon"), wrong: { mon: "chloro" } }),
  m28: () => simQ(1, "Make poly(ethene) chains with <b>Mr = 28 000</b>.", st(1, { n: 300 }), s => ok(s.mon === "ethene" && Mr(s) === 28000, "28 000 ÷ 28 = 1000 ethene units.", said(s)), { n: 1000 }, { lock: but("n"), wrong: { n: 900 } }),
  soft: () => simQ(1, "Make a poly(propene) that <b>melts</b> and can be remoulded and recycled.", st(1, { mon: "propene", cross: "many" }), s => ok(!setting(s), "No cross-links: the chains slide apart when heated (thermosoftening).", "Cross-links stop it melting."), { cross: "none" }, { lock: but("cross"), wrong: { cross: "many" } }),
  set: () => simQ(1, "Make a plastic for a <b>plug socket</b> that will <b>not soften</b> if it gets hot.", st(1), s => ok(setting(s), "Covalent cross-links hold the chains in place: thermosetting.", "Without cross-links it softens when heated."), { cross: "many" }, { lock: but("cross"), wrong: { cross: "none" } }),
  ldpe: () => simQ(2, "Make the soft, low-density poly(ethene) (<b>0.92 g/cm³</b>) used for carrier bags.", st(2), s => ok(LDPE(s), "Branches stop the chains packing closely: lower density, softer (LDPE).", `Density ${dens(s).toFixed(2)} g/cm³.`), { branch: "branched" }, { lock: but("branch"), wrong: { branch: "straight" } }),
  hose: () => simQ(2, "PVC is rigid. Make <b>flexible</b> PVC for a garden hose.", st(2, { mon: "chloro" }), s => ok(plas(s), "Plasticiser molecules sit between the chains so they slide past each other.", "Rigid PVC is used for pipes."), { plast: true }, { lock: but("plast"), wrong: { plast: false } }),
  pp: () => simQ(2, "Make poly(propene) with <b>Mr = 126 000</b>.", st(2, { mon: "propene" }), s => ok(s.mon === "propene" && Mr(s) === 126000, "Propene C₃H₆ has Mr 42: 126 000 ÷ 42 = 3000.", said(s)), { n: 3000 }, { lock: but("n"), wrong: { n: 2900 } }),
  ps: () => simQ(2, "Chains of 1500 units have <b>Mr = 156 000</b>. Which monomer was used?", st(2, { n: 1500 }), s => ok(Mr(s) === 156000, "156 000 ÷ 1500 = 104 → phenylethene (styrene), C₈H₈.", said(s)), { mon: "styrene" }, { lock: but("mon"), wrong: { mon: "tfe" } }),
  nylon: () => simQ(3, "Make <b>nylon</b>, the polyamide in clothes and ropes.", st(3, { mon: "pet" }), s => ok(s.mon === "nylon", "A diamine + a dicarboxylic acid join with amide links and give off water.", said(s)), { mon: "nylon" }, { lock: but("mon"), wrong: { mon: "protein" } }),
  starch: () => simQ(3, "Make the natural polymer that potatoes use to <b>store energy</b>.", st(3, { mon: "protein" }), s => ok(s.mon === "starch", "Starch: glucose units joined by condensation.", said(s)), { mon: "starch" }, { lock: but("mon"), wrong: { mon: "pet" } }),
  w1999: () => simQ(3, "Make PET chains that give off exactly <b>1999 water molecules</b> each.", st(3, { mon: "pet", n: 100 }), s => ok(water(s) === 1999, "n diol + n diacid form 2n − 1 ester links: 2 × 1000 − 1 = 1999.", `${fmt(water(s))} water molecules.`), { n: 1000 }, { lock: but("n"), wrong: { n: 900 } }),
  smr: () => simQ(3, "Make starch chains with <b>Mr = 162 018</b> (glucose Mr 180).", st(3, { mon: "starch", n: 500 }), s => ok(Mr(s) === 162018, "1000 × 180 − 999 × 18 = 162 018.", said(s)), { n: 1000 }, { lock: but("n"), wrong: { n: 1100 } })
};
const MOL = { ethene: [["H", "H", "H", "H"], 0, "ethene"], propene: [["H", "H", "H", "CH₃"], 0, "propene"], chloro: [["H", "H", "H", "Cl"], 0, "chloroethene"], tfe: [["F", "F", "F", "F"], 0, "tetrafluoroethene"], styrene: [["H", "H", "H", "C₆H₅"], 0, "styrene"], ethane: [["H", "H", "H", "H"], "H", "ethane"], cle: [["H", "H", "H", "H"], "Cl", "chloroethane"] };
const UNIT = { pe: ["–[CH₂–CH₂]ₙ–", 0], pvc: ["–[CH₂–CHCl]ₙ–", 0], pp: ["–[CH₂–CH(CH₃)]ₙ–", 0], ptfe: ["–[CF₂–CF₂]ₙ–", 0], nylon: ["–[NH–▭–NH–CO–▭–CO]ₙ–", 1], pet: ["–[O–▭–O–CO–▭–CO]ₙ–", 1], prot: ["–[NH–CH₂–CO]ₙ–", 1], starch: ["–[C₆H₁₀O₅]ₙ–", 1] };
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const molCard = (x, k, label) => mol(x + 98, 140, MOL[k][0], false, MOL[k][1]) + (label ? T(x + 98, 250, MOL[k][2], { s: 13, c: "#37474f" }) : "");
const D = {
  pick: diff => E.diaT("po-pick", diff, 2, () => {
    if (diff === 1) { const ks = E.shuffle(["ethene", "propene", "chloro", "tfe", "styrene"]).slice(0, 4), ask = choice(ks);
      return { kind: "pick", title: "👆 Find the monomer", prompt: `Click the monomer used to make <b>${ADD[ask].poly}</b>.`, answer: ["k" + ks.indexOf(ask)], names: Object.fromEntries(ks.map((k, i) => ["k" + i, ADD[k].name])),
        visual: s2 => svgW(ks.map((k, i) => card(15 + i * 212, molCard(15 + i * 212, k, false) + T(15 + i * 212 + 98, 40, "ABCD"[i], { s: 16, c: "#37474f" }), "k" + i, s2)).join("")), explain: `${ADD[ask].poly} is made from ${ADD[ask].name}.`, summary: "Monomers and polymers" }; }
    if (diff === 2) { let ks; for (let t = 0; t < 50; t++) { ks = E.shuffle(Object.keys(MOL)).slice(0, 4); const n = ks.filter(k => !MOL[k][1]).length; if (n >= 1 && n <= 3) break; }
      return { kind: "pick", many: true, title: "👆 Can it polymerise?", prompt: "Click <b>every</b> molecule that can form an <b>addition polymer</b>.", answer: ks.map((k, i) => MOL[k][1] ? null : "k" + i).filter(Boolean), names: Object.fromEntries(ks.map((k, i) => ["k" + i, MOL[k][2]])),
        visual: s2 => svgW(ks.map((k, i) => card(15 + i * 212, molCard(15 + i * 212, k, true), "k" + i, s2)).join("")), explain: "Only molecules with a C=C double bond (alkenes) can join by addition.", summary: "C=C needed" }; }
    let ks; for (let t = 0; t < 50; t++) { ks = E.shuffle(Object.keys(UNIT)).slice(0, 4); const n = ks.filter(k => UNIT[k][1]).length; if (n >= 1 && n <= 3) break; }
    return { kind: "pick", many: true, title: "👆 Condensation polymers", prompt: "Click <b>every</b> polymer made by <b>condensation</b> polymerisation.", answer: ks.map((k, i) => UNIT[k][1] ? "k" + i : null).filter(Boolean), names: Object.fromEntries(ks.map((k, i) => ["k" + i, UNIT[k][0]])),
      visual: s2 => svgW(ks.map((k, i) => { const x = 15 + i * 212; return card(x, T(x + 98, 50, "ABCD"[i], { s: 16, c: "#37474f" }) + T(x + 98, 150, UNIT[k][0], { s: 13, c: "#1565c0" }), "k" + i, s2); }).join("")), explain: "Amide, ester, peptide and glycosidic links come from condensation; a backbone of only C–C comes from addition.", summary: "Addition vs condensation" };
  }),
  num: diff => E.diaT("po-num", diff, 2, () => {
    if (diff === 1) { const k = choice(["ethene", "propene", "chloro", "tfe"]), n = choice([500, 1200, 2000, 3500]), ans = Math.round(n * ADD[k].mr * 10) / 10;
      return { kind: "num", title: "🧮 Mr of a chain", prompt: `A chain of ${ADD[k].poly} contains <b>${fmt(n)}</b> ${ADD[k].name} units (Mr ${ADD[k].mr}). Find the Mr of the chain.`, visual: render(st(1, { mon: k, n: Math.min(5000, n), reveal: true })), fields: [{ label: "Mr", unit: "", answer: ans, tol: 0 }], explain: `${fmt(n)} × ${ADD[k].mr} = ${fmt(ans)}.`, summary: "Mr = n × monomer" }; }
    if (diff === 2) { const k = choice(["ethene", "propene", "styrene", "tfe"]), n = choice([800, 1500, 2400, 4000]), m = n * ADD[k].mr;
      return { kind: "num", title: "🧮 Number of units", prompt: `A ${ADD[k].poly} chain has <b>Mr = ${fmt(m)}</b>. Monomer Mr = ${ADD[k].mr}. How many monomer units are in the chain?`, visual: render(st(2, { mon: k, reveal: true })), fields: [{ label: "n", unit: "units", answer: n, tol: 0 }], explain: `${fmt(m)} ÷ ${ADD[k].mr} = ${fmt(n)}.`, summary: "Degree of polymerisation" }; }
    const n = choice([200, 500, 1500, 3000]), ans = n * 180 - 18 * (n - 1);
    return { kind: "num", title: "🧮 Starch chain", prompt: `<b>${fmt(n)}</b> glucose molecules (Mr 180) join to make starch. One water (Mr 18) is lost for each link. Find the Mr of the chain.`, visual: render(st(3, { mon: "starch", n, reveal: true })), fields: [{ label: "Mr", unit: "", answer: ans, tol: 0 }], explain: `${fmt(n)} × 180 − ${fmt(n - 1)} × 18 = ${fmt(ans)}.`, summary: "Condensation Mr" };
  }),
  mcq: diff => E.diaT("po-mcq", diff, 2, () => { const q = choice([
      { ask: "Why don't thermosetting polymers melt when heated?", ok: "Strong covalent cross-links hold the chains in place", bad: ["Their chains are very short", "They contain water", "They have no chains"], ex: "Heating breaks covalent bonds before the chains can move: they char." },
      { ask: "Why does a longer chain make a polymer stronger and raise its softening point?", ok: "There are more intermolecular forces between longer chains", bad: ["Longer chains have more double bonds", "Shorter chains are cross-linked", "Longer chains are lighter"], ex: "More contact → more forces to overcome." },
      { ask: "What is the difference between addition and condensation polymerisation?", ok: "Condensation also gives off a small molecule such as water", bad: ["Addition needs two different monomers", "Condensation needs a C=C bond", "Addition gives off carbon dioxide"], ex: "Addition: only the polymer is made." },
      { ask: "Why are most addition polymers a problem in landfill?", ok: "They are not biodegradable — microbes cannot break the C–C chains", bad: ["They dissolve in rain", "They are radioactive", "They are made from water"], ex: "They last for hundreds of years." },
      { ask: "Why does LDPE have a lower density than HDPE?", ok: "Its branched chains cannot pack closely together", bad: ["It has fewer carbon atoms", "It contains air bubbles", "It has cross-links"], ex: "Straight chains pack tightly in HDPE." },
      { ask: "Proteins and DNA are…", ok: "natural condensation polymers", bad: ["addition polymers", "simple molecules", "thermosetting plastics"], ex: "Amino acids → protein; nucleotides → DNA." }]);
    return { kind: "mcq", title: "📘 Polymer ideas", prompt: "Think about chains, links and forces.", visual: render(st(diff >= 3 ? 2 : 1, { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Polymers" }; })
};
const LEVELS = {
  1: { intro: "Join thousands of small monomers into long polymer chains. Add cross-links and see what changes.", pool: () => [S(1, 1, CH.ptfe), S(2, 1, CH.m28), S(2, 1, CH.soft), S(3, 1, CH.set), D.pick(1), D.num(1), D.mcq(1)] },
  2: { intro: "Structure decides properties: chain length, branching and plasticisers.", pool: () => [S(1, 1, CH.ldpe), S(2, 1, CH.hose), S(3, 1, CH.pp), S(3, 1, CH.ps), D.pick(2), D.num(2), D.mcq(2)] },
  3: { intro: "Condensation polymers: nylon, polyester, proteins and starch give off water as they form.", pool: () => [S(1, 1, CH.nylon), S(2, 1, CH.starch), S(3, 1, CH.w1999), S(3, 1, CH.smr), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a monomer, the chain length and the cross-links. Press ▶ to polymerise.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Polymerise",
  goals: () => [{ txt: "Make two different polymers", test: (s, m) => Object.keys(m.p || {}).length >= 2 }, { txt: "Make a thermosetting polymer", test: (s, m) => m.t }, { txt: "Make a chain with Mr over 200 000", test: (s, m) => m.b }],
  track: (s, m, ran) => { if (!ran) return; m.p = m.p || {}; m.p[s.mon] = 1; if (setting(s)) m.t = 1; if (Mr(s) > 200000) m.b = 1; },
  facts: () => "📘 Poly(ethene) was discovered by accident in 1933 at ICI, when a reaction of ethene at very high pressure left a white waxy solid."
});
E.start({ labId: "polymers", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🧶", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🧶", "🧪", "🛍️", "✨"],
  exploreDemo: () => [{ set: { mon: "ethene" }, run: true }, { set: { mon: "tfe", cross: "many" }, run: true }, { set: { n: 3000 }, run: true }] });
})();
