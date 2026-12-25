// Gişe sürprizleri: günün ortasında birkaç saniye oyunun yöntemini değiştiren olaylar. Çizim bilmez, durum düz JSON.
// Her olay kendi süresi dolunca kapanır: başaramayan da oyununa kaldığı yerden döner.
import { rastgele } from "./rastgele.js";
export const SIRA = ["cekisme", "karanlik", "sikisma", "hapsirik", "robot"], ILK_GUN = 2; // ilki kart işinin öğrenildiği gün: oyuna beş dakika bakan da görsün
export const AYAR = {
  bekle: 1.2, // müşteri geldikten sonra bu kadar durulur, olay kimsenin üstüne binmez
  pay: 3, // olay bitince günden en az bu kadar kalmalı
  sure: { karanlik: 12, sikisma: 15, hapsirik: 13, robot: 17, cekisme: 16 }, // en uzun hâlleri
  sikisma: { vurus: .34, sizma: .1, ara: .07, soluk: 1.2 },
  hapsirik: { gidik: 5, tut: 7.5, basta: .4, dokunus: .3, bakar: [1.4, 2.2], uyari: .35, kacar: [1, 1.3], pay: .22, not: 4, sabir: 3 },
  // Kart çekişmesi. asil: müşterinin asıldığı süre, soluk: gevşediği süre, haber: asılmadan önceki kıpırtı. cek, kac: kartın saniyede aldığı yol. ger: basılıyken gerilimin artışı (gevşekken, asılınca), bosal: bırakınca azalışı
  cekisme: { ilk: 1.5, asil: [.9, 1.35], soluk: [1.1, 1.5], haber: .3, cek: .3, kac: .16, ger: [.1, 1.15], bosal: 1.7 },
  robot: { kapi: 1.9, vur: 11, ara: 2.6, karar: 2, T: [.56, .84] },
};
const N = x => typeof x === "number" && Number.isFinite(x), arasi = (d, [a, b]) => a + (b - a) * rastgele(d);

export const yeniSurpriz = (tohum = 1) => ({ tohum: tohum | 0, gun: 0, saat: 2, gorulen: 0, once: "", bos: 0, bekle: 0, aday: "", no: 0, k: null, son: null });
// Kayıttan geleni sağlam bir duruma çevirir. Yarım kalmış olay kapatılır, kasetin kilitli kalması olmaz
export function surprizDogrula(x) {
  const d = yeniSurpriz(); if (!x || typeof x !== "object" || Array.isArray(x)) return d;
  for (const k of ["tohum", "gun", "saat", "gorulen", "bos", "no"]) if (N(x[k]) && (k === "tohum" || x[k] >= 0)) d[k] = k === "saat" ? x[k] : Math.floor(x[k]);
  d.tohum |= 0; if (SIRA.includes(x.once)) d.once = x.once; return d;
}

// Ana oturumun ve çizimin okudukları
export const surprizVar = d => d?.k?.ad ?? "";
export const sikisan = d => d?.k?.ad === "sikisma" ? d.k.kaset : -1; // bu kasetten banknot alınmaz
export const surprizMesgul = d => ["robot", "hapsirik", "cekisme"].includes(d?.k?.ad); // iki eli dolu: müşterinin sabrı beklesin
export const surprizGoz = d => d?.k?.ad === "hapsirik" ? d.k.goz : ""; // bakiyor | uyari | kirpti | baska
export const kasetSarsinti = d => { const k = d?.k; if (k?.ad !== "sikisma") return 0; return Math.sin(k.t * 61) * (.35 + .65 * k.guc) * (k.t % 1.1 < .62 ? 1 : .25); }; // -1..1
export const goruldu = k => k.goz === "bakiyor" && k.gozPay <= 0 || k.goz === "uyari"; // şimdi hapşırsan görür mü
export const isik = k => { const f = (k.t - AYAR.robot.kapi) / k.T; return f < 0 ? 1 : f % 1; }; // 0: ışık tam yandı

// Dört vuruşun arası birbirine yakınsa makinedir. Işığın hızını birebir tutturması gerekmez, saçma hızlı ya da ağır olmasın yeter
export function duzenli(v, T) {
  if (v.length < 4) return false; const a = [v[1] - v[0], v[2] - v[1], v[3] - v[2]], o = (v[3] - v[0]) / 3;
  return o > T * .6 && o < T * 1.7 && a.every(x => Math.abs(x - o) <= o * .26 + .03);
}

