// Yere düşen para: her akşam şehrin üç köşesine birkaç Lopa düşer. Haritayı gezen bulur, bulmayan bir şey kaybetmez. Yeri günden türer, kayda yalnız toplananlar yazılır.
import { KROKI, KAGIT, kapiOnu, yolaUzak, yurunur, suslu, tohum } from "./kroki.js";
export const SAYI = 3; const bellek = new Map();
const uygun = (B, L, x, z) => yurunur(B, x, z) && Math.hypot(x - B.yer.atm0[0], z - B.yer.atm0[1]) > 5 && L.every(p => Math.hypot(p.x - x, p.z - z) > 7.5) && B.yollar.every(y => yolaUzak(y, x, z) > y.en / 2 + .62)
  && !Object.keys(B.yer).some(ad => ad.startsWith("atm") && Math.abs(x - B.yer[ad][0]) < 1 && z > B.yer[ad][1] - 2.7 && z < B.yer[ad][1] + 1) && Object.keys(B.yer).every(ad => { const [a, b] = kapiOnu(B, ad); return Math.hypot(a - x, b - z) > 1.2; }) && !B.bina.some(b => Math.abs(x - b.x) < b.en / 2 + .25 && z > b.z - b.der / 2 - (b.alcak ? .3 : 2) && z < b.z + b.der / 2 + .3) && ["agac", "cam", "palmiye", "semsiye", "cali"].every(t => (B[t] ?? []).every(([a, b]) => Math.hypot(a - x, b - z) > .7)) && B.gizli.every(g => Math.hypot(g.x - x, g.z - z) > 1.2);
function yerler(sube, gun) {
  const ad = sube + "/" + gun; if (bellek.has(ad)) return bellek.get(ad); const B = suslu(KROKI[sube]), r = tohum(gun * 7919 + sube * 131 + 5), L = [];
  for (let i = 0; i < 4000 && L.length < SAYI; i++) { const x = (r() * 2 - 1) * (KAGIT.x - 1.2), z = KAGIT.z0 + 1.4 + r() * (KAGIT.z1 - KAGIT.z0 - 2.8); if (uygun(B, L, x, z)) L.push({ x, z }); }
  if (bellek.size > 12) bellek.clear(); bellek.set(ad, L); return L;
}
// al: o gün toplananlar, "bölge/sıra" diye; otobüsle gidip dönmek aynı parayı yeniden çıkarmaz
const gunluk = s => { const y = s.yerde; return y && y.gun === s.gun && Array.isArray(y.al) ? y.al : []; }, alinan = s => gunluk(s).filter(x => typeof x === "string" && x.startsWith(s.sube + "/")).map(x => +x.slice(2));
export const yerdeki = s => { const al = alinan(s); return yerler(s.sube, s.gun).map((p, i) => ({ ...p, alindi: al.includes(i) })); };
export function topla(E, s, i) {
  if (s.evre !== "aksam" && s.evre !== "gece" || !Number.isInteger(i) || i < 0 || i >= yerler(s.sube, s.gun).length || alinan(s).includes(i)) return [];
  s.yerde = { gun: s.gun, al: [...gunluk(s), s.sube + "/" + i] }; const tutar = Math.max(2, Math.round(E.subeler[s.sube].atmler[2].fiyat * .015)); s.para += tutar; return [{ tur: "buldu", tutar, i }];
}
