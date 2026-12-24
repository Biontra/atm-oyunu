// Deneme linkinin görünen kısmı: açılışta tek satır bilgi, akşam sayfasında üç soruluk görüş kâğıdı. Yalnız deneme linkinde yüklenir
import { grupBul, olcumKur, postala, ANAHTAR } from "./olcum.js";
const EGLENCE = ["Para saymak", "Sahte yakalamak", "Mahalle", "Mini oyunlar", "Hikâye", "İcat yapmak"], NEDEN = ["Sıkıldım", "Zor geldi", "Anlamadım", "Vaktim bitti", "Hata çıktı", "Bırakmadım"], HAFTA = [["evet", "Evet"], ["belki", "Belki"], ["hayir", "Hayır"]];
export function kur({ $, soru, durum, eski, cal }) {
  let depo = null; try { depo = localStorage; } catch { /* gizli sekme */ } const bos = { getItem: () => null, setItem() {} }, grup = grupBul(soru, depo ?? bos); if (!grup) return null;
  const o = olcumKur({ grup, dar: innerWidth < 600, gonder: postala, durum }); if (eski) o.eskiKayit(eski);
  const el = (ad, sinif = "", yazi = "") => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi) e.textContent = yazi; return e; };
  const bilgi = el("p", "denemeBilgi", "Deneme linki: ne kadar oynadığın ve nerede bıraktığın isimsiz sayılır. "), hayir = el("button", "", "Sayma"); hayir.onclick = () => { o.kapat(); (depo ?? bos).setItem(ANAHTAR, "kapali"); bilgi.textContent = "Tamam, hiçbir şey sayılmıyor."; gorusBtn.remove(); }; bilgi.append(hayir); $("basla").parentElement.append(bilgi);
  const gorusBtn = el("button", "gorusBtn", "Bırakıyor musun? 3 kısa soru"), sayfa = el("section", "masaustu gorusSayfa"); gorusBtn.type = "button"; sayfa.hidden = true; $("yollar").before(gorusBtn); $("aksam").after(sayfa); gorusBtn.onclick = () => { cal("dokun"); ciz(); sayfa.hidden = false; };
  function ciz() {
    const kg = el("div", "kagit"), c = { eglence: "", birakma: "", hafta: "" }, yaz = {}; kg.append(el("h2", "", "Oyunu nasıl buldun?")); const yolla = el("button", "ana", "Gönder"); yolla.disabled = true; const bak = () => yolla.disabled = !(c.eglence && c.birakma && c.hafta);
    const satir = (baslik, ad, liste, ipucu) => { kg.append(el("h3", "", baslik)); const g = el("div", "secenek"); for (const x of liste) { const [deger, yazi] = Array.isArray(x) ? x : [x, x], b = el("button", "", yazi); b.type = "button"; b.setAttribute("aria-pressed", "false"); b.onclick = () => { c[ad] = deger; for (const y of g.children) y.setAttribute("aria-pressed", String(y === b)); cal("dokun"); bak(); }; g.append(b); } kg.append(g); if (ipucu) { const i = yaz[ad] = el("input"); i.maxLength = 120; i.placeholder = ipucu; i.setAttribute("aria-label", ipucu); kg.append(i); } };
    satir("En eğlenceli yer neresiydi?", "eglence", EGLENCE, "İstersen bir cümle ekle"); satir("Neden bırakıyorsun?", "birakma", NEDEN, "Nerede sıkıldın, ne anlaşılmadı?"); satir("Bir hafta oynar mıydın?", "hafta", HAFTA); kg.append(el("p", "not", "Adını yazma, cevaplar isimsiz.")); const kapat = el("button", "ana sade2", "Vazgeç"); kapat.onclick = () => { sayfa.hidden = true; };
    yolla.onclick = () => { const ek = ad => yaz[ad].value.trim() ? `${c[ad]}: ${yaz[ad].value.trim()}` : c[ad]; o.gorus({ eglence: ek("eglence"), birakma: ek("birakma"), hafta: c.hafta }); o.yolla(); cal("bahsis"); gorusBtn.remove(); sayfa.replaceChildren(Object.assign(el("div", "kagit"), {})); sayfa.firstChild.append(el("h2", "", "Teşekkürler!"), el("p", "", "Cevabın gönderildi. İstersen oynamaya devam et."), (() => { const b = el("button", "ana", "Devam et"); b.onclick = () => { sayfa.hidden = true; }; return b; })()); };
    kg.append(yolla, kapat); sayfa.replaceChildren(kg);
  }
  return o;
}
