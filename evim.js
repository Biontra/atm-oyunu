// Ev sayfası: odanı görürsün, eşya koyarsın, ev alırsın, uyursun. Kural yasam.js'te, oda ev.js'te
import * as Y from "./yasam.js"; import { DEKOR } from "./ev-kural.js"; import { ruyaGor } from "./ruya-kural.js";
const YER = { yatak: "Yatak", duvar: "Duvar", zemin: "Zemin", pencere: "Pencere", masa: "Masa", lamba: "Lamba", kose: "Köşe" };
// Evin tek kazancı uyku: şimdiki eşyasıyla ve en iyi eşyayla sabaha kaç enerji geleceği
const uyku = (E, s, i, secim) => Math.round(Y.uykuKazanci(E, { ...s, ev: i, ...(secim && { dekor: { [i]: { secim } } }) }));
export const evler = (E, s) => E.yasam.evler.map((e, i) => {
  const simdi = uyku(E, s, i), tam = uyku(E, s, i, Object.fromEntries(e.yerler.map(y => [y, 3]))), ne = `${e.yerler.length} eşya sığar. Uyuyunca +${simdi} enerji${tam > simdi ? `, eşyayla +${tam} olur` : ""}.`;
  if (i === s.ev) return { i, ad: e.ad, alt: `Burada yaşıyorsun. ${ne}`, simdi, hal: "burada" }; if (s.evler[i]) return { i, ad: e.ad, alt: ne, hal: "tasin", yap: () => Y.evTasin(E, s, i) };
  if (s.acikBolge < e.bolge) return { i, ad: e.ad, alt: `Önce ${E.subeler[e.bolge].ad} açılmalı. ${ne}`, hal: "kilitli" }; const eksik = Math.ceil(e.fiyat - s.para); if (eksik > 0) return { i, ad: e.ad, alt: `${eksik.toLocaleString("tr-TR")} Lopa eksik. ${ne}`, fiyat: e.fiyat, hal: "pahali" };
  return { i, ad: e.ad, alt: ne, fiyat: e.fiyat, hal: "al", yap: () => Y.evAl(E, s, i) };
});
// Büyük alışveriş iki dokunuş ister: ilkinde etiket soruya döner, üç saniye sonra eski hâline
export function eminMi(b, etiket, soru) { if (b.dataset.emin) return Date.now() - b.dataset.emin > 500; /* çift dokunuşun ikincisi soruyu okumuş sayılmaz */ const eski = etiket.textContent; b.dataset.emin = Date.now(); etiket.textContent = soru; setTimeout(() => { delete b.dataset.emin; etiket.textContent = eski; }, 3000); return false; }
const katki = (E, s, yer, no) => { const r = n => Y.rahat(E, { ...s, dekor: { [s.ev]: { secim: { ...Y.secim(s), [yer]: n } } } }), f = r(no) - r(0); return f >= .05 ? `+${f.toFixed(1).replace(".", ",")} rahatlık` : "yalnız süs"; };
export const esyalar = (E, s, yer) => DEKOR[E.yasam.evler[s.ev].kod][yer].map((x, no) => { const fiyat = Y.dekorFiyat(E, s, yer, no); return { no, ad: x.ad, alt: x.aciklama, etki: katki(E, s, yer, no), fiyat, secili: (Y.secim(s)[yer] ?? 0) === no, yeter: s.para >= fiyat, yap: () => Y.dekorKoy(E, s, yer, no) }; });
export const uykuYazi = (E, s) => `Uyu, sabah enerjin ${Math.round(Math.min(100, s.enerji + Y.uykuKazanci(E, s)))}`;

