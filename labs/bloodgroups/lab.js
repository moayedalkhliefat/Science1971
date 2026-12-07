"use strict";
// ===== Blood Groups & Transfusion — Science Lab 1971 =====
(function () {
const E = LabEngine, fmt = E.fmt, choice = E.choice, T = E.svgText;
const TYPES = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];
const ag = t => ({ A: /^A/.test(t) || /^AB/.test(t), B: /B/.test(t), D: /\+$/.test(t) });
const abo = t => t.replace(/[+−]/, "");
const abs = t => { const a = ag(t); return [!a.A ? "anti-A" : null, !a.B ? "anti-B" : null].filter(Boolean); };
const safe = (donor, rec) => { const d = ag(donor), r = ag(rec); return (!d.A || r.A) && (!d.B || r.B) && (!d.D || r.D); };
const GENO = { "IAIA": ["IA", "IA"], "IAi": ["IA", "i"], "IBIB": ["IB", "IB"], "IBi": ["IB", "i"], "IAIB": ["IA", "IB"], "ii": ["i", "i"] };
const GLAB = { IAIA: "IᴬIᴬ", IAi: "Iᴬi", IBIB: "IᴮIᴮ", IBi: "Iᴮi", IAIB: "IᴬIᴮ", ii: "ii" }, ALAB = { IA: "Iᴬ", IB: "Iᴮ", i: "i" };
const pheno = (a, b) => { const s = [a, b]; return s.includes("IA") && s.includes("IB") ? "AB" : s.includes("IA") ? "A" : s.includes("IB") ? "B" : "O"; };
const gPheno = g => pheno(...GENO[g]);
const cross = (f, m) => { const out = { A: 0, B: 0, AB: 0, O: 0 }; GENO[f].forEach(a => GENO[m].forEach(b => out[pheno(a, b)] += 25)); return out; };
const COL = { A: "#e53935", B: "#1e88e5", AB: "#8e24aa", O: "#43a047" };
function well(x, y, clump, lab) {
  let g = `<circle cx="${x}" cy="${y}" r="46" fill="#fff" stroke="#b0bec5" stroke-width="3"/>`;
  if (clump) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 8 + (i * 13) % 26; g += `<circle cx="${x + Math.cos(a) * r}" cy="${y + Math.sin(a) * r}" r="${5 + (i % 3) * 2}" fill="#b71c1c"/>`; }
  else g += `<circle cx="${x}" cy="${y}" r="38" fill="#e57373" opacity=".85"/>`;
  return g + T(x, y + 66, lab, { s: 13, c: "#37474f" }) + T(x, y + 84, clump ? "clumps ✔" : "smooth", { s: 11, c: clump ? "#b71c1c" : "#78909c" });
}
function cell(x, y, t, sc) { sc = sc || 1; const a = ag(t);
  let g = `<g transform="translate(${x},${y}) scale(${sc})"><circle r="34" fill="#ef5350"/><circle r="16" fill="#e53935"/>`;
  [[0, -34], [30, -16], [30, 16], [0, 34], [-30, 16], [-30, -16]].forEach((p, i) => { const k = ["A", "B", "D", "A", "B", "D"][i]; if (a[k]) g += `<rect x="${p[0] - 6}" y="${p[1] - 6}" width="12" height="12" rx="${k === "D" ? 6 : 2}" transform="rotate(45 ${p[0]} ${p[1]})" fill="${k === "A" ? "#ffeb3b" : k === "B" ? "#64b5f6" : "#a5d6a7"}" stroke="#37474f"/>`; });
  return g + "</g>"; }
