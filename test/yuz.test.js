// Yüz rengi: sabrı uzun müşteri de kendi teninde kalır, öfke yalnız kızartır. Sonrası: kapak, ağız, bütçe ve el sözleşmeleri
import "./three-yolu.js"; import test from "node:test"; import { strictEqual as es, ok, deepStrictEqual as ayni } from "node:assert";
const T = await import("three"), { musteri } = await import("../musteri.js"), { KISILER, COCUK, MUFETTIS, TIP, HIRSIZ } = await import("../kisiler.js"), { insan } = await import("../insan.js"), { AGIZ } = await import("../yuz.js"), { el, PARMAK } = await import("../el.js");
const M = (renk, o) => new T.MeshStandardMaterial({ color: renk, ...o }), HEPSI = [...KISILER, ...COCUK, MUFETTIS], ekip = HEPSI.map(o => musteri(M, o));
const say = g => { let c = 0, u = 0; g.traverse(m => { if (m.isMesh) { c++; u += (m.geometry.index ?? m.geometry.attributes.position).count / 3; } }); return [c, u]; };
const saglam = g => { let tamam = true; g.traverse(m => { if (m.isMesh) for (const ad of ["position", "normal"]) for (const v of m.geometry.attributes[ad].array) if (!Number.isFinite(v)) { tamam = false; return; } }); return tamam; };
test("sabır dolup taşsa da ten rengi değişmez; öfkelenince kızarır, fazlası taşmaz", () => {
  const g = musteri(M, KISILER[0]), oku = r => { g.ruh(r); return g.ten.color.getHexString(); }, sakin = oku(0);
  es(oku(-1.5), sakin); ok(oku(.8) !== sakin); es(oku(4), oku(1));
});
test("kirp verilen açıyı aynen yazar: ev ve odalar kapağı bu sayıdan tanır", () => { for (const g of ekip) { g.kirp(.123); for (const k of g.kapak ?? g.bas.kapak) es(k.rotation.x, .123); g.kirp(g.kapali); } });
test("ağız ve yüz şekilleri birleştirmede kaybolmaz, gülüş ağza yazılır", () => {
  for (const g of ekip) { es(g.uclar.agiz.length, Object.keys(AGIZ).length); es(g.uclar.yuz.length, 2); g.gul(true); ok(g.uclar.agiz[AGIZ.gulus] > .5); g.gul(false); ok(g.uclar.agiz[AGIZ.gulus] < .5); }
});
test("camdaki kimse telefonu yormaz: en çok 30 çizim çağrısı, 72 bin üçgen; hiçbir köşe bozuk değil", () => { ekip.forEach((g, i) => { const [c, u] = say(g); ok(c <= 30, `${i}: ${c} çağrı`); ok(u <= 72000, `${i}: ${u} üçgen`); ok(saglam(g), `${i}: bozuk köşe`); }); });
test("yüzler birbirinden ayrı: aynı yüz biçimi, burun, kaş üçlüsü iki müşteride yok", () => { const s = new Set(KISILER.map(o => [o.yuz, o.burun, o.kasBicim].join())); es(s.size, KISILER.length); });
test("yoldaki insan aynı bilgiyle hep aynı yüzü alır; hırsız ve yolcu sağlam kurulur", () => {
  const kose = o => { const P = []; insan(M, o).traverse(m => { if (m.isMesh) P.push(m.geometry.attributes.position.array[0]); }); return P; }; ayni(kose(TIP[1]), kose(TIP[1]));
  for (const o of TIP) ok(saglam(insan(M, o))); for (const o of HIRSIZ) ok(saglam(insan(M, { sac: "#1d1714", ...o }, true)));
});
// ---- El
test("el üç çizim çağrısı; tırnak ve kol dahil 14 bin üçgeni geçmez, eldivende tırnak çizilmez", () => {
  const e = el(), [c, u] = say(e); es(c, 3); ok(u <= 14000, `${u}`); ok(saglam(e)); const E = el({ eldiven: true }), m = E.el.children[0], n = m.geometry.index.count; ok(m.geometry.drawRange.count < n); es(e.el.children[0].geometry.drawRange.count, Infinity); ok(!E.ten.vertexColors);
});
const kose = (e, i) => { const m = e.el.children[0], v = new T.Vector3(); e.updateMatrixWorld(true); m.skeleton.update(); return m.applyBoneTransform(i, v.fromBufferAttribute(m.geometry.attributes.position, i)); };
const uclar = e => { const P = e.el.children[0].geometry.attributes.position; return PARMAK.map(f => { let en = 0, d0 = 9; for (let i = 0; i < P.count; i++) { const d = Math.hypot(P.getX(i) - f.d[0], P.getY(i) - f.d[1], P.getZ(i) - f.d[2] - f.u); if (d < d0) { d0 = d; en = i; } } return kose(e, en); }); };
test("yumrukta parmak uçları avuca doğru kapanır, boşta doğal kıvrık durur (serçe en kıvrık)", () => {
  const e = el(); e.kivir(0); const a = uclar(e); e.kivir(1); const b = uclar(e); a.forEach((v, i) => { ok(v.y > .03, `boşta ${i}: ${v.y.toFixed(2)}`); ok(b[i].z < v.z - .4, `yumruk ${i}: ${b[i].z.toFixed(2)}`); ok(b[i].y > 0, `uç elin sırtından çıkmış ${i}`); });
  const q = [0, 1, 2, 3].map(i => { e.kivir(0); return -e.kemik[1 + i * 3].rotation.x; }); ok(q[3] > q[2] && q[2] > q[1] && q[1] > q[0]);
});
test("tıkırdatma: h 0 iken el kıpırdamaz, 1 iken parmaklar sırayla kalkar", () => {
  const e = el(), oku = (t, h) => { e.kivir(0, t, h); return [0, 1, 2, 3].map(i => e.kemik[1 + i * 3].rotation.x); }; ayni(oku(0, 0), oku(2.3, 0)); const tepe = [0, 1, 2, 3].map(i => { let en = 0, d = 9; for (let t = 0; t < 6.28; t += .02) { const x = oku(t, 1)[i]; if (x < d) { d = x; en = t; } } return en; }); for (let i = 0; i < 3; i++) { const fark = (tepe[i] - tepe[i + 1] + 2 * Math.PI) % (2 * Math.PI); ok(fark > .3 && fark < 1.2, `serçeden işarete ${i}: ${fark.toFixed(2)}`); }
});
