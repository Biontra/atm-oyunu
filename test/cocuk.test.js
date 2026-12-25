// Çocuk müşteri: rastgele tuşlara basar. Para verilmez, harçlığı alınmaz, eve gönderilir
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import * as K from "../kurallar.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url)));
const cocuk = ek => ({ no: 900, tur: "cocuk", tutar: 0, harclik: 4, tip: 0, sabir: E.cocuk.sabir_sn, hal: "", onde: 1, ...ek });
const kur = (m = cocuk(), ek = {}) => Object.assign(K.yeniOyun(E, 5), { gun: 4, subeGun: 4, gelen: 20, gunKalan: 60, gelecek: 1e9, kuyruk: [m], para: 100, cocuk: 1, ...ek });
const yurut = (s, sn) => { const o = []; for (let t = 0; t < sn; t += .05) o.push(...K.ilerle(E, s, .05)); return o; };
const mesaisiz = s => s.para - s.hesap.mesai;

test("çocuğu eve göndermek doğru iştir: küçük teşekkür, ihtar yok, seri artar", () => {
  const s = kur(); assert.equal(K.cocukGonder(E, s)[0].tur, "gidis"); const o = yurut(s, 5), r = o.find(x => x.tur === "islem");
  assert.equal(r.sonuc, "tam"); assert.equal(r.cocuk, "gonder"); assert.equal(s.hesap.ihtar, 0); assert.equal(s.seri, 1); assert.ok(Math.abs(mesaisiz(s) - 100 - E.cocuk.odul) < .01, mesaisiz(s)); assert.equal(s.kuyruk.length, 0);
});
test("çocuğa para vermek ihtardır, verdiğin para senden kesilir", () => {
  const s = kur(undefined, {}); s.hesap.ihtar = E.ihtar_bedava; K.banknotEkle(E, s, 4); K.banknotEkle(E, s, 4); assert.equal(s.el.length, 2); assert.equal(K.ver(E, s)[0].tur, "gidis");
  const o = yurut(s, 5), i = o.find(x => x.tur === "ihtar"); assert.equal(i.neden, "cocukVerdi"); assert.ok(Math.abs(i.kesinti - Math.min(20, E.ihtar_tavani)) < .01, i.kesinti); assert.equal(o.find(x => x.tur === "islem").sonuc, "kural"); assert.equal(s.seri, 0); assert.equal(s.el.length, 0);
});
test("çocuğun harçlığını almak da ihtardır, kasaya para girmez", () => {
  const s = kur(); s.kasa[4] = 2; assert.equal(K.cocukAl(E, s)[0].tur, "gidis"); const o = yurut(s, 5);
  assert.equal(o.find(x => x.tur === "ihtar").neden, "cocukAldi"); assert.equal(s.kasa[4], 2); assert.ok(mesaisiz(s) < 100 + 1e-6, mesaisiz(s));
});
test("elinde para varken eve gönderirsen para destelere döner", () => {
  const s = kur(), once = [...s.kasa]; K.banknotEkle(E, s, 2); K.banknotEkle(E, s, 0); K.cocukGonder(E, s); assert.deepEqual(s.kasa, once); assert.equal(s.el.length, 0);
});
test("ilgilenmezsen sıkılıp gider: ceza yok, seri bozulmaz, kaçan müşteri sayılmaz", () => {
  const s = kur(cocuk({ sabir: 1 }), { seri: 3 }); const o = yurut(s, 2); assert.ok(o.some(x => x.tur === "cocuk_gitti")); assert.ok(!o.some(x => x.tur === "kacti")); assert.equal(s.seri, 3); assert.equal(s.kacan, 0); assert.equal(s.hesap.ihtar, 0);
});
test("çocuk düğmeleri yalnız öndeki çocukta çalışır", () => {
  const s = kur({ no: 1, tur: "cek", tutar: 50, sabir: 20, hal: "", onde: 1 }); assert.deepEqual(K.cocukGonder(E, s), []); assert.deepEqual(K.cocukAl(E, s), []); assert.equal(s.asama, "hazir");
});
test("boş elle VER çocukta bir şey yapmaz", () => { const s = kur(); assert.deepEqual(K.ver(E, s), []); });
test("çalışan çocuğu kendisi gönderir, ihtar almaz", () => {
  const s = kur(cocuk(), { takili: { ekip: true } }); s.kuyruk = [{ no: 1, tur: "cek", tutar: 50, sabir: 25, hal: "", onde: 1, ogretici: true }, cocuk()]; const o = yurut(s, 12);
  assert.ok(o.some(x => x.tur === "stajyer_bitti" && x.no === 900)); assert.equal(s.hesap.ihtar, 0);
});
test("çocuklar ilk gün gelmez; geldikleri ilk gün genelgede yazar ve ilki öğreticidir", () => {
  const s = K.yeniOyun(E, 3); for (let i = 0; i < 40; i++) { s.kuyruk = []; s.gelecek = 0; s.gunKalan = 50; K.ilerle(E, s, .01); assert.ok(!s.kuyruk.some(m => m.tur === "cocuk")); }
  while (s.gun < E.cocuk.ilk_gun) { s.evre = "aksam"; s.canta = 0; K.sabahGec(E, s); } assert.equal(s.genelge.cocuk, true); K.gunBasla(E, s);
  let ilk; for (let i = 0; i < 30 && !ilk; i++) { s.kuyruk = []; s.gelecek = 0; s.gunKalan = 50; K.ilerle(E, s, .01); ilk = s.kuyruk.find(m => m.tur === "cocuk"); }
  assert.ok(ilk?.ogretici); assert.ok(s.cocuk === 1); s.evre = "aksam"; K.sabahGec(E, s); assert.ok(!s.genelge.cocuk);
});
test("sırada aynı anda en çok bir çocuk olur, ama sonraki günlerde de gelirler", () => {
  const s = kur(); s.kuyruk = []; let gelen = 0; for (let i = 0; i < 600; i++) { s.gelecek = 0; s.gunKalan = 50; if (s.kuyruk.length >= E.kuyruk_en_fazla) s.kuyruk = []; const n = s.kuyruk.length; K.ilerle(E, s, .001); if (s.kuyruk.length > n && s.kuyruk.at(-1).tur === "cocuk") gelen++; assert.ok(s.kuyruk.filter(m => m.tur === "cocuk").length <= 1); }
  assert.ok(gelen > 10 && gelen < 120, gelen);
});
test("kayıttaki çocuk geri gelir, bozuk çocuk atılır", () => {
  const s = kur(); const ac = x => K.ac(E, JSON.stringify({ surum: 3, simdi: 0, s: x }), 0).s; assert.equal(ac(s).kuyruk[0].tur, "cocuk"); s.kuyruk[0].harclik = 99; assert.equal(ac(s).kuyruk.length, 0);
});