function render(s) {
  const show = s.reveal, L = s.lv;
  let g = `<rect width="860" height="450" fill="#f2f5f7"/><rect x="20" y="20" width="530" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>`, side = "";
  if (L === 1) { const a = ag(s.sample);
    g += T(285, 52, "Blood-typing card: one drop of the sample in each well", { s: 13, c: "#37474f" }) + cell(285, 120, s.sample, 1.1);
    g += show ? well(130, 270, a.A, "anti-A serum") + well(285, 270, a.B, "anti-B serum") + well(440, 270, a.D, "anti-D (Rh) serum") : T(285, 300, "press ▶ to add the sample to the three sera", { s: 13, c: "#90a4ae" });
    side = show ? T(137, 70, "blood group " + s.sample, { s: 20, c: "#c62828" }) + T(137, 100, "antigens on red cells: " + (["A", "B", "D"].filter(k => a[k]).join(", ") || "none"), { s: 12, c: "#37474f" }) + T(137, 122, "antibodies in plasma: " + (abs(s.sample).join(", ") || "none"), { s: 12, c: "#37474f" }) : "";
    side += T(137, 230, "Clumping (agglutination) = the", { s: 11, c: "#546e7a" }) + T(137, 246, "antibody found its antigen", { s: 11, c: "#546e7a" });
  } else if (L === 2) { const ok2 = safe(s.donor, s.rec);
    g += `<rect x="70" y="90" width="110" height="150" rx="22" fill="#ffcdd2" stroke="#c62828" stroke-width="3"/><rect x="82" y="120" width="86" height="110" rx="14" fill="#e53935"/>${T(125, 182, s.donor, { s: 24, c: "#fff" })}${T(125, 268, "donor red cells", { s: 12, c: "#c62828" })}`;
    g += `<path d="M180,165 C240,165 250,200 300,200" fill="none" stroke="#c62828" stroke-width="5"/>`;
    g += `<circle cx="400" cy="170" r="70" fill="#fff3e0" stroke="#8d6e63" stroke-width="3"/>${T(400, 268, "recipient " + s.rec + " (plasma: " + (abs(s.rec).join(", ") || "no anti-A/B") + ")", { s: 12, c: "#5d4037" })}`;
    if (show) { if (ok2) g += `<circle cx="400" cy="170" r="52" fill="#e57373" opacity=".85"/>` + T(400, 176, "mixes safely", { s: 13, c: "#fff" }); else { for (let i = 0; i < 10; i++) { const a = i * 2.2, r = 12 + (i * 11) % 34; g += `<circle cx="${400 + Math.cos(a) * r}" cy="${170 + Math.sin(a) * r}" r="${6 + (i % 3) * 2}" fill="#b71c1c"/>`; } g += T(400, 330, "⚠️ AGGLUTINATION — the red cells clump!", { s: 14, c: "#b71c1c" }); } }
    else g += T(400, 330, "press ▶ to transfuse", { s: 13, c: "#90a4ae" });
    side = show ? T(137, 72, ok2 ? "✔ SAFE transfusion" : "✘ DANGEROUS", { s: 18, c: ok2 ? "#2e7d32" : "#c62828" }) + T(137, 100, "donor antigens: " + (["A", "B", "D"].filter(k => ag(s.donor)[k]).join(", ") || "none"), { s: 12, c: "#37474f" }) + T(137, 122, "recipient's own antigens: " + (["A", "B", "D"].filter(k => ag(s.rec)[k]).join(", ") || "none"), { s: 12, c: "#37474f" }) : "";
    side += T(137, 230, "Safe if every antigen on the donor's", { s: 11, c: "#546e7a" }) + T(137, 246, "cells is also on the recipient's own", { s: 11, c: "#546e7a" });
  } else { const c = cross(s.f, s.m), fa = GENO[s.f], ma = GENO[s.m];
    g += T(285, 50, `Father ${GLAB[s.f]} (group ${gPheno(s.f)})  ×  Mother ${GLAB[s.m]} (group ${gPheno(s.m)})`, { s: 14, c: "#37474f" });
    const x0 = 170, y0 = 100, w = 120;
    g += `<rect x="${x0}" y="${y0}" width="${w * 2}" height="${w * 2}" fill="#fff" stroke="#90a4ae" stroke-width="2"/><line x1="${x0 + w}" y1="${y0}" x2="${x0 + w}" y2="${y0 + w * 2}" stroke="#90a4ae" stroke-width="2"/><line x1="${x0}" y1="${y0 + w}" x2="${x0 + w * 2}" y2="${y0 + w}" stroke="#90a4ae" stroke-width="2"/>`;
    fa.forEach((a, i) => g += T(x0 - 26, y0 + w / 2 + i * w + 6, ALAB[a], { s: 18, c: "#1565c0" })); ma.forEach((b, j) => g += T(x0 + w / 2 + j * w, y0 - 12, ALAB[b], { s: 18, c: "#c62828" }));
    g += T(x0 - 60, y0 + w, "father", { s: 11, c: "#1565c0" }) + T(x0 + w, y0 - 34, "mother", { s: 11, c: "#c62828" });
    if (show) fa.forEach((a, i) => ma.forEach((b, j) => { const p = pheno(a, b); g += `<rect x="${x0 + j * w + 6}" y="${y0 + i * w + 6}" width="${w - 12}" height="${w - 12}" rx="10" fill="${COL[p]}" opacity=".18"/>` + T(x0 + j * w + w / 2, y0 + i * w + w / 2 - 4, (a === "i" ? ALAB[b] + ALAB[a] : ALAB[a] + ALAB[b]), { s: 18, c: "#37474f" }) + T(x0 + j * w + w / 2, y0 + i * w + w / 2 + 22, "group " + p, { s: 13, c: COL[p] }); }));
    else g += T(285, 420, "press ▶ to fill the Punnett square", { s: 13, c: "#90a4ae" });
    side = show ? Object.keys(c).map((p, i) => `<rect x="20" y="${58 + i * 32}" width="${Math.max(2, c[p] * 1.6)}" height="22" rx="5" fill="${COL[p]}"/>` + T(30 + Math.max(2, c[p] * 1.6), 75 + i * 32, `${p}: ${c[p]}%`, { s: 13, c: "#37474f", a: "start" })).join("") : "";
    side += T(137, 230, "Iᴬ and Iᴮ are codominant;", { s: 11, c: "#546e7a" }) + T(137, 246, "i (group O) is recessive", { s: 11, c: "#546e7a" });
  }
  g += `<g transform="translate(565,20)"><rect width="275" height="410" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${T(137, 30, L === 1 ? "BLOOD TEST" : L === 2 ? "TRANSFUSION" : "INHERITANCE", { s: 13, c: "#37474f" })}${show || L === 3 ? side : T(137, 120, "?", { s: 28, c: "#90a4ae" }) + side}`;
  g += T(137, 290, "O− : universal donor", { s: 12, c: "#2e7d32" }) + T(137, 312, "AB+ : universal recipient", { s: 12, c: "#6a1b9a" }) + T(137, 344, "antigens: A ◆ yellow, B ◆ blue, D ● green", { s: 10, c: "#78909c" });
  return `<svg viewBox="0 0 860 450" xmlns="http://www.w3.org/2000/svg">${g}</g></svg>`;
}
const topt = TYPES.map(v => ({ v, label: v }));
const ctls = (lv, lock) => { const lk = k => lock && lock.includes(k) ? () => true : null; return lv === 1 ? [
  { id: "sample", type: "select", label: "Blood sample", options: topt, lock: lk("sample") }] : lv === 2 ? [
  { id: "donor", type: "select", label: "Donor", options: topt, lock: lk("donor") },
  { id: "rec", type: "select", label: "Recipient (patient)", options: topt, lock: lk("rec") }] : [
  { id: "f", type: "select", label: "Father's genotype", options: Object.keys(GENO).map(v => ({ v, label: GLAB[v] + " (group " + gPheno(v) + ")" })), lock: lk("f") },
  { id: "m", type: "select", label: "Mother's genotype", options: Object.keys(GENO).map(v => ({ v, label: GLAB[v] + " (group " + gPheno(v) + ")" })), lock: lk("m") }]; };
