"use strict";
/* Böngészőben futó elemzés: Stockfish (külön szálon), lépésminősítés, magyarázat. Semmi nem megy fel szerverre. */
const PONT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const TARGY = { p: kl`a gyalogodat`, n: kl`a huszárodat`, b: kl`a futódat`, r: kl`a bástyádat`, q: kl`a vezéredet` };

class Motor {
  constructor() { this.sor = Promise.resolve(); this.w = null }
  indit() {
    if (this.w) return this.kesz;
    this.w = new Worker("motor/stockfish-19-lite-single.js");
    this.kesz = new Promise((ok, no) => { this.w.onerror = () => { this.w = null; no(new Error(tr`A sakkmotor nem indult el.`)) }; this.w.onmessage = e => { const s = String(e.data); if (s.startsWith("uciok")) ok(); else this.fig?.(s) }; this.w.postMessage("uci") });
    return this.kesz;
  }
  /* egymás után futtatja a kéréseket */
  fut(opciok, fen, go) {
    const f = async () => {
      await this.indit();
      return new Promise(ok => { const v = []; this.fig = s => { if (s.startsWith("info") && s.includes(" pv ") && !/bound/.test(s)) { const k = +(/multipv (\d+)/.exec(s)?.[1] || 1), m = /score (cp|mate) (-?\d+)/.exec(s); v[k - 1] = { t: m[1], x: +m[2], pv: s.split(" pv ")[1].trim().split(" ") } } else if (s.startsWith("bestmove")) { this.fig = null; ok({ v, leg: s.split(" ")[1] }) } }; for (const [k, x] of Object.entries(opciok)) this.w.postMessage(`setoption name ${k} value ${x}`); this.w.postMessage("position fen " + fen); this.w.postMessage(go) })
    };
    return this.sor = this.sor.then(f, f);
  }
  /* a két legjobb lépés, világos szemszögéből */
  async elemez(fen, ms = 220) {
    const j = fen.split(" ")[1] == "w" ? 1 : -1, r = await this.fut({ "Skill Level": 20, MultiPV: 2 }, fen, `go depth 18 movetime ${ms}`);
    return r.v.filter(Boolean).map(x => ({ cp: j * (x.t == "cp" ? x.x : x.x > 0 ? 10000 - x.x : -10000 - x.x), pv: x.pv }));
  }
  async lep(fen, skill, melyseg) { return (await this.fut({ "Skill Level": skill, MultiPV: 1 }, fen, `go depth ${melyseg}`)).leg }
}
const motor = new Motor();

const nyeres = c => 50 + 50 * (2 / (1 + Math.exp(-.00368208 * Math.max(-1500, Math.min(1500, c)))) - 1);
const ertek = c => Math.abs(c) > 9000 ? (c > 0 ? "#" : "#-") + (10000 - Math.abs(c)) : (c >= 0 ? "+" : "") + (c / 100).toFixed(1);
const uciS = m => m.from + m.to + (m.promotion || ""), uciM = u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
const masikLep = fen => { const p = fen.split(" "); p[1] = p[1] == "w" ? "b" : "w"; p[3] = "-"; return p.join(" ") };
/* állás ujjlenyomata a megnyitáskönyvhöz (ugyanez van az app.py-ban) */
function lenyomat(fen) { let h = 2166136261; for (const c of fen.split(" ").slice(0, 3).join(" ")) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h }

/* mennyi anyagot nyer a lépő fél, ha ezen a mezőn ütni kezd */
function utesNyer(g, mezo) { const L = g.moves({ verbose: true }).filter(m => m.to == mezo && m.captured); if (!L.length) return 0; const m = L.reduce((a, b) => PONT[b.piece] < PONT[a.piece] ? b : a), d = PONT[m.captured]; g.move(m); const v = d - utesNyer(g, mezo); g.undo(); return Math.max(0, v) }
const tisztek = (g, szin) => { const ki = []; g.board().forEach((r, y) => r.forEach((p, x) => { if (p && p.color == szin && p.type != "p" && p.type != "k") ki.push(["abcdefgh"[x] + (8 - y), p.type]) })); return ki };

