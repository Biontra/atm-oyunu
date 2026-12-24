// T5: üç oyuncu stratejisi ilk hedefe, 3. yükseltmeye ve bölge sonlarına kaç dakikada varıyor?
// Kullanım: node araclar/strateji.js [ekonomi.json] [--json] | N=12
import { readFileSync } from "node:fs"; import { fileURLToPath } from "node:url";
import { oyna, OYUNCU } from "./hesap.js";
const SAAT = 3600;
export const STRATEJI = {
  "Hiç dokunmayan": { ...OYUNCU["dersten sonra bakmayan"], enCok: 5 * SAAT }, // ilk derste üç müşteriye bakar, sonra ekrana dokunmaz; akşam alışverişi yapar
  "OTO'ya bırakan": OYUNCU["hiç oynamayan, OTO açık"], // çalışanı ve makineleri alır, gişeyi onlara bırakır
  "Makul oynayan": OYUNCU.makul,
  "Optimum oynayan": OYUNCU.usta,
};
export const orta = a => { const b = a.map(x => x ?? Infinity).sort((x, y) => x - y), n = b.length; return n % 2 ? b[n >> 1] : (b[n / 2 - 1] + b[n / 2]) / 2; };
export function olc(E, { N = 12, kim = Object.keys(STRATEJI), gun = 160 } = {}) {
  return Object.fromEntries(kim.map(ad => {
    const r = Array.from({ length: N }, (_, k) => oyna(STRATEJI[ad] ?? OYUNCU[ad], k + 1, gun, E)), dk = f => { const x = orta(r.map(f)); return Number.isFinite(x) ? +x.toFixed(1) : null; };
    return [ad, { ilkHedef: dk(x => x.alis[0]), ucuncu: dk(x => x.alis[2]), bolge: E.subeler.map((_, i) => dk(x => x.bolge[i]?.[1])), gunlukNet: Math.round(orta(r.map(x => orta(x.gunler.slice(0, 10).map(g => g.net))))),
      kalem: E.subeler.map((_, b) => { const G = r.flatMap(x => x.gunler.filter(g => g.sube === b)); return G.length ? Object.fromEntries(Object.keys(G[0].kalem).map(k => [k, Math.round(G.reduce((a, g) => a + g.kalem[k], 0) / G.length)])) : null; }) }];
  }));
}
export const tablo = (E, S) => `| Strateji | İlk hedef (dk) | 3. yükseltme (dk) | ${E.subeler.map(x => x.ad + " biter").join(" | ")} |\n|---|---|---|${E.subeler.map(() => "---|").join("")}\n` + Object.entries(S).map(([ad, x]) => `| ${ad} | ${[x.ilkHedef, x.ucuncu, ...x.bolge].map(v => v === null ? "varamadı" : v.toFixed(1).replace(".", ",")).join(" | ")} |`).join("\n");
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv.slice(2), E = JSON.parse(readFileSync(arg.find(x => x.endsWith(".json")) ?? new URL("../ekonomi.json", import.meta.url))), kim = arg.find(x => x.startsWith("--kim="))?.slice(6).split(","), S = olc(E, { N: +(process.env.N ?? 12), ...(kim && { kim }) });
  console.log(arg.includes("--json") ? JSON.stringify(S) : tablo(E, S));
}
