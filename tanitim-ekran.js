// Hasan'ın anlattığı bölümün yazısı: açılış perdesinin altında konuşma kutusu, dokununca sıradaki cümle. Geç düğmesi yok, sekiz dokunuşta biter
import { PLAN } from "./tanitim-kural.js";
// Kime çıkar: oynanmış kaydı olmayan herkese. Otomatik deneme (?dene, ?demo, ?perde2) atlar; ?tanitim her zaman açar
export const tanitimli = ({ soru, kayitVar }) => soru.has("tanitim") || !kayitVar && !["dene", "demo", "perde2", "onsoz"].some(x => soru.has(x));
export const ANLATIM = "atm-oyunu-anlatim"; // kaçıncı cümlede kalındı; sayfa yenilenirse oradan sürer. Bitince "bitti"
export function tanitimEkranKur({ $, sahne, cal, sesAc, isaretle, basi = () => 0, ilerledi = () => {}, bitti }) {
  let acik = false; const pip = PLAN.map(() => document.createElement("i")); $("tanitimPip").append(...pip);
  const yaz = i => { $("tanitimSoz").textContent = PLAN[i].soz; const k = $("tanitimKutu"); k.getAnimations?.({ subtree: true }).forEach(a => { a.cancel(); a.play(); }); pip.forEach((p, k) => p.className = k < i ? "gecti" : k === i ? "simdi" : ""); cal("konus", "cayci"); };
  const boy = () => sahne().gorevPanel($("tanitim").offsetHeight + 18);
  const api = {
    acikMi: () => acik,
    basla() { acik = true; $("perde").classList.add("tanit"); $("tanitim").hidden = false; const i = Math.min(PLAN.length - 1, basi()); if (i) sahne().gorevYap("giris", "onsozGit", i); yaz(i); boy(); },
    kapat() { acik = false; $("tanitim").hidden = true; $("perde").classList.remove("tanit"); isaretle(null); },
    kare() { if (acik) isaretle(sahne().gorevYap("giris", "cerceve") ?? null); },
    dokun() { if (!acik) return; sesAc(); for (const e of sahne().gorevYap("giris", "onsozAtla") ?? []) { if (e.tur === "tanitim") { cal("dokun"); yaz(e.i); ilerledi(e.i); if (PLAN[e.i].ad === "icerde") setTimeout(() => cal("alet"), 1050); else if (PLAN[e.i].ad === "bip") cal("tam"); } else if (e.tur === "tanitim_bitti") { ilerledi("bitti"); api.kapat(); bitti(); } } },
  };
  const dugmede = e => e.target.closest?.("button, a"); $("perde").addEventListener("click", e => { if (!dugmede(e)) api.dokun(); });
  addEventListener("keydown", e => { if (acik && !dugmede(e) && ["Enter", " ", "ArrowRight"].includes(e.key)) { e.preventDefault(); api.dokun(); } });
  addEventListener("resize", () => { if (acik) boy(); }); return api;
}
