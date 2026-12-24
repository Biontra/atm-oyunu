// Camdaki müşterinin elindeki eşya pencerenin altından duvarı delip öne çıkmasın
import "./three-yolu.js"; import test from "node:test"; import assert from "node:assert/strict";
const T = await import("three"), { musteri } = await import("../musteri.js"), { KISILER } = await import("../kisiler.js");
const DUVAR = -3, PENCERE_ALTI = 2.62, YERLER = [[0, -.35, -5.6, 1.75], [-.35, -.35, -5.6, 1.75]]; // sahne.js'teki öndeki müşteri yerleri
const boya = (c, a) => new T.MeshStandardMaterial({ color: c, ...a });
for (const hal of ["telefon", "mercek"]) test(`${hal}: kol pencerenin altında duvarın önüne geçmez`, () => { for (const [no, o] of KISILER.entries()) { const m = musteri(boya, o), once = new Set(m.children); m.hal(hal); const [esya] = m.children.filter(x => !once.has(x)); assert.ok(esya, hal); const v = new T.Vector3();
  for (const [x, y, z, olc] of YERLER) { m.position.set(x, y, z); m.scale.setScalar(olc); m.updateMatrixWorld(true); let kotu = -9; esya.traverse(q => { if (!q.isMesh) return; const p = q.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(q.matrixWorld); if (v.y < PENCERE_ALTI) kotu = Math.max(kotu, v.z); } }); assert.ok(kotu < DUVAR - .05, `müşteri ${no}: z ${kotu.toFixed(2)}`); } } });
