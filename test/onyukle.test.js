// Açılış hızı: oyunun ihtiyaç duyduğu her dosya index.html'de baştan çağrılır
import test from "node:test"; import assert from "node:assert/strict"; import { existsSync } from "node:fs";
import { moduller, satir, mevcut } from "../araclar/onyukle.js";
test("önyükleme listesi güncel (değilse: node araclar/onyukle.js)", () => { const L = moduller(); assert.ok(L.length > 40, String(L.length)); for (const f of L) assert.ok(existsSync(new URL("../" + f, import.meta.url)), f); assert.equal(mevcut(), satir(L)); });
