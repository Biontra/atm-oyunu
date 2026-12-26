// Oyunun bütün kuralları. Çizim, ses ve ekran bilmez; tarayıcı da hesap betiği de bunu kullanır.
// Her işlev olan biteni [{ tur, ... }] listesi olarak döndürür, sahne buna göre canlandırır.
// Gün döngüsü (s.evre): "sabah" genelge okunur, "gun" oynanır, "aksam" hesap görülür. Yalnız "gun" içinde zaman akar.
import * as BY from "./banka-boy.js"; import { gunNotlari, gunPuani } from "./notlar.js"; import * as Y from "./yasam.js"; import * as I from "./icat-kural.js"; import * as F from "./fis.js"; import * as OL from "./olay.js"; import * as DN from "./deneme-kural.js"; import * as KD from "./kedi-kural.js"; import * as SP from "./surpriz-kural.js"; import * as KR from "./karne.js"; import * as SZ from "./siparis.js";
import { YENI, dogrula as anlatiDogrula } from "./anlati.js";
import { EN_ZOR, sonrakiSeviye } from "./oyun-kural.js";
import { rastgele, sec } from "./rastgele.js"; import { havaSec } from "./pencere-kural.js";
import * as B from "./bolge-is.js"; import { dogrula as bankaDogrula, gunBitti, saatlik } from "./banka.js"; import { BANKA } from "./hikaye-veri.js";

// Günün havası: aynı kayıtta hep aynıdır. sonra: kaç gün sonrası (1 yarın)
export const hava = (s, sonra = 0) => havaSec(s.havaTohum, s.gun + sonra, s.sube);
const topla = (E, el) => el.reduce((t, i) => t + E.banknotlar[i], 0);
const kasayaKoy = s => { s.el.forEach(i => s.kasa[i]++); s.el = []; };
const bosHesap = () => ({ neden: [], giden: [], prim: 0, odul: 0, bahsis: 0, mesai: 0, ekip: 0, sube: 0, temiz: 0, cep: 0, reklam: 0, icat: 0, banka: 0, kesinti: 0, fazla: 0, denetim: 0, dolum: 0, kira: 0, kurye: 0, otoKira: 0, ihtar: 0, hile: 0, islem: 0, kacan: 0, sahte: 0, calinan: 0, net: 0 });

// Bölge büyüdükçe işin parası da büyür: prim, ödül, bahşiş, mesai, çalışanın payı, ceza ve hilenin tavanı hep aynı kata çıkar, oranları bozulmaz
export const bolgeKati = (E, s) => E.subeler[s.sube].kat ?? 1;
export const gizliOdul = (E, s) => E.yatirma.gizli_odulu * bolgeKati(E, s), panoPayi = (E, s) => Math.round(E.reklam.pano * bolgeKati(E, s)); // dükkândaki etikette de bu yazar
const kuralCezasi = (E, s) => E.kural_cezasi * bolgeKati(E, s), cezaTavani = (E, s) => E.ihtar_tavani * bolgeKati(E, s); // tavan: tek hata bütün günü silmesin

// Şubenin tabanı ile takılı kartların etkisi
export function deger(E, s, ad) {
  let d = E.subeler[s.sube].taban[ad] ?? E[ad] ?? E.ekip[ad];
  for (const k in E.kartlar) if (s.takili[k]) d *= E.kartlar[k].etki?.[ad] ?? 1;
  if (ad === "yurume_sn") d = Math.max(E.yurume_en_az_sn, d * E.kisisel.hiz_yurume ** ozellik(E, s).hiz) * Y.yavaslik(E, s);
  if (ad === "musteri_araligi_sn" && s.takili.ekip) d *= E.ekip.musteri_carpani; // ikinci gişe açılır
  if (ad === "islem_sn") d *= DN.hizCarpani(s); // müşteri gibi denenen yardımcı hızlanır
  if (ad === "seri_bahsisi") d *= bolgeKati(E, s) * (1 + E.kisisel.karizma_bahsis * ozellik(E, s).karizma);
  return ad === "kaset_adedi" || ad === "seri_adedi" ? Math.round(d) : ad === "limit" ? Math.floor(d / 10) * 10 : d;
}
// Yürüme zaten kısa: roket, boru, eşofman, koşu ve paten asıl faydasını primde gösterir (müşteri beklemeyince fazlasını bırakır)
export const hizPrimi = (E, s) => E.hiz_primi * (1 - Object.keys(E.kartlar).reduce((d, k) => d * (s.takili[k] ? E.kartlar[k].etki?.yurume_sn ?? 1 : 1), E.kisisel.hiz_yurume ** ozellik(E, s).hiz));
// Üstündeki eşyalardan gelen altı özellik
export const OZELLIK = ["hiz", "zeka", "guc", "karizma", "sans", "dikkat"];
export const ozellik = (E, s) => Object.fromEntries(OZELLIK.map(o => [o, Object.values(s.giyili).reduce((t, k) => t + (E.kisisel.esyalar[k][o] ?? 0), 0)]));
const cezaPayi = (E, s) => E.kisisel.zeka_risk ** ozellik(E, s).zeka; // zekâ cezadan da yırttırır
export const eldeki = (E, s) => topla(E, s.el);
// Müşteriye verilecek Lopa: turistte günün kuruyla, borç ödeyende para üstü
export const istenen = (E, s, m) => m.kumbara ? B.kumbaraTutar(m.kumbara) : m.doviz === undefined ? m.tutar : m.miktar * s.kur[m.doviz];
export const kabulEdilen = (E, m) => topla(E, m.deste.filter(x => !x.ayrildi).map(x => x.i));
export const borcVerilen = (E, m) => topla(E, m.borc.verilen);
export const biliniyor = (s, m) => m.doviz === undefined && !m.borc && !m.kumbara || !!s.takili.cevirici; // tutar ekranda yazıyor mu
export const ipucuSoyler = (s, m) => !biliniyor(s, m) && (!!m.ogretici || m.doviz !== undefined && s.islemDoviz === undefined); // yazmıyor ama ilk turistte ve ilk borçta hesabı ipucu söylüyor
export const verTam = (E, s) => { const m = s.kuyruk[0]; return m?.tur === "cek" && s.el.length > 0 && eldeki(E, s) === istenen(E, s, m) && (biliniyor(s, m) || ipucuSoyler(s, m)); }; // tutar biliniyor ve elindeki tam: VER yeşil
export const ayrilmali = (s, x) => x.sahte !== undefined || x.i === s.genelge.yasak; // yatırılan bu banknot geri çevrilmeli mi

export const sorun = m => m.evrak?.satirlar.find(x => x.sorun); // şifre, IBAN ya da bakiye tutmuyorsa o satır
// Çalıştığın yer dışındaki ATM'lerin günlük geliri
export const digerGelir = (E, s) => E.subeler.reduce((t, S, i) => t + S.atmler.slice(0, s.atm[i]).reduce((a, x, j) => a + (i === s.sube ? !j || Y.kapali(s, i, j) ? 0 : x.gelir : x.gelir - x.kira), 0), 0);

function gelir(s, tur, x) { s.para += x; s.hesap[tur] += x; }
function gider(s, tur, x) { const o = Math.min(x, s.para); s.para -= o; s.hesap[tur] += o; return o; }
// Ceza ilk gün ilk ATM'nin parasına dokunmaz: eğitim "akşam ikinci ATM'yi kurarsın" diyor, acemi de kurabilsin
const kes = (E, s, x) => gider(s, "kesinti", s.gun > 1 ? x : Math.min(x, Math.max(0, s.para - E.subeler[0].atmler[1].fiyat)));
function ihtar(E, s, o, neden, x, ek) { if (s.hesap.neden.length < 6) s.hesap.neden.push(neden); const n = ++s.hesap.ihtar, kesinti = n <= E.ihtar_bedava ? 0 : kes(E, s, Math.min(x, cezaTavani(E, s)) * cezaPayi(E, s)); o.push({ tur: "ihtar", neden, n, kesinti, ...ek }); }

export function yeniOyun(E, tohum = 1) {
  return { tohum, havaTohum: tohum, para: 0, altin: 0, sahip: {}, dolap: {}, giyili: {}, sube: 0, acikBolge: 0, yerler: {}, atm: E.subeler.map((_, i) => i ? 0 : 1), isler: [], isGoster: null, canta: 0, yol: null, reklamGun: 0, gun: 1, subeGun: 1, evre: "gun", gunKalan: E.ilk_gun_sn, gunBoy: E.ilk_gun_sn, sonMusteri: false, genelge: {}, turler: [E.sahte_sirasi[0]], hesap: bosHesap(), rekor: 0, mudur: false, eskiMudur: false, boru: 0, cevrimSaat: 0,
    takili: {}, basamak: 0, kasa: E.banknotlar.map(() => E.kaset_adedi), el: [], kuyruk: [], gelecek: 0, gelen: 0, turist: 0, cocuk: 0, asama: "hazir", kalan: 0, ikmal: 0, stajyer: null, oto: false, makine: null, makineBekle: 0,
    jeton: 0, cift: 0, rekorlar: {}, seviyeler: {}, yolSeviye: 0, icat: I.yeni(), karne: KR.yeni(), fis: F.yeni(), olay: OL.yeni(), kedi: null, surpriz: SP.yeniSurpriz(tohum), ruya: "", ruyaGun: 0, ...DN.yeni(E), ...SZ.yeni(), ...Y.yeni(E), ...structuredClone(YENI), bolgeIsi: {}, borclular: [], gordu: [], maas: 0, kur: E.doviz.paralar.map(p => p.kurlar[2]), sure: 0, islem: 0, kacan: 0, enPuan: 0, seri: 0, enUzunSeri: 0, hileAcik: false, cepBekler: false, hileGun: 0, cep: 0, zula: [], suphe: 0, temizSeri: 0, yolHile: null };
}

