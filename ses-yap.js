// Ses atölyesi: bütün sesler burada hesaplanır, kayıt dosyası yok. Az, kısa ve yumuşak: kâğıt, tahta, para, saz.
// Arkada dönen uğultu, insan sesi ve çınlama bilerek yok: oyun uzun süre açık kalınca gürültü oluyordu.
export const SR = 44100; const TAU = Math.PI * 2;
let tohum = 7; const r = () => (tohum = tohum * 16807 % 2147483647) / 2147483647, g = () => r() * 2 - 1, bos = sn => new Float32Array(Math.ceil(sn * SR));
const kat = (a, b, bas = 0, k = 1) => { const n = Math.floor(bas * SR); for (let i = 0; i < b.length && i + n < a.length; i++) if (i + n >= 0) a[i + n] += b[i] * k; return a; };
const zarf = (b, f) => { for (let i = 0; i < b.length; i++) b[i] *= f(i / SR, i / b.length); return b; };
// Süzgeç: f sayı ya da zamana göre değişen işlev
function suz(b, tur, f, q = .8) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0, c; const say = typeof f === "number", kur = fr => { const w = TAU * Math.min(fr, SR * .45) / SR, s = Math.sin(w), k = Math.cos(w), a = s / 2 / q, a0 = 1 + a; c = tur === "alt" ? [(1 - k) / 2, 1 - k, (1 - k) / 2] : tur === "ust" ? [(1 + k) / 2, -1 - k, (1 + k) / 2] : [a, 0, -a]; c = [...c.map(v => v / a0), -2 * k / a0, (1 - a) / a0]; }; if (say) kur(f);
  for (let i = 0; i < b.length; i++) { if (!say && i % 32 === 0) kur(f(i / SR)); const x = b[i], y = c[0] * x + c[1] * x1 + c[2] * x2 - c[3] * y1 - c[4] * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; b[i] = y; } return b; }
