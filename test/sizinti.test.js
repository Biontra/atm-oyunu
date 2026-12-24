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
const { resimUyut, uyut, uykuKur, UYKU } = await import("../bellek.js");
test("uyuyan sahne ekran kartındaki yerini bırakır ama kendisi durur, ortak ve hedef resimlere dokunulmaz", () => {
  const s = new T.Scene(), l = new T.DirectionalLight(), g1 = new T.PlaneGeometry(), g2 = new T.PlaneGeometry(), t1 = new T.Texture(), t2 = new T.Texture(), hedef = new T.WebGLRenderTarget(4, 4), arka = new T.Texture(), g3 = new T.PlaneGeometry(); t2.userData.ortak = true;
  l.shadow.autoUpdate = false; l.shadow.needsUpdate = false; l.shadow.map = new T.WebGLRenderTarget(8, 8); s.background = arka; s.userData.depo = () => [new T.Mesh(g3, new T.MeshBasicMaterial())];
  const m = new T.Mesh(g1, new T.MeshStandardMaterial({ map: t1 })); m.visible = false; s.add(l, m, new T.Mesh(g2, [new T.MeshBasicMaterial({ map: t2 }), new T.MeshBasicMaterial({ map: hedef.texture })]));
  const n = [g1, g2, g3, t1, arka, t2, hedef.texture].map(say); uyut(s); A.deepEqual(n.map(f => f()), [1, 1, 1, 1, 1, 0, 0]); A.equal(s.children.length, 3); A.equal(l.shadow.map, null); A.equal(l.shadow.needsUpdate, true, "dönünce gölge yeniden çizilsin");
});
test("sıcak sahnenin yalnız gölge haritası bırakılır", () => { const s = new T.Scene(), l = new T.DirectionalLight(), g = new T.PlaneGeometry(); l.shadow.map = new T.WebGLRenderTarget(8, 8); s.userData.sicak = true; s.add(l, new T.Mesh(g, new T.MeshBasicMaterial())); const n = say(g); uyut(s); A.equal(n(), 0); A.equal(l.shadow.map, null); });
test("bir süre çizilmeyen sahne uyur, çizilen uyumaz, uyuyan bir daha uyutulmaz", () => {
  const u = [], bak = uykuKur(s => u.push(s)), a = new T.Scene(), b = new T.Scene(); bak(a, 0); bak(b, 1000); for (let t = 2000; t <= UYKU + 4000; t += 1000) bak(b, t); A.deepEqual(u, [a]);
  for (let t = UYKU + 5000; t <= UYKU * 3; t += 1000) bak(b, t); A.deepEqual(u, [a]); bak(a, UYKU * 3 + 1000); bak(b, UYKU * 9); A.deepEqual(u, [a, a], "sekme arkada beklese de o an çizilen sahne uyumaz");
});
test("kapıdan çıkan müşterinin resmi bırakılır, modeli ve ortak resmi durur", () => { const g = new T.Group(), k = new T.PlaneGeometry(), a = new T.Texture(), b = new T.Texture(); b.userData.ortak = true; g.add(new T.Mesh(k, new T.MeshBasicMaterial({ map: a })), new T.Mesh(k, new T.MeshBasicMaterial({ map: b })), new T.Group()); const n = [k, a, b].map(say); resimUyut(g); A.deepEqual(n.map(f => f()), [0, 1, 0]); });
test("dört dakika açılmayan sahne programlarını da bırakır, araya dönülürse bırakmaz", async () => {
  const { DERIN, unut } = await import("../bellek.js"), d = [], bak = uykuKur(() => {}, s => d.push(s)), a = new T.Scene(), b = new T.Scene(), c = new T.Scene(); bak(a, 0); bak(b, 0); bak(c, 0);
  for (let t = 1000; t < DERIN + 3000; t += 1000) { bak(c, t); if (t === DERIN / 2) bak(b, t); } A.deepEqual(d, [a]); for (let t = DERIN + 3000; t < DERIN * 2; t += 1000) bak(c, t); A.deepEqual(d, [a, b]);
  const m = new T.MeshStandardMaterial(), n = say(m), s = new T.Scene(); s.add(new T.Mesh(new T.PlaneGeometry(), m), new T.Mesh(new T.PlaneGeometry(), m)); s.userData.sicak = true; unut(s); A.equal(n(), 0); s.userData.sicak = false; unut(s); A.equal(n(), 1);
});
