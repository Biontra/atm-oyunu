// Haritadaki etiketler üst üste binmez
import test from "node:test"; import { ok, deepStrictEqual as des, strictEqual as es } from "node:assert"; import { bosYer } from "../etiket.js";
const UST = 90, ALT = 690, H = 36, kutu = (a, b, w) => [a - w / 2, b - H, a + w / 2, b], biner = (p, q) => p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3];
const diz = L => { const dolu = []; for (const [a, b, w] of L) { const y = bosYer(dolu, a, b, w, H, UST, ALT); dolu.push(kutu(a, y, w)); } return dolu; };
test("boş yerdeki etiket kıpırdamaz", () => { es(bosYer([], 100, 300, 80, H, UST, ALT), 300); es(bosYer([kutu(300, 300, 80)], 100, 300, 80, H, UST, ALT), 300); });
test("yan yana iki kapının etiketleri birbirinin üstüne çıkmaz, en yakın boş yere kayar", () => { const [a, b] = diz([[250, 314, 220], [325, 325, 70]]); ok(!biner(a, b)); ok(Math.abs(b[3] - 325) <= 52, b[3]); });
test("kalabalıkta da hiçbiri binmez ve ekranda kalır", () => { let z = 7; const r = n => (z = z * 48271 % 2147483647) % n; for (let k = 0; k < 300; k++) { const D = diz(Array.from({ length: 9 }, () => [60 + r(270), 140 + r(500), 60 + r(120)])); D.forEach((p, i) => { ok(p[3] <= ALT + 1 && p[3] >= UST, `${p}`); D.slice(0, i).forEach(q => ok(!biner(p, q), `${p} / ${q}`)); }); } });
