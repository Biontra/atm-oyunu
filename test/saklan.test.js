// Saklanma: basılıyken yürür, bırakınca saklanır. Polis dönmeden önce haber verir, her sokak geçilebilir
import "./three-yolu.js"; import test from "node:test"; import assert from "node:assert/strict";
import * as K from "../saklan-kural.js"; const { equal: es, deepEqual: des, ok } = assert, VERI = { polis: 1, boy: 54, esya: "çanta", varis: "ÇAYCI" };
const DT = .05, sure = (o, s, dt = DT) => { const ol = []; for (let t = 0; t < s && !o.bitti; t += dt) ol.push(...K.ilerle(o, dt)); return ol; }, bos = (seviye = 0, ek = {}) => Object.assign(K.kur(1, seviye, VERI), { polisler: [], kopekler: [], lambalar: [] }, ek);
const polis = (x, yon, ek) => ({ x, yon, hal: "yuru", sure: 0, hedef: yon > 0 ? x + 90 : x - 90, bolge: 0, ...ek }), sonraki = (o, x = o.x) => o.yerler.find(y => y.x > x + .5)?.x ?? o.boy;

// Geleceği bilen el: yolu önce kopyada dener, görünmeyecekse gider. Sokağın geçilebildiğini kanıtlar
const adim = (o, hedef) => { K.bas(o); while (!o.bitti && (hedef === o.boy || o.x < hedef - .03)) K.ilerle(o, DT); if (!o.bitti) { K.birak(o); for (let i = 0; i < 40 && !o.gizli && !o.bitti; i++) K.ilerle(o, DT); } };
function bilen(tohum, seviye, veri) { const o = K.kur(tohum, seviye, veri); while (!o.bitti && o.t < 300) { const y = structuredClone(o), h = sonraki(o); adim(y, h); if (y.suphe <= o.suphe + .001 || (o.x < 2 && o.t > 40)) adim(o, h); else sure(o, .25); } return o; }

// İnsan eli: ekranda gördüğüne göre, .3 saniye geç karar verir, ne zaman döneceğini bilemez
function insan(tohum, seviye, veri) {
  const o = K.kur(tohum, seviye, veri), gecmis = []; let son = 0;
  while (!o.bitti && o.t < 300) {
    gecmis.push(structuredClone({ polisler: o.polisler, kopekler: o.kopekler, lambalar: o.lambalar })); const g = gecmis[Math.max(0, gecmis.length - 7)], L = o.z.menzil + K.FENER, gor = g.polisler.filter(p => p.x > o.x - 2.6 && p.x < o.x + 6.4);
    const acik = h => { const s = (h - o.x) / K.HIZ; return gor.every(p => p.x > o.x ? p.yon > 0 ? p.hal === "yuru" && p.x > o.x + 2 && p.x + s * o.z.hiz > h + 1.2 : p.x - L - s * o.z.hiz > h : p.yon < 0 ? p.x < o.x - 1.2 : p.x + L < o.x - .2) && [...g.kopekler, ...g.lambalar].every(e => e.x < o.x || e.x > h || !(e.acik || e.haber)); };
    if (o.t - son > .3) {
      if (o.basili) { const yer = o.yerler.reduce((a, b) => Math.abs(b.x - o.x) < Math.abs(a.x - o.x) ? b : a), yakin = Math.abs(yer.x - o.x), tehdit = gor.some(p => (o.x - p.x) * p.yon > 0 ? Math.abs(o.x - p.x) < L + 1.3 : p.x > o.x && p.x < o.x + 2); if ((yakin < .35 && !acik(sonraki(o, yer.x))) || (tehdit && yakin < o.z.erisim * .9)) { K.birak(o); son = o.t; } }
      else if (o.gizli ? acik(sonraki(o)) : o.yer === null && (o.t < 1 ? acik(sonraki(o)) : true)) { K.bas(o); son = o.t; }
    } K.ilerle(o, DT);
  } return o;
}
const cok = (el, seviye, veri = VERI, n = 40) => Array.from({ length: n }, (_, i) => el(i * 7919 + 3, seviye, veri)), oran = (l, f) => l.filter(f).length / l.length, orta = l => l.reduce((a, b) => a + b, 0) / l.length;

