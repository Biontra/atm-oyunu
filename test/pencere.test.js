// Pencerenin dışı: hava, gün ışığı, geçenler (pencere-kural.js) ve çizimin sınırları (pencere.js)
import "./three-yolu.js"; import test from "node:test"; import { deepStrictEqual as ds, strictEqual as es, ok } from "node:assert"; import { readFileSync } from "node:fs";
const K = await import("../pencere-kural.js"), T = await import("three"), P = await import("../pencere.js"), GUNLER = Array.from({ length: 40 }, (_, i) => i + 1);

test("hava: aynı tohum aynı günü verir, ilk iki gün hep açık, kural rastgele sayı kullanmaz", () => {
  for (const b of K.BOLGE) for (let s = 0; s < 40; s++) { for (const g of [1, 2]) es(K.havaSec(s, g, b).ad, "acik"); ds(GUNLER.map(g => K.havaSec(s, g, b)), GUNLER.map(g => K.havaSec(s, g, b))); }
  ds(K.havaSec(5, 9, 2), K.havaSec(5, 9, "sahil")); ok(!/Math\.random\(/.test(readFileSync(new URL("../pencere-kural.js", import.meta.url), "utf8") + readFileSync(new URL("../pencere.js", import.meta.url), "utf8")));
});
test("hava: sis yalnız Köy'de, martı yalnız Sahil'de, Sahil'e kar yağmaz; gökkuşağı yalnız yağmurun ertesinde", () => {
  const gor = {}; for (const b of K.BOLGE) { gor[b] = new Set(); for (let s = 0; s < 120; s++) { let once = ""; for (const g of GUNLER) { const { ad } = K.havaSec(s, g, b); gor[b].add(ad); if (ad === "gokkusagi") es(once, "yagmur"); if (ad !== "acik") ok(ad !== once, `${b} ${g}: ${ad} üst üste`); once = ad; } } }
  for (const b of K.BOLGE) { es(gor[b].has("sis"), b === "koy"); es(gor[b].has("marti"), b === "sahil"); es(gor[b].has("kar"), b !== "sahil"); for (const h of ["acik", "bulutlu", "yagmur", "ruzgar", "gokkusagi"]) ok(gor[b].has(h), b + " " + h); }
  let ac = 0, ku = 0, n = 0; for (let s = 0; s < 200; s++) for (const g of GUNLER.slice(2)) { const { ad } = K.havaSec(s, g, 0); n++; ac += ad === "acik"; ku += ad === "gokkusagi"; } ok(ac / n > .35 && ac / n < .6, "açık " + ac / n); ok(ku / n > .02 && ku / n < .12, "gökkuşağı " + ku / n);
});
test("hava müşteriye bilgi verir: yağmurda şemsiye ve ıslaklık, karda üşüme; açıkta hiçbiri", () => {
  for (const h of K.HAVALAR) { const e = K.havaEtki(h); ds(Object.keys(e), ["semsiye", "islak", "usume"]); ok(Object.values(e).every(x => x >= 0 && x <= 1)); ok(K.BASLIK[h].length > 3); } ds(K.havaEtki("acik"), { semsiye: 0, islak: 0, usume: 0 }); ok(K.havaEtki("yagmur").semsiye > .5 && K.havaEtki("yagmur").islak > .5); es(K.havaEtki("kar").usume, 1);
});
test("gün ışığı sıçramadan döner; sabah serin, ikindi altın, kapanış pembe ve loş", () => {
  const o = K.yeniIsik(), dizi = o.ton; for (const h of K.HAVALAR) { let once = null; for (let i = 0; i <= 400; i++) { es(K.gunIsigi(i / 400, h, 1, o), o); es(o.ton, dizi, "yeni dizi üretilmez"); const x = Object.values(o).flat(); ok(x.every(Number.isFinite), h); if (once) x.forEach((a, j) => ok(Math.abs(a - once[j]) < .07, `${h} ${i} ${j}`)); once = x; } }
  const an = g => { const q = K.yeniIsik(); return K.gunIsigi(g, "acik", 1, q); }, s = an(0), i = an(.7), a = an(1), n = an(.45); ok(s.isik[2] > s.isik[0], "sabah serin"); ok(i.isik[0] > i.isik[2] * 1.8, "ikindi altın"); ok(a.isik[0] > a.isik[1] * 1.8 && a.isik[2] > a.isik[1], "akşam pembe"); ok(a.guc < n.guc * .6); ok(n.lamba < .05 && a.lamba > .95);
  const y = K.gunIsigi(.45, "yagmur", 1, K.yeniIsik()), k = K.gunIsigi(.9, "kar", 1, K.yeniIsik()); ok(y.guc < n.guc * .7 && y.kapali === 1 && y.yagis > .4 && y.islak > .8); ok(k.birikme > .95 && K.gunIsigi(.05, "kar", 1, K.yeniIsik()).birikme < .4, "kar birikir"); ok(K.gunIsigi(.15, "gokkusagi", 1, K.yeniIsik()).kusak > .9); es(K.gunIsigi(.8, "gokkusagi", 1, K.yeniIsik()).kusak, 0);
});
test("geçenler: aynı anda en çok üç, aynı tür iki kez olmaz, her bölgenin kendi geçenleri görünür ve resmi vardır", () => {
  K.BOLGE.forEach((b, no) => { const d = K.yeniGecen(no + 3), e = K.yeniGecen(no + 3), nesne = [...d.liste], gor = new Set(); let dolu = 0; const N = 30 * 900; for (let i = 0; i < N; i++) { K.gecenIlerle(d, 1 / 30, no); if (i < 3000) K.gecenIlerle(e, 1 / 30, b); const L = d.liste.filter(p => p.tur); ok(L.length <= K.EN_COK); es(new Set(L.map(p => p.tur)).size, L.length); dolu += L.length > 0; L.forEach(p => { gor.add(p.tur); ok([p.x, p.y, p.d, p.faz].every(Number.isFinite)); }); if (i === 2999) ds(d, e); }
    d.liste.forEach((p, i) => es(p, nesne[i])); ds([...gor].sort(), Object.keys(K.BOLGE_GECEN[b]).sort()); ok(dolu / N > .8, `${b} sokak boş: ${dolu / N}`); const R = P.resimliler(b); for (const t of gor) ok(R.includes(t), `${b} ${t} resimsiz`); });
  const d = K.yeniGecen(9); for (let i = 0; i < 9000; i++) { K.gecenIlerle(d, 1 / 30, 0, "yagmur"); ok(!d.liste.some(p => p.tur === "bisiklet" || p.tur === "simitci")); } const k = K.yeniGecen(9); for (let i = 0; i < 9000; i++) { K.gecenIlerle(k, 1 / 30, 3, "kar"); ok(!k.liste.some(p => p.tur === "ucak")); }
});
test("pervaza konan martı: gelir, oturur, gider; otururken yerinden oynamaz", () => {
  const o = {}; let var_ = 0, once = null; for (let t = 0; t < 68; t += 1 / 60) { es(K.konukHali(t, o), o); ok([o.x, o.y, o.kanat, o.bas, o.gaga].every(Number.isFinite)); if (o.var) { var_++; if (once) ok(Math.abs(o.x - once) < .12); once = o.x; } else once = null; } ok(var_ / 60 > 30 && var_ / 60 < 40); K.konukHali(12, o); es(o.x, 0); es(o.y, 0); es(o.kanat, 0); ok(o.var);
});
test("çizim: en çok 14 çağrı ve 12 bin üçgen, kabine ışık önerir, bölge değişince eskisi bırakılır, ekranın hedefi yerine konur", () => {
  const M = (renk, o) => new T.MeshStandardMaterial({ color: renk, ...o }), asil = { eski: true }; let hedef = asil, cekim = 0, silinen = 0; const r = { shadowMap: { enabled: true }, autoClear: true, clippingPlanes: [], getRenderTarget: () => hedef, setRenderTarget: h => { hedef = h; }, getClearColor: c => c.set("#123456"), getClearAlpha: () => 1, setClearColor() {}, clear() {}, render() { cekim++; ok(hedef?.isRenderTarget, "hazırlık ekrana çizilmez"); } };
  const p = P.pencereKur(r, M), say = () => { let c = 0, u = 0; p.g.traverseVisible(x => { if (!x.isMesh) return; c++; const g = x.geometry, n = g.index ? g.index.count : g.attributes.position.count; u += Math.min(n, g.drawRange.count) / 3; }); return [c, u]; };
  let adim = 0; while (!p.hazirla("sahil", 1)) ok(++adim < 40); const cekilen = cekim; es(hedef, asil); let enCok = [0, 0], son; for (const hava of K.HAVALAR) for (let i = 0; i < 160; i++) { const c = p.guncelle(.25, { bolge: 2, gunOran: i / 160, hava, t: i * .25 }); ok(c.isik.isColor && c.guc > .2 && c.guc < 1.4); es(son ?? c, c, "her karede aynı nesne"); son = c; const [a, b] = say(); enCok = [Math.max(enCok[0], a), Math.max(enCok[1], b)]; }
  es(cekim, cekilen, "saat ve hava değişince yeniden çekilmez"); ok(enCok[0] <= 14, "çağrı " + enCok[0]); ok(enCok[1] <= 12000, "üçgen " + enCok[1]); const [sokak] = p.g.children, eski = sokak.material.uniforms.gunduz.value; ok(eski.isTexture);
  es(sokak.position.z, -12.98); p.g.updateMatrixWorld(true); p.g.traverse(x => { if (x.isMesh && x.position.z) ok(x.getWorldPosition(new T.Vector3()).z <= -2.9, "kabine taşmaz"); }); p.guncelle(.05, { bolge: "koy", hava: K.havaSec(1, 1, 4), gunOran: .5 }); ok(cekim > cekilen); ok(sokak.material.uniforms.gunduz.value !== eski); es(hedef, asil); p.birak();
});
