// Hava: günün havası kayda bağlıdır, oynadıkça değişmez; uygun icat o gün çok kazandırır, uygunsuz olan az
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as I from "../icat-kural.js"; import { havaSec, HAVALAR } from "../pencere-kural.js"; import { FIKIRLER, HAVADA } from "../icat-veri.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url), "utf8"));
const gunBul = (s, ad) => { for (let g = 1; g < 400; g++) if (havaSec(s.havaTohum, g, s.sube).ad === ad) return g; };
test("günün havası oynadıkça değişmez, yarınki hava akşamdan bellidir", () => {
  const s = K.yeniOyun(E, 77); s.gun = 9; const bugun = K.hava(s).ad, yarin = K.hava(s, 1).ad; for (let i = 0; i < 40; i++) s.tohum = (s.tohum * 48271 + 11) | 0;
  assert.equal(K.hava(s).ad, bugun); s.gun = 10; assert.equal(K.hava(s).ad, yarin); assert.equal(yarin, havaSec(77, 10, 0).ad);
});
test("hava kayıttan aynı döner, eski kayıtta da çalışır", () => {
  const s = K.yeniOyun(E, 4242); s.gun = 12; const k = K.ac(E, K.paketle(s, 0), 0).s; assert.equal(K.hava(k).ad, K.hava(s).ad);
  const eski = JSON.parse(K.paketle(s, 0)); delete eski.s.havaTohum; assert.ok(HAVALAR.includes(K.hava(K.ac(E, JSON.stringify(eski), 0).s).ad));
});
test("her havada tutan ve tutmayan icatlar gerçek icatlardır, ilk bölgenin her havasında bir karar vardır", () => {
  for (const [h, x] of Object.entries(HAVADA)) { assert.ok(HAVALAR.includes(h), h); for (const f of [...x.sever, ...(x.sevmez ?? [])]) assert.ok(FIKIRLER[f], f); assert.ok(!x.sever.some(f => x.sevmez?.includes(f))); assert.ok(x.soz.length <= 60, x.soz); }
  for (const h of ["yagmur", "kar"]) assert.ok(HAVADA[h].sever.some(f => FIKIRLER[f].bolge === 0), h);
});
test("uygun hava icadın o günkü parasını bir buçuk katına çıkarır, uygunsuz hava yarıya indirir, açık hava dokunmaz", () => {
  const gelir = (ad, fikir) => { const s = K.yeniOyun(E, 5); s.sube = s.acikBolge = 2; if (ad === "kar") s.sube = s.acikBolge = 1; s.gun = gunBul(s, ad); s.icat.canli = { fikir, kime: "yasli", puan: 8, gelir: [100, 50], gun: 0 }; return [I.aksamGeliri(s, K.hava(s).ad), s.icat.canli.gun]; };
  assert.deepEqual(gelir("kar", "cay"), [150, 1]); assert.deepEqual(gelir("kar", "dondurma"), [50, 1]); assert.deepEqual(gelir("acik", "cay"), [100, 1]);
});
test("akşam hesabı havanın etkisini tek sebeple yazar", () => {
  const s = K.yeniOyun(E, 5); s.sube = s.acikBolge = 1; s.gun = gunBul(s, "kar"); s.icat.canli = { fikir: "cay", kime: "yasli", puan: 8, gelir: [100, 50], gun: 0 }; s.hesap = { ...s.hesap }; s.evre = "gun"; s.sonMusteri = true; s.kuyruk = []; s.gunKalan = 0; s.sure = 0;
  K.ilerle(E, s, .05); assert.equal(s.evre, "aksam"); assert.equal(s.hesap.icat, 150); assert.equal(s.hesap.icatHava, "kar");
});
test("defterdeki hava notu yalnız işe yarayınca çıkar ve hangi günü anlattığını söyler", () => {
  const s = K.yeniOyun(E, 5); s.sube = s.acikBolge = 1; const g = gunBul(s, "kar"); s.gun = g - 2;
  assert.equal(I.havaNotu(k => K.hava(s, k).ad, "cay", [2, 3]), "Öbür gün kar var, çay çok tutar."); assert.equal(I.havaNotu(k => K.hava(s, k).ad, "dondurma", [2]), "Öbür gün kar var, dondurma az tutar.");
  s.gun = g - 1; assert.equal(I.havaNotu(k => K.hava(s, k).ad, "cay", [1]), "Yarın kar var, çay çok tutar."); assert.equal(I.havaNotu(() => "acik", "cay", [1, 2, 3]), "");
});
