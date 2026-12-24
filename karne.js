// Bölge karnesi: her bölgede geçen gün, müşteri, kazanç ve yakalanan sahte. Otobüsle giderken kartpostala yazılır
import { JURI } from "./icat-veri.js";
export const BOLGE_KISISI = ["cayci", "saatci", "derya", "riza", "anne"];
const bos = () => ({ gun: 0, musteri: 0, kazanc: 0, sahte: 0 }), ALAN = Object.keys(bos());
export const yeni = () => BOLGE_KISISI.map(bos);
export const dogrula = L => yeni().map((b, i) => { const x = Array.isArray(L) ? L[i] : null; for (const a of ALAN) if (Number.isFinite(x?.[a]) && x[a] > 0) b[a] = Math.round(x[a]); return b; });
export function yaz(s) { const k = s.karne[s.sube], h = s.hesap; k.gun++; k.musteri += h.islem; k.kazanc += Math.max(0, Math.round(h.net)); k.sahte += h.sahte; }
// [yardım ettin, zarar verdin, karar vermeden gittin]
const SOZ = [
  ["Hasan'ın listesi hâlâ taburenin altında duruyor.", "Hasan'ın kahvesi bu sabah bomboştu.", "Çay parasını taburenin üstüne bıraktım."],
  ["Vahit kulede, saat bir dakika bile şaşmadı.", "Kuledeki akıllı saat bu sabah yine durdu.", "Kule arkamdan altıyı çaldı."],
  ["Derya son kez \"kartınızı alınız\" dedi, sonra güldü.", "ATM'ler hâlâ Derya'nın sesiyle konuşuyor. Derya yok.", "Otobüse cebimde deniz kabuğuyla bindim."],
  ["Rıza hâlâ uyuyor. Uçağı başka pilot kaldırdı.", "Rıza'nın uçağı bugün de yanlış şehre indi.", "Kalkış panosunda benim adım yazmıyordu."],
];
const sayi = x => x.toLocaleString("tr-TR");
export function kartpostal(E, s, i) {
  const k = s.karne[i], kisi = BOLGE_KISISI[i], hal = s.bayrak.includes("yardim_" + kisi) ? 0 : s.bayrak.includes("zarar_" + kisi) ? 1 : 2;
  const satirlar = [["Geçen gün", k.gun], ["Para verdiğin kişi", k.musteri], ["Kazandığın", k.kazanc, " Lopa"], ["Yakaladığın sahte", k.sahte]].filter(x => x[1] > 0).map(([ad, n, son = ""]) => ({ ad, deger: sayi(n) + son }));
  return { satirlar, soz: SOZ[i]?.[hal] ?? "", ugurlayan: [...hal === 1 ? [] : [kisi], ...JURI[i].filter(x => x !== kisi)].slice(0, 4) };
}
