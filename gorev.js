// Gece görevi ekranı: ne yapılacağını söyler, oyunu açar, sonucu gösterir. Kural anlati.js'te, oyunlar kacis, saklan, eslestir, daire dosyalarında
import { DEKOR } from "./ev-kural.js";
export const TUR = {
  kacis: { nasil: "Sola, ortaya, sağa dokun, oraya geç. Olduğun yere dokunursan zıplarsın.", birim: "" },
  saklan: { nasil: "Basılı tutunca yürürsün. Işık gelirken parmağını çek, bir şeyin arkasında bekle.", birim: "" },
  eslestir: { nasil: "Yan yana duran aynı parçalara dokun. Tabeladakileri topla, hamlen sayılı.", birim: "" },
  daire: { nasil: "Tarife uyan pencereyi bul, o dairenin kapısına dokun. İçeride eşyalara dokunup ara.", birim: "" },
};
// Üst şerit: solda sayı ve birim, sağda yazı, altında çubuk (oran). d: oyunun durum() cevabı
export function serit(ad, d) {
  const kosu = d.metre !== undefined, sayi = kosu && d.hedef ? `${d.puan} / ${d.hedef}` : d.yol !== undefined ? `%${d.puan}` : String(d.puan);
  const sag = kosu ? `${d.can === null ? "" : `${d.can} can, `}${d.metre} m kaldı` : d.kalan === null ? ad : `${ad}, ${Math.ceil(d.kalan)} sn`;
  return { ad, puan: d.puan, birim: d.birim, hedef: d.hedef, kalan: d.kalan, toplam: d.toplam, sayi, sag, oran: kosu ? 1 - d.metre / d.toplam : d.yol ?? (d.kalan === null ? null : d.kalan / d.toplam) };
}
// Neden olmadı: oyun kendi söylemezse buradan yazılır
export const nedenOldu = (oyun, d, o) => o.neden || d?.neden || { saklan: "Seni gördüler.", eslestir: "Hamlen bitti.", daire: d && d.puan <= 0 ? "Hakkın bitti." : "Süre doldu." }[oyun] || "";
// Kazanınca kartta yazan ödül satırı
export const odulYazi = (o, yaz) => [o.para ? `${yaz(o.para)} Lopa` : "", o.altin ? `${o.altin} altın` : "", o.esya ?? ""].filter(Boolean).join(", ") || "bir teşekkür";
export function gorevKur({ $, E, H, sahne, cal, yaz, ucur, al, isle, kaydet, gorunus, konus, cikti }) {
  let g = null, hal = null, deneme = 0, ucret = false; // hal: "kart" (oyun durur), "oyna"
  const seviye = () => Math.max(0, (g.seviye ?? 0) - deneme), kart = (baslik, yazi, basla, cik) => { $("gorevBaslik").textContent = baslik; $("gorevNasil").textContent = yazi; $("gorevBasla").textContent = basla ?? ""; $("gorevBasla").hidden = !basla; $("gorevCik").textContent = cik; $("gorevKart").hidden = false; };
  async function ac(x) { g = x; deneme = 0; ucret = false; hal = "kart"; try { await (sahne.gorevAc ?? sahne.gorevHazirla)(g.oyun); } catch { kapat(); return ucur("İnternet yok, bu iş açılamadı", "kotu", [$("oyun").clientWidth / 2, 240]); } sahne.gorevBasla(g.oyun, { ...g.veri, bolge: g.bolge }, seviye(), gorunus(al())); sahne.gorevDondur(true); kart(g.ad, `${g.nasil ?? TUR[g.oyun].nasil}${g.veri?.sakin ? " Ev sahibi uyuyor, acele edersen uyanır." : ""} Ödül: ${odulYazi(g.odul, yaz)}.`, `Başla (-${E.yasam.enerji.gece}\u00a0enerji)`, "Vazgeç"); }
  function kapat() { hal = g = null; $("gorevKart").hidden = true; cikti(); }
  $("gorevBasla").onclick = () => { if (!ucret) { const o = H.gorevBasla(E, al(), g); if (!o.length) return; ucret = true; isle(o); kaydet(); } else sahne.gorevBasla(g.oyun, { ...g.veri, bolge: g.bolge }, seviye(), gorunus(al())); $("gorevKart").hidden = true; hal = "oyna"; sahne.gorevDondur(false); cal("gun"); };
  $("gorevCik").onclick = () => { cal("dokun"); const x = g, kazandi = al().gorevler.includes(x.kod), L = ucret ? kazandi ? x.kazandi : x.kaybetti : null; kapat(); if (L?.length) konus(L); };
  function bitti(o) { hal = "kart"; const neden = o.kazandi ? "" : nedenOldu(g.oyun, sahne.gorevDurum(), o); const [r] = H.gorevBitti(E, al(), g, o.kazandi, o.derece ?? 0); al().geceYarim = false; kaydet(); cal("oyun", { derece: o.kazandi ? 2 + (o.derece > 2) : 0 }); setTimeout(() => { sahne.gorevDondur(true); if (o.kazandi) kart(["Tamam!", "Tamam!", "Tertemiz iş!", "Kimse böyle yapamadı!"][o.derece ?? 1], `Kazandın: ${odulYazi({ para: r.para, altin: r.altin, esya: r.dekor && `evine ${DEKOR[E.yasam.evler[al().ev].kod][r.dekor.yer][r.dekor.no].ad.toLocaleLowerCase("tr")}` }, yaz)}.`, null, "Haritaya dön"); else { deneme++; kart("Olmadı", [neden, "Bu gece bir daha dene, biraz kolaylaşır."].filter(Boolean).join(" "), "Bir daha", "Bu gece bırak"); } }, 900); }
  return { ac, acik: () => !!hal, durum() { const d = hal && sahne.gorevDurum(); return d ? serit(g.ad, d) : null; },
    olay(ol) { let gizli = null; for (const o of ol) { if (o.tur === "ses") cal(o.ad, o.x); else if (o.tur === "yazi") ucur(o.yazi, o.iyi ? "iyi kucuk" : "kotu kucuk", [o.x ?? $("oyun").clientWidth / 2, o.y ?? 200]); else if (o.tur === "bitti" && hal === "oyna") bitti(o); else if (o.tur === "gizli") gizli = o; } return gizli; } };
}
