// Mini oyunların kuralları: çizim bilmez, yalnız durumu ilerletir. Uzunluklar ekranın yarı eni = 1 sayılarak
const rnd = o => { o.tohum = (o.tohum + 0x6d2b79f5) | 0; let t = Math.imul(o.tohum ^ (o.tohum >>> 15), 1 | o.tohum); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const SURE = 20; // yağmurun süresi, kasanınki seviyeye bağlı
// Zorluk oyuncuya göre: 0 en kolay, EN_ZOR en zor. Soldaki sayı kolay uç, sağdaki zor uç, arası her basamakta aynı oranda
export const EN_ZOR = 8;
const UC = {
  yagmur: { genis: [.34, .22], hiz: [.32, .8], art: [.16, .5], aralik: [.74, .66], sahte: [.15, .42] },
  kule: { hiz: [1.15, 2.9], art: [.06, .17], tolerans: [.1, .04], genisle: [.07, .03] },
  kasa: { tolerans: [.036, .013], tut: [.3, .6], sure: [36, 7], ipucu: [.36, .13] },
};
export const ayar = (tur, seviye) => { const z = Math.max(0, Math.min(1, seviye / EN_ZOR)); return Object.fromEntries(Object.entries(UC[tur]).map(([k, [a, b]]) => [k, a * (b / a) ** z])); };
export const sonrakiSeviye = (seviye, derece) => Math.max(0, Math.min(EN_ZOR, seviye + [-1, 0, 0, 1][derece]));
const PUAN = { not: 1, altin: 3, sahte: -3 }, BOY = .85, KULE_EN = 2.7; // kulede destenin gidip geldiği yarı yol (deste eni 1), sahnedeki deste eni
// Kulenin kamerası: salınan destenin ucu en dar telefonda da ekranda kalsın. oran: genişlik / yükseklik, 38 derecelik kamera
export const kuleUzaklik = oran => Math.max(12.5, (BOY + .5) * KULE_EN / 1.08 / (Math.tan(19 * Math.PI / 180) * oran));
export { BOY, KULE_EN };

export function kur(tur, tohum, seviye = 0) {
  const o = { tur, tohum, seviye, z: ayar(tur, seviye), t: 0, puan: 0, bitti: false };
  if (tur === "yagmur") return Object.assign(o, { x: 0, nesneler: [], gelecek: .3, no: 0 });
  if (tur === "kule") return Object.assign(o, { katlar: [{ x: 0, en: 1 }], x: -BOY, yon: 1, hiz: o.z.hiz, en: 1 });
  const h = []; let once = 0; for (let i = 0; i < 3; i++) { once = (once + .2 + rnd(o) * .6) % 1; h.push(once); } return Object.assign(o, { aci: 0, hedefler: h, durus: 0 });
}
export function ilerle(o, dt, hedefX = o.x) {
  if (o.bitti) return []; o.t += dt; const ol = [];
  if (o.tur === "yagmur") {
    const git = Math.max(-1, Math.min(1, hedefX)) - o.x, en = 4.2 * dt; o.x += Math.max(-en, Math.min(en, git)); const p = o.t / SURE, Z = o.z;
    if ((o.gelecek -= dt) <= 0 && o.t < SURE - 1.6) { o.gelecek = (Z.aralik - .3 * p) * (.7 + .6 * rnd(o)); const z = rnd(o); o.nesneler.push({ no: o.no++, tur: z < Z.sahte ? "sahte" : z < Z.sahte + .12 ? "altin" : "not", x: rnd(o) * 1.8 - .9, y: 1, v: Z.hiz + Z.art * p + rnd(o) * .12, i: Math.floor(rnd(o) * 5) }); }
    o.nesneler = o.nesneler.filter(n => { n.y -= n.v * dt; if (n.y < .22 && n.y > (n.tur === "sahte" ? .1 : 0) && Math.abs(n.x - o.x) < Z.genis * (n.tur === "sahte" ? .6 : 1)) { o.puan = Math.max(0, o.puan + PUAN[n.tur]); ol.push({ tur: "yakala", ne: n.tur, no: n.no, x: n.x, y: n.y }); return false; } if (n.y < -.08) { ol.push({ tur: "dustu", ne: n.tur, no: n.no }); return false; } return true; });
    if (o.t >= SURE) bitir(o, ol);
  } else if (o.tur === "kule") { o.x += o.yon * o.hiz * dt; if (Math.abs(o.x) > BOY) { o.yon = -Math.sign(o.x); o.x = Math.sign(o.x) * BOY; } }
  else { if (fark(o) < o.z.tolerans) { if ((o.durus += dt) >= o.z.tut) { o.puan++; o.durus = 0; ol.push({ tur: "kilit", n: o.puan }); if (o.puan === 3) bitir(o, ol); } } else o.durus = 0; if (!o.bitti && o.t >= o.z.sure) bitir(o, ol); }
  return ol;
}
function bitir(o, ol) { o.bitti = true; ol.push({ tur: "bitti", puan: o.puan }); }

// Kule: hareketli desteyi bırakır. Taşan parça kesilir, tam oturursa deste biraz genişler
export function birak(o) {
  if (o.bitti || o.tur !== "kule") return []; const ust = o.katlar.at(-1), d = o.x - ust.x, kalan = o.en - Math.abs(d), ol = [];
  if (kalan <= .04) { ol.push({ tur: "bosa", x: o.x, en: o.en }); bitir(o, ol); return ol; }
  const tam = Math.abs(d) < o.z.tolerans, x = tam ? ust.x : ust.x + d / 2; if (tam) { o.en = Math.min(1, o.en + o.z.genisle); ol.push({ tur: "kat", tam }); } else { ol.push({ tur: "kat", tam, kesik: { x: o.x + Math.sign(d) * kalan / 2, en: Math.abs(d), yan: Math.sign(d) } }); o.en = kalan; }
  o.katlar.push({ x, en: o.en, tam }); o.puan++; o.hiz = o.z.hiz + Math.min(1.9, o.puan * o.z.art); o.x = o.puan % 2 ? BOY : -BOY; o.yon = -Math.sign(o.x); return ol;
}
// Kasa: kadranı çevirir (tam tur = 1). Yakınlık 0-1, tam üstünde 1
export function cevir(o, aci) { if (!o.bitti && o.tur === "kasa") o.aci = aci; }
const fark = o => { const d = Math.abs(((o.aci - o.hedefler[Math.min(2, o.puan)]) % 1 + 1) % 1); return Math.min(d, 1 - d); };
export const yakinlik = o => { const f = fark(o), { tolerans: b, ipucu } = o.z; return f < b ? 1 : Math.max(0, 1 - (f - b) / (ipucu - .03 * o.puan)); };
// İbrenin göstergedeki yeri, 0-1. Yeşile yalnız kilidin açılacağı yerde girer: yeşilde duran açar
export const YESIL = .756;
export const ibre = o => { const y = yakinlik(o); return y === 1 ? .92 : y * .71; };
