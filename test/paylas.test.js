// İcat fişi: arkadaşına gönderilen resim. Yazılar kâğıda sığar, paylaşım olmayan yerde indirilir
import test from "node:test"; import assert from "node:assert/strict"; import { satirla, fisYazi, gonder, turYazi } from "../paylas.js";
const olc = s => s.length * 10;
test("uzun söz genişliğe bölünür, kelime kesilmez, hiçbir şey kaybolmaz", () => { const s = "Fena değil ama bana göre sayılmaz.", L = satirla(olc, s, 160); assert.ok(L.every(x => olc(x) <= 160), L.join("|")); assert.equal(L.join(" "), s); assert.deepEqual(satirla(olc, "", 100), []); assert.deepEqual(satirla(olc, "Kocamanuzunkelime", 50), ["Kocamanuzunkelime"]); });
test("fişte icadın adı, kime yapıldığı, puanı, dört söz ve gün yazar; kişisel bilgi yok", () => { const y = fisYazi({ ad: "Çay veren ATM", kime: "Yaşlılar", gun: 12, r: { toplam: 8.3, sonuc: "tuttu", cita: 5 }, juri: [1, 2, 3, 4].map(p => ({ puan: p, soz: "Söz " + p, ad: "Kişi" })), meraklı: 3 }); assert.equal(y.puan, "8,3"); assert.equal(y.damga, "TUTTU!"); assert.equal(y.juri.length, 4); assert.match(y.ust.join(" "), /12\. gün/); assert.match(y.son, /insan sayısı/); });
test("telefon paylaşabiliyorsa paylaşır, vazgeçilince sessiz kalır, yoksa indirir", async () => {
  const blob = {}, dosya = class { constructor(p, ad) { this.name = ad; } }, git = []; const D = (nav) => ({ nav, Dosya: dosya, indir: ad => git.push(ad) });
  assert.equal(await gonder(blob, "metin", D({ canShare: () => true, share: async v => { assert.equal(v.files.length, 1); assert.match(v.text, /metin/); } })), "gitti");
  assert.equal(await gonder(blob, "m", D({ canShare: () => true, share: async () => { throw Object.assign(new Error("x"), { name: "AbortError" }); } })), "vazgecti"); assert.equal(git.length, 0);
  assert.equal(await gonder(blob, "m", D({ canShare: () => true, share: async () => { throw new Error("bozuk"); } })), "indi"); assert.equal(await gonder(blob, "m", D({})), "indi"); assert.equal(git.length, 2);
});
test("hızlı tur fişinde kişi sayısı, seri ve rekor yazar; dosyanın adı kendine göredir", async () => { const y = turYazi({ kisi: 23, seri: 14, yeni: false, rekor: { kisi: 27, seri: 14 } }); assert.equal(y.sayi, "23"); assert.equal(y.seri, "14"); assert.match(y.ust.join(" "), /Rekor 27/); assert.match(y.metin, /23 kişiye/); assert.match(turYazi({ kisi: 9, seri: 2, yeni: true, rekor: { kisi: 9, seri: 2 } }).ust[1], /Yeni rekor/);
  const git = []; assert.equal(await gonder({}, "m", { ad: "atm-hizli-tur.png", nav: {}, Dosya: class {}, indir: ad => git.push(ad) }), "indi"); assert.deepEqual(git, ["atm-hizli-tur.png"]); });
