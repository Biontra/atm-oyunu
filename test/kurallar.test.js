import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url)));
const I = d => E.banknotlar.indexOf(d);
// dt adımlarıyla ilerletir, olan biteni tek listede toplar
const gec = (s, sn, dt = .05) => { const o = []; for (let t = 0; t < sn - 1e-9; t += dt) o.push(...K.ilerle(E, s, dt)); return o; };
const basla = (ek = {}) => { const s = K.yeniOyun(E, 7); gec(s, .1); return Object.assign(s, ek); };
const musteri = (tutar, ek) => ({ no: 99, tutar, sabir: E.musteri_sabri_sn, ...ek });
const ode = (s, ...d) => { d.forEach(x => K.banknotEkle(E, s, I(x))); return [...K.ver(E, s), ...gec(s, E.yurume_sn / 2 + .1)]; };
const yaklasik = (a, b, p = .1) => assert.ok(Math.abs(a - b) < p, `${a} ~ ${b} olmalı`);

test("ilk müşteri hemen gelir ve 50 ister", () => assert.equal(basla().kuyruk[0].tutar, 50));
test("ikinci müşteri 130 ister", () => { const s = basla(); gec(s, 10); assert.equal(s.kuyruk[1].tutar, 130); });
test("ikinci öğretici müşteri oyuncuyu bekletmez, 2 saniyede gelir", () => { for (let t = 1; t < 40; t++) { const s = K.yeniOyun(E, t); gec(s, 2); assert.equal(s.kuyruk.length, 2); } });
test("öğretici müşterilerin sabrı tükenmez", () => { const s = basla(); gec(s, 60); assert.equal(s.kuyruk[0].tutar, 50); });
test("tutarlar 10'un katı ve limitin içinde", () => { const s = basla(); for (let i = 0; i < 300; i++) { gec(s, 7); s.kuyruk.forEach(m => assert.ok(m.tutar % 10 === 0 && m.tutar >= 20 && m.tutar <= 200)); s.kuyruk = []; } });
test("aynı tohum aynı müşterileri getirir", () => { const f = () => { const s = basla(); gec(s, 30); return s.kuyruk.map(m => m.tutar); }; assert.deepEqual(f(), f()); });
test("kuyruk en fazla 5 kişi olur", () => { const s = basla(); gec(s, 90); assert.equal(s.kuyruk.length, 5); });

test("banknot kasadan ele geçer", () => { const s = basla(); K.banknotEkle(E, s, I(50)); assert.deepEqual([s.kasa[I(50)], s.el], [7, [I(50)]]); });
test("boş kasetten banknot alınmaz, boş olayı döner", () => { const s = basla(); s.kasa[I(50)] = 0; assert.equal(K.banknotEkle(E, s, I(50))[0].tur, "bos"); assert.equal(s.el.length, 0); });
test("geri al son banknotu kasasına koyar", () => { const s = basla(); K.banknotEkle(E, s, I(100)); K.banknotEkle(E, s, I(20)); K.geriAl(E, s); assert.deepEqual([s.el, s.kasa[I(20)]], [[I(100)], 8]); });
test("el boşken ver hiçbir şey yapmaz", () => { const s = basla(); assert.deepEqual(K.ver(E, s), []); assert.equal(s.asama, "hazir"); });

