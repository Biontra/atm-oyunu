// Dekont: ATM'de yaşayan tekir kedi. Kürkün tamamı tek deri (iskeletli), pozlar aynı sayı dizisinden geçer, aralarında yaylanarak kayar.
// kediYap(M) -> { g, guncelle(dt, durum) }. durum: { poz, hiz, bak: [x, y], kuyruk: 0-1, para: ağzında bozukluk }. +z burun, ayaklar y=0
import * as T from "three"; import { tuval } from "./parca.js"; import { GURULTU } from "./gorsel.js";
const PI = Math.PI, kis = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, kar = (a, b, t) => a + (b - a) * t, yum = (a, b, x) => { x = kis((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const POZLAR = ["yuru", "otur", "yat", "uyu", "geril", "yala", "pati", "zipla", "kork", "mirla"];
// Zıplama tek seferlik: çömelir, "kalk"ta havalanır, "kon"da yere değer. Kediyi taşıyan bu arada yerini değiştirir
export const ZIPLA = { kalk: .26, kon: .66, sure: 1.05, boy: .2 };

// ---- İskelet: dinlenirken bütün kemikler dünya eksenindedir, yalnız yerleri farklı
const KEMIK = [["kalca", -1, 0, .235, -.15], ["bel", 0, 0, .246, -.085], ["sirt", 1, 0, .25, -.015], ["gogus", 2, 0, .246, .055], ["boyun", 3, 0, .275, .115], ["kafa", 4, 0, .33, .15]];
for (const s of [1, -1]) KEMIK.push(["kulak", 5, s * .066, .428, .168]);
const ON = [], ARKA = [], KUYRUK = [], KN = 9, KB = .038;
for (const s of [1, -1]) { const n = KEMIK.length; ON.push([n, n + 1, n + 2]); KEMIK.push(["omuz", 3, s * .05, .205, .09], ["dirsek", n, s * .053, .118, .064], ["bilek", n + 1, s * .053, .034, .086]); }
for (const s of [1, -1]) { const n = KEMIK.length; ARKA.push([n, n + 1, n + 2, n + 3]); KEMIK.push(["uyluk", 0, s * .05, .215, -.15], ["diz", n, s * .06, .138, -.1], ["topuk", n + 1, s * .056, .083, -.186], ["ayak", n + 2, s * .056, .022, -.156]); }
for (let i = 0; i < KN; i++) { KUYRUK.push(KEMIK.length); KEMIK.push(["kuyruk", i ? KEMIK.length - 1 : 0, 0, .268, -.218 - i * KB]); }
const YER = KEMIK.map(k => new T.Vector3(k[2], k[3], k[4])), UST = KEMIK.map(k => k[1]), KM = [0, .368, .19]; // KM: kafanın ortası

// ---- Biçim: yumuşakça birleşen top ve boğumlar. Yarısı yazılır, öbür yarısı aynadır
const top = (x, y, z, a, b, c, k) => ({ x, y, z, a, b, c, k }), bogum = (p, q, r, u, k) => ({ x: p[0], y: p[1], z: p[2], ux: q[0] - p[0], uy: q[1] - p[1], uz: q[2] - p[2], l: (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2, r, u, k });
const uzaklik = (s, x, y, z) => {
  if (s.r !== undefined) { const a = x - s.x, b = y - s.y, c = z - s.z, t = kis((a * s.ux + b * s.uy + c * s.uz) / s.l), i = a - s.ux * t, j = b - s.uy * t, k = c - s.uz * t; return Math.sqrt(i * i + j * j + k * k) - (s.r + (s.u - s.r) * t); }
  const a = (x - s.x) / s.a, b = (y - s.y) / s.b, c = (z - s.z) / s.c, m = Math.sqrt(a * a + b * b + c * c), n = Math.sqrt((a / s.a) ** 2 + (b / s.b) ** 2 + (c / s.c) ** 2); return n < 1e-6 ? -Math.min(s.a, s.b, s.c) : m * (m - 1) / n;
};
const kat = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const alan = L => (x, y, z) => { x = Math.abs(x); let d = 1; for (const s of L) d = kat(d, uzaklik(s, x, y, z), s.k); return d; };
const pt = (x, z, k = 1) => [top(x, .021, z + .012, .029 * k, .023, .036, .02), ...[-1.5, -.5, .5, 1.5].map(i => top(x + i * .0135, .0145, z + .042 - Math.abs(i) * .0045, .0098, .0135, .014, .005))]; // pati ve dört parmağı
const GOVDE = [top(0, .232, -.158, .079, .083, .088, .05), top(0, .222, -.045, .083, .088, .125, .06), top(0, .228, .066, .076, .092, .082, .06), bogum([0, .262, .1], [0, .335, .155], .066, .058, .05), top(0, .205, .128, .043, .05, .034, .04),
  top(.043, .192, -.152, .046, .076, .066, .035), top(.043, .2, .082, .037, .068, .046, .035), bogum([.05, .2, .088], [.053, .118, .066], .037, .031, .03), bogum([.053, .118, .066], [.053, .03, .086], .0295, .0245, .02), ...pt(.053, .09),
  bogum([.052, .195, -.145], [.06, .135, -.106], .05, .036, .03), bogum([.06, .138, -.102], [.056, .083, -.184], .034, .0225, .022), bogum([.056, .083, -.184], [.056, .024, -.158], .0215, .0225, .02), ...pt(.056, -.15), bogum([0, .262, -.2], [0, .268, -.555], .0275, .0215, .035)];
const KAFA = [top(0, .008, -.004, .115, .098, .1, .02), top(.05, -.032, .022, .066, .055, .062, .04), top(0, -.03, .062, .058, .045, .05, .04), top(.0225, -.037, .098, .0285, .0235, .024, .012), top(0, -.062, .088, .026, .017, .022, .014), bogum([0, .03, .08], [0, -.01, .112], .024, .015, .04)];
// Kulak: kıvrık, kenarı yuvarlak üçgen
const KE = .24, KX = .064, KY = .062, kulakU = (x, y) => [(x - KX) * Math.cos(KE) - (y - KY) * Math.sin(KE), (x - KX) * Math.sin(KE) + (y - KY) * Math.cos(KE)], kulakEn = v => .049 * (1 - kis(v / .1) ** 1.5) + .0005;
const kulak = (x, y, z) => { const [u, v] = kulakU(x, y), en = kulakEn(v), w = z + .012 - u * u * 13 + v * .06 + (v > 0 ? v * v * 1.6 : 0), dx = Math.max(Math.abs(u) - en, 0), dy = Math.max(-v - .02, v - .096, 0); return Math.sqrt(dx * dx * .7 + dy * dy + w * w) - .0068; };
const kafaAlan = (() => { const f = alan(KAFA); return (x, y, z) => kat(f(x, y, z), kulak(Math.abs(x), y, z), .02); })(), govdeAlan = alan(GOVDE);

// Yüzey ağı: işaretin değiştiği her göze bir köşe, köşe sonra tam yüzeye itilir
function deri(f, x1, y0, y1, z0, z1, h) {
  const n = Math.ceil(x1 / h), X = 2 * n + 1, Y = Math.ceil((y1 - y0) / h) + 1, Z = Math.ceil((z1 - z0) / h) + 1, d = new Float32Array(X * Y * Z), no = new Int32Array(X * Y * Z).fill(-1), at = (i, j, k) => i + X * (j + Y * k), p = [], ix = [];
  for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = n; i < X; i++) d[at(i, j, k)] = d[at(2 * n - i, j, k)] = f((i - n) * h, y0 + j * h, z0 + k * h);
  const K = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], A = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], e = .0012;
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    let ic = 0; for (const c of K) if (d[at(i + c[0], j + c[1], k + c[2])] < 0) ic++; if (!ic || ic === 8) continue; let a = 0, b = 0, c = 0, m = 0;
    for (const [q, r] of A) { const u = K[q], v = K[r], s = d[at(i + u[0], j + u[1], k + u[2])], t = d[at(i + v[0], j + v[1], k + v[2])]; if (s < 0 === t < 0) continue; const w = s / (s - t); a += u[0] + (v[0] - u[0]) * w; b += u[1] + (v[1] - u[1]) * w; c += u[2] + (v[2] - u[2]) * w; m++; }
    no[at(i, j, k)] = p.length / 3; p.push((i - n + a / m) * h, y0 + (j + b / m) * h, z0 + (k + c / m) * h);
  }
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const s = d[at(i, j, k)] < 0; for (const [a, b, c, A1, A2] of [[1, 0, 0, [0, 1, 0], [0, 0, 1]], [0, 1, 0, [0, 0, 1], [1, 0, 0]], [0, 0, 1, [1, 0, 0], [0, 1, 0]]]) { if (s === d[at(i + a, j + b, k + c)] < 0) continue; const q = no[at(i, j, k)], r = no[at(i - A1[0], j - A1[1], k - A1[2])], t = no[at(i - A1[0] - A2[0], j - A1[1] - A2[1], k - A1[2] - A2[2])], u = no[at(i - A2[0], j - A2[1], k - A2[2])]; if (s) ix.push(q, r, t, q, t, u); else ix.push(q, t, r, q, u, t); } }
  const N = new Array(p.length); for (let i = 0; i < p.length; i += 3) { let x = p[i], y = p[i + 1], z = p[i + 2], a, b, c; for (let t = 0; t < 2; t++) { a = f(x + e, y, z) - f(x - e, y, z); b = f(x, y + e, z) - f(x, y - e, z); c = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; if (!t) { const m = kis(f(x, y, z), -h, h); x -= a * m; y -= b * m; z -= c * m; } } p[i] = x; p[i + 1] = y; p[i + 2] = z; N[i] = a; N[i + 1] = b; N[i + 2] = c; }
  return { p, n: N, ix };
}

