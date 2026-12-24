// Her yerin kendi gündüz işi: mahallede küçük avans (iç adı veresiye), meydanda para bozma, sahilde ses taklidi, havalimanında yutulan kart, köyde bozukluk sayma.
// Müşterinin `is` alanı bunlardan biridir. Çalışan ve makineler bu işlere dokunmaz, hepsi oyuncunundur
import { rastgele, sec as birini } from "./rastgele.js";
import { BOZMA, KART, KUMBARA, SESLER, SES_KURALLARI, VERESIYE, VERESIYE_YUZ } from "./is-veri.js"; import { deger } from "./kurallar.js"; import * as F from "./fis.js";
const IS = { mahalle: "veresiye", meydan: "boz", sahil: "ses", hava: "kart", koy: "kumbara" }, kod = (E, s) => E.subeler[s.sube].kod;
export const isi = (E, s) => IS[kod(E, s)];
export const acik = (E, s) => s.subeGun >= (E.bolge_isi[kod(E, s)].ilk_gun ?? 1);
// Sıradaki müşteri bölge işi mi? "ders": ilk kez, anlatılacak
export function sira(E, s) { if (!acik(E, s) || s.kuyruk.some(m => m.is)) return null; if (!s.bolgeIsi[isi(E, s)]) return "ders"; return rastgele(s) < (E.bolge_isi[kod(E, s)].pay ?? E.bolge_isi.pay) ? "is" : null; }

