"use strict";
/* Nyelv: a szövegek kulcsa a magyar mondat, a fordítások a nyelv/<kód>.js fájlokban vannak (SZ). A LANG-ot az index.html állítja be. */
const SZOTAR = window.SZ || {}, BETU = Object.fromEntries([..."KQRBN"].map((c, i) => [c, NYELVEK[LANG][1][i]]));
const beilleszt = (s, a) => s.replace(/\{(\d+)\}/g, (_, i) => a[i]);
const kulcs = s => s.reduce((x, y, i) => x + "{" + (i - 1) + "}" + y);
const t1 = s => SZOTAR[s] ?? s;                                         // kész mondat fordítása
const tr = (s, ...a) => beilleszt(t1(kulcs(s)), a);                     // tr`...` sablon fordítása
const kl = (s, ...a) => [kulcs(s), ...a];                               // kl`...` csak eltárolja, a szovegge() fordítja le
/* a szövegben angol jelöléssel írt lépések a választott nyelv bábujeleivel */
const babuk = s => s.replace(/\b[KQRBN](?=[a-h]?[1-8]?x?[a-h][1-8])/g, c => BETU[c]);
function szovegge(L) {
  const egy = ([k, ...a]) => beilleszt(t1(k), a.map(x => Array.isArray(x) ? egy(x) : x)), s = L.map(egy).join(" ");
  return babuk(LANG == "hu" ? s.replace(/(^|\s)(a|A) (?=[aef](x|[1-8])|O-O)/g, "$1$2z ") : s);
}
document.documentElement.lang = LANG;
