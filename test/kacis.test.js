// Kaçış: üç izli koşunun kuralları, sanal oyuncularla ölçülmüş zorluğu ve çizimin sözleşmeye uyması
import test from "node:test"; import assert from "node:assert/strict";
import "./three-yolu.js"; import * as K from "../kacis-kural.js";
const { equal: es, deepEqual: des, ok } = assert, V = { topla: "banknot", hedef: 40, kovalayan: "kopek", boy: 420, varis: "BANKA", gece: false }, SEVIYE = [0, 1, 2, 3, 4, 5, 6, 7, 8], TOHUM = Array.from({ length: 25 }, (_, i) => i * 37 + 1);

// Sanal oyuncu: sıradaki engele bakar, açık ize geçer, alçağın üstünden atlar. hata: engeli hiç görmediği oran, sapma: zıplama anındaki şaşma (sn), karar: engele kaç saniye kala döndüğü
const EL = { kusursuz: { hata: 0, sapma: 0, karar: .75 }, usta: { hata: .05, sapma: .1, karar: .6 }, acemi: { hata: .13, sapma: .17, karar: .5 } };
function oyna(tohum, seviye, el, veri = V, kare = 1 / 60) {
  const o = K.kur(tohum, seviye, veri), e = EL[el], olay = []; let z = tohum * 7919 + 13, sira = -1, gormez = false, an = 0; const r = () => (z = z * 16807 % 2147483647) / 2147483647, sap = () => (r() + r() + r() - 1.5) * 2 * e.sapma;
  for (let t = 0; t < 240 && !o.bitti; t += kare) {
    const k = o.siralar.findIndex(s => s > o.yol - .9), z0 = o.siralar[k]; if (k !== sira) { sira = k; gormez = r() < e.hata; an = K.ayar(seviye).zipla / 2 + sap(); }
    const s = o.engeller.filter(x => x.sira === k), kalan = (z0 - o.yol) / K.hizi(o), ne = i => s.find(x => x.iz === i); let git = o.iz; const esya = o.esyalar.find(x => !x.alindi && x.z > o.yol + .6);
    if (esya && (k < 0 || esya.z < z0 + 1 || kalan > 1.6)) git = esya.iz; if (k >= 0 && kalan < e.karar) { const puan = i => (ne(i)?.tur === "yuksek" ? 9 : ne(i) ? 1 : 0) + Math.abs(i - o.iz) * .2 - (esya?.iz === i ? 1.1 : 0); git = [0, 1, 2].sort((a, b) => puan(a) - puan(b))[0]; } if (!e.hata && esya && (k < 0 || esya.z < z0 + 2)) git = esya.iz;
    if (!gormez || kalan < -.05) { if (git !== o.iz && (kalan > .3 || kalan < -.1 || k < 0)) olay.push(...K.dokun(o, git)); const q = ne(o.iz); if (q?.tur === "alcak" && o.zip < 0 && (q.z - o.yol) / K.hizi(o) < an && q.z > o.yol) olay.push(...K.dokun(o, o.iz)); }
    olay.push(...K.ilerle(o, kare));
  } return { o, olay, son: olay.filter(x => x.tur === "bitti") };
}
const oran = (el, seviye, n = 60) => Array.from({ length: n }, (_, i) => oyna(i * 11 + 3, seviye, el).son[0].kazandi).filter(Boolean).length / n;
// Yoldaki her şeyi kaldırıp yerine istediğimiz engeli koyar
const bos = (ek = {}, veri = V) => Object.assign(K.kur(5, 0, veri), { engeller: [], esyalar: [], siralar: [] }, ek), engel = (ne, iz, z, no = 0) => ({ no, sira: 0, iz, z, ne, ...K.ENGEL[ne] }), kos = (o, sn, kare = 1 / 60) => { const ol = []; for (let t = 0; t < sn; t += kare) ol.push(...K.ilerle(o, kare)); return ol; }, turler = ol => ol.map(x => x.tur);

