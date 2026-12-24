// Yolculuğun sırası ve saati: durakta uğurlama, yolda manzara, sonunda kartpostal. Çizim bilmez, yolculuk.js çizer
import { KONUSAN } from "./kisiler.js";
export const BOLGE = ["mahalle", "meydan", "sahil", "hava", "koy"];
export const AD = { mahalle: "Mahalle", meydan: "Meydan", sahil: "Sahil", hava: "Havalimanı", koy: "Köy" };
export const DEN = { mahalle: "Mahalle'den", meydan: "Meydan'dan", sahil: "Sahil'den", hava: "Havalimanı'ndan", koy: "Köy'den" };
const TANIDIK = { mahalle: ["bakkal", "okul", "firin"], meydan: ["saatci", "cicekci", "lokanta"], sahil: ["iskele", "balikci", "dondurma"], hava: ["ichat", "taksici", "otel"], koy: ["muhtar", "degirmen", "kooperatif"] };
export const SURE = { durak: 2.5, yol: 4, kart: 3.4 }; // saniye
export const FOTO = .9, KALK = 1.5; // durak: hatıra fotoğrafı, otobüsün kalkışı
export const TUMSEK = 1.2, YAKALA = 2.3, CEKTI = 2.75; // yol: tümsek, paranın yakalanışı, elin içeri girişi
export const INIS = .7, MUHUR = 1.25, FREN = 1; // kart: masaya değdiği an, mührün vurulduğu an, otobüsün durma süresi

const sinir = (x, a, b) => Math.max(a, Math.min(b, x)), metin = (x, boy, yok = "") => typeof x === "string" && x.trim() ? x.trim().slice(0, boy) : yok;
const deger = x => typeof x === "number" ? Number.isFinite(x) ? x.toLocaleString("tr-TR", { maximumFractionDigits: 1 }) : "" : metin(x, 16);
// Eksik ya da bozuk bilgi sahneyi durdurmaz: yerine makul olanı konur
export function temizle(v) {
  v = v && typeof v === "object" ? v : {}; const eski = BOLGE.includes(v.eski) ? v.eski : "mahalle", yeni = BOLGE.includes(v.yeni) && v.yeni !== eski ? v.yeni : BOLGE[(BOLGE.indexOf(eski) + 1) % BOLGE.length];
  const kim = [...new Set((Array.isArray(v.ugurlayan) ? v.ugurlayan : []).filter(k => typeof k === "string" && Object.hasOwn(KONUSAN, k)))].slice(0, 5); for (const k of TANIDIK[eski]) if (kim.length < 3 && !kim.includes(k)) kim.push(k);
  const satirlar = (Array.isArray(v.satirlar) ? v.satirlar : []).map(s => ({ ad: metin(s?.ad, 24), deger: deger(s?.deger) })).filter(s => s.ad && s.deger).slice(0, 4);
  return { eski, yeni, gun: Number.isFinite(v.gun) ? sinir(Math.round(v.gun), 1, 9999) : 1, kedi: !!v.kedi, icat: metin(v.icat, 20) || null, ugurlayan: kim, satirlar, soz: metin(v.soz, 90, `${AD[eski]} tamam, sırada ${AD[yeni]} var.`) };
}

