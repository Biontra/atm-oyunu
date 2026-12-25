// Rastgele oynayan: kurallardaki her hareketi olur olmaz anlarda dener. Çökme, bozuk sayı ya da kaybolan para arar.
// node araclar/karistir.js [tohum sayısı] [adım]   varsayılan 60 tohum, 6000 adım
import { readFileSync } from "node:fs"; import { pathToFileURL } from "node:url";
import * as K from "../kurallar.js"; import * as Y from "../yasam.js"; import * as B from "../bolge-is.js"; import * as I from "../icat-kural.js"; import * as OL from "../olay.js"; import * as SZ from "../siparis.js"; import * as N from "../banka.js"; import * as BY from "../banka-boy.js"; import { FIKIRLER, KIME } from "../icat-veri.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url)));
const GIRDI = ["vur", "ov", "bas", "birak", "bip", "yaz", "ver", "yak"];
// Her hareket: ad, ne sıklıkla, ne yapar
const HAREKET = [
  ["banknot", 9, (s, r) => K.banknotEkle(E, s, r(5))], ["dogruVer", 9, (s, r) => { const m = s.kuyruk[0]; if (m?.tur !== "cek" || s.asama !== "hazir") return; const p = K.denklestir(E, s.kasa, K.istenen(E, s, m) - K.eldeki(E, s)); p?.forEach(i => K.banknotEkle(E, s, i)); K.ver(E, s); }],
  ["geri", 2, (s, r) => K.geriKoy(E, s, r(5))], ["ver", 6, s => K.ver(E, s)], ["oto", 1, s => K.otoBas(E, s)], ["makine", 2, s => K.makineBas(E, s)], ["doldur", 2, s => K.kasetDoldur(E, s)],
  ["gercek", 4, s => K.gercek(E, s)], ["parcala", 2, s => K.parcala(E, s)], ["onayla", 3, s => K.onayla(E, s)], ["elleBak", 1, s => K.elleBak(E, s)], ["isaretle", 1, (s, r) => K.isaretle(E, s, r(4))],
  ["hile", 1, s => K.hileYap(E, s)], ["cocukGonder", 2, s => K.cocukGonder(E, s)], ["cocukAl", 1, s => K.cocukAl(E, s)], ["surpriz", 3, (s, r) => K.surprizGirdi(E, s, { tur: GIRDI[r(GIRDI.length)], tutar: r(300) })], ["kedi", 1, s => K.kediOksa(E, s)],
  ["cevap", 3, (s, r) => B.cevapla(E, s, r(3))], ["kartSec", 2, (s, r) => B.kartSec(E, s, r(4))], ["kartKarar", 2, (s, r) => B.kartKarar(E, s, ["ver", "yok", "al"][r(3)])], ["ayikla", 3, (s, r) => B.ayikla(E, s, r(12))], ["saydir", 1, s => B.saydir(E, s)], ["azik", 1, (s, r) => Y.azikYe(E, s, r(3))],
];
const AKSAM = [
  ["yol", s => { if (!s.canta) return; K.yolBasla(E, s, s.gun % 3 === 0); for (let i = 0; s.yol && i < 4000; i++) { K.yolIlerle(E, s, .05); if (i % 40 === 0) for (const k of s.yol?.kisiler ?? []) K.yolDokun(E, s, k.no); } }],
  ["kira", (s, r) => { for (const k of Y.kiralar(E, s)) Y.kiraOde(E, s, k.i); }], ["cirak", s => Y.cirakGonder(E, s)], ["kart", (s, r) => { const k = K.kartlar(E, s); if (k) K.kartAl(E, s, k.secenek[r(k.secenek.length)]); }], ["atm", s => K.atmKur(E, s)], ["terfi", s => K.terfi(E, s)], ["git", (s, r) => K.git(E, s, r(5))],
  ["esya", (s, r) => { const L = Object.keys(E.kisisel.esyalar), k = L[r(L.length)]; K.esyaAl(E, s, k); K.giy(E, s, L[r(L.length)]); }], ["reklam", s => K.reklamAl(E, s)], ["magaza", (s, r) => K.magazaAl(E, s, Object.keys(E.magaza)[r(Object.keys(E.magaza).length)])],
  ["yemek", (s, r) => { for (const t of ["sofra", "azik"]) { const L = Y.yemekler(E, s, t); if (L.length) Y.yemekAl(E, s, L[r(L.length)].ad); } }], ["berber", (s, r) => Y.berberYap(E, s, ["sac", "renk", "biyik"][r(3)], r(5))], ["ev", (s, r) => { Y.evAl(E, s, r(5)); Y.evTasin(E, s, r(5)); }], ["soz", s => SZ.sozVer(E, s)], ["bankaKur", (s, r) => N.kur(E, s, r(4), 1e12)], ["bankaBuyut", s => BY.buyut(E, s)],
  ["icat", (s, r) => { if (s.icat.proje) return void I.ac(E, s); const f = Object.keys(FIKIRLER), k = Object.keys(KIME); I.basla(E, s, { fikir: f[r(f.length)], kime: k[r(k.length)], emek: [r(4), r(4), r(4)] }); }], ["olay", (s, r) => { const x = OL.siradaki(E, s); if (x) OL.sec(E, s, x.kod ?? x, r(2)); }],
];
const TOPLAM = HAREKET.reduce((t, h) => t + h[1], 0);
export function saglam(s) { // bozuk bir şey varsa ne olduğunu söyler
  for (const k of ["para", "gunKalan", "gelecek", "kalan", "canta", "cep", "enerji", "suphe", "jeton", "altin"]) if (!Number.isFinite(s[k])) return `${k} sayı değil: ${s[k]}`;
  if (s.para < -.001) return `para eksi: ${s.para}`; if (s.kasa.some(x => !Number.isInteger(x) || x < 0)) return "kaset bozuk: " + s.kasa; if (s.el.some(i => !(i in s.kasa))) return "elde olmayan banknot: " + s.el;
  if (s.kuyruk.length > 12) return "kuyruk taştı: " + s.kuyruk.length; if (s.enerji < 0 || s.enerji > 100) return "enerji aralık dışı: " + s.enerji; return "";
}
export function karistir(tohum, adim = 6000, bolge = tohum % 5, sayac = null) {
  let z = tohum * 48271 % 2147483647 || 1; const rs = () => (z = z * 48271 % 2147483647) / 2147483647, r = n => Math.floor(rs() * n); let s = K.yeniOyun(E, tohum); const iz = [], koy = (ad, f) => { iz.push(ad); if (iz.length > 12) iz.shift(); const o = f(s, r); if (sayac && (Array.isArray(o) ? o.length : o)) sayac[ad] = (sayac[ad] ?? 0) + 1; if (sayac && ad === "ilerle") for (const x of o) sayac["· " + x.tur] = (sayac["· " + x.tur] ?? 0) + 1; const b = saglam(s); if (b) throw new Error(b); };
  if (bolge) Object.assign(s, { sube: bolge, acikBolge: bolge, atm: E.subeler.map((S, i) => i <= bolge ? S.atmler.length : 0), gun: 10 + bolge * 8, subeGun: 3, para: 400 + r(3000), takili: Object.fromEntries(Object.keys(E.kartlar).filter(() => rs() < .6).map(k => [k, true])) }); if (bolge === 4 && tohum % 2) Object.assign(s, { mudur: true, bayrak: ["banka_acik"], para: 30000 }); // son perde: kendi bankası
  if (rs() < .5) K.kediAl(s); let gun = 0;
  try {
    for (let i = 0; i < adim; i++) {
      if (s.evre === "aksam") { gun++; const L = AKSAM.slice().sort(() => rs() - .5); for (const [ad, f] of [AKSAM[0], ...L]) if (rs() < .7) koy(ad, f); if (s.canta) koy("yol", AKSAM[0][1]); koy("sabahGec", s => K.sabahGec(E, s)); if (s.evre === "aksam") throw new Error("sabaha geçilemiyor"); continue; }
      if (s.evre === "sabah") { if (rs() < .3) { iz.push("kaydetAç"); const y = K.ac(E, K.paketle(s, 1e6 + i), 1e6 + i + r(9e7)); s = y.s ?? y; const b = saglam(s); if (b) throw new Error("kayıt: " + b); } koy("gunBasla", s => K.gunBasla(E, s)); if (rs() < .5) s.gunKalan = Math.min(s.gunKalan, 20 + r(60)); continue; }
      koy("ilerle", s => K.ilerle(E, s, [.016, .05, .1, .25][r(4)])); if (rs() < .35) { let k = rs() * TOPLAM; const h = HAREKET.find(h => (k -= h[1]) < 0) ?? HAREKET[0]; koy(h[0], h[2]); }
    }
  } catch (e) { return { tohum, bolge, gun: s.gun, sube: s.sube, hata: e.message, yer: (e.stack.match(/([\w-]+\.js:\d+)/g) ?? []).filter(x => !x.startsWith("karistir")).slice(0, 3), iz }; }
  return { tohum, bolge, gun };
}
// Kaydın rastgele bir iki yerini bozar, açar, biraz oynar. Açılış hiç çökmemeli
const COP = [null, -1, 0, 1e9, "x", "", [], {}, NaN, true, 7.5, [null], { a: 1 }];
export function bozukKayit(tohum, adim = 400) {
  let z = tohum * 48271 % 2147483647 || 1; const rs = () => (z = z * 48271 % 2147483647) / 2147483647, r = n => Math.floor(rs() * n), bozulan = [];
  try {
    const b = tohum % 5, s0 = Object.assign(K.yeniOyun(E, tohum), { sube: b, acikBolge: b, atm: E.subeler.map((S, i) => i <= b ? S.atmler.length : 0), gun: 5 + b * 8, para: r(2000) }); for (let i = 0; i < 300; i++) { K.ilerle(E, s0, .25); if (s0.evre === "aksam") K.sabahGec(E, s0); if (s0.evre === "sabah") K.gunBasla(E, s0); }
    const kok = JSON.parse(K.paketle(s0, 1e6)); for (let n = 1 + r(3); n--;) { let o = kok.s, yol = []; for (;;) { const L = Object.keys(o); if (!L.length) break; const k = L[r(L.length)]; yol.push(k); if (o[k] && typeof o[k] === "object" && Object.keys(o[k]).length && rs() < .75) { o = o[k]; continue; } if (rs() < .25) delete o[k]; else o[k] = COP[r(COP.length)]; break; } bozulan.push(yol.join(".")); }
    const { s } = K.ac(E, JSON.stringify(kok), 2e6); if (!s) return { tohum, gun: 0, yeniOyun: bozulan }; const bz = saglam(s); if (bz) throw new Error(bz);
    for (let i = 0; i < adim; i++) { if (s.evre === "aksam") { for (const [, f] of AKSAM) f(s, r); K.sabahGec(E, s); } else if (s.evre === "sabah") K.gunBasla(E, s); else { K.ilerle(E, s, .25); HAREKET[r(HAREKET.length)][2](s, r); } const c = saglam(s); if (c) throw new Error(c); }
  } catch (e) { return { tohum, gun: 0, sube: tohum % 5, hata: e.message, yer: (e.stack.match(/([\w-]+\.js:\d+)/g) ?? []).filter(x => !x.startsWith("karistir")).slice(0, 3), iz: bozulan }; }
  return { tohum, gun: 0 };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const n = +process.argv[2] || 60, adim = +process.argv[3] || 6000, t0 = Date.now(), hata = new Map(), sifir = {}; let gun = 0;
  for (let t = 1; t <= n * 2; t++) { const x = t > n ? bozukKayit(t - n) : karistir(t, adim); gun += x.gun; if (x.yeniOyun) for (const k of x.yeniOyun) sifir[k.split(".")[0]] = (sifir[k.split(".")[0]] ?? 0) + 1; if (x.hata) { const a = `${x.hata.replace(/[\d.-]{4,}/g, "#")} @ ${x.yer.join(" < ")}`; if (!hata.has(a)) hata.set(a, []); hata.get(a).push(x); } }
  console.log(`${n} oyun ve ${n} bozuk kayıt, ${gun} gün, ${((Date.now() - t0) / 1000).toFixed(1)} sn, ${[...hata.values()].reduce((t, L) => t + L.length, 0)} hata`);
  for (const [a, L] of hata) console.log(`\n${L.length}x ${a}\n  örnek: tohum ${L[0].tohum}, bölge ${L[0].sube}, ${L[0].gun}. gün, son hareketler: ${L[0].iz.join(" ")}`); if (Object.keys(sifir).length) console.log("\nkurtarılamayıp yeni oyun başlatan bozulmalar:", JSON.stringify(sifir)); process.exitCode = hata.size ? 1 : 0;
}
