// Mini oyunların zorluğu oyuncuya göre: herkes kolaydan başlar, iyi oynadıkça zorlaşır, zorlanınca gevşer
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as O from "../oyun-kural.js"; import { SEVIYELER, oyna } from "../araclar/eller.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), { equal: es, deepEqual: des, ok } = assert, OYUNLAR = ["yagmur", "kule", "kasa"];
const aksam = ek => Object.assign(K.yeniOyun(E, 1), { evre: "aksam", canta: 0, jeton: 1, ...ek });
const derece = (k, puan) => E.oyunlar[k].esik.filter(x => puan >= x).length;

test("yeni oyuncu her oyuna en kolay seviyeden başlar", () => { for (const k of OYUNLAR) es(K.oyunSeviyesi(aksam(), k), 0); });
test("en iyi ödül bir basamak yükseltir, ödülsüz oyun bir basamak düşürür, arası yerinde sayar", () => {
  const son = (bas, d) => { const s = aksam({ seviyeler: { kule: bas } }); K.oyunBitti(E, s, "kule", d ? E.oyunlar.kule.esik[d - 1] : 0); return K.oyunSeviyesi(s, "kule"); };
  des([0, 1, 2, 3].map(d => son(3, d)), [2, 3, 3, 4]); es(son(0, 0), 0); es(son(O.EN_ZOR, 3), O.EN_ZOR);
});
test("her oyunun seviyesi ayrı", () => { const s = aksam(); K.oyunBitti(E, s, "yagmur", 99); ok(K.oyunSeviyesi(s, "yagmur") > 0); des([K.oyunSeviyesi(s, "kule"), K.oyunSeviyesi(s, "kasa")], [0, 0]); });
test("jetonsuz oyun da eli tanır", () => { const s = aksam({ jeton: 0 }); K.oyunBitti(E, s, "kasa", 3); ok(K.oyunSeviyesi(s, "kasa") > 0); });
test("oyun sonucu seviyenin değiştiğini söyler", () => { const s = aksam(); const [r] = K.oyunBitti(E, s, "kule", E.oyunlar.kule.esik[2]); des([r.seviye, r.onceki], [1, 0]); });
test("seviye kayıtta kalır; eski kayıt bozulmadan kolaydan açılır; bozuk seviye düzelir", () => {
  const s = aksam({ seviyeler: { kule: 4 }, para: 77, rekorlar: { kule: 9 } }); es(K.oyunSeviyesi(K.ac(E, K.paketle(s, 0), 0).s, "kule"), 4);
  const eski = JSON.parse(K.paketle(s, 0)); delete eski.s.seviyeler; const y = K.ac(E, JSON.stringify(eski), 0).s; des([y.para, y.rekorlar, K.oyunSeviyesi(y, "kule")], [77, { kule: 9 }, 0]);
  for (const b of ["x", null, [], { kule: -3 }, { kule: 1e9 }, { kule: 2.7 }, { yok: 3 }]) { eski.s.seviyeler = b; const z = K.oyunSeviyesi(K.ac(E, JSON.stringify(eski), 0).s, "kule"); ok(Number.isInteger(z) && z >= 0 && z <= O.EN_ZOR, JSON.stringify(b)); }
});