export function kur(veri) {
  const ses = (ad, x) => ({ tur: "ses", ad, x });
  return { v: temizle(veri), i: 0, t: 0, saat: 0, k: 0, y0: 0, bitti: false, adimlar: [
    { ad: "durak", sure: SURE.durak, olay: [[0, ses("gun")], [FOTO, ses("kadran")], [KALK, ses("makine")]] },
    { ad: "yol", sure: SURE.yol, olay: [[TUMSEK, ses("sersem")], [TUMSEK + .12, ses("banknot", 0)], [YAKALA, ses("tam", 0)]] },
    { ad: "kart", sure: SURE.kart, olay: [[0, ses("ortu", 0)], [INIS, { tur: "kart" }], [MUHUR, ses("yolculuk")]] }] };
}
export const adim = o => o.adimlar[o.i];
// Yolun ne kadarı geçildi, 0-1. Otobüs düz hızla gider, yeni bölge görünürken YAVAS'tan sonra ağırlaşır, kart inerken durur. Erken atlandıysa kalan yolu hızlanıp yetişir
const YAVAS = 2.7, SON = .4, gidilen = t => t <= YAVAS ? t : t - (1 - SON) * (t - YAVAS) ** 2 / (2 * (SURE.yol - YAVAS)), TAM = gidilen(SURE.yol) + SON * FREN / 2;
export const yolda = t => gidilen(sinir(t, 0, SURE.yol)) / TAM;
export function yolPay(o) { const { ad } = adim(o); if (ad === "durak") return 0; if (ad === "yol") return yolda(o.t); const u = sinir(o.t / FREN, 0, 1); return u >= 1 ? 1 : o.y0 + (1 - o.y0) * (1 - (1 - u) ** 2); }
// Sahnenin akışı: kart inince her şey fotoğraf gibi yavaşlar
export const akis = o => adim(o).ad === "kart" ? 1 - .9 * sinir(o.t / .9, 0, 1) : 1;

// Tümsekte fırlayan banknot. Yer, ATM'nin kendi ekseninde: yuvadan çıkar, öne savrulur, rüzgâr geri getirir, adam yakalayıp içeri çeker
const YOL = [[.12, 1.62, .62], [.5, 2.75, 1.05], [.95, 3.15, .9], [.1, 3.3, 1.0], [-.75, 2.75, 1.1], [-.98, 2.2, .98]];
export const ELDE = YOL.at(-1), YUVA = [-.1, 1.6, .5];
const egri = (l, u) => { const n = l.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i, p = [l[Math.max(0, i - 1)], l[i], l[i + 1], l[Math.min(n, i + 2)]]; return [0, 1, 2].map(q => { const [a, b, c, d] = p.map(x => x[q]); return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }); };
export function banknot(t) {
  if (t < TUMSEK || t >= CEKTI) return { hal: "yok", yer: YUVA, u: 0 }; if (t < YAKALA) { const u = (t - TUMSEK) / (YAKALA - TUMSEK); return { hal: "havada", yer: egri(YOL, 1 - (1 - u) ** 1.35), u }; }
  const u = (t - YAKALA) / (CEKTI - YAKALA), e = sinir((u - .3) / .7, 0, 1) ** 1.4; return { hal: "elde", yer: ELDE.map((a, i) => a + (YUVA[i] - a) * e), u };
}

function sonraki(o, ol, sure) { if (o.i === o.adimlar.length - 1) { if (!o.bitti) { o.bitti = true; o.bekler = !!sure; ol.push(sure ? { tur: "bitti", sure } : { tur: "bitti" }); } return; } const y = yolPay(o); o.i++; o.t = 0; o.k = 0; o.y0 = y; }
const olaylar = (o, ol) => { const a = adim(o); while (o.k < a.olay.length && o.t >= a.olay[o.k][0] - 1e-9) ol.push(a.olay[o.k++][1]); };
export function ilerle(o, dt) {
  const ol = []; if (!(dt > 0)) return ol; olaylar(o, ol);
  while (dt > 0) { const a = adim(o), d = o.bitti ? dt : Math.min(dt, a.sure - o.t); o.t += d; o.saat += d; dt -= d; if (o.bitti) break; olaylar(o, ol); if (o.t >= a.sure - 1e-9) sonraki(o, ol, true); else if (d <= 0) break; }
  return ol;
}
// Dokunuş bir adım ilerletir. Kartta önce kart iner ve damgalanır, ikinci dokunuş sahneyi kapatır. Süre dolduysa (sure) kart oyuncuyu bekler
export function atla(o) { const ol = []; if (o.bitti) { if (o.bekler) { o.bekler = false; ol.push({ tur: "bitti" }); } return ol; } if (adim(o).ad === "kart" && o.t < MUHUR) { o.saat += MUHUR - o.t; o.t = MUHUR; olaylar(o, ol); } else if (adim(o).ad === "kart" && o.t < MUHUR + .75) return ol; /* Devam düğmesi gelmeden ikinci dokunuş kartı yutmasın */ else { sonraki(o, ol); if (!o.bitti) olaylar(o, ol); } return ol; }
