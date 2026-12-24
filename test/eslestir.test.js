// Kasa rafı: yan yana aynı parçalar toplanır, dördü lastikli deste, altısı çelik kasa bırakır
import test from "node:test"; import assert from "node:assert/strict";
import "./three-yolu.js";
import * as K from "../eslestir-kural.js"; import { GOREVLER } from "../hikaye-veri.js";
const { equal: es, deepEqual: des, ok } = assert, { SATIR, SUTUN, EN_ZOR } = K;
const VERI = { tur: "banknot", hedef: [{ cesit: 0, adet: 16 }, { cesit: 2, adet: 16 }], hamle: 20, kilit: 3 };
// Harf haritasından raf: a-e parça, L lastikli deste, K çelik kasa, büyük harf A-E kilitli gözdeki parça
const raf = (harita, ek = {}) => { const v = { tur: "banknot", hedef: [{ cesit: 0, adet: 99 }], hamle: 9, ...ek }, o = K.kur(1, 0, v); let no = 1000; o.hamle = o.toplam = v.hamle; o.hedefler.forEach((h, i) => h.adet = h.kalan = v.hedef[i].adet); /* elde kurulan rafta sayılar katlanmaz */ harita.trim().split(/\s+/).forEach((satir, r) => [...satir].forEach((h, s) => { o.g[r][s] = h === "L" ? { no: no++, ne: "lastik", c: null, kilit: false } : h === "K" ? { no: no++, ne: "kasa", c: null, kilit: false } : { no: no++, ne: "parca", c: "abcde".indexOf(h.toLowerCase()), kilit: h !== h.toLowerCase() }; })); return o; };
const DUZ = "abcdea cdeabc eabcde bcdeab deabcd abcdea cdeabc"; // hiç grup yok
const degis = (h, ...n) => { const d = h.split(" ").map(x => [...x]); for (const [r, s, k] of n) d[r][s] = k; return d.map(x => x.join("")).join(" "); };
const bul = (ol, tur) => ol.filter(e => e.tur === tur), toplanan = ol => bul(ol, "topla").flatMap(e => e.gozler);
const dolu = o => { es(o.g.length, SATIR); const nolar = new Set(); for (const s of o.g) { es(s.length, SUTUN); for (const h of s) { ok(h && (h.ne !== "parca" || h.c >= 0 && h.c < 5), JSON.stringify(h)); nolar.add(h.no); } } es(nolar.size, SATIR * SUTUN, "her parçanın numarası ayrı"); };
const hamleVar = o => K.gruplar(o).length > 0 || o.g.flat().some(h => h.ne !== "parca" && !h.kilit);
// Bot: hedefe en çok yarayan göze dokunur. dalgin: her üç dokunuştan biri rastgele geçerli grup
function oyna(tohum, seviye, veri = VERI, dalgin = 0) {
  const o = K.kur(tohum, seviye, veri), ol = []; let n = 0, el = 0; while (!o.bitti && n++ < 4000) { if (!o.sonuc && o.mesgul <= 0) { const gr = K.gruplar(o), y = dalgin && ++el % dalgin === 0 && gr.length ? gr[el * 7 % gr.length][0] : K.enIyi(o); ok(y, "hamle varken dokunacak yer yok"); ol.push(...K.dokun(o, ...y)); } ol.push(...K.ilerle(o, .05)); } return { o, ol };
}
const oran = (seviye, veri, dalgin, n = 160) => { let k = 0; for (let i = 1; i <= n; i++) k += oyna(i * 7919, seviye, veri, dalgin).o.sonuc === "kazandi"; return k / n; };

