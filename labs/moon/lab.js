"use strict";
// ===== Moon Phases, Seasons & Eclipses — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, r1 = x => Math.round(x * 10) / 10;
const PH = { 0: "new moon", 45: "waxing crescent", 90: "first quarter", 135: "waxing gibbous", 180: "full moon", 225: "waning gibbous", 270: "third quarter", 315: "waning crescent" };
const lit = a => (1 - Math.cos(rad(a))) / 2, days = a => a / 360 * 29.5;
const rise = a => { const h = (6 + a / 15) % 24; return h === 0 ? "midnight" : h === 12 ? "noon" : (h % 12) + (h < 12 ? " am" : " pm"); };
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], CUM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const decl = (s, m) => s.tilt * Math.sin(2 * Math.PI * (CUM[(m || s.mon) - 1] + 21 - 80) / 365);
const noon = (s, m) => 90 - Math.abs(s.lat - decl(s, m));
const dayLen = (s, m) => { const x = -Math.tan(rad(s.lat)) * Math.tan(rad(decl(s, m))); return x <= -1 ? 24 : x >= 1 ? 0 : 2 * deg(Math.acos(x)) / 15; };
const beta = s => 5.1 * Math.sin(rad(s.off));
const ecl = s => { const b = beta(s); if (s.a === 0) return b < 0.5 ? (s.dist === "peri" ? "total solar eclipse" : "annular solar eclipse") : b < 1.5 ? "partial solar eclipse" : "none"; if (s.a === 180) return b < 0.4 ? "total lunar eclipse" : b < 1 ? "partial lunar eclipse" : "none"; return "none"; };
const ang = s => s.dist === "peri" ? 0.56 : 0.49;
function phase(cx, cy, R, a) { let g = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#37474f"/>`; if (a === 0) return g + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#78909c"/>`; if (a === 180) return g + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff8e1"/>`;
  const wax = a < 180, rx = Math.abs(R * Math.cos(rad(a))), cres = wax ? a < 90 : a > 270;
  const s1 = wax ? 1 : 0, s2 = wax ? (cres ? 0 : 1) : (cres ? 1 : 0);
  return g + `<path d="M${cx},${cy - R} A${R},${R} 0 0 ${s1} ${cx},${cy + R} A${rx},${R} 0 0 ${s2} ${cx},${cy - R}z" fill="#fff8e1"/>`; }
function phasesView(s, show) { const cx = 250, cy = 225, R = 130; let g = "";
  for (let i = 0; i < 5; i++) g += `<path d="M30,${120 + i * 50} h40 m-8,-6 l8,6 l-8,6" fill="none" stroke="#ffb300" stroke-width="2.5"/>`;
  g += T(50, 100, "sunlight", { s: 11, c: "#ff8f00" }) + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#b0bec5" stroke-dasharray="5 5"/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="30" fill="#1e88e5"/><path d="M${cx},${cy - 30} A30,30 0 0 1 ${cx},${cy + 30}z" fill="#0d2a52" opacity=".75"/>` + T(cx, cy + 50, "Earth", { s: 11, c: "#1565c0" });
  const mx = cx - R * Math.cos(rad(s.a)), my = cy + R * Math.sin(rad(s.a)); g += `<circle cx="${mx}" cy="${my}" r="16" fill="#37474f"/><path d="M${mx},${my - 16} A16,16 0 0 0 ${mx},${my + 16}z" fill="#fff8e1"/>`;
  [[0, "new"], [90, "1st q"], [180, "full"], [270, "3rd q"]].forEach(([a, l]) => g += T(cx - (R + 30) * Math.cos(rad(a)), cy + (R + 30) * Math.sin(rad(a)) + 4, l, { s: 10, c: "#90a4ae" }));
  g += T(cx, 46, "view from above the North Pole", { s: 11, c: "#546e7a" }) + T(465, 100, "seen from Earth", { s: 11, c: "#546e7a" }) + phase(465, 170, 50, show ? s.a : 0);
  if (!show) g += T(465, 176, "?", { s: 26, c: "#fff" });
  return g; }