// İçerik sırayla döner: hepsi görülmeden hiçbiri ikinci kez gelmez
const doner = (L, n, adim) => L[(n * adim) % L.length], kacinci = (s, is) => (s.bolgeIsi[is] ?? 1) - 1;
const gunu = s => Math.max(1, s.subeGun), karistir = (s, L) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rastgele(s) * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }, arasi = (s, [az, cok]) => az + Math.floor(rastgele(s) * (cok - az + 1));
export const kartKurallari = s => KART.kurallar.filter(k => k.gun <= gunu(s)), coplari = s => KUMBARA.coplar.filter(k => k.gun <= Math.max(2, s.subeGun));
// Kumbara: tepside kalan paralar türüne göre [değer, tane], toplamı, ayıklanmamış çöp
const COP = Object.fromEntries(KUMBARA.coplar.map(k => [k.kod, k])), copMu = x => typeof x === "string";
export const dizi = k => KUMBARA.paralar.map(d => [d, k.p.filter(x => x === d).length]).filter(x => x[1]), kumbaraTutar = k => dizi(k).reduce((a, [d, n]) => a + d * n, 0), copAdi = kod => COP[kod].ad;
export const kalanCop = k => k.p.map((x, i) => i).filter(i => copMu(k.p[i]) && !k.cikan.includes(i));
function kumbaraYap(E, s, ders) {
  const v = ders ? KUMBARA.seviyeler[0] : KUMBARA.seviyeler.findLast(x => x.gun <= gunu(s)), L = []; for (let a = 0; a <= v.adet[1]; a++) for (let b = 0; a + b <= v.adet[1]; b++) for (let c = Math.max(0, v.adet[0] - a - b); a + b + c <= v.adet[1]; c++) { const t = a * 5 + b * 2 + c; if (t % 10 === 0 && t >= v.toplam[0] && t <= v.toplam[1] && (a > 1) + (b > 1) + (c > 1) > (v.gun > 1 ? 2 : 1) && (!ders || !c)) L.push([a, b, c]); }
  const [a, b, c] = birini(s, L), T = coplari(s), yeni = T.at(-1), cop = Array.from({ length: ders ? 2 : arasi(s, v.cop) }, (_, i) => ders ? T[i].kod : i || rastgele(s) < .5 ? birini(s, T).kod : yeni.kod);
  return { p: karistir(s, [...Array(a).fill(5), ...Array(b).fill(2), ...Array(c).fill(1), ...cop]), cikan: [], dizildi: false, tohum: 1 + Math.floor(rastgele(s) * 1e6) };
}
// Kart: sahibin adı ve yüzü, yutulan kartlar, çalıntı listesi. Doğru cevap üretilirken seçilir, kartDogru aynı cevabı baştan bulur
const yuzleri = c => [...KART.yuzler].flatMap((x, i) => x === c ? [i] : []);
function kartYap(E, s, ders) {
  const G = kartKurallari(s).map(k => k.kod), hal = ders ? "ad" : birini(s, ["ad", "ad", ...(G.includes("yok") ? ["yok"] : []), ...(G.includes("yuz") ? ["yuz", "yuzyok"] : []), ...(G.includes("calinti") ? ["calinti", "calinti", "baskasi"] : [])]);
  const adlar = c => c === "k" ? KART.kadin : KART.erkek, yuz = Math.floor(rastgele(s) * KART.yuzler.length), c = KART.yuzler[yuz], i = Math.floor(rastgele(s) * adlar(c).length), j = Math.floor(rastgele(s) * KART.soyad.length), ad = `${adlar(c)[i]} ${KART.soyad[j]}`;
  const dolu = new Set([ad]), sonlar = new Set(), son = () => { for (;;) { const x = String(1000 + Math.floor(rastgele(s) * 9000)); if (!sonlar.has(x)) { sonlar.add(x); return x; } } }, baska = birini(s, yuzleri(c).filter(x => x !== yuz)), L = [];
  const ekle = (ad, yuz) => L.push({ ad, yuz, son: son() }); if (!["yok", "yuzyok"].includes(hal)) ekle(ad, yuz); if (["yuz", "yuzyok"].includes(hal)) ekle(ad, baska);
  if (!ders) { const x = rastgele(s) < .6 ? `${adlar(c)[i]} ${KART.soyad[j ^ 1]}` : `${adlar(c)[i ^ 1]} ${KART.soyad[j]}`; dolu.add(x); ekle(x, G.includes("yuz") && rastgele(s) < .5 ? yuz : birini(s, yuzleri(c).filter(x => x !== yuz))); } // adı benzeyen
  while (L.length < 4) { const y = Math.floor(rastgele(s) * KART.yuzler.length), x = `${birini(s, adlar(KART.yuzler[y]))} ${birini(s, KART.soyad)}`; if (dolu.has(x) || y === yuz || L.some(k => k.yuz === y)) continue; dolu.add(x); ekle(x, y); }
  const liste = !G.includes("calinti") ? [] : [...(hal === "calinti" ? [L[0].son] : hal === "baskasi" ? [L.at(-1).son] : []), son(), son(), son()].slice(0, 3);
  return { ad, yuz, kartlar: karistir(s, L), liste: karistir(s, liste), secili: null };
}
// Doğru cevap: kart kimin, orada mı, çalıntı mı
export function kartDogru(m) { const i = m.kartlar.findIndex(k => k.ad === m.ad && k.yuz === m.yuz && !k.parca); return { i, karar: i < 0 ? "yok" : m.liste.includes(m.kartlar[i].son) ? "parcala" : "ver" }; }
export function kartSonuc(m) { // [doğru mu, başlık, tek cümlelik açıklama]
  const d = kartDogru(m), k = m.kartlar[m.secili], a = m.kartlar[d.i]; if (m.karar === d.karar && (d.karar !== "ver" || m.secili === d.i)) return [true, "", { ver: `${m.ad} kartını aldı. Ad da yüz de tutuyordu.`, yok: m.kartlar.some(x => x.ad === m.ad && !x.parca) ? "Ad aynıydı ama yüz başkaydı. Kart onun değildi." : "Kartların hiçbiri onun değildi.", parcala: `Sonu ${a?.son} olan kart çalıntıydı, parçalandı.` }[d.karar]];
  if (m.karar === "yok") return [false, "Kartı buradaydı", `${a.ad}, sonu ${a.son}. ${d.karar === "parcala" ? "Çalıntı listesindeydi, PARÇALA'ya basacaktın." : "Ad da yüz de tutuyordu."}`];
  if (m.karar === "parcala") return [false, "Sağlam kartı parçaladın", `Sonu ${k.son} olan kart çalıntı listesinde yoktu.`]; if (k.ad !== m.ad) return [false, "Kart başkasının", `Kimlikte ${m.ad} yazıyor, verdiğin kartta ${k.ad}.`];
  return k.yuz !== m.yuz ? [false, "Kart başkasının", "Ad aynıydı ama karttaki yüz başka."] : [false, "Çalıntı kartı verdin", `Sonu ${k.son} çalıntı listesindeydi, PARÇALA'ya basacaktın.`];
}
export const sesKurallari = s => SES_KURALLARI.filter(k => k.gun <= Math.max(2, s.subeGun));
// Para bozma. sart: { yasak: [değer], enAz: { değer: tane }, enCok: tane, adet: tane }
const deg = (E, x) => E.banknotlar.indexOf(x), say = (E, el, x) => el.filter(i => E.banknotlar[i] === x).length;
export function cozum(E, s, m, el = []) { // elindekilerle başlayıp şartı tutan bir dağılım, yoksa null
  const S = m.boz.sart, yok = new Set([m.tutar, ...(S.yasak ?? [])].map(x => deg(E, x)).concat(s.genelge.yasak ?? [])), enCok = S.adet ?? S.enCok ?? 12;
  const gez = (kalan, i, L) => { if (!kalan) return bozSart(E, m, L) || el.some(x => el.filter(y => y === x).length > L.filter(y => y === x).length) ? null : L; if (i > 4 || L.length > enCok) return null; const az = el.filter(x => x === i).length; if (yok.has(i)) return az ? null : gez(kalan, i + 1, L); for (let n = Math.min(Math.max(6, az), Math.floor(kalan / E.banknotlar[i])); n >= az; n--) { const r = gez(kalan - n * E.banknotlar[i], i + 1, [...L, ...Array(n).fill(i)]); if (r) return r; } return null; }; return gez(m.tutar, 0, []);
}
export function bozSart(E, m, el) { // eldeki para neyi tutmuyor, tutuyorsa ""
  const S = m.boz.sart, t = el.reduce((a, i) => a + E.banknotlar[i], 0); if (el.includes(deg(E, m.tutar)) && !S.yasak?.includes(m.tutar)) return "Aynısını geri verme"; for (const x of S.yasak ?? []) if (say(E, el, x)) return `${x} istemiyor`;
  if (t !== m.tutar) return t < m.tutar ? `${m.tutar - t} eksik` : `${t - m.tutar} fazla`; for (const [x, n] of Object.entries(S.enAz ?? {})) if (say(E, el, +x) < n) return `En az ${n} tane ${x} olmalı`; if (S.adet && el.length !== S.adet) return `${el.length} kâğıt koydun, ${S.adet} istiyor`; if (S.enCok && el.length > S.enCok) return `En çok ${S.enCok} kâğıt`; return "";
}
// Elde ne kalırsa kalsın iş tutmuyorsa geri konacak kâğıt: önce istemediği, sonra bozdurduğunun aynısı, sonra çıkınca işi kurtaran
export function fazlasi(E, s, m, el) {
  const y = el.find(i => m.boz.sart.yasak?.includes(E.banknotlar[i]) || E.banknotlar[i] === m.tutar); if (y !== undefined) return y;
  return el.find((x, j) => cozum(E, s, m, el.filter((_, k) => k !== j))) ?? el.at(-1);
}
export const bozYazi = S => [S.adet && `Tam ${S.adet} kâğıt`, S.enCok && `En çok ${S.enCok} kâğıt`, ...Object.entries(S.enAz ?? {}).map(([x, n]) => `En az ${n} tane ${x}`), S.yasak?.length && `${[...S.yasak].sort((a, b) => b - a).join(" ve ")} yok`].filter(Boolean);
export function uret(E, s, is = isi(E, s), ders = false) {
  s.bolgeIsi[is] = (s.bolgeIsi[is] ?? 0) + 1; const Q = E.bolge_isi, m = { is, ...(ders && { ogretici: true }) };
  const n = kacinci(s, is);
  if (is === "boz") { for (let k = 0; k < BOZMA.length; k++) { const x = doner(BOZMA, n + k, 5), y = { ...m, tur: "cek", tutar: x.tutar, soz: x.soz, boz: { sart: x.sart } }; if (cozum(E, s, y)) return y; } }
  if (is === "kumbara") return { ...m, tur: "cek", tutar: 0, soz: doner(KUMBARA.sozler, n, 3), kumbara: kumbaraYap(E, s, ders) };
  if (is === "kart") return { ...m, tur: "ozel", soz: doner(KART.sozler, n, 5), ...kartYap(E, s, ders) };
  if (is === "ses") { const K = sesKurallari(s).map(k => k.kod), uygun = SESLER.filter(x => K.includes(x.kural)), x = doner(uygun, n, uygun.length % 7 ? 7 : 5), S = x.cevaplar.map((yazi, i) => ({ yazi, tur: i === x.dogru ? "makine" : i === x.insanca ? "insan" : "yanlis" })); for (let i = 2; i > 0; i--) { const j = Math.floor(rastgele(s) * (i + 1)); [S[i], S[j]] = [S[j], S[i]]; } return { ...m, tur: "ozel", soru: x.soru, secenek: S, kural: x.kural }; }
  const v = doner(VERESIYE, n, 5); return { ...m, tur: "ozel", kisi: v.kod, yuz: VERESIYE_YUZ[v.kod], ad: v.ad, istek: v.istek, soz: v.soz, defter: v.defter.map(x => [...x]) };
}
const veresiyeKisi = kod => VERESIYE.find(x => x.kod === kod);
const onde = (s, is) => { const m = s.kuyruk[0]; return s.evre === "gun" && s.asama === "hazir" && !s.ikmal && !s.makine && m?.is === is ? m : null; };
// Tepsideki i. parçaya dokunmak: para değilse ayıklanır, gerçek paraysa yerinde kalır ve köylünün sabrı azalır
export function ayikla(E, s, i) { const m = onde(s, "kumbara"), k = m?.kumbara; if (!k || k.dizildi || !(i in k.p) || k.cikan.includes(i)) return []; m.benim = true; if (copMu(k.p[i])) { k.cikan.push(i); return [{ tur: "ayiklandi", i, kod: k.p[i], no: m.no }]; } if (!m.ogretici) m.sabir -= E.bolge_isi.koy.yanlis_sabir; return [{ tur: "gercekti", i, no: m.no }]; }
// SAYDIR: arada para olmayan kaldıysa makine sıkışır, kalmadıysa paraları türüne göre dizer
export function saydir(E, s) { const m = onde(s, "kumbara"), k = m?.kumbara; if (!k || k.dizildi) return []; m.benim = true; const [i] = kalanCop(k); if (i !== undefined) { if (!m.ogretici) m.sabir -= E.bolge_isi.koy.yanlis_sabir; return [{ tur: "sikisti", i, kod: k.p[i], no: m.no }]; } k.dizildi = true; return [{ tur: "dizildi", no: m.no }]; }
export function kartSec(E, s, i) { const m = onde(s, "kart"); if (!m || !m.kartlar[i] || m.kartlar[i].parca) return []; m.benim = true; m.secili = m.secili === i ? null : i; return [{ tur: "kart_sec", i }]; }
// Kart kararı: "ver" ve "parcala" seçili kart ister. Başkasının çalıntı kartı da parçalanır, iş bitmez
export function kartKarar(E, s, karar) {
  const m = onde(s, "kart"); if (!m || !["ver", "yok", "parcala"].includes(karar) || karar !== "yok" && m.secili === null) return []; m.benim = true; const k = m.kartlar[m.secili];
  if (karar === "parcala" && m.liste.includes(k.son) && !(k.ad === m.ad && k.yuz === m.yuz)) { k.parca = true; m.secili = null; s.para += E.bolge_isi.hava.calinti_odulu; s.hesap.odul += E.bolge_isi.hava.calinti_odulu; return [{ tur: "kart_parca", son: k.son, odul: E.bolge_isi.hava.calinti_odulu }]; }
  if (karar === "yok") m.secili = null; m.karar = karar; s.asama = "gidis"; s.kalan = deger(E, s, "yurume_sn") / 2; return [{ tur: "gidis", sure: s.kalan }];
}
export const secenekler = m => m.is === "not" ? m.secenek : m.is === "ses" ? m.secenek.map(x => x.yazi) : ["YOK", "YARISI", "TAMAM"];
export const verilecek = (m, c) => c === 1 ? m.istek / 2 : c === 2 ? m.istek : 0;
// Düğmeli iş: cevap verilince adam yuvaya yürür
export function cevapla(E, s, c) { const m = onde(s, "ses") ?? onde(s, "veresiye") ?? onde(s, "not"); if (!m || !(c in secenekler(m))) return []; if (m.is === "veresiye" && s.para < verilecek(m, c)) return [{ tur: "yetmez" }]; m.cevap = c; m.benim = true; s.asama = "gidis"; s.kalan = deger(E, s, "yurume_sn") / 2; return [{ tur: "gidis", sure: s.kalan }]; }