test("raf 6 sütun 7 satır dolu açılır ve her seviyede dokunulacak grup vardır", () => { for (let z = 0; z <= EN_ZOR; z++) for (let i = 0; i < 40; i++) { const o = K.kur(i * 31, z, VERI); dolu(o); ok(hamleVar(o)); es(o.g.flat().filter(h => h.kilit).length, 3); } });
test("aynı tohum aynı oyunu verir, başka tohum başka raf", () => { const a = oyna(42, 3), b = oyna(42, 3); des(a.ol, b.ol); des(a.o, b.o); assert.notDeepEqual(K.kur(1, 3, VERI).g.flat().map(h => h.c), K.kur(2, 3, VERI).g.flat().map(h => h.c)); });
test("iki yan yana parça toplanır, üsttekiler düşer, raf yine dolar, hamle bir azalır", () => {
  const o = raf(degis(DUZ, [5, 0, "b"], [5, 1, "b"])), ust = o.g[4][0].no, h = o.hedefler[0].kalan, ol = K.dokun(o, 5, 1); es(toplanan(ol).length, 2); es(o.hamle, 8); es(o.g[5][0].no, ust); es(o.hedefler[0].kalan, h, "hedef olmayan parça hedefi azaltmaz"); dolu(o);
});
test("tek parçaya dokunmak hamle yemez, rafı değiştirmez", () => { const o = raf(degis(DUZ, [0, 0, "b"], [0, 1, "b"])), once = JSON.stringify(o.g), ol = K.dokun(o, 4, 4); des(ol.map(e => e.tur), ["bos"]); es(o.hamle, 9); es(JSON.stringify(o.g), once); });
test("çapraz duran aynı parçalar grup sayılmaz", () => { const o = raf(degis(DUZ, [6, 5, "b"], [6, 4, "b"])); des(K.grup(o, 0, 0), [[0, 0]]); es(K.gruplar(o).length, 1); });
test("dörtlü grup lastikli deste bırakır, o da dokununca bütün satırını toplar", () => {
  const o = raf(degis(DUZ, [3, 0, "a"], [3, 1, "a"], [3, 2, "a"], [3, 3, "a"], [3, 4, "e"], [4, 2, "d"], [2, 1, "c"])); const ol = K.dokun(o, 3, 2), oz = bul(ol, "ozel")[0]; es(oz.ne, "lastik"); des([oz.r, oz.s], [3, 2]); es(o.hedefler[0].kalan, 95); es(o.g[3][2].ne, "lastik");
  K.ilerle(o, 1); const p = K.dokun(o, 3, 2); es(toplanan(p).length, SUTUN - 1); ok(toplanan(p).every(g => g.r === 3)); es(bul(p, "patla")[0].ne, "lastik"); dolu(o);
});
test("altılı grup çelik kasa bırakır, o da çevresindeki 3x3'ü toplar", () => {
  const o = raf(degis(DUZ, [2, 1, "a"], [2, 2, "a"], [2, 3, "a"], [3, 1, "a"], [3, 2, "a"], [3, 3, "a"], [4, 2, "c"])); const oz = bul(K.dokun(o, 3, 2), "ozel")[0]; es(oz.ne, "kasa"); K.ilerle(o, 1); const p = K.dokun(o, 3, 2), t = toplanan(p); es(t.length, 8); ok(t.every(g => Math.abs(g.r - 3) < 2 && Math.abs(g.s - 2) < 2)); dolu(o);
});
test("özel deste köşede taşmaz, yolundaki öbür özeli de ateşler", () => {
  const k = raf(degis(DUZ, [0, 0, "K"])); es(toplanan(K.dokun(k, 0, 0)).length, 3); dolu(k);
  const z = raf(degis(DUZ, [3, 0, "L"], [3, 4, "K"])), p = K.dokun(z, 3, 0); des(bul(p, "patla").map(e => e.ne), ["lastik", "kasa"]); es(toplanan(p).length, 4 + 6); dolu(z);
});
test("paslı göz toplanmaz, düşmez, yanında grup toplanınca açılır", () => {
  const o = raf(degis(DUZ, [5, 0, "b"], [5, 1, "b"], [5, 2, "B"], [2, 0, "D"])), kilitli = o.g[5][2].no, uzak = o.g[2][0].no; es(K.grup(o, 5, 1).length, 2, "kilitli parça gruba girmez"); des(K.dokun(o, 5, 2).map(e => e.tur), ["bos"]);
  const ol = K.dokun(o, 5, 1); des(bul(ol, "ac").map(e => [e.r, e.s]), [[5, 2]]); es(o.g[5][2].no, kilitli); es(o.g[5][2].kilit, false); es(o.g[2][0].no, uzak, "uzaktaki kilitli göz yerinde kalır"); ok(o.g[2][0].kilit); dolu(o);
});
test("grup kalmazsa raf karışır: parçalar korunur, dokunulacak grup çıkar", () => {
  for (let i = 0; i < 60; i++) { const o = raf(degis(DUZ, [1, 1, "D"], [4, 4, "C"])); o.tohum = i * 977; const say = () => o.g.flat().map(h => h.c).sort().join(""), once = say(); es(hamleVar(o), false); des(K.karistir(o).map(e => e.tur), ["karistir"]); ok(hamleVar(o)); es(say(), once); ok(o.g[1][1].kilit && o.g[4][4].kilit); dolu(o); }
});
test("hamle bitene dek raf hiç tıkanmaz", () => { for (let z = 0; z <= EN_ZOR; z += 2) for (let i = 1; i <= 25; i++) { const o = K.kur(i * 131, z, { ...VERI, hedef: [{ cesit: 1, adet: 200 }], hamle: 60, kilit: 10 }); while (!o.sonuc) { ok(hamleVar(o), `seviye ${z}`); dolu(o); const gr = K.gruplar(o); K.dokun(o, ...(gr[(i * o.hamle) % gr.length]?.[0] ?? K.enIyi(o))); K.ilerle(o, 1); } } });
test("bütün hedefler bitince kazanılır, derece kalan hamleye göre", () => {
  const dene = (hamle, kalan) => { const o = raf(degis(DUZ, [5, 0, "a"], [5, 1, "a"]), { hedef: [{ cesit: 0, adet: 2 }], hamle }); o.hamle = kalan; K.dokun(o, 5, 1); let ol = []; for (let i = 0; i < 60; i++) ol.push(...K.ilerle(o, .05)); return bul(ol, "bitti"); };
  const [b] = dene(20, 11); des([b.kazandi, b.derece, b.puan], [true, 3, 10]); es(dene(20, 1)[0].derece, 1); ok(dene(20, 1)[0].kazandi, "son hamlede de kazanılır"); const d = [2, 4, 11].map(k => dene(20, k)[0].derece); des(d, [...d].sort()); es(new Set(d).size, 3);
});
test("hamle bitince kaybedilir, bitti bir kez gelir, sonra dokunmak işe yaramaz", () => {
  const { o, ol } = oyna(5, 8, { ...VERI, hedef: [0, 1, 2].map(cesit => ({ cesit, adet: 20 })), hamle: 1 }), b = bul(ol, "bitti"); es(b.length, 1); des([b[0].kazandi, b[0].derece, b[0].puan], [false, 0, 0]);
  const once = JSON.stringify(o); for (let i = 0; i < 80; i++) { des(K.ilerle(o, .1), []); des(K.dokun(o, i % SATIR, i % SUTUN), []); } es(JSON.stringify(o), once);
});
// Görevlerin kendisi iki elle ölçülür: biri rastgele geçerli bir grup ya da özel deste seçer, öbürü hedefe en çok yarayana dokunur
test("rastgele dokunan kazanamaz, düşünen ilk denemede kazanır, kaybedince iş kolaylaşır", () => {
  const isler = Object.values(GOREVLER).filter(g => g.oyun === "eslestir"), rast = o => [...K.gruplar(o).map(g => g[0]), ...o.g.flatMap((x, r) => x.flatMap((h, s) => h.ne !== "parca" && !h.kilit ? [[r, s]] : []))]; ok(isler.length >= 5);
  const kazan = (g, seviye, dusun, n = 60) => { let k = 0; for (let i = 1; i <= n; i++) { const o = K.kur(i * 7919, seviye, { ...g.veri, bolge: g.bolge }); let q = i * 7919 * 7919 + 13; while (!o.sonuc) { const l = dusun ? null : rast(o); K.dokun(o, ...(dusun ? K.enIyi(o) : l[Math.floor((q = q * 16807 % 2147483647) / 2147483647 * l.length)])); K.ilerle(o, 1); } k += o.sonuc === "kazandi"; } return k / n; };
  for (const g of isler) { const ilk = kazan(g, g.seviye, true); ok(ilk >= .85, `${g.ad}: düşünen ${ilk}`); let once = Infinity; for (let z = g.seviye; z >= 0; z--) { const r = kazan(g, z, false), adet = K.kur(1, z, { ...g.veri, bolge: g.bolge }).hedefler.reduce((t, h) => t + h.adet, 0); ok(r <= .25, `${g.ad} seviye ${z}: rastgele ${r}`); ok(adet <= once, `${g.ad} seviye ${z}: ${adet}`); once = adet; } ok(once < K.kur(1, 8, g.veri).hedefler.reduce((t, h) => t + h.adet, 0)); }
});
test("zor seviye daha çok parça ister, usta için de garanti değildir ama olur", () => { const orta = oran(4, VERI, 0), zor = oran(EN_ZOR, VERI, 0), dalgin = oran(EN_ZOR, VERI, 2); ok(zor > .2 && zor < .95, `zor ${zor}`); ok(orta > zor, `orta ${orta}`); ok(dalgin < zor, `dalgın ${dalgin}`); });
test("eşya işinin rafında o yerin eşyası durur: sahilde büfe, havalimanında kayıp eşya, öbür yerde dikiş", () => {
  const tur = bolge => K.kur(1, 2, { tur: "esya", bolge }).tur; des(["meydan", "mahalle", undefined, "__proto__", "sahil", "hava"].map(tur), ["esya", "esya", "esya", "esya", "bufe", "dolap"]); es(K.kur(1, 2, { tur: "banknot", bolge: "sahil" }).tur, "banknot"); ok(["cay", "simit"].every(ad => K.CESIT.bufe.includes(ad)) && !K.CESIT.bufe.some(ad => K.CESIT.esya.includes(ad)));
  for (const g of Object.values(GOREVLER).filter(g => g.oyun === "eslestir")) { const o = K.kur(1, g.seviye, { ...g.veri, bolge: g.bolge }); des(o.hedefler.map(h => K.CESIT[o.tur][h.cesit]), g.veri.hedef.map(h => h.cesit), g.ad); }
});
test("hedefte çeşit adıyla da numarasıyla da yazılır, en çok üç çeşit, aynı çeşit birleşir", () => {
  des(K.kur(1, 0, { tur: "banknot", hedef: [{ cesit: 200, adet: 5 }, { cesit: "50", adet: 4 }, { cesit: 0, adet: 3 }] }).hedefler.map(h => [h.cesit, h.adet]), [[0, 43], [2, 22]]); /* 200 iki kez yazıldı: 8 e 4, oran korunur; sayıyı hamle belirler */
  des(K.kur(1, 0, { tur: "esya", bolge: "sahil", hedef: [{ cesit: "simit", adet: 5 }] }).hedefler.map(h => h.cesit), [K.CESIT.bufe.indexOf("simit")]); es(K.kur(1, 0, { hedef: [0, 1, 2, 3, 4].map(cesit => ({ cesit, adet: 9 })) }).hedefler.length, 3);
});
test("kötü girdi çökertmez", () => {
  for (const veri of [undefined, null, 7, "x", [], {}, { tur: "yok", hedef: "x", hamle: "çok", kilit: -4 }, { hedef: [null, { cesit: 99, adet: 3 }, { cesit: 1, adet: NaN }, { cesit: 1, adet: -5 }], hamle: Infinity, kilit: 1e9 }, { hedef: [], hamle: 0, kilit: NaN }]) for (const [t, z] of [[1, 0], [NaN, NaN], [undefined, undefined], [-9e15, 99], ["a", "b"]]) {
    const o = K.kur(t, z, veri); dolu(o); ok(o.hedefler.length >= 1 && o.hedefler.every(h => h.adet > 0) && o.hamle > 0 && Number.isInteger(o.hamle)); ok(hamleVar(o)); for (const [r, s] of [[-1, 0], [0, 99], [NaN, 1], [undefined, undefined], [1.5, 2], ["0", 0]]) des(K.dokun(o, r, s), []); for (const dt of [NaN, -1, undefined, Infinity]) ok(Array.isArray(K.ilerle(o, dt))); ok(Number.isFinite(o.t)); }
});
test("raftaki kedi beş kez sevilince bir hamle verir, yalnız bir kez", () => { const o = K.kur(3, 0, VERI), h = o.hamle, ol = []; for (let i = 0; i < 30; i++) ol.push(...K.kediSev(o)); es(bul(ol, "kedi").length, 30); es(ol.filter(e => e.hediye).length, 1); es(ol.findIndex(e => e.hediye), 4); es(o.hamle, h + 1); });

