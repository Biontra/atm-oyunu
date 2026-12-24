// Camın dışının kuralları: hangi gün hangi hava, hangi saatte hangi ışık, arkadan kim geçer, pervaza ne zaman kuş konar.
// Çizim bilmez, Math.random kullanmaz: aynı tohum aynı gün aynı havayı verir.
import { rastgele } from "./rastgele.js";
export const BOLGE = ["mahalle", "meydan", "sahil", "hava", "koy"], bolgeNo = b => typeof b === "number" ? (BOLGE[b] ? b : 0) : Math.max(0, BOLGE.indexOf(b));

// ---- Hava
export const BASLIK = { acik: "Güneşli", bulutlu: "Bulutlu", yagmur: "Yağmurlu", kar: "Karlı", ruzgar: "Rüzgârlı", sis: "Sisli", marti: "Martılı", gokkusagi: "Gökkuşağı" }, HAVALAR = Object.keys(BASLIK);
// Yüz günde kaç gün. Sis yalnız Köy'de, martı yalnız Sahil'de; Sahil'e kar yağmaz
const AGIRLIK = {
  mahalle: { acik: 40, bulutlu: 17, yagmur: 19, ruzgar: 13, kar: 11 }, meydan: { acik: 38, bulutlu: 17, yagmur: 18, ruzgar: 12, kar: 15 }, sahil: { acik: 25, marti: 25, ruzgar: 18, yagmur: 17, bulutlu: 15 },
  hava: { acik: 36, bulutlu: 21, yagmur: 18, ruzgar: 14, kar: 11 }, koy: { acik: 29, sis: 22, yagmur: 16, kar: 14, ruzgar: 10, bulutlu: 9 },
};
export const ACIK_GUN = 2, KUSAK = .5; // ilk günler hep açık; yağmurun ertesi sabahı yarı yarıya gökkuşağı
// Müşteriye etkisi (0-1): semsiye: elinde şemsiyeyle gelme, islak: üstü ıslak, usume: titreme ve atkı
const ETKI = { yagmur: [.6, .8, .3], kar: [.15, .3, 1], ruzgar: [0, 0, .4], sis: [0, .15, .35], bulutlu: [.1, 0, .1], gokkusagi: [.15, .2, 0] }, YOK = [0, 0, 0];
const zar = (tohum, gun, no, tuz) => { const s = { tohum: Math.imul(tohum | 0, 0x9E3779B1) ^ Math.imul(gun + 1, 0x85EBCA6B) ^ Math.imul(no * 31 + tuz, 0xC2B2AE35) }; rastgele(s); return rastgele(s); };
const cek = (L, u) => { let t = 0; for (const k in L) t += L[k]; u *= t; for (const k in L) if ((u -= L[k]) < 0) return k; return "acik"; };
export const havaEtki = ad => { const [semsiye, islak, usume] = ETKI[ad] ?? YOK; return { semsiye, islak, usume }; };
// Günde bir kez çağrılır. Aynı kapalı hava iki gün üst üste gelmez, yağmurdan sonra gökkuşağı çıkabilir
export function havaSec(tohum, gun, bolge) {
  const no = bolgeNo(bolge), L = AGIRLIK[BOLGE[no]]; let ad = "acik", g = Math.max(1, Math.floor(gun) || 1);
  for (let i = Math.min(g, ACIK_GUN + 1); i <= g; i++) { const once = ad; if (i <= ACIK_GUN) { ad = "acik"; continue; } ad = once === "yagmur" && zar(tohum, i, no, 7) < KUSAK ? "gokkusagi" : cek(L, zar(tohum, i, no, 1)); if (ad === once && ad !== "acik") ad = "acik"; }
  return { ad, baslik: BASLIK[ad], guc: ad === "acik" ? 1 : .7 + .3 * zar(tohum, g, no, 3), ...havaEtki(ad) };
}