function seasonsView(s, show) { const O = [250, 200], R = 105, d = decl(s), u = [-Math.sin(rad(d)), -Math.cos(rad(d))], p = [Math.cos(rad(d)), -Math.sin(rad(d))];
  let g = ""; for (let i = 0; i < 5; i++) g += `<path d="M30,${120 + i * 40} h50 m-8,-6 l8,6 l-8,6" fill="none" stroke="#ffb300" stroke-width="2.5"/>`;
  g += `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="#4fc3f7"/><path d="M${O[0]},${O[1] - R} A${R},${R} 0 0 1 ${O[0]},${O[1] + R}z" fill="#0d2a52" opacity=".7"/>`;
  g += `<line x1="${O[0] - u[0] * (R + 25)}" y1="${O[1] - u[1] * (R + 25)}" x2="${O[0] + u[0] * (R + 25)}" y2="${O[1] + u[1] * (R + 25)}" stroke="#37474f" stroke-width="2"/>` + T(O[0] + u[0] * (R + 36), O[1] + u[1] * (R + 36) + 4, "N", { s: 12, c: "#37474f" });
  const eq = (ph, col, w) => { const c = [O[0] + R * Math.sin(rad(ph)) * u[0], O[1] + R * Math.sin(rad(ph)) * u[1]], h = R * Math.cos(rad(ph)); return `<line x1="${c[0] - h * p[0]}" y1="${c[1] - h * p[1]}" x2="${c[0] + h * p[0]}" y2="${c[1] + h * p[1]}" stroke="${col}" stroke-width="${w}"/>`; };
  g += eq(0, "#ffffff", 1) + eq(s.lat, "#ff7043", 3);
  const c = [O[0] + R * Math.sin(rad(s.lat)) * u[0], O[1] + R * Math.sin(rad(s.lat)) * u[1]], h = R * Math.cos(rad(s.lat)), e1 = [c[0] - h * p[0], c[1] - h * p[1]];
  g += `<text x="${e1[0] - 6}" y="${e1[1] + 6}" font-size="18" text-anchor="middle">🧍</text>` + T(O[0], 330, MON[s.mon - 1] + " 21 · latitude " + fmt(s.lat) + "° · tilt " + fmt(s.tilt) + "°", { s: 12, c: "#37474f" });
  if (show) { const dl = MON.map((_, i) => dayLen(s, i + 1)); g += T(285, 352, "day length through the year (hours)", { s: 10, c: "#546e7a" });
    dl.forEach((v, i) => { const x = 80 + i * 36, hgt = v / 24 * 50; g += `<rect x="${x}" y="${410 - hgt}" width="26" height="${Math.max(1, hgt)}" fill="${i + 1 === s.mon ? "#ff7043" : "#ffcc80"}"/>` + T(x + 13, 424, MON[i][0], { s: 9, c: "#78909c" }); }); }
  g += T(460, 120, "Sun overhead at", { s: 11, c: "#546e7a" }) + T(460, 140, fmt(r1(d)) + "° " + (d >= 0 ? "N" : "S"), { s: 14, c: "#e65100" });
  return g; }
