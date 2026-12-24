// Oyundaki olay -> ses-yap.js'deki sesler. Bir olay bir ses çıkarır; aynı anda en çok iki ses çalar, küçük sesler yer yoksa hiç çalmaz.
import { SESLER, uret, SR } from "./ses-yap.js";
export const ANA = .55; let c, cikis, acik = true; const hazir = {}, son = {}, rast = (a, b) => a + Math.random() * (b - a); let calan = [];
const tampon = ad => hazir[ad] ??= (() => { const d = uret(ad), b = c.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); return b; })();
export function sesAc() {
  if (!c) { try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch { /* eski Safari */ } // telefonda çalan müziği kesmez, sessiz tuşuna uyar
    c = new (window.AudioContext || window.webkitAudioContext)(); cikis = c.createGain(); cikis.gain.value = acik ? ANA : 0; cikis.connect(c.destination);
    // geri kalan sesler boş anlarda hazırlanır, ilk çalışta takılma olmaz
    const sira = Object.keys(SESLER), bosta = window.requestIdleCallback ?? (f => setTimeout(f, 60)), hazirla = () => { const ad = sira.shift(); if (!ad) return; tampon(ad); bosta(hazirla); }; bosta(hazirla); }
  if (c.state !== "running" && c.state !== "closed") c.resume(); // iPhone arama ya da kilitten sonra "interrupted" der
}
// Sayfa arkadayken ses motoru uyur; dönünce ilk dokunuş uyandırır
export function sesUyu(uyu) { if (!c || c.state === "closed") return; if (uyu) c.suspend(); else c.resume(); }
export function sesDurumu(a) { acik = a; if (cikis) cikis.gain.setTargetAtTime(a ? ANA : 0, c.currentTime, .02); }
// onem 1: dokunuş gibi küçük ses, başka ses varken susar. onem 2: sonuç sesi, en çok bir sesin üstüne biner
function oyna(ad, { hiz = 1, guc = .6, onem = 2, sonra = 0 } = {}) {
  const t = c.currentTime; calan = calan.filter(b => b > t); if (calan.length >= onem || t - (son[ad] ?? -9) < .09) return; const k = c.createBufferSource(), g = c.createGain(), h = (Number.isFinite(hiz) ? hiz : 1) * rast(.98, 1.02), b = tampon(ad);
  k.buffer = b; k.playbackRate.value = h; g.gain.value = guc; k.connect(g); g.connect(cikis); k.start(t + sonra); son[ad] = t; calan.push(t + sonra + b.length / SR / h);
}
const kucuk = (ad, o) => () => oyna(ad, { guc: .4, onem: 1, ...o }), orta = (ad, o) => () => oyna(ad, o), buyuk = ad => () => oyna(ad, { guc: .8 });
const S = {
  // gişe
  banknot: (n = 0) => oyna("banknot", { hiz: 1 + Math.min(n, 8) * .02, guc: .4, onem: 1 }), geri: kucuk("geri"), tus: kucuk("tus"), dokun: kucuk("dokun"), alet: kucuk("dokun"), oto: kucuk("muhur"), isaret: kucuk("muhur"), lamba: kucuk("dokun"), gercek: kucuk("geri"), ayrildi: kucuk("banknot"), zulaya: kucuk("banknot"), zula: kucuk("banknot"), itti: kucuk("geri"), bos: kucuk("hata"), makine: kucuk("makine"),
  tam: (seri = 0) => oyna("tam", { hiz: 2 ** (Math.min(seri, 10) / 24) }), bahsis: orta("para", { sonra: .25, guc: .5 }), sans: orta("para"), cocuk: orta("tam", { guc: .5 }), cebe: orta("para", { guc: .5 }), hile: orta("para", { guc: .5 }), ikmal: kucuk("muhur"), doldu: orta("muhur", { guc: .5 }), parcalandi: orta("parcalandi", { guc: .5 }), yakildi: orta("parcalandi", { guc: .4 }),
  fazla: orta("hata"), eksik: orta("hata"), kacti: orta("hata", { hiz: .9 }), sahte: orta("hata"), haksiz: orta("hata"), haksizRet: orta("hata"), yanlisSatir: orta("hata"), ayip: orta("hata"), yakalandi: orta("ihtar"), kural: orta("ihtar"), ihtar: orta("ihtar"), denetim: orta("muhur"), mufettis: orta("mufettis"),
  // gün akışı
  gun: orta("gun", { guc: .5 }), aksam: orta("aksam"), son_musteri: kucuk("dokun"), maas_basladi: orta("para"), kur: kucuk("tik"), hedefe: orta("yukseltme"), atm: orta("yukseltme"), kart: orta("yukseltme"), yukseltme: orta("yukseltme"), esya: orta("yukseltme"), magaza: orta("yukseltme"), giydi: kucuk("geri"), reklam: orta("para"), hedef: buyuk("hedef"), terfi: buyuk("hedef"), sube: orta("para", { guc: .5 }),
  // yaşam: kira, yemek, ev, gece işi
  boz_olmaz: orta("hata"), ayiklandi: kucuk("geri"), gercekti: orta("hata"), sikisti: orta("hata"), once_say: kucuk("hata"), dizildi: orta("makine"), kart_sec: kucuk("dokun"), kart_parca: orta("parcalandi", { guc: .5 }), cevap: kucuk("muhur"), yetmez: orta("hata"), kira: orta("muhur", { guc: .5 }), azik: kucuk("banknot"), yedi: kucuk("geri"), tok: kucuk("dokun"), berber: orta("muhur", { hiz: 1.4, guc: .4 }), cirak: kucuk("muhur"), dekor: orta("muhur", { guc: .5 }), tasindi: orta("muhur", { guc: .5 }), ev: buyuk("hedef"), uyku: orta("aksam", { guc: .4 }), gece: orta("aksam", { guc: .4 }), secim: kucuk("muhur"), kira_yetmez: orta("hata"), yetmez: orta("hata"), torba_dolu: kucuk("dokun"),
  // icat: emek, pürüz, açılış
  kedi_yatti: orta("miyav", { guc: .3 }), kedi_kalkti: kucuk("mir", { guc: .5 }), kedi_mirladi: kucuk("mir", { guc: .5 }), kedi_getirdi: orta("para", { guc: .5 }), kedi_ustunde: kucuk("mir", { guc: .4 }), hapsu: orta("hapsu", { guc: .55 }), surpriz_basladi: orta("ihtar", { guc: .4 }), surpriz_bitti: () => {}, vazgecti: () => {}, sonraki: () => {},
  icat_emek: kucuk("dokun", { hiz: 1.35, guc: .3 }), icat_puruz: kucuk("geri", { hiz: .8 }), ortu: orta("ortu"), davul: orta("davul", { guc: .5 }), tabela: x => oyna("muhur", { guc: .55, hiz: 1 + (Number.isFinite(x) ? x : 5) * .02 }), alkis: buyuk("alkis"), olmadi: orta("hata", { guc: .5 }),
  // yol, mahalle, mini oyunlar
  yolculuk: orta("muhur"), kovdu: orta("muhur"), sersem: orta("dokun"), calindi: orta("calindi"), banka: orta("yukseltme"), insa: buyuk("hedef"), banka_buyudu: buyuk("hedef"), bozuk: kucuk("para"), konus: kim => { if (kim === "faks") oyna("makine", { guc: .4 }); },
  oyun: o => o.derece > 2 ? oyna("hedef", { guc: .8 }) : oyna(o.derece ? "yukseltme" : "hata"), yakala: ne => ne === "sahte" ? oyna("hata") : oyna(ne === "altin" ? "para" : "banknot", { guc: .45, onem: 1 }), kat: n => n ? oyna("tam", { hiz: 2 ** (Math.min(n, 12) / 24) }) : oyna("muhur", { guc: .5 }), bosa: orta("hata"), kilit: orta("muhur"), kadran: kucuk("tik"),
};
export function cal(ad, x) { if (c && acik && c.state === "running") S[ad]?.(x); }
