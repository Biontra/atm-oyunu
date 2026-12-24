// Açılış hızı ve sürüm: oyunun ihtiyaç duyduğu her dosya baştan çağrılır, değişen dosyanın adresi de değişir
import test from "node:test"; import assert from "node:assert/strict"; import { existsSync } from "node:fs";
import { moduller, sayfa, yaz, harita } from "../araclar/onyukle.js";
test("önyükleme listesi ve sürümler güncel (değilse: node araclar/onyukle.js)", () => { const L = moduller(); assert.ok(L.length > 40, String(L.length)); for (const f of L) assert.ok(existsSync(new URL("../" + f, import.meta.url)), f); assert.ok(sayfa() === yaz(sayfa()), "index.html eskimiş: node araclar/onyukle.js çalıştır"); });
test("import haritası önyüklemeden önce gelir ve bütün modülleri kapsar", () => { const s = sayfa(); assert.ok(s.indexOf('type="importmap"') < s.indexOf("modulepreload")); const m = JSON.parse(harita().replace(/<[^>]+>/g, "")).imports; for (const f of moduller()) assert.match(m["./" + f] ?? "", /\?v=[0-9a-f]{8}$/, f); });
