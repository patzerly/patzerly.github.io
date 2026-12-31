"use strict";
const $ = s => document.querySelector(s), hu = s => (s || "").replace(/[KQRBN](?=[a-h1-8x+#\s]|$)/g, c => BETU[c]);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const babu = p => `<svg viewBox="0 0 45 45"><use href="#p-${p}"/></svg>`;
const JEL = { "zseniális": ["!!", "#0f8f7a"], "nagyszerű": ["!", "#3b64b5"], "legjobb": ["★", "#2f8a3e"], "kiváló": ["✓", "#2f8a3e"], "jó": ["●", "#6b8f3a"], "könyv": ["≡", "#8a6239"], "pontatlanság": ["?!", "#a87900"], "hiba": ["?", "#c95f12"], "elszalasztott": ["✕", "#c2453a"], "nagy hiba": ["??", "#c8281e"] };
const jel = j => JEL[j] ? `<span class="jel" title="${t1(j)}" style="background:${JEL[j][1]}">${JEL[j][0]}</span>` : "";
const veletlen = t => t[Math.floor(Math.random() * t.length)], ma = () => new Date().toLocaleDateString("sv");

/* ---------- mentés ---------- */
let S = { pr: 1000, max: 1000, latott: {}, nap: {}, lecke: {}, csillag: {}, rush: 0, hang: true, kesz: false, user: "" };
try { Object.assign(S, JSON.parse(localStorage.sakkedzo || "{}")) } catch (e) { }
const ment = () => { try { localStorage.sakkedzo = JSON.stringify(S) } catch (e) { } };
const mai = () => S.nap[ma()] ||= { f: 0, l: 0, m: 0, h: 0, j: 0 };
const tett = k => { mai()[k]++; ment() };
const sorozat = () => { let n = 0, d = new Date(); if (!S.nap[ma()] || !Object.values(S.nap[ma()]).some(Boolean)) d.setDate(d.getDate() - 1); while (Object.values(S.nap[d.toLocaleDateString("sv")] || {}).some(Boolean)) { n++; d.setDate(d.getDate() - 1) } return n };

/* ---------- hang ---------- */
let AC; const hang = (f, t = .07, v = .12) => { if (!S.hang) return; try { AC ||= new AudioContext(); const o = AC.createOscillator(), g = AC.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(v, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + t); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + t) } catch (e) { } };
const johang = () => { hang(620, .1); setTimeout(() => hang(880, .16), 90) }, rosszhang = () => hang(150, .25);

/* ---------- tábla ---------- */
class Tabla {
  constructor(host, lepett) { this.h = host; this.lepett = lepett; this.o = { fen: "8/8/8/8/8/8/8/8 w - - 0 1", ori: "w" }; host.onpointerdown = e => this.le(e); host.onpointermove = e => this.huz(e); host.onpointerup = e => this.fel(e); host.onpointercancel = () => { this.d = null; this.rajz() } }
  hely(q) { const x = q.charCodeAt(0) - 97, y = 8 - q[1]; return this.o.ori == "w" ? [x, y] : [7 - x, 7 - y] }
  mezo(e) { const r = this.h.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); if (x < 0 || y < 0 || x > 7 || y > 7) return null; return this.o.ori == "w" ? "abcdefgh"[x] + (8 - y) : "abcdefgh"[7 - x] + (y + 1) }
  set(o) { this.o = { ori: this.o.ori, ...o }; this.sel = null; this.d = null; this.rajz(this.o.anim) }
  szabad() { return this.o.lep ? new Chess(this.o.fen).moves({ square: this.sel, verbose: true }) : [] }
  probal(q) { const m = this.szabad().find(m => m.to == q); if (!m) return false; const u = m.from + m.to + (m.promotion ? "q" : ""); this.sel = this.d = null; this.lepett(u); return true }
  le(e) { if (!this.o.lep) return; const q = this.mezo(e); if (!q) return; if (this.sel && q != this.sel && this.probal(q)) return; const p = new Chess(this.o.fen).get(q); if (p && p.color == this.o.lep) { this.sel = q; this.d = q; this.h.setPointerCapture(e.pointerId) } else this.sel = null; this.rajz() }
  huz(e) { if (!this.d) return; const b = this.h.querySelector(`.babu[data-q=${this.d}]`), r = this.h.getBoundingClientRect(); if (!b) return; b.classList.add("huz"); b.style.left = (e.clientX - r.left) / r.width * 100 - 6.25 + "%"; b.style.top = (e.clientY - r.top) / r.height * 100 - 6.25 + "%" }
  fel(e) { if (!this.d) return; const q = this.mezo(e), d = this.d; this.d = null; if (q && q != d && this.probal(q)) return; this.rajz() }
  rajz(anim) {
    const o = this.o, sor = o.fen.split(" ")[0].split("/"), cel = {}; let s = "", b = "";
    if (this.sel) this.szabad().forEach(m => cel[m.to] = m.captured ? "uth" : "pont");
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const q = o.ori == "w" ? "abcdefgh"[x] + (8 - y) : "abcdefgh"[7 - x] + (y + 1), c = (x + y) % 2 ? "sm" : "vm"; const u = o.last && (o.last.slice(0, 2) == q || o.last.slice(2, 4) == q) ? "ut" : ""; s += `<div class="m ${c} ${o.marks?.[q] || u} ${q == this.sel ? "kij" : ""} ${cel[q] || ""}" style="left:${x * 12.5}%;top:${y * 12.5}%">${x ? "" : `<i class="so">${q[1]}</i>`}${y < 7 ? "" : `<i class="os">${q[0]}</i>`}</div>` }
    sor.forEach((r, i) => { let f = 0; for (const c of r) { if (+c) { f += +c; continue } const q = "abcdefgh"[f++] + (8 - i), [x, y] = this.hely(q); b += `<div class="babu" data-q="${q}" style="left:${x * 12.5}%;top:${y * 12.5}%">${babu((c < "a" ? "w" : "b") + c.toUpperCase())}</div>` } });
    let n = ""; for (const [u, szin] of o.nyil || []) { const [a, c] = this.hely(u.slice(0, 2)), [x, y] = this.hely(u.slice(2, 4)), h = Math.hypot(x - a, y - c), ux = (x - a) / h, uy = (y - c) / h, X = x + .5 - ux * .1, Y = y + .5 - uy * .1, kx = X - ux * .38, ky = Y - uy * .38; n += `<path d="M${a + .5 + ux * .3} ${c + .5 + uy * .3}L${kx} ${ky}" stroke="${szin}" stroke-width=".2"/><path d="M${X} ${Y}L${kx - uy * .27} ${ky + ux * .27}L${kx + uy * .27} ${ky - ux * .27}Z" fill="${szin}"/>` }
    let j = ""; if (o.jel) { const [x, y] = this.hely(o.jel[0]); j = `<div class="jelv" style="left:${Math.min(97, (x + 1) * 12.5)}%;top:${Math.max(2.5, y * 12.5)}%">${jel(o.jel[1])}</div>` }
    this.h.innerHTML = s + b + `<svg class="nyil" viewBox="0 0 8 8" opacity=".82">${n}</svg>` + j;
    if (anim) { const e = this.h.querySelector(`.babu[data-q=${anim.slice(2, 4)}]`); if (e) { const [a, c] = this.hely(anim.slice(0, 2)), [x, y] = this.hely(anim.slice(2, 4)); e.style.transform = `translate(${(a - x) * 100}%,${(c - y) * 100}%)`; e.offsetWidth; e.style.transition = "transform .2s ease-out"; e.style.transform = ""; hang(320, .05) } }
  }
}

/* kis diagram, mint a sakk-könyvekben */
const mini = (fen, ori = "w") => { let b = ""; fen.split(" ")[0].split("/").forEach((r, y) => { let x = 0; for (const c of r) { if (+c) { x += +c; continue } const [a, d] = ori == "w" ? [x, y] : [7 - x, 7 - y]; x++; b += `<use href="#p-${(c < "a" ? "w" : "b") + c.toUpperCase()}" transform="translate(${a} ${d}) scale(.02222)"/>` } }); return `<svg class="mini" viewBox="0 0 8 8" aria-hidden="true"><rect width="8" height="8" fill="var(--v)"/><path fill="var(--s)" d="${Array.from({ length: 32 }, (_, i) => { const y = i >> 2; return `M${(i % 4) * 2 + (y % 2 ? 0 : 1)} ${y}h1v1h-1z` }).join("")}"/>${b}</svg>` };

/* ---------- közös keret ---------- */
let T, idok = [], oraId; const kesobb = (f, t) => idok.push(setTimeout(f, t)), tisztit = () => { idok.forEach(clearTimeout); idok = []; clearInterval(oraId); document.onkeydown = null };
function keret({ cim, vissza, torzs, lab, felso = "", also = "", sav }) {
  $("main").innerHTML = `<div class="jatek"><div><div class="nev" id="felso">${felso}</div><div class="${sav ? "tsor" : ""}">${sav ? '<div class="sav" id="sav"></div>' : ""}<div class="tabla" id="tabla"></div></div><div class="nev" id="also">${also}</div></div>
  <section class="panel"><div class="pf">${vissza ? `<button class="v" id="vissza" aria-label="${tr`Vissza`}">‹</button>` : ""}<h2>${esc(cim)}</h2></div><div class="pt" id="torzs">${torzs || ""}</div><div class="pl" id="lab">${lab || ""}</div></section></div>`;
  if (vissza) $("#vissza").onclick = vissza;
}
const edzo = (fej, szoveg, j) => `<div class="edzo"><div class="bub" aria-live="polite">${fej ? `<strong>${j ? jel(j) : ""}${esc(fej)}</strong>` : ""}<div>${esc(szoveg)}</div></div></div>`;
const kot = o => Object.entries(o).forEach(([k, f]) => { const e = $("#" + k); if (e) e.onclick = f });
const lepj = (fen, u) => { const c = new Chess(fen); const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); return m && { fen: c.fen(), san: m.san, c } };

