// Gece oyunlarını üç yapay oyuncuyla kural dosyasından oynatır: kazanma oranı ve ortalama süre. Çizim yok
// node araclar/gece-olc.js [oyun | gorev] [oyun sayısı]   gorev: hikâyedeki görevler kendi verisi ve seviyesiyle
import * as KA from "../kacis-kural.js"; import * as SA from "../saklan-kural.js"; import * as ES from "../eslestir-kural.js"; import * as DA from "../daire-kural.js";
import { pathToFileURL } from "node:url"; import { GOREVLER } from "../hikaye-veri.js";

// tepki: gördüğüne karar verme süresi (sn), hata: gözden kaçırma oranı, sapma: zıplama anındaki şaşma, dusun: hamle arası (sn)
export const EL = {
  yavas: { tepki: .5, hata: .06, sapma: .12, karar: .55, dusun: 2.3, goz: .93, akil: .5 },
  orta: { tepki: .36, hata: .035, sapma: .09, karar: .62, dusun: 1.7, goz: .96, akil: .7 },
  usta: { tepki: .24, hata: .012, sapma: .06, karar: .7, dusun: 1.2, goz: .99, akil: .92 },
};
const zar = tohum => { let z = (Math.abs(tohum * 7919 + 13) % 2147483646) + 1; const r = () => (z = z * 16807 % 2147483647) / 2147483647; r(); r(); return r; };

export function kacis(tohum, seviye, veri, el) {
  const o = KA.kur(tohum, seviye, veri), e = EL[el], r = zar(tohum), dt = 1 / 30; let sira = -1, gormez = false, an = 0, gordu = 0;
  while (!o.bitti && o.t < 200) {
    let k = o.si2 ?? 0; while (k < o.siralar.length && o.siralar[k] <= o.yol - .9) k++; o.si2 = k; const z0 = o.siralar[k];
    if (k !== sira) { sira = k; gormez = r() < e.hata; an = o.z.zipla / 2 + (r() + r() + r() - 1.5) * 2 * e.sapma; gordu = o.t + e.tepki * (.7 + .6 * r()); }
    const s = o.engeller.filter(x => x.sira === k), kalan = (z0 - o.yol) / KA.hizi(o), ne = i => s.find(x => x.iz === i), esya = o.esyalar.find(x => !x.alindi && x.z > o.yol + .6); let git = o.iz;
    if (esya && (k >= o.siralar.length || esya.z < z0 + 1 || kalan > 1.6)) git = esya.iz;
    if (k < o.siralar.length && kalan < e.karar) { const puan = i => (ne(i)?.tur === "yuksek" ? 9 : ne(i) ? 1 : 0) + Math.abs(i - o.iz) * .2 - (esya?.iz === i ? 1.1 : 0); git = [0, 1, 2].sort((a, b) => puan(a) - puan(b))[0]; }
    if (o.t >= gordu && (!gormez || kalan < -.05)) { if (git !== o.iz) KA.dokun(o, git); const q = ne(o.iz); if (q?.tur === "alcak" && o.zip < 0 && q.z > o.yol && (q.z - o.yol) / KA.hizi(o) < an) KA.dokun(o, o.iz); }
    KA.ilerle(o, dt);
  }
  return { kazandi: o.evre === "vardi" && KA.derece(o) > 0, sure: o.t };
}

