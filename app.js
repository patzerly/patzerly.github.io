"use strict";
const $ = s => document.querySelector(s), hu = s => (s || "").replace(/[KQRBN](?=[a-h1-8x+#\s]|$)/g, c => BETU[c]);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const babu = p => `<svg viewBox="0 0 45 45"><use href="#p-${p}"/></svg>`;
/* lépésminősítések: [szövegjel, szín, ikon]; az ikonok saját rajzok */
const FELK = x => `<path d="M${x - 2} 2.6h4l-.8 9.6h-2.4z"/><circle cx="${x}" cy="15.8" r="1.9"/>`, KERD = x => `<path d="M${x - 3.3} 6.8a3.3 3.3 0 1 1 5.1 2.8C${x + .6} 10.4 ${x} 11 ${x} 12.6" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="${x}" cy="16.2" r="1.7"/>`, VON = (d, w) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const JEL = { "zseniális": ["!!", "#1fb5a0", FELK(6.4) + FELK(13.6)], "nagyszerű": ["!", "#4f8fd6", FELK(10)], "legjobb": ["★", "#6fae3d", '<path d="M10 1.6l2.5 5.4 5.9.7-4.4 4 1.2 5.8L10 14.6l-5.2 2.9L6 11.7l-4.4-4 5.9-.7z"/>'], "kiváló": ["", "#7bb84a", '<path d="M2.6 9h3.2v8.2H2.6zM7 9.3L10 2.6c1.7 0 2.6 1.3 2.2 2.9L11.6 8H16c1.3 0 2 1 1.7 2.1l-1.5 5.6c-.3 1-1 1.5-1.9 1.5H9c-1.1 0-2-.5-2-1.5z"/>'], "jó": ["✓", "#8fae72", VON("M4 10.8l4 4L16 5.6", 3)], "könyv": ["", "#c99a6b", '<path d="M9.2 5.4C7.4 4 4.8 3.6 2 3.8v11.4c2.8-.2 5.4.2 7.2 1.6zM10.8 5.4C12.6 4 15.2 3.6 18 3.8v11.4c-2.8-.2-5.4.2-7.2 1.6z"/>'], "pontatlanság": ["?!", "#e8b71f", KERD(6.2) + FELK(14.8)], "hiba": ["?", "#f0923f", KERD(10)], "elszalasztott": ["✕", "#f0685c", VON("M5 5l10 10M15 5L5 15", 3.2)], "nagy hiba": ["??", "#e8382a", KERD(5.6) + KERD(14)] };
const jel = j => JEL[j] ? `<span class="jel" title="${t1(j)}" style="background:${JEL[j][1]}"><svg viewBox="0 0 20 20" fill="#fff" aria-hidden="true">${JEL[j][2]}</svg></span>` : "";
const veletlen = t => t[Math.floor(Math.random() * t.length)], ma = () => new Date().toLocaleDateString("sv");

/* ---------- mentés ---------- */
let S = { pr: 1000, max: 1000, latott: {}, nap: {}, lecke: {}, csillag: {}, rush: 0, hang: true, kesz: false, user: "" };
const ELSO = (() => { try { return !!localStorage.sakkedzo } catch (e) { return false } })(); // járt-e már itt ez a készülék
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

/* ---------- közös keret ---------- */
let T, idok = [], oraId; const kesobb = (f, t) => idok.push(setTimeout(f, t)), tisztit = () => { idok.forEach(clearTimeout); idok = []; clearInterval(oraId); document.onkeydown = null };
function keret({ cim, ikon, vissza, torzs, lab, felso = "", also = "", sav }) {
  $("main").innerHTML = `<div class="jatek"><div><div class="nev" id="felso">${felso}</div><div class="${sav ? "tsor" : ""}">${sav ? '<div class="sav" id="sav"></div>' : ""}<div class="tabla" id="tabla"></div></div><div class="nev" id="also">${also}</div></div>
  <section class="panel"><div class="pf">${vissza ? `<button class="v" id="vissza" aria-label="${tr`Vissza`}">‹</button>` : ""}<span style="font-size:1.5rem">${ikon}</span><h2>${esc(cim)}</h2></div><div class="pt" id="torzs">${torzs || ""}</div><div class="pl" id="lab">${lab || ""}</div></section></div>`;
  if (vissza) $("#vissza").onclick = vissza;
}
const edzo = (fej, szoveg, j) => `<div class="edzo"><img class="arc" src="avatar.svg" alt=""><div class="bub" aria-live="polite">${fej ? `<strong>${j ? jel(j) : ""}${esc(fej)}</strong>` : ""}<div>${esc(szoveg)}</div></div></div>`;
const kot = o => Object.entries(o).forEach(([k, f]) => { const e = $("#" + k); if (e) e.onclick = f });
/* nyomva tartva ismétel; billentyűzetről egy kattintás egy lépés */
const nyomva = (id, f) => { const b = $("#" + id); let t; const le = () => { clearTimeout(t); t = 0 }, ism = () => { if (!b.isConnected) return; f(); t = setTimeout(ism, 120) }; b.onpointerdown = e => { if (e.button) return; f(); clearTimeout(t); t = setTimeout(ism, 380) }; b.onpointerup = b.onpointerleave = b.onpointercancel = le; b.onclick = e => { if (!e.detail) f() }; b.oncontextmenu = e => e.preventDefault() };
const lepj = (fen, u) => { const c = new Chess(fen); const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); return m && { fen: c.fen(), san: m.san, c } };

/* ---------- a tartalom a választott nyelven ---------- */
const tart = s => babuk(t1(s));
D.lecke.forEach(l => { l.nev = tart(l.nev); l.rovid = tart(l.rovid); l.szoveg = l.szoveg.map(tart) });
D.meg.forEach(m => { m.nev = tart(m.nev); m.miert = tart(m.miert); m.sor.forEach(x => x.m &&= tart(x.m)) });
const nyelvValaszto = () => `<label class="nyv"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3.4 3 4.6 6 4.6 9.5s-1.2 6.5-4.6 9.5c-3.4-3-4.6-6-4.6-9.5S8.6 5.5 12 2.5z"/></svg><select class="nyelv" aria-label="Language">${Object.entries(NYELVEK).map(([k, [n]]) => `<option value="${k}" ${k == LANG ? "selected" : ""}>${n}</option>`).join("")}</select></label>`;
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
    en, segit() { if (el || !(i % 2)) return; if (!hiba) { hiba = true; kesz(false, true) } const u = p.l[i]; segit++; allj(segit > 1 ? { nyil: [[u, "#ffaa00"]] } : { marks: { [u.slice(0, 2)]: "tipp" } }); uzen(tr`Segítség`, segit > 1 ? tr`Ide kell lépned.` : tr`Ezzel a bábuval lépj. Kattints még egyszer, ha a célt is látni akarod.`) },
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
  const uj = []; const nev = encodeURIComponent(S.user.toLowerCase());
  if (S.oldal == "lichess") {
    const sz = await (await leker(LAPI + "games/user/" + nev + "?max=30&pgnInJson=true&opening=true&clocks=false&evals=false&lastFen=true", { headers: { Accept: "application/x-ndjson" } })).text();
    lista = sz.trim().split("\n").filter(Boolean).map(x => JSON.parse(x)).filter(x => x.variant == "standard" && x.pgn && !x.initialFen).map(x => { const f = (p, sz) => [p.user?.name || (p.aiLevel ? "Stockfish " + p.aiLevel : "?"), p.rating || 0, x.winner == sz ? "win" : x.winner ? (x.status == "outoftime" ? "timeout" : x.status == "resign" ? "resigned" : x.status == "mate" ? "checkmated" : "lost") : "draw"]; return { id: "l" + x.id, s: "lichess", url: "https://lichess.org/" + x.id, t: Math.round(x.lastMoveAt / 1000), w: f(x.players.white, "white"), b: f(x.players.black, "black"), pgn: x.pgn, fen: x.lastFen || "", eco: (x.opening?.name || "").slice(0, 60) } }); return;
  }
  const a = (await (await leker(API + nev + "/games/archives")).json()).archives.slice(-3).reverse();
  for (const u of a) { const g = (await (await leker(u)).json()).games.filter(x => x.rules == "chess" && x.pgn && !x.pgn.includes('[SetUp "1"]')).reverse(); uj.push(...g.map(x => ({ id: x.url.split("/").pop(), s: "chess", url: x.url, t: x.end_time, w: [x.white.username, x.white.rating, x.white.result], b: [x.black.username, x.black.rating, x.black.result], pgn: x.pgn, fen: x.fen || "", eco: (x.eco || /ECOUrl "([^"]+)/.exec(x.pgn)?.[1] || "").split("/").pop().replace(/-/g, " ").replace(/\s?\d+\..*$/, "").slice(0, 60) }))); if (uj.length >= 30) break }
  lista = uj.slice(0, 30);
}
const sajat = g => S.user && (g.s || "chess") == (S.oldal || "chess") && [g.w[0], g.b[0]].some(n => n.toLowerCase() == S.user.toLowerCase());
const kinek = g => { const v = g.w[0].toLowerCase() == S.user.toLowerCase(); return { szin: v ? "világos" : "sötét", en: v ? g.w : g.b, o: v ? g.b : g.w } };
const eredmeny = g => { const { en, o } = kinek(g); return en[2] == "win" ? "győzelem" : o[2] == "win" ? "vereség" : "döntetlen" };
const datum = t => new Date(t * 1000).toLocaleString(LANG, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
/* a tömör mentésből a megjelenítéshez szükséges alak */
function kibont(g) {
  const e = g.el, c = new Chess(), L = [{ cp: e.c0, ert: ertek(e.c0), fen: c.fen(), san: "" }], { szin, en, o } = kinek(g), hib = Object.fromEntries(e.h.map(h => [h.p, h]));
  e.s.forEach((s, i) => { const elo = c.fen(), m = c.move(s), x = e.J[i], u = uciS(m), l = { cp: x.c, ert: ertek(x.c), jel: x.q, san: s, uci: u, fen: c.fen(), m }; if (x.b && x.b != u) { l.jobb = x.b; l.jobbs = new Chess(elo).move(uciM(x.b))?.san } L.push(l) });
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
  while (folyik = varo.shift()) { const x = folyik; try { const el = await jatszmaElemzes(x.pgnAdat || { pgn: x.pgn, white: { username: x.w[0] }, black: { username: x.b[0] } }, S.user, p => allapot(x.id, `<div class="csik" style="width:110px;height:8px"><b style="width:${p * 100}%"></b></div>`)); const { pgn, ...m } = x; G[x.id] = { ...m, el }; hibaTar = null; mentG(); allapot(x.id, allas(x)) } catch (e) { allapot(x.id, esc(e.message)) } } folyik = null;
}

/* ---------- első indulás ---------- */
const fejresz = (cim, alatta = "") => `<header class="hero">${nyelvValaszto()}<div><img class="felirat" src="nev-sotet.svg" alt="Patzerly Chess"><h1>${cim}</h1>${alatta}</div><img class="gyalog" src="gyalog.svg" alt=""></header>`;
function belepo() {
  tisztit(); jeloltMenu(""); $("main").innerHTML = `<div class="lap belep">${fejresz(tr`Tanulj a saját hibáidból`)}<p class="halk" style="font-size:1.08rem;max-width:560px">${tr`Írd be a felhasználóneved, és megmutatom, hol vesztek el a játszmáid. Utána pont azt gyakorolhatod, ami hiányzik. Ingyenes, jelszó nem kell.`}</p>
  <div class="sor" style="max-width:520px;width:100%;margin-top:18px">${Object.entries(OLDAL).map(([k, n]) => `<button class="gs ${k == (S.oldal || "chess") ? "akt" : ""}" data-o="${k}">${n}</button>`).join("")}</div><form id="bf"><input id="bn" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="40" placeholder="${tr`Felhasználónév`}" aria-label="${tr`Felhasználónév`}" value="${esc(S.user || "")}"><button class="gz">${tr`Kezdjük!`}</button></form><p id="bh" role="alert" style="color:#ff8d7e;min-height:1.6em"></p>
  <h3>${tr`Nincs fiókod? Válaszd ki a szinted:`}</h3><div class="sor" style="max-width:520px;width:100%;margin-top:10px">${[[tr`Most tanulom`, 600], [tr`Kezdő`, 900], [tr`Haladó`, 1300]].map(([a, p]) => `<button class="gs" data-p="${p}">${a}</button>`).join("")}</div><p class="halk kicsi" style="margin-top:20px;max-width:520px">${tr`Csak a nyilvános, befejezett játszmáidat olvasom. Minden adat a te böngésződben marad.`}</p></div>`; document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { S.oldal = b.dataset.o; document.querySelectorAll("[data-o]").forEach(x => x.classList.toggle("akt", x == b)); $("#bn").focus() });
  $("#bf").onsubmit = async e => { e.preventDefault(); const n = $("#bn").value.trim(), b = $("#bf button"); if (!/^[\w-]{2,40}$/.test(n)) { $("#bh").textContent = tr`Ez nem tűnik felhasználónévnek.`; return } b.disabled = true; b.textContent = tr`Keresem…`; $("#bh").textContent = ""; try { await profil(n); S.user = n; S.indulo = S.rapid; S.cel = Math.ceil((S.rapid + 150) / 100) * 100; if (S.pr == 1000) S.pr = Math.max(600, Math.min(1700, S.rapid + 100)); S.kesz = true; hibaTar = null; lista = []; listaHiba = ""; ment(); megy("kezdo") } catch (x) { $("#bh").textContent = x.message; b.disabled = false; b.textContent = tr`Kezdjük!` } };
  document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { S.user = ""; S.pr = +b.dataset.p; S.rapid = 0; S.kesz = true; hibaTar = null; ment(); megy("kezdo") });
}