/* ---------- a tartalom a választott nyelven ---------- */
const tart = s => babuk(t1(s));
D.lecke.forEach(l => { l.nev = tart(l.nev); l.rovid = tart(l.rovid); l.szoveg = l.szoveg.map(tart) });
D.meg.forEach(m => { m.nev = tart(m.nev); m.miert = tart(m.miert); m.sor.forEach(x => x.m &&= tart(x.m)) });
const nyelvValaszto = () => `<select class="nyelv" aria-label="Language">${Object.entries(NYELVEK).map(([k, [n]]) => `<option value="${k}" ${k == LANG ? "selected" : ""}>${n}</option>`).join("")}</select>`;
document.addEventListener("change", e => { if (e.target.matches(".nyelv")) { try { localStorage.sakkedzo_nyelv = e.target.value } catch (x) { } location.href = location.pathname + "?lang=" + e.target.value } });

/* ---------- egy feladvány lejátszása ----------
   p: {f: fen, l: [lépések], r: pont}; az első lépés az ellenfélé */
function feladvany(p, { kesz, uzen }) {
  const en = p.f.split(" ")[1] == "w" ? "b" : "w"; let fen = p.f, i = 0, hiba = false, segit = 0, el = false;
  const allj = (o = {}) => T.set({ fen, ori: en, lep: i % 2 && !el ? en : null, ...o });
  const gep = () => { const u = p.l[i]; fen = lepj(fen, u).fen; i++; allj({ last: u, anim: u }) };
  T = new Tabla($("#tabla"), u => {
    const jo = p.l[i], r = lepj(fen, u), matt = r.c.in_checkmate();
    if (u.slice(0, 4) == jo.slice(0, 4) || matt) {
      fen = r.fen; i++; if (matt) i = p.l.length; el = i >= p.l.length; segit = 0; allj({ last: u, jel: [u.slice(2, 4), "legjobb"], anim: u });
      if (el) { johang(); kesz(!hiba) } else { uzen(tr`Jó lépés!`, tr`Folytasd, van még tovább.`, "legjobb"); T.o.lep = null; kesobb(gep, 450) }
    } else {
      const elso = !hiba; hiba = true; rosszhang(); T.set({ fen: r.fen, ori: en, last: u, jel: [u.slice(2, 4), "hiba"], anim: u });
      uzen(tr`Nem ez a legjobb`, tr`Nézd meg, mit válaszolhat az ellenfél, és próbáld újra.`, "hiba"); if (elso) kesz(false, true); kesobb(() => { if (!el) allj() }, 800)
    }
  });
  T.set({ fen, ori: en }); kesobb(gep, 500);
  return {
    en, segit() { if (el || !(i % 2)) return; if (!hiba) { hiba = true; kesz(false, true) } const u = p.l[i]; segit++; allj(segit > 1 ? { nyil: [[u, "#c8281e"]] } : { marks: { [u.slice(0, 2)]: "tipp" } }); uzen(tr`Segítség`, segit > 1 ? tr`Ide kell lépned.` : tr`Ezzel a bábuval lépj. Kattints még egyszer, ha a célt is látni akarod.`) },
    mutat() { if (el) return; if (!hiba) { hiba = true; kesz(false, true) } el = true; idok.forEach(clearTimeout); idok = []; const lej = () => { if (i >= p.l.length) { kesz(false); return } const u = p.l[i]; fen = lepj(fen, u).fen; i++; allj({ last: u, anim: u }); kesobb(lej, 800) }; lej() }
  }
}
const TEMA = Object.fromEntries(D.lecke.map(l => [l.id, l.nev]));

