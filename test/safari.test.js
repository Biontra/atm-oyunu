// Safari motoru (JavaScriptCore) sıcak döngüde şu yazımda düşüyor: ([x = 0, y = 0, z = 0, ...] = []) => ...
// Chrome'da hiç görünmez. Üç ve daha çok varsayılanlı dizi parçalama oyun dosyalarında kullanılmaz.
import test from "node:test"; import assert from "node:assert/strict"; import { readdirSync, readFileSync } from "node:fs";
const kok = new URL("../", import.meta.url), dosyalar = readdirSync(kok).filter(d => d.endsWith(".js"));
test("Safari'yi düşüren dizi parçalama yazımı yok", () => {
  const kotu = []; for (const d of dosyalar) readFileSync(new URL(d, kok), "utf8").split("\n").forEach((s, i) => { if (/^\s*\/\//.test(s)) return; for (const m of s.matchAll(/\[(?:\s*[\w$]+(?:\s*=\s*[^,\[\]]+)?\s*,?)+\]\s*(?:=|of|\))/g)) if ((m[0].match(/[\w$]\s*=\s*[^=,\]]/g) ?? []).length >= 3 && !/^\[[^=]*\]$/.test(m[0])) kotu.push(`${d}:${i + 1} ${m[0].slice(0, 70)}`); });
  assert.deepEqual(kotu, []);
});