function aldozat(fen, m, cserehely, egyetlen) {
  const g = new Chess(fen); if (m.promotion || g.in_check()) return false;
  if (cserehely && utesNyer(new Chess(fen), cserehely) >= 2) return false;
  const regi = new Chess(masikLep(fen));
  if (utesNyer(regi, m.from) >= 2 && !g.moves({ square: m.from, verbose: true }).some(x => { const t = new Chess(fen); t.move(x); return utesNyer(t, x.to) < 2 })) return false;
  const kapott = m.captured ? PONT[m.captured] : 0; g.move(m); if (g.game_over()) return false;
  return tisztek(g, m.color).some(([q]) => utesNyer(g, q) - kapott >= 2 && (q == m.to || egyetlen || utesNyer(regi, q) < 2));
}

/* villa: a most lépett bábu legalább két értékes célt támad */
function villa(fen, u) { const g = new Chess(fen), m = g.move(uciM(u)); if (!m || utesNyer(g, m.to) > 0) return null; const sakk = g.in_check(), h = new Chess(masikLep(g.fen())); const c = sakk ? [] : h.moves({ square: m.to, verbose: true }).filter(x => x.captured && x.captured != "p" && (PONT[x.captured] > PONT[m.piece] || utesNyer(h, x.to) >= 2)).map(x => x.captured); if (sakk) { const t = g.board(); for (const [q, p] of tisztek(g, g.turn())) { const s = g.fen().split(" "); s[1] = m.color; const k = new Chess(); if (k.load(s.join(" ")) && k.moves({ square: m.to, verbose: true }).some(x => x.to == q) && PONT[p] > PONT[m.piece]) c.push(p) } if (c.length) c.push("k") } return c.length >= 2 ? c : null }

/* anyagnyereség egy változat végén a "szin" játékosnak; az utolsó ütésre adott visszaütést is beszámítja */
function valtozat(fen, L, szin) { const g = new Chess(fen), san = []; let d = 0, u = null; for (const x of L) { const m = g.move(uciM(x)); if (!m) break; san.push(m.san); u = m; if (m.captured) d += (m.color == szin ? 1 : -1) * PONT[m.captured]; if (m.promotion) d += (m.color == szin ? 1 : -1) * 8 } if (u?.captured) d -= (u.color == szin ? 1 : -1) * utesNyer(g, u.to); return { d, san } }
const ELL = { n: kl`az ellenfél huszárját`, b: kl`az ellenfél futóját`, r: kl`az ellenfél bástyáját`, q: kl`az ellenfél vezérét` };
const ANYAG = d => d >= 8 ? kl`egy vezért` : d >= 5 ? kl`egy bástyát vagy annyi anyagot` : d >= 3 ? kl`egy tisztet` : d >= 2 ? kl`minőséget vagy két gyalogot` : kl`egy gyalogot`;
const HOGY = c => c > 9000 ? kl`mattolni tudtál` : c > 300 ? kl`nyerésre álltál` : c > 90 ? kl`te álltál jobban` : c >= -90 ? kl`egyenlő volt az állás` : c >= -300 ? kl`az ellenfél állt jobban` : c > -9000 ? kl`vesztésre álltál` : kl`mattot kaptál`;

