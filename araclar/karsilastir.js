// Terfi olmadan sabit gün oynatır, günlük net kazancı karşılaştırır: kart ve hile seçimi ne kadar fark ettiriyor? (T5)
import { readFileSync } from "node:fs";
import * as K from "../kurallar.js";
import { oyna, OYUNCU } from "./hesap.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), N = +(process.env.N ?? 30), [p, kac] = (process.argv[2] ?? "1/1").split("/").map(Number);
const isler = []; for (const sube of [0, 1, 2, 3, 4]) for (const ad of ["makul", "makul, öbür kartlar", "seçerek hile yapan", "zekâsıyla hile yapan", "herkese hile yapan", "yeni başlayan"]) isler.push([sube, ad]);
// Bölge bitmesin diye ATM'ler o bölgede satılık değil; önceki bölgeler bedava geçilir
isler.forEach(([sube, ad], i) => { if (i % kac !== p - 1) return; const F = structuredClone(E); F.subeler.forEach((S, b) => S.atmler.forEach((a, k) => { if (k) a.fiyat = b < sube ? 0 : b === sube ? 1e9 : a.fiyat; })); F.subeler.forEach((S, b) => { if (b < sube) S.basamaklar.forEach(x => x[0] = 0); }); const top = [], iht = [], cep = [], cal = [];
  for (let k = 1; k <= N; k++) { const g = oyna(OYUNCU[ad], k, sube + 8, F).gunler.filter(x => x.sube === sube).slice(2); for (const x of g) { top.push(x.net); iht.push(x.ihtar); cep.push(x.cep); cal.push(x.calinan); } }
  const o = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1); console.log(`${E.subeler[sube].ad.padEnd(11)} ${ad.padEnd(20)} günlük net ${o(top).padStart(6)}  ihtar ${o(iht)}  cep ${o(cep)}  çalınan ${o(cal)}`); });
