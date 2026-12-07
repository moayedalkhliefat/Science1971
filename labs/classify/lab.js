"use strict";
// ===== Classification & Dichotomous Keys — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
// ---- Level 1: dichotomous key ----
const LEAF = [["fly", "🪰", "6 jointed legs, 1 pair of wings, 3 body parts"], ["ant", "🐜", "6 jointed legs, no wings, 3 body parts"], ["spider", "🕷️", "8 jointed legs, no wings, 2 body parts"], ["crab", "🦀", "10 jointed legs, hard shell-like exoskeleton"],
  ["snail", "🐌", "no legs, one coiled shell, soft body"], ["oyster", "🦪", "no legs, two hinged shells"], ["earthworm", "🪱", "no legs, no shell, body made of many rings (segments)"], ["octopus", "🐙", "no legs (8 soft arms), no shell, no segments"]];
const Q = { q1: "Does it have jointed legs?", q2y: "Does it have exactly 6 legs?", q2n: "Does it have a shell?", q3: ["Does it have wings?", "Does it have exactly 8 legs?", "Is the shell one coiled piece?", "Is the body made of segments?"] };
const QS = { q1: "jointed legs?", q2y: "6 legs?", q2n: "shell?", q3: ["wings?", "8 legs?", "coiled shell?", "segments?"] };
const leaf = s => (s.q1 === "yes" ? 0 : 4) + (s.q2 === "yes" ? 0 : 2) + (s.q3 === "yes" ? 0 : 1);
// ---- Level 2: domains and kingdoms ----
const WALL = { none: "none", pep: "peptidoglycan", cel: "cellulose", chi: "chitin", oth: "other (not peptidoglycan)" };
function kingdom(s) { if (s.nuc === "no") { if (s.chl || s.multi) return ["?", "impossible: prokaryotes have no chloroplasts and are single cells"]; if (s.wall === "cel" || s.wall === "chi") return ["?", "impossible: prokaryote walls are not cellulose or chitin"];
    return s.wall === "oth" ? ["Archaea", "Archaea"] : ["Bacteria", "Bacteria"]; }
  if (s.wall === "pep" || s.wall === "oth") return ["?", "impossible: only prokaryotes have these walls"];
  if (s.wall === "chi" && !s.chl) return ["Eukarya", "Fungi"]; if (s.wall === "cel" && s.chl && s.multi) return ["Eukarya", "Plantae"]; if (s.wall === "none" && !s.chl && s.multi) return ["Eukarya", "Animalia"]; if (!s.multi) return ["Eukarya", "Protoctista"]; return ["?", "no kingdom has this combination"]; }
const EXK = { Bacteria: "E. coli, Salmonella, Lactobacillus", Archaea: "methanogens, salt-loving Halobacterium", Fungi: "mushrooms, moulds, yeast", Plantae: "mosses, ferns, date palms", Animalia: "corals, insects, camels", Protoctista: "Amoeba, Paramecium, Chlamydomonas" };
// ---- Level 3: cladogram ----
const CL = [["lancelet", ""], ["lamprey", ""], ["shark", "🦈"], ["frog", "🐸"], ["mammal", "🐬"], ["lizard", "🦎"], ["bird", "🐧"]];
function icon(n, x, y, k) { k = k || 1; if (n === "lancelet") return `<path d="M${x - 20 * k},${y - 8 * k} q${20 * k},${-9 * k} ${40 * k},0 q${-20 * k},${9 * k} ${-40 * k},0z" fill="#cfd8dc" stroke="#78909c" stroke-width="1.5"/>`;
  if (n === "lamprey") return `<path d="M${x - 22 * k},${y - 8 * k} q${11 * k},${-8 * k} ${22 * k},0 t${22 * k},0" fill="none" stroke="#6d4c41" stroke-width="${7 * k}" stroke-linecap="round"/><circle cx="${x - 24 * k}" cy="${y - 8 * k}" r="${4 * k}" fill="#ef9a9a" stroke="#6d4c41"/>`;
  return `<text x="${x}" y="${y}" font-size="${26 * k}" text-anchor="middle">${CL.find(c => c[0] === n)[1]}</text>`; }
