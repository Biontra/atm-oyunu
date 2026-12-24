// Denge ajanının üç aracı. Hiçbiri ekonomi.json'a yazmaz: okur, kopyada ölçer, öneriyi ayrı dosyaya bırakır.
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs"; import { join } from "node:path";
import { olc, STRATEJI } from "../araclar/strateji.js"; import { ANLAM, BOLUM } from "./sozluk.js";
const adi = (x, i) => x && typeof x === "object" && !Array.isArray(x) ? x.kod ?? x.ad ?? String(i) : String(i);
const cocuklar = x => Array.isArray(x) ? x.map((y, i) => [adi(y, i), y, i]) : Object.entries(x).map(([k, y]) => [k, y, k]);
// "subeler.mahalle.atmler.Okul yanı.fiyat" gibi bir yolu bulur; yanlışsa o noktada geçerli adları söyler.
export function yolBul(E, yol) {
  let x = E, ust, anahtar; const gecen = [];
  for (const p of String(yol).split(".")) { const L = x && typeof x === "object" ? cocuklar(x) : [], c = L.find(([a, , k]) => a === p || String(k) === p);
    if (!c) throw new Error(`"${yol}" bulunamadı: "${gecen.join(".") || "kök"}" altında "${p}" yok. Buradaki adlar: ${L.map(y => y[0]).join(", ") || "(burada bitiyor)"}`);
    ust = x; anahtar = c[2]; x = c[1]; gecen.push(p); }
  return { ust, anahtar, deger: x };
}
export function uygula(E, degisiklikler) {
  const y = structuredClone(E); for (const d of degisiklikler) { const b = yolBul(y, d.yol); if (typeof b.deger !== "number") throw new Error(`"${d.yol}" tek bir sayı değil. ekonomi_oku ile içine bak, sayının tam yolunu ver.`); if (typeof d.yeni !== "number" || !Number.isFinite(d.yeni) || d.yeni < 0) throw new Error(`"${d.yol}" için yeni değer 0 ya da büyük bir sayı olmalı; gelen: ${JSON.stringify(d.yeni)}`); b.ust[b.anahtar] = d.yeni; } return y;
}
const yaprak = (x, yol) => typeof x === "number" ? [[yol, x]] : x && typeof x === "object" ? cocuklar(x).flatMap(([a, y]) => yaprak(y, yol ? yol + "." + a : a)) : [];
const S = (tip, ek) => ({ type: tip, ...ek }), nesne = (properties, required) => ({ type: "object", properties, required, additionalProperties: false });
const DEGISIKLIK = S("array", { minItems: 1, maxItems: 6, description: 'Denenecek sayılar, örnek: [{"yol":"seri_bahsisi","yeni":12}]', items: nesne({ yol: S("string", { description: "ekonomi_oku çıktısındaki tam yol" }), yeni: S("number", { minimum: 0, description: "yeni sayı" }) }, ["yol", "yeni"]) });
const vir = v => v === null || v === undefined ? "varamadı" : v.toFixed(1).replace(".", ","), anahtar = d => JSON.stringify([...d].map(x => [x.yol, x.yeni]).sort());
export const TANIM = [
  { name: "ekonomi_oku", annotations: { readOnlyHint: true }, inputSchema: nesne({ bolum: S("string", { description: 'Bölüm adı, örnek: "oto". Boş bırakılırsa bölümlerin listesi ve temel sayılar gelir.' }) }, []),
    description: "Oyunun ekonomi sayılarını okur (yalnız okuma). Önce bolum vermeden çağır: bölümlerin adını, ne işe yaradığını ve temel sayıları görürsün. Sonra ilgilendiğin bölümü ver: her sayı 'yol = değer (anlamı)' biçiminde gelir. Buradaki yolu denge_olc ve oneri_yaz aynen kabul eder. Para birimi Lopa, süreler saniyedir." },
  { name: "denge_olc", annotations: { readOnlyHint: true }, inputSchema: nesne({ oyuncular: S("array", { minItems: 1, items: S("string", { enum: Object.keys(STRATEJI) }), description: "Hangi oyuncular ölçülsün. Boş bırakılırsa dördü de." }), degisiklikler: DEGISIKLIK, gunluk: S("boolean", { description: "true ise ilk 10 günün orta net kazancı da gelir" }), kalemler: S("boolean", { description: "true ise her bölgede bir günün geliri kalem kalem gelir: prim (müşteri payı), odul, bahsis (seri bahşişi), ekip (çalışanın işi), sube (öbür ATM'ler), mesai, reklam. Bir sayı değişince neden sonuç değişmediğini anlamak için iste." }) }, []),
    description: "Oyunun gerçek kurallarını hızlı oynatır ve her oyuncu tipinin kaçıncı DAKİKADA nereye vardığını verir: ilk satın alma, 3. yükseltme ve beş bölgenin bitişi. degisiklikler verirsen yalnız kopyada dener ve şimdiki hâlle yan yana gösterir; oyunun dosyası değişmez. Bir öneri yazmadan önce aynı değişiklikleri bununla ölçmen gerekir. Bir ölçüm birkaç saniye sürer. Oyuncu hızları varsayımdır, 1 dakikadan küçük farkları gürültü say." },
  { name: "oneri_yaz", annotations: { readOnlyHint: false, destructiveHint: false }, inputSchema: nesne({ baslik: S("string", { minLength: 5, maxLength: 80 }), sorun: S("string", { minLength: 20, description: "Hangi ölçüm neyin dengesiz olduğunu gösteriyor (sayılarla)" }), gerekce: S("string", { minLength: 15, description: "Neden bu sayılar; hangi seçenekleri deneyip neden bıraktın" }), degisiklikler: DEGISIKLIK, risk: S("string", { minLength: 5, description: "Bu değişiklik neyi bozabilir, neyi ölçemedin" }) }, ["baslik", "sorun", "gerekce", "degisiklikler", "risk"]),
    description: "Öneriyi insanın onaylayacağı bir dosyaya yazar. Oyunu DEĞİŞTİRMEZ: uygulamaya bir insan karar verir. Yalnız denge_olc ile birebir aynı değişiklikleri ölçtüysen kabul eder; eski değerleri ve ölçümü dosyaya kendisi ekler. Tek seferde tek sorunu çöz, en az sayıda değişiklik öner." },
];
export function aracKur({ E, klasor, tohum = 12 }) {
  const simdi = {}, olculen = new Map(), olcum = (kim, e) => olc(e, { N: tohum, kim });
  const satir = (ad, etiket, x, gun) => `${ad} | ${etiket} | ${[x.ilkHedef, x.ucuncu, ...x.bolge].map(vir).join(" | ")}${gun ? " | " + x.gunlukNet : ""}`;
  const isle = {
    ekonomi_oku({ bolum }) {
      if (!bolum) return "BÖLÜMLER\n" + Object.entries(BOLUM).map(([a, x]) => `${a}: ${x}`).join("\n") + "\n\nTEMEL SAYILAR (bölüm: genel)\n" + isle.ekonomi_oku({ bolum: "genel" });
      if (!BOLUM[bolum]) throw new Error(`"${bolum}" diye bölüm yok. Bölümler: ${Object.keys(BOLUM).join(", ")}`);
      return (bolum === "genel" ? Object.entries(E).filter(([, x]) => typeof x === "number" || Array.isArray(x) && typeof x[0] === "number").flatMap(([a, x]) => yaprak(x, a)) : yaprak(E[bolum], bolum)).map(([y, v]) => `${y} = ${v}${ANLAM[y] ? ` (${ANLAM[y]})` : ""}`).join("\n");
    },
    denge_olc({ oyuncular = Object.keys(STRATEJI), degisiklikler, gunluk, kalemler }) {
      const yeni = degisiklikler && uygula(E, degisiklikler), eksik = oyuncular.filter(a => !simdi[a]); if (eksik.length) Object.assign(simdi, olcum(eksik, E)); const o = yeni && olcum(oyuncular, yeni);
      if (yeni) { const k = anahtar(degisiklikler), v = olculen.get(k) ?? {}; for (const a of oyuncular) v[a] = { simdi: simdi[a], oneri: o[a] }; olculen.set(k, v); }
      return `Süreler dakika, ${tohum} oyunun ortancası.\noyuncu | hâl | ilk satın alma | 3. yükseltme | ${E.subeler.map(b => b.ad + " biter").join(" | ")}${gunluk ? " | ilk 10 günün orta net kazancı" : ""}\n` + oyuncular.flatMap(a => [satir(a, "şimdi", simdi[a], gunluk), ...(o ? [satir(a, "öneri", o[a], gunluk)] : [])]).join("\n") + (kalemler ? "\n\nBİR GÜNÜN GELİRİ (Lopa, bölge ortalaması)\n" + oyuncular.flatMap(a => [["şimdi", simdi[a]], ...(o ? [["öneri", o[a]]] : [])].flatMap(([h, x]) => x.kalem.map((k, b) => k && `${a} | ${h} | ${E.subeler[b].ad} | ${Object.entries(k).filter(([, v]) => v).map(([n, v]) => `${n} ${v}`).join(", ")}`).filter(Boolean))).join("\n") : "");
    },
    oneri_yaz({ baslik, sorun, gerekce, degisiklikler, risk }) {
      const v = olculen.get(anahtar(degisiklikler)); if (!v) throw new Error("Bu değişiklikler birebir ölçülmedi. Önce denge_olc aracını aynı degisiklikler ile çağır, sonra öneriyi yaz."); uygula(E, degisiklikler); if (!existsSync(klasor)) mkdirSync(klasor, { recursive: true });
      const no = String(1 + Math.max(0, ...readdirSync(klasor).map(f => parseInt(f) || 0))).padStart(2, "0"), dosya = `${no}.json`;
      writeFileSync(join(klasor, dosya), JSON.stringify({ no, baslik, durum: "onay bekliyor", sorun, gerekce, risk, degisiklikler: degisiklikler.map(d => ({ yol: d.yol, eski: yolBul(E, d.yol).deger, yeni: d.yeni })), olcum: v }, null, 2) + "\n");
      return `Öneri ${dosya} olarak yazıldı, insan onayı bekliyor. Oyunda henüz hiçbir şey değişmedi.`;
    },
  };
  return { cagir(ad, girdi = {}) { const t = TANIM.find(x => x.name === ad); if (!t) throw new Error(`"${ad}" diye araç yok. Araçlar: ${TANIM.map(x => x.name).join(", ")}`); const fazla = Object.keys(girdi).filter(k => !t.inputSchema.properties[k]), eksik = t.inputSchema.required.filter(k => girdi[k] === undefined); if (fazla.length || eksik.length) throw new Error(`${ad}: ${fazla.length ? "bilinmeyen alan " + fazla.join(", ") + ". " : ""}${eksik.length ? "eksik alan " + eksik.join(", ") + ". " : ""}Geçerli alanlar: ${Object.keys(t.inputSchema.properties).join(", ")}`); return isle[ad](girdi); } };
}
