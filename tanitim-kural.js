// Oyunu ilk kez açana çaycı Hasan anlatır: burası neresi, sen kimsin, neyin ne olduğu. Her dokunuş bir cümle ilerletir, kendi kendine geçmez, atlanmaz.
// Sırası, cümleleri, kimin nerede durduğu ve kameranın neye baktığı burada; çizim bilmez. Sonra gişedeki eğitim başlar (egitim-kural.js)
import { an, YUVA } from "./giris-kural.js";
import { kapakAci, yum } from "./onsoz-kural.js";
export const PLAN = [
  { ad: "selam", soz: "Hoş geldin evladım! Ben çaycı Hasan." },
  { ad: "sir", soz: "Bu ATM'de on bir yıl ben oturdum. Herkes yapay zekâ sandı." },
  { ad: "icerde", soz: "Kapağın arkasında insan var. Artık o insan sensin!" },
  { ad: "ekran", soz: "Müşteri kaç para istediğini bu ekrana yazar." },
  { ad: "raf", soz: "Paralar rafta. Alır, bu delikten uzatırsın." },
  { ad: "bip", soz: "Öksürürsen \"bip\" de. Seni makine sansınlar." },
  { ad: "ev", soz: "Alt kat da evin. Vardiya bitince orada dinlenirsin." },
  { ad: "haydi", soz: "Para birikince yeni ATM kurarız. Haydi, müşteri geldi!" },
];
export const ATLA_EN_AZ = .3; // hızlı çift dokunuş iki cümle atlamasın
export const kur = () => ({ i: 0, t: 0, bitti: false });
export const adimi = o => PLAN[Math.min(o.i, PLAN.length - 1)].ad;
export const ilerle = (o, dt) => { o.t += dt; return []; };
export function atla(o) { if (o.bitti || o.t < ATLA_EN_AZ) return []; if (o.i + 1 < PLAN.length) { o.i++; o.t = 0; return [{ tur: "tanitim", i: o.i }]; } o.bitti = true; return [{ tur: "tanitim_bitti" }]; }

// Bakılan yer: [x, y, yakınlık]. 1 bütün kabin, büyüdükçe yaklaşır. dar: işaretlenecek kutunun köşeleri, en: ekran köşesinin payı
const GENEL = [-.2, 1.86, 1.02], EKRAN = [-1.35, 2.36, 1.95], IC = [.62, 2.3, 1.75], DELIK = [-.5, 2.3, 1.75], EV = [.62, .92, 1.75];
const KUTU = { ekran: [[-.86, 2.4, -.58], [-.86, 3.04, .58]], raf: [[.1, 1.8, -.4], [1.78, 2.42, -.2]], delik: [[-.9, 1.98, -.5], [-.6, 2.34, .5]], ev: [[-.6, .16, .7], [1.93, 1.36, .7]] };
const BOS = { i: 2, tur: 1, t: 0, musteri: -5.4, yurur: 0, donuk: 0, basar: 0, uzat: 0, sevin: 0, adam: .12, yon: 1, kosu: 0, irkil: 0, uzan: 0, it: 0, sil: 0, alarm: 0, para: "raf", cikis: 0, ekran: 0, kapak: 1, egil: 0, robot: 0, sen: 0, bak: "", hasan: 0, el: "", odak: GENEL, kutu: null };
export function poz(ad, t) {
  if (ad === "selam") return { ...BOS, kapak: 0, hasan: 1, el: "salla" };
  if (ad === "sir") return { ...BOS, kapak: 0, hasan: 1, el: "kapak" };
  if (ad === "icerde") return { ...BOS, kapak: kapakAci(t), hasan: 1, el: t < 1 ? "kapak" : "icerisi", sen: yum(t, 1.35, 1.6), bak: "biz" };
  if (ad === "ekran") return { ...BOS, musteri: -1.78, ekran: 1, basar: Math.max(0, Math.sin(t * 9)) * (t < 1.4 ? 1 : 0), uzat: yum(t, 0, .3), odak: EKRAN, kutu: KUTU.ekran, bak: "disari" };
  if (ad === "raf") { const c = t % 5.2, rafta = c < 1.5; return { ...BOS, ...an(1.75 + c * .62), odak: rafta ? IC : DELIK, kutu: rafta ? KUTU.raf : KUTU.delik }; } // koşar, desteyi alır, yuvaya iter; kamera onunla gider
  if (ad === "bip") return { ...BOS, adam: .3, robot: 1, odak: IC };
  if (ad === "ev") return { ...BOS, odak: EV, kutu: KUTU.ev, bak: "biz" };
  return { ...BOS, hasan: 1, el: "salla", bak: "biz" };
}
export { YUVA };
