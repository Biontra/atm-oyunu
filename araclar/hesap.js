// Oyunun gerçek kurallarını hızlı oynatır: hangi oyuncu hedefe kaçıncı günde varıyor? (T5)
// Oyuncu hızları VARSAYIM, gerçek oyuncuyla ölçülünce güncellenecek.
// Kullanım: node araclar/hesap.js [ekonomi.json] [--parca 1/3] | N=20
import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as B from "../bolge-is.js"; import * as Y from "../yasam.js"; import * as I from "../icat-kural.js"; import { FIKIRLER, KIME } from "../icat-veri.js"; import * as H from "../hikaye.js"; import { kucukIs } from "../hoca.js"; import { VERESIYE } from "../is-veri.js";
const arg = process.argv.slice(2), E0 = JSON.parse(readFileSync(arg.find(x => x.endsWith(".json")) ?? new URL("../ekonomi.json", import.meta.url)));
const M = { icat: .6, evrak: .5, evrakKacir: .12, yol: .9, oku: 2, dokunus: .5, hata: .08, incele: .9, alet: 1.6, kacir: .15, cevir: 3, unut: .1 };
const U = { icat: 1, evrak: .25, evrakKacir: 0, yol: 1, oku: .8, dokunus: .25, hata: 0, incele: .5, alet: .9, kacir: 0, cevir: 1, unut: 0 };
const EK = { reklam: true, salon: true, gece: true, hikaye: true }; // reklam, oyun salonu, gece işi ve hikâyede paralı seçim
// Tek hatası yok, ustadan da çabuk: avans isteyeni bilir, yolda masuma dokunmaz, icada para ayırmaz, kalan ATM'lerin hepsine yetince aleti beklemez
const TEMIZ = { oku: .6, dokunus: .2, incele: .4, icat: 0, bilir: true, masum: 0, ac: 40, acele: true };
export const OYUNCU = {
  "yeni başlayan": { icat: .35, evrak: 1, evrakKacir: .3, yol: .7, oku: 3.5, dokunus: .9, hata: .15, incele: 1.6, alet: 2.8, kacir: .3, cevir: 6, unut: .3 },
  "makul": M,
  "makul, icat yapmayan": { ...M, icat: 0 },
  "makul, öbür kartlar": { ...M, sag: true },
  "usta": U,
  "OTO'ya basan": { ...M, oto: true },
  "hiç oynamayan, OTO açık": { ...M, oto: true, birak: true },
  "reklam izleyen": { ...M, reklam: true },
  "hızına harcayan": { ...M, giyim: "hiz" },
  "gücüne harcayan": { ...M, giyim: "guc" },
  "karizmasına harcayan": { ...M, giyim: "karizma" },
  "şansına harcayan": { ...M, giyim: "sans" },
  "dikkatine harcayan": { ...M, giyim: "dikkat" },
  "dersten sonra bakmayan": { ...M, oynamaz: true },
  "seçerek hile yapan": { ...M, hile: ["uykulu", "telefon"] },
  "zekâsıyla hile yapan": { ...M, hile: ["uykulu", "telefon", ""], giyim: "zeka" },
  "herkese hile yapan": { ...M, hile: ["uykulu", "telefon", "", "kisik", "mercek"] },
  "kapatıp bekleyen": { ...M, bekle: 6 }, // her akşam oyunu altı kez kapatıp çevrimdışı parayı toplar
  "her işe koşan": { ...M, ...EK },
  "yalnız ATM alan usta": { ...U, atmci: true },
  "hiç yanılmayan": { ...U, ...TEMIZ },
  "hiç yanılmayan, ek gelirli": { ...U, ...TEMIZ, reklam: true, salon: true, hikaye: true },
  "her yolu deneyen usta": { ...U, ...EK, bekle: 6, atmci: true }, // Mahalle en çabuk ne zaman biter
};
// Akşam icadı: o.icat doğru kişiyi ve doğru emeği bulma ihtimali, gerisi rastgele seçim
function icatYap(E, s, o, z, c) {
  if (!o.icat || !I.acikMi(E, s) || s.canta) return; const p = s.icat.proje;
  if (p && (I.dolu(p) >= p.hedef || p.gun > 1 && I.yeterli(p))) { const [r] = I.ac(E, s); if (r) (c.icat ??= []).push(r.toplam); }
  if (s.icat.proje || s.para < I.malzeme(E, s) * 1.5) return; const L = I.fikirler(s), taze = L.filter(k => !s.icat.son.slice(-2).includes(k)), sec = a => a[Math.floor(z() * a.length)], fikir = sec(taze.length ? taze : L), F = FIKIRLER[fikir], kisiler = Object.keys(KIME);
  const emek = [2, 2, 2]; if (z() < o.icat) emek.splice(0, 3, ...F.is); I.basla(E, s, { fikir, kime: z() < o.icat ? kisiler.find(k => F.uyum[k] === 3) : sec(kisiler), emek }); c.malzeme = (c.malzeme ?? 0) + 1;
}
// Gişe dışındaki kazançlar: günde bir jetonluk oyun, hikâyede parası çok olan seçim, gecede bir iş. Süreye katılmaz, yalnız günü kısaltır
function hikayeYap(E, s) { const b = H.bekleyen(E, s), x = b && H.kapida(E, s, b.yer) || H.siradaki(E, s, "harita"); if (!x) return; H.goruldu(s, x, E); if (x.secim) { const p = x.secim.map(c => c.etki?.para ?? 0); H.sec(E, s, x, p.indexOf(Math.max(...p))); } }
function geceYap(E, s) { const L = H.isaretler(E, s), yer = Object.keys(L).find(k => L[k] === "gorev"), g = yer && H.gorev(E, s, yer); if (g && H.gorevBasla(E, s, g).length) { H.gorevBitti(E, s, g, true, 3); s.geceYarim = false; } }
export function oyna(o, tohum, enCokGun = 120, E = E0) {
  let s = K.yeniOyun(E, tohum); const dt = .05, gunler = [], c = {}; let bekle = 0, bakNo = "", no = -1, plan = null, t = 0, zar = tohum * 7919; const z = () => (zar = (zar * 48271) % 2147483647) / 2147483647; 
  while (gunler.length < enCokGun) {
    if (s.evre === "aksam") {
      if (s.canta) { K.yolBasla(E, s); while (s.yol) { t += .05; K.yolIlerle(E, s, .05); for (const k of s.yol?.kisiler ?? []) if (!k.bakti && k.kalan < k.sure * .5) { k.bakti = true; if (z() < (k.tur === "hirsiz" ? o.yol : o.masum ?? .05)) K.yolDokun(E, s, k.no); } } }
      if (o.giyim) { const [ad, x] = Object.entries(E.kisisel.esyalar).filter(([a, x]) => x.fiyat && !s.dolap[a] && x[o.giyim] > (E.kisisel.esyalar[s.giyili[x.yer]]?.[o.giyim] ?? 0)).sort((a, b) => a[1].fiyat - b[1].fiyat)[0] ?? []; if (ad && x.fiyat < s.para * .5) { K.esyaAl(E, s, ad); t += 3; } }
      if (o.reklam) { K.reklamAl(E, s); t += 6; } if (o.salon) K.oyunBitti(E, s, "yagmur", 99); if (o.hikaye) hikayeYap(E, s);
      for (let i = 0; i < (o.bekle ?? 0); i++) { const r = K.ac(E, K.paketle(s, 0), E.cevrimdisi.tavan_saat * 3600e3); s = r.s; c.cevrimdisi = (c.cevrimdisi ?? 0) + r.cevrimdisi; }
      gunler.push({ islem: s.hesap.islem, kacan: s.hesap.kacan, gelen: s.gelen - (c.gelenOnce ?? 0), giden: c.giden ?? 0, ekipIs: c.ekipIs ?? 0, sn: s.sure - (c.sureOnce ?? 0), sube: s.sube, net: Math.round(s.hesap.net), calinan: Math.round(s.hesap.calinan), kesinti: Math.round(s.hesap.kesinti), ihtar: s.hesap.ihtar, cep: Math.round(s.hesap.cep), alis: 0, kalem: Object.fromEntries(["prim", "odul", "bahsis", "ekip", "sube", "mesai", "reklam", "icat"].map(k => [k, s.hesap[k] || 0])) });
      Object.assign(c, { gelenOnce: s.gelen, sureOnce: s.sure, giden: 0, ekipIs: 0 });
      if (gunler.length === 1 && K.atmKur(E, s).length) { gunler[0].alis++; (c.alis ??= []).push(t / 60); } // eğitim ilk akşam onu ikinci ATM'ye götürür, ötekiler sonra
      // Akşam: kiralar kapı kapı, enerji düşükse yemek
      for (const k of Y.kiralar(E, s)) if (Y.kiraOde(E, s, k.i)[0]?.tur === "kira") { c.kira = (c.kira ?? 0) + k.borc; t += 3; }
      if (s.enerji < (o.ac ?? 60)) { const y = Y.yemekler(E, s, "sofra")[0] ?? Y.yemekler(E, s, "azik")[0]; if (y && s.para > y.fiyat * 2) { Y.yemekAl(E, s, y.ad); t += 4; } }
      for (;;) { const a = K.atmSirada(E, s), k = K.kartlar(E, s); if (k && o.yalniz && !k.secenek.some(x => o.yalniz.includes(x))) { s.basamak++; continue; }
        if ((o.atmci || o.acele && E.subeler[s.sube].atmler.slice(s.atm[s.sube]).reduce((t, x) => t + x.fiyat, 0) <= s.para) && a) { if (!K.atmKur(E, s).length) break; gunler.at(-1).alis++; (c.alis ??= []).push(t / 60); continue; } // önce beş ATM, aletler sonra
        const kartOnce = k && (!a || k.fiyat <= a.fiyat); if (kartOnce ? !K.kartAl(E, s, k.secenek[o.sag ? k.secenek.length - 1 : 0]).length : !a || !K.atmKur(E, s).length) break; gunler.at(-1).alis++; (c.alis ??= []).push(t / 60); }
      if (o.kucuk && !gunler.at(-1).alis && kucukIs(E, s)?.al().length) { gunler.at(-1).kucuk = 1; t += 4; } // büyük işe para yetmediyse Hasan'ın gösterdiğini alır
      Object.assign(gunler.at(-1), { atm: s.atm[s.sube], kalan: s.para }); // akşam alışverişi bitti: kaç ATM var, cepte ne kaldı
      icatYap(E, s, o, z, c); if (o.gece) geceYap(E, s); if (K.kediGelir(s)) K.kediAl(s);
      if (K.terfiDurumu(E, s) === "hazir") { K.terfi(E, s); (c.bolge ??= []).push([gunler.length, t / 60]); if (s.mudur || c.bolge.length >= o.bolge) break; } else K.sabahGec(E, s);
      no = -1; plan = null; t += 8; continue;
    }
    if (s.evre === "sabah") { K.gunBasla(E, s); t += 8; continue; }
    if ((t += dt) > (o.enCok ?? (o.oynamaz ? 1800 : 30000))) break; if (o.oto && K.otoVar(s) && !s.oto) K.otoBas(E, s); for (const q of K.ilerle(E, s, dt)) { if (q.tur === "stajyer_bitti") c.ekipIs = (c.ekipIs ?? 0) + 1; else if (q.tur === "son_musteri") c.giden = q.giden.length; } const m = s.kuyruk[0]; if (o.birak && K.otoYapar(E, s, m) && !m.benim) continue; if (o.oynamaz && !m?.ogretici || !m || m.tur === "mufettis" || s.evre !== "gun" || s.asama === "gidis" || s.ikmal || (bekle -= dt) > 0) continue;
    if (m.no !== no) { no = m.no; plan = null; bekle = o.oku + (m.evrak ? o.evrak * m.evrak.satirlar.length : 0) + (m.tur === "yatir" ? 0 : !K.biliniyor(s, m) ? o.cevir * (m.borc ? .6 : 1) : 0); if (K.sorun(m) && (z() >= o.evrakKacir * .4 ** K.ozellik(E, s).dikkat)) m.gordu = true; continue; }
    // Bölgenin kendi işi
    if (m.is === "not") { if (s.asama === "hazir") B.cevapla(E, s, 0); continue; } if (m.is === "ses" || m.is === "veresiye") { if (s.asama !== "hazir") continue; const i = m.is === "ses" ? m.secenek.findIndex(x => x.tur === (z() < o.hata ? "yanlis" : "makine")) : o.bilir ? ["YOK", "YARISI", "TAMAM"].indexOf(VERESIYE.find(x => x.kod === m.kisi).dogru) : 1; if (B.cevapla(E, s, i)[0]?.tur === "yetmez") B.cevapla(E, s, 0); continue; }
    if (m.is === "kart") { if (s.asama !== "hazir") continue; if (!m.bakti) { m.bakti = true; bekle = m.kartlar.length * o.incele; continue; } const d = B.kartDogru(m), sasti = z() < o.hata; if (d.i >= 0 || sasti) B.kartSec(E, s, sasti ? Math.floor(z() * m.kartlar.length) : d.i); if (!B.kartKarar(E, s, sasti && m.secili !== null ? "ver" : d.karar).length) B.kartKarar(E, s, "yok"); continue; }
    if (m.is === "boz") { if (s.asama !== "hazir") continue; if (s.el.length) { K.ver(E, s); continue; } const L = B.cozum(E, s, m); if (!L || L.some(i => L.filter(x => x === i).length > s.kasa[i])) { if (!K.kasetDoldur(E, s).length) bekle = 1; continue; } L.forEach(i => K.banknotEkle(E, s, i)); bekle = 1 + L.length * o.dokunus; continue; }
    if (m.kumbara && !m.kumbara.dizildi) { if (s.asama !== "hazir") continue; const C = B.kalanCop(m.kumbara), kacti = C.length === 1 && !m.atladi && z() < o.hata; if (kacti) m.atladi = true; if (C.length && !kacti) { if (z() < o.hata * .5) B.ayikla(E, s, m.kumbara.p.findIndex(x => typeof x === "number")); B.ayikla(E, s, C[0]); bekle = o.dokunus + o.incele * .6; } else { K.ver(E, s); bekle = .7; } continue; }
    const h = o.hile && K.hileDurum(E, s); if (h?.tur === "yak") { K.hileYap(E, s); continue; }
    if (m.gordu || m.tur === "evrak") { if (s.asama !== "hazir") continue; if (m.gordu && m.isaret === undefined) K.isaretle(E, s, m.evrak.satirlar.findIndex(x => x.sorun)); K.ver(E, s); continue; }
    if (m.tur === "cocuk") { if (s.asama === "hazir") (z() < o.kacir * .5 ? K.cocukAl : K.cocukGonder)(E, s); continue; }
    if (m.tur === "yatir") { const x = m.deste[m.bakilan]; if (!x || s.takili.dedektor && K.otoAcik(s) && !m.benim) continue; const no = m.no + "/" + m.bakilan, buyuk = E.banknotlar[x.i] >= E.yatirma.gizli_en_az, alet = ["buyutec", "morlamba"].filter(k => s.takili[k]).length;
      if (bakNo !== no) { bakNo = no; bekle = o.incele + (buyuk ? alet * o.alet : 0); continue; } const kacir = o.kacir * (K.gizliMi(E, x.sahte) ? .6 : 1) * .4 ** K.ozellik(E, s).dikkat, kotu = K.ayrilmali(s, x);
      if (kotu ? z() >= kacir : z() < o.kacir * .1) { if (!(o.hile?.includes(m.hal) && kotu && h?.tur === "zula" && K.hileYap(E, s).length)) K.parcala(E, s); } else K.gercek(E, s); continue; }
    if (s.takili.makine && !(o.hile?.includes(m.hal) && s.hileAcik) && !s.makineBekle && !s.el.length && K.biliniyor(s, m)) { if (s.asama === "hazir") { K.makineBas(E, s); bekle = .3; plan = []; } continue; } if (s.makine) continue;
    if (!plan) {
      let kalan = K.istenen(E, s, m) - K.eldeki(E, s); const kasa = s.kasa.map((n, i) => i === s.genelge.yasak && z() >= o.unut ? 0 : n); plan = K.denklestir(E, kasa, kalan, (s.genelge.enAz ?? 0) - s.el.length) ?? K.denklestir(E, kasa, kalan);
      if (!plan) { K.kasetDoldur(E, s); continue; } if (!K.biliniyor(s, m) ? z() < o.hata * 1.5 : z() < o.hata) plan.push(4);
      if (o.hile?.includes(m.hal) && s.hileAcik && m.doviz === undefined && !m.ogretici && plan.length > 1) for (let f = 0, b; plan.length > 1 && (f += b = E.banknotlar[plan.at(-1)]) <= Math.min(m.tutar * E.hile.en_cok_oran, 40);) plan.pop(); if (s.takili.eldiven && K.biliniyor(s, m)) plan = [...new Set(plan)]; continue;
    }
    if (plan.length) { const r = K.banknotEkle(E, s, plan[0]); if (r[0]?.tur === "kedi_ustunde") K.kediOksa(E, s); else if (!r[0]?.tur.startsWith("surpriz")) plan.shift(); bekle = o.dokunus; continue; } if (s.asama !== "hazir") continue;
    if (!s.el.length) { plan = null; continue; } if (h && ["cebe", "sahte"].includes(h.tur) && o.hile.includes(m.hal)) K.hileYap(E, s); else { const r = K.ver(E, s); if (r[0]?.tur === "eksik") plan = null; }
  }
  return { s, icat: c.icat ?? [], kira: c.kira ?? 0, bolge: c.bolge ?? [], alis: c.alis ?? [], gunler, t: t / 60, para: Math.round(s.para), altin: s.altin };
}
const orta = a => a.map(x => x ?? Infinity).sort((x, y) => x - y)[a.length >> 1], yaz = (x, n = 1) => Number.isFinite(x) ? x.toFixed(n) : "varamadı";
if (import.meta.url.endsWith(process.argv[1]?.split("/").pop())) {
  const [p, kac] = (arg[arg.indexOf("--parca") + 1] ?? "1/1").split("/").map(Number), N = +(process.env.N ?? 20), bas = E0.subeler.map(S => S.ad); if (p === 1) console.log(`| Oyuncu | İlk 3 gün net | ${bas.map(x => `${x} biter (gün, dk)`).join(" | ")} | En geç bitiş dk | Boş akşam |\n|---|---|${bas.map(() => "---|").join("")}---|---|`);
  Object.entries(OYUNCU).forEach(([ad, o], i) => { if (i % (kac || 1) !== (p || 1) - 1) return; const r = Array.from({ length: N }, (_, k) => oyna(o, k + 1));
    console.log(`| ${ad} | ${[0, 1, 2].map(k => orta(r.map(x => x.gunler[k]?.net))).join(" / ")} | ${bas.map((_, b) => `${yaz(orta(r.map(x => x.bolge[b]?.[0])), 0)}. gün, ${yaz(orta(r.map(x => x.bolge[b]?.[1])))}`).join(" | ")} | ${yaz(Math.max(...r.map(x => x.bolge[bas.length - 1]?.[1] ?? Infinity)))} | ${(r.reduce((a, x) => a + x.gunler.filter(g => !g.alis).length, 0) / N).toFixed(1)} |`); if (arg.includes("-a")) console.log("    ", JSON.stringify(r[0].gunler.map(x => [x.net, x.calinan, x.ihtar, x.alis])), "altın", r[0].altin); });
}
