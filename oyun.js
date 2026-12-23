// Kuralları (kurallar.js), sahneyi (sahne.js) ve düğmeleri birbirine bağlar.
import * as K from "./kurallar.js";
import { sahneKur } from "./sahne.js";
import { sesAc, sesDurumu, cal } from "./ses.js";
const $ = i => document.getElementById(i), KAYIT = "atm-oyunu", SES = "atm-oyunu-ses";
const yaz = x => Math.floor(x + 1e-6).toLocaleString("tr-TR"), sn = x => x.toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " sn";
const E = await (await fetch("ekonomi.json")).json();
await Promise.all(["600 40px", "800 40px"].map(f => document.fonts.load(`${f} 'Barlow Condensed'`, "0İş"))).catch(() => {});

const depo = { al: k => { try { return localStorage.getItem(k); } catch { return null; } }, koy: (k, v) => { try { localStorage.setItem(k, v); } catch { /* gizli pencerede kayıt olmayabilir */ } } };
const yeni = () => K.yeniOyun(E, (Math.random() * 2 ** 31) | 0);
let { s, cevrimdisi } = K.ac(E, depo.al(KAYIT), Date.now()); const kayitVar = !!s; s ??= yeni();
let calisiyor = false; const kaydet = () => depo.koy(KAYIT, K.paketle(s, Date.now()));

const sahne = sahneKur($("sahne"), E, banknot), kenar = () => sahne.kenar(document.querySelector("header").offsetHeight, document.querySelector("footer").offsetHeight); kenar(); addEventListener("resize", kenar);
function banknot(i, kart) { if (calisiyor && $("panel").hidden) isle(kart ? K.ayir(E, s, i) : K.banknotEkle(E, s, i)); }


function ucur(yazi, sinif, yer, kay = 0) { const [x, y] = sahne.yer(yer), e = document.createElement("span"); e.textContent = yazi; e.className = sinif; e.style.cssText = `left:${Math.max(60, Math.min($("oyun").clientWidth - 60, x))}px;top:${y + kay}px`; $("ucanlar").append(e); setTimeout(() => e.remove(), 1150); }

function isle(olaylar) {
  for (const o of olaylar) {
    sahne.olay(o); if (o.tur === "ikmal") s.kasetOgrendi = true;
    if (o.tur === "banknot") cal("banknot", s.el.length); else if (o.tur === "islem") {
      cal(o.sonuc, s.seri); if (o.bahsis) cal("bahsis"); if (o.sonuc === "tam") { if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(18); ucur(o.yakalanan ? (o.yakalanan > 1 ? "İki sahteyi de yakaladın!" : "Sahteyi yakaladın!") : o.yatir ? "Hepsi gerçek!" : s.seri > 1 ? `Tam! ${s.seri} seri` : "Tam!", "iyi", "adam"); if (o.tutar && s.bolum === 2) s.dovizOgrendi = true; ucur(`+${yaz(o.prim)}`, "kucuk", "adam", 44); if (o.bahsis) setTimeout(() => ucur(`Bahşiş +${o.bahsis}`, "buyuk", "adam", -40), 450); }
      else if (o.sonuc === "fazla") ucur(`Fazla verdin -${o.kesinti}`, "kotu", "adam"); else ucur({ eksik: "Eksik verdin!", sahte: `Sahte para aldın -${o.kesinti}`, haksiz: "O para gerçekti!" }[o.sonuc], "kotu", "adam");
    } else if (o.tur === "kacti") { cal("eksik"); ucur("Müşteri kaçtı", "kotu", "adam"); } else if (o.tur === "stajyer_bitti") { cal("stajyer"); ucur(`+${yaz(o.prim)}`, "kucuk", "stajyer"); }
    else if (o.tur === "maas_basladi") { cal(o.tur); ucur("MAAŞ GÜNÜ!", "buyuk", "pencere"); ucur("Primler 1,5 kat", "kucuk", "pencere", 40); } else if (o.tur === "kur") { cal("kur"); ucur("Kur değişti", "kucuk", "pencere"); }
    else if (o.tur === "yukseltme") { cal("yukseltme"); panelCiz(); } else if (o.tur === "hedef") { cal("hedef"); kaydet(); setTimeout(hedefPerdesi, 1600); } else cal(o.tur);
  }
}