export function saklan(tohum, seviye, veri, el) {
  const o = SA.kur(tohum, seviye, veri), e = EL[el], r = zar(tohum), dt = .05, tepki = e.tepki * .75, lag = Math.round(tepki / dt), kopya = x => x.map(a => ({ ...a })), gecmis = []; let son = 0, durak = -1, dalgin = false;
  while (!o.bitti && o.t < 200) {
    gecmis.push([kopya(o.polisler), kopya(o.kopekler), kopya(o.lambalar)]); if (gecmis.length > lag + 1) gecmis.shift();
    if (o.t - son > tepki) {
      if (o.gizli && o.yer !== durak) { durak = o.yer; dalgin = r() < e.hata * 2; } // dalgınlık saklandığı yer başına bir kez
      const [pl, kp, lm] = gecmis[0], L = o.z.menzil + SA.FENER, gor = pl.filter(p => p.x > o.x - 2.6 && p.x < o.x + 6.4), sonraki = x => o.yerler.find(y => y.x > x + .5)?.x ?? o.boy;
      const acik = h => { const s = (h - o.x) / SA.HIZ; return (o.gizli && dalgin) || gor.every(p => p.x > o.x ? p.yon > 0 ? p.hal === "yuru" && p.x > o.x + 2 && p.x + s * o.z.hiz > h + 1.2 : p.x - L - s * o.z.hiz > h : p.yon < 0 ? p.x < o.x - 1.2 : p.x + L < o.x - .2) && [...kp, ...lm].every(q => q.x < o.x || q.x > h || !(q.acik || q.haber)); };
      if (o.basili) { let yer = o.yerler[0]; for (const y of o.yerler) if (Math.abs(y.x - o.x) < Math.abs(yer.x - o.x)) yer = y; const yakin = Math.abs(yer.x - o.x), tehdit = gor.some(p => (o.x - p.x) * p.yon > 0 ? Math.abs(o.x - p.x) < L + 1.3 : p.x > o.x && p.x < o.x + 2); if ((yakin < .35 && !acik(sonraki(yer.x))) || (tehdit && yakin < o.z.erisim * .9)) { SA.birak(o); son = o.t; } }
      else if (o.gizli ? acik(sonraki(o.x)) : o.yer === null && (o.t < 1 ? acik(sonraki(o.x)) : true)) { SA.bas(o); son = o.t; }
    }
    SA.ilerle(o, dt);
  }
  return { kazandi: o.kazandi, sure: o.t };
}

export function eslestir(tohum, seviye, veri, el) {
  const o = ES.kur(tohum, seviye, veri), e = EL[el], r = zar(tohum); let bekle = e.dusun;
  while (!o.bitti && o.t < 300) {
    if (!o.sonuc && o.mesgul <= 0 && (bekle -= .1) <= 0) {
      const gr = ES.gruplar(o), dalgin = r() < { yavas: .3, orta: .15, usta: .03 }[el]; const y = dalgin && gr.length ? gr[Math.floor(r() * gr.length)][0] : ES.enIyi(o);
      ES.dokun(o, ...y); bekle = e.dusun * (.7 + .6 * r());
    }
    ES.ilerle(o, .1);
  }
  return { kazandi: o.sonuc === "kazandi", sure: o.t };
}

