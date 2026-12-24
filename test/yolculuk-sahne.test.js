// Yolculuk sahnesi: durak, yol, kartpostal. Adımların sırası, dokunup atlama, bozuk bilgi ve çizimin sözleşmeye uyması
import test from "node:test"; import assert from "node:assert/strict";
import "./three-yolu.js"; import * as K from "../yolculuk-kural.js"; import { KONUSAN } from "../kisiler.js";
const { equal: es, deepEqual: des, ok } = assert;
const V = { eski: "mahalle", yeni: "meydan", gun: 9, kedi: true, icat: "cay", ugurlayan: ["bakkal", "okul", "firin", "berber"], satirlar: [{ ad: "Biriken para", deger: 12340 }, { ad: "Kurulan ATM", deger: 5 }, { ad: "Doğru para", deger: "%94" }], soz: "Bakkal kapıya kadar geldi." };
const oyna = (v, kare = 1 / 60, sn = 20) => { const o = K.kur(v), ol = []; for (let t = 0; t < sn && !o.bitti; t += kare) for (const x of K.ilerle(o, kare)) ol.push({ ...x, adim: K.adim(o).ad }); return { o, ol }; };
const turler = ol => ol.filter(x => x.tur !== "ses").map(x => x.tur);

test("hiç dokunulmazsa 9-11 saniyede biter: durak, yol, kart", () => {
  const { o, ol } = oyna(V); ok(o.bitti && o.saat >= 9 && o.saat <= 11, o.saat.toFixed(2)); des(o.adimlar.map(a => a.ad), ["durak", "yol", "kart"]); des(turler(ol), ["kart", "bitti"]); es(ol.at(-1).tur, "bitti");
});
test("kare hızı olayları değiştirmez; tek dev adımda da hepsi bir kez gelir", () => {
  const ad = ol => ol.map(x => x.ad ?? x.tur).join(), a = ad(oyna(V, 1 / 120).ol); for (const k of [1 / 10, 1 / 30]) es(ad(oyna(V, k).ol), a); es(ad(K.ilerle(K.kur(V), 60)), a);
});
test("dokunuş bir adım ilerletir; kart inmeden dokununca iner ve damgalanır, sonraki dokunuş kapatır", () => {
  const o = K.kur(V), ol = []; ol.push(...K.atla(o)); es(K.adim(o).ad, "yol"); ol.push(...K.atla(o)); es(K.adim(o).ad, "kart"); ok(!turler(ol).length);
  ol.push(...K.atla(o)); des(turler(ol), ["kart"]); ok(!o.bitti && o.t >= K.MUHUR); des(K.atla(o), []); ok(!o.bitti, "Devam düğmesi gelmeden ikinci dokunuş kartı kapatmaz"); K.ilerle(o, .8); ol.push(...K.atla(o)); des(turler(ol), ["kart", "bitti"]); des(K.atla(o), []); des(K.ilerle(o, 5), []);
});
test("yol hiç geri gitmez, atlansa da kart inerken yeni bölgeye varır", () => {
  for (const atlanan of [null, 0, .4, 2]) { const o = K.kur(V); let once = 0; if (atlanan !== null) { K.atla(o); K.ilerle(o, atlanan); K.atla(o); } for (let i = 0; i < 720; i++) { K.ilerle(o, 1 / 60); const y = K.yolPay(o); ok(y >= once - 1e-9 && y <= 1 + 1e-9, `${once} -> ${y}`); once = y; } es(once, 1); }
});
test("yolun hızı adım değişirken sıçramaz", () => { const o = K.kur(V), h = []; let once = 0; for (let i = 0; i < 600; i++) { K.ilerle(o, 1 / 60); const y = K.yolPay(o); if (K.adim(o).ad !== "durak") h.push(y - once); once = y; } for (let i = 2; i < h.length; i++) ok(Math.abs(h[i] - h[i - 1]) < 4e-4, i + ": " + (h[i] - h[i - 1])); });
test("banknot tümsekte çıkar, yakalanınca elde kalır; uçarken arada kopmaz", () => {
  es(K.banknot(K.TUMSEK - .1).hal, "yok"); es(K.banknot((K.TUMSEK + K.YAKALA) / 2).hal, "havada"); es(K.banknot(K.YAKALA + .1).hal, "elde"); es(K.banknot(K.CEKTI + .1).hal, "yok");
  let once = K.banknot(K.TUMSEK + .001).yer; for (let t = K.TUMSEK + .01; t < K.CEKTI; t += .01) { const { yer } = K.banknot(t); ok(yer.every(Number.isFinite)); ok(Math.hypot(...yer.map((x, i) => x - once[i])) < .12, t.toFixed(2)); once = yer; }
});
test("eksik ya da bozuk bilgi sahneyi durdurmaz", () => {
  for (const v of [undefined, null, 5, {}, { eski: "ay", yeni: 3 }, { ...V, yeni: "mahalle" }, { ...V, gun: NaN, satirlar: "x", ugurlayan: 7, soz: null, icat: {} }, { ...V, satirlar: [null, {}, { ad: "A" }, { deger: 4 }], ugurlayan: ["yok", null, "bakkal", "bakkal"] }]) {
    const t = K.temizle(v); ok(K.BOLGE.includes(t.eski) && K.BOLGE.includes(t.yeni) && t.eski !== t.yeni); ok(Number.isInteger(t.gun) && t.gun >= 1); ok(t.ugurlayan.length >= 3 && t.ugurlayan.length <= 5 && t.ugurlayan.every(k => KONUSAN[k]) && new Set(t.ugurlayan).size === t.ugurlayan.length); ok(t.satirlar.length <= 4 && t.satirlar.every(s => s.ad && s.deger)); ok(t.soz.length > 5); es(typeof t.kedi, "boolean"); ok(oyna(v).o.bitti);
  }
});
test("sayılar Türkçe yazılır, en çok dört satır ve beş kişi", () => {
  const t = K.temizle({ ...V, satirlar: Array.from({ length: 7 }, (_, i) => ({ ad: "S" + i, deger: 1234.5 * i })), ugurlayan: Object.keys(KONUSAN) }); es(t.satirlar.length, 4); des([t.satirlar[0].deger, t.satirlar[1].deger], ["0", "1.234,5"]); es(t.ugurlayan.length, 5);
});
test("bölge adlarının eki doğru, uzun tire yok", () => { des(K.BOLGE.map(b => K.DEN[b]), ["Mahalle'den", "Meydan'dan", "Sahil'den", "Havalimanı'ndan", "Köy'den"]); for (const e of K.BOLGE) for (const y of K.BOLGE) if (e !== y) ok(!/[—–]/.test(K.temizle({ eski: e, yeni: y }).soz)); });

