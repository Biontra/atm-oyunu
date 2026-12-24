// Hikâye: herkes ATM'yi yapay zekâ sanıyor, içinde insan var. İçerik hikaye-veri.js'te, işleyiş anlati.js'te
import { anlatiKur } from "./anlati.js";
import { GIZLILER, GOREVLER, KAPIDA, KISILER, LAFLAR, SAHNELER, SOZLER } from "./hikaye-veri.js";
export { KISILER };
export const { siradaki, kapida, bekleyen, goruldu, yeter, sec, gorev, isaretler, gorevBasla, gorevBitti, gizli } = anlatiKur({ SAHNELER, GOREVLER, GIZLILER });
// O binanın kapısını açan kişi: haritadaki anahtar bazen kişinin adıdır, bazen binanınki
export const kapidaki = (E, s, yer) => KAPIDA[E.subeler[s.sube].kod]?.[yer] ?? yer;
// Ziyarette söylenen söz. Dostluk arttıkça yeni sözler açılır, açılan söz o gün önce söylenir
export function laf(s, kim) { const L = LAFLAR[kim]; if (!L) return "Hoş geldin."; const d = s.dost[kim] ?? 0, duz = L.filter(x => typeof x === "string"), ozel = L.filter(x => x.dost <= d); return ozel.length && s.gun % 2 ? ozel[Math.floor(s.gun / 2) % ozel.length].soz : duz[(s.gun + kim.length) % duz.length]; }
export const soz = (tur, n) => SOZLER[tur][n % SOZLER[tur].length];