/* ---------- chess.com-adatok és elemzett játszmák ---------- */
let G = {}, lista = [], listaHiba = ""; try { G = JSON.parse(localStorage.sakkedzo_jatszmak || "{}"); for (const k in G) if (G[k].el?.v != 2) delete G[k] } catch (e) { }
const mentG = () => { const k = Object.keys(G).sort((a, b) => G[b].t - G[a].t); while (k.length) { try { localStorage.sakkedzo_jatszmak = JSON.stringify(G); return } catch (e) { delete G[k.pop()] } } };
const OLDAL = { chess: "Chess.com", lichess: "Lichess" }, oldalNev = () => OLDAL[S.oldal || "chess"];
const API = "https://api.chess.com/pub/player/", LAPI = "https://lichess.org/api/";
const leker = async (u, o) => { let r; try { r = await fetch(u, o) } catch (e) { throw new Error(tr`Nem érem el ezt az oldalt: ${oldalNev()}. Van internet?`) } if (r.status == 404) throw new Error(tr`Nincs ilyen nevű játékos itt: ${oldalNev()}.`); if (!r.ok) throw new Error(tr`A ${oldalNev()} most nem válaszol, próbáld újra pár perc múlva.`); return r };
async function profil(nev) {
  const n = encodeURIComponent(nev.toLowerCase()); let k;
  if (S.oldal == "lichess") { const p = (await (await leker(LAPI + "user/" + n)).json()).perfs || {}, f = ["rapid", "blitz", "bullet", "classical"].filter(x => p[x]?.games).sort((a, b) => (b == "rapid") - (a == "rapid") || p[b].games - p[a].games)[0]; S.rapid = f ? p[f].rating : 1000; S.csucs = 0; S.fajta = f ? f[0].toUpperCase() + f.slice(1) : "Rapid" }
  else { const s = await (await leker(API + n + "/stats")).json(); k = s.chess_rapid || s.chess_blitz || s.chess_bullet; S.rapid = k?.last?.rating || 800; S.csucs = k?.best?.rating || 0; S.fajta = s.chess_rapid ? "Rapid" : s.chess_blitz ? "Blitz" : "Bullet" }
  S.friss = Date.now(); ment();
}
async function jatszmaLista() {
  lista = []; const nev = encodeURIComponent(S.user.toLowerCase());
  if (S.oldal == "lichess") {
    const sz = await (await leker(LAPI + "games/user/" + nev + "?max=30&pgnInJson=true&opening=true&clocks=false&evals=false", { headers: { Accept: "application/x-ndjson" } })).text();
    lista = sz.trim().split("\n").filter(Boolean).map(x => JSON.parse(x)).filter(x => x.variant == "standard" && x.pgn && !x.initialFen).map(x => { const f = (p, sz) => [p.user?.name || (p.aiLevel ? "Stockfish " + p.aiLevel : "?"), p.rating || 0, x.winner == sz ? "win" : x.winner ? (x.status == "outoftime" ? "timeout" : "lost") : "draw"]; return { id: "l" + x.id, s: "lichess", url: "https://lichess.org/" + x.id, t: Math.round(x.lastMoveAt / 1000), w: f(x.players.white, "white"), b: f(x.players.black, "black"), pgn: x.pgn, eco: (x.opening?.name || "").slice(0, 60) } }); return;
  }
  const a = (await (await leker(API + nev + "/games/archives")).json()).archives.slice(-3).reverse();
  for (const u of a) { const g = (await (await leker(u)).json()).games.filter(x => x.rules == "chess" && x.pgn && !x.pgn.includes('[SetUp "1"]')).reverse(); lista.push(...g.map(x => ({ id: x.url.split("/").pop(), s: "chess", url: x.url, t: x.end_time, w: [x.white.username, x.white.rating, x.white.result], b: [x.black.username, x.black.rating, x.black.result], pgn: x.pgn, eco: (x.eco || /ECOUrl "([^"]+)/.exec(x.pgn)?.[1] || "").split("/").pop().replace(/-/g, " ").replace(/\s?\d+\..*$/, "").slice(0, 60) }))); if (lista.length >= 30) break }
  lista = lista.slice(0, 30);
}
const sajat = g => S.user && (g.s || "chess") == (S.oldal || "chess") && [g.w[0], g.b[0]].some(n => n.toLowerCase() == S.user.toLowerCase());
const kinek = g => { const v = g.w[0].toLowerCase() == S.user.toLowerCase(); return { szin: v ? "világos" : "sötét", en: v ? g.w : g.b, o: v ? g.b : g.w } };
const eredmeny = g => { const { en, o } = kinek(g); return en[2] == "win" ? "győzelem" : o[2] == "win" ? "vereség" : "döntetlen" };
const datum = t => new Date(t * 1000).toLocaleString(LANG, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
/* a tömör mentésből a megjelenítéshez szükséges alak */
function kibont(g) {
  const e = g.el, c = new Chess(), L = [{ cp: e.c0, ert: ertek(e.c0), fen: c.fen(), san: "" }], { szin, en, o } = kinek(g), hib = Object.fromEntries(e.h.map(h => [h.p, h]));
  e.s.forEach((s, i) => { const elo = c.fen(), m = c.move(s), x = e.J[i], u = uciS(m), l = { cp: x.c, ert: ertek(x.c), jel: x.q, san: s, uci: u, fen: c.fen() }; if (x.b && x.b != u) { l.jobb = x.b; l.jobbs = new Chess(elo).move(uciM(x.b))?.san } L.push(l) });
  const hibak = e.h.map(h => { const f = L[h.p - 1].fen, t = new Chess(f), v = []; for (const u of h.w) { const m = t.move(uciM(u)); if (!m) break; v.push(m.san) } return { id: g.id + "-" + h.p, ply: h.p, miert: szovegge(h.m), cimke: h.c, fen: f, szin, lepes: L[h.p].san, uci: L[h.p].uci, jobb: v[0], jobb_uci: h.j, jok: h.k.concat(h.j), valtozat: v.join(" "), nev: tr`${o[0]} ellen, ${Math.ceil(h.p / 2)}. lépés`, vege: datum(g.t) } });
  const er = eredmeny(g), nagy = e.J.filter((x, i) => (i % 2 == 0) == (szin == "világos") && x.q == "nagy hiba").length, zs = e.J.filter((x, i) => (i % 2 == 0) == (szin == "világos") && x.q == "zseniális").length;
  const ossz = [en[2] == "timeout" && tr`Lejárt az időd.`, zs && tr`Zseniális lépéseid száma: ${zs}.`, nagy ? tr`Nagy hibáid száma: ${nagy}.` : tr`Nagy hiba nélkül játszottál.`, hibak.length ? tr`Nyomd meg a lenti gombot, és végigvezetlek a fontos pillanatokon.` : tr`Szép játszma volt.`].filter(Boolean).join(" ");
  return { szin, elo: en[1], ellenfel: o[0], ellenfel_elo: o[1], eredmeny: er, pontossag: e.p[0], pontossag_ellen: e.p[1], lepesek: L, hibak, osszegzes: ossz, url: g.url };
}
let hibaTar = null; const hibak = () => hibaTar ||= Object.values(G).filter(sajat).sort((a, b) => b.t - a.t).flatMap(g => kibont(g).hibak);

/* ---------- elemzési sor (a háttérben is megy tovább) ---------- */
const varo = []; let folyik = null;
const allapot = (id, s) => { const e = document.querySelector(`[data-all="${id}"]`); if (e) e.innerHTML = s };
async function elemezd(g) {
  if (G[g.id] || varo.includes(g) || folyik == g) return; varo.push(g); allapot(g.id, tr`sorban áll…`); if (folyik) return;
  while (folyik = varo.shift()) { const x = folyik; try { const el = await jatszmaElemzes(x.pgnAdat || { pgn: x.pgn, white: { username: x.w[0] }, black: { username: x.b[0] } }, S.user, p => allapot(x.id, `<div class="csik" style="width:110px;height:8px"><b style="width:${p * 100}%"></b></div>`)); const { pgn, ...m } = x; G[x.id] = { ...m, el }; hibaTar = null; mentG(); allapot(x.id, `<b style="color:var(--fo)">${el.p[0]}%</b> ›`) } catch (e) { allapot(x.id, esc(e.message)) } } folyik = null;
}

/* ---------- első indulás ---------- */
/* kipróbálható állás a nyitóoldalon: egy valódi játszmából, a 24. Qxf7?? előtt */
function proba() {
  const F = "r5rk/2Q2p1p/p4b2/2N5/3P4/2P3P1/qP3P1P/3R1RK1 w - - 0 24", JO = ["b2b3", "c5e4", "c7f4", "c7c6", "f1e1", "c7b7", "d1d2", "c5d7", "d1a1", "d1e1", "d4d5"], uzen = (a, b, j) => { const u = $("#uz"); if (u) u.innerHTML = edzo(a, b, j) }, alap = () => { if ($("#uz")) T.set({ fen: F, ori: "w", lep: "w" }) };
  T = new Tabla($("#tabla"), u => { const r = lepj(F, u), k = u.slice(0, 4);
    if (JO.includes(k)) { johang(); T.set({ fen: r.fen, ori: "w", last: u, anim: u, jel: [u.slice(2, 4), "legjobb"] }); uzen(hu(r.san), tr`Jó lépés! Ilyen feladatokat kapsz a saját játszmáidból.`, "legjobb") }
    else { rosszhang(); T.set({ fen: r.fen, ori: "w", last: u, anim: u, jel: [u.slice(2, 4), k == "c7f7" ? "nagy hiba" : "hiba"], nyil: k == "c7f7" ? [["a2f7", "#c8281e"]] : [] }); k == "c7f7" ? uzen(hu(r.san), tr`A sötét vezér a tábla túlsó sarkából leüti. Próbáld újra!`, "nagy hiba") : uzen(tr`Van jobb`, tr`Gondold végig, mit fenyeget az ellenfél.`, "hiba"); kesobb(alap, k == "c7f7" ? 2600 : 1100) } });
  alap(); uzen(tr`Próbáld ki: világossal vagy, te jössz`, babuk(tr`Egy valódi játszmában itt Qxf7 jött, és elveszett a vezér. Te mit lépnél?`));
}

function belepo() {
  tisztit(); jeloltMenu(""); $("main").innerHTML = `<div class="lap nyito"><section><h1>${tr`Tanulj a saját hibáidból`}</h1><svg class="toll" viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 9C60 3 120 4 170 6s90 2 127-2M40 12c60-4 130-4 190-3"/></svg><p>${tr`Írd be a felhasználóneved, és megmutatom, hol vesztek el a játszmáid. Utána pont azt gyakorolhatod, ami hiányzik. Ingyenes, jelszó nem kell.`}</p>
  <form id="bf"><div class="valto">${Object.entries(OLDAL).map(([k, n]) => `<button type="button" class="${k == (S.oldal || "chess") ? "akt" : ""}" data-o="${k}">${n}</button>`).join("")}</div><div class="mezosor"><input id="bn" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="40" placeholder="${tr`Felhasználónév`}" aria-label="${tr`Felhasználónév`}" value="${esc(S.user || "")}"><button class="gz">${tr`Kezdjük!`}</button></div></form><p id="bh" role="alert"></p>
  <p class="szint">${tr`Nincs fiókod? Válaszd ki a szinted:`} ${[[tr`Most tanulom`, 600], [tr`Kezdő`, 900], [tr`Haladó`, 1300]].map(([a, p]) => `<button data-p="${p}">${a}</button>`).join(" ")}</p><p class="halk kicsi">${tr`Csak a nyilvános, befejezett játszmáidat olvasom. Minden adat a te böngésződben marad.`}</p>${nyelvValaszto()}</section>
  <section class="proba"><div class="tabla" id="tabla"></div><div id="uz"></div></section></div>`; proba(); document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { S.oldal = b.dataset.o; document.querySelectorAll("[data-o]").forEach(x => x.classList.toggle("akt", x == b)); $("#bn").focus() });
  $("#bf").onsubmit = async e => { e.preventDefault(); const n = $("#bn").value.trim(), b = $("#bf button"); if (!/^[\w-]{2,40}$/.test(n)) { $("#bh").textContent = tr`Ez nem tűnik felhasználónévnek.`; return } b.disabled = true; b.textContent = tr`Keresem…`; $("#bh").textContent = ""; try { await profil(n); S.user = n; S.indulo = S.rapid; S.cel = Math.ceil((S.rapid + 150) / 100) * 100; if (S.pr == 1000) S.pr = Math.max(600, Math.min(1700, S.rapid + 100)); S.kesz = true; hibaTar = null; lista = []; ment(); megy("jatszmak") } catch (x) { $("#bh").textContent = x.message; b.disabled = false; b.textContent = tr`Kezdjük!` } };
  document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { S.user = ""; S.pr = +b.dataset.p; S.rapid = 0; S.kesz = true; hibaTar = null; ment(); megy("kezdo") });
}