const hisir = sn => { const b = bos(sn); for (let i = 0; i < b.length; i++) b[i] = g(); return b; };
// Vurulan cisim: [frekans, güç, sönme süresi]
function vur(sn, sesler, { sert = .5, tok = .001 } = {}) { const b = bos(sn); for (const [f, k, d] of sesler) { const faz = r() * .4, sap = f * (1 + g() * .004); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] += Math.sin(TAU * sap * t + faz) * k * Math.exp(-t / d) * Math.min(1, t / tok); } } if (sert) { const v = zarf(hisir(.012), t => Math.exp(-t / .0022) * Math.min(1, t / .0004)); kat(b, suz(v, "ust", 900), 0, sert); } return b; }
// Kâğıt: rastgele minik çıtırtılar + altında yumuşak hava
function kagit(sn, { sik = 900, parlak = 4200, hava = .12, z = (t, u) => Math.sin(Math.PI * Math.min(1, u * 1.02)) ** .7 } = {}) { const b = bos(sn); for (let t = 0; t < sn;) { t += -Math.log(1 - r()) / sik; const n = Math.floor((.0003 + r() * .0022) * SR), i0 = Math.floor(t * SR), k = r() ** 3 * 1.7; for (let i = 0; i < n && i0 + i < b.length; i++) b[i0 + i] += g() * k * (1 - i / n); } for (let i = 0; i < b.length; i++) b[i] += g() * hava; suz(b, "ust", 700, .7); suz(b, "alt", parlak * 1.7, .7); const p = suz(Float32Array.from(b), "bant", parlak, 1.1); kat(b, p, 0, .9); return zarf(b, z); }
const gum = (f = 95, sn = .28, k = 1) => { const b = bos(sn); let faz = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; faz += TAU * (f * (1 + 1.3 * Math.exp(-t / .018))) / SR; b[i] = Math.sin(faz) * Math.exp(-t / (sn * .24)) * Math.min(1, t / .0015) * k; } return kat(b, zarf(suz(hisir(.05), "alt", 900), t => Math.exp(-t / .009) * Math.min(1, t / .001)), 0, .7 * k); };
const tahta = (f = 420, k = 1) => vur(.22, [[f, .8 * k, .035], [f * 2.41, .4 * k, .02], [f * 4.2, .2 * k, .011]], { sert: .5 });
// Bozuk para: sekerek durur
function para(n = 1, sn = .8, ince = 1) { const b = bos(sn); for (let k = 0; k < n; k++) { let t = k * .055 + r() * .03, ara = .085 + r() * .04, guc = .8; const f = (3900 + r() * 1500) * ince; for (let i = 0; i < 6 && t < sn - .1; i++) { kat(b, vur(Math.min(.3, sn - t), [[f, .5, .07], [f * 1.36, .42, .055], [f * 1.93, .3, .035], [f * 2.71, .16, .02]], { sert: .5 }), t, guc / Math.sqrt(n)); t += ara; ara *= .62; guc *= .6; } } return b; }
// Telli saz (gerilmiş tel modeli), iki tel hafif kaçık akortlu
function tel(f, sn = .9, k = 1) { const b = bos(sn); for (const [sap, gu] of [[1, 1], [1.0035, .7]]) { const p = SR / (f * sap), n = Math.floor(p), h = new Float32Array(n + 2); let on = 0; for (let i = 0; i < n; i++) h[i] = on = on * .35 + g() * .65; let i0 = 0, once = 0; const kay = p - n; for (let i = 0; i < b.length; i++) { const a = h[i0], c = h[(i0 + 1) % n], y = a * (1 - kay * .5) + c * kay * .5; b[i] += y * gu * k * .6; h[i0] = (a + c) * .5 * .9965; i0 = (i0 + 1) % n; once = y; } } suz(b, "ust", 110); kat(b, tahta(310, .16)); return zarf(b, (t, u) => Math.min(1, t / .001) * Math.min(1, (1 - u) * 8)); }
const ezgi = (notalar, sn) => { const b = bos(sn); for (const [f, bas, k = 1, s = .9] of notalar) kat(b, tel(f, Math.min(s, sn - bas), k), bas); return b; };
// Hicaz: re, mi bemol, fa diyez, sol, la, si bemol, do, re
const N = { re: 293.7, mib: 311.1, fad: 370, sol: 392, la: 440, sib: 466.2, do: 523.3, RE: 587.3, FAD: 740 };
const motor = (sn, f, dis, k = 1) => { const b = bos(sn); let a = 0, d = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, hz = f * Math.min(1, .35 + t / .09) * (1 - .3 * Math.max(0, (t - sn + .12) / .12)) * (1 + .012 * Math.sin(TAU * 11 * t)); a += TAU * hz / SR; d += TAU * dis * hz / f / SR; b[i] = (Math.sin(a) * .5 + Math.sin(a * 2 + .4) * .32 + Math.sin(a * 3 + 1) * .24 + Math.sin(a * 5) * .13 + Math.sin(a * 9) * .06) * (.75 + .25 * Math.sin(d)) + g() * .14 * (.5 + .5 * Math.sin(d)); } return zarf(suz(b, "alt", 2600), (t, u) => k * Math.min(1, t / .03) * Math.min(1, (1 - u) * 7)); };
const topla = (sn, ...p) => { const b = bos(sn); for (const [x, bas = 0, k = 1] of p) kat(b, x, bas, k); return b; };