test("her sırada geçilebilir bir iz var, sıralar arasında iki iz değiştirecek süre var", () => {
  for (const s of SEVIYE) for (const t of TOHUM) { const o = K.kur(t, s, V); ok(o.siralar.length > 12, `seviye ${s}: ${o.siralar.length} sıra`);
    o.siralar.forEach((z, i) => { const e = o.engeller.filter(x => x.sira === i), yuksek = new Set(e.filter(x => x.tur === "yuksek").map(x => x.iz)); ok(e.length > 0 && yuksek.size < 3, `seviye ${s} tohum ${t} sıra ${i}`); es(new Set(e.map(x => x.iz)).size, e.length); if (s < 4) ok(e.length < 3, "kolay seviyede bir iz tamamen boş kalır");
      if (i) { const once = Math.max(...o.engeller.filter(x => x.sira === i - 1).map(x => x.z + x.boy)), simdi = Math.min(...e.map(x => x.z - x.boy)); const sn = (simdi - once) / K.yolHizi(o, z); ok(sn > K.IZ_SURE * 2 + .2, `seviye ${s} tohum ${t} sıra ${i}: ${sn.toFixed(2)} sn`); } }); }
});
test("kusursuz oyuncu her seviyede hiç çarpmadan varır: önü kapanan yol yok, eşyaların izi hep güvenli", () => { for (const s of SEVIYE) for (const t of TOHUM) { const { o, son } = oyna(t, s, "kusursuz"); des([o.carpma, son[0].kazandi], [0, true], `seviye ${s} tohum ${t}`); ok(o.puan >= o.n * .95, `seviye ${s} tohum ${t}: ${o.puan}/${o.n}`); } });
test("acemi en kolay seviyede rahat kazanır, en zorda usta zorlanır ama kazanabilir", () => { const a0 = oran("acemi", 0), a8 = oran("acemi", 8), u8 = oran("usta", 8); ok(a0 >= .7 && a0 < .95, `acemi 0: ${a0}`); ok(u8 > .2 && u8 < .9, `usta 8: ${u8}`); ok(a8 < u8 && a8 < .5, `acemi 8: ${a8}`); });
test("koşu 45-75 saniye sürer, seviye arttıkça hızlanır", () => { for (const boy of [260, 420, 600]) for (const s of SEVIYE) { const { o } = oyna(9, s, "kusursuz", { ...V, boy }); ok(o.t > 44 && o.t < 79, `boy ${boy} seviye ${s}: ${o.t.toFixed(1)}`); } for (let s = 1; s < 9; s++) { const a = K.ayar(s - 1), b = K.ayar(s); ok(b.hiz > a.hiz && b.aralik < a.aralik && b.iki > a.iki && b.uc >= a.uc); } });
test("kendi izine dokunan zıplar, başka ize dokunan geçer; havada iz değişir", () => {
  const o = bos(); es(o.iz, 1); des(turler(K.dokun(o, 1)), ["zipla"]); kos(o, .2); ok(K.yukseklik(o) > .5); des(turler(K.dokun(o, 2)), ["iz"]); kos(o, .3); es(o.x, 2); ok(K.yukseklik(o) > 0); kos(o, 1); es(K.yukseklik(o), 0); des(turler(K.dokun(o, 0)), ["iz"]); kos(o, .5); es(o.x, 0);
});
test("alçağın üstünden atlanır, yükseğin üstünden atlanmaz, boş izde bir şey olmaz", () => {
  const dene = (ne, zipla, iz = 1) => { const o = bos({ yol: 50, t: 9 }); const v = K.hizi(o); o.engeller = [engel(ne, iz, 50 + v * K.ayar(0).zipla / 2)]; if (zipla) K.dokun(o, 1); kos(o, 1.5); return o.carpma; };
  for (const ne in K.ENGEL) { es(dene(ne, false), 1, ne); es(dene(ne, true), K.ENGEL[ne].tur === "yuksek" ? 1 : 0, ne); es(dene(ne, false, 2), 0, ne); }
});
test("üçüncü çarpmada kovalayan yakalar, bitti bir kez gelir, sonrası sessiz", () => {
  for (const kovalayan of ["kopek", "hirsiz", "zabita"]) { const o = bos({}, { ...V, kovalayan }); o.engeller = [30, 60, 90, 120].map((z, i) => engel("araba", 1, z, i)); const ol = kos(o, 40), c = ol.filter(x => x.tur === "carp"); des(c.map(x => x.carpma), [1, 2, 3]); es(o.evre, "yakalandi"); des(ol.filter(x => x.tur === "bitti"), [{ tur: "bitti", kazandi: false, derece: 0, puan: 0 }]); des([kos(o, 2), K.dokun(o, 0), K.dokun(o, 1)], [[], [], []]); }
});
test("kovalayan yoksa çarpma yakalatmaz ama topladığını döker; hedefi tutmayan kapıya varsa da kaybeder", () => {
  const veri = { ...V, kovalayan: null }, o = bos({ puan: 45 }, veri); o.engeller = [30, 60, 90, 120, 150].map((z, i) => engel("motor", 1, z, i)); const ol = kos(o, 90); es(o.carpma, 5); es(o.puan, 5); // ilk seviyede her çarpma sekiz tane döker const [b, ...art] = ol.filter(x => x.tur === "bitti"); es(art.length, 0); des([b.kazandi, b.derece], [false, 0]); ok(turler(ol).includes("vardi"));
  const y = bos({ puan: K.kur(5, 0, veri).hedef }, veri); ok(kos(y, 90).find(x => x.tur === "bitti").kazandi);
});
test("derece toplanana ve çarpmaya bakar", () => { const d = (p, carpma) => K.derece({ evre: "vardi", n: 100, hedef: 40, puan: p, carpma }); des([d(95, 0), d(95, 1), d(80, 2), d(60, 0), d(45, 0), d(45, 2), d(39, 0)], [3, 3, 2, 2, 1, 1, 0]); es(K.derece({ evre: "yakalandi", n: 100, hedef: 40, puan: 99, carpma: 3 }), 0); });
test("hedefe yetecek kadar eşya var, hiçbiri yüksek engelin içinde değil", () => {
  for (const s of SEVIYE) for (const t of TOHUM) for (const hedef of [10, 40, 90, 5000]) { const o = K.kur(t, s, { ...V, hedef }); es(o.n, o.esyalar.length); ok(o.hedef >= 1 && o.n >= o.hedef * 1.4, `seviye ${s} hedef ${hedef}: ${o.hedef}/${o.n}`); if (hedef < 50) es(o.hedef, hedef); for (const e of o.esyalar) ok(!o.engeller.some(x => x.iz === e.iz && x.tur === "yuksek" && Math.abs(x.z - e.z) < x.boy + .3), `${t} ${e.z}`); }
});
test("aynı tohum aynı oyun, başka tohum başka oyun; kare hızı sonucu değiştirmez", () => {
  const iz = o => JSON.stringify([o.engeller, o.esyalar]); es(iz(K.kur(7, 4, V)), iz(K.kur(7, 4, V))); ok(iz(K.kur(7, 4, V)) !== iz(K.kur(8, 4, V))); des(oyna(7, 4, "acemi").olay, oyna(7, 4, "acemi").olay);
  const a = bos({ puan: 0 }), b = bos({ puan: 0 }); for (const o of [a, b]) o.engeller = [engel("araba", 1, 40)]; const x = kos(a, 30, 1 / 60), y = kos(b, 30, 1 / 15); des(turler(x), turler(y)); ok(Math.abs(a.yol - b.yol) < 1.5, `${a.yol} ${b.yol}`);
});
test("kötü girdi çökertmez", () => {
  const kotu = [undefined, null, 5, "x", [], {}, { topla: "ejderha", hedef: -3, kovalayan: 7, boy: NaN, varis: null }, { topla: "constructor", hedef: "çok", kovalayan: "__proto__", boy: -50, varis: { a: 1 } }, { boy: 1e9, hedef: 1e9 }, { boy: Infinity, hedef: Infinity, topla: null }, { topla: "çay", kovalayan: "köpek", hedef: "12", boy: "300", varis: "" }];
  for (const v of kotu) for (const s of [0, 8, -4, 99, NaN, undefined, "3"]) { const o = K.kur(NaN, s, v); ok(o.boy >= 100 && o.boy <= 1500 && o.hedef >= 1 && o.n >= o.hedef && o.varis.length > 0, JSON.stringify(v)); for (const dt of [0, -1, NaN, undefined, 1e9, .016]) ok(Array.isArray(K.ilerle(o, dt))); for (const i of [-1, 3, NaN, null, undefined, "1", 1.5, 1]) ok(Array.isArray(K.dokun(o, i))); ok([o.yol, o.x, o.hiz].every(Number.isFinite)); }
  const o = K.kur(1, 0, kotu.at(-1)); des([o.topla, o.kovalayan, o.hedef, o.boy], ["cay", "kopek", 12, 300]); des([K.ilerle(null, 1), K.dokun(null, 1)], [[], []]);
});
test("ortada tempo artar, ikinci yarıda top yuvarlanıp yan ize geçer; her koşu başka dizilir", () => {
  let top = 0; for (const s of SEVIYE) for (const t of TOHUM) { const o = K.kur(t, s, V); ok(K.yolHizi(o, o.boy * .6) > K.yolHizi(o, o.boy * .45) * 1.12);
    for (const e of o.engeller.filter(x => x.ne === "top")) { top++; ok(e.z > o.boy / 2); es(Math.abs(e.kay - e.iz), 1); es(o.engeller.filter(x => x.sira === e.sira).length, 1); } } ok(top > 100, `${top}`);
  const o = bos({ yol: 300, t: 9 }); o.engeller = [{ ...engel("top", 0, 330), kay: 1 }]; const ol = kos(o, 8); es(ol.filter(x => x.tur === "top").length, 1); es(o.engeller[0].iz, 1); es(o.engeller[0].x, 1); es(o.carpma, 1);
  const b = bos(); es(kos(b, 70).filter(x => x.tur === "tempo").length, 1);
});
test("üç uyuyan kediyi uyandırmadan atlayanın peşine kedi takılır", () => {
  const kur = () => { const o = bos({ yol: 20, t: 9 }); o.engeller = [30, 45, 60, 75].map((z, i) => engel("kedi", 1, z, i)); return o; }, o = kur(), ol = []; for (let t = 0; t < 14; t += 1 / 60) { const e = o.engeller.find(x => x.z > o.yol); if (e && (e.z - o.yol) / K.hizi(o) < .36 && o.zip < 0) K.dokun(o, 1); ol.push(...K.ilerle(o, 1 / 60)); }
  es(o.carpma, 0); es(ol.filter(x => x.tur === "kedi").length, 1); ok(o.dost); const y = kur(); kos(y, 12); ok(!y.dost);
});

