// Verilen söz: akşam bir esnaf yarın kaç para çekeceğini ve nasıl istediğini söyler. Ertesi gün gişene gelir ama isteğini bir daha söylemez, aklında tutarsın.
// Kural burada, çizim bilmez. Tutarsan dostluk ve bahşiş gelir, unutursan ceza yok
import { KAPIDA, KISILER } from "./hikaye-veri.js"; import { bolgeKati, deger } from "./kurallar.js";
export const ILK_GUN = 6, ARA = 2;
const lik = i => el => el.length > 0 && el.every(x => x === i), kac = (i, n) => el => el.filter(x => x === i).length >= n;
// tut(eldeki banknot sıraları). Sıra: 200, 100, 50, 20, 10
export const DILEK = {
  yirmi: { soz: "hepsi yirmilik olsun", kisa: "hepsi yirmilik", sitem: "Hepsi yirmilik olsun demiştim. Neyse, sağ ol.", kaset: 3, tutar: [80, 100, 120, 140, 160], tut: lik(3) },
  on: { soz: "hepsi onluk olsun", kisa: "hepsi onluk", sitem: "Onluk istemiştim ya. Neyse, sağ ol.", kaset: 4, tutar: [40, 50, 60, 70], tut: lik(4) },
  elli: { soz: "hepsi ellilik olsun", kisa: "hepsi ellilik", sitem: "Ellilik istemiştim. Canın sağ olsun.", kaset: 2, tutar: [150, 200, 250], tut: lik(2) },
  ikion: { soz: "içinde en az iki onluk olsun", kisa: "en az iki onlukla", sitem: "İki onluk istemiştim. Unuttun demek.", kaset: 4, tutar: [120, 170, 220], tut: kac(4, 2) },
};
// Kasete sığan istek: eldeki banknot kasetten çoksa o söz tutulamaz
const sigar = (E, s, ad, tutar) => ad === "ikion" || tutar / E.banknotlar[DILEK[ad].kaset] <= deger(E, s, "kaset_adedi");
const karma = (...x) => { let h = 2166136261; for (const n of x) { h = Math.imul(h ^ (Math.floor(n) & 0xffff), 16777619); h ^= h >>> 13; } return h >>> 0; };
const kod = (E, s, sahip) => (KAPIDA[E.subeler[s.sube].kod] ?? {})[sahip] ?? sahip;
// Bu akşam söz isteyen esnaf: { yer, kim, dilek, tutar } ya da null. Aynı akşam hep aynı kişi
export function teklif(E, s) {
  if (s.evre !== "aksam" || s.gun < ILK_GUN || s.siparis || s.gun - s.sozGun < ARA) return null;
  const L = E.subeler[s.sube].atmler.slice(0, s.atm[s.sube]).map(a => a.sahip).filter(x => kod(E, s, x) !== "cayci" && KISILER[kod(E, s, x)]); if (!L.length) return null;
  const h = karma(s.tohum, s.gun, s.sube), yer = L[h % L.length], ad = Object.keys(DILEK)[(h >>> 5) % 4], T = DILEK[ad].tutar.filter(x => sigar(E, s, ad, x));
  return { yer, kim: kod(E, s, yer), dilek: ad, tutar: T[(h >>> 9) % T.length] };
}
export const istek = t => `Yarın geleceğim, ${t.tutar} Lopa çekeceğim ama ${DILEK[t.dilek].soz}.`;
export const kisaca = t => `Yarın ${t.tutar} Lopa, ${DILEK[t.dilek].kisa}. Aklında tut`;
export function sozVer(E, s) { const t = teklif(E, s); if (!t) return []; s.siparis = { ...t, sube: s.sube, gun: s.gun + 1 }; s.sozGun = s.gun; return [{ tur: "soz_verildi", kim: t.kim }]; }
// Gündüz: günün ortasında gelir. İstediği kaset o gün yasaksa ya da sıkışmışsa ertesi güne kalır
export function sirada(E, s, kapali = []) { const p = s.siparis, D = DILEK[p?.dilek]; if (!p || p.sube !== s.sube || p.gun > s.gun || s.gunKalan >= s.gunBoy * .82 || s.gunKalan < s.gunBoy * .22 || kapali.includes(D.kaset) || !sigar(E, s, p.dilek, p.tutar)) return false; return p.dilek === "ikion" || p.tutar / E.banknotlar[D.kaset] >= (s.genelge.enAz ?? 0); }
export const eskidi = s => !!s.siparis && s.gun > s.siparis.gun + 2; // gelemediği günler uzarsa vazgeçer
export function uret(s) { const { kim, dilek, tutar } = s.siparis; s.siparis = null; return { tur: "cek", tutar, kim, dilek, benim: true }; } // benim: yardımcın karışmaz, söz senin
export const KARSILA = "Ben geldim. Konuştuğumuz gibi olsun.";
// İşlem bitince: { tuttu, kim, soz, bahsis }
export function bitir(E, s, m, el, tam) {
  const tuttu = tam && DILEK[m.dilek].tut(el), bahsis = tuttu ? Math.round(Math.max(E.siparis.en_az, m.tutar * E.siparis.bahsis) * bolgeKati(E, s)) : 0; if (tuttu) { s.dost[m.kim] = (s.dost[m.kim] ?? 0) + 2; s.sozTuttu++; }
  s.hesap.soz = { kim: m.kim, tuttu }; const dogru = DILEK[m.dilek].tut(el); return { tur: "soz_bitti", kim: m.kim, tuttu, bahsis, soz: tuttu ? "Unutmamışsın! Sana güvenilir." : !el.length ? "Çok bekledim, sonra uğrarım." : dogru ? "Banknotlar istediğim gibi ama hesap tutmadı." : DILEK[m.dilek].sitem };
}
export const yeni = () => ({ siparis: null, sozGun: 0, sozTuttu: 0 });
export const mSaglam = m => m.kim === undefined || !!KISILER[m.kim] && Object.hasOwn(DILEK, m.dilek);
export function dogrula(s) {
  const p = s.siparis; if (!(p && typeof p === "object" && KISILER[p.kim] && Object.hasOwn(DILEK, p.dilek) && DILEK[p.dilek].tutar.includes(p.tutar) && [p.gun, p.sube].every(Number.isInteger))) s.siparis = null;
  for (const k of ["sozGun", "sozTuttu"]) if (!Number.isInteger(s[k]) || s[k] < 0) s[k] = 0; const h = s.hesap?.soz; if (h && !(KISILER[h.kim] && typeof h.tuttu === "boolean")) delete s.hesap.soz;
}
