// Ev odası: beş ev, yedi yer, dörder seçenek. Rahatlık, uyku, gezinti ve gizli misafirler
import test from "node:test"; import assert from "node:assert/strict"; import "./three-yolu.js";
const E = await import("../ev-kural.js"), { equal: es, deepEqual: des, ok } = assert;
const HEP = n => Object.fromEntries(E.YERLER.map(y => [y, n])), KOD = E.EVLER.map(e => e.kod);
const oyna = (o, sn, dt = .05) => { const ol = []; for (let i = 0; i < Math.round(sn / dt); i++) ol.push(...E.ilerle(o, dt)); return ol; };

test("beş ev var, her evin değiştirilebilir yer sayısı belli", () => { des(KOD, ["karton", "oda", "daire", "sahil", "kosk"]); des(KOD.map(k => E.yerSay(k)), [2, 4, 6, 7, 7]); des([0, 1, 2, 3, 4].map(k => E.yerSay(k)), [2, 4, 6, 7, 7]); });
test("her evin her yerinde dört ayrı seçenek var; yazılar kısa, uzun tire yok", () => {
  for (const e of E.EVLER) { ok(e.ad && e.aciklama); des(Object.keys(E.DEKOR[e.kod]).sort(), [...e.yerler].sort()); for (const y of e.yerler) { const l = E.DEKOR[e.kod][y]; es(l.length, 4); es(new Set(l.map(x => x.ad)).size, 4, e.kod + y); for (const x of l) { ok(x.ad.length > 2 && x.ad.length <= 24, x.ad); ok(x.aciklama.length > 5 && x.aciklama.length <= 44, x.aciklama); ok(!/[—–]/.test(x.ad + x.aciklama)); } } }
});
test("sade hâl evden eve değişir", () => { const y = KOD.slice(1).map(k => E.DEKOR[k].yatak[0].ad); es(new Set(y).size, y.length); });
test("rahatlık 0-10 arası; tek bir yeri bile güzelleştirmek artırır", () => {
  for (const e of E.EVLER) { let onceki = -1; const s = HEP(0); for (let n = 0; n < 4; n++) for (const y of e.yerler) { if (n) s[y] = n; else if (y !== e.yerler[0]) continue; const r = E.rahatlik(e.kod, s); ok(r > onceki, `${e.kod} ${y} ${n}: ${r} > ${onceki}`); ok(r >= 0 && r <= 10); onceki = r; } }
  es(E.rahatlik("kosk", HEP(3)), 10); es(E.rahatlik("karton", HEP(0)), 0);
});
test("daha iyi ev aynı eşyayla daha rahat; ama özenli küçük ev, boş büyük evi geçer", () => { for (let i = 1; i < 5; i++) { ok(E.rahatlik(i, HEP(0)) > E.rahatlik(i - 1, HEP(0))); ok(E.rahatlik(i, HEP(3)) > E.rahatlik(i - 1, HEP(3))); ok(E.rahatlik(i - 1, HEP(3)) > E.rahatlik(i, HEP(0))); } });
test("evde olmayan yerin eşyası rahatlığa sayılmaz", () => es(E.rahatlik("karton", { ...HEP(0), kose: 3, masa: 3 }), E.rahatlik("karton", HEP(0))));
test("bozuk seçim temizlenir, girdi değişmez", () => {
  const g = { yatak: 2, duvar: "3", zemin: -1, pencere: 9, masa: 1.5, lamba: null, yok: 2, __proto__: { kose: 3 } }, kopya = JSON.stringify(g), t = E.gecerli(g); es(JSON.stringify(g), kopya); des(t, { ...HEP(0), yatak: 2 });
  for (const k of [undefined, null, "x", 5, [], [1, 2], NaN]) des(E.gecerli(k), HEP(0));
});
test("kötü girdi çökertmez", () => {
  for (const v of [undefined, null, {}, { ev: "saray" }, { ev: -4 }, { ev: 99, secim: 7 }, { ev: NaN, secim: { yatak: "a" } }]) { const o = E.kur(undefined, 99, v); oyna(o, 3); for (const f of [NaN, -1, undefined, Infinity]) des(E.ilerle(o, f), []); des(E.sec(o, "yok", 1), []); des(E.sec(o, "yatak", 7), []); des(E.sec(o, "yatak"), []); des(E.dokun(o, "tavan"), []); ok(E.EVLER.includes(E.evi(o.ev))); ok(Number.isFinite(o.adam.x + o.adam.z)); }
});
test("yere dokununca o yer seçilir; evde olmayan yer cevap vermez", () => { const o = E.kur(1, 0, { ev: "oda" }), ol = E.dokun(o, "masa"); des(ol.filter(x => x.tur === "yer"), [{ tur: "yer", ad: "masa" }]); es(o.secili, "masa"); des(E.dokun(o, "kose"), []); es(o.secili, "masa"); });
test("sec eşyayı değiştirir, rahatlık durumda görünür; aynı eşya ikinci kez ses vermez", () => { const o = E.kur(1, 0, { ev: "daire" }), a = E.durum(o).puan; ok(E.sec(o, "yatak", 3).length); es(o.secim.yatak, 3); ok(E.durum(o).puan > a); des(E.sec(o, "yatak", 3), []); des(E.durum(o), { puan: E.rahatlik("daire", o.secim), hedef: 10, birim: "rahatlık", kalan: null, toplam: null }); });
test("uyku üç saniye sürer, sabah bir kez olur", () => {
  const o = E.kur(3, 0, { ev: "sahil" }); ok(E.uyut(o).length); oyna(o, 1.4); es(E.gece(o), 1); des(E.uyut(o), []); const ol = [...oyna(o, 1.4), ...oyna(o, 4)]; es(ol.filter(x => x.tur === "sabah").length, 1); es(E.gece(o), 0);
  const p = E.kur(3, 0, { ev: "sahil" }); E.uyut(p); let t = 0; while (!E.ilerle(p, .02).some(x => x.tur === "sabah")) t += .02; ok(Math.abs(t - 3) < .05, t); ok(E.uyut(p).length, "ertesi gece yine uyur"); es(oyna(p, 5).filter(x => x.tur === "sabah").length, 1);
});
test("uyurken eşyaya, adama, misafire dokunulmaz", () => { const o = E.kur(3, 0, { ev: "sahil" }); E.uyut(o); oyna(o, .5); des([E.dokun(o, "yatak"), E.sec(o, "yatak", 2), E.adamaDokun(o), E.sirraDokun(o)], [[], [], [], []]); });
test("gece kararır, sonra ağarır; sıçrama yok", () => { const o = E.kur(3, 0, { ev: "kosk" }); E.uyut(o); let once = 0, tepe = 0, sonra = false; for (let i = 0; i < 160; i++) { E.ilerle(o, .02); const g = E.gece(o); ok(g >= 0 && g <= 1 && Math.abs(g - once) < .12, `${i}: ${once} ${g}`); if (g === 1) tepe++; if (tepe && g < once) sonra = true; if (sonra) ok(g <= once); once = g; } ok(tepe > 30); });
test("uyu ile açılan ev uykuyla başlar", () => { const o = E.kur(3, 0, { ev: "karton", uyu: true }); ok(E.uyuyor(o)); es(oyna(o, 4).filter(x => x.tur === "sabah").length, 1); ok(!E.uyuyor(o)); });
test("adam odada gezer, oturur, hiçbir eşyanın içinden geçmez, odadan çıkmaz", () => {
  for (const e of E.EVLER) for (const tohum of [1, 7]) { const o = E.kur(tohum, 0, { ev: e.kod }), p = E.plan(e.kod), hal = {}; let yol = 0, x = o.adam.x, z = o.adam.z; for (let i = 0; i < 240 * 20; i++) { E.ilerle(o, .05); const a = o.adam; hal[a.hal] = (hal[a.hal] ?? 0) + 1; const d = Math.hypot(a.x - x, a.z - z); ok(d < .12, `ışınlandı ${d}`); yol += d; x = a.x; z = a.z; ok(Math.abs(x) <= e.en / 2 - .3 && Math.abs(z) <= e.der / 2 - .25, `${e.kod} dışarı ${x} ${z}`); for (const b of p.engel) ok(!(Math.abs(x - b.x) < b.en / 2 + .15 && Math.abs(z - b.z) < b.der / 2 + .15), `${e.kod}: ${b.ad} içinde ${x.toFixed(2)} ${z.toFixed(2)}`); }
    ok(yol > 25, `${e.kod} az yürüdü ${yol}`); ok(hal.otur > 200 && hal.yuru > 200 && hal.dur > 200, JSON.stringify(hal)); }
});
test("eşyalar odaya sığar, birbirine girmez", () => { for (const e of E.EVLER) { const l = E.plan(e.kod).engel; for (const a of l) { ok(Math.abs(a.x) + a.en / 2 <= e.en / 2 + .001 && Math.abs(a.z) + a.der / 2 <= e.der / 2 + .001, e.kod + a.ad); for (const b of l) if (a !== b) ok(Math.abs(a.x - b.x) >= (a.en + b.en) / 2 - .001 || Math.abs(a.z - b.z) >= (a.der + b.der) / 2 - .001, `${e.kod}: ${a.ad} ${b.ad}`); } } });
test("gizli misafir arada bir görünür; görünmezken dokunulmaz, görünürken bir kez yakalanır", () => {
  for (const e of E.EVLER) { const o = E.kur(5, 0, { ev: e.kod }); des(E.sirraDokun(o), []); let t = 0; while (E.sirGor(o) < 1 && t < 40) { E.ilerle(o, .05); t += .05; } ok(t > 5 && t < 30, `${e.kod}: ${t}`); const ol = E.sirraDokun(o); des(ol.filter(x => x.tur === "gizli"), [{ tur: "gizli", ad: e.sir.ad, ilk: true }]); ok(ol.some(x => x.tur === "yazi")); des(E.sirraDokun(o), []); oyna(o, 2); es(E.sirGor(o), 0); while (E.sirGor(o) < 1) E.ilerle(o, .05); es(E.sirraDokun(o)[0].ilk, false); }
});
test("adama dokununca selam verir, ısrar edince konuşur", () => { const o = E.kur(5, 0, { ev: "daire" }), ol = []; for (let i = 0; i < 10; i++) { ol.push(...E.adamaDokun(o)); oyna(o, .3); } ok(o.adam.selam > 0); const y = ol.filter(x => x.tur === "yazi"); ok(y.length >= 1 && y.length <= 4); });
test("aynı tohum aynı evi yaşatır, başka tohum başkasını", () => { const iz = t => { const o = E.kur(t, 0, { ev: "kosk" }), l = []; for (let i = 0; i < 1200; i++) { E.ilerle(o, .05); if (i % 40 === 0) l.push(o.adam.x.toFixed(3), E.sirGor(o).toFixed(2)); } return l.join(); }; es(iz(9), iz(9)); ok(iz(9) !== iz(10)); });

