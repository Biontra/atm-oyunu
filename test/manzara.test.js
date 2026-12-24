// Camın dışı (manzara.js) ve bankaya yolun sokağı: beş bölgenin de sokağı kurulur, bir kez çizilir, çizimden sonra eski hedefe dönülür
import "./three-yolu.js"; import test from "node:test"; import { strictEqual as es, ok } from "node:assert";
const T = await import("three"), { sokakManzarasi } = await import("../manzara.js"), { BOLGELER, KOSU } = await import("../sokak.js");
const M = (renk, o) => new T.MeshStandardMaterial({ color: renk, ...o });
test("her bölgenin camından kendi sokağı görünür; bir kez çizilir, ekranın hedefi yerine konur", () => {
  const say = [], hedef = { eski: true }; let simdi = hedef;
  const r = { getRenderTarget: () => simdi, setRenderTarget: h => { simdi = h; }, clear() {}, render(s, c) { let ag = 0; s.traverse(x => ag += !!x.isMesh); say.push(ag); ok(simdi?.isRenderTarget, "ekrana değil dokuya çizilir"); ok(c.isPerspectiveCamera); } };
  const resim = BOLGELER.map((_, i) => sokakManzarasi(r, M, i));
  es(say.length, 5); es(simdi, hedef); ok(say.every(n => n > 10), say.join()); es(new Set(resim).size, 5); ok(resim.every(x => x.isTexture)); ok(BOLGELER.every(b => KOSU[b]));
});
