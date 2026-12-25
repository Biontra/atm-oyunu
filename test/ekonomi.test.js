// Ekonominin sınırları: bir bölge bir günde bitmez, akşamlar da boş geçmez. Oyuncular araclar/hesap.js'te, sayılar ekonomi.json'da
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as Y from "../yasam.js"; import { OYUNCU, oyna } from "../araclar/hesap.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), { ok, equal: es } = assert;
const orta = a => { const b = a.map(x => x ?? Infinity).sort((x, y) => x - y); return b[b.length >> 1]; }, depo = {};
const oyun = (ad, n, gun = 160) => depo[ad + n + "/" + gun] ??= Array.from({ length: n }, (_, k) => oyna(OYUNCU[ad], k + 1, gun, E));
const gunu = (r, b) => (r.bolge[b]?.[0] ?? Infinity) - (b ? r.bolge[b - 1][0] : 0), dk = (r, b) => r.bolge[b]?.[1] ?? Infinity;
const ara = (x, az, cok, ad) => ok(x >= az && x <= cok, `${ad}: ${x}, olması gereken ${az}-${cok}`);

test("ilk akşam bir ATM kurulur, ikincisine para yetmez; bu herkeste böyle", () => {
  for (const ad of ["makul", "usta", "yeni başlayan", "her yolu deneyen usta"]) { const R = oyun(ad, 40, 1).map(r => r.gunler[0]); for (const g of R) es(g.atm, 2, `${ad} ${JSON.stringify(g)}`); if (ad === "her yolu deneyen usta") continue; const cep = R.map(g => g.kalan); ok(orta(cep) <= E.subeler[0].atmler[1].fiyat, `${ad} cebinde çoğu zaman ${orta(cep)} kalıyor`); ok(Math.max(...cep) <= E.subeler[0].atmler[2].fiyat / 3, `${ad} cebinde ${Math.max(...cep)} kaldı`); }
});
test("makul oyuncu: Mahalle 7-9 gün, sonrakiler giderek uzun, hepsi 50-62 gün ve en az 108 dakika", () => {
  const R = oyun("makul", 7); ara(orta(R.map(r => dk(r, 0))), 11, 15, "Mahalle dakika");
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
test("usta Mahalle'yi 5 günden, reklam izleyen, hile yapan, kapatıp bekleyen ve her yolu deneyen 4 günden önce bitiremez", () => {
  for (const r of [...oyun("usta", 5), ...oyun("yalnız ATM alan usta", 5, 12)]) ok(gunu(r, 0) >= 5, `usta ${gunu(r, 0)} günde`);
  for (const ad of ["reklam izleyen", "herkese hile yapan", "zekâsıyla hile yapan", "seçerek hile yapan", "kapatıp bekleyen", "her işe koşan", "her yolu deneyen usta"]) for (const r of oyun(ad, 5, 14)) ok(gunu(r, 0) >= 4, `${ad} ${gunu(r, 0)} günde`);
  for (const r of oyun("her yolu deneyen usta", 4)) for (let b = 1; b < 5; b++) ok(gunu(r, b) >= 4, `${E.subeler[b].ad} ${gunu(r, b)} günde`);
});
test("yeni başlayan takılmaz: Mahalle en çok 14 gün, bütün oyun makulün en çok 1,8 katı", () => {
  const R = oyun("yeni başlayan", 5), m = orta(oyun("makul", 7).map(r => r.bolge[4][0])); ara(orta(R.map(r => gunu(r, 0))), 8, 14, "Mahalle"); for (const r of R) { ok(r.s.mudur); ok(r.bolge[4][0] <= m * 1.8, `${r.bolge[4][0]} gün, makul ${m}`); }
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
