// Oyunu ilk kez oynayanın takıldığı yerler: tutmayan fiş, sahteden kazanç, bir sabaha yığılan kurallar, erken biten hedef, kaybolan olay sonucu
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as O from "../olay.js"; import * as I from "../icat-kural.js"; import * as Y from "../yasam.js"; import * as H from "../hikaye.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), es = assert.equal, ok = assert.ok, i = d => E.banknotlar.indexOf(d);
const gec = (s, sn) => { const o = []; for (let t = 0; t < sn; t += .05) o.push(...K.ilerle(E, s, .05)); return o; };
const gun = (ek = {}) => { const s = K.yeniOyun(E, 7); K.ilerle(E, s, .01); s.hesap.mesai = 0; return Object.assign(s, { para: 100, kuyruk: [], gelecek: 1e9, gunKalan: 1e6, gelen: 50 }, ek); };
const cek = tutar => ({ no: 99, tur: "cek", tutar, sabir: 90, hal: "", onde: 0 });

test("fazla verilen para ihtar kesintisinden ayrı tutulur, toplam yine tutar", () => {
  const s = gun(); s.kuyruk = [cek(50)]; K.banknotEkle(E, s, i(50)); K.banknotEkle(E, s, i(20)); K.ver(E, s); gec(s, 6); const f = Math.min(20, E.ihtar_tavani); es(s.hesap.fazla, f); es(s.hesap.kesinti, f); es(s.hesap.ihtar, 0);
});
test("sahteyi kasaya koyunca o müşteriden prim gelmez, gerçekleri kabul edince gelir", () => {
  const dene = sahte => { const s = gun(); s.kuyruk = [{ no: 98, tur: "yatir", tutar: 0, sabir: 90, onde: 0, deste: [{ i: i(100) }, { i: i(50), ...(sahte && { sahte: 4 }) }] }]; for (let n = 0; n < 2; n++) { K.ver(E, s); gec(s, 1.5); } gec(s, 5); return s.hesap; };
  const kotu = dene(true), iyi = dene(false); es(kotu.prim, 0); es(kotu.ihtar, 1); ok(iyi.prim > 0);
});
test("ilk dört günün sabahında en çok iki yeni şey öğretilir; eksik verme beşinci günden önce açılır", () => {
  const s = K.yeniOyun(E, 3), say = g => [g.yeniIs, g.alet ?? g.yeniTur, g.bolgeIsi, g.cep, g.moda, g.cocuk].filter(x => x !== undefined && x !== false).length;
  for (let n = 2; n <= 5; n++) { Object.assign(s, { evre: "aksam", canta: 0 }); if (n > 2) s.cocuk = 1; if (n > 3) s.bolgeIsi.veresiye = 1; K.sabahGec(E, s); es(s.gun, n); if (n < 5) ok(say(s.genelge) <= 2, `${n}. gün ${JSON.stringify(s.genelge)}`); } ok(s.hileAcik); ok(s.isler.length >= 2);
});
test("icat ve gece işi ikinci akşam daha yok, üçüncüde var", () => {
  const s = Object.assign(K.yeniOyun(E, 3), { evre: "aksam", gun: 2, subeGun: 2, enerji: 100 }); ok(!I.acikMi(E, s)); ok(!Y.geceCikabilir(E, s)); ok(!Object.values(H.isaretler(E, s)).includes("gorev"));
  s.gun = 3; ok(I.acikMi(E, s)); ok(Y.geceCikabilir(E, s));
});
test("hedef çubuğu para yetince sıradakine geçer; satın alınca geri düşmez", () => {
  const s = Object.assign(K.yeniOyun(E, 3), { evre: "aksam", gun: 1, para: 0 }), a = K.atmSirada(E, s).fiyat, k = K.kartlar(E, s).fiyat, az = Math.min(a, k), cok = Math.max(a, k);
  es(K.siradaki(E, s).gerek, az); es(K.siradaki(E, s).hazir, 0); s.para = az; es(K.siradaki(E, s).gerek, cok); es(K.siradaki(E, s).var, 0); es(K.siradaki(E, s).hazir, 1);
  s.para = a + k + 5; const q = K.siradaki(E, s); es(q.hazir, 2); ok(q.gerek > 0); es(q.var, 5); K.atmKur(E, s); const w = K.siradaki(E, s); es(w.hazir, 1); es(w.var, 5); es(w.gerek, q.gerek);
});
test("müdür olunca bekleyen olay sonucu kaybolmaz, yeni olay gelmez", () => {
  const s = Object.assign(K.yeniOyun(E, 3), { evre: "aksam", gun: 9, para: 500 }); Object.assign(s.icat, { sayi: 8, tuttu: 5, merakli: 100, raf: [1, 2, 3, 4].map(() => ({ fikir: "cay", kime: "esnaf", puan: 8 })) });
  const x = O.siradaki(E, s); O.sec(E, s, x.yeni, 0); s.mudur = true; s.gun = 30; const y = O.siradaki(E, s); ok(y?.sonuc); ok(O.sonuc(E, s, y.sonuc)); es(O.siradaki(E, s), null);
});
test("olay sonucu sayfa yenilense de bulunur: kayıttan dönen kopya aynı sayılır, ikinci kez verilmez", () => {
  const s = Object.assign(K.yeniOyun(E, 3), { evre: "aksam", gun: 9, para: 500 }); Object.assign(s.icat, { sayi: 8, tuttu: 5, merakli: 100, raf: [1, 2, 3, 4].map(() => ({ fikir: "cay", kime: "esnaf", puan: 8 })) });
  O.sec(E, s, O.siradaki(E, s).yeni, 0); s.gun = 20; const b = O.siradaki(E, s).sonuc; s.olay = O.dogrula(JSON.parse(JSON.stringify(s.olay))); ok(O.sonuc(E, s, b)); es(O.sonuc(E, s, b), null);
});
test("icat tablosu havayı hesaba katar: gösterilen para gelen paradır", () => {
  const s = Object.assign(K.yeniOyun(E, 5), { evre: "aksam", gun: 6 }); s.icat.canli = { fikir: "cay", kime: "esnaf", puan: 8, gelir: [100, 60, 40, 30, 20], gun: 0 };
  const L = I.beklenen(s, n => K.hava(s, n).ad); es(L.length, 5); L.forEach((x, n) => es(x, Math.round(s.icat.canli.gelir[n] * I.havaKati(K.hava(s, n + 1).ad, "cay"))));
  const g = []; for (let n = 0; n < 5; n++) { s.gun++; g.push(I.aksamGeliri(s, K.hava(s).ad)); } assert.deepEqual(g, L);
});
test("moda yalnız icat tutunca iki kat getirir ve yalnız o zaman öyle denir", () => {
  const dene = (puruz, moda) => { const s = Object.assign(K.yeniOyun(E, 5), { evre: "aksam", gun: 9 }); Object.assign(s.icat, { sayi: 3, moda, proje: { fikir: "cay", kime: "esnaf", emek: [2, 1, 3], dolu: [3, 2, 4], hedef: 9, puruz, gun: 1 } }); return I.ac(E, s)[0]; };
  const t = dene(0, "esnaf"), d = dene(0, null); es(t.sonuc, "tuttu"); ok(t.modali); es(t.merakli, d.merakli * 2);
  const s = Object.assign(K.yeniOyun(E, 5), { evre: "aksam", gun: 9 }); Object.assign(s.icat, { sayi: 3, moda: "cocuk", cita: 8, merakli: 50, proje: { fikir: "cay", kime: "cocuk", emek: [6, 0, 0], dolu: [5, 0, 0], hedef: 9, puruz: 4, gun: 1 } }); const r = I.ac(E, s)[0]; es(r.sonuc, "olmadi"); ok(!r.modali);
});
test("bir unvanın altını yalnız bir kez verilir: düşüp yeniden çıkmak yeni altın getirmez", () => {
  const s = Object.assign(K.yeniOyun(E, 5), { evre: "aksam", gun: 9, altin: 0 }), ac = () => { s.icat.proje = { fikir: "cay", kime: "esnaf", emek: [2, 1, 3], dolu: [3, 2, 4], hedef: 9, puruz: 0, gun: 1 }; s.icat.son = []; s.icat.cita = 5; return I.ac(E, s)[0]; };
  Object.assign(s.icat, { sayi: 3, merakli: 20, enMerakli: 20 }); ok(ac().unvan); const n = s.altin; ok(n > 0); s.icat.merakli = 20; es(ac().unvan, null); es(s.altin, n);
});
test("parası yetmeyen olay arkasındakini tutmaz; düğmede yazan para yetiyorsa seçilir", () => {
  const s = Object.assign(K.yeniOyun(E, 3), { evre: "aksam", gun: 9, para: 500 }); Object.assign(s.icat, { sayi: 8, tuttu: 5, merakli: 100, raf: [1, 2, 3, 4].map(() => ({ fikir: "cay", kime: "esnaf", puan: 8 })) });
  s.olay.gordu = O.OLAYLAR.filter(x => !["senlik", "hurda"].includes(x.kod)).map(x => x.kod); s.sube = s.acikBolge = 4; const once = O.siradaki(E, s)?.yeni; ok(once); s.para = 0; const x = O.siradaki(E, s); ok(!x || x.secim.some(c => !c.kapali));
  const t = Object.assign(K.yeniOyun(E, 3), { evre: "aksam", gun: 9, para: 500 }); Object.assign(t.icat, s.icat); t.olay.gordu = O.OLAYLAR.filter(x => x.kod !== "senlik").map(x => x.kod); for (const c of O.siradaki(E, t).secim) { const n = +(c.yazi.match(/\(-(\d+)\)/)?.[1] ?? 0); t.para = n; ok(!O.siradaki(E, t).secim.find(y => y.yazi === c.yazi).kapali, c.yazi); }
});
test("sıkışmış kasetten para sayma makinesi de para çekemez", () => {
  const s = gun(); s.takili.makine = true; s.kuyruk = [cek(100)]; s.surpriz = { ...s.surpriz, k: { ad: "sikisma", kaset: i(100) } }; K.makineBas(E, s); ok(s.makine?.plan.length > 1); ok(!s.makine.plan.includes(i(100)));
});
