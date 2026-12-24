// Bölge karnesi: otobüsle giderken kartpostala yazılan gerçek sayılar ve o bölgede verdiğin karara göre tek cümle
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as KR from "../karne.js"; import * as K from "../kurallar.js"; import { KONUSAN } from "../kisiler.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url)));
const gunSonu = (s, h) => { Object.assign(s.hesap, h); KR.yaz(s); };
test("karne gün gün birikir, her bölgeninki ayrıdır", () => {
  const s = K.yeniOyun(E, 3); gunSonu(s, { islem: 12, net: 80, sahte: 2 }); gunSonu(s, { islem: 8, net: 40.6, sahte: 1 }); s.sube = 1; gunSonu(s, { islem: 5, net: -10, sahte: 0 });
  assert.deepEqual(s.karne[0], { gun: 2, musteri: 20, kazanc: 121, sahte: 3 }); assert.deepEqual(s.karne[1], { gun: 1, musteri: 5, kazanc: 0, sahte: 0 });
});
test("gerçek gün sonunda kendiliğinden yazılır", () => {
  const s = K.yeniOyun(E, 5); s.gun = 2; s.hesap.islem = 4; s.hesap.prim = 30; s.sonMusteri = true; s.kuyruk = []; s.gunKalan = 0; for (let i = 0; i < 50 && s.evre === "gun"; i++) K.ilerle(E, s, .2);
  assert.equal(s.evre, "aksam"); assert.equal(s.karne[0].gun, 1); assert.equal(s.karne[0].musteri, 4); assert.ok(s.karne[0].kazanc >= 30);
});
test("kartpostal en çok dört satır yazar, sıfır olan satırı yazmaz", () => {
  const s = K.yeniOyun(E, 3); gunSonu(s, { islem: 12, net: 80, sahte: 0 }); let v = KR.kartpostal(E, s, 0); assert.equal(v.satirlar.length, 3); assert.ok(!v.satirlar.some(x => /sahte/i.test(x.ad)));
  gunSonu(s, { islem: 1200, net: 9080, sahte: 7 }); v = KR.kartpostal(E, s, 0); assert.equal(v.satirlar.length, 4); assert.ok(v.satirlar.some(x => x.deger === "9.160 Lopa"), JSON.stringify(v.satirlar)); for (const x of v.satirlar) assert.ok(x.ad.length <= 22 && x.deger.length <= 14);
});
test("cümle o bölgedeki karara göre değişir, dört bölgenin hepsinde vardır", () => {
  const kim = ["cayci", "saatci", "derya", "riza"]; for (let i = 0; i < 4; i++) { const S = new Set(); for (const b of [[], ["yardim_" + kim[i]], ["zarar_" + kim[i]]]) { const s = K.yeniOyun(E, 3); s.bayrak = b; const v = KR.kartpostal(E, s, i); assert.ok(v.soz.length >= 15 && v.soz.length <= 62, v.soz); assert.ok(!/[—–]/.test(v.soz)); S.add(v.soz); } assert.equal(S.size, 3); }
});
test("uğurlayanlar o bölgenin insanlarıdır; kötülük ettiğin kişi uğurlamaya gelmez", () => {
  for (let i = 0; i < 4; i++) { const s = K.yeniOyun(E, 3), v = KR.kartpostal(E, s, i); assert.ok(v.ugurlayan.length >= 3 && v.ugurlayan.length <= 5); for (const k of v.ugurlayan) assert.ok(k in KONUSAN, k); }
  const s = K.yeniOyun(E, 3); assert.ok(KR.kartpostal(E, s, 0).ugurlayan.includes("cayci")); s.bayrak = ["zarar_cayci"]; assert.ok(!KR.kartpostal(E, s, 0).ugurlayan.includes("cayci"));
});
test("bozuk ya da eski kayıtta karne boş başlar", () => {
  assert.deepEqual(KR.dogrula(undefined), KR.yeni()); assert.deepEqual(KR.dogrula([{ gun: "x", musteri: -4, kazanc: NaN }, null, 7]), KR.yeni()); const s = K.yeniOyun(E, 3); gunSonu(s, { islem: 3, net: 5 }); assert.deepEqual(K.ac(E, K.paketle(s, 0), 0).s.karne, s.karne);
});