test("tam tutar primi öder ve müşteri gider", () => { const s = basla(); const o = ode(s, 50).find(x => x.tur === "islem"); assert.deepEqual([o.sonuc, o.prim, s.islem], ["tam", 5, 1]); yaklasik(s.para, 5 + 20 / 60 * 2.2, .2); });
test("fazla verince fark kesilir", () => { const s = basla({ para: 100, kuyruk: [musteri(50)] }); const o = ode(s, 50, 10).find(x => x.tur === "islem"); assert.deepEqual([o.sonuc, o.prim, o.kesinti], ["fazla", 5, 10]); });
test("kesinti 20 Lopayı geçmez", () => { const s = basla({ para: 100, kuyruk: [musteri(50)] }); assert.equal(ode(s, 200).find(x => x.tur === "islem").kesinti, 20); });
test("para eksiye düşmez", () => { const s = basla({ para: 0, kuyruk: [musteri(20)] }); ode(s, 200); assert.ok(s.para >= 0); });
test("eksik verince prim yok, seri sıfırlanır", () => { const s = basla({ seri: 3, kuyruk: [musteri(130)] }); const o = ode(s, 100).find(x => x.tur === "islem"); assert.deepEqual([o.sonuc, o.prim, s.seri], ["eksik", 0, 0]); });
test("giderken banknot alınmaz, dönerken alınır", () => { const s = basla({ kuyruk: [musteri(50), musteri(20)] }); K.banknotEkle(E, s, I(50)); K.ver(E, s); assert.deepEqual(K.banknotEkle(E, s, I(20)), []); gec(s, 2.1); assert.equal(s.asama, "donus"); assert.equal(K.banknotEkle(E, s, I(20))[0].tur, "banknot"); });
test("dönüş bitmeden ikinci kez verilemez", () => { const s = basla({ kuyruk: [musteri(50), musteri(20)] }); ode(s, 50); K.banknotEkle(E, s, I(20)); assert.deepEqual(K.ver(E, s), []); gec(s, 2.1); assert.equal(K.ver(E, s)[0].tur, "gidis"); });
test("art arda 5 tam işlem bahşiş getirir", () => { const s = basla({ seri: 4 }); assert.equal(ode(s, 50).find(x => x.tur === "islem").bahsis, 10); });

test("sabrı biten müşteri gider, eldekiler kasaya döner", () => { const s = basla({ kuyruk: [musteri(130, { sabir: .5 })], seri: 2 }); K.banknotEkle(E, s, I(100)); const o = gec(s, 1); assert.ok(o.some(x => x.tur === "kacti")); assert.deepEqual([s.kacan, s.seri, s.kasa[I(100)], s.el.length], [1, 0, 8, 0]); });
test("yalnız öndeki müşterinin sabrı azalır", () => { const s = basla({ kuyruk: [musteri(50), musteri(60)] }); gec(s, 5); assert.ok(s.kuyruk[0].sabir < 21); assert.equal(s.kuyruk[1].sabir, 25); });
test("para yoldayken müşteri kaçmaz", () => { const s = basla({ kuyruk: [musteri(50, { sabir: .5 })] }); assert.equal(ode(s, 50).find(x => x.tur === "islem").sonuc, "tam"); });

test("kaset doldurma ücret alır, süre sonunda doldurur", () => { const s = basla({ para: 100 }); s.kasa[0] = 0; K.kasetDoldur(E, s); yaklasik(s.para, 85); assert.deepEqual(K.banknotEkle(E, s, 1), []); gec(s, 6.1); assert.equal(s.kasa[0], 8); assert.equal(s.ikmal, 0); });
test("parası yetmeyen de kaset doldurabilir", () => { const s = basla({ para: 4 }); K.kasetDoldur(E, s); assert.equal(s.para, 0); assert.ok(s.ikmal > 0); });
test("dolum sırasında sabır azalmaz", () => { const s = basla({ kuyruk: [musteri(50, { sabir: 3 })] }); K.kasetDoldur(E, s); gec(s, 5.5); assert.equal(s.kuyruk[0].sabir, 3); });