/* ---------- kezdőlap ---------- */
const NAPTERV = ["hangingPiece", "mateIn1", "fork", "pin", "backRankMate", "mateIn2", "defensiveMove"], CIMKE = { "ütésben hagyott bábu": [tr`Ütésben hagyod a bábuidat`, "hangingPiece"], "kihagyott ütés": [tr`Nem veszed el az ingyen anyagot`, "hangingPiece"], "villa": [tr`Belefutsz villákba`, "fork"], "kihagyott villa": [tr`Nem veszed észre a villát`, "fork"], "kihagyott matt": [tr`Kihagyod a mattot`, "mateIn1"], "mattba lépés": [tr`Mattba lépsz`, "defensiveMove"], "kihagyott taktika": [tr`Nem veszed észre a nyerő cselt`, "discoveredAttack"], "benézett taktika": [tr`Nem látod az ellenfél cselét`, "defensiveMove"] };
function gyengeseg() { const d = {}; hibak().forEach(h => { if (CIMKE[h.cimke]) d[h.cimke] = (d[h.cimke] || 0) + 1 }); return Object.entries(d).sort((a, b) => b[1] - a[1]) }
function kezdo() {
  if (!S.kesz) return belepo(); honnan = "kezdo"; const n = mai(), r = S.rapid, gy = gyengeseg(), tid = gy.length && n.l < 1 && new Date().getDay() % 2 ? CIMKE[gy[0][0]][1] : NAPTERV[(new Date().getDay() + 6) % 7], tl = D.lecke.find(l => l.id == tid), db = Object.values(G).filter(sajat).length, vesz = Object.values(G).filter(g => sajat(g) && kinek(g).en[2] == "timeout").length;
  const F = [["🧩", tr`15 feladvány`, tr`Ma: ${n.f} / 15`, n.f >= 15, () => megy("feladvany")], ["🎓", tr`Lecke: ${tl.nev}`, tr`Rövid magyarázat és 8 feladat`, n.l >= 1, () => lecke(tl)], ["📖", tr`1 megnyitás fejből`, tr`Ma: ${n.m} / 1`, n.m >= 1, () => megy("megnyitas")]];
  if (S.user && db) F.unshift(["🔁", tr`3 saját hibád`, tr`Ma: ${n.h} / 3 · a te játszmáidból`, n.h >= 3, () => megy("hibaim")]);
  const kesz = F.filter(f => f[3]).length, bas = Math.min(S.indulo || r, r) - 50, sz = Math.max(4, Math.min(100, (r - bas) / (S.cel - bas) * 100)), L = mind().slice(0, 5);
  $("main").innerHTML = `<div class="lap" id="otthon">${fejresz(S.user ? tr`Szia, ${esc(S.user)}!` : tr`Szia!`, r ? `<div class="cel"><div class="merf"><span>${tr`${S.fajta} pontod`}: <b>${r}</b></span><span>${tr`Következő célod`}: <b style="color:var(--fo)">${S.cel}</b> <button class="gs kicsi" id="cp" aria-label="${tr`Magasabb cél`}">+100</button></span></div><div class="csik"><b style="width:${sz}%"></b></div></div>` : "")}
  ${S.user ? `<div class="merf jfej"><div><h2>${tr`Az utolsó játszmáid`}</h2><p class="halk kicsi">${listaHiba ? esc(listaHiba) : lista.length ? tr`Kattints egy játszmára. Egy elemzés kb. 20 másodperc, a te gépeden fut.` : tr`Betöltöm a játszmáidat…`}</p></div><button class="gz" id="ot" ${lista.some(g => !G[g.id]) ? "" : "disabled"}>${tr`Elemezd az utolsó ötöt`}</button></div><div class="jracs">${L.map(jkartya).join("")}${L.length ? `<button class="jk mindj" id="mj">${tr`Összes játszmám`} ›</button>` : ""}</div>` : `<div class="kartya" style="display:block"><h2>${tr`A játszmáid elemzése`}</h2><p class="halk" style="margin:6px 0 14px">${tr`Add meg a felhasználóneved, és megmutatom, melyik lépésed volt jó, melyik hiba, és miért.`}</p><button class="gz" id="mg">${tr`Megadom`}</button></div>`}
  ${gy.length ? `<h2 style="margin:26px 0 8px">${tr`Ezen múlnak a játszmáid`}</h2><p class="halk kicsi" style="margin-bottom:8px">${tr`Elemzett játszmáid: ${db}`}</p>${gy.slice(0, 3).map(([c, k]) => `<button class="fel" data-l="${CIMKE[c][1]}"><span class="nagy" style="font-size:1.4rem;color:var(--fo);width:44px">${k}×</span><div><h3>${CIMKE[c][0]}</h3><p class="halk kicsi">${tr`Gyakorold: ${D.lecke.find(l => l.id == CIMKE[c][1]).nev}`}</p></div>›</button>`).join("")}` : ""}${vesz ? `<div class="kartya" style="margin-top:8px"><span class="ik">⏱️</span><p>${tr`Idő miatt elvesztett játszmáid: ${vesz}. Próbálj hosszabb játszmát, például 15 perc + 10 másodpercet.`}</p></div>` : ""}
  <details class="rejt" ${S.user ? "" : "open"}><summary>${tr`Mai edzés · ${kesz} / ${F.length}`}<span class="halk">🔥 ${sorozat()} · 🧩 ${S.pr}</span></summary>${F.map((f, i) => `<button class="fel" data-i="${i}"><span class="ik">${f[0]}</span><div><h3>${f[1]}</h3><p class="halk kicsi">${f[2]}</p></div><span class="pipa ${f[3] ? "k" : ""}">${f[3] ? "✓" : ""}</span></button>`).join("")}</details>
  <div class="lablec"><button class="gs kicsi" id="hg">${S.hang ? tr`Hang: be` : tr`Hang: ki`}</button><button class="gs kicsi" id="fv">${S.user ? tr`Másik fiók` : tr`Fiók megadása`}</button><button class="gs kicsi" id="nj">${tr`Névjegy`}</button></div></div>`;
  document.querySelectorAll("[data-i]").forEach(b => b.onclick = F[b.dataset.i][4]); document.querySelectorAll("[data-l]").forEach(b => b.onclick = () => lecke(D.lecke.find(l => l.id == b.dataset.l))); jkot(); kot({ hg() { S.hang = !S.hang; ment(); kezdo() }, fv: belepo, mg: belepo, nj: nevjegy, mj: () => megy("jatszmak"), cp() { S.cel += 100; ment(); kezdo() } });
  const ujra = () => { if ($("#otthon")) { const ny = $(".rejt").open, y = scrollY; kezdo(); $(".rejt").open = ny; scrollTo(0, y) } }; if (S.user) { betolt(ujra); if (Date.now() - (S.friss || 0) > 6e5) profil(S.user).then(ujra).catch(() => { S.friss = Date.now() }) }
}
function tamogatas() { $("main").innerHTML = `<div class="lap belep"><div style="font-size:3.4rem">☕</div><h1>${tr`Tetszik az oldal?`}</h1><p class="halk" style="max-width:480px">${tr`Minden funkció ingyenes, és az is marad. Ha segített, és szeretnéd, hogy tovább fejlődjön, itt tudsz támogatni. Teljesen önkéntes.`}</p>${TAMOGATAS.map(([n, u]) => `<a class="gz" style="text-decoration:none;color:#2a1c04;min-width:260px;margin-top:14px" href="${u}" target="_blank" rel="noopener">${n}</a>`).join("")}<p class="halk kicsi" style="margin-top:18px">${tr`A fizetés a szolgáltató saját oldalán történik, mi nem látjuk a kártyaadataidat.`}</p></div>`; scrollTo(0, 0) }
function nevjegy() { $("main").innerHTML = `<div class="lap" style="max-width:700px"><h1>${tr`Névjegy`}</h1><div class="kartya" style="display:block;margin-top:16px"><p>${tr`Ingyenes sakkedző. Az elemzés a te készülékeden fut, a haladásod a böngésződben marad. Csak a látogatások számát mérjük, név és süti nélkül. A játszmáidat a Chess.com és a Lichess nyilvános adataiból olvassuk, kizárólag a befejezetteket.`}</p><p style="margin-top:10px">${tr`Ez az oldal független, nem áll kapcsolatban a Chess.com-mal vagy a Lichess-szel.`}</p><h3 style="margin-top:16px">${tr`Amire épül`}</h3><p>${tr`Sakkmotor:`} <a href="https://github.com/nmrugg/stockfish.js">Stockfish.js 19</a> (<a href="motor/LICENC-GPL3.txt">GPL-3.0</a>), ${tr`eredeti:`} <a href="https://github.com/official-stockfish/Stockfish">Stockfish</a><br>${tr`Feladványok és megnyitásnevek:`} <a href="https://database.lichess.org/">Lichess</a> (CC0)<br>${tr`Bábuk:`} Colin M.L. Burnett (<a href="https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces">GPL / CC BY-SA 3.0</a>)<br>${tr`Szabályok:`} <a href="https://github.com/jhlywa/chess.js">chess.js</a> (BSD)</p></div></div>`; scrollTo(0, 0) }

