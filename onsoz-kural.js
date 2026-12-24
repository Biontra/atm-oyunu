// Giriş hikâyesi: siteye ilk girenin gördüğü kısa film. Sırası, yazıları ve kimin nerede durduğu burada; çizim bilmez, onsoz.js ve giris.js çizer
import { an, RAF, YUVA } from "./giris-kural.js";
export const PLAN = [
  { ad: "vitrin", sn: 3.5, soz: "Lopa Bankası'nın yeni ATM'si. Onu yapay zekâ çalıştırıyor." },
  { ad: "ovgu", sn: 2.5, kim: "Müşteri", soz: "Makineye bak, parayı kendi saydı!" },
  { ad: "kapak", sn: 3.4, soz: "Aslında içinde makine yok. Sen varsın." },
  { ad: "faks", sn: 4.8, kim: "Sen", soz: "Yani parayı ben mi vereceğim? Elimle?" },
  { ad: "goz", sn: 2.5, kim: "Müşteri", soz: "İçeride biri mi var?" },
  { ad: "bip", sn: 2.2, kim: "Sen", soz: "Bip. Bip." },
  { ad: "kule", sn: 3.2, soz: "Tek sen değilsin. Kuledeki saati de biri elle çeviriyor." },
  { ad: "ses", sn: 2.8, soz: "Konuşan ATM'nin sesi de kayıt değil." },
  { ad: "pilot", sn: 3.2, soz: "Otomatik pilot iki gündür uyumadı." },
];
export const HIZ = 1.35; // film bu hızla akar: 28 saniyelik hareket 21 saniyede biter
export const ATLA_EN_AZ = .25; // hızlı çift dokunuş iki sahne atlamasın
export const kur = () => ({ i: 0, t: 0, bitti: false });
export const sahnesi = o => PLAN[Math.min(o.i, PLAN.length - 1)];
const gecis = o => { o.t = 0; o.i++; if (o.i < PLAN.length) return [{ tur: "onsoz", i: o.i }]; o.i = PLAN.length - 1; o.t = PLAN[o.i].sn; o.bitti = true; return [{ tur: "onsoz_bitti" }]; };
export function ilerle(o, dt) { if (o.bitti) return []; o.t += dt * HIZ; return o.t >= PLAN[o.i].sn ? gecis(o) : []; }
export const atla = o => o.bitti || o.t < ATLA_EN_AZ ? [] : gecis(o);
export function bitir(o) { if (o.bitti) return []; o.i = PLAN.length - 1; o.t = PLAN[o.i].sn; o.bitti = true; return [{ tur: "onsoz_bitti" }]; }

const ara = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a))); export const yum = (x, a, b) => { x = ara(x, a, b); return x * x * (3 - 2 * x); };
const BOS = { i: 2, tur: 1, t: 0, musteri: -5.4, yurur: 0, donuk: 0, basar: 0, uzat: 0, sevin: 0, adam: YUVA, yon: 1, kosu: 0, irkil: 0, uzan: 0, it: 0, sil: 0, alarm: 0, para: "raf", cikis: 0, ekran: 0 };
// Kapak 1. sahnede kapalı, "kapak"ta önce titrer, sonra öne devrilir: 0 kapalı, 1 yerde
export const kapakAci = t => { const u = ara(t, .45, 1.05); return u < 1 ? u * u * u : 1 - Math.abs(Math.sin(ara(t, 1.05, 1.45) * Math.PI)) * .05 * (1 - ara(t, 1.05, 1.45)); };
// ATM'nin önünde geçen sahnelerde herkesin duruşu: giriş ekranındaki an() ile aynı alanlar, üstüne filmin ekledikleri
// egil: müşteri yuvaya eğilir, robot: adam makine taklidi yapar, kagit: faks ne kadar çıktı, bak: adam nereye bakar, yakin: kamera (0 bütün kabin, 1 adamın dibi), sag: kameranın sağa kayması
export function poz(ad, t) {
  const f = { kapak: 1, egil: 0, robot: 0, kagit: 0, sen: 0, bak: "", yakin: 0, sag: 0 };
  if (ad === "vitrin") return { ...an(.25 + t * .95), ...f, kapak: 0, yakin: .04 * yum(t, 0, 3.5) };
  if (ad === "ovgu") return { ...an(3.6 + t * .62), ...f, kapak: 0, yakin: .04 };
  if (ad === "kapak") return { ...an(5.03 + t * .55), ...f, sil: yum(t, 1.15, 1.45) * (1 - yum(t, 2.35, 2.6)), adam: .12, kapak: kapakAci(t), sen: yum(t, 1.5, 1.75), bak: "biz", yakin: .04 + .36 * yum(t, 1.1, 2.2) };
  if (ad === "faks") return { ...BOS, ...f, adam: .12 + .2 * yum(t, .1, .5), kagit: yum(t, .15, 1.5), bak: t < 2.9 ? "kagit" : "biz", irkil: Math.sin(Math.PI * ara(t, .1, .45)) * .6, musteri: -5.4 + 2.6 * yum(t, 3.2, 4.4), yurur: ara(t, 3.2, 3.3) * (1 - ara(t, 4.25, 4.4)), sag: .42 * yum(t, 0, .8) * (1 - yum(t, 3.1, 4.3)), yakin: .4 + .42 * yum(t, 0, .8) - .5 * yum(t, 3.1, 4.3) };
  if (ad === "goz") return { ...BOS, ...f, musteri: -2.8, egil: yum(t, .05, .6), kagit: 1 - yum(t, 0, .3), adam: .32 - .3 * yum(t, .5, .8), yon: -1, irkil: Math.sin(Math.PI * ara(t, .45, .85)), robot: yum(t, 1.35, 1.5), alarm: t > .4 ? 1 : 0, sag: -1.7 * yum(t, 0, .5), yakin: .32 + .1 * yum(t, 0, .7) };
  return { ...BOS, ...f, musteri: -2.8, egil: 1 - yum(t, 1.45, 1.9), adam: .02, yon: -1, robot: 1, sag: -1.7 + .75 * yum(t, 0, .6), yakin: .42 + .1 * yum(t, 0, .6) };
}
