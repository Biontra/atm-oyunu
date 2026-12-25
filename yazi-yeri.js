// Uçan yazının yeri: ekrandakilere çarpmayan en yakın yükseklik. Yer kalmadıysa istendiği yer
export function bosYer(k, dolu, ust = 90, alt = 780) {
  const bos = y => y >= ust && y <= alt && !dolu.some(q => Math.abs(q.x - k.x) < (q.en + k.en) / 2 && Math.abs(q.y - y) < (q.boy + k.boy) / 2);
  if (!dolu.length || bos(k.y)) return k.y;
  for (let u = 4; u <= 320; u += 4) for (const y of [k.y + u, k.y - u]) if (bos(y)) return y; // önce aşağı: eskiler yukarı süzülüyor
  return k.y;
}
// Canlandırma yazıyı 1,12 katına büyütür: kenara o boyla sığar, sığmıyorsa küçülür
export function sigdir(x, en, G) { if (!(en > 0) || !(G > 16)) return { x, olcek: 1 }; /* sayfa henüz ölçülmedi */ const olcek = Math.min(1, (G - 16) / (en * 1.12)), yari = en * olcek * .56 + 8; return { x: Math.max(yari, Math.min(G - yari, x)), olcek }; }
// Yazının havadaki yolu (stil.css "uc"): yas 0..1, dönen sayı yazı boyu cinsinden ortasının yeri. Doğarken aşağıda, sonra yukarı süzülür
export const OMUR = 1350, SONU = .88; // sonunda zaten görünmez
const egri = p => { let a = 0, b = 1, t = p; for (let i = 0; i < 18; i++) { t = (a + b) / 2; 3 * (1 - t) ** 2 * t * .2 + 3 * (1 - t) * t * t * .4 + t ** 3 < p ? a = t : b = t; } return 3 * (1 - t) ** 2 * t * .8 + 3 * (1 - t) * t * t + t ** 3; };
export const ucus = yas => yas < .18 ? .3 - .5 * egri(Math.max(0, yas) / .18) : -.2 - 1.2 * egri(Math.min(1, (yas - .18) / .82));
// q (başka yazı ya da duran kâğıt) yüzünden k'nin ŞU AN duramayacağı aralık. İkisi de süzülür, yavaşlayan eskiye alttan gelen yeni çarpmasın diye bütün yol hesaba girer
function engel(k, q) {
  const son = Math.min(SONU - k.yas, q.yas === undefined ? 9 : SONU - q.yas); if (son <= 0) return null; let az = 0, cok = 0;
  for (let i = 1; i <= 24; i++) { const u = son * i / 24, f = (ucus(k.yas + u) - ucus(k.yas)) * k.h - (q.yas === undefined ? 0 : (ucus(q.yas + u) - ucus(q.yas)) * q.h); az = Math.min(az, f); cok = Math.max(cok, f); }
  const pay = (q.boy + k.boy) / 2, lo = q.y - pay - cok, hi = q.y + pay - az; return { x: q.x, en: q.en, y: (lo + hi) / 2, boy: hi - lo - k.boy };
}
// Yazıya yer: { x, y: ortası şu an nerede, en, boy: okunan kısmı, h: tam boyu, yas }. Hem kâğıttan hem yazıdan kaçar; ikisine birden yer yoksa hiç değilse öbür yazılara binmez
export function yerBul(k, yazilar, kagitlar, ust, alt) {
  const Y = yazilar.map(q => engel(k, q)).filter(Boolean), H = [...Y, ...kagitlar.map(q => engel(k, q)).filter(Boolean)], y = bosYer(k, H, ust, alt);
  return H.some(q => Math.abs(q.x - k.x) < (q.en + k.en) / 2 && Math.abs(q.y - y) < (q.boy + k.boy) / 2) ? bosYer(k, Y, ust, alt) : y;
}
// Havadaki yazıların hepsi birden: kâğıtlardan kaçarken birbirlerinin üstüne de binmezler
export function ayir(yazilar, kagitlar, ust, alt) { const dolu = []; return yazilar.map(k => { const y = yerBul(k, dolu, kagitlar, ust, alt); dolu.push({ ...k, y }); return y; }); }
