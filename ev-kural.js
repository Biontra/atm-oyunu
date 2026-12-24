// Ev odasının kuralları: evler, eşyalar, rahatlık, uyku, adamın gezintisi, gizli misafirler. Çizim bilmez, fiyat bilmez (o ekonomi.json'da).
// Uzunluklar metre: odanın ortası (0, 0), arka duvar z = -der / 2, önü açık. Açı 0 bize bakar
const rnd = o => { o.tohum = (o.tohum + 0x6d2b79f5) | 0; let t = Math.imul(o.tohum ^ (o.tohum >>> 15), 1 | o.tohum); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const PI = Math.PI, sinir = (x, a, b) => Math.max(a, Math.min(b, x)), yumusak = x => { x = sinir(x, 0, 1); return x * x * (3 - 2 * x); };
export const YERLER = ["yatak", "duvar", "zemin", "pencere", "masa", "lamba", "kose"], SECENEK = 4;
// taban: bomboş evin rahatlığı, tavan: her şeyi en iyisiyle. sir: arada bir görünen gizli misafir
export const EVLER = [
  { kod: "karton", ad: "Makinenin İçi", aciklama: "Dar ama sıcak. Kira yok, komşu çok.", en: 3.5, boy: 2.9, der: 3.2, taban: 0, tavan: 3, yerler: ["yatak", "lamba"], sir: { ad: "fare", soz: ["Kira ortağın buymuş!", "Fare yine peynir parası sayıyor."] } },
  { kod: "oda", ad: "Bodrum Odası", aciklama: "Pencereden yalnız ayakkabılar görünür.", en: 3.8, boy: 3.3, der: 3.8, taban: 1, tavan: 5, yerler: ["yatak", "duvar", "masa", "lamba"], sir: { ad: "ordek", soz: ["Bu ayaklar perdeli. Vak!", "Ördek işe geç kalmış."] } },
  { kod: "daire", ad: "Mahalle Dairesi", aciklama: "Üçüncü kat, öğlen güneş alır.", en: 4.4, boy: 3.6, der: 4, taban: 2, tavan: 7, yerler: ["yatak", "duvar", "zemin", "pencere", "masa", "lamba"], sir: { ad: "hirsiz", soz: ["Hırsız yanlış pervaza çıkmış!", "Bu sefer el salladı."] } },
  { kod: "sahil", ad: "Sahil Evi", aciklama: "Sabah alarmını martılar kurar.", en: 4.6, boy: 3.7, der: 4, taban: 3, tavan: 8.5, yerler: YERLER, sir: { ad: "balina", soz: ["Balina senin şapkandan almış!", "Balina bugün de şık."] } },
  { kod: "kosk", ad: "Bahçeli Köşk", aciklama: "Tavanı yüksek, yankısı bol.", en: 4.9, boy: 4.6, der: 4.1, taban: 4, tavan: 10, yerler: YERLER, sir: { ad: "cuce", soz: ["Bahçe cücesi canlıymış!", "Cüce: Ben bir şey görmedim."] } },
];
const s = (ad, aciklama) => ({ ad, aciklama });
// 1, 2, 3: her evde aynı eşya, evin renginde. 0: o evin sade hâli
const ORTAK = {
  yatak: [s("Kırkyama yorgan", "Her karesi başka kumaş"), s("Pirinç karyola", "Topuzları parlak, gıcırdamaz"), s("Tüllü yatak", "Sivrisinek uzaktan bakar")],
  duvar: [s("Çizgili duvar kâğıdı", "Yanında üç küçük resim"), s("Ahşap kaplama", "Rafında saksılar, kitaplar"), s("Altın çerçeveli duvar", "Koyu desen, müze gibi")],
  zemin: [s("Kilim", "Elde dokunmuş, püsküllü"), s("Damalı karo", "Serin, silmesi kolay"), s("Balıksırtı parke", "Ortasında yuvarlak halı")],
  pencere: [s("Tül ve sardunya", "Rüzgârda hafif oynar"), s("Kadife perde", "Öğlen uykusunun dostu"), s("Renkli cam", "Güneş yere renk döker")],
  masa: [s("Çay masası", "Semaver hep sıcak"), s("Yazı masası", "Daktilo, bir tomar kâğıt"), s("Plaklı konsol", "Yanında yumuşak koltuk")],
  lamba: [s("Püsküllü ayaklı lamba", "Köşeyi sarıya boyar"), s("Kâğıt fenerler", "Üç boy, üç renk"), s("Pirinç avize", "Altı kolu da yanar")],
  kose: [s("Koca saksı", "Her ay bir yaprak açar"), s("Sarkaçlı saat", "Biraz geri kalır, olsun"), s("Akvaryum", "Üç balık, sıfır dert")],
};
const SADE = {
  oda: { yatak: s("Demir yatak", "Yayları sayılıyor"), duvar: s("Dökük sıva", "Altından tuğla bakıyor"), masa: s("Meyve kasası", "Üstüne tahta konmuş"), lamba: s("Çıplak ampul", "Duyuyla birlikte sallanır") },
  daire: { yatak: s("Tek kişilik yatak", "Sade, temiz, düz"), duvar: s("Beyaz badana", "Bir takvim, bir çivi"), zemin: s("Eski tahta", "Üçüncüsü gıcırdar"), pencere: s("Boş pencere", "Mahalle olduğu gibi içeride"), masa: s("Küçük masa", "Bir tabure, bir bardak çay"), lamba: s("Tavan lambası", "Beyaz cam, sarı ışık") },
  sahil: { yatak: s("Tekne yatağı", "Eski kayıktan yapılmış"), duvar: s("Beyaz tahta", "Tuz kokar"), zemin: s("Kumlu tahta", "Süpür süpür bitmez"), pencere: s("Açık pencere", "Deniz bedava"), masa: s("Varil masa", "Bir zamanlar zeytin doluydu"), lamba: s("Gemici feneri", "Tavana iple asılı"), kose: s("Kürekler", "Bir de can simidi") },
  kosk: { yatak: s("Misafir yatağı", "Örtüsü hiç bozulmamış"), duvar: s("Alçı pano", "Ortada oval bir ayna"), zemin: s("Mermer zemin", "Çorapla kayılır"), pencere: s("Kemerli pencere", "Bahçe boydan boya"), masa: s("Mermer sehpa", "Üstünde boş bir vazo"), lamba: s("Cam küre", "Zincirle asılı"), kose: s("Alçı büst", "Birine çok benziyor") },
};
// DEKOR[ev kodu][yer][seçenek] = { ad, aciklama }
export const DEKOR = { karton: {
  yatak: [s("Karton yatak", "Sağlam koli, az kullanılmış"), s("Şişme yatak", "Sabaha kadar yarıya iner"), s("Kablo hamağı", "İki direk arası, serin"), s("Deste yatak", "Paranın üstünde uyunur")],
  lamba: [s("Kırmızı lamba", "Makine çalıştıkça yanar"), s("Işık dizisi", "Bayramdan kalma, hepsi yanıyor"), s("Gaz lambası", "Camı temiz, fitili yeni"), s("Kâğıt fener", "Kutuyu saraya çevirir")],
} };
for (const e of EVLER.slice(1)) DEKOR[e.kod] = Object.fromEntries(e.yerler.map(y => [y, [SADE[e.kod][y], ...ORTAK[y]]]));

// Ev: kod ya da sıra numarası. Tanınmayan ilk eve düşer
export const evi = ev => EVLER.find(e => e.kod === ev) ?? EVLER[ev] ?? EVLER[0];
export const yerSay = ev => evi(ev).yerler.length;
// Seçimi temizler: bilinen yedi yer, 0-3 arası tam sayı, gerisi 0
export const gecerli = secim => Object.fromEntries(YERLER.map(y => { const n = secim && typeof secim === "object" && Object.hasOwn(secim, y) ? secim[y] : 0; return [y, Number.isInteger(n) && n >= 0 && n < SECENEK ? n : 0]; }));
export function rahatlik(ev, secim) { const e = evi(ev), t = gecerli(secim), n = e.yerler.reduce((a, y) => a + t[y], 0); return Math.round((e.taban + (e.tavan - e.taban) * n / (e.yerler.length * (SECENEK - 1))) * 10) / 10; }

// Yerleşim: çizim de gezinti de buna bakar. serit: yatağın ayakucundan öne kalan boş koridor
export const plan = ev => planlar[evi(ev).kod]; const planlar = {};
for (const e of EVLER) {
  const W = e.en / 2, D = e.der / 2, ilk = e.kod === "karton", yatak = { ad: "yatak", en: ilk ? 1.2 : 1.3, der: ilk ? 2 : 2.15 }; yatak.x = -W + .12 + yatak.en / 2; yatak.z = -D + .1 + yatak.der / 2;
  const p = planlar[e.kod] = { yatak, engel: [yatak], serit: yatak.z + yatak.der / 2 + .4 }, sag = yatak.x + yatak.en / 2;
  if (!ilk) { const dolu = e.en > 4, son = dolu ? W - 1 : W - .15; p.masa = { ad: "masa", en: 1.3, der: .62, x: son - .65, z: -D + .4 }; p.sandalye = { ad: "sandalye", en: .5, der: .5, x: p.masa.x, z: -D + 1.12 }; p.engel.push(p.masa, p.sandalye); if (dolu) { p.kose = { ad: "kose", en: .84, der: .84, x: W - .48, z: -D + .48 }; p.engel.push(p.kose); } }
  p.lamba = { x: ilk ? .55 : (sag + p.masa.x - .65) / 2, z: -D + .42 };
  // durak: ayakta durulan nokta. otur: oturunca gidilen yer (oturulan nokta eşyanın üstünde, ona çizim taşır)
  p.durak = { yatak: { x: yatak.x, z: p.serit, aci: 0, otur: [yatak.x, yatak.z + yatak.der / 2 - .2] } };
  if (ilk) Object.assign(p.durak, { pencere: { x: .75, z: -D + .75, aci: PI }, kablo: { x: W - .62, z: .1, aci: PI / 2 } });
  else { Object.assign(p.durak, { masa: { x: p.sandalye.x, z: p.sandalye.z + .7, aci: 0, otur: [p.sandalye.x, p.sandalye.z] }, pencere: { x: Math.min(W - .4, p.masa.x + .72), z: -D + 1.75, aci: PI - .25 } }); if (p.kose) p.durak.kose = { x: p.kose.x, z: p.kose.z + 1.05, aci: PI - .5 }; }
}

export const UYKU = 3, SIR_SURE = 6, RUYA_ARA = [1.15, 1.6], RUYA_HIZ = .2; const HIZ = .95, SIR_KAC = .6; // rüya görülen gecenin ortası ağır akar
const SOZ = ["Evim evim.", "Ayakkabını çıkardın mı?", "Dolap boş, gönül dolu.", "Beş dakika daha."];
export function kur(tohum, seviye, veri) {
  const e = evi(veri?.ev), o = { tohum: Number.isFinite(tohum) ? tohum | 0 : 1, seviye: sinir(Number.isFinite(seviye) ? seviye : 0, 0, 8), ev: e.kod, secim: gecerli(veri?.secim), secili: null, t: 0, uyku: null, geceler: 0, dokunma: 0 };
  o.adam = { x: plan(e.kod).durak.yatak.x + .9, z: e.der / 2 - .6, aci: 0, hal: "dur", yer: "gez", sure: 1.2, yol: [], selam: 0 }; o.sir = { bekle: 7 + rnd(o) * 12, t: null, yakalandi: false, say: 0 }; o.ruya = typeof veri?.ruya === "string" ? veri.ruya : ""; if (veri?.uyu) uyut(o); return o;
}
export const uyuyor = o => o.uyku !== null;
// 0 gündüz, 1 gece
export const gece = o => o.uyku === null ? 0 : o.uyku < 1.5 ? yumusak((o.uyku - .3) / .8) : 1 - yumusak((o.uyku - 2.1) / .9);
export const durum = o => ({ puan: rahatlik(o.ev, o.secim), hedef: 10, birim: "rahatlık", kalan: null, toplam: null });

export function ilerle(o, dt) {
  if (!(dt > 0) || dt === Infinity) return []; dt = Math.min(dt, .25); o.t += dt; const ol = [], a = o.adam; a.selam = Math.max(0, a.selam - dt);
  if (o.uyku !== null) { o.uyku += dt * (o.ruya && o.uyku > RUYA_ARA[0] && o.uyku < RUYA_ARA[1] ? RUYA_HIZ : 1); if (o.uyku >= UYKU) { o.uyku = null; o.geceler++; Object.assign(a, { hal: "otur", yer: "yatak", sure: 2.6, selam: 1.4 }); ol.push({ tur: "sabah" }); } return ol; }
  misafir(o, dt); gez(o, dt); return ol;
}
function gez(o, dt) {
  const a = o.adam, p = plan(o.ev);
  if (a.hal === "yuru") { let kalan = HIZ * dt; while (kalan > 0 && a.yol.length) { const h = a.yol[0], dx = h.x - a.x, dz = h.z - a.z, d = Math.hypot(dx, dz); if (d > .001) a.aci = Math.atan2(dx, dz); if (d <= kalan) { a.x = h.x; a.z = h.z; kalan -= d; a.yol.shift(); } else { a.x += dx / d * kalan; a.z += dz / d * kalan; kalan = 0; } }
    if (!a.yol.length) { const q = p.durak[a.yer]; a.hal = q?.otur && rnd(o) < .8 ? "otur" : "dur"; a.aci = q ? q.aci : (rnd(o) - .5) * 1.2; a.sure = a.hal === "otur" ? 5 + rnd(o) * 5 : 1.4 + rnd(o) * 2.4; } return; }
  if ((a.sure -= dt) > 0) return;
  const yer = ["gez", "gez", ...Object.keys(p.durak)].filter(y => y === "gez" || y !== a.yer), e = evi(o.ev); a.yer = yer[Math.floor(rnd(o) * yer.length)];
  const h = p.durak[a.yer] ?? { x: (rnd(o) - .5) * (e.en - 1.2), z: p.serit + rnd(o) * (e.der / 2 - .35 - p.serit) }; a.hal = "yuru";
  // önce koridora çık, yanlara orada git, sonra içeri gir: eşyalara çarpmaz
  a.yol = [...a.z < p.serit - .01 ? [{ x: a.x, z: p.serit }] : [], ...h.z < p.serit - .01 ? [{ x: h.x, z: p.serit }] : [], { x: h.x, z: h.z }];
}
function misafir(o, dt) { const q = o.sir; if (q.t === null) { if ((q.bekle -= dt) <= 0) { q.t = 0; q.yakalandi = false; } } else if ((q.t += dt) >= SIR_SURE) { q.t = null; q.bekle = 14 + rnd(o) * 14; } }
// Gizli misafirin ne kadarı görünüyor, 0-1
export const sirGor = o => o.sir.t === null ? 0 : sinir(Math.min(o.sir.t / SIR_KAC, (SIR_SURE - o.sir.t) / SIR_KAC), 0, 1);

// Dokunuşlar: hepsi olay listesi döndürür
export function dokun(o, yer) { if (uyuyor(o) || !evi(o.ev).yerler.includes(yer)) return []; o.secili = yer; return [{ tur: "yer", ad: yer }, { tur: "ses", ad: "dokun" }]; }
export function sec(o, yer, no) { if (uyuyor(o) || !evi(o.ev).yerler.includes(yer) || !Number.isInteger(no) || no < 0 || no >= SECENEK || o.secim[yer] === no) return []; o.secim[yer] = no; o.secili = yer; return [{ tur: "ses", ad: "kat" }]; }
export function uyut(o) { if (uyuyor(o)) return []; const d = plan(o.ev).durak.yatak; o.uyku = 0; Object.assign(o.adam, { x: d.x, z: d.z, aci: 0, hal: "yat", yer: "yatak", yol: [], selam: 0 }); if (o.sir.t !== null) { o.sir.t = null; o.sir.bekle = 10; } return [{ tur: "ses", ad: "bos" }]; }
export function sirraDokun(o) { const q = o.sir; if (uyuyor(o) || q.yakalandi || sirGor(o) < .4) return []; q.yakalandi = true; q.t = Math.max(q.t, SIR_SURE - SIR_KAC * 1.6); q.say++; const { ad, soz } = evi(o.ev).sir; return [{ tur: "gizli", ad, ilk: q.say === 1 }, { tur: "ses", ad: "yakala" }, { tur: "yazi", yazi: soz[q.say === 1 ? 0 : 1], iyi: true }]; }
export function adamaDokun(o) { if (uyuyor(o)) return []; o.adam.selam = 1.4; return ++o.dokunma % 4 ? [{ tur: "ses", ad: "dokun" }] : [{ tur: "ses", ad: "dokun" }, { tur: "yazi", yazi: SOZ[(o.dokunma / 4 - 1) % SOZ.length], iyi: true }]; }