// ---- Ekran. uyudu: sabah olunca çağrılır
export function evimKur({ $, E, el, sahne, cal, yaz, ucur, al, isle, kaydet, gorunus, uyudu, cikti }) {
  let hal = null, yer = "yatak", bekci = 0; // hal: null, "gez", "uyku"
  const goster = v => { $("evim").hidden = !v; }, veri = uyu => ({ ev: E.yasam.evler[al().ev].kod, secim: Y.secim(al()), uyu, ruya: uyu ? al().ruya : "", kedi: !!al().kedi, panel: uyu ? 0 : $("evim").offsetHeight });
  async function gir(uyu) { hal = uyu ? "uyku" : "gez"; goster(!uyu); if (uyu) ruyaGor(E, al()); try { await (sahne.gorevAc ?? sahne.gorevHazirla)("ev"); } catch { if (uyu) return kalk(); cik(); return ucur("İnternet yok, evin açılamadı", "kotu", [$("oyun").clientWidth / 2, 240]); } if (!hal) return; sahne.gorevBasla("ev", veri(uyu), 0, gorunus(al())); if (!uyu) ciz(); if (uyu) { cal("uyku"); let kalan = al().ruya ? 7600 : 5200; const say = () => { if (hal !== "uyku") return; if (!sahne.isiniyor?.()) kalan -= 200; if (kalan > 0) bekci = setTimeout(say, 200); else kalk(); }; clearTimeout(bekci); bekci = setTimeout(say, 200); /* sahne perde arkasında hazırlanırken gece ilerlemez */ } }
  function kalk() { if (hal !== "uyku") return; hal = null; clearTimeout(bekci); uyudu(); }
  function cik() { hal = null; goster(false); cikti(); }
  const yap = f => { const o = f?.(); if (!o?.length) return; isle(o); kaydet(); sahne.gorevBasla("ev", veri(), 0, gorunus(al())); ciz(); };
  function ciz() {
    const s = al(), e = E.yasam.evler[s.ev], liste = !$("evListe").hidden; if (!e.yerler.includes(yer)) yer = "yatak"; $("evAd").textContent = liste ? "Evler" : e.ad; const r = Y.rahat(E, s); $("evRahat").setAttribute("aria-label", `Rahatlık 10 üzerinden ${Math.round(r)}`); $("evRahat").replaceChildren(el("span", "", "Rahatlık"), ...Array.from({ length: 10 }, (_, i) => el("i", i < Math.round(r) ? "dolu" : "")));
    $("evYerler").hidden = $("evEsya").hidden = liste; $("evGec").textContent = liste ? "Eşyalara dön" : "Ev değiştir";
    if (liste) $("evListe").replaceChildren(...evler(E, s).map(x => { const b = el("button", "urun " + x.hal), sp = el("span"); sp.append(el("h3", "", x.ad), el("p", "", x.alt)); const f = el("b", "fiyat", { burada: "Evin", tasin: "Taşın", kilitli: "Kapalı" }[x.hal] ?? `${yaz(x.fiyat)} Lopa`); b.append(sp, f); b.disabled = !x.yap; b.onclick = () => x.hal === "al" && !eminMi(b, f, `Emin misin?\n${yaz(x.fiyat)} Lopa`) ? cal("dokun") : yap(x.yap); return b; }));
    else { $("evYerler").replaceChildren(...e.yerler.map(y => { const b = el("button", y === yer ? "secili" : "", YER[y]); b.onclick = () => { yer = y; cal("dokun"); ciz(); }; return b; })); $("evEsya").replaceChildren(...esyalar(E, s, yer).map(x => { const b = el("button", x.secili ? "secili" : ""); b.append(el("h3", "", x.ad), el("p", "", x.alt), el("p", "etki", x.etki), el("b", "", x.secili ? "Kurulu" : x.fiyat ? `${yaz(x.fiyat)} Lopa` : "Koy")); b.disabled = !x.yeter; b.onclick = () => x.secili || yap(x.yap); return b; })); const k = $("evEsya"), b = k.querySelector(".secili"); if (b) k.scrollLeft = b.offsetLeft - (k.clientWidth - b.offsetWidth) / 2; }
    $("evUyu").textContent = uykuYazi(E, s); sahne.gorevPanel($("evim").offsetHeight);
  }
  $("evUyu").onclick = () => { $("evListe").hidden = true; gir(true); }; $("evCik").onclick = () => { $("evListe").hidden = true; cal("dokun"); cik(); }; $("evGec").onclick = () => { $("evListe").hidden = !$("evListe").hidden; cal("dokun"); ciz(); };
  return {
    acik: () => !!hal, uyuyor: () => hal === "uyku", gir: () => gir(false), uyu: () => gir(true), liste() { $("evListe").hidden = false; gir(false); }, atla: kalk,
    olay(ol) { for (const o of ol) { if (o.tur === "sabah") kalk(); else if (o.tur === "ses") cal(o.ad); else if (o.tur === "yazi") ucur(o.yazi, "iyi", [$("oyun").clientWidth / 2, 190]); else if (o.tur === "yer" && hal === "gez") { yer = o.ad; $("evListe").hidden = true; ciz(); } else if (o.tur === "gizli") return o; } return null; },
  };
}
