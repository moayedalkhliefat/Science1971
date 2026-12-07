"use strict";
// ===== Doppler Effect — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const V = 340, C = 300000, H0 = 70, r1 = x => Math.round(x * 10) / 10, r3 = x => Math.round(x * 1000) / 1000;
const fh = s => s.f0 * V / (V + (s.dir === "toward" ? -1 : 1) * s.vs);
const lamF = s => (V - s.vs) / s.f0, lamB = s => (V + s.vs) / s.f0;
const dF = s => s.f0 * V / (V - s.vs) - s.f0 * V / (V + s.vs);
const LINE = { ha: { name: "hydrogen-alpha", l: 656.3 }, hb: { name: "hydrogen-beta", l: 486.1 } };
const lobs = s => LINE[s.line].l * (1 + (s.gdir === "away" ? 1 : -1) * s.vg / C);
const z = s => (s.gdir === "away" ? 1 : -1) * s.vg / C;
function lamCol(l) { const st = [[380, [120, 0, 160]], [440, [60, 60, 255]], [490, [0, 200, 220]], [530, [40, 200, 40]], [580, [240, 220, 0]], [620, [255, 120, 0]], [700, [220, 0, 0]], [780, [140, 0, 0]]]; if (l <= 380) return "rgb(120,0,160)"; for (let i = 1; i < st.length; i++) if (l <= st[i][0]) { const [a, ca] = st[i - 1], [b, cb] = st[i], t = (l - a) / (b - a); return `rgb(${ca.map((v, k) => Math.round(v + (cb[k] - v) * t)).join(",")})`; } return "rgb(140,0,0)"; }
function spectrum(x, y, w, h, lines, ref) { const X = l => x + (l - 400) / 300 * w; let g = `<defs><linearGradient id="sp${x}${y}" x1="0" x2="1">${[400, 450, 500, 550, 600, 650, 700].map((l, i) => `<stop offset="${i / 6}" stop-color="${lamCol(l)}"/>`).join("")}</linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sp${x}${y})"/>`;
  if (ref) ref.forEach(l => g += `<line x1="${X(l)}" y1="${y - 8}" x2="${X(l)}" y2="${y}" stroke="#37474f" stroke-width="2"/>`);
  lines.forEach(l => g += `<rect x="${X(l) - 2}" y="${y}" width="4" height="${h}" fill="#111"/>`);
  [400, 500, 600, 700].forEach(l => g += T(X(l), y + h + 14, l, { s: 10, c: "#90a4ae" })); return g; }
