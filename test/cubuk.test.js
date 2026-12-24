import test from "node:test"; import { ok } from "node:assert"; import { readdirSync, readFileSync } from "node:fs";
// koy() konumu ve açıyı baştan yazar: çubuğu onunla koymak çubuğu ayağa diker ve kaydırır. Deste kulesinin kancaları, sokak lambasının kolu ve salıncak böyle bozulmuştu
test("çubuk hiçbir yerde koy() ile konmaz", () => { const L = readdirSync(new URL("..", import.meta.url)).filter(f => f.endsWith(".js")); ok(L.length > 50); for (const f of L) ok(!readFileSync(new URL("../" + f, import.meta.url), "utf8").includes("koy(cubuk("), f); });