// ---- Işık: günün altı anı, arası yumuşak geçer. Renkler doğrusal uzayda tutulur
const dog = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const yum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// g: günün oranı, ton ve ton_: sokağın çarpanı ve gücü, aksam: batan güneşte çekilmiş resmin payı, lamba: yanan camlar, gunes: ufuktaki parıltı, isik ve guc: kabine vuran
const ANLAR = [
  { g: 0, ton: "#dfe9ff", ton_: 1.0, aksam: 0, lamba: .1, pus: .016, gunes: .0, ust: "#5b9fd6", orta: "#a9d3ea", ufuk: "#f6ead6", bulut: "#fff3ea", alt: "#b9c9dc", sis: "#dfe9f0", isik: "#cfe8ff", guc: 1.0 },
  { g: .2, ton: "#fffdf6", ton_: 1.1, aksam: 0, lamba: 0, pus: .006, gunes: 0, ust: "#3f93d2", orta: "#93cdea", ufuk: "#eef0dc", bulut: "#ffffff", alt: "#c3d4e2", sis: "#dcebee", isik: "#def1ff", guc: 1.12 },
  { g: .48, ton: "#fff8e8", ton_: 1.14, aksam: 0, lamba: 0, pus: .004, gunes: 0, ust: "#3488ca", orta: "#8ccbe8", ufuk: "#f0eeda", bulut: "#ffffff", alt: "#c6d3dc", sis: "#e6ecdf", isik: "#f0f5f4", guc: 1.16 },
  { g: .68, ton: "#ffecc8", ton_: 1.14, aksam: .55, lamba: .1, pus: .004, gunes: .45, ust: "#4f8fc4", orta: "#d6cfae", ufuk: "#ffd48c", bulut: "#ffeccb", alt: "#d8b594", sis: "#f6d9a6", isik: "#ffd596", guc: 1.12 },
  { g: .85, ton: "#ffdcbc", ton_: 1.15, aksam: 1, lamba: .55, pus: .005, gunes: 1, ust: "#6c79b6", orta: "#eea68e", ufuk: "#ffa95c", bulut: "#ffc7a0", alt: "#b9788c", sis: "#f6ae84", isik: "#ffab78", guc: .92 },
  { g: 1, ton: "#dcb6d6", ton_: .84, aksam: 1, lamba: 1, pus: .006, gunes: .5, ust: "#45478c", orta: "#b26aa0", ufuk: "#ff8f7c", bulut: "#f0909c", alt: "#6c4c86", sis: "#b07aa8", isik: "#ec92a4", guc: .6 },
].map(a => { const q = {}; for (const k in a) q[k] = typeof a[k] === "string" ? dog(a[k]) : a[k]; return q; });
const RENKLER = Object.keys(ANLAR[0]).filter(k => Array.isArray(ANLAR[0][k])), SAYILAR = Object.keys(ANLAR[0]).filter(k => !Array.isArray(ANLAR[0][k]) && k !== "g");
// Havanın ışığa etkisi. kapali: güneşsiz resmin payı, golge: geçen bulutun sokağa düşen gölgesi
const ORTU = {
  acik: { kapali: 0, bulut: .85, golge: .35 }, marti: { kapali: 0, bulut: .85, golge: .3 }, ruzgar: { kapali: .12, bulut: 1, golge: .85, ruzgar: 1 }, bulutlu: { kapali: .72, bulut: 1, golge: .6, koyu: .14 },
  yagmur: { kapali: 1, bulut: 0, golge: 0, koyu: .5, islak: 1, lamba: .6, pus: .005, ruzgar: .35 }, kar: { kapali: 1, bulut: 0, golge: 0, koyu: .1, kar: 1, lamba: .4, pus: .007 }, sis: { kapali: .85, bulut: .2, golge: 0, koyu: .04, pus: .085, lamba: .35 }, gokkusagi: { kapali: .1, bulut: 1, golge: .5, islak: .8, kusak: 1 },
};
const KAPALI = { ust: dog("#8794a2"), orta: dog("#aab4bd"), ufuk: dog("#c9cfd2"), sis: dog("#bcc6cd"), bulut: dog("#d6dce1"), alt: dog("#8b96a3"), isik: dog("#c3d3e0") }, BEYAZ = [1, 1, 1];
export const yeniIsik = () => { const o = { kapali: 0, bulutluk: 0, golge: 0, islak: 0, kar: 0, birikme: 0, yagis: 0, ruzgar: 0, kusak: 0 }; for (const k of RENKLER) o[k] = [0, 0, 0]; for (const k of SAYILAR) o[k] = 0; return o; };
// o'nun içine yazar, yeni nesne üretmez. g: 0 sabah, 1 kapanış
export function gunIsigi(g, ad, guc, o) {
  g = Math.max(0, Math.min(1, g || 0)); const h = ORTU[ad] ?? ORTU.acik; let i = 0; while (i < ANLAR.length - 2 && g > ANLAR[i + 1].g) i++; const a = ANLAR[i], b = ANLAR[i + 1], u = yum(a.g, b.g, g);
  for (const k of RENKLER) for (let j = 0; j < 3; j++) o[k][j] = a[k][j] + (b[k][j] - a[k][j]) * u; for (const k of SAYILAR) o[k] = a[k] + (b[k] - a[k]) * u;
  const K = h.kapali; o.kapali = K; o.bulutluk = h.bulut; o.golge = h.golge * (1 - o.aksam * .7); o.ruzgar = h.ruzgar ?? 0;
  o.yagis = h.islak === 1 || h.kar ? yum(0, .08, g) * guc * (h.kar ? .8 + .2 * Math.sin(g * 11) : .78 + .22 * Math.sin(g * 17 + 1)) : 0;
  o.kar = h.kar ?? 0; o.birikme = h.kar ? .25 + .75 * yum(0, .75, g) : 0; o.kusak = h.kusak ? yum(0, .1, g) * (1 - yum(.42, .72, g)) : 0; o.islak = h.kusak ? h.islak * (1 - yum(.3, .8, g)) : h.islak ? .55 + .45 * yum(0, .15, g) : 0;
  // Bulut kapatınca gök grileşir ama saatin rengini biraz taşır; akşam karanlığı korunur
  const ak = 1 - .45 * yum(.72, 1, g), L = .8; if (K) for (const k in KAPALI) for (let j = 0; j < 3; j++) o[k][j] += (KAPALI[k][j] * ak * (.72 + .28 * a.ton[j]) - o[k][j]) * K * L;
  for (let j = 0; j < 3; j++) o.ton[j] += (BEYAZ[j] * (o.ton[j] * .3 + .7) - o.ton[j]) * K * .7; const koyu = 1 - (h.koyu ?? 0) * guc; o.ton_ *= koyu; o.guc *= koyu * (1 - .16 * K); o.gunes *= 1 - K; o.pus += h.pus ?? 0; if (ad === "sis") o.pus *= 1 - .45 * yum(.1, .6, g); o.lamba = Math.min(1, o.lamba + (h.lamba ?? 0)); o.aksam *= 1 - K * .6; return o;
}