// ---- Müşteriler
// Gizli sahte: gözle anlaşılmaz, yalnız aleti (büyüteç, mor ışık) olana gelir
export const gizliMi = (E, k) => k !== undefined && Object.values(E.kartlar).some(x => x.sahte === k);
const aletSahteleri = (E, takili) => Object.keys(E.kartlar).filter(k => E.kartlar[k].sahte !== undefined && takili[k]).map(k => E.kartlar[k].sahte);
function desteYap(E, s, ilk) {
  const [az, cok] = E.subeler[s.sube].deste, n = ilk ? 3 : az + Math.floor(rastgele(s) * (cok - az + 1)), z = rastgele(s), yeni = s.genelge.yeniTur;
  const d = Array.from({ length: n }, () => ({ i: Math.floor(rastgele(s) * E.banknotlar.length) })), adet = ilk || yeni !== undefined && !s.yeniGosterildi ? 1 : z < .3 ? 0 : z < .75 || n < 3 ? 1 : 2;
  for (let k = 0; k < adet; k++) sec(s, d.filter(x => x.sahte === undefined)).sahte = ilk ? s.turler[0] : yeni !== undefined && !s.yeniGosterildi ? yeni : sec(s, s.turler);
  const buyuk = E.banknotlar.map((x, i) => i).filter(i => E.banknotlar[i] >= E.yatirma.gizli_en_az && i !== s.genelge.yasak); for (const x of d) if (gizliMi(E, x.sahte) && !buyuk.includes(x.i)) x.i = sec(s, buyuk);
  s.yeniGosterildi = true;
  const gercek = d.find(x => x.sahte === undefined); if (gercek && !d.some(x => !ayrilmali(s, x))) gercek.i = (gercek.i + 1) % E.banknotlar.length; // hepsi yasak olmasın
  return d;
}
function halSec(E, s) { if (!s.hileAcik) return ""; let z = rastgele(s); for (const [h, p] of Object.entries(E.hile.siklik)) if ((z -= p) < 0) return h; return ""; }
// ---- Evrak: bankadaki kayıt ile müşterinin yazdığı yan yana durur, tutmayan satırı oyuncu bulur
const KISI = [["Ayşe Kaya", "Ayşe Kara"], ["Mert Demir", "Mert Demirci"], ["Elif Aydın", "Elif Aydan"], ["Can Yıldız", "Cem Yıldız"], ["Zeynep Koç", "Zeynep Koca"], ["Ali Şahin", "Ali Şahan"]];
const rakam = (s, n) => Array.from({ length: n }, () => Math.floor(rastgele(s) * 10)).join("");
function boz(s, x) { const y = [...x], yer = y.map((c, j) => j).filter(j => /\d/.test(y[j])), a = yer[Math.floor(rastgele(s) * (yer.length - 1))], b = yer[yer.indexOf(a) + 1]; if (y[a] !== y[b] && b === a + 1) [y[a], y[b]] = [y[b], y[a]]; else y[a] = String((+y[a] + 1 + Math.floor(rastgele(s) * 8)) % 10); return y.join(""); } // iki rakam yer değiştirir ya da biri değişir
const satir = (ad, kayit, girilen, bozuk) => ({ ad, kayit, girilen, ...(bozuk && { sorun: true }) });
function evrakYap(E, s, is, tutar, kusurlu = rastgele(s) < E.isler.kusur_olasiligi, ilk = false) {
  const bakiyeSatiri = bozuk => satir("Bakiye", String(bozuk ? Math.max(10, 10 * Math.floor(tutar / 10 * (.3 + .6 * rastgele(s)))) : tutar + 10 * Math.floor(rastgele(s) * 40)), `${tutar} ${{ kart: "istiyor", kontor: "yüklüyor" }[is] ?? "yolluyor"}`, bozuk);
  const no = rakam(s, 4), hangi = kusurlu ? ilk ? 0 : Math.floor(rastgele(s) * { kart: 2, bakiye: 1, sifre: 2, havale: 3, kontor: 2 }[is]) : -1, kendi = (ad, x, k) => satir(ad, x, hangi === k ? boz(s, x) : x, hangi === k);
  if (is === "kart") return { is, satirlar: [kendi("Şifre", no, 0), bakiyeSatiri(hangi === 1)] };
  if (is === "kontor") return { is, satirlar: [kendi("Telefon", `5${rakam(s, 2)} ${rakam(s, 4)}`, 0), bakiyeSatiri(hangi === 1)] };
  if (is === "bakiye") return { is, satirlar: [kendi("Şifre", no, 0)] };
  if (is === "sifre") return { is, satirlar: [kendi("Eski şifre", no, 0), kendi("Yeni şifre", rakam(s, 4), 1)] };
  const [ad, benzer] = sec(s, KISI); return { is, satirlar: [kendi("IBAN", `LP${rakam(s, 2)} ${rakam(s, 4)}`, 0), satir("Alıcı", ad, hangi === 1 ? benzer : ad, hangi === 1), bakiyeSatiri(hangi === 2)] };
}
const BORC = ["Elektrik faturası", "Su faturası", "Kart borcu", "Telefon faturası", "Kredi borcu"], VERILEN = [[2], [1], [1, 2], [0], [0, 2], [0, 1], [0, 0]];
function borcYap(E, s, enCok, ilk) {
  const v = VERILEN.map(x => [x, topla(E, x)]).filter(x => ilk ? x[1] === 50 : x[1] <= enCok + 100), [verilen, toplam] = sec(s, v), enAz = Math.max(1, s.genelge.enAz ?? 0), ustu = ilk ? 20 : 10 * (enAz + Math.floor(rastgele(s) * Math.max(1, Math.min(19, toplam / 10 - 1) - enAz)));
  return ustu < toplam ? { tutar: ustu, borc: { ad: sec(s, BORC), tutar: toplam - ustu, verilen: [...verilen] } } : null;
}
function musteriGelsin(E, s) {
  const no = s.gelen++, sabit = E.ilk_tutarlar[no], enCok = deger(E, s, "limit"), ilkYatiran = no === E.yatirma.ilk_musteri, dovizli = !!E.subeler[s.sube].gunler[0].kur, ilkTurist = dovizli && !s.turist, m = { no, tur: "cek", tutar: 0, sabir: E.musteri_sabri_sn, hal: "", onde: 0 };
  const ders = !sabit && !ilkYatiran && !ilkTurist ? s.isGoster : null; if (ders) s.isGoster = null; if (sabit || ilkYatiran || ilkTurist || ders) m.ogretici = true;
  const var_ = { cek: true, yatir: s.kuyruk.filter(x => x.tur === "yatir").length < E.yatirma.kuyrukta_en_fazla, borc: s.isler.includes("borc"), evrak: s.isler.includes("kart"), doviz: dovizli, cocuk: s.gun >= E.cocuk.ilk_gun && s.cocuk > 0 && !s.kuyruk.some(x => x.tur === "cocuk") }, A = E.isler.agirlik;
  const aletDersi = s.genelge.alet !== undefined && !s.yeniGosterildi && !sabit && !ilkTurist && !ders, bi = sabit || ilkYatiran || ilkTurist || ders || aletDersi ? null : B.sira(E, s); const ilkCocuk = !bi && s.gun >= E.cocuk.ilk_gun && !s.cocuk && !sabit && !ilkYatiran && !ilkTurist && !ders && !aletDersi; if (ilkCocuk) m.ogretici = true; let tur = "cek"; if (ilkCocuk) tur = "cocuk"; else if (ilkYatiran || aletDersi) tur = "yatir"; else if (ilkTurist) tur = "doviz"; else if (ders) tur = ders === "kart" ? "cek" : ders === "borc" ? "borc" : "evrak"; else if (!sabit) { let z = rastgele(s) * Object.keys(A).reduce((t, k) => t + (var_[k] ? A[k] : 0), 0); for (const k in A) if (var_[k] && (z -= A[k]) < 0) { tur = k; break; } }
  const cekTutari = () => { const az = Math.max(2, s.genelge.enAz ?? 0); return sabit ?? 10 * (az + Math.floor(rastgele(s) * (enCok / 10 - az + 1))); }, b = tur === "borc" && borcYap(E, s, enCok, !!ders);
  if (!m.ogretici && !aletDersi && !s.kuyruk.some(x => x.is) && F.sirada(E, s)) Object.assign(m, F.uret(E, s)); else if (bi) Object.assign(m, B.uret(E, s, B.isi(E, s), bi === "ders"));
  else if (!m.ogretici && !aletDersi && !s.kuyruk.some(x => x.kim) && SZ.sirada(E, s, [s.genelge.yasak, SP.sikisan(s.surpriz)])) Object.assign(m, SZ.uret(s));
  else if (tur === "yatir") { m.tur = "yatir"; m.deste = desteYap(E, s, ilkYatiran); if (aletDersi) m.ogretici = true; else if (!ilkYatiran) m.hal = halSec(E, s); }
  else if (tur === "evrak") { m.tur = "evrak"; const is = ders ?? sec(s, ["bakiye", ...s.isler.filter(x => ["havale", "sifre", "kontor"].includes(x))]); if (is === "havale") m.tutar = 10 * (5 + Math.floor(rastgele(s) * (E.isler.havale_en_cok / 10 - 4))); if (is === "kontor") m.tutar = 20 * (1 + Math.floor(rastgele(s) * 5)); m.evrak = evrakYap(E, s, is, m.tutar, ders ? true : undefined, !!ders); }
  else if (tur === "doviz") { s.turist++; m.doviz = ilkTurist ? 0 : Math.floor(rastgele(s) * E.doviz.paralar.length); const p = E.doviz.paralar[m.doviz]; m.miktar = ilkTurist ? 2 * p.adim : (() => { const adimda = p.adim * s.kur[m.doviz], az = Math.max(1, Math.ceil(10 * (s.genelge.enAz ?? 0) / adimda)); return p.adim * (az + Math.floor(rastgele(s) * Math.max(1, Math.floor(enCok / adimda) - az + 1))); })(); }
  else if (tur === "cocuk") { s.cocuk++; Object.assign(m, { tur: "cocuk", harclik: E.banknotlar.length - 1 - Math.floor(rastgele(s) * 2), tip: Math.floor(rastgele(s) * E.cocuk.tip), sabir: E.cocuk.sabir_sn }); }
  else if (b) Object.assign(m, b);
  else { m.tutar = cekTutari(); if (!sabit && !ders) m.hal = halSec(E, s); if (s.isler.includes("kart")) m.evrak = evrakYap(E, s, "kart", m.tutar, ders ? true : undefined, !!ders); }
  s.kuyruk.push(m); return { tur: "geldi", no };
}
function mufettisCagir(E, s, o) { if (s.suphe < E.hile.lamba || s.kuyruk.some(m => m.tur === "mufettis")) return; const no = s.gelen++; s.kuyruk.splice(Math.min(1, s.kuyruk.length), 0, { no, tur: "mufettis", tutar: 0, sabir: E.musteri_sabri_sn, sayim: E.hile.denetim_sn, onde: 0 }); o.push({ tur: "mufettis", no }); }
function lambaYak(E, s, o) { s.suphe = Math.min(E.hile.lamba, s.suphe + 1); o.push({ tur: "lamba", n: s.suphe }); mufettisCagir(E, s, o); }

