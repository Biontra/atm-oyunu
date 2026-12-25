// Gece oyununun üst şeridi: kaç tane gerektiği, kalan can ve neden olmadığı yazmalı
import test from "node:test"; import assert from "node:assert/strict"; import { gorevKur, serit, nedenOldu } from "../gorev.js"; const es = assert.equal;
test("koşuda hedef, can ve kalan yol görünür", () => { const x = serit("Çantadan uçanlar", { puan: 4, hedef: 26, birim: "banknot", kalan: null, toplam: 200, metre: 50, can: 2 }); es(x.sayi, "4 / 26"); es(x.sag, "2 can, 50 m kaldı"); es(x.oran, .75); es(serit("a", { puan: 4, hedef: 26, kalan: null, toplam: 200, metre: 50, can: null }).sag, "50 m kaldı"); });
test("saklanmada şüphe yüzdedir, eşleştirmede hamle, dairede hak ve süre", () => { es(serit("a", { puan: 34, birim: "şüphe", kalan: null, toplam: 1, yol: .5 }).sayi, "%34"); const e = serit("Raf", { puan: 12, birim: "hamle", kalan: null, toplam: 20 }); es(e.sayi, "12"); es(e.sag, "Raf"); es(e.oran, null); es(serit("Kapı", { puan: 3, birim: "hak", kalan: 9.2, toplam: 40 }).sag, "Kapı, 10 sn"); });
test("kaybedince neden yazar", () => { es(nedenOldu("kacis", {}, { neden: "Üç kez çarptın." }), "Üç kez çarptın."); es(nedenOldu("daire", { puan: 0 }, {}), "Hakkın bitti."); es(nedenOldu("daire", { puan: 1 }, {}), "Süre doldu."); es(nedenOldu("eslestir", {}, {}), "Hamlen bitti."); });
test("gece işinin sahnesi gelmezse oyuncu haritaya döner ve nedenini okur", async () => {
  const kutu = {}, $ = id => kutu[id] ??= { hidden: false, clientWidth: 390, textContent: "" }, soz = []; let don = 0;
  const g = gorevKur({ $, E: {}, H: {}, sahne: { gorevHazirla: async () => { throw new Error("yok"); }, gorevBasla() { assert.fail("sahne açılmamalı"); } }, cal() {}, yaz: String, ucur: y => soz.push(y), al: () => ({}), isle() {}, kaydet() {}, gorunus: () => ({}), konus() {}, cikti: () => don++ });
  await g.ac({ oyun: "kacis" }); es(don, 1); es(g.acik(), false); assert.match(soz[0], /İnternet yok/);
});