test("fiyat her alışta ikiye katlanır", () => { const s = basla({ para: 1000 }); assert.equal(K.fiyat(E, s, "paten"), 40); K.yukseltmeAl(E, s, "paten"); assert.equal(K.fiyat(E, s, "paten"), 80); yaklasik(s.para, 960); });
test("para yetmezse yükseltme alınmaz", () => { const s = basla({ para: 39 }); assert.deepEqual(K.yukseltmeAl(E, s, "paten"), []); assert.equal(s.seviye.paten, 0); });
test("en yüksek seviyeden sonra alınmaz", () => { const s = basla({ para: 1e9 }); for (let i = 0; i < 9; i++) K.yukseltmeAl(E, s, "paten"); assert.equal(s.seviye.paten, 6); });
test("bilinmeyen yükseltme adı yok sayılır", () => { const s = basla({ para: 1e9 }); assert.deepEqual(K.yukseltmeAl(E, s, "constructor"), []); });
test("paten yürümeyi kısaltır", () => { const s = basla({ para: 100 }); K.yukseltmeAl(E, s, "paten"); assert.equal(K.deger(E, s, "paten"), 3); });
test("kaset yükseltmesi dolu gelir", () => { const s = basla({ para: 100 }); s.kasa = [0, 0, 0, 0, 0]; K.yukseltmeAl(E, s, "kaset"); assert.deepEqual(s.kasa, [12, 12, 12, 12, 12]); });
test("limit yükselince daha büyük tutar gelir", () => { const s = basla({ para: 500 }); K.yukseltmeAl(E, s, "limit"); let en = 0; for (let i = 0; i < 200; i++) { gec(s, 7); s.kuyruk.forEach(m => en = Math.max(en, m.tutar)); s.kuyruk = []; } assert.ok(en > 200 && en <= 300, en); });

test("stajyer kuyruğun sonundakine bakar, primin yarısını getirir", () => { const s = basla({ para: 200 }); K.yukseltmeAl(E, s, "stajyer"); s.kuyruk = [musteri(50), musteri(100)]; s.gelecek = 99; const once = s.para, o = gec(s, 12.2); assert.equal(o.find(x => x.tur === "stajyer_bitti").prim, 5); assert.equal(s.kuyruk.length, 1); yaklasik(s.para - once, 5 + 4, .3); });
test("stajyer tek müşteriyi elinden almaz", () => { const s = basla({ para: 200 }); K.yukseltmeAl(E, s, "stajyer"); s.gelecek = 99; gec(s, 3); assert.equal(s.kuyruk.length, 1); });
test("hedefe varınca bir kez haber verir", () => { const s = basla({ para: E.ilk_hedef - .1 }); const o = [...gec(s, 2), ...gec(s, 2)]; assert.equal(o.filter(x => x.tur === "hedef").length, 1); });

test("kayıt açılınca oyun aynı kalır", () => { const s = basla({ para: 77 }); K.banknotEkle(E, s, I(50)); const y = K.ac(E, K.paketle(s, 1000), 1000); assert.equal(y.s.para, 77); assert.deepEqual(y.s.kuyruk, s.kuyruk); });
test("kapalıyken stajyer kazandırır", () => { const s = basla({ para: 0 }); s.seviye.stajyer = 1; const y = K.ac(E, K.paketle(s, 0), 3600e3); yaklasik(y.cevrimdisi, 82.5, 1); assert.equal(y.s.para, y.cevrimdisi); });
test("kapalıyken kazanç 2 saatte durur", () => { const s = basla({ para: 0 }); s.seviye.stajyer = 1; yaklasik(K.ac(E, K.paketle(s, 0), 99 * 3600e3).cevrimdisi, 165, 1); });
test("saat geri alınırsa ceza da kazanç da yok", () => { const s = basla({ para: 10 }); s.seviye.stajyer = 1; assert.equal(K.ac(E, K.paketle(s, 5e6), 0).cevrimdisi, 0); });
test("stajyer yokken kapalı kazanç yok", () => assert.equal(K.ac(E, K.paketle(basla(), 0), 3600e3).cevrimdisi, 0));
for (const [ad, k] of [["bozuk yazı", "{bozuk"], ["boş", null], ["başka sürüm", '{"surum":99}'], ["sayı yerine yazı", '{"surum":1,"s":{"para":"çok"}}']])
  test(`${ad} kayıt yeni oyun açar`, () => assert.equal(K.ac(E, k, 0).s, null));
test("elle bozulmuş seviye sınıra çekilir", () => { const s = basla(); s.seviye.paten = 500; s.kasa = [9e9, 1, 1, 1, 1]; const y = K.ac(E, K.paketle(s, 0), 0).s; assert.equal(y.seviye.paten, 6); assert.equal(y.kasa[0], 8); });
