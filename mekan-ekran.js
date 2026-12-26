// Dükkâna girip çıkmak: içerisi üstte üç boyutlu durur, yerin sayfası altta açılır. Çizim mekan.js'te, sayfaların içi sahiplerinde
import { evler } from "./evim.js";
// Kapının anahtarı → açılan sayfa. Burada olmayan kapı esnaftır
export const SAYFA = { dukkan: "dukkan", dolap: "dolap", salon: "salon", banka: "karne", ev: "esnaf" };
// Emlakçının tezgâhındaki evler: ilk ev ATM'nin içi, o satılmaz
export const evRafi = (E, s) => { const L = evler(E, s); return [...L.filter(x => x.i).map(x => ({ ...x, tur: "ev", kod: E.yasam.evler[x.i].kod, yeter: !!x.yap, etiket: { burada: "Evin", tasin: "Taşın", kilitli: "Kapalı" }[x.hal] })),
  { tur: "ev", kod: E.yasam.evler[s.ev].kod, ad: "Evine git", alt: `${E.yasam.evler[s.ev].ad}. Uyuyunca +${L[s.ev].simdi} enerji.`, etiket: "Git", yeter: true, git: true }]; };
// Bu bölgede oturmuyorsan evin kapısını emlakçı açar
export const evindeMi = (E, s) => s.ev > 0 && E.yasam.evler[s.ev].bolge === s.sube;

// is: { yer, kim, sayfa, satirlar(), dokun(i), ac(), once(devam), konus() }. sure: geçişlerin süresi, ms
export function mekanEkranKur({ $, sahne, cal, al, bolge, gorunus, konusuyor, sozBoy = () => 0, cikti, harita, sure = { gecis: 170, cik: 420, temizle: 700, bekci: 3200 } }) {
  let hal = null, no = 0, sonBoy = 0; const bekle = ms => new Promise(r => setTimeout(r, ms)), yap = (f, ...x) => sahne.gorevYap("mekan", f, ...x);
  const boy = () => sonBoy = konusuyor() ? sozBoy() : hal?.acildi && !$(hal.sayfa).hidden ? $(hal.sayfa).offsetHeight : 0, veri = () => ({ bolge: bolge(), yer: hal.yer === "ev" ? "emlakci" : hal.yer, kim: hal.kim, tabela: hal.tabela?.(), boyut: hal.boyut?.() ?? 0, misafir: hal.misafir?.() ?? null, satirlar: hal.satirlar(), panel: boy() });
  const kapat = () => { hal = null; no++; $("oyun").classList.remove("mekanda"); }, ac = () => { if (!hal || hal.acildi) return; hal.acildi = true; hal.ac(); sahne.gorevPanel(boy()); };
  async function gir(is) {
    kapat(); const n = no; hal = { ...is, acildi: false }; harita(false); $("gecis").classList.add("kapali");
    try { await Promise.all([(sahne.gorevAc ?? sahne.gorevHazirla)("mekan"), bekle(sure.gecis)]); if (n !== no) return; $("oyun").classList.add("mekanda"); sahne.gorevBasla("mekan", veri(), 0, gorunus(al())); }
    catch (e) { if (n !== no) return; console.warn("mekan", e?.message); kapat(); harita(true); if (is.once) is.once(is.ac); else is.ac(); return; }
    finally { $("gecis").classList.remove("kapali"); } if (hal.once) setTimeout(() => n === no && geldi(), sure.bekci ?? 0); else ac();
  }
  // Kapıdaki hikâye: adam yerine varınca başlar, bitince sayfa açılır
  const geldi = () => { const f = hal?.once, n = no; if (f) { hal.once = null; f(() => { if (n === no) ac(); }); } };
  // Adam kapıya yürür, ekran kararır, haritaya dönülür
  function cik() { if (!hal || hal.cikiyor) return; hal.cikiyor = true; $(hal.sayfa).hidden = true; sahne.gorevPanel(0); yap("cikis"); const n = no; setTimeout(() => { if (n !== no) return; kapat(); cikti(); temizle(); }, sure.cik); }
  const temizle = () => { const n = no; setTimeout(() => { if (n === no) yap("birak"); }, sure.temizle); };
  return {
    acik: () => !!hal, gir, cik,
    // Başka bir sahneye geçilirken: haritaya dönmeden kapanır
    birak() { if (hal) { kapat(); temizle(); } },
    // Satır değişti: etiketler ve kıyafet yenilenir. giyili: berberde henüz ödenmemiş saç
    tazele(giyili) { if (!hal) return; yap("tazele", veri(), giyili ?? gorunus(al())); sahne.gorevPanel(boy()); },
    // Kredi kararı: patron damgayı vurur, karşısındaki sevinir ya da boynunu büker
    tepki(c) { if (hal) yap("tepki", c); },
    // Dükkân: seçilen ürün öne çıkar, alınan adamın eline uçar; yeri: odadaki birinin ekrandaki yeri. resim: yalnız odada modeli olanın resmi, x aletin kodu ya da satır
    sec(kod) { if (hal) yap("sec", kod); }, aldi(i) { if (hal) { yap("al", i); yap("soyle", 1.5); } }, yeri: ne => hal ? yap("alanlar")?.[ne] ?? null : null, resim(x) { const g = hal && yap("model", typeof x === "string" ? { tur: "alet", kod: x } : x); return g ? sahne.cek(g) : ""; },
    verdi(i) { if (hal) { yap("ver", i); yap("soyle", 1.3); } }, otur(v) { if (hal) yap("otur", v); },
    olay(ol) { for (const o of ol) { if (!hal) return null; if (o.tur === "ses") cal(o.ad, 0); else if (o.tur === "geldi") geldi(); else if (konusuyor() || hal.cikiyor || !hal.acildi) continue; else if (o.tur === "satir") { const x = hal.satirlar()[o.i]; if (x?.yeter || x?.sec) hal.dokun(o.i); /* sec: dokunmak almaz, seçer */ else cal("bos"); } else if (o.tur === "konus") { cal("dokun"); hal.konus?.(); yap("soyle", 1.8); } else if (o.tur === "cik") { cal("dokun"); cik(); } } return null; },
    kare() { if (!hal) return; const once = sonBoy; if (boy() !== once) sahne.gorevPanel(sonBoy); if (konusuyor()) yap("soyle", .3); else if (hal.acildi && !hal.cikiyor && $(hal.sayfa).hidden) cik(); },
  };
}