/* ---------- kezdőlap ---------- */
const NAPTERV = ["hangingPiece", "mateIn1", "fork", "pin", "backRankMate", "mateIn2", "defensiveMove"], CIMKE = { "ütésben hagyott bábu": [tr`Ütésben hagyod a bábuidat`, "hangingPiece"], "kihagyott ütés": [tr`Nem veszed el az ingyen anyagot`, "hangingPiece"], "villa": [tr`Belefutsz villákba`, "fork"], "kihagyott villa": [tr`Nem veszed észre a villát`, "fork"], "kihagyott matt": [tr`Kihagyod a mattot`, "mateIn1"], "mattba lépés": [tr`Mattba lépsz`, "defensiveMove"], "kihagyott taktika": [tr`Nem veszed észre a nyerő cselt`, "discoveredAttack"], "benézett taktika": [tr`Nem látod az ellenfél cselét`, "defensiveMove"] };
function gyengeseg() { const d = {}; hibak().forEach(h => { if (CIMKE[h.cimke]) d[h.cimke] = (d[h.cimke] || 0) + 1 }); return Object.entries(d).sort((a, b) => b[1] - a[1]) }
function kezdo() {
  if (!S.kesz) return belepo(); const n = mai(), r = S.rapid, gy = gyengeseg(), tid = gy.length && n.l < 1 && new Date().getDay() % 2 ? CIMKE[gy[0][0]][1] : NAPTERV[(new Date().getDay() + 6) % 7], tl = D.lecke.find(l => l.id == tid), db = Object.values(G).filter(sajat).length, vesz = Object.values(G).filter(g => sajat(g) && kinek(g).en[2] == "timeout").length;
  const F = [["", tr`15 feladvány`, tr`Ma: ${n.f} / 15`, n.f >= 15, () => megy("feladvany")], ["", tr`Lecke: ${tl.nev}`, tr`Rövid magyarázat és 8 feladat`, n.l >= 1, () => lecke(tl)], ["", tr`1 megnyitás fejből`, tr`Ma: ${n.m} / 1`, n.m >= 1, () => megy("megnyitas")]];
  if (S.user) F.splice(1, 0, db ? ["", tr`3 saját hibád`, tr`Ma: ${n.h} / 3 · a te játszmáidból`, n.h >= 3, () => megy("hibaim")] : ["", tr`Elemezd az első játszmádat`, tr`Ebből lesznek a személyes feladataid`, false, () => megy("jatszmak")]);
  const kesz = F.filter(f => f[3]).length, bas = Math.min(S.indulo || r, r) - 50, sz = Math.max(4, Math.min(100, (r - bas) / (S.cel - bas) * 100));
  $("main").innerHTML = `<div class="lap"><h1>${S.user ? tr`Szia, ${esc(S.user)}!` : tr`Szia!`}</h1>${r ? "" : `<p class="halk">${tr`Napi 20-30 perc elég, ha rendszeres.`}</p>`}<div class="fejlec">${r ? `<div><span>${tr`${S.fajta} pontod`}</span><b>${r}</b></div><div><span>${tr`Következő célod`}</span><b>${S.cel} <button class="gs kicsi" id="cp" aria-label="${tr`Magasabb cél`}">+100</button></b><div class="csik"><b style="width:${sz}%"></b></div></div>` : ""}<div><span>${tr`feladványpont`}</span><b>${S.pr}</b></div><div><span>${tr`nap egymás után`}</span><b>${sorozat()}</b></div></div>
  <h2 style="margin:24px 0 4px">${tr`Mai edzés · ${kesz} / ${F.length}`}</h2>${F.map((f, i) => `<button class="fel" data-i="${i}"><div><h3>${f[1]}</h3><p class="halk kicsi">${f[2]}</p></div><span class="pipa ${f[3] ? "k" : ""}">${f[3] ? "✓" : ""}</span></button>`).join("")}
  ${gy.length ? `<h2 style="margin:26px 0 8px">${tr`Ezen múlnak a játszmáid`}</h2><p class="halk kicsi" style="margin-bottom:8px">${tr`Elemzett játszmáid: ${db}`}</p>${gy.slice(0, 3).map(([c, k]) => `<button class="fel" data-l="${CIMKE[c][1]}"><span class="nagy" style="font-size:1.4rem;color:var(--fo);width:44px">${k}×</span><div><h3>${CIMKE[c][0]}</h3><p class="halk kicsi">${tr`Gyakorold: ${D.lecke.find(l => l.id == CIMKE[c][1]).nev}`}</p></div>›</button>`).join("")}` : ""}${vesz ? `<div class="kartya" style="margin-top:8px"><p>${tr`Idő miatt elvesztett játszmáid: ${vesz}. Próbálj hosszabb játszmát, például 15 perc + 10 másodpercet.`}</p></div>` : ""}
  <div class="lablec"><button class="gs kicsi" id="hg">${S.hang ? tr`Hang: be` : tr`Hang: ki`}</button><button class="gs kicsi" id="fv">${S.user ? tr`Másik fiók` : tr`Fiók megadása`}</button>${TAMOGATAS.length ? `<button class="gs kicsi" id="tg">${tr`Támogatás`}</button>` : ""}<button class="gs kicsi" id="nj">${tr`Névjegy`}</button>${nyelvValaszto()}</div></div>`;
  document.querySelectorAll("[data-i]").forEach(b => b.onclick = F[b.dataset.i][4]); document.querySelectorAll("[data-l]").forEach(b => b.onclick = () => lecke(D.lecke.find(l => l.id == b.dataset.l))); kot({ hg() { S.hang = !S.hang; ment(); kezdo() }, fv: belepo, nj: nevjegy, tg: tamogatas, cp() { S.cel += 100; ment(); kezdo() } });
  if (S.user && Date.now() - (S.friss || 0) > 6e5) profil(S.user).then(() => { if ($("#cp")) kezdo() }).catch(() => { S.friss = Date.now() });
}
function tamogatas() { $("main").innerHTML = `<div class="lap belep"><h1>${tr`Tetszik az oldal?`}</h1><p class="halk" style="max-width:480px">${tr`Minden funkció ingyenes, és az is marad. Ha segített, és szeretnéd, hogy tovább fejlődjön, itt tudsz támogatni. Teljesen önkéntes.`}</p>${TAMOGATAS.map(([n, u]) => `<a class="gz" style="min-width:260px;margin-top:14px" href="${u}" target="_blank" rel="noopener">${n}</a>`).join("")}<p class="halk kicsi" style="margin-top:18px">${tr`A fizetés a szolgáltató saját oldalán történik, mi nem látjuk a kártyaadataidat.`}</p></div>`; scrollTo(0, 0) }
function nevjegy() { $("main").innerHTML = `<div class="lap" style="max-width:700px"><h1>${tr`Névjegy`}</h1><div class="kartya" style="display:block;margin-top:16px"><p>${tr`Ingyenes sakkedző. Az elemzés a te készülékeden fut, a haladásod a böngésződben marad, szerverre semmit nem küldünk. A játszmáidat a Chess.com és a Lichess nyilvános adataiból olvassuk, kizárólag a befejezetteket.`}</p><p style="margin-top:10px">${tr`Ez az oldal független, nem áll kapcsolatban a Chess.com-mal vagy a Lichess-szel.`}</p><h3 style="margin-top:16px">${tr`Amire épül`}</h3><p>${tr`Sakkmotor:`} <a href="https://github.com/nmrugg/stockfish.js">Stockfish.js 19</a> (<a href="motor/LICENC-GPL3.txt">GPL-3.0</a>), ${tr`eredeti:`} <a href="https://github.com/official-stockfish/Stockfish">Stockfish</a><br>${tr`Feladványok és megnyitásnevek:`} <a href="https://database.lichess.org/">Lichess</a> (CC0)<br>${tr`Bábuk:`} Colin M.L. Burnett (<a href="https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces">GPL / CC BY-SA 3.0</a>)<br>${tr`Szabályok:`} <a href="https://github.com/jhlywa/chess.js">chess.js</a> (BSD)</p></div></div>`; scrollTo(0, 0) }