/* ---------- feladványok ---------- */
let pmod = "ertek", ptema = "", eredm = [];
const valaszt = (r, tema) => { const jo = D.fel.filter(p => (!tema || p.t.includes(tema)) && !S.latott[p.i]); let k = jo.filter(p => Math.abs(p.r - r) < 90); if (!k.length) k = jo.sort((a, b) => Math.abs(a.r - r) - Math.abs(b.r - r)).slice(0, 20); if (!k.length) { S.latott = {}; return valaszt(r, tema) } return veletlen(k) };
function feladvanyok() {
  tisztit(); keret({ cim: tr`Feladványok`, ikon: "🧩" }); let akt, p, ert, kezd;
  const uzen = (a, b, j) => { const u = $("#uz"); if (u) u.innerHTML = edzo(a, b, j) };
  const pontok = d => { $("#pp").innerHTML = `${S.pr} ${d ? `<span style="font-size:1.1rem;color:${d > 0 ? "var(--zold)" : "var(--piros)"}">${d > 0 ? "+" : ""}${d}</span>` : ""}`; $("#ut").innerHTML = Array.from({ length: 10 }, (_, i) => { const e = eredm.slice(-(eredm.length % 10 || (eredm.length && kezd ? 10 : 0)))[i]; return `<span class="${e == null ? "" : e ? "ok" : "no"}">${e == null ? i + 1 : e ? "✓" : "✕"}</span>` }).join("") };
  function uj() {
    tisztit(); ert = false; kezd = false; p = valaszt(S.pr, ptema); S.latott[p.i] = 1;
    $("#torzs").innerHTML = `<div id="uz"></div><div style="text-align:center"><div class="halk kicsi">${tr`Feladványpontod`}</div><div class="nagy" id="pp"></div></div><div class="ut-l" id="ut" style="justify-content:center"></div><p class="halk kicsi" id="inf" style="text-align:center"></p><select id="tm" aria-label="${tr`Téma`}"><option value="">${tr`Vegyes feladványok`}</option>${D.lecke.map(l => `<option value="${l.id}" ${l.id == ptema ? "selected" : ""}>${l.nev}</option>`).join("")}</select><button class="gs" id="ru">${tr`⚡ Villám: 3 perc, 3 hiba (rekord: ${S.rush})`}</button>`;
    $("#lab").innerHTML = `<div class="sor"><button class="gs" id="sg">${tr`💡 Segítség`}</button><button class="gs" id="mg">${tr`Megoldás`}</button></div>`;
    akt = feladvany(p, { uzen, kesz(jo, menet) { if (!ert) { ert = true; const v = 1 / (1 + 10 ** ((p.r - S.pr) / 400)), d = Math.round(24 * ((jo ? 1 : 0) - v)) || (jo ? 1 : -1); S.pr += d; S.max = Math.max(S.max, S.pr); eredm.push(jo); kezd = true; if (jo) mai().f++; ment(); pontok(d) } if (!menet) vege(jo) } });
    uzen(akt.en == "w" ? tr`Világos lép` : tr`Sötét lép`, tr`Keresd meg a legjobb lépést! Először a sakkokat, aztán az ütéseket nézd.`); pontok();
    kot({ sg: akt.segit, mg: akt.mutat, ru: rush }); $("#tm").onchange = e => { ptema = e.target.value; uj() };
  }
  function vege(jo) { const t = p.t.map(x => TEMA[x]).filter(Boolean).slice(0, 3).join(", "); uzen(jo ? tr`Megoldva!` : tr`Ezt még gyakoroljuk`, jo ? tr`Szép munka, elsőre megtaláltad.` : tr`Nézd meg még egyszer, melyik minta volt benne.`, jo ? "nagyszerű" : "hiba"); $("#inf").textContent = `${tr`Nehézség: ${p.r}`}${t ? " · " + tr`Téma` + ": " + t : ""}`; $("#lab").innerHTML = `<button class="gz" id="kv">${tr`Következő feladvány`}</button><button class="gs" id="ug">${tr`Még egyszer`}</button>`; kot({ kv: uj, ug() { tisztit(); const q = p; akt = feladvany(q, { uzen, kesz(j, m) { if (!m) vege(j) } }); uzen(tr`Még egyszer`, tr`Játszd le újra fejből.`) } }) }
  uj();
}
function rush() {
  tisztit(); keret({ cim: tr`Villám`, ikon: "⚡", vissza: feladvanyok }); let pont = 0, h = 0, ido = 180, r = 600, elt = false;
  const uzen = (a, b, j) => { const u = $("#uz"); if (u) u.innerHTML = edzo(a, b, j) }, ora = () => { const e = $("#ora"); if (e) e.textContent = `${Math.floor(ido / 60)}:${String(ido % 60).padStart(2, "0")}` };
  $("#torzs").innerHTML = `<div id="uz"></div><div class="sor" style="text-align:center"><div><div class="nagy" id="ora"></div><div class="halk kicsi">${tr`idő`}</div></div><div><div class="nagy" id="po">0</div><div class="halk kicsi">${tr`megoldva`}</div></div></div><div class="ut-l" id="hb" style="justify-content:center"></div>`; $("#lab").innerHTML = `<button class="gs" id="ki">${tr`Befejezem`}</button>`;
  const vege = () => { if (elt) return; elt = true; tisztit(); T.o.lep = null; const uj = pont > S.rush; if (uj) S.rush = pont; ment(); uzen(uj ? tr`Új rekord!` : tr`Vége!`, tr`Megoldott feladványok: ${pont}. Rekordod: ${S.rush}.`, uj ? "zseniális" : "jó"); $("#lab").innerHTML = `<button class="gz" id="uj">${tr`Még egyszer`}</button>`; $("#uj").onclick = rush };
  $("#ki").onclick = vege; const uj = () => { idok.forEach(clearTimeout); idok = []; const p = valaszt(r, ""); S.latott[p.i] = 1; const a = feladvany(p, { uzen() { }, kesz(jo, menet) { if (elt) return; if (menet) { h++; $("#hb").innerHTML += '<span class="no">✕</span>'; T.o.lep = null; if (h >= 3) return vege(); idok.forEach(clearTimeout); idok = []; kesobb(uj, 700) } else if (jo) { pont++; r += 35; mai().f++; ment(); $("#po").textContent = pont; $("#hb").innerHTML += '<span class="ok">✓</span>'; kesobb(uj, 350) } } }); uzen(a.en == "w" ? tr`Világos lép` : tr`Sötét lép`, tr`Gyorsan, de pontosan! Három hiba után vége.`) };
  ora(); oraId = setInterval(() => { ido--; ora(); if (ido <= 0) vege() }, 1000); uj();
}