const siradaki = d => d.gorulen < SIRA.length ? SIRA[d.gorulen] : (() => { const s = SIRA.filter(a => a !== d.once); return s[Math.floor(rastgele(d) * s.length)]; })();
function yeniGun(d, gun) {
  d.gun = gun; d.bekle = 0; d.aday = ""; if (gun < ILK_GUN) { d.saat = 2; return; }
  const olur = !d.gorulen || d.bos > 0 || rastgele(d) < .62; d.bos = olur ? 0 : d.bos + 1; d.saat = olur ? d.gorulen ? .12 + rastgele(d) * .22 : .1 + rastgele(d) * .1 : 2; // ilki erken aranır, o gün kaçmasın
}
function kapat(d, o, iyi, sube = 0, ek = {}) {
  const ad = d.k.ad, bahsis = !iyi ? 0 : N(d.odul) ? d.odul : 6 + 4 * Math.max(0, Math.min(9, N(sube) ? sube | 0 : 0)); d.son = { no: d.k.no, ad, iyi, bahsis, ...ek }; d.k = null; o.push({ tur: "surpriz_bitti", ad, iyi, bahsis, ...ek }); return o;
}
function basla(d, or, o) {
  const ad = d.aday, k = d.k = { no: ++d.no, ad, t: 0, sube: or.sube ?? 0 };
  if (ad === "karanlik") Object.assign(k, { sure: 9 + rastgele(d) * 3, is: 0, asama: or.asama, yazi: "", yaziT: 0 });
  else if (ad === "sikisma") { const dolu = (or.kasa ?? [1, 1, 1, 1, 1]).map((x, i) => x > 0 ? i : -1).filter(i => i >= 0); Object.assign(k, { kaset: dolu.length ? dolu[Math.floor(rastgele(d) * dolu.length)] : 0, guc: 0, vurus: 0, son: 0 }); }
  else if (ad === "hapsirik") Object.assign(k, { guc: .12, basili: false, basT: 0, goz: "bakiyor", gozKalan: arasi(d, AYAR.hapsirik.bakar), gozPay: 0, gozNo: 0 });
  else if (ad === "cekisme") Object.assign(k, { yer: .42, gerilim: 0, basili: false, faz: "soluk", fazKalan: AYAR.cekisme.ilk, haber: false });
  else Object.assign(k, { T: arasi(d, AYAR.robot.T), vurus: [], faz: "kapi", karar: null, kararT: 0 });
  d.gorulen++; d.once = ad; d.saat = 2; d.aday = ""; o.push({ tur: "surpriz_basladi", ad, kaset: k.kaset });
}

// Müşterinin gözü: bakar, gözü ağırlaşır, kırpar ya da başka yere döner
function gozIlerle(d, k, dt) {
  const A = AYAR.hapsirik; k.gozPay = Math.max(0, k.gozPay - dt); if ((k.gozKalan -= dt) > 0) return;
  if (k.goz === "bakiyor") { k.goz = "uyari"; k.gozKalan = A.uyari; } else if (k.goz === "uyari") { k.goz = k.gozNo++ % 2 ? "kirpti" : "baska"; k.gozKalan = arasi(d, A.kacar); } else { k.goz = "bakiyor"; k.gozKalan = arasi(d, A.bakar); k.gozPay = A.pay; }
}
function hapsir(d, o, musteriVar = true) {
  const k = d.k, gordu = musteriVar && goruldu(k), A = AYAR.hapsirik;
  if (gordu) o.push({ tur: "hapsu", banknot: A.not, sabir: A.sabir }); else o.push({ tur: "surpriz_sessiz" }); return kapat(d, o, !gordu, k.sube);
}
function hukum(d, o) { const k = d.k; k.faz = "karar"; k.karar = duzenli(k.vurus, k.T); k.kararT = 0; o.push({ tur: "surpriz_karar", iyi: k.karar }); }

// Verilen gün bu gişede ne olacak? Kopyaya sorulur, durum değişmez. Olay yoksa boş döner
export function yarinki(d, gun) { const y = { ...d }; if (gun !== d.gun) yeniGun(y, gun); else if (d.k) return d.k.ad; return y.saat > 1 ? "" : siradaki(y); }