/* ---------- feladványok ---------- */
let pmod = "ertek", ptema = "", eredm = [];
const valaszt = (r, tema) => { const jo = D.fel.filter(p => (!tema || p.t.includes(tema)) && !S.latott[p.i]); let k = jo.filter(p => Math.abs(p.r - r) < 90); if (!k.length) k = jo.sort((a, b) => Math.abs(a.r - r) - Math.abs(b.r - r)).slice(0, 20); if (!k.length) { S.latott = {}; return valaszt(r, tema) } return veletlen(k) };
function feladvanyok() {
  tisztit(); keret({ cim: tr`Feladványok` }); let akt, p, ert, kezd;
  const uzen = (a, b, j) => { const u = $("#uz"); if (u) u.innerHTML = edzo(a, b, j) };
  const pontok = d => { $("#pp").innerHTML = `${S.pr} ${d ? `<span style="font-size:1.1rem;color:${d > 0 ? "var(--zold)" : "var(--piros)"}">${d > 0 ? "+" : ""}${d}</span>` : ""}`; $("#ut").innerHTML = Array.from({ length: 10 }, (_, i) => { const e = eredm.slice(-(eredm.length % 10 || (eredm.length && kezd ? 10 : 0)))[i]; return `<span class="${e == null ? "" : e ? "ok" : "no"}">${e == null ? i + 1 : e ? "✓" : "✕"}</span>` }).join("") };
  function uj() {
    tisztit(); ert = false; kezd = false; p = valaszt(S.pr, ptema); S.latott[p.i] = 1;
    $("#torzs").innerHTML = `<div id="uz"></div><div style="text-align:center"><div class="halk kicsi">${tr`Feladványpontod`}</div><div class="nagy" id="pp"></div></div><div class="ut-l" id="ut" style="justify-content:center"></div><p class="halk kicsi" id="inf" style="text-align:center"></p><select id="tm" aria-label="${tr`Téma`}"><option value="">${tr`Vegyes feladványok`}</option>${D.lecke.map(l => `<option value="${l.id}" ${l.id == ptema ? "selected" : ""}>${l.nev}</option>`).join("")}</select><button class="gs" id="ru">${tr`Villám: 3 perc, 3 hiba (rekord: ${S.rush})`}</button>`;
    $("#lab").innerHTML = `<div class="sor"><button class="gs" id="sg">${tr`Segítség`}</button><button class="gs" id="mg">${tr`Megoldás`}</button></div>`;
    akt = feladvany(p, { uzen, kesz(jo, menet) { if (!ert) { ert = true; const v = 1 / (1 + 10 ** ((p.r - S.pr) / 400)), d = Math.round(24 * ((jo ? 1 : 0) - v)) || (jo ? 1 : -1); S.pr += d; S.max = Math.max(S.max, S.pr); eredm.push(jo); kezd = true; if (jo) mai().f++; ment(); pontok(d) } if (!menet) vege(jo) } });
    uzen(akt.en == "w" ? tr`Világos lép` : tr`Sötét lép`, tr`Keresd meg a legjobb lépést! Először a sakkokat, aztán az ütéseket nézd.`); pontok();
    kot({ sg: akt.segit, mg: akt.mutat, ru: rush }); $("#tm").onchange = e => { ptema = e.target.value; uj() };
  }
  function vege(jo) { const t = p.t.map(x => TEMA[x]).filter(Boolean).slice(0, 3).join(", "); uzen(jo ? tr`Megoldva!` : tr`Ezt még gyakoroljuk`, jo ? tr`Szép munka, elsőre megtaláltad.` : tr`Nézd meg még egyszer, melyik minta volt benne.`, jo ? "nagyszerű" : "hiba"); $("#inf").textContent = `${tr`Nehézség: ${p.r}`}${t ? " · " + tr`Téma` + ": " + t : ""}`; $("#lab").innerHTML = `<button class="gz" id="kv">${tr`Következő feladvány`}</button><button class="gs" id="ug">${tr`Még egyszer`}</button>`; kot({ kv: uj, ug() { tisztit(); const q = p; akt = feladvany(q, { uzen, kesz(j, m) { if (!m) vege(j) } }); uzen(tr`Még egyszer`, tr`Játszd le újra fejből.`) } }) }
  uj();
}
function rush() {
  tisztit(); keret({ cim: tr`Villám`, vissza: feladvanyok }); let pont = 0, h = 0, ido = 180, r = 600, elt = false;
  const uzen = (a, b, j) => { const u = $("#uz"); if (u) u.innerHTML = edzo(a, b, j) }, ora = () => { const e = $("#ora"); if (e) e.textContent = `${Math.floor(ido / 60)}:${String(ido % 60).padStart(2, "0")}` };
  $("#torzs").innerHTML = `<div id="uz"></div><div class="sor" style="text-align:center"><div><div class="nagy" id="ora"></div><div class="halk kicsi">${tr`idő`}</div></div><div><div class="nagy" id="po">0</div><div class="halk kicsi">${tr`megoldva`}</div></div></div><div class="ut-l" id="hb" style="justify-content:center"></div>`; $("#lab").innerHTML = `<button class="gs" id="ki">${tr`Befejezem`}</button>`;
  const vege = () => { if (elt) return; elt = true; tisztit(); T.o.lep = null; const uj = pont > S.rush; if (uj) S.rush = pont; ment(); uzen(uj ? tr`Új rekord!` : tr`Vége!`, tr`Megoldott feladványok: ${pont}. Rekordod: ${S.rush}.`, uj ? "zseniális" : "jó"); $("#lab").innerHTML = `<button class="gz" id="uj">${tr`Még egyszer`}</button>`; $("#uj").onclick = rush };
  $("#ki").onclick = vege; const uj = () => { idok.forEach(clearTimeout); idok = []; const p = valaszt(r, ""); S.latott[p.i] = 1; const a = feladvany(p, { uzen() { }, kesz(jo, menet) { if (elt) return; if (menet) { h++; $("#hb").innerHTML += '<span class="no">✕</span>'; T.o.lep = null; if (h >= 3) return vege(); idok.forEach(clearTimeout); idok = []; kesobb(uj, 700) } else if (jo) { pont++; r += 35; mai().f++; ment(); $("#po").textContent = pont; $("#hb").innerHTML += '<span class="ok">✓</span>'; kesobb(uj, 350) } } }); uzen(a.en == "w" ? tr`Világos lép` : tr`Sötét lép`, tr`Gyorsan, de pontosan! Három hiba után vége.`) };
  ora(); oraId = setInterval(() => { ido--; ora(); if (ido <= 0) vege() }, 1000); uj();
}

/* ---------- leckék ---------- */
const peldaKep = l => { const p = D.fel.filter(p => p.t.includes(l.id)).sort((a, b) => a.r - b.r)[0]; return mini(lepj(p.f, p.l[0]).fen, p.f.split(" ")[1] == "w" ? "b" : "w") };
function leckek() {
  tisztit(); $("main").innerHTML = `<div class="lap"><h1>${tr`Leckék`}</h1><p class="halk">${tr`Haladj sorban. Minden leckében rövid magyarázat van, egy példa és 8 feladat.`}</p><div class="racs">${D.lecke.map((l, i) => `<button class="kartya" data-i="${i}">${peldaKep(l)}<div style="flex:1"><h3>${i + 1}. ${l.nev}</h3><p class="halk kicsi">${l.rovid}</p><div class="csik" style="height:6px;margin-top:8px"><b style="width:${(S.lecke[l.id] || 0) / 8 * 100}%"></b></div></div></button>`).join("")}</div></div>`;
  document.querySelectorAll(".kartya").forEach(b => b.onclick = () => lecke(D.lecke[b.dataset.i]));
}
function lecke(l) {
  tisztit(); jeloltMenu("lecke"); keret({ cim: l.nev, vissza: leckek });
  const P = D.fel.filter(p => p.t.includes(l.id)).sort((a, b) => a.r - b.r), pelda = P[0], uzen = (a, b, j) => { const u = $("#uz"); if (u) u.innerHTML = edzo(a, b, j) }; let o = 0;
  const bemutat = () => { idok.forEach(clearTimeout); idok = []; const en = pelda.f.split(" ")[1] == "w" ? "b" : "w"; let f = pelda.f, i = 0; T = new Tabla($("#tabla"), () => { }); T.set({ fen: f, ori: en }); const lej = () => { if (i >= pelda.l.length) return; const u = pelda.l[i]; f = lepj(f, u).fen; i++; T.set({ fen: f, ori: en, last: u, anim: u, jel: i % 2 ? null : [u.slice(2, 4), "legjobb"] }); if (i < pelda.l.length && i % 2) T.set({ ...T.o, anim: null, nyil: [[pelda.l[i], "#2f8a3e"]] }); kesobb(lej, 1600) }; kesobb(lej, 900) };
  const lap = () => { $("#torzs").innerHTML = `<div id="uz"></div><p class="halk kicsi">${tr`A táblán egy valódi példa megy.`}</p>`; uzen(`${o + 1} / ${l.szoveg.length}`, l.szoveg[o]); $("#lab").innerHTML = `<div class="sor"><button class="gs" id="el" ${o ? "" : "disabled"}>${tr`Vissza`}</button><button class="gs" id="ism">${tr`Példa újra`}</button></div><button class="gz" id="to">${o < l.szoveg.length - 1 ? tr`Tovább` : tr`Kezdjük a feladatokat`}</button>`; kot({ el() { o--; lap() }, ism: bemutat, to() { if (o < l.szoveg.length - 1) { o++; lap() } else feladat() } }) };
  function feladat() {
    const F = []; for (let i = 0; i < 8; i++) { const cel = Math.max(600, S.pr - 250) + i * 45, k = P.filter(p => !F.includes(p) && p != pelda).sort((a, b) => Math.abs(a.r - cel) - Math.abs(b.r - cel)).slice(0, 8); F.push(veletlen(k)) } let i = 0; const er = [];
    const uj = () => { tisztit(); if (i >= 8) { const jo = er.filter(Boolean).length; S.lecke[l.id] = Math.max(S.lecke[l.id] || 0, jo); tett("l"); uzen(jo > 6 ? tr`Kész a lecke!` : tr`Végigértél!`, tr`${jo} / 8 elsőre.` + " " + (jo > 6 ? tr`Ez a minta már megy.` : tr`Csináld meg holnap újra, akkor ragad meg.`), jo > 6 ? "zseniális" : "jó"); $("#lab").innerHTML = `<button class="gz" id="t">${tr`Leckékhez`}</button><button class="gs" id="u">${tr`Még 8 feladat`}</button>`; kot({ t: leckek, u: feladat }); return }
      $("#torzs").innerHTML = `<div id="uz"></div><div class="ut-l">${F.map((_, k) => `<span class="${k < i ? (er[k] ? "ok" : "no") : k == i ? "most" : ""}">${k < i ? (er[k] ? "✓" : "✕") : k + 1}</span>`).join("")}</div>`; $("#lab").innerHTML = `<div class="sor"><button class="gs" id="sg">${tr`Segítség`}</button><button class="gs" id="mg">${tr`Megoldás`}</button></div>`;
      const a = feladvany(F[i], { uzen, kesz(jo, menet) { er[i] ??= jo; if (menet) return; uzen(er[i] ? tr`Helyes!` : tr`Megvan a megoldás`, l.rovid, er[i] ? "nagyszerű" : "jó"); $("#lab").innerHTML = `<button class="gz" id="kv">${tr`Tovább`}</button>`; $("#kv").onclick = () => { i++; uj() } } }); uzen(a.en == "w" ? tr`Világos lép` : tr`Sötét lép`, tr`Minta: ${l.nev}`); kot({ sg: a.segit, mg: a.mutat }) }; uj();
  }
  bemutat(); lap();
}

