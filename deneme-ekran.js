// "Müşteri sensin" ekranı: davet kartı, dört cevap düğmesi, sonuç. Kural deneme-kural.js'te, çizim deneme.js'te
import * as D from "./deneme-kural.js";
const KIM = ["tolga", "selim", "ece", "nermin", "zeliha"], SONUC = d => d >= D.TUR ? "Hepsini bildin!" : `${D.TUR} seferin ${d} tanesini bildin`;
export function denemeEkranKur({ $, E, sahne, cal, ucur, gorunus, al, kaydet, goster, cikti }) {
  let hal = null, o = null, cizilen = "", secilen = null; // hal: "davet", "oyna", "sonuc"
  const perde = f => { $("gecis").classList.add("kapali"); setTimeout(() => { f(); setTimeout(() => $("gecis").classList.remove("kapali"), 60); }, 170); };
  const ad = () => E.subeler[al().sube].calisan, tuslar = () => [...$("denemeTus").children];
  function kart(baslik, yazi, ana, yan, seviye) {
    $("denemeYuz").src = sahne.portre(KIM[al().sube]); $("denemeBaslik").textContent = baslik; $("denemeYazi").textContent = yazi; $("denemeBasla").textContent = ana; $("denemeBasla").dataset.is = yan ? "basla" : "bitir"; $("denemeCik").textContent = yan ?? ""; $("denemeCik").hidden = !yan;
    $("denemePip").replaceChildren(...Array.from({ length: D.EN_COK }, (_, i) => { const x = document.createElement("i"); x.className = i < seviye ? "dolu" : ""; return x; })); $("denemePip").setAttribute("aria-label", `${ad()}: ${D.EN_COK} dersten ${seviye} tanesi tamam`); $("denemeKart").hidden = false;
  }
  const kapat = () => { hal = null; o = null; $("denemeKart").hidden = $("deneme").hidden = true; $("oyun").classList.remove("denemede"); };
  function ac() {
    const s = al(); if (hal || !D.uygun(E, s)) return false; hal = "davet"; sahne.gorevHazirla("deneme").catch(() => {}); const v = D.seviye(s);
    kart("Bu akşam müşteri sensin", `${ad()} gişede, sen kuyruktasın. Para doğru mu geldi, say. ${D.TUR} seferin ${D.GECER} tanesini bilirsen ${ad()} gündüz daha hızlı çalışır.`, "Kuyruğa gir", "Bu akşam olmaz", v); return true;
  }
  async function basla() {
    const s = al(); $("denemeKart").hidden = true; hal = "hazir"; goster(false); /* sahne gelene kadar harita dokunuş almasın */ try { await (sahne.gorevAc ?? sahne.gorevHazirla)("deneme"); } catch (e) { console.warn("deneme", e); kapat(); cikti(); return ucur?.("İnternet yok, kuyruk açılamadı", "kotu", [$("oyun").clientWidth / 2, 240]); } if (hal !== "hazir") return; D.basladi(s); kaydet(); /* sahne gelmezse akşamın hakkı yanmaz */ perde(() => sahneAc(s));
  }
  function sahneAc(s) {
    hal = "oyna"; o = D.kur(E, { tohum: s.tohum + s.gun * 31, sube: s.sube, seviye: D.seviye(s) }); cizilen = ""; secilen = null; goster(false); $("oyun").classList.add("denemede"); $("denemeAd").textContent = ad(); $("deneme").hidden = false; $("denemeSoz").style.cssText = "min-height:52px;display:grid;align-content:center"; /* sonuçta iki satır, panel zıplamasın */ sahne.gorevBasla("deneme", { o, sube: s.sube }, 0, gorunus(s)); sahne.gorevPanel($("deneme").offsetHeight); cal("gun");
  }
  $("denemeBasla").onclick = () => { cal("dokun"); if ($("denemeBasla").dataset.is === "basla") basla(); else { kapat(); cikti(); } };
  $("denemeCik").onclick = () => { cal("dokun"); D.basladi(al()); kaydet(); kapat(); cikti(); };
  $("denemeTus").onclick = e => { const b = e.target.closest?.("[data-c]"); if (b && hal === "oyna" && o.evre === "sor") { secilen = b.dataset.c; olay(sahne.gorevYap("deneme", "cevap", secilen)); } };
  function olay(ol) {
    for (const x of ol ?? []) { if (x.tur === "not") cal("banknot", x.j); else if (x.tur === "cevap") { cal(x.dogru ? "tam" : "eksik", x.no); if (x.durum === "sahte" && x.dogru) cal("parcalandi"); } else if (x.tur === "istek") secilen = null; else if (x.tur === "bitti") bitti(x.dogru); }
  }
  function bitti(dogru) {
    hal = "sonuc"; const s = al(), r = D.bitir(E, s, dogru); kaydet(); cal("oyun", { derece: r.altin ? 3 : r.ogrendi ? 2 : 0 }); $("deneme").hidden = true; sahne.gorevPanel(0);
    const kacan = D.kacanlar(o); kart(SONUC(dogru), (kacan.length ? kacan.join(" ") + " " : "") + (r.ogrendi ? `${ad()} hatalarını defterine yazdı. Artık gündüz daha hızlı çalışıyor.` : `En az ${D.GECER} tanesini bilmen lazımdı. ${D.ARA} gün sonra yine dene.`) + (r.altin ? " Kasadan sana 1 altın çıktı." : ""), "Haritaya dön", null, r.seviye);
  }
  return {
    ac, olay, acik: () => !!hal, sahnede: () => hal === "oyna" || hal === "sonuc", kural: () => o,
    kare() {
      if (hal !== "oyna") return; $("denemeSure").firstElementChild.style.transform = `scaleX(${o.evre === "sor" ? Math.max(0, 1 - o.t / D.bakSn(o)) : o.evre === "sonuc" ? 0 : 1})`; $("denemeSure").classList.toggle("az", o.evre === "sor" && o.t > D.bakSn(o) * .6);
      const im = o.no + o.evre + o.dogru; if (im === cizilen) return; cizilen = im; const son = o.evre === "sonuc", x = o.turlar[o.no];
      $("denemeNokta").replaceChildren(...o.turlar.map((_, i) => { const e = document.createElement("i"); e.className = i < o.no || i === o.no && son ? o.gecmis[i] ? "dogru" : "yanlis" : i === o.no ? "simdi" : ""; return e; }));
      $("denemeSoz").textContent = o.evre === "sor" ? "Parayı say, sahteye de bak." : o.evre === "ver" ? "Para geliyor." : son ? "" : o.soz ? `"${o.soz}"` : ""; if (son) $("denemeSoz").append(...[["b", `${o.cevap.dogru ? "" : o.cevap.c ? "Olmadı. " : "Süre bitti. "}${D.dogrusu(o, o.no)}`], ["span", `"${o.soz}"`]].map(([k, y]) => Object.assign(document.createElement(k), { textContent: y })));
      for (const b of tuslar()) { b.disabled = o.evre !== "sor"; b.classList.toggle("dogru", son && b.dataset.c === x.durum); b.classList.toggle("yanlis", son && b.dataset.c === secilen && secilen !== x.durum); }
    },
  };
}
