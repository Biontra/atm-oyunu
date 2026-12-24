// Kasa rafının kuralları: çizim bilmez. Yan yana aynı parçalar toplanır, üsttekiler düşer, boşalan yer yukarıdan dolar.
// Dört ve üstü LASTİKLİ DESTE (satırını toplar), altı ve üstü ÇELİK KASA (çevresindeki 3x3'ü toplar) bırakır.
const rnd = o => { o.tohum = (o.tohum + 0x6d2b79f5) | 0; let t = Math.imul(o.tohum ^ (o.tohum >>> 15), 1 | o.tohum); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const SUTUN = 6, SATIR = 7, EN_ZOR = 8, LASTIK = 4, KASA = 6;
export const RENK_SAYISI = 4, CESIT = { banknot: ["200", "100", "50", "20", "10"], esya: ["dugme", "kumas", "makara", "yumak"], bufe: ["cay", "simit", "limon", "gazoz"], dolap: ["dugme", "kumas", "makara", "gozluk"] };
const YERINDE = { sahil: "bufe", hava: "dolap" }; // eşya işinin rafında o yerin eşyası durur: vapur büfesi, kayıp eşya dolabı; öbür yerlerde dikiş rafı
const DUSUS = .28, SON = [1.25, 1.05], KEDI = 5; // düşüş sürerken dokunuş beklenir; sonuç son parça hedefe varınca açıklanır (kaybedince, kazanınca)
const sikis = (x, a, b, yok) => { x = Number(x); return Number.isFinite(x) ? Math.max(a, Math.min(b, Math.round(x))) : yok; };
// Raf dört çeşit, yeni parça tam rastgele gelir: hedefi seçerek toplayan kazanır, rastgele dokunan yetişemez (test/eslestir.test.js ikisini de ölçer)
// Görevdeki hamle UZAT katı oynanır: uzun elde şansın payı azalır. Görevdeki adetler yalnız birbirine oranı söyler; kaç tane isteneceğini hamle ve seviye belirler. yuk: hamle başına düşen parça, seviye düşünce azalır
const UZAT = 2;
export const ayar = seviye => ({ yuk: 1.08 + .014 * seviye });

function hedefOku(tur, liste) {
  const ad = CESIT[tur], c = new Map(); for (const h of Array.isArray(liste) ? liste : []) { if (!h || typeof h !== "object") continue; let i = ad.indexOf(String(h.cesit)); if (i < 0 && Number.isInteger(h.cesit) && h.cesit >= 0 && h.cesit < ad.length) i = h.cesit; const n = sikis(h.adet, 0, 300, 0); if (i < 0 || n < 1 || (!c.has(i) && c.size === 3)) continue; c.set(i, (c.get(i) ?? 0) + n); }
  if (!c.size) c.set(0, 16).set(2, 16); return [...c].map(([cesit, adet]) => ({ cesit, adet, kalan: adet }));
}
export function kur(tohum, seviye = 0, veri = {}) {
  veri = veri && typeof veri === "object" ? veri : {}; seviye = sikis(seviye, 0, EN_ZOR, 0); tohum = Number(tohum); const ad = veri.tur === "esya" && Object.hasOwn(YERINDE, veri.bolge) ? YERINDE[veri.bolge] : veri.tur, tur = Object.hasOwn(CESIT, ad) ? ad : "banknot", z = ayar(seviye), hamle = Math.round(sikis(veri.hamle, 1, 99, 20) * UZAT), hedefler = hedefOku(tur, veri.hedef);
  const agir = hedefler.reduce((t, h) => t + h.adet ** 7, 0) ** (1 / 7); /* en çok istenen parça belirler, öbürleri az ekler */ for (const h of hedefler) h.adet = h.kalan = Math.max(1, Math.round(h.adet / agir * hamle * z.yuk));
  const o = { tur, tohum: Number.isFinite(tohum) ? tohum | 0 : 1, seviye, z, t: 0, no: 0, hamle, toplam: hamle, hedefler, renkler: [], g: Array.from({ length: SATIR }, () => Array(SUTUN).fill(null)), mesgul: 0, sonuc: null, bekle: 0, derece: 0, bitti: false, kedi: 0 };
  // raftaki çeşitler: hedeftekiler hep var, gerisi sırayla tamamlanır
  o.renkler = hedefler.map(h => h.cesit); for (let i = 0; o.renkler.length < RENK_SAYISI; i++) if (!o.renkler.includes(i)) o.renkler.push(i);
  doldur(o); let kilit = sikis(veri.kilit, 0, 10, 0); for (let i = 0; kilit && i < 400; i++) { const r = 1 + Math.floor(rnd(o) * (SATIR - 2)), s = Math.floor(rnd(o) * SUTUN), h = o.g[r][s]; if (h.kilit || (i < 200 && komsu(r, s).some(([a, b]) => o.g[a][b].kilit))) continue; h.kilit = true; kilit--; }
  if (!hamleVar(o)) karistir(o); return o;
}
const komsu = (r, s) => [[r - 1, s], [r + 1, s], [r, s - 1], [r, s + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < SATIR && b < SUTUN);
const gecerli = (r, s) => Number.isInteger(r) && Number.isInteger(s) && r >= 0 && s >= 0 && r < SATIR && s < SUTUN;
const sade = h => h && h.ne === "parca" && !h.kilit;
const yeni = o => ({ no: o.no++, ne: "parca", c: o.renkler[Math.floor(rnd(o) * o.renkler.length)], kilit: false });
// Kilitli göz yerinde durur, öbür parçalar onun arkasından geçip düşer: rafta hiç boşluk kalmaz
function doldur(o) {
  for (let s = 0; s < SUTUN; s++) { const yer = []; for (let r = SATIR - 1; r >= 0; r--) if (!o.g[r][s]?.kilit) yer.push(r); const kalan = yer.map(r => o.g[r][s]).filter(Boolean); for (const r of yer) o.g[r][s] = kalan.shift() ?? null; }
  for (let r = SATIR - 1; r >= 0; r--) for (let s = 0; s < SUTUN; s++) o.g[r][s] ??= yeni(o);
}

export function grup(o, r, s) {
  if (!gecerli(r, s) || !sade(o.g[r][s])) return []; const c = o.g[r][s].c, gor = new Set([r * SUTUN + s]), l = [[r, s]];
  for (let i = 0; i < l.length; i++) for (const [a, b] of komsu(...l[i])) { const k = a * SUTUN + b; if (!gor.has(k) && sade(o.g[a][b]) && o.g[a][b].c === c) { gor.add(k); l.push([a, b]); } } return l;
}
export function gruplar(o) { const gor = new Set(), l = []; for (let r = 0; r < SATIR; r++) for (let s = 0; s < SUTUN; s++) { if (gor.has(r * SUTUN + s)) continue; const g = grup(o, r, s); g.forEach(([a, b]) => gor.add(a * SUTUN + b)); if (g.length > 1) l.push(g); } return l; }
const hamleVar = o => o.g.some(x => x.some(h => h.ne !== "parca" && !h.kilit)) || gruplar(o).length > 0;
const alan = (ne, r, s) => { const l = []; for (let a = 0; a < SATIR; a++) for (let b = 0; b < SUTUN; b++) if (ne === "lastik" ? a === r : Math.abs(a - r) < 2 && Math.abs(b - s) < 2) l.push([a, b]); return l; };
// Hedefe en çok yarayan göz: ipucu bunu gösterir. Ağırlıklar 600 elde en çok kazandıran ölçüyle seçildi
export function enIyi(o) {
  const ihtiyac = c => (o.hedefler.find(h => h.cesit === c)?.kalan ?? 0) > 0; let en = null, puan = -1; const bak = (yer, l, ek = 0) => { const p = l.reduce((t, [a, b]) => t + (o.g[a][b].kilit ? .4 : ihtiyac(o.g[a][b].c) ? 1 : .12), ek); if (p > puan) { puan = p; en = yer; } };
  for (const g of gruplar(o)) bak(g[0], g, g.length >= KASA ? 2.5 : g.length >= LASTIK ? .5 : 0); o.g.forEach((x, r) => x.forEach((h, s) => { if (h.ne !== "parca" && !h.kilit) bak([r, s], alan(h.ne, r, s), -.2); })); return en;
}

// Parmak bir göze dokundu
export function dokun(o, r, s) {
  if (o.bitti || o.sonuc || o.mesgul > 0 || !gecerli(r, s)) return []; const h = o.g[r][s], ol = [], al = new Map(), ac = new Set(), k = (a, b) => a * SUTUN + b; let ozel = null;
  if (h.ne === "parca") { const l = grup(o, r, s); if (l.length < 2) return [{ tur: "bos", r, s, kilit: h.kilit }]; for (const [a, b] of l) al.set(k(a, b), [a, b, 0]); ozel = l.length >= KASA ? "kasa" : l.length >= LASTIK ? "lastik" : null; }
  else { // özel desteler yolundaki öbürlerini de ateşler
    const sira = [[r, s]], gor = new Set([k(r, s)]); for (let i = 0; i < sira.length; i++) { const [a, b] = sira[i], ne = o.g[a][b].ne; ol.push({ tur: "patla", ne, r: a, s: b, no: o.g[a][b].no, sira: i }); for (const [x, y] of alan(ne, a, b)) { const q = o.g[x][y], n = k(x, y); if (q.kilit) ac.add(n); else if (q.ne !== "parca") { if (!gor.has(n)) { gor.add(n); sira.push([x, y]); } } else if (!al.has(n)) al.set(n, [x, y, i]); } }
    for (const [a, b] of sira) o.g[a][b] = null; }
  const gozler = []; for (const [a, b, i] of al.values()) { const q = o.g[a][b], hd = o.hedefler.findIndex(x => x.cesit === q.c), say = hd >= 0 && o.hedefler[hd].kalan > 0; if (say && --o.hedefler[hd].kalan === 0) ol.push({ tur: "tamam", i: hd }); gozler.push({ no: q.no, r: a, s: b, c: q.c, hedef: say ? hd : -1, sira: i }); for (const [x, y] of komsu(a, b)) if (o.g[x][y]?.kilit) ac.add(k(x, y)); }
  for (const { r: a, s: b } of gozler) o.g[a][b] = null; ol.push({ tur: "topla", r, s, gozler }); for (const n of [...ac].sort((a, b) => a - b)) { const a = Math.floor(n / SUTUN), b = n % SUTUN; o.g[a][b].kilit = false; ol.push({ tur: "ac", r: a, s: b, no: o.g[a][b].no }); }
  if (ozel) { o.g[r][s] = { no: o.no++, ne: ozel, c: null, kilit: false }; ol.push({ tur: "ozel", ne: ozel, r, s, no: o.g[r][s].no }); }
  o.hamle--; o.mesgul = DUSUS; doldur(o);
  if (o.hedefler.every(x => x.kalan === 0)) { o.sonuc = "kazandi"; const p = o.hamle / o.toplam; o.derece = p >= .2 ? 3 : p >= .08 ? 2 : 1; o.bekle = SON[1]; } else if (o.hamle <= 0) { o.sonuc = "hamle"; o.bekle = SON[0]; } else if (!hamleVar(o)) ol.push(...karistir(o)); return ol;
}
// Dokunulacak grup kalmadı: kilitsiz parçalar yer değiştirir. Yine grup çıkmazsa aynı iki parça yan yana konur
export function karistir(o) {
  const yer = []; for (let r = 0; r < SATIR; r++) for (let s = 0; s < SUTUN; s++) if (!o.g[r][s].kilit) yer.push([r, s]); const tak = ([a, b], [x, y]) => { [o.g[a][b], o.g[x][y]] = [o.g[x][y], o.g[a][b]]; };
  for (let i = yer.length - 1; i > 0; i--) tak(yer[i], yer[Math.floor(rnd(o) * (i + 1))]);
  if (!hamleVar(o)) { const cift = yer.map(y => [y, komsu(...y).find(([a, b]) => !o.g[a][b].kilit)]).find(x => x[1]), c = [0, 1, 2, 3, 4].find(c => yer.filter(([a, b]) => o.g[a][b].c === c).length > 1); if (cift && c !== undefined) { tak(cift[0], yer.find(([a, b]) => o.g[a][b].c === c)); tak(cift[1], yer.find(y => o.g[y[0]][y[1]].c === c && !(y[0] === cift[0][0] && y[1] === cift[0][1]))); } }
  return [{ tur: "karistir" }];
}
// Kedi beş kez sevilince patisinin altındaki hamleyi verir, oyunda bir kez
export function kediSev(o) { if (o.bitti || o.sonuc) return []; const hediye = ++o.kedi === KEDI; if (hediye) o.hamle++; return [{ tur: "kedi", n: o.kedi, hediye }]; }
export function ilerle(o, dt) {
  if (o.bitti) return []; dt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 1) : 0; o.t += dt; o.mesgul = Math.max(0, o.mesgul - dt); if (!o.sonuc || (o.bekle -= dt) > 0) return [];
  o.bitti = true; return [{ tur: "bitti", kazandi: o.sonuc === "kazandi", derece: o.derece, puan: o.hamle }];
}
