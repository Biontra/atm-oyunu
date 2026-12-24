// Olaylar: icadın duyuldukça başına gelenler. Doğru cevabı belli değildir, sonucu günler sonra geri döner. Çizim bilmez
// etki: para katı (M = o bölgenin malzeme parası), merakli, altin, hatir, sir, kir, cita, moda, suphe. sonra: { gun, satirlar, etki }
import * as I from "./icat-kural.js"; import { etkile } from "./anlati.js";
const O = (kod, sart, satirlar, ...secim) => ({ kod, sart, satirlar, secim }), S = (yazi, etki, cevap, sonra) => ({ yazi, etki, cevap, sonra });
export const OLAYLAR = [
  O("ruhsat", s => s.icat.sayi >= 1, [["faks", "ATM'nin içinde izinsiz bir eşya görülmüş. Fotoğrafını yollayın."], ["sen", "Ne yollasam?"]],
    S("Süpürge fotoğrafı yolla", {}, [["sen", "Süpürgenin fotoğrafını yolladım. Güzel çıktı."]], { gun: 2, satirlar: [["faks", "Süpürge uygun bulundu. Bütün ATM'lere bir süpürge yolluyoruz."], ["cayci", "Bakkal da istiyor, bir tane fazla gelirse al."]], etki: { merakli: 8 } }),
    S("Gerçeği yaz", { sir: 1 }, [["sen", "\"İçinde ben varım, icadı da ben yaptım\" yazdım."]], { gun: 2, satirlar: [["faks", "Şaka yazmayın. Makinenin içinde kimse olamaz."], ["sen", "Gerçeği yazdım, inanmadılar."]], etki: { altin: 1 } })),
  O("gazeteci", s => s.icat.tuttu >= 2, [["gazeteci", "Ben gazeteci Aslı. Bu ATM'yi herkes konuşuyor."], ["gazeteci", "Fişe yaz: bunu nasıl yapıyorsun?"]],
    S("\"Yapay zekâ\" yaz", { merakli: 10 }, [["gazeteci", "Demek yapay zekâ. Yarınki gazeteye yetişir."]], { gun: 2, satirlar: [["faks", "Gazetede bizi övmüşler. Yapay zekâmız aferin aldı."], ["sen", "Aferini yapay zekâ aldı, işi ben yaptım."]], etki: { para: .8 } }),
    S("\"Söyleyemem\" yaz", { merakli: 25 }, [["gazeteci", "Söyleyemez misin? Bu daha güzel bir haber!"]], { gun: 2, satirlar: [["gazeteci", "Başlığı attım: \"ATM'nin sırrı ne?\" Kapağı yoklayan çok."], ["sen", "Bugün kapağı içeriden tuttum."]], etki: { merakli: 15, suphe: 1 } })),
  O("kopya", s => s.icat.tuttu >= 3, [["cayci", "Karşı banka senin icadının aynısını yapmış."], ["cayci", "Kapısına da \"ilk bizde\" yazmış."]],
    S("Boş ver, yenisini yap", { cita: -.5 }, [["cayci", "Doğru. Onlar bakar yapar, sen düşünür yaparsın."]], { gun: 3, satirlar: [["cayci", "Onlarınki ikinci gün bozuldu. Müşteri sana döndü."]], etki: { merakli: 30 } }),
    S("Tabela as: \"Aslı burada\"", { para: -.5 }, [["cayci", "Tabelayı ben boyarım. Boya parası senden."]], { gun: 3, satirlar: [["cayci", "Tabelayı gören gelip bakıyor. Boyası biraz aktı."]], etki: { merakli: 18, para: .8 } })),
  O("yatirim", s => s.icat.merakli >= 60, [["kutucu", "İcatlarını dünyaya satacağız. Milyonlar geliyor!"], ["kutucu", "Önce küçük bir masraf var. Bu gece yollaman lazım."]],
    S("Masrafı yolla", { para: -1.5 }, [["kutucu", "Çok akıllısın. Yarın seni ararım."]], { gun: 3, satirlar: [["cayci", "Takım elbiseli adamı kimse bulamıyor. Telefonu da yok."], ["sen", "Param gitti. Bir daha acele ettirene para yok."]], etki: { hatir: 1 } }),
    S("Yollama", {}, [["kutucu", "Fırsatı kaçırdın. Pişman olursun."]], { gun: 3, satirlar: [["cayci", "O adam üç dükkânı dolandırmış. Sana sökmemiş."]], etki: { merakli: 12, altin: 1 } })),
  O("cocuklar", s => s.icat.tuttu >= 2, [["okul", "Çocuklar harçlıklarını birleştirip bana verdi."], ["okul", "\"ATM bize de bir şey yapsın\" diyorlar."]],
    S("Harçlığı geri ver, söz ver", { moda: "cocuk", merakli: 6 }, [["okul", "Çok sevindiler. Şimdi her gün soruyorlar."]], { gun: 4, satirlar: [["okul", "Çocuklar ATM'nin resmini çizdi. İçine bir adam koymuşlar."], ["sen", "Nereden bildiler?"]], etki: { hatir: 1, sir: 1 } }),
    S("Harçlığı al", { para: .6, kir: 1 }, [["okul", "Peki. Onlara ne diyeceğimi düşüneyim."]], { gun: 4, satirlar: [["okul", "Çocuklar artık ATM'nin önünden koşmuyor, yürüyor."]], etki: { merakli: -10 } })),
  O("yuzuk", s => s.gun >= 6, [["sen", "Yuvanın dibinde bir yüzük buldum. İçinde \"Feride\" yazıyor."]],
    S("Sahibini ara, fişe yaz", { hatir: 1 }, [["sen", "Bugünkü bütün fişlerin altına \"Feride, yüzüğün burada\" yazacağım."]], { gun: 2, satirlar: [["cayci", "Feride Hanım geldi. Otuz yıllık yüzüğüymüş, ağladı."], ["cayci", "Sana bir tepsi baklava bıraktı. Ben iki tane yedim."]], etki: { enerji: 30, merakli: 15, altin: 2 } }),
    S("Sat", { para: 1.2, kir: 1 }, [["sen", "Kuyumcu parayı saymadan verdi."]], { gun: 2, satirlar: [["cayci", "Bir kadın üç gündür ATM'nin önünde yere bakıyor."], ["cayci", "Ne aradığını sordum. \"Boş ver, buldum say\" dedi."]], etki: { merakli: -8 } })),
  O("karton", s => s.acikBolge >= 1 && s.gun >= 8, [["okul", "Çocuklar kartondan ATM yapmış, seninkinin yanına koymuş."], ["okul", "İçinde bir kız oturuyor. Para diye yaprak veriyor."]],
    S("Ona bir fiş rulosu ver", { para: -.2 }, [["okul", "Fişlere resim çiziyor. Sırada on çocuk var."]], { gun: 4, satirlar: [["okul", "Öğretmen kıza sormuş: büyüyünce ne olacaksın?"], ["okul", "\"ATM'nin içindeki insan\" demiş. Kimse inanmamış."]], etki: { merakli: 30, sir: 1 } }),
    S("Sıraya gir, para çek", { hatir: 1 }, [["sen", "Akşam sıraya girdim. Üç yaprak verdi. Saydım, tam."]], { gun: 4, satirlar: [["okul", "Yağmur yağdı, karton ATM dağıldı. Kız ağlamadı."], ["okul", "\"Olsun, içi sağlam\" demiş."]], etki: { merakli: 15, altin: 1 } })),
  O("senlik", s => s.icat.raf.length >= 4, [["belediye", "Belediye bu hafta icat şenliği yapıyor. Masan hazır."], ["belediye", "Küçük masa ucuz, büyük masa kalabalık olur."]],
    S("Büyük masa tut", { para: -1.2 }, [["belediye", "Girişte, tam ortada. Herkes görecek."]], { gun: 2, satirlar: [["belediye", "Masanın önünde sıra vardı. En çok seninkini sevdiler."]], etki: { senlik: 9 } }),
    S("Küçük masa tut", { para: -.4 }, [["belediye", "Arkada, çay ocağının yanı. Fena yer değil."]], { gun: 2, satirlar: [["belediye", "Çay almaya gelen masana uğradı. İyi oldu."]], etki: { senlik: 4 } })),
  O("film", s => s.acikBolge >= 2, [["yonetmen", "Yarın ATM'nin önünde soygun çekeceğiz. Film için, korkma."], ["yonetmen", "Makineye de bir söz yazdım. Fişe basar mısın?"]],
    S("Bas: \"Eller yukarı\"", { merakli: 10 }, [["sen", "Fişte \"Eller yukarı\" yazınca hırsız gerçekten kaldırdı."]], { gun: 3, satirlar: [["yonetmen", "Film çıktı. Salon en çok ATM'ye güldü."], ["cayci", "Kahvede üç kere izledik. Sen iki saniye görünüyorsun."]], etki: { para: 1, merakli: 25 } }),
    S("Basma, işine bak", {}, [["yonetmen", "Tamam. Sen her zamanki gibi dur yeter."]], { gun: 3, satirlar: [["yonetmen", "Oyuncak paralar yuvada kalmış. İçeri girmedi, değil mi?"], ["sen", "Girdi. Üçünü ayıkladım, birini hatıra sakladım."]], etki: { merakli: 6, altin: 1 } })),
  O("akilli", s => s.acikBolge >= 3, [["faks", "Yanınıza insansız, akıllı bir ATM koyduk. İyi geçinin."], ["sen", "Akıllı ATM gece hapşırdı. Makine hapşırır mı?"]],
    S("Kapağına bir çay bırak", { hatir: 1 }, [["sen", "Çayı kapağın önüne bıraktım. Sabah bardak yıkanmıştı."]], { gun: 3, satirlar: [["faks", "Akıllı ATM çok başarılı. Yalnız bizden şeker istiyor, neden?"], ["sen", "Nedenini biliyorum ama yazmadım."]], etki: { merakli: 20, sir: 1, altin: 1 } }),
    S("Duvara üç kere vur", { sir: 1 }, [["sen", "Önce ses çıkmadı. Sonra biri üç kere vurdu."]], { gun: 3, satirlar: [["sen", "Artık her gece duvarı tıklatıyoruz. Üç vuruş \"iyi geceler\" demek."], ["faks", "Akıllı ATM geceleri tıkırdıyor. Güncelleme yolladık."]], etki: { enerji: 20, merakli: 12 } })),
  O("devir", s => s.icat.sayi >= 7, [["yeni", "Ben yan sokaktaki ATM'nin içindeyim. Yeni başladım."], ["yeni", "Bana da bir icat öğretir misin?"]],
    S("Defterini göster", { hatir: 1 }, [["yeni", "Hepsini tek tek yazdım. Sağ ol usta."]], { gun: 3, satirlar: [["yeni", "İlk icadım tuttu! Tabelaya senin adını da yazdım."]], etki: { merakli: 40 } }),
    S("\"Kendin bul\" de", {}, [["yeni", "Peki. Ben de öyle yaparım."]], { gun: 3, satirlar: [["yeni", "Kendim buldum: şapka tutan ATM. Kimse şapka takmıyor."], ["sen", "İlk icadım daha kötüydü, takma kafana."]], etki: { cita: -.5 } })),
  O("hurda", s => s.acikBolge >= 4, [["faks", "Makineniz yirmi yaşına geldi. Üç gün sonra hurdaya gidecek."], ["cayci", "Sen içindeyken mi götürecekler?"]],
    S("Boya, yeni sansınlar", { para: -.3 }, [["cayci", "Fırçasını alan geldi. Kapağın biraz pembe oldu."]], { gun: 3, satirlar: [["faks", "Hurdacı pembe bir makine görüp dönmüş. Eskisini bulamadık."], ["cayci", "Pembe tuttu. Köyde herkes kapısını boyuyor."]], etki: { merakli: 35 } }),
    S("Fişlere yaz: \"Son günüm\"", { hatir: 1 }, [["sen", "Bütün fişlerin altına yazdım: \"Hakkınızı helal edin.\""]], { gun: 3, satirlar: [["muhtar", "Sabah bütün köy makinenin önüne oturdu, kalkmadı."], ["faks", "Hurdacı eli boş döndü. Makine olduğu yerde kalsın."]], etki: { merakli: 50, altin: 2 } })),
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
