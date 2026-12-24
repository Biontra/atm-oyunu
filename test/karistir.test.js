// Rastgele oynayan küçük bir tur: her test koşusunda çalışır. Uzunu: node araclar/karistir.js 2000 20000
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import { karistir, bozukKayit } from "../araclar/karistir.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url)));
test("beş bölgede rastgele basılan tuşlar oyunu çökertmez, parayı bozmaz", () => { for (let t = 1; t <= 60; t++) { const x = karistir(t, 8000); assert.equal(x.hata, undefined, JSON.stringify(x)); } });
test("rastgele bozulan kayıt açılır ve oynanır", () => { for (let t = 600; t <= 760; t++) { const x = bozukKayit(t); assert.equal(x.hata, undefined, JSON.stringify(x)); } });
test("eldeki para, sıra ya da kaset listesi bozuksa ilerleme silinmez, yalnız o liste yenilenir", () => {
  for (const alan of ["el", "kuyruk", "kasa"]) { const k = JSON.parse(K.paketle(Object.assign(K.yeniOyun(E, 3), { para: 777, gun: 30, sube: 2, acikBolge: 2 }), 1e6)); k.s[alan] = "x"; const { s } = K.ac(E, JSON.stringify(k), 1e6); assert.ok(s, alan); assert.ok(s.para >= 777); assert.equal(s.gun, 30); assert.ok(Array.isArray(s[alan])); if (alan === "kasa") assert.ok(s.kasa.every(x => x > 0)); }
});
test("gün uzunluğu sıfır kalmış kayıtta enerji bozulmaz", () => { const k = JSON.parse(K.paketle(Object.assign(K.yeniOyun(E, 3), { gunBoy: 0, gun: 12 }), 1e6)), { s } = K.ac(E, JSON.stringify(k), 1e6); for (let i = 0; i < 40; i++) K.ilerle(E, s, .25); assert.ok(Number.isFinite(s.enerji)); });
