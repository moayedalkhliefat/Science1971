"use strict";
// ===== Electromagnetic Spectrum — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const C = 3e8, HC = 1.24e-6;
const R = {
  gamma: { n: "gamma rays", ic: "☢️", col: "#6a1b9a", lo: 0, hi: 1e-11, use: "killing cancer cells, sterilising food", dan: "ionising — damages DNA, can cause cancer", air: false },
  xray: { n: "X-rays", ic: "🩻", col: "#3949ab", lo: 1e-11, hi: 1e-8, use: "images of bones, airport security", dan: "ionising — damages DNA, can cause cancer", air: false },
  uv: { n: "ultraviolet", ic: "🕶️", col: "#8e24aa", lo: 1e-8, hi: 4e-7, use: "security marks, sterilising water, tanning", dan: "sunburn, skin cancer, eye damage", air: false },
  vis: { n: "visible light", ic: "🌈", col: "#43a047", lo: 4e-7, hi: 7.0001e-7, use: "seeing, photography, optical fibres", dan: "very bright light can damage the retina", air: true },
  ir: { n: "infrared", ic: "🔥", col: "#e53935", lo: 7.0001e-7, hi: 1e-3, use: "remote controls, thermal cameras, heaters", dan: "skin burns", air: "partly" },
  micro: { n: "microwaves", ic: "📡", col: "#fb8c00", lo: 1e-3, hi: 1, use: "satellites, phones, Wi-Fi, cooking", dan: "heats water in body tissue", air: true },
  radio: { n: "radio waves", ic: "📻", col: "#f9a825", lo: 1, hi: 1e9, use: "radio, TV, communication", dan: "none known at normal levels", air: true } };