// ---- Para yuvaya ulaştı
const otoIsi = (s, m) => !m.is && !m.ogretici && (!!m.otoda || otoAcik(s) && !m.benim); // sen dokunmadan makineler yaptı: payı az, bahşiş serisi ilerlemez
const isKati = (E, s, m) => (s.maas > 0 ? E.maas_gunu.prim_carpani : 1) * (m.doviz === undefined ? 1 : E.doviz.prim_carpani) * (otoIsi(s, m) ? E.oto.prim_payi : 1 + hizPrimi(E, s));
const kat = (E, s, m) => bolgeKati(E, s) * isKati(E, s, m); // bölgenin kendi işinde bolgeKati yok: o işin parası ekonomi.json'da o bölgeye göre yazılı
function yatirmaBitir(E, s, m, o) {
  const kacan = m.deste.filter(x => ayrilmali(s, x) && !x.ayrildi), haksiz = m.deste.filter(x => !ayrilmali(s, x) && x.ayrildi), sahteler = m.deste.filter(x => x.sahte !== undefined && x.ayrildi), giren = m.deste.filter(x => !ayrilmali(s, x) && !x.ayrildi).map(x => x.i);
  const odullu = sahteler.filter(x => !x.zulaya && !x.goruldu); if (m.deste.some(x => x.zulaya)) { s.hesap.hile++; const z = sahteler.filter(x => x.zulaya).slice(0, E.hile.zula_en_fazla - s.zula.length); if (z.length) { s.zula.push(...z.map(x => ({ i: x.i, k: x.sahte }))); o.push({ tur: "zula", n: s.zula.length }); } }
  const sonuc = haksiz.length ? "haksiz" : kacan.length ? "sahte" : "tam", prim = haksiz.length || kacan.length ? 0 : topla(E, giren) * E.yatirma.prim_orani * kat(E, s, m), odul = haksiz.length ? 0 : odullu.reduce((t, x) => t + (gizliMi(E, x.sahte) ? E.yatirma.gizli_odulu : E.yatirma.yakalama_odulu), 0) * bolgeKati(E, s) * (otoIsi(s, m) ? E.oto.prim_payi : 1);
  s.hesap.sahte += haksiz.length ? 0 : odullu.length; gelir(s, "prim", prim); gelir(s, "odul", odul); const once = s.hesap.kesinti, tavan = deger(E, s, "kaset_adedi"); giren.forEach(i => s.kasa[i] = Math.max(s.kasa[i], Math.min(tavan, s.kasa[i] + 1)));
  const x = haksiz[0] ?? kacan[0]; if (x) ihtar(E, s, o, haksiz.length ? "gercek" : x.sahte !== undefined ? "sahte" : "yasak", haksiz.length ? kuralCezasi(E, s) : topla(E, kacan.map(y => y.i)), { i: x.i, ...(x.sahte !== undefined && { k: x.sahte }), ...(x.zulaya && { zulaya: true }) });
  return { sonuc, prim: prim + odul, kesinti: s.hesap.kesinti - once, yatir: true, yakalanan: odullu.length, ...(m.goruldu || m.deste.some(x => x.zulaya) ? { zulali: true } : {}) };
}
// İşin primi: çarpanlar hariç. Çalışanın payı da buradan hesaplanır
const enAzBir = (s, m, x) => otoIsi(s, m) ? x : Math.max(1, x); // kendi yaptığın doğru iş en az 1 Lopa kazandırır
const isPrimi = (E, m, tutar) => m.tur === "evrak" ? m.evrak.is === "havale" ? tutar * E.isler.havale_primi : E.isler[m.evrak.is + "_primi"] : m.borc ? m.borc.tutar * E.isler.borc_primi : tutar * E.prim_orani;
// Kartı ya da evrakı geri verdin: gerçekten sorunluysa doğru iş, değilse haksızlık
function retBitir(E, s, m, o) {
  if (sorun(m) && !m.evrak.satirlar[m.isaret].sorun) { o.push({ tur: "yanlisSatir", satir: sorun(m) }); return { sonuc: "yanlisSatir", ret: true, prim: 0, kesinti: 0 }; }
  if (sorun(m)) { const odul = E.isler.ret_odulu * bolgeKati(E, s) * (otoIsi(s, m) ? E.oto.prim_payi : 1); gelir(s, "odul", odul); return { sonuc: "tam", ret: true, prim: odul, kesinti: 0 }; }
  const once = s.hesap.kesinti; ihtar(E, s, o, "haksizRet", kuralCezasi(E, s), { satir: m.evrak.satirlar[m.isaret] }); return { sonuc: "haksiz", ret: true, prim: 0, kesinti: s.hesap.kesinti - once };
}
function sorunluGecti(E, s, m, o, ek) { s.el = []; const once = s.hesap.kesinti; ihtar(E, s, o, "evrak", kuralCezasi(E, s), { satir: sorun(m) }); return { sonuc: "kural", prim: 0, kesinti: s.hesap.kesinti - once, ...ek }; }
function evrakBitir(E, s, m, o) { if (sorun(m)) return sorunluGecti(E, s, m, o); const prim = enAzBir(s, m, isPrimi(E, m, m.tutar) * kat(E, s, m)); gelir(s, "prim", prim); return { sonuc: "tam", prim, kesinti: 0, evrak: m.evrak.is }; }
function cekmeBitir(E, s, m, o) {
  if (sorun(m)) return sorunluGecti(E, s, m, o, { tutar: m.tutar });
  const tutar = istenen(E, s, m), verilen = topla(E, s.el), h = s.yolHile, G = s.genelge, el = s.el; let prim = enAzBir(s, m, isPrimi(E, m, tutar) * kat(E, s, m)), sonuc = "tam", kesinti = 0; s.el = []; if (m.borc) { const tavan = deger(E, s, "kaset_adedi"); m.borc.verilen.forEach(i => s.kasa[i] = Math.max(s.kasa[i], Math.min(tavan, s.kasa[i] + 1))); }
  const kuralda = () => { if (!el.includes(G.yasak) && el.length >= (G.enAz ?? 0)) return 0; const once = s.hesap.kesinti; ihtar(E, s, o, el.includes(G.yasak) ? "yasak" : "enAz", kuralCezasi(E, s), el.includes(G.yasak) ? { i: G.yasak } : {}); sonuc = "kural"; return s.hesap.kesinti - once; };
  if (h) {
    s.hesap.hile++; if (rastgele(s) < hileRiski(E, s, { tur: h.tur, tutar: h.fark }, m)) { o.push({ tur: "yakalandi", neden: h.tur === "cebe" ? "eksik" : "sahte", no: m.no }); lambaYak(E, s, o); return { sonuc: "yakalandi", prim: 0, kesinti: 0, tutar, verilen }; }
    const x = hileKazanci(E, s, { tutar: h.fark }); s.cep += x; o.push({ tur: "cebe", tutar: x, hile: h.tur }); if (x >= E.hile.buyuk_vurgun * bolgeKati(E, s) + zekaPayi(E, s)) lambaYak(E, s, o);
    gelir(s, "prim", prim); return { kesinti: kuralda(), sonuc: "hile", prim, tutar, verilen };
  }
  gelir(s, "prim", prim);
  if (verilen > tutar) { sonuc = "fazla"; kesinti = kes(E, s, Math.min(verilen - tutar, cezaTavani(E, s))); s.hesap.fazla = (s.hesap.fazla ?? 0) + kesinti; }
  else kesinti = kuralda();
  return { sonuc, prim, kesinti, tutar, verilen };
}
// Çocuk müşteri değildir: ne para verilir ne harçlığı alınır, eve gönderilir
function cocukBitir(E, s, m, o) {
  if (m.karar === "gonder") { const odul = E.cocuk.odul * bolgeKati(E, s); gelir(s, "odul", odul); return { sonuc: "tam", prim: odul, kesinti: 0, cocuk: "gonder" }; }
  const verilen = topla(E, s.el), once = s.hesap.kesinti; s.el = []; ihtar(E, s, o, m.karar === "al" ? "cocukAldi" : "cocukVerdi", m.karar === "al" ? kuralCezasi(E, s) : verilen); return { sonuc: "kural", prim: 0, kesinti: s.hesap.kesinti - once, cocuk: m.karar ?? "ver" };
}
function islemiBitir(E, s, o) {
  const m = s.kuyruk[0];
  if (m.tur === "cek" && m.isaret === undefined && !s.yolHile && topla(E, s.el) < istenen(E, s, m)) { s.seri = 0; m.sabir -= E.eksik_sabir_cezasi_sn; o.push({ tur: "itti", no: m.no }); return; } // para elinde kalır, eklersin
  const el = [...s.el]; s.kuyruk.shift(); const r = m.is ? B.bitir(E, s, m, o, { gelir, gider, ihtar, lambaYak, kat: isKati, ceza: kuralCezasi(E, s), tavan: cezaTavani(E, s) }) : m.tur === "cocuk" ? cocukBitir(E, s, m, o) : m.isaret !== undefined ? retBitir(E, s, m, o) : m.tur === "yatir" ? yatirmaBitir(E, s, m, o) : m.tur === "evrak" ? evrakBitir(E, s, m, o) : cekmeBitir(E, s, m, o); if (s.takili.pano) gelir(s, "reklam", panoPayi(E, s)); if (s.cift > 0 && r.prim > 0 && !r.cocuk && r.sonuc === "tam") { gelir(s, "prim", r.prim); r.prim *= 2; r.cift = true; s.cift--; } s.yolHile = null; s.islem++; s.hesap.islem++; if (m.kim) { const x = SZ.bitir(E, s, m, el, r.sonuc === "tam"); if (x.bahsis) gelir(s, "bahsis", x.bahsis); o.push(x); }
  let bahsis = 0; if (r.sonuc === "tam" && otoIsi(s, m)) r.oto = true; else if (r.sonuc === "tam") { s.seri++; s.enUzunSeri = Math.max(s.enUzunSeri, s.seri); if (s.seri % deger(E, s, "seri_adedi") === 0) gelir(s, "bahsis", bahsis = deger(E, s, "seri_bahsisi")); } else if (!["hile", "insanca", "veresiye"].includes(r.sonuc)) s.seri = 0;
  const sans = ozellik(E, s).sans; if (sans && r.sonuc === "tam" && !r.ret && rastgele(s) < sans * E.kisisel.sans_olasilik) { const tutar = E.kisisel.sans_tutar * bolgeKati(E, s); gelir(s, "bahsis", tutar); o.push({ tur: "sans", tutar }); }
  o.push({ tur: "islem", no: m.no, bahsis, ...(m.doviz !== undefined && { doviz: true }), ...r });
}

// Tutarı eldeki banknotlarla tam kurar (büyükten küçüğe), kurulamıyorsa null
export function denklestir(E, kasa, kalan, az = 0, i = 0) {
  if (kalan === 0) return az <= 0 ? [] : null; if (i >= E.banknotlar.length) return null;
  for (let n = Math.min(kasa[i], Math.floor(kalan / E.banknotlar[i])); n >= 0; n--) { const r = denklestir(E, kasa, kalan - n * E.banknotlar[i], az - n, i + 1); if (r) return [...Array(n).fill(i), ...r]; }
  return null;
}
const yasaksiz = (s, kasa) => kasa.map((n, i) => i === s.genelge.yasak || i === SP.sikisan(s.surpriz) ? 0 : n); // yasak ve sıkışmış kasetten para alınmaz

// ---- OTO düğmesi: kapalıyken öndeki müşteri senindir, açıkken çalışan ve makineler onu da alır
export const otoVar = s => !!(s.takili.ekip || s.takili.dedektor || s.takili.okuyucu);
export const otoAcik = s => !!s.oto && otoVar(s);
export function otoBas(E, s) {
  if (!otoVar(s)) return []; s.oto = !s.oto; const m = s.kuyruk[0], o = [{ tur: "oto", acik: s.oto }]; // yapamayacağı işte sayman bozulmaz
  if (s.oto && s.asama !== "gidis" && !s.makine && otoYapar(E, s, m)) { delete m.elle; delete m.isaret; m.benim = m.otoda = false; m.onde = Math.min(m.onde, E.oto.devral_sn); if (m.tur === "cek") { o.push(...s.el.map(i => ({ tur: "geri", i }))); kasayaKoy(s); } } return o;
}
const basladi = m => !!m.deste?.some(x => x.ayrildi || x.bakti); // yarım desteyi çalışan devralmaz, dedektör kaldığı yerden sürdürür
const yakacak = (E, s) => hileDurum(E, s)?.tur === "yak"; // müfettiş sırada, cep dolu: OTO bekler ki cebi boşaltabilesin
const bilir = (s, m) => { const t = s.takili, A = otoAcik(s); return !m.is && !m.kim && !!t.ekip && !m.ogretici && !basladi(m) && !!(m.tur === "cocuk" || m.tur === "cek" ? m.borc ? t.evrak : m.doviz === undefined || t.dil : m.tur === "evrak" ? m.evrak.is === "bakiye" || t.evrak || A && t.okuyucu : m.tur === "yatir" && (t.kurs || A && t.dedektor)); };
const makineYapar = (s, m) => { const t = s.takili; return !m.is && !m.kim && !!(m.tur === "yatir" ? t.dedektor : m.ogretici ? false : m.tur === "evrak" ? t.okuyucu : m.tur === "cek" && t.makine && biliniyor(s, m) && (!m.evrak || t.okuyucu)); };
export const otoYapar = (E, s, m) => otoAcik(s) && !!m && (bilir(s, m) || makineYapar(s, m)); // yapamıyorsa ekranda "bu sende" yazar
// Çalışan başka işteyken öndekini makineler yürütür: okur, sayar, düğmeye basar
function makineYurut(E, s, m, o) {
  if (m.benim && !m.otoda || m.ogretici || yakacak(E, s) || m.tur === "yatir" || s.asama !== "hazir" || s.makine || !makineYapar(s, m) || m.onde < E.oto.devral_sn + E.oto.bas_sn || m.evrak && (!m.okundu || m.onde < E.okuyucu.sn + E.oto.bas_sn)) return;
  if (m.isaret !== undefined || m.tur === "evrak" || s.el.length && verTam(E, s)) { m.otoda = true; o.push(...ver(E, s)); } else if (!s.el.length && !s.makineBekle) { const r = makineBas(E, s); if (s.makine) m.otoda = true; o.push(...r.filter(x => x.tur === "makine")); }
}