/* ---------- megnyitások ---------- */
const csil = id => { const n = S.csillag[id] || 0; return "★".repeat(n) + "☆".repeat(3 - n) };
function megnyitasok() {
  tisztit(); const cs = (c, k) => `<h2 style="margin-top:22px">${c}</h2><div class="racs">${D.meg.map((m, i) => m.szin == k ? `<button class="kartya" data-i="${i}">${mini(m.sor.at(-1).fen, k == "világos" ? "w" : "b")}<div><h3>${m.nev}</h3><p style="color:var(--sarga)">${csil(m.id)}</p></div></button>` : "").join("")}</div>`;
  $("main").innerHTML = `<div class="lap"><h1>${tr`Megnyitások`}</h1><p class="halk">${tr`Gyakori, jól tanulható megnyitások. Előbb nézd végig, aztán játszd le fejből.`}</p>${cs(tr`Világossal`, "világos")}${cs(tr`Sötéttel`, "sötét")}</div>`;
  document.querySelectorAll(".kartya").forEach(b => b.onclick = () => megnyitas(D.meg[b.dataset.i], false));
}
function megnyitas(m, gyak) {
  tisztit(); const en = m.szin == "világos" ? "w" : "b"; keret({ cim: m.nev, vissza: megnyitasok }); let n = 0, rontott = false, seg = 0;
  const uzen = (a, b, j) => $("#uz").innerHTML = edzo(a, b, j), lista = v => { $("#ll").innerHTML = m.sor.slice(0, v).map((s, i) => (i % 2 ? "" : `<span class="halk">${i / 2 + 1}.</span>`) + `<button data-n="${i + 1}" class="${i + 1 == n ? "most" : ""}">${hu(s.san)}</button>`).join("") };
  $("#torzs").innerHTML = `<div class="sor"><button class="gs ${gyak ? "" : "akt"}" id="mt">${tr`Tanulom`}</button><button class="gs ${gyak ? "akt" : ""}" id="mg">${tr`Fejből`}</button></div><div id="uz"></div><div class="lep" id="ll"></div>`; kot({ mt: () => megnyitas(m, false), mg: () => megnyitas(m, true) });
  const fen = () => n ? m.sor[n - 1].fen : m.sor[0].elotte;
  if (!gyak) {
    const all = k => { const el = k == n + 1; n = Math.max(0, Math.min(m.sor.length, k)); const s = m.sor[n - 1], kov = m.sor[n]; T.set({ fen: fen(), ori: en, last: s?.uci, anim: el && s ? s.uci : null, nyil: kov?.sajat ? [[kov.uci, "#2f8a3e"]] : [] }); if (!s) uzen(tr`Miről szól?`, m.miert); else uzen(`${Math.ceil(n / 2)}${n % 2 ? "." : "..."} ${hu(s.san)}`, s.sajat ? s.m : tr`Az ellenfél lépése.` + (kov ? " " + tr`A zöld nyíl a te válaszod.` : ""), s.sajat ? "könyv" : null); lista(m.sor.length); document.querySelectorAll("#ll button").forEach(b => b.onclick = () => all(+b.dataset.n)); $("#to").textContent = n < m.sor.length ? tr`Tovább` : tr`Most fejből!` };
    T = new Tabla($("#tabla"), () => { }); $("#lab").innerHTML = `<div class="sor"><button class="gs" id="el">${tr`‹ Vissza`}</button><button class="gs" id="ej">${tr`Elölről`}</button></div><button class="gz" id="to">${tr`Tovább`}</button>`; const tov = () => n < m.sor.length ? all(n + 1) : megnyitas(m, true); kot({ el: () => all(n - 1), ej: () => all(0), to: tov }); document.onkeydown = e => { if (e.key == "ArrowRight") tov(); if (e.key == "ArrowLeft") all(n - 1) }; all(0); return;
  }
  const vege = () => { S.csillag[m.id] = rontott ? Math.max(0, (S.csillag[m.id] || 0) - 1) : Math.min(3, (S.csillag[m.id] || 0) + 1); if (!rontott) tett("m"); ment(); johang(); uzen(rontott ? tr`Végigértél` : tr`Hibátlan!`, rontott ? tr`Volt benne hiba vagy segítség. Próbáld meg újra!` : tr`Kaptál egy csillagot: ${csil(m.id)}`, rontott ? "jó" : "zseniális"); $("#lab").innerHTML = `<button class="gz" id="kv">${tr`Következő megnyitás`}</button><button class="gs" id="u">${tr`Még egyszer`}</button>`; kot({ kv() { const i = D.meg.indexOf(m), r = [...D.meg.slice(i + 1), ...D.meg.slice(0, i)]; megnyitas(r.reduce((a, b) => (S.csillag[b.id] || 0) < (S.csillag[a.id] || 0) ? b : a), true) }, u: () => megnyitas(m, true) }) };
  const lep = o => { const s = m.sor[n - 1]; T.set({ fen: fen(), ori: en, last: s?.uci, anim: s?.uci, lep: m.sor[n]?.sajat ? en : null, ...o }); lista(n); if (n >= m.sor.length) return vege(); if (!m.sor[n].sajat) kesobb(() => { n++; seg = 0; lep() }, 550) };
  T = new Tabla($("#tabla"), u => { const s = m.sor[n]; if (s.uci.slice(0, 4) == u.slice(0, 4)) { n++; seg = 0; uzen(hu(s.san), s.m, "könyv"); lep({ jel: [u.slice(2, 4), "könyv"] }) } else { rontott = true; rosszhang(); uzen(tr`Nem ez a lépés`, tr`Gondolj a tervre, vagy kérj segítséget.`, "hiba"); T.set({ fen: fen(), ori: en, lep: en, marks: { [u.slice(2, 4)]: "ro" } }) } });
  $("#lab").innerHTML = `<button class="gs" id="sg">${tr`Segítség`}</button>`; $("#sg").onclick = () => { const s = m.sor[n]; if (!s?.sajat) return; rontott = true; seg++; T.set({ fen: fen(), ori: en, lep: en, ...(seg > 1 ? { nyil: [[s.uci, "#c8281e"]] } : { marks: { [s.uci.slice(0, 2)]: "tipp" } }) }) }; uzen(tr`Játszd le fejből!`, m.miert); lep({ anim: null });
}

/* ---------- saját hibák ---------- */
const legkevesbe = l => l.reduce((a, b) => (S.csillag[b.id] || 0) < (S.csillag[a.id] || 0) ? b : a);
const ures = (cim, szoveg, gomb, f) => { $("main").innerHTML = `<div class="lap belep"><h1>${cim}</h1><p class="halk" style="max-width:460px">${szoveg}</p><button class="gz" id="ug" style="margin-top:18px">${gomb}</button></div>`; $("#ug").onclick = f };
function hibaim() { tisztit(); if (!S.user) return ures(tr`Saját hibáid`, tr`Itt a saját játszmáidból kapsz feladatokat. Ehhez add meg a felhasználóneved.`, tr`Megadom`, belepo); if (!hibak().length) return ures(tr`Még nincs miből gyakorolni`, tr`Elemezz legalább egy játszmát, és a hibáidból itt feladatok lesznek.`, tr`Játszmáimhoz`, () => megy("jatszmak")); hiba(legkevesbe(hibak())) }
function hiba(h) {
  tisztit(); jeloltMenu("hibaim"); keret({ cim: tr`Saját hibáim`, felso: esc(h.nev), also: `<span class="halk">${h.vege}</span>` }); const en = h.szin == "világos" ? "w" : "b"; let ront = false, seg = 0, el = false;
  const uzen = (a, b, j) => $("#uz").innerHTML = edzo(a, b, j); $("#torzs").innerHTML = `<div id="uz"></div><div class="lista">${hibak().map((x, i) => `<button data-i="${i}" ${x == h ? 'style="background:var(--kartya)"' : ""}>${esc(x.nev)}<span class="j">${csil(x.id)}</span></button>`).join("")}</div>`; document.querySelectorAll(".lista button").forEach(b => b.onclick = () => hiba(hibak()[b.dataset.i]));
  const vege = u => { el = true; S.csillag[h.id] = ront ? Math.max(0, (S.csillag[h.id] || 0) - 1) : Math.min(3, (S.csillag[h.id] || 0) + 1); tett("h"); johang(); uzen(hu(h.jobb) + (u && u != h.jobb_uci.slice(0, 4) ? " " + tr`(a tiéd is jó)` : ""), h.miert, "legjobb"); $("#lab").innerHTML = `<p class="halk kicsi">${tr`A játszmában: ${hu(h.lepes)}. Jobb folytatás: ${hu(h.valtozat)}`}</p><button class="gz" id="kv">${tr`Következő`}</button>`; $("#kv").onclick = () => { const i = hibak().indexOf(h), r = [...hibak().slice(i + 1), ...hibak().slice(0, i)]; hiba(legkevesbe(r.length ? r : hibak())) } };
  T = new Tabla($("#tabla"), u => { const k = u.slice(0, 4), r = lepj(h.fen, u); if (h.jok.some(j => j.slice(0, 4) == k)) { T.set({ fen: r.fen, ori: en, last: u, anim: u, jel: [u.slice(2, 4), "legjobb"] }); vege(k) } else { ront = true; rosszhang(); T.set({ fen: r.fen, ori: en, last: u, anim: u, jel: [u.slice(2, 4), "hiba"] }); uzen(k == h.uci.slice(0, 4) ? tr`Ezt lépted a játszmában is` : tr`Van jobb`, k == h.uci.slice(0, 4) ? tr`Pont ez volt a hiba. Keress mást!` : tr`Gondold végig, mit fenyeget az ellenfél.`, "hiba"); kesobb(() => { if (!el) T.set({ fen: h.fen, ori: en, lep: en }) }, 900) } });
  T.set({ fen: h.fen, ori: en, lep: en }); uzen(en == "w" ? tr`Világossal vagy, te jössz` : tr`Sötéttel vagy, te jössz`, tr`Itt hibáztál a játszmában. Találd meg a jobb lépést!`); $("#lab").innerHTML = `<button class="gs" id="sg">${tr`Segítség`}</button>`; $("#sg").onclick = () => { ront = true; seg++; T.set({ fen: h.fen, ori: en, lep: en, ...(seg > 1 ? { nyil: [[h.jobb_uci, "#c8281e"]] } : { marks: { [h.jobb_uci.slice(0, 2)]: "tipp" } }) }) };
}

