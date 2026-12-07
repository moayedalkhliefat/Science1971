"use strict";
// ===== Flame Tests & Emission Spectra — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const r2 = x => Math.round(x * 100) / 100;
// main (brightest) line first; colour = what the eye sees in the flame
const ION = {
  Li: { name: "Lithium", f: "LiCl", sym: "Li⁺", g: 1, col: "#e0103c", cn: "crimson red", lines: [671, 610] },
  Na: { name: "Sodium", f: "NaCl", sym: "Na⁺", g: 1, col: "#ffb300", cn: "yellow-orange", lines: [589] },
  K: { name: "Potassium", f: "KCl", sym: "K⁺", g: 1, col: "#b388ff", cn: "lilac", lines: [766, 404] },
  Ca: { name: "Calcium", f: "CaCl₂", sym: "Ca²⁺", g: 2, col: "#ef5a1f", cn: "orange-red (brick red)", lines: [622, 554, 423] },
  Sr: { name: "Strontium", f: "SrCl₂", sym: "Sr²⁺", g: 2, col: "#d50000", cn: "red", lines: [650, 607, 461] },
  Ba: { name: "Barium", f: "BaCl₂", sym: "Ba²⁺", g: 2, col: "#9ccc65", cn: "apple green", lines: [554, 524] },
  Cu: { name: "Copper", f: "CuCl₂", sym: "Cu²⁺", g: "d", col: "#1fb5a5", cn: "blue-green", lines: [515, 522, 578] }
};
const KEYS = Object.keys(ION);
const parts = s => { const p = s.ion === "KNa" ? ["K", "Na"] : [s.ion]; if (!s.clean && !p.includes("Na")) p.push("Na"); return p; };
// what the eye sees: sodium's yellow swamps everything unless blue glass blocks it
const seen = s => { let p = parts(s); if (s.glass) p = p.filter(k => k !== "Na"); if (!p.length) return "none"; if (p.includes("Na")) return p.length === 1 ? "Na" : "mask"; return p[0]; };
const lines = s => { const out = []; parts(s).forEach(k => { if (!(s.glass && k === "Na")) ION[k].lines.forEach((l, i) => out.push({ l, k, main: i === 0 })); }); return out; };
const mainL = k => ION[k].lines[0];
const eV = l => r2(1240 / l);
const f14 = l => Math.round(2998 / l * 100) / 100; // c/λ in ×10¹⁴ Hz (λ in nm)
const EJ = l => Math.round(1986 / l * 100) / 100; // ×10⁻¹⁹ J
function lamCol(l) { const st = [[380, [120, 0, 160]], [440, [60, 60, 255]], [490, [0, 200, 220]], [530, [40, 200, 40]], [580, [240, 220, 0]], [620, [255, 120, 0]], [700, [220, 0, 0]], [800, [140, 0, 0]]]; if (l <= 380) return "rgb(120,0,160)"; for (let i = 1; i < st.length; i++) if (l <= st[i][0]) { const [a, ca] = st[i - 1], [b, cb] = st[i], t = (l - a) / (b - a); return `rgb(${ca.map((v, k) => Math.round(v + (cb[k] - v) * t)).join(",")})`; } return "rgb(140,0,0)"; }
const sx = (l, x0, w) => x0 + (Math.min(780, Math.max(380, l)) - 380) / 400 * w;
function spectrum(ls, x, y, w, h, dim) {
  let g = `<defs><linearGradient id="rb${x}${y}" x1="0" x2="1"><stop offset="0" stop-color="#7b1fa2"/><stop offset=".17" stop-color="#3949ab"/><stop offset=".32" stop-color="#00acc1"/><stop offset=".45" stop-color="#43a047"/><stop offset=".55" stop-color="#fdd835"/><stop offset=".65" stop-color="#fb8c00"/><stop offset=".85" stop-color="#e53935"/><stop offset="1" stop-color="#6d0000"/></linearGradient></defs>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#rb${x}${y})" opacity=".13"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0b0f1a" opacity="${dim ? 0.55 : 0.82}"/>`;
  ls.forEach(o => { const X = sx(o.l, x, w); g += `<rect x="${X - (o.main ? 2.5 : 1.5)}" y="${y}" width="${o.main ? 5 : 3}" height="${h}" fill="${lamCol(o.l)}"/>`; });
  [400, 500, 600, 700].forEach(t => g += `<line x1="${sx(t, x, w)}" y1="${y + h}" x2="${sx(t, x, w)}" y2="${y + h + 5}" stroke="#546e7a"/>${T(sx(t, x, w), y + h + 17, t, { s: 10, c: "#546e7a" })}`);
  return g;
}
function flame(cx, cy, col, sc) { sc = sc || 1;
  return `<g transform="translate(${cx},${cy}) scale(${sc})"><path d="M0,-150 C38,-90 52,-48 40,-10 C30,18 -30,18 -40,-10 C-52,-48 -38,-90 0,-150Z" fill="${col}" opacity=".85"/><path d="M0,-80 C16,-50 20,-30 14,-10 C8,4 -8,4 -14,-10 C-20,-30 -16,-50 0,-80Z" fill="#5c6bc0" opacity=".55"/></g>`; }