function soundScene(s, show) {
  const y = 220, ox = 470, sx = 250, dir = s.dir === "toward" ? 1 : -1, R = 34;
  let g = `<rect x="30" y="${y + 40}" width="500" height="40" fill="#90a4ae"/><line x1="30" y1="${y + 60}" x2="530" y2="${y + 60}" stroke="#fff" stroke-dasharray="14 10" stroke-width="3"/>`;
  if (show) for (let k = 1; k <= 6; k++) { const cx = sx - dir * s.vs / V * k * R; g += `<circle cx="${cx}" cy="${y}" r="${k * R}" fill="none" stroke="#5c6bc0" stroke-width="1.6" opacity="${1 - k * 0.12}"/>`; }
  g += `<g transform="translate(${sx},${y}) scale(${dir},1)"><rect x="-32" y="-18" width="64" height="34" rx="6" fill="#fff" stroke="#c62828" stroke-width="2"/><rect x="-6" y="-12" width="12" height="22" fill="#e53935"/><rect x="-14" y="-4" width="28" height="6" fill="#e53935"/><rect x="16" y="-28" width="10" height="10" fill="#1e88e5"/><path d="M34,0 l14,0" stroke="#37474f" stroke-width="2"/></g>`;
  g += `<path d="M${sx + dir * 50},${y - 40} l${dir * 30},0 m${-dir * 8},-6 l${dir * 8},6 l${-dir * 8},6" stroke="#37474f" stroke-width="2.5" fill="none"/>${T(sx + dir * 66, y - 50, s.vs + " m/s", { s: 12, c: "#37474f" })}`;
  g += `<text x="${ox}" y="${y + 10}" font-size="34" text-anchor="middle">🧍</text>${T(ox, y + 32, "listener", { s: 11, c: "#546e7a" })}`;
  return g + T(280, 56, "Ambulance siren " + s.f0 + " Hz, driving " + (s.dir === "toward" ? "towards" : "away from") + " the listener", { s: 13, c: "#37474f" });
}
function lightScene(s, show) {
  let g = `<rect x="30" y="40" width="500" height="200" rx="12" fill="#0d1b3e"/>`;
  for (let i = 0; i < 40; i++) g += `<circle cx="${40 + (i * 137) % 480}" cy="${50 + (i * 71) % 180}" r="1.2" fill="#fff" opacity=".6"/>`;
  g += `<ellipse cx="160" cy="140" rx="70" ry="26" fill="#ffe082" opacity=".55" transform="rotate(-20 160 140)"/><circle cx="160" cy="140" r="12" fill="#fff8e1"/>`;
  g += `<path d="M${s.gdir === "away" ? 300 : 250},140 l${s.gdir === "away" ? -70 : 70},0" stroke="#ffca28" stroke-width="3"/><path d="M${s.gdir === "away" ? 230 : 320},140 l${s.gdir === "away" ? 10 : -10},-6 v12z" fill="#ffca28"/>${T(285, 126, s.gdir === "away" ? "← moving away from us" : "moving towards us →", { s: 12, c: "#ffca28" })}${T(470, 145, "🔭 Earth", { s: 14, c: "#fff" })}`;
  g += T(280, 268, "lab (at rest)", { s: 11, c: "#546e7a" }) + spectrum(70, 276, 420, 30, [LINE[s.line].l]);
  g += T(280, 342, "this galaxy", { s: 11, c: "#546e7a" }) + (show ? spectrum(70, 350, 420, 30, [lobs(s)], [LINE[s.line].l]) : `<rect x="70" y="350" width="420" height="30" fill="#eceff1"/>`);
  return g;
}
function render(s) {
  const show = s.reveal, L = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += L < 3 ? soundScene(s, show) : lightScene(s, show);
  if (!show) g += T(285, 425, L < 3 ? "press ▶ to sound the siren" : "press ▶ to take the spectrum", { s: 12, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, L < 3 ? "WHAT THE LISTENER HEARS" : "SPECTRUM", { s: 13, c: "#37474f" })}`;
  if (show && L < 3) { g += T(137, 66, fmt(r1(fh(s))) + " Hz", { s: 24, c: fh(s) > s.f0 ? "#c62828" : fh(s) < s.f0 ? "#1565c0" : "#37474f" }) + T(137, 90, fh(s) > s.f0 ? "higher pitch than the siren" : fh(s) < s.f0 ? "lower pitch than the siren" : "same pitch as the siren", { s: 12, c: "#546e7a" });
    g += T(137, 122, "wavelength in front: " + fmt(r3(lamF(s))) + " m", { s: 12, c: "#37474f" }) + T(137, 142, "wavelength behind: " + fmt(r3(lamB(s))) + " m", { s: 12, c: "#37474f" });
    if (L >= 2) g += T(137, 172, "pitch drop as it passes: " + fmt(r1(dF(s))) + " Hz", { s: 12, c: "#6a1b9a" }) + T(137, 192, "heard ÷ siren = " + fmt(r3(fh(s) / s.f0)), { s: 12, c: "#6a1b9a" }); }
  else if (show) g += T(137, 66, LINE[s.line].name + ": " + fmt(Math.round(lobs(s) * 10) / 10) + " nm", { s: 14, c: "#37474f" }) + T(137, 90, "(lab value " + LINE[s.line].l + " nm)", { s: 11, c: "#78909c" }) + T(137, 118, "z = Δλ ÷ λ = " + fmt(r3(z(s))), { s: 15, c: z(s) > 0 ? "#c62828" : "#1565c0" }) + T(137, 142, z(s) > 0 ? "REDSHIFT — moving away" : z(s) < 0 ? "BLUESHIFT — moving towards us" : "no shift", { s: 12, c: "#546e7a" }) + (s.gdir === "away" ? T(137, 168, "Hubble distance: " + fmt(Math.round(s.vg / H0)) + " Mpc", { s: 12, c: "#6a1b9a" }) : "");
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += L < 3 ? T(137, 250, "towards: f = f₀ × v ÷ (v − vₛ)", { s: 12, c: "#37474f" }) + T(137, 270, "away: f = f₀ × v ÷ (v + vₛ)", { s: 12, c: "#37474f" }) + T(137, 292, "speed of sound v = 340 m/s", { s: 11, c: "#78909c" }) + T(137, 316, "waves bunch up in front, spread out behind", { s: 11, c: "#546e7a" })
    : T(137, 250, "z = Δλ ÷ λ ≈ v ÷ c", { s: 13, c: "#37474f" }) + T(137, 272, "c = 300 000 km/s", { s: 11, c: "#78909c" }) + T(137, 296, "Hubble's law: v = H₀ d", { s: 13, c: "#37474f" }) + T(137, 316, "H₀ ≈ 70 km/s per Mpc", { s: 11, c: "#78909c" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return lv < 3 ? [
  { id: "f0", type: "choice", label: "Siren frequency", options: [400, 700, 1000].map(v => ({ v, label: v + " Hz" })), lock: lk("f0") },
  { id: "dir", type: "choice", label: "Driving", options: [{ v: "toward", label: "towards listener" }, { v: "away", label: "away" }], lock: lk("dir") },
  { id: "vs", type: "range", label: "Ambulance speed", min: 0, max: 60, step: 5, nudge: 5, unit: "m/s", lock: lk("vs") }] : [
  { id: "line", type: "choice", label: "Spectral line", options: Object.keys(LINE).map(v => ({ v, label: LINE[v].name })), lock: lk("line") },
  { id: "gdir", type: "choice", label: "Galaxy is moving", options: [{ v: "away", label: "away" }, { v: "toward", label: "towards us" }], lock: lk("gdir") },
  { id: "vg", type: "range", label: "Galaxy speed", min: 0, max: 30000, step: 1000, nudge: 1000, unit: "km/s", lock: lk("vg") }]; };
const st = (lv, o) => Object.assign({ lv, f0: 700, dir: "toward", vs: 20, line: "ha", gdir: "away", vg: 3000 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 700); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const near = (a, b, t) => Math.abs(a - b) <= t;
const said = s => s.lv < 3 ? `Heard: ${fmt(r1(fh(s)))} Hz.` : `Line at ${fmt(Math.round(lobs(s) * 10) / 10)} nm, z = ${fmt(r3(z(s)))}.`;
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🚑 Doppler challenge", prompt: "Set it up, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "A moving source squashes its waves in front (shorter λ, higher f) and stretches them behind. Sound: f = f₀ v ÷ (v ∓ vₛ), v = 340 m/s. Light from galaxies: z = Δλ ÷ λ ≈ v ÷ c; moving away → redshift." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("dp-sim", diff, uses, mk);
const CH = {
  high: () => simQ(1, "Make the listener hear a <b>higher</b> pitch than the siren really makes.", st(1, { dir: "away" }), s => ok(fh(s) > s.f0, "Driving towards the listener squashes the sound waves together.", said(s)), { dir: "toward" }, { lock: ["f0", "vs"], wrong: { dir: "away" } }),
  same: () => simQ(1, "Make the listener hear <b>exactly</b> the siren's true frequency.", st(1), s => ok(near(fh(s), s.f0, 1e-9), "A stationary source: no Doppler shift.", said(s)), { vs: 0 }, { lock: ["f0", "dir"], wrong: { vs: 5 } }),
  f800: () => simQ(1, "700 Hz siren driving towards you. Make the listener hear about <b>807 Hz</b> (±3).", st(1), s => ok(near(fh(s), 807, 3), "45 m/s: 700 × 340 ÷ 295 = 807 Hz.", said(s)), { vs: 45 }, { lock: ["f0", "dir"], wrong: { vs: 40 } }),
  lam: () => simQ(1, "700 Hz siren driving towards you. Make the wavelength in front <b>0.430 m</b> (±0.005).", st(1), s => ok(near(lamF(s), 0.43, 0.005), "(340 − 40) ÷ 700 = 0.429 m — shorter than 0.486 m at rest.", `λ in front = ${fmt(r3(lamF(s)))} m.`), { vs: 40 }, { lock: ["f0", "dir"], wrong: { vs: 35 } }),
  f643: () => simQ(2, "The ambulance drives at 30 m/s with a 700 Hz siren. Make the listener hear <b>643 Hz</b>.", st(2, { vs: 30 }), s => ok(near(fh(s), 643.2, 1), "Moving away: 700 × 340 ÷ 370 = 643 Hz.", said(s)), { dir: "away" }, { lock: ["f0", "vs"], wrong: { dir: "toward" } }),
  d200: () => simQ(2, "700 Hz siren. Make the pitch <b>drop by at least 200 Hz</b> as the ambulance passes.", st(2), s => ok(dF(s) >= 200, "At 50 m/s: 809.7 − 599.8 ≈ 210 Hz drop.", `Drop = ${fmt(r1(dF(s)))} Hz.`), { vs: 50 }, { lock: ["f0", "dir"], wrong: { vs: 45 } }),
  f1111: () => simQ(2, "Driving towards you at 34 m/s. Choose the siren so you hear about <b>1111 Hz</b> (±5).", st(2, { vs: 34, f0: 400 }), s => ok(near(fh(s), 1111.1, 5), "1000 × 340 ÷ 306 = 1111 Hz.", said(s)), { f0: 1000 }, { lock: ["dir", "vs"], wrong: { f0: 700 } }),
  p10: () => simQ(2, "Driving towards you. Make the heard pitch <b>10% higher</b> than the siren (±1%).", st(2), s => ok(near(fh(s) / s.f0, 1.1, 0.01), "340 ÷ (340 − 30) = 1.097 — about 10% higher.", `Ratio = ${fmt(r3(fh(s) / s.f0))}.`), { vs: 30 }, { lock: ["f0", "dir"], wrong: { vs: 35 } }),
  ha: () => simQ(3, "Make the hydrogen-alpha line appear at <b>669.4 nm</b> (±0.5).", st(3), s => ok(near(lobs(s), 669.4, 0.5), "z = 13.1 ÷ 656.3 = 0.02 → v = 0.02 × 300 000 = 6000 km/s away.", said(s)), { vg: 6000 }, { lock: ["line", "gdir"], wrong: { vg: 5000 } }),
  blue: () => simQ(3, "Show a galaxy that is <b>blueshifted</b>, like Andromeda.", st(3), s => ok(z(s) < 0, "Moving towards us → wavelengths shorter → blueshift.", said(s)), { gdir: "toward" }, { lock: ["line", "vg"], wrong: { gdir: "away" } }),
  hub: () => simQ(3, "A galaxy is <b>100 Mpc</b> away. Set its speed using Hubble's law (H₀ = 70 km/s per Mpc).", st(3), s => ok(s.gdir === "away" && s.vg === 7000, "v = 70 × 100 = 7000 km/s.", said(s) + ` (${fmt(s.vg)} km/s).`), { vg: 7000 }, { lock: ["line", "gdir"], wrong: { vg: 6000 } }),
  z05: () => simQ(3, "Make a galaxy with redshift <b>z = 0.05</b>.", st(3, { line: "hb" }), s => ok(near(z(s), 0.05, 1e-9), "v = 0.05 × 300 000 = 15 000 km/s.", said(s)), { vg: 15000 }, { lock: ["line", "gdir"], wrong: { vg: 14000 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const D = {
  pick: diff => E.diaT("dp-pick", diff, 2, () => {
    if (diff === 1) { const sx = 430, y = 150, R = 22, vs = 0.45, ask = choice(["front", "back"]); let w = ""; for (let k = 1; k <= 6; k++) w += `<circle cx="${sx - vs * k * R}" cy="${y}" r="${k * R}" fill="none" stroke="#5c6bc0" stroke-width="1.6"/>`;
      const pts = E.shuffle([{ k: "front", x: 600, y }, { k: "back", x: 230, y }, { k: "top", x: sx - 30, y: 20 }, { k: "bot", x: sx - 30, y: 280 }]);
      return { kind: "pick", title: "👆 Where is the pitch highest?", prompt: `The source moves to the right. Click where a listener hears the <b>${ask === "front" ? "highest" : "lowest"}</b> pitch.`, answer: ["k" + pts.findIndex(p => p.k === ask)], names: Object.fromEntries(pts.map((p, i) => ["k" + i, "listener " + "ABCD"[i]])),
        visual: s2 => svgW(w + `<circle cx="${sx}" cy="${y}" r="8" fill="#e53935"/><path d="M${sx + 14},${y} h30 m-8,-6 l8,6 l-8,6" stroke="#37474f" stroke-width="2.5" fill="none"/>` + pts.map((p, i) => `<g class="pk" data-k="k${i}"><circle cx="${p.x}" cy="${p.y}" r="16" fill="#43a047" ${E.ring(s2["k" + i])}/>${T(p.x, p.y + 5, "ABCD"[i], { s: 13, c: "#fff" })}</g>`).join("")),
        explain: "In front the wavefronts are bunched up (short λ, high f); behind they are spread out (long λ, low f).", summary: "Wavefronts" }; }
    let vs; for (let t = 0; t < 60; t++) { vs = [0, 1, 2, 3].map(() => choice([-6000, -2000, 2000, 6000, 12000, 18000])); const ok3 = diff === 3 ? vs.filter(v => v < 0).length : 1; if (new Set(vs).size === 4 && ok3 >= 1 && ok3 <= 3) break; }
    const ans = diff === 2 ? ["k" + vs.indexOf(Math.max(...vs))] : vs.map((v, i) => v < 0 ? "k" + i : null).filter(Boolean);
    return { kind: "pick", many: diff === 3, title: diff === 2 ? "👆 Fastest galaxy" : "👆 Coming towards us", prompt: diff === 2 ? "Each spectrum shows hydrogen-alpha (lab value 656 nm, marked ▼). Click the galaxy moving <b>away fastest</b>." : "Click <b>every</b> galaxy moving <b>towards</b> us.", answer: ans, names: Object.fromEntries(vs.map((v, i) => ["k" + i, "galaxy " + "ABCD"[i]])),
      visual: s2 => svgW(vs.map((v, i) => `<g class="pk" data-k="k${i}"><rect x="90" y="${16 + i * 70}" width="680" height="58" rx="10" fill="#fff" stroke="#cfd8dc" ${E.ring(s2["k" + i])}/>${T(120, 50 + i * 70, "ABCD"[i], { s: 18, c: "#37474f" })}${spectrum(150, 28 + i * 70, 600, 22, [656.3 * (1 + v / C)], [656.3])}</g>`).join("")),
      explain: "Lines shifted right (longer λ) = redshift = moving away; shifted left = blueshift = approaching.", summary: "Red and blue shift" };
  }),
  num: diff => E.diaT("dp-num", diff, 2, () => {
    const f0 = choice([500, 700, 900]), vs = choice([10, 20, 30, 40]);
    if (diff === 1) { const ans = r1(f0 * V / (V - vs)); return { kind: "num", title: "🧮 Approaching source", prompt: `A <b>${f0} Hz</b> siren moves <b>towards</b> you at <b>${vs} m/s</b>. f = f₀ × 340 ÷ (340 − vₛ).`, visual: render(st(1, { f0: f0 === 900 ? 1000 : f0 === 500 ? 400 : 700, vs })), fields: [{ label: "Frequency heard", unit: "Hz", answer: ans, tol: 0.5 }], explain: `${f0} × 340 ÷ ${340 - vs} = ${fmt(ans)} Hz.`, summary: "Doppler (towards)" }; }
    if (diff === 2) { const ans = r1(f0 * V / (V + vs)); return { kind: "num", title: "🧮 Receding source", prompt: `A <b>${f0} Hz</b> siren moves <b>away</b> from you at <b>${vs} m/s</b>. f = f₀ × 340 ÷ (340 + vₛ).`, visual: render(st(2, { dir: "away", vs })), fields: [{ label: "Frequency heard", unit: "Hz", answer: ans, tol: 0.5 }], explain: `${f0} × 340 ÷ ${340 + vs} = ${fmt(ans)} Hz.`, summary: "Doppler (away)" }; }
    const lo = choice([662.9, 669.4, 675.9, 689.1]), ans = Math.round((lo - 656.3) / 656.3 * C / 100) * 100;
    return { kind: "num", title: "🧮 Galaxy speed", prompt: `Hydrogen-alpha (656.3 nm in the lab) is seen at <b>${lo} nm</b> in a galaxy. Find its speed (v = z × c, c = 300 000 km/s).`, visual: render(st(3, { reveal: true })), fields: [{ label: "Speed", unit: "km/s", answer: ans, tol: Math.max(100, ans * 0.02) }], explain: `z = ${(lo - 656.3).toFixed(1)} ÷ 656.3 = ${((lo - 656.3) / 656.3).toFixed(4)}; v ≈ ${fmt(ans)} km/s.`, summary: "Redshift" };
  }),
  mcq: diff => E.diaT("dp-mcq", diff, 2, () => { const q = choice([
      { ask: "As an ambulance passes you, its siren seems to…", ok: "drop suddenly from a higher to a lower pitch", bad: ["rise in pitch", "get louder but keep the same pitch", "stop"], ex: "Approaching → higher; receding → lower." },
      { ask: "For the ambulance driver, the siren's pitch…", ok: "stays the same — there is no relative motion", bad: ["is higher", "is lower", "keeps changing"], ex: "The Doppler shift needs relative motion between source and listener." },
      { ask: "What does the redshift of distant galaxies tell us?", ok: "They are moving away — the universe is expanding", bad: ["They are hot", "They are made of iron", "They are moving towards us"], ex: "Evidence for the Big Bang." },
      { ask: "More distant galaxies have bigger redshifts. This means…", ok: "they are moving away faster (Hubble's law)", bad: ["they are smaller", "light slows down", "they are older stars only"], ex: "v = H₀ d." },
      { ask: "Police speed guns use the Doppler effect by…", ok: "measuring the frequency change of waves reflected from a car", bad: ["timing the car between two lines", "listening to the engine", "measuring the car's temperature"], ex: "Radar or laser waves are shifted by the moving car." },
      { ask: "Doctors use Doppler ultrasound to…", ok: "measure how fast blood is flowing", bad: ["see bones", "measure temperature", "kill bacteria"], ex: "Moving blood cells shift the reflected frequency." }]);
    return { kind: "mcq", title: "📘 Doppler ideas", prompt: "Think about moving sources and waves.", visual: render(st(diff >= 3 ? 3 : 1, { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Doppler effect" }; })
};
const LEVELS = {
  1: { intro: "A moving siren squashes its sound waves in front and stretches them behind — so its pitch changes.", pool: () => [S(1, 1, CH.high), S(2, 1, CH.same), S(2, 1, CH.lam), S(3, 1, CH.f800), D.pick(1), D.num(1), D.mcq(2)] },
  2: { intro: "Use the Doppler equations: f = f₀ v ÷ (v − vₛ) towards you, f = f₀ v ÷ (v + vₛ) moving away.", pool: () => [S(1, 1, CH.f643), S(2, 1, CH.d200), S(3, 1, CH.f1111), S(3, 1, CH.p10), D.num(1), D.num(2), D.mcq(3)] },
  3: { intro: "Light does it too. Galaxies' spectral lines are shifted: redshift (away) or blueshift (towards).", pool: () => [S(1, 1, CH.blue), S(2, 1, CH.ha), S(3, 1, CH.hub), S(3, 1, CH.z05), D.pick(2), D.pick(3), D.num(3)] }
};
const explore = E.exploreSim({
  intro: "Choose the siren, the direction and the speed. Press ▶ to hear what the listener hears.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Siren on",
  goals: () => [{ txt: "Hear a higher pitch", test: (s, m) => m.h }, { txt: "Hear a lower pitch", test: (s, m) => m.l }, { txt: "Hear no change", test: (s, m) => m.n }],
  track: (s, m, ran) => { if (!ran) return; if (fh(s) > s.f0) m.h = 1; if (fh(s) < s.f0) m.l = 1; if (fh(s) === s.f0) m.n = 1; },
  facts: () => "📘 Christian <b>Doppler</b> predicted the effect in 1842. In 1845 it was tested with trumpeters playing on a moving train in the Netherlands."
});
E.start({ labId: "doppler", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🚑", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🚑", "🌌", "🎺", "✨"],
  exploreDemo: () => [{ set: { dir: "toward", vs: 30 }, run: true }, { set: { dir: "away" }, run: true }, { set: { vs: 0 }, run: true }] });
})();