// ---- Geçenler. yol: yan (ATM'nin önünden enine), boy (kaldırımdan sokağın içine), gok, deniz
// d: kameradan uzaklık [en az, en çok], hiz: saniyede yol, adim: yarım adımın boyu
export const GECEN = {
  yaya0: { yol: "yan", d: [4.9, 5.7], hiz: [.85, 1.2], adim: .62, yaya: 1 }, yaya1: { yol: "yan", d: [4.9, 5.7], hiz: [.75, 1.1], adim: .6, yaya: 1 }, yaya2: { yol: "yan", d: [4.9, 5.7], hiz: [.9, 1.3], adim: .62, yaya: 1 },
  gelen: { yol: "boy", d: [4.6, 17], hiz: [.8, 1.1], adim: .6, yaya: 1, yon: 1 }, giden: { yol: "boy", d: [4.6, 17], hiz: [.8, 1.1], adim: .6, yaya: 1, yon: -1 },
  bisiklet: { yol: "yan", d: [5.7, 6.1], hiz: [2.2, 2.9], adim: .9 }, araba: { yol: "yan", d: [6.5, 6.9], hiz: [2.8, 3.8], adim: 9 }, araba2: { yol: "yan", d: [6.5, 6.9], hiz: [2.8, 3.8], adim: 9 }, minibus: { yol: "yan", d: [6.8, 7.1], hiz: [2.4, 3], adim: 9 }, simitci: { yol: "yan", d: [5.7, 6], hiz: [.7, .85], adim: .6 },
  marti: { yol: "gok", d: [8, 16], hiz: [1.8, 3], adim: .5, y: [3.2, 5.4] }, tekne: { yol: "deniz", d: [24, 30], hiz: [.8, 1.2], adim: 9 }, ucak: { yol: "gok", d: [46, 50], hiz: [5.5, 6.5], adim: 9, y: [4, 6], tirman: .3 },
  koyun: { yol: "yan", d: [5.2, 5.7], hiz: [.55, .75], adim: .3 }, traktor: { yol: "yan", d: [6.6, 7], hiz: [1.2, 1.6], adim: .7 },
};
const YAYALAR = { yaya0: 14, yaya1: 14, yaya2: 14, gelen: 9, giden: 9 };
export const BOLGE_GECEN = {
  mahalle: { ...YAYALAR, bisiklet: 12, araba: 9, araba2: 5, minibus: 9, simitci: 9 }, meydan: { ...YAYALAR, bisiklet: 9, araba: 7, araba2: 7, minibus: 7, simitci: 7 }, sahil: { ...YAYALAR, bisiklet: 10, marti: 26, tekne: 18 }, hava: { ...YAYALAR, araba: 8, minibus: 9, ucak: 16 }, koy: { yaya0: 12, yaya1: 12, gelen: 8, giden: 8, koyun: 24, traktor: 18 },
};
export const EN_COK = 3, KENAR = .68; // KENAR: uzaklık başına yatay yol, camın iki yanından biraz dışarı
export const yeniGecen = (tohum = 1) => ({ tohum: tohum | 0, bekle: .4, once: "", liste: Array.from({ length: EN_COK }, () => ({ tur: "", x: 0, y: 0, d: 5, yon: 1, hiz: 1, faz: 0, semsiye: -1 })) });
const arasi = (d, a) => a[0] + (a[1] - a[0]) * rastgele(d);
function yolaCik(d, p, tur, ad) {
  const G = GECEN[tur]; p.tur = tur; p.faz = rastgele(d) * 2; p.hiz = arasi(d, G.hiz) * (ad === "yagmur" && G.yaya ? 1.3 : 1); p.semsiye = G.yaya && ad === "yagmur" && rastgele(d) < .75 ? Math.floor(rastgele(d) * 4) : -1; p.y = 0; const sag = rastgele(d) < .5 ? 1 : -1;
  if (G.yol === "boy") { p.yon = G.yon; p.d = G.yon > 0 ? G.d[1] : G.d[0]; p.x = sag * 2.3; } else { p.yon = tur === "ucak" ? -1 : sag; p.d = arasi(d, G.d); p.x = tur === "tekne" ? -.86 * p.d : -p.yon * (KENAR * p.d + .8); if (tur === "tekne") p.yon = 1; if (G.y) p.y = arasi(d, G.y); }
}
const bitti = (p, G) => G.yol === "boy" ? G.yon > 0 ? p.d < G.d[0] - .8 : p.d > G.d[1] : p.yon * p.x > (p.tur === "tekne" ? -.1 * p.d : KENAR * p.d + .8);
// Her karede çağrılır. ad: havanın adı. Kötü havada sokak tenhalaşır, martı gününde martı çoğalır
export function gecenIlerle(d, dt, bolge, ad = "acik") {
  let bos = null, dolu = 0; for (const p of d.liste) { if (!p.tur) { bos ??= p; continue; } const G = GECEN[p.tur], yol = p.hiz * dt; if (G.yol === "boy") p.d -= G.yon * yol; else p.x += p.yon * yol; p.y += (G.tirman ?? 0) * yol; p.faz += yol / G.adim; if (bitti(p, G)) p.tur = ""; else dolu++; }
  if ((d.bekle -= dt) > 0 || !bos) return d; const L = BOLGE_GECEN[BOLGE[bolgeNo(bolge)]]; let tur = "", dene = 0; do { let t = 0, u = rastgele(d); for (const k in L) t += L[k]; u *= t; for (const k in L) if ((u -= L[k]) < 0) { tur = k; break; } if (ad === "marti" && rastgele(d) < .5) tur = "marti"; } while (++dene < 5 && (tur === d.once || GECEN[tur].yol === "gok" && (ad === "sis" || ad === "kar") || ad === "yagmur" && (tur === "bisiklet" || tur === "simitci")));
  for (const p of d.liste) if (p.tur === tur) { d.bekle = .6; return d; } yolaCik(d, bos, tur, ad); d.once = tur; d.bekle = (dolu ? 2.6 : 1.1) + rastgele(d) * (ad === "kar" || ad === "sis" || ad === "yagmur" ? 4.5 : 2.6); return d;
}

