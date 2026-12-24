// Hikâyeyi oyuncunun göreceği sırayla düz metin olarak basar: node araclar/hikaye-oku.js [yardim|para|sir|hic]
// gez() oyunun gerçek kurallarını kullanır, test/hikaye-veri.test.js de dört sona bununla varır
import { readFileSync } from "node:fs"; import { pathToFileURL } from "node:url";
import * as K from "../kurallar.js"; import * as H from "../hikaye.js"; import * as N from "../banka.js"; import { ozet } from "../hoca.js"; import { etkile } from "../anlati.js";
import { BANKA, BOLUMLER, GIZLILER, GOREVLER, KISILER } from "../hikaye-veri.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), SAAT = 3600e3;
// Seçim huyları: her biri bir seçeneğe puan verir, en yükseği seçilir
const puan = f => secim => secim.reduce((en, c, i) => f(c.etki) > f(secim[en].etki) ? i : en, 0), n = x => x ?? 0;
export const HUY = {
  yardim: puan(e => (e.bayrak?.startsWith("yardim_") ? 100 : 0) + 10 * n(e.hatir) + n(e.sir)),
  para: puan(e => n(e.para) + 10 * n(e.kir) - n(e.sir)),
  sir: puan(e => 10 * n(e.sir) - n(e.kir)),
  hic: puan(e => -100 * n(e.hatir) - n(e.sir) - n(e.kir)), // kimseye yardım etmez, kirli iş de aramaz
};
// sec(secim, ad) kaçıncı düğmeye basılacağını söyler. gun: bir bölgede geçen akşam, eski: yarıda kalmış kayıt, son: seçilecek son
export function gez(sec, { gun = 7, gunduz = {}, yan = false, gizli = false, eski = null, kredi = N.dogru, son = "koltuk" } = {}) {
  const s = eski ?? K.yeniOyun(E, 1), akis = []; s.evre = "aksam"; s.para += 3000;
  const oyna = x => { const o = { tur: "sahne", ad: x.ad, yer: x.yer ?? "bolum", gun: s.gun, x }; akis.push(o); if (x.secim) { let i = sec(x.secim, x.ad); if (!H.yeter(s, x.secim[i])) i = x.secim.findIndex(c => H.yeter(s, c)); H.sec(E, s, x, i); o.secilen = x.secim[i]; } H.goruldu(s, x, E); }, hepsi = yer => { for (let x; x = H.siradaki(E, s, yer);) oyna(x); };
  if (!s.mudur) for (let i = s.acikBolge; i < E.subeler.length; i++) {
    s.sube = s.acikBolge = i; s.atm[i] = Math.max(1, s.atm[i]); akis.push({ tur: "bolum", n: i });
    for (let g = 1; g <= gun; g++) {
      s.subeGun = g; const v = H.siradaki(E, s, g === 1 && !i ? "acilis" : "sabah"); if (v) oyna(v); s.atm[i] = Math.max(s.atm[i], Math.min(5, g)); const kod = E.subeler[i].kod; if (gizli && g < 3) H.gizli(E, s, `gizli-${kod}-${g - 1}`);
      const b = H.bekleyen(E, s), x = b ? H.kapida(E, s, b.yer) : H.siradaki(E, s, "harita"); if (x) oyna(x); if (yan) { s.enerji = 100; const q = GOREVLER.find(q => q.bolge === kod && H.gorev(E, s, q.kapi) === q); if (q) { H.gorevBasla(E, s, q); H.gorevBitti(E, s, q, true, 1); } } s.gun++;
    }
    akis.push({ tur: "ozet", soz: ozet(E, { ...s, mudur: i === 4, acikBolge: Math.min(4, i + 1) }).biten.at(-1).soz });
  }
  etkile(E, s, gunduz); s.mudur = true; s.sube = s.acikBolge = 4; s.atm = s.atm.map(() => 5); akis.push({ tur: "bolum", n: 5 }); hepsi("final"); akis.push({ tur: "ozet", soz: ozet(E, s).biten.at(-1).soz }, { tur: "bolum", n: 6 }); const ara = { hatir: s.hatir, sir: s.sir, kir: s.kir };
  N.kur(E, s, 0, 0); for (const b of BANKA.bolumler) { const [o] = N.bolumeGir(E, s, b.saat * SAAT); akis.push({ tur: "banka", ad: b.ad, donus: o.donus }); oyna(N.bolumSahnesi(s)); for (const k of N.masadakiler(s)) { const c = kredi(k); N.kararVer(E, s, k.kod, c); akis.push({ tur: "kredi", k, c }); } }
  const acik = N.sonlar(E, s).filter(x => x.acik).map(x => x.kod), S = N.sonSec(E, s, acik.includes(son) ? son : "koltuk"); akis.push({ tur: "son", x: S, liste: N.sonlar(E, s), kararlar: N.kararlar(s) }); return { s, akis, acik, ara, gordu: akis.filter(a => a.tur === "sahne").map(a => a.ad) };
}
const NEREDE = { acilis: "işe başlarken", sabah: "sabah", harita: "akşam" }, C = { ver: "verdin", az: "yarısını verdin", olmaz: "vermedin" }, kim = L => L.map(([k, soz]) => `  ${KISILER[k]}: ${soz}`).join("\n");
export function metin({ akis }) {
  return akis.map(a => a.tur === "bolum" ? `\n==== ${a.n + 1}. ${BOLUMLER[a.n].ad}${E.subeler[a.n] ? ` (${E.subeler[a.n].ad})` : ""} ====` : a.tur === "ozet" ? `\nŞimdiye kadar sayfasına eklenen: ${a.soz}` : a.tur === "banka" ? `\n---- ${a.ad} ----${a.donus.map(d => `\n  Dönen kredi, ${d.ad}: ${d.yazi}${d.tutar ? ` (${d.gelen < d.tutar ? "" : "+"}${d.gelen - d.tutar} Lopa)` : ""}`).join("")}`
    : a.tur === "kredi" ? `  Kredi, ${a.k.ad}, ${a.k.tutar} Lopa: ${a.k.istek} ${a.k.not} "${a.k.soz}" -> ${C[a.c]}` : a.tur === "son" ? `\n==== Son ====\n${a.liste.map(x => `  ${x.ad}: ${x.acik ? "açık" : x.eksik}`).join("\n")}\n\n---- ${a.x.ad} ----\n${kim(a.x.satirlar)}\n\nNe yaptın:\n${a.kararlar.map(x => "  " + x).join("\n")}`
    : `\n${NEREDE[a.yer] ? `[${NEREDE[a.yer]}, ${a.gun}. gün]\n` : ""}${kim(a.x.satirlar)}` + (a.x.secim ? `\n${a.x.secim.map(c => `    ${c === a.secilen ? ">" : " "} ${c.yazi}`).join("\n")}\n${kim(a.secilen.satirlar)}` : "")).join("\n").trim();
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) { const h = HUY[process.argv[2]] ? process.argv[2] : "yardim"; console.log(metin(gez(HUY[h], { gun: 6, son: { yardim: "sandik", para: "tekne", sir: "kapak", hic: "koltuk" }[h] }))); }
