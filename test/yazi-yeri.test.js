// Uçan yazılar üst üste binmez: yeni gelen, ekrandakilere çarpmayan en yakın yere kayar
import test from "node:test"; import assert from "node:assert/strict"; import { bosYer, sigdir, ayir, ucus, yerBul } from "../yazi-yeri.js";
const kutu = (x, y, en = 160, boy = 34) => ({ x, y, en, boy }), carpar = (a, b) => Math.abs(a.x - b.x) < (a.en + b.en) / 2 && Math.abs(a.y - b.y) < (a.boy + b.boy) / 2;
test("ekran boşsa yazı istendiği yerde çıkar", () => { assert.equal(bosYer(kutu(200, 400), []), 400); });
test("aynı yere gelen iki yazı ayrılır ve birbirinden çok uzaklaşmaz", () => { const a = kutu(200, 400), y = bosYer(kutu(200, 400), [a]); assert.ok(!carpar(a, kutu(200, y))); assert.ok(Math.abs(y - 400) <= 40, y); });
test("yan yana duran yazılar yerinden oynamaz", () => { assert.equal(bosYer(kutu(320, 400, 100), [kutu(80, 400, 100)]), 400); });
test("dört yazı aynı anda gelince dördü de okunur", () => { const L = []; for (let i = 0; i < 4; i++) { const k = kutu(200, 400 + i * 6); k.y = bosYer(k, L); assert.ok(!L.some(q => carpar(q, k)), JSON.stringify([L, k])); L.push(k); } });
test("ekranın dışına taşmaz", () => { const L = [kutu(200, 110)], y = bosYer(kutu(200, 110), L, 100, 800); assert.ok(y >= 100 && y <= 800 && !carpar(L[0], kutu(200, y))); });
test("yer kalmadıysa yazı yine de istendiği yerde çıkar", () => { const L = [kutu(200, 120, 300, 400)]; assert.equal(bosYer(kutu(200, 120), L, 100, 160), 120); });
test("ekranın üçte birini kaplayan kâğıttan da kurtulur", () => { const L = [kutu(195, 470, 360, 340)], y = bosYer(kutu(195, 440), L, 90, 780); assert.ok(!carpar(L[0], kutu(195, y)), y); });
test("uzun yazı büyürken de ekrandan taşmaz: önce ortaya kayar, sığmıyorsa küçülür", () => {
  for (const [x, en, G] of [[60, 300, 390], [330, 340, 390], [20, 80, 390], [195, 420, 390], [100, 360, 320]]) { const { x: X, olcek } = sigdir(x, en, G), yari = en * olcek * 1.12 / 2; assert.ok(X - yari >= 4 && X + yari <= G - 4, JSON.stringify([x, en, G, X, olcek])); assert.ok(olcek > .6 && olcek <= 1); }
  assert.deepEqual(sigdir(200, 100, 390), { x: 200, olcek: 1 }); for (const [en, G] of [[0, 390], [100, 0], [0, 0], [NaN, 390]]) assert.deepEqual(sigdir(50, en, G), { x: 50, olcek: 1 });
});
// Yazılar süzülürken izlenir: görünür oldukları sürece birbirlerine ve kâğıda değmezler
const yazi = (x, y, en, h, yas = 0) => ({ x, y, en, h, boy: h * .86, yas }), sonra = (k, u) => ({ ...k, y: k.y + (ucus(k.yas + u) - ucus(k.yas)) * k.h, yas: k.yas + u });
const degmez = (L, kagit, ad) => { for (let u = 0; u < 1; u += .02) { const S = L.map(k => sonra(k, u)).filter(k => k.yas < .86); S.forEach((a, i) => { for (const q of kagit) assert.ok(!carpar(a, q), `${ad} ${i} kâğıtta ${u.toFixed(2)}`); S.forEach((b, j) => { if (j > i) assert.ok(!carpar(a, b), `${ad} ${i}-${j} ${u.toFixed(2)}`); }); }); } };
test("yazının yolu doğduğu yerden yukarı doğrudur", () => { assert.ok(Math.abs(ucus(0) - .3) < 1e-3 && Math.abs(ucus(.18) + .2) < .01 && Math.abs(ucus(1) + 1.4) < .01); });
test("havadaki yazılar kâğıttan kaçarken birbirinin üstüne de binmez, süzülürken de", () => {
  const L = [yazi(195, 300, 160, 40, .4), yazi(200, 330, 160, 32, .4), yazi(190, 262, 80, 32, .1)], kagit = [kutu(195, 300, 330, 150)]; degmez(ayir(L, kagit, 90, 700).map((y, i) => ({ ...L[i], y })), kagit, "kaçış");
});
test("sonradan gelen yazı, yavaşlamış eskisine alttan çarpmaz", () => { for (const ara of [.05, .2, .33, .5, .7]) for (const kay of [-40, 0, 20, 44]) { const eski = yazi(195, 380, 220, 40, ara), yeni = yazi(200, 380 + kay, 200, 56); degmez([eski, { ...yeni, y: yerBul(yeni, [eski], [], 90, 604) }], [], `${ara} ${kay}`); } });
test("kısa ekranda ipucu, evrak ve düğmeler açıkken de yer bulur", () => { const K = [kutu(195, 197, 336, 72), kutu(195, 330, 350, 90), kutu(348, 115, 66, 74), kutu(42, 115, 66, 74)], L = []; for (const k of [yazi(130, 300, 230, 38), yazi(130, 344, 60, 28), yazi(130, 260, 200, 56)]) L.push({ ...k, y: yerBul(k, L, K, 90, 604) }); degmez(L, K, "dar"); });
