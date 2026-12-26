// Ekonominin sınırları: bir bölge bir günde bitmez, akşamlar da boş geçmez. Oyuncular araclar/hesap.js'te, sayılar ekonomi.json'da
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as Y from "../yasam.js"; import { OYUNCU, oyna } from "../araclar/hesap.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), { ok, equal: es } = assert;
const orta = a => { const b = a.map(x => x ?? Infinity).sort((x, y) => x - y); return b[b.length >> 1]; }, depo = {};
const oyun = (ad, n, gun = 160, bolge = 5) => depo[[ad, n, gun, bolge]] ??= Array.from({ length: n }, (_, k) => oyna({ ...OYUNCU[ad], bolge }, k + 1, gun, E)), mahalle = (ad, n) => oyun(ad, n, 40, 1); // mahalle: ilk bölge bitince durur, çok tohumla denemek ucuz
const gunu = (r, b) => (r.bolge[b]?.[0] ?? Infinity) - (b ? r.bolge[b - 1][0] : 0), dk = (r, b) => r.bolge[b]?.[1] ?? Infinity;
const ara = (x, az, cok, ad) => ok(x >= az && x <= cok, `${ad}: ${x}, olması gereken ${az}-${cok}`);

test("ilk akşam bir ATM kurulur, ikincisine para yetmez; bu herkeste böyle", () => {
  for (const ad of ["makul", "usta", "yeni başlayan", "seçerek hile yapan", "hiç yanılmayan, ek gelirli"]) { const R = oyun(ad, 400, 1).map(r => r.gunler[0]), kotu = R.flatMap((g, i) => g.atm === 2 ? [] : [`tohum ${i + 1}: ${g.atm} ATM, net ${g.net}, kesinti ${g.kesinti}`]); es(kotu.length, 0, `${ad} ${kotu.slice(0, 5).join("; ")}`); if (ad.includes("ek gelirli")) continue; const cep = R.map(g => g.kalan); ok(orta(cep) <= E.subeler[0].atmler[1].fiyat, `${ad} cebinde çoğu zaman ${orta(cep)} kalıyor`); ok(Math.max(...cep) <= E.subeler[0].atmler[2].fiyat / 2, `${ad} cebinde ${Math.max(...cep)} kaldı`); }
});
test("ilk akşam aletleri bırakıp ATM'ye koşan da ikinciyi alamaz: gişe, reklam ve salon birlikte yetmez", () => { const hizli = { ...OYUNCU["hiç yanılmayan, ek gelirli"], atmci: true }, sakin = { ...hizli, oku: 2, dokunus: .5, incele: .9, evrak: .5, alet: 1.6 }; /* sakin olan ilk gün daha çok mesai alır */ for (const [ad, o] of Object.entries({ hizli, sakin })) { const kotu = []; for (let k = 1; k <= 400; k++) { const g = oyna(o, k, 1, E).gunler[0]; if (g.atm > 2) kotu.push(`tohum ${k}: net ${g.net}`); } es(kotu.length, 0, `${ad} ${kotu.slice(0, 5).join("; ")}`); } });
test("ilk gün kesinti ilk ATM'nin parasına dokunmaz, ertesi gün dokunur", () => {
  const fiyat = E.subeler[0].atmler[1].fiyat, fazla = (gun, para) => { const s = K.yeniOyun(E, 7); K.ilerle(E, s, .01); Object.assign(s, { gun, para, gelen: 50, gelecek: 1e9, gunKalan: 1e6, kuyruk: [{ no: 9, tur: "cek", tutar: 10, sabir: 90, hal: "", onde: 0 }] }); K.banknotEkle(E, s, 0); K.ver(E, s); for (let t = 0; t < 2; t += .05) K.ilerle(E, s, .05); es(s.hesap.islem, 1); return s.hesap.kesinti; };
  es(fazla(1, fiyat - 5), 0); const az = fazla(1, fiyat + 2); ok(az > 0 && az < 4, String(az)); es(fazla(1, 1000), E.ihtar_tavani); es(fazla(2, fiyat - 5), E.ihtar_tavani);
});
/* Asıl hedef 115 dakikaydı, tutmuyor: bir gün akşamıyla 108 saniye sürüyor, 62 günde en çok 112 dakika eder. Günü uzatmak oyunu bekletmek olurdu, sınır onun için 108 */
test("makul oyuncu: Mahalle 7-9 gün ve 11-15 dakika, sonrakiler giderek uzun, hepsi 50-62 gün ve en az 108 dakika", () => {
  const M = mahalle("makul", 60), R = oyun("makul", 7); ara(orta(M.map(r => gunu(r, 0))), 7, 9, "Mahalle gün"); ara(orta(M.map(r => dk(r, 0))), 11, 15, "Mahalle dakika");
  [[7, 9], [9, 11], [10, 13], [11, 14], [12, 16]].forEach(([az, cok], b) => ara(orta(R.map(r => gunu(r, b))), az, cok, E.subeler[b].ad + " gün")); ara(orta(R.map(r => r.bolge[4][0])), 50, 62, "toplam gün"); ara(orta(R.map(r => dk(r, 4))), 108, 130, "toplam dakika");
});
test("bir akşamda iki ATM kurmak nadirdir, her ATM en az bir buçuk günlük iş", () => {
  for (const ad of ["makul", "usta"]) for (const r of oyun(ad, ad === "makul" ? 7 : 5)) { const cift = r.gunler.filter((g, i) => r.gunler[i - 1]?.sube === g.sube && g.atm - r.gunler[i - 1].atm > 1); ok(cift.length <= 1, `${ad}: ${cift.length} akşam iki ATM birden`); if (ad === "makul") ok(cift.every(g => g.sube), "Mahalle'de hiç olmaz"); }
  /* bir günlük iş: kira, yemek, malzeme ve hırsızdan sonra kenara konabilen para */ const R = oyun("makul", 7); E.subeler.forEach((S, b) => { const gun = R.reduce((t, r) => t + gunu(r, b), 0) / R.length, kenar = (S.atmler.reduce((t, a) => t + a.fiyat, 0) + S.basamaklar.reduce((t, x) => t + x[0], 0)) / gun; S.atmler.slice(b ? 1 : 2).forEach(a => ok(a.fiyat >= kenar * 1.5, `${a.ad} ${a.fiyat}, günde kenara konan ${kenar.toFixed(0)}`)); });
});
test("makul oyuncuda boş akşam en çok üçte bir, arka arkaya en çok iki", () => {
  const G = oyun("makul", 7).flatMap(r => r.gunler); ok(G.filter(g => !g.alis).length * 3 <= G.length, "boş akşam üçte biri geçti");
  for (const r of oyun("makul", 7)) { let ust = 0, enCok = 0; for (const g of r.gunler) enCok = Math.max(enCok, ust = g.alis ? 0 : ust + 1); ok(enCok <= 2, `arka arkaya ${enCok}`); }
});
test("Hasan'ın gösterdiğini alan oyuncu ilk üç yerde hiçbir akşam eli boş dönmez, son ikisinde en çok üçte bir", () => {
  const R = [1, 2, 3, 4].map(i => oyna({ ...OYUNCU.makul, kucuk: true }, i)), G = R.flatMap(r => r.gunler), pay = b => { const g = G.filter(x => x.sube === b); return g.filter(x => !x.alis && !x.kucuk).length / g.length; };
  for (const b of [0, 1, 2]) ok(pay(b) <= .05, `${E.subeler[b].ad} ${pay(b).toFixed(2)}`); for (const b of [3, 4]) ok(pay(b) <= 1 / 3, `${E.subeler[b].ad} ${pay(b).toFixed(2)}`);
});
test("usta Mahalle'yi 5 günden, reklam izleyen, hile yapan, kapatıp bekleyen ve her yolu deneyen 4 günden önce bitiremez", () => {
  const erken = (ad, n, gun) => { const kotu = mahalle(ad, n).flatMap((r, i) => gunu(r, 0) >= gun ? [] : [`tohum ${i + 1}: ${gunu(r, 0)}. gün`]); es(kotu.length, 0, `${ad} ${kotu.slice(0, 6).join(", ")}`); };
  for (const ad of ["usta", "yalnız ATM alan usta", "hiç yanılmayan"]) erken(ad, 80, 5);
  for (const ad of ["hiç yanılmayan, ek gelirli", "her yolu deneyen usta"]) erken(ad, 110, 4); for (const ad of ["reklam izleyen", "herkese hile yapan", "zekâsıyla hile yapan", "seçerek hile yapan", "kapatıp bekleyen", "her işe koşan"]) erken(ad, 40, 4);
  for (const r of oyun("her yolu deneyen usta", 4)) for (let b = 1; b < 5; b++) ok(gunu(r, b) >= 4, `${E.subeler[b].ad} ${gunu(r, b)} günde`);
});
test("yeni başlayan takılmaz: Mahalle en çok 14 gün, bütün oyun makulün en çok 1,8 katı", () => {
  const Y60 = mahalle("yeni başlayan", 60).map(r => gunu(r, 0)), R = oyun("yeni başlayan", 5), m = orta(oyun("makul", 7).map(r => r.bolge[4][0])); ara(orta(Y60), 8, 13, "Mahalle"); ok(Y60.filter(g => g > 14).length <= 3, `14 günü geçen ${Y60.filter(g => g > 14).length} / 60`); for (const r of R) { ok(r.s.mudur); ok(r.bolge[4][0] <= m * 1.8, `${r.bolge[4][0]} gün, makul ${m}`); }
});
test("dersten sonra gişeye bakmayan yarım saatte Mahalle'yi bitiremez", () => { for (const r of oyun("dersten sonra bakmayan", 4)) es(r.bolge.length, 0); });
test("kazancın çoğu gişeden gelir: kurulu ATM'ler ile icat en çok yarısı", () => {
  const G = oyun("makul", 7).flatMap(r => r.gunler); for (let b = 0; b < 5; b++) { const L = G.filter(g => g.sube === b), top = f => L.reduce((t, g) => t + f(g), 0), oran = top(g => g.kalem.sube + g.kalem.icat) / top(g => Object.values(g.kalem).reduce((a, x) => a + x, 0)); ok(oran <= .5, `${E.subeler[b].ad} ${oran.toFixed(2)}`); }
});
test("oyunu kapatıp açmak para basmaz: bir günde en çok iki saatlik, o da kurulu ATM'lerin payı", () => {
  const sa = 3600e3, s = Object.assign(K.yeniOyun(E, 3), { evre: "aksam", gun: 4, para: 0, kuyruk: [], atm: [3, 0, 0, 0, 0] }), G = K.digerGelir(E, s); let r = K.ac(E, K.paketle(s, 0), 9 * sa); const ilk = r.cevrimdisi; ok(ilk > 0 && ilk <= G, `${ilk} / ${G}`);
  for (let i = 0; i < 5; i++) { r = K.ac(E, K.paketle(r.s, 0), 9 * sa); es(r.cevrimdisi, 0); } es(r.s.para, ilk); r.s.canta = 0; K.sabahGec(E, r.s); ok(K.ac(E, K.paketle(r.s, 0), 9 * sa).cevrimdisi > 0, "ertesi gün yine gelir");
  es(K.ac(E, K.paketle(Object.assign(K.yeniOyun(E, 3), { takili: { ekip: true } }), 0), 9 * sa).cevrimdisi, 0, "başka ATM yoksa sen yokken kazanan da yok"); const { cevrimSaat, ...eski } = s; ok(K.ac(E, JSON.stringify({ surum: 4, simdi: 0, s: eski }), sa).cevrimdisi > 0, "eski kayıtta da çalışır");
});
test("bir kez fazla para vermek bütün günü silmez", () => {
  const s = K.yeniOyun(E, 7); K.ilerle(E, s, .01); Object.assign(s, { para: 1000, gelen: 50, gelecek: 1e9, gunKalan: 1e6, kuyruk: [{ no: 9, tur: "cek", tutar: 10, sabir: 90, hal: "", onde: 0 }] }); K.banknotEkle(E, s, 0); K.ver(E, s); for (let t = 0; t < 2; t += .05) K.ilerle(E, s, .05); es(s.hesap.islem, 1); ok(s.hesap.kesinti > 0 && s.hesap.kesinti <= E.ihtar_tavani, String(s.hesap.kesinti));
});
test("bölge büyüdükçe iş de ceza da büyür, birbirine oranı değişmez", () => {
  const kat = E.subeler.map((_, b) => K.bolgeKati(E, { sube: b })); es(kat[0], 1); for (let b = 1; b < 5; b++) ok(kat[b] > kat[b - 1], kat.join());
  const dene = (b, tutar, ver) => { const s = K.yeniOyun(E, 7); K.ilerle(E, s, .01); Object.assign(s, { sube: b, acikBolge: b, para: 1000, gelen: 50, gelecek: 1e9, gunKalan: 1e6, kuyruk: [{ no: 9, tur: "cek", tutar, sabir: 90, hal: "", onde: 0 }] }); K.banknotEkle(E, s, E.banknotlar.indexOf(ver)); K.ver(E, s); for (let t = 0; t < 1.5; t += .05) K.ilerle(E, s, .05); return s.hesap; };
  const a = dene(0, 100, 100), z = dene(4, 100, 100); ok(Math.abs(z.prim / a.prim - kat[4]) < 1e-6); ok(Math.abs(z.mesai / a.mesai - kat[4]) < 1e-6); ok(dene(4, 10, 200).kesinti > dene(0, 10, 200).kesinti);
});
test("fiyatlar okunur: ATM, alet, ev ve kıyafet beşin katı, yüzü geçince onun katı; bölge içinde artar", () => {
  const yuvarlak = f => f % (f > 100 ? 10 : 5) === 0; for (const S of E.subeler) { const A = S.atmler.slice(1).map(a => a.fiyat), B = S.basamaklar.map(b => b[0]); for (const f of [...A, ...B]) ok(yuvarlak(f), `${S.ad} ${f}`); for (const L of [A, B]) for (let i = 1; i < L.length; i++) ok(L[i] >= L[i - 1], `${S.ad} ${L}`); }
  for (const e of E.yasam.evler) ok(yuvarlak(e.fiyat), e.ad); for (const [k, x] of Object.entries(E.kisisel.esyalar)) if (x.fiyat) ok(yuvarlak(x.fiyat), k);
});
test("küçük harcama ana hedefi yemez: karnını doyurmak günlük kazancın beşte birini, kira üçte birini geçmez", () => {
  const G = oyun("makul", 7).flatMap(r => r.gunler); E.subeler.forEach((S, b) => { const net = orta(G.filter(g => g.sube === b).map(g => g.net)), s = { sube: b }, ucuz = Math.min(...[...Y.yemekler(E, s, "azik"), ...Y.yemekler(E, s, "sofra")].map(y => y.fiyat)), kira = S.atmler.reduce((t, a) => t + a.kira, 0); ok(ucuz <= net / 5, `${S.ad} yemek ${ucuz}, gün ${net}`); ok(kira <= net / 3, `${S.ad} kira ${kira}, gün ${net}`); ok(kira >= net * .03, `${S.ad} kirası hissedilmiyor: ${kira}, gün ${net}`); S.atmler.forEach(a => ok(a.gelir > a.kira, a.ad)); });
});
test("doğru biten iş en az 1 Lopa: ekranda +0 yazmaz, en küçük çekimde de", () => {
  for (let b = 0; b < 5; b++) { const s = K.yeniOyun(E, 7); K.ilerle(E, s, .01); Object.assign(s, { sube: b, acikBolge: b, para: 1000, gelen: 50, gelecek: 1e9, gunKalan: 1e6, kuyruk: [{ no: 9, tur: "cek", tutar: 10, sabir: 90, hal: "", onde: 0 }] }); K.banknotEkle(E, s, E.banknotlar.indexOf(10)); let L = K.ver(E, s); for (let t = 0; t < 1.5; t += .05) L = [...L, ...K.ilerle(E, s, .05)]; const o = L.find(x => x.tur === "islem"); es(o.sonuc, "tam"); ok(o.prim >= 1, `${E.subeler[b].ad} ${o.prim}`); }
  for (let i = 1; i < 3; i++) { const s = oyna(OYUNCU.makul, i, 12, E).s; ok(s.para >= 0); }
});
