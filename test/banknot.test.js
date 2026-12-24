// Banknot kâğıt gibi durur: kıvrımı ve kalınlığı var, yığını kalın görünür
import test from "node:test"; import assert from "node:assert/strict"; import "./three-yolu.js";
const { kagitGeo, kivrim, katYuksek, yiginUst } = await import("../banknot.js"); const { ok, equal } = assert;
const aralik = (g, e) => { const p = g.attributes.position, v = Array.from({ length: p.count }, (_, i) => p[e](i)); return Math.max(...v) - Math.min(...v); };
test("banknot düz bir levha değil: uçları öne kalkar, yüzü ve kenarı ayrı malzeme alır", () => { const g = kagitGeo(1.36, .68, .03); ok(aralik(g, "getZ") > .06, "derinlik " + aralik(g, "getZ")); equal(g.groups.length, 6); ok(kivrim(.5) > kivrim(0) && kivrim(-.5) > kivrim(0)); });
test("yatan banknot yukarı kıvrılır, yüzü yukarı bakar", () => { const g = kagitGeo(1, .5, .5, { yatik: true, bukum: 1.5 }); ok(aralik(g, "getY") > 1.4); const n = g.attributes.normal, ust = g.groups[2], i = g.index.getX(ust.start + 45); ok(n.getY(i) > .3, "üst yüzün normali yukarı: " + n.getY(i)); });
test("kasetteki yığın kalın durur ama dolu kasette de ekranı kapatmaz", () => { ok(yiginUst(5, 8) > .36, "5 banknot: " + yiginUst(5, 8)); for (const tavan of [8, 12, 20, 40]) { ok(yiginUst(tavan, tavan) <= .82, tavan + ": " + yiginUst(tavan, tavan)); ok(katYuksek(tavan) > 0); } ok(yiginUst(1, 8) < yiginUst(2, 8)); });
