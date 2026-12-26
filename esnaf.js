// Esnaf sayfası: dükkâna girince sahibi konuşur, altında orada yapılabilecekler durur. Kural yasam.js'te, sözler hikaye.js'te
import * as Y from "./yasam.js"; import { evRafi } from "./mekan-ekran.js"; import { eminMi } from "./evim.js"; import * as SZ from "./siparis.js";
const hizmet = (E, i) => E.yasam.hizmet[E.subeler[i].kod];
export const esnafMi = (E, i, yer) => Object.hasOwn(hizmet(E, i), yer) || E.subeler[i].atmler.some(a => a.sahip === yer);
// Hasan ilk günden beri akıl veriyor, onunla hep tanışıksın
export function dostYazi(s, kim, yer = kim) { const n = Math.max(kim === "cayci" ? 2 : 0, s.dost[kim] ?? s.dost[yer] ?? 0); return n >= 8 ? "Can dostun" : n >= 5 ? "Dostun" : n >= 2 ? "Seni tanıyor" : "Yeni tanıştınız"; }
// Odasını ödediğin akşam Rıza yukarıdadır, otelci "odalar dolu" demez
const RIZA = ["Şşt, Rıza yukarıda uyuyor.", "Rıza'yı sabaha kadar uyandırmayacağım, söz verdim."];
export const rizaSozu = (s, kim, n = 0) => kim === "otel" && s.bayrak.includes("yardim_riza") && s.gorduGun.h_karar === s.gun ? RIZA[n % RIZA.length] : null;
const kazanc = (s, y) => { const yer = 100 - Math.round(s.enerji); return y.tur === "azik" ? `+${y.enerji} enerji, yanında götürürsün` : y.enerji >= yer ? `+${yer} enerji, tam doyarsın` : `+${y.enerji} enerji`; }; // sofrada yüzü geçen kısım boşa gider
// Sayfadaki satırlar: { tur, ad, alt, fiyat, yeter, yap() → olaylar }
export function satirlar(E, s, yer, gece = null) {
  const L = [], h = hizmet(E, s.sube)[yer] ?? [], k = Y.kiralar(E, s).find(x => x.sahip === yer);
  if (k) L.push({ tur: "kira", ad: `${k.ad} kirası`, alt: k.gecik ? `${k.gecik + 1} akşamdır ödenmedi${k.gecik >= 2 && k.i ? k.gecik > 2 ? ", ATM kapalı" : ", ATM kapanıyor" : ""}` : "Bu akşamın kirası", fiyat: k.borc, yeter: s.para >= k.borc, yap: () => Y.kiraOde(E, s, k.i) });
  for (const tur of ["azik", "sofra"]) if (h.includes(tur)) for (const y of Y.yemekler(E, s, tur)) {
    const dolu = tur === "azik" ? s.azik.length >= E.yasam.torba : s.enerji >= 99;
    L.push({ tur: "yemek", ad: y.ad, alt: dolu ? tur === "azik" ? "Torban dolu" : "Toksun" : kazanc(s, y), fiyat: y.fiyat, yeter: !dolu && s.para >= y.fiyat, yap: () => Y.yemekAl(E, s, y.ad) });
  }
  if (gece) L.push({ tur: "gorev", ad: gece.g.ad, alt: gece.olmaz ?? `${gece.kisi} için gece işi`, etiket: "Konuş", yeter: !gece.olmaz, yap: null, g: gece.g });
  if (h.includes("berber")) L.push({ tur: "berber", ad: "Koltuğa otur", alt: "Saç, bıyık, renk", fiyat: Y.berberFiyat(E, s), yeter: s.para >= Y.berberFiyat(E, s), yap: null });
  if (SZ.teklif(E, s)?.yer === yer) L.push({ tur: "soz", ad: "Söz ver", alt: SZ.kisaca(SZ.teklif(E, s)), etiket: "Tamam", yeter: true, yap: () => SZ.sozVer(E, s) });
  return L;
}