// ---- Pervaza konan martı (Sahil, martılı gün). t: saniye. cikti: { var, x, y, kanat (0-1 açık), bas (dönüş), gaga (0-1 cama vurur) }
export const KONUK = { ara: 34, gel: 1.3, kal: 15, git: 1.1 };
const BAKIS = [0, .9, .2, -.7, 0, .5]; // başını çevirdiği yönler
export function konukHali(t, o) {
  const u = ((t % KONUK.ara) + KONUK.ara) % KONUK.ara - 5, tur = Math.floor(t / KONUK.ara), yan = tur % 2 ? 1 : -1, son = KONUK.gel + KONUK.kal; o.var = u > 0 && u < son + KONUK.git; o.yan = yan; o.x = o.y = o.kanat = o.bas = o.gaga = 0; if (!o.var) return o;
  const uc = u < KONUK.gel ? 1 - yum(0, KONUK.gel, u) : yum(son, son + KONUK.git, u); o.x = uc * 2.6; o.y = uc * 1.9 - Math.sin(uc * Math.PI) * .25; o.kanat = u < KONUK.gel + .25 ? 1 - yum(KONUK.gel - .1, KONUK.gel + .25, u) : yum(son - .3, son, u);
  const v = u - KONUK.gel; if (v > 0 && v < KONUK.kal) { o.bas = BAKIS[Math.floor(v / 1.4) % 6] * yum(0, .16, v % 1.4 / 1.4) + BAKIS[(Math.floor(v / 1.4) + 5) % 6] * (1 - yum(0, .16, v % 1.4 / 1.4)); const g = v % 7; o.gaga = g > 5 && g < 6.2 ? Math.max(0, Math.sin((g - 5) / 1.2 * Math.PI * 6)) : 0; } return o;
}