function eclView(s, show) { const ex = 300, ey = 200, b = beta(s), mx = ex - 110 * Math.cos(rad(s.a)), my = ey - b * 14 - (s.a % 180 ? 40 : 0);
  let g = `<circle cx="50" cy="${ey}" r="34" fill="#ffca28" stroke="#ff8f00" stroke-width="3"/><line x1="40" y1="${ey}" x2="530" y2="${ey}" stroke="#b0bec5" stroke-dasharray="6 5"/>` + T(285, 130 - 10, "side view (not to scale) — dashed line = plane of Earth's orbit", { s: 10, c: "#546e7a" });
  g += `<path d="M${ex},${ey - 22} L${ex + 200},${ey} L${ex},${ey + 22}z" fill="#263238" opacity=".25"/><circle cx="${ex}" cy="${ey}" r="22" fill="#1e88e5"/>` + T(ex, ey + 40, "Earth", { s: 11, c: "#1565c0" });
  const red = show && ecl(s) === "total lunar eclipse"; g += `<circle cx="${mx}" cy="${my}" r="${s.dist === "peri" ? 9 : 7.5}" fill="${red ? "#c62828" : "#cfd8dc"}" stroke="#78909c"/>` + T(mx, my - 16, "Moon", { s: 10, c: "#546e7a" });
  if (Math.abs(b) > 0.05) g += T(mx + 14, my + 4, fmt(r1(b)) + "° above", { s: 10, c: "#546e7a", a: "start" });
  g += T(285, 300, PH[s.a] + " · " + fmt(s.off) + "° from a node · Moon at " + (s.dist === "peri" ? "perigee (closest)" : "apogee (farthest)"), { s: 12, c: "#37474f" });
  const vx = 285, vy = 370; g += T(vx, 335, "seen from Earth", { s: 10, c: "#546e7a" });
  if (show) { const e2 = ecl(s);
    if (e2.indexOf("solar") >= 0) { const r = 26, mr = r * ang(s) / 0.53, off = e2.startsWith("partial") ? r * 1.1 : 0; g += (e2.startsWith("total") ? `<circle cx="${vx}" cy="${vy}" r="${r + 10}" fill="#fff9c4" opacity=".6"/>` : "") + `<circle cx="${vx}" cy="${vy}" r="${r}" fill="#ffca28"/><circle cx="${vx + off}" cy="${vy - off * 0.4}" r="${mr}" fill="#263238"/>`; }
    else if (e2.indexOf("lunar") >= 0) g += `<circle cx="${vx}" cy="${vy}" r="26" fill="${e2.startsWith("total") ? "#b71c1c" : "#fff8e1"}"/>` + (e2.startsWith("partial") ? `<circle cx="${vx - 20}" cy="${vy - 10}" r="30" fill="#5d4037" opacity=".8"/>` : "");
    else g += phase(vx, vy, 26, s.a); }
  else g += `<circle cx="${vx}" cy="${vy}" r="26" fill="#eceff1"/>` + T(vx, vy + 6, "?", { s: 18, c: "#90a4ae" });
  return g; }