// ---- Ekran
export function esnafKur({ $, E, el, sahne, cal, yaz, al, isle, kaydet, kisi, laf, kim = k => k, gece = () => null, geceAc, soz = () => "", mekan, evGit }) {
  // Kirası gecikmiş esnaf önce onu söyler
  const karsila = ad => { const s = al(), k = Y.kiralar(E, s).find(x => x.sahip === ad); return k?.gecik ? soz(k.gecik >= 3 ? "kira_kapali" : k.gecik > 1 ? "kira_iki" : "kira_bir", s.gun) : rizaSozu(s, kim(ad)) ?? (t => t?.yer === ad ? SZ.istek(t) : null)(SZ.teklif(E, s)) ?? laf(kim(ad)); };
  const oku = (ad = yer) => ad === "ev" ? evRafi(E, al()) : satirlar(E, al(), ad, gece(ad)); // ev kapısı: emlakçının evleri
  let yer = null, dene = null, rizaNo = 0; // dene: berberde henüz ödenmemiş seçim
  const ALAN = { sac: "Saç", biyik: "Bıyık", renk: "Renk" }, fark = s => Object.keys(ALAN).filter(a => dene[a] !== s.berber[a]);
  // Satırın resmi odadaki modelin kendisi. Tek tek çekilir ki sayfa açılırken takılmasın
  const resimler = {}, sira = []; let ceker = false; const cek = () => { const x = sira.shift(); ceker = !!x; if (!x) return; const [im, k, q] = x, r = resimler[k] ||= mekan?.resim?.(q) ?? ""; if (r) im.src = r; setTimeout(cek, 24); };
  const resimli = x => { const k = `${x.tur}-${x.kod ?? (x.tur === "yemek" ? x.ad : "")}`, im = el("img", "resim"); im.alt = ""; if (resimler[k]) im.src = resimler[k]; else { sira.push([im, k, x]); if (!ceker) { ceker = true; setTimeout(cek, 24); } } return im; };
  function satirYap(x, i) {
    const b = el("button", "urun " + x.tur), sp = el("span"); sp.append(el("h3", "", x.ad), el("p", "", x.alt)); const f = el("b", "fiyat", x.etiket ?? `${yaz(Math.ceil(x.fiyat))} Lopa`); b.append(resimli(x), sp, f); b.disabled = !x.yeter;
    b.onclick = () => { if (x.tur === "ev" && x.hal === "al" && !eminMi(b, f, `Emin misin?\n${yaz(x.fiyat)} Lopa`)) { b.scrollIntoView?.({ block: "nearest" }); return cal("dokun"); } if (x.g || x.git) { $("esnaf").hidden = true; mekan?.tazele(); cal("dokun"); return x.g ? geceAc(x.g) : evGit(); } if (!x.yap) { dene = { ...al().berber }; cal("dokun"); return ciz(); } const [o] = x.yap(); if (!o) return; isle([o]); if (o.tur === "kira") $("esnafSoz").textContent = o.acildi ? soz("tekrar_acildi", al().gun) : ["Teşekkür ederim.", "Tamam, hepsi burada.", "Bereket versin.", "Sağ ol, borcun kalmadı."][al().gun % 4]; else if (o.tur === "ev") $("esnafSoz").textContent = "Hayırlı olsun, al anahtarı."; else if (o.tur === "soz_verildi") $("esnafSoz").textContent = "Anlaştık. Yarın görüşürüz."; else if (o.tur === "tasindi") $("esnafSoz").textContent = "Taşındın. Güle güle otur."; kaydet(); ciz(); mekan?.verdi(x.tur === "yemek" ? i : -1); }; return b;
  }
  function koltuk(s) { // berber: aynada kendini görürsün, beğenince ödersin
    const im = el("img", "ayna2"), n = fark(s).length, f = n * Y.berberFiyat(E, s), tamam = el("button", "ana", n ? `Böyle kes, ${yaz(f)} Lopa` : "Birini seç"), vaz = el("button", "sade", "Kalk"); im.alt = ""; if (!mekan?.acik()) im.src = sahne.portre("sen", { ...s.giyili, berber: dene }); // içeride koltukta kendin oturuyorsun
    tamam.disabled = !n || s.para < f; tamam.onclick = () => { for (const a of fark(s)) isle(Y.berberYap(E, s, a, dene[a])); dene = null; kaydet(); $("esnafSoz").textContent = "Sıhhatler olsun, çok yakıştı."; ciz(); }; vaz.onclick = () => { dene = null; cal("dokun"); ciz(); };
    const kaydi = [...$("koltuk").querySelectorAll(".secenek")].map(e => e.scrollLeft); $("koltuk").replaceChildren(im, ...Object.entries(ALAN).map(([a, ad]) => { const d = el("div", "secenek"); d.append(el("h3", "", ad), ...E.yasam.berber[a].map((x, i) => { const b = el("button", i === dene[a] ? "secili" : "", x); b.onclick = () => { dene[a] = i; cal("dokun"); ciz(); }; return b; })); return d; }), tamam, vaz); $("koltuk").querySelectorAll(".secenek").forEach((e, i) => e.scrollLeft = kaydi[i] ?? 0); /* seçince sıra başa dönmez */
  }
  function ciz() { const s = al(); $("esnafSatir").hidden = !!dene; $("koltuk").hidden = !dene; $("esnafDost").textContent = dostYazi(s, kim(yer), yer); if (dene) koltuk(s); else $("esnafSatir").replaceChildren(...oku().map(satirYap)); if (mekan?.acik()) { mekan.otur(!!dene); mekan.tazele(dene ? { ...Y.gorunus(s), berber: dene } : undefined); } }
  return { ac(ad) { yer = ad; dene = null; $("esnafAd").textContent = kisi(kim(ad)) ?? ad; if (!mekan?.acik()) $("esnafYuz").src = sahne.portre(kim(ad), {}); Y.ziyaret(E, al(), ad, kim(ad)); $("esnafSoz").textContent = karsila(ad); kaydet(); ciz(); $("esnaf").hidden = false; }, ciz, oku, dokun: i => { if (!dene) $("esnafSatir").children[i]?.click(); }, konus: () => $("esnafSoz").textContent = rizaSozu(al(), kim(yer), ++rizaNo) ?? laf(kim(yer), true), yer: () => yer };
}