function place(s) { if (!s.vert && (s.jaws || s.limbs || s.amnio || s.hair || s.feath)) return [-1, "impossible: these traits evolved inside the vertebrates"]; if (!s.jaws && (s.limbs || s.amnio || s.hair || s.feath)) return [-1, "impossible: limbs evolved after jaws"];
  if (!s.limbs && (s.amnio || s.hair || s.feath)) return [-1, "impossible: amniotes evolved from four-limbed ancestors"]; if (!s.amnio && (s.hair || s.feath)) return [-1, "impossible: hair and feathers evolved inside the amniotes"]; if (s.hair && s.feath) return [-1, "impossible: no animal has both hair and feathers"];
  if (!s.vert) return [0]; if (!s.jaws) return [1]; if (!s.limbs) return [2]; if (!s.amnio) return [3]; if (s.hair) return [4]; if (s.feath) return [6]; return [5]; }
function keyView(s, show) { const sp = LEAF[s.spec]; let g = "";
  const L = leaf(s), q2i = s.q1 === "yes" ? 0 : 1, q3i = q2i * 2 + (s.q2 === "yes" ? 0 : 1);
  const N1 = [285, 62], N2 = [[155, 130], [415, 130]], N3 = [[90, 198], [220, 198], [350, 198], [480, 198]], LX = [60, 120, 190, 250, 320, 380, 450, 510];
  const edge = (a, b, on, lab) => `<line x1="${a[0]}" y1="${a[1] + 12}" x2="${b[0]}" y2="${b[1] - 12}" stroke="${on ? "#e65100" : "#cfd8dc"}" stroke-width="${on ? 4 : 2}"/>` + T((a[0] + b[0]) / 2 + (b[0] < a[0] ? -12 : 12), (a[1] + b[1]) / 2 + 4, lab, { s: 9, c: on ? "#e65100" : "#90a4ae" });
  N2.forEach((n, i) => g += edge(N1, n, i === q2i, i ? "no" : "yes"));
  N3.forEach((n, i) => g += edge(N2[i >> 1], n, (i >> 1) === q2i && i === q3i, i % 2 ? "no" : "yes"));
  LX.forEach((x, i) => g += edge(N3[i >> 1], [x, 262], (i >> 1) === q3i && i === L, i % 2 ? "no" : "yes"));
  const node = (n, t) => `<rect x="${n[0] - 52}" y="${n[1] - 12}" width="104" height="24" rx="12" fill="#e3f2fd" stroke="#1e88e5"/>` + T(n[0], n[1] + 4, t, { s: 10.5, c: "#0d47a1" });
  g += node(N1, QS.q1) + node(N2[0], QS.q2y) + node(N2[1], QS.q2n) + N3.map((n, i) => node(n, QS.q3[i])).join("");
  LX.forEach((x, i) => { const on = show && i === L; g += `<rect x="${x - 29}" y="250" width="58" height="56" rx="10" fill="${on ? (L === s.spec ? "#c8e6c9" : "#ffcdd2") : "#fafafa"}" stroke="${on ? "#37474f" : "#cfd8dc"}"/><text x="${x}" y="280" font-size="22" text-anchor="middle">${LEAF[i][1]}</text>` + T(x, 298, LEAF[i][0], { s: 9, c: "#37474f" }); });
  g += `<rect x="40" y="322" width="490" height="96" rx="12" fill="#fff8e1" stroke="#ffcc80"/>` + T(56, 344, "SPECIMEN", { s: 11, c: "#e65100", a: "start" }) + `<text x="100" y="398" font-size="46" text-anchor="middle">${show ? sp[1] : "❓"}</text>` + T(160, 374, sp[2], { s: 12, c: "#37474f", a: "start" });
  if (!show) g += T(160, 400, "(picture hidden until you use the key)", { s: 10, c: "#90a4ae", a: "start" });
  return g; }
