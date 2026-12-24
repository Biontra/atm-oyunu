// Oyundaki herkesin görünüşü: ten, saç, kıyafet, aksesuar.
// Camdan bakan müşteriler
import { GORUNUS } from "./hikaye-veri.js";
// Yüz biçimi ve dinlenme ifadesi yuz.js'teki basYap'ta anlatılır: herkes silueti ve bakışıyla ayrılsın
export const KISILER = [
  // Kapüşonlu genç: kabarık saç, çarpık gülüş, bir kaşı havada
  { ten: "#dda077", ust: "#d98a2b", sac: "#3a2a22", stil: "dik", giysi: "kapusonlu", cep: 0, yuz: "oval", yuzEn: .96, kose: .95, burun: "kucuk", yamuk: .05, gulus: .05, kapak: .1, kasBicim: "duz" },
  // Topuzlu nine: armut yüz, kısık gülen gözler
  { ten: "#e2ab88", ust: "#4f7f74", ust2: "#3b655c", sac: "#d8d2c8", kas: "#a9a196", stil: "topuz", toka: "#a83e32", gozluk: "#7a2f3a", kirpik: 1, kupe: "#f2c14e", kiris: 1, ruj: "#b5484c", goz: "#5c8296", giysi: "hirka", desen: "orgu", ic: "#fbf3e2", icCizgi: "#e9c9b0", yuz: "armut", en: .95, burun: "genis", kapak: .16, gulus: .11, allik: 1.5, dudak: .038 },
  // Uzun saçlı: sivri çene, kendinden emin, yarı inik kapak
  { ten: "#a9683f", ust: "#7d5a94", ust2: "#e9c65a", sac: "#241a17", stil: "uzun", kirpik: 1, ruj: "#a33a52", kupe: "#f2c14e", giysi: "tisort", desen: "cizgi", en: .9, yuz: "kalp", yuzEn: .95, kapak: .2, far: "#6b3a6e", dudak: .064, gulus: .045, yamuk: -.03, kasEgim: .04 },
  // Sakallı: köşeli çene, gür kaş, ciddi
  { ten: "#dca27c", ust: "#3f6f9c", ust2: "#1f3f63", sac: "#7a4322", stil: "kisa", sakal: 1, kalin: 1, burun: "uzun", goz: "#4f7f5a", giysi: "gomlek", desen: "kare", en: 1.1, yuz: "kose", kasBicim: "duz", kapak: .14, gulus: .03 },
  // Bereli: yuvarlak yüz, iri gözler, dişinde aralık
  { ten: "#cf9065", ust: "#b8493c", ust2: "#fbf3e2", sac: "#2b201c", bere: "#3f8f86", kenar: "#2f6f68", cil: 1, burun: "genis", giysi: "kazak", desen: "orgu", yuz: "yuvarlak", kapak: -.04, gulus: .1, kasBicim: "dusuk", disAra: 1, agizEn: .31 },
  // Küt saçlı: meraklı, küçük ağız, kaşları kalkık
  { ten: "#e6b492", ust: "#c9a13b", ust2: "#fbf3e2", sac: "#b5562b", stil: "kut", gozluk: "#26323a", cil: 1, kirpik: 1, goz: "#4f8f6a", ruj: "#b8504a", giysi: "tisort", desen: "nokta", en: .9, yuz: "yuvarlak", yuzEn: .97, burun: "sivri", agizEn: .19, dudak: .056, gulus: .03, kapak: 0, kasEgim: -.1 },
  // Kel bıyıklı: uzun yüz, sarkık yanak, çatık kaş, ağzı aşağı
  { ten: "#c4855c", ust: "#5b6b77", sac: "#8d8880", stil: "kel", biyik: "sarkik", sakal: 2, kiris: 1, kalin: 1, burun: "kemer", giysi: "ceket", ic: "#fbf3e2", kravat: "#8c2f2a", en: 1.08, yuz: "uzun", yanak: .05, gidi: 1, kasBicim: "cati", kasEgim: .06, kapak: .2, gulus: -.03, dugme: "#26323a" },
  // At kuyruklu: ince uzun yüz, tedirgin kaşlar
  { ten: "#d49a70", ust: "#c76a8a", sac: "#4a2c20", stil: "at", toka: "#2f9e8f", kirpik: 1, ruj: "#a83a48", kupe: "#fbf3e2", giysi: "gomlek", cep: 1, en: .9, yuz: "uzun", yuzBoy: 1.16, cene: .2, kose: .4, burun: "uzun", kapak: .06, gulus: .06, kasEgim: -.13, agizEn: .22, dudak: .046 },
];
// O yerin insanı: her bölgeye iki yüz. KISILER'e girmezler, kimlik ve kart işi oradaki sekiz yüzün sırasını kullanır (is-veri.js, KART.yuzler)
export const YERLI = [
  // Mahalle: bigudili komşu, önlüklü bakkal
  [{ ten: "#e3ac88", ust: "#d9718a", ust2: "#fbf3e2", sac: "#7a3b22", stil: "topuz", bigudi: "#5fb8c4", kirpik: 1, kupe: "#f2c14e", ruj: "#c4473a", goz: "#4f7f5a", giysi: "hirka", desen: "nokta", ic: "#fbf3e2", yuz: "yuvarlak", burun: "top", kapak: .1, gulus: .09, allik: 1.5, agizEn: .27, yamuk: .03 },
    { ten: "#cf9468", ust: "#e9e2d0", ust2: "#7fa6c4", sac: "#5b5249", stil: "kisa", biyik: 1, kalin: 1, burun: "genis", giysi: "gomlek", desen: "kare", onluk: "#2f6d8f", kalem: "#f2b233", kiris: 1, en: 1.12, yuz: "armut", kasBicim: "kavis", kapak: .08, gulus: .08 }],
  // Meydan: bereli ressam, kemik gözlüklü avukat
  [{ ten: "#e0a884", ust: "#fbf3e2", ust2: "#26415c", sac: "#3a2620", stil: "kel", ressam: "#a8322c", biyik: "kivrik", burun: "sivri", giysi: "tisort", desen: "cizgi", atki: "#c9a13b", yuz: "uzun", kasBicim: "kavis", kasEgim: -.08, kapak: .16, gulus: .06, yamuk: -.04 },
    { ten: "#8f5636", ust: "#2f5f57", ic: "#fbf3e2", sac: "#1d1614", stil: "kut", gozluk: "#d9a62e", kirpik: 1, ruj: "#b8324a", kupe: "#f2c14e", giysi: "ceket", dugme: "#f2c14e", en: .96, yuz: "kose", yuzEn: .95, burun: "kucuk", kasBicim: "kavis", kapak: .12, gulus: .05, dudak: .058 }],
  // Sahil: hasır şapkalı yazlıkçı, ak sakallı kaptan
  [{ ten: "#d99468", ust: "#f3e6c6", ust2: "#e2725b", sac: "#a8632f", stil: "uzun", sapka: "#e6c37c", serit: "#d1493f", kirpik: 1, cil: 1, ruj: "#d1603f", kupe: "#5fb8c4", goz: "#3f8f8c", giysi: "tisort", desen: "nokta", en: .92, yuz: "kalp", burun: "top", kapak: .04, gulus: .1, disAra: 1 },
    { ten: "#b87750", ust: "#26415c", ust2: "#1b3047", sac: "#e6e0d4", kas: "#cfc7b8", stil: "kel", sakal: 1, kasket: "#f4eee0", siper: "#1b2b3f", kusak: "#1b2b3f", arma: "#f2c14e", kalin: 1, burun: "top", goz: "#4f86a5", giysi: "kazak", desen: "orgu", kiris: 1, en: 1.12, yuz: "kose", kasBicim: "dusuk", kapak: .16, gulus: .05 }],
  // Havalimanı: boyun yastıklı yolcu, kaptan pilot
  [{ ten: "#e8b48f", ust: "#7f8f9c", ust2: "#5f6f7c", sac: "#c98a3f", stil: "kisa", yastik: "#3f8f86", kulaklik: "#f4f1ea", sakal: 2, burun: "uzun", goz: "#5c8296", giysi: "tisort", desen: "cizgi", yuz: "oval", kasBicim: "dusuk", kapak: .3, gulus: .02 },
    { ten: "#7f4a30", ust: "#1f2c44", ic: "#fbf3e2", kravat: "#14181f", sac: "#1a1412", stil: "kel", kasket: "#22314c", siper: "#0f141c", kusak: "#0f141c", arma: "#f2c14e", burun: "genis", giysi: "ceket", dugme: "#f2c14e", en: 1.06, yuz: "uzun", kasBicim: "duz", kapak: .06, gulus: .09 }],
  // Köy: kasketli bıyıklı, yazmalı teyze
  [{ ten: "#b8764a", ust: "#6f5a44", ust2: "#8d8468", ic: "#e9e2d0", sac: "#8a8378", kas: "#6a6258", stil: "kel", kasket: "#5a5348", siper: "#4a443b", biyik: "sarkik", sakal: 2, kiris: 1, kalin: 1, burun: "kemer", giysi: "ceket", dugme: "#3a2e24", en: 1.06, yuz: "kose", kasBicim: "kavis", kapak: .2, gulus: .06 },
    { ten: "#d59a72", ust: "#8c3f4a", ust2: "#6b2f3a", sac: "#6b4a34", kas: "#6b4a34", stil: "topuz", yazma: "#f4ead2", oya: "#d1493f", kirpik: 1, kiris: 1, allik: 1.6, burun: "genis", goz: "#6b4226", giysi: "hirka", desen: "orgu", ic: "#e6cf9a", icCizgi: "#c98a4a", en: 1.02, yuz: "yuvarlak", kasBicim: "dusuk", kapak: .14, gulus: .12, dudak: .04 }],
].map((L, i) => L.map((o, j) => ({ yer: i, yerli: j, ...o })));
// Camda kim durur: 0-7 KISILER, 8 ve 9 o yerin iki yerlisi. Müşterinin numarası yüzünü verir, aynı yüz en az beş müşteri sonra gelir
const SIRA = [0, 8, 9, 5, 3, 1, 8, 9, 2, 6, 4, 7];
export const camdaki = (no, sube, k = 0) => { const n = Math.abs(Math.floor(no)) + sube * 3 + k, x = SIRA[(n + 7 * Math.floor(n / 12)) % 12]; return x < 8 ? KISILER[x] : YERLI[sube]?.[x - 8] ?? KISILER[0]; };
// Boyu pencereye zor yeten çocuklar: rastgele tuşlara basar, harçlığını uzatır
export const COCUK = [
  { cocuk: 1, ten: "#e0a680", ust: "#d5503b", ust2: "#fbf3e2", sac: "#7a4322", stil: "dik", cil: 1, giysi: "tisort", desen: "cizgi", bere: "#3f6f9c", kenar: "#f2c14e", pervane: "#d5503b", disAra: 1, gulus: .12 },
  { cocuk: 2, ten: "#a9683f", ust: "#f2c14e", ust2: "#fbf3e2", sac: "#241a17", stil: "cifte", toka: "#d5503b", kirpik: 1, giysi: "tisort", desen: "nokta", yamuk: .04, kapak: .06 },
  { cocuk: 3, ten: "#cf9065", ust: "#4f8f6a", ust2: "#2f6f68", sac: "#2b201c", stil: "kivircik", gozluk: "#a83e32", giysi: "kazak", desen: "orgu", kasBicim: "dusuk", agizEn: .2, yuzEn: 1.0 },
  { cocuk: 4, ten: "#e6b492", ust: "#8a63a8", sac: "#b5562b", stil: "cifte", toka: "#2f9e8f", cil: 1, kirpik: 1, goz: "#4f7f5a", giysi: "kapusonlu", disAra: 1, gulus: .11, burun: "sivri" },
].map(o => ({ burun: "kucuk", yuz: "yuvarlak", yanak: .07, cene: .02, kose: .9, yuzBoy: 1.0, yuzEn: 1.05, kapak: -.03, allik: 1.5, en: .74, basBoy: 1.12, gozBoy: 1.2, ...o }));
export const MUFETTIS = { ten: "#cf966e", ust: "#a08355", ic: "#fbf3e2", sac: "#2b201c", sapka: "#4b3a2e", biyik: "kivrik", kalin: 1, burun: "uzun", giysi: "pardosu", kravat: "#8c2f2a", dugme: "#4b3a2e", en: 1.08, fotr: true, yuz: "kose", yuzEn: .96, yuzBoy: 1.15, kapak: .24, kasBicim: "cati", kasEgim: .08, gulus: -.02, cukur: 1 };
// Sokakta yürüyenler
export const TIP = [{ ust: "#4f7f74", pan: "#3a4350", sac: "#ded8ce", ten: "#efc0a0", stil: "topuz", gozluk: 1, etek: "#7a5568", canta: "#a83e32", gobek: .5 }, { ust: "#c9a13b", pan: "#4a4038", sac: "#3a2a22", ten: "#d49a70", stil: "kisa", sakal: 1 }, { ust: "#7d5a94", pan: "#2f3a44", sac: "#6e3f22", ten: "#edc0a0", stil: "uzun", canta: "#2f7d5b" }, { ust: "#3f6f9c", pan: "#5b5146", sac: "#241a17", ten: "#b97a52", stil: "kel", biyik: 1, gobek: 1, en: 1.12 }, { ust: "#c76a8a", pan: "#44506b", sac: "#8c3f22", ten: "#e3ab84", stil: "kivircik", atki: "#efe0b8" }, { ust: "#5b8c4a", pan: "#39312b", sac: "#8d8880", ten: "#e6b08c", stil: "kisa", biyik: 1, sapka: "#5b4636", gozluk: 1 }];
// Çantaya göz dikenler
export const HIRSIZ = [{ ten: "#e6b08c", en: .94 }, { ten: "#c98a62", en: 1.16, gobek: 1, biyik: 1, sac: "#1d1714", bere: "#2f4f6b", kenar: "#223b52" }, { ten: "#d9a27c", en: 1, sakal: 1, sac: "#4a3126", bere: "#4b6b3a", kenar: "#38522b" }];
// Hikâyede konuşanlar
export const KONUSAN = { kisi0: { ust: "#6b7f4a", pan: "#3a4350", sac: "#4a3126", ten: "#d9a27c", stil: "kisa", biyik: 1 }, kisi1: { ust: "#a8547a", pan: "#3f3a4a", sac: "#2a1f1c", ten: "#e8b795", stil: "uzun", kirpik: 1 }, kisi2: { ust: "#3f6c90", pan: "#4a4038", sac: "#8a8378", ten: "#efc0a0", stil: "kel", gozluk: 1 }, kisi3: { ust: "#d98a2b", pan: "#3a4350", sac: "#6e3f22", ten: "#c98a62", stil: "kivircik", kirpik: 1 }, kisi4: { ust: "#5a4a7a", pan: "#2b2f38", sac: "#1d1714", ten: "#b97a52", stil: "dik", sakal: 2 }, ...GORUNUS, ece: { ust: "#d98a3a", pan: "#3a4350", ten: "#a9683f", sac: "#241a17", stil: "kivircik", kirpik: 1, goz: "#4a3423", ruj: "#8c3a34", kupe: "#fbf3e2" }, derya: { ust: "#2f7d78", pan: "#4a5a78", ten: "#e8b795", sac: "#8c3f22", stil: "at", toka: "#f2c14e", kirpik: 1, goz: "#4f8f6a", ruj: "#b8504a", cil: 1 }, nermin: { ust: "#7a5a9a", pan: "#3a3f55", ten: "#efc0a0", sac: "#1f1a22", stil: "kut", kirpik: 1, goz: "#3f5f8c", ruj: "#c4473a", yuzBoy: 1.02 }, cayci: { ust: "#fbf3e2", pan: "#3a4350", sac: "#3a2a22", ten: "#d49a70", stil: "kel", biyik: 1, gobek: 1 }, mufettis: { ust: "#a98a5c", pan: "#3a3a3a", sac: "#2b2320", ten: "#e3ab84", stil: "kisa", biyik: 1, sapka: "#4b3a2e" }, mudur: { ust: "#26323a", pan: "#26323a", sac: "#ded8ce", ten: "#efc0a0", stil: "kisa", biyik: 1, gozluk: 1 } };
// Yardımcıların görünüşü, bölge sırasıyla: Tolga, Selim, Ece, Nermin, Zeliha
export const CALISAN = [{ stajyer: true }, { stajyer: true, renk: KONUSAN.selim }, { stajyer: true, kadin: true, renk: KONUSAN.ece }, { stajyer: true, kadin: true, renk: KONUSAN.nermin }, { stajyer: true, kadin: true, renk: KONUSAN.zeliha }];
