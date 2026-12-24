// Hızlı tur: 60 saniyede kaç kişiye para verirsin? Yalnız para verme işi; tutarlar gitgide zorlaşır, doğru verdikçe seri uzar ve küçük ek süre gelir.
// Kendi durumunu kurar, oyuncunun kaydını ne okur ne yazar. Çizim bilmez; sayılar ekonomi.json "hizli" bölümünde, gişenin kuralları kurallar.js'te
import * as K from "./kurallar.js"; import { rastgele } from "./rastgele.js";
export const ANAHTAR = "atm-oyunu-hizli"; // rekorun tarayıcıdaki yeri, asıl kayıttan ayrı
export const ILK_NO = 900000; // sahne müşteriyi numarasından tanır: asıl oyundakilerle karışmasın. Arka arkaya turlarda no kaldığı yerden sürer
const enAz = (E, x) => E.banknotlar.reduce(([n, k], b) => [n + Math.floor(k / b), k % b], [0, x])[0];
// n. müşterinin parası en az kaç banknotla çıkar
export const kagitSayisi = (E, n) => { const i = E.hizli.basamak.findIndex(x => n < x); return (i < 0 ? E.hizli.basamak.length : i) + 1; };
function tutarSec(E, t) { const k = kagitSayisi(E, t.gelen), L = Array.from({ length: 99 }, (_, i) => (i + 1) * 10).filter(x => enAz(E, x) === k && x !== t.sonTutar); return t.sonTutar = L[Math.floor(rastgele(t) * L.length)]; }
function sirala(E, t) { const { s } = t; while (s.kuyruk.length < E.hizli.kuyruk) { const m = { no: t.no++, tur: "cek", tutar: tutarSec(E, t), sabir: E.musteri_sabri_sn, hal: "", onde: 0 }; if (t.gelen < t.ders) m.ogretici = true; t.gelen++; s.kuyruk.push(m); } }
// Gişe hep aynı: kaset dolu, adam dinç, gün bitmez, kendiliğinden müşteri ve olay gelmez
function sabitle(E, s) { Object.assign(s, { gunKalan: 500, gunBoy: 1000, gelecek: 1e9, para: 0, enerji: 100, kasa: E.banknotlar.map((_, i) => Math.max(1, E.kaset_adedi - s.el.filter(x => x === i).length)) }); }
// ders: hiç oynamamış kişiye ilk iki müşteride ne yapacağı gösterilir. bilir: asıl kayıtta öğrendikleri, ipucu tekrar çıkmasın
export function kur(E, { tohum = 1, ders = false, bilir = {}, no = ILK_NO } = {}) {
  const s = Object.assign(K.yeniOyun(E, tohum), { kuyruk: [], gelen: 99, kasetOgrendi: true, ...bilir }), t = { s, no, tohum: tohum | 0, kalan: E.hizli.sure_sn, ek: 0, gelen: 0, ders: ders ? 2 : 0, sonTutar: 0, kisi: 0, yanlis: 0, kacan: 0, seri: 0, enUzun: 0, bitti: false };
  sabitle(E, s); sirala(E, t); return t;
}
export function ilerle(E, t, dt) {
  if (t.bitti) return []; const { s } = t, H = E.hizli, on = s.kuyruk[0], o = []; if (!on?.ogretici) t.kalan = Math.max(0, t.kalan - dt); // öğrenirken süre akmaz
  if (t.kalan <= 0 && s.asama !== "gidis") { t.bitti = true; return [{ tur: "tur_bitti" }]; } // yoldaki para sayılır
  if (on && !on.ogretici && s.asama !== "gidis") on.sabir -= dt * (E.musteri_sabri_sn / H.sabir_sn - 1); // ekrandaki sabır çubuğu tam başlar, burada çabuk biter
  sabitle(E, s); for (const q of K.ilerle(E, s, dt)) {
    if (q.tur === "islem") { const dogru = q.sonuc === "tam"; let ek = 0; if (dogru) { t.kisi++; t.seri++; t.enUzun = Math.max(t.enUzun, t.seri); if (t.kalan > 0) { ek = Math.min(H.ek_sn, H.ek_en_cok_sn - t.ek); t.ek += ek; t.kalan += ek; } } else { t.yanlis++; t.seri = 0; } q.hizli = { ek, seri: t.seri }; }
    else if (q.tur === "kacti") { t.kacan++; t.seri = s.seri = 0; } o.push(q);
  }
  sabitle(E, s); sirala(E, t); return o;
}
const say = x => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0;
export function rekorOku(yazi) { let x = null; try { x = JSON.parse(yazi); } catch { /* kayıt yok ya da bozuk */ } return { kisi: say(x?.kisi), seri: say(x?.seri) }; }
export const sonuc = (t, rekor) => ({ kisi: t.kisi, seri: t.enUzun, yeni: t.kisi > rekor.kisi, rekor: { kisi: Math.max(t.kisi, rekor.kisi), seri: Math.max(t.enUzun, rekor.seri) } });
