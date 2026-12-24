// Kartpostal oyuncuyu bekler: süre dolunca kendiliğinden kapanmaz, "Devam" ya da karta dokunuş kapatır
import test from "node:test"; import A from "node:assert/strict"; import { araSahneKur } from "../ara-sahne.js"; import * as Y from "../yolculuk-kural.js"; 
const ORNEK_VERI = { eski: "mahalle", yeni: "meydan", gun: 9, ugurlayan: ["bakkal", "okul", "firin"], satirlar: [], soz: "Bakkal kapıya kadar geldi." };
const kur = () => { const d = { hidden: true }, giden = [], x = araSahneKur({ $: () => d, E: { subeler: [] }, sahne: { gorevHazirla: async () => {}, gorevBasla: () => {} }, cal: () => {}, gorunus: () => ({}), al: () => ({}) }); return { d, giden, x }; };
test("süreyle biten yolculuk kartı kapatmaz, dokunuş kapatır", async () => {
  const { d, giden, x } = kur(); x.yolculuk({}, () => giden.push(1)); await new Promise(r => setTimeout(r, 5)); d.hidden = false;
  const o = Y.kur(ORNEK_VERI); let ol = []; for (let i = 0; i < 400; i++) ol.push(...Y.ilerle(o, .05)); A.ok(ol.some(q => q.tur === "bitti" && q.sure)); x.olay(ol.filter(q => q.tur === "bitti")); A.equal(giden.length, 0); A.ok(x.acik());
  d.onclick(); A.equal(giden.length, 1); A.ok(!x.acik());
});
test("damgadan sonra karta dokununca kapanır, süre dolmuş olsa da", async () => {
  const { d, giden, x } = kur(); x.yolculuk({}, () => giden.push(1)); await new Promise(r => setTimeout(r, 5)); d.hidden = false;
  const o = Y.kur(ORNEK_VERI); for (let i = 0; i < 400; i++) Y.ilerle(o, .05); const ol = Y.atla(o); A.equal(ol.at(-1)?.tur, "bitti"); A.ok(!ol.at(-1).sure); x.olay(ol); A.equal(giden.length, 1);
});