const L5 = v => v.san.slice(0, 5).join(" ");
function magyaraz(h, en) {
  const j = en == "w" ? 1 : -1, e = j * h.e, u = j * h.u2, g = new Chess(h.fen), jobb = g.move(uciM(h.jobb)), js = jobb.san; g.undo(); const m = g.move(uciM(h.uci)), ki = []; let cimke = "egyéb";
  const vl = h.cafolat[0] && new Chess(g.fen()).move(uciM(h.cafolat[0])), vs = vl ? vl.san : "";
  if (e > 9000 && 10000 - e <= 6) { const n = Math.ceil((10000 - e) / 2) || 1; ki.push(kl`Itt ${n} lépésben mattot adhattál volna, az első lépés: ${js}.`); cimke = "kihagyott matt" }
  if (u < -9000 && 10000 + u <= 8) { ki.push(kl`A lépésed után az ellenfél mattot tud adni, így kezdődik: ${vs}.`); cimke = "mattba lépés" }
  else if (vl?.captured && PONT[vl.captured] >= 1 && utesNyer(new Chess(g.fen()), vl.to) - (vl.to == m.to && m.captured ? PONT[m.captured] : 0) >= (vl.captured == "p" ? 1 : 2)) { ki.push(vl.to == m.to ? kl`Olyan mezőre léptél, ahol az ellenfél leütheti ${TARGY[vl.captured]}: ${vs}.` : kl`Ütésben maradt valami: az ellenfél leütheti ${TARGY[vl.captured]} (${vs}).`); if (vl.captured != "p") cimke = "ütésben hagyott bábu" }
  else if (vl && villa(g.fen(), h.cafolat[0])) { ki.push(kl`Az ellenfél villát kap: ${vs} egyszerre több bábudat támadja.`); if (cimke == "egyéb") cimke = "villa" }
  if (cimke != "kihagyott matt") {
    if (jobb.captured && m.captured && jobb.to == m.to) { ki.push(kl`Jó mezőn ütöttél, de rossz bábuval. A ${js} volt a jó ütés.`); const a = HOGY(e), b = HOGY(u); if (a[0] != b[0]) ki.push(kl`Előtte ${a}, utána ${b}.`) }
    else if (jobb.captured && jobb.captured != "p" && utesNyer(new Chess(h.fen), jobb.to) >= 2) { ki.push(kl`Ingyen anyagot vihettél volna: ${js} elveszi ${ELL[jobb.captured]}.`); if (cimke == "egyéb") cimke = "kihagyott ütés" }
    else if (villa(h.fen, h.jobb)) { ki.push(kl`A ${js} villa lett volna: egyszerre több bábut támad.`); if (cimke == "egyéb") cimke = "kihagyott villa" }
    else if (!ki.length || cimke == "egyéb") { const vege = tisztek(g, "w").length + tisztek(g, "b").length == 0; const jo = valtozat(h.fen, h.val, en), ro = valtozat(g.fen(), h.cafolat, en);
      if (vege) ki.push(kl`Gyalogvégjátékban a király helye dönt. Itt a ${js} volt a pontos lépés.`);
      else if (jo.d >= 1 && jo.d > ro.d) { ki.push(kl`A ${js} ${ANYAG(jo.d)} nyert volna: ${L5(jo)}.`); if (jo.d >= 2) cimke = "kihagyott taktika" }
      else if (ro.d <= -2 && !ki.length) { ki.push(kl`A lépésed után az ellenfél ${ANYAG(-ro.d)} nyer: ${L5(ro)}. Helyette a ${js} volt jó.`); cimke = "benézett taktika" }
      else { const elso = !ki.length; ki.push(kl`A legjobb lépés a ${js} volt.`); if (vs && elso) ki.push(kl`A tiédre az ellenfél legerősebb válasza: ${vs}.`) }
      const a = HOGY(e), b = HOGY(u); if (a[0] != b[0]) ki.push(kl`Előtte ${a}, utána ${b}.`) }
    else ki.push(kl`Helyette a ${js} volt a jó lépés.`);
  }
  return { szoveg: ki, cimke };
}

