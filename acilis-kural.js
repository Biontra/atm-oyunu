// Açılışın sırası ve saati: örtü çekilir, icat çalışır, dört komşu puan verir, ortalama sayılır. Çizim bilmez, acilis.js çizer
export const BOLGE = ["mahalle", "meydan", "sahil", "hava", "koy"], KOMSU = 4;
export const SURE = { giris: .9, ortu: 1.3, icat: 1.7, sonuc: 2.9 }, CEVIR = .3, DONUS = .75, SAYIM = 1.3; // saniye: adımlar, tabelanın dönmeye başladığı an ve dönüşü, ortalamanın sayılışı
const sinir = (x, a, b) => Math.max(a, Math.min(b, x)), sayi = (x, a, b, yok) => Number.isFinite(x) ? sinir(x, a, b) : yok, onda = x => Math.round(x * 10) / 10, metin = (x, boy, yok = "") => typeof x === "string" && x.trim() ? x.trim().slice(0, boy) : yok;
export const yaz = p => String(onda(p)).replace(".", ","); // 7.3 -> 7,3

// Eksik ya da bozuk bilgi sahneyi durdurmaz: yerine makul olanı konur
export function temizle(v) {
  v = v && typeof v === "object" ? v : {}; const l = Array.isArray(v.juri) ? v.juri : [], yedek = sayi(v.toplam, 1, 10, 5);
  const juri = Array.from({ length: KOMSU }, (_, i) => { const j = l[i] ?? {}; return { ad: metin(j.ad, 24, "Komşu"), kim: j.kim && typeof j.kim === "object" ? j.kim : null, puan: onda(sayi(j.puan, 1, 10, Math.round(yedek))), soz: metin(j.soz, 80) }; });
  const toplam = onda(sayi(v.toplam, 0, 10, juri.reduce((a, j) => a + j.puan, 0) / KOMSU)), cita = onda(sayi(v.cita, 0, 10, 5));
  return { fikir: metin(v.fikir, 20, "cay"), bolge: BOLGE.includes(v.bolge) ? v.bolge : "mahalle", ad: metin(v.ad, 28, "Yeni icat"), juri, toplam, cita, sonuc: ["tuttu", "idare", "olmadi"].includes(v.sonuc) ? v.sonuc : toplam < cita ? "olmadi" : toplam < 7.5 ? "idare" : "tuttu", rekor: !!v.rekor, merakli: Math.round(sayi(v.merakli, 0, 9999, 20)) };
}
// Puanın yüze ve gövdeye vuruşu
export const tavir = p => p >= 9 ? "zipla" : p >= 7 ? "sevin" : p > 3 ? "eh" : "salla";
export const kazandi = v => v.toplam >= v.cita;
// Öteki oyunlarla aynı ölçek: 0 olmadı, 1 idare, 2 tuttu, 3 rekor kırdı ya da çok yüksek
export const derece = v => !kazandi(v) ? 0 : v.sonuc !== "tuttu" ? 1 : v.rekor || v.toplam >= 9 ? 3 : 2;
// Uzun söz biraz daha durur; en uzun dört sözle bile bütün sahne 16 saniyeyi geçmez
export const sozSure = s => sinir(1.85 + (s.length - 24) * .015, 1.85, 2.3);

export function kur(veri) {
  const v = temizle(veri), ses = (ad, x) => ({ tur: "ses", ad, x });
  const adimlar = [{ ad: "giris", sure: SURE.giris, olay: [[0, ses("davul", SURE.giris)]] }, { ad: "ortu", sure: SURE.ortu, olay: [[.2, ses("ortu", 0)]] }, { ad: "icat", sure: SURE.icat, olay: [] },
    ...v.juri.map((j, i) => ({ ad: "juri" + i, jur: i, sure: sozSure(j.soz), olay: [[CEVIR, ses("tabela", j.puan)]] })),
    { ad: "sonuc", sure: SURE.sonuc, olay: [[0, ses("davul", SAYIM)], [SAYIM, kazandi(v) ? ses("alkis", derece(v)) : ses("olmadi", 0)]] }];
  return { v, adimlar, i: 0, t: 0, saat: 0, k: 0, bas: { giris: 0 }, bitti: false };
}
export const adim = o => o.adimlar[o.i], sureler = o => o.adimlar.reduce((a, x) => a + x.sure, 0);
// Adım başlayalı kaç saniye oldu; başlamadıysa -1. Atlanan adımın hareketi yarıda kesilmez, kendi saatinde biter
export const gecen = (o, ad) => ad in o.bas ? o.saat - o.bas[ad] : -1;
// Ortalamanın o an görünen değeri
export function sayac(o) { const a = adim(o); if (a.ad !== "sonuc") return 0; const u = sinir(o.t / SAYIM, 0, 1); return u >= 1 ? o.v.toplam : onda(o.v.toplam * (1 - (1 - u) ** 2.2)); }
export const sayildi = o => adim(o).ad === "sonuc" && o.t >= SAYIM;

function sonraki(o, ol) { if (o.i === o.adimlar.length - 1) { if (!o.bitti) { o.bitti = true; ol.push({ tur: "bitti", kazandi: kazandi(o.v), derece: derece(o.v) }); } return; } o.i++; o.t = 0; o.k = 0; o.bas[adim(o).ad] = o.saat; }
const olaylar = (o, ol) => { const a = adim(o); while (o.k < a.olay.length && o.t >= a.olay[o.k][0]) ol.push(a.olay[o.k++][1]); };
export function ilerle(o, dt) {
  const ol = []; if (!(dt > 0)) return ol; olaylar(o, ol);
  while (dt > 0) { const a = adim(o), kalan = o.bitti ? Infinity : a.sure - o.t, d = Math.min(dt, kalan); o.t += d; o.saat += d; dt -= d; if (!o.bitti) { olaylar(o, ol); if (o.t >= a.sure - 1e-9) sonraki(o, ol); } if (o.bitti && dt > 0) { o.t += dt; o.saat += dt; dt = 0; } }
  return ol;
}
// Dokunuş: bir sonraki adım. Son adımda önce sayım tamamlanır, ikinci dokunuş kapatır
export function atla(o) { const ol = []; if (o.bitti) return ol; if (adim(o).ad === "sonuc" && o.t < SAYIM) { o.saat += SAYIM - o.t; o.t = SAYIM; olaylar(o, ol); } else { sonraki(o, ol); if (!o.bitti) olaylar(o, ol); } return ol; }
