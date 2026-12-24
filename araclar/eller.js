// Mini oyunları insan gibi oynayan sanal eller: gördüğüne geç tepki verir, eli şaşar, bazen sahteye aldanır.
// `node araclar/eller.js` her elin seviye seviye ne kazandığını yazar
import * as K from "../kurallar.js";
import { fileURLToPath } from "node:url"; import { readFileSync } from "node:fs";
import * as O from "../oyun-kural.js";
export const SEVIYELER = { acemi: { gec: .5, sapma: .17, hata: .2, tur: .22 }, "alışan": { gec: .34, sapma: .09, hata: .09, tur: .32 }, usta: { gec: .2, sapma: .045, hata: .03, tur: .45 } };
export function oyna(tur, tohum, h, seviye = 0) {
  let T = tohum * 7919 + 13, tik = 0, hedef = 0, sonra = 0, kur = false, yon = 1, once = 0, gordu = [];
  const r = () => (T = T * 16807 % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r()), o = O.kur(tur, tohum, seviye), dt = 1 / 60;
  while (!o.bitti && tik++ < 7200) {
    if (tur === "yagmur") {
      if ((sonra -= dt) <= 0) { sonra = h.gec * (.7 + .6 * r()); const iyi = o.nesneler.filter(n => (n.tur !== "sahte" || r() < h.hata) && n.y > .12).sort((a, b) => a.y / a.v + Math.abs(a.x - o.x) * .25 - b.y / b.v - Math.abs(b.x - o.x) * .25)[0]; if (iyi) hedef = iyi.x + g() * h.sapma; const kotu = o.nesneler.find(n => n.tur === "sahte" && n.y < .4 && Math.abs(n.x - hedef) < .25); if (kotu && r() > h.hata) hedef += kotu.x > hedef ? -.3 : .3; }
      O.ilerle(o, dt, hedef);
    } else if (tur === "kule") {
      const ust = o.katlar.at(-1), uzak = Math.abs(ust.x - o.x); if (kur && (sonra -= dt) <= 0) { O.birak(o); kur = false; continue; }
      if (!kur && Math.sign(ust.x - o.x) === o.yon && uzak < o.hiz * h.gec) { kur = true; sonra = Math.max(dt, uzak / o.hiz + g() * h.sapma * .6); } O.ilerle(o, dt);
    } else {
      gordu.push(O.ibre(o)); const y = gordu.at(-1 - Math.round(h.gec * 60)) ?? 0; if ((sonra -= dt) <= 0) { const ters = y > 0 && y < once - .03; if (ters) yon = -yon; sonra = h.gec * (ters ? 2.4 : 1.2); once = ters ? 0 : y; }
      const hiz = y > O.YESIL ? 0 : y > .53 ? h.tur * .16 : y > .2 ? h.tur * .4 : h.tur; O.cevir(o, o.aci + yon * hiz * dt + g() * h.sapma * .012); O.ilerle(o, dt);
    }
  } return o.puan;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), N = 200;
  for (const tur of ["yagmur", "kule", "kasa"]) { console.log(`\n${tur}: ödülsüz / 1 / 2 / 3. ödül (%)`); for (const ad in SEVIYELER) console.log(ad.padEnd(8), Array.from({ length: (O.EN_ZOR ?? 0) + 1 }, (_, z) => { const d = [0, 0, 0, 0]; for (let i = 1; i <= N; i++) { const p = oyna(tur, i, SEVIYELER[ad], z); d[E.oyunlar[tur].esik.filter(x => p >= x).length]++; } return d.map(x => Math.round(x / N * 100)).join("/"); }).join("  ")); }
}

// Yolda hırsız kovalayan eller: görür görmez değil, tepki süresi sonunda dokunur; parmak bir anda tek kişiye yetişir. Varsayımdır, gerçek oyuncu ölçümü değildir
export const YURUR = { acemi: { tepki: .95, sapma: .3, ara: .6, yanlis: .08 }, alisan: { tepki: .65, sapma: .2, ara: .42, yanlis: .04 }, usta: { tepki: .45, sapma: .12, ara: .28, yanlis: .015 } };
export function yururEl(E, s, el, tohum) {
  let r = tohum * 7919 + 13; const z = () => (r = r * 48271 % 2147483647) / 2147483647, gor = new Map(), son = { kacan: 0, ayip: 0, gelen: 0 }; let bos = 0;
  while (s.yol) { const y = s.yol; for (const o of K.yolIlerle(E, s, .02)) { if (o.tur === "calindi") son.kacan++; if (o.tur === "yol_geldi") son.gelen++; } bos -= .02; if (!s.yol) break;
    for (const k of y.kisiler) { const acik = !k.gizli || 1 - k.kalan / k.sure > K.ACILIR; if (acik && !gor.has(k.no)) gor.set(k.no, .25 * k.sure * !k.gizli + el.tepki + (z() - .5) * 2 * el.sapma); if (gor.has(k.no)) gor.set(k.no, gor.get(k.no) - .02); }
    if (bos > 0) continue; const k = y.kisiler.filter(k => gor.get(k.no) <= 0).sort((a, b) => a.kalan - b.kalan)[0]; if (!k) continue;
    if (k.tur === "hirsiz" || z() < el.yanlis) { const [o] = K.yolDokun(E, s, k.no); if (o?.tur === "ayip") son.ayip++; if (o?.tur === "sersem") gor.set(k.no, el.tepki * .5); bos = el.ara; } else gor.set(k.no, 1e9); }
  return son;
}
