// Yüz rengi: sabrı uzun müşteri de kendi teninde kalır, öfke yalnız kızartır
import "./three-yolu.js"; import test from "node:test"; import { strictEqual as es, ok } from "node:assert";
const T = await import("three"), { musteri } = await import("../musteri.js"), { KISILER } = await import("../kisiler.js");
const M = (renk, o) => new T.MeshStandardMaterial({ color: renk, ...o });
test("sabır dolup taşsa da ten rengi değişmez; öfkelenince kızarır, fazlası taşmaz", () => {
  const g = musteri(M, KISILER[0]), oku = r => { g.ruh(r); return g.ten.color.getHexString(); }, sakin = oku(0);
  es(oku(-1.5), sakin); ok(oku(.8) !== sakin); es(oku(4), oku(1));
});
