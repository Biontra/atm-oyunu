// Oyunun gerçek kurallarını hızlı oynatır: ilk hedefe kaç dakika? (T5)
// Oyuncu hızları VARSAYIM, gerçek oyuncuyla ölçülünce güncellenecek.
import { readFileSync } from "node:fs";
import * as K from "../kurallar.js";
const E = JSON.parse(readFileSync(process.argv[2] ?? new URL("../ekonomi.json", import.meta.url)));
const OYUNCU = {
  "müşteriye bakmayan": { oynamaz: true },
  "yükseltme almayan": { oku: 2, dokunus: .5, hata: .08, almaz: true },
  "makul": { oku: 2, dokunus: .5, hata: .08, dusun: 4 },
  "optimum": { oku: .8, dokunus: .25, hata: 0, dusun: .5, once: "limit" },
};
function oyna(o, tohum, sinirDk = 120) {
  const s = K.yeniOyun(E, tohum), dt = .05, c = { tohum }; let bekle = 0, dusun = 0, no = -1, plan = [], dolum = 0, alis = 0;
  for (let t = 0; t < sinirDk * 60; t += dt) {
    for (const x of K.ilerle(E, s, dt)) if (x.tur === "hedef") return { ...c, hedef: t / 60, s, dolum };
    const m = s.kuyruk[0];
    if (!o.oynamaz && m && s.asama !== "gidis" && !s.ikmal && (bekle -= dt) <= 0) {
      if (m.no !== no) { no = m.no; bekle = o.oku; plan = null; }
      else if (!plan) {
        let kalan = m.tutar; plan = []; E.banknotlar.forEach((b, i) => { for (let n = s.kasa[i]; n > 0 && kalan >= b; n--) { plan.push(i); kalan -= b; } });
        if (kalan) { K.kasetDoldur(E, s); dolum++; plan = null; }
        else if (((tohum * 7919 + no * 104729) % 1000) / 1000 < o.hata) plan.push(4);
      } else if (plan.length) { K.banknotEkle(E, s, plan.shift()); bekle = o.dokunus; }
      else if (s.asama === "hazir") K.ver(E, s);
    }
    if ((dusun -= dt) <= 0 && !o.almaz) {
      const olur = k => s.seviye[k] < E.yukseltmeler[k].en_fazla && (o.oynamaz ? k === "stajyer" || s.seviye.stajyer && k === "limit"
        : k === "tabela" ? s.kuyruk.length <= 1 : k === "paten" || k === "stajyer" ? s.kuyruk.length >= 2 : k === "kaset" ? dolum > s.seviye.kaset * 2 : true);
      const k = Object.keys(E.yukseltmeler).filter(olur).sort((a, b) => K.fiyat(E, s, a) * (a === o.once ? .4 : 1) - K.fiyat(E, s, b) * (b === o.once ? .4 : 1))[0];
      if (k && K.fiyat(E, s, k) < E.ilk_hedef * .2 && K.yukseltmeAl(E, s, k).length) { alis++; dusun = o.dusun ?? 4; c[`alis${alis}`] = t / 60; if (k === "stajyer") c.stajyer ??= t / 60; }
    }
  }
  return { ...c, s, dolum };
}
const orta = a => a.map(x => x ?? Infinity).sort((x, y) => x - y)[a.length >> 1], yaz = x => Number.isFinite(x) ? x.toFixed(1) : "-";
console.log("| Oyuncu | 1. yükseltme | 3. yükseltme | Stajyer | İlk hedef (dk) | En kısa-en uzun |\n|---|---|---|---|---|---|");
for (const [ad, o] of Object.entries(OYUNCU)) {
  const r = Array.from({ length: 30 }, (_, i) => oyna(o, i + 1)), h = r.map(x => x.hedef ?? Infinity);
  console.log(`| ${ad} | ${["alis1", "alis3", "stajyer", "hedef"].map(k => yaz(orta(r.map(x => x[k])))).join(" | ")} | ${yaz(Math.min(...h))}-${yaz(Math.max(...h))} |`);
  if (process.argv.includes("-a")) console.log("   ", JSON.stringify(r[0].s.seviye), "işlem", r[0].s.islem, "kaçan", r[0].s.kacan, "dolum", r[0].dolum);
}