function render(s) {
  const show = s.reveal, lv = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += lv >= 3 ? eclView(s, show) : lv === 2 ? seasonsView(s, show) : phasesView(s, show);
  if (!show) g += T(285, lv === 2 ? 390 : 412, "press ▶ to see", { s: 13, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, "RESULT", { s: 13, c: "#37474f" })}`;
  if (show) { let y = 62; const Ln = (t, o) => { g += T(137, y, t, o); y += o.gap || 22; };
    if (lv === 1) { Ln(PH[s.a], { s: 20, c: "#1565c0", gap: 30 }); Ln(fmt(Math.round(lit(s.a) * 100)) + "% of the face is lit", { s: 13, c: "#37474f" }); Ln("about " + fmt(r1(days(s.a))) + " days after new moon", { s: 12, c: "#546e7a" }); Ln("rises at about " + rise(s.a), { s: 12, c: "#546e7a" }); }
    else if (lv === 2) { const nh = noon(s), dl = dayLen(s); Ln("noon Sun height: " + (nh > 0 ? fmt(r1(nh)) + "°" : "below the horizon"), { s: 14, c: "#e65100" }); Ln("day length: " + fmt(r1(dl)) + " hours", { s: 14, c: "#1565c0" }); Ln(dl >= 24 ? "midnight Sun (polar day)" : dl <= 0 ? "polar night" : "", { s: 12, c: "#6a1b9a" });
      Ln(s.tilt === 0 ? "no tilt → no seasons" : (decl(s) * s.lat > 0 ? "summer" : decl(s) * s.lat < 0 ? "winter" : "equinox / tropics") + " at this latitude", { s: 12, c: "#37474f" }); }
    else { const e2 = ecl(s); Ln(e2 === "none" ? "no eclipse" : e2, { s: 17, c: e2 === "none" ? "#546e7a" : "#c62828", gap: 28 }); Ln("Moon " + fmt(r1(beta(s))) + "° from Earth's orbital plane", { s: 12, c: "#37474f" }); Ln("Moon looks " + ang(s) + "° wide (Sun 0.53°)", { s: 12, c: "#37474f" }); } }
  else g += T(137, 110, "?", { s: 28, c: "#90a4ae" });
  g += T(137, 300, "half the Moon is always lit by the Sun;", { s: 10.5, c: "#37474f" }) + T(137, 316, "phases = how much of that half we see", { s: 10.5, c: "#37474f" }) + T(137, 342, "seasons come from the 23.4° tilt,", { s: 10.5, c: "#546e7a" }) + T(137, 358, "not from distance to the Sun", { s: 10.5, c: "#546e7a" }) + T(137, 384, "the Moon's orbit is tilted 5.1°", { s: 10.5, c: "#546e7a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const ctls = (lv, lock) => { const Lk = k => lock && lock.includes(k) ? () => true : null; const A = { id: "a", type: "range", label: "Moon's position (degrees after new moon)", min: 0, max: 315, step: 45, nudge: 45, unit: "°", lock: Lk("a") };
  return lv === 1 ? [A] : lv === 2 ? [
  { id: "mon", type: "select", label: "Date (21st of the month)", options: MON.map((m, i) => ({ v: i + 1, label: m + " 21" })), lock: Lk("mon") },
  { id: "lat", type: "range", label: "Latitude (+ north, − south)", min: -80, max: 80, step: 0.5, nudge: 0.5, unit: "°", lock: Lk("lat") },
  { id: "tilt", type: "choice", label: "Earth's tilt", options: [0, 10, 23.44, 40].map(v => ({ v, label: v === 23.44 ? "23.4° (real)" : v + "°" })), lock: Lk("tilt") }] : [A,
  { id: "off", type: "range", label: "Moon's distance from a node", min: 0, max: 90, step: 5, nudge: 5, unit: "°", lock: Lk("off") },
  { id: "dist", type: "choice", label: "Moon's distance", options: [{ v: "peri", label: "perigee (closest)" }, { v: "apo", label: "apogee (farthest)" }], lock: Lk("dist") }]; };
const st = (lv, o) => Object.assign({ lv, a: 90, mon: 6, lat: 24, tilt: 23.44, off: 30, dist: "peri" }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🌙 Sky challenge", prompt: "Set the positions, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Phases: new (Moon between Earth and Sun) → first quarter → full (Earth between) → third quarter, every 29.5 days. Seasons: the tilted axis points the hemisphere towards or away from the Sun. Eclipses need a new or full moon AND the Moon close to a node, where its tilted orbit crosses Earth's orbital plane." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("mn-sim", diff, uses, mk);
const said1 = s => `That is a ${PH[s.a]}.`, said2 = s => `Noon Sun ${fmt(r1(noon(s)))}°, day ${fmt(r1(dayLen(s)))} h.`, said3 = s => ecl(s) === "none" ? "No eclipse." : `A ${ecl(s)}.`;
const CH = {
  full: () => simQ(1, "Put the Moon where it is a <b>full moon</b>.", st(1), s => ok(s.a === 180, "Earth is between the Sun and Moon: we see the whole lit half.", said1(s)), { a: 180 }, { wrong: { a: 135 } }),
  fq: () => simQ(1, "Make a <b>first quarter</b> Moon (right half lit, still growing).", st(1, { a: 0 }), s => ok(s.a === 90, "A quarter of the way round the orbit, about 7.4 days after new moon.", said1(s)), { a: 90 }, { wrong: { a: 270 } }),
  wc: () => simQ(1, "Make a <b>waning crescent</b> — the thin Moon seen just before sunrise.", st(1, { a: 180 }), s => ok(s.a === 315, "Waning: the lit part is shrinking and is on the left (seen from the north).", said1(s)), { a: 315 }, { wrong: { a: 45 } }),
  mid: () => simQ(1, "Put the Moon where it <b>rises at about midnight</b>.", st(1, { a: 0 }), s => ok(s.a === 270, "Third quarter: it rises about 18 hours after the Sun.", `It rises at about ${rise(s.a)}.`), { a: 270 }, { wrong: { a: 90 } }),
  long: () => simQ(2, "Al Ain is at 24° N. Choose the date with the <b>longest day</b>.", st(2, { mon: 12 }), s => ok(s.mon === 6, "21 June: the north is tilted most towards the Sun — about 13.5 hours.", said2(s)), { mon: 6 }, { lock: ["lat", "tilt"], wrong: { mon: 7 } }),
  tilt0: () => simQ(2, "Thought experiment: change Earth so that day length is <b>12 hours on every date</b>.", st(2), s => ok(s.tilt === 0, "No tilt → the Sun is always over the equator → no seasons.", "Day length still changes through the year."), { tilt: 0 }, { lock: ["mon", "lat"], wrong: { tilt: 10 } }),
  over: () => simQ(2, "On 21 June, choose a latitude where the noon Sun is <b>directly overhead</b> (89.5° or more).", st(2, { lat: 0 }), s => ok(noon(s) >= 89.5, "The Tropic of Cancer (23.4° N) — just south of Al Ain.", said2(s)), { lat: 23.5 }, { lock: ["mon", "tilt"], wrong: { lat: 21 } }),
  polar: () => simQ(2, "On 21 June, find the <b>lowest</b> latitude with <b>24 hours</b> of daylight.", st(2, { lat: 50 }), s => { const p = q => dayLen(q) >= 24; return ok(p(s) && !p(Object.assign({}, s, { lat: s.lat - 0.5 })), "67° N, just inside the Arctic Circle (66.6° N): the midnight Sun.", p(s) ? "24 hours — but further south also works?" : said2(s)); }, { lat: 67 }, { lock: ["mon", "tilt"], wrong: { lat: 66.5 } }),
  tse: () => simQ(3, "The Moon is at a node and at perigee. Choose its position to make a <b>total solar eclipse</b>.", st(3, { off: 0 }), s => ok(ecl(s) === "total solar eclipse", "New moon in line: the Moon's shadow (umbra) reaches Earth.", said3(s)), { a: 0 }, { lock: ["off", "dist"], wrong: { a: 180 } }),
  ann: () => simQ(3, "New moon exactly at a node. Make an <b>annular</b> ('ring of fire') eclipse.", st(3, { a: 0, off: 0 }), s => ok(ecl(s) === "annular solar eclipse", "At apogee the Moon looks smaller (0.49°) than the Sun (0.53°), so a ring is left.", said3(s)), { dist: "apo" }, { lock: ["a", "off"], wrong: { dist: "peri" } }),
  none: () => simQ(3, "Show why <b>most</b> new moons give <b>no eclipse</b>.", st(3, { a: 0, off: 0 }), s => ok(s.a === 0 && ecl(s) === "none", "Far from a node the Moon passes above or below the Sun — its shadow misses Earth.", said3(s)), { off: 45 }, { lock: ["a", "dist"], wrong: { off: 10 } }),
  tle: () => simQ(3, "Full moon. Move it so it passes through the <b>centre</b> of Earth's shadow: a <b>total lunar eclipse</b>.", st(3, { a: 180 }), s => ok(ecl(s) === "total lunar eclipse", "The Moon turns red: sunlight bent through Earth's atmosphere still reaches it.", said3(s)), { off: 0 }, { lock: ["a", "dist"], wrong: { off: 5 } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const CITY = [["Sydney", -34, 1], ["Cape Town", -34, 1], ["Buenos Aires", -35, 1], ["Johannesburg", -26, 1], ["Al Ain", 24, 0], ["London", 51, 0], ["Tokyo", 36, 0], ["Moscow", 56, 0]];
function lineup(x, k) { const y = 150; const sun = `<circle cx="${x + 30}" cy="${y}" r="18" fill="#ffca28"/>`, earth = cx => `<circle cx="${cx}" cy="${y}" r="13" fill="#1e88e5"/>`, moon = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="7" fill="#b0bec5" stroke="#546e7a"/>`;
  return sun + `<line x1="${x + 30}" y1="${y}" x2="${x + 185}" y2="${y}" stroke="#cfd8dc" stroke-dasharray="4 4"/>` + (k === "solar" ? moon(x + 100, y) + earth(x + 160) : k === "lunar" ? earth(x + 110) + moon(x + 170, y) : k === "quarter" ? earth(x + 130) + moon(x + 130, y - 55) : earth(x + 160) + moon(x + 100, y - 30)); }
