// Bir önceki sürümün (büyük sürüm) kayıtları: robotun oynadığı üç kayıt aynı malla açılır, hikâyesi takılmadan sürer
import test from "node:test"; import { ok, deepStrictEqual as des } from "node:assert"; import { readFileSync } from "node:fs"; import * as K from "../kurallar.js"; import * as H from "../hikaye.js"; import * as HO from "../hoca.js";
const oku = f => JSON.parse(readFileSync(new URL(f, import.meta.url))), E = oku("../ekonomi.json"), L = oku("./ornek-eski-kayit.json");
const MAL = ["para", "gun", "sube", "acikBolge", "atm", "altin", "takili", "dolap", "giyili", "ev", "evler", "dekor", "dost", "kira", "berber", "rekor", "mudur"];
for (const k of L) test(`${k.s.gun}. günün kaydı: para, ATM, alet, ev, dost aynı; kalan sahneler biter, kayıt yeniden açılır`, () => {
  const { s } = K.ac(E, JSON.stringify(k), k.zaman ?? 1e12); ok(s); for (const a of MAL) des(s[a], k.s[a], a); ok(s.bayrak.includes("yardim_hasan")); ok(HO.ogut(E, s).kod); ok(HO.ozet(E, s));
  for (let n = 0; n < 60; n++, s.gun++) { const yer = Object.entries(H.isaretler(E, s)).find(([, t]) => t === "hikaye")?.[0], x = yer && H.kapida(E, s, yer); if (!x) break; ok(n < 50, x.ad); s.para += 600; if (x.secim) ok(H.sec(E, s, x, n % x.secim.length).length, x.ad); H.goruldu(s, x, E); }
  ok(K.ac(E, K.paketle(s, 1e12), 1e12).s);
});
