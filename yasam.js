// Akşam ve gece hayatı: kira, dostluk, enerji, yemek, uyku, ev, dekor. Çizim bilmez; sayılar ekonomi.json "yasam" bölümünde
const nesne = x => x && typeof x === "object" && !Array.isArray(x), sayi = x => Number.isFinite(x) && x >= 0, kucuk = (a, b) => Math.min(a, b);
export const yeni = E => ({ enerji: 100, kira: {}, dost: {}, azik: [], ev: 0, evler: E.yasam.evler.map((_, i) => !i), dekor: {}, geceGun: 0, geceYarim: false, berber: { sac: 0, biyik: 0, renk: 0 } });
const serbest = s => s.evre === "aksam" && !s.canta; // akşam işleri: gün bitti, çanta bankaya gitti

// ---- Kira: çalıştığın bölgedeki her ATM'nin yeri bir esnafın. Akşam borç yazılır, dükkânında ödenir
const ad = (b, i) => `${b}:${i}`;
export const kiralar = (E, s, b = s.sube) => E.subeler[b].atmler.slice(0, s.atm[b]).flatMap((a, i) => { const k = s.kira[ad(b, i)]; return k?.borc > 0 ? [{ i, ad: a.ad, sahip: a.sahip, borc: k.borc, gecik: k.gecik }] : []; });
// Bu gece ödenmezse gecikecek, parası da yeten kiralar: uyumadan önce bir kez hatırlatılır
export const gecikecek = (E, s) => { const L = kiralar(E, s).sort((a, b) => a.borc - b.borc); let p = s.para; return L.filter(k => (p -= k.borc) >= 0); };
export const kapali = (s, b, i) => i > 0 && (s.kira[ad(b, i)]?.gecik ?? 0) >= 3; // üç akşam ödenmeyen yer kapanır; kendi çalıştığın ATM kapanmaz
export function kiraYaz(E, s) { E.subeler[s.sube].atmler.slice(0, s.atm[s.sube]).forEach((a, i) => { const k = s.kira[ad(s.sube, i)] ??= { borc: 0, gecik: 0 }; if (!kapali(s, s.sube, i)) { const kira = s.kiraOzel[a.sahip] ?? a.kira; k.borc = kucuk(k.borc + kira, kira * 6); } }); }
// Sabaha ödenmeden kalan borç biraz büyür
export function kiraGecikti(E, s) { for (const [y, k] of Object.entries(s.kira)) if (k.borc > 0) { const [b, i] = y.split(":"), a = E.subeler[b].atmler[i]; k.gecik++; k.borc = kucuk(Math.ceil(k.borc * (1 + E.yasam.gecikme)), Math.max(k.borc, (s.kiraOzel[a.sahip] ?? a.kira) * 6)); } }
export function dostluk(s, kim, n = 1) { s.dost[kim] = kucuk(10, (s.dost[kim] ?? 0) + n); return s.dost[kim]; }
const sil = (s, k) => { s.kira[ad(s.sube, k.i)] = { borc: 0, gecik: 0 }; };
export function kiraOde(E, s, i) {
  const k = serbest(s) && kiralar(E, s).find(x => x.i === i); if (!k) return []; if (s.para < k.borc) return [{ tur: "kira_yetmez", ...k, eksik: k.borc - s.para }];
  s.para -= k.borc; sil(s, k); return [{ tur: "kira", ...k, dost: dostluk(s, k.sahip), acildi: k.gecik >= 3 && i > 0 }];
}
// Kira almayan dükkânda günün ilk ziyareti dostluk getirir. kim: kapıyı açan kişi
export function ziyaret(E, s, yer, kim) { const k = "z-" + kim; if (E.subeler[s.sube].atmler.some(a => a.sahip === yer) || s.gorduGun[k] === s.gun) return; s.gorduGun[k] = s.gun; dostluk(s, kim); }
// "Sonraki gün" yolunda kira unutulmaz: parası yetenleri kendiliğinden öder, önce en çok geciken. Dostluk elden verene
export function kiraOto(E, s) { let n = 0, tutar = 0; for (const k of kiralar(E, s).sort((a, b) => b.gecik - a.gecik || a.borc - b.borc)) { if (s.para < k.borc) continue; s.para -= k.borc; tutar += k.borc; n++; sil(s, k); } return { n, tutar, kalan: kiralar(E, s).length }; }
// Çırak hepsini dolaşır: parası yetenleri öder, elden vermediğin için dostluk artmaz
export const cirakVar = s => s.acikBolge > 0 || s.atm[0] > 2; // üç kapıyı her akşam dolaşmak angarya olmasın
export function cirakGonder(E, s) {
  if (!serbest(s) || !cirakVar(s)) return []; let n = 0, tutar = 0;
  for (const k of kiralar(E, s)) { const x = k.borc + E.yasam.cirak; if (s.para < x) continue; s.para -= x; tutar += x; n++; sil(s, k); } return n ? [{ tur: "cirak", n, tutar, kalan: kiralar(E, s).length }] : [];
}

