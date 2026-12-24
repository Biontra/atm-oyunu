// Canlılık motoru: yüz kıpırdar ama sıçramaz, bozulmaz, ten rengine karışmaz
import "./three-yolu.js"; import test from "node:test"; import { strictEqual as es, ok, deepStrictEqual as ayni } from "node:assert";
const T = await import("three"), { musteri } = await import("../musteri.js"), { KISILER, COCUK } = await import("../kisiler.js"), { canKur, RUH } = await import("../can.js");
const M = (renk, o) => new T.MeshStandardMaterial({ color: renk, ...o }), D = 1 / 60, m = musteri(M, KISILER[0]), U = m.uclar;
const oku = g => { const u = g.uclar; return [g.bas.rotation.x, g.bas.rotation.y, g.bas.rotation.z, g.bas.position.y, g.govde.scale.z, ...u.kapak.map(k => k.rotation.x), ...u.altKapak.map(k => k.rotation.x), ...u.kas.flatMap(k => [k.rotation.z, k.position.y]), ...u.agiz, ...u.yuz, ...u.bebek.flatMap(b => [b.rotation.x, b.rotation.y])]; };
const sur = (c, sn, hal, f) => { let s; for (let i = 0; i < sn * 60; i++) { s = c.guncelle(D, hal); f?.(i * D, s); } return s; }, orta = (c, sn, hal, al) => { let t = 0, n = 0; sur(c, sn, hal, () => { t += al(); n++; }); return t / n; };
test("aynı tohum aynı hareketi verir, başka tohum başka", () => {
  const iz = tohum => { const c = canKur(m, tohum), L = []; sur(c, 6, { ruh: "sakin", konusuyor: true, bak: [.02, -.05] }, () => L.push(U.kapak[0].rotation.x)); return L; }; ayni(iz(3), iz(3)); ok(iz(3).join() !== iz(4).join());
});
test("her ruhta, konuşurken ve susarken sayılar sağlam ve sınırda kalır", () => {
  for (const [no, o] of [...KISILER, ...COCUK].entries()) { const g = musteri(M, o), c = canKur(g, no + 1); for (const ruh of Object.keys(RUH)) for (const konusuyor of [false, true]) sur(c, 1.6, { ruh, konusuyor, bak: [.08, -.07] }, () => { for (const v of oku(g)) if (!Number.isFinite(v) || Math.abs(v) > 6) throw new Error(`${no} ${ruh}: ${v}`); }); for (const x of g.uclar.agiz) ok(x >= 0 && x <= 1.6); }
});
test("göz kırpar: 20 saniyede 3 ile 16 kez, kapak tam kapanır ve geri açılır", () => {
  const c = canKur(m, 5); let say = 0, kapali = false, en = -9; sur(c, 1, { ruh: "sakin" }); sur(c, 20, { ruh: "sakin" }, () => { const a = U.kapak[0].rotation.x; en = Math.max(en, a); if (a > .4 && !kapali) { kapali = true; say++; } else if (a < 0) kapali = false; }); ok(say >= 3 && say <= 16, `${say}`); ok(en > .7, `${en}`); ok(!kapali);
});
test("ruh değişince yüz bir karede sıçramaz (kırpma dışında)", () => {
  const c = canKur(m, 9); let once = null, enBas = 0, enAgiz = 0, enKas = 0; const S = Object.keys(RUH); for (let k = 0; k < 14; k++) sur(c, .7, { ruh: S[k * 3 % S.length], konusuyor: k % 4 === 1 }, () => { const s = [m.bas.rotation.x, m.bas.rotation.y, m.bas.rotation.z, U.agiz[0], U.agiz[1], U.kas[0].rotation.z, U.kas[1].rotation.z]; if (once) { for (let i = 0; i < 3; i++) enBas = Math.max(enBas, Math.abs(s[i] - once[i])); for (let i = 3; i < 5; i++) enAgiz = Math.max(enAgiz, Math.abs(s[i] - once[i])); for (let i = 5; i < 7; i++) enKas = Math.max(enKas, Math.abs(s[i] - once[i])); } once = s; });
  ok(enBas < .03, `baş ${enBas}`); ok(enAgiz < .16, `ağız ${enAgiz}`); ok(enKas < .12, `kaş ${enKas}`);
});
test("ruhlar yüzden okunur: mutlu güler, üzgün büker, şaşkın gözünü açar, uykulu kapar, kızgın kaşını çatar", () => {
  const c = canKur(m, 2), o = {}; for (const ruh of Object.keys(RUH)) { sur(c, 1.2, { ruh }); o[ruh] = { gulus: U.agiz[0], uzgun: U.agiz[1], o: U.agiz[3], kas: U.kas[1].rotation.z - U.kasZ[1], kapak: orta(c, 1.5, { ruh }, () => U.kapak[0].rotation.x), yuk: U.kas[0].position.y }; }
  ok(o.mutlu.gulus > .6 && o.sakin.gulus < .05); ok(o.uzgun.uzgun > .8); ok(o.saskin.o > .7 && o.saskin.yuk > o.sakin.yuk + .08); ok(o.saskin.kapak < o.sakin.kapak - .1); ok(o.uykulu.kapak > o.sakin.kapak + .3); ok(o.kizgin.kas > .3 && o.uzgun.kas < -.25);
});
test("konuşurken ağız açılıp kapanır, susunca kapanır", () => { const c = canKur(m, 7), g = []; sur(c, .5, { ruh: "sakin" }); sur(c, 3, { ruh: "sakin", konusuyor: true }, () => g.push(U.agiz[2])); ok(Math.max(...g) > .5 && Math.min(...g.slice(30)) < .15); sur(c, 1, { ruh: "sakin" }); ok(U.agiz[2] < .05); });
test("sabırsızlanınca ele tıkırtı sinyali gider, sakinleşince iner; faz hep ileri akar", () => {
  const c = canKur(m, 3); let onceki = -1, geri = false; const izle = (_, s) => { geri ||= s.elFaz < onceki; onceki = s.elFaz; }, a = sur(c, 2, { ruh: "sakin" }, izle).el, b = sur(c, 2, { ruh: "sabirsiz" }, izle).el, d = sur(c, 3, { ruh: "saskin" }, izle).el; ok(b > .9 && a < .3 && d < .1, [a, b, d].join()); ok(!geri); es(c.guncelle(D, {}), c.guncelle(D, {}));
});
test("bakış verilen yere döner, baş ek dönüşü alır", () => { const c = canKur(m, 6), y = (bak, bas) => { sur(c, 1, { ruh: "sakin", bak, bas }); return [orta(c, 2, { ruh: "sakin", bak, bas }, () => U.bebek[0].rotation.y), orta(c, 2, { ruh: "sakin", bak, bas }, () => m.bas.rotation.y)]; }, sol = y([-.08, 0]), sag = y([.08, 0]); ok(sag[0] > sol[0] + .3); ok(y([0, 0], [0, .4])[1] > .25); });
test("kalkan kaş alçak saç çizgisinin, şapkanın altına girmez", () => { for (const o of [KISILER[7], KISILER[4]]) { const g = musteri(M, o), c = canKur(g, 4); sur(c, 1.5, { ruh: "saskin" }); const kalk = g.uclar.kas.reduce((t, k) => t + k.position.y, 0) / 2 - g.uclar.kasY - (g.kasFark ?? 0) * .325; ok(kalk > .02 && kalk < .07, `${kalk}`); } });
test("ten rengine dokunmaz; bilinmeyen ruh, boş hal, büyük dt bozmaz", () => {
  const c = canKur(m, 8), r = m.ten.color.getHexString(); sur(c, 1, { ruh: "kizgin" }); es(m.ten.color.getHexString(), r); c.guncelle(D); c.guncelle(9, { ruh: "yok" }); c.guncelle(0, null); ok(oku(m).every(Number.isFinite));
  const bos = canKur({ bas: new T.Group() }, 1); bos.guncelle(D, { ruh: "mutlu", bak: [0, 0] });
});