// ---- Çizim: sahte çizici ile, ekrana sığma ve dokunma ölçülür
const T = await import("three"), { evKur, ORNEK } = await import("../ev.js"), bel = {}, M = (r, o) => o ? new T.MeshStandardMaterial({ color: r, ...o }) : bel[r] ??= new T.MeshStandardMaterial({ color: r }); let cagri = 0;
const cizici = { render(s) { s.updateMatrixWorld(); cagri = 0; s.traverseVisible(x => { if (x.isMesh) cagri += x.castShadow ? 2 : 1; }); } }, W = 390, H = 844, x = evKur(cizici, M), don = (sn, donuk) => { const ol = []; for (let i = 0; i < sn * 20; i++) ol.push(...x.guncelle(.05, W, H, donuk)); return ol; };
const kenara = () => { const e = E.evi(x.o.ev); Object.assign(x.o.adam, { x: e.en / 2 - .45, z: e.der / 2 - .35, hal: "dur", yer: "gez", sure: 999, yol: [] }); x.o.sir.bekle = 999; don(1.5); };

test("oda her evde ekrana sığar: başlığın altında, panel açıkken panelin üstünde; adam okunur büyüklükte", () => {
  for (const e of E.EVLER) for (const panel of [false, true]) { x.basla({ ev: e.kod, panel }, 0, {}); kenara(); for (const [a, y, z] of [[-1, 0, 1], [1, 0, 1], [-1, e.boy, 1], [1, e.boy, 1], [-1, e.boy, -1], [1, e.boy, -1]]) { const [X, Y] = x.ekran(a * e.en / 2, y, z * e.der / 2); ok(X >= 4 && X <= W - 4, `${e.kod} x ${X}`); ok(Y >= 90 && Y <= (panel ? 544 : 804), `${e.kod} ${panel} y ${Y}`); }
    const [, u] = x.ekran(0, 1.73, 0), [, al] = x.ekran(0, 0, 0); ok(al - u > (panel ? 80 : 95), `${e.kod} adam ${al - u} px`); }
});
test("her yere dokununca o yerin olayı gelir; dokunma alanı parmağa yeter", () => {
  for (const e of E.EVLER) for (const panel of [false, true]) { x.basla({ ev: e.kod, panel }, 0, {}); kenara(); const ad = new Set(); for (let X = 6; X < W; X += 6) for (let Y = 96; Y < 800; Y += 6) { const q = x.isaret("in", X, Y).find(o => o.tur === "yer"); if (q) { ad[q.ad] = (ad[q.ad] ?? 0) + 36; ad.add(q.ad); } } des([...ad].sort(), [...e.yerler].sort(), e.kod); for (const y of e.yerler) ok(ad[y] > 1900, `${e.kod} ${panel} ${y}: ${ad[y]} px kare`); }
});
test("her ev, her seçenekle telefona hafif: gölgeyle birlikte 150 çizim çağrısının altında", () => { for (const e of E.EVLER) for (let n = 0; n < 4; n++) { x.basla({ ev: e.kod, secim: HEP(n) }, 0, { bas: "fotr", ust: "smokin", yan: "kedi" }); x.o.sir.bekle = 0; don(1.2); ok(cagri > 25 && cagri < 150, `${e.kod} ${n}: ${cagri}`); } });
test("tekrar tekrar açılınca eski ev sahneden kalkar, ekran kartındaki yeri boşalır", () => {
  x.basla(ORNEK, 0, {}); don(.2); const say = () => { let n = 0; x.sahne.traverse(() => n++); return n; }, ilk = say(), kok = x.sahne.children.at(-1), ge = new Set(); let bos = 0; kok.traverse(m => { if (m.isMesh && !ge.has(m.geometry)) { ge.add(m.geometry); m.geometry.addEventListener("dispose", () => bos++); } });
  for (let i = 0; i < 6; i++) { x.basla(ORNEK, 0, {}); don(.1); } es(say(), ilk); es(kok.parent, null); es(bos, ge.size); for (let i = 0; i < 9; i++) x.sec("masa", i % 3 + (i % 3 === 1)); don(1); ok(Math.abs(say() - ilk) < 12, `${say()} ${ilk}`);
});
test("sec sahnede eşyayı değiştirir, uyut üç saniyede sabahı getirir, donukken zaman geçmez", () => {
  x.basla({ ev: "daire" }, 0, {}); don(.3); const a = x.durum().puan; ok(x.sec("lamba", 3).length); don(1); ok(x.durum().puan > a); des(x.sec("kose", 1), []); ok(x.uyut().length); es(don(4, true).length, 0); es(x.o.uyku, 0); const ol = don(6); es(ol.filter(q => q.tur === "sabah").length, 1); ok(!ol.some(q => q.tur === "bitti"));
});
test("gizli misafir ekranda görünür, dokununca yazısı ekranın içinden çıkar", () => { for (const e of E.EVLER) { x.basla({ ev: e.kod }, 0, {}); kenara(); x.o.sir.bekle = 0; don(3); let ol = []; for (let Y = 100; Y < 700 && !ol.length; Y += 8) for (let X = 8; X < W && !ol.length; X += 8) { const q = x.isaret("in", X, Y); if (q.some(o => o.tur === "gizli")) ol = q; } const y = ol.find(o => o.tur === "yazi"); ok(y && y.x > 60 && y.x < 330 && y.y > 100 && y.y < 700, `${e.kod} ${JSON.stringify(y)}`); } });
test("çizim kötü girdiyle çökmez", () => { const y = evKur(cizici, M); des(y.guncelle(.1, W, H), []); des(y.isaret("in", 5, 5), []); des(y.sec("yatak", 1), []); ok(y.durum().hedef); for (const v of [undefined, null, { ev: "yok", secim: 4 }]) { y.basla(v); y.guncelle(NaN, 0, 0); y.guncelle(.05, W, H); des(y.isaret("kay", 100, 300), []); des(y.isaret("in", NaN, 3), []); y.sec("yatak", 99); y.panel(true); y.guncelle(5, W, H); } });
