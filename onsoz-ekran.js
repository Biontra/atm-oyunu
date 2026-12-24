// Giriş hikâyesinin yazısı ve düğmeleri: açılış perdesinin üstünde durur, dokununca sıradaki sahneye geçer
import { PLAN } from "./onsoz-kural.js";
export const GORULDU = "atm-oyunu-onsoz";
// Kime kendiliğinden oynar: kaydı olmayana, bir kez. ?onsoz her zaman açar; otomatik deneme (?dene) ve hareket istemeyen telefon atlar, onlar düğmeden izler
export const oynasin = ({ soru, kayitVar, goruldu, sakin }) => soru.has("onsoz") || !kayitVar && !goruldu && !sakin && !["dene", "demo", "perde2"].some(x => soru.has(x));
export function onsozEkranKur({ $, sahne, cal, sesAc, bitti }) {
  let acik = false, no = -1; const pip = PLAN.map(() => document.createElement("i")); $("onsozPip").append(...pip);
  const yaz = i => { no = i; const x = PLAN[i], [kim, soz] = $("onsozSoz").children; kim.textContent = x.kim ?? ""; kim.hidden = !x.kim; soz.textContent = x.soz; $("onsozSoz").className = x.kim ? "kisi" : ""; $("onsozSoz").getAnimations?.().forEach(a => { a.cancel(); a.play(); }); pip.forEach((p, k) => p.className = k < i ? "gecti" : k === i ? "simdi" : ""); if (x.ad === "faks") cal("makine"); else if (x.ad === "bip") cal("tam"); else if (x.ad === "goz") cal("hata"); };
  const boy = () => sahne.gorevPanel($("onsoz").offsetHeight + 30);
  const kapat = () => { if (!acik) return; acik = false; no = -1; $("onsoz").hidden = true; $("perde").classList.remove("film"); };
  const api = {
    acikMi: () => acik, no: () => no, kapat,
    basla() { acik = true; $("perde").classList.add("film"); $("onsoz").hidden = false; yaz(0); boy(); },
    olay(ol) { for (const e of ol) { if (e.tur === "onsoz") yaz(e.i); else if (e.tur === "onsoz_bitti") { kapat(); bitti(); } } },
  };
  $("perde").addEventListener("click", e => { if (!acik || e.target.closest("#onsozGec")) return; sesAc(); api.olay(sahne.gorevYap("giris", "onsozAtla") ?? []); });
  $("onsozGec").onclick = () => { sesAc(); cal("dokun"); api.olay(sahne.gorevYap("giris", "onsozBitir") ?? []); };
  addEventListener("keydown", e => { if (acik && !e.target.closest?.("button") && (e.key === "Enter" || e.key === " " || e.key === "ArrowRight")) { e.preventDefault(); api.olay(sahne.gorevYap("giris", "onsozAtla") ?? []); } else if (acik && e.key === "Escape") $("onsozGec").click(); });
  addEventListener("resize", () => { if (acik) boy(); });
  return api;
}