/* ---------- leckék ---------- */
function leckek() {
  tisztit(); $("main").innerHTML = `<div class="lap"><h1>🎓 ${tr`Leckék`}</h1><p class="halk">${tr`Haladj sorban. Minden leckében rövid magyarázat van, egy példa és 8 feladat.`}</p><div class="racs">${D.lecke.map((l, i) => `<button class="kartya" data-i="${i}"><span class="ik">${l.ikon}</span><div style="flex:1"><h3>${i + 1}. ${l.nev}</h3><p class="halk kicsi">${l.rovid}</p><div class="csik" style="height:6px;margin-top:8px"><b style="width:${(S.lecke[l.id] || 0) / 8 * 100}%"></b></div></div></button>`).join("")}</div></div>`;
  document.querySelectorAll(".kartya").forEach(b => b.onclick = () => lecke(D.lecke[b.dataset.i]));
}
function lecke(l) {
  tisztit(); jeloltMenu("lecke"); keret({ cim: l.nev, ikon: l.ikon, vissza: leckek });
  const P = D.fel.filter(p => p.t.includes(l.id)).sort((a, b) => a.r - b.r), pelda = P[0], uzen = (a, b, j) => { const u = $("#uz"); if (u) u.innerHTML = edzo(a, b, j) }; let o = 0;
  const bemutat = () => { idok.forEach(clearTimeout); idok = []; const en = pelda.f.split(" ")[1] == "w" ? "b" : "w"; let f = pelda.f, i = 0; T = new Tabla($("#tabla"), () => { }); T.set({ fen: f, ori: en }); const lej = () => { if (i >= pelda.l.length) return; const u = pelda.l[i]; f = lepj(f, u).fen; i++; T.set({ fen: f, ori: en, last: u, anim: u, jel: i % 2 ? null : [u.slice(2, 4), "legjobb"] }); if (i < pelda.l.length && i % 2) T.set({ ...T.o, anim: null, nyil: [[pelda.l[i], "#81b64c"]] }); kesobb(lej, 1600) }; kesobb(lej, 900) };
  const lap = () => { $("#torzs").innerHTML = `<div id="uz"></div><p class="halk kicsi">${tr`A táblán egy valódi példa megy.`}</p>`; uzen(`${o + 1} / ${l.szoveg.length}`, l.szoveg[o]); $("#lab").innerHTML = `<div class="sor"><button class="gs" id="el" ${o ? "" : "disabled"}>${tr`Vissza`}</button><button class="gs" id="ism">${tr`Példa újra`}</button></div><button class="gz" id="to">${o < l.szoveg.length - 1 ? tr`Tovább` : tr`Kezdjük a feladatokat`}</button>`; kot({ el() { o--; lap() }, ism: bemutat, to() { if (o < l.szoveg.length - 1) { o++; lap() } else feladat() } }) };
  function feladat() {
    const F = []; for (let i = 0; i < 8; i++) { const cel = Math.max(600, S.pr - 250) + i * 45, k = P.filter(p => !F.includes(p) && p != pelda).sort((a, b) => Math.abs(a.r - cel) - Math.abs(b.r - cel)).slice(0, 8); F.push(veletlen(k)) } let i = 0; const er = [];
    const uj = () => { tisztit(); if (i >= 8) { const jo = er.filter(Boolean).length; S.lecke[l.id] = Math.max(S.lecke[l.id] || 0, jo); tett("l"); uzen(jo > 6 ? tr`Kész a lecke!` : tr`Végigértél!`, tr`${jo} / 8 elsőre.` + " " + (jo > 6 ? tr`Ez a minta már megy.` : tr`Csináld meg holnap újra, akkor ragad meg.`), jo > 6 ? "zseniális" : "jó"); $("#lab").innerHTML = `<button class="gz" id="t">${tr`Leckékhez`}</button><button class="gs" id="u">${tr`Még 8 feladat`}</button>`; kot({ t: leckek, u: feladat }); return }
      $("#torzs").innerHTML = `<div id="uz"></div><div class="ut-l">${F.map((_, k) => `<span class="${k < i ? (er[k] ? "ok" : "no") : k == i ? "most" : ""}">${k < i ? (er[k] ? "✓" : "✕") : k + 1}</span>`).join("")}</div>`; $("#lab").innerHTML = `<div class="sor"><button class="gs" id="sg">${tr`💡 Segítség`}</button><button class="gs" id="mg">${tr`Megoldás`}</button></div>`;
      const a = feladvany(F[i], { uzen, kesz(jo, menet) { er[i] ??= jo; if (menet) return; uzen(er[i] ? tr`Helyes!` : tr`Megvan a megoldás`, l.rovid, er[i] ? "nagyszerű" : "jó"); $("#lab").innerHTML = `<button class="gz" id="kv">${tr`Tovább`}</button>`; $("#kv").onclick = () => { i++; uj() } } }); uzen(a.en == "w" ? tr`Világos lép` : tr`Sötét lép`, tr`Minta: ${l.nev}`); kot({ sg: a.segit, mg: a.mutat }) }; uj();
  }
  bemutat(); lap();
}