// ---- Çalışan senin yerine çalışır, kendi çekmecesinden verir
// Çalışanın vereceği banknotlar. Yasak banknotla sıkışan kaset birlikte bazı tutarları kurdurmaz (50 yasak, 10 sıkışık: 130), o zaman null
function calisanPlani(E, s, m) {
  if (sorun(m) || m.tur === "evrak" || m.tur === "cocuk") return []; if (m.tur !== "cek") return m.deste.filter(x => !ayrilmali(s, x)).map(x => x.i);
  const kasa = yasaksiz(s, E.banknotlar.map(() => 40)), tutar = istenen(E, s, m); return denklestir(E, kasa, tutar, s.genelge.enAz) ?? denklestir(E, kasa, tutar);
}
function calisanIsAl(E, s, o) {
  const alir = m => bilir(s, m) && !!calisanPlani(E, s, m); // parasını şu an kuramayacağı müşteri sırada bekler, kaset açılınca alınır
  const arka = s.kuyruk.map((m, j) => j).filter(j => j > 0 && alir(s.kuyruk[j])), on = s.kuyruk[0];
  const onuAl = otoAcik(s) && on && alir(on) && !on.benim && !yakacak(E, s) && !s.el.length && !s.makine && s.asama !== "gidis" && !s.ikmal; if (onuAl && (on.onde < E.oto.devral_sn || s.asama !== "hazir")) return; const j = onuAl ? 0 : arka.find(j => !s.kuyruk[j].hal) ?? arka.at(-1) ?? -1; // başladığın işi elinden almaz
  if (j < 0) return; const [m] = s.kuyruk.splice(j, 1), T = deger(E, s, "islem_sn"), tutar = m.tur === "cek" ? istenen(E, s, m) : 0;
  const ret = !!sorun(m), plan = calisanPlani(E, s, m);
  const prim = (m.tur === "cocuk" ? E.cocuk.odul : ret ? E.isler.ret_odulu : m.tur !== "yatir" ? isPrimi(E, m, tutar || m.tutar) : topla(E, plan) * E.yatirma.prim_orani + m.deste.filter(x => x.sahte !== undefined).length * E.yatirma.yakalama_odulu) * bolgeKati(E, s) * (j ? E.ekip : E.oto).prim_payi * (m.doviz === undefined ? 1 : E.doviz.prim_carpani);
  s.stajyer = { no: m.no, yatir: m.tur === "yatir", tutar, prim, asama: "say", el: [], adim: T * .45 / (plan.length || 1), plan, kalan: T * (plan.length ? .15 : .6), sure: T * (plan.length ? .15 : .6), T }; o.push({ tur: "stajyer_aldi", no: m.no });
}
function calisan(E, s, dt, o) {
  const y = s.stajyer; if (!y) { if (!s.sonMusteri || s.kuyruk.length) calisanIsAl(E, s, o); return; } if ((y.kalan -= dt) > 0) return;
  if (y.asama === "say") { if (y.plan.length) { const i = y.plan.shift(); y.el.push(i); y.kalan = y.sure = y.adim; o.push({ tur: "st_banknot", i }); } else { y.asama = "gidis"; y.kalan = y.sure = y.T * .2; o.push({ tur: "st_gidis" }); } }
  else if (y.asama === "gidis") { const prim = y.prim * (s.maas > 0 ? E.maas_gunu.prim_carpani : 1); gelir(s, "ekip", prim); y.el = []; if (s.takili.pano) gelir(s, "reklam", panoPayi(E, s)); y.asama = "donus"; y.kalan = y.sure = y.T * .2; o.push({ tur: "stajyer_bitti", prim, no: y.no }); }
  else s.stajyer = null;
}

