// Bankaya yol: hırsızlar oyuncuya göre zorlaşır, kurnazlaşır; hiç kaptırmayan yükselir, çok kaptıran iner
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import { yururEl, YURUR } from "../araclar/eller.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), ok = assert.ok, es = assert.equal;
const yolda = (seviye = 0, tohum = 5, ek = {}) => { const s = K.yeniOyun(E, tohum); Object.assign(s, { evre: "aksam", gun: 3, para: 20, canta: 200, yolSeviye: seviye, ...ek }); es(K.yolBasla(E, s)[0].tur, "yol"); return s; };
const yuru = (s, f) => { const o = []; for (let t = 0; t < 60 && s.yol; t += .05) { o.push(...K.yolIlerle(E, s, .05)); if (s.yol) f?.(s, o); } return o; }, kov = (s, o) => { for (const k of [...s.yol.kisiler]) if (k.tur === "hirsiz") o.push(...K.yolDokun(E, s, k.no)); };
const say = (seviye, bak) => { let n = 0; for (let i = 1; i <= 30; i++) { const s = yolda(seviye, i * 31), g = new Set(); yuru(s, (s, o) => { for (const k of s.yol.kisiler) if (!g.has(k.no)) { g.add(k.no); n += bak(k) ? 1 : 0; } kov(s, o); }); } return n / 30; };

test("seviye arttıkça daha sık gelir, daha hızlı yanaşır, daha çoğu kılık değiştirir", () => {
  const az = say(0, () => 1), cok = say(8, () => 1); ok(cok > az * 1.8, `${az} ${cok}`); ok(K.yolAyar(E, { yolSeviye: 8 }).varis < K.yolAyar(E, { yolSeviye: 0 }).varis * .65);
  ok(say(0, k => k.gizli) < say(8, k => k.gizli) / 3); es(say(0, k => k.can > 1), 0); ok(say(8, k => k.can > 1) > 2);
});
test("yol ilerledikçe sıklaşır: son üçte birde ilk üçte birden çok kişi gelir", () => { let ilk = 0, son = 0; for (let i = 1; i <= 40; i++) { const s = yolda(3, i * 17), T = K.yolSuresi(E, s); yuru(s, (s, o) => kov(s, o)); const y = yolda(3, i * 17); for (let t = 0; t < 60 && y.yol; t += .05) for (const o of K.yolIlerle(E, y, .05)) if (o.tur === "yol_geldi") y.yol?.t < T / 3 ? ilk++ : y.yol?.t > T * 2 / 3 && son++; } ok(son > ilk * 1.15, `${ilk} ${son}`); });
test("tencereli hırsız ilk dokunuşta sersemler ve geri çekilir, ikincide kaçar", () => { const s = yolda(5); s.yol.kisiler = [{ no: 50, tur: "hirsiz", yan: 1, kalan: .5, sure: 2, tip: 1, can: 2 }]; es(K.yolDokun(E, s, 50)[0].tur, "sersem"); const k = s.yol.kisiler[0]; ok(k.kalan > 1 && k.kalan <= 2); es(s.yol.kovulan, 0); es(K.yolDokun(E, s, 50)[0].tur, "kovdu"); es(s.yol.kovulan, 1); });
test("hiç kaptırmayan yükselir, bir iki kaptıran kalır, çok kaptıran iner", () => {
  const son = (kac, seviye) => { const s = yolda(seviye); s.yol.t = 1e3; s.yol.kacan = kac; s.yol.calinan = kac * 5; const [o] = K.yolIlerle(E, s, .05); es(o.tur, "banka"); es(o.onceki, seviye); return s.yolSeviye; };
  es(son(0, 2), 4); es(son(1, 2), 2); es(son(2, 2), 2); es(son(4, 2), 1); es(son(5, 0), 0); es(son(0, 8), 8);
});
test("eski kayıtta hırsız seviyesi yoktur: oynanan güne göre başlar, para ve gün değişmez", () => { const s = yolda(0); s.yol = null; s.canta = 0; s.gun = 7; s.para = 55; const p = JSON.parse(K.paketle(s, 0)); delete p.s.yolSeviye; const y = K.ac(E, JSON.stringify(p), 0).s; es(y.yolSeviye, 3); es(y.gun, 7); });
test("el hızına göre yerleşir: acemi kaybetmeden oynar, usta zorlanır", () => {
  const otur = (el, n = 14) => { const s = yolda(0, 77); s.yol = null; let kacan = 0; for (let i = 0; i < n; i++) { s.canta = 200; K.yolBasla(E, s); const o = yururEl(E, s, YURUR[el], i * 7 + 3); if (i >= n - 6) kacan += o.kacan / 6; } return { seviye: s.yolSeviye, kacan }; };
  const a = otur("acemi"), u = otur("usta"); ok(u.seviye >= a.seviye + 2, JSON.stringify([a, u])); ok(a.seviye >= 1, JSON.stringify(a)); ok(a.kacan < 3 && u.kacan > .2, JSON.stringify([a, u]));
});
test("arka sokak: beşinci günden sonra seçilir, kısa ve kalabalıktır, eksiksiz varana ikramiyeyi katlar", () => {
  const s = yolda(2, 5, { gun: 4 }); s.yol = null; ok(!K.arkaVar(E, s)); K.yolBasla(E, s, true); ok(!s.yol.arka, "günü gelmeden cadde"); s.yol = null; s.gun = 6; ok(K.arkaVar(E, s)); es(K.arkaVar(E, { ...s, canta: 0 }), false);
  const git = arka => { let n = 0, sure = 0, t = 0; for (let i = 1; i <= 20; i++) { const s = yolda(4, i * 31, { gun: 6 }); s.yol = null; K.yolBasla(E, s, arka); const g = new Set(), T = K.yolSuresi(E, s); sure = T; const once = s.para, o = yuru(s, (s, o) => { for (const k of s.yol.kisiler) if (k.tur === "hirsiz") g.add(k.no); kov(s, o); }), b = o.find(x => x.tur === "banka"); n += g.size / T; t += b.calinan ? 0 : b.bonus; } return { sik: n / 20, sure, t }; };
  const c = git(false), a = git(true); ok(a.sure < c.sure); ok(a.sik > c.sik * 1.3, `${a.sik} ${c.sik}`); ok(a.t > c.t * 1.8, `${a.t} ${c.t}`);
  const z = yolda(4, 9, { gun: 6 }); z.yol = null; const [cadde, arka] = [K.yolIkramiye(E, z, false), K.yolIkramiye(E, z, true)]; K.yolBasla(E, z, true); const b = yuru(z, kov).find(x => x.tur === "banka"); if (!b.calinan) ok(Math.abs(b.bonus - arka) < .01); ok(arka > cadde * 1.8);
});
test("arka sokakta yarıda kalan kayıt arka sokakta sürer", () => { const s = yolda(3, 5, { gun: 7 }); s.yol = null; K.yolBasla(E, s, true); for (let i = 0; i < 40; i++) K.yolIlerle(E, s, .05); const y = K.ac(E, K.paketle(s, 0), 0).s; ok(y.yol?.arka); });
