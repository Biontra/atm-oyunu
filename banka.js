// İkinci perde: kendi bankan. Bölümler gerçek saatle açılır, aralarda kredi masası, sonunda dört son. Çizim bilmez, saati dışarıdan alır
import { BANKA, BOLUMLER, KARARLAR, KREDILER, SAHNELER, SONLAR } from "./hikaye-veri.js";
import { etkile, hal, sart, yardim } from "./anlati.js";
const SAAT = 3600e3, B = BANKA.bolumler, KARAR = ["olmaz", "az", "ver"], sayi = Number.isFinite;
export const ayar = { hiz: 1 }; // ?perde2 denemesinde saat hızlı akar
export const kurulur = s => s.mudur && !s.banka && s.bayrak.includes("banka_acik");
export function kur(E, s, ad, simdi) { if (!kurulur(s) || !(ad in BANKA.adlar)) return []; s.banka = { ad, t0: simdi, enGec: simdi, bolum: -1, sahne: -1, kisalan: 0, krediler: [] }; return [{ tur: "banka_kuruldu", ad: BANKA.adlar[ad] }]; }
export const adi = s => BANKA.adlar[s.banka?.ad] ?? "";
// Sıradaki bölüm açık mı, değilse kaç ms kaldı. Telefonun saati geri alınırsa zaman geri gitmez
export function durum(s, simdi) { const b = s.banka; if (!b) return null; b.enGec = Math.max(b.enGec, simdi); const n = b.bolum + 1, gecen = (b.enGec - b.t0) * ayar.hiz, kalan = n < B.length ? Math.max(0, B[n].saat * SAAT - gecen) / ayar.hiz : 0; return { n, bitti: n >= B.length, acik: n < B.length && kalan <= 0, kalan, saat: gecen / SAAT }; }
// Yük: istenen ve eski borç, aylık kazancın kaç katı. Sözü deftere uymayan bir basamak düşer
export function dogru(k) { const yuk = (k.tutar + k.borc) / k.gelir, n = yuk <= 3 ? 2 : yuk <= 6 ? 1 : 0; return KARAR[Math.max(0, n - (k.yalan ? 1 : 0))]; }
export const verilecek = (k, c) => c === "ver" ? k.tutar : c === "az" ? Math.round(k.tutar / 2) : 0;
const bul = kod => KREDILER.find(k => k.kod === kod);
export const masadakiler = s => !s.banka ? [] : KREDILER.filter(k => k.bolum === s.banka.bolum && !s.banka.krediler.some(x => x.kod === k.kod));
export function kararVer(E, s, kod, c) {
  const k = masadakiler(s).find(x => x.kod === kod); if (!k || !KARAR.includes(c)) return []; const tutar = verilecek(k, c); if (s.para < tutar) return [{ tur: "yetmez" }];
  s.para -= tutar; s.banka.krediler.push({ kod, c, tutar }); etkile(E, s, k.etki[c]); return [{ tur: "kredi", kod, c, tutar }];
}
// Yeni bölüme girince eski krediler kapıdan döner
export function bolumeGir(E, s, simdi) {
  const d = durum(s, simdi); if (!d?.acik || masadakiler(s).length) return []; const donus = [];
  for (const x of s.banka.krediler) { if (x.gelen !== undefined) continue; const k = bul(x.kod), hak = dogru(k), isabet = hak === x.c; x.gelen = x.tutar ? Math.round(x.tutar * (1 + BANKA.oranlar[hak][x.c])) : 0; x.isabet = isabet; s.para += x.gelen + (isabet ? BANKA.isabet : 0); donus.push({ ...x, ad: k.ad, kim: k.kim, yazi: k.donus[x.c], ucret: isabet ? BANKA.isabet : 0 }); }
  s.banka.bolum = d.n; s.banka.kisalan = 0; return [{ tur: "bolum", n: d.n, donus }];
}
// Biten her gün sıradaki bölümü biraz öne çeker
export function gunBitti(s) { const b = s.banka; if (!b || b.bolum < 0 || b.kisalan >= BANKA.gunTavan) return; b.kisalan += BANKA.gunKisaltir; b.t0 -= BANKA.gunKisaltir * SAAT / ayar.hiz; }
// Sen yokken bütün ATM'lerin saatte getirdiği
export const saatlik = E => BANKA.atmPayi * E.subeler.reduce((t, S) => t + S.atmler.reduce((a, x) => a + x.gelir, 0), 0);
// Son ekran: beş kişiye ne yaptığın, bankandaki son iki kararın, bir de sayılar
export const kararlar = s => [...BOLUMLER.filter(b => b.kisi).map(b => b.soz[hal(s, b.kisi)]), ...Object.keys(KARARLAR).filter(k => s.bayrak.includes(k)).slice(-2).map(k => KARARLAR[k])];
// Bölüm bir kişiye aitse ve ona yardım ettiysen "iyi" sahnesi oynar
export function bolumSahnesi(s) { if (!s.banka || s.banka.sahne >= s.banka.bolum) return null; const n = s.banka.bolum, b = B[n], x = b.iyi && s.bayrak.includes("yardim_" + b.kisi) ? b.iyi : b.zarar && s.bayrak.includes("zarar_" + b.kisi) ? { ...b, satirlar: [[b.kisi, b.zarar], ...b.satirlar.slice(1)] } : b; return { ad: "bolum-" + n, baslik: b.ad, satirlar: x.satirlar, secim: x.secim, gorulunce: sahneGoruldu }; } // seçim yapıldığı an görülmüş sayılır, sayfa kapanırsa para ikinci kez gitmez
const sahneGoruldu = s => { s.banka.sahne = s.banka.bolum; };
// Baştan başlayan görülen sonları yanında götürür
export const bastan = (yeni, eski) => Object.assign(yeni, { sonlar: [...eski?.sonlar ?? []] });
// ?perde2 denemesi: oyunu bitirmiş, bankasını açmak üzere olan oyuncu. Bir saat beş saniyede geçer, kaydı ayrıdır
export function ornekKayit(E, s) { const son = E.subeler.length - 1; return Object.assign(s, { evre: "aksam", gun: 40, subeGun: 9, sube: son, acikBolge: son, atm: E.subeler.map(S => S.atmler.length), basamak: E.subeler[son].basamaklar.length, takili: Object.fromEntries(E.subeler[son].basamaklar.map(b => [b[1], true])), mudur: true, para: 1500, altin: 6, islem: 900, kuyruk: [], canta: 0, enerji: 90, isler: [...E.isler.sira], gordu: SAHNELER.filter(x => x.yer !== "banka").map(x => x.ad), bayrak: ["banka_acik", "yardim_cayci", "yardim_saatci", "zarar_derya", "yardim_riza", "zarar_anne"], hatir: 7, sir: 5, kir: 2 }); }
// ---- Sonlar
const sayisi = (s, k) => k.yardim ? yardim(s) : s[Object.keys(k)[0]];
export const sonlar = (E, s) => SONLAR.map(x => ({ ...x, acik: sart(E, s, x.kosul), eksik: x.eksik?.replace("{n}", sayisi(s, x.kosul)) }));
export function sonSec(E, s, kod) { const x = sonlar(E, s).find(x => x.kod === kod); if (!x?.acik) return null; if (!s.sonlar.includes(kod)) s.sonlar.push(kod); return x; }
export function dogrula(s, ham) {
  s.sonlar = Array.isArray(ham.sonlar) ? ham.sonlar.filter(k => SONLAR.some(x => x.kod === k)) : []; const b = ham.banka;
  s.banka = b && typeof b === "object" && b.ad in BANKA.adlar && [b.t0, b.enGec, b.bolum].every(sayi) && b.bolum >= -1 && b.bolum < B.length && Array.isArray(b.krediler) ? { ad: b.ad, t0: b.t0, enGec: b.enGec, bolum: Math.floor(b.bolum), sahne: sayi(b.sahne) ? Math.floor(b.sahne) : -1, kisalan: sayi(b.kisalan) ? b.kisalan : 0, krediler: b.krediler.filter(x => bul(x?.kod) && KARAR.includes(x.c) && sayi(x.tutar) && x.tutar >= 0) } : null;
}