// Gündüz işleri üç sayacı bir yere kadar doldurur; gerisi hikâyedeki seçimlerden gelir
export function sayac(E, s, k) { if ((s.gunduz[k] ?? 0) >= E.bolge_isi.tavan[k]) return; s.gunduz[k] = (s.gunduz[k] ?? 0) + 1; s[k]++; }

// Yuvaya varınca. H: kurallar.js'in para ve ihtar yardımcıları
export function bitir(E, s, m, o, { gelir, gider, ihtar, lambaYak, kat }) {
  const Q = E.bolge_isi, k = kat(E, s, m), once = s.hesap.kesinti;
  if (m.is === "not") { const y = F.yaz(s, m), prim = E.icat.malzeme[s.sube] * .2; gelir(s, "bahsis", prim); if (s.icat.sayi) s.icat.merakli += E.icat.fis_merakli; return { sonuc: "tam", prim, kesinti: 0, is: "not", fis: y?.yazi, hediye: y?.hediye }; }
  if (m.is === "boz") { const el = s.el, prim = (m.tutar * Q.meydan.oran + Q.meydan.ek + el.length * Q.meydan.tane) * k, tavan = 99; s.el = []; const buyuk = E.banknotlar.indexOf(m.tutar); s.kasa[buyuk] = Math.min(tavan, s.kasa[buyuk] + 1); gelir(s, "prim", prim); return { sonuc: "tam", prim, kesinti: 0, is: "boz", adet: el.length }; }
  if (m.is === "kumbara") { const tutar = kumbaraTutar(m.kumbara), verilen = s.el.reduce((a, i) => a + E.banknotlar[i], 0), prim = (tutar * E.prim_orani * Q.koy.carpan + m.kumbara.cikan.length * Q.koy.ayikla) * k; s.el = []; gelir(s, "prim", prim); const soz = `${dizi(m.kumbara).map(([d, n]) => `${n} x ${d}`).join(" + ")} = ${tutar} Lopa.`; return { sonuc: verilen > tutar ? "fazla" : "tam", prim, kesinti: verilen > tutar ? gider(s, "kesinti", verilen - tutar) : 0, is: "kumbara", tutar, verilen, soz }; }
  if (m.is === "kart") { const [dogru, baslik, soz] = kartSonuc(m); if (!dogru) { ihtar(E, s, o, "kart", E.kural_cezasi, { baslik, soz }); return { sonuc: "kural", prim: 0, kesinti: s.hesap.kesinti - once, is: "kart" }; } const prim = Q.hava.odul * k; gelir(s, "odul", prim); return { sonuc: "tam", prim, kesinti: 0, is: "kart", karar: m.karar, soz }; }
  if (m.is === "ses") { const t = m.secenek[m.cevap]?.tur; if (t === "makine") { gelir(s, "odul", Q.sahil.odul * k); return { sonuc: "tam", prim: Q.sahil.odul * k, kesinti: 0, is: "ses" }; } if (t === "insan") { gelir(s, "bahsis", Q.sahil.insanca); sayac(E, s, "sir"); if (s.sesHatir !== s.gun) { s.sesHatir = s.gun; sayac(E, s, "hatir"); } if (s.hileAcik) lambaYak(E, s, o); return { sonuc: "insanca", prim: 0, bahsis: Q.sahil.insanca, kesinti: 0, is: "ses" }; } ihtar(E, s, o, "ses", E.kural_cezasi, { soru: m.soru, dogru: m.secenek.find(x => x.tur === "makine").yazi, kural: m.kural }); return { sonuc: "kural", prim: 0, kesinti: s.hesap.kesinti - once, is: "ses" }; }
  const c = m.cevap, tutar = verilecek(m, c), v = veresiyeKisi(m.kisi), oder = c === 2 ? v.dogru === "TAMAM" : c === 1 && v.dogru !== "YOK"; s.para = Math.max(0, s.para - tutar); (s.borclular ??= []).push({ kisi: m.kisi, c, tutar, oder });
  if (c) return { sonuc: "veresiye", prim: 0, kesinti: 0, is: "veresiye", tutar }; if (v.dogru === "YOK") { gelir(s, "odul", Q.mahalle.yalanci_odulu); return { sonuc: "tam", prim: Q.mahalle.yalanci_odulu, kesinti: 0, is: "veresiye" }; } if (v.dogru === "TAMAM") s.hatir = Math.max(0, s.hatir - 1); return { sonuc: "kirildi", prim: 0, kesinti: 0, is: "veresiye" };
}
// Sabah: avans alanlar döner, o günün kuralı genelgeye yazılır
export function sabah(E, s, g) {
  if (s.borclular?.length) g.veresiye = s.borclular.map(b => { const gelen = b.oder ? Math.round(b.tutar * (1 + E.bolge_isi.mahalle.kar)) : 0, v = veresiyeKisi(b.kisi); s.para += gelen; if (b.oder) sayac(E, s, "hatir"); return { ad: v.ad, yazi: v.donus[["yok", "yarisi", "tamam"][b.c]], tutar: b.tutar, gelen, oder: b.oder }; }); s.borclular = [];
  kuralYaz(E, s, g);
}
// Bugün gelen kural; işi hiç görmemiş olana yürürlükteki hepsi
function kuralYaz(E, s, g) {
  if (!acik(E, s)) return; const is = isi(E, s), ilk = !s.bolgeIsi[is], bugun = L => { const x = ilk ? L : L.filter(k => k.gun === gunu(s)); return x.length ? x.map(k => k.kod) : undefined; }; if (ilk) g.bolgeIsi = is;
  if (is === "ses") g.ses = sesKurallari(s).map(k => k.kod); const x = is === "kart" ? bugun(kartKurallari(s)) : is === "kumbara" ? bugun(coplari(s)) : undefined; if (x) g[is] = x;
}
const sayi = Number.isFinite, diziMi = Array.isArray;
const yuzMu = i => Number.isInteger(i) && i >= 0 && i < KART.yuzler.length, kartSaglam = k => typeof k?.ad === "string" && typeof k.son === "string" && yuzMu(k.yuz), SAGLAM = {
  not: (E, m) => F.saglam(m), boz: (E, m) => m.tur === "cek" && !!m.boz?.sart && typeof m.boz.sart === "object" && E.banknotlar.includes(m.tutar), ses: (E, m) => diziMi(m.secenek) && m.secenek.length === 3 && m.secenek.every(x => typeof x?.yazi === "string") && typeof m.soru === "string", veresiye: (E, m) => sayi(m.istek) && !!veresiyeKisi(m.kisi) && diziMi(m.defter),
  kumbara: (E, m) => m.tur === "cek" && diziMi(m.kumbara?.p) && m.kumbara.p.every(x => KUMBARA.paralar.includes(x) || copMu(x) && Object.hasOwn(COP, x)) && diziMi(m.kumbara.cikan) && kumbaraTutar(m.kumbara) > 0,
  kart: (E, m) => typeof m.ad === "string" && yuzMu(m.yuz) && diziMi(m.kartlar) && m.kartlar.length > 0 && m.kartlar.every(kartSaglam) && diziMi(m.liste) && (m.secili === null || m.secili in m.kartlar),
};
export const saglam = (E, m) => Object.hasOwn(SAGLAM, m.is) && SAGLAM[m.is](E, m); // eski kayıttaki tartı ve bavul da burada düşer
export function dogrula(E, s, ham) { s.bolgeIsi = Object.fromEntries(Object.entries(ham.bolgeIsi && typeof ham.bolgeIsi === "object" ? ham.bolgeIsi : {}).filter(([k, n]) => Object.values(IS).includes(k) && sayi(n) && n >= 0)); s.borclular = diziMi(ham.borclular) ? ham.borclular.filter(b => veresiyeKisi(b?.kisi) && sayi(b.tutar) && b.tutar >= 0 && [0, 1, 2].includes(b.c)) : [];
  delete s.tahta; delete s.bavulKural; const g = s.genelge; if (g && typeof g === "object" && ("tahta" in g || "bavul" in g || g.bolgeIsi && !Object.values(IS).includes(g.bolgeIsi))) { for (const k of ["tahta", "bavul", "bolgeIsi"]) delete g[k]; if (s.evre === "sabah") kuralYaz(E, s, g); } }