function cellView(s, show) { const n = s.multi ? 3 : 1, k = kingdom(s); let g = T(285, 50, (s.multi ? "many cells" : "one cell") + " · " + (s.nuc === "yes" ? "with a nucleus (eukaryote)" : "no nucleus (prokaryote)"), { s: 13, c: "#37474f" });
  const wc = { none: null, pep: "#8d6e63", cel: "#43a047", chi: "#ff8f00", oth: "#7e57c2" }[s.wall];
  for (let i = 0; i < n; i++) { const cx = n === 1 ? 285 : 150 + i * 135, cy = 200, w = s.nuc === "yes" ? 110 : 70, h = s.nuc === "yes" ? 80 : 40;
    if (wc) g += `<rect x="${cx - w / 2 - 7}" y="${cy - h / 2 - 7}" width="${w + 14}" height="${h + 14}" rx="${s.nuc === "yes" ? 14 : 28}" fill="none" stroke="${wc}" stroke-width="6"/>`;
    g += `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${s.nuc === "yes" ? 10 : 24}" fill="#e1f5fe" stroke="#0288d1" stroke-width="2"/>`;
    g += s.nuc === "yes" ? `<circle cx="${cx - 18}" cy="${cy}" r="18" fill="#ce93d8" stroke="#6a1b9a" stroke-width="2"/>` : `<path d="M${cx - 18},${cy} q10,-14 20,0 t20,0" fill="none" stroke="#6a1b9a" stroke-width="2"/><circle cx="${cx + 22}" cy="${cy - 8}" r="4" fill="none" stroke="#6a1b9a"/>`;
    if (s.chl) for (let j = 0; j < 3; j++) g += `<ellipse cx="${cx + 14 + (j % 2) * 18}" cy="${cy - 22 + j * 20}" rx="9" ry="5" fill="#66bb6a" stroke="#2e7d32"/>`; }
  let y = 320; [["cell wall: " + WALL[s.wall], wc || "#90a4ae"], [s.chl ? "chloroplasts: yes" : "chloroplasts: no", s.chl ? "#2e7d32" : "#90a4ae"], [s.nuc === "yes" ? "nucleus: yes (DNA inside a membrane)" : "nucleus: no (loop of DNA + plasmid)", "#6a1b9a"]].forEach(([t, c]) => { g += T(285, y, t, { s: 12, c }); y += 22; });
  if (show) g += T(285, 400, k[0] === "?" ? "✘ " + k[1] : "→ domain " + k[0] + (k[0] === "Eukarya" ? ", kingdom " + k[1] : ""), { s: 14, c: k[0] === "?" ? "#c62828" : "#2e7d32" });
  return g; }
function cladeView(s, show) { const p = place(s)[0]; let g = T(285, 46, "cladogram of chordates", { s: 12, c: "#37474f" });
  const X = [70, 135, 200, 265, 340, 420, 500], top = 80, trunk = i => [70 + i * 62, 380 - i * 44];
  g += `<line x1="${trunk(0)[0]}" y1="${trunk(0)[1]}" x2="${trunk(5)[0]}" y2="${trunk(5)[1]}" stroke="#78909c" stroke-width="3"/>`;
  const join = [0, 1, 2, 3, 4, 5, 5]; CL.forEach((c, i) => { const j = trunk(join[i]); const on = show && p === i; g += `<line x1="${j[0]}" y1="${j[1]}" x2="${X[i]}" y2="${top + 30}" stroke="${on ? "#e65100" : "#90a4ae"}" stroke-width="${on ? 5 : 2.5}"/>` + icon(c[0], X[i], top + 4) + T(X[i], top + 24, c[0], { s: 10, c: on ? "#e65100" : "#37474f" }); });
  [["backbone", 0.5], ["jaws", 1.5], ["four limbs", 2.5], ["amniotic egg", 3.5]].forEach(([t, f]) => { const a = trunk(f); g += `<line x1="${a[0] - 7}" y1="${a[1] - 7}" x2="${a[0] + 7}" y2="${a[1] + 7}" stroke="#c62828" stroke-width="3"/>` + T(a[0] + 12, a[1] + 16, t, { s: 10, c: "#c62828", a: "start" }); });
  const hm = trunk(4), hb = [(hm[0] + X[4]) / 2, (hm[1] + top + 30) / 2]; g += T(hb[0] + 8, hb[1] + 14, "hair", { s: 10, c: "#c62828", a: "start" });
  const fb = trunk(5), fx = [(fb[0] + X[6]) / 2, (fb[1] + top + 30) / 2]; g += T(fx[0] + 8, fx[1] + 4, "feathers", { s: 10, c: "#c62828", a: "start" });
  if (show) { const pl = place(s); g += T(285, 418, pl[0] < 0 ? "✘ " + pl[1] : "→ your animal joins the " + CL[pl[0]][0] + " branch", { s: 13, c: pl[0] < 0 ? "#c62828" : "#2e7d32" }); }
  return g; }
