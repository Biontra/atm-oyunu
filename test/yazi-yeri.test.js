// Uçan yazılar üst üste binmez: yeni gelen, ekrandakilere çarpmayan en yakın yere kayar
import test from "node:test"; import assert from "node:assert/strict"; import { bosYer } from "../yazi-yeri.js";
const kutu = (x, y, en = 160, boy = 34) => ({ x, y, en, boy }), carpar = (a, b) => Math.abs(a.x - b.x) < (a.en + b.en) / 2 && Math.abs(a.y - b.y) < (a.boy + b.boy) / 2;
test("ekran boşsa yazı istendiği yerde çıkar", () => { assert.equal(bosYer(kutu(200, 400), []), 400); });
test("aynı yere gelen iki yazı ayrılır ve birbirinden çok uzaklaşmaz", () => { const a = kutu(200, 400), y = bosYer(kutu(200, 400), [a]); assert.ok(!carpar(a, kutu(200, y))); assert.ok(Math.abs(y - 400) <= 40, y); });
test("yan yana duran yazılar yerinden oynamaz", () => { assert.equal(bosYer(kutu(320, 400, 100), [kutu(80, 400, 100)]), 400); });
test("dört yazı aynı anda gelince dördü de okunur", () => { const L = []; for (let i = 0; i < 4; i++) { const k = kutu(200, 400 + i * 6); k.y = bosYer(k, L); assert.ok(!L.some(q => carpar(q, k)), JSON.stringify([L, k])); L.push(k); } });
test("ekranın dışına taşmaz", () => { const L = [kutu(200, 110)], y = bosYer(kutu(200, 110), L, 100, 800); assert.ok(y >= 100 && y <= 800 && !carpar(L[0], kutu(200, y))); });
test("yer kalmadıysa yazı yine de istendiği yerde çıkar", () => { const L = [kutu(200, 120, 300, 400)]; assert.equal(bosYer(kutu(200, 120), L, 100, 160), 120); });
test("ekranın üçte birini kaplayan kâğıttan da kurtulur", () => { const L = [kutu(195, 470, 360, 340)], y = bosYer(kutu(195, 440), L, 90, 780); assert.ok(!carpar(L[0], kutu(195, y)), y); });