test("basılıyken sağa yürür, bırakınca yakındaki yerde çömelir, basınca kalkar", () => {
  const o = bos(), y = o.yerler[1].x; o.x = y - 1; K.bas(o); sure(o, .4); ok(o.x > y - .5 && !o.gizli); K.birak(o); const ol = sure(o, 1.2); es(o.gizli, true); es(o.x, y); ok(ol.some(e => e.tur === "gizlendi")); K.bas(o); es(o.gizli, false);
});
test("en yakın yere gider, geride kalsa da", () => { const o = bos(), y = o.yerler[2].x; o.x = y + .7; K.bas(o); K.ilerle(o, DT); K.birak(o); sure(o, 1); es(o.x, y); ok(o.gizli); });
test("saklanacak yer uzaksa donar, hâlâ görünür", () => {
  const o = bos(8), x = (o.yerler[1].x + o.yerler[2].x) / 2; o.x = x; K.bas(o); K.ilerle(o, .02); const ol = K.birak(o); ok(ol.some(e => e.tur === "acikta")); o.polisler = [polis(o.x + 2, -1)]; const once = o.x; sure(o, .3); es(o.x, once); ok(!o.gizli && o.suphe > 0);
});
test("saklanan görünmez, fenerin içinde kalan yakalanır ve oyun bir kez biter", () => {
  const o = bos(3), y = o.yerler[1].x; o.x = y; K.birak(o); sure(o, 1); o.polisler = [polis(y + 2.5, -1)]; sure(o, 1.5); es(o.suphe, 0);
  const a = bos(3); a.x = 20; a.yerler = []; a.polisler = [polis(22, -1, { hal: "dur", sure: 99 })]; const ol = sure(a, 9); for (let i = 0; i < 20; i++) ol.push(...K.ilerle(a, DT), ...K.bas(a), ...K.birak(a)); const b = ol.filter(e => e.tur === "bitti"); des(b, [{ tur: "bitti", kazandi: false, derece: 0, puan: 100 }]);
});
test("yakındaki fener uzaktakinden çabuk fark eder; arkası dönük polis görmez", () => { const dene = (d, yon) => { const o = bos(4, { x: 20, yerler: [] }); o.polisler = [polis(20 + d, yon, { hal: "dur", sure: 99 })]; sure(o, .5); return o.suphe; }; ok(dene(1, -1) > dene(3, -1) && dene(3, -1) > 0); es(dene(1.5, 1), 0); es(dene(9, -1), 0); });
test("polis hiçbir seviyede habersiz dönmez", () => {
  for (const z of [0, 4, 8]) for (let s = 1; s < 6; s++) { const o = K.kur(s, z, { polis: 2 }), haber = o.polisler.map(() => 0), en = K.ayar(z).isaret; for (let i = 0; i < 1600; i++) { const once = o.polisler.map(p => [p.yon, p.bolge]); K.ilerle(o, DT); if (o.bitti) break; o.polisler.forEach((p, k) => { if (p.yon !== once[k][0] && p.bolge === once[k][1]) ok(haber[k] >= en * .6 && haber[k] >= .3, `seviye ${z}: ${haber[k]}`); haber[k] = p.hal === "isaret" ? haber[k] + DT : 0; }); } }
});
test("köpek ve sensör yalnız kıpırdayanı fark eder, yalnız yüksek seviyede çıkar", () => {
  const say = z => { const o = K.kur(5, z, VERI); return [o.kopekler.length, o.lambalar.length]; }; des(say(0), [0, 0]); des(say(2), [0, 0]); ok(say(4)[0] > 0 && say(4)[1] === 0 && say(8)[0] > 0 && say(8)[1] > 0);
  for (const tur of ["kopekler", "lambalar"]) { const kur = () => bos(8, { x: 20, yerler: [], [tur]: [{ x: 20.4, t: 3.3, acik: true, sus: 0, yanik: 0 }] }), a = kur(), b = kur(); a.polisler = [polis(27, 1)]; const dur = sure(a, .5); K.bas(b); const git = sure(b, .3); ok(!dur.some(e => e.tur === "havla" || e.tur === "lamba"), tur); ok(git.some(e => e.tur === "havla" || e.tur === "lamba"), tur); }
});
test("engeller saklanma yerine değmez, her bölgede polis görünmeden beklenecek yer var", () => { for (let z = 0; z <= 8; z++) for (let s = 1; s < 30; s++) { const o = K.kur(s, z, { polis: 2, boy: 40 + s }); for (const e of [...o.kopekler, ...o.lambalar]) ok(o.yerler.every(y => Math.abs(y.x - e.x) > K.DUYAR), `${z}/${s}`); ok(o.bolgeler.length >= 2 && o.bolgeler.every(b => b.b - b.a > 5 && o.yerler.some(y => y.x > b.a + 1 && y.x < b.b - .2)), `${z}/${s}`); ok(o.yerler.at(-1).x < o.boy - 2); } });
test("aynı tohum aynı sokak ve aynı oyun", () => { const a = insan(42, 5, VERI), b = insan(42, 5, VERI), c = K.kur(43, 5, VERI); des(a, b); ok(JSON.stringify(c.yerler) !== JSON.stringify(a.yerler)); });
test("her seviyede her sokak görünmeden geçilebilir", () => { for (const [z, p] of [[0, 1], [4, 2], [8, 1], [8, 2]]) { const l = cok(bilen, z, { ...VERI, polis: p }, 14); ok(oran(l, o => o.kazandi && K.derece(o) === 3) >= .92, `seviye ${z}, ${p} polis: ${l.map(o => K.yuzde(o))}`); } });
test("sıradan el ilk seviyede rahat kazanır, son seviyede zorlanır ama kazanabilir", () => {
  const kolay = cok(insan, 0), zor = cok(insan, 8, { ...VERI, polis: 2 }), k = oran(kolay, o => o.kazandi), z = oran(zor, o => o.kazandi), d = l => orta(l.map(K.derece)); ok(k >= .97, `kolay ${k}`); ok(d(kolay) > 2.4, `derece ${d(kolay)}`); ok(z > .6, `zor ${z}`); ok(d(zor) < d(kolay) - .15, `${d(kolay)} ${d(zor)}`); // bu el hiç dalmaz: usta sayılır, hedefi yüzde 80 üstü
});
test("bir el 45-80 saniye sürer", () => { for (const [z, p] of [[0, 1], [4, 1], [8, 2]]) { const t = cok(insan, z, { ...VERI, polis: p }).filter(o => o.kazandi).map(o => o.t), m = orta(t); ok(m > 45 && m < 80, `seviye ${z}: ${m}`); } });
test("hiç durmadan yürüyen yakalanır", () => { for (const z of [0, 4, 8]) { const l = cok((s, z, v) => { const o = K.kur(s, z, v); K.bas(o); sure(o, 90); return o; }, z); ok(oran(l, o => o.bitti && !o.kazandi) > (z ? .95 : .6), `seviye ${z}`); } });
test("kötü girdi çökertmez", () => {
  for (const v of [undefined, null, 5, "x", [], { polis: 9, boy: -4 }, { polis: "2", boy: NaN, esya: 7, varis: {} }, { boy: 1e9 }]) for (const z of [undefined, -3, 99, NaN, 2.5]) { const o = K.kur(NaN, z, v); ok(o.boy >= 36 && o.boy <= 90 && [1, 2].includes(o.polisler.length) && K.ESYALAR.includes(o.esya) && typeof o.varis === "string"); for (const dt of [NaN, -1, 0, undefined, 1e9, .02]) K.ilerle(o, dt); K.birak(o); K.birak(o); K.bas(o); K.bas(o); K.ilerle(o, .02); ok(Number.isFinite(o.x) && Number.isFinite(o.suphe)); }
});
test("derece şüpheye göre", () => des([0, .15, .3, .5, .8].map(suphe => K.derece({ kazandi: true, suphe })), [3, 3, 2, 2, 1]));

