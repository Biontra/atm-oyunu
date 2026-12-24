// index.html'e modulepreload satırlarını yazar: tarayıcı 60 küçük dosyayı zincirleme değil, baştan hep birlikte indirir.
// Kullanım: node araclar/onyukle.js  (test/onyukle.test.js listenin güncel olduğunu denetler)
import { readFileSync, writeFileSync, existsSync } from "node:fs"; import { fileURLToPath } from "node:url";
const KOK = new URL("../", import.meta.url), oku = f => readFileSync(new URL(f, KOK), "utf8");
export function moduller(bas = "oyun.js") { const L = new Set(["lib/three.min.js"]), q = [bas]; while (q.length) { const f = q.shift(); if (L.has(f) || !existsSync(new URL(f, KOK))) continue; L.add(f); for (const [, x] of oku(f).matchAll(/^\s*(?:import|export)[^;]*?from\s*"\.\/([\w./-]+\.js)"/gm)) q.push(x); for (const [, x] of oku(f).matchAll(/;\s*import[^;"]*from\s*"\.\/([\w./-]+\.js)"/g)) q.push(x); } return [...L]; }
export const satir = L => `<!--onyukle-->${L.map(f => `<link rel="modulepreload" href="${f}">`).join("")}<!--/onyukle-->`;
export const mevcut = () => oku("index.html").match(/<!--onyukle-->.*?<!--\/onyukle-->/s)?.[0];
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = oku("index.html"), yeni = satir(moduller()), t = mevcut() ? s.replace(mevcut(), yeni) : s.replace("</head>", yeni + "\n</head>"); writeFileSync(new URL("index.html", KOK), t); console.log(moduller().length, "dosya"); }