/* egy állás értékelése; vége esetén a motor nélkül */
async function allasE(fen, ms) { const k = new Chess(fen); return k.game_over() ? [{ cp: k.in_checkmate() ? (k.turn() == "w" ? -10000 : 10000) : 0, pv: [] }] : motor.elemez(fen, ms) }
/* egy lépés minősítése; A, B: a lépés előtti és utáni állás értékelése, elozo és elozoV: az ellenfél előző lépése és annak vesztesége */
function minosit(fen, utan, m, A, B, elozo, elozoV) {
  const j = m.color == "w" ? 1 : -1, es = x => nyeres(j * x), elso = A[0].pv[0] == uciS(m), leg = es(A[0].cp), ut = es(B[0].cp), v = elso ? 0 : Math.max(0, leg - ut), ms = A[1] ? es(A[1].cp) : null;
  const cs = elozo?.captured ? elozo.to : null, ingyen = m.captured && utesNyer(new Chess(fen), m.to) >= 3; let q;
  if (KONYV.has(lenyomat(utan))) q = "könyv";
  else if (elso && ms != null && ut >= 50 && ms < 90 && aldozat(fen, m, cs, leg - ms >= 12)) q = "zseniális";
  else if (elso && ms != null && leg - ms >= 12 && !(cs == m.to) && !ingyen && leg >= 40) q = "nagyszerű";
  else if (elso) q = "legjobb"; else q = v < 2 ? "kiváló" : v < 5 ? "jó" : v < 12 ? "pontatlanság" : v < 20 ? "hiba" : "nagy hiba";
  if ((q == "hiba" || q == "nagy hiba") && elozoV >= 12 && ut >= 40) q = "elszalasztott";
  return { q, v };
}

/* ---- egy befejezett játszma elemzése; g: a chess.com nyilvános játszmaadata ---- */
async function jatszmaElemzes(g, nev, halad) {
  const c = new Chess(); if (!c.load_pgn(g.pgn)) throw new Error(tr`Ezt a játszmát nem tudom beolvasni.`); const H = c.history({ verbose: true }); if (!H.length) throw new Error(tr`Ebben a játszmában nem volt lépés.`);
  const t = new Chess(), fen = [t.fen()]; for (const m of H) { t.move(m); fen.push(t.fen()) }
  const E = []; for (let i = 0; i < fen.length; i++) { E.push(await allasE(fen[i])); halad((i + 1) / fen.length) }
  const en = g.white.username.toLowerCase() == nev.toLowerCase() ? "w" : "b", J = [], pt = { w: [], b: [] }, hib = [], V = [0];
  H.forEach((m, k) => {
    const i = k + 1, j = m.color == "w" ? 1 : -1, es = x => nyeres(j * x), u = uciS(m), A = E[i - 1], leg = es(A[0].cp), { q, v } = minosit(fen[k], fen[i], m, A, E[i], H[k - 1], V[i - 1]); V.push(v);
    pt[m.color].push(Math.max(0, Math.min(100, 103.1668 * Math.exp(-.04354 * v) - 3.1669)));
    J.push({ q, b: A[0].pv[0] || "", c: E[i][0].cp });
    if (m.color == en && v >= 9 && q != "könyv") hib.push({ ply: i, v, fen: fen[k], uci: u, jobb: A[0].pv[0], jok: A.filter(x => leg - es(x.cp) < 4 && x.pv[0] != u).map(x => x.pv[0]), e: A[0].cp, u2: E[i][0].cp, val: A[0].pv.slice(0, 7), cafolat: E[i][0].pv.slice(0, 7) })
  });
  /* számtani és harmonikus átlag közepe: a nagy hibák jobban számítanak */
  const atl = x => { const n = Math.max(1, x.length), a = x.reduce((s, v) => s + v, 0) / n, h = n / (x.reduce((s, v) => s + 1 / Math.max(5, v), 0) || 1); return Math.round((a + h) * 5) / 10 }, hibak = hib.sort((a, b) => b.v - a.v).slice(0, 6).sort((a, b) => a.ply - b.ply).map(h => { const { szoveg, cimke } = magyaraz(h, en); return { p: h.ply, j: h.jobb, k: h.jok, w: h.val, m: szoveg, c: cimke } });
  return { v: 2, s: H.map(m => m.san), J, c0: E[0][0].cp, h: hibak, p: [atl(pt[en]), atl(pt[en == "w" ? "b" : "w"])], n: nev };
}