// ---- Çizim: ekran kartı olmadan, bütün adımlar sayısal olarak sağlam mı
const T = await import("three"), { yolculukKur, ORNEK } = await import("../yolculuk.js"), bel = {}, M = (c, o) => o ? new T.MeshStandardMaterial({ color: c, ...o }) : bel[c] ??= new T.MeshStandardMaterial({ color: c });
let kare = 0, hedef = null; const r = { render: () => kare++, clear() {}, setRenderTarget: h => hedef = h, getRenderTarget: () => hedef }, x = yolculukKur(r, M);
const surdur = (sn, dt = 1 / 20) => { const ol = []; for (let i = 0; i < sn / dt; i++) ol.push(...x.guncelle(dt, 390, 844, false)); return ol; };
const saglam = () => { let kotu = ""; x.S.s.updateMatrixWorld(true); x.S.s.traverse(n => { if (!kotu && n.matrixWorld.elements.some(e => !Number.isFinite(e))) kotu = n.type + " " + n.name; }); return kotu; };

test("sözleşme: basla'dan önce çağrılsa da çökmez", () => { for (const ad of ["basla", "guncelle", "isaret", "durum", "hazirla", "panel"]) es(typeof x[ad], "function"); des(x.guncelle(.1, 390, 844), []); des(x.isaret("in", 1, 1), []); x.panel(80); ok(!x.durum().bitti); });
test("hazirla işi böler, sonunda true der; ardından basla yeniden kurmaz", () => { let n = 0; while (!x.hazirla(ORNEK, {})) ok(++n < 60); ok(n > 10, n + " parça"); const a = x.S.arac, k = x.S.kisiler; x.basla(ORNEK, 0, {}); ok(x.S.arac === a && x.S.kisiler === k); });
test("baştan sona oynar: sayılar sağlam, bir kart, bir bitti, kart ekranda kalır", () => { x.basla(ORNEK, 0, {}); const ol = []; for (let i = 0; i < 12; i++) { ol.push(...surdur(1)); es(saglam(), ""); } des(turler(ol), ["kart", "bitti"]); ok(x.S.kart.g.visible); es(x.durum().evre, "kart"); ok(x.durum().bitti); ok(kare > 200); });
test("donukken zaman durur, çizim sürer; hızlı çift dokunuş iki adım atlamaz", () => { x.basla(ORNEK, 0, {}); surdur(1); const s = x.o.saat, k = kare; for (let i = 0; i < 5; i++) des(x.guncelle(.1, 390, 844, true), []); es(x.o.saat, s); es(kare, k + 5); x.isaret("kalk", 1, 1); es(x.durum().evre, "durak"); x.isaret("in", 1, 1); x.isaret("in", 1, 1); es(x.durum().evre, "yol"); });
test("beş bölgenin hepsi eski de yeni de olur; ikinci basla sahneyi büyütmez", () => {
  const say = () => { let n = 0; x.S.s.traverse(() => n++); return n; }; for (let i = 0; i < 5; i++) { x.basla({ ...ORNEK, eski: K.BOLGE[i], yeni: K.BOLGE[(i + 1) % 5] }, 0, {}); surdur(.2); x.isaret("in", 1, 1); surdur(.4); es(saglam(), ""); }
  x.hazirla({ ...ORNEK, eski: "koy", yeni: "sahil" }, {}); des(x.guncelle(.1, 390, 844), []); des(x.isaret("in", 1, 1), []); // yenisi kurulurken eskisi çizilmez
  x.basla(ORNEK, 0, {}); surdur(.2); const a = say(); for (let i = 0; i < 3; i++) { x.basla({ ...ORNEK, eski: "sahil", yeni: "hava", icat: null, kedi: false }, 0, {}); x.basla(ORNEK, 0, {}); } surdur(.2); es(say(), a); x.basla({}, 0, null); surdur(3); es(saglam(), "");
});
test("telefon sınırı: tek gölge ışığı, her adımda en çok 140 çizim ve 260 bin üçgen (gölge dahil)", () => {
  for (const eski of K.BOLGE) { x.basla({ ...ORNEK, eski, yeni: K.BOLGE[(K.BOLGE.indexOf(eski) + 2) % 5] }, 0, {}); for (const sn of [1, 3, 5]) { surdur(sn); let n = 0, u = 0, isik = 0; x.S.s.traverse(m => { if (m.isLight && m.castShadow) isik++; ok(!m.isPointLight && !m.isSpotLight); let g = m.visible; m.traverseAncestors(q => g &&= q.visible); if (!m.isMesh || !g) return; const k = 1 + m.castShadow, a = Math.min(m.geometry.drawRange.count, m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); n += k; u += a * k; }); es(isik, 1); ok(n <= 140, n + " çizim"); ok(u <= 260000, Math.round(u) + " üçgen"); } }
});