// Yükseltmeler
const BILGI = {
  paten: ["Paten", (a, b) => `Yuvaya gidip gelme ${sn(a)}, sonra ${sn(b)}`], kaset: ["Büyük kaset", (a, b) => `Her banknottan ${a} adet, sonra ${b}`],
  tabela: ["Işıklı tabela", (a, b) => `${sn(a)} arayla müşteri, sonra ${sn(b)}`], limit: ["Çekim limiti", (a, b) => `En çok ${yaz(a)} Lopa istenir, sonra ${yaz(b)}`],
  cevirici: ["Kur çevirici", () => "Dövizin kaç Lopa ettiğini ekranda gösterir"],
  stajyer: ["Stajyer", (a, b) => s.seviye.stajyer ? `${sn(a)}'de bir müşteri, sonra ${sn(b)}` : `Kuyruğun sonuna bakar, primin yarısını getirir`],
};
const satirlar = Object.entries(BILGI).map(([k, [ad]]) => { const li = document.createElement("li"); li.innerHTML = `<h3>${ad}<small></small></h3><p></p><button></button>`; $("liste").append(li); const b = li.querySelector("button"); b.onclick = () => isle(K.yukseltmeAl(E, s, k)); return { k, ad, li, sv: li.querySelector("small"), p: li.querySelector("p"), b }; });
const acik = k => (E.yukseltmeler[k].bolum ?? 1) <= s.bolum, alinabilir = k => acik(k) && s.seviye[k] < E.yukseltmeler[k].en_fazla && s.para >= K.fiyat(E, s, k);
function panelCiz() {
  for (const { k, ad, li, sv, p, b } of satirlar) { li.hidden = !acik(k); const n = s.seviye[k], son = n >= E.yukseltmeler[k].en_fazla, a = K.deger(E, s, k); sv.textContent = `${n}/${E.yukseltmeler[k].en_fazla}`; p.textContent = son ? "En üst seviye" : BILGI[k][1](a, K.deger(E, s, k, n + 1)); b.textContent = son ? "Bitti" : yaz(K.fiyat(E, s, k)); b.disabled = !alinabilir(k); b.setAttribute("aria-label", son ? `${ad} en üst seviyede` : `${ad} al, ${K.fiyat(E, s, k)} Lopa`); }
}
$("yukselt").onclick = () => { $("panel").hidden = false; panelCiz(); }; $("kapat").onclick = () => { $("panel").hidden = true; };
$("ver").onclick = () => isle(K.ver(E, s)); $("geri").onclick = () => isle(K.geriAl(E, s)); $("doldur").onclick = () => isle(K.kasetDoldur(E, s)); $("doldur").textContent = `Doldurt\n${E.ikmal_ucreti} Lopa`;
addEventListener("keydown", e => { if (!calisiyor || e.repeat || e.metaKey || e.ctrlKey) return; if (/^[1-5]$/.test(e.key)) banknot(+e.key - 1); else if (e.key === "Backspace") isle(K.geriAl(E, s)); else if (e.key === "Enter" && e.target.tagName !== "BUTTON") isle(K.ver(E, s)); else if (e.key === "Escape") $("panel").hidden = true; });

