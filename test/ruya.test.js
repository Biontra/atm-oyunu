// Rüya: uyurken ertesi günden bir işaret. Uydurma değil, günü kuran kod bir kopyada çalıştırılır
import test from "node:test"; import A from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as SP from "../surpriz-kural.js"; import { ruya, ruyaGor, RUYALAR } from "../ruya-kural.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url)));
const aksam = (tohum, gun) => { const s = K.yeniOyun(E, tohum); s.evre = "aksam"; s.canta = 0; s.kuyruk = []; for (let i = 1; i < gun; i++) { K.sabahGec(E, s); s.evre = "aksam"; } s.para = 500; return s; };

// Günü sürprizleriyle birlikte yaşatır
const gunYasa = s => { if (s.genelge.cocuk) s.cocuk = true; for (let sn = 0; sn < 90; sn += .25) SP.surprizIlerle(s.surpriz, .25, { gun: s.gun, subeGun: s.subeGun, sube: 0, asama: "hazir", musteriVar: true, ogretici: false, gunKalan: 90 - sn, gunBoy: 90, tutar: 70, kasa: [5, 5, 5, 5, 5] }); s.evre = "aksam"; };
test("sorulunca oyun değişmez", () => { const s = aksam(5, 3), once = JSON.stringify(s); ruya(E, s); A.equal(JSON.stringify(s), once); });
test("akşam değilse ya da çanta doluysa rüya yok", () => { const s = aksam(5, 3); s.evre = "gun"; A.equal(ruya(E, s), ""); s.evre = "aksam"; s.canta = 40; A.equal(ruya(E, s), ""); });
test("ilk sürprizden önceki gece rüyada o var", () => { for (const t of [1, 2, 3, 77, 4021]) A.equal(ruya(E, aksam(t, SP.ILK_GUN - 1)), SP.SIRA[0]); });
test("rüyada görülen sürpriz ertesi gün gerçekten çıkar", () => {
  let n = 0; for (let t = 1; t < 40; t++) for (const g of [3, 5, 8]) {
    const s = aksam(t, g), r = ruya(E, s); if (!SP.SIRA.includes(r)) continue; n++; K.sabahGec(E, s); const d = s.surpriz; let ad = "";
    for (let sn = 0; sn < 90 && !ad; sn += .25) for (const o of SP.surprizIlerle(d, .25, { gun: s.gun, subeGun: s.subeGun, sube: 0, asama: "hazir", musteriVar: true, ogretici: false, gunKalan: 90 - sn, gunBoy: 90, tutar: 70, kasa: [5, 5, 5, 5, 5] })) if (o.tur === "surpriz_basladi") ad = o.ad;
    A.equal(ad, r, `tohum ${t}, gün ${g}`);
  } A.ok(n > 40, n); });
test("müfettiş rüyası müfettiş gününden önce, yağmur rüyası yağmurdan önce görülür", () => {
  const say = {}; for (let t = 1; t < 60; t++) { const s = aksam(t, 2); for (let g = 0; g < 16; g++) { const r = ruya(E, s), h = K.hava(s, 1).ad; K.sabahGec(E, s); if (r) say[r] = (say[r] ?? 0) + 1; if (r === "mufettis") A.ok(s.genelge.mufettis); else A.ok(!s.genelge.mufettis, "müfettiş kaçtı"); if (r === "yagmur" || r === "kar") A.equal(h, r); if (r === "maas") A.ok(s.genelge.maas); if (r === "cocuk") A.ok(s.genelge.cocuk); gunYasa(s); } }
  for (const r of Object.keys(say)) A.ok(RUYALAR.includes(r), r); for (const r of ["mufettis", "yagmur", "maas", "karanlik"]) A.ok(say[r] > 0, r + " hiç görülmedi"); });
test("art arda iki gece rüya olmaz (müfettiş hariç), gecelerin üçte biriyle beşte üçü arasında görülür", () => { let n = 0, v = 0; for (let t = 1; t < 60; t++) { const s = aksam(t, 2); let once = ""; for (let g = 0; g < 18; g++) { const r = ruyaGor(E, s); A.equal(s.ruya, r); if (once) A.ok(!r || r === "mufettis", `${once} sonra ${r}`); once = r; n++; if (r) v++; K.sabahGec(E, s); gunYasa(s); } } A.ok(v / n > .33 && v / n < .6, v / n); });
test("bozuk kayıttaki rüya boşa döner", () => { const s = K.yeniOyun(E, 1); s.ruya = { a: 1 }; A.equal(K.ac(E, K.paketle(s, 0), 0).s.ruya, ""); s.ruya = "robot"; A.equal(K.ac(E, K.paketle(s, 0), 0).s.ruya, "robot"); });
test("her rüyanın resmi var, rüyalı gece biraz uzun ama altı saniyeyi geçmez", async () => {
  const kaynak = readFileSync(new URL("../ruya.js", import.meta.url), "utf8"); for (const r of RUYALAR) A.match(kaynak, new RegExp(`^  ${r}\\(`, "m"));
  const EV = await import("../ev-kural.js"), sure = r => { const o = EV.kur(1, 0, { ev: "karton", uyu: true, ruya: r }); let t = 0; while (o.uyku !== null && t < 20) { EV.ilerle(o, .02); t += .02; } return t; }; A.ok(Math.abs(sure("") - 3) < .1); const u = sure("robot"); A.ok(u > 4.2 && u < 6, u); });