// Çizim dosyası: çizmeyen bir ekranla, sahnenin kendisi ölçülür
const T = await import("three"), { kacisKur, ORNEK, SERIT } = await import("../kacis.js"), W = 390, H = 844;
function cizim() { const bel = {}, M = (renk, o) => o ? new T.MeshStandardMaterial({ color: renk, ...o }) : bel[renk] ??= new T.MeshStandardMaterial({ color: renk }), e = {}; e.x = kacisKur({ render(s, c) { e.s = s; e.c = c; } }, M); e.kos = (sn, donuk = false) => { const ol = []; for (let i = 0; i < sn * 60; i++) ol.push(...e.x.guncelle(1 / 60, W, H, donuk)); return ol; }; e.px = (a, b, c) => { const v = new T.Vector3(a, b, c).project(e.c); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }; return e; }
const E = cizim();
test("çizim sözleşmeye uyar: donukken ilerlemez, bitti bir kez gelir, yazılar ekranın içinde", () => {
  des([E.x.guncelle(.016, W, H, false), E.x.isaret("in", 10, 10)], [[], []]); E.x.basla({ ...ORNEK, tohum: 3 }, 8, {}); des(E.kos(1, true), []); es(E.x.o.yol, 0); des(Object.keys(E.x.durum()).slice(0, 5), ["puan", "hedef", "birim", "kalan", "toplam"]); es(E.x.durum().kalan, null);
  for (const [x, iz] of [[20, 0], [380, 2], [200, 1]]) { des(E.x.isaret("in", x, 700), [{ tur: "ses", ad: "dokun" }]); es(E.x.o.iz, iz); } des([E.x.isaret("kay", 20, 700), E.x.isaret("kalk", 20, 700)], [[], []]); es(E.x.o.iz, 1);
  const ol = E.kos(100), AD = "dokun banknot bozuk bos yakala kat bosa kilit gidis kovdu calindi insa hedefe".split(" "); es(ol.filter(x => x.tur === "bitti").length, 1); for (const x of ol) { ok(["ses", "yazi", "bitti"].includes(x.tur), x.tur); if (x.tur === "ses") ok(AD.includes(x.ad), x.ad); if (x.tur === "yazi") ok(x.x >= 40 && x.x <= W - 40 && x.y > 90 && x.y < H - 40 && !/[—–]/.test(x.yazi) && typeof x.iyi === "boolean", JSON.stringify(x)); }
});
const Y = cizim(); // ayrı sahne: sallanan kameranın saati öbür ölçümleri kaydırmasın
test("üst şeride hedef, can ve bitiş nedeni verilir: neden kaybettiği yazıyla söylenir", () => {
  Y.x.basla({ ...ORNEK, hedef: 26, kovalayan: "zabita", tohum: 3 }, 0, {}); let d = Y.x.durum(); des([d.puan, d.hedef, d.birim, d.can, d.canToplam, d.neden], [0, 26, "banknot", 3, 3, ""]);
  Y.x.o.engeller = [20, 45, 70].map((z, i) => engel("araba", 1, z, i)); Y.x.o.esyalar = []; const ol = []; while (Y.x.o.carpma < 1) ol.push(...Y.kos(.1)); es(Y.x.durum().can, 2); ol.push(...Y.kos(40)); d = Y.x.durum(); es(d.can, 0); es(d.neden, "Üç kez çarptın, zabıta yetişti."); es(ol.find(x => x.tur === "bitti").neden, d.neden);
  Y.x.basla({ ...ORNEK, hedef: 26, kovalayan: null, tohum: 3 }, 0, {}); des([Y.x.durum().can, Y.x.durum().canToplam], [null, null]); Object.assign(Y.x.o, { engeller: [], esyalar: [], puan: 18, yol: Y.x.o.boy - 5 }); const b = Y.kos(6).find(x => x.tur === "bitti"); es(b.kazandi, false); es(b.neden, `${Y.x.o.hedef} banknot yerine 18 topladın.`); es(Y.x.durum().neden, b.neden);
  Y.x.basla({ ...ORNEK, hedef: 26, tohum: 3 }, 0, {}); Object.assign(Y.x.o, { engeller: [], esyalar: [], puan: 30, yol: Y.x.o.boy - 5 }); const k = Y.kos(6).find(x => x.tur === "bitti"); es(k.kazandi, true); es(k.neden, "");
});
test("kovalayan insan yanda koşar: veznedarı da üç izden gelen engeli de örtmez", () => {
  for (const kovalayan of ["zabita", "hirsiz"]) for (const carpma of [0, 1, 2]) for (const iz of [0, 1, 2, 1]) { Y.x.basla({ ...ORNEK, kovalayan, tohum: 3 }, 0, {}); Object.assign(Y.x.o, { engeller: [], esyalar: [], carpma }); Y.x.isaret("in", [20, 200, 380][iz], 700); Y.x.o.zip = -1; Y.kos(3);
    let k; Y.s.traverse(q => { if (q.name === "kovalayan" && q.visible) k = q; }); k.updateWorldMatrix(true, true); const n = [], v = new T.Vector3(); k.traverse(m => { if (m.isMesh) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); n.push(Y.px(v.x, v.y, v.z)); } } });
    const orten = (x, y, pay) => n.some(q => Math.abs(q[0] - x) < pay && q[1] < y), ic = n.filter(q => q[0] > 0 && q[0] < W).length / n.length, yer = `${kovalayan} çarpma ${carpma} iz ${iz}`; ok(ic > .7, `${yer}: ekranda kalan pay ${ic.toFixed(2)}`); ok(!n.some(q => Math.abs(q[0] - W / 2) < 60), `${yer}: yolun ortası açık`); ok(!orten(Y.px((iz - 1) * SERIT, .9, 0)[0], H, 45), `${yer}: veznedar açık`); for (const i of [0, 1, 2]) ok(!orten(...Y.px((i - 1) * SERIT, .3, -3), 20), `${yer}: ${i}. izdeki engel açık`); }
});
test("veznedar üç izde de ekranın içinde ve okunur, önündeki engeller görünür", () => {
  E.x.basla({ ...ORNEK, tohum: 3 }, 0, {}); for (const iz of [0, 1, 2]) { E.x.o.engeller = []; E.x.isaret("in", [20, 200, 380][iz], 700); E.x.o.zip = -1; E.kos(1.2); const X = (iz - 1) * SERIT, [sol, a] = E.px(X - .47, 0, 0), [sag] = E.px(X + .47, 0, 0), [, tepe] = E.px(X, 1.73, 0); ok(sol > 12 && sag < W - 12, `${sol} ${sag}`); ok(a - tepe > 140 && tepe > 300 && a < H - 120, `${tepe} ${a}`); for (const i of [-1, 1]) { const [x, y] = E.px(i * (SERIT + .5), 0, -9); ok(x > 10 && x < W - 10 && y > 200 && y < tepe + 20, `${x} ${y}`); } }
});
test("tekrar tekrar başlayınca sahne büyümez, çizim sayısı telefona uygun kalır", () => {
  const say = () => { let n = 0, c = 0, l; E.s.updateMatrixWorld(true); E.s.traverse(x => { n++; if (x.isDirectionalLight) l = x; }); l.shadow.updateMatrices(l); const f = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(E.c.projectionMatrix, E.c.matrixWorldInverse)), g = l.shadow.getFrustum(), gor = (q, x) => !x.frustumCulled || q.intersectsObject(x); E.s.traverseVisible(x => { if (x.isMesh) c += gor(f, x) + (x.castShadow && gor(g, x)); }); return [n, c]; }, tur = () => { const l = []; for (const [i, topla] of K.TOPLA.entries()) { E.x.basla({ topla, kovalayan: [...K.KOVALAYAN, null][i], boy: 200, tohum: i + 1, varis: "KAPI " + i, gece: i % 2 }, 8, i % 2 ? { bas: "fotr" } : {}); for (let k = 0; k < 8; k++) { E.kos(1); l.push(say()); } } return l; }; tur(); const a = tur(), b = tur(); des(a, b); ok(Math.max(...a.map(x => x[1])) <= 150, `çizim ${Math.max(...a.map(x => x[1]))}`);
});