// ---- Enerji: gişe ve gece işi yorar, yemek ve uyku toparlar. Yorgunluk yavaşlatır, oyunu durdurmaz
export const halsiz = (E, s) => s.enerji < E.yasam.enerji.yorgun / 2 ? 2 : s.enerji < E.yasam.enerji.yorgun ? 1 : 0;
export const yavaslik = (E, s) => [1, 1.5, 1.95][halsiz(E, s)];
const enerji = (s, x) => s.enerji = Math.max(0, kucuk(100, s.enerji + x));
export const yor = (E, s, oran) => enerji(s, -E.yasam.enerji.gun * oran);
export const yemekler = (E, s, tur) => E.yasam.yemekler.filter(y => y.tur === tur && y.yer.includes(E.subeler[s.sube].kod));
export function yemekAl(E, s, kod) {
  const y = serbest(s) && E.yasam.yemekler.find(x => x.ad === kod && x.yer.includes(E.subeler[s.sube].kod)); if (!y) return [];
  if (y.tur === "azik" && s.azik.length >= E.yasam.torba) return [{ tur: "torba_dolu" }]; if (y.tur === "sofra" && s.enerji >= 99) return [{ tur: "tok" }]; if (s.para < y.fiyat) return [{ tur: "yetmez" }];
  s.para -= y.fiyat; if (y.tur === "azik") { s.azik.push(y.ad); return [{ tur: "azik", y }]; } enerji(s, y.enerji); return [{ tur: "yedi", y }];
}
export function azikYe(E, s, i) { const y = s.evre === "gun" && E.yasam.yemekler.find(x => x.ad === s.azik[i]); if (!y || s.enerji >= 99) return []; s.azik.splice(i, 1); enerji(s, y.enerji); return [{ tur: "yedi", y }]; }

// ---- Gece: ya bir iş ya uyku
export const geceCikabilir = (E, s) => serbest(s) && s.gun >= E.yasam.enerji.gece_ilk_gun && s.geceGun !== s.gun && s.enerji >= E.yasam.enerji.gece;
export function geceCik(E, s) { if (!geceCikabilir(E, s)) return []; s.geceGun = s.gun; s.geceYarim = true; enerji(s, -E.yasam.enerji.gece); return [{ tur: "gece" }]; }
// Sayfa işin ortasında kapandıysa (telefon ekranı geri aldı, sekme atıldı) iş sayılmaz: enerji döner, o gece yeniden gidilir
export function geceIade(E, s) { const y = s.geceYarim && s.evre === "aksam" && s.geceGun === s.gun; s.geceYarim = false; if (y) { s.geceGun = 0; enerji(s, E.yasam.enerji.gece); } return y; }
export const geceBitti = s => s.evre === "aksam" && s.geceGun === s.gun; // işten döndü: dükkânlar kapalı, geriye uyku kaldı
export const uykuKazanci = (E, s) => E.yasam.enerji.uyku + E.yasam.enerji.rahat * rahat(E, s);
export const uykuEtkisi = (E, s) => enerji(s, uykuKazanci(E, s));