test("çizim: her tür açılır, dokunuş olay döndürür, bitti tek gelir, tekrar başlamak sahneyi büyütmez", async () => {
  const T = await import("three"), { eslestirKur, ORNEK } = await import("../eslestir.js"), bel = {}, M = (r, o) => o ? new T.MeshStandardMaterial({ color: r, ...o }) : bel[r] ??= new T.MeshStandardMaterial({ color: r });
  let sahne = null, kare = 0; const x = eslestirKur({ render: s => { sahne = s; kare++; } }, M), say = () => { let n = 0; sahne.traverse(() => n++); return n; }; const TUR = new Set(["bitti", "ses", "yazi"]);
  const AD = { banknot: "LASTİKLİ DESTE", esya: "MEZURA", bufe: "TEPSİ", dolap: "BAGAJ BANDI" };
  for (const veri of [ORNEK, { ...ORNEK, tur: "esya" }, { ...ORNEK, tur: "esya", bolge: "sahil" }, { ...ORNEK, tur: "esya", bolge: "hava" }]) { x.basla(veri, 0, { bas: "bere" }); x.guncelle(.016, 390, 844, true); const ilk = say(), t0 = x.o.t; for (let i = 0; i < 5; i++) { x.basla(veri, i, {}); x.guncelle(.016, 390, 844, true); } es(x.o.t, 0, "donukken ilerlemez"); ok(say() <= ilk + 2, `${ilk} -> ${say()}`); es(t0, 0);
    const ol = [], d = x.durum(); des(Object.keys(d).sort(), ["birim", "hedef", "kalan", "neden", "puan", "toplam"]); es(d.kalan, null); es(d.birim, "hamle"); es(d.puan, x.o.hamle); for (let i = 0; i < 4000 && !x.o.bitti; i++) { const y = !x.o.sonuc && i % 20 === 0 && K.enIyi(x.o); if (y) ol.push(...x.isaret("in", ...x.goz(...y)), ...x.isaret("kalk", 0, 0)); ol.push(...x.guncelle(.033, 390, 844, false)); } for (let i = 0; i < 60; i++) ol.push(...x.guncelle(.033, 390, 844, true));
    es(bul(ol, "bitti").length, 1); { const b = bul(ol, "bitti")[0]; es(!b.kazandi, /parça eksik kaldı/.test(b.neden)); const y = bul(ol, "yazi").map(e => e.yazi); ok(y.includes(AD[x.o.tur]), `${x.o.tur}: ${y}`); for (const t in AD) if (t !== x.o.tur) ok(!y.includes(AD[t])); const [, alt] = x.piksel(0, 4.72 - .71); for (const e of bul(ol, "yazi")) ok(e.y > alt + 45, `${e.yazi} tabelanın altında: ${e.y}, ${alt}`); } ok(ol.every(e => TUR.has(e.tur)), JSON.stringify(ol.find(e => !TUR.has(e.tur)))); ok(bul(ol, "ses").length > 5); ok(bul(ol, "yazi").every(e => e.x >= 0 && e.x <= 390 && e.y >= 0 && e.y <= 844)); } ok(kare > 100);
});
test("çizim: işi veren yanda durur, türden türe geçince sahne büyümez, çizim sayısı artmaz", async () => {
  const T = await import("three"), { eslestirKur } = await import("../eslestir.js"), { KONUSAN } = await import("../kisiler.js"), bel = {}, M = (r, o) => o ? new T.MeshStandardMaterial({ color: r, ...o }) : bel[r] ??= new T.MeshStandardMaterial({ color: r }), x = eslestirKur({ render() {} }, M);
  const isler = Object.values(GOREVLER).filter(g => g.oyun === "eslestir"), tur = () => isler.map(g => { x.basla({ ...g.veri, bolge: g.bolge }, g.seviye, {}); x.guncelle(.016, 390, 844, true); let n = 0, c = 0, kim = null; x.sahne.traverse(q => { n++; if (q.kim) kim = q.kim; }); x.sahne.traverseVisible(q => { if (q.isMesh) c += q.castShadow ? 2 : 1; }); es(kim, g.veren, g.ad); ok(KONUSAN[kim]); return [n, c]; }); tur(); const a = tur(), b = tur(); des(a, b); ok(Math.max(...a.map(q => q[1])) <= 110, `çizim ${a.map(q => q[1])}`);
});