const st = (lv, o) => Object.assign({ lv, sample: "A+", donor: "O+", rec: "A+", f: "IAi", m: "IBi" }, o || {});
const run = (s, box) => new Promise(res => { s.reveal = true; box.innerHTML = render(s); setTimeout(res, 700); });
const ok = (c, good, bad) => c ? { pts: 1, msg: "✅ " + good } : { pts: 0, msg: "❌ " + bad };
const said = s => s.lv === 1 ? `${s.sample}: clumps with ${["A", "B", "D"].filter(k => ag(s.sample)[k]).map(k => "anti-" + k).join(", ") || "nothing"}.` : s.lv === 2 ? `${s.donor} → ${s.rec}: ${safe(s.donor, s.rec) ? "safe" : "agglutination"}.` : "Children: " + Object.entries(cross(s.f, s.m)).filter(e => e[1]).map(e => e[0] + " " + e[1] + "%").join(", ") + ".";
const simQ = (lv, goal, s0, check, sol, o) => ({ title: "🩸 Blood group challenge", prompt: "Set it up, then press <b>▶ Run & check</b>.", goal,
  sim: { state: s0, controls: ctls(lv, o && o.lock), render, run, check, hint: "Your red cells carry antigens A and/or B (and D if Rh+). Your plasma has antibodies against the A/B antigens you lack. Antiserum clumps cells that carry its antigen. A transfusion is safe only if the donor's cells carry no antigen the recipient lacks. Iᴬ and Iᴮ are codominant; i is recessive." },
  solution: sol, wrong: o && o.wrong, summary: goal.replace(/<[^>]+>/g, "").slice(0, 70) });