export function daire(tohum, seviye, veri, el) {
  const o = DA.kur(tohum, seviye, veri), e = EL[el], r = zar(tohum), sec = l => l[Math.floor(r() * l.length)], gorulen = [], ol = []; const gec = sn => { for (let i = 0; i < sn / .1 && o.evre !== "bitti"; i++) ol.push(...DA.ilerle(o, .1)); };
  const dusun = () => gec(e.dusun * (.7 + .6 * r())), n = o.ipucu.liste.length;
  gec(2 + 1.4 * n * e.dusun / 1.7);
  for (let tur = 0; tur < 40 && o.evre === "bina"; tur++) {
    const acik = o.daireler.filter(d => !d.denendi); let aday = null; for (const d of acik) { gec(.22 * n * e.dusun / 1.7); if (o.ipucu.liste.map(k => DA.uyar(o, d, k) === r() < e.goz).every(Boolean)) { aday = d; break; } }
    DA.daireyeDokun(o, (aday ?? sec(acik)).no); while (o.evre === "bina" && o.adam.hedef !== null) gec(.1); dusun();
  }
  while (o.evre === "giris") gec(.1); let okunan = 0;
  while (o.evre === "oda") {
    for (; okunan < ol.length; okunan++) if (ol[okunan].tur === "ilk") gorulen.length = 0; // ikinci arama: eski sıcaklıklar geçersiz
    if (o.bekle > 0) { gec(.1); continue; }
    const { esyalar } = o.oda, acik = esyalar.filter(q => q.acilan < q.goz), uyan = r() > e.akil ? acik : acik.filter(q => gorulen.every(([k, isi, fark], i) => { const u = DA.uzaklik(q, esyalar[k]), once = i && DA.uzaklik(q, esyalar[gorulen[i - 1][0]]); return isi ? DA.isiSinifi(u) === isi : !i || !fark || fark === "ayni" || (fark === "yakin") === u < once; })), h = sec(uyan.length ? uyan : acik);
    if (veri.sakin) { let sabir = r() < e.hata * 6 ? 0 : 200; while (sabir-- > 0 && o.evre === "oda" && (o.gurultu + o.z.gurultu * 1.3 > .98 || o.donuk > 0)) gec(.1); }
    dusun(); const once = ol.length; DA.esyayaDokun(o, h.no); while (o.evre === "oda" && (o.oda.adam.hedef !== null || o.oda.adam.is)) gec(.1);
    const a = ol.slice(once).find(q => q.tur === "acildi"); if (a) gorulen.push([a.esya, a.isi, a.fark]);
  }
  const sure = o.t; gec(5); return { kazandi: o.kazandi, sure };
}

export const OYUN = { kacis, saklan, eslestir, daire };
// Görevlerde geçen verilerin temsilcisi; koşunun iki hâli var: kovalayanlı ve kovalayansız
export const VERI = {
  kacis: { topla: "banknot", hedef: 40, kovalayan: "kopek", boy: 420 }, kovasiz: { topla: "simit", hedef: 44, kovalayan: null, boy: 430 },
  saklan: { polis: 1, boy: 54 }, saklan2: { polis: 2, boy: 58 },
  eslestir: { tur: "esya", hedef: [{ cesit: "dugme", adet: 20 }, { cesit: "makara", adet: 14 }], hamle: 20, kilit: 2 }, eslestir3: { tur: "esya", hedef: [{ cesit: "kumas", adet: 22 }, { cesit: "makara", adet: 20 }, { cesit: "dugme", adet: 16 }], hamle: 25, kilit: 4 },
  daire: { ipucuSayisi: 2, sakin: false }, sakin: { ipucuSayisi: 3, sakin: true },
};
export const olc = (oyun, seviye, veri, el, n = 80) => { let k = 0, s = 0; for (let i = 1; i <= n; i++) { const x = OYUN[oyun](i * 7919, seviye, veri, el); k += x.kazandi; s += x.sure; } return { oran: Math.round(k / n * 100), sure: Math.round(s / n) }; };

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [, , yalniz, n = 60] = process.argv;
  console.log("oyun (veri)      sv |  yavaş   orta   usta  (kazanma % / saniye)");
  const satir = (ad, oyun, s, veri) => console.log(ad.padEnd(14), String(s).padStart(4), " |", Object.keys(EL).map(el => { const x = olc(oyun, s, veri, el, +n); return `${x.oran}/${x.sure}`.padStart(7); }).join(""));
  if (yalniz === "gorev") for (const g of Object.values(GOREVLER).filter(g => OYUN[g.oyun]).sort((a, b) => a.oyun.localeCompare(b.oyun) || a.seviye - b.seviye)) satir(g.oyun, g.oyun, g.seviye, g.veri);
  for (const [ad, veri] of Object.entries(VERI)) { const oyun = ad === "kovasiz" ? "kacis" : ad === "sakin" ? "daire" : ad.replace(/\d/, ""); if (yalniz && oyun !== yalniz) continue;
    for (const s of [0, 2, 4, 6, 8]) satir(ad, oyun, s, veri); }
}