// ortam: { gun, subeGun, sube, asama, musteriVar, ogretici, gunKalan, gunBoy } + isteğe bağlı { tutar: ekranda yazan sayı ya da boş, kasa: [kasetlerdeki adetler] }
export function surprizIlerle(d, dt, or) {
  const o = []; dt = N(dt) ? Math.max(0, Math.min(.25, dt)) : 0;
  if (N(or.odul)) d.odul = or.odul; // bölgeye göre bahşiş
  if (or.gun !== d.gun) { if (d.k) kapat(d, o, false, 0, { yarida: true }); yeniGun(d, or.gun); }
  const k = d.k;
  if (!k) {
    if (d.saat > 1) return o; const gecen = 1 - or.gunKalan / (or.gunBoy || 1); if (gecen < d.saat) return o; d.aday ||= siradaki(d);
    const uygun = or.musteriVar && !or.ogretici && or.asama === "hazir" && or.gunKalan >= AYAR.sure[d.aday] + AYAR.pay && !(d.aday === "karanlik" && "tutar" in or && !or.tutar);
    d.bekle = uygun ? d.bekle + dt : 0; if (d.bekle >= AYAR.bekle) basla(d, or, o); return o;
  }
  k.t += dt; if (or.ogretici || or.gunKalan <= .8) return kapat(d, o, false, 0, { yarida: true });
  if (k.ad === "karanlik") {
    const y = or.tutar ? String(or.tutar) : ""; if (y !== k.yazi) { k.yazi = y; k.yaziT = 0; } else k.yaziT += dt;
    if (or.asama === "gidis" && k.asama !== "gidis") k.is++; k.asama = or.asama; if (k.t >= k.sure) kapat(d, o, k.is > 0, k.sube, { is: k.is });
  } else if (k.ad === "sikisma") {
    if (k.t - k.son > AYAR.sikisma.soluk) k.guc = Math.max(0, k.guc - AYAR.sikisma.sizma * dt); if (k.t >= AYAR.sure.sikisma) kapat(d, o, false, k.sube, { kaset: k.kaset });
  } else if (k.ad === "hapsirik") {
    const A = AYAR.hapsirik; if (k.basili) k.basT += dt; if (or.musteriVar) gozIlerle(d, k, dt); else Object.assign(k, { goz: "baska", gozKalan: .3 });
    if ((k.guc += dt / (k.basili ? A.tut : A.gidik)) >= 1 || k.t >= AYAR.sure.hapsirik) { k.guc = 1; o.push({ tur: "hapsu", banknot: A.not, sabir: or.musteriVar ? A.sabir : 0 }); kapat(d, o, false, k.sube); }
  } else if (k.ad === "cekisme") {
    const A = AYAR.cekisme, asil = k.faz === "asil"; if ((k.fazKalan -= dt) <= 0) { k.faz = asil ? "soluk" : "asil"; k.fazKalan = arasi(d, A[k.faz]); if (!asil) o.push({ tur: "surpriz_asil" }); } k.haber = k.faz === "soluk" && k.fazKalan < A.haber;
    if (k.basili) { k.gerilim += A.ger[asil ? 1 : 0] * dt; if (!asil) k.yer += A.cek * dt; } else { k.gerilim -= A.bosal * dt; if (asil) k.yer -= A.kac * dt; } k.gerilim = Math.max(0, Math.min(1, k.gerilim)); k.yer = Math.max(0, Math.min(1, k.yer));
    if (k.gerilim >= 1) kapat(d, o, false, k.sube, { uctu: true }); else if (k.yer >= 1 || k.yer <= 0 || k.t >= AYAR.sure.cekisme) kapat(d, o, k.yer >= 1, k.sube);
  } else {
    const A = AYAR.robot; if (k.faz === "kapi") { if (k.t >= A.kapi) k.faz = "vur"; }
    else if (k.faz === "vur") { if (k.t - A.kapi > A.vur || k.vurus.length && k.t - k.vurus.at(-1) > A.ara) hukum(d, o); }
    else if ((k.kararT += dt) >= A.karar) kapat(d, o, k.karar, k.sube);
  }
  return o;
}

// girdi: { tur: "vur" } | { tur: "ov" } (kaset) · { tur: "bas" } | { tur: "birak" } (burun, kart çekişmesi) · { tur: "bip" } (makine testi)
export function surprizGirdi(d, girdi) {
  const o = [], k = d.k, g = girdi?.tur; if (!k) return o;
  if (k.ad === "sikisma" && (g === "vur" || g === "ov")) {
    if (k.vurus && k.t - k.son < AYAR.sikisma.ara) return o; k.son = k.t; k.vurus++; k.guc += AYAR.sikisma.vurus; o.push({ tur: "surpriz_vurus", ne: g, n: k.vurus });
    if (k.guc >= 1) { k.guc = 1; kapat(d, o, true, k.sube, { kaset: k.kaset }); }
  } else if (k.ad === "hapsirik") {
    if (g === "bas" && !k.basili) { k.basili = true; k.basT = 0; k.guc = Math.min(k.guc, AYAR.hapsirik.basta); o.push({ tur: "surpriz_bas" }); }
    else if (g === "birak" && k.basili) { k.basili = false; if (k.basT >= AYAR.hapsirik.dokunus) hapsir(d, o); } // yanlışlıkla değip çekmek sayılmaz
  } else if (k.ad === "cekisme" && (g === "bas" || g === "birak")) {
    if (k.basili === (g === "bas")) return o; k.basili = g === "bas"; if (k.basili) o.push({ tur: "surpriz_cek" });
  } else if (k.ad === "robot" && g === "bip" && k.faz === "vur") {
    if (k.vurus.length && k.t - k.vurus.at(-1) < .07) return o; k.vurus.push(k.t); o.push({ tur: "surpriz_bip", n: k.vurus.length }); if (k.vurus.length === 4) hukum(d, o);
  }
  return o;
}
