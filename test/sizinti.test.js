// Uzun oynayınca bellek şişmesin: bırakılan sahnenin gölge haritası ve resimleri ekran kartından da silinir
import test from "node:test"; import A from "node:assert/strict"; import { readFileSync, readdirSync } from "node:fs";
import "./three-yolu.js"; const T = await import("three"), { golgeBirak, resimBirak } = await import("../bellek.js");
const say = t => { let n = 0; t.addEventListener("dispose", () => n++); return () => n; };
test("ışık bırakılınca gölge haritasıyla derinlik resmi birlikte silinir", () => {
  const l = new T.DirectionalLight(), map = l.shadow.map = new T.WebGLRenderTarget(8, 8); map.depthTexture = new T.DepthTexture(8, 8); const a = say(map), b = say(map.depthTexture);
  golgeBirak(l); A.equal(a(), 1); A.equal(b(), 1); A.equal(l.shadow.map, null); golgeBirak(l); golgeBirak(null); golgeBirak(new T.HemisphereLight()); A.equal(a(), 1);
});
test("model bırakılınca kendi resmi silinir, ortak resim kalır", () => {
  const g = new T.Group(), r1 = new T.Texture(), r2 = new T.Texture(), r3 = new T.Texture(); r2.userData.ortak = true; const m = new T.MeshBasicMaterial({ map: r1 }), geo = new T.PlaneGeometry();
  g.add(new T.Mesh(geo, m), new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({ map: r2 })), new T.Mesh(new T.PlaneGeometry(), [new T.MeshBasicMaterial(), new T.MeshBasicMaterial({ map: r3 })])); const s = [geo, m, r1, r2, r3].map(say);
  resimBirak(g); A.deepEqual(s.map(f => f()), [1, 1, 1, 0, 1]);
});
test("hiçbir sahne gölge haritasını eksik bırakmaz", () => { for (const f of readdirSync(new URL("..", import.meta.url)).filter(x => x.endsWith(".js") && x !== "bellek.js")) { const k = readFileSync(new URL("../" + f, import.meta.url), "utf8"); A.ok(!/shadow\.map\?*\.dispose|shadow\.dispose/.test(k), f + ": golgeBirak kullan"); } });
