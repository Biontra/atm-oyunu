// İcat modelleri: ölçüye sığar, az çizim ister, çalışınca kıpırdar, oynarken yeni nesne üretmez
import "./three-yolu.js"; import test from "node:test"; import { strictEqual as es, deepStrictEqual as ayni, ok } from "node:assert";
const T = await import("three"), { ICATLAR, icatModel, icatOynat, icatMini } = await import("../icat-model.js");
const M = (c, o) => new T.MeshStandardMaterial({ color: c, ...o }), orgu = g => { const L = []; g.traverse(x => { if (x.isMesh) L.push(x); }); return L; }, ucgen = L => L.reduce((t, x) => t + x.geometry.index.count / 3, 0);
const kutusu = g => { g.updateMatrixWorld(true); const b = new T.Box3(), q = new T.Box3(); for (const x of orgu(g)) if (!x.leke) b.union(q.copy(x.geometry.boundingBox ?? (x.geometry.computeBoundingBox(), x.geometry.boundingBox)).applyMatrix4(x.matrixWorld)); return b; };
const durus = g => { g.updateMatrixWorld(true); return orgu(g).map(x => x.matrixWorld.elements.map(v => v.toFixed(5)).join()).join("|") + (g.icat.p.atki?.doku.offset.y ?? ""); };

test("on iki icat, adları oyunun beklediği gibi; bilinmeyen ad boş döner", () => {
  ayni(ICATLAR, ["cay", "fal", "sarki", "masal", "cicek", "fikra", "hava", "foto", "dondurma", "dert", "atki", "uyandir"]);
  es(orgu(icatModel(M, "yok")).length, 0); es(orgu(icatMini(M, "yok")).length, 0); icatOynat(icatModel(M, "yok"), 1, 1);
});
for (const ad of ICATLAR) test(ad + ": ölçü, çizim, üçgen, oynatma", () => {
  const g = icatModel(M, ad), L = orgu(g), b = kutusu(g); ok(L.length <= 14, "çizim " + L.length); ok(ucgen(L) <= 20000, "üçgen " + ucgen(L));
  ok(b.max.y <= 1.16 && b.min.y > -.02 && b.min.y < .03, `boy ${b.min.y} ${b.max.y}`); ok(b.max.x - b.min.x <= 1.03 && b.max.x < .55 && b.min.x > -.55, `en ${b.min.x} ${b.max.x}`); ok(b.max.z - b.min.z <= .73, `derinlik ${b.min.z} ${b.max.z}`);
  g.traverse(x => ok(!x.isLight, "ışık yok")); for (const x of L) for (const v of x.geometry.attributes.position.array) if (!Number.isFinite(v)) throw new Error("bozuk köşe");
  // boşta kıpırdar ama yerinde durur; çalışırken daha çok oynar ve sınırı aşmaz
  const once = durus(g), kimlik = () => { const s = []; g.traverse(x => s.push(x.uuid, x.geometry?.uuid, x.material?.uuid)); return s.join(); }, k0 = kimlik(); for (let i = 1; i <= 30; i++) icatOynat(g, i / 30, 0); ok(durus(g) !== once, "boşta kıpırtı"); es(g.icat.k, 0);
  for (let i = 1; i <= 150; i++) { icatOynat(g, 1 + i / 30, 1); if (i % 5) continue; const q = kutusu(g); ok(q.max.y < 1.27 && q.max.x < .6 && q.min.x > -.6 && q.max.z < .46 && q.min.z > -.46, `çalışırken taşma ${q.max.toArray()} ${q.min.toArray()}`); for (const m of orgu(g)) ok(m.matrixWorld.elements.every(Number.isFinite), "bozuk duruş"); }
  ok(g.icat.k > .95); es(kimlik(), k0, "oynarken yeni nesne yok"); for (let i = 1; i <= 90; i++) icatOynat(g, 6 + i / 30, 0); ok(g.icat.k < .01, "söner");
});
test("saat geri giderse ya da uzun atlarsa bozulmaz", () => { for (const ad of ICATLAR) { const g = icatModel(M, ad); icatOynat(g, 500, 1); icatOynat(g, 3, 1); icatOynat(g, 9000, 5); icatOynat(g, 9000.02, -2); ok(g.icat.k >= 0 && g.icat.k <= 1); ok(orgu(g).every(x => (x.updateMatrixWorld(true), x.matrixWorld.elements.every(Number.isFinite))), ad); } });
test("iki kopya birbirine karışmaz, malzeme ortaktır", () => { const a = icatModel(M, "atki"), b = icatModel(M, "atki"), s = durus(b); for (let i = 1; i < 60; i++) icatOynat(a, i / 30, 1); es(durus(b), s); es(orgu(a)[0].material, orgu(b)[0].material); });
test("minik hali: en çok üç çizim, on ikisi bir rafta 45 bin üçgeni geçmez, tam hal kadar yer tutar", () => {
  let t = 0; for (const ad of ICATLAR) { const m = icatMini(M, ad), L = orgu(m), u = ucgen(L); ok(L.length >= 1 && L.length <= 3, ad); t += u; const a = kutusu(m), b = kutusu(icatModel(M, ad)); ok(Math.abs(a.max.y - b.max.y) < .06 && Math.abs(a.min.x - b.min.x) < .06, `${ad} ${a.max.y} ${b.max.y}`); } ok(t < 45000, "toplam " + t);
});
