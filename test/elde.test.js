// Elde taşınan para: ellerin arasında durur, her çeşidin sayısı okunur, yürürken toplanır
import test from "node:test"; import assert from "node:assert/strict"; import { eldeYer, ELDE } from "../elde.js"; const { ok, equal: es } = assert;
test("paralar şapkanın hemen üstünde durur, havada uçmaz", () => { for (const el of [[4], [1, 2], [0, 1, 2, 3, 4], [4, 4, 4, 3]]) for (const t of [false, true]) for (const p of eldeYer(el, t)) ok(p.y > 1.55 && p.y < 1.85, `${el} ${p.y}`); });
test("yelpazede arkadaki her çeşidin sayısı açıkta kalır", () => { // sayı banknotun sağ %43'ünde yazar
  const yer = eldeYer([0, 1, 2, 3], false); for (let k = 1; k < yer.length; k++) { ok(yer[k].z < yer[k - 1].z, "öndeki öndedir"); ok(yer[k].x - yer[k - 1].x >= ELDE.EN * .42, `aralık ${yer[k].x - yer[k - 1].x}`); } });
test("aynı banknotlar üst üste gelir, yelpazeyi genişletmez", () => { const en = el => { const x = eldeYer(el, false).map(p => p.x); return Math.max(...x) - Math.min(...x); }; ok(en([4, 4, 4]) < .1); ok(en([1, 1, 2, 2]) < en([1, 2, 3])); });
test("yuvaya giderken hepsi tek destede toplanır", () => { const yer = eldeYer([1, 2, 3, 4, 4], true); ok(Math.max(...yer.map(p => Math.abs(p.x))) < .03); es(new Set(yer.map(p => p.z)).size, 5); });
test("sekiz karışık banknot bile odaya sığar", () => { const x = eldeYer([0, 0, 1, 2, 3, 3, 4, 4], false).map(p => Math.abs(p.x)); ok(Math.max(...x) < .72, String(Math.max(...x))); });