test("seviye arttıkça her ayar zorlaşır", () => { for (let z = 1; z <= O.EN_ZOR; z++) { const a = k => O.ayar(k, z - 1), b = k => O.ayar(k, z); let x = a("yagmur"), y = b("yagmur"); ok(y.genis < x.genis && y.hiz > x.hiz && y.sahte > x.sahte); x = a("kule"); y = b("kule"); ok(y.hiz > x.hiz && y.tolerans < x.tolerans); x = a("kasa"); y = b("kasa"); ok(y.tolerans < x.tolerans && y.tut > x.tut && y.sure < x.sure && y.ipucu < x.ipucu); } });
test("yağmurda kasanın içine düşen para kaçmaz, kenarına değen sahte affedilir", () => {
  const dene = (tur, x) => { const o = O.kur("yagmur", 1, 0); o.gelecek = 99; o.nesneler = [{ no: 1, tur, x, y: .16, v: .4, i: 0 }]; o.puan = 5; const ol = []; for (let i = 0; i < 40; i++) ol.push(...O.ilerle(o, .02, 0)); return ol[0].tur; }, g = O.ayar("yagmur", 0).genis;
  des([dene("not", g * .95), dene("altin", g * .95), dene("not", g * 1.1), dene("sahte", g * .9), dene("sahte", g * .3)], ["yakala", "yakala", "dustu", "dustu", "yakala"]);
});
test("yağmurda para kasanın ağzında yakalanır, içinden geçmez", () => { const o = O.kur("yagmur", 1, 0); o.gelecek = 99; o.nesneler = [{ no: 1, tur: "not", x: 0, y: .3, v: .4, i: 0 }]; let ol = []; while (!ol.length) ol = O.ilerle(o, .01, 0); ok(ol[0].tur === "yakala" && ol[0].y > .2 && ol[0].y < .23, ol[0].y); });
test("kasada ibre en kolay seviyede uzaktan kıpırdar, yön buldurur", () => { const o = O.kur("kasa", 5, 0), h = o.hedefler[0]; O.cevir(o, h + .3); const a = O.yakinlik(o); O.cevir(o, h + .25); ok(a > 0 && O.yakinlik(o) > a); });
test("kasada ibre yeşile yalnız kilidin açılacağı yerde girer: yeşilde duran hep açar", () => {
  for (let z = 0; z <= O.EN_ZOR; z++) for (let tohum = 1; tohum < 6; tohum++) for (let k = -200; k <= 200; k++) { const o = O.kur("kasa", tohum, z); O.cevir(o, o.hedefler[0] + k / 400); if (O.ibre(o) < O.YESIL) continue; for (let i = 0; i < 60 && !o.puan; i++) O.ilerle(o, .02); es(o.puan, 1, `seviye ${z}, uzaklık ${k / 400}`); }
});
test("kasada ibre yaklaştıkça yükselir, yeşile sıçramadan önce sarının sonuna gelir", () => { const o = O.kur("kasa", 5, 2), h = o.hedefler[0], b = o.z.tolerans; const yer = d => { O.cevir(o, h + d); return O.ibre(o); }; ok(yer(b + .2) < yer(b + .1) && yer(b + .1) < yer(b + .001)); ok(yer(b + .001) > O.YESIL * .85 && yer(b * .5) > O.YESIL); });

// Ölçü: gördüğüne geç tepki veren, eli şaşan sanal oyuncular
const dagit = (k, el, z, n = 60) => { const d = Array.from({ length: n }, (_, i) => derece(k, oyna(k, i + 1, SEVIYELER[el], z))); return { odul: d.filter(x => x > 0).length / n, ort: d.reduce((a, b) => a + b) / n }; };
test("acemi ilk oyunlarında eli boş dönmez", () => { for (const k of OYUNLAR) { const { odul } = dagit(k, "acemi", 0); ok(odul >= .85, `${k}: ${odul}`); } });
test("en zor seviye iyi oyuncuya bile kolay gelmez ama imkânsız değildir", () => { for (const k of OYUNLAR) { const { ort } = dagit(k, "usta", O.EN_ZOR); ok(ort > .8 && ort < 2.75, `${k}: ${ort}`); } });
test("oyun oyuncuyu bulur: usta acemiden yüksek seviyede oynar, ikisi de ödül almayı sürdürür", () => {
  for (const k of OYUNLAR) { const yol = el => { const s = aksam(), z = [], d = []; for (let i = 0; i < 40; i++) { s.jeton = 1; z.push(K.oyunSeviyesi(s, k)); const [r] = K.oyunBitti(E, s, k, oyna(k, 100 + i, SEVIYELER[el], z.at(-1))); d.push(r.derece); } const o = l => l.slice(15).reduce((a, b) => a + b) / 25; return { z: o(z), d: o(d) }; }, a = yol("acemi"), u = yol("usta"); ok(u.z > a.z + .8, `${k}: acemi ${a.z}, usta ${u.z}`); ok(a.d > 1.2 && u.d > 1.2, `${k}: ${a.d} ${u.d}`); }
});
test("kulede salınan deste, dar telefonda bile ekrandan çıkmaz", () => { for (const oran of [.42, .46, .5, .5625, .62, .75, 1]) { const yari = Math.tan(19 * Math.PI / 180) * O.kuleUzaklik(oran) * oran, uc = (O.BOY + .5) * O.KULE_EN; ok(uc <= yari * 1.12, `${oran}: uç ${uc.toFixed(2)}, ekran ${yari.toFixed(2)}`); ok(O.KULE_EN / yari / 2 > .3, "kule çok küçük kalıyor " + oran); } });
test("salınan deste iki yana da kuleden taşar: beklemeden dokunmak kazandırmaz", () => { ok(O.BOY > .7); const o = O.kur("kule", 3); for (let i = 0; i < 8; i++) O.birak(o); ok(o.bitti || o.en < .4); });
