"use strict";
// ===== Solar Panels & Renewable Energy — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const TYPE = { mono: ["monocrystalline", 0.22], poly: ["polycrystalline", 0.17], thin: ["thin-film", 0.08] }, CLOUD = { clear: ["clear sky", 1], thin: ["thin cloud", 0.6], over: ["overcast", 0.2] };
const rad = d => d * Math.PI / 180, r1 = x => Math.round(x * 10) / 10;
const theta = s => Math.abs(90 - s.h - s.tilt);
const G = s => theta(s) >= 90 ? 0 : 1000 * Math.cos(rad(theta(s))) * CLOUD[s.cloud][1];
const Tc = s => s.temp + 0.03 * G(s);
const eta = s => s.lv >= 2 ? TYPE[s.type][1] * (1 - 0.004 * (Tc(s) - 25)) : TYPE[s.type][1];
const P = s => s.src === "wind" ? W(s) : G(s) * s.A * eta(s);
function W(s) { if (s.v < 3) return 0; const v = Math.min(s.v, 12); return 0.5 * 1.2 * Math.PI * s.r * s.r * v * v * v * 0.4; }
const kw = p => p >= 1e6 ? fmt(r1(p / 1e6)) + " MW" : p >= 1000 ? fmt(r1(p / 1000)) + " kW" : fmt(Math.round(p)) + " W";
const day = s => P(s) * 6 / 1000;
function render(s) {
  const show = s.reveal, wind = s.src === "wind";
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  const sky = wind ? "#e3f2fd" : s.cloud === "over" ? "#cfd8dc" : s.cloud === "thin" ? "#e1eef6" : "#d6ecfb";
  g += `<rect x="30" y="30" width="510" height="310" rx="8" fill="${sky}"/><rect x="30" y="330" width="510" height="90" rx="6" fill="#c5e1a5"/>`;
  if (!wind) { const C = [330, 270], b = rad(s.tilt), hh = rad(s.h), sx = C[0] - 250 * Math.cos(hh), sy = C[1] - 250 * Math.sin(hh);
    const p1 = [C[0] - 80 * Math.cos(b), C[1] + 80 * Math.sin(b)], p2 = [C[0] + 80 * Math.cos(b), C[1] - 80 * Math.sin(b)];
    if (s.h > 0) { g += `<circle cx="${sx}" cy="${Math.max(48, sy)}" r="22" fill="#ffca28" stroke="#ff8f00" stroke-width="3"/>`;
      for (let i = -2; i <= 2; i++) { const px = C[0] + i * 30 * Math.cos(b), py = C[1] - i * 30 * Math.sin(b); g += `<line x1="${px - 170 * Math.cos(hh)}" y1="${py - 170 * Math.sin(hh)}" x2="${px}" y2="${py}" stroke="#ffb300" stroke-width="2" stroke-dasharray="7 5" opacity="${CLOUD[s.cloud][1] * 0.8 + 0.2}"/>`; } }
    if (s.cloud !== "clear") for (let i = 0; i < (s.cloud === "over" ? 5 : 2); i++) g += `<text x="${70 + i * 95}" y="${80 + (i % 2) * 26}" font-size="40">☁️</text>`;
    g += `<line x1="${C[0]}" y1="${C[1]}" x2="${C[0]}" y2="335" stroke="#607d8b" stroke-width="6"/><line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#1a237e" stroke-width="12" stroke-linecap="round"/>`;
    for (let i = -3; i <= 3; i++) { const px = C[0] + i * 22 * Math.cos(b), py = C[1] - i * 22 * Math.sin(b); g += `<line x1="${px - 5 * Math.sin(b)}" y1="${py - 5 * Math.cos(b)}" x2="${px + 5 * Math.sin(b)}" y2="${py + 5 * Math.cos(b)}" stroke="#5c6bc0" stroke-width="1.5"/>`; }
    g += `<line x1="${C[0]}" y1="${C[1]}" x2="${C[0] - 90 * Math.sin(b)}" y2="${C[1] - 90 * Math.cos(b)}" stroke="#37474f" stroke-dasharray="4 4"/>` + T(C[0] - 100 * Math.sin(b) + 6, C[1] - 100 * Math.cos(b) - 4, "normal", { s: 10, c: "#37474f", a: "start" });
    g += T(470, 365, "tilt " + s.tilt + "°", { s: 12, c: "#1a237e" }) + T(110, 365, "Sun " + s.h + "° high", { s: 12, c: "#e65100" }) + T(285, 400, TYPE[s.type][0] + " · " + s.A + " m² · " + CLOUD[s.cloud][0] + (s.lv >= 2 ? " · air " + s.temp + " °C" : ""), { s: 12, c: "#33691e" });
    if (show) g += T(285, 383, "angle between sunlight and normal θ = " + theta(s) + "°", { s: 12, c: "#37474f" }); }
  else { const hub = [300, 165], L = s.r * 3; g += `<path d="M294,${hub[1]} L288,335 h24 L306,${hub[1]}z" fill="#eceff1" stroke="#90a4ae"/>`;
    for (let k = 0; k < 3; k++) { const a = rad(90 + k * 120 + (show ? 25 : 0)); g += `<path d="M${hub[0]},${hub[1]} L${hub[0] + L * Math.cos(a) - 6 * Math.sin(a)},${hub[1] - L * Math.sin(a) - 6 * Math.cos(a)} L${hub[0] + L * Math.cos(a)},${hub[1] - L * Math.sin(a)}z" fill="#fafafa" stroke="#78909c" stroke-width="2"/>`; }
    g += `<circle cx="${hub[0]}" cy="${hub[1]}" r="9" fill="#b0bec5"/><circle cx="${hub[0]}" cy="${hub[1]}" r="${L}" fill="none" stroke="#90caf9" stroke-dasharray="5 6"/>`;
    for (let i = 0; i < Math.round(s.v / 2); i++) g += `<path d="M${50 + (i % 2) * 30},${80 + i * 34} h${40 + s.v * 5} m-8,-6 l8,6 l-8,6" fill="none" stroke="#42a5f5" stroke-width="3"/>`;
    g += T(285, 365, "blades " + s.r + " m long · wind " + s.v + " m/s", { s: 13, c: "#0d47a1" }) + T(285, 390, s.v < 3 ? "below 3 m/s the blades do not turn (cut-in speed)" : s.v > 12 ? "above 12 m/s output is capped (rated power)" : "power ∝ (wind speed)³", { s: 11, c: "#546e7a" }); }
  if (!show) g += T(285, 210, "press ▶ to measure the power", { s: 13, c: "#37474f" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, wind ? "WIND TURBINE" : "SOLAR PANEL", { s: 13, c: "#37474f" })}`;
  if (show) { let y = 62; const L = (t, o) => { g += T(137, y, t, o); y += o.gap || 22; };
    if (!wind) { L("light on panel: " + fmt(Math.round(G(s))) + " W/m²", { s: 12, c: "#e65100" }); if (s.lv >= 2) L("panel temperature: " + fmt(r1(Tc(s))) + " °C", { s: 12, c: "#c62828" });
      L("efficiency: " + fmt(r1(eta(s) * 100)) + " %" + (s.lv >= 2 ? " (rated " + TYPE[s.type][1] * 100 + "%)" : ""), { s: 12, c: "#37474f" }); L("P = G × A × η", { s: 11, c: "#78909c", gap: 30 });
      L(kw(P(s)), { s: 26, c: "#2e7d32", gap: 32 }); if (s.lv >= 3) L("per day (6 sun-hours): " + fmt(r1(day(s))) + " kWh", { s: 12, c: "#1565c0" }); }
    else { L("swept area πr² = " + fmt(Math.round(Math.PI * s.r * s.r)) + " m²", { s: 12, c: "#37474f" }); L("P = ½ ρ A v³ × 0.4", { s: 11, c: "#78909c" }); L("(ρ air = 1.2 kg/m³, 40% captured)", { s: 10, c: "#78909c", gap: 30 }); L(kw(P(s)), { s: 26, c: "#2e7d32", gap: 32 }); } }
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 300, "face the panel straight at the Sun", { s: 11, c: "#37474f" }) + T(137, 318, "(tilt + Sun height = 90°)", { s: 11, c: "#546e7a" }) + T(137, 344, "hot panels are less efficient:", { s: 11, c: "#37474f" }) + T(137, 362, "about −0.4% per °C above 25 °C", { s: 11, c: "#546e7a" }) + T(137, 388, "wind: double v → 8 × power", { s: 11, c: "#37474f" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const L = k => lock && lock.includes(k), sol = s => s.src === "wind"; return [
  { id: "src", type: "choice", label: "Energy source", options: [{ v: "solar", label: "☀️ solar panel" }, { v: "wind", label: "🌬️ wind turbine" }], hide: () => lv < 3 || L("src") },
  { id: "type", type: "choice", label: "Panel type", options: Object.keys(TYPE).map(v => ({ v, label: TYPE[v][0] })), hide: s => sol(s) || L("type") },
  { id: "A", type: "range", label: "Panel area", min: 1, max: 40, step: 1, nudge: 1, unit: "m²", hide: s => sol(s) || L("A") },
  { id: "tilt", type: "range", label: "Panel tilt", min: 0, max: 90, step: 5, nudge: 5, unit: "°", hide: s => sol(s) || L("tilt") },
  { id: "h", type: "range", label: "Sun height", min: 10, max: 90, step: 5, nudge: 5, unit: "°", hide: s => sol(s) || L("h") },
  { id: "cloud", type: "choice", label: "Sky", options: Object.keys(CLOUD).map(v => ({ v, label: CLOUD[v][0] })), hide: s => sol(s) || L("cloud") },
  { id: "temp", type: "range", label: "Air temperature", min: 10, max: 50, step: 5, nudge: 5, unit: "°C", hide: s => lv < 2 || sol(s) || L("temp") },
  { id: "r", type: "range", label: "Blade length", min: 5, max: 40, step: 5, nudge: 5, unit: "m", hide: s => !sol(s) || L("r") },
  { id: "v", type: "range", label: "Wind speed", min: 0, max: 15, step: 1, nudge: 1, unit: "m/s", hide: s => !sol(s) || L("v") }]; };
const st = (lv, o) => Object.assign({ lv, src: "solar", type: "poly", A: 10, tilt: 30, h: 60, cloud: "clear", temp: 25, r: 20, v: 8 }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => "Power: " + kw(P(s)) + ".";
const less = (s, k, d) => P(Object.assign({}, s, { [k]: s[k] - d }));
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🔆 Energy challenge", prompt: "Set up the panel or turbine, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Solar: P = G × A × η. The light on the panel G is greatest when the panel faces the Sun (tilt + Sun height = 90°); clouds cut it. Hot panels lose about 0.4% efficiency per °C. Wind: P = ½ρAv³ × 0.4 with A = πr² — doubling the wind speed gives 8 × the power." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("sp-sim", diff, uses, mk);
const all = ["src", "type", "A", "tilt", "h", "cloud", "temp", "r", "v"], but = (...k) => all.filter(x => !k.includes(x));
const CH = {
  face: () => simQ(1, "The Sun is 50° high. Tilt the panel so it faces the Sun <b>directly</b> (maximum light).", st(1, { h: 50, tilt: 0 }), s => ok(theta(s) === 0, "40° + 50° = 90°: the rays hit the panel at right angles.", `θ = ${theta(s)}°: the light is spread over a bigger area.`), { tilt: 40 }, { lock: but("tilt"), wrong: { tilt: 30 } }),
  kw1: () => simQ(1, "The panel faces the Sun. Make <b>at least 1 kW</b> using the <b>smallest</b> area.", st(1, { A: 2 }), s => ok(P(s) >= 1000 && less(s, "A", 1) < 1000, "6 m²: 1000 × 6 × 0.17 = 1020 W.", P(s) >= 1000 ? "Enough — but too much area." : said(s)), { A: 6 }, { lock: but("A"), wrong: { A: 7 } }),
  type: () => simQ(1, "Choose the panel type that gives the <b>most power</b> from 4 m².", st(1, { A: 4, type: "thin" }), s => ok(s.type === "mono", "Monocrystalline silicon: about 22% efficient.", said(s)), { type: "mono" }, { lock: but("type"), wrong: { type: "poly" } }),
  low: () => simQ(1, "Early morning: the Sun is only 20° high. Tilt the panel so it gets <b>at least 900 W/m²</b>.", st(1, { h: 20, tilt: 0 }), s => ok(G(s) >= 900, "Tilt 70°: the panel faces the low Sun directly — 1000 W/m².", `Only ${fmt(Math.round(G(s)))} W/m².`), { tilt: 70 }, { lock: but("tilt"), wrong: { tilt: 40 } }),
  hot: () => simQ(2, "A 45 °C day in Al Ain. Make <b>at least 2 kW</b> with the <b>smallest</b> area of polycrystalline panels.", st(2, { temp: 45, A: 5 }), s => ok(P(s) >= 2000 && less(s, "A", 1) < 2000, "The panel reaches 75 °C, so η falls from 17% to 13.6%: 15 m² gives 2040 W.", P(s) >= 2000 ? "Enough — but too much area." : said(s)), { A: 15 }, { lock: but("A"), wrong: { A: 14 } }),
  cloud: () => simQ(2, "Thin cloud lets through 60% of the light. Make <b>at least 1.5 kW</b> of monocrystalline panels with the <b>smallest</b> area.", st(2, { type: "mono", cloud: "thin", A: 5 }), s => ok(P(s) >= 1500 && less(s, "A", 1) < 1500, "13 m² gives about 1.59 kW.", P(s) >= 1500 ? "Enough — but too much area." : said(s)), { A: 13 }, { lock: but("A"), wrong: { A: 12 } }),
  e80: () => simQ(2, "Find the air temperature at which the panel's efficiency falls to <b>80% of its rated value</b> (full sun).", st(2, { temp: 25 }), s => ok(Math.abs(eta(s) / TYPE[s.type][1] - 0.8) < 0.005, "45 °C air → panel 75 °C → 50 °C above 25 → 50 × 0.4% = 20% lower.", `Efficiency is ${fmt(r1(eta(s) / TYPE[s.type][1] * 100))}% of rated.`), { temp: 45 }, { lock: but("temp"), wrong: { temp: 40 } }),
  win: () => simQ(2, "Winter noon: the Sun is 40° high. With 20 m² of panels, choose a tilt that gives <b>at least 2.5 kW</b>.", st(2, { h: 40, A: 20, tilt: 0 }), s => ok(P(s) >= 2500, "Tilt 50° faces the Sun: about 3.0 kW. A flat roof panel gets much less in winter.", said(s)), { tilt: 50 }, { lock: but("tilt"), wrong: { tilt: 10 } }),
  w500: () => simQ(3, "Wind turbine with 20 m blades. Choose the wind speed that gives <b>at least 500 kW</b> — the lowest that works.", st(3, { src: "wind", v: 6 }), s => ok(P(s) >= 5e5 && less(s, "v", 1) < 5e5, "12 m/s: 521 kW. At 11 m/s only 401 kW.", P(s) >= 5e5 ? "Enough — but a lower speed also works?" : said(s)), { v: 12 }, { lock: but("v"), wrong: { v: 11 } }),
  w8: () => simQ(3, "At 5 m/s this turbine makes 38 kW. Change the wind speed so it makes <b>8 times</b> as much.", st(3, { src: "wind", v: 5 }), s => ok(Math.abs(P(s) / W(st(3, { v: 5 })) - 8) < 0.1, "P ∝ v³: doubling v from 5 to 10 m/s → 2³ = 8 ×.", `That is ${fmt(r1(P(s) / W(st(3, { v: 5 }))))} × as much.`), { v: 10 }, { lock: but("v"), wrong: { v: 9 } }),
  mw: () => simQ(3, "Wind speed 10 m/s. Choose the <b>shortest</b> blades that give <b>at least 1 MW</b>.", st(3, { src: "wind", v: 10, r: 10 }), s => ok(P(s) >= 1e6 && less(s, "r", 5) < 1e6, "40 m blades sweep 5027 m²: 1.21 MW. Power ∝ r².", P(s) >= 1e6 ? "Enough — but are shorter blades possible?" : said(s)), { r: 40 }, { lock: but("r"), wrong: { r: 35 } }),
  house: () => simQ(3, "A house uses <b>20 kWh per day</b>. Al Ain gets about 6 peak sun-hours. Choose the <b>smallest</b> area of monocrystalline panels that provides it.", st(3, { type: "mono", A: 5 }), s => ok(day(s) >= 20 && less(s, "A", 1) * 6 / 1000 < 20, "18 m² × 1000 W/m² × 19.4% × 6 h ≈ 20.9 kWh.", day(s) >= 20 ? "Enough — but too much area." : `Only ${fmt(r1(day(s)))} kWh per day.`), { A: 18 }, { lock: but("A"), wrong: { A: 17 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
function mini(x, tilt, h) { const C = [x + 120, 200], b = rad(tilt), hh = rad(h); let g = `<circle cx="${C[0] - 110 * Math.cos(hh)}" cy="${C[1] - 110 * Math.sin(hh)}" r="14" fill="#ffca28"/>`;
  for (let i = -1; i <= 1; i++) { const px = C[0] + i * 25 * Math.cos(b), py = C[1] - i * 25 * Math.sin(b); g += `<line x1="${px - 80 * Math.cos(hh)}" y1="${py - 80 * Math.sin(hh)}" x2="${px}" y2="${py}" stroke="#ffb300" stroke-width="2" stroke-dasharray="5 4"/>`; }
  return g + `<line x1="${C[0] - 50 * Math.cos(b)}" y1="${C[1] + 50 * Math.sin(b)}" x2="${C[0] + 50 * Math.cos(b)}" y2="${C[1] - 50 * Math.sin(b)}" stroke="#1a237e" stroke-width="9" stroke-linecap="round"/>` + T(x + 98, 268, "tilt " + tilt + "° · Sun " + h + "°", { s: 12, c: "#37474f" }); }
const UP = [["🧽", "cleaning off dust", 1], ["❄️", "a cooler day", 1], ["➕", "more panel area", 1], ["🎯", "facing the Sun directly", 1], ["☁️", "thicker cloud", 0], ["🔥", "a hotter day", 0], ["🌳", "shade from a tree", 0], ["🎞️", "thin-film instead of mono", 0]];
const REN = [["☀️", "solar", 1], ["🌬️", "wind", 1], ["💧", "hydroelectric", 1], ["🌋", "geothermal", 1], ["🌊", "tidal", 1], ["🌽", "biofuel", 1], ["⛏️", "coal", 0], ["🛢️", "crude oil", 0], ["🔥", "natural gas", 0], ["☢️", "nuclear (uranium)", 0]];
const D = {
  pick: diff => E.diaT("sp-pick", diff, 2, () => {
    if (diff === 1) { let cs; for (let t = 0; t < 60; t++) { cs = [0, 1, 2, 3].map(() => [choice([0, 15, 30, 45, 60, 75]), choice([20, 35, 50, 65])]); const th = cs.map(c => Math.abs(90 - c[0] - c[1])), mn = Math.min(...th); if (th.filter(v => v === mn).length === 1 && th.every(v => v < 90)) break; }
      const th = cs.map(c => Math.abs(90 - c[0] - c[1])), best = th.indexOf(Math.min(...th));
      return { kind: "pick", title: "👆 Most light", prompt: "Click the panel that receives the <b>most light per square metre</b>.", answer: ["k" + best], names: Object.fromEntries(cs.map((c, i) => ["k" + i, "panel " + "ABCD"[i]])),
        visual: s2 => svgW(cs.map((c, i) => card(15 + i * 212, mini(15 + i * 212, c[0], c[1]) + T(15 + i * 212 + 98, 42, "ABCD"[i], { s: 16, c: "#37474f" }), "k" + i, s2)).join("")), explain: "The panel whose surface is closest to a right angle with the rays (tilt + Sun height nearest 90°) gets the most.", summary: "Angle of incidence" }; }
    const LST = diff === 2 ? UP : REN; let ks; for (let t = 0; t < 60; t++) { ks = E.shuffle(LST).slice(0, 4); const n = ks.filter(k => k[2]).length; if (n >= 1 && n <= 3) break; }
    return { kind: "pick", many: true, title: diff === 2 ? "👆 More power" : "👆 Renewable", prompt: diff === 2 ? "Click <b>every</b> change that <b>increases</b> the power from a solar panel." : "Click <b>every</b> energy resource that is <b>renewable</b>.", answer: ks.map((k, i) => k[2] ? "k" + i : null).filter(Boolean), names: Object.fromEntries(ks.map((k, i) => ["k" + i, k[1]])),
      visual: s2 => svgW(ks.map((k, i) => { const x = 15 + i * 212; return card(x, `<text x="${x + 98}" y="140" font-size="56" text-anchor="middle">${k[0]}</text>` + T(x + 98, 210, k[1], { s: 14, c: "#37474f" }), "k" + i, s2); }).join("")),
      explain: diff === 2 ? "More light, more area, a better panel and a cooler panel all raise the power." : "Renewable resources are replaced naturally as fast as we use them; fossil fuels and uranium are not.", summary: diff === 2 ? "Solar power factors" : "Renewable resources" };
  }),
  num: diff => E.diaT("sp-num", diff, 2, () => {
    if (diff === 1) { const g2 = choice([600, 800, 1000]), A = choice([2, 5, 8]), e = choice([0.15, 0.2]), ans = g2 * A * e;
      return { kind: "num", title: "🧮 Panel power", prompt: `A panel of <b>${A} m²</b> receives <b>${g2} W/m²</b>. Its efficiency is <b>${e * 100}%</b>. What is its power output?`, visual: render(st(1, { reveal: true })), fields: [{ label: "P", unit: "W", answer: ans, tol: 0 }], explain: `${g2} × ${A} × ${e} = ${fmt(ans)} W.`, summary: "P = G × A × η" }; }
    if (diff === 2) { const A = choice([1.5, 2, 2.5]), out = choice([300, 360, 420]), ans = r1(out / (1000 * A) * 100);
      return { kind: "num", title: "🧮 Efficiency", prompt: `A <b>${A} m²</b> panel in full sun (1000 W/m²) gives <b>${out} W</b> of electrical power. Calculate its efficiency.`, visual: render(st(2, { reveal: true })), fields: [{ label: "η", unit: "%", answer: ans, tol: 0.1 }], explain: `Input = 1000 × ${A} = ${fmt(1000 * A)} W. η = ${out} ÷ ${fmt(1000 * A)} × 100 = ${fmt(ans)}%.`, summary: "Efficiency" }; }
    const v1 = choice([3, 4, 5]), v2 = v1 * choice([1.5, 2, 2.5]), ans = Math.round(Math.pow(v2 / v1, 3) * 1000) / 1000;
    return { kind: "num", title: "🧮 Wind speed", prompt: `The wind speed rises from <b>${v1} m/s</b> to <b>${v2} m/s</b>. By what factor does the wind power increase? (P ∝ v³)`, visual: render(st(3, { src: "wind", v: v2 > 15 ? 12 : v2, reveal: true })), fields: [{ label: "Factor", unit: "×", answer: ans, tol: 0.01 }], explain: `(${v2} ÷ ${v1})³ = ${fmt(v2 / v1)}³ = ${fmt(ans)}.`, summary: "P ∝ v³" };
  }),
  mcq: diff => E.diaT("sp-mcq", diff, 2, () => { const q = choice([
      { ask: "Why do solar panels in the UAE often lose efficiency in summer?", ok: "Hot cells convert light to electricity less efficiently", bad: ["There is less sunlight in summer", "The Sun is too low", "Heat makes the panels heavier"], ex: "Silicon cells lose about 0.4% per °C." },
      { ask: "Why must dust be cleaned off desert solar panels?", ok: "It blocks sunlight from reaching the cells", bad: ["Dust makes the panels too cold", "Dust is a conductor", "Dust raises the efficiency"], ex: "Dust storms can cut output a lot." },
      { ask: "What is a big disadvantage of solar and wind power?", ok: "Their output varies with the weather and time of day", bad: ["They produce carbon dioxide", "They will run out", "They need fuel deliveries"], ex: "Storage (batteries) or backup supplies are needed." },
      { ask: "Why are wind turbines built very tall with long blades?", ok: "Power rises with swept area and winds are stronger higher up", bad: ["Tall towers spin faster with no wind", "Long blades are lighter", "Birds avoid them"], ex: "P ∝ r² and ∝ v³." },
      { ask: "Why do turbines stop in very strong winds (cut-out)?", ok: "To protect the turbine from damage", bad: ["Strong wind has no energy", "The generator runs out of fuel", "It saves electricity"], ex: "Blades are turned out of the wind (feathered)." },
      { ask: "Noor Abu Dhabi and Al Dhafra are huge UAE…", ok: "solar power plants", bad: ["wind farms", "nuclear power stations", "hydroelectric dams"], ex: "Each produces well over 1 GW at peak." }]);
    return { kind: "mcq", title: "📘 Renewable ideas", prompt: "Think about the Sun, the wind and the weather.", visual: render(st(Math.min(3, diff), diff === 3 ? { src: "wind", reveal: true } : { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Renewable energy" }; })
};
const LEVELS = {
  1: { intro: "Point a solar panel at the Sun: angle, area, panel type and clouds decide its power.", pool: () => [S(1, 1, CH.face), S(2, 1, CH.type), S(2, 1, CH.kw1), S(3, 1, CH.low), D.pick(1), D.num(1), D.mcq(1)] },
  2: { intro: "Real conditions: hot panels, clouds and the low winter Sun.", pool: () => [S(1, 1, CH.e80), S(2, 1, CH.win), S(3, 1, CH.hot), S(3, 1, CH.cloud), D.pick(2), D.num(2), D.mcq(2)] },
  3: { intro: "Wind turbines and planning a home system: P = ½ρAv³ and kWh per day.", pool: () => [S(1, 1, CH.w8), S(2, 1, CH.w500), S(3, 1, CH.mw), S(3, 1, CH.house), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Try the solar panel and the wind turbine. Press ▶ to measure the power.",
  state: () => st(3), controls: () => ctls(3), render, run, runLabel: "▶ Measure",
  goals: () => [{ txt: "Face the Sun directly (θ = 0°)", test: (s, m) => m.f }, { txt: "Make 2 kW from solar", test: (s, m) => m.s }, { txt: "Make 100 kW from wind", test: (s, m) => m.w }],
  track: (s, m, ran) => { if (!ran) return; if (s.src === "solar" && theta(s) === 0) m.f = 1; if (s.src === "solar" && P(s) >= 2000) m.s = 1; if (s.src === "wind" && P(s) >= 1e5) m.w = 1; },
  facts: () => "📘 In 1954 Bell Labs made the first practical silicon solar cell — about 6% efficient. Good panels today reach over 22%."
});
E.start({ labId: "solar", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🔆", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🔆", "☀️", "🌬️", "✨"],
  exploreDemo: () => [{ set: { tilt: 30, h: 60 }, run: true }, { set: { A: 15 }, run: true }, { set: { src: "wind", v: 10 }, run: true }] });
})();
