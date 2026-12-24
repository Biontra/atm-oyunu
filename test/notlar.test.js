// Günün sonunda müşteriler not bırakır: hız, doğruluk, kazanç; ortalaması günün puanı
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import { gunNotlari, gunPuani } from "../notlar.js"; import { KISILER } from "../hikaye-veri.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), { ok, equal, deepEqual } = assert;
const gun = (h, ek = {}) => { const s = K.yeniOyun(E, 3); Object.assign(s, { gun: 4, rekor: 100 }, ek); Object.assign(s.hesap, { islem: 12, net: 90, ...h }); return s; };
test("kusursuz gün üç beşlik alır, ihtar ve kaçan müşteri notu düşürür", () => { deepEqual(gunNotlari(E, gun({ rekor: true })).map(n => n.puan), [5, 5, 5]); const k = gunNotlari(E, gun({ kacan: 3, ihtar: 2, net: 20 })); ok(k[0].puan <= 2 && k[1].puan <= 2 && k[2].puan <= 2, JSON.stringify(k)); equal(gunPuani(gunNotlari(E, gun({ rekor: true }))), 5); });
test("yazanlar o bölgenin tanıdık yüzleri, sonuncusu banka; her gün aynı iki kişi yazmaz", () => { for (let b = 0; b < E.subeler.length; b++) { const A = gunNotlari(E, gun({}, { sube: b })), B = gunNotlari(E, gun({}, { sube: b, gun: 5 })); equal(A.length, 3); equal(A[2].kim, "banka"); ok(KISILER[A[0].kim] && KISILER[A[1].kim] && A[0].kim !== A[1].kim, E.subeler[b].kod + JSON.stringify(A)); ok(A[0].kim !== B[0].kim); } });
test("sözler kısa ve noktalı; aynı gün aynı söz çıkar", () => { for (let g = 1; g < 9; g++) for (const h of [{}, { kacan: 1, ihtar: 1, net: 55 }, { kacan: 5, ihtar: 4, net: -5 }]) { const a = gunNotlari(E, gun(h, { gun: g })); deepEqual(a, gunNotlari(E, gun(h, { gun: g }))); a.forEach(n => { ok(n.soz.length <= 46 && /[.!]$/.test(n.soz), n.soz); ok(n.puan >= 1 && n.puan <= 5); }); } });
test("kaçan müşteri o günün hesabına yazılır, en iyi puan saklanır ve kayıttan döner", () => { const s = K.yeniOyun(E, 3); s.kuyruk = [{ no: 5, tur: "cek", tutar: 50, sabir: .01, hal: "", onde: 1 }]; K.ilerle(E, s, .05); equal(s.hesap.kacan, 1); s.enPuan = 4.3; equal(K.ac(E, K.paketle(s, 0), 0).s.enPuan, 4.3); equal(K.ac(E, K.paketle({ ...s, enPuan: "x" }, 0), 0).s.enPuan, 0); });
test("hata notu o gün gerçekten olanı anlatır", () => {
  const soz = n => gunNotlari(E, gun({ ihtar: 1, net: 55, neden: [n] }))[1].soz, hepsi = ["gercek", "sahte", "yasak", "enAz", "haksizRet", "evrak", "cocukAldi", "cocukVerdi", "zula", "kart"].map(soz);
  equal(new Set(hepsi).size, 10); hepsi.forEach(x => ok(x.length <= 46 && /[.!?]$/.test(x), x)); equal(gunNotlari(E, gun({ ihtar: 1, net: 55, neden: ["bilinmeyen"] }))[1].soz.length > 5, true);
  const git = t => gunNotlari(E, gun({ kacan: 1, net: 55, giden: [t] }))[0].soz; equal(new Set(["cek", "yatir", "evrak"].map(git)).size, 3); ["cek", "yatir", "evrak", "boz"].forEach(t => ok(git(t).length <= 46, git(t)));
});
test("ihtarın sebebi ve giden müşterinin işi o günün hesabına yazılır, ertesi gün silinir", () => {
  const s = K.yeniOyun(E, 3); s.kuyruk = [{ no: 5, tur: "cek", tutar: 50, sabir: .01, hal: "", onde: 1 }]; K.ilerle(E, s, .05); deepEqual(s.hesap.giden, ["cek"]);
  s.genelge = { yasak: 2 }; s.kuyruk = [{ no: 6, tur: "cek", tutar: 50, sabir: 30, hal: "", onde: 1 }]; s.asama = "hazir"; s.el = [2]; K.ver(E, s); for (let i = 0; i < 60 && !s.hesap.ihtar; i++) K.ilerle(E, s, .05); equal(s.hesap.ihtar, 1); deepEqual(s.hesap.neden, ["yasak"]);
  const t = K.ac(E, K.paketle(s, 0), 0).s; deepEqual(t.hesap.neden, ["yasak"]); t.evre = "aksam"; K.sabahGec(E, t); deepEqual(t.hesap.neden ?? [], []);
});
