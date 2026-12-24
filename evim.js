// Ev sayfası: odanı görürsün, eşya koyarsın, ev alırsın, uyursun. Kural yasam.js'te, oda ev.js'te
import * as Y from "./yasam.js"; import { DEKOR } from "./ev-kural.js"; import { ruyaGor } from "./ruya-kural.js";
const YER = { yatak: "Yatak", duvar: "Duvar", zemin: "Zemin", pencere: "Pencere", masa: "Masa", lamba: "Lamba", kose: "Köşe" };
export const evler = (E, s) => E.yasam.evler.map((e, i) => {
  if (i === s.ev) return { i, ad: e.ad, alt: "Burada yaşıyorsun", hal: "burada" }; if (s.evler[i]) return { i, ad: e.ad, alt: "Senin", hal: "tasin", yap: () => Y.evTasin(E, s, i) };
  if (s.acikBolge < e.bolge) return { i, ad: e.ad, alt: `Önce ${E.subeler[e.bolge].ad} açılmalı`, hal: "kilitli" }; const eksik = Math.ceil(e.fiyat - s.para); if (eksik > 0) return { i, ad: e.ad, alt: `${eksik} Lopa eksik`, fiyat: e.fiyat, hal: "pahali" };
  return { i, ad: e.ad, alt: "Satılık", fiyat: e.fiyat, hal: "al", yap: () => Y.evAl(E, s, i) };
});
export const esyalar = (E, s, yer) => DEKOR[E.yasam.evler[s.ev].kod][yer].map((x, no) => { const fiyat = Y.dekorFiyat(E, s, yer, no); return { no, ad: x.ad, alt: x.aciklama, fiyat, secili: (Y.secim(s)[yer] ?? 0) === no, yeter: s.para >= fiyat, yap: () => Y.dekorKoy(E, s, yer, no) }; });
export const uykuYazi = (E, s) => `Uyu, sabah enerjin ${Math.round(Math.min(100, s.enerji + Y.uykuKazanci(E, s)))}`;

// ---- Ekran. uyudu: sabah olunca çağrılır
export function evimKur({ $, E, el, sahne, cal, yaz, ucur, al, isle, kaydet, gorunus, uyudu, cikti }) {
  let hal = null, yer = "yatak", bekci = 0; // hal: null, "gez", "uyku"
  const goster = v => { $("evim").hidden = !v; }, veri = uyu => ({ ev: E.yasam.evler[al().ev].kod, secim: Y.secim(al()), uyu, ruya: uyu ? al().ruya : "", kedi: !!al().kedi, panel: uyu ? 0 : $("evim").offsetHeight });
  async function gir(uyu) { hal = uyu ? "uyku" : "gez"; goster(!uyu); if (uyu) ruyaGor(E, al()); try { await sahne.gorevHazirla("ev"); } catch { if (uyu) return kalk(); return cik(); } if (!hal) return; sahne.gorevBasla("ev", veri(uyu), 0, gorunus(al())); if (!uyu) ciz(); if (uyu) { cal("uyku"); clearTimeout(bekci); bekci = setTimeout(kalk, al().ruya ? 7600 : 5200); } }
  function kalk() { if (hal !== "uyku") return; hal = null; clearTimeout(bekci); uyudu(); }
  function cik() { hal = null; goster(false); cikti(); }
  const yap = f => { const o = f?.(); if (!o?.length) return; isle(o); kaydet(); sahne.gorevBasla("ev", veri(), 0, gorunus(al())); ciz(); };
  function ciz() {
    const s = al(), e = E.yasam.evler[s.ev], liste = !$("evListe").hidden; if (!e.yerler.includes(yer)) yer = "yatak"; $("evAd").textContent = liste ? "Evler" : e.ad; const r = Y.rahat(E, s); $("evRahat").setAttribute("aria-label", `Rahatlık 10 üzerinden ${Math.round(r)}`); $("evRahat").replaceChildren(el("span", "", "Rahatlık"), ...Array.from({ length: 10 }, (_, i) => el("i", i < Math.round(r) ? "dolu" : "")));
    $("evYerler").hidden = $("evEsya").hidden = liste; $("evGec").textContent = liste ? "Eşyalara dön" : "Ev değiştir";
    if (liste) $("evListe").replaceChildren(...evler(E, s).map(x => { const b = el("button", "urun " + x.hal), sp = el("span"); sp.append(el("h3", "", x.ad), el("p", "", x.alt)); b.append(sp, el("b", "fiyat", { burada: "Evin", tasin: "Taşın", kilitli: "Kapalı" }[x.hal] ?? `${yaz(x.fiyat)} Lopa`)); b.disabled = !x.yap; b.onclick = () => yap(x.yap); return b; }));
    else { $("evYerler").replaceChildren(...e.yerler.map(y => { const b = el("button", y === yer ? "secili" : "", YER[y]); b.onclick = () => { yer = y; cal("dokun"); ciz(); }; return b; })); $("evEsya").replaceChildren(...esyalar(E, s, yer).map(x => { const b = el("button", x.secili ? "secili" : ""); b.append(el("h3", "", x.ad), el("p", "", x.alt), el("b", "", x.secili ? "Kurulu" : x.fiyat ? `${yaz(x.fiyat)} Lopa` : "Koy")); b.disabled = !x.yeter; b.onclick = () => x.secili || yap(x.yap); return b; })); }
    $("evUyu").textContent = uykuYazi(E, s); sahne.gorevPanel($("evim").offsetHeight);
  }
  $("evUyu").onclick = () => { $("evListe").hidden = true; gir(true); }; $("evCik").onclick = () => { $("evListe").hidden = true; cal("dokun"); cik(); }; $("evGec").onclick = () => { $("evListe").hidden = !$("evListe").hidden; cal("dokun"); ciz(); };
  return {
    acik: () => !!hal, uyuyor: () => hal === "uyku", gir: () => gir(false), uyu: () => gir(true), liste() { $("evListe").hidden = false; gir(false); }, atla: kalk,
    olay(ol) { for (const o of ol) { if (o.tur === "sabah") kalk(); else if (o.tur === "ses") cal(o.ad); else if (o.tur === "yazi") ucur(o.yazi, "iyi", [$("oyun").clientWidth / 2, 190]); else if (o.tur === "yer" && hal === "gez") { yer = o.ad; $("evListe").hidden = true; ciz(); } else if (o.tur === "gizli") return o; } return null; },
  };
}