// ---- Renk: çizgi ve beyaz birer sayı olarak köşeye yazılır, keskin kenarı parçacık gölgelendiricisi tüy tüy çizer
const TABAN = "#a98d6e", ACIK = "#d6bf9f", PEMBE = "#d58f86", KOYUP = "#9a5a52", rgb = c => new T.Color(c).toArray(), R0 = rgb(TABAN), R1 = rgb(ACIK), R2 = rgb(PEMBE), R3 = rgb(KOYUP), kr = (a, b, t) => [kar(a[0], b[0], t), kar(a[1], b[1], t), kar(a[2], b[2], t)];
const dalga = x => Math.sin(x * 2 * PI);
// Gövde köşesi: [çizgi, beyaz, tüyün yönü (0 geriye, 1 aşağı), kabarma], renk
function govdeRenk(x, y, z, ny, uzuv, t) {
  const X = Math.abs(x); if (uzuv === 3) return [[t > .86 ? 1 : dalga(t * 5.2 + .1) * .9 + .1, -1, 0, .15 + .85 * yum(0, .4, t) * (1 - .55 * yum(.6, 1, t))], kr(R0, R1, kis(-ny) * .5)];
  if (uzuv) { const bilek = uzuv === 1 ? .062 : .056, yk = kis((.2 - y) / .06); return [[kar(dalga(z * 17 + y * 5), dalga(y * 21 + (uzuv === 1 ? .1 : .35) + z * 4) - .15, yk) - yum(.03, .012, X) * 2, (bilek - y) / .02 + dalga(z * 9) * .25, yum(.17, .12, y), .15], kr(R0, R1, yum(.14, .07, y) * .6)]; }
  const u = y - .232, yan = dalga(z * 16.5 + Math.sin(y * 34) * .16 + .2) - yum(.215, .15, y) * 1.6 - yum(.12, .17, z), sirt = (.013 - X) / .009 * (ny > .3 ? 1 : 0) - (ny > .3 ? 0 : 2);
  const karin = (.158 - y) / .02 - yum(-.02, .06, Math.abs(z + .04) - .1), gerdan = (.252 - y) / .03 * (z > .11 ? 1 : 0) + (z - .118) / .012 - (X - .034) / .02 - 1; return [[Math.max(yan, kis(sirt, -1, 1)), Math.max(karin, Math.min(gerdan, 1.5)), 0, u > 0 ? .55 : .2], kr(R0, R1, yum(.215, .16, y) * .85)];
}
// Kafa: alında M, gözün dışından yanağa iki çizgi, beyaz çene ve burun yanı
function kafaRenk(x, y, z, nz, kl) {
  const X = Math.abs(x); if (kl > .3) { const [u, v] = kulakU(X, y), en = kulakEn(v), ic = nz > .05 ? yum(.98, .72, Math.abs(u) / (en + .001)) * yum(.092, .078, v) : 0; return [[ic > .4 ? -1 : kis((v - .066) / .02, -1, 1), -1 + 2.2 * ic * yum(.032, .008, v + Math.abs(u) * .6), 2, .2], kr(R0, kr(R3, R2, yum(.01, .08, v)), ic)]; }
  const yay = X - .018 - Math.max(0, y - .05) * .22, alin = Math.max(1 - Math.abs(X) / .0065, 1 - Math.abs(yay - .012) / .0065, 1 - Math.abs(yay - .04) / .0065) * .8 - yum(.056, .04, y) * 2.4 - yum(.02, .05, X) * yum(.066, .05, y) * 1.5 - yum(-.03, -.08, z) * .3;
  const arka = z < -.02 ? dalga(y * 15 + .2) : -1, yanak = X > .07 ? 1 - Math.min(Math.abs(y + .002 + (.07 - z) * .28), Math.abs(y + .034 + (.07 - z) * .34)) / .0072 - yum(.088, .072, X) * 2 : -1, oz = Math.hypot((X - .05) / .047, (y - .008) / .045);
  const agiz = 1 - Math.hypot((X - .012) / .042, (y + .048) / .034, Math.min(z - .09, 0) / .045), burun = Math.min(1 - X / .012, (.012 - y) / .01, (z - .09) / .01); return [[kis(Math.max(alin, arka, yanak), -1, 1), Math.max(agiz * 4, burun * .8), 2, .2], kr(R0, R1, Math.max(yum(1.5, 1, oz) * .75, yum(0, -.05, y) * .6))];
}
// Köşe hangi kemiğe ne kadar bağlı: önce uzuv, sonra uzvun içinde sıra
const parcaU = (a, b, r, x, y, z) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], t = kis(((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz)); return Math.hypot(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) - r; };
function bagla(x, y, z) {
  const Y = i => YER[i].toArray(), w = new Map(), ek = (i, v) => { if (v > .001) w.set(i, (w.get(i) ?? 0) + v); }, s = x >= 0 ? 0 : 1, o = ON[s], a = ARKA[s];
  const od = [parcaU(Y(o[0]), Y(o[1]), .037, x, y, z), parcaU(Y(o[1]), Y(o[2]), .028, x, y, z), parcaU([x < 0 ? -.053 : .053, .03, .08], [x < 0 ? -.053 : .053, .018, .13], .026, x, y, z)], q = x < 0 ? -.056 : .056;
  const ad = [parcaU([q * .85, .215, -.155], Y(a[1]), .05, x, y, z), parcaU(Y(a[1]), Y(a[2]), .028, x, y, z), parcaU(Y(a[2]), Y(a[3]), .022, x, y, z), parcaU([q, .02, -.156], [q, .018, -.11], .026, x, y, z)];
  const kd = parcaU([0, .264, -.218], [0, .268, -.56], .025, x, y, z), gd = Math.min(uzaklik(GOVDE[0], x, y, z), uzaklik(GOVDE[1], x, y, z), uzaklik(GOVDE[2], x, y, z), uzaklik(GOVDE[3], x, y, z)), do_ = Math.min(...od), da = Math.min(...ad), en = Math.min(gd, do_, da, kd), pay = (d, B) => kis(1 - (d - en) / B) ** 2;
  let g = pay(gd, .035), f = pay(do_, .03), b = pay(da, .035), k = z < -.212 ? pay(kd, .03) : 0; const say = g + f + b + k; g /= say; f /= say; b /= say; k /= say;
  if (g) { const c = [-.085, -.015, .055, .12], e = [.045, .045, .045, .035]; let kalan = 1; for (let i = 0; i < 5; i++) { const t = i < 4 ? yum(c[i] - e[i], c[i] + e[i], z + (i === 3 ? (y - .28) * .6 : 0)) : 0; ek(i, g * kalan * (1 - t)); kalan *= t; } }
  const ic = (d, L, m) => { const n = Math.min(...d), v = d.map(q => kis(1 - (q - n) / .011) ** 2), T1 = v.reduce((a, b) => a + b); v.forEach((q, i) => ek(L[i], m * q / T1)); }; if (f) ic(od, o, f); if (b) ic(ad, a, b);
  if (k) { const t = (-.218 - z) / KB - .5, i = kis(Math.floor(t), 0, KN - 1), u = kis(t - i); ek(KUYRUK[i], k * (1 - u)); ek(KUYRUK[Math.min(KN - 1, i + 1)], k * u); }
  const l = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), T2 = l.reduce((t, a) => t + a[1], 0); while (l.length < 4) l.push([0, 0]); return { l: l.map(([i, v]) => [i, v / T2]), uzuv: kd < .006 && z < -.225 ? 3 : f > .5 ? 1 : b > .5 ? 2 : 0 };
}
let kurkGeo; // bir kez hesaplanır, bütün kediler paylaşır
function kurk() {
  if (kurkGeo) return kurkGeo; const p = [], n = [], c = [], ds = [], si = [], sw = [], ix = [];
  const koy1 = (x, y, z, a, b, d, renk, de, l) => { p.push(x, y, z); n.push(a, b, d); c.push(...renk); ds.push(...de); for (const [i, v] of l) { si.push(i); sw.push(v); } };
  { const { p: P, n: N, ix: I } = deri(govdeAlan, .125, -.012, .4, -.6, .222, .0099); for (let i = 0; i < P.length; i += 3) { const [x, y, z] = [P[i], P[i + 1], P[i + 2]], { l, uzuv } = bagla(x, y, z), [d, r] = govdeRenk(x, y, z, N[i + 1], uzuv, kis((-.218 - z) / .355)); koy1(x, y, z, N[i], N[i + 1], N[i + 2], r, d, l); } for (const i of I) ix.push(i); }
  const govdeSon = p.length / 3;
  { const { p: P, n: N, ix: I } = deri(kafaAlan, .14, -.095, .18, -.115, .135, .0075); for (let i = 0; i < P.length; i += 3) { const [x, y, z] = [P[i], P[i + 1], P[i + 2]], kl = kulak(Math.abs(x), y, z) < .004 ? yum(.068, .088, y) : 0, [d, r] = kafaRenk(x, y, z, N[i + 2], kl); koy1(x, y + KM[1], z + KM[2], N[i], N[i + 1], N[i + 2], r, d, [[5, 1 - kl], [x > 0 ? 6 : 7, kl], [0, 0], [0, 0]]); } for (const i of I) ix.push(i + govdeSon); }
  // Tutam: yüzeyden kalkan ince üçgenler, siluet tüylü görünsün. Rengi ve kemiği altındaki köşeden gelir
  const say = p.length / 3, v = new T.Vector3(), nn = new T.Vector3(), ak = new T.Vector3(), yn = new T.Vector3(); let t = 77; const u = () => (t = t * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < say; i++) {
    const kafa = i >= govdeSon, l = [0, 1, 2, 3].map(j => [si[i * 4 + j], sw[i * 4 + j]]), de = ds.slice(i * 4, i * 4 + 4); if (u() > .32) continue; v.fromArray(p, i * 3); nn.fromArray(n, i * 3); if (v.y < .05) continue; if (kafa) { const x = Math.abs(v.x), y = v.y - KM[1], z = v.z - KM[2]; if (z > .075 && y < .04 || Math.hypot((x - .05) / .05, (y - .008) / .05) < 1 && z > .03 || x > .02 && y > .075) continue; }
    if (kafa) ak.set(v.x, v.y - KM[1] + .01, v.z - KM[2] - .11); else ak.set(0, -de[2] * 1 - .25, -1 + de[2]); ak.addScaledVector(nn, -ak.dot(nn)); if (ak.lengthSq() < 1e-6) continue; ak.normalize(); yn.crossVectors(nn, ak); const b = (.013 + u() * .011) * (kafa && v.y - KM[1] < -.02 ? 1.35 : 1), w = .0042 + u() * .002, ka = .16 + u() * .24, r = c.slice(i * 3, i * 3 + 3), s = p.length / 3;
    for (const q of [-1, 1]) koy1(v.x + yn.x * w * q - nn.x * .002, v.y + yn.y * w * q - nn.y * .002, v.z + yn.z * w * q - nn.z * .002, nn.x, nn.y, nn.z, r, de, l); koy1(v.x + ak.x * b + nn.x * b * ka, v.y + ak.y * b + nn.y * b * ka, v.z + ak.z * b + nn.z * b * ka, nn.x + ak.x * .25, nn.y + ak.y * .25, nn.z + ak.z * .25, r, [de[0], de[1], de[2], de[3] * 2.1], l); ix.push(s, s + 1, s + 2);
  }
  const g = new T.BufferGeometry(), F = T.Float32BufferAttribute; g.setAttribute("position", new F(p, 3)); g.setAttribute("normal", new F(n, 3)); g.setAttribute("color", new F(c, 3)); g.setAttribute("desen", new F(ds, 4)); g.setAttribute("skinIndex", new T.Uint16BufferAttribute(si, 4)); g.setAttribute("skinWeight", new F(sw, 4)); g.setIndex(ix); g.boundingSphere = new T.Sphere(new T.Vector3(0, .25, -.1), .75); return kurkGeo = g;
}
function kurkMalzeme(ayar) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .86 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ayar); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 desen; varying vec4 vD; varying vec3 vT; uniform float sis, nefes;" + GURULTU).replace("#include <begin_vertex>", "#include <begin_vertex>\nvD = desen; vT = position; transformed += normal * (sis * desen.w * .021 * (.55 + .9 * gn(position * 95.)) + nefes * (1. - min(desen.z, 1.)) * smoothstep(.12, .0, abs(position.z + .02)));");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vD; varying vec3 vT;" + GURULTU)
      .replace("#include <color_fragment>", `#include <color_fragment>
vec3 kf = vT - vec3(0., ${(KM[1] - .01).toFixed(3)}, ${(KM[2] + .11).toFixed(3)}); float kl = length(kf); vec3 kn = kf / max(kl, .001);
float t1 = vD.z > 1.5 ? gn(vec3(kn.xy * 34., kl * 42.) + kn.z * 20.) : mix(gn(vT * vec3(190., 190., 34.)), gn(vT * vec3(190., 34., 190.)), clamp(vD.z, 0., 1.)), t2 = vD.z > 1.5 ? gn(vec3(kn.xy * 70., kl * 70.) + kn.z * 40.) : mix(gn(vT * vec3(420., 420., 70.)), gn(vT * vec3(420., 70., 420.)), clamp(vD.z, 0., 1.)), tel = t1 * .6 + t2 * .4;
float cz = smoothstep(-.16, .34, vD.x + (t1 - .5) * 1.1), by = smoothstep(-.2, .3, vD.y + (t1 - .5) * .9);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.062, .036, .024), cz * .9 * (1. - by)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .87, .77), by); diffuseColor.rgb *= .72 + .5 * tel;`)
      .replace("#include <opaque_fragment>", "outgoingLight += (diffuseColor.rgb * .7 + .03) * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.6) * .4;\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "kedi-kurk"; return m;
}

