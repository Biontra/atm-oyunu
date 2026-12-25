// Akıl hocası Çaycı Hasan. O makinede on bir yıl oturmuş: sıradaki işi söyler, yerini gösterir, hikâyeyi özetler, akşam güne yorum yapar
import { boy, siradaki as siradakiBoy } from "./banka-boy.js"; import * as K from "./kurallar.js";
import { kiralar } from "./yasam.js";
import { hal } from "./anlati.js"; import * as I from "./icat-kural.js"; import { KIME } from "./icat-veri.js";
import { bekleyen as hikayede } from "./hikaye.js";
import { BOLUMLER, GOREVLER, KAPIDA, KISILER, SONLAR, TEMEL } from "./hikaye-veri.js";
const yaz = x => Math.floor(x + 1e-6).toLocaleString("tr-TR"), kucuk = (a, b) => Math.min(a, b);
// Kapıdaki kişinin adı: gece işini veren, hikâyede konuşacak olan ya da binanın sahibi
function kisi(E, s, yer, gorev) { const kod = E.subeler[s.sube].kod, g = gorev && GOREVLER.find(g => g.bolge === kod && g.kapi === yer && !s.gorevler.includes(g.kod)), h = gorev ? null : hikayede(E, s); return KISILER[g?.veren ?? (h?.yer === yer ? h.kim : null) ?? KAPIDA[kod]?.[yer] ?? yer] ?? "Biri"; }
const yemekYeri = (E, s) => { const h = E.yasam.hizmet[E.subeler[s.sube].kod]; return Object.keys(h).find(y => h[y].includes("sofra")) ?? Object.keys(h).find(y => h[y].includes("azik")) ?? null; };
// i: kapılardaki işaretler { yer: "hikaye" | "gorev" }, b: kendi bankasının durumu. Dönen: { kod, yer, satirlar }
export function ogut(E, s, i = {}, b = null) {
  const S = E.subeler[s.sube], son = s.sube === E.subeler.length - 1, L = kiralar(E, s), gec = L.filter(k => k.gecik).sort((a, b) => b.gecik - a.gecik)[0], bekleyen = Object.keys(i).filter(y => i[y] === "hikaye"), ver = (kod, yer, ...satirlar) => ({ kod, yer, satirlar }), benMi = yer => kisi(E, s, yer) === KISILER.cayci;
  if (b?.acik) return son ? ver("banka", "banka", "Bankanın önünde bekliyorlar.", "Kapıyı aç, bir dinle bakalım.") : ver("banka", "otobus", "Bankanda bekleyen var evladım.", "Otobüse bin, Köy'e git.");
  if (s.mudur && !s.banka) return ver("banka_kur", son ? "banka" : "otobus", "Köy'deki eski şube sana kaldı.", son ? "Git, bankanı kur, adını da koy." : "Otobüse bin, Köy'de kendi bankanı kur.");
  const by = !s.canta && siradakiBoy(E, s); if (!gec && by && s.para >= by.fiyat) return ver("banka_boy" + (boy(s) + 1), son ? "banka" : "otobus", `Bankayı büyütelim mi? ${by.ad} için ${yaz(by.fiyat)} Lopa yeter.`, son ? "Kapıdan gir, ustalar sabaha bitirir." : "Otobüse bin, Köy'e git.");
  if (gec) return ver("kira_gec", gec.sahip, `${gec.ad} kirası ${gec.gecik + 1} akşamdır bekliyor.`, gec.gecik > 2 && gec.i ? "ATM'nin fişini çekmişler. Kirayı ver, geri taksınlar." : "Önce oraya uğra, yoksa ATM'nin fişini çekerler.");
  if (K.terfiDurumu(E, s) === "hazir") return ver("otobus", "otobus", son ? "Beş ATM tamam. Otobüse dokun, Genel Müdürlüğe git." : `Beş ATM tamam. Otobüse dokun, sırada ${E.subeler[s.sube + 1].ad} var.`, ...(bekleyen.length ? [benMi(bekleyen[0]) ? "Ama önce çay ocağına uğra, iki laf edelim." : `Ama önce ${kisi(E, s, bekleyen[0])} ile konuş.`] : []));
  if (I.yeterli(s.icat.proje)) return ver("icat_hazir", "atm0", I.dolu(s.icat.proje) >= s.icat.proje.hedef ? "İcadın bitmiş! ATM'ye git, çek örtüyü." : "İcadın yarıyı geçti. Açılır ama biraz daha uğraş derim.", "Komşular ne zaman açılacak diye sorup duruyor.");
  const a = K.atmSirada(E, s), k = K.kartlar(E, s); if (a && s.para >= a.fiyat) return ver("atm", "atm" + s.atm[s.sube], `Paran yetiyor evladım. ${a.ad} boş, oraya ATM kur.`, "Sen uyurken de çalışır o.");
  if (k?.secenek.length && s.para >= k.fiyat) return ver("alet", "dukkan", "Dükkânda sana göre bir alet var, paran da yetiyor.", "Al, yarın elin hızlansın.");
  if (L.length) return ver("kira", L[0].sahip, `Yatmadan kiraları ver. ${L[0].ad} ${yaz(L[0].borc)} Lopa.`, s.acikBolge > 0 || s.atm[0] > 2 ? "Üşenirsen bana sor, çırak dağıtsın." : "Elden ver de iki laf edin, dost olursunuz.");
  if (s.enerji < 55 && !s.azik.length) return ver("ac", yemekYeri(E, s), "Yorgunluktan rengin solmuş, git sıcak bir şey ye.", "Böyle yatarsan yarın elin yavaş olur.");
  if (bekleyen.length) return ver("hikaye", bekleyen[0], benMi(bekleyen[0]) ? "Çay ocağına uğra, anlatacaklarım var." : `${kisi(E, s, bekleyen[0])} seni soruyor, bir uğra.`);
  const g = s.geceGun !== s.gun && s.enerji >= E.yasam.enerji.gece && Object.keys(i).find(y => i[y] === "gorev"); if (g) return ver("gorev", g, `${kisi(E, s, g, true)} bu gece yardım arıyor.`, "Yorulursun ama parası iyi.");
  if (s.jeton > 0) return ver("jeton", "salon", "Jetonun var, oyun salonuna git de bir el oyna.");
  const hedef = [a && [a.fiyat, `${a.ad} için ATM`], k?.secenek.length && [k.fiyat, "yeni alet"]].filter(Boolean).sort((x, y) => x[0] - y[0])[0];
  const n = K.terfiDurumu(E, s) === "alet" ? K.aletEksik(E, s) : 0; if (n) return ver("eksik" + s.sube, null, `Beş ATM tamam. Otobüse binmek için ${n} alet daha al.`, `Sıradaki alet ${yaz(k.fiyat)} Lopa, ${yaz(Math.ceil(k.fiyat - s.para))} eksiğin var. Uyu sen, para birikir.`);
  if (I.acikMi(E, s) && !s.icat.proje && s.para >= I.malzeme(E, s)) return ver("icat", "atm0", s.icat.sayi ? "Defterin boş kaldı, yeni bir icada başlasana." : "O makine hep para mı sayacak? ATM'ye git, bir icat yapalım.", s.icat.moda ? `Bu ara herkes ${KIME[s.icat.moda].toLocaleLowerCase("tr")} için bir şey istiyor.` : "Akşamları da para getirir.");
  return ver("uyku", null, hedef ? `Bugünlük bu kadar. ${yaz(Math.ceil(hedef[0] - s.para))} Lopa daha topla, ${hedef[1]} senin.` : `Burada işin kalmadı. Rekorun ${yaz(s.rekor)} Lopa, yarın kırarsın belki.`, "Git uyu, sabah erken açacaksın.");
}
// İlk kez karşılaştığın şeyde beklemeden seslenir
export function kendiliginden(E, s, i, b) { const o = ogut(E, s, i, b); return o.kod === "uyku" || s.gordu.includes("hoca-" + o.kod) ? null : o; }
export const anlatti = (s, o) => { if (!s.gordu.includes("hoca-" + o.kod)) s.gordu.push("hoca-" + o.kod); };
// Akşam hesabının altındaki tek cümle
const SAKIN = ["Otur evladım, çayın soğuyor.", "Bugün kapağa vuran olmadı, iyi saklandın.", "Kuyruk bitti, uzat ayaklarını.", "Ben ilk haftamda her gün ihtar yerdim.", "Elin alışmış, bakmadan sayıyorsun.", "Yarın yine gelirler, erken yat."];
export function yorum(E, s) {
  const h = s.hesap; if (h.ihtar > 1) return `${h.ihtar} ihtar yemişsin! Basmadan bir oku evladım.`; if (h.cep > 0) return `Cebine ${yaz(h.cep)} Lopa atmışsın, müfettiş görürse hepsini alır.`;
  if (h.rekor) return ["Rekor kırdın, çayın benden!", "Ben on bir yılda böyle gün görmedim.", "Genel Müdürlük duymasın, yarın iki katını ister.", "Rekoru sen kırdın, alkışı makine alacak."][s.gun % 4]; if (h.ihtar) return "Bir ihtardan bir şey olmaz, çayını iç."; if (h.net < 0) return "Bugün kazandığından çok harcamışsın, yarın toparlarsın."; if (s.enerji < 35) return "Ayakta uyuyorsun, bir şey ye de yat.";
  if (s.temizSeri > 2) return `${s.temizSeri} gündür hata yok. Makine olsa bozulurdu.`; return SAKIN[s.gun % SAKIN.length];
}
// "Şimdiye kadar" sayfası: biten bölümler oyuncunun kendi kararına göre tek cümle, sonra sıradaki bölüm
export function ozet(E, s) {
  const ad = i => ({ ad: BOLUMLER[i].ad }), bitti = (b, i) => b.kisi ? s.mudur || i < s.acikBolge : i === 5 ? s.bayrak.includes("banka_acik") : s.sonlar.length > 0, i = BOLUMLER.findIndex((b, i) => !bitti(b, i)), n = i < 0 ? BOLUMLER.length : i, x = BOLUMLER[n], h = x?.kisi ? hal(s, x.kisi) : "yok";
  const soz = b => b.kisi ? [b.soz[hal(s, b.kisi)], b.ek].filter(Boolean).join(" ") : b.soz, son = SONLAR.find(x => x.kod === s.sonlar.at(-1));
  return { temel: TEMEL, biten: BOLUMLER.slice(0, n).map((b, i) => ({ ...ad(i), soz: soz(b) + (i === 6 && son ? " " + son.oldu : "") })), simdi: x ? { ...ad(n), soz: h === "yok" ? null : x.soz[h] } : null };
}