/* ---------- játszmák ---------- */
function jatszmak() {
  tisztit(); if (!S.user) return ures(tr`A játszmáid elemzése`, tr`Add meg a felhasználóneved, és megmutatom, melyik lépésed volt jó, melyik hiba, és miért.`, tr`Megadom`, belepo);
  const rajz = () => { const M = new Map([...Object.values(G).filter(sajat), ...lista.filter(g => !G[g.id])].map(g => [g.id, g])), L = [...M.values()].sort((a, b) => b.t - a.t);
    $("main").innerHTML = `<div class="lap"><div class="merf" style="align-items:center;gap:12px;flex-wrap:wrap"><div><h1>${tr`Játszmáim`}</h1><p class="halk">${listaHiba ? esc(listaHiba) : lista.length ? tr`Kattints egy játszmára. Egy elemzés kb. 20 másodperc, a te gépeden fut.` : tr`Betöltöm a játszmáidat…`}</p></div><button class="gz" id="ot" ${lista.some(g => !G[g.id]) ? "" : "disabled"}>${tr`Elemezd az utolsó ötöt`}</button></div>${L.map(g => { const { szin, o } = kinek(g), e = eredmeny(g); return `<button class="fel" data-id="${esc(g.id)}"><span class="ik" style="width:40px">${babu(szin == "világos" ? "wP" : "bP")}</span><div style="min-width:0"><h3>${esc(o[0])} (${o[1]})</h3><p class="halk kicsi">${datum(g.t)} · ${esc(g.eco)}</p></div><div style="flex:none;text-align:right"><h3 style="color:${e == "győzelem" ? "var(--zold)" : e == "vereség" ? "var(--piros)" : "var(--halk)"}">${t1(e)}</h3><div class="kicsi" data-all="${esc(g.id)}">${G[g.id] ? `<b style="color:var(--fo)">${G[g.id].el.p[0]}%</b> ›` : folyik?.id == g.id || varo.some(v => v.id == g.id) ? tr`sorban áll…` : tr`Elemzés ›`}</div></div></button>` }).join("")}</div>`;
    document.querySelectorAll("[data-id]").forEach(b => b.onclick = async () => { const id = b.dataset.id; if (G[id]) return jatszma(kibont(G[id])); elemezd(lista.find(g => g.id == id)) }); $("#ot").onclick = () => lista.filter(g => !G[g.id]).slice(0, 5).forEach(elemezd) };
  rajz(); if (!lista.length) jatszmaLista().then(() => { listaHiba = lista.length ? "" : tr`Az utolsó hónapokban nem találtam játszmát.` }).catch(e => { listaHiba = e.message }).then(() => { if ($("#ot")) rajz() });
}
function jatszma(j) {
  tisztit(); const L = j.lepesek, en = j.szin == "világos" ? "w" : "b", te = `${tr`Te`} (${j.elo})`, o = `${j.ellenfel} (${j.ellenfel_elo})`; let n = 0, ori = en;
  keret({ cim: tr`Játszmaelemzés`, vissza: jatszmak, sav: true, felso: esc(o), also: te }); const H = Object.fromEntries(j.hibak.map(h => [h.ply, h])), W = 300, x = i => i / (L.length - 1) * W;
  const db = (k, s) => L.filter((l, i) => i && (i % 2 == 1) == s && l.jel == k).length, v = en == "w";
  $("#torzs").innerHTML = `<div id="uz"></div><svg class="graf" id="gr" viewBox="0 0 ${W} 84" preserveAspectRatio="none"><path fill="#fff" d="M0 84${L.map((l, i) => `L${x(i)} ${84 - nyeres(l.cp) * .84}`).join("")}L${W} 84Z"/>${L.map((l, i) => ["zseniális", "nagyszerű", "hiba", "nagy hiba", "elszalasztott"].includes(l.jel) ? `<ellipse cx="${x(i)}" cy="${84 - nyeres(l.cp) * .84}" rx="2.4" ry="3" fill="${JEL[l.jel][1]}"/>` : "").join("")}<line id="gv" y1="0" y2="84" stroke="#c8281e" stroke-width="1.5"/></svg><div class="stat" id="st"><span></span><b>${tr`Te`}</b><span></span><b class="kicsi" style="overflow:hidden;text-overflow:ellipsis">${esc(j.ellenfel)}</b><b>${tr`Pontosság`}</b><span class="doboz ${v ? "" : "f"}">${j.pontossag}</span><span></span><span class="doboz ${v ? "f" : ""}">${j.pontossag_ellen}</span>${Object.keys(JEL).map(k => `<span>${t1(k)}</span><b style="color:${JEL[k][1]}">${db(k, v)}</b>${jel(k)}<b style="color:${JEL[k][1]}">${db(k, !v)}</b>`).join("")}</div><div class="lep" id="ll">${L.slice(1).map((l, i) => (i % 2 ? "" : `<span class="halk">${i / 2 + 1}.</span>`) + `<button data-n="${i + 1}">${jel(l.jel)}${hu(l.san)}</button>`).join("")}</div>`;
  $("#lab").innerHTML = `<div class="sor"><button class="gs" id="a0" aria-label="${tr`Elejére`}">|‹</button><button class="gs" id="a1" aria-label="${tr`Előző`}">‹</button><button class="gs" id="a2" aria-label="${tr`Következő`}">›</button><button class="gs" id="a3" aria-label="${tr`Végére`}">›|</button><button class="gs" id="a4" aria-label="${tr`Tábla fordítása`}">⇅</button><button class="gs" id="a5" aria-label="${tr`Kép megosztása`}"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13V2M6 6l4-4 4 4M3 10v8h14v-8"/></svg></button></div><button class="gz" id="kh">${tr`Következő fontos pillanat`}</button>`; T = new Tabla($("#tabla"), () => { });
  const all = k => {
    const e = k == n + 1; n = Math.max(0, Math.min(L.length - 1, k)); const l = L[n], h = H[n], rossz = ["pontatlanság", "hiba", "nagy hiba", "elszalasztott"].includes(l.jel); T.set({ fen: l.fen, ori, last: l.uci, anim: e ? l.uci : null, jel: l.jel ? [l.uci.slice(2, 4), l.jel] : null, nyil: rossz && l.jobb ? [[l.jobb, "#2f8a3e"]] : [] });
    const w = nyeres(l.cp); $("#sav").innerHTML = `<b style="height:${ori == "w" ? w : 100 - w}%;${ori == "w" ? "" : "background:#1b2d69"}"></b><i class="${(l.cp >= 0) == (ori == "w") ? "" : "f"}" style="color:${l.cp >= 0 ? "#1b2d69" : "#fdf8e1"}">${l.ert.replace(/[+-]/, "")}</i>`; $("#sav").style.background = ori == "w" ? "#1b2d69" : "#fdf8e1";
    $("#uz").innerHTML = !n ? edzo(t1(j.eredmeny).replace(/^./, c => c.toUpperCase()), j.osszegzes) : edzo(`${Math.ceil(n / 2)}${n % 2 ? "." : "..."} ${hu(l.san)}: ${t1(l.jel)}`, h ? h.miert : rossz && l.jobbs ? tr`Jobb volt: ${hu(l.jobbs)} (zöld nyíl).` : l.jel == "zseniális" ? tr`Áldozat, és ez volt a legjobb!` : l.jel == "nagyszerű" ? tr`Ez volt az egyetlen igazán jó lépés.` : l.jel == "könyv" ? tr`Ismert megnyitási lépés.` : tr`Értékelés: ${l.ert}`, l.jel);
    $("#gv").setAttribute("x1", x(n)); $("#gv").setAttribute("x2", x(n)); document.querySelectorAll("#ll button").forEach(b => b.classList.toggle("most", +b.dataset.n == n)); $("#st").style.display = n ? "none" : ""; const m = $("#ll .most"), t = $("#torzs"); if (m) t.scrollTop = m.offsetTop - t.offsetTop - t.clientHeight * .7; else t.scrollTop = 0
  };
  document.querySelectorAll("#ll button").forEach(b => b.onclick = () => all(+b.dataset.n)); $("#gr").onclick = e => { const r = $("#gr").getBoundingClientRect(); all(Math.round((e.clientX - r.left) / r.width * (L.length - 1))) };
  kot({ a0: () => all(0), a1: () => all(n - 1), a2: () => all(n + 1), a3: () => all(1e4), a5() { const l = L[n]; kepMegoszt({ fen: l.fen, ori, last: l.uci, jel: l.jel, san: n ? `${Math.ceil(n / 2)}${n % 2 ? "." : "..."} ${hu(l.san)}` : "", pont: j.pontossag }) }, a4() { ori = ori == "w" ? "b" : "w"; $("#felso").textContent = ori == en ? o : te; $("#also").textContent = ori == en ? te : o; all(n) }, kh() { const k = L.findIndex((l, i) => i > n && H[i] || i > n && ["zseniális", "nagyszerű", "hiba", "nagy hiba", "elszalasztott"].includes(l.jel)); all(k < 0 ? 0 : k) } }); document.onkeydown = e => { if (e.key == "ArrowRight") all(n + 1); if (e.key == "ArrowLeft") all(n - 1) }; all(0);
}