// Öğretici: her ipucu, işi yapılınca kaybolur
const i = d => E.banknotlar.indexOf(d);
function ipucu() {
  const m = s.kuyruk[0], el = K.eldeki(E, s); if (!$("panel").hidden || s.asama === "gidis") return [];
  if (m?.ogretici && m.tur === "yatir") { const z = m.deste.findIndex(x => x.sahte !== undefined && !x.ayrildi), h = m.deste.findIndex(x => x.sahte === undefined && x.ayrildi);
    return h >= 0 ? ["Bu gerçek para. Bir daha dokun, geri al", { kart: h }] : z >= 0 ? ["Bu müşteri para yatırıyor. Rengi yanlış olana dokun", { kart: z }] : ["Sahteyi ayırdın. AL'a bas", "ver"]; }
  if (m?.doviz !== undefined && !s.dovizOgrendi) { const p = E.doviz.paralar[m.doviz].ad, k = s.kur[m.doviz], t = K.istenen(E, s, m); return el === t ? ["Tamam oldu. VER'e bas", "ver"] : el > t ? ["Fazla oldu. Geri al", "geri"] : [`Turist ${m.miktar} ${p} bozduruyor. ${m.miktar} x ${k} = ${t} Lopa ver`]; }
  if (m?.ogretici) { const kalan = m.tutar - el; if (kalan === 0) return ["Tamam oldu. VER'e bas", "ver"]; if (kalan < 0) return ["Fazla oldu. Geri al", "geri"];
    const b = E.banknotlar.findIndex((x, j) => x <= kalan && s.kasa[j] > 0); return [m.no === 0 ? `Müşteri ${m.tutar} istiyor. ${E.banknotlar[b]}'lik desteye dokun` : `Şimdi ${m.tutar}. Banknotları birleştir`, b]; }
  if (s.ikmal) return []; const bos = s.kasa.findIndex(x => x === 0);
  if (bos >= 0 && !s.kasetOgrendi) return [`${E.banknotlar[bos]}'${{ 200: "lük", 100: "lük", 50: "lik", 20: "lik", 10: "luk" }[E.banknotlar[bos]]} bitti. Başkasıyla tamamla ya da doldurt`, "doldur"];
  if (!Object.values(s.seviye).some(Boolean) && alinabilir("paten")) return ["İlk paran birikti. Paten al, hızlan", "yukselt"];
  if (!s.seviye.stajyer && alinabilir("stajyer")) return ["Stajyer tutacak paran var", "yukselt"];
  return [];
}
function ipucuCiz() {
  const [yazi, hedef] = calisiyor ? ipucu() : []; $("ipucu").hidden = !yazi; $("ok").hidden = hedef === undefined; if (!yazi) return; if ($("ipucu").textContent !== yazi) $("ipucu").textContent = yazi; if (hedef === undefined) return;
  let x, y; if (typeof hedef === "number") [x, y] = sahne.kasetYeri(hedef), y -= 12; else if (hedef.kart !== undefined) { const q = sahne.kartYeri(hedef.kart); if (!q) { $("ok").hidden = true; return; } [x, y] = q; } else { const a = $(hedef).getBoundingClientRect(), k = $("oyun").getBoundingClientRect(); if (!a.width) { $("ok").hidden = true; return; } x = a.left + a.width / 2 - k.left; y = a.top - k.top - 4; } $("ok").style.left = x + "px"; $("ok").style.top = y + "px";
}

// Perde: açılış, devam ve hedef
function hedefPerdesi() { calisiyor = false; $("panel").hidden = true; $("perde").hidden = false; const son = s.bolum === 2; $("perde").querySelector("h1").textContent = son ? "Müdür oldun!" : "Tayinin çıktı!"; const dk = Math.floor(s.sure / 60);
  $("perdeYazi").textContent = son ? `İki ATM'yi ${dk} dakika ${Math.floor(s.sure % 60)} saniyede bitirdin.\n${s.islem} işlem, en uzun seri ${s.enUzunSeri}.` : `${dk} dakika, ${s.islem} işlem, en uzun seri ${s.enUzunSeri}.\nTayin bedeli ${yaz(E.ilk_hedef)} Lopa.\nYükseltmelerin seninle geliyor.`; $("basla").textContent = son ? "Oynamaya devam et" : "Havalimanına geç"; $("sifirla").textContent = "Baştan başla, süreni kır"; $("sifirla").hidden = false; }
