// "Müşteri sensin": kendi ATM'ne müşteri gibi gidip yardımcını denersin. Tur üretimi, cevaplar, süre, öğrenme, kayıt
import test from "node:test"; import A from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as D from "../deneme-kural.js"; import * as K from "../kurallar.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), topla = L => L.reduce((t, i) => t + E.banknotlar[i], 0);
const aksam = (ek = {}) => Object.assign(K.yeniOyun(E, 7), { evre: "aksam", canta: 0, gun: 9, subeGun: 4, sube: 1, acikBolge: 1, atm: [5, 2, 0, 0, 0], takili: { ekip: true }, para: 300 }, ek);
const bekle = (o, evre, sn = 20) => { const ol = []; for (let t = 0; t < sn && o.evre !== evre && o.evre !== "bitti"; t += .05) ol.push(...D.ilerle(o, .05)); return ol; };
const oyna = (o, cevap) => { const ol = []; while (o.evre !== "bitti") { ol.push(...bekle(o, "sor")); if (o.evre !== "sor") break; const c = cevap(o); if (c) ol.push(...D.cevapla(o, c)); ol.push(...bekle(o, "istek", 14)); } return ol; };

test("her denemede dört durum da vardır ve üst üste üç kez aynı şey gelmez", () => {
  for (let t = 1; t < 200; t++) { const o = D.kur(E, { tohum: t, sube: t % 5, seviye: t % 3 }), T = o.turlar.map(x => x.durum); A.equal(T.length, D.TUR); for (const d of D.CEVAP) A.ok(T.includes(d), d); for (let i = 2; i < T.length; i++) A.ok(!(T[i] === T[i - 1] && T[i] === T[i - 2])); }
});
test("verilen para duruma uyar: tam eşit, eksik az, fazla çok, sahtede tek LAPO var ve tutar tam", () => {
  for (let t = 1; t < 300; t++) for (const x of D.kur(E, { tohum: t, sube: t % 5, seviye: t % 4 }).turlar) {
    const v = topla(x.verilen); A.ok(x.istenen >= 30 && x.istenen % 10 === 0); A.ok(x.verilen.length >= 1 && x.verilen.length <= 6, x.verilen.length); A.equal(x.sahte !== null, x.durum === "sahte");
    if (x.durum === "tam") A.equal(v, x.istenen); if (x.durum === "eksik") A.ok(v < x.istenen); if (x.durum === "fazla") A.ok(v > x.istenen); if (x.durum === "sahte") { A.equal(v, x.istenen); A.ok(x.verilen[x.sahte] !== undefined); }
  }
});
test("doğru cevapların hepsi: beşte beş, yardımcı öğrenir", () => { const o = D.kur(E, { tohum: 5, sube: 1, seviye: 0 }), ol = oyna(o, o => o.turlar[o.no].durum); A.equal(o.dogru, D.TUR); A.equal(ol.filter(x => x.tur === "cevap" && x.dogru).length, D.TUR); A.equal(ol.filter(x => x.tur === "bitti").length, 1); });
test("süre dolarsa o tur yanlış sayılır, oyun kilitlenmez", () => { const o = D.kur(E, { tohum: 6, sube: 0, seviye: 0 }), ol = oyna(o, () => null); A.equal(o.evre, "bitti"); A.equal(o.dogru, 0); A.equal(ol.filter(x => x.tur === "cevap" && x.sure).length, D.TUR); });
test("para verilirken ya da sonuç gösterilirken cevap sayılmaz; bilinmeyen cevap yok sayılır", () => { const o = D.kur(E, { tohum: 6, sube: 0, seviye: 0 }); A.deepEqual(D.cevapla(o, "tam"), []); bekle(o, "sor"); A.deepEqual(D.cevapla(o, "constructor"), []); D.cevapla(o, "tam"); A.deepEqual(D.cevapla(o, "tam"), []); });
test("kare hızı sonucu değiştirmez", () => { const f = dt => { const o = D.kur(E, { tohum: 9, sube: 2, seviye: 1 }), L = []; for (let t = 0; t < 90 && o.evre !== "bitti"; t += dt) L.push(...D.ilerle(o, dt)); return L.map(x => x.tur + (x.i ?? "")).join(); }; A.equal(f(1 / 60), f(.1)); });
test("ne zaman açılır: yardımcı varsa, akşamsa, üç günde bir, öğrenecek şeyi kaldıysa", () => {
  A.ok(D.uygun(E, aksam())); A.ok(!D.uygun(E, aksam({ takili: {} }))); A.ok(!D.uygun(E, aksam({ evre: "gun" }))); A.ok(!D.uygun(E, aksam({ denemeGun: 7 }))); A.ok(D.uygun(E, aksam({ denemeGun: 6 })));
  A.ok(!D.uygun(E, aksam({ egitim: [0, D.EN_COK, 0, 0, 0] }))); A.ok(D.uygun(E, aksam({ egitim: [D.EN_COK, 0, 0, 0, 0] })));
});
test("öğrenen yardımcı gündüz daha hızlı çalışır, öbür bölgedeki değişmez", () => {
  const s = aksam(), once = K.deger(E, s, "islem_sn"); D.basladi(s); A.equal(s.denemeGun, 9); const r = D.bitir(E, s, D.GECER); A.ok(r.ogrendi); A.equal(s.egitim[1], 1); A.ok(K.deger(E, s, "islem_sn") < once); s.sube = 0; s.takili.ekip = true; A.equal(K.deger(E, s, "islem_sn"), K.deger(E, aksam({ sube: 0 }), "islem_sn"));
  const y = aksam(); A.ok(!D.bitir(E, y, D.GECER - 1).ogrendi); A.equal(y.egitim[1], 0); const z = aksam({ egitim: [0, D.EN_COK, 0, 0, 0] }); D.bitir(E, z, 5); A.equal(z.egitim[1], D.EN_COK);
});
test("hepsini bilmek bir altın getirir", () => { const s = aksam({ altin: 2 }); D.bitir(E, s, D.TUR); A.equal(s.altin, 3); });
test("kayıtta kalır, bozuk kayıt düzelir, eski kayıt sıfırdan başlar", () => {
  const s = aksam({ egitim: [1, 2, 0, 0, 0], denemeGun: 5 }), y = K.ac(E, K.paketle(s, 0), 0).s; A.deepEqual(y.egitim, [1, 2, 0, 0, 0]); A.equal(y.denemeGun, 5);
  const b = K.ac(E, K.paketle({ ...s, egitim: [9, -1, "x"], denemeGun: "a" }, 0), 0).s; A.deepEqual(b.egitim, [D.EN_COK, 0, 0, 0, 0]); A.equal(b.denemeGun, 0); const e = { ...s }; delete e.egitim; delete e.denemeGun; A.deepEqual(K.ac(E, K.paketle(e, 0), 0).s.egitim, [0, 0, 0, 0, 0]);
});
test("söylenen her söz kısa ve dolu", () => { for (const L of Object.values(D.SOZ)) for (const x of [L].flat()) A.ok(x.length > 3 && x.length <= 46, x); });
test("her seferin doğrusu söylenir: kaç geldi, kaç istendi, neyi kaçırdın", () => {
  const T = [{ durum: "eksik", istenen: 90, verilen: [1, 5], sahte: null }, { durum: "fazla", istenen: 60, verilen: [2, 4], sahte: null }, { durum: "sahte", istenen: 60, verilen: [2, 5], sahte: 1 }, { durum: "tam", istenen: 60, verilen: [2, 5], sahte: null }], g = topla(T[0].verilen);
  const o = { ...D.kur(E, { tohum: 3 }), turlar: T, gecmis: [false, true, false, false], dedi: ["tam", "fazla", null, "eksik"] };
  A.equal(D.dogrusu(o, 0), `Eksikti: ${g} geldi, 90 istedin`); A.equal(D.dogrusu(o, 1), `Fazlaydı: ${topla(T[1].verilen)} geldi, 60 istedin`); A.match(D.dogrusu(o, 2), /^Sahteydi/); A.match(D.dogrusu(o, 3), /^Tamdı/);
  const k = D.kacanlar(o); A.equal(k.length, 3); A.equal(k[0], "1. seferde eksik geldi, tam dedin."); A.equal(k[1], "3. seferde sahte vardı, süre bitti."); A.equal(k[2], "4. seferde para tamdı, eksik dedin.");
  for (let t = 1; t < 60; t++) { const y = D.kur(E, { tohum: t, sube: t % 5 }); for (let i = 0; i < D.TUR; i++) A.ok(D.dogrusu(y, i).length <= 40, D.dogrusu(y, i)); }
});
test("oynarken verilen cevaplar tutulur: süre dolan boş kalır", () => { const o = D.kur(E, { tohum: 6, sube: 0, seviye: 0 }); oyna(o, o => o.no ? null : "tam"); A.equal(o.dedi.length, D.TUR); A.equal(o.dedi[0], "tam"); A.equal(o.dedi[1], null); A.equal(D.kacanlar(o).length, D.TUR - o.dogru); });