// ---- Göz: tek küre parçası; iris, dikey bebek, kapak ve parıltı gölgelendiricide. Kapak kürk renginde kapanır
function gozGeo() {
  const p = [], n = [], d = [], ix = [], q = new T.Quaternion(), v = new T.Vector3(); for (const s of [1, -1]) { const k = new T.SphereGeometry(1, 28, 11, 0, PI * 2, 0, 1.2), P = k.attributes.position, b = p.length / 3; q.setFromEuler(new T.Euler(-.05, s * .3, 0)); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = -P.getZ(i), z = P.getY(i); d.push(x, y, z, s); v.set(x * .0365, y * .0385, z * .0335).applyQuaternion(q); p.push(v.x + s * .0495, v.y + .007, v.z + .0735); v.set(x, y, z).applyQuaternion(q); n.push(v.x, v.y, v.z); } for (const i of k.index.array) ix.push(i + b); k.dispose(); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); g.setAttribute("goz", new T.Float32BufferAttribute(d, 4)); g.setIndex(ix); return g;
}
function gozMalzeme(ayar) {
  const m = new T.MeshStandardMaterial({ color: "#ffffff", roughness: .12 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ayar); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 goz; varying vec4 vG; uniform float kapak;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvG = goz; transformed -= vec3(.295 * goz.w, .05, .954) * max(goz.z - .56, 0.) * .0335 * .5 * kapak;").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nobjectNormal = normalize(mix(objectNormal, vec3(.295 * goz.w, .05, .954), .5 * kapak));");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vG; uniform vec2 bakis; uniform float kapak, kavis, bebek;" + GURULTU)
      .replace("#include <color_fragment>", `#include <color_fragment>
vec2 e = vec2(vG.x * vG.w, vG.y), c = vG.xy - bakis * .2; float r = length(c), a = atan(c.y, c.x), lif = gn(vec3(cos(a) * 9., sin(a) * 9., r * 2.5));
vec3 iris = mix(vec3(.74, .80, .16), vec3(.13, .44, .13), smoothstep(.12, .7, r)); iris *= .72 + .5 * lif; iris += vec3(.30, .34, .05) * smoothstep(.75, .0, length(c - vec2(0., -.42))); iris *= 1. - .55 * smoothstep(.05, .75, vG.y);
iris = mix(iris, vec3(.02, .05, .02), smoothstep(.68, .8, r)); float bb = length(vec2(c.x / bebek, c.y / .56)); iris = mix(vec3(.006), iris, smoothstep(.9, 1.06, bb)); iris = mix(iris, vec3(.018, .01, .008), smoothstep(.76, .83, length(vG.xy)));
float ust = mix(.90 - e.x * .05, -.27, kapak) - e.x * e.x * mix(.22, kavis, kapak), alt = mix(-.98, -.19, kapak) - e.x * e.x * mix(-.1, kavis, kapak); float ka = max(smoothstep(-.03, .03, vG.y - ust), smoothstep(-.03, .03, alt - vG.y));
float cizgi = smoothstep(mix(.13, .085, kapak), .035, abs(vG.y - ust)) * step(length(vG.xy), .97); vec3 tuy = vec3(.56, .43, .30) * (.8 + .4 * gn(vG.xyz * vec3(22., 9., 22.))); tuy = mix(tuy, vec3(.03, .018, .012), max(cizgi, 0.));
diffuseColor.rgb = mix(iris, tuy, ka);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(.12, .85, ka);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nfloat p1 = smoothstep(.2, .15, length((vG.xy - vec2(-.24, .32)) * vec2(1., .85))), p2 = smoothstep(.095, .06, length(vG.xy - vec2(.24, -.26))); totalEmissiveRadiance += (vec3(1.05) * p1 + vec3(.5) * p2 + iris * .16) * (1. - ka);");
  }; m.customProgramCacheKey = () => "kedi-goz"; return m;
}
const yuzZ = (x, y) => { let z = .15; for (let i = 0; i < 40; i++) { const d = kafaAlan(x, y, z); if (d < .0004) break; z -= d * .7; } return z; }; // yüzün o noktadaki önü
// Birden çok parçayı köşe rengiyle tek ağa toplar
function topla(L) { const p = [], n = [], c = [], ix = []; for (const [g, renk] of L) { const b = p.length / 3, r = rgb(renk), P = g.attributes.position; p.push(...P.array); n.push(...g.attributes.normal.array); for (let i = 0; i < P.count; i++) c.push(...r); for (const i of g.index.array) ix.push(i + b); g.dispose(); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g; }
const boru = (N, r, uc) => { const e = new T.CatmullRomCurve3(N.map(a => new T.Vector3(...a))), n = 10, g = new T.TubeGeometry(e, n, 1, 5), P = g.attributes.position, m = new T.Vector3(); for (let i = 0; i <= n; i++) { e.getPointAt(i / n, m); const k = r * kar(1, uc, i / n); for (let j = 0; j <= 5; j++) { const q = i * 6 + j; P.setXYZ(q, m.x + (P.getX(q) - m.x) * k, m.y + (P.getY(q) - m.y) * k, m.z + (P.getZ(q) - m.z) * k); } } return g; };
function agizGeo() {
  const L = [], z0 = yuzZ(0, -.012), b = deri((x, y, z) => { x = Math.abs(x); return kat(uzaklik(top(.0065, 0, 0, .0085, .0068, .0075, 0), x, y, z), uzaklik(top(0, -.0055, .001, .0062, .0062, .0062, 0), x, y, z), .008); }, .02, -.018, .012, -.012, .014, .0027), g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(b.n, 3)); g.setIndex(b.ix); g.translate(0, -.013, z0 + .001); L.push([g, "#d9827c"]);
  const c = (x, y) => [x, y, yuzZ(x, y) + .0003]; L.push([boru([-.021, -.028, -.036, -.041].map(y => c(0, y)), .0013, 1), "#5a3428"]); for (const s of [1, -1]) L.push([boru([[0, -.041], [.006, -.0475], [.014, -.05], [.023, -.047], [.029, -.041]].map(([x, y]) => c(s * x, y)), .0014, .5), "#5a3428"]);
  for (const s of [1, -1]) for (const [x, y] of [[.024, -.027], [.033, -.031], [.022, -.036], [.032, -.039]]) { const k = new T.SphereGeometry(.0013, 6, 5); k.translate(...c(s * x, y)); L.push([k, "#8a6048"]); } return topla(L);
}
// Bozukluk: kalkık kenarlı, ortasında yıldız
const paraGeo = () => { const y = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, q = i % 2 ? .0055 : .0125; y[i ? "lineTo" : "moveTo"](Math.sin(a) * q, Math.cos(a) * q); } const s = new T.ExtrudeGeometry(y, { depth: .0052, bevelEnabled: false }); s.setIndex([...Array(s.attributes.position.count).keys()]); const d = new T.CylinderGeometry(.0225, .0225, .006, 30); d.rotateX(PI / 2); return topla([[new T.TorusGeometry(.0225, .0036, 8, 34), "#c98a22"], [d, "#f7cf5a"], [s, "#b87a1c"]]); };
const biyikGeo = s => topla([[-.027, .016, .115], [-.031, .0, .128], [-.0365, -.02, .118], [-.041, -.036, .098]].map(([y, d, b], i) => { const x = .031 + (i % 2) * .003, z = yuzZ(x, y) - .001; return [boru([[s * x, y, z], [s * (x + b * .35), y + d * .55 + .006, z + .012], [s * (x + b * .72), y + d * .95, z - .002], [s * (x + b), y + d * 1.05 - .012, z - .03]], .00105, .22), "#fffaf0"]; }));

// ---- Fular: ATM'den çıkmış dekont, boynunda bükülüp yandan bağlanmış
const fisDoku = () => tuval(512, 128, (c, w, h) => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, w, h); c.fillStyle = "#e0532f"; c.fillRect(0, 0, w, 13); c.fillRect(0, h - 13, w, 13); c.fillStyle = "#2b3038"; c.textBaseline = "middle"; c.font = "800 50px 'Barlow Condensed',Helvetica,Arial"; c.fillText("DEKONT", 14, 48); c.font = "800 34px 'Barlow Condensed',Helvetica,Arial"; c.fillText("LOPA BANK", 14, 90); for (let i = 0; i < 6; i++) { c.fillRect(180, 30 + i * 13, 60 + (i * 37) % 46, 6); c.fillRect(306, 30 + i * 13, 34, 6); } for (let i = 0, x = 372; x < 500; i++) { const e = 3 + (i * 7) % 6; c.fillRect(x, 28, e, 72); x += e + 3 + (i * 5) % 5; } });
function fularGeo() {
  const p = [], u = [], ix = [], serit = (n, m, f) => { const b = p.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const q = f(i / n, j / m); p.push(q[0], q[1], q[2]); u.push(q[3], q[4]); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = b + i * (m + 1) + j; ix.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); } };
  serit(52, 8, (s, t) => { const a = s * PI * 2, q = t * PI * 2, bur = Math.sin(a * 5 + 1) * .5, kir = 1 + .16 * Math.sin(a * 11 + q * 2) + .1 * Math.sin(a * 23 - q), r = .069 + Math.cos(q) * .0085 * kir, y = Math.sin(q) * .0155 * kir + Math.sin(a * 2) * .002; return [Math.sin(a) * r * 1.04, y + bur * .002 + Math.cos(a) * -.004, Math.cos(a) * r, s * 3 % 1.0001, .5 + Math.sin(q + bur) * .5]; });
  // düğüm ve sarkan iki uç, tırtıklı kesik
  const A = .42, dx = Math.sin(A), dz = Math.cos(A); serit(12, 10, (s, t) => { const a = s * PI, q = t * PI * 2, r = Math.sin(a) * .0145 * (1 + .12 * Math.sin(q * 3)); return [dx * .078 + Math.cos(q) * r * dz, -.002 - Math.cos(a) * .0165, dz * .078 + Math.sin(q) * r, .62 + t * .2, s]; });
  for (const [yn, boy, eg] of [[-1, .088, .34], [1, .074, -.42]]) serit(12, 8, (s, t) => { const e = (t - .5) * kar(.02, .046, Math.min(1, s * 1.6)), l = -.01 - s * boy - (s === 1 ? (Math.round(t * 8) % 2) * .008 : 0), k = Math.sin(s * 4.2 + yn) * .006 + Math.sin(t * PI * 2 + s * 3) * .0035, X = Math.sin(eg) * -l + e * Math.cos(eg), Y1 = l * Math.cos(eg) + e * Math.sin(eg) * yn * -1; return [dx * .081 + X * dz + k * dx, Y1, dz * .086 - X * dx + k * dz + s * .012, yn > 0 ? s * .36 : .3 + s * .38, t]; });
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

// ---- Pozlar. Açılar radyan; eğim artı: burun aşağı. Ayak: [x, y, z, eğim]; arka ayakta son sayı tabanın yatışı (-1: topuk yerde)
const DUR = { py: .232, px: 0, pz: -.15, pe: 0, pd: 0, pw: 0, b1: .02, b2: 0, b3: -.02, w1: 0, w2: 0, w3: 0, gd: 0, be: -.05, bw: 0, ke: .02, kw: 0, kd: 0, oy: 0, ay: .1, k0: -.95, k1: .5, kg: 1.4, s0: 0, s1: 0, sal: 1, dik: 0, yana: 0, kapak: 0, kavis: .5, bebek: .3, o0: [.05, 0, .086, 0], o1: [-.05, 0, .086, 0], a0: [.056, 0, -.156, 0], a1: [-.056, 0, -.156, 0] };
const OTUR = { py: .085, pz: -.1, pe: -.72, b1: -.12, b2: .1, b3: .38, be: -.12, ke: .04, ay: .45, k0: -.3, k1: 0, kg: .5, s0: .5, s1: 2.5, sal: .35, o0: [.034, 0, .092, 0], o1: [-.034, 0, .092, 0], a0: [.078, 0, -.012, -.98], a1: [-.078, 0, -.012, -.98] };
const YAT = { py: .083, pz: -.135, pe: -.02, b1: 0, b2: -.1, b3: -.04, be: -.35, ke: .1, oy: 3, ay: .75, k0: -.5, k1: 0, kg: .5, s0: .35, s1: 2.5, sal: .5, kapak: .22, o0: [.036, 0, .185, .1], o1: [-.036, 0, .185, .1], a0: [.092, 0, -.055, -1], a1: [-.092, 0, -.055, -1] };
const POZ = {
  dur: {}, yuru: { ke: .08, be: .12, k0: -.6, k1: .75 }, otur: OTUR, yat: YAT,
  uyu: { py: .074, px: .0, pz: -.115, pe: .05, pd: .3, pw: -1.05, b1: 0, b2: 0, b3: .2, w1: .62, w2: .66, w3: .55, gd: -.1, be: 1.05, bw: .1, ke: .2, kw: .5, kd: .3, oy: 3, ay: .5, k0: -.6, k1: 0, kg: .4, s0: -.35, s1: -2.7, sal: .12, dik: -.1, kapak: 1, kavis: -.34, o0: [.055, 0, .13, .1], o1: [-.03, 0, .165, .1], a0: [.03, 0, -.01, -1], a1: [-.02, 0, .02, -1] },
  geril: { py: .222, pz: -.17, pe: .3, b1: .3, b2: .05, b3: -.1, be: -.62, ke: -.12, oy: .35, k0: .9, k1: 1.7, kg: 1, sal: .5, dik: -.5, kapak: 1, kavis: -.3, o0: [.055, 0, .205, 0], o1: [-.055, 0, .205, 0], a0: [.06, 0, -.17, .1], a1: [-.06, 0, -.17, .1] },
  yala: { ...OTUR, ke: .5, be: .12, kw: .22, kd: .16, kapak: 1, kavis: -.3, o0: [.028, .132, .158, -1.1] },
  pati: { ...OTUR, ke: .1, be: .1, kw: .2, bebek: .5, dik: .2, sal: 1.6, o0: [.045, .16, .17, -.5] },
  comel: { py: .15, pz: -.14, pe: .04, b2: .05, be: -.35, ke: -.12, k0: -.4, k1: .1, bebek: .46, sal: .4, o0: [.05, 0, .1, 0], o1: [-.05, 0, .1, 0], a0: [.062, 0, -.13, -.35], a1: [-.062, 0, -.13, -.35], ay: .3 },
  ucus: { py: .25, pz: -.15, pe: -.3, b1: -.05, b3: .1, be: -.1, ke: -.08, k0: -.1, k1: -.3, bebek: .46, sal: .2, o0: [.048, .11, .2, .5], o1: [-.048, .1, .19, .5], a0: [.054, .02, -.27, .9], a1: [-.054, .01, -.26, .9] },
  kork: { py: .243, pz: -.1, pe: -.7, pw: -.3, b1: .62, b2: .85, b3: .3, w3: .3, be: -.95, ke: .06, kw: .25, k0: 1.25, k1: 1.75, kg: 1, sal: .25, dik: -1, yana: .6, bebek: .62, o0: [.05, 0, .055, 0], o1: [-.05, 0, .045, 0], a0: [.058, 0, -.115, 0], a1: [-.058, 0, -.125, 0] },
  mirla: { py: .24, pe: .12, b1: -.08, b2: -.05, be: -.2, ke: -.16, kw: .12, kd: .34, k0: 1.05, k1: 2.3, kg: 2.2, sal: .7, dik: -.12, yana: .15, kapak: 1, kavis: .55 },
};
const ALAN = Object.keys(DUR), AYAK = ["o0", "o1", "a0", "a1"], DUZ = ALAN.filter(k => !AYAK.includes(k)), IND = Object.fromEntries(DUZ.map((k, i) => [k, i])), AB = DUZ.length, NP = AB + 16;
const dizi = o => { const q = { ...DUR, ...o }, a = new Float32Array(NP); DUZ.forEach((k, i) => a[i] = q[k]); AYAK.forEach((k, i) => a.set(q[k], AB + i * 4)); return a; }, HEDEF = Object.fromEntries(Object.entries(POZ).map(([k, o]) => [k, dizi(o)]));
const HIZ = { zipla: 17, kork: 15, yuru: 8, uyu: 4.2, yat: 5, geril: 5.5 };
// Eklem çerçevesi: [yan, kemiğin yönü, çarpımı]. Dinlenen hâlin tersi baştan hazır
const X1 = new T.Vector3(1, 0, 0), Y1 = new T.Vector3(0, 1, 0), Z1 = new T.Vector3(0, 0, 1), cerceve = (() => { const m = new T.Matrix4(), c = new T.Vector3(), a = new T.Vector3(); return (cik, n, d) => { a.copy(n).addScaledVector(d, -n.dot(d)).normalize(); c.crossVectors(a, d); return cik.setFromRotationMatrix(m.makeBasis(a, d, c)); }; })();
const TERS = KEMIK.map(() => null), BOY = KEMIK.map(() => 0); for (const L of [...ON, ...ARKA]) for (let i = 0; i < L.length - 1; i++) { const d = YER[L[i + 1]].clone().sub(YER[L[i]]); BOY[L[i]] = d.length(); TERS[L[i]] = cerceve(new T.Quaternion(), X1, d.normalize()).invert(); }
const FARK = YER.map((y, i) => UST[i] < 0 ? y.clone() : y.clone().sub(YER[UST[i]]));

export const kediHazirla = () => { kurk(); }; // istersen yükleme ekranında çağır: ilk kurulum telefonda hissedilebilir, sonrakiler bedava
export function kediYap(M) {
  const g = new T.Group(), ic = new T.Group(), kemik = KEMIK.map(([ad], i) => { const b = new T.Bone(); b.name = ad; b.position.copy(FARK[i]); return b; }); kemik.forEach((b, i) => { if (UST[i] >= 0) kemik[UST[i]].add(b); }); g.add(ic); ic.add(kemik[0]);
  const ku = { sis: { value: 0 }, nefes: { value: 0 } }, gu = { bakis: { value: new T.Vector2() }, kapak: { value: 0 }, kavis: { value: .5 }, bebek: { value: .3 } };
  const mesh = new T.SkinnedMesh(kurk(), kurkMalzeme(ku)); mesh.castShadow = mesh.receiveShadow = true; mesh.boundingSphere = new T.Sphere(new T.Vector3(0, .3, 0), .8); ic.add(mesh); ic.updateMatrixWorld(true); mesh.bind(new T.Skeleton(kemik));
  // kafaya takılanlar kafanın ortasına göre çizilir
  const kafa = new T.Group(); kafa.position.set(KM[0] - YER[5].x, KM[1] - YER[5].y, KM[2] - YER[5].z); kemik[5].add(kafa); const ek = (ge, m, ust = kafa, golge = false) => { const x = new T.Mesh(ge, m); x.castShadow = golge; x.receiveShadow = true; ust.add(x); return x; };
  ek(gozGeo(), gozMalzeme(gu)); const boyali = new T.MeshStandardMaterial({ vertexColors: true, roughness: .45 }); ek(agizGeo(), boyali); const biyik = [1, -1].map(s => ek(biyikGeo(s), boyali));
  const dil = new T.SphereGeometry(.0125, 14, 10); dil.scale(.85, .38, 1.25); const dilM = ek(dil, M("#e8828a")); dilM.visible = false;
  const para = ek(paraGeo(), boyali); para.position.set(.004, -.062, .121); para.rotation.set(-.2, .22, .3); para.visible = false;
  const fular = ek(fularGeo(), new T.MeshStandardMaterial({ map: fisDoku(), roughness: .8, side: T.DoubleSide }), kemik[4], true); fular.position.set(0, .033, .02); fular.rotation.set(.52, 0, 0);

  // Her karede yeniden kullanılanlar
  const P = KEMIK.map(() => new T.Vector3()), Q = KEMIK.map(() => new T.Quaternion()), S = new Float32Array(HEDEF.otur), V = new Float32Array(NP), H = new Float32Array(NP), q1 = new T.Quaternion(), q2 = new T.Quaternion(), eu = new T.Euler(0, 0, 0, "YXZ"), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), v5 = new T.Vector3(), hed = new T.Vector3(), dd = new T.Vector3();
  let t = 0, faz = 0, yw = 0, pozT = 0, poz = "otur", kirp = 3, kirpT = 9, bx = 0, by = 0, keyif = .5, sis = 0, kulT = 2, kulA = 9, kulS = 0, yalaW = 0, patiW = 0, tohum = 91; const rnd = () => (tohum = tohum * 16807 % 2147483647) / 2147483647;
  const don = (cik, x, y, z) => cik.setFromEuler(eu.set(x, y, z)), Kk = k => S[IND[k]];
  const ekle = (i, yerel) => { const u = UST[i]; P[i].copy(FARK[i]).applyQuaternion(Q[u]).add(P[u]); Q[i].copy(Q[u]).multiply(yerel); kemik[i].quaternion.copy(yerel); };
  const yerelYap = i => kemik[i].quaternion.copy(Q[UST[i]]).invert().multiply(Q[i]);
  // İki boğumlu uzuv: a kökünden hedefe; diz/dirsek yön tarafına kırılır
  function uzuv(a, b, yon, ters) {
    const L1 = BOY[a], L2 = BOY[b]; P[a].copy(FARK[a]).applyQuaternion(Q[UST[a]]).add(P[UST[a]]); v1.copy(hed).sub(P[a]); let u = v1.length(); v1.multiplyScalar(1 / (u || 1)); u = kis(u, Math.abs(L1 - L2) + .004, L1 + L2 - .0004); v2.copy(yon).addScaledVector(v1, -yon.dot(v1)); if (v2.lengthSq() < 1e-5) v2.set(0, 1, 0).addScaledVector(v1, -v1.y); v2.normalize();
    const c = kis((L1 * L1 + u * u - L2 * L2) / (2 * L1 * u), -1, 1), s = Math.sqrt(1 - c * c); v3.crossVectors(ters ? v1 : v2, ters ? v2 : v1); dd.copy(v1).multiplyScalar(c).addScaledVector(v2, s).normalize(); cerceve(Q[a], v3, dd).multiply(TERS[a]); P[b].copy(P[a]).addScaledVector(dd, L1); dd.copy(P[a]).addScaledVector(v1, u).sub(P[b]).normalize(); cerceve(Q[b], v3, dd).multiply(TERS[b]); yerelYap(a); yerelYap(b); return P[b].addScaledVector(dd, 0);
  }
  function guncelle(dt, durum = {}) {
    dt = kis(+dt || 0, 0, .1); t += dt; const yeni = POZLAR.includes(durum.poz) ? durum.poz : "otur", hiz = kis(+(durum.hiz ?? (yeni === "yuru" ? .35 : 0)) || 0, 0, 2); if (yeni !== poz) { poz = yeni; pozT = 0; } pozT += dt;
    // hedef poz; zıplama kendi içinde dört an
    let ad = poz, w = HIZ[poz] ?? 7, hop = 0; if (poz === "yuru" && hiz < .02) ad = "dur"; if (poz === "zipla") { ad = pozT < ZIPLA.kalk ? "comel" : pozT < ZIPLA.kon - .06 ? "ucus" : pozT < ZIPLA.kon + .14 ? "comel" : "dur"; if (pozT > ZIPLA.kon + .14) w = 9; const u = (pozT - ZIPLA.kalk) / (ZIPLA.kon - ZIPLA.kalk); if (u > 0 && u < 1) hop = 4 * ZIPLA.boy * u * (1 - u); }
    H.set(HEDEF[ad]); keyif += (kis(+(durum.kuyruk ?? .5) || 0) - keyif) * (1 - Math.exp(-dt * 4));
    if (ad === "dur" || ad === "yuru") { const k = yum(.35, .95, keyif); H[IND.k0] = kar(H[IND.k0], 1.15, k); H[IND.k1] = kar(H[IND.k1], 2.15, k); H[IND.kg] = kar(1.4, 2.6, k); }
    const e = Math.exp(-w * dt); for (let i = 0; i < NP; i++) { const d = S[i] - H[i], m = (V[i] + w * d) * dt; S[i] = H[i] + (d + m) * e; V[i] = (V[i] - w * m) * e; }
    const gec = 1 - Math.exp(-dt * 8); yw += ((poz === "yuru" ? Math.min(1, hiz / .12) : 0) - yw) * gec; yalaW += ((poz === "yala" && pozT > .5 ? 1 : 0) - yalaW) * gec; patiW += ((poz === "pati" && pozT > .35 ? 1 : 0) - patiW) * gec; sis += ((poz === "kork" ? 1 : 0) - sis) * (1 - Math.exp(-dt * (poz === "kork" ? 14 : 3)));
    // adım: her ayak sürenin .62'sinde yerde kalır ve yerle aynı hızda geriye gider; çapraz ayaklar neredeyse birlikte
    const adim = .1 + Math.min(hiz, .9) * .1; faz = (faz + dt * hiz * .62 / adim) % 1; const sallan = faz * PI * 2, nefesHiz = poz === "uyu" ? 1.5 : poz === "kork" ? 9 : 2.6, uyur = S[IND.kapak] > .9 && poz === "uyu";
    const lick = yalaW * Math.sin(pozT * 9.5), titre = sis * Math.sin(t * 55) * .0016, mir = poz === "mirla" ? Math.sin(t * 70) * .0007 : 0; ic.position.set(titre, hop + mir, 0);
    // omurga
    P[0].set(Kk("px"), Kk("py") + yw * (Math.abs(Math.sin(sallan)) * .006 - .003) - patiW * .004, Kk("pz")); don(Q[0], Kk("pe"), Kk("pw") + yw * Math.sin(sallan) * .07, Kk("pd") + yw * Math.cos(sallan) * .07); kemik[0].position.copy(P[0]); kemik[0].quaternion.copy(Q[0]);
    const nf = Math.sin(t * nefesHiz); ekle(1, don(q1, Kk("b1"), Kk("w1") - yw * Math.sin(sallan) * .04, 0)); ekle(2, don(q1, Kk("b2") + nf * .006, Kk("w2") - yw * Math.sin(sallan) * .06, 0)); ekle(3, don(q1, Kk("b3") - nf * .008, Kk("w3") - yw * Math.sin(sallan) * .05, Kk("gd") - yw * Math.cos(sallan) * .06)); ekle(4, don(q1, Kk("be") + yalaW * .05, Kk("bw"), 0));
    // baş dünyaya göre durur: gövde sallansa da bakış kaymaz
    const bak = durum.bak, serbest = uyur ? 0 : poz === "yala" || poz === "geril" ? .25 : 1, hx = kis(+(bak?.[0] ?? 0) || 0, -1, 1) * serbest, hy = kis(+(bak?.[1] ?? 0) || 0, -1, 1) * serbest; bx += (hx - bx) * (1 - Math.exp(-dt * 6)); by += (hy - by) * (1 - Math.exp(-dt * 6));
    P[5].copy(FARK[5]).applyQuaternion(Q[4]).add(P[4]); don(Q[5], Kk("ke") - by * .5 + lick * .075 + yw * Math.sin(sallan * 2) * .02 + (uyur ? nf * .015 : Math.sin(t * .63) * .02) + (poz === "mirla" ? Math.sin(t * 1.9) * .06 : 0), Kk("kw") + bx * .85 + (uyur ? 0 : Math.sin(t * .41) * .03), Kk("kd") - bx * by * .15 + (poz === "mirla" ? Math.sin(t * 1.3) * .1 : 0) + lick * .02); yerelYap(5);
    // kulaklar: ruh hâli ve arada bir seğirme
    if ((kulT -= dt) < 0) { kulT = 1.6 + rnd() * 4; kulA = 0; kulS = rnd() < .5 ? 0 : 1; } kulA += dt; const seg = kulA < .34 ? Math.sin(kulA / .34 * PI * 3) * (1 - kulA / .34) : 0, dik = Kk("dik"), yana = Kk("yana"); for (const s of [0, 1]) { const x = s ? -1 : 1, k = s === kulS ? seg : 0; kemik[6 + s].quaternion.copy(don(q1, -kis(-dik) * .75 + kis(dik) * .15 - by * .08, x * (kis(-dik) * .6 + k * .35) + bx * .2, -x * (yana * .55 + kis(-dik) * .25 + k * .16))); }
    // bacaklar
    const don1 = Math.atan2(2 * (Q[3].x * Q[3].z + Q[3].w * Q[3].y), 1 - 2 * (Q[3].x ** 2 + Q[3].y ** 2)), don0 = Math.atan2(2 * (Q[0].x * Q[0].z + Q[0].w * Q[0].y), 1 - 2 * (Q[0].x ** 2 + Q[0].y ** 2));
    for (let i = 0; i < 4; i++) {
      const on = i < 2, s = i % 2 ? -1 : 1, n = AB + i * 4; let x = S[n], y = S[n + 1], z = S[n + 2], a = S[n + 3]; y += Math.min(.035, Math.hypot(V[n], V[n + 2]) * .06); // yer değiştiren ayak sürünmez, kalkar
      if (yw > .001) { const f = (faz + [.88, .38, 0, .5][i]) % 1; let dz, yk = 0, eg = 0; if (f < .62) { dz = adim * (.5 - f / .62); eg = yum(.46, .62, f) * .45; } else { const u = (f - .62) / .38; dz = adim * (-.5 + u * u * (3 - 2 * u)); yk = Math.sin(u * PI) * (on ? .034 : .026); eg = Math.sin(u * PI) * (on ? .95 : .6) + (1 - yum(0, .4, u)) * .45; } z += dz * yw; y += yk * yw; a += eg * yw; x += (s * (on ? .036 : .046) - x) * yw * .7; }
      if (i === 0) { y += yalaW * lick * .006; if (patiW > .01) { const u = (pozT * 1.25) % 1, v = yum(0, .22, u) - yum(.32, .8, u); z += patiW * v * .055; y += patiW * (Math.sin(u * PI * 2) * .025 + v * .012); x -= patiW * v * .055; a += patiW * v * .9; } }
      const L = on ? ON[i] : ARKA[i - 2], son = L.at(-1), don2 = on ? don1 : don0; don(q2, a, don2 * (on ? .8 : 1), 0); hed.set(x, y, z); Q[son].copy(q2);
      if (on) { hed.y += .034 * Math.cos(a) + .012 * (1 - Math.cos(a)); hed.z += .034 * Math.sin(a) * .5; v4.set(s * Kk("oy"), 0, -1).applyAxisAngle(Y1, don1 * .8); uzuv(L[0], L[1], v4, true); }
      else { // topuk: ayağın üstünden geriye; tarak kemiği yatınca topuk yere iner
        const yatis = Math.min(0, a), kalk = Math.max(0, a); don(Q[son], kalk, don0, 0); hed.y += .022 + kalk * .012; don(q1, yatis + kalk * 1.1, don0, 0); v5.copy(FARK[L[3]]).negate().applyQuaternion(q1); hed.add(v5); v4.set(s * Kk("ay"), .12, 1).applyAxisAngle(Y1, don0); uzuv(L[0], L[1], v4, false); Q[L[2]].copy(q1); yerelYap(L[2]); }
      yerelYap(son);
    }
    // kuyruk: kökten uca kıvrılan zincir, yere değince yerde akar
    const sal = Kk("sal"), hizli = poz === "pati" ? 7 : poz === "kork" ? 11 : 1.7 + keyif * .8; P[KUYRUK[0]].copy(FARK[KUYRUK[0]]).applyQuaternion(Q[0]).add(P[0]);
    for (let i = 0, y = P[KUYRUK[0]].y; i < KN; i++) { const s = (i + .5) / KN, dl = Math.sin(t * hizli - i * .62) * sal * (.05 + s * .2) + yw * Math.sin(sallan - i * .5) * .08; let a = kar(Kk("k0"), Kk("k1"), s ** Kk("kg")) + Math.sin(t * hizli * .7 - i * .8 + 1) * sal * .07 * s + (i > KN - 4 && kulA < .5 && sal < .6 && !uyur ? Math.sin(kulA * 12.6) * .3 : 0); const en = (.0235 - s * .003 - y) / KB; if (Math.sin(a) < en) a = Math.asin(kis(en, -1, .8)); const u = KUYRUK[i]; don(Q[u], a, don0 + kar(Kk("s0"), Kk("s1"), s) + dl, 0); y += Math.sin(a) * KB; yerelYap(u); }
    // göz: kırpma, bebek, bakış
    if ((kirp -= dt) < 0) { kirp = 1.8 + rnd() * 3.6; kirpT = 0; } kirpT += dt; const kk = kirpT < .2 ? Math.sin(kirpT / .2 * PI) : 0, temel = kis(Kk("kapak")); gu.kapak.value = Math.max(temel, kk); gu.kavis.value = kar(0, Kk("kavis"), temel); gu.bebek.value = Math.max(.1, Kk("bebek") + Math.sin(t * .5) * .03); gu.bakis.value.set(bx * .6 + Math.sin(t * .77) * .06, by * .5);
    ku.sis.value = sis; ku.nefes.value = nf * (poz === "uyu" ? .0032 : .0018); for (const s of [0, 1]) biyik[s].rotation.set(0, (s ? -1 : 1) * (Math.sin(t * 2.1) * .03 + (s === kulS ? seg * .12 : 0) - sis * .25), (s ? -1 : 1) * (lick * .05 + sis * .12));
    dilM.visible = yalaW > .5; if (dilM.visible) { const u = .5 + .5 * Math.sin(pozT * 9.5 + .6); dilM.position.set(0, -.058 - u * .004, .1 + u * .017); dilM.rotation.x = .35 + u * .25; } para.visible = !!durum.para;
  }
  guncelle(0, { poz: "otur" }); return { g, guncelle };
}
