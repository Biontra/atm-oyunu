// Ara sahneler: bölgeler arası otobüs yolculuğu ve oyunun dört sonu. Kural her zaman önce işlenir ve kaydedilir; sahne yalnız gösterir, yüklenemezse oyun sahnesiz sürer
import { kartpostal, BOLGE_KISISI } from "./karne.js";
export function araSahneKur({ $, E, sahne, cal, gorunus, al }) {
  let hal = null, isinan = "";
  const son = f => { hal = null; $("araDevam").hidden = true; f?.(); };
  async function ac(ad, veri, { hazir, bitti }) {
    const bu = hal = { ad, hazir, bitti }; $("araDevam").hidden = true;
    try { await (sahne.gorevAc ?? sahne.gorevHazirla)(ad); if (hal !== bu) return; sahne.gorevBasla(ad, veri, 0, gorunus(al())); } catch (e) { console.warn("ara sahne", ad, e); if (hal === bu) hazir ? hazir() : son(bitti); }
  }
  $("araDevam").onclick = () => { cal("dokun"); if (hal) son(hal.bitti); };
  const yolVeri = (eski, yeni) => { const s = al(), k = E.subeler; return { eski: k[eski].kod, yeni: k[yeni].kod, gun: s.gun, kedi: !!s.kedi, icat: s.icat.canli?.fikir ?? null, ...kartpostal(E, s, eski) }; };
  return {
    acik: () => !!hal,
    // Otobüse binmeden önce çağrılır, çünkü sayılar eski bölgenindir
    yolVeri,
    yolculuk: (veri, bitti) => ac("yolculuk", veri, { bitti }),
    final(kod, banka, hazir) { const s = al(); ac("final", { son: kod, kedi: !!s.kedi, icat: s.icat.canli?.fikir ?? null, banka, tanidik: BOLGE_KISISI.filter(k => !s.bayrak.includes("zarar_" + k)) }, { hazir }); },
    kapat: () => son(),
    // Harita açıkken, otobüs hazırsa yolculuk parça parça kurulur; basınca beklenmez
    async isit(eski, yeni) { const ad = eski + "-" + yeni; if (isinan === ad || hal) return; isinan = ad; try { await sahne.gorevHazirla("yolculuk"); } catch { isinan = ""; return; } const v = yolVeri(eski, yeni), adim = () => { if (isinan === ad && !hal && sahne.gorevYap("yolculuk", "hazirla", v, gorunus(al())) === false) setTimeout(adim, 60); }; setTimeout(adim, 400); },
    olay(ol) { for (const o of ol) if (o.tur === "ses") cal(o.ad, o.x); else if (o.tur === "kart") setTimeout(() => { if (hal?.ad === "yolculuk") $("araDevam").hidden = false; }, 700); else if (o.tur === "hazir") { const f = hal?.hazir; if (f) { hal.hazir = null; f(); } } else if (o.tur === "bitti" && !o.sure && hal && !$("araDevam").hidden) son(hal.bitti); },
  };
}
