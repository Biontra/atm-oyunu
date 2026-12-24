// Yasak banknotla sıkışan kaset aynı ana denk gelirse bazı tutarlar kurulamaz (50 yasak, 10 sıkışık: 130). Çalışan o müşteriyi sıradan almaz, kaset açılınca alır
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as SP from "../surpriz-kural.js"; import { oyna, OYUNCU } from "../araclar/hesap.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), ok = assert.ok, es = assert.equal, des = assert.deepEqual;
const cek = (no, tutar, onde = 0) => ({ no, tur: "cek", tutar, sabir: 60, hal: "", onde });
const gun = (kuyruk, ek = {}) => { const s = Object.assign(K.yeniOyun(E, 7), { evre: "gun", gun: 32, subeGun: 6, sube: 4, acikBolge: 4, atm: [5, 5, 5, 5, 2], gunBoy: 900, gunKalan: 800, gelecek: 9999, gelen: 40, kuyruk, para: 500, genelge: { yasak: 2 }, takili: { ekip: true }, ...ek }); s.surpriz.gun = s.gun; s.surpriz.k = { no: 1, ad: "sikisma", t: 0, sube: 4, sure: 900, is: 0, kaset: 4, guc: 0, son: 0, vurus: 0 }; return s; };
const gec = (s, sn) => { const o = []; for (let i = 0; i < sn * 20; i++) { s.surpriz.bekle = 999; if (s.surpriz.k) s.surpriz.k.t = 1; o.push(...K.ilerle(E, s, .05)); } return o; };
test("deneme düzeneği gerçekten kurulamayan tutarı veriyor", () => { es(SP.sikisan(gun([]).surpriz), 4); es(K.denklestir(E, [40, 40, 0, 40, 0], 130), null); ok(K.denklestir(E, [40, 40, 0, 40, 0], 120)); });
test("kurulamayan tutar sırada kalır, arkadaki kurulabilen alınır; para eksilmez", () => {
  const s = gun([cek(1, 100, 1), cek(2, 130), cek(3, 120)]), once = s.kasa.join(), o = gec(s, 1); des(o.filter(x => x.tur === "stajyer_aldi").map(x => x.no), [3]); ok(s.kuyruk.some(m => m.no === 2)); ok(s.kuyruk.some(m => m.no === 1)); es(s.kasa.join(), once); es(s.hesap.ihtar, 0);
});
test("kaset açılınca aynı müşteri alınır ve parasını tam alır", () => {
  const s = gun([cek(1, 100, 1), cek(2, 130)]); gec(s, 1); es(s.stajyer, null); s.surpriz.k = null; const o = gec(s, 30); ok(o.some(x => x.tur === "stajyer_aldi" && x.no === 2)); es(o.filter(x => x.tur === "st_banknot").reduce((t, x) => t + E.banknotlar[x.i], 0), 130); ok(o.some(x => x.tur === "stajyer_bitti" && x.no === 2 && x.prim > 0));
});
test("OTO açıkken öndeki müşteri de kurulamıyorsa yerinde bekler", () => { const s = gun([cek(2, 130, 9)], { oto: true }); gec(s, 1); es(s.kuyruk[0]?.no, 2); s.surpriz.k = null; const o = gec(s, 30); ok(o.some(x => x.tur === "stajyer_bitti" && x.no === 2)); });
test("bulutta çöken oyun sonuna kadar gider: makul oyuncu, 8. tohum", () => { const r = oyna(OYUNCU.makul, 8, 34); ok(r); });