const ORD = ["gamma", "xray", "uv", "vis", "ir", "micro", "radio"];
const lam = s => Number(s.m + "e" + s.e);
const reg = s => ORD.find(k => lam(s) >= R[k].lo && lam(s) < R[k].hi);
const freq = s => C / lam(s), eV = s => HC / lam(s);
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" }, sup = n => String(n).split("").map(c => SUP[c]).join("");
const sci = (x, d) => { const e = Math.floor(Math.log10(x) + 1e-9), m = x / Math.pow(10, e); return (+m.toFixed(d == null ? 2 : d)) + " × 10" + sup(e); };
const lamTxt = s => { const l = lam(s), U = [[1e3, "km"], [1, "m"], [1e-2, "cm"], [1e-3, "mm"], [1e-6, "µm"], [1e-9, "nm"], [1e-12, "pm"]]; const u = U.find(([v]) => l >= v * 0.999) || U[U.length - 1]; return fmt(+(l / u[0]).toPrecision(3)) + " " + u[1]; };
const fTxt = s => { const f = freq(s), U = [[1e12, "THz"], [1e9, "GHz"], [1e6, "MHz"], [1e3, "kHz"]]; const u = U.find(([v]) => f >= v && f < v * 1000); return sci(f) + " Hz" + (u ? " = " + fmt(+(f / u[0]).toPrecision(3)) + " " + u[1] : ""); };
const ion = s => eV(s) >= 10;
function lamCol(l) { l *= 1e9; const st = [[400, [120, 0, 160]], [440, [60, 60, 255]], [490, [0, 200, 220]], [530, [40, 200, 40]], [580, [240, 220, 0]], [620, [255, 120, 0]], [700, [220, 0, 0]]]; for (let i = 1; i < st.length; i++) if (l <= st[i][0]) { const [a, ca] = st[i - 1], [b, cb] = st[i], t = Math.max(0, (l - a) / (b - a)); return `rgb(${ca.map((v, k) => Math.round(v + (cb[k] - v) * t)).join(",")})`; } return "rgb(220,0,0)"; }
const LX = l => 40 + (Math.log10(l) + 13) / 17 * 490;
function render(s) {
  const show = s.reveal, k = reg(s), r = R[k], l = lam(s);
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += T(285, 44, "λ = " + s.m + " × 10" + sup(s.e) + " m = " + lamTxt(s), { s: 14, c: "#37474f" });
  g += `<defs><linearGradient id="vis" x1="0" x2="1">${[400, 470, 530, 580, 640, 700].map((v, i) => `<stop offset="${i / 5}" stop-color="${lamCol(v * 1e-9)}"/>`).join("")}</linearGradient></defs>`;
  ORD.forEach(q => { const a = LX(Math.max(R[q].lo, 1e-13)), b = LX(Math.min(R[q].hi, 1e4)); g += `<rect x="${a}" y="62" width="${b - a}" height="40" fill="${q === "vis" ? "url(#vis)" : R[q].col}" opacity="${q === "vis" ? 1 : 0.8}"/>`;
    g += q === "vis" ? T((a + b) / 2, 56, "visible", { s: 10, c: "#2e7d32" }) : T((a + b) / 2, 87, ({ gamma: "gamma", xray: "X-rays", uv: "UV", ir: "infrared", micro: "microwave", radio: "radio" })[q], { s: 11, c: "#fff" }); });
  [[1e-12, "1 pm"], [1e-9, "1 nm"], [1e-6, "1 µm"], [1e-3, "1 mm"], [1, "1 m"], [1e3, "1 km"]].forEach(([v, t]) => g += `<line x1="${LX(v)}" y1="102" x2="${LX(v)}" y2="108" stroke="#90a4ae"/>` + T(LX(v), 134, t, { s: 10, c: "#78909c" }));
  g += `<line x1="${LX(l)}" y1="58" x2="${LX(l)}" y2="106" stroke="#263238" stroke-width="3"/><path d="M${LX(l)},106 l-8,13 h16 z" fill="#263238"/>`;
  g += T(60, 154, "← shorter λ · higher f · more energy", { s: 10, c: "#6a1b9a", a: "start" }) + T(510, 154, "longer λ · lower f →", { s: 10, c: "#e65100", a: "end" });
  const wl = 18 + (Math.log10(l) + 13) / 17 * 190, col = k === "vis" ? lamCol(l) : r.col; let d = "";
  for (let x = 50; x <= 520; x += 2) d += (d ? " L" : "M") + `${x},${205 - 32 * Math.sin(2 * Math.PI * (x - 50) / wl)}`;
  g += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.5"/>` + T(285, 258, "(wave drawn on a stretched scale)", { s: 10, c: "#90a4ae" });
  if (show) { g += `<text x="90" y="335" font-size="46" text-anchor="middle">${r.ic}</text>` + T(140, 300, r.n.toUpperCase(), { s: 16, c: r.col, a: "start" }) + T(140, 324, "uses: " + r.use, { s: 11, c: "#37474f", a: "start" }) + T(140, 344, "danger: " + r.dan, { s: 11, c: "#c62828", a: "start" });
    g += T(285, 392, r.air === true ? "✔ passes through the atmosphere to the ground" : r.air === "partly" ? "◐ partly absorbed by water vapour and CO₂ in the air" : "✘ absorbed by the atmosphere (ozone, air)", { s: 11, c: "#546e7a" }); }
  else g += T(285, 330, "press ▶ to send out the wave", { s: 13, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "THE WAVE", { s: 13, c: "#37474f" })}`;
  if (show) { g += T(137, 62, "wavelength λ = " + sci(l, 1) + " m", { s: 13, c: "#37474f" }) + T(137, 88, "frequency f = c ÷ λ", { s: 11, c: "#78909c" }) + T(137, 108, fTxt(s), { s: 12, c: "#1565c0" });
    g += T(137, 140, "photon energy E = hf", { s: 11, c: "#78909c" }) + T(137, 160, (eV(s) >= 0.01 ? fmt(+eV(s).toPrecision(3)) : sci(eV(s))) + " eV = " + sci(eV(s) * 1.6e-19) + " J", { s: 12, c: "#6a1b9a" });
    g += T(137, 190, ion(s) ? "IONISING (E ≥ 10 eV)" : "not ionising", { s: 13, c: ion(s) ? "#c62828" : "#2e7d32" }) + T(137, 212, "speed in a vacuum: 3 × 10⁸ m/s", { s: 11, c: "#546e7a" }); }
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 290, "c = f × λ", { s: 15, c: "#37474f" }) + T(137, 312, "c = 3.0 × 10⁸ m/s (all EM waves)", { s: 11, c: "#78909c" }) + T(137, 338, "E = hf = hc ÷ λ", { s: 14, c: "#37474f" }) + T(137, 358, "E (eV) = 1240 ÷ λ (nm)", { s: 11, c: "#78909c" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return [
  { id: "m", type: "choice", label: "Wavelength: number", options: [1, 2, 3, 5].map(v => ({ v, label: v + " ×" })), lock: lk("m") },
  { id: "e", type: "range", label: "Wavelength: power of ten (10ⁿ m)", min: -12, max: 3, step: 1, nudge: 1, unit: "", lock: lk("e") }]; };
const st = (lv, o) => Object.assign({ lv, m: 5, e: -7 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 700); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => Math.abs(a - b) <= t * b;
const said = s => `λ = ${lamTxt(s)} → ${R[reg(s)].n}, f = ${sci(freq(s))} Hz, E = ${+eV(s).toPrecision(3)} eV.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "📡 Spectrum challenge", prompt: "Set the wavelength, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "From long to short wavelength: radio, microwave, infrared, visible (400–700 nm), ultraviolet, X-rays, gamma. All travel at c = 3 × 10⁸ m/s, so f = c ÷ λ. Photon energy E (eV) = 1240 ÷ λ (nm); 10 eV or more is ionising." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("em-sim", diff, uses, mk);
const CH = {
  micro: () => simQ(1, "Make a <b>microwave</b>.", st(1, { m: 1, e: 1 }), s => ok(reg(s) === "micro", lamTxt(s) + " is a microwave (1 mm to 1 m).", said(s)), { e: -1 }, { lock: ["m"], wrong: { e: 0 } }),
  vis: () => simQ(1, "Make <b>visible light</b>.", st(1, { m: 5, e: -5 }), s => ok(reg(s) === "vis", "500 nm: green light. Our eyes see 400–700 nm.", said(s)), { e: -7 }, { lock: ["m"], wrong: { e: -8 } }),
  bone: () => simQ(1, "Make the waves used to take pictures of <b>broken bones</b>.", st(1, { m: 1, e: -6 }), s => ok(reg(s) === "xray", "X-rays pass through soft tissue but are absorbed by dense bone.", said(s)), { e: -10 }, { lock: ["m"], wrong: { e: -12 } }),
  remote: () => simQ(1, "Make the waves sent by a <b>TV remote control</b>.", st(1, { m: 1, e: -3 }), s => ok(reg(s) === "ir", "Remote controls flash infrared (about 1 µm) — invisible to us.", said(s)), { e: -6 }, { lock: ["m"], wrong: { e: -7 } }),
  fm: () => simQ(2, "Make an FM radio wave of <b>100 MHz</b>.", st(2, { m: 1, e: 0 }), s => ok(near(freq(s), 1e8, 0.01), "λ = c ÷ f = 3 × 10⁸ ÷ 1 × 10⁸ = 3 m.", said(s)), { m: 3, e: 0 }, { wrong: { m: 2 } }),
  green: () => simQ(2, "Make light of frequency <b>6 × 10¹⁴ Hz</b>.", st(2, { m: 1, e: -6 }), s => ok(near(freq(s), 6e14, 0.01), "λ = 3 × 10⁸ ÷ 6 × 10¹⁴ = 5 × 10⁻⁷ m = 500 nm.", said(s)), { m: 5, e: -7 }, { wrong: { m: 3 } }),
  wifi: () => simQ(2, "Make a <b>3 GHz</b> wave for Wi-Fi.", st(2, { m: 3, e: 0 }), s => ok(near(freq(s), 3e9, 0.01), "λ = 3 × 10⁸ ÷ 3 × 10⁹ = 0.1 m = 10 cm.", said(s)), { m: 1, e: -1 }, { wrong: { e: -2 } }),
  x18: () => simQ(2, "Make a wave of frequency <b>1.5 × 10¹⁸ Hz</b>.", st(2, { m: 1, e: -7 }), s => ok(near(freq(s), 1.5e18, 0.01), "λ = 3 × 10⁸ ÷ 1.5 × 10¹⁸ = 2 × 10⁻¹⁰ m: an X-ray.", said(s)), { m: 2, e: -10 }, { wrong: { m: 3 } }),
  ion: () => simQ(3, "Make the <b>lowest-energy</b> photons on this scale that are still <b>ionising</b> (10 eV or more).", st(3, { m: 5, e: -7 }), s => ok(eV(s) >= 10 && eV(s) < 13, "100 nm: 1240 ÷ 100 = 12.4 eV. 200 nm gives only 6.2 eV.", said(s)), { m: 1, e: -7 }, { wrong: { m: 2 } }),
  kev: () => simQ(3, "Make photons with energy <b>1240 eV</b>.", st(3, { m: 1, e: -6 }), s => ok(near(eV(s), 1240, 0.01), "λ = 1240 ÷ 1240 = 1 nm: X-rays.", said(s)), { e: -9 }, { lock: ["m"], wrong: { e: -8 } }),
  e248: () => simQ(3, "Make photons with energy <b>2.48 eV</b>.", st(3, { m: 1, e: -6 }), s => ok(near(eV(s), 2.48, 0.01), "λ = 1240 ÷ 2.48 = 500 nm: green light.", said(s)), { m: 5, e: -7 }, { wrong: { m: 3 } }),
  mil: () => simQ(3, "A 1 m radio wave is shown. Make photons <b>one million times</b> more energetic.", st(3, { m: 1, e: 0 }), s => ok(near(eV(s) / (HC / 1), 1e6, 0.01), "E ∝ 1 ÷ λ: a million times shorter → 1 µm (infrared).", said(s)), { e: -6 }, { lock: ["m"], wrong: { e: -5 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const rcard = (x, k, lab) => `<text x="${x + 98}" y="130" font-size="52" text-anchor="middle">${R[k].ic}</text>` + T(x + 98, 200, lab || R[k].n, { s: 14, c: "#37474f" });
const D = {
  pick: diff => E.diaT("em-pick", diff, 2, () => {
    if (diff === 1) { const ws = E.shuffle([18, 30, 48, 80]), hi = choice([true, false]), ans = hi ? Math.min(...ws) : Math.max(...ws);
      const wave = (x, w) => { let d = ""; for (let t = 0; t <= 170; t += 2) d += (d ? " L" : "M") + `${x + 13 + t},${150 - 40 * Math.sin(2 * Math.PI * t / w)}`; return `<path d="${d}" fill="none" stroke="#5c6bc0" stroke-width="2.5"/>`; };
      return { kind: "pick", title: "👆 Frequency", prompt: `All four waves travel at the speed of light. Click the wave with the <b>${hi ? "highest" : "lowest"}</b> frequency.`, answer: ["k" + ws.indexOf(ans)], names: Object.fromEntries(ws.map((w, i) => ["k" + i, "wave " + "ABCD"[i]])),
        visual: s2 => svgW(ws.map((w, i) => card(15 + i * 212, wave(15 + i * 212, w) + T(15 + i * 212 + 98, 45, "ABCD"[i], { s: 16, c: "#37474f" }), "k" + i, s2)).join("")), explain: "Same speed, so f = c ÷ λ: the shortest wavelength has the highest frequency.", summary: "f and λ" }; }
    if (diff === 2) { let ks; for (let t = 0; t < 60; t++) { ks = E.shuffle(["radio", "micro", "ir", "vis", "xray", "gamma"]).slice(0, 4); const n = ks.filter(k => k === "xray" || k === "gamma").length; if (n >= 1) break; }
      return { kind: "pick", many: true, title: "👆 Ionising radiation", prompt: "Click <b>every</b> type of radiation that is <b>ionising</b>.", answer: ks.map((k, i) => k === "xray" || k === "gamma" ? "k" + i : null).filter(Boolean), names: Object.fromEntries(ks.map((k, i) => ["k" + i, R[k].n])),
        visual: s2 => svgW(ks.map((k, i) => card(15 + i * 212, rcard(15 + i * 212, k), "k" + i, s2)).join("")), explain: "X-ray and gamma photons carry enough energy to knock electrons out of atoms (as does high-energy UV).", summary: "Ionising radiation" }; }
    const OPT = [["vis", "visible light", true], ["radio", "FM radio (3 m)", true], ["gamma", "gamma rays", false], ["xray", "X-rays", false], ["uv", "UV-C (250 nm)", false]];
    let os; for (let t = 0; t < 60; t++) { os = E.shuffle(OPT).slice(0, 4); const n = os.filter(o => o[2]).length; if (n >= 1 && n <= 3) break; }
    return { kind: "pick", many: true, title: "👆 Through the atmosphere", prompt: "Click <b>every</b> wave from space that <b>reaches the ground</b>.", answer: os.map((o, i) => o[2] ? "k" + i : null).filter(Boolean), names: Object.fromEntries(os.map((o, i) => ["k" + i, o[1]])),
      visual: s2 => svgW(os.map((o, i) => card(15 + i * 212, rcard(15 + i * 212, o[0], o[1]), "k" + i, s2)).join("")), explain: "Visible light and many radio waves pass through ('atmospheric windows'). Gamma, X-rays and UV-C are absorbed — so X-ray telescopes must go into space.", summary: "Atmospheric windows" };
  }),
  num: diff => E.diaT("em-num", diff, 2, () => {
    if (diff === 1) { const l = choice([400, 500, 600, 750]), ans = +(3e8 / (l * 1e-9) / 1e14).toFixed(2);
      return { kind: "num", title: "🧮 Frequency of light", prompt: `Light has wavelength <b>${l} nm</b> (${l} × 10⁻⁹ m). Find its frequency using f = c ÷ λ.`, visual: render(st(1, { reveal: true })), fields: [{ label: "f", unit: "× 10¹⁴ Hz", answer: ans, tol: 0.02 }], explain: `3 × 10⁸ ÷ ${l} × 10⁻⁹ = ${ans} × 10¹⁴ Hz.`, summary: "f = c ÷ λ" }; }
    if (diff === 2) { const f = choice([1.5, 2.4, 5, 10]), ans = +(30 / f).toFixed(2);
      return { kind: "num", title: "🧮 Wavelength", prompt: `A microwave has frequency <b>${f} GHz</b> (${f} × 10⁹ Hz). Find its wavelength in centimetres.`, visual: render(st(2, { m: 1, e: -1, reveal: true })), fields: [{ label: "λ", unit: "cm", answer: ans, tol: 0.05 }], explain: `3 × 10⁸ ÷ ${f} × 10⁹ = ${fmt(ans / 100)} m = ${ans} cm.`, summary: "λ = c ÷ f" }; }
    const l = choice([124, 248, 310, 620]), ans = +(1240 / l).toFixed(2);
    return { kind: "num", title: "🧮 Photon energy", prompt: `Find the energy of a photon of wavelength <b>${l} nm</b>. E (eV) = 1240 ÷ λ (nm).`, visual: render(st(3, { reveal: true })), fields: [{ label: "E", unit: "eV", answer: ans, tol: 0.02 }], explain: `1240 ÷ ${l} = ${ans} eV${ans >= 10 ? " — ionising" : ""}.`, summary: "E = hc ÷ λ" };
  }),
  mcq: diff => E.diaT("em-mcq", diff, 2, () => { const q = choice([
      { ask: "What do all electromagnetic waves have in common?", ok: "They travel at 3 × 10⁸ m/s in a vacuum", bad: ["They have the same frequency", "They need a medium to travel", "They are all visible"], ex: "They are transverse waves of electric and magnetic fields." },
      { ask: "Why are X-rays dangerous but radio waves are not?", ok: "X-ray photons carry enough energy to ionise atoms", bad: ["X-rays are louder", "Radio waves are slower", "X-rays have longer wavelengths"], ex: "Ionisation damages DNA." },
      { ask: "Why do radiographers stand behind a lead screen?", ok: "To reduce their total dose from repeated exposures", bad: ["X-rays reflect off lead", "Lead produces X-rays", "To keep the patient warm"], ex: "Patients get one small dose; staff would get many." },
      { ask: "Why are mobile phone signals sent using microwaves?", ok: "They pass through the atmosphere and carry lots of data", bad: ["They are ionising", "They are visible", "They travel faster than light"], ex: "Higher frequency carriers carry more information." },
      { ask: "A thermal camera works because…", ok: "warm objects give out more infrared", bad: ["warm objects glow with visible light", "cold objects give out X-rays", "infrared is reflected by skin only"], ex: "All objects emit IR; hotter ones emit more." },
      { ask: "Sun cream protects the skin by…", ok: "absorbing or reflecting ultraviolet", bad: ["absorbing radio waves", "making skin reflect infrared", "blocking gamma rays"], ex: "UV causes sunburn and skin cancer." }]);
    return { kind: "mcq", title: "📘 Spectrum ideas", prompt: "Think about wavelength, energy and uses.", visual: render(st(1, { m: choice([1, 5]), e: choice([-10, -7, -5, -1, 0]), reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "EM spectrum" }; })
};
const LEVELS = {
  1: { intro: "From radio to gamma: one family of waves with very different wavelengths, uses and dangers.", pool: () => [S(1, 1, CH.micro), S(2, 1, CH.vis), S(2, 1, CH.bone), S(3, 1, CH.remote), D.pick(1), D.pick(2), D.mcq(1)] },
  2: { intro: "All EM waves travel at c = 3 × 10⁸ m/s, so c = f × λ links frequency and wavelength.", pool: () => [S(1, 1, CH.fm), S(2, 1, CH.wifi), S(3, 1, CH.green), S(3, 1, CH.x18), D.num(1), D.num(2), D.mcq(2)] },
  3: { intro: "Photons: E = hf. Shorter wavelength → more energetic photons → ionising.", pool: () => [S(1, 1, CH.e248), S(2, 1, CH.kev), S(3, 1, CH.ion), S(3, 1, CH.mil), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Set the wavelength (number × power of ten) and press ▶ to see which region it is in.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Send",
  goals: () => [{ txt: "Visit 4 different regions", test: (s, m) => Object.keys(m.v || {}).length >= 4 }, { txt: "Make an ionising wave", test: (s, m) => m.i }, { txt: "Make visible light", test: (s, m) => m.l }],
  track: (s, m, ran) => { if (!ran) return; m.v = m.v || {}; m.v[reg(s)] = 1; if (ion(s)) m.i = 1; if (reg(s) === "vis") m.l = 1; },
  facts: () => "📘 In 1800 William <b>Herschel</b> put a thermometer beyond the red end of a spectrum — it got warmer. He had discovered infrared."
});
E.start({ labId: "emspec", total: 7, plan: { sim: 4, dia: 3 }, emoji: "📡", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["📡", "🌈", "📻", "✨"],
  exploreDemo: () => [{ set: { m: 5, e: -7 }, run: true }, { set: { e: -10 }, run: true }, { set: { e: 0 }, run: true }, { set: { e: -5 }, run: true }] });
})();