const D = {
  pick: diff => E.diaT("mn-pick", diff, 2, () => {
    if (diff === 1) { const as = E.shuffle([0, 45, 90, 135, 180, 225, 270, 315]).slice(0, 4), ask = choice(as);
      return { kind: "pick", title: "👆 Name the phase", prompt: `Click the <b>${PH[ask]}</b> (as seen from the Northern Hemisphere).`, answer: ["k" + as.indexOf(ask)], names: Object.fromEntries(as.map((a, i) => ["k" + i, "Moon " + "ABCD"[i]])),
        visual: s2 => svgW(as.map((a, i) => card(15 + i * 212, phase(15 + i * 212 + 98, 150, 60, a) + T(15 + i * 212 + 98, 50, "ABCD"[i], { s: 16, c: "#37474f" }), "k" + i, s2)).join("")), explain: "Waxing = lit on the right and growing; waning = lit on the left and shrinking. Crescent < half, gibbous > half.", summary: "Moon phases" }; }
    if (diff === 2) { let cs; for (let t = 0; t < 60; t++) { cs = E.shuffle(CITY).slice(0, 4); const n = cs.filter(c => c[2]).length; if (n >= 1 && n <= 3) break; }
      return { kind: "pick", many: true, title: "👆 Summer in December", prompt: "It is <b>21 December</b>. Click <b>every</b> city that is having <b>summer</b>.", answer: cs.map((c, i) => c[2] ? "k" + i : null).filter(Boolean), names: Object.fromEntries(cs.map((c, i) => ["k" + i, c[0]])),
        visual: s2 => svgW(cs.map((c, i) => { const x = 15 + i * 212; return card(x, `<text x="${x + 98}" y="130" font-size="52" text-anchor="middle">🏙️</text>` + T(x + 98, 190, c[0], { s: 16, c: "#37474f" }) + T(x + 98, 216, Math.abs(c[1]) + "° " + (c[1] < 0 ? "S" : "N"), { s: 13, c: "#546e7a" }), "k" + i, s2); }).join("")), explain: "In December the Southern Hemisphere is tilted towards the Sun.", summary: "Opposite seasons" }; }
    const ks = E.shuffle(["solar", "lunar", "quarter", "offnode"]), ask = choice(["solar", "lunar"]);
    return { kind: "pick", title: "👆 Eclipse line-up", prompt: `Click the arrangement that causes a <b>${ask} eclipse</b>.`, answer: ["k" + ks.indexOf(ask)], names: Object.fromEntries(ks.map((k, i) => ["k" + i, "picture " + "ABCD"[i]])),
      visual: s2 => svgW(ks.map((k, i) => card(15 + i * 212, lineup(15 + i * 212, k) + T(15 + i * 212 + 98, 45, "ABCD"[i], { s: 16, c: "#37474f" }) + T(15 + i * 212 + 98, 255, "Sun · Earth · Moon (side view)", { s: 10, c: "#78909c" }), "k" + i, s2)).join("")), explain: "Solar: Sun–Moon–Earth in a straight line. Lunar: Sun–Earth–Moon in a line. A Moon above the line casts no shadow on Earth.", summary: "Eclipse geometry" };
  }),
  num: diff => E.diaT("mn-num", diff, 2, () => {
    if (diff === 1) { const a = choice([45, 90, 135, 225, 270]), ans = r1(days(a));
      return { kind: "num", title: "🧮 Moon's age", prompt: `The Moon is <b>${a}°</b> round its orbit after new moon. A full cycle (360°) takes 29.5 days. How many days after new moon is it?`, visual: render(st(1, { a, reveal: true })), fields: [{ label: "Age", unit: "days", answer: ans, tol: 0.1 }], explain: `${a} ÷ 360 × 29.5 = ${fmt(ans)} days.`, summary: "Lunar month" }; }
    if (diff === 2) { const lat = choice([24, 40, 51, -34]), dd = choice([[23.4, "21 June"], [0, "21 March"], [-23.4, "21 December"]]), ans = r1(90 - Math.abs(lat - dd[0]));
      return { kind: "num", title: "🧮 Noon Sun height", prompt: `On <b>${dd[1]}</b> the Sun is overhead at ${Math.abs(dd[0])}° ${dd[0] < 0 ? "S" : "N"}. Find the noon Sun height at <b>${Math.abs(lat)}° ${lat < 0 ? "S" : "N"}</b>. Height = 90° − (difference in latitude).`, visual: render(st(2, { lat, reveal: true })), fields: [{ label: "Height", unit: "°", answer: ans, tol: 0.1 }], explain: `90 − |${lat} − (${dd[0]})| = ${fmt(ans)}°.`, summary: "Noon altitude" }; }
    const D2 = choice([356500, 384400, 406700]), ans = Math.round(3474 / D2 * 57.3 * 1000) / 1000;
    return { kind: "num", title: "🧮 Angular size", prompt: `The Moon (diameter 3474 km) is <b>${fmt(D2)} km</b> away. Its angular size ≈ diameter ÷ distance × 57.3°. Find it in degrees.`, visual: render(st(3, { a: 0, off: 0, reveal: true })), fields: [{ label: "Angle", unit: "°", answer: ans, tol: 0.003 }], explain: `3474 ÷ ${fmt(D2)} × 57.3 = ${ans}°. The Sun looks 0.53° wide, so ${ans > 0.53 ? "a total" : "an annular"} eclipse would happen.`, summary: "Total or annular" };
  }),
  mcq: diff => E.diaT("mn-mcq", diff, 2, () => { const q = choice([
      { ask: "Why do we always see the same face of the Moon?", ok: "It spins once on its axis in the same time it orbits Earth", bad: ["It does not spin at all", "The far side is always dark", "Earth's shadow hides the other side"], ex: "Tidal locking: rotation period = orbital period (27.3 days)." },
      { ask: "What causes the seasons?", ok: "The tilt of Earth's axis", bad: ["Earth's changing distance from the Sun", "The Moon's phases", "Sunspots"], ex: "Earth is actually closest to the Sun in early January." },
      { ask: "Why is summer hotter than winter?", ok: "The Sun is higher, so its energy is more concentrated, and days are longer", bad: ["Earth is closer to the Sun", "The Sun gives out more energy in summer", "There are fewer clouds"], ex: "Steep rays spread over less ground." },
      { ask: "Why isn't there a solar eclipse every new moon?", ok: "The Moon's orbit is tilted about 5° to Earth's", bad: ["The Moon is too small", "The Sun moves out of the way", "It is always cloudy"], ex: "Eclipses only happen near the nodes." },
      { ask: "Why does the Moon look red in a total lunar eclipse?", ok: "Earth's atmosphere bends red light into the shadow", bad: ["The Moon gets hot", "Mars reflects light onto it", "The Sun turns red"], ex: "Blue light is scattered away — like a sunset." },
      { ask: "Why is a solar eclipse seen only from a small area?", ok: "The Moon's dark shadow (umbra) on Earth is small", bad: ["The Sun is small", "Only some people look up", "The Moon moves too slowly"], ex: "The umbra is at most a few hundred km wide." }]);
    return { kind: "mcq", title: "📘 Sky ideas", prompt: "Think about positions and shadows.", visual: render(st(Math.min(3, diff), { a: 180, off: 0, reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Earth, Sun and Moon" }; })
};
const LEVELS = {
  1: { intro: "Move the Moon around Earth: half of it is always lit, but how much do we see?", pool: () => [S(1, 1, CH.full), S(2, 1, CH.fq), S(2, 1, CH.mid), S(3, 1, CH.wc), D.pick(1), D.num(1), D.mcq(1)] },
  2: { intro: "Seasons: change the date, the latitude and even Earth's tilt.", pool: () => [S(1, 1, CH.long), S(2, 1, CH.tilt0), S(3, 1, CH.over), S(3, 1, CH.polar), D.pick(2), D.num(2), D.mcq(2)] },
  3: { intro: "Eclipses: line up the Sun, Earth and Moon — and mind the Moon's tilted orbit.", pool: () => [S(1, 1, CH.tse), S(2, 1, CH.ann), S(3, 1, CH.none), S(3, 1, CH.tle), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Move the Moon around its orbit, change how close it is to a node and its distance. Press ▶ to look.",
  state: () => st(3), controls: () => ctls(3), render, run, runLabel: "▶ Look",
  goals: () => [{ txt: "See a full moon with no eclipse", test: (s, m) => m.f }, { txt: "Make a solar eclipse", test: (s, m) => m.s }, { txt: "Make a lunar eclipse", test: (s, m) => m.l }],
  track: (s, m, ran) => { if (!ran) return; const e2 = ecl(s); if (s.a === 180 && e2 === "none") m.f = 1; if (e2.indexOf("solar") >= 0) m.s = 1; if (e2.indexOf("lunar") >= 0) m.l = 1; },
  facts: () => "📘 The Sun is about <b>400 times</b> wider than the Moon but also about 400 times farther away — that's why they look almost the same size."
});
E.start({ labId: "moon", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🌙", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🌙", "🌞", "🌍", "✨"],
  exploreDemo: () => [{ set: { a: 180 }, run: true }, { set: { a: 0, off: 0 }, run: true }, { set: { a: 180 }, run: true }] });
})();