// ---- Zaman
// Gişe sürprizleri: elektrik kesintisi, sıkışan kaset, hapşırık, makine testi. Günde en çok bir, dördüncü günden sonra
export const surprizOdulu = (E, s) => Math.round(E.icat.malzeme[s.sube] * E.surpriz.odul);
function surprizYaz(E, s, L, o) { for (const x of L) { if (x.tur === "surpriz_bitti" && x.bahsis) gelir(s, "bahsis", x.bahsis); if (x.tur === "hapsu" && s.kuyruk[0]) s.kuyruk[0].sabir -= x.sabir; if ((x.tur === "hapsu" || x.tur === "surpriz_basladi" && x.ad === "karanlik") && s.kedi) o.push(...KD.kediUrk(s.kedi)); o.push(x); } return o; }
export const surprizGirdi = (E, s, g) => surprizYaz(E, s, SP.surprizGirdi(s.surpriz, g), []);
function surprizGez(E, s, dt, o) {
  const m = s.kuyruk[0], olur = m?.tur === "cek" && !m.is && m.doviz === undefined && !m.kumbara && !s.oto && !s.makine && !s.ikmal && KD.kapaliKaset(s.kedi ?? {}) < 0;
  surprizYaz(E, s, SP.surprizIlerle(s.surpriz, dt, { gun: s.gun, subeGun: s.subeGun, sube: s.sube, asama: s.asama, musteriVar: SP.surprizVar(s.surpriz) ? !!m : olur, ogretici: s.kuyruk.some(x => x.ogretici), gunKalan: s.gunKalan, gunBoy: s.gunBoy, tutar: m?.tur === "cek" && !m.is && biliniyor(s, m) ? istenen(E, s, m) : "", kasa: s.kasa, odul: surprizOdulu(E, s) }), o);
}
// Dekont: üçüncü akşam gelir. Yattığı kaset kapanır, okşayınca kalkar; makineler çalışırken, ders varken ve son dolu kasette yatmaz
export const kediGelir = s => !s.kedi && s.gun >= 3; export const kediAl = s => { s.kedi = KD.yeniKedi(s.tohum); };
export const kediOksa = (E, s) => s.kedi ? KD.kediOksa(s.kedi) : [];
function kediGez(E, s, dt, o) {
  const on = s.kuyruk[0], dolu = s.kasa.flatMap((n, i) => n > 0 ? [i] : []), rahat = on && !on.ogretici && !on.is && on.tur !== "mufettis" && !s.oto && !s.makine && !s.ikmal && dolu.length > 1 && !SP.surprizVar(s.surpriz); if (s.kedi.is === "yat" && (s.oto || s.makine)) o.push(...KD.kediUrk(s.kedi)); // makine çalışınca ürküp kalkar
  for (const x of KD.kediIlerle(s.kedi, dt, { evre: s.evre, asama: s.asama, kasetSayisi: s.kasa.length, musteriVar: !!rahat, enerji: s.enerji, uygun: dolu })) { if (x.tur === "kedi_getirdi") { x.tutar = Math.max(1, Math.round(E.icat.malzeme[s.sube] * E.kedi.para)); gelir(s, "bahsis", x.tutar); } o.push(x); }
}
export function ilerle(E, s, dt) {
  const o = []; if (s.evre !== "gun") return o; const on = s.kuyruk[0]; s.sure += dt;
  if (!s.kuyruk.some(m => m.ogretici) && !(s.gun === 1 && s.gelen <= E.yatirma.ilk_musteri)) { const once = s.gunKalan; s.gunKalan = Math.max(0, s.gunKalan - dt); Y.yor(E, s, (once - s.gunKalan) / s.gunBoy); gelir(s, "mesai", E.mesai_dk / 60 * bolgeKati(E, s) * dt); } // ders verilirken saat da mesai de durur
  if (s.genelge.maas && !s.maas && s.gunKalan <= E.maas_gunu.sure_sn && s.gunKalan > 0) { s.gelecek = Math.min(s.gelecek, .5); o.push({ tur: "maas_basladi" }); } s.maas = s.genelge.maas && s.gunKalan <= E.maas_gunu.sure_sn ? s.gunKalan : s.genelge.maas ? 0 : s.maas;
  if (s.boru > 0 && s.gunKalan <= s.gunBoy * s.boru / (E.boru.gunde + 1)) { s.boru--; const tutar = digerGelir(E, s) / E.boru.gunde; gelir(s, "sube", tutar); o.push({ tur: "sube", tutar }); } // öbür ATM'lerin parası
  if (s.gunKalan > 0 && (s.gelecek -= dt) <= 0) { s.gelecek = deger(E, s, "musteri_araligi_sn") * (.6 + .8 * rastgele(s)) * (s.maas > 0 ? E.maas_gunu.gelis_carpani : 1); if (s.kuyruk.length < E.kuyruk_en_fazla) o.push(musteriGelsin(E, s)); if (s.gelen < E.ilk_tutarlar.length) s.gelecek = 1.5; }
  if (s.gunKalan <= 0 && !s.sonMusteri) { s.sonMusteri = true; s.kuyruk.forEach(m => m.sabir = Math.min(m.sabir, E.son_musteri_sabri_sn)); o.push({ tur: "son_musteri", giden: [] }); } /* kapı kapanır, içeridekiler sırayla bitirilir */
  if (s.ikmal > 0 && (s.ikmal -= dt) <= 0) { s.ikmal = 0; s.kasa = s.kasa.map(() => deger(E, s, "kaset_adedi")); o.push({ tur: "doldu" }); }
  surprizGez(E, s, dt, o); if (s.kedi) kediGez(E, s, dt, o);
  if (s.makineBekle > 0) s.makineBekle = Math.max(0, s.makineBekle - dt);
  if (s.makine && (s.makine.kalan -= dt) <= 0) { const i = s.makine.plan.shift(); if (s.kasa[i] > 0) { s.kasa[i]--; s.el.push(i); o.push({ tur: "banknot", i }); } s.makine = s.makine.plan.length ? { ...s.makine, kalan: E.makine.banknot_sn } : null; }
  if (s.asama !== "hazir" && (s.kalan -= dt) <= 0) {
    if (s.asama === "gidis") { islemiBitir(E, s, o); s.asama = "donus"; s.kalan += deger(E, s, "yurume_sn") / 2; } else { s.asama = "hazir"; s.kalan = 0; }
  } else if (on?.tur === "mufettis") {
    if (s.asama !== "gidis" && (on.sayim = (on.sayim ?? E.hile.denetim_sn) - dt) <= 0) { const alinan = s.cep, bulundu = alinan > 0 || s.zula.length > 0; s.cep = 0; s.zula = []; s.suphe = 0; const ceza = kes(E, s, Math.min(alinan, E.hile.ceza_tavani * bolgeKati(E, s)) * cezaPayi(E, s)); s.hesap.denetim = (s.hesap.denetim ?? 0) + ceza; s.kuyruk.shift(); o.push({ tur: "denetim", alinan, ceza, bulundu, no: on.no }); if (bulundu) ihtar(E, s, o, "mufettis", 0, { alinan, ceza }); }
  } else if (on && s.asama !== "gidis" && !s.ikmal) {
    on.onde += dt; if (!on.ogretici && !SP.surprizMesgul(s.surpriz) && (on.sabir -= dt * E.kisisel.karizma_sabir ** ozellik(E, s).karizma * (on.tur === "yatir" || on.kumbara && !on.kumbara.dizildi ? E.yatirma.bakarken_sabir : 1)) <= 0) if (on.tur === "cocuk") { s.kuyruk.shift(); kasayaKoy(s); o.push({ tur: "cocuk_gitti", no: on.no }); } else { s.kuyruk.shift(); s.kacan++; s.hesap.kacan++; if (s.hesap.giden.length < 6) s.hesap.giden.push(on.is ?? on.tur); s.seri = 0; s.makine = null; kasayaKoy(s); o.push({ tur: "kacti", no: on.no }); if (on.kim) o.push(SZ.bitir(E, s, on, [], false)); if (s.sonMusteri) { const giden = s.kuyruk.filter(m => m.tur !== "mufettis"); s.kuyruk = s.kuyruk.filter(m => m.tur === "mufettis"); for (const m of giden) { o.push({ tur: "vazgecti", no: m.no }); if (m.kim) o.push(SZ.bitir(E, s, m, [], false)); } } } /* kapanışta kimseyle ilgilenmezsen kuyruk da dağılır */
    else if ((on.hal === "uykulu" || on.hal === "telefon") && on.sabir < E.musteri_sabri_sn / 2) { on.hal = ""; o.push({ tur: "uyandi", no: on.no }); }
    if (on === s.kuyruk[0]) { if (on.tur === "yatir") desteIlerle(E, s, on, dt, o); else if (s.takili.okuyucu && otoAcik(s) && !on.benim && on.evrak && !on.ogretici && !on.okundu && on.onde >= E.okuyucu.sn) { on.okundu = true; const j = on.evrak.satirlar.findIndex(x => x.sorun); if (j >= 0) on.isaret = j; o.push({ tur: "okundu", sorun: j >= 0, no: on.no }); } }
  }
  if (s.takili.ekip) calisan(E, s, dt, o); if (otoAcik(s) && s.kuyruk[0] && s.kuyruk[0] === on) makineYurut(E, s, on, o); I.izle(s, o);
  if (s.sonMusteri && !s.kuyruk.length && s.asama !== "gidis" && (!s.stajyer || s.stajyer.asama === "donus")) aksamOl(E, s, o);
  return o;
}
function aksamOl(E, s, o) {
  kasayaKoy(s); const h = s.hesap; if (s.cep) { gelir(s, "cep", s.cep); s.cep = 0; }
  if (s.hileAcik) { if (h.hile) { s.temizSeri = 0; B.sayac(E, s, "kir"); } else { s.temizSeri++; gelir(s, "temiz", (h.prim + h.odul) * Math.min(E.temiz_gun.tavan, E.temiz_gun.ilk + E.temiz_gun.artis * (s.temizSeri - 1))); } }
  const hv = hava(s).ad; gelir(s, "icat", I.aksamGeliri(s, hv)); gelir(s, "banka", BY.gelir(E, s)); if (h.icat && I.havaKati(hv, s.icat.canli.fikir) !== 1) h.icatHava = hv; Y.kiraYaz(E, s); h.net = h.prim + h.odul + h.bahsis + h.mesai + h.ekip + h.sube + h.reklam + h.icat + h.banka + h.temiz + h.cep - h.kesinti - h.dolum;
  h.rekor = s.gun > 1 && h.net > s.rekor; const puan = gunPuani(gunNotlari(E, s)); h.puanRekor = s.gun > 1 && puan > s.enPuan; s.enPuan = Math.max(s.enPuan, puan); s.rekor = Math.max(s.rekor, h.net); KR.yaz(s); Object.assign(s, { evre: "aksam", asama: "hazir", kalan: 0, ikmal: 0, stajyer: null, makine: null, maas: 0, kuyruk: [], jeton: 1 }); o.push({ tur: "aksam" });
  if (s.gun > 1 && h.net >= E.yol.en_az && !s.takili.zirhli) { s.canta = Math.min(h.net, s.para); s.para -= s.canta; } // çok para birikti: bankaya sen götüreceksin
}
// Akşamdan sabaha: yeni genelge, dolu kasetler
export function sabahGec(E, s) {
  if (s.evre !== "aksam" || s.canta) return []; const h = [kartlar(E, s), atmSirada(E, s)].filter(x => x && (!x.secenek || x.secenek.length)); s.darlik = h.length && h.every(x => x.fiyat > s.para) ? (s.darlik ?? 0) + 1 : inik(E, s) ? s.darlik : 0; gunBitti(s); Y.kiraGecikti(E, s); Y.uykuEtkisi(E, s); s.gun++; s.subeGun++; s.suphe = Math.max(0, s.suphe - 1); return sabahKur(E, s);
}
function sabahKur(E, s) {
  if (SZ.eskidi(s)) s.siparis = null; s.cevrimSaat = 0;
  const S = E.subeler[s.sube], liste = S.gunler[s.subeGun - 1], yeniler = E.sahte_sirasi.filter(k => !s.turler.includes(k)), g = {}, yeniIs = E.isler.sira.find(x => !s.isler.includes(x));
  const h = liste ?? (yeniIs ? { yeniIs: true } : yeniler.length ? { yeniSahte: true } : E.havuz[s.havuz = ((s.havuz ?? -1) + 1) % E.havuz.length]);
  if (h.yeniIs && yeniIs) { g.yeniIs = s.isGoster = yeniIs; s.isler.push(yeniIs); }
  const alet = Object.keys(E.kartlar).find(k => E.kartlar[k].sahte !== undefined && s.takili[k] && !s.turler.includes(E.kartlar[k].sahte));
  if (alet) { g.alet = alet; g.yeniTur = E.kartlar[alet].sahte; s.turler.push(g.yeniTur); } else if (h.yeniSahte && yeniler.length) { g.yeniTur = yeniler[0]; s.turler.push(yeniler[0]); }
  if (s.gun >= E.cocuk.ilk_gun && !s.cocuk) g.cocuk = true; if (h.maas) g.maas = true; if (h.enAz) g.enAz = h.enAz; if (h.yasak) g.yasak = E.banknotlar.indexOf(h.yasak);
  if (h.cep) s.cepBekler = true; if (h.mufettis) { g.mufettis = true; s.suphe = Math.max(s.suphe, E.hile.lamba - 1); }
  if (S.gunler[0].kur) { g.kur = true; s.kur = s.subeGun === 1 ? [...E.doviz.ilk_kur] : s.kur.map((k, j) => sec(s, E.doviz.paralar[j].kurlar.filter(x => x !== k))); }
  B.sabah(E, s, g); const yeniSay = () => [g.yeniIs, g.alet ?? g.yeniTur, s.subeGun === (E.bolge_isi[S.kod].ilk_gun ?? 1) && g.bolgeIsi, g.cep, !s.sube && s.gun === E.cocuk.ilk_gun && g.cocuk].filter(x => x !== undefined && x !== false).length, enCok = !s.sube && s.gun < 5 ? 2 : 3; // bir sabaha en çok üç yenilik, ilk günlerde iki; sığmayan ertesi sabaha kalır
  if (s.cepBekler && !s.hileAcik && yeniSay() < enCok) { g.cep = true; s.hileAcik = true; s.hileGun = s.gun; } if (yeniSay() < enCok) I.sabah(E, s, g); Object.assign(s, { evre: "sabah", genelge: g, yeniGosterildi: false, hesap: bosHesap(), gunKalan: S.gun_sn ?? E.gun_sn, gunBoy: S.gun_sn ?? E.gun_sn, sonMusteri: false, gelecek: 0, kasa: E.banknotlar.map(() => deger(E, s, "kaset_adedi")), makineBekle: 0, boru: digerGelir(E, s) ? E.boru.gunde : 0 });
  return [{ tur: "sabah" }];
}
// "Sonraki gün": akşam hesabından tek dokunuşla ertesi günün gişesi. Çantayı kurye küçük bir payla götürür (hırsız, ikramiye ve altın yok), parası yeten kira kendiliğinden ödenir.
// Haritadaki hiçbir şey yaşanmış sayılmaz: hikâye, gece işi, alışveriş ve otobüs bekler
export const kuryePayi = (E, s) => s.canta > 0 ? Math.max(1, Math.round(s.canta * E.yol.kurye)) : 0;
export function sonrakiGun(E, s) {
  if (s.evre !== "aksam" || s.yol) return []; const kurye = Math.min(s.canta, kuryePayi(E, s)); s.para += s.canta - kurye; s.canta = 0; s.ruya = "";
  const k = Y.kiraOto(E, s), o = sabahGec(E, s); s.hesap.kurye = kurye; s.hesap.otoKira = k.tutar; return [{ tur: "sonraki", kurye, kira: k.tutar, kapi: k.n, kalan: k.kalan }, ...o, ...gunBasla(E, s)];
}
export function gunBasla(E, s) { if (s.evre !== "sabah") return []; s.evre = "gun"; return [{ tur: "gun" }]; }