// Bölge: aynı koşu beş ayrı yerde geçer, sonunda adı ne diyorsa o yapı durur
const { cepheTuru, cepheYap } = await import("../cephe.js"), { BOLGELER, bolgeBul } = await import("../sokak.js"), { GOREVLER } = await import("../hikaye-veri.js"), GECE = Object.values(GOREVLER).filter(g => ["kacis", "saklan"].includes(g.oyun));
test("gece görevi oyuna bölgesini söyler, tekrar denerken de", async () => {
  const { gorevKur } = await import("../gorev.js"), el = {}, $ = id => el[id] ??= {}, gelen = [], s = { gorevler: [] }, sahne = { gorevHazirla: async () => {}, gorevBasla: (ad, veri) => gelen.push(veri), gorevDondur() {}, gorevDurum: () => null };
  const G = gorevKur({ $, E: { yasam: { enerji: { gece: 1 } } }, H: { gorevBasla: () => [{}] }, sahne, cal() {}, yaz: String, al: () => s, isle() {}, kaydet() {}, gorunus: () => ({}), konus() {}, cikti() {} });
  await G.ac({ ad: "x", oyun: "kacis", bolge: "koy", veri: { varis: "AĞIL", gece: true }, odul: {} }); el.gorevBasla.onclick(); el.gorevBasla.onclick(); des(gelen, Array(2).fill({ varis: "AĞIL", gece: true, bolge: "koy" }));
});
test("her görevin sonunda adına benzeyen bir yapı var, tanınmayan ada sade ev düşer", () => {
  for (const g of GECE) ok(cepheTuru(g.veri.varis) !== "ev", g.veri.varis); des(["AĞIL", "ağıl", "YAYLA EVİ", "DOĞUM", "VAPUR", "ATM", "", null, 7].map(cepheTuru), ["agil", "agil", "yayla", "dogum", "vapur", "ev", "ev", "ev", "ev"]); des([{ bolge: "koy" }, { bolge: "ay" }, null, {}].map(bolgeBul), ["koy", "mahalle", "mahalle", "mahalle"]);
  const bel = {}, R = Object.assign(r => bel[r] ??= new T.MeshStandardMaterial({ color: r }), { IS: r => bel["i" + r] ??= new T.MeshBasicMaterial({ color: r }) });
  for (const ad of [...new Set(GECE.map(g => g.veri.varis)), "BAŞKA YER"]) { const c = cepheYap(R, ad), b = new T.Box3().setFromObject(c); ok(c.en >= 4 && c.en <= 7 && b.min.y > -2 && b.max.y > 2 && b.max.y < 9, `${ad} ${b.max.y}`); }
});
test("beş bölge de kurulur, bölgeden bölgeye geçince sahne büyümez, çizim sayısı sınırda kalır", () => {
  const say = () => { let n = 0, c = 0, u = 0; E.s.traverse(() => n++); E.s.traverseVisible(x => { if (x.isMesh) { c++; u += (x.geometry.index?.count ?? x.geometry.attributes.position.count) / 3; } }); return [n, c, u]; }, tur = () => BOLGELER.map(bolge => { const g = GECE.find(g => g.bolge === bolge); E.x.basla({ topla: "simit", hedef: 20, kovalayan: "kopek", boy: 200, varis: g.veri.varis, gece: true, bolge, tohum: 5 }, 0, {}); E.x.o.koru = 99; E.kos(3); const s = say(); ok(s[1] < 150 && s[2] < 7e5, `${bolge} ${s}`); E.x.o.yol = E.x.o.boy - 1; E.kos(2); ok(E.x.o.bitti, bolge); return s[0]; });
  tur(); const a = tur(), b = tur(); des(a, b);
});
