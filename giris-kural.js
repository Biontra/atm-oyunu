// Giriş ekranındaki kısa döngü: t saniyesinde kim nerede. Saf; giris.js bunu çizer
export const SURE = 7, SIRA = [2, 0, 3, 1, 4], YUVA = -.16, RAF = [.3, .62, .94, 1.26, 1.58]; // SIRA: hangi turda hangi kaset (0: 200'lük ... 4: 10'luk)
const ara = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a))), yum = (x, a, b) => { x = ara(x, a, b); return x * x * (3 - 2 * x); }, tepe = (x, a, b) => Math.sin(Math.PI * ara(x, a, b));
const o = { i: 0, tur: 0, t: 0, musteri: 0, yurur: 0, donuk: 0, basar: 0, uzat: 0, sevin: 0, adam: 0, yon: 0, kosu: 0, irkil: 0, uzan: 0, it: 0, sil: 0, alarm: 0, para: "raf", cikis: 0, ekran: 0 };
export function an(z) {
  const tur = Math.floor(z / SURE), t = z - tur * SURE, i = SIRA[tur % SIRA.length], hedef = RAF[i], gel = yum(t, 0, 1.05), git = ara(t, 5.5, 6.95) ** 1.6; o.i = i; o.tur = tur; o.t = t;
  o.musteri = -5.4 + 3.62 * gel - 3.62 * git; o.yurur = t < 1.05 ? 1 - ara(t, .85, 1.05) : ara(t, 5.45, 5.65); o.donuk = yum(t, 5.2, 5.6);
  o.basar = t > 1.1 && t < 1.85 ? Math.abs(Math.sin((t - 1.1) * 12.6)) : 0; o.uzat = yum(t, .95, 1.15) * (1 - yum(t, 4.15, 4.5)); o.sevin = tepe(t, 4.2, 5.1);
  const gidis = yum(t, 1.75, 2.4), don = yum(t, 2.8, 3.45); o.adam = YUVA + (hedef - YUVA) * (gidis - don); o.yon = t < 2.6 ? 1 : -1; o.kosu = t > 1.75 && t < 2.4 || t > 2.8 && t < 3.45 ? 1 : 0;
  o.irkil = tepe(t, 1.45, 1.75); o.uzan = tepe(t, 2.35, 2.85); o.it = yum(t, 3.4, 3.65) * (1 - yum(t, 3.95, 4.15)); o.sil = yum(t, 4.3, 4.55) * (1 - yum(t, 5.6, 5.85)); o.alarm = t > 1.4 && t < 3.5 ? 1 : 0;
  o.para = t < 2.6 ? "raf" : t < 3.5 ? "adam" : t < 4.1 ? "yuva" : "musteri"; o.cikis = ara(t, 3.5, 4.1); o.ekran = t < 1.35 ? 0 : t < 4.1 ? 1 : 2; return o;
}
