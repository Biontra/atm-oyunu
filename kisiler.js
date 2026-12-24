// Oyundaki herkesin görünüşü: ten, saç, kıyafet, aksesuar.
// Camdan bakan müşteriler
import { GORUNUS } from "./hikaye-veri.js";
export const KISILER = [
  { ten: "#e3ab84", ust: "#d98a2b", sac: "#3a2a22", stil: "dik", giysi: "kapusonlu", cep: 0, yuzEn: .97, burun: "kucuk" },
  { ten: "#e8b795", ust: "#4f7f74", ust2: "#3b655c", sac: "#d8d2c8", kas: "#a9a196", stil: "topuz", toka: "#a83e32", gozluk: "#7a2f3a", kirpik: 1, kupe: "#f2c14e", kiris: 1, ruj: "#b5484c", goz: "#5c8296", giysi: "hirka", desen: "orgu", ic: "#fbf3e2", icCizgi: "#e9c9b0", yanak: .12, cene: .1, en: .95 },
  { ten: "#a9683f", ust: "#7d5a94", ust2: "#e9c65a", sac: "#241a17", stil: "uzun", kirpik: 1, ruj: "#a33a52", kupe: "#f2c14e", giysi: "tisort", desen: "cizgi", en: .9, yuzEn: .94, cene: .24 },
  { ten: "#e6b08c", ust: "#3f6f9c", ust2: "#1f3f63", sac: "#7a4322", stil: "kisa", sakal: 1, kalin: 1, burun: "uzun", goz: "#4f7f5a", giysi: "gomlek", desen: "kare", en: 1.1 },
  { ten: "#d49a70", ust: "#b8493c", ust2: "#fbf3e2", sac: "#2b201c", bere: "#3f8f86", kenar: "#2f6f68", cil: 1, burun: "kucuk", giysi: "kazak", desen: "orgu", yanak: .1, cene: .1 },
  { ten: "#edc0a0", ust: "#c9a13b", ust2: "#fbf3e2", sac: "#b5562b", stil: "kut", gozluk: "#26323a", cil: 1, kirpik: 1, goz: "#4f8f6a", ruj: "#b8504a", giysi: "tisort", desen: "nokta", en: .9, yuzEn: .96 },
  { ten: "#c98a62", ust: "#5b6b77", sac: "#8d8880", stil: "kel", biyik: 1, sakal: 2, kiris: 1, kalin: 1, burun: "kemer", giysi: "ceket", ic: "#fbf3e2", kravat: "#8c2f2a", en: 1.08, yuzBoy: 1.17, dugme: "#26323a" },
  { ten: "#dba27a", ust: "#c76a8a", sac: "#4a2c20", stil: "at", toka: "#2f9e8f", kirpik: 1, ruj: "#a83a48", kupe: "#fbf3e2", giysi: "gomlek", cep: 1, en: .9, yuzEn: .95, cene: .22, burun: "uzun" },
];
// Boyu pencereye zor yeten çocuklar: rastgele tuşlara basar, harçlığını uzatır
export const COCUK = [
  { cocuk: 1, ten: "#e8b48f", ust: "#d5503b", ust2: "#fbf3e2", sac: "#7a4322", stil: "dik", cil: 1, giysi: "tisort", desen: "cizgi", bere: "#3f6f9c", kenar: "#f2c14e", pervane: "#d5503b" },
  { cocuk: 2, ten: "#a9683f", ust: "#f2c14e", ust2: "#fbf3e2", sac: "#241a17", stil: "cifte", toka: "#d5503b", kirpik: 1, giysi: "tisort", desen: "nokta" },
  { cocuk: 3, ten: "#d49a70", ust: "#4f8f6a", ust2: "#2f6f68", sac: "#2b201c", stil: "kivircik", gozluk: "#a83e32", giysi: "kazak", desen: "orgu" },
  { cocuk: 4, ten: "#edc0a0", ust: "#8a63a8", sac: "#b5562b", stil: "cifte", toka: "#2f9e8f", cil: 1, kirpik: 1, goz: "#4f7f5a", giysi: "kapusonlu" },
].map(o => ({ burun: "kucuk", yanak: .16, cene: .02, yuzBoy: .97, yuzEn: 1.04, en: .74, basBoy: 1.12, gozBoy: 1.16, ...o }));
export const MUFETTIS = { ten: "#d8a27c", ust: "#a08355", ic: "#fbf3e2", sac: "#2b201c", sapka: "#4b3a2e", biyik: 1, kalin: 1, burun: "uzun", giysi: "pardosu", kravat: "#8c2f2a", dugme: "#4b3a2e", en: 1.08, fotr: true };
// Sokakta yürüyenler
export const TIP = [{ ust: "#4f7f74", pan: "#3a4350", sac: "#ded8ce", ten: "#efc0a0", stil: "topuz", gozluk: 1, etek: "#7a5568", canta: "#a83e32", gobek: .5 }, { ust: "#c9a13b", pan: "#4a4038", sac: "#3a2a22", ten: "#d49a70", stil: "kisa", sakal: 1 }, { ust: "#7d5a94", pan: "#2f3a44", sac: "#6e3f22", ten: "#edc0a0", stil: "uzun", canta: "#2f7d5b" }, { ust: "#3f6f9c", pan: "#5b5146", sac: "#241a17", ten: "#b97a52", stil: "kel", biyik: 1, gobek: 1, en: 1.12 }, { ust: "#c76a8a", pan: "#44506b", sac: "#8c3f22", ten: "#e3ab84", stil: "kivircik", atki: "#efe0b8" }, { ust: "#5b8c4a", pan: "#39312b", sac: "#8d8880", ten: "#e6b08c", stil: "kisa", biyik: 1, sapka: "#5b4636", gozluk: 1 }];
// Çantaya göz dikenler
export const HIRSIZ = [{ ten: "#e6b08c", en: .94 }, { ten: "#c98a62", en: 1.16, gobek: 1, biyik: 1, sac: "#1d1714", bere: "#2f4f6b", kenar: "#223b52" }, { ten: "#d9a27c", en: 1, sakal: 1, sac: "#4a3126", bere: "#4b6b3a", kenar: "#38522b" }];
// Hikâyede konuşanlar
export const KONUSAN = { kisi0: { ust: "#6b7f4a", pan: "#3a4350", sac: "#4a3126", ten: "#d9a27c", stil: "kisa", biyik: 1 }, kisi1: { ust: "#a8547a", pan: "#3f3a4a", sac: "#2a1f1c", ten: "#e8b795", stil: "uzun", kirpik: 1 }, kisi2: { ust: "#3f6c90", pan: "#4a4038", sac: "#8a8378", ten: "#efc0a0", stil: "kel", gozluk: 1 }, kisi3: { ust: "#d98a2b", pan: "#3a4350", sac: "#6e3f22", ten: "#c98a62", stil: "kivircik", kirpik: 1 }, kisi4: { ust: "#5a4a7a", pan: "#2b2f38", sac: "#1d1714", ten: "#b97a52", stil: "dik", sakal: 2 }, ...GORUNUS, cayci: { ust: "#fbf3e2", pan: "#3a4350", sac: "#3a2a22", ten: "#d49a70", stil: "kel", biyik: 1, gobek: 1 }, mufettis: { ust: "#a98a5c", pan: "#3a3a3a", sac: "#2b2320", ten: "#e3ab84", stil: "kisa", biyik: 1, sapka: "#4b3a2e" }, mudur: { ust: "#26323a", pan: "#26323a", sac: "#ded8ce", ten: "#efc0a0", stil: "kisa", biyik: 1, gozluk: 1 } };