/* ---------- megnyitások ---------- */
const csil = id => { const n = S.csillag[id] || 0; return "★".repeat(n) + "☆".repeat(3 - n) };
function megnyitasok() {
  tisztit(); const cs = (c, k) => `<h2 style="margin-top:22px">${c}</h2><div class="racs">${D.meg.map((m, i) => m.szin == k ? `<button class="kartya" data-i="${i}"><span class="ik">${babu(k == "világos" ? "wK" : "bK")}</span><div><h3>${m.nev}</h3><p style="color:var(--sarga)">${csil(m.id)}</p></div></button>` : "").join("")}</div>`;
  $("main").innerHTML = `<div class="lap"><h1>📖 ${tr`Megnyitások`}</h1><p class="halk">${tr`Gyakori, jól tanulható megnyitások. Előbb nézd végig, aztán játszd le fejből.`}</p>${cs(tr`Világossal`, "világos")}${cs(tr`Sötéttel`, "sötét")}</div>`;
  document.querySelectorAll(".kartya").forEach(b => b.onclick = () => megnyitas(D.meg[b.dataset.i], false));
}
function megnyitas(m, gyak) {
  tisztit(); const en = m.szin == "világos" ? "w" : "b"; keret({ cim: m.nev, ikon: "📖", vissza: megnyitasok }); let n = 0, rontott = false, seg = 0;
  const uzen = (a, b, j) => $("#uz").innerHTML = edzo(a, b, j), lista = v => { $("#ll").innerHTML = m.sor.slice(0, v).map((s, i) => (i % 2 ? "" : `<span class="halk">${i / 2 + 1}.</span>`) + `<button data-n="${i + 1}" class="${i + 1 == n ? "most" : ""}">${hu(s.san)}</button>`).join("") };
  $("#torzs").innerHTML = `<div class="sor"><button class="gs ${gyak ? "" : "akt"}" id="mt">${tr`Tanulom`}</button><button class="gs ${gyak ? "akt" : ""}" id="mg">${tr`Fejből`}</button></div><div id="uz"></div><div class="lep" id="ll"></div>`; kot({ mt: () => megnyitas(m, false), mg: () => megnyitas(m, true) });
  const fen = () => n ? m.sor[n - 1].fen : m.sor[0].elotte;
  if (!gyak) {
    const all = k => { const el = k == n + 1; n = Math.max(0, Math.min(m.sor.length, k)); const s = m.sor[n - 1], kov = m.sor[n]; T.set({ fen: fen(), ori: en, last: s?.uci, anim: el && s ? s.uci : null, nyil: kov?.sajat ? [[kov.uci, "#81b64c"]] : [] }); if (!s) uzen(tr`Miről szól?`, m.miert); else uzen(`${Math.ceil(n / 2)}${n % 2 ? "." : "..."} ${hu(s.san)}`, s.sajat ? s.m : tr`Az ellenfél lépése.` + (kov ? " " + tr`A zöld nyíl a te válaszod.` : ""), s.sajat ? "könyv" : null); lista(m.sor.length); document.querySelectorAll("#ll button").forEach(b => b.onclick = () => all(+b.dataset.n)); $("#to").textContent = n < m.sor.length ? tr`Tovább` : tr`Most fejből!` };
    T = new Tabla($("#tabla"), () => { }); $("#lab").innerHTML = `<div class="sor"><button class="gs" id="el">${tr`‹ Vissza`}</button><button class="gs" id="ej">${tr`Elölről`}</button></div><button class="gz" id="to">${tr`Tovább`}</button>`; const tov = () => n < m.sor.length ? all(n + 1) : megnyitas(m, true); kot({ el: () => all(n - 1), ej: () => all(0), to: tov }); document.onkeydown = e => { if (e.key == "ArrowRight") tov(); if (e.key == "ArrowLeft") all(n - 1) }; all(0); return;
  }
  const vege = () => { S.csillag[m.id] = rontott ? Math.max(0, (S.csillag[m.id] || 0) - 1) : Math.min(3, (S.csillag[m.id] || 0) + 1); if (!rontott) tett("m"); ment(); johang(); uzen(rontott ? tr`Végigértél` : tr`Hibátlan!`, rontott ? tr`Volt benne hiba vagy segítség. Próbáld meg újra!` : tr`Kaptál egy csillagot: ${csil(m.id)}`, rontott ? "jó" : "zseniális"); $("#lab").innerHTML = `<button class="gz" id="kv">${tr`Következő megnyitás`}</button><button class="gs" id="u">${tr`Még egyszer`}</button>`; kot({ kv() { const i = D.meg.indexOf(m), r = [...D.meg.slice(i + 1), ...D.meg.slice(0, i)]; megnyitas(r.reduce((a, b) => (S.csillag[b.id] || 0) < (S.csillag[a.id] || 0) ? b : a), true) }, u: () => megnyitas(m, true) }) };
  const lep = o => { const s = m.sor[n - 1]; T.set({ fen: fen(), ori: en, last: s?.uci, anim: s?.uci, lep: m.sor[n]?.sajat ? en : null, ...o }); lista(n); if (n >= m.sor.length) return vege(); if (!m.sor[n].sajat) kesobb(() => { n++; seg = 0; lep() }, 550) };
  T = new Tabla($("#tabla"), u => { const s = m.sor[n]; if (s.uci.slice(0, 4) == u.slice(0, 4)) { n++; seg = 0; uzen(hu(s.san), s.m, "könyv"); lep({ jel: [u.slice(2, 4), "könyv"] }) } else { rontott = true; rosszhang(); uzen(tr`Nem ez a lépés`, tr`Gondolj a tervre, vagy kérj segítséget.`, "hiba"); T.set({ fen: fen(), ori: en, lep: en, marks: { [u.slice(2, 4)]: "ro" } }) } });
  $("#lab").innerHTML = `<button class="gs" id="sg">${tr`💡 Segítség`}</button>`; $("#sg").onclick = () => { const s = m.sor[n]; if (!s?.sajat) return; rontott = true; seg++; T.set({ fen: fen(), ori: en, lep: en, ...(seg > 1 ? { nyil: [[s.uci, "#ffaa00"]] } : { marks: { [s.uci.slice(0, 2)]: "tipp" } }) }) }; uzen(tr`Játszd le fejből!`, m.miert); lep({ anim: null });
}

/* ---------- saját hibák ---------- */
const legkevesbe = l => l.reduce((a, b) => (S.csillag[b.id] || 0) < (S.csillag[a.id] || 0) ? b : a);
const ures = (ikon, cim, szoveg, gomb, f) => { $("main").innerHTML = `<div class="lap belep"><div style="font-size:3.4rem">${ikon}</div><h1>${cim}</h1><p class="halk" style="max-width:460px">${szoveg}</p><button class="gz" id="ug" style="margin-top:18px">${gomb}</button></div>`; $("#ug").onclick = f };
function hibaim() { tisztit(); if (!S.user) return ures("🔁", tr`Saját hibáid`, tr`Itt a saját játszmáidból kapsz feladatokat. Ehhez add meg a felhasználóneved.`, tr`Megadom`, belepo); if (!hibak().length) return ures("🔍", tr`Még nincs miből gyakorolni`, tr`Elemezz legalább egy játszmát, és a hibáidból itt feladatok lesznek.`, tr`Játszmáimhoz`, () => megy("jatszmak")); hiba(legkevesbe(hibak())) }
function hiba(h) {
  tisztit(); jeloltMenu("hibaim"); keret({ cim: tr`Saját hibáim`, ikon: "🔁", felso: esc(h.nev), also: `<span class="halk">${h.vege}</span>` }); const en = h.szin == "világos" ? "w" : "b"; let ront = false, seg = 0, el = false;
  const uzen = (a, b, j) => $("#uz").innerHTML = edzo(a, b, j); $("#torzs").innerHTML = `<div id="uz"></div><div class="lista">${hibak().map((x, i) => `<button data-i="${i}" ${x == h ? 'style="background:var(--kartya)"' : ""}>${esc(x.nev)}<span class="j">${csil(x.id)}</span></button>`).join("")}</div>`; document.querySelectorAll(".lista button").forEach(b => b.onclick = () => hiba(hibak()[b.dataset.i]));
  const vege = u => { el = true; S.csillag[h.id] = ront ? Math.max(0, (S.csillag[h.id] || 0) - 1) : Math.min(3, (S.csillag[h.id] || 0) + 1); tett("h"); johang(); uzen(hu(h.jobb) + (u && u != h.jobb_uci.slice(0, 4) ? " " + tr`(a tiéd is jó)` : ""), h.miert, "legjobb"); $("#lab").innerHTML = `<p class="halk kicsi">${tr`A játszmában: ${hu(h.lepes)}. Jobb folytatás: ${hu(h.valtozat)}`}</p><button class="gz" id="kv">${tr`Következő`}</button>`; $("#kv").onclick = () => { const i = hibak().indexOf(h), r = [...hibak().slice(i + 1), ...hibak().slice(0, i)]; hiba(legkevesbe(r.length ? r : hibak())) } };
  T = new Tabla($("#tabla"), u => { const k = u.slice(0, 4), r = lepj(h.fen, u); if (h.jok.some(j => j.slice(0, 4) == k)) { T.set({ fen: r.fen, ori: en, last: u, anim: u, jel: [u.slice(2, 4), "legjobb"] }); vege(k) } else { ront = true; rosszhang(); T.set({ fen: r.fen, ori: en, last: u, anim: u, jel: [u.slice(2, 4), "hiba"] }); uzen(k == h.uci.slice(0, 4) ? tr`Ezt lépted a játszmában is` : tr`Van jobb`, k == h.uci.slice(0, 4) ? tr`Pont ez volt a hiba. Keress mást!` : tr`Gondold végig, mit fenyeget az ellenfél.`, "hiba"); kesobb(() => { if (!el) T.set({ fen: h.fen, ori: en, lep: en }) }, 900) } });
  T.set({ fen: h.fen, ori: en, lep: en }); uzen(en == "w" ? tr`Világossal vagy, te jössz` : tr`Sötéttel vagy, te jössz`, tr`Itt hibáztál a játszmában. Találd meg a jobb lépést!`); $("#lab").innerHTML = `<button class="gs" id="sg">${tr`💡 Segítség`}</button>`; $("#sg").onclick = () => { ront = true; seg++; T.set({ fen: h.fen, ori: en, lep: en, ...(seg > 1 ? { nyil: [[h.jobb_uci, "#ffaa00"]] } : { marks: { [h.jobb_uci.slice(0, 2)]: "tipp" } }) }) };
}