/* ---------- megosztható kép (1080 × 1920, név nélkül) ---------- */
async function kepMegoszt({ fen, ori, last, jel: j, san, pont }) {
  const c = document.createElement("canvas"), x = c.getContext("2d"), B = 1000, X = 40, Y = 520, m = B / 8; c.width = 1080; c.height = 1920;
  x.fillStyle = "#f7e9a0"; x.fillRect(0, 0, 1080, 1920); x.textAlign = "center"; const ir = (s, y, f, sz, w = 800) => { x.font = `${w} ${f}px Archivo,"Segoe UI",sans-serif`; while (x.measureText(s).width > 1000 && f > 24) x.font = `${w} ${f -= 4}px Archivo,"Segoe UI",sans-serif`; x.fillStyle = sz; x.fillText(s, 540, y) };
  const cim = j ? t1(j).replace(/^./, a => a.toUpperCase()) : tr`Pontosság` + ": " + pont + "%"; ir(cim + (j ? " " + JEL[j][0] : ""), 260, 110, j ? JEL[j][1] : "#1b2d69"); if (san) ir(san, 390, 84, "#1b2d69");
  const hely = q => { const a = q.charCodeAt(0) - 97, b = 8 - q[1]; return ori == "w" ? [a, b] : [7 - a, 7 - b] };
  for (let b = 0; b < 8; b++) for (let a = 0; a < 8; a++) { x.fillStyle = (a + b) % 2 ? "#8298cb" : "#fdf8e1"; x.fillRect(X + a * m, Y + b * m, m, m) }
  if (last) for (const q of [last.slice(0, 2), last.slice(2, 4)]) { const [a, b] = hely(q); x.fillStyle = "rgba(240,190,40,.6)"; x.fillRect(X + a * m, Y + b * m, m, m) }
  const kep = p => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="125" height="125" viewBox="0 0 45 45">${document.getElementById("p-" + p).innerHTML}</svg>`) });
  const tar = {}; for (const [b, r] of new Chess(fen).board().entries()) for (const [a, p] of r.entries()) if (p) { const k = p.color + p.type.toUpperCase(), [u, v] = hely("abcdefgh"[a] + (8 - b)); x.drawImage(tar[k] ||= await kep(k), X + u * m, Y + v * m, m, m) }
  if (j && last) { const [a, b] = hely(last.slice(2, 4)), px = Math.min(1030, X + (a + 1) * m), py = Y + b * m + 8; x.beginPath(); x.arc(px, py, 38, 0, 7); x.fillStyle = JEL[j][1]; x.fill(); x.fillStyle = "#fff"; x.font = '800 40px Archivo,"Segoe UI",sans-serif'; x.fillText(JEL[j][0], px, py + 14) }
  if (j) ir(tr`Pontosság` + ": " + pont + "%", 1645, 60, "#1b2d69", 700); ir(t1(NEV) + " · " + location.host + location.pathname.replace(/\/(index\.html)?$/, ""), 1780, 46, "#c8281e", 700);
  const bl = await new Promise(r => c.toBlob(r, "image/png")), f = new File([bl], "chess.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [f] }) && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ files: [f] }) } catch (e) { } } else { const a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = "chess.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
  return bl.size;
}

/* ---------- játék a gép ellen, végjátékok ---------- */
const SZINT = [[tr`Kezdő`, 0, 1, tr`Sokat hibázik`], [tr`Könnyű`, 3, 3, tr`Néha hibázik`], [tr`Közepes`, 8, 6, tr`Kb. klubjátékos`], [tr`Nehéz`, 16, 11, tr`Nagyon erős`]];
const VEG = [[tr`Vezérrel matt`, "8/8/8/4k3/8/8/8/3QK3 w - - 0 1", tr`Szorítsd a királyt a tábla szélére a vezérrel, aztán hozd oda a királyodat. Vigyázz a pattra!`], [tr`Bástyával matt`, "8/8/8/4k3/8/8/8/R3K3 w - - 0 1", tr`A bástya elvág egy sort, a királyod szemből segít, így szorítod a szélre.`], [tr`Két bástyával matt`, "8/8/8/4k3/8/8/8/RR2K3 w - - 0 1", tr`Létra: a két bástya felváltva veszi el a sorokat.`], [tr`Király és gyalog`, "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1", tr`A királyod a gyalog előtt áll, ez nyerő állás. Kísérd be a gyalogot az átváltozásig!`]];
function gep() {
  tisztit(); $("main").innerHTML = `<div class="lap"><h1>${tr`Játék a gép ellen`}</h1><p class="halk">${tr`A Stockfish motor ellen játszol, a szintedhez lassítva.`}</p><div class="racs">${SZINT.map(([a, , , l], s) => `<div class="kartya" style="display:block"><h3>${a}</h3><p class="halk kicsi">${l}</p><div class="sor" style="margin-top:10px"><button class="gs" data-s="${s}" data-c="w">${tr`Világossal`}</button><button class="gs" data-s="${s}" data-c="b">${tr`Sötéttel`}</button></div></div>`).join("")}</div><h2 style="margin-top:26px">${tr`Végjátékok`}</h2><p class="halk">${tr`Nyerő állásból indulsz, a gép a legjobban védekezik.`}</p><div class="racs">${VEG.map((v, i) => `<button class="kartya" data-v="${i}">${mini(v[1])}<div><h3>${v[0]}</h3><p class="halk kicsi">${v[2]}</p></div></button>`).join("")}</div></div>`;
  document.querySelectorAll("[data-s]").forEach(b => b.onclick = () => parti(new Chess().fen(), b.dataset.c, SZINT[b.dataset.s])); document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { const v = VEG[b.dataset.v]; parti(v[1], "w", [tr`Gép`, 20, 12], v) });
}
function parti(kezd, en, sz, v) {
  tisztit(); keret({ cim: v ? v[0] : tr`Játék a gép ellen`, vissza: gep, felso: `${tr`Gép`} (${sz[0]})`, also: tr`Te` }); const g = new Chess(kezd); let kor = 0; $("#torzs").innerHTML = '<div id="uz"></div><div class="lep" id="ll"></div>'; const uzen = (a, b, j) => $("#uz").innerHTML = edzo(a, b, j), doboz = $("#uz");
  const rajz = u => { T.set({ fen: g.fen(), ori: en, lep: g.turn() == en && !g.game_over() ? en : null, last: u, anim: u }); $("#ll").innerHTML = g.history().map((s, i) => (i % 2 ? "" : `<span class="halk">${i / 2 + 1}.</span>`) + `<span style="padding:3px 8px">${hu(s)}</span>`).join(""); $("#torzs").scrollTop = 1e6;
    if (g.game_over()) { const m = g.in_checkmate(), ny = m && g.turn() != en; ny ? johang() : rosszhang(); uzen(ny ? tr`Matt, nyertél!` : m ? tr`Mattot kaptál` : tr`Döntetlen`, ny ? tr`Szép munka!` : m ? tr`Nézd meg, hol nyílt ki a királyod.` : g.in_stalemate() ? tr`Patt: nem volt szabályos lépés.` : tr`Nincs elég anyag, vagy ismétlődött az állás.`, ny ? "zseniális" : "jó") }
    else if (g.turn() != en) { const k = ++kor, kezdet = Date.now(); motor.lep(g.fen(), sz[1], sz[2]).then(x => kesobb(() => { if (k != kor || doboz != $("#uz")) return; g.move(uciM(x)); rajz(x) }, Math.max(0, 450 - Date.now() + kezdet))).catch(e => uzen(tr`Hiba`, e.message, "hiba")) } };
  T = new Tabla($("#tabla"), u => { g.move(uciM(u)); rajz(u) }); $("#lab").innerHTML = `<div class="sor"><button class="gs" id="vv">${tr`Visszavonás`}</button><button class="gs" id="uj">${tr`Új játék`}</button></div>`; kot({ vv() { kor++; if (!g.history().length) return; if (g.turn() == en) g.undo(); g.undo(); rajz() }, uj: () => parti(kezd, en, sz, v) }); uzen(tr`Hajrá!`, v ? v[2] : tr`Lépés előtt nézd meg, mit támad az ellenfél utolsó lépése.`); rajz();
}

/* ---------- menü ---------- */
const MENU = { kezdo: ["", tr`Kezdőlap`, kezdo], feladvany: ["", tr`Feladványok`, feladvanyok], lecke: ["", tr`Leckék`, leckek], megnyitas: ["", tr`Megnyitások`, megnyitasok], hibaim: ["", tr`Hibáim`, hibaim], jatszmak: ["", tr`Játszmáim`, jatszmak], gep: ["", tr`Játék`, gep] };
function jeloltMenu(k) { document.querySelectorAll("nav button").forEach(b => b.classList.toggle("akt", b.dataset.k == k)) }
function megy(k) { tisztit(); jeloltMenu(k); MENU[k][2](); scrollTo(0, 0) }
$("nav").innerHTML = `<div class="logo">${NEV}<i>??</i></div><div class="fulek">` + Object.entries(MENU).map(([k, v]) => `<button data-k="${k}">${v[1]}</button>`).join("") + "</div>"; document.querySelectorAll("nav button").forEach(b => b.onclick = () => megy(b.dataset.k)); document.title = t1(NEV) + ": " + tr`Tanulj a saját hibáidból`; megy("kezdo");

if ("serviceWorker" in navigator && location.protocol == "https:") navigator.serviceWorker.register("sw.js");