// ---- Oyuncunun yaptıkları
export function banknotEkle(E, s, i) {
  if (SP.sikisan(s.surpriz) === i) return surprizGirdi(E, s, { tur: "vur" });
  if (s.kedi && KD.kapaliKaset(s.kedi) === i) return [{ tur: "kedi_ustunde", i }];
  const m = s.kuyruk[0]; if (s.evre !== "gun" || s.asama === "gidis" || s.ikmal || s.makine || !["cek", "cocuk"].includes(m?.tur) || !(i in s.kasa)) return [];
  if (m.kumbara && !m.kumbara.dizildi) return [{ tur: "once_say" }]; if (s.kasa[i] <= 0) return [{ tur: "bos", i }]; m.benim = true;
  const n = s.takili.eldiven && m.is !== "boz" && biliniyor(s, m) ? Math.max(1, Math.min(s.kasa[i], Math.floor((istenen(E, s, m) - topla(E, s.el)) / E.banknotlar[i]))) : 1;
  s.kasa[i] -= n; for (let k = 0; k < n; k++) s.el.push(i); return Array.from({ length: n }, () => ({ tur: "banknot", i }));
}
// Elindeki i türünden bir banknotu destesine bırakır
export function geriKoy(E, s, i) {
  const j = s.el.lastIndexOf(i); if (s.asama === "gidis" || s.makine || j < 0) return [];
  s.el.splice(j, 1); s.kasa[i]++; return [{ tur: "geri", i }];
}
const verilebilir = s => s.evre === "gun" && s.asama !== "gidis" && !s.ikmal && !s.makine && s.kuyruk[0] && s.kuyruk[0].tur !== "mufettis";
// Dönerken yine verirsen olduğu yerden geri döner: kalan yol kadar yürür
export function yolaCik(E, s) { const T = deger(E, s, "yurume_sn") / 2; s.kalan = s.asama === "donus" ? Math.max(T * .3, T - s.kalan) : T; s.asama = "gidis"; return [{ tur: "gidis", sure: s.kalan }]; }
export function ver(E, s) {
  if (!verilebilir(s) || s.kuyruk[0].bakilan !== undefined) return []; const m = s.kuyruk[0]; if (m.isaret !== undefined) { s.makine = null; const o = s.el.map(i => ({ tur: "geri", i })); kasayaKoy(s); s.yolHile = null; return [...o, ...yolaCik(E, s)]; }
  if (m.tur === "cocuk" && !s.el.length && !m.karar) return [];
  if (m.is === "kart") return B.kartKarar(E, s, "ver"); if (m.kumbara && !m.kumbara.dizildi) return B.saydir(E, s);
  if (m.is === "ses" || m.is === "veresiye" || m.is === "not") { if (m.cevap === undefined) return []; } else if (m.boz) { if (!s.el.length) return []; const neden = B.bozSart(E, m, s.el); if (neden) return [{ tur: "boz_olmaz", neden }]; }
  else if (m.tur === "cek") { if (!s.el.length) return []; const eksik = istenen(E, s, m) - topla(E, s.el); if (eksik > 0 && biliniyor(s, m)) return [{ tur: "eksik", eksik }]; }
  s.yolHile = null; return yolaCik(E, s);
}
const cocukta = (E, s, karar) => { const m = s.kuyruk[0]; if (!verilebilir(s) || m.tur !== "cocuk") return []; const o = s.el.map(i => ({ tur: "geri", i })); kasayaKoy(s); m.benim = true; m.karar = karar; return [...yolaCik(E, s), ...o]; };
export const cocukGonder = (E, s) => cocukta(E, s, "gonder"), cocukAl = (E, s) => cocukta(E, s, "al");
// Evrakta tutmayan satırı işaretler: VER artık "geri çevir" olur. İkinci dokunuş kaldırır
export function isaretle(E, s, j) {
  const m = s.kuyruk[0]; if (!m?.evrak?.satirlar[j] || s.evre !== "gun" || s.asama === "gidis" || s.ikmal) return [];
  m.benim = true; if (m.isaret === j) { delete m.isaret; return [{ tur: "isaret_kalkti", j }]; } m.isaret = j; return [{ tur: "isaret", j }];
}
// Yatırılan para tek tek öne gelir (ilerle açar). Öndeki parçalayıcıya (parcala) ya da kasaya (gercek) gider, son paradan sonra işlem kendiliğinden biter
const destede = (s, j) => { const m = s.kuyruk[0], x = m?.deste?.[j]; return x && !x.ayrildi && !x.bakti && s.evre === "gun" && s.asama !== "gidis" && !s.ikmal ? x : null; };
const kararVer = (s, j, ne) => { const m = s.kuyruk[0]; Object.assign(m.deste[j], ne); m.benim = true; delete m.bakilan; delete m.elle; };
export function gercek(E, s) { const j = s.kuyruk[0]?.bakilan; if (!destede(s, j)) return []; kararVer(s, j, { bakti: true }); return [{ tur: "gercek", j }]; }
export function parcala(E, s, j = s.kuyruk[0]?.bakilan) { if (!destede(s, j)) return []; kararVer(s, j, { ayrildi: true }); return [{ tur: "parcalandi", j }]; }
// Yeşil düğme ve Enter: öndeki paraya "gerçek" der, bakılmamış para dururken işlemi bitirmez
export function onayla(E, s) { const m = s.kuyruk[0]; return m?.bakilan !== undefined ? gercek(E, s) : m?.tur === "yatir" && m.deste.some(x => !x.ayrildi && !x.bakti) ? [] : ver(E, s); }
export function elleBak(E, s) { const m = s.kuyruk[0]; if (destede(s, m?.bakilan)) m.benim = m.elle = true; } // aleti eline aldın: dedektör ve çalışan karışmaz
function desteIlerle(E, s, m, dt, o) {
  if (m.bakilan !== undefined) { m.bakis = (m.bakis || 0) + dt; if (s.takili.dedektor && otoAcik(s) && !m.benim && !yakacak(E, s) && m.bakis >= E.dedektor.banknot_sn) { const benim = m.benim; o.push(...(ayrilmali(s, m.deste[m.bakilan]) ? parcala : gercek)(E, s)); m.benim = benim; } return; }
  if ((m.ara = (Number.isFinite(m.ara) ? m.ara : E.yatirma.ara_sn) - dt) > 0) return; const j = m.deste.findIndex(x => !x.ayrildi && !x.bakti); delete m.ara;
  if (j >= 0) { m.bakilan = j; m.bakis = 0; o.push({ tur: "bakildi", j }); } else o.push(...ver(E, s));
}
// Para sayma makinesi: elindekinin üstünü tutara tamamlar
export function makineBas(E, s) {
  const m = s.kuyruk[0]; if (!s.takili.makine || s.makineBekle > 0 || !verilebilir(s) && !(s.evre === "gun" && s.asama === "donus" && !s.ikmal && !s.makine) || m?.tur !== "cek" || m.is || !biliniyor(s, m)) return [];
  const kalan = istenen(E, s, m) - topla(E, s.el); if (kalan <= 0) return []; const k = yasaksiz(s, s.kasa), plan = denklestir(E, k, kalan, (s.genelge.enAz ?? 0) - s.el.length) ?? denklestir(E, k, kalan); if (!plan) return [{ tur: "bos", i: -1 }];
  m.benim = true; s.makine = { plan, kalan: E.makine.banknot_sn }; s.makineBekle = E.makine.bekleme_sn; return [{ tur: "makine", n: plan.length }];
}
export function kasetDoldur(E, s) {
  if (s.evre !== "gun" || s.asama === "gidis" || s.ikmal) return [];
  s.makine = null; kasayaKoy(s); gider(s, "dolum", ikmalUcreti(E, s)); s.ikmal = E.ikmal_sn; return [{ tur: "ikmal" }];
}

// ---- Hile: tek düğme. Türü ve tutarı duruma göre değişir, yoksa null
export function hileDurum(E, s) {
  if (!s.hileAcik || !verilebilir(s)) return null; const m = s.kuyruk[0], H = E.hile;
  if (s.kuyruk.some(x => x.tur === "mufettis") && (s.cep > 0 || s.zula.length)) return { tur: "yak", tutar: s.cep };
  if (m.tur === "yatir") { const x = m.deste[m.bakilan]; return x && s.gun > s.hileGun && s.zula.length + m.deste.filter(y => y.zulaya).length < H.zula_en_fazla ? { tur: "zula", tutar: E.banknotlar[x.i] } : null; } // düğme paranın sahte olduğunu ele vermez
  if (m.tur !== "cek" || m.is || m.doviz !== undefined || !biliniyor(s, m) || m.ogretici || m.isaret !== undefined) return null; const verilen = topla(E, s.el), fark = m.tutar - verilen;
  if (fark > 0) return s.el.length && fark <= m.tutar * H.en_cok_oran ? { tur: "cebe", tutar: fark } : null;
  if (fark < 0) return null; const z = s.zula.filter(x => s.el.includes(x.i)).sort((a, b) => a.i - b.i)[0]; return z ? { tur: "sahte", tutar: E.banknotlar[z.i] } : null;
}
const zekaPayi = (E, s) => E.kisisel.zeka_vurgun * bolgeKati(E, s) * ozellik(E, s).zeka;
export const hileKazanci = (E, s, h) => Math.min(h.tutar, E.hile.vurgun_tavani * bolgeKati(E, s) + zekaPayi(E, s)); // cebe girecek olan
// Sıradaki müşterinin fark etme ihtimali. Büyüteçli her zaman yakalar
export function hileRiski(E, s, h, m = s.kuyruk[0]) {
  if (h.tur === "zula") return m.hal === "mercek" ? 1 : E.hile.risk[m.hal ?? ""] * cezaPayi(E, s);
  const r = E.hile.risk[m.hal ?? ""] + (h.tur === "cebe" ? E.hile.pay_eksik : E.hile.pay_sahte) * h.tutar / m.tutar; return m.hal === "mercek" ? 1 : Math.min(1, r) * cezaPayi(E, s);
}
export function hileYap(E, s) {
  const d = hileDurum(E, s); if (!d) return [];
  if (d.tur === "yak") { s.cep = 0; s.zula = []; return [{ tur: "yakildi", tutar: d.tutar }]; }
  if (d.tur === "zula") { const m = s.kuyruk[0], j = m.bakilan;
    if (rastgele(s) >= hileRiski(E, s, d)) { kararVer(s, j, { ayrildi: true, zulaya: true }); return [{ tur: "zulaya", j }]; }
    // Müşteri gördü: gerçek para kasaya döner, sahtesi ödülsüz parçalanır. Aynı para için ikinci ihtar gelmez
    const o = [], x = m.deste[j], kotu = ayrilmali(s, x); s.hesap.hile++; m.goruldu = true; kararVer(s, j, kotu ? { ayrildi: true, goruldu: true } : { bakti: true }); o.push({ tur: kotu ? "parcalandi" : "gercek", j }); ihtar(E, s, o, "zula", kuralCezasi(E, s)); lambaYak(E, s, o); return o; }
  if (d.tur === "sahte") s.zula.splice(s.zula.findIndex(x => E.banknotlar[x.i] === d.tutar), 1);
  s.yolHile = { tur: d.tur, fark: d.tutar }; return yolaCik(E, s);
}

// ---- Kartlar ve terfi (yalnız akşam)
// Üç akşam üst üste hiçbir şeye parası yetmeyene fiyat iner, bir şey alınca biter
const inik = (E, s) => (s.darlik ?? 0) >= E.indirim.aksam, ucuz = (E, s, f) => inik(E, s) ? Math.round(f * E.indirim.oran) : f;
export const ikmalUcreti = (E, s) => E.subeler[s.sube].ikmal ?? E.ikmal_ucreti;
export function kartlar(E, s) { const b = E.subeler[s.sube].basamaklar[s.basamak]; return b ? { fiyat: ucuz(E, s, b[0]), indirim: inik(E, s), secenek: b.slice(1).filter(k => !s.takili[k]) } : null; }
export function kartAl(E, s, k) {
  const b = kartlar(E, s); if (s.evre !== "aksam" || s.canta || !b?.secenek.includes(k) || s.para < b.fiyat) return [];
  s.para -= b.fiyat; s.takili[k] = true; s.basamak++; s.darlik = 0; return [{ tur: "kart", k }];
}
// Bölgede kurulacak sıradaki ATM, hepsi kurulduysa null
export const atmSirada = (E, s) => { const a = E.subeler[s.sube].atmler[s.atm[s.sube]]; return a ? { ...a, fiyat: ucuz(E, s, a.fiyat), indirim: inik(E, s) } : null; };
export function atmKur(E, s) { const a = atmSirada(E, s); if (s.evre !== "aksam" || s.canta || !a || s.para < a.fiyat) return []; s.para -= a.fiyat; s.atm[s.sube]++; s.darlik = 0; return [{ tur: "atm", ad: a.ad }]; }
// Mahalle dışında otobüs, beş ATM yanında dört alet ister
export const aletEksik = (E, s) => s.eskiMudur ? 0 : Math.max(0, (E.subeler[s.sube].alet ?? 0) - s.basamak);
export const terfiDurumu = (E, s) => s.mudur ? "mudur" : s.sube < s.acikBolge ? "geride" : atmSirada(E, s) ? "atm" : aletEksik(E, s) ? "alet" : "hazir";
// ---- Bölgeler arası yolculuk: açılan bölgelere akşam gidilir. Aletler ve bölgenin günü yerinde kalır, seninle taşınanlar gelir
const yerel = (E, t) => Object.fromEntries(Object.keys(t).filter(k => t[k] === true && Object.hasOwn(E.kartlar, k) && !E.kartlar[k].kisisel).map(k => [k, true]));
const bolgeSakla = (E, s) => { s.yerler[s.sube] = { subeGun: s.subeGun, basamak: s.basamak, takili: yerel(E, s.takili) }; };
const bolgeAc = (E, s, i) => { const S = E.subeler[i], y = s.yerler[i] ?? { subeGun: S.gunler.length, basamak: S.basamaklar.length, takili: yerel(E, Object.fromEntries(S.basamaklar.map(b => [b[1], true]))) }; // yolculuk bilmeyen eski kayıt: bölge donanmış sayılır
  Object.assign(s, { sube: i, subeGun: y.subeGun, basamak: y.basamak, takili: { ...tasinan(E, s.takili), ...y.takili } }); };
