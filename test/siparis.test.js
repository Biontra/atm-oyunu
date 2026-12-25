// Verilen söz: esnaf akşam ister, ertesi gün gelir, isteğini tekrar söylemez
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as P from "../siparis.js"; import { satirlar } from "../esnaf.js"; import { gunNotlari } from "../notlar.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), ok = assert.ok, es = assert.equal, des = assert.deepEqual;
const aksam = (ek = {}, t = 7) => Object.assign(K.yeniOyun(E, t), { evre: "aksam", gun: 8, subeGun: 8, para: 500, atm: [5, 0, 0, 0, 0] }, ek);
test("altıncı günden sonra tek esnaf söz ister; aynı akşam hep aynı kişi, iki günde bir", () => {
  es(P.teklif(E, aksam({ gun: 5 })), null); const t = P.teklif(E, aksam()); ok(t && E.subeler[0].atmler.some(a => a.sahip === t.yer)); des(P.teklif(E, aksam()), t);
  const s = aksam(); es(P.sozVer(E, s)[0].tur, "soz_verildi"); es(P.teklif(E, s), null); s.siparis = null; s.gun++; es(P.teklif(E, s), null); s.gun++; ok(P.teklif(E, s));
  const kisi = new Set(), dilek = new Set(); for (let g = 6; g < 60; g++) { const q = P.teklif(E, aksam({ gun: g })); kisi.add(q.yer); dilek.add(q.dilek); ok(P.istek(q).length <= 80, P.istek(q)); } ok(kisi.size >= 4 && dilek.size === 4, [...kisi, ...dilek].join());
  for (let b = 0; b < 5; b++) for (let g = 6; g < 30; g++) ok(P.teklif(E, aksam({ gun: g, sube: b, acikBolge: 4, atm: [5, 5, 5, 5, 5] })).kim !== "cayci");
});
test("esnafın sayfasında yalnız o akşam ve o esnafta 'Söz ver' satırı vardır", () => { const s = aksam(), t = P.teklif(E, s); for (const a of E.subeler[0].atmler) es(satirlar(E, s, a.sahip).filter(x => x.tur === "soz").length, a.sahip === t.yer ? 1 : 0); const x = satirlar(E, s, t.yer).at(-1); es(x.tur, "soz"); es(x.yap()[0].tur, "soz_verildi"); ok(s.siparis); });
const gunde = (ek = {}) => { const s = Object.assign(K.yeniOyun(E, 7), { evre: "gun", gun: 9, subeGun: 9, gunBoy: 90, gunKalan: 60, gelecek: 0, gelen: 20, kuyruk: [], isler: [], cocuk: 1, para: 500, siparis: { yer: "firin", kim: "firin", dilek: "yirmi", tutar: 100, sube: 0, gun: 9 }, ...ek }); return s; };
const gelsin = s => { for (let i = 0; i < 400 && !s.kuyruk.some(m => m.kim); i++) K.ilerle(E, s, .05); return s.kuyruk.find(m => m.kim); };
test("ertesi gün gelir, tutarı söylenen kadardır; yasak kasete denk gelirse o gün gelmez", () => {
  const s = gunde(), m = gelsin(s); ok(m); es(m.tutar, 100); es(m.tur, "cek"); es(s.siparis, null); ok(!m.evrak);
  ok(!gelsin(gunde({ genelge: { yasak: 3 }, gunKalan: 20 }))); ok(!gelsin(gunde({ siparis: { ...gunde().siparis, gun: 10 }, gunKalan: 20 }))); ok(!gelsin(gunde({ sube: 1, atm: [5, 1, 0, 0, 0], gunKalan: 20 })));
});
const ver = (s, el) => { const m = gelsin(s); s.kuyruk = [m]; s.asama = "hazir"; s.gelecek = 999; s.el = [...el]; const o = [...K.onayla(E, s)]; for (let i = 0; i < 200 && s.kuyruk[0] === m; i++) o.push(...K.ilerle(E, s, .05)); return { s, o, m }; };
test("sözünü tutana dostluk ve bahşiş; unutana ceza yok, yalnız sitem", () => {
  const a = ver(gunde(), [3, 3, 3, 3, 3]), b = ver(gunde(), [1]), A = a.o.find(x => x.tur === "soz_bitti"), B = b.o.find(x => x.tur === "soz_bitti"); ok(A.tuttu && A.bahsis >= 6); ok(!B.tuttu && B.bahsis === 0); es(a.s.dost.firin, 2); es(b.s.dost.firin ?? 0, 0); ok(a.s.hesap.bahsis > b.s.hesap.bahsis); es(b.s.hesap.ihtar, 0); ok(b.s.hesap.prim > 0);
  a.s.evre = "aksam"; const n = gunNotlari(E, a.s); ok(n.some(x => x.kim === "firin" && x.puan === 5 && /söz/i.test(x.soz)), JSON.stringify(n)); es(n.length, 3); es(new Set(n.map(x => x.kim)).size, 3);
});
test("her dileğin tutarı o banknotlarla tam kurulur ve taşınır", () => { for (const [ad, D] of Object.entries(P.DILEK)) for (const t of D.tutar) { const b = [200, 100, 50, 20, 10], el = ad === "ikion" ? [4, 4, ...K.denklestir(E, [9, 9, 9, 9, 0], t - 20)] : Array(t / b[D.kaset]).fill(D.kaset); es(el.reduce((x, i) => x + b[i], 0), t); ok(D.tut(el), ad); ok(el.length <= 8, `${ad} ${t}`); } });
test("kayıttan dönünce söz ve kapıdaki kişi durur, bozuk kayıt oyunu bozmaz", () => {
  const s = gunde(); gelsin(s); const y = K.ac(E, K.paketle(s, 0), 0).s; ok(y.kuyruk.some(m => m.kim === "firin" && m.dilek === "yirmi")); const z = K.ac(E, K.paketle(gunde(), 0), 0).s; des(z.siparis, gunde().siparis);
  for (const b of [{ kim: "x" }, 5, { ...gunde().siparis, dilek: "constructor" }, { ...gunde().siparis, tutar: 7 }]) es(K.ac(E, K.paketle(gunde({ siparis: b }), 0), 0).s.siparis, null);
  const e = gunde(); delete e.siparis; delete e.sozGun; delete e.sozTuttu; const q = K.ac(E, K.paketle(e, 0), 0).s; es(q.siparis, null); es(q.sozGun, 0);
});
test("kasete sığmayan istek çıkmaz: derin kaset yokken en çok altı banknot", () => {
  for (let t = 1; t <= 120; t++) for (const b of [0, 2, 3]) { const q = P.teklif(E, aksam({ sube: b, acikBolge: 4, atm: [5, 5, 5, 5, 5] }, t)), i = P.DILEK[q.dilek].kaset; if (q.dilek !== "ikion") ok(q.tutar / E.banknotlar[i] <= E.kaset_adedi, JSON.stringify(q)); }
  let buyuk = 0; for (let t = 1; t <= 120; t++) { const q = P.teklif(E, aksam({ takili: { kaset: true } }, t)); if (q.tutar / E.banknotlar[P.DILEK[q.dilek].kaset] > E.kaset_adedi) buyuk++; } ok(buyuk > 3, "derin kasetle büyük istek de gelir");
  ok(!gelsin(gunde({ siparis: { ...gunde().siparis, tutar: 160 }, gunKalan: 30 })), "kaset küçüldüyse gelmez"); 
});
test("OTO'ya basılsa da söz verilen müşteriyi çalışan ya da makine almaz", () => {
  for (const takili of [{ ekip: true }, { ekip: true, makine: true, basamakGordu: true }, { ekip: true, dedektor: true, okuyucu: true, makine: true }]) for (const once of [true, false]) { const s = gunde({ takili, oto: once, turler: [] }), m = gelsin(s); s.kuyruk = [m]; s.gelecek = 999; if (!once) K.otoBas(E, s); const o = []; for (let i = 0; i < 200; i++) o.push(...K.ilerle(E, s, .05)); ok(m.benim); ok(!o.some(x => /stajyer_aldi|makine/.test(x.tur)), JSON.stringify(o)); es(s.kuyruk[0], m); }
});
test("gün biterken gelmiş olan söz müşterisi kapıda kalır; sabrı biterse akşam notunda yazar", () => {
  const s = gunde(), m = gelsin(s); s.kuyruk = [{ no: 900, tur: "cek", tutar: 50, sabir: 80, hal: "", onde: 1 }, { no: 901, tur: "cek", tutar: 50, sabir: 80, hal: "", onde: 0 }, m]; s.gelecek = 999; s.gunKalan = .01; K.ilerle(E, s, .05); ok(s.kuyruk.includes(m)); ok(s.kuyruk.some(x => x.no === 901), "içeridekiler de sırada kalır");
  s.kuyruk = [m]; m.sabir = .01; const o = K.ilerle(E, s, .05); ok(o.some(x => x.tur === "soz_bitti" && !x.tuttu && x.soz)); des(s.hesap.soz, { kim: "firin", tuttu: false }); ok(!gelsin(gunde({ gunKalan: 12 })), "günün son anında gelmez, ertesi güne kalır");
});
test("istek satırın kendisinde de yazar, kira gecikmişken bile görülür", () => { for (let g = 6; g < 40; g++) { const s = aksam({ gun: g }), t = P.teklif(E, s), x = satirlar(E, s, t.yer).at(-1); ok(x.alt.includes(`${t.tutar} Lopa`)); ok(x.alt.length <= 52, x.alt); } });
test("banknot doğru ama tutar yanlışsa esnaf banknotu suçlamaz", () => { const s = gunde(); s.siparis = null; s.hesap = s.hesap ?? {}; const m = { kim: "firin", dilek: "yirmi", tutar: 100 }; const a = P.bitir(E, s, m, [3, 3, 3], false), b = P.bitir(E, s, m, [1], true); assert.notEqual(a.soz, b.soz); ok(!/yirmilik/.test(a.soz)); });