export const SESLER = {
  banknot: () => kagit(.1, { sik: 1100, parlak: 2400 }), geri: () => kagit(.12, { sik: 700, parlak: 1900 }),
  dokun: () => vur(.09, [[560, .7, .022], [1180, .2, .012]], { sert: .1, tok: .002 }), tus: () => vur(.11, [[880, .4, .025]], { sert: .08, tok: .003 }), tik: () => vur(.05, [[1100, .4, .008]], { sert: .1 }),
  para: () => para(2, .4, .82), muhur: () => topla(.26, [gum(92, .22, 1)], [tahta(230, .5), .004]), makine: () => zarf(motor(.3, 84, 40, .6), (t, u) => Math.sin(Math.PI * u)),
  parcalandi: () => topla(.5, [motor(.4, 84, 46, .5), 0], [kagit(.4, { sik: 1800, parlak: 2200, hava: .1 }), .04, .8]), mufettis: () => topla(.6, [tahta(300, .9)], [tahta(300, .9), .16], [tahta(280, 1), .32]),
  hata: () => topla(.34, [tahta(196, .9)], [tahta(156, 1), .11]), ihtar: () => topla(.42, [gum(74, .34, 1)], [tahta(150, .7), .004]), calindi: () => topla(.4, [kagit(.16, { sik: 1500, parlak: 2300 })], [tahta(210, .8), .13]),
  ortu: () => kagit(.5, { sik: 1300, parlak: 1700, hava: .3 }), davul: () => { const b = bos(.9); for (let i = 0; i < 13; i++) kat(b, gum(120, .12, .35 + i * .05), i * .062); return kat(b, gum(84, .1, 1), .8); },
  // Dekont: kısa bir miyav, bir de alçak mırıltı
  miyav: () => { const sn = .42, b = bos(sn); let faz = 0; for (let i = 0; i < b.length; i++) { const u = i / b.length, f = 520 + 330 * Math.sin(Math.PI * Math.min(1, u * 1.15)) - 90 * u; faz += f / SR; const x = faz % 1; b[i] = (x < .35 ? x / .35 : 1 - (x - .35) / .65) * 2 - 1; } suz(b, "bant", t => 900 + 1500 * Math.sin(Math.PI * Math.min(1, t / sn * 1.1)), 1.3); suz(b, "alt", 3200); return zarf(b, (t, u) => Math.min(1, t / .05) * (1 - u) ** .7); },
  hapsu: () => { const b = bos(.5); kat(b, zarf(suz(hisir(.16), "bant", 900, 1.2), (t, u) => u ** 2 * .5), 0); kat(b, zarf(suz(hisir(.3), "bant", t => 2600 - 4200 * t, .9), t => Math.min(1, t / .006) * Math.exp(-t / .07) * 1.6), .17); return b; },
  mir: () => { const b = suz(hisir(.9), "alt", 330); return zarf(b, (t, u) => (.25 + .75 * Math.max(0, Math.sin(TAU * 25 * t)) ** 2) * Math.sin(Math.PI * u) ** .6 * 1.6); },
  // alkış: birbirini tutmayan kısa el sesleri
  alkis: () => { const b = bos(1.25); for (let i = 0; i < 46; i++) { const t = r() ** .8 * 1.08; kat(b, zarf(suz(hisir(.045), "alt", 2600 + r() * 1500), x => Math.exp(-x / .011) * Math.min(1, x / .001)), t, (.3 + r() * .6) * (1 - t / 1.25)); } return b; },
  // saz: yalnız gerçekten iyi bir şey olunca
  tam: () => ezgi([[N.la, 0, .7], [N.RE, .07, 1]], .5), gun: () => ezgi([[N.re, 0, .8], [N.la, .1, 1]], .6), aksam: () => ezgi([[N.la, 0, .9], [N.fad, .14, .8], [N.re, .28, 1]], .9),
  yukseltme: () => ezgi([[N.re, 0, .8], [N.la, .1, .8], [N.RE, .2, 1]], .8), hedef: () => ezgi([[N.re, 0, .9], [N.fad, .12, .8], [N.la, .24, .9], [N.RE, .38, 1], [N.FAD, .4, .6]], 1.2),
};
const GUC = { banknot: .5, geri: .45, dokun: .4, tus: .32, tik: .22, makine: .4, parcalandi: .55, para: .5 };
export function uret(ad) { tohum = [...ad].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 7; const b = SESLER[ad](), n = b.length; let t = 0; for (let i = 0; i < n; i++) t = Math.max(t, Math.abs(b[i])); const k = (GUC[ad] ?? .6) / (t || 1); for (let i = 0; i < n; i++) b[i] *= k * Math.min(1, i / 24, (n - 1 - i) / 2600); return b; }
