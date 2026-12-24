// Sabah genelgesi: hızlı oyuncuda bile aynı sabah en çok üç yeni şey öğretilir; sığmayan ertesi sabaha kalır, kaybolmaz
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import * as K from "../kurallar.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url), "utf8"));
const say = g => [g.yeniIs, g.alet ?? g.yeniTur, g.bolgeIsi, g.cep, g.moda].filter(x => x !== undefined && x !== false).length;
const hizli = () => { const s = K.yeniOyun(E, 9); Object.assign(s, { evre: "aksam", gun: 2, subeGun: 2, para: 400, atm: [5, 0, 0, 0, 0], isler: ["kart"] }); s.takili = { ...s.takili, buyutec: true }; assert.equal(K.terfi(E, s)[0]?.tur, "terfi"); return s; };
test("ikinci günde Meydan'a geçen hızlı oyuncuya bir sabahta en çok üç yeni şey öğretilir", () => { const s = hizli(); assert.ok(say(s.genelge) <= 3, JSON.stringify(s.genelge)); assert.ok(s.genelge.bolgeIsi); });
test("ertelenen moda ve cep birkaç sabah içinde gelir", () => {
  const s = hizli(); let cep = 0, moda = 0; for (let i = 0; i < 6; i++) { assert.ok(say(s.genelge) <= 3); cep += !!s.genelge.cep; moda += !!s.genelge.moda; s.evre = "aksam"; K.sabahGec(E, s); } assert.equal(cep, 1); assert.ok(moda >= 1); assert.equal(s.hileAcik, true);
});
test("Mahalle'nin üçüncü sabahı eskisi gibi: yeni iş ve cep birlikte gelir", () => { const s = K.yeniOyun(E, 3); Object.assign(s, { evre: "aksam", gun: 2, subeGun: 2, isler: ["kart"], cocuk: true }); K.sabahGec(E, s); assert.equal(s.genelge.cep, true); assert.ok(s.genelge.yeniIs); });