/* ---------- játszmák ---------- */
let honnan = "jatszmak", listaIdo = 0; const zaroTar = {};
const mind = () => [...new Map([...Object.values(G).filter(sajat), ...lista.filter(g => !G[g.id])].map(g => [g.id, g])).values()].sort((a, b) => b.t - a.t);
/* a játszma vége: záró állás, lépésszám, mivel ért véget */
function zaro(g) {
  if (zaroTar[g.id]) return zaroTar[g.id]; if (!g.fen) { const c = new Chess(); if (g.el) g.el.s.forEach(s => c.move(s)); else c.load_pgn(g.pgn); g.fen = c.fen() }
  const f = g.fen.split(" "), r = [g.w[2], g.b[2]]; return zaroTar[g.id] = { fen: g.fen, n: f[5] - (f[1] == "w"), veg: r.includes("checkmated") ? tr`Matt` : r.includes("timeout") ? tr`Lejárt az idő` : r.includes("resigned") ? tr`Feladás` : "" };
}
const SOTET = Array.from({ length: 32 }, (_, i) => { const y = i >> 2; return `M${i % 4 * 2 + (y % 2 ? 0 : 1)} ${y}h1v1h-1z` }).join("");
function kisTabla(z, fek) {
  const h = (x, y) => fek ? [7 - x, 7 - y] : [x, y]; let s = "";
  z.fen.split(" ")[0].split("/").forEach((r, i) => { let f = 0; for (const c of r) { if (+c) { f += +c; continue } const [x, y] = h(f++, i); s += `<use href="#p-${(c < "a" ? "w" : "b") + c.toUpperCase()}" transform="translate(${x} ${y}) scale(.02222)"/>` } });
  return `<svg class="kist" viewBox="0 0 8 8" aria-hidden="true"><path fill="#efe6d3" d="M0 0h8v8H0z"/><path fill="#5b8a94" d="${SOTET}"/>${s}</svg>`;
}
const allas = g => G[g.id] ? `<span class="gs">${tr`Megnézem ›`}</span><span class="szaz"><b>${G[g.id].el.p[0]}%</b> ${tr`Pontosság`}</span>` : folyik?.id == g.id || varo.some(v => v.id == g.id) ? tr`sorban áll…` : `<span class="gz">${tr`Elemzés ›`}</span>`;
function jkartya(g) {
  const { szin, o } = kinek(g), e = eredmeny(g), z = zaro(g), v = szin == "világos";
  return `<button class="jk" data-id="${esc(g.id)}"><span class="jkf"><i class="sz ${v ? "" : "f"}"></i><b class="ell">${esc(o[0])}</b><span class="halk">${o[1]}</span><b class="er ${e == "győzelem" ? "ny" : e == "vereség" ? "ve" : ""}">${t1(e)}</b></span><span class="jkt">${kisTabla(z, !v)}<span class="jka"><b class="meg">${esc(g.eco) || "–"}</b><span class="halk kicsi">${[tr`${z.n} lépés`, z.veg].filter(Boolean).join(" · ")}</span><span class="halk kicsi">${datum(g.t)}</span><span class="jkg" data-all="${esc(g.id)}">${allas(g)}</span></span></span></button>`;
}
const jkot = () => { document.querySelectorAll("[data-id]").forEach(b => b.onclick = () => { const id = b.dataset.id; if (G[id]) return jatszma(kibont(G[id])); elemezd(lista.find(g => g.id == id)) }); const o = $("#ot"); if (o) o.onclick = () => lista.filter(g => !G[g.id]).slice(0, 5).forEach(elemezd) };
/* a lista frissítése: először, és ha két percnél régebbi */
function betolt(f) { if (lista.length && Date.now() - listaIdo < 12e4) return; listaIdo = Date.now(); jatszmaLista().then(() => { listaHiba = lista.length ? "" : tr`Az utolsó hónapokban nem találtam játszmát.` }).catch(e => { if (!lista.length) listaHiba = e.message }).then(f) }
function jatszmak() {
  tisztit(); if (!S.user) return ures("🔍", tr`A játszmáid elemzése`, tr`Add meg a felhasználóneved, és megmutatom, melyik lépésed volt jó, melyik hiba, és miért.`, tr`Megadom`, belepo); honnan = "jatszmak";
  const rajz = () => { $("main").innerHTML = `<div class="lap" id="jlap"><div class="merf jfej"><div><h1>${tr`Játszmáim`}</h1><p class="halk">${listaHiba ? esc(listaHiba) : lista.length ? tr`Kattints egy játszmára. Egy elemzés kb. 20 másodperc, a te gépeden fut.` : tr`Betöltöm a játszmáidat…`}</p></div><button class="gz" id="ot" ${lista.some(g => !G[g.id]) ? "" : "disabled"}>${tr`Elemezd az utolsó ötöt`}</button></div><div class="jracs">${mind().map(jkartya).join("")}</div></div>`; jkot() };
  rajz(); betolt(() => { if ($("#jlap")) rajz() });
}
function jatszma(j) {
  tisztit(); const L = j.lepesek, en = j.szin == "világos" ? "w" : "b", te = `${tr`Te`} (${j.elo})`, o = `${j.ellenfel} (${j.ellenfel_elo})`; let n = 0, ori = en;
  keret({ cim: tr`Játszmaelemzés`, ikon: "🔍", vissza: () => megy(honnan), sav: true, felso: esc(o), also: te }); const H = Object.fromEntries(j.hibak.map(h => [h.ply, h])), W = 300, x = i => i / (L.length - 1) * W;
  const db = (k, s) => L.filter((l, i) => i && (i % 2 == 1) == s && l.jel == k).length, v = en == "w";
  $("#torzs").innerHTML = `<div class="tet"><div class="valt" id="vl"></div><div id="uz"></div><p class="kicsi lj" id="lj"></p></div><svg class="graf" id="gr" viewBox="0 0 ${W} 84" preserveAspectRatio="none"><path fill="#fff" d="M0 84${L.map((l, i) => `L${x(i)} ${84 - nyeres(l.cp) * .84}`).join("")}L${W} 84Z"/>${L.map((l, i) => ["zseniális", "nagyszerű", "hiba", "nagy hiba", "elszalasztott"].includes(l.jel) ? `<ellipse cx="${x(i)}" cy="${84 - nyeres(l.cp) * .84}" rx="2.4" ry="3" fill="${JEL[l.jel][1]}"/>` : "").join("")}<line id="gv" y1="0" y2="84" stroke="#ffb340" stroke-width="1.5"/></svg><div class="stat" id="st"><span></span><b>${tr`Te`}</b><span></span><b class="kicsi" style="overflow:hidden;text-overflow:ellipsis">${esc(j.ellenfel)}</b><b>${tr`Pontosság`}</b><span class="doboz ${v ? "" : "f"}">${j.pontossag}</span><span></span><span class="doboz ${v ? "f" : ""}">${j.pontossag_ellen}</span>${Object.keys(JEL).map(k => `<span>${t1(k)}</span><b style="color:${JEL[k][1]}">${db(k, v)}</b>${jel(k)}<b style="color:${JEL[k][1]}">${db(k, !v)}</b>`).join("")}</div><div class="lep" id="ll">${L.slice(1).map((l, i) => (i % 2 ? "" : `<span class="halk">${i / 2 + 1}.</span>`) + `<button data-n="${i + 1}">${jel(l.jel)}${hu(l.san)}</button>`).join("")}</div>`;
  $("#lab").innerHTML = `<div class="sor"><button class="gs" id="a0" aria-label="${tr`Elejére`}">⏮</button><button class="gs" id="a1" aria-label="${tr`Előző`}">◀</button><button class="gs" id="a2" aria-label="${tr`Következő`}">▶</button><button class="gs" id="a3" aria-label="${tr`Végére`}">⏭</button><button class="gs" id="a4" aria-label="${tr`Tábla fordítása`}">⇅</button><button class="gs" id="a5" aria-label="${tr`Kép megosztása`}">📤</button></div><div class="sor"><button class="gs ${S.lj ? "akt" : ""}" id="lm" aria-pressed="${!!S.lj}">💡 ${tr`Legjobb lépés`}</button><button class="gz" id="kh">${tr`Következő fontos pillanat`}</button></div>`; if (TAMOGATAS.length) $("#lab").insertAdjacentHTML("afterend", `<button class="kave" id="kv">☕ <u>${tr`Meghívsz egy kávéra?`}</u> ${tr`Nem kötelező, minden ingyenes marad.`}</button>`);
  /* vt: a felhasználó saját változata a játszma n. lépése után; L[0] a kiinduló állás, i az aktuális */
  let vt = null, cp = 0, rajzolt = 0; const doboz = $("#uz"), most = () => vt ? vt.L[vt.i] : L[n], szam = k => `${Math.ceil(k / 2)}${k % 2 ? "." : "..."}`, ROSSZ = ["pontatlanság", "hiba", "nagy hiba", "elszalasztott"];
  const szamol = l => l.P ||= allasE(l.fen, 400).then(E => l.E = E).catch(e => { l.P = null; throw e });
  /* ha megjött a számítás és még ezt az állást nézzük, frissít (a bábu mozgását megvárja) */
  const kesobbi = (l, p) => p.then(() => setTimeout(() => { if (doboz.isConnected && most() == l) resz(true) }, Math.max(0, 230 - Date.now() + rajzolt))).catch(e => { if (doboz.isConnected && most() == l) $("#lj").textContent = e.message });
  const legjobb = l => !vt && L[n + 1] ? L[n + 1].jobb || L[n + 1].uci : l.E?.[0].pv[0];
  function resz(csakJel) {
    const l = most(), h = vt ? null : H[n], rossz = ROSSZ.includes(l.jel), g = new Chess(l.fen), vege = g.game_over(), lj = S.lj && !vege && legjobb(l), jelek = { jel: l.jel ? [l.uci.slice(2, 4), l.jel] : null, nyil: [...rossz && l.jobb ? [[l.jobb, "#81b64c"]] : [], ...lj ? [[lj, "#3d9be0"]] : []] };
    if (csakJel) { Object.assign(T.o, jelek); T.rajz() }
    if (l.cp != null) cp = l.cp; const w = nyeres(cp); $("#sav").innerHTML = `<b style="height:${ori == "w" ? w : 100 - w}%;${ori == "w" ? "" : "background:#403d39"}"></b><i class="${(cp >= 0) == (ori == "w") ? "" : "f"}" style="color:${cp >= 0 ? "#302e2b" : "#fff"}">${ertek(cp).replace(/[+-]/, "")}</i>`; $("#sav").style.background = ori == "w" ? "#403d39" : "#fff";
    const matt = g.in_checkmate(), sz = matt ? tr`Matt` + "!" : vege ? tr`Döntetlen` : tr`Értékelés: ${l.ert}`, fej = vt || n ? `${szam(vt ? vt.alap + vt.i : n)} ${hu(l.san)}` : "";
    doboz.innerHTML = vt ? edzo(fej + (l.jel ? ": " + t1(l.jel) : ""), !l.jel ? tr`Számolom…` : (rossz && l.jobbs ? tr`Jobb volt: ${hu(l.jobbs)} (zöld nyíl).` + " " : "") + sz, l.jel) : !n ? edzo(t1(j.eredmeny).replace(/^./, c => c.toUpperCase()), j.osszegzes) : edzo(`${fej}: ${t1(l.jel)}`, h ? h.miert : rossz && l.jobbs ? tr`Jobb volt: ${hu(l.jobbs)} (zöld nyíl).` : l.jel == "zseniális" ? tr`Áldozat, és ez volt a legjobb!` : l.jel == "nagyszerű" ? tr`Ez volt az egyetlen igazán jó lépés.` : l.jel == "könyv" ? tr`Ismert megnyitási lépés.` : sz, l.jel);
    $("#lj").textContent = vege || !S.lj ? (vt || n ? "" : tr`Te is léphetsz a táblán, a motor azonnal megnézi.`) : lj ? tr`Itt a legjobb: ${hu(lepj(l.fen, lj).san)} (kék nyíl).` : tr`Számolom…`;
    if (S.lj && !vege && !lj) kesobbi(l, szamol(l)); return jelek;
  }
  const rajzol = anim => {
    const l = most(), jelek = resz(); rajzolt = Date.now(); T.set({ fen: l.fen, ori, lep: new Chess(l.fen).game_over() ? null : l.fen.split(" ")[1], last: l.uci, anim: anim ? l.uci : null, ...jelek });
    $("#vl").innerHTML = vt ? `<b>${tr`Saját változat`}</b>${vt.L.slice(1).map((x, i) => `<button data-v="${i + 1}" class="${i + 1 == vt.i ? "most" : ""}">${(vt.alap + i) % 2 && i ? "" : szam(vt.alap + i + 1) + " "}${hu(x.san)}</button>`).join("")}<button class="gs kicsi" id="vj">${tr`‹ Vissza a játszmához`}</button>` : ""; document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { vt.i = +b.dataset.v; rajzol() }); if (vt) $("#vj").onclick = () => all(n);
    $("#gv").setAttribute("x1", x(n)); $("#gv").setAttribute("x2", x(n)); document.querySelectorAll("#ll button").forEach(b => b.classList.toggle("most", !vt && +b.dataset.n == n)); $("#st").style.display = n || vt ? "none" : ""; const m = $("#ll .most"), t = $("#torzs"); if (m) t.scrollTop = m.offsetTop - t.offsetTop - t.clientHeight * .7; else t.scrollTop = 0
  };
  const all = k => { const e = !vt && k == n + 1; vt = null; n = Math.max(0, Math.min(L.length - 1, k)); rajzol(e && n == k) };
  const elore = () => { if (!vt) { if (n < L.length - 1) all(n + 1) } else if (vt.i < vt.L.length - 1) { vt.i++; rajzol(true) } }, hatra = () => { if (!vt) { if (n) all(n - 1) } else if (vt.i > 1) { vt.i--; rajzol() } else all(n) };
  /* saját lépés: ha a játszmában is ez jött, ott megyünk tovább; különben új változat, és a motor azonnal minősíti */
  T = new Tabla($("#tabla"), u => {
    const a = most(); if (!vt && L[n + 1]?.uci == u) return all(n + 1); if (vt?.L[vt.i + 1]?.uci == u) return elore();
    const m = new Chess(a.fen).move(uciM(u)), r = lepj(a.fen, u), l = { fen: r.fen, san: r.san, uci: u, m }; vt ||= { alap: n, L: [a], i: 0 }; vt.L.length = ++vt.i; vt.L.push(l); rajzol(true);
    kesobbi(l, Promise.all([szamol(a), szamol(l)]).then(([A, B]) => { const { q, v } = minosit(a.fen, l.fen, m, A, B, a.m, a.v ?? (["hiba", "nagy hiba", "elszalasztott"].includes(a.jel) ? 12 : 0)), b = A[0].pv[0]; Object.assign(l, { jel: q, v, cp: B[0].cp, ert: ertek(B[0].cp) }); if (b != u) { l.jobb = b; l.jobbs = lepj(a.fen, b).san } }));
  });
  document.querySelectorAll("#ll button").forEach(b => b.onclick = () => all(+b.dataset.n)); if ($("#kv")) $("#kv").onclick = tamogatas; $("#gr").onclick = e => { const r = $("#gr").getBoundingClientRect(); all(Math.round((e.clientX - r.left) / r.width * (L.length - 1))) };
  nyomva("a1", hatra); nyomva("a2", elore); kot({ a0: () => all(0), a3: () => all(1e4), lm() { S.lj = !S.lj; ment(); $("#lm").classList.toggle("akt", S.lj); $("#lm").setAttribute("aria-pressed", S.lj); resz(true) }, a5() { const l = most(), k = vt ? vt.alap + vt.i : n; kepMegoszt({ fen: l.fen, ori, last: l.uci, jel: l.jel, san: k ? `${szam(k)} ${hu(l.san)}` : "", pont: j.pontossag }) }, a4() { ori = ori == "w" ? "b" : "w"; $("#felso").textContent = ori == en ? o : te; $("#also").textContent = ori == en ? te : o; rajzol() }, kh() { const k = L.findIndex((l, i) => i > n && H[i] || i > n && ["zseniális", "nagyszerű", "hiba", "nagy hiba", "elszalasztott"].includes(l.jel)); all(k < 0 ? 0 : k) } }); document.onkeydown = e => { if (e.key == "ArrowRight") elore(); if (e.key == "ArrowLeft") hatra() }; all(0);
}