function render(s) {
  const show = s.reveal, sn = seen(s), col = !show ? "#90caf9" : sn === "none" ? "#7e57c2" : sn === "mask" ? "#ffb300" : ION[sn].col;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="330" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  // burner + flame + wire loop
  g += `<rect x="160" y="300" width="30" height="90" fill="#78909c"/><rect x="120" y="385" width="110" height="18" rx="6" fill="#546e7a"/>${flame(175, 300, col, 0.95)}`;
  g += `<line x1="320" y1="140" x2="205" y2="205" stroke="#8d6e63" stroke-width="5"/><circle cx="198" cy="210" r="9" fill="none" stroke="#b0bec5" stroke-width="3"/>`;
  if (show && !s.clean) g += `<circle cx="198" cy="210" r="5" fill="#ffecb3"/>`;
  if (s.glass) g += `<rect x="70" y="120" width="210" height="150" rx="10" fill="#1e40af" opacity=".28" stroke="#1e40af" stroke-width="3"/>${T(175, 114, "cobalt blue glass", { s: 12, c: "#1e40af" })}`;
  g += T(175, 46, s.ion === "KNa" ? "Sample: KCl + NaCl mixture" : "Sample: " + ION[s.ion].f, { s: 15, c: "#37474f" }) + T(175, 68, s.clean ? "wire cleaned in HCl ✔" : "wire NOT cleaned ✘", { s: 12, c: s.clean ? "#2e7d32" : "#c62828" });
  if (!show) g += T(175, 425, "press ▶ to hold the loop in the flame", { s: 12, c: "#90a4ae" });
  // results panel
  g += `<g transform="translate(370,20)"><rect width="470" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(235, 30, "WHAT YOU SEE", { s: 13, c: "#37474f" })}`;
  if (show) {
    const txt = sn === "none" ? "no colour (the glass blocks yellow)" : sn === "mask" ? "yellow — sodium hides the real colour" : ION[sn].cn + (s.glass ? " (through blue glass)" : "");
    g += `<circle cx="40" cy="62" r="14" fill="${col}"/>` + T(60, 68, "Flame colour: " + txt, { s: 14, c: "#37474f", a: "start" });
    if (s.scope) {
      const ls = lines(s);
      g += T(235, 108, "SPECTROSCOPE (line emission spectrum)", { s: 12, c: "#546e7a" }) + spectrum(ls, 30, 120, 410, 60) + T(235, 222, "wavelength (nm)", { s: 10, c: "#90a4ae" });
      if (ls.some(o => o.l > 760)) g += T(440, 222, "766 nm line (edge of red) ▲", { s: 10, c: "#c62828", a: "end" });
      const ks = [...new Set(ls.map(o => o.k))];
      g += ks.map((k, i) => T(30, 250 + i * 22, `${ION[k].sym}: ${ION[k].lines.join(", ")} nm`, { s: 13, c: "#37474f", a: "start" })).join("");
      if (s.calc && ks.length) { const k = ks[0], l = mainL(k);
        g += `<rect x="20" y="300" width="430" height="92" rx="10" fill="#fff8e1"/>` + T(235, 322, `${ION[k].name} brightest line: λ = ${l} nm`, { s: 14, c: "#e65100" }) + T(235, 346, `f = c ÷ λ = ${fmt(f14(l))} × 10¹⁴ Hz`, { s: 13, c: "#37474f" }) + T(235, 368, `E = hf = ${fmt(EJ(l))} × 10⁻¹⁹ J = ${fmt(eV(l))} eV`, { s: 13, c: "#37474f" }) + T(235, 386, "photon energy (eV) = 1240 ÷ λ (nm)", { s: 10, c: "#90a4ae" }); }
    } else g += T(235, 200, "Turn on the spectroscope to split the light into lines", { s: 12, c: "#90a4ae" });
  } else g += T(235, 200, "?", { s: 30, c: "#90a4ae" });
  if (!s.scope || !s.calc) g += T(235, 350, "Heat excites electrons to higher energy levels.", { s: 12, c: "#546e7a" }) + T(235, 370, "When they fall back they give out light of", { s: 12, c: "#546e7a" }) + T(235, 390, "exact wavelengths — a fingerprint of each element.", { s: 12, c: "#546e7a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "ion", type: "select", label: "Sample", options: KEYS.map(v => ({ v, label: ION[v].f + " (" + ION[v].name + ")" })).concat(lv >= 1 ? [{ v: "KNa", label: "KCl + NaCl mixture" }] : []), lock: lk("ion") },
  { id: "clean", type: "toggle", label: "Clean the wire in HCl first", lock: lk("clean") },
  { id: "glass", type: "toggle", label: "Look through cobalt blue glass", lock: lk("glass") },
  { id: "scope", type: "toggle", label: "Use the spectroscope", hide: () => lv < 2, lock: lk("scope") },
  { id: "calc", type: "toggle", label: "Show photon calculations", hide: () => lv < 3, lock: lk("calc") }]; };
const st = o => Object.assign({ ion: "Na", clean: true, glass: false, scope: false, calc: false }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => { const sn = seen(s); return sn === "none" ? "No colour is seen." : sn === "mask" ? "Only yellow is seen — sodium hides the other colour." : `The flame is ${ION[sn].cn} (${ION[sn].name}).`; };
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🔥 Flame test challenge", prompt: "Set up the test, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Each metal ion gives its own flame colour and its own set of spectral lines. A dirty wire adds sodium's strong yellow. Cobalt blue glass absorbs yellow light. Photon energy E = hf = hc ÷ λ (1240 ÷ λ in eV)." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("fl-sim", diff, uses, mk);
const near = (a, b, t) => Math.abs(a - b) <= t;
const has = (s, k) => lines(s).some(o => o.k === k);
const only = (s, k) => { const ks = [...new Set(lines(s).map(o => o.k))]; return ks.length === 1 && ks[0] === k; };
const C = {
  naOn: () => simQ(1, "Test the sample that gives a <b>yellow-orange</b> flame.", st({ ion: "Li" }), s => ok(seen(s) === "Na", "Sodium: the strong 589 nm line makes the flame yellow-orange.", said(s)), { ion: "Na" }, { lock: ["clean", "glass"], wrong: { ion: "Ca" } }),
  green: () => simQ(1, "Find the sample that gives an <b>apple-green</b> flame.", st({ ion: "Na" }), s => ok(seen(s) === "Ba", "Barium chloride gives an apple-green flame.", said(s)), { ion: "Ba" }, { lock: ["clean", "glass"], wrong: { ion: "Cu" } }),
  cleanK: () => simQ(1, "This potassium test looks yellow. Fix the method so the true <b>lilac</b> colour shows — <b>without</b> blue glass.", st({ ion: "K", clean: false }), s => ok(seen(s) === "K" && !s.glass, "A clean wire has no sodium on it, so potassium's lilac shows.", said(s)), { clean: true }, { lock: ["ion", "glass"], wrong: { clean: false } }),
  glassK: () => simQ(1, "A mixture of KCl and NaCl. Show the <b>potassium</b> colour even though sodium is present.", st({ ion: "KNa" }), s => ok(seen(s) === "K", "Cobalt blue glass absorbs sodium's yellow, so the lilac (crimson-purple) of potassium is seen.", said(s)), { glass: true }, { lock: ["ion", "clean"], wrong: { glass: false } }),
  sc589: () => simQ(2, "Use the spectroscope to show a spectrum with <b>one bright line at 589 nm</b> only.", st({ ion: "Li", scope: false }), s => ok(s.scope && only(s, "Na"), "Sodium's spectrum is one bright yellow line at 589 nm.", !s.scope ? "Turn on the spectroscope." : said(s)), { ion: "Na", scope: true }, { lock: ["clean", "glass"], wrong: { ion: "Na", scope: false } }),
  li671: () => simQ(2, "Which ion has its brightest line at <b>671 nm</b>? Test it with the spectroscope.", st({ ion: "Na", scope: true }), s => ok(only(s, "Li"), "Lithium: 671 nm (crimson).", said(s)), { ion: "Li" }, { lock: ["clean", "glass", "scope"], wrong: { ion: "Sr" } }),
  highE: () => simQ(2, "Find the ion whose <b>brightest</b> line has the <b>highest-energy photons</b>.", st({ ion: "Li", scope: true }), s => ok(only(s, "Cu"), "Copper: brightest line 515 nm — the shortest main wavelength, so the highest energy.", s.ion === "KNa" ? "Test one ion at a time." : `${ION[s.ion].name}: brightest line ${mainL(s.ion)} nm.`), { ion: "Cu" }, { lock: ["clean", "glass", "scope"], wrong: { ion: "Ba" } }),
  match: () => simQ(2, "An unknown has lines at <b>650, 607 and 461 nm</b>. Find the matching ion.", st({ ion: "Li", scope: true }), s => ok(only(s, "Sr"), "Strontium — its lines match exactly. Spectra are fingerprints.", said(s)), { ion: "Sr" }, { lock: ["clean", "glass", "scope"], wrong: { ion: "Li" } }),
  e185: () => simQ(3, "Find the ion whose brightest line has photons of <b>1.85 eV</b>.", st({ ion: "Na", scope: true, calc: true }), s => ok(s.ion !== "KNa" && near(eV(mainL(s.ion)), 1.85, 0.01), "Lithium: 1240 ÷ 671 = 1.85 eV.", s.ion === "KNa" ? "Test one ion at a time." : `${ION[s.ion].name}: ${fmt(eV(mainL(s.ion)))} eV.`), { ion: "Li" }, { lock: ["clean", "glass", "scope", "calc"], wrong: { ion: "Sr" } }),
  f509: () => simQ(3, "Find the ion whose brightest line has a frequency of <b>5.09 × 10¹⁴ Hz</b>.", st({ ion: "Cu", scope: true, calc: true }), s => ok(s.ion === "Na", "Sodium: 3.00 × 10⁸ ÷ 589 × 10⁻⁹ = 5.09 × 10¹⁴ Hz.", s.ion === "KNa" ? "Test one ion at a time." : `${ION[s.ion].name}: ${fmt(f14(mainL(s.ion)))} × 10¹⁴ Hz.`), { ion: "Na" }, { lock: ["clean", "glass", "scope", "calc"], wrong: { ion: "Ba" } }),
  mixK: () => simQ(3, "KCl + NaCl mixture: make the spectroscope show <b>only potassium's lines</b>.", st({ ion: "KNa", scope: true, calc: true }), s => ok(s.scope && only(s, "K"), "The blue glass removes sodium's 589 nm line, leaving 766 and 404 nm.", lines(s).some(o => o.k === "Na") ? "The 589 nm sodium line is still there." : said(s)), { glass: true }, { lock: ["ion", "clean", "scope"], wrong: { glass: false } }),
  lowE: () => simQ(3, "Find the ion whose <b>brightest</b> line has the <b>lowest-energy photons</b>.", st({ ion: "Na", scope: true, calc: true }), s => ok(s.ion === "K", "Potassium: 766 nm → 1240 ÷ 766 = 1.62 eV (near infrared).", s.ion === "KNa" ? "Test one ion at a time." : `${ION[s.ion].name}: ${fmt(eV(mainL(s.ion)))} eV.`), { ion: "K" }, { lock: ["clean", "glass", "scope", "calc"], wrong: { ion: "Li" } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("fl-pick", diff, 2, () => {
    if (diff === 1) { let pool = E.shuffle(KEYS.slice()).slice(0, 4); if (pool.every(k => ION[k].g === 1)) pool[0] = "Ba"; if (!pool.some(k => ION[k].g === 1)) pool[0] = "Na";
      return { kind: "pick", many: true, title: "👆 Group 1 flames", prompt: "Click <b>every</b> flame given by a <b>Group 1</b> (alkali metal) ion.", answer: pool.map((k, i) => ION[k].g === 1 ? "k" + i : null).filter(Boolean), names: Object.fromEntries(pool.map((k, i) => ["k" + i, ION[k].f])),
        visual: s2 => svgW(pool.map((k, i) => { const x = 15 + i * 212; return card(x, flame(x + 98, 225, ION[k].col, 0.85) + T(x + 98, 262, ION[k].f + " — " + ION[k].cn, { s: 12, c: "#37474f" }), "k" + i, s2); }).join("")),
        explain: "Group 1: lithium (crimson), sodium (yellow-orange), potassium (lilac).", summary: "Flame colours" }; }
    const pool = E.shuffle(KEYS.slice()).slice(0, 4), tgt = choice(pool);
    const want = diff === 2 ? `the spectrum of <b>${ION[tgt].name}</b>` : `the ion whose <b>brightest</b> line has the <b>${tgt === pool.reduce((a, b) => mainL(a) < mainL(b) ? a : b) ? "highest" : "lowest"}</b> photon energy`;
    const ext = pool.reduce((a, b) => mainL(a) < mainL(b) ? a : b), ext2 = pool.reduce((a, b) => mainL(a) > mainL(b) ? a : b), ans = diff === 2 ? tgt : (tgt === ext ? ext : ext2);
    return { kind: "pick", title: "👆 Spectral fingerprints", prompt: "Click " + want + ". (The thick line is the brightest.)", answer: [pool.map((k, i) => k === ans ? "k" + i : null).filter(Boolean)[0]], names: Object.fromEntries(pool.map((k, i) => ["k" + i, ION[k].name])),
      visual: s2 => svgW(pool.map((k, i) => { const x = 15 + i * 212; return card(x, spectrum(ION[k].lines.map((l, j) => ({ l, main: j === 0 })), x + 14, 70, 168, 80) + T(x + 98, 54, "Spectrum " + "ABCD"[i], { s: 14, c: "#37474f" }) + (diff === 3 ? T(x + 98, 210, ION[k].name, { s: 13, c: "#37474f" }) : "") + T(x + 98, 240, "brightest: " + mainL(k) + " nm", { s: 12, c: "#78909c" }), "k" + i, s2); }).join("")),
      explain: diff === 2 ? `${ION[tgt].name}: ${ION[tgt].lines.join(", ")} nm.` : "Shorter wavelength = higher photon energy (E = hc ÷ λ).", summary: "Line spectra" };
  }),
  num: diff => E.diaT("fl-num", diff, 2, () => {
    const k = choice(KEYS), l = mainL(k), vis = render(st({ ion: k, scope: true, reveal: true }));
    if (diff === 1) return { kind: "num", title: "🧮 Photon energy", prompt: `${ION[k].name}'s brightest line is at <b>${l} nm</b>. Photon energy (eV) = 1240 ÷ λ (nm).`, visual: vis, fields: [{ label: "Photon energy", unit: "eV", answer: eV(l), tol: 0.02 }], explain: `1240 ÷ ${l} = ${fmt(eV(l))} eV.`, summary: "E from λ" };
    if (diff === 2) return { kind: "num", title: "🧮 Frequency", prompt: `Light of <b>${l} nm</b>. Use f = c ÷ λ with c = 3.00 × 10⁸ m/s. Give f in units of 10¹⁴ Hz.`, visual: vis, fields: [{ label: "Frequency", unit: "× 10¹⁴ Hz", answer: Math.round(3000 / l * 100) / 100, tol: 0.03 }], explain: `3.00 × 10⁸ ÷ ${l} × 10⁻⁹ = ${fmt(Math.round(3000 / l * 100) / 100)} × 10¹⁴ Hz.`, summary: "f = c ÷ λ" };
    const f = Math.round(3000 / l * 100) / 100, EJ2 = Math.round(6.63 * f * 100) / 1000;
    return { kind: "num", title: "🧮 Energy of one photon", prompt: `Light of <b>${l} nm</b> has f = ${fmt(f)} × 10¹⁴ Hz. Use E = hf with h = 6.63 × 10⁻³⁴ J s. Give E in units of 10⁻¹⁹ J.`, visual: vis, fields: [{ label: "Energy", unit: "× 10⁻¹⁹ J", answer: EJ2, tol: 0.03 }], explain: `6.63 × 10⁻³⁴ × ${fmt(f)} × 10¹⁴ = ${fmt(EJ2)} × 10⁻¹⁹ J.`, summary: "E = hf" };
  }),
  mcq: diff => E.diaT("fl-mcq", diff, 2, () => { const q = choice([
      { ask: "Why does each metal ion give its own flame colour?", ok: "Its electrons fall between energy levels that are unique to that element", bad: ["Each metal burns at a different temperature", "The chloride ion gives the colour", "The flame reflects the colour of the solid"], ex: "Fixed energy gaps → fixed photon energies → fixed wavelengths." },
      { ask: "Why is the wire dipped in concentrated HCl before a flame test?", ok: "To remove traces of other ions (especially sodium) that would add colour", bad: ["To make the flame hotter", "To turn the metal into an oxide", "To make the colour brighter"], ex: "Sodium contamination is very common and its yellow is very strong." },
      { ask: "What does cobalt blue glass do in a flame test?", ok: "It absorbs sodium's yellow light so other colours can be seen", bad: ["It makes all flames blue", "It splits light into a spectrum", "It cools the flame"], ex: "It is used to see potassium in the presence of sodium." },
      { ask: "A line emission spectrum is made of…", ok: "bright lines of exact wavelengths on a dark background", bad: ["a continuous rainbow", "dark lines on a rainbow", "one band covering all colours"], ex: "Dark lines on a rainbow is an absorption spectrum." },
      { ask: "Why can a flame test fail to identify a mixture of ions?", ok: "One strong colour can hide another", bad: ["Mixtures never give a colour", "The ions react and cancel out", "Mixtures only show in UV"], ex: "A spectroscope separates the lines, so mixtures can still be identified." },
      { ask: "Electrons in the flame first gain energy. What happens next?", ok: "They return to lower levels and emit photons", bad: ["They leave the atom for ever", "They become protons", "They absorb more light and turn dark"], ex: "Emission happens on the way back down." }]);
    return { kind: "mcq", title: "📘 Flames and spectra", prompt: "Think about electrons, energy levels and light.", visual: render(st({ ion: choice(KEYS), scope: diff > 2, reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Emission spectra" }; })
};
const LEVELS = {
  1: { intro: "Hold a clean wire loop with a metal salt in a Bunsen flame. Each metal ion gives its own colour.", pool: () => [S(1, 1, C.naOn), S(2, 1, C.green), S(2, 1, C.cleanK), S(3, 1, C.glassK), D.pick(1), D.mcq(2), D.mcq(3)] },
  2: { intro: "A spectroscope splits the flame's light into sharp lines — a fingerprint for each element.", pool: () => [S(1, 1, C.sc589), S(2, 1, C.li671), S(2, 1, C.match), S(3, 1, C.highE), D.pick(2), D.num(1), D.mcq(3)] },
  3: { intro: "Each line is a photon of energy E = hf = hc ÷ λ. Shorter wavelength means more energy.", pool: () => [S(1, 1, C.mixK), S(2, 1, C.e185), S(3, 1, C.f509), S(3, 1, C.lowE), D.pick(3), D.num(2), D.num(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a sample, decide whether to clean the wire, and look with or without blue glass. Turn on the spectroscope to see the lines.",
  state: () => st(), controls: () => ctls(3), render, run, runLabel: "▶ Test",
  goals: () => [{ txt: "See three different flame colours", test: (s, m) => (m.c || []).length >= 3 }, { txt: "See sodium hide a colour (dirty wire or mixture)", test: (s, m) => m.h }, { txt: "Look at a spectrum with the spectroscope", test: (s, m) => m.p }],
  track: (s, m, ran) => { if (!ran) return; const sn = seen(s); m.c = m.c || []; if (ION[sn] && !m.c.includes(sn)) m.c.push(sn); if (sn === "mask") m.h = 1; if (s.scope) m.p = 1; },
  facts: () => "📘 Bunsen and Kirchhoff discovered caesium and rubidium in 1860 by finding <b>new spectral lines</b>. Helium was found in the Sun's spectrum before it was found on Earth."
});
E.start({ labId: "flame", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🔥", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🔥", "🌈", "✨", "🧪"],
  exploreDemo: () => [{ set: { ion: "Li", clean: true, glass: false, scope: false }, run: true }, { set: { ion: "Ba" }, run: true }, { set: { ion: "K", clean: false }, run: true }, { set: { ion: "Na", clean: true, scope: true }, run: true }] });
})();
