// Olaylar: icadın duyuldukça başına gelenler. Doğru cevabı belli değildir, sonucu günler sonra geri döner. Çizim bilmez
// etki: para katı (M = o bölgenin malzeme parası), merakli, altin, hatir, sir, kir, cita, moda, suphe. sonra: { gun, satirlar, etki }
import * as I from "./icat-kural.js"; import { etkile } from "./anlati.js";
const O = (kod, sart, satirlar, ...secim) => ({ kod, sart, satirlar, secim }), S = (yazi, etki, cevap, sonra) => ({ yazi, etki, cevap, sonra });
export const OLAYLAR = [
  O("ruhsat", s => s.icat.sayi >= 1, [["faks", "ATM'de izinsiz icat görülmüş. Fotoğrafını yollayın."]],
    S("Süpürge fotoğrafı yolla", {}, [["sen", "Yolladım, süpürge güzel de çıktı."]], { gun: 2, satirlar: [["faks", "Süpürge uygun. Her ATM'ye yolluyoruz."]], etki: { merakli: 8 } }),
    S("Gerçeği yaz", { sir: 1 }, [["sen", "\"İçinde ben varım\" yazdım."]], { gun: 2, satirlar: [["faks", "Şaka yazmayın. Faks kâğıdı parayla."]], etki: { altin: 1 } })),
  O("gazeteci", s => s.icat.tuttu >= 2, [["gazeteci", "Bu ATM'yi herkes konuşuyor. Nasıl yapıyorsun, yazsana!"]],
    S("\"Yapay zekâ\" yaz", { merakli: 10 }, [["gazeteci", "Demek yapay zekâ! Yarına yetişir."]], { gun: 2, satirlar: [["faks", "Gazete bizi övmüş. Yapay zekâmıza aferin."]], etki: { para: .8 } }),
    S("\"Söyleyemem\" yaz", { merakli: 25 }, [["gazeteci", "Söyleyemez misin? Daha iyi haber!"]], { gun: 2, satirlar: [["gazeteci", "Başlık: \"ATM'nin sırrı ne?\" Kapağı yoklayan yoklayana."]], etki: { merakli: 15, suphe: 1 } })),
  O("kopya", s => s.icat.tuttu >= 3, [["cayci", "Karşı banka senin icadı çalmış, \"ilk bizde\" diyor!"]],
    S("Yenisini yap", { cita: -.5 }, [["cayci", "Çay koyayım, sen düşün."]], { gun: 3, satirlar: [["cayci", "Onlarınki bozuldu, müşteri sana döndü."]], etki: { merakli: 30 } }),
    S("Tabela as: \"Aslı burada\"", { para: -.5 }, [["cayci", "Ben boyarım, boya parası senden."]], { gun: 3, satirlar: [["cayci", "Tabelaya bakan sıraya giriyor, boyası aktı ama."]], etki: { merakli: 18, para: .8 } })),
  O("yatirim", s => s.icat.merakli >= 60, [["kutucu", "İcadını dünyaya satacağız! Masrafı bu gece yolla."]],
    S("Masrafı yolla", { para: -1.5 }, [["kutucu", "Akıllı makinesin. Yarın ararım seni."]], { gun: 3, satirlar: [["cayci", "Takım elbiseli kayıplara karıştı. Paran gitti evladım."]], etki: { hatir: 1 } }),
    S("Yollama", {}, [["kutucu", "Fırsat kaçtı, pişman olursun."]], { gun: 3, satirlar: [["cayci", "O adam üç dükkânı dolandırmış, iyi ki yollamamışsın."]], etki: { merakli: 12, altin: 1 } })),
  O("cocuklar", s => s.icat.tuttu >= 2, [["okul", "Çocuklar harçlık toplamış, \"bize de icat yap\" diyorlar."]],
    S("\"Parasız yaparım\" de", { moda: "cocuk", merakli: 6 }, [["okul", "Sevindiler de şimdi her gün soruyorlar."]], { gun: 4, satirlar: [["okul", "Çocuklar ATM'yi çizip içine adam koymuş."], ["sen", "Nereden bildiler?"]], etki: { hatir: 1, sir: 1 } }),
    S("Harçlığı al", { para: .6, kir: 1 }, [["okul", "Peki. Bir şey uydururum artık."]], { gun: 4, satirlar: [["okul", "Çocuklar harçlığı unutmadı, ATM'ye küstüler."]], etki: { merakli: -10 } })),
  O("yuzuk", s => s.gun >= 6, [["sen", "Para yuvasından yüzük çıktı, içinde \"Feride\" yazıyor."]],
    S("Sahibini ara, fişe yaz", { hatir: 1 }, [["sen", "Fişlere yazdım: \"Feride, yüzüğün burada.\""]], { gun: 2, satirlar: [["cayci", "Feride Hanım baklava bıraktı, iki tanesini yedim yalnız."]], etki: { enerji: 30, merakli: 15, altin: 2 } }),
    S("Sat", { para: 1.2, kir: 1 }, [["sen", "Kuyumcu hiç sormadı, saydı verdi."]], { gun: 2, satirlar: [["cayci", "Bir kadın üç gündür ATM'nin önünde yere bakıyor."]], etki: { merakli: -8 } })),
  O("karton", s => s.acikBolge >= 1 && s.gun >= 8, [["okul", "Çocuklar kartondan ATM yapmış, içindeki kız yaprak veriyor."]],
    S("Fiş rulosu ver", { para: -.2 }, [["okul", "Fişlere resim çiziyor, on çocuk sırada."]], { gun: 4, satirlar: [["okul", "Kız büyüyünce \"ATM'nin içindeki insan\" olacakmış."]], etki: { merakli: 30, sir: 1 } }),
    S("Sıraya gir, para çek", { hatir: 1 }, [["sen", "Üç yaprak verdi. Saydım, tam."]], { gun: 4, satirlar: [["okul", "Karton yağmurda dağıldı, kız üstüne \"bakımda\" yazmış."]], etki: { merakli: 15, altin: 1 } })),
  O("senlik", s => s.icat.raf.length >= 4, [["belediye", "İcat şenliğine masa ayırıyorum, büyüğü kalabalık, küçüğü ucuz."]],
    S("Büyük masa tut", { para: -1.2 }, [["belediye", "Tam girişe koydum seni."]], { gun: 2, satirlar: [["belediye", "Senin masaya yığıldılar, ip çektik."]], etki: { senlik: 9 } }),
    S("Küçük masa tut", { para: -.4 }, [["belediye", "Arkada, çay ocağının yanı."]], { gun: 2, satirlar: [["belediye", "Çaya gelen sana da uğradı."]], etki: { senlik: 4 } })),
  O("film", s => s.acikBolge >= 2, [["yonetmen", "Yarın burada soygun filmi var. Sana replik yazdım, fişe basar mısın?"]],
    S("Bas: \"Eller yukarı\"", { merakli: 10 }, [["sen", "Hırsız fişi okudu, sahiden kaldırdı ellerini."]], { gun: 3, satirlar: [["cayci", "Filmi izledik, sen iki saniye varsın."]], etki: { para: 1, merakli: 25 } }),
    S("Basma", {}, [["yonetmen", "Tamam. Sen öyle dur, yeter."]], { gun: 3, satirlar: [["yonetmen", "Oyuncak paralar sende kaldı. Karışmadı, değil mi?"], ["sen", "Karıştı."]], etki: { merakli: 6, altin: 1 } })),
  O("akilli", s => s.acikBolge >= 3, [["faks", "Yanınıza insansız, akıllı ATM koyduk. İyi geçinin."], ["sen", "Gece hapşırdı o."]],
    S("Kapağına çay bırak", { hatir: 1 }, [["sen", "Sabah bardak yıkanmış duruyordu."]], { gun: 3, satirlar: [["faks", "Akıllı ATM bizden şeker istiyor. Neden?"]], etki: { merakli: 20, sir: 1, altin: 1 } }),
    S("Duvara üç kere vur", { sir: 1 }, [["sen", "Sonra o da üç kere vurdu!"]], { gun: 3, satirlar: [["faks", "Akıllı ATM geceleri tıkırdıyor. Güncelleme yolladık."]], etki: { enerji: 20, merakli: 12 } })),
  O("devir", s => s.icat.sayi >= 7, [["yeni", "Yan sokaktaki ATM'de yeniyim, bir icat öğretsene."]],
    S("Defterini göster", { hatir: 1 }, [["yeni", "Hepsini yazdım, sağ ol usta."]], { gun: 3, satirlar: [["yeni", "İcadım tuttu! Tabelaya senin adını da yazdım."]], etki: { merakli: 40 } }),
    S("\"Kendin bul\" de", {}, [["yeni", "Peki. Buluruz bir şey."]], { gun: 3, satirlar: [["yeni", "Buldum: şapka tutan ATM. Kimse takmıyor."]], etki: { cita: -.5 } })),
  O("hurda", s => s.acikBolge >= 4, [["faks", "Makineniz yirmi yaşında. Üç güne hurdaya gidiyor."], ["cayci", "Sen içindeyken mi?"]],
    S("Boya, yeni sansınlar", { para: -.3 }, [["cayci", "Kapağın biraz pembe oldu evladım."]], { gun: 3, satirlar: [["faks", "Hurdacı pembe makine görüp dönmüş."]], etki: { merakli: 35 } }),
    S("Fişlere yaz: \"Son günüm\"", { hatir: 1 }, [["sen", "Her fişe yazdım: \"Hakkınızı helal edin.\""]], { gun: 3, satirlar: [["muhtar", "Bütün köy önüne oturdu, hurdacı döndü."]], etki: { merakli: 50, altin: 2 } })),
];
const bul = kod => OLAYLAR.find(x => x.kod === kod);
export const yeni = () => ({ gun: 0, bekleyen: [], gordu: [] });
export const ARA = 3; // iki yeni olay arası en az üç akşam
const M = (E, s) => E.icat.malzeme[Math.max(s.sube, s.acikBolge)];
function uygula(E, s, e = {}) {
  const x = s.icat, once = x.merakli; if (e.senlik) x.merakli += Math.round(e.senlik * Math.max(...x.raf.map(r => r.puan), 5)); if (e.merakli) x.merakli = Math.max(0, x.merakli + e.merakli); if (e.cita) x.cita = Math.max(4, Math.min(8, x.cita + e.cita)); if (e.moda) x.moda = e.moda; if (e.suphe && s.hileAcik) s.suphe = Math.min(E.hile.lamba - 1, s.suphe + e.suphe);
  const para = e.para ? Math.round(e.para * M(E, s)) : 0; const en = s.enerji; etkile(E, s, { hatir: e.hatir, sir: e.sir, kir: e.kir, altin: e.altin, enerji: e.enerji, para }); return { merakli: x.merakli - once, para, altin: e.altin ?? 0, enerji: Math.round(s.enerji - en) };
}
// Bu akşam anlatılacak: önce günü gelen sonuç, sonra yeni olay
export function siradaki(E, s) {
  if (!I.acikMi(E, s)) return null; const b = s.olay.bekleyen.find(x => s.gun >= x.gun); if (b) { const c = bul(b.kod).secim[b.i].sonra; return { sonuc: b, satirlar: c.satirlar }; }
  if (s.mudur || s.gun < 4 || s.gun - s.olay.gun < ARA) return null; const bedel = c => c.etki.para < 0 ? Math.round(-c.etki.para * M(E, s)) : 0, x = OLAYLAR.find(x => !s.olay.gordu.includes(x.kod) && x.sart(s) && x.secim.some(c => s.para >= bedel(c))); return x ? { yeni: x.kod, satirlar: x.satirlar, secim: x.secim.map(c => ({ yazi: c.yazi + (bedel(c) ? ` (-${bedel(c)})` : ""), kapali: s.para < bedel(c) })) } : null;
}
export function sec(E, s, kod, i) { const c = bul(kod)?.secim[i]; if (!c || s.olay.gordu.includes(kod)) return null; const r = uygula(E, s, c.etki); s.olay.gordu.push(kod); s.olay.gun = s.gun; s.olay.bekleyen.push({ kod, i, gun: s.gun + c.sonra.gun }); return { ...r, satirlar: c.cevap }; }
export function sonuc(E, s, b) { const i = s.olay.bekleyen.findIndex(x => x.kod === b?.kod && x.i === b.i); /* arada kayıt yeniden yüklenmiş olabilir: nesneye değil içeriğe bakılır */ if (i < 0) return null; s.olay.bekleyen.splice(i, 1); return uygula(E, s, bul(b.kod).secim[b.i].sonra.etki); }
export function dogrula(x) { const y = yeni(); if (!x || typeof x !== "object") return y; y.gun = Number.isFinite(x.gun) && x.gun >= 0 ? x.gun : 0; y.gordu = (Array.isArray(x.gordu) ? x.gordu : []).filter(k => bul(k)); y.bekleyen = (Array.isArray(x.bekleyen) ? x.bekleyen : []).filter(b => b && bul(b.kod) && (b.i === 0 || b.i === 1) && Number.isFinite(b.gun)).map(b => ({ kod: b.kod, i: b.i, gun: b.gun })); return y; }