// Çizim: sözleşme, sızıntı, ekranda kalma
const T = await import("three"), { saklanKur, ORNEK } = await import("../saklan.js"), bel = {}, M = (r, o) => o ? new T.MeshStandardMaterial({ color: r, ...o }) : bel[r] ??= new T.MeshStandardMaterial({ color: r });
test("çizim sözleşmeye uyar: bas, bırak, bit; tekrar başlayınca sahne büyümez", () => {
  let son; const r = { autoClear: true, render: (s, c) => { if (c.isPerspectiveCamera) son = [s, c]; }, clearDepth() {} }, x = saklanKur(r, M), say = () => son[0].children.length;
  x.basla(ORNEK, 0, {}); x.guncelle(.03, 390, 844, false); const ilk = say(); x.isaret("in", 200, 600); let ol = []; for (let i = 0; i < 30; i++) ol.push(...x.guncelle(.03, 390, 844, false)); ok(x.o.x > 1); const yer = x.o.x; for (let i = 0; i < 9; i++) x.guncelle(.03, 390, 844, true); es(x.o.x, yer); x.isaret("kalk", 200, 600); const d = x.durum(); des([d.birim, d.kalan, d.hedef], ["şüphe", null, 100]); ok(Number.isInteger(d.puan));
  x.o.x = x.o.boy - .1; x.isaret("in", 1, 1); for (let i = 0; i < 40; i++) ol.push(...x.guncelle(.03, 390, 844, false)); es(ol.filter(e => e.tur === "bitti").length, 1); ok(ol.every(e => ["ses", "yazi", "bitti"].includes(e.tur)), JSON.stringify(ol)); ok(ol.filter(e => e.tur === "yazi").every(e => Number.isFinite(e.x) && Number.isFinite(e.y) && !/[—–]/.test(e.yazi)));
  for (let i = 0; i < 4; i++) { x.basla(ORNEK, 0, {}); x.guncelle(.03, 390, 844, false); } es(say(), ilk); ok(r.autoClear);
});
test("beş bölgede de saklanılır; bölgeden bölgeye geçince sahne büyümez, bitişte kapının önüne koşar", () => {
  let s; const r = { autoClear: true, render: (q, c) => { if (c.isPerspectiveCamera) s = q; }, clearDepth() {} }, x = saklanKur(r, M), VARIS = { mahalle: "BEKÇİ", meydan: "DEPO ARKASI", sahil: "İSKELE", hava: "TERMİNAL", koy: "YAYLA EVİ" }, sar = n => { for (let i = 0; i < n; i++) x.guncelle(.03, 390, 844, false); };
  const say = () => { let n = 0, u = 0; s.traverse(q => { n++; ok(!Number.isNaN(q.position.x + q.position.y + q.scale.x), q.type); }); const kalip = new Set(); s.traverse(q => { if (q.isMesh) kalip.add(q.geometry); }); for (const g of kalip) u += (g.index?.count ?? g.attributes.position.count) / 3; return [n, u]; };
  const tur = () => Object.entries(VARIS).map(([bolge, varis]) => { x.basla({ polis: 1, boy: 54, varis, bolge }, 0, {}); x.o.polisler = []; sar(1); const a = s.children.length, [, u] = say(); ok(u < 3e5, `${bolge} ${u}`); for (const tur of K.YERLER) { const y = x.o.yerler.find(y => y.tur === tur); if (!y) continue; x.o.x = y.x; x.isaret("in", 1, 1); x.isaret("kalk", 1, 1); sar(20); ok(x.o.gizli, `${bolge} ${tur}`); } x.o.x = x.o.boy - .1; x.isaret("in", 1, 1); sar(40); ok(x.o.kazandi, bolge); return a; });
  tur(); const a = tur(), b = tur(); des(a, b); x.basla({ ...VERI, bolge: "ay" }, 0, {}); sar(1); es(s.children.length, a[0]);
});
test("polisten saklanma sahnesi hangi sokak gelirse gelsin 300 bin üçgeni aşmaz", t => {
  let s; const r = { autoClear: true, render: (q, c) => { if (c.isPerspectiveCamera) s = q; }, clearDepth() {} }, x = saklanKur(r, M), asil = Math.random; t.after(() => { Math.random = asil; });
  const yuk = () => { const k = new Set(); s.traverse(q => { if (q.isMesh) k.add(q.geometry); }); let u = 0; for (const g of k) u += (g.index?.count ?? g.attributes.position.count) / 3; return u; };
  for (const [bolge, varis] of [["mahalle", "BEKÇİ"], ["meydan", "DEPO ARKASI"], ["koy", "YAYLA EVİ"]]) { let en = 0; for (let i = 0; i < 40; i++) { let ilk = true; Math.random = () => ilk ? (ilk = false, (i * 7919 % 1000) / 1000) : asil(); x.basla({ polis: 1, boy: 54, varis, bolge }, 0, {}); Math.random = asil; x.guncelle(.03, 390, 844, false); en = Math.max(en, yuk()); } t.diagnostic(`${bolge} en agir ${en}`); ok(en < 3e5, `${bolge} ${en}`); }
});