function render(s) {
  const show = s.reveal, lv = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`;
  g += lv >= 3 ? cladeView(s, show) : lv === 2 ? cellView(s, show) : keyView(s, show);
  if (!show && lv > 1) g += T(285, 418, "press ▶ to classify", { s: 13, c: "#90a4ae" });
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, lv === 1 ? "YOUR ROUTE THROUGH THE KEY" : "RESULT", { s: 12, c: "#37474f" })}`;
  let y = 60; const Ln = (t, o) => { g += T(o.a === "start" ? 16 : 137, y, t, o); y += o.gap || 22; };
  if (lv === 1) { const q2t = s.q1 === "yes" ? Q.q2y : Q.q2n, q3t = Q.q3[(s.q1 === "yes" ? 0 : 2) + (s.q2 === "yes" ? 0 : 1)];
    [["1. " + Q.q1, s.q1], ["2. " + q2t, s.q2], ["3. " + q3t, s.q3]].forEach(([q, a]) => { Ln(q, { s: 11, c: "#37474f", a: "start", gap: 16 }); Ln("→ " + a, { s: 12, c: "#e65100", a: "start", gap: 24 }); });
    if (show) { const L = leaf(s); Ln("the key says: " + LEAF[L][0], { s: 14, c: "#1565c0" }); Ln(L === s.spec ? "✔ correct identification" : "✘ that is not the specimen", { s: 13, c: L === s.spec ? "#2e7d32" : "#c62828" }); } }
  else if (show && lv === 2) { const k = kingdom(s); if (k[0] === "?") Ln("not a real organism", { s: 16, c: "#c62828" }); else { Ln("domain: " + k[0], { s: 16, c: "#1565c0" }); if (k[0] === "Eukarya") Ln("kingdom: " + k[1], { s: 16, c: "#2e7d32" }); Ln("e.g. " + EXK[k[1]], { s: 10.5, c: "#546e7a" }); } }
  else if (show && lv >= 3) { const pl = place(s); if (pl[0] < 0) Ln("not possible on this tree", { s: 15, c: "#c62828" }); else { Ln("closest relative group:", { s: 12, c: "#37474f" }); Ln(CL[pl[0]][0], { s: 18, c: "#2e7d32" }); } }
  else if (lv > 1) Ln("?", { s: 28, c: "#90a4ae" });
  g += lv === 1 ? T(137, 330, "each question has two answers;", { s: 11, c: "#546e7a" }) + T(137, 348, "use features you can see,", { s: 11, c: "#546e7a" }) + T(137, 366, "not colour or size", { s: 11, c: "#546e7a" })
    : lv === 2 ? T(137, 320, "3 domains: Bacteria, Archaea, Eukarya", { s: 10.5, c: "#37474f" }) + T(137, 338, "Domain → Kingdom → Phylum → Class", { s: 10.5, c: "#546e7a" }) + T(137, 354, "→ Order → Family → Genus → Species", { s: 10.5, c: "#546e7a" }) + T(137, 380, "Homo sapiens = Genus + species", { s: 11, c: "#6a1b9a" })
    : T(137, 320, "red marks = new (derived) traits", { s: 10.5, c: "#37474f" }) + T(137, 338, "groups that share more derived", { s: 10.5, c: "#546e7a" }) + T(137, 354, "traits share a more recent ancestor", { s: 10.5, c: "#546e7a" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const YN = [{ v: "yes", label: "yes" }, { v: "no", label: "no" }];
const ctls = (lv, lock) => { const Lk = k => lock && lock.includes(k) ? () => true : null; return lv === 1 ? [
  { id: "q1", type: "choice", label: "Answer to question 1", options: YN, lock: Lk("q1") }, { id: "q2", type: "choice", label: "Answer to question 2", options: YN, lock: Lk("q2") }, { id: "q3", type: "choice", label: "Answer to question 3", options: YN, lock: Lk("q3") }] : lv === 2 ? [
  { id: "nuc", type: "choice", label: "Nucleus", options: YN, lock: Lk("nuc") },
  { id: "wall", type: "select", label: "Cell wall", options: Object.keys(WALL).map(v => ({ v, label: WALL[v] })), lock: Lk("wall") },
  { id: "chl", type: "toggle", label: "Chloroplasts", lock: Lk("chl") }, { id: "multi", type: "toggle", label: "Many cells (multicellular)", lock: Lk("multi") }] : [
  { id: "vert", type: "toggle", label: "Backbone", lock: Lk("vert") }, { id: "jaws", type: "toggle", label: "Jaws", lock: Lk("jaws") }, { id: "limbs", type: "toggle", label: "Four limbs", lock: Lk("limbs") },
  { id: "amnio", type: "toggle", label: "Amniotic egg", lock: Lk("amnio") }, { id: "hair", type: "toggle", label: "Hair, milk", lock: Lk("hair") }, { id: "feath", type: "toggle", label: "Feathers", lock: Lk("feath") }]; };
const st = (lv, o) => Object.assign({ lv, spec: 0, q1: "yes", q2: "yes", q3: "yes", nuc: "yes", wall: "cel", chl: true, multi: true, vert: false, jaws: false, limbs: false, amnio: false, hair: false, feath: false }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 800); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🔑 Classification challenge", prompt: lv === 1 ? "Read the specimen, answer the key's questions, then press <b>▶ Run & check</b>." : "Choose the features, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Key: answer each question about the specimen; the next question depends on your answer. Domains: no nucleus = Bacteria (peptidoglycan wall) or Archaea (other wall); nucleus = Eukarya. Fungi: chitin walls, no chloroplasts. Cladograms: each red mark is a new trait shared by every group above it." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("cl-sim", diff, uses, mk);
const keyQ = (i, sol, wrong) => () => simQ(1, `Use the key to identify the specimen: <b>${LEAF[i][2]}</b>.`, st(1, { spec: i, q1: sol.q1 === "yes" ? "no" : "yes" }), s => ok(leaf(s) === i, `It is a${"aeiou".includes(LEAF[i][0][0]) ? "n" : ""} ${LEAF[i][0]} ${LEAF[i][1]}.`, `The key led to ${LEAF[leaf(s)][0]} — check each answer against the specimen.`), sol, { wrong });
const kQ = (goal, s0, want, sol, wrong, msg) => () => simQ(2, goal, st(2, s0), s => { const k = kingdom(s); return ok(k[1] === want, msg, k[0] === "?" ? k[1] + "." : `That is ${k[0] === "Eukarya" ? "kingdom " + k[1] : "domain " + k[0]}.`); }, sol, { wrong });
const ALLT = { vert: true, jaws: true, limbs: true, amnio: true };
const cQ = (goal, want, sol, wrong, msg) => () => simQ(3, goal, st(3), s => { const p = place(s); return ok(p[0] === want, msg, p[0] < 0 ? p[1] + "." : `That puts it on the ${CL[p[0]][0]} branch.`); }, sol, { wrong });
const CH = {
  spider: keyQ(2, { q1: "yes", q2: "no", q3: "yes" }, { q3: "no" }), oyster: keyQ(5, { q1: "no", q2: "yes", q3: "no" }, { q3: "yes" }),
  ant: keyQ(1, { q1: "yes", q2: "yes", q3: "no" }, { q3: "yes" }), worm: keyQ(6, { q1: "no", q2: "no", q3: "yes" }, { q3: "no" }),
  fungus: kQ("Give the cells the features of a <b>mushroom</b> (kingdom Fungi).", { nuc: "yes", wall: "cel", chl: true, multi: true }, "Fungi", { nuc: "yes", wall: "chi", chl: false, multi: true }, { wall: "cel" }, "Chitin walls and no chloroplasts — fungi feed by absorbing food (saprotrophs)."),
  bact: kQ("Give the cell the features of <b>E. coli</b>, a bacterium.", { nuc: "yes", wall: "cel", chl: false, multi: false }, "Bacteria", { nuc: "no", wall: "pep", chl: false, multi: false }, { nuc: "yes" }, "No nucleus, peptidoglycan wall: domain Bacteria."),
  amoeba: kQ("Give the cell the features of an <b>Amoeba</b>.", { nuc: "no", wall: "pep", chl: false, multi: false }, "Protoctista", { nuc: "yes", wall: "none", chl: false, multi: false }, { multi: true }, "A single eukaryotic cell with no wall: kingdom Protoctista."),
  arch: kQ("Make a microbe from a boiling hot spring: domain <b>Archaea</b>.", { nuc: "yes", wall: "cel", chl: true, multi: true }, "Archaea", { nuc: "no", wall: "oth", chl: false, multi: false }, { wall: "pep" }, "Archaea look like bacteria but have different walls, membranes and genes — a separate domain."),
  frog: cQ("Place a <b>frog</b> on the cladogram (set every trait it has).", 3, Object.assign({}, { vert: true, jaws: true, limbs: true }), { amnio: true }, "Frogs lay eggs in water — no amniotic egg — so they branch before the amniotes."),
  shark: cQ("Place a <b>shark</b> on the cladogram.", 2, { vert: true, jaws: true }, { limbs: true }, "Sharks have a backbone and jaws but fins, not four limbs."),
  bird: cQ("Place a <b>penguin</b> on the cladogram — it cannot fly!", 6, Object.assign({}, ALLT, { feath: true }), { feath: false }, "Feathers, not flight, make it a bird. Its wings are modified limbs."),
  dolphin: cQ("Place a <b>dolphin</b> on the cladogram.", 4, Object.assign({}, ALLT, { hair: true }), { hair: false }, "Flippers are modified limbs; it has hair at birth and makes milk — a mammal, not a fish.")
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const ecard = (x, ic, t) => `<text x="${x + 98}" y="140" font-size="56" text-anchor="middle">${ic}</text>` + T(x + 98, 205, t, { s: 14, c: "#37474f" });
const KING = [["🍄", "mushroom", 1], ["🍞", "yeast (bread)", 1], ["🧀", "blue cheese mould", 1], ["🌿", "fern", 0], ["🦠", "bacterium", 0], ["🪸", "coral", 0], ["🌴", "date palm", 0]];
const RANK = [["tiger", "Panthera tigris", 7], ["house cat", "Felis catus", 6], ["wolf", "Canis lupus", 5], ["human", "Homo sapiens", 4], ["frog", "Rana temporaria", 3], ["honeybee", "Apis mellifera", 2], ["mushroom", "Agaricus bisporus", 1]];
const D = {
  pick: diff => E.diaT("cl-pick", diff, 2, () => {
    if (diff === 1) { const idx = E.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4), ans = choice(idx), a1 = ans < 4 ? "yes" : "no", a2 = ans % 4 < 2 ? "yes" : "no", a3 = ans % 2 ? "no" : "yes";
      const q2 = a1 === "yes" ? Q.q2y : Q.q2n, q3 = Q.q3[(a1 === "yes" ? 0 : 2) + (a2 === "yes" ? 0 : 1)];
      return { kind: "pick", title: "👆 Follow the key", prompt: `${Q.q1} <b>${a1}</b> → ${q2} <b>${a2}</b> → ${q3} <b>${a3}</b>. Click the organism.`, answer: ["k" + idx.indexOf(ans)], names: Object.fromEntries(idx.map((j, i) => ["k" + i, LEAF[j][0]])),
        visual: s2 => svgW(idx.map((j, i) => card(15 + i * 212, ecard(15 + i * 212, LEAF[j][1], LEAF[j][0]), "k" + i, s2)).join("")), explain: `${LEAF[ans][0]}: ${LEAF[ans][2]}.`, summary: "Using a key" }; }
    if (diff === 2) { let ks; for (let t = 0; t < 60; t++) { ks = E.shuffle(KING).slice(0, 4); const n = ks.filter(k => k[2]).length; if (n >= 1 && n <= 3) break; }
      return { kind: "pick", many: true, title: "👆 Kingdom Fungi", prompt: "Click <b>every</b> organism in the kingdom <b>Fungi</b>.", answer: ks.map((k, i) => k[2] ? "k" + i : null).filter(Boolean), names: Object.fromEntries(ks.map((k, i) => ["k" + i, k[1]])),
        visual: s2 => svgW(ks.map((k, i) => card(15 + i * 212, ecard(15 + i * 212, k[0], k[1]), "k" + i, s2)).join("")), explain: "Fungi: eukaryotes with chitin walls that absorb their food — mushrooms, moulds and yeasts. Coral is an animal; ferns and palms are plants.", summary: "Kingdoms" }; }
    const ask = choice([["bird", ["lizard", "frog", "shark", "lamprey"], "lizard"], ["mammal", ["lizard", "frog", "shark", "lamprey"], "lizard"], ["frog", ["mammal", "shark", "lamprey", "lancelet"], "mammal"], ["shark", ["frog", "lamprey", "lancelet"], "frog"]]), opts = E.shuffle(ask[1].slice(0, 4));

    return { kind: "pick", title: "👆 Closest relative", prompt: `Using the cladogram of chordates, click the group <b>most closely related</b> to the <b>${ask[0]}</b>.`, answer: ["k" + opts.indexOf(ask[2])], names: Object.fromEntries(opts.map((o, i) => ["k" + i, o])),
      visual: s2 => svgW(opts.map((o, i) => card(15 + i * 212, icon(o, 15 + i * 212 + 98, 135, 2) + T(15 + i * 212 + 98, 205, o, { s: 14, c: "#37474f" }), "k" + i, s2)).join("")), explain: `The ${ask[2]} shares the most recent common ancestor with the ${ask[0]} (the branch point nearest the top).`, summary: "Reading cladograms" };
  }),
  num: diff => E.diaT("cl-num", diff, 2, () => {
    if (diff === 1) { const n = choice([5, 8, 12, 20]);
      return { kind: "num", title: "🧮 Size of a key", prompt: `A dichotomous key separates <b>${n}</b> organisms. Each question splits one group into two. How many questions (couplets) does it need?`, visual: render(st(1)), fields: [{ label: "Questions", unit: "", answer: n - 1, tol: 0 }], explain: `Every question adds one more end point, so ${n} organisms need ${n} − 1 = ${n - 1} questions.`, summary: "n − 1 couplets" }; }
    if (diff === 2) { const r = choice(RANK);
      return { kind: "num", title: "🧮 Shared ranks", prompt: `The lion is <i>Panthera leo</i>. The ${r[0]} is <i>${r[1]}</i>. How many of the 7 ranks Domain, Kingdom, Phylum, Class, Order, Family, Genus do they share?`, visual: render(st(2, { nuc: "yes", wall: "none", chl: false, multi: true, reveal: true })), fields: [{ label: "Shared ranks", unit: "", answer: r[2], tol: 0 }], explain: ["", "only the domain (Eukarya)", "domain and kingdom (Animalia)", "down to phylum (Chordata)", "down to class (Mammalia)", "down to order (Carnivora)", "down to family (Felidae)", "down to genus (Panthera)"][r[2]] + ".", summary: "Taxonomic hierarchy" }; }
    const k = choice([3, 4, 5, 6]);
    return { kind: "num", title: "🧮 Levels of a key", prompt: `In a perfectly balanced key, every organism is reached after exactly <b>${k}</b> questions. How many organisms can it identify?`, visual: render(st(1)), fields: [{ label: "Organisms", unit: "", answer: Math.pow(2, k), tol: 0 }], explain: `Each level doubles the end points: 2^${k} = ${Math.pow(2, k)}.`, summary: "2ⁿ end points" };
  }),
  mcq: diff => E.diaT("cl-mcq", diff, 2, () => { const q = choice([
      { ask: "How should a binomial name be written?", ok: "Genus with a capital letter, species in lower case, in italics", bad: ["Both words in capitals", "Species first, then genus", "Common name, then genus"], ex: "e.g. Homo sapiens, Camelus dromedarius." },
      { ask: "Why did Carl Woese propose three domains in 1990?", ok: "Genetic (rRNA) evidence showed Archaea are very different from Bacteria", bad: ["Archaea have nuclei", "Fungi were found to photosynthesise", "Viruses were discovered"], ex: "Molecular data changed the tree of life." },
      { ask: "Why are viruses not placed in any kingdom?", ok: "They are not made of cells and cannot reproduce on their own", bad: ["They are too large", "They all have chlorophyll", "They have a nucleus"], ex: "They only reproduce inside host cells." },
      { ask: "Two organisms belong to the same species if…", ok: "they can interbreed to produce fertile offspring", bad: ["they look the same", "they live in the same place", "they have the same number of legs"], ex: "A horse × donkey mule is infertile." },
      { ask: "Why do scientists now use DNA to classify organisms?", ok: "It shows true relationships, even when appearance is misleading", bad: ["It is cheaper than looking", "DNA never changes", "All animals have the same DNA"], ex: "e.g. whales are closest to hippos." },
      { ask: "Why are a bat's wing and a bird's wing not evidence of close relationship?", ok: "Flight wings evolved separately — they are analogous for flying", bad: ["Bats are birds", "Birds have hair", "They have no bones"], ex: "Both are modified forelimbs, but wings evolved independently." }]);
    return { kind: "mcq", title: "📘 Classification ideas", prompt: "Think about names, evidence and relationships.", visual: render(st(Math.min(3, diff), diff >= 3 ? Object.assign({ reveal: true }, ALLT, { hair: true }) : { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Classification" }; })
};
const LEVELS = {
  1: { intro: "Identify invertebrates with a dichotomous key: answer each question about the specimen.", pool: () => [S(1, 1, CH.spider), S(2, 1, CH.oyster), S(2, 1, CH.ant), S(3, 1, CH.worm), D.pick(1), D.num(1), D.mcq(1)] },
  2: { intro: "Three domains and the kingdoms: classify organisms by their cells.", pool: () => [S(1, 1, CH.bact), S(2, 1, CH.fungus), S(3, 1, CH.amoeba), S(3, 1, CH.arch), D.pick(2), D.num(2), D.mcq(2)] },
  3: { intro: "Cladograms: place animals by the new (derived) traits they share.", pool: () => [S(1, 1, CH.shark), S(2, 1, CH.frog), S(3, 1, CH.bird), S(3, 1, CH.dolphin), D.pick(3), D.num(3), D.mcq(3)] }
};
const explore = E.exploreSim({
  intro: "Build a cell: choose the nucleus, cell wall, chloroplasts and number of cells. Press ▶ to classify it.",
  state: () => st(2), controls: () => ctls(2), render, run, runLabel: "▶ Classify",
  goals: () => [{ txt: "Make a fungus", test: (s, m) => m.f }, { txt: "Make a prokaryote", test: (s, m) => m.p }, { txt: "Make an animal", test: (s, m) => m.a }],
  track: (s, m, ran) => { if (!ran) return; const k = kingdom(s); if (k[1] === "Fungi") m.f = 1; if (k[0] === "Bacteria" || k[0] === "Archaea") m.p = 1; if (k[1] === "Animalia") m.a = 1; },
  facts: () => "📘 Carl <b>Linnaeus</b> introduced two-part (binomial) names in 1753 — and in 1758 named our own species <i>Homo sapiens</i>, 'wise human'."
});
E.start({ labId: "classify", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🔑", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🔑", "🐸", "🍄", "✨"],
  exploreDemo: () => [{ set: { wall: "chi", chl: false }, run: true }, { set: { nuc: "no", wall: "pep", multi: false }, run: true }, { set: { nuc: "yes", wall: "none", multi: true }, run: true }] });
})();