const tasinan = (E, t) => Object.fromEntries(Object.keys(t).filter(k => t[k] && E.kartlar[k].kisisel).map(k => [k, true]));
export const gidilebilir = (E, s) => E.subeler.map((_, i) => i).filter(i => i !== s.sube && i <= s.acikBolge);
export function git(E, s, i) { if (s.evre !== "aksam" || s.canta || !gidilebilir(E, s).includes(i)) return []; bolgeSakla(E, s); bolgeAc(E, s, i); return [{ tur: "yolculuk", i }]; }
// Ekranda hep yakın bir hedef dursun: parası henüz yetmeyen en ucuz şey
export function siradaki(E, s) {
  // Bölgenin alınacakları ucuzdan pahalıya dizilir. Paran bir kısmına yetiyorsa kalan para sıradakine sayılır: çubuk hiç boş durmaz, alışveriş yapınca da geri düşmez
  const S = E.subeler[s.sube], K = S.basamaklar.slice(s.basamak).map(([f, ...x]) => ({ tur: "kart", gerek: ucuz(E, s, f), secenek: x.filter(k => !s.takili[k]) })).filter(x => x.secenek.length), A = S.atmler.slice(s.atm[s.sube]).map(a => ({ tur: "atm", gerek: ucuz(E, s, a.fiyat), ad: a.ad }));
  let kalan = s.para, hazir = 0, ilk = null; while (K.length || A.length) { const x = !K.length || A.length && A[0].gerek <= K[0].gerek ? A.shift() : K.shift(); if (kalan < x.gerek) return { ...x, var: kalan, hazir, ilk }; ilk ??= x; kalan -= x.gerek; hazir++; } return null; // ilk: parası yeten en ucuz şey
}
export function terfi(E, s) {
  if (s.evre !== "aksam" || s.canta || terfiDurumu(E, s) !== "hazir") return []; s.altin += E.altin.bolge; if (s.sube === E.subeler.length - 1) { s.mudur = true; return [{ tur: "terfi", mudur: true }]; }
  s.cepBekler = true; bolgeSakla(E, s); s.acikBolge = ++s.sube; s.atm[s.sube] = 1;
  Y.kiraGecikti(E, s); Y.uykuEtkisi(E, s); Object.assign(s, { gun: s.gun + 1, subeGun: 1, basamak: 0, turist: 0, suphe: 0, takili: tasinan(E, s.takili) });
  sabahKur(E, s); return [{ tur: "terfi", mudur: false }];
}

// ---- Kişisel eşyalar (yalnız akşam): her yere bir tane giyilir, alınan dolapta kalır
export function esyaAl(E, s, k) {
  const x = Object.hasOwn(E.kisisel.esyalar, k) && E.kisisel.esyalar[k]; if (!x || s.evre !== "aksam" || s.canta || s.dolap[k] || (x.altin ? s.altin < x.altin : s.para < x.fiyat)) return [];
  if (x.altin) s.altin -= x.altin; else s.para -= x.fiyat; s.dolap[k] = true; s.giyili[x.yer] = k; return [{ tur: "esya", k }];
}
export function giy(E, s, k) { if (!s.dolap[k]) return []; const { yer } = E.kisisel.esyalar[k]; if (s.giyili[yer] === k) delete s.giyili[yer]; else s.giyili[yer] = k; return [{ tur: "giydi", k }]; }

// Dikkatli veznedar: sıradaki müşterinin sahte banknotu ya da tutmayan satırı bir süre sonra belli olur (sırası döner, yoksa null)
export function dikkatCeken(E, s) {
  const m = s.kuyruk[0], n = ozellik(E, s).dikkat, sn = E.kisisel.dikkat_sn[Math.min(n, E.kisisel.dikkat_sn.length - 1)]; if (!m || !n || m.isaret !== undefined) return null; if (m.tur === "yatir") return m.bakis >= sn / 2 && ayrilmali(s, m.deste[m.bakilan] ?? {}) ? m.bakilan : null; if (m.onde < sn) return null;
  const j = m.evrak ? m.evrak.satirlar.findIndex(x => x.sorun) : -1; return j < 0 ? null : j;
}

// ---- Bankaya yol: hırsıza dokun kaçsın, masuma dokunma. Çantadan çalınan geri gelmez
// Zorluk oyuncuya göre: hiç kaptırmayan için bir sonraki yol zorlaşır, çok kaptıran için kolaylaşır
export const ACILIR = .5; // gazeteli hırsız yolun yarısında kendini belli eder
export const yolAyar = (E, s) => { const z = Math.max(0, Math.min(1, s.yolSeviye / EN_ZOR)), A = Object.fromEntries(Object.entries(E.yol.kolay).map(([k, a]) => [k, a + (E.yol.zor[k] - a) * z])); return s.yol?.arka ? { ...A, aralik: A.aralik * E.yol.arka.aralik, gizli: Math.min(.8, A.gizli + E.yol.arka.gizli) } : A; };
export const yolSuresi = (E, s) => E.yol.sure_sn * E.kisisel.hiz_yol ** ozellik(E, s).hiz * (s.yol?.arka ? E.yol.arka.sure : 1);
// İki yol: cadde uzun ama sakin. Arka sokak kısa, hırsızı bol; çantayı eksiksiz götürene ikramiyesi katlı
export const arkaVar = (E, s) => s.evre === "aksam" && s.canta > 0 && s.gun >= E.yol.arka.gun;
export const yolIkramiye = (E, s, arka = !!s.yol?.arka) => s.canta * (E.yol.temiz_bonus + E.yol.zor_bonus * s.yolSeviye) * (arka ? E.yol.arka.kat : 1);
export function yolBasla(E, s, arka = false) { if (s.evre !== "aksam" || !s.canta || s.yol) return []; s.yol = { ...(arka && arkaVar(E, s) && { arka: true }), t: 0, gelecek: 1, no: 0, kisiler: [], calinan: 0, kovulan: 0, kacan: 0, varis: yolAyar(E, s).varis }; return [{ tur: "yol" }]; }
export function yolIlerle(E, s, dt) {
  const y = s.yol, Y = E.yol, o = [], A = yolAyar(E, s), T = yolSuresi(E, s); if (!y) return o; y.t += dt;
  if (y.t < T && (y.gelecek -= dt) <= 0) {
    y.gelecek = A.aralik * (1.2 - .4 * y.t / T) * (.7 + .6 * rastgele(s)); const kac = y.no && rastgele(s) < A.ikili ? 2 : 1, ilkYan = rastgele(s) < .5 ? -1 : 1; // ikili: iki yandan aynı anda
    for (let i = 0; i < kac; i++) { const hirsiz = !y.no || rastgele(s) < A.olasilik, tencere = hirsiz && y.no > 0 && rastgele(s) < A.tencere, k = { no: y.no++, tur: hirsiz ? "hirsiz" : "yolcu", yan: i ? -ilkYan : ilkYan, kalan: A.varis, sure: A.varis, gizli: hirsiz && !tencere && y.no > 1 && rastgele(s) < A.gizli, tip: Math.floor(rastgele(s) * 6), can: tencere ? 2 : 1 }; y.kisiler.push(k); o.push({ tur: "yol_geldi", no: k.no }); }
  }
  y.kisiler = y.kisiler.filter(k => { if ((k.kalan -= dt) > 0) return true; if (k.tur === "hirsiz") { const x = Math.min(s.canta - y.calinan, s.canta * Y.pay * E.kisisel.guc_pay ** ozellik(E, s).guc); y.calinan += x; y.kacan++; o.push({ tur: "calindi", no: k.no, tutar: x }); } else o.push({ tur: "gecti", no: k.no }); return false; });
  if (y.t >= T && !y.kisiler.length) {
    const geri = s.sahip.sigorta ? y.calinan / 2 : 0, calinan = y.calinan - geri, bonus = y.calinan ? 0 : yolIkramiye(E, s), altin = y.calinan ? 0 : E.altin.temiz_yol, tutar = s.canta - calinan + bonus;
    s.para += tutar; s.altin += altin; s.hesap.calinan = calinan; s.canta = 0; s.yol = null; const onceki = s.yolSeviye; s.yolSeviye = Math.max(0, Math.min(EN_ZOR, onceki + (y.kacan > 3 ? -1 : y.kacan || y.calinan ? 0 : 2))); o.push({ tur: "banka", tutar, calinan, geri, bonus, altin, kovulan: y.kovulan, onceki, seviye: s.yolSeviye });
  }
  return o;
}
export function yolDokun(E, s, no) {
  const y = s.yol, j = y ? y.kisiler.findIndex(k => k.no === no) : -1; if (j < 0) return []; const k = y.kisiler[j];
  if (k.can > 1) { k.can--; k.kalan = Math.min(k.sure, k.kalan + k.sure * .32); return [{ tur: "sersem", no }]; } y.kisiler.splice(j, 1); // tencere düşer, bir daha dokunmak gerekir
  if (k.tur === "hirsiz") { y.kovulan++; return [{ tur: "kovdu", no }]; } const x = Math.min(s.canta - y.calinan, s.canta * E.yol.yanlis_pay); y.calinan += x; return [{ tur: "ayip", no, tutar: x }];
}

// ---- Reklam (akşamda bir kez) ve mağaza. Mağazada gerçek para yok, altın oyunda kazanılır
export function reklamTeklif(E, s) {
  if (s.evre !== "aksam" || s.canta || s.reklamGun === s.gun) return null; const h = s.hesap, tur = h.calinan >= 1 ? "geri" : "kat", tutar = tur === "geri" ? h.calinan : Math.round((h.prim + h.odul) * E.reklam.kat); return tutar >= 1 ? { tur, tutar } : null;
}
export function reklamAl(E, s) { const r = reklamTeklif(E, s); if (!r) return []; s.para += r.tutar; s.reklamGun = s.gun; return [{ tur: "reklam", tutar: r.tutar }]; }
export function magazaAl(E, s, k) { const f = E.magaza[k]; if (!f || s.sahip[k] || s.altin < f) return []; s.altin -= f; s.sahip[k] = true; return [{ tur: "magaza", k }]; }

// ---- Oyun salonu: jetonla oynanan oyun puana göre ödül verir, jetonsuz oyun yalnız rekor yazar
export const oyunSeviyesi = (s, k) => s.seviyeler[k] ?? 0; // zorluk oyuncuya göre: 0 en kolay
export function oyunBitti(E, s, k, puan) {
  const Y = k !== "bolge_kati" && Object.hasOwn(E.oyunlar, k) && E.oyunlar[k]; if (!Y || s.evre !== "aksam" || s.canta || !Number.isFinite(puan) || puan < 0) return [];
  const derece = Y.esik.filter(x => puan >= x).length, rekor = puan > (s.rekorlar[k] ?? 0), jetonlu = s.jeton > 0, x = jetonlu && derece ? Y.odul[derece - 1] : {}, para = Math.round((x.para ?? 0) * E.oyunlar.bolge_kati[s.sube]); if (rekor) s.rekorlar[k] = puan; if (jetonlu) s.jeton--; const onceki = oyunSeviyesi(s, k), seviye = s.seviyeler[k] = sonrakiSeviye(onceki, derece);
  s.para += para; s.altin += x.altin ?? 0; if (x.cift) s.cift = Math.min(9, s.cift + x.cift); return [{ tur: "oyun", k, puan, derece, rekor, jetonlu, para, altin: x.altin ?? 0, cift: x.cift ?? 0, onceki, seviye }];
}