/* ---------- megosztható kép (1080 × 1920, név nélkül) ---------- */
async function kepMegoszt({ fen, ori, last, jel: j, san, pont }) {
  const c = document.createElement("canvas"), x = c.getContext("2d"), B = 1000, X = 40, Y = 520, m = B / 8; c.width = 1080; c.height = 1920;
  x.fillStyle = "#171c26"; x.fillRect(0, 0, 1080, 1920); x.textAlign = "center"; const ir = (s, y, f, sz, w = 800) => { x.font = `${w} ${f}px "Segoe UI",system-ui,sans-serif`; while (x.measureText(s).width > 1000 && f > 24) x.font = `${w} ${f -= 4}px "Segoe UI",system-ui,sans-serif`; x.fillStyle = sz; x.fillText(s, 540, y) };
  const cim = j ? t1(j).replace(/^./, a => a.toUpperCase()) : tr`Pontosság` + ": " + pont + "%"; ir(cim + (j ? " " + JEL[j][0] : ""), 260, 110, j ? JEL[j][1] : "#ffb340"); if (san) ir(san, 390, 84, "#f4f1ea");
  const hely = q => { const a = q.charCodeAt(0) - 97, b = 8 - q[1]; return ori == "w" ? [a, b] : [7 - a, 7 - b] };
  for (let b = 0; b < 8; b++) for (let a = 0; a < 8; a++) { x.fillStyle = (a + b) % 2 ? "#5b8a94" : "#efe6d3"; x.fillRect(X + a * m, Y + b * m, m, m) }
  if (last) for (const q of [last.slice(0, 2), last.slice(2, 4)]) { const [a, b] = hely(q); x.fillStyle = "rgba(255,179,64,.55)"; x.fillRect(X + a * m, Y + b * m, m, m) }
  const kepe = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = "data:image/svg+xml," + encodeURIComponent(s) }), kep = p => kepe(`<svg xmlns="http://www.w3.org/2000/svg" width="125" height="125" viewBox="0 0 45 45">${document.getElementById("p-" + p).innerHTML}</svg>`);
  const tar = {}; for (const [b, r] of new Chess(fen).board().entries()) for (const [a, p] of r.entries()) if (p) { const k = p.color + p.type.toUpperCase(), [u, v] = hely("abcdefgh"[a] + (8 - b)); x.drawImage(tar[k] ||= await kep(k), X + u * m, Y + v * m, m, m) }
  if (j && last) { const [a, b] = hely(last.slice(2, 4)), px = Math.min(1030, X + (a + 1) * m), py = Y + b * m + 8; x.beginPath(); x.arc(px, py, 38, 0, 7); x.fillStyle = JEL[j][1]; x.fill(); x.drawImage(await kepe(`<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 20 20" fill="#fff">${JEL[j][2]}</svg>`), px - 25, py - 25, 50, 50) }
  if (j) ir(tr`Pontosság` + ": " + pont + "%", 1645, 60, "#f4f1ea", 700); await new Promise(r => { const i = new Image(); i.onload = () => { const w = 330, h = w * i.height / i.width; x.drawImage(i, 540 - w / 2, 60, w, h); r() }; i.onerror = r; i.src = "logo-sotet.svg" }); ir(location.host + location.pathname.replace(/\/(index\.html)?$/, ""), 1780, 46, "#ffb340", 700);
  const bl = await new Promise(r => c.toBlob(r, "image/png")), f = new File([bl], "chess.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [f] }) && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ files: [f] }) } catch (e) { } } else { const a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = "chess.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
  return bl.size;
}