const S = (diff, uses, mk) => E.simT("bg-sim", diff, uses, mk);
const C = {
  aOnly: () => simQ(1, "Find a sample that clumps with <b>anti-A</b> and <b>anti-D</b> but <b>not anti-B</b>.", st(1, { sample: "O−" }), s => ok(s.sample === "A+", "A+: antigens A and D on the red cells.", said(s)), { sample: "A+" }, { wrong: { sample: "B+" } }),
  none: () => simQ(1, "Find a sample that clumps with <b>none</b> of the sera.", st(1), s => ok(s.sample === "O−", "O−: no A, B or D antigens — the universal donor's blood.", said(s)), { sample: "O−" }, { wrong: { sample: "O+" } }),
  all: () => simQ(1, "Find a sample that clumps in <b>all three</b> wells.", st(1, { sample: "O+" }), s => ok(s.sample === "AB+", "AB+: A, B and D antigens.", said(s)), { sample: "AB+" }, { wrong: { sample: "AB−" } }),
  bneg: () => simQ(1, "Find a <b>Rh-negative</b> sample whose cells carry the <b>B antigen</b>.", st(1), s => ok(s.sample === "B−", "B−: clumps only with anti-B.", said(s)), { sample: "B−" }, { wrong: { sample: "B+" } }),
  aPlus: () => simQ(2, "The patient is <b>A+</b>. Choose a <b>different</b> group of donor blood that is still safe.", st(2, { donor: "B+" }), s => ok(s.donor !== "A+" && safe(s.donor, s.rec), `${s.donor} has no antigen that the A+ patient lacks.`, said(s)), { donor: "O−" }, { lock: ["rec"], wrong: { donor: "B+" } }),
  oNeg: () => simQ(2, "The patient is <b>O−</b>. Choose the only safe donor.", st(2, { rec: "O−" }), s => ok(safe(s.donor, s.rec), "Only O− blood: the patient's plasma has anti-A and anti-B, and Rh− patients must not get D.", said(s)), { donor: "O−" }, { lock: ["rec"], wrong: { donor: "O+" } }),
  clash: () => simQ(2, "Show what happens if <b>group B</b> blood is given to an <b>A+</b> patient.", st(2), s => ok(abo(s.donor) === "B" && !safe(s.donor, s.rec), "The patient's anti-B antibodies attack the B antigens: the red cells clump.", said(s)), { donor: "B+" }, { lock: ["rec"], wrong: { donor: "A+" } }),
  uni: () => simQ(2, "The donor is <b>AB+</b>. Choose the only recipient who can receive it.", st(2, { donor: "AB+", rec: "O+" }), s => ok(safe(s.donor, s.rec), "AB+ patients have no anti-A or anti-B and already carry D — the universal recipient.", said(s)), { rec: "AB+" }, { lock: ["donor"], wrong: { rec: "A+" } }),
  all4: () => simQ(3, "The mother is <b>Iᴮi</b>. Choose the father so their children could have <b>all four</b> blood groups.", st(3, { f: "IAIA" }), s => ok(Object.values(cross(s.f, s.m)).every(v => v > 0), "Iᴬi × Iᴮi → A, B, AB and O, 25% each.", said(s)), { f: "IAi" }, { lock: ["m"], wrong: { f: "IAIA" } }),
  noO: () => simQ(3, "The father is <b>Iᴬi</b>. Choose a mother so <b>no child can be group O</b>.", st(3, { f: "IAi", m: "IBi" }), s => ok(cross(s.f, s.m).O === 0, "If the mother has no i allele, a child can never be ii.", said(s)), { m: "IAIB" }, { lock: ["f"], wrong: { m: "IAi" } }),
  half: () => simQ(3, "The father is <b>IᴬIᴬ</b>. Choose a mother so <b>exactly 50%</b> of the children are group AB.", st(3, { f: "IAIA", m: "IBIB" }), s => ok(cross(s.f, s.m).AB === 50, "Iᴮi: half the eggs carry Iᴮ → 50% AB, 50% A.", said(s)), { m: "IBi" }, { lock: ["f"], wrong: { m: "IBIB" } }),
  twoA: () => simQ(3, "Two <b>group A</b> parents have a <b>group O</b> child. The father is Iᴬi — what must the mother be?", st(3, { f: "IAi", m: "IAIA" }), s => ok(gPheno(s.m) === "A" && cross(s.f, s.m).O > 0, "Both parents must carry the hidden recessive i allele: Iᴬi × Iᴬi → 25% O.", gPheno(s.m) !== "A" ? "The mother must be group A." : said(s)), { m: "IAi" }, { lock: ["f"], wrong: { m: "IAIA" } })
};
const card = (x, inner, k, s2) => `<g class="pk" data-k="${k}"><rect x="${x}" y="15" width="196" height="270" rx="14" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>${inner}<rect x="${x}" y="15" width="196" height="270" rx="14" fill="none" ${E.ring(s2[k])}/></g>`;
const svgW = g => `<svg viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg"><rect width="860" height="300" fill="#f2f5f7"/>${g}</svg>`;
const mini = (x, y, c) => c ? Array.from({ length: 6 }, (_, i) => `<circle cx="${x + Math.cos(i * 2.4) * (6 + i * 3)}" cy="${y + Math.sin(i * 2.4) * (6 + i * 3)}" r="4" fill="#b71c1c"/>`).join("") : `<circle cx="${x}" cy="${y}" r="20" fill="#e57373"/>`;
const D = {
  pick: diff => E.diaT("bg-pick", diff, 2, () => {
    if (diff === 1) { const pool = E.shuffle(TYPES.slice()).slice(0, 4), tgt = choice(pool);
      return { kind: "pick", title: "👆 Read the test card", prompt: `Click the test card of a person with blood group <b>${tgt}</b>.`, answer: ["k" + pool.indexOf(tgt)], names: Object.fromEntries(pool.map((t, i) => ["k" + i, t])),
        visual: s2 => svgW(pool.map((t, i) => { const x = 15 + i * 212, a = ag(t); return card(x, T(x + 98, 46, "Card " + "ABCD"[i], { s: 15, c: "#37474f" }) + ["A", "B", "D"].map((k, j) => `<circle cx="${x + 38 + j * 60}" cy="140" r="26" fill="#fff" stroke="#b0bec5" stroke-width="2"/>` + mini(x + 38 + j * 60, 140, a[k]) + T(x + 38 + j * 60, 190, "anti-" + k, { s: 12, c: "#37474f" })).join(""), "k" + i, s2); }).join("")),
        explain: pool.map((t, i) => "ABCD"[i] + " = " + t).join(", ") + ".", summary: "Blood typing" }; }
    if (diff === 2) { let rec, pool; for (let t = 0; t < 60; t++) { rec = choice(["A+", "B+", "A−", "B−", "AB−", "O+"]); pool = E.shuffle(TYPES.slice()).slice(0, 4); const n = pool.filter(d => safe(d, rec)).length; if (n >= 1 && n <= 3) break; }
      return { kind: "pick", many: true, title: "👆 Safe donors", prompt: `The patient is <b>${rec}</b>. Click <b>every</b> donor whose blood is safe.`, answer: pool.map((d, i) => safe(d, rec) ? "k" + i : null).filter(Boolean), names: Object.fromEntries(pool.map((d, i) => ["k" + i, d])),
        visual: s2 => svgW(pool.map((d, i) => { const x = 15 + i * 212; return card(x, `<rect x="${x + 58}" y="56" width="80" height="120" rx="18" fill="#ffcdd2" stroke="#c62828" stroke-width="3"/>${T(x + 98, 128, d, { s: 24, c: "#c62828" })}` + T(x + 98, 214, "donor " + "ABCD"[i], { s: 14, c: "#37474f" }), "k" + i, s2); }).join("")),
        explain: `Safe if the donor's cells carry no antigen that ${rec} lacks.`, summary: "Compatibility" }; }
    let f, m; for (let t = 0; t < 60; t++) { f = choice(Object.keys(GENO)); m = choice(Object.keys(GENO)); const n = Object.values(cross(f, m)).filter(v => v).length; if (n >= 1 && n <= 3) break; }
    const c = cross(f, m), ks = ["A", "B", "AB", "O"];
    return { kind: "pick", many: true, title: "👆 Possible children", prompt: `Parents <b>${GLAB[f]}</b> × <b>${GLAB[m]}</b>. Click <b>every</b> blood group their children could have.`, answer: ks.map((p, i) => c[p] ? "k" + i : null).filter(Boolean), names: Object.fromEntries(ks.map((p, i) => ["k" + i, "group " + p])),
      visual: s2 => svgW(ks.map((p, i) => { const x = 15 + i * 212; return card(x, `<circle cx="${x + 98}" cy="120" r="52" fill="${COL[p]}" opacity=".85"/>` + T(x + 98, 132, p, { s: 34, c: "#fff" }) + T(x + 98, 220, "group " + p, { s: 15, c: "#37474f" }), "k" + i, s2); }).join("")),
      explain: "Punnett square: " + ks.filter(p => c[p]).map(p => p + " " + c[p] + "%").join(", ") + ".", summary: "ABO inheritance" };
  }),
  num: diff => E.diaT("bg-num", diff, 2, () => {
    if (diff < 3) { let f, m, p; for (let t = 0; t < 60; t++) { f = choice(Object.keys(GENO)); m = choice(Object.keys(GENO)); const c = cross(f, m); p = choice(["A", "B", "AB", "O"]); if (c[p] > 0 && c[p] < 100) break; }
      const ans = cross(f, m)[p] * (diff === 2 ? 0.5 : 1);
      return { kind: "num", title: "🧮 Chance of a blood group", prompt: diff === 1 ? `Parents <b>${GLAB[f]}</b> × <b>${GLAB[m]}</b>. What is the chance (%) that a child is <b>group ${p}</b>?` : `Parents <b>${GLAB[f]}</b> × <b>${GLAB[m]}</b>. What is the chance (%) that their next child is a <b>girl</b> with <b>group ${p}</b>?`, visual: render(st(3, { f, m })), fields: [{ label: "Chance", unit: "%", answer: ans, tol: 0.1 }], explain: `Punnett square: group ${p} = ${cross(f, m)[p]}%` + (diff === 2 ? ` × ½ (girl) = ${ans}%.` : "."), summary: "Probability" }; }
    const pO = choice([9, 16, 36, 49, 25]), ans = Math.round(Math.sqrt(pO / 100) * 100) / 100;
    return { kind: "num", title: "🧮 Allele frequency", prompt: `In a population, <b>${pO}%</b> of people are group O (genotype ii). Using Hardy–Weinberg, q² = frequency of ii. Find q, the frequency of the i allele.`, visual: render(st(3, { f: "IAi", m: "IBi", reveal: true })), fields: [{ label: "q", unit: "", answer: ans, tol: 0.01 }], explain: `q = √${pO / 100} = ${fmt(ans)}.`, summary: "Hardy–Weinberg" };
  }),
  mcq: diff => E.diaT("bg-mcq", diff, 2, () => { const q = choice([
      { ask: "Why is O− called the universal donor?", ok: "Its red cells carry no A, B or D antigens, so recipients' antibodies have nothing to attack", bad: ["Its plasma has no antibodies", "It is the most common group", "It contains extra antibodies"], ex: "That's why emergency teams carry O− blood." },
      { ask: "What causes agglutination in a wrong transfusion?", ok: "The recipient's antibodies bind to antigens on the donor's red cells", bad: ["The donor's platelets burst", "The blood gets too cold", "The donor's white cells multiply"], ex: "Clumped cells can block vessels and burst." },
      { ask: "A group AB person has which antibodies in their plasma?", ok: "Neither anti-A nor anti-B", bad: ["Anti-A and anti-B", "Only anti-A", "Only anti-B"], ex: "Having both antigens means making neither antibody." },
      { ask: "In the ABO system, Iᴬ and Iᴮ are described as…", ok: "codominant — both are expressed in an IᴬIᴮ person", bad: ["recessive", "sex-linked", "lethal"], ex: "Both show in the phenotype: group AB." },
      { ask: "Why might an Rh− mother's second Rh+ baby be at risk?", ok: "After the first birth she may make anti-D antibodies that cross the placenta", bad: ["Rh− blood is always weaker", "The baby makes anti-A", "Rh+ babies cannot be born twice"], ex: "An anti-D injection after birth prevents this." },
      { ask: "Can two group O parents have a group A child?", ok: "No — both parents are ii, so every child is ii", bad: ["Yes, 25% chance", "Yes, if they are Rh+", "Only if the child is a boy"], ex: "There is no Iᴬ allele to pass on." }]);
    return { kind: "mcq", title: "📘 Blood group ideas", prompt: "Think about antigens, antibodies and alleles.", visual: render(st(Math.min(3, diff), { reveal: true })), ask: q.ask, options: E.mkOptions(q.ok, q.bad), explain: q.ex, summary: "Blood groups" }; })
};
const LEVELS = {
  1: { intro: "Test a blood sample with anti-A, anti-B and anti-D sera. Clumping shows which antigens the red cells carry.", pool: () => [S(1, 1, C.aOnly), S(2, 1, C.none), S(2, 1, C.all), S(3, 1, C.bneg), D.pick(1), D.mcq(2), D.mcq(1)] },
  2: { intro: "A transfusion is safe only if the patient has no antibodies against the donor's red-cell antigens.", pool: () => [S(1, 1, C.clash), S(2, 1, C.aPlus), S(2, 1, C.oNeg), S(3, 1, C.uni), D.pick(2), D.mcq(2), D.mcq(3)] },
  3: { intro: "Blood groups are inherited: Iᴬ and Iᴮ are codominant, i is recessive. Use Punnett squares.", pool: () => [S(1, 1, C.twoA), S(2, 1, C.noO), S(3, 1, C.all4), S(3, 1, C.half), D.pick(3), D.num(1), D.num(3)] }
};
const explore = E.exploreSim({
  intro: "Choose a blood sample and test it with the three antisera. Press ▶ to add the drops.",
  state: () => st(1), controls: () => ctls(1), render, run, runLabel: "▶ Test",
  goals: () => [{ txt: "Test three different samples", test: (s, m) => (m.t || []).length >= 3 }, { txt: "Find a sample that never clumps", test: (s, m) => m.o }, { txt: "Find a sample that always clumps", test: (s, m) => m.ab }],
  track: (s, m, ran) => { if (!ran) return; m.t = m.t || []; if (!m.t.includes(s.sample)) m.t.push(s.sample); if (s.sample === "O−") m.o = 1; if (s.sample === "AB+") m.ab = 1; },
  facts: () => "📘 Karl <b>Landsteiner</b> discovered the ABO blood groups in 1901 — making safe blood transfusions possible."
});
E.start({ labId: "bloodgroups", total: 7, plan: { sim: 4, dia: 3 }, emoji: "🩸", levels: LEVELS, explore, calculator: true, typeCycle: 3, confetti: ["🩸", "💉", "🧬", "✨"],
  exploreDemo: () => [{ set: { sample: "A+" }, run: true }, { set: { sample: "O−" }, run: true }, { set: { sample: "AB+" }, run: true }] });
})();