if (kayitVar && s.sure > 1) { $("perdeYazi").textContent = cevrimdisi >= 1 ? `Sen yokken stajyer ${yaz(cevrimdisi)} Lopa kazandı.` : "Vardiyan kaldığı yerde duruyor."; $("basla").textContent = "Devam et"; $("sifirla").hidden = false; }
if (s.hedefte && s.bolum === 1) hedefPerdesi();
$("basla").onclick = () => { sesAc(); if (s.hedefte && s.bolum === 1) { isle(K.bolumeGec(E, s)); kaydet(); } calisiyor = true; $("perde").hidden = true; }; let eminMi = 0;
$("sifirla").onclick = () => { if (Date.now() - eminMi > 3000) { eminMi = Date.now(); const eskiYazi = $("sifirla").textContent; $("sifirla").textContent = "Her şey silinir, bir daha bas"; setTimeout(() => $("sifirla").textContent = eskiYazi, 3000); return; } s = yeni(); kaydet(); location.reload(); };
let sesAcik = depo.al(SES) !== "0"; const sesCiz = () => { $("ses").setAttribute("aria-pressed", sesAcik); $("ses").setAttribute("aria-label", sesAcik ? "Sesi kapat" : "Sesi aç"); sesDurumu(sesAcik); }; $("ses").onclick = () => { sesAcik = !sesAcik; depo.koy(SES, sesAcik ? "1" : "0"); sesCiz(); }; sesCiz();

function arayuz() {
  $("para").textContent = yaz(s.para); const maas = s.maas > 0, pay = maas ? s.maas / E.maas_gunu.sure_sn : s.hedefte ? 1 : Math.min(1, s.para / K.hedef(E, s)); document.querySelector(".hedef").classList.toggle("maas", maas);
  $("hedefYazi").textContent = maas ? `Maaş günü! ${Math.ceil(s.maas)} sn` : s.bolum === 2 ? (s.hedefte ? "Müdür sensin" : `Müdürlük ${yaz(K.hedef(E, s))}`) : `Havalimanı tayini ${yaz(E.ilk_hedef)}`; $("hedefCubuk").style.width = pay * 100 + "%";
  const yatir = s.kuyruk[0]?.tur === "yatir", el = s.asama === "gidis" ? 0 : yatir ? K.kabulEdilen(E, s.kuyruk[0]) : K.eldeki(E, s); $("toplam").textContent = yaz(el); $("verYazi").textContent = yatir ? "AL" : "VER"; $("ver").classList.toggle("al", yatir); $("ver").disabled = s.asama !== "hazir" || !el && !yatir || !!s.ikmal; $("ver").classList.toggle("tam", !$("ver").disabled && !!s.kuyruk[0]?.ogretici && el === s.kuyruk[0].tutar); $("geri").disabled = !el || yatir;
  const n = satirlar.filter(x => alinabilir(x.k)).length; $("rozet").hidden = !n; $("rozet").textContent = n; $("doldur").hidden = !calisiyor || !s.kasa.some(x => x === 0) || !!s.ikmal || s.asama === "gidis" || !$("panel").hidden; if (!$("panel").hidden) panelCiz(); ipucuCiz(); if (!$("doldur").hidden) { const [x, y] = sahne.yer("sol"); $("doldur").style.cssText = `left:${Math.max(56, x)}px;top:${y}px`; } $("ipucu").style.top = sahne.ekranAlti() + "px";
}
let son = performance.now(), sayac = 0;
function kare(simdi) {
  requestAnimationFrame(kare); const dt = Math.min(.1, (simdi - son) / 1000); son = simdi;
  if (calisiyor) { for (let k = dt; k > 1e-6; k -= .05) isle(K.ilerle(E, s, Math.min(k, .05))); if ((sayac += dt) > 5) { sayac = 0; kaydet(); } }
  sahne.guncelle(s, dt, K); arayuz();
}
let gizlendi = 0; document.addEventListener("visibilitychange", () => { if (document.hidden) { gizlendi = Date.now(); if (calisiyor || kayitVar) kaydet(); } else if (gizlendi && calisiyor && Date.now() - gizlendi > 60e3) { const y = K.ac(E, depo.al(KAYIT), Date.now()); if (y.s) { s = y.s; if (y.cevrimdisi >= 1) ucur(`Stajyer +${yaz(y.cevrimdisi)}`, "buyuk", "adam"); } } });
addEventListener("pagehide", () => { if (calisiyor) kaydet(); });
if (!s.kuyruk.length) K.ilerle(E, s, .001); // açılışta camda biri beklesin
requestAnimationFrame(kare);
if (new URLSearchParams(location.search).has("dene")) window.atm = { get s() { return s; }, E, K, sahne, isle }; // yalnız ?dene ile: otomatik deneme için