/* ---------- játék a gép ellen, végjátékok ---------- */
const SZINT = [[tr`Kezdő`, 0, 1, tr`Sokat hibázik`], [tr`Könnyű`, 3, 3, tr`Néha hibázik`], [tr`Közepes`, 8, 6, tr`Kb. klubjátékos`], [tr`Nehéz`, 16, 11, tr`Nagyon erős`]];
const VEG = [[tr`Vezérrel matt`, "8/8/8/4k3/8/8/8/3QK3 w - - 0 1", tr`Szorítsd a királyt a tábla szélére a vezérrel, aztán hozd oda a királyodat. Vigyázz a pattra!`], [tr`Bástyával matt`, "8/8/8/4k3/8/8/8/R3K3 w - - 0 1", tr`A bástya elvág egy sort, a királyod szemből segít, így szorítod a szélre.`], [tr`Két bástyával matt`, "8/8/8/4k3/8/8/8/RR2K3 w - - 0 1", tr`Létra: a két bástya felváltva veszi el a sorokat.`], [tr`Király és gyalog`, "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1", tr`A királyod a gyalog előtt áll, ez nyerő állás. Kísérd be a gyalogot az átváltozásig!`]];
function gep() {
  tisztit(); $("main").innerHTML = `<div class="lap"><h1>${tr`Játék a gép ellen`}</h1><p class="halk">${tr`A Stockfish motor ellen játszol, a szintedhez lassítva.`}</p><div class="racs">${SZINT.map(([a, , , l], s) => `<div class="kartya" style="display:block"><h3>${a}</h3><p class="halk kicsi">${l}</p><div class="sor" style="margin-top:10px"><button class="gs" data-s="${s}" data-c="w">${tr`Világossal`}</button><button class="gs" data-s="${s}" data-c="b">${tr`Sötéttel`}</button></div></div>`).join("")}</div><h2 style="margin-top:26px">${tr`Végjátékok`}</h2><p class="halk">${tr`Nyerő állásból indulsz, a gép a legjobban védekezik.`}</p><div class="racs">${VEG.map((v, i) => `<button class="kartya" data-v="${i}"><span class="ik">👑</span><div><h3>${v[0]}</h3><p class="halk kicsi">${v[2]}</p></div></button>`).join("")}</div></div>`;
  document.querySelectorAll("[data-s]").forEach(b => b.onclick = () => parti(new Chess().fen(), b.dataset.c, SZINT[b.dataset.s])); document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { const v = VEG[b.dataset.v]; parti(v[1], "w", [tr`Gép`, 20, 12], v) });
}
function parti(kezd, en, sz, v) {
  tisztit(); keret({ cim: v ? v[0] : tr`Játék a gép ellen`, ikon: "🤖", vissza: gep, felso: `${tr`Gép`} (${sz[0]})`, also: tr`Te` }); const g = new Chess(kezd); let kor = 0; $("#torzs").innerHTML = '<div id="uz"></div><div class="lep" id="ll"></div>'; const uzen = (a, b, j) => $("#uz").innerHTML = edzo(a, b, j), doboz = $("#uz");
  const rajz = u => { T.set({ fen: g.fen(), ori: en, lep: g.turn() == en && !g.game_over() ? en : null, last: u, anim: u }); $("#ll").innerHTML = g.history().map((s, i) => (i % 2 ? "" : `<span class="halk">${i / 2 + 1}.</span>`) + `<span style="padding:3px 8px">${hu(s)}</span>`).join(""); $("#torzs").scrollTop = 1e6;
    if (g.game_over()) { const m = g.in_checkmate(), ny = m && g.turn() != en; ny ? johang() : rosszhang(); uzen(ny ? tr`Matt, nyertél!` : m ? tr`Mattot kaptál` : tr`Döntetlen`, ny ? tr`Szép munka!` : m ? tr`Nézd meg, hol nyílt ki a királyod.` : g.in_stalemate() ? tr`Patt: nem volt szabályos lépés.` : tr`Nincs elég anyag, vagy ismétlődött az állás.`, ny ? "zseniális" : "jó") }
    else if (g.turn() != en) { const k = ++kor, kezdet = Date.now(); motor.lep(g.fen(), sz[1], sz[2]).then(x => kesobb(() => { if (k != kor || doboz != $("#uz")) return; g.move(uciM(x)); rajz(x) }, Math.max(0, 450 - Date.now() + kezdet))).catch(e => uzen(tr`Hiba`, e.message, "hiba")) } };
  T = new Tabla($("#tabla"), u => { g.move(uciM(u)); rajz(u) }); $("#lab").innerHTML = `<div class="sor"><button class="gs" id="vv">${tr`↶ Visszavonás`}</button><button class="gs" id="uj">${tr`Új játék`}</button></div>`; kot({ vv() { kor++; if (!g.history().length) return; if (g.turn() == en) g.undo(); g.undo(); rajz() }, uj: () => parti(kezd, en, sz, v) }); uzen(tr`Hajrá!`, v ? v[2] : tr`Lépés előtt nézd meg, mit támad az ellenfél utolsó lépése.`); rajz();
}

/* ---------- menü ---------- */
const MENU = { kezdo: ["🏠", tr`Kezdőlap`, kezdo], feladvany: ["🧩", tr`Feladványok`, feladvanyok], lecke: ["🎓", tr`Leckék`, leckek], megnyitas: ["📖", tr`Megnyitások`, megnyitasok], hibaim: ["🔁", tr`Hibáim`, hibaim], jatszmak: ["🔍", tr`Játszmáim`, jatszmak], gep: ["🤖", tr`Játék`, gep] };
const FOMENU = ["kezdo", "jatszmak", "hibaim", "tobb"], MELLEK = ["feladvany", "lecke", "megnyitas", "gep"];
MENU.tobb = ["☰", tr`Több`, () => { $("main").innerHTML = `<div class="lap"><h1>${tr`Több`}</h1>${MELLEK.map(k => `<button class="fel" data-m="${k}"><span class="ik">${MENU[k][0]}</span><div><h3>${MENU[k][1]}</h3></div>›</button>`).join("")}</div>`; document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => megy(b.dataset.m)) }];
function jeloltMenu(k) { if (MELLEK.includes(k)) k = "tobb"; document.querySelectorAll("nav button").forEach(b => b.classList.toggle("akt", b.dataset.k == k)) }
function megy(k) { tisztit(); jeloltMenu(k); MENU[k][2](); scrollTo(0, 0) }
$("nav").innerHTML = `<div class="logo"><img src="logo-sotet.svg" alt="Patzerly Chess"></div>` + FOMENU.map(k => `<button data-k="${k}"><span>${MENU[k][0]}</span>${MENU[k][1]}</button>`).join(""); document.querySelectorAll("nav button").forEach(b => b.onclick = () => megy(b.dataset.k));
/* állandó támogatás-sor: gépen a menü alján, telefonon minden oldal végén */
if (TAMOGATAS.length) { const s = `<b>☕ ${tr`Támogasd a további fejlesztést`}</b>${TAMOGATAS.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n} ›</a>`).join("")}<span>${tr`Nem kötelező, minden ingyenes marad.`}</span>`; $("nav").insertAdjacentHTML("beforeend", `<div class="tam">${s}</div>`); $("main").insertAdjacentHTML("afterend", `<footer class="tam">${s}</footer>`) }
document.title = t1(NEV) + ": " + tr`Tanulj a saját hibáidból`; megy("kezdo");

if ("serviceWorker" in navigator && location.protocol == "https:") navigator.serviceWorker.register("sw.js");

/* látogatásszámláló: készülékenként napi egy, név, süti és azonosító nélkül, a tulajdonos privát Google-űrlapjába.
   A saját készülék kihagyása: egyszer megnyitni a /?own címet. */
if (location.hostname == "patzerly.github.io") try {
  const ma = new Date().toLocaleDateString("sv"), volt = localStorage.sakkedzo_nap; if (/[?&]own\b/.test(location.search)) localStorage.sakkedzo_sajat = 1;
  if (volt != ma && !localStorage.sakkedzo_sajat) {
    const u = navigator.userAgent, honnan = /tiktok|musical_ly|bytedance/i.test(u) ? "tiktok" : /instagram/i.test(u) ? "instagram" : /FBAN|FBAV/.test(u) ? "facebook" : document.referrer ? new URL(document.referrer).hostname.replace(/^(www|m|l|lm)\./, "") : "direct";
    fetch("https://docs.google.com/forms/d/e/1FAIpQLSeV9J6LEeU4DF2tGp7ux1GsGh9t_Es7B30I0aJRCqT4_B3-Cw/formResponse", { method: "POST", mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true, body: new URLSearchParams({ "entry.1969206449": volt || ELSO ? "returning" : "new", "entry.664321710": /android|iphone|ipad|mobile/i.test(u) ? "phone" : "computer", "entry.1392103940": honnan }) }).then(() => { localStorage.sakkedzo_nap = ma }).catch(() => { });
  }
} catch (e) { }
