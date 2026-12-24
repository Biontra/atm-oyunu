// Ekonomi ölçüm aracı: aynı config aynı sonucu verir, sıralama mantıklı, config değişince sonuç değişir
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { olc, orta, tablo } from "../araclar/strateji.js"; const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), { ok, deepEqual: des, equal: es } = assert;
test("ortanca çift sayıda da doğru, varamayan sonsuz sayılır", () => { es(orta([3, 1, 2]), 2); es(orta([1, 2, 3, 4]), 2.5); es(orta([1, undefined, undefined]), Infinity); });
test("aynı config aynı sonucu verir; usta makulden hızlı, 3. yükseltme ilk hedeften sonra", () => {
  const kim = ["Makul oynayan", "Optimum oynayan"], a = olc(E, { N: 3, kim, gun: 12 }), b = olc(E, { N: 3, kim, gun: 12 }); des(a, b);
  for (const k of kim) { ok(a[k].ilkHedef > 0 && a[k].ucuncu >= a[k].ilkHedef, k); } ok(a["Optimum oynayan"].bolge[0] < a["Makul oynayan"].bolge[0]); ok(tablo(E, a).split("\n").length === 4);
});
test("verilen config'i değiştirmez, prim artınca hedef yaklaşır", () => {
  const once = JSON.stringify(E), Z = structuredClone(E); Z.prim_orani *= 2; const kim = ["Makul oynayan"], a = olc(E, { N: 3, kim, gun: 12 }), z = olc(Z, { N: 3, kim, gun: 12 }); es(JSON.stringify(E), once); ok(z["Makul oynayan"].gunlukNet > a["Makul oynayan"].gunlukNet);
});