// ---- Kayıt
export const paketle = (s, simdi) => JSON.stringify({ surum: 4, simdi, s });
// Kaydı açar. Bozuk ya da eski kayıtta s: null döner, çağıran yeni oyun başlatır.
// Sürüm 3: üç bölge vardı (Mahalle, Sahil, Havalimanı). Araya Meydan, sona Köy girdi: numaralar kayar, geçilmiş Meydan kurulu sayılır
const ESKI_SIRA = [0, 2, 3];
function besYereTasi(E, s) {
  const yeni = i => ESKI_SIRA[Math.max(0, Math.min(2, Math.floor(i) || 0))], a = Array.isArray(s.atm) ? s.atm : [], sube = Math.max(0, Math.min(2, Math.floor(s.sube) || 0)), acik = s.mudur === true ? 2 : Math.max(sube, Math.min(2, Math.floor(s.acikBolge) || 0));
  const atm = E.subeler.map(() => 0); ESKI_SIRA.forEach((y, i) => atm[y] = a[i] ?? 0); if (acik > 0) atm[1] = E.subeler[1].atmler.length;
  const yerler = {}; if (s.yerler && typeof s.yerler === "object") ESKI_SIRA.forEach((y, i) => { if (Object.hasOwn(s.yerler, i)) yerler[y] = s.yerler[i]; });
  return { ...s, sube: yeni(sube), acikBolge: yeni(acik), atm, yerler, mudur: false, eskiMudur: s.mudur === true }; // müdürlük artık beşinci yerden sonra
}
export function ac(E, yazi, simdi) {
  const yok = { s: null, cevrimdisi: 0 }; let k; try { k = JSON.parse(yazi); } catch { return yok; }
  const ornek = yeniOyun(E), sayi = x => Number.isFinite(x) && x >= 0, dizi = Array.isArray, nesne = x => x && typeof x === "object" && !dizi(x);
  if (k?.surum === 3 && nesne(k.s)) k = { ...k, surum: 4, s: besYereTasi(E, k.s) }; if (k?.surum !== 4 || !nesne(k.s) || !sayi(k.s.para)) return yok;
  if (!dizi(k.s.el)) k.s.el = []; if (!dizi(k.s.kuyruk)) k.s.kuyruk = []; if (!dizi(k.s.kasa)) k.s.kasa = [...ornek.kasa]; // tek bozuk liste bütün ilerlemeyi silmesin
  const s = { ...ornek, ...k.s }, banknotMu = i => Number.isInteger(i) && i in E.banknotlar, sahteMi = k => E.sahte_sirasi.includes(k) || gizliMi(E, k);
  for (const a in ornek) if (typeof ornek[a] === "number" && a !== "tohum" && a !== "havaTohum" && !sayi(s[a])) s[a] = ornek[a]; if (!s.gunBoy) s.gunBoy = Math.max(ornek.gunBoy, s.gunKalan); for (const a of ["tohum", "havaTohum"]) if (!Number.isFinite(s[a])) s[a] = 1;
  s.sube = Math.min(E.subeler.length - 1, Math.floor(s.sube)); s.mudur = s.mudur === true; s.eskiMudur = s.eskiMudur === true; s.acikBolge = s.mudur ? E.subeler.length - 1 : Math.min(E.subeler.length - 1, Math.max(s.sube, Math.floor(s.acikBolge)));
  s.yerler = Object.fromEntries(E.subeler.flatMap((S, i) => { const y = nesne(k.s.yerler) && Object.hasOwn(k.s.yerler, i) ? k.s.yerler[i] : null; return i <= s.acikBolge && nesne(y) && sayi(y.basamak) ? [[i, { subeGun: Math.max(1, Math.floor(sayi(y.subeGun) ? y.subeGun : 1)), basamak: Math.min(S.basamaklar.length, Math.floor(y.basamak)), takili: yerel(E, nesne(y.takili) ? y.takili : {}) }]] : []; }));
  s.atm = E.subeler.map((S, i) => i > s.acikBolge ? 0 : i < s.acikBolge ? S.atmler.length : Math.min(S.atmler.length, Math.max(1, Math.floor(sayi(k.s.atm?.[i]) ? k.s.atm[i] : 1))));
  s.yolSeviye = sayi(k.s.yolSeviye) ? Math.min(EN_ZOR, Math.floor(k.s.yolSeviye)) : Math.min(3, Math.floor(Math.max(0, s.gun - 1) / 2)); // eski kayıt: oynadığı güne göre başlar
  const y0 = s.yol; if (!(s.evre === "aksam" && s.canta > 0 && nesne(y0) && [y0.t, y0.no, y0.calinan, y0.kovulan, y0.kacan, y0.varis].every(sayi) && Number.isFinite(y0.gelecek) && dizi(y0.kisiler) && y0.kisiler.every(k => nesne(k) && [k.no, k.kalan, k.sure, k.tip].every(sayi) && ["hirsiz", "yolcu"].includes(k.tur) && Math.abs(k.yan) === 1))) s.yol = null;
  s.oto = k.s.oto === true; s.isler = E.isler.sira.filter(x => dizi(s.isler) && s.isler.includes(x)); if (!s.isler.includes(s.isGoster)) s.isGoster = null; s.sahip = Object.fromEntries(Object.keys(E.magaza).filter(x => k.s.sahip?.[x] === true).map(x => [x, true]));
  s.jeton = Math.min(1, Math.floor(s.jeton)); s.cift = Math.min(9, Math.floor(s.cift)); s.gordu = dizi(s.gordu) ? s.gordu.filter(x => typeof x === "string") : []; s.rekorlar = Object.fromEntries(Object.keys(E.oyunlar).filter(x => x !== "bolge_kati" && sayi(k.s.rekorlar?.[x])).map(x => [x, k.s.rekorlar[x]])); s.seviyeler = Object.fromEntries(Object.keys(E.oyunlar).filter(x => x !== "bolge_kati" && sayi(k.s.seviyeler?.[x])).map(x => [x, Math.min(EN_ZOR, Math.floor(k.s.seviyeler[x]))]));
  s.dolap = Object.fromEntries(Object.keys(E.kisisel.esyalar).filter(x => k.s.dolap?.[x] === true).map(x => [x, true])); s.giyili = Object.fromEntries(Object.entries(nesne(k.s.giyili) ? k.s.giyili : {}).filter(([yer, x]) => s.dolap[x] && E.kisisel.esyalar[x].yer === yer));
  s.icat = I.dogrula(E, k.s.icat); s.karne = KR.dogrula(k.s.karne); s.fis = F.dogrula(k.s.fis); SZ.dogrula(s); s.olay = OL.dogrula(k.s.olay); s.surpriz = SP.surprizDogrula(k.s.surpriz); DN.dogrula(E, s, k.s); if (typeof s.ruya !== "string") s.ruya = ""; s.kedi = k.s.kedi ? KD.kediDogrula(k.s.kedi) : null; Y.dogrula(E, s, k.s); anlatiDogrula(s, k.s); B.dogrula(E, s, k.s); bankaDogrula(s, k.s); if (!["sabah", "gun", "aksam"].includes(s.evre)) s.evre = "gun"; if (!["hazir", "gidis", "donus"].includes(s.asama)) s.asama = "hazir";
  s.takili = Object.fromEntries(Object.keys(E.kartlar).filter(x => k.s.takili?.[x] === true).map(x => [x, true])); s.basamak = Math.min(Math.floor(s.basamak), E.subeler[s.sube].basamaklar.length);
  const tavan = deger(E, s, "kaset_adedi"); s.kasa = E.banknotlar.map((_, i) => Math.min(tavan, Math.floor(sayi(k.s.kasa[i]) ? k.s.kasa[i] : 0))); s.el = s.el.filter(banknotMu);
  s.turler = dizi(s.turler) ? s.turler.filter(x => E.sahte_sirasi.includes(x) || aletSahteleri(E, s.takili).includes(x)) : []; if (!s.turler.length) s.turler = [...ornek.turler];
  s.zula = dizi(s.zula) ? s.zula.filter(z => banknotMu(z?.i) && sahteMi(z.k)).slice(0, E.hile.zula_en_fazla) : []; s.genelge = nesne(s.genelge) ? s.genelge : {}; if (!banknotMu(s.genelge.yasak)) delete s.genelge.yasak;
  s.hesap = { ...bosHesap(), ...(nesne(s.hesap) ? s.hesap : {}) }; for (const a in s.hesap) if (typeof s.hesap[a] === "number" && !Number.isFinite(s.hesap[a])) s.hesap[a] = 0; for (const a of ["neden", "giden"]) s.hesap[a] = (Array.isArray(s.hesap[a]) ? s.hesap[a] : []).filter(x => typeof x === "string").slice(0, 6);
  s.kur = E.doviz.paralar.map((p, j) => p.kurlar.includes(s.kur?.[j]) ? s.kur[j] : ornek.kur[j]);
  const y = s.stajyer; if (!nesne(y) || !["say", "gidis", "donus"].includes(y.asama) || ![y.el, y.plan].every(d => dizi(d) && d.every(banknotMu)) || ![y.kalan, y.prim, y.T, y.adim].every(sayi)) s.stajyer = null;
  if (!nesne(s.makine) || !dizi(s.makine.plan) || !s.makine.plan.length || !s.makine.plan.every(banknotMu) || !sayi(s.makine.kalan)) s.makine = null;
  if (s.yolHile && (!["cebe", "sahte", "zula"].includes(s.yolHile.tur) || !sayi(s.yolHile.fark))) s.yolHile = null;
  const evrakli = m => nesne(m.evrak) && dizi(m.evrak.satirlar) && m.evrak.satirlar.length > 0 && m.evrak.satirlar.every(nesne), saglam = m => sayi(m?.sabir) && SZ.mSaglam(m) && (!m.is || B.saglam(E, m)) && sayi(m.tutar) && (m.evrak === undefined || evrakli(m)) && (m.borc === undefined || nesne(m.borc) && sayi(m.borc.tutar) && dizi(m.borc.verilen) && m.borc.verilen.every(banknotMu)) && (m.tur === "evrak" ? evrakli(m) && ["bakiye", "havale", "sifre", "kontor"].includes(m.evrak.is) : m.tur === "mufettis" || m.tur === "ozel" && m.is ? true : m.tur === "cocuk" ? banknotMu(m.harclik) && sayi(m.tip) : m.tur === "yatir" ? dizi(m.deste) && m.deste.length > 0 && m.deste.every(x => banknotMu(x?.i)) : m.tur === "cek" && (m.doviz === undefined || m.doviz in E.doviz.paralar && sayi(m.miktar)));
  if (["tarti", "bavul"].includes(s.kuyruk[0]?.is)) { s.asama = "hazir"; s.kalan = 0; for (const i of s.el) s.kasa[i]++; s.el = []; } // kalkan iki işin müşterisi gider, yarım işi arkadakine geçmez
  s.kuyruk = s.kuyruk.filter(saglam).slice(0, E.kuyruk_en_fazla + 2).map(m => ({ ...m, onde: sayi(m.onde) ? m.onde : 0, ...(["cek", "yatir"].includes(m.tur) && !(m.hal in E.hile.risk) && { hal: "" }), ...(m.isaret !== undefined && !m.evrak?.satirlar[m.isaret] && { isaret: undefined }), ...(m.tur === "yatir" && { deste: m.deste.map(x => sahteMi(x.sahte) ? x : { ...x, sahte: undefined }), bakilan: Number.isInteger(m.bakilan) && m.deste[m.bakilan] && !m.deste[m.bakilan].ayrildi ? m.bakilan : undefined }), ...(m.tur === "mufettis" && { sayim: sayi(m.sayim) ? m.sayim : E.hile.denetim_sn }) }));
  if (s.asama === "gidis" && !s.kuyruk.length) s.asama = "hazir";
  // Sen yokken yalnız kurduğun öbür ATM'ler çalışır. Aynı oyun gününde kapatıp açmak yeniden kazandırmaz: cevrimSaat o gün ödenmiş saat
  const sa = Math.min(Math.max(0, (simdi - k.simdi) / 3600e3 || 0), s.banka ? BANKA.tavanSaat : Math.max(0, E.cevrimdisi.tavan_saat - s.cevrimSaat)), cevrimdisi = s.banka ? Math.round(sa * saatlik(E)) : sa * E.cevrimdisi.saat_payi * Math.max(0, digerGelir(E, s)); if (!s.banka) s.cevrimSaat += sa;
  s.para += cevrimdisi; return { s, cevrimdisi };
}
// Oyun kapanmadan arka planda beklediyse: kazanç kaydı yeniden açmakla aynıdır ama durum nesnesi değişmez. Açık kart, kumbara ve masa ona bağlıdır
export function donus(E, s, gizlendi, simdi) { const y = ac(E, paketle(s, gizlendi), simdi); if (!y.s) return 0; s.para = y.s.para; s.cevrimSaat = y.s.cevrimSaat; return y.cevrimdisi; }