// ---- Ev ve dekor
const secenek = (E, b, yer, no) => { const n = E.yasam.evler[b]?.yerler.indexOf(yer); return n >= 0 && Number.isInteger(no) && no >= 0 && no < 4 ? n : -1; };
export const dekorFiyat = (E, s, yer, no) => !no || s.dekor[s.ev]?.alinan?.includes(`${yer}${no}`) ? 0 : Math.round(E.yasam.evler[s.ev].dekor * [0, 1, 1.8, 3][no]);
export const secim = (s, b = s.ev) => s.dekor[b]?.secim ?? {};
// 0-10: evin kendi rahatlığı ve yerlere konan eşyalar
export const rahat = (E, s) => { const e = E.yasam.evler[s.ev], x = secim(s); return e.rahat + (10 - e.rahat) * .6 * e.yerler.reduce((t, y) => t + (x[y] ? .55 + .15 * x[y] : 0), 0) / e.yerler.length; };
export function evAl(E, s, i) { const e = E.yasam.evler[i]; if (!serbest(s) || !e || s.evler[i] || s.acikBolge < e.bolge || s.para < e.fiyat) return []; s.para -= e.fiyat; s.evler[i] = true; s.ev = i; return [{ tur: "ev", i }]; }
export function evTasin(E, s, i) { if (!serbest(s) || !s.evler[i] || s.ev === i) return []; s.ev = i; return [{ tur: "tasindi", i }]; }
// Hediye: oturduğun evde o eşya alınmış sayılır, kurmak bedava
export function dekorHediye(s, { yer, no }) { const d = s.dekor[s.ev] ??= { secim: {}, alinan: [] }, k = `${yer}${no}`; if (!d.alinan.includes(k)) d.alinan.push(k); }
export function dekorKoy(E, s, yer, no) {
  if (!serbest(s) || secenek(E, s.ev, yer, no) < 0) return []; const f = dekorFiyat(E, s, yer, no); if (s.para < f) return [{ tur: "yetmez" }];
  const d = s.dekor[s.ev] ??= { secim: {}, alinan: [] }; s.para -= f; if (no && f) d.alinan.push(`${yer}${no}`); d.secim[yer] = no; return [{ tur: "dekor", yer, no, fiyat: f }];
}

// ---- Berber: her değişiklik ayrı ücretli
export const berberFiyat = (E, s) => E.yasam.berber.fiyat[E.subeler[s.sube].kod];
export function berberYap(E, s, alan, no) { const f = berberFiyat(E, s); if (!serbest(s) || !f || !Object.hasOwn(s.berber, alan) || !(no in E.yasam.berber[alan]) || s.berber[alan] === no) return []; if (s.para < f) return [{ tur: "yetmez" }]; s.para -= f; s.berber = { ...s.berber, [alan]: no }; return [{ tur: "berber", alan, no }]; }
export const gorunus = s => ({ ...s.giyili, berber: s.berber }); // sahnedeki adamın üstü başı

// ---- Kayıt: bilinmeyen ve bozuk olan ne varsa atılır
export function dogrula(E, s, ham) {
  s.enerji = sayi(ham.enerji) ? kucuk(100, ham.enerji) : 100; s.geceGun = sayi(ham.geceGun) ? ham.geceGun : 0; s.geceYarim = ham.geceYarim === true; const al = (k, f) => nesne(ham[k]) ? Object.fromEntries(Object.entries(ham[k]).flatMap(f)) : {};
  s.kira = al("kira", ([k, x]) => { const [b, i] = k.split(":").map(Number); return E.subeler[b]?.atmler[i] && nesne(x) && sayi(x.borc) && sayi(x.gecik) ? [[k, { borc: x.borc, gecik: Math.floor(x.gecik) }]] : []; });
  s.dost = al("dost", ([k, x]) => sayi(x) && k !== "__proto__" ? [[k, kucuk(10, x)]] : []); s.azik = Array.isArray(ham.azik) ? ham.azik.map(x => x === "Dürüm sandviç" ? "Tavuk dürüm" : x).filter(x => E.yasam.yemekler.some(y => y.ad === x && y.tur === "azik")).slice(0, E.yasam.torba) : [];
  s.berber = Object.fromEntries(["sac", "biyik", "renk"].map(a => [a, Number.isInteger(ham.berber?.[a]) && E.yasam.berber[a][ham.berber[a]] ? ham.berber[a] : 0]));
  s.evler = E.yasam.evler.map((_, i) => !i || Array.isArray(ham.evler) && ham.evler[i] === true); s.ev = Number.isInteger(ham.ev) && s.evler[ham.ev] ? ham.ev : 0;
  s.dekor = al("dekor", ([b, x]) => { const e = E.yasam.evler[b]; if (!e || !nesne(x) || !nesne(x.secim)) return []; const uyar = (y, n) => secenek(E, b, y, n) >= 0; return [[b, { secim: Object.fromEntries(Object.entries(x.secim).filter(([y, n]) => uyar(y, n))), alinan: Array.isArray(x.alinan) ? x.alinan.filter(a => typeof a === "string" && uyar(a.slice(0, -1), +a.slice(-1))) : [] }]]; });
}
