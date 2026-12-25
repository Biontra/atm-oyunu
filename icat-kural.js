// İcat kuralı: akşam fikir, kime, emek seçilir; ertesi gün gişedeki her doğru iş icada emek katar, her hata pürüz çıkarır; bir akşam komşuların önünde açılır.
// Gizli kural yok: dört puanın dördünün de tek sebebi var ve ekranda yazar. Çizim ve söz bilmez.
import { FIKIRLER, HAVADA, KIME, UNVAN } from "./icat-veri.js";
import { rastgele } from "./rastgele.js";
export const EMEK = 6, UYUM_PUANI = [3, 5, 8, 10], DAGILIM_PUANI = [10, 8, 6, 4, 3, 2, 1], PURUZ_TAVANI = 5;
// Defterdeki artı ve eksi: dağıtacak emek kalmadıysa artı, öbürlerinin en dolusundan bir tane alır
export function emekVer(emek, i, n) {
  const e = [...emek]; if (n < 0) { if (e[i]) e[i]--; return e; }
  if (e.reduce((a, b) => a + b) >= EMEK) { const k = e.map((x, j) => j === i ? 0 : x).reduce((en, x, j, L) => x > L[en] ? j : en, i ? 0 : 1); if (!e[k] || k === i) return e; e[k]--; }
  e[i]++; return e;
}
const kis = (x, a, b) => Math.max(a, Math.min(b, x)), sayi = (x, a, b, y) => Number.isFinite(x) ? kis(x, a, b) : y;
export const yeni = () => ({ proje: null, canli: null, sayi: 0, tuttu: 0, merakli: 0, enMerakli: 0, cita: 5, defter: {}, son: [], moda: null, raf: [] });
export const acikMi = (E, s) => s.gun >= E.icat.ilk_gun;
// Bölge açıldıkça yeni fikirler gelir
export const fikirler = s => Object.keys(FIKIRLER).filter(k => FIKIRLER[k].bolge <= s.acikBolge);
const taban = (E, s) => E.icat.malzeme[Math.max(s.sube, s.acikBolge)]; // eski bölgeye dönmek ucuzlatmaz
export const malzeme = (E, s) => s.icat.sayi ? taban(E, s) : 0; // ilk semaver Hasan'dan
export const ilkPuruz = n => Math.min(2, 1 + Math.floor(n / 3)); // n: daha önce açılan icat. Yeni icat hiç pürüzsüz başlamaz
export const hedefEmek = s => Math.min(14, 7 + s.icat.sayi);
export const uzaklik = (a, b) => a.reduce((t, x, i) => t + Math.abs(x - b[i]), 0) / 2;
export const unvan = n => UNVAN.filter(([x]) => n >= x).at(-1)[1];
const emekTam = x => Array.isArray(x) && x.length === 3 && x.every(n => Number.isInteger(n) && n >= 0) && x[0] + x[1] + x[2] === EMEK;
export function basla(E, s, { fikir, kime, emek }) {
  const I = s.icat, f = malzeme(E, s); if (s.evre !== "aksam" || s.canta || !acikMi(E, s) || I.proje || !fikirler(s).includes(fikir) || !KIME[kime] || !emekTam(emek) || s.para < f) return [];
  s.para -= f; I.proje = { fikir, kime, emek: [...emek], hedef: hedefEmek(s), dolu: [0, 0, 0], ara: 0, puruz: ilkPuruz(I.sayi), gun: 0 }; return [{ tur: "icat_basladi", fikir }];
}
export const dolu = p => p.dolu[0] + p.dolu[1] + p.dolu[2];
export const yeterli = p => !!p && dolu(p) * 2 >= p.hedef; // yarısı bitince açılabilir, beklersen daha iyi olur
// Sıradaki emek hangi işe gider, emek bitince her işe kaç tane düşmüş olur
const siradaki = (p, dolu, t) => { let is = 0; for (let i = 1; i < 3; i++) if (p.emek[i] / EMEK * (t + 1) - dolu[i] > p.emek[is] / EMEK * (t + 1) - dolu[is] + 1e-9) is = i; return is; };
export const paylar = p => { const d = [0, 0, 0]; for (let t = 0; t < p.hedef; t++) d[siradaki(p, d, t)]++; return d; };
// Gişede bir işlem bitti. n: oyuncunun işi 1, çalışanınki yarım. Emek dolduktan sonra yapılan iş pürüz giderir
function katki(p, n, o) {
  p.ara += n; while (p.ara >= 1) { p.ara--; const t = dolu(p); if (t >= p.hedef) { if (p.puruz > 0) { p.puruz--; o.push({ tur: "icat_duzeldi", kalan: p.puruz }); } continue; }
    const is = siradaki(p, p.dolu, t); p.dolu[is]++; o.push({ tur: "icat_emek", is, dolu: t + 1, hedef: p.hedef }); if (t + 1 === p.hedef) o.push({ tur: "icat_doldu" }); }
}
const puruz = (p, o) => { if (p.puruz < PURUZ_TAVANI) { p.puruz++; o.push({ tur: "icat_puruz", n: p.puruz }); } };
// Günün olaylarını dinler: ilerle'nin ürettiği listeye icadın kendi olaylarını ekler
export function izle(s, o) {
  const p = s.icat.proje; if (!p) return; for (const e of [...o]) if (e.tur === "islem") { if (e.sonuc === "tam") katki(p, e.oto ? .5 : e.bahsis > 0 ? 2 : 1, o); else if (!["hile", "insanca", "veresiye"].includes(e.sonuc) && !e.cocuk) puruz(p, o); } else if (e.tur === "stajyer_bitti") katki(p, .5, o); else if (e.tur === "kacti") puruz(p, o);
}
// Puanın kendisi. Dört tabela, dört sebep
export function puanla(s, p = s.icat.proje) {
  const F = FIKIRLER[p.fikir], u = F.uyum[p.kime], tekrar = s.icat.son.slice(-2).includes(p.fikir), d = uzaklik(p.emek, F.is), oran = Math.min(1, dolu(p) / p.hedef);
  const uyum = Math.max(1, UYUM_PUANI[u] - (tekrar ? 3 : 0)), is = DAGILIM_PUANI[d], emek = Math.max(1, Math.round(10 * oran)), pur = Math.max(1, 10 - 2 * p.puruz), fark = p.emek.map((x, i) => F.is[i] - x), az = fark.indexOf(Math.max(...fark));
  return { puanlar: [uyum, is, emek, pur], toplam: Math.round((uyum + is + emek + pur) / 4 * 10) / 10, u, tekrar, az: d ? az : -1, oran };
}
export const kat = (toplam, cita) => toplam >= cita ? 1.6 + Math.max(0, toplam - 5) * .35 : toplam >= cita - 1.5 ? 1 : .4;
export function ac(E, s) {
  const I = s.icat, p = I.proje; if (s.evre !== "aksam" || s.canta || !yeterli(p)) return []; const r = puanla(s, p), cita = I.cita, sonuc = r.toplam >= cita ? "tuttu" : r.toplam >= cita - 1.5 ? "idare" : "olmadi", modali = sonuc === "tuttu" && I.moda === p.kime;
  const rekor = I.sayi > 0 && r.toplam > Math.max(...I.raf.map(x => x.puan), 0), once = I.merakli, gelen = sonuc === "tuttu" ? Math.round((r.toplam - 4) * 4) * (modali ? 2 : 1) : sonuc === "idare" ? 3 : -Math.floor(I.merakli * .1), un = unvan(I.enMerakli);
  I.merakli = Math.max(0, once + gelen); const toplam = taban(E, s) * kat(r.toplam, cita) * (1 + Math.min(1, I.merakli / E.icat.merakli_tam)); I.canli = { fikir: p.fikir, kime: p.kime, puan: r.toplam, gelir: E.icat.gunler.map(x => Math.round(toplam * x)), gun: 0 };
  const D = I.defter[p.fikir] ??= { kime: {}, is: null, az: -1 }; D.kime[p.kime] = r.u; if (r.az < 0) { D.is = true; D.az = -1; } else if (!D.is) { D.az = r.az; D.emek = [...p.emek]; }
  I.cita = kis(I.cita + (sonuc === "tuttu" ? .5 : sonuc === "olmadi" ? -.5 : 0), 4, 8); I.sayi++; if (sonuc === "tuttu") I.tuttu++; I.son = [...I.son, p.fikir].slice(-3); I.raf = [...I.raf, { fikir: p.fikir, kime: p.kime, puan: r.toplam }].slice(-40); I.proje = null; const yeniUn = I.merakli > I.enMerakli ? unvan(I.merakli) : un; I.enMerakli = Math.max(I.enMerakli, I.merakli); if (yeniUn !== un) s.altin += E.icat.unvan_altin; // her unvanın altını bir kez
  return [{ tur: "icat_acildi", fikir: p.fikir, kime: p.kime, ...r, cita, sonuc, rekor, merakli: gelen, modali, kazanc: I.canli.gelir.reduce((a, b) => a + b, 0), unvan: yeniUn !== un ? yeniUn : null }];
}
export const vazgec = s => { if (s.evre !== "aksam" || !s.icat.proje) return []; s.icat.proje = null; return [{ tur: "icat_birakti" }]; };
// Gün sonunda sahnedeki icadın getirdiği para. İlk gün en çok, sonra ilgi azalır
export const havaKati = (hava, fikir) => HAVADA[hava]?.sever.includes(fikir) ? 1.5 : HAVADA[hava]?.sevmez?.includes(fikir) ? .5 : 1;
// Defterdeki tek satır: bakılan günlerden ilk işe yarayanı söyler. havaAd(k): k gün sonrasının havası
const KACINCI = ["Bugün", "Yarın", "Öbür gün", "Üç gün sonra"];
export function havaNotu(havaAd, fikir, gunler) { for (const k of gunler) { const h = havaAd(k), n = havaKati(h, fikir); if (n !== 1) return `${KACINCI[k]} ${HAVADA[h].ne}, ${FIKIRLER[fikir].ad.toLocaleLowerCase("tr")} ${n > 1 ? "çok" : "az"} tutar.`; } return ""; }
export function aksamGeliri(s, hava) { const c = s.icat.canli; if (s.icat.proje) s.icat.proje.gun++; if (!c || c.gun >= c.gelir.length) return 0; return Math.round(c.gelir[c.gun++] * havaKati(hava, c.fikir)); }
export const beklenen = (s, havaAd) => { const c = s.icat.canli; return c ? c.gelir.slice(c.gun).map((x, i) => Math.round(x * havaKati(havaAd(i + 1), c.fikir))) : []; }; // önündeki akşamlar, havasıyla
export const ilgi = c => c && c.gun < c.gelir.length;
// Meydan'dan sonra her dört günde bir moda değişir: o kişiler için yapılan icat iki kat meraklı getirir
export function sabah(E, s, g) { if (s.acikBolge < 1 || !acikMi(E, s) || s.gun % E.icat.moda_gun && s.icat.moda) return; const L = Object.keys(KIME).filter(k => k !== s.icat.moda); s.icat.moda = L[Math.floor(rastgele(s) * L.length)]; g.moda = s.icat.moda; }
// Bozuk ya da eski kaydı onarır
export function dogrula(E, x) {
  const y = yeni(); if (!x || typeof x !== "object") return y; const F = k => Object.hasOwn(FIKIRLER, k), Ki = k => Object.hasOwn(KIME, k), p = x.proje, c = x.canli;
  if (p && F(p.fikir) && Ki(p.kime) && emekTam(p.emek)) { const hedef = Math.round(sayi(p.hedef, 7, 14, 7)); y.proje = { fikir: p.fikir, kime: p.kime, emek: [...p.emek], hedef, dolu: [0, 1, 2].map(i => Math.round(sayi(p.dolu?.[i], 0, hedef, 0))), ara: sayi(p.ara, 0, 1, 0), puruz: Math.round(sayi(p.puruz, 0, PURUZ_TAVANI, 1)), gun: Math.round(sayi(p.gun, 0, 1e4, 0)) }; if (dolu(y.proje) > hedef) y.proje.dolu = [0, 0, 0]; }
  if (c && F(c.fikir) && Ki(c.kime) && Array.isArray(c.gelir) && c.gelir.length === E.icat.gunler.length && c.gelir.every(n => Number.isFinite(n) && n >= 0 && n < 1e6)) y.canli = { fikir: c.fikir, kime: c.kime, puan: sayi(c.puan, 1, 10, 5), gelir: [...c.gelir], gun: Math.round(sayi(c.gun, 0, c.gelir.length, 0)) };
  y.sayi = Math.round(sayi(x.sayi, 0, 1e4, 0)); y.tuttu = Math.round(sayi(x.tuttu, 0, y.sayi, 0)); y.merakli = Math.round(sayi(x.merakli, 0, 1e6, 0)); y.enMerakli = Math.round(sayi(x.enMerakli, 0, 1e6, y.merakli)); /* meraklı olayla artmışsa ondan küçük kalabilir: unvanı sıradaki icat verir */ y.cita = Math.round(sayi(x.cita, 4, 8, 5) * 2) / 2; y.moda = Ki(x.moda) ? x.moda : null; y.son = (Array.isArray(x.son) ? x.son : []).filter(F).slice(-3);
  y.raf = (Array.isArray(x.raf) ? x.raf : []).filter(r => r && F(r.fikir) && Ki(r.kime)).map(r => ({ fikir: r.fikir, kime: r.kime, puan: sayi(r.puan, 1, 10, 5) })).slice(-40);
  for (const [k, d] of Object.entries(x.defter ?? {})) if (F(k) && d && typeof d === "object") y.defter[k] = { kime: Object.fromEntries(Object.entries(d.kime ?? {}).filter(([a, b]) => Ki(a) && Number.isInteger(b) && b >= 0 && b <= 3)), is: d.is === true || null, az: [0, 1, 2].includes(d.az) ? d.az : -1, ...(emekTam(d.emek) && { emek: [...d.emek] }) };
  return y;
}
