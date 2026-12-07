"use strict";
// ===== Electrolysis — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const F = 96500, VM = 24000; // C/mol, cm³/mol at RTP
// cathode (−) and anode (+) products; z = electrons per particle, M = molar mass
const SET = {
  pbbr: { name: "Lead(II) bromide, PbBr₂", solid: true, sol: "#fff3e0", cat: { p: "Pb", z: 2, M: 207, kind: "metal", obs: "silver beads of lead" }, an: { p: "Br₂", z: 2, M: 160, kind: "liquid", obs: "brown bromine vapour", col: "#8d4004" }, ions: ["Pb²⁺", "Br⁻"] },
  nacl: { name: "Sodium chloride, NaCl", solid: true, sol: "#eceff1", cat: { p: "Na", z: 1, M: 23, kind: "metal", obs: "liquid sodium metal" }, an: { p: "Cl₂", z: 2, M: 71, kind: "gas", obs: "pale green chlorine gas", col: "#c0ca33" }, ions: ["Na⁺", "Cl⁻"] },
  al: { name: "Aluminium oxide in molten cryolite", solid: true, sol: "#fafafa", cat: { p: "Al", z: 3, M: 27, kind: "metal", obs: "molten aluminium" }, an: { p: "O₂", z: 4, M: 32, kind: "gas", obs: "oxygen (burns the carbon anode)", col: "#b0bec5" }, ions: ["Al³⁺", "O²⁻"] },
  cuso4: { name: "Copper(II) sulfate solution, carbon electrodes", sol: "#64b5f6", cat: { p: "Cu", z: 2, M: 63.5, kind: "metal", obs: "pink-brown copper coats it" }, an: { p: "O₂", z: 4, M: 32, kind: "gas", obs: "bubbles of oxygen", col: "#b0bec5" }, ions: ["Cu²⁺", "SO₄²⁻", "H⁺", "OH⁻"] },
  cucu: { name: "Copper(II) sulfate solution, copper electrodes", sol: "#64b5f6", cuAnode: true, cat: { p: "Cu", z: 2, M: 63.5, kind: "metal", obs: "copper deposited (gains mass)" }, an: { p: "Cu²⁺", z: 2, M: 63.5, kind: "dissolve", obs: "copper anode dissolves (loses mass)" }, ions: ["Cu²⁺", "SO₄²⁻", "H⁺", "OH⁻"] },
  cucl2: { name: "Copper(II) chloride solution (conc.)", sol: "#4db6ac", cat: { p: "Cu", z: 2, M: 63.5, kind: "metal", obs: "pink-brown copper coats it" }, an: { p: "Cl₂", z: 2, M: 71, kind: "gas", obs: "chlorine bubbles (bleaches litmus)", col: "#c0ca33" }, ions: ["Cu²⁺", "Cl⁻", "H⁺", "OH⁻"] },
  brine: { name: "Sodium chloride solution (conc. brine)", sol: "#e3f2fd", cat: { p: "H₂", z: 2, M: 2, kind: "gas", obs: "hydrogen bubbles (squeaky pop)", col: "#e0e0e0" }, an: { p: "Cl₂", z: 2, M: 71, kind: "gas", obs: "chlorine bubbles (bleaches litmus)", col: "#c0ca33" }, ions: ["Na⁺", "Cl⁻", "H⁺", "OH⁻"], left: "NaOH" },
  dnacl: { name: "Sodium chloride solution (very dilute)", sol: "#f1f8fe", cat: { p: "H₂", z: 2, M: 2, kind: "gas", obs: "hydrogen bubbles", col: "#e0e0e0" }, an: { p: "O₂", z: 4, M: 32, kind: "gas", obs: "oxygen bubbles", col: "#b0bec5" }, ions: ["Na⁺", "Cl⁻", "H⁺", "OH⁻"] },
  h2so4: { name: "Dilute sulfuric acid (water)", sol: "#f1f8fe", cat: { p: "H₂", z: 2, M: 2, kind: "gas", obs: "hydrogen bubbles", col: "#e0e0e0" }, an: { p: "O₂", z: 4, M: 32, kind: "gas", obs: "oxygen bubbles", col: "#b0bec5" }, ions: ["H⁺", "SO₄²⁻", "OH⁻"] }
};
const KEYS = Object.keys(SET);
const flows = s => !SET[s.set].solid || s.melt;
const Q = s => s.I * s.t * 60;
const mol = (s, side) => Q(s) / F / SET[s.set][side].z;
const mass = (s, side) => Math.round(mol(s, side) * SET[s.set][side].M * 1000) / 1000;
const vol = (s, side) => Math.round(mol(s, side) * VM * 10) / 10;
const amt = (s, side) => { const o = SET[s.set][side]; return o.kind === "gas" ? fmt(vol(s, side)) + " cm³" : o.kind === "liquid" ? fmt(mass(s, side)) + " g" : (o.kind === "dissolve" ? "−" : "+") + fmt(mass(s, side)) + " g"; };
function render(s) {
  const S = SET[s.set], show = s.reveal, on = show && flows(s), solid = S.solid && !s.melt;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  // supply
  g += `<rect x="235" y="40" width="100" height="40" rx="8" fill="#37474f"/>${T(285, 66, show ? s.I + " A" : "DC supply", { s: 14, c: "#fff" })}${T(222, 66, "−", { s: 20, c: "#1565c0" })}${T(348, 66, "+", { s: 20, c: "#c62828" })}`;
  g += `<path d="M235,60 H165 V130 M335,60 H405 V130" fill="none" stroke="#455a64" stroke-width="3"/>`;
  // container
  g += S.solid ? `<path d="M100,170 L120,340 H450 L470,170" fill="#eceff1" stroke="#78909c" stroke-width="3"/>` : `<path d="M100,150 V330 a12,12 0 0 0 12,12 H458 a12,12 0 0 0 12,-12 V150" fill="none" stroke="#78909c" stroke-width="3"/>`;
  g += solid ? `<rect x="122" y="250" width="326" height="88" fill="#fff8e1" stroke="#bcaaa4"/>${T(285, 300, "solid — ions locked in a lattice", { s: 12, c: "#8d6e63" })}` : `<rect x="${S.solid ? 117 : 102}" y="200" width="${S.solid ? 336 : 366}" height="${S.solid ? 138 : 140}" fill="${S.sol}" opacity=".75"/>`;
  if (S.solid && s.melt) g += T(285, 362, "🔥 heated until molten", { s: 12, c: "#e65100" });
  // electrodes
  const ec = S.cuAnode ? "#d35400" : "#455a64";
  g += `<rect x="150" y="130" width="30" height="180" rx="3" fill="${ec}"/><rect x="390" y="130" width="30" height="180" rx="3" fill="${ec}"/>`;
  g += T(165, 124, "cathode (−)", { s: 12, c: "#1565c0" }) + T(405, 124, "anode (+)", { s: 12, c: "#c62828" });
  if (on) {
    if (S.cat.kind === "metal") g += `<rect x="146" y="210" width="38" height="100" rx="4" fill="${S.cat.p === "Cu" ? "#d35400" : "#cfd8dc"}" opacity=".9"/>`;
    else for (let i = 0; i < 9; i++) g += `<circle cx="${158 + (i % 3) * 8}" cy="${300 - i * 16}" r="${3 + (i % 2)}" fill="#fff" stroke="#90a4ae"/>`;
    if (S.an.kind === "gas") for (let i = 0; i < 9; i++) g += `<circle cx="${398 + (i % 3) * 8}" cy="${300 - i * 16}" r="${3 + (i % 2)}" fill="${S.an.col}" opacity=".8" stroke="#78909c"/>`;
    else g += `<rect x="394" y="210" width="22" height="100" fill="#fff" opacity=".5"/>`;
    if (S.an.p === "Br₂") g += `<ellipse cx="405" cy="150" rx="40" ry="18" fill="#8d4004" opacity=".35"/>`;
    g += T(230, 230, "+ ions →", { s: 11, c: "#1565c0" }) + T(340, 270, "← − ions", { s: 11, c: "#c62828" });
  }
  g += T(285, 392, S.ions.join("  "), { s: 13, c: "#37474f" });
  if (!show) g += T(285, 420, "press ▶ to switch on", { s: 13, c: "#90a4ae" });
  else if (!flows(s)) g += T(285, 420, "no current — the ions cannot move", { s: 13, c: "#c62828" });
  // results
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 28, "OBSERVATIONS", { s: 13, c: "#37474f" })}${T(137, 48, S.name.length > 38 ? S.name.slice(0, 38) + "…" : S.name, { s: 10, c: "#78909c" })}`;
  if (on) {
    g += T(137, 78, "CATHODE (−): " + S.cat.p, { s: 14, c: "#1565c0" }) + T(137, 96, S.cat.obs, { s: 11, c: "#546e7a" }) + T(137, 114, `${S.ions[0]} + ${S.cat.z}e⁻ → ${S.cat.p === "H₂" ? "H₂ (from 2H⁺)" : S.cat.p}`, { s: 11, c: "#37474f" });
    g += T(137, 146, "ANODE (+): " + (S.an.kind === "dissolve" ? "Cu → Cu²⁺" : S.an.p), { s: 14, c: "#c62828" }) + T(137, 164, S.an.obs, { s: 11, c: "#546e7a" });
    if (S.left) g += T(137, 184, "solution left: sodium hydroxide", { s: 11, c: "#6a1b9a" });
    if (s.lv >= 3) g += `<rect x="12" y="198" width="251" height="112" rx="10" fill="#fff8e1"/>` + T(137, 220, `Q = I × t = ${s.I} × ${s.t * 60} = ${fmt(Q(s))} C`, { s: 12, c: "#37474f" }) + T(137, 242, `mol e⁻ = Q ÷ 96 500 = ${fmt(Math.round(Q(s) / F * 100000) / 100000)}`, { s: 12, c: "#37474f" }) + T(137, 268, "cathode: " + amt(s, "cat"), { s: 14, c: "#1565c0" }) + T(137, 292, "anode: " + amt(s, "an"), { s: 14, c: "#c62828" });
  } else if (show) g += T(137, 150, "nothing happens", { s: 16, c: "#c62828" });
  else g += T(137, 150, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 336, "Positive ions → cathode (reduction)", { s: 11, c: "#1565c0" }) + T(137, 354, "Negative ions → anode (oxidation)", { s: 11, c: "#c62828" }) + T(137, 376, "In water: H₂ forms unless the metal", { s: 10, c: "#78909c" }) + T(137, 392, "is less reactive than hydrogen", { s: 10, c: "#78909c" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "set", type: "select", label: "Electrolyte", options: KEYS.map(v => ({ v, label: SET[v].name })), lock: lk("set") },
  { id: "melt", type: "toggle", label: "Heat until molten (solids only)", lock: lk("melt") },
  { id: "I", type: "range", label: "Current", min: 0.5, max: 5, step: 0.5, nudge: 0.5, unit: "A", hide: () => lv < 3, lock: lk("I") },
  { id: "t", type: "range", label: "Time", min: 1, max: 60, step: 1, nudge: 1, unit: "min", hide: () => lv < 3, lock: lk("t") }]; };
const st = (lv, o) => Object.assign({ lv, set: "cuso4", melt: true, I: 1, t: 10 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => !flows(s) ? "The solid does not conduct — no products." : `Cathode: ${SET[s.set].cat.p}; anode: ${SET[s.set].an.kind === "dissolve" ? "copper dissolves" : SET[s.set].an.p}.`;
const near = (a, b, t) => Math.abs(a - b) <= t;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "⚡ Electrolysis challenge", prompt: "Set up the cell, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Ions must be free to move (molten or dissolved). Positive ions go to the cathode, negative ions to the anode. In solutions: hydrogen forms at the cathode unless the metal is less reactive than hydrogen (e.g. copper); oxygen forms at the anode unless a halide is concentrated. Q = It; moles of e⁻ = Q ÷ 96 500." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("el-sim", diff, uses, mk);
const prod = (s, side) => flows(s) ? SET[s.set][side].p : null;
const C = {
  melt: () => simQ(1, "Solid lead(II) bromide does not conduct. Make it <b>produce lead and bromine</b>.", st(1, { set: "pbbr", melt: false }), s => ok(prod(s, "cat") === "Pb", "Molten: the Pb²⁺ and Br⁻ ions are free to move to the electrodes.", said(s)), { melt: true }, { lock: ["set"], wrong: { melt: false } }),
  brown: () => simQ(1, "Choose an electrolyte that gives a <b>metal at the cathode</b> and a <b>brown vapour</b> at the anode.", st(1, { set: "nacl" }), s => ok(prod(s, "an") === "Br₂" && prod(s, "cat") === "Pb", "Molten lead bromide: lead at (−), bromine at (+).", said(s)), { set: "pbbr" }, { lock: ["melt"], wrong: { set: "nacl" } }),
  cuO2: () => simQ(1, "Get <b>copper</b> at the cathode and <b>oxygen</b> at the anode.", st(1, { set: "cucl2" }), s => ok(prod(s, "cat") === "Cu" && prod(s, "an") === "O₂", "CuSO₄(aq) with carbon electrodes: sulfate is not discharged, so OH⁻ gives O₂.", said(s)), { set: "cuso4" }, { lock: ["melt"], wrong: { set: "cucl2" } }),
  thin: () => simQ(1, "Make the <b>anode get thinner</b> while copper is deposited on the cathode.", st(1, { set: "cuso4" }), s => ok(flows(s) && SET[s.set].an.kind === "dissolve", "Copper electrodes: the anode dissolves (Cu → Cu²⁺ + 2e⁻) — this is how copper is purified.", said(s)), { set: "cucu" }, { lock: ["melt"], wrong: { set: "cuso4" } }),
  brineCl: () => simQ(2, "From a <b>sodium chloride solution</b>, get <b>chlorine</b> at the anode.", st(2, { set: "dnacl" }), s => ok(s.set !== "nacl" && prod(s, "an") === "Cl₂" && prod(s, "cat") === "H₂", "Concentrated brine: Cl⁻ is discharged instead of OH⁻. Hydrogen and NaOH form too.", s.set === "dnacl" ? "Too dilute: oxygen forms instead of chlorine." : said(s)), { set: "brine" }, { lock: ["melt"], wrong: { set: "dnacl" } }),
  ratio: () => simQ(2, "Collect hydrogen and oxygen in a <b>2 : 1</b> volume ratio (electrolysis of water).", st(2, { set: "brine" }), s => ok(prod(s, "cat") === "H₂" && prod(s, "an") === "O₂", "4 e⁻ make 2 H₂ but only 1 O₂ — so twice the volume of hydrogen.", said(s)), { set: "h2so4" }, { lock: ["melt"], wrong: { set: "brine" } }),
  noNa: () => simQ(2, "Get <b>hydrogen</b> (not the metal) at the cathode from a solution that contains <b>metal ions</b>.", st(2, { set: "cuso4" }), s => ok(prod(s, "cat") === "H₂" && SET[s.set].ions.some(i => /Na/.test(i)), "Sodium is more reactive than hydrogen, so H⁺ (from water) is reduced instead.", said(s)), { set: "brine" }, { lock: ["melt"], wrong: { set: "cuso4" } }),
  halo: () => simQ(2, "Get <b>copper</b> at the cathode and a <b>halogen</b> at the anode.", st(2, { set: "cuso4" }), s => ok(prod(s, "cat") === "Cu" && prod(s, "an") === "Cl₂", "Concentrated CuCl₂: Cu²⁺ is reduced and Cl⁻ is oxidised to chlorine.", said(s)), { set: "cucl2" }, { lock: ["melt"], wrong: { set: "cuso4" } }),
  cu032: () => simQ(3, "CuSO₄ with carbon electrodes. Deposit <b>0.32 g</b> of copper (±0.01 g).", st(3, { I: 1, t: 10 }), s => ok(near(mass(s, "cat"), 0.32, 0.01), `${fmt(Q(s))} C → ${fmt(mass(s, "cat"))} g Cu (Cu²⁺ needs 2 e⁻).`, `Only ${fmt(mass(s, "cat"))} g of copper.`), { t: 16 }, { lock: ["set", "melt", "I"], wrong: { t: 15 } }),
  h120: () => simQ(3, "Dilute sulfuric acid. Collect <b>120 cm³</b> of hydrogen at RTP (±2).", st(3, { set: "h2so4", I: 1, t: 10 }), s => ok(near(vol(s, "cat"), 120, 2), `${fmt(Q(s))} C → ${fmt(vol(s, "cat"))} cm³ H₂ (and half as much O₂).`, `${fmt(vol(s, "cat"))} cm³ of hydrogen.`), { t: 16 }, { lock: ["set", "melt", "I"], wrong: { t: 15 } }),
  al1: () => simQ(3, "Molten aluminium oxide. Make <b>1.0 g</b> of aluminium (±0.05 g).", st(3, { set: "al", I: 2, t: 30 }), s => ok(near(mass(s, "cat"), 1, 0.05), `${fmt(Q(s))} C → ${fmt(mass(s, "cat"))} g Al. Al³⁺ needs 3 electrons each — that's why aluminium costs so much electricity.`, `${fmt(mass(s, "cat"))} g of aluminium.`), { I: 3, t: 60 }, { lock: ["set", "melt"], wrong: { I: 3, t: 55 } }),
  most: () => simQ(3, "Same current and time (1 A, 30 min). Choose the electrolyte that deposits the <b>greatest mass of metal</b>.", st(3, { I: 1, t: 30 }), s => ok(prod(s, "cat") === "Pb", "Lead: 207 ÷ 2 = 103.5 g per mole of electrons — the most of any metal here.", prod(s, "cat") ? `${prod(s, "cat")}: ${SET[s.set].cat.kind === "metal" ? fmt(mass(s, "cat")) + " g" : "not a metal"}.` : said(s)), { set: "pbbr" }, { lock: ["I", "t", "melt"], wrong: { set: "cuso4" } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const SHORT = { pbbr: "PbBr₂ (molten)", nacl: "NaCl (molten)", al: "Al₂O₃ (molten)", cuso4: "CuSO₄(aq), carbon", cucu: "CuSO₄(aq), copper", cucl2: "CuCl₂(aq)", brine: "NaCl(aq), conc.", dnacl: "NaCl(aq), dilute", h2so4: "H₂SO₄(aq), dilute" };
const D = {
  pick: diff => E.diaT("el-pick", diff, 2, () => {
    if (diff === 1) { const ask = choice(["cat", "an", "pos"]), parts = E.shuffle(["cat", "an", "sup", "sol"]);
      const geo = { cat: [270, 150, 40, 120], an: [550, 150, 40, 120], sup: [380, 20, 100, 44], sol: [330, 200, 160, 60] }, nm = { cat: "cathode", an: "anode", sup: "power supply", sol: "electrolyte" };
      const ans = ask === "an" ? "an" : "cat";
      return { kind: "pick", title: "👆 Parts of the cell", prompt: ask === "cat" ? "Click where <b>reduction</b> happens (ions gain electrons)." : ask === "an" ? "Click where <b>oxidation</b> happens (ions lose electrons)." : "Click the electrode that <b>positive ions</b> move towards.", answer: ["k" + parts.indexOf(ans)], names: Object.fromEntries(parts.map((p, i) => ["k" + i, nm[p]])),
        visual: s2 => svgW(`<path d="M240,110 V280 H620 V110" fill="#e3f2fd" stroke="#78909c" stroke-width="3"/><path d="M290,150 V42 H380 M480,42 H570 V150" fill="none" stroke="#455a64" stroke-width="3"/>${T(372, 36, "−", { s: 18, c: "#1565c0" })}${T(490, 36, "+", { s: 18, c: "#c62828" })}` + parts.map((p, i) => { const [x, y, w, h] = geo[p]; return `<g class="pk" data-k="k${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${p === "sup" ? "#37474f" : p === "sol" ? "#90caf9" : "#455a64"}" opacity="${p === "sol" ? 0.6 : 1}" ${E.ring(s2["k" + i])}/>${T(x + w / 2, y + h / 2 + 6, "ABCD"[i], { s: 18, c: "#fff" })}</g>`; }).join("")),
        explain: "The cathode is connected to the negative terminal: positive ions gain electrons there (reduction). Oxidation happens at the anode (+).", summary: "Cathode and anode" }; }
    const pool = E.shuffle(KEYS.slice()).slice(0, 4), test = diff === 2 ? (k => SET[k].cat.p === "H₂") : (k => /Cl₂|Br₂/.test(SET[k].an.p));
    if (!pool.some(test)) pool[0] = diff === 2 ? "brine" : "cucl2"; if (pool.every(test)) pool[pool.indexOf(pool.find(test))] = "cuso4";
    return { kind: "pick", many: true, title: "👆 Predict the products", prompt: diff === 2 ? "Click <b>every</b> electrolyte that gives <b>hydrogen at the cathode</b>." : "Click <b>every</b> electrolyte that gives a <b>halogen at the anode</b>.", answer: pool.map((k, i) => test(k) ? "k" + i : null).filter(Boolean), names: Object.fromEntries(pool.map((k, i) => ["k" + i, SHORT[k]])),
      visual: s2 => svgW(pool.map((k, i) => { const x = 15 + i * 212; return card(x, `<rect x="${x + 48}" y="70" width="100" height="110" rx="10" fill="${SET[k].sol}" stroke="#78909c" stroke-width="2"/><rect x="${x + 64}" y="50" width="12" height="110" fill="#455a64"/><rect x="${x + 120}" y="50" width="12" height="110" fill="#455a64"/>` + T(x + 98, 218, SHORT[k], { s: 13, c: "#37474f" }) + T(x + 98, 244, SET[k].ions.slice(0, 2).join(" "), { s: 12, c: "#78909c" }), "k" + i, s2); }).join("")),
      explain: pool.map(k => SHORT[k] + ": " + SET[k].cat.p + " / " + (SET[k].an.kind === "dissolve" ? "Cu dissolves" : SET[k].an.p)).join("; ") + ".", summary: "Products" };
  }),
  num: diff => E.diaT("el-num", diff, 2, () => {
    const I = choice([0.5, 1, 1.5, 2, 2.5]), t = choice([10, 15, 20, 30, 40]), q = I * t * 60;
    if (diff === 1) return { kind: "num", title: "🧮 Charge", prompt: `A current of <b>${I} A</b> flows for <b>${t} minutes</b>. Q = I × t (t in seconds).`, visual: render(st(3, { I, t })), fields: [{ label: "Charge", unit: "C", answer: q, tol: 0.5 }], explain: `${I} × ${t * 60} = ${q} C.`, summary: "Q = It" };
    if (diff === 2) { const m = Math.round(q / F / 2 * 63.5 * 1000) / 1000;
      return { kind: "num", title: "🧮 Mass of copper", prompt: `${I} A for ${t} min through CuSO₄(aq): Q = ${q} C. Cu²⁺ + 2e⁻ → Cu; F = 96 500 C/mol; Cu = 63.5.`, visual: render(st(3, { I, t, reveal: true })), fields: [{ label: "Mass of copper", unit: "g", answer: m, tol: Math.max(0.005, m * 0.02) }], explain: `mol e⁻ = ${q} ÷ 96 500 = ${(q / F).toFixed(5)}; mol Cu = ÷ 2; mass = × 63.5 = ${fmt(m)} g.`, summary: "Faraday mass" }; }
    const v = Math.round(q / F / 4 * VM * 10) / 10;
    return { kind: "num", title: "🧮 Volume of oxygen", prompt: `${I} A for ${t} min through dilute H₂SO₄: Q = ${q} C. At the anode 4OH⁻ → O₂ + 2H₂O + 4e⁻. One mole of gas = 24 000 cm³ at RTP.`, visual: render(st(3, { set: "h2so4", I, t, reveal: true })), fields: [{ label: "Volume of O₂", unit: "cm³", answer: v, tol: Math.max(0.3, v * 0.02) }], explain: `mol e⁻ = ${(q / F).toFixed(5)}; mol O₂ = ÷ 4; × 24 000 = ${fmt(v)} cm³.`, summary: "Faraday volume" };
  }),
  mcq: diff => E.diaT("el-mcq", diff, 2, () => { const q = choice([
      { ask: "Why does solid sodium chloride not conduct electricity?", ok: "Its ions are held in fixed positions and cannot move", bad: ["It has no ions", "Its electrons are too heavy", "It is a metal"], ex: "Melting or dissolving frees the ions." },
      { ask: "Why is cryolite used in the extraction of aluminium?", ok: "It lowers the melting point, saving energy", bad: ["It makes the aluminium purer", "It is the source of aluminium", "It stops oxygen forming"], ex: "Al₂O₃ melts above 2000 °C; dissolved in cryolite it works at about 950 °C." },
      { ask: "In brine electrolysis, why does hydrogen form instead of sodium?", ok: "Sodium is more reactive than hydrogen, so H⁺ is reduced instead", bad: ["Sodium ions go to the anode", "Sodium is a gas", "There are no sodium ions"], ex: "Only metals less reactive than hydrogen are deposited from water." },
      { ask: "Why must the carbon anodes be replaced in aluminium extraction?", ok: "Oxygen formed at the anode reacts with the carbon to make CO₂", bad: ["They melt", "Aluminium sticks to them", "They turn into cryolite"], ex: "C + O₂ → CO₂ at about 950 °C." },
      { ask: "Reduction at the cathode means…", ok: "positive ions gain electrons", bad: ["negative ions lose electrons", "the electrode loses mass", "oxygen is added"], ex: "OIL RIG: reduction is gain of electrons." },
      { ask: "Doubling the current for the same time…", ok: "doubles the mass of product", bad: ["halves the product", "changes which product forms", "has no effect"], ex: "Mass ∝ Q = It (Faraday's first law)." }]);
    return { kind: "mcq", title: "📘 Electrolysis ideas", prompt: "Think about ions, electrodes and electrons.", visual: render(st(2, { set: choice(KEYS.filter(k => !SET[k].solid)), reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Electrolysis" }; })
};
const LEVELS = {
  1: { intro: "Electricity splits an ionic compound — but only when its ions can move (molten or dissolved).", pool: () => [S(1, 1, C.melt), S(2, 1, C.brown), S(2, 1, C.cuO2), S(3, 1, C.thin), D.pick(1), D.mcq(2), D.mcq(3)] },
  2: { intro: "In solutions, water's H⁺ and OH⁻ compete with the salt's ions. Predict which ones are discharged.", pool: () => [S(1, 1, C.ratio), S(2, 1, C.brineCl), S(2, 1, C.noNa), S(3, 1, C.halo), D.pick(2), D.pick(3), D.mcq(3)] },
  3: { intro: "Faraday: the amount of product depends on the charge. Q = It and 1 mol e⁻ = 96 500 C.", pool: () => [S(1, 1, C.most), S(2, 1, C.cu032), S(3, 1, C.h120), S(3, 1, C.al1), D.num(1), D.num(2), D.num(3)] }
};
const explore = E.exploreSim({
  intro: "Choose an electrolyte, melt the solids, set the current and time. Press ▶ to switch on.",
  state: () => st(3), controls: () => ctls(3), render, run, runLabel: "▶ Switch on",
  goals: () => [{ txt: "Try a solid that does not conduct", test: (s, m) => m.n }, { txt: "Get a metal at the cathode", test: (s, m) => m.m }, { txt: "Get a gas at both electrodes", test: (s, m) => m.g }],
  track: (s, m, ran) => { if (!ran) return; if (!flows(s)) m.n = 1; else { const S = SET[s.set]; if (S.cat.kind === "metal") m.m = 1; if (S.cat.kind === "gas" && S.an.kind === "gas") m.g = 1; } },
  facts: () => "📘 Humphry <b>Davy</b> used electrolysis to discover sodium, potassium and calcium in 1807–1808. Today almost all aluminium is made by electrolysis."
});
E.start({ labId: "electro", total: 7, plan: { sim: 4, dia: 3 }, emoji: "⚡", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["⚡", "🧪", "🔋", "✨"],
  exploreDemo: () => [{ set: { set: "pbbr", melt: false }, run: true }, { set: { melt: true }, run: true }, { set: { set: "h2so4" }, run: true }] });
})();
