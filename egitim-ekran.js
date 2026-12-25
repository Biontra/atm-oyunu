// Gişedeki eğitimin görünüşü: gösterilen yer aydınlık kalır, gerisi kararır ve dokunuş almaz. Hasan'ın sözü kutuda durur
import * as K from "./egitim-kural.js";
export function egitimKur({ $, durum, yer, isaretle, el, cal, goruldu, bitti }) {
  let su = null, sn = 0, acik = true, son = null, olmadi = false, cifte = -1; const kok = $("egitim"), [ust, sag, alt, sol, delik] = kok.children, yazi = $("egitimSoz"), kutu = $("egitimKutu");
  const kapat = () => { if (!su && kok.hidden) return; su = null; kok.hidden = kutu.hidden = true; isaretle(null); el(null); };
  // Dört perde deliğin çevresini kapatır; delik eylemde dokunuşu alttaki oyuna bırakır
  const kapla = (q, W, H) => { const [x, y, w, h] = q ?? [0, 0, 0, 0], s = (e, a, b, c, d) => Object.assign(e.style, { left: a + "px", top: b + "px", width: Math.max(0, c) + "px", height: Math.max(0, d) + "px" }); s(ust, 0, 0, W, q ? y : H); s(sag, x + w, y, W - x - w, q ? h : 0); s(alt, 0, y + h, W, q ? H - y - h : 0); s(sol, 0, y, x, q ? h : 0); s(delik, x, y, w, h); };
  // Balon gösterilen yeri kapatmaz: banknotu anlatırken banknotun altına, geri kalanında ekranın hemen altına oturur
  const kutuYeri = (a, q, H) => { const boy = kutu.offsetHeight; if (a.hedef === "not" && q) return Math.min(q[1] + q[3] + 14, H - boy - 12); const e = yer("ekran"); if (a.hedef.surukle) { const n = yer("not"); if (e && n) { const alt = e[1] + e[3] + 12; return alt + boy <= n[1] ? alt : Math.max(4, e[1] - boy - 2); } /* kısa ekranda ekranın altına sığmazsa üstüne çıkar, tutar açıkta kalır */ } return Math.max(e ? e[1] + e[3] + 12 : 0, q && q[1] < H * .3 ? q[1] + q[3] + 16 : 0); };
  const api = {
    // Oyun bilgi kutusu açıkken durur
    durur: () => su?.tip === "bilgi", acikMi: () => !!su, surer: () => acik && (!!su || son?.no <= K.SON_NO), // ilk üç müşteride sıradan ipuçları susar
    kare(dt) {
      if (!acik) return; const d = son = durum(); if (!d) return kapat(); if (K.bitti(d)) { acik = false; kapat(); return bitti(); }
      if (su?.ad === "cift" && d.hazir && d.no === cifte && d.el < d.tutar) olmadi = true; /* çift dokunuş tek sayıldı, para geri kondu */ d.olmadi = olmadi; const a = K.adim(d); if (a?.ad === "cift") cifte = d.no; if (!a) return kapat(); const ne = a.tip + a.ad; if (!su || su.tip + su.ad !== ne) { sn = 0; yazi.textContent = a.soz; kutu.getAnimations?.().forEach(x => { x.cancel(); x.play(); }); if (a.tip === "bilgi") cal("konus", "cayci"); } su = a; sn += dt;
      const surukle = a.hedef.surukle, W = $("oyun").clientWidth, H = $("oyun").clientHeight, q = surukle ? null : yer(a.hedef), pay = 5, r = q && [Math.max(0, q[0] - pay), Math.max(0, q[1] - pay), q[2] + pay * 2, q[3] + pay * 2];
      kok.hidden = kutu.hidden = false; kutu.classList.toggle("bekler", a.tip === "bilgi"); kok.className = a.tip + (surukle || a.tip === "eylem" && (sn > K.TAKILMA_SN || !q) ? " serbest" : ""); kapla(r, W, H); isaretle(q); kutu.style.top = Math.round(kutuYeri(a, q, H)) + "px"; el(a.ad === "cift" ? "cift" : surukle ?? null);
    },
    // Para ters yere giderse kabul edilmez, Hasan söyler
    ters(ne) { if (!api.surer()) return false; const soz = K.tersi(son?.bakilan, ne); if (!soz) return false; yazi.textContent = soz; cal("bos"); kutu.classList.remove("salla"); void kutu.offsetWidth; kutu.classList.add("salla"); return true; },
    dokun() { if (su?.tip !== "bilgi" || sn < .3) return; goruldu("eg_" + su.ad); cal("dokun"); kapat(); },
  };
  kok.addEventListener("click", () => { if (su?.tip === "bilgi") return api.dokun(); cal("bos"); delik.classList.remove("salla"); void delik.offsetWidth; delik.classList.add("salla"); });
  kutu.addEventListener("click", () => api.dokun());
  addEventListener("keydown", e => { if (su?.tip !== "bilgi" || e.key === "Tab" || e.target.closest?.("button")) return; /* odaktaki düğme kendi tuşunu alır */ e.stopImmediatePropagation(); if (["Enter", " ", "ArrowRight"].includes(e.key)) { e.preventDefault(); api.dokun(); } }, true);
  return api;
}
