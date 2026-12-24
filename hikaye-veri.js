// Oyunun bütün yazılı içeriği: saf veri, kural bilmez. Hikâyenin denetimi test/hikaye-veri.test.js. Baştan sona okumak için: node araclar/hikaye-oku.js
export * from "./is-veri.js";
// Kira sahibinin kodu = haritadaki yer anahtarı = ekonomi.json atmler[].sahip. "cayci" hem mahalledeki kahvenin hem sahildeki çay bahçesinin sahibi Hasan.
export const KISILER = {
  sen: "Sen", faks: "Banka, faks", sahip: "Yeni sahip, faks", cayci: "Çaycı Hasan", derya: "Derya", riza: "Pilot Rıza", anne: "Annen Hatice", mudur: "Genel Müdür", mufettis: "Müfettiş", yeni: "Yeni gelen",
  tolga: "Tolga", selim: "Selim", ece: "Ece", nermin: "Nermin", zeliha: "Zeliha",
  talip: "Talip", cetin: "Çetin", tuncer: "Tuncer", kutucu: "Takım elbiseli adam",
  bakkal: "Bakkal Nuri", okul: "Kantinci Sevim", firin: "Fırıncı Zehra", park: "Bekçi Cemal", berber: "Berber Kemal", asci: "Aşçı Bahri", tezgah: "Tezgâhçı Şerif", emlakci: "Emlakçı Sedat",
  saatci: "Saatçi Vahit", cicekci: "Çiçekçi Nazlı", lokanta: "Lokantacı Mesut", belediye: "Memur Fahri", terzi: "Terzi Nihat", bufe: "Büfeci Şenol", kuafor: "Kuaför Levent", magaza: "Mağazacı Suna",
  iskele: "Kaptan Yusuf", balikci: "Balıkçı İdris", dondurma: "Dondurmacı Perihan", plaj: "Cankurtaran Cem",
  ichat: "Güvenlik Sami", taksici: "Taksici Orhan", otopark: "Otoparkçı Turgut", otel: "Otelci Mualla", dishat: "Gümrükçü Meral", bufeci: "Büfeci Kadir", butik: "Butikçi Handan",
  muhtar: "Muhtar Satılmış", degirmen: "Değirmenci Hamdi", saglik: "Ebe Hacer", kooperatif: "Emine Hala", yayla: "Çoban Durmuş", kahveci: "Kahveci Rasim",
  postaci: "Postacı Şükrü", muzeyyen: "Müzeyyen Teyze", calgici: "Çalgıcı Rüştü", gulbahar: "Temizlikçi Gülbahar", gazeteci: "Gazeteci Aslı", yonetmen: "Yönetmen Suat", dekont: "Kedi",
};
// Kapıyı kim açar: kira sahibi olmayan yerler ve anahtarı kişisinden farklı olanlar. Burada yoksa kapının anahtarı kişinin kodudur
export const KAPIDA = {
  mahalle: { kahve: "cayci", lokanta: "asci", dolap: "tezgah", ev: "emlakci" },
  meydan: { kahve: "cayci", berber: "kuafor", dolap: "magaza", ev: "emlakci" },
  sahil: { dolap: "magaza", ev: "emlakci" },
  hava: { bufe: "bufeci", dolap: "butik" },
  koy: { kahve: "kahveci", dolap: "tezgah", ev: "emlakci" },
};
export const GORUNUS = {
  // Kredi masasına gelip başka yerde görünmeyenler
  talip: { ust: "#3f8f86", pan: "#3a4350", sac: "#8c3f22", ten: "#e3ab84", stil: "kivircik", sakal: 1 }, cetin: { ust: "#8a63a8", pan: "#3a4350", sac: "#241a17", ten: "#b97a52", stil: "dik" }, tuncer: { ust: "#5b8c4a", pan: "#4a4038", sac: "#6e3f22", ten: "#d49a70", stil: "kisa", sakal: 1, sapka: "#a08355" }, kutucu: { ust: "#26323a", pan: "#26323a", sac: "#1d1714", ten: "#efc0a0", stil: "kisa", gozluk: 1 },
  selim: { ust: "#d98a2b", pan: "#3a4350", sac: "#241a17", ten: "#b97a52", stil: "dik", sakal: 2 },
  zeliha: { ust: "#5b8c4a", pan: "#4a4038", sac: "#3a2419", ten: "#c98a62", stil: "kivircik", kirpik: 1, goz: "#6b4a2c", ruj: "#a8483f", burun: "genis" },
  anne: { ust: "#a8547a", pan: "#4a4038", sac: "#8d8880", ten: "#e3ab84", stil: "topuz", kirpik: 1, gozluk: 1, etek: "#5b3b73", gobek: .5 },
  riza: { ust: "#fbf3e2", pan: "#26323a", sac: "#5b4636", ten: "#d49a70", stil: "kisa", sakal: 2, kiris: 1, sapka: "#26323a" },
  bakkal: { ust: "#2f7d5b", pan: "#4a4038", sac: "#8d8880", ten: "#e3ab84", stil: "kel", biyik: 1, gobek: 1, gozluk: 1 },
  okul: { ust: "#c76a8a", pan: "#44506b", sac: "#4a2c20", ten: "#edc0a0", stil: "kut", kirpik: 1, gozluk: 1 },
  firin: { ust: "#fbf3e2", pan: "#8c4a2a", sac: "#b5562b", ten: "#edc0a0", stil: "topuz", kirpik: 1, etek: "#c67a2c", gobek: .5 },
  park: { ust: "#4b6b3a", pan: "#39312b", sac: "#2b201c", ten: "#c98a62", stil: "kisa", biyik: 1, sapka: "#38522b" },
  berber: { ust: "#8fb7c9", pan: "#26323a", sac: "#1d1714", ten: "#d49a70", stil: "dik", biyik: 1, kalin: 1 },
  asci: { ust: "#fbf3e2", pan: "#5b5146", sac: "#3a2a22", ten: "#e6b08c", stil: "kisa", gobek: 1, sapka: "#fbf3e2" },
  tezgah: { ust: "#7d5a94", pan: "#2f3a44", sac: "#241a17", ten: "#a9683f", stil: "kivircik", canta: "#c9a13b" },
  emlakci: { ust: "#c9a13b", pan: "#4b3a2e", sac: "#2b201c", ten: "#e3ab84", stil: "kisa", biyik: 1, gozluk: 1 },
  saatci: { ust: "#5b4636", pan: "#3a3a3a", sac: "#ded8ce", ten: "#efc0a0", stil: "kisa", biyik: 1, gozluk: 1, kiris: 1 },
  cicekci: { ust: "#e87fa0", pan: "#4f7f74", sac: "#6e3f22", ten: "#d49a70", stil: "uzun", kirpik: 1, etek: "#4f7f74" },
  lokanta: { ust: "#a83e32", pan: "#2f3a44", sac: "#241a17", ten: "#c98a62", stil: "kel", sakal: 1, gobek: 1 },
  belediye: { ust: "#9aa7b0", pan: "#3a4350", sac: "#7a4322", ten: "#edc0a0", stil: "kisa", gozluk: 1, canta: "#4b3a2e" },
  terzi: { ust: "#5b3b73", pan: "#26323a", sac: "#8d8880", ten: "#e6b08c", stil: "kivircik", biyik: 1, atki: "#f2c14e" },
  bufe: { ust: "#d5503b", pan: "#4a4038", sac: "#3a2a22", ten: "#d9a27c", stil: "dik", gobek: .5 },
  kuafor: { ust: "#26323a", pan: "#26323a", sac: "#f0d9a8", ten: "#efc0a0", stil: "dik", kupe: "#f2c14e" },
  magaza: { ust: "#2f9e8f", pan: "#2f3a44", sac: "#241a17", ten: "#c98a62", stil: "kut", kirpik: 1, ruj: "#a33a52" },
  iskele: { ust: "#1f3f63", pan: "#fbf3e2", sac: "#ded8ce", ten: "#c98a62", stil: "kisa", sakal: 1, sapka: "#26323a" },
  balikci: { ust: "#e9c65a", pan: "#3f6f9c", sac: "#5b4636", ten: "#b97a52", stil: "kisa", sakal: 2, bere: "#2f4f6b", kenar: "#223b52" },
  dondurma: { ust: "#f2b8b0", pan: "#c76a8a", sac: "#b5562b", ten: "#edc0a0", stil: "kivircik", kirpik: 1, etek: "#e87fa0" },
  plaj: { ust: "#d5503b", pan: "#d5503b", sac: "#c9a13b", ten: "#b97a52", stil: "uzun", en: 1.1 },
  ichat: { ust: "#26323a", pan: "#26323a", sac: "#1d1714", ten: "#d9a27c", stil: "kisa", kalin: 1, en: 1.14 },
  taksici: { ust: "#f2c14e", pan: "#3a3a3a", sac: "#8d8880", ten: "#d49a70", stil: "kisa", biyik: 1, gobek: 1, sapka: "#5b4636" },
  otopark: { ust: "#d98a2b", pan: "#3a4350", sac: "#2b201c", ten: "#e3ab84", stil: "kel", sakal: 2 },
  otel: { ust: "#8c2f2a", pan: "#26323a", sac: "#ded8ce", ten: "#efc0a0", stil: "topuz", kirpik: 1, kupe: "#fbf3e2", etek: "#26323a" },
  dishat: { ust: "#3b655c", pan: "#26323a", sac: "#3a2a22", ten: "#e8b795", stil: "at", kirpik: 1, gozluk: 1 },
  bufeci: { ust: "#4f8fa8", pan: "#4a4038", sac: "#5b4636", ten: "#e6b08c", stil: "kivircik", biyik: 1 },
  butik: { ust: "#26323a", pan: "#26323a", sac: "#8d8880", ten: "#edc0a0", stil: "kut", kirpik: 1, ruj: "#a83a48", kupe: "#f2c14e", atki: "#c9a13b" },
  muhtar: { ust: "#a08355", pan: "#4b3a2e", sac: "#ded8ce", ten: "#c98a62", stil: "kisa", biyik: 1, gobek: 1, sapka: "#4b3a2e" },
  degirmen: { ust: "#fbf3e2", pan: "#a08355", sac: "#ded8ce", ten: "#e8b795", stil: "dik", biyik: 1, en: 1.12 },
  saglik: { ust: "#fbf3e2", pan: "#4f8fa8", sac: "#7a4322", ten: "#d49a70", stil: "topuz", kirpik: 1, canta: "#d5503b" },
  kooperatif: { ust: "#7d5a94", pan: "#4a4038", sac: "#8d8880", ten: "#e3ab84", stil: "topuz", gozluk: 1, etek: "#5b3b73", gobek: .5 },
  yayla: { ust: "#8c6a45", pan: "#5b5146", sac: "#4a3126", ten: "#b97a52", stil: "kivircik", sakal: 1, bere: "#a83e32", kenar: "#7a2f28" },
  kahveci: { ust: "#4f7f74", pan: "#3a3a3a", sac: "#3a2a22", ten: "#d9a27c", stil: "kel", biyik: 1 },
  postaci: { ust: "#3f6f9c", pan: "#1f3f63", sac: "#8d8880", ten: "#e6b08c", stil: "kisa", biyik: 1, sapka: "#1f3f63", canta: "#8c4a2a" },
  muzeyyen: { ust: "#8a63a8", pan: "#3a4350", sac: "#fbf3e2", ten: "#efc0a0", stil: "topuz", gozluk: 1, etek: "#7a5568", kiris: 1 },
  calgici: { ust: "#a83e32", pan: "#2b201c", sac: "#241a17", ten: "#a9683f", stil: "uzun", biyik: 1, atki: "#f2c14e" },
  yeni: { ust: "#c9a13b", pan: "#3a4350", sac: "#7a4322", ten: "#e8b48f", stil: "dik", canta: "#8c4a2a" },
  yonetmen: { ust: "#26323a", pan: "#5b4636", sac: "#8d8a86", ten: "#d9a27c", stil: "uzun", sakal: 1, gozluk: 1, sapka: "#a83e32" },
  gazeteci: { ust: "#c9a13b", pan: "#26323a", sac: "#241a17", ten: "#d9a27c", stil: "kut", kirpik: 1, gozluk: 1, ruj: "#a83a48", canta: "#8c4a2a" },
  gulbahar: { ust: "#2f9e8f", pan: "#2f6f68", sac: "#2b201c", ten: "#c98a62", stil: "at", kirpik: 1, bere: "#f2c14e", kenar: "#c9a13b" },
};

// ---- Hikâye tek çizgi: banka "makinelerimiz yapay zekâ" der, hepsinin içinde insan saklıdır. Her yerde böyle bir kişiyle tanışırsın; ya yardım edersin ya bankanın dediğini yaparsın
// Karar bayrağı "yardim_kişi" ya da "zarar_kişi". soz: "Şimdiye kadar" sayfasındaki tek cümle; baris: önce zarar verip kendi bankanda gönlünü aldıysan, yok: karar vermeden geçtiysen
export const TEMEL = "Banka \"makinelerimiz yapay zekâ\" diyor. Aslında içlerinde insan saklı, biri de sensin.";
export const BOLUMLER = [
  { ad: "Kutudaki adam", bolge: "mahalle", kisi: "cayci", soz: { yardim: "Hasan'ın sildiği borçların listesini bankaya vermedin. Kimse eski borcunu ödemedi.", zarar: "Listeyi bankaya verdin. Banka, Hasan'ın sildiği borçları sokaktan zorla geri aldı.", baris: "Hasan'ın listesini bankaya verdin. Sonra özür dileyip onu yanına aldın.", yok: "Banka Hasan'ın listesini istedi. Karar vermeden gittin." } },
  { ad: "Kuledeki saatçi", bolge: "meydan", kisi: "saatci", soz: { yardim: "Banka Vahit'i kuleden çıkaracaktı. \"Saat doğru\" yazdın, işinde kaldı.", zarar: "Bankaya Vahit'in saati geri kalıyor diye yazdın. Onu kuleden çıkardılar.", baris: "Vahit senin yüzünden kuleden çıkarıldı. Sonra özür dileyip onu yanına aldın.", yok: "Banka Vahit'i kuleden çıkarmak istedi. Karar vermeden gittin." } },
  { ad: "Makinenin sesi", bolge: "sahil", kisi: "derya", soz: { yardim: "Derya'nın sesini kaydetmedin, cezayı sen ödedin. Derya işinde kaldı.", zarar: "Derya'nın sesini kaydedip bankaya verdin. Onu işten çıkardılar.", baris: "Derya'nın sesini bankaya verdin. Sonra özür dileyip onu yanına aldın.", yok: "Banka Derya'nın sesini istedi. Karar vermeden gittin." } },
  { ad: "Uyumayan pilot", bolge: "hava", kisi: "riza", soz: { yardim: "Uykusuz pilot Rıza'nın otel parasını ödedin. Sonunda uyudu.", zarar: "Uykusuz pilot Rıza'ya otel parası vermedin. Uçağı yanlış şehre indirdi.", baris: "Rıza'ya havalimanında yardım etmedin. Sonra özür dileyip ona yatak aldın.", yok: "Pilot Rıza uykusuzdu. Karar vermeden gittin." }, ek: "Banka da bütün ATM'lere gerçek yapay zekâ koyacağını duyurdu." },
  { ad: "Annemin köyü", bolge: "koy", kisi: "anne", soz: { yardim: "Köy şubesini kapatacak yalan raporu yazmadın. Şube açık kaldı.", zarar: "Yalan rapor yazdın, köy şubesi kapandı. Annen bankaya altmış kilometre yol gidiyor.", baris: "Yalan rapor yazdın, köy şubesi kapandı. Sonra bütün köyden özür diledin.", yok: "Banka köy şubesi için rapor istedi. Karar vermeden gittin." } },
  { ad: "Faksları yazan", soz: "Faksları Genel Müdür yazıyormuş. Banka satıldı, hepiniz kovuldunuz, köy şubesi sana kaldı." },
  { ad: "Kapağı olmayan banka", soz: "Köy'de kimsenin saklanmadığı kendi bankanı açtın." },
];
// kapi varsa o binada ünlem durur, yoksa kendiliğinden açılır. "sabah": yeni yere varınca genelgeden önce. Harita sahneleri buradaki sırayla, akşam başına bir tane gelir
const SN = (ad, bolge, yer, kosul, satirlar, ek) => ({ ad, bolge, yer, kosul, satirlar, ...ek });
const KARAR = (kim, ...x) => ({ sonra: x, yok: ["yardim_" + kim, "zarar_" + kim] });
export const SAHNELER = [
  // 1. Kutudaki adam: Çaycı Hasan
  SN("ilk", "mahalle", "acilis", {}, [["faks", "İşe hoş geldin. ATM'nin içinde oturup parayı elinle vereceksin."], ["faks", "Yapay zekâ pahalı geldi, yerine seni oturttuk. Müşteri bilmesin."], ["sen", "Yani beni makine sanacaklar. Sesimi çıkarmayayım."]]),
  SN("cayci", "mahalle", "harita", {}, [["cayci", "Ben Hasan, karşıdaki çaycıyım. Korkma, içeride olduğunu biliyorum."], ["cayci", "Senden önce bu ATM'nin içinde on bir yıl ben oturdum."], ["cayci", "Banka bu sokakta beş ATM istiyor. Her birine bir insan oturtacak."], ["cayci", "Paran yettikçe yenisini kur, kazancından pay al. Takılırsan bana sor."]], { etki: { sir: 1 } }),
  SN("m_karar", "mahalle", "harita", { atm: 2, ...KARAR("cayci", "cayci") }, [["cayci", "Ben ATM'deyken parası olmayanların borcunu sildim."], ["cayci", "Banka öğrenince beni kovdu. Listeyi taburenin altına sakladım."], ["faks", "Hasan'ın sildiği borçların listesini bul, bize yolla."], ["cayci", "Yollarsan bu insanlardan o parayı zorla geri alırlar."]], { kapi: "kahve", secim: [
    { yazi: "Listeyi yolla (+60)", satirlar: [["faks", "Liste geldi. Hesabına 60 Lopa yatırdık."], ["cayci", "Onlara ne diyeceğim şimdi? Yarın hepsinin kapısını çalacaklar."]], etki: { para: 60, kir: 1, bayrak: "zarar_cayci" } },
    { yazi: "\"Liste yok\" yaz", satirlar: [["faks", "Liste yoksa kimseden para isteyemeyiz. Konu kapandı."], ["cayci", "Eline sağlık. Bu gece bütün sokak rahat uyur."]], etki: { hatir: 1, bayrak: "yardim_cayci", dost: { cayci: 2 } } }] }),
  SN("m_sonuc_a", "mahalle", "harita", { atm: 3, sonra: ["cayci"], bayrak: ["zarar_cayci"] }, [["cayci", "Banka listedeki herkesin kapısını çaldı, eski borçları topladı."], ["cayci", "Listeyi benim verdiğimi sanıyorlar. Kimse kahveye gelmiyor."]], { kapi: "kahve" }),
  SN("m_sonuc_b", "mahalle", "harita", { atm: 3, sonra: ["cayci"], bayrak: ["yardim_cayci"] }, [["cayci", "Banka listeyi bulamadı. Kimse eski borcunu ödemeyecek."], ["cayci", "Bugün bütün sokak kahvedeydi. Senin de çayın hazır."]], { kapi: "kahve" }),
  SN("m_veda", "mahalle", "harita", { atm: 5, acik: 0, sonra: ["cayci"], yok: ["zarar_cayci"] }, [["cayci", "Beş ATM tamam. Banka seni şimdi Meydan'a yollar."], ["cayci", "Oradaki saat kulesinin içinde Vahit oturuyor. Ona selam söyle."]], { kapi: "kahve" }),
  SN("m_veda_z", "mahalle", "harita", { atm: 5, acik: 0, sonra: ["cayci"], bayrak: ["zarar_cayci"] }, [["cayci", "Beş ATM tamam. Banka seni şimdi Meydan'a yollar."], ["cayci", "Oradaki saat kulesinin içinde Vahit var. Onun da başını yakma."]], { kapi: "kahve" }),

  // 2. Kuledeki saatçi: Vahit
  SN("d_varis", "meydan", "sabah", { subeGun: 1, acik: 1 }, [["faks", "Meydan'a da beş ATM kuracaksın. Oradaki saat kulesi de bizim."], ["faks", "Soran olursa \"kule otomatik\" de. Kimse içine bakmasın."], ["sen", "Benim için de \"yapay zekâ\" diyorlar."]]),
  SN("d_vahit", "meydan", "harita", {}, [["saatci", "Ben Vahit, saatçiyim. Herkes bu kuleyi otomatik sanıyor."], ["saatci", "Oysa kırk yıldır akreple yelkovanı içeriden elimle döndürüyorum."], ["sen", "Ben de ATM'nin içindeyim. Demek yalnız değilmişim."]], { kapi: "saatci", etki: { sir: 1 } }),
  SN("d_karar", "meydan", "harita", { atm: 2, ...KARAR("saatci", "d_vahit") }, [["faks", "Kuledeki Vahit yaşlandı. Saat geri kalıyorsa bize yaz."], ["faks", "Onu çıkarıp kuleye akıllı saat takacağız."], ["saatci", "Saat geri kalmıyor. Öyle yazarsan işimden olurum."]], { kapi: "saatci", secim: [
    { yazi: "\"Geri kalıyor\" yaz (+120)", satirlar: [["faks", "Haber verdiğin için 120 Lopa yatırdık."], ["saatci", "Kırk yılda bir dakika şaşmadı. Eşyamı toplayayım."]], etki: { para: 120, kir: 1, bayrak: "zarar_saatci" } },
    { yazi: "\"Saat doğru\" yaz", satirlar: [["faks", "Emin olmak için yarın birini yollayacağız."], ["saatci", "Yollasınlar. Bu saat kırk yılda bir dakika şaşmadı."]], etki: { hatir: 1, bayrak: "yardim_saatci", dost: { saatci: 2 } } }] }),
  SN("d_sonuc_a", "meydan", "harita", { atm: 3, sonra: ["d_vahit"], bayrak: ["zarar_saatci"] }, [["saatci", "Beni çıkardılar, kuleye akıllı saat taktılar."], ["saatci", "Akıllı saat ilk gün bozuldu. Bugün herkes işe geç kaldı."]], { kapi: "saatci" }),
  SN("d_sonuc_b", "meydan", "harita", { atm: 3, sonra: ["d_vahit"], bayrak: ["yardim_saatci"] }, [["saatci", "Bankadan biri geldi, kol saatini kuleyle karşılaştırdı."], ["saatci", "Onunki geri kalmış. Kuleye bakıp düzeltti, gitti."]], { kapi: "saatci" }),
  SN("d_veda", "meydan", "harita", { atm: 5, acik: 1, sonra: ["d_vahit"], yok: ["zarar_saatci"] }, [["saatci", "Sıradaki yerin Sahil. Oradaki ATM'ler konuşuyor."], ["saatci", "Herkes kayıt sanıyor ama konuşan Derya. Gidince bir uğra."]], { kapi: "saatci" }),
  SN("d_veda_z", "meydan", "harita", { atm: 5, acik: 1, sonra: ["d_vahit"], bayrak: ["zarar_saatci"] }, [["saatci", "Artık kulede değilim, dükkânda saat tamir ediyorum."], ["saatci", "Sahil'deki ATM'lerin sesi Derya. Onu da işinden etme."]], { kapi: "saatci" }),

  // 3. Makinenin sesi: Derya
  SN("s_varis", "sahil", "sabah", { subeGun: 1, acik: 2 }, [["faks", "Sahil'deki ATM'ler konuşur. Müşteriler sesi yapay zekâ sanıyor."], ["sen", "Biri \"kartınızı alınız\" dedi. Sesi hiç makineye benzemiyor."]]),
  SN("s_derya", "sahil", "harita", {}, [["derya", "Ben Derya. ATM'de \"kartınızı alınız\" diyen benim."], ["sen", "Ben de ATM'nin içinde oturuyorum ama sesim çıkmıyor."], ["derya", "Ben sekiz yıldır susmadım. Herkes beni kayıt sanıyor."]], { kapi: "cayci", etki: { sir: 1 } }),
  SN("s_karar", "sahil", "harita", { atm: 2, para: 80, ...KARAR("derya", "s_derya") }, [["derya", "Banka sesimi kaydettirecek. Kayıt bitince beni çıkaracaklar."], ["faks", "Derya'nın sesini sen kaydet, bize yolla. Karşılığı 300 Lopa."], ["derya", "Karar senin. Kaydedersen yarın işsizim."]], { kapi: "cayci", secim: [
    { yazi: "Sesini kaydet (+300)", satirlar: [["faks", "Kayıt geldi. Hesabına 300 Lopa yatırdık."], ["derya", "Son cümlem \"hoşça kalın\" oldu. Hoşça kal."]], etki: { para: 300, kir: 1, bayrak: "zarar_derya" } },
    { yazi: "\"Cihaz bozuk\" yaz (-80)", satirlar: [["faks", "Cihazı sana sağlam verdik. Hesabından 80 Lopa ceza kestik."], ["derya", "Cihaz sapasağlam, biliyorum. O cezayı benim için ödedin."]], etki: { para: -80, hatir: 1, bayrak: "yardim_derya", dost: { derya: 2 } } }] }),
  SN("s_sonuc_a", "sahil", "harita", { atm: 3, sonra: ["s_derya"], bayrak: ["zarar_derya"] }, [["derya", "Beni çıkardılar. ATM'lerde artık kaydım konuşuyor."], ["derya", "Bugün para çektim. Kendi sesim bana \"iyi günler\" dedi."]], { kapi: "cayci" }),
  SN("s_sonuc_b", "sahil", "harita", { atm: 3, sonra: ["s_derya"], bayrak: ["yardim_derya"] }, [["derya", "Banka yeni cihaz almadı, kayıttan vazgeçti. İşimde kaldım."], ["derya", "Bugün bir müşteri ATM'ye teşekkür etti. Çok sevindim."]], { kapi: "cayci" }),
  SN("s_veda", "sahil", "harita", { atm: 5, acik: 2, sonra: ["s_derya"], yok: ["zarar_derya"] }, [["derya", "Sıradaki yerin Havalimanı. Uçakları otomatik pilot uçuruyor."], ["derya", "Otomatik pilotun adı Rıza. Benden selam söyle."]], { kapi: "cayci" }),
  SN("s_veda_z", "sahil", "harita", { atm: 5, acik: 2, sonra: ["s_derya"], bayrak: ["zarar_derya"] }, [["derya", "Sıradaki yerin Havalimanı. Uçakları otomatik pilot uçuruyor."], ["derya", "Otomatik pilotun adı Rıza. Onu da benim gibi işsiz bırakma."]], { kapi: "cayci" }),

  // 4. Uyumayan pilot: Rıza. Büyük haber burada gelir
  SN("h_varis", "hava", "sabah", { subeGun: 1, acik: 3 }, [["faks", "Bankanın para taşıyan uçakları da var."], ["faks", "Onları otomatik pilot uçurur. Ne yorulur ne uyur."]]),
  SN("h_tanis", "hava", "harita", {}, [["riza", "Ben Rıza. Otomatik pilot dedikleri benim."], ["riza", "İki gündür uyumadım. \"Makine uyumaz\" deyip mola vermiyorlar."], ["sen", "Ben ATM'de çalışıyorum. Bana da \"makine acıkmaz\" diyorlar."]], { kapi: "otel", etki: { sir: 1 } }),
  SN("h_karar", "hava", "harita", { atm: 2, para: 200, ...KARAR("riza", "h_tanis") }, [["riza", "Gözlerim kapanıyor. Otelde oda 200 Lopa, bende o para yok."], ["faks", "Pilotumuz bu gece de uçacak. Sen karışma."]], { kapi: "otel", secim: [
    { yazi: "Otel parasını ver (-200)", satirlar: [["riza", "Bu gece uçmuyorum. Sabaha kadar uyuyacağım, sağ ol."]], etki: { para: -200, hatir: 1, bayrak: "yardim_riza", dost: { riza: 2 } } },
    { yazi: "Para verme", satirlar: [["riza", "Ne yapalım, bir kahve içip yine uçarım."]], etki: { bayrak: "zarar_riza" } }] }),
  SN("h_sonuc_a", "hava", "harita", { atm: 3, sonra: ["h_tanis"], bayrak: ["zarar_riza"] }, [["riza", "Uykusuzluktan uçağı yanlış şehre indirdim."], ["riza", "Kimseye bir şey olmadı ama banka maaşımı kesti."]], { kapi: "otel" }),
  SN("h_sonuc_b", "hava", "harita", { atm: 3, sonra: ["h_tanis"], bayrak: ["yardim_riza"] }, [["riza", "On iki saat uyudum. Kendime geldim."], ["riza", "Uçmadım diye bir günlük maaşımı kestiler. Yine de değdi."]], { kapi: "otel" }),
  SN("h_haber", "hava", "harita", { atm: 4, sonra: ["h_tanis"] }, [["faks", "Yapay zekâ ucuzladı. ATM'lere de uçaklara da gerçeğini koyacağız."], ["faks", "İçeride saklanan herkes işten çıkacak."], ["riza", "Yani ben, sen, hepimiz."]], { kapi: "otel" }),
  SN("h_veda", "hava", "harita", { atm: 5, acik: 3, sonra: ["h_tanis"], yok: ["zarar_riza"] }, [["riza", "Hepimizi çıkaracaklar. Sen niye hâlâ ATM kuruyorsun?"], ["sen", "Son yer benim köyüm. Annem orada, onu göreceğim."]], { kapi: "otel" }),
  SN("h_veda_z", "hava", "harita", { atm: 5, acik: 3, sonra: ["h_tanis"], bayrak: ["zarar_riza"] }, [["riza", "Sıradaki yer senin köyünmüş. Onlara da mı yardım etmeyeceksin?"], ["sen", "Annem orada yaşıyor. Onu yarı yolda bırakmam."]], { kapi: "otel" }),

  // 5. Annemin köyü: Hatice
  SN("k_varis", "koy", "sabah", { subeGun: 1, acik: 4 }, [["faks", "Son yerin burası. Köy'e de beş ATM kur."], ["sen", "Burası benim köyüm. Annem beni banka müdürü sanıyor."]]),
  SN("k_anne", "koy", "harita", {}, [["anne", "Oğlum, hoş geldin! Müdür olduğunu bütün köye anlattım."], ["sen", "Anne, ben müdür değilim. ATM'nin içinde oturuyorum."], ["anne", "Olsun. İçerisi soğuksa sana yelek öreyim."]], { kapi: "kooperatif", etki: { sir: 1 } }),
  SN("k_karar", "koy", "harita", { atm: 2, ...KARAR("anne", "k_anne") }, [["anne", "Banka bizim köyün şubesini kapatacakmış."], ["anne", "En yakın şube altmış kilometre ötede. Yaşlılar nasıl gitsin?"], ["faks", "\"Köy şubesine kimse gelmiyor\" diye rapor yaz. Karşılığı 500 Lopa."], ["anne", "Kimse gelmiyor mu? Her sabah kapıda sıra var."]], { kapi: "kooperatif", secim: [
    { yazi: "Raporu yaz (+500)", satirlar: [["faks", "Rapor geldi. Şubeyi kapatıyoruz, hesabına 500 Lopa yatırdık."], ["anne", "Demek yazdın. Ben yine de yemeğini ayırdım."]], etki: { para: 500, kir: 1, bayrak: "zarar_anne" } },
    { yazi: "\"Her gün sıra var\" yaz", satirlar: [["faks", "O zaman para da yok. Şube şimdilik açık kalsın."], ["anne", "Eline sağlık oğlum. Gidip komşulara haber vereyim."]], etki: { hatir: 1, bayrak: "yardim_anne", dost: { anne: 2 } } }] }),
  SN("k_sonuc_a", "koy", "harita", { atm: 3, sonra: ["k_anne"], bayrak: ["zarar_anne"] }, [["anne", "Şubeyi kapattılar, tabelasını söküp götürdüler."], ["anne", "Raporu senin yazdığını kimseye söylemedim."]], { kapi: "kooperatif" }),
  SN("k_sonuc_b", "koy", "harita", { atm: 3, sonra: ["k_anne"], bayrak: ["yardim_anne"] }, [["anne", "Şube kapanmadı. Köylü sana dua ediyor."], ["anne", "Muhtar sana bir çuval un yolladı. ATM'ye sığmaz dedim."]], { kapi: "kooperatif" }),
  SN("k_veda", "koy", "harita", { atm: 5, sonra: ["k_anne"] }, [["faks", "Beş yerin ATM'leri de tamam. Genel Müdürlüğe gel."], ["anne", "Genel Müdürlük soğuk olur. Ördüğüm yeleği giy de git."]], { kapi: "kooperatif" }),

  // 6. Faksları yazan: Genel Müdür. İkisi peş peşe. Bundan sonraki faksları bankayı satın alan yeni sahip yazar
  SN("son", "her", "final", { mudur: true }, [["sen", "Genel Müdürlüğe geldim. Koca binada tek bir adam oturuyor."], ["mudur", "Genel Müdür benim. Faksları ben yazıyorum, beni makine sanıyorlar."], ["sen", "Siz de saklanıyormuşsunuz. Hasan'ı da siz mi kovdunuz?"], ["mudur", "Evet, çok pişmanım. Yoruldum artık, yerime sen geç."]]),
  SN("kutu", "her", "final", { mudur: true, sonra: ["son"] }, [["sahip", "Bankayı ben satın aldım. Hepinizin yerine yapay zekâ koyuyorum."], ["mudur", "Bu faksı ben yazmadım. Demek beni de çıkardılar."], ["sahip", "Tazminatın 800 Lopa. Köy şubesiyle ATM'ler para etmez, sende kalsın."], ["sen", "O şubede kendi bankamı açacağım. Orada kimse saklanmayacak."]], { etki: { para: 800, bayrak: "banka_acik" } }),
];

// ---- Dükkânda kısa konuşma, hikâye taşımaz. İlk dördü hep, { dost } olanlar o dostluktan sonra
export const LAFLAR = {
  cayci: ["Çay demde. Otur, iki dakika dinlen.", "Kapağın menteşesini yağla. Gıcırdarsa duyarlar.", "Şeker bitti. Bugün çaylar şekersiz.", "Salonda biri rekor kırdı, bütün kahve alkışladı.", "Yüzün solmuş. Bir şey ye de öyle git.", { dost: 2, soz: "Bu bardak senin. Kimseye vermem." }, { dost: 3, soz: "Kutudaki tabure benden kalma. Bir ayağı kısadır." }, { dost: 5, soz: "On bir yılda kutuya bir tek Bakkal Nuri selam verdi." }, { dost: 7, soz: "Başın sıkışırsa kapağa üç kere vur, duyarım." }, { dost: 9, soz: "Oğlum olsa senin gibi olsun isterdim." }],
  bakkal: ["Ekmek taze, sabah geldi.", "Süt bitti. Akşama yenisi gelir.", "Poşet ister misin? Paralı ama ucuz.", "Bozuk param kalmadı. Sende var mı?", { dost: 3, soz: "Geçen para üstü yerine sakız verdim. Hakkını helal et." }, { dost: 7, soz: "Paran yoksa sonra verirsin. Sana güveniyorum." }],
  okul: ["Zil çalınca burada durma, çocuklar koşarak gelir.", "Tost bitti. Son ikisini öğretmenler aldı.", "Çocuklar ATM'ye karne sokmuş. Notları kötüymüş.", "Bugün sınav var. Herkes ikişer çikolata aldı.", { dost: 3, soz: "Sana gazoz ayırdım. Dolabın arkasında." }],
  firin: ["Poğaça sıcak, elini yakma.", "Dört buçukta kalktım. Un taşımaktan belim ağrıyor.", "Akşam ekmeği yeni çıktı.", "Simitleri bakkala yolladım, oradan al.", { dost: 3, soz: "Sana iki poğaça ayırdım. Kimseye söyleme." }],
  park: ["Çimlere basma, yeni ektim.", "Düdüğüm bozuldu, artık bağırıyorum.", "Dün gece bankta uyuyakalmışım. Bekçiyim bir de.", "Salıncakta sıra var. Büyükler inmiyor.", { dost: 3, soz: "Gece geçerken ıslık çal, seni tanıyayım." }],
  berber: ["Otur, enseni düzelteyim.", "Yanları kısaltalım, yüzün açılır.", "Maç kaç kaç bitti, biliyor musun?", "Yeni kolonya geldi, limonlu.", { dost: 3, soz: "Sana sıra yok. Gel, hemen otur." }],
  asci: ["Çorba sıcak. Tabağı ağzına kadar doldurdum.", "Pilav az kaldı, acele et.", "Bugün kuru fasulye var. Yanında turşu bedava.", "Afiyet olsun. Tabağı bırakma, yeniden doldurayım.", { dost: 3, soz: "Pilavın altına bir köfte sakladım. Senin için." }],
  tezgah: ["Hepsi yeni geldi, dokun bak.", "Bu şapka sana olur. Olmazsa değiştiririm.", "Pazarlık olur ama az olur.", "Akşam indirimi var. Akşam oldu bile.", { dost: 3, soz: "Arkadaki kolide iyisi var. Sana göstereyim." }],
  emlakci: ["Metroya beş dakika. Koşarsan.", "Ev güneş alıyor, eşyayı da soldurmuyor.", "Tavanı biraz alçak, başını eğip girersin.", "Bu evi bugün üç kişi sordu.", { dost: 3, soz: "Sana komisyon yazmıyorum. Aramızda kalsın." }],
  saatci: ["Kol saatin beş dakika geri. Dur, kurayım.", "Yelkovan ağırdır, kırk yılda kolumu güçlendirdi.", "Bozuk saati atma, bana getir.", "Pilli saat görünce canım sıkılıyor.", { dost: 3, soz: "Sana bir kol saati ayırdım. Kurmayı unutma." }],
  cicekci: ["Papatyalar taze. Bir tane daha al.", "Bu hiç solmaz. Plastik çünkü.", "Özür buketi mi, kutlama buketi mi?", "Suyunu her sabah değiştir, bir hafta gider.", { dost: 3, soz: "Odana küçük bir kaktüs koy. Benden olsun." }],
  lokanta: ["Bugün mercimek ve kuru fasulye var.", "Garson da benim, aşçı da benim.", "Köşe masa boş, geç otur.", "Öğlen çok kalabalıktı. Şimdi rahatız.", { dost: 3, soz: "Senin masana örtü serdim." }],
  belediye: ["Evrakında bir imza eksik.", "Öğle arasındayım. Beş dakika bekle.", "Sıra numaranı aldın mı?", "Mühür kurumuş. Biraz üfleyeyim.", { dost: 3, soz: "Sen sıra bekleme, kapıyı tıklat." }],
  terzi: ["Kolunu kaldır, ölçünü alayım.", "İğne ağzımda, az sonra konuşurum.", "Paçasını kısaltmak yarım saat sürer.", "Bu kumaş iyidir, on yıl gider.", { dost: 3, soz: "Ceketine gizli bir cep diktim. Bozuk para koyarsın." }],
  bufe: ["Karışık tost mu? Sucuk bitti, kaşarlı yapayım.", "Simit taze, fırından yeni çıktı.", "Gazetenin bulmacası çözülmüş, kusura bakma.", "Bozuk para ver de sıra ilerlesin.", { dost: 3, soz: "Senin tosta iki peynir koydum." }],
  kuafor: ["Modeli göster, aynısını yapayım.", "Saçın yorulmuş. Biraz bakım ister.", "Dağınık model bu yıl çok moda.", "Aynaya hemen bakma, önce alış.", { dost: 3, soz: "Sana özel fiyat. Öbür müşteriler duymasın." }],
  magaza: ["Üstüne tam oldu.", "İndirim yarın bitiyor.", "Kabin boş, dene istersen.", "Bu renk sana yakışır.", { dost: 3, soz: "Etiketi çıkarma, beğenmezsen değiştiririz." }],
  iskele: ["Deniz bugün sakin.", "Son vapur kaçtı. Sabah altı kırkta var.", "Martılara simit atma, peşini bırakmazlar.", "Kaptan köşkünde çay var, gel iç.", { dost: 3, soz: "Düdüğü bir kere sen çal. Kısa olsun." }],
  balikci: ["Balık taze, sabah tuttum.", "Lüfer yok ama istavrit çok güzel.", "Kedi yine kasanın başında bekliyor.", "Balık ekmek yapayım mı?", { dost: 3, soz: "Sana en irisini ayırdım." }],
  dondurma: ["Limonlu bitti, çilekli var.", "Üç top mu? Çabuk ye, eriyor.", "Hava sıcak, sıra uzun.", "Külah çıtır, bu sabah yaptım.", { dost: 3, soz: "Külahın dibine çikolata koydum. Sonuna kadar ye." }],
  plaj: ["Bayrak yeşil, girebilirsin.", "Kuma gömülen adam hâlâ orada, uyuyor.", "Düdük çaldım, herkes bana el salladı.", "Güneş kremi sür. Akşam pişman olursun.", { dost: 3, soz: "Kulede yer var. Yorulunca gel, otur." }],
  ichat: ["Kemerini çıkar, kapı ötmesin.", "Cebinde bozuk para var mı? Tepsiye koy.", "Su şişesi içeri girmez, burada iç.", "Bugün üç uçak rötarlı, herkes sinirli.", { dost: 3, soz: "Sen geç, seni tanıyorum." }],
  taksici: ["Nereye gidiyoruz?", "Trafik yok, on dakikada varırız.", "Bagaj boş, bavulunu koy.", "Yolcu uçağa yetişti. Ben yetiştirdim.", { dost: 3, soz: "Bu sefer para istemem. Bin, bırakayım." }],
  otopark: ["Aracınız nerede, hatırlıyor musunuz?", "İlk beş dakika bedava.", "Fişini kaybetme, yenisini veremiyorum.", "Kırmızı araba üç yıldır burada. Kimse almadı.", { dost: 3, soz: "Kapıya yakın yeri sana ayırdım." }],
  otel: ["Manzaralı oda var. Otoparkı görüyor.", "Kahvaltı yedide başlar, dokuzda biter.", "Yastığın sertini mi istersin, yumuşağını mı?", "Son odayı da verdim. Bu gece hiç yer yok.", { dost: 3, soz: "Lobideki koltuk sana ayrıldı. Dinlen biraz." }],
  dishat: ["Bildireceğin bir şey var mı?", "Peynir geçmez, kusura bakma.", "Damgayı ters basmışım. Bir daha basayım.", "Bugün dört ayrı dilde \"hayır\" dedim.", { dost: 3, soz: "Vardiyam bitince gel, kahve içelim." }],
  bufeci: ["Dürüm otuz iki Lopa. Uçakta daha pahalı.", "Dürüm taze, az önce sardım.", "Rötar olunca herkes buraya geliyor.", "Son çağrı yapıldı. Dürümü paket yaptım.", { dost: 3, soz: "Sana çalışan fiyatı yazıyorum." }],
  butik: ["Lütfen ellemeden bakın.", "Bu renk yalnız bizde var.", "Fiyatını söyleyeyim ama önce otur.", "Bu çanta el yapımı.", { dost: 3, soz: "Sana indirim yaparım. Bunu herkese yapmam." }],
  muhtar: ["Köyün nüfusu yüz kırk iki. Seninle yüz kırk üç.", "Yolu bu yıl yapacaklar. Geçen yıl da öyle dediler.", "Mührü evde unuttum, yarın gel.", "Seçime tek aday girdim, yine de zor kazandım.", { dost: 3, soz: "Annenin tarhanası köyün en iyisi. Karım duymasın." }],
  degirmen: ["Saçım beyaz değil, un bu.", "Rüzgâr yok, taş dönmüyor.", "Bu yıl buğday iyi, un da iyi.", "Bir çuval ayırdım, akşam öğüteceğim.", { dost: 3, soz: "İçerisi serin. Sıcaktan bunalırsan gel." }],
  saglik: ["Bir şeyin yok. Biraz uyu, geçer.", "Bu köyün yarısını ben doğurttum.", "Tansiyonun normal. Benimki yüksek.", "Muhtar iğneden korkar. Ben söylemedim.", { dost: 3, soz: "Gözlerinin altı mor. Yarın geç aç, dinlen." }],
  kooperatif: ["Yemek yedin mi? Yememişsin, belli.", "Bal bizim köyün. Bir kaşık tat.", "Annen az önce buradaydı, sana çorap bıraktı.", "Peynir bu sabah yapıldı.", { dost: 3, soz: "Küçükken saklambaçta hep bizim dolaba girerdin." }],
  yayla: ["Keçilerim buradan geçti mi?", "Yukarıda telefon çekmez, kafam rahat.", "Sütü sıcak iç, iyi gelir.", "Köpeğimin adı Paşa. Isırmaz.", { dost: 3, soz: "Yeni doğan oğlağa senin adını verdim." }],
  kahveci: ["Okeye dördüncü lazım, oturur musun?", "Çay yeni demlendi.", "Televizyonda maç var, sesini açayım.", "Bugün köyün yarısı burada.", { dost: 3, soz: "Bu bardak senin olsun. Çatlağından tanırsın." }],
};
// Durum sözleri: yorgunluk, uyku, ödenmeyen kira. Yavaşlığın sebebini oyuncu bunlardan anlar
export const SOZLER = {
  yorgun: ["Makine esnedi mi az önce?", "Bu ATM bugün çok yavaş.", "İçeriden horultu geliyor galiba.", "Parayı uzattı, geri çekti, yine uzattı.", "Bu makine yorulmuş gibi."],
  halsiz: ["Ekranda \"beş dakika daha\" yazdı.", "Makine uyuyakaldı herhâlde.", "Yarım saattir parayı bekliyorum."],
  gece_yok: ["Çok yorgunsun, kapıda uyuyakaldın. Yarın gece çıkarsın.", "Gözlerin kapanıyor. Önce yemek ye ya da uyu."],
  kira_bir: ["Dünkü kira kaldı. Yarın verirsin.", "Kirayı unuttun galiba.", "Kirayı not ettim, acelesi yok."],
  kira_iki: ["Kira iki akşamdır bekliyor. Bu akşam verelim.", "Dün yarın demiştin. Bugün oldu."],
  kira_kapali: ["Kira gelmedi, ATM'nin fişini çektim.", "Kirayı ver, fişi hemen takayım."],
  tekrar_acildi: ["Fişi taktım, ATM yine çalışıyor.", "Tamam, ödeştik. ATM açıldı."],
  dalga: ["Vapur boşaldı, hepsi buraya geliyor!", "Öğle arası oldu, herkes çıktı!", "Düğün var, takı için bozuk para lazım!", "Yağmur başladı, herkes saçağın altında!", "Maç bitti, meydan doldu!"],
};

// ---- Gece işleri: gece başına bir tane, kapıda baloncuk. once: ne oldu, ne yapacaksın. veri = motorun basla() verisi, sure ve zorluk seviyeden gelir
const GR = (kod, veren, bolge, kapi, kosul, ad, oyun, seviye, veri, once, kazandi, kaybetti, odul) => ({ kod, veren, bolge, kapi, kosul, ad, oyun, seviye, veri, once, kazandi, kaybetti, odul });
export const GOREVLER = [
  GR("posta1", "postaci", "mahalle", "park", { gun: 2 }, "Çantadan uçanlar", "kacis", 0, { topla: "mektup", hedef: 18, kovalayan: "kopek", boy: 300, varis: "POSTANE", gece: true },
    [["postaci", "Çantam yırtıldı, mektuplar yola saçıldı."], ["postaci", "Mektupları topla, postaneye götür. Köpek peşine düşer, durma."]], [["postaci", "Mektupların hepsi tamam. Köpek sana yetişememiş."]], [["postaci", "Mektupların çoğu yolda kaldı. Yarın yine deneriz."]], { para: 20 }),
  GR("posta2", "postaci", "mahalle", "park", { gun: 3, gorev: ["posta1"] }, "Hangi apartman", "daire", 1, { ipucuSayisi: 2, ara: "gözlük", sakin: false, gorevli: "Postacı Şükrü" },
    [["postaci", "Mektup dağıtırken gözlüğümü bir dairede unuttum."], ["postaci", "Tarif edeyim, o daireyi bul, gözlüğümü getir."]], [["postaci", "Gözlüğüm! Artık adresleri doğru okurum."]], [["postaci", "Bu gece gözlüksüz idare ederim. Yarın yine ararız."]], { para: 25 }),
  GR("posta3", "postaci", "mahalle", "park", { gorev: ["posta2"] }, "Son mektup", "saklan", 1, { polis: 1, boy: 48, esya: "çanta", varis: "BEKÇİ" },
    [["postaci", "Bekçi Cemal'in bir mektubu on iki yıl çantamda kalmış."], ["postaci", "Çok utanıyorum. Gizlice kapısına bırak, devriye görmesin."]], [["park", "Kapımda on iki yıllık bir mektup buldum."], ["park", "Annemden gelmiş. Geç geldi ama çok sevindim."]], [["postaci", "Devriye görmüş demek. Yarın gece yine deneriz."]], { para: 30, altin: 1, hatir: 1, bayrak: "posta_tamam" }),
  GR("teyze1", "muzeyyen", "mahalle", "firin", { gun: 2 }, "Kayıp dişler", "daire", 2, { ipucuSayisi: 2, ara: "takma diş", sakin: false, gorevli: "Müzeyyen Teyze" },
    [["muzeyyen", "Takma dişlerimi bir komşuda unuttum."], ["muzeyyen", "Tarif edeyim, o daireyi bul, dişlerimi getir."]], [["muzeyyen", "Dişlerim geldi! Artık simit de yerim."]], [["muzeyyen", "Bu gece çorba içerim. Yarın yine bakarsın."]], { para: 20 }),
  GR("teyze2", "muzeyyen", "mahalle", "firin", { gorev: ["teyze1"] }, "Düğme kutusu", "eslestir", 1, { tur: "esya", hedef: [{ cesit: "dugme", adet: 20 }, { cesit: "makara", adet: 14 }], hamle: 20, kilit: 2 },
    [["muzeyyen", "Torunum dikiş kutumu devirdi, her şey karıştı."], ["muzeyyen", "Düğmelerle makaraları topla, kutuya koyalım."]], [["muzeyyen", "Tertemiz oldu. Yatağın için sana bir hediye hazırladım."]], [["muzeyyen", "Olsun, kutu burada duruyor. Yarın yine bakarsın."]], { para: 25, hatir: 1, dekor: { yer: "yatak", no: 1 }, bayrak: "teyze_tamam" }),
  GR("calgi1", "calgici", "meydan", "cicekci", {}, "Şapkadaki paralar", "kacis", 2, { topla: "banknot", hedef: 26, kovalayan: "zabita", boy: 380, varis: "PASAJ", gece: true },
    [["calgici", "Rüzgâr şapkamdaki paraları sokağa uçurdu."], ["calgici", "Paraları topla, pasaja getir. Zabıta peşine düşer, durma."]], [["calgici", "Hepsi tamam. Sen koşarken hızlı bir parça çaldım."]], [["calgici", "Paranın çoğu uçup gitti. Yarın yine deneriz."]], { para: 60 }),
  GR("calgi2", "calgici", "meydan", "cicekci", { gorev: ["calgi1"] }, "Akordeon içeride", "saklan", 2, { polis: 1, boy: 54, esya: "çanta", varis: "DEPO ARKASI" },
    [["calgici", "Zabıta akordeonumu aldı, depoya kilitledi."], ["calgici", "Onu alıp depo arkasına getir. Devriyenin ışığına yakalanma."]], [["calgici", "Akordeonum geldi! Bu akşam senin için çalacağım."]], [["calgici", "Bu gece ıslık çalarım. Yarın yine deneriz."]], { para: 65, kir: 1 }),
  GR("calgi3", "calgici", "meydan", "cicekci", { atm: 3, gorev: ["calgi2"] }, "Gecenin kazancı", "eslestir", 3, { tur: "banknot", hedef: [{ cesit: "50", adet: 20 }, { cesit: "20", adet: 20 }, { cesit: "10", adet: 14 }], hamle: 24, kilit: 3 },
    [["calgici", "Bu gece şapka doldu taştı, paralar birbirine karıştı."], ["calgici", "Ellilikleri, yirmilikleri, onlukları ayır."]], [["calgici", "Hesap tamam. Senin için bir beste yaptım."]], [["calgici", "Paralar karışık kaldı. Yarın yine sayarız."]], { para: 70, altin: 1, hatir: 1, bayrak: "calgi_tamam" }),
  GR("terzi1", "terzi", "meydan", "terzi", { atm: 2 }, "Düğün sabaha", "eslestir", 2, { tur: "esya", hedef: [{ cesit: "kumas", adet: 22 }, { cesit: "dugme", adet: 18 }], hamle: 21, kilit: 3 },
    [["terzi", "Damatlık sabaha yetişecek ama kumaşla düğmeler karıştı."], ["terzi", "Kumaşları ve düğmeleri ayır, ben hemen dikeyim."]], [["terzi", "Damatlık yetişti. Damat çok yakışıklı oldu."]], [["terzi", "Yetişmedi. Damat eski takımını giyecek."]], { para: 65 }),
  GR("terzi2", "terzi", "meydan", "terzi", { atm: 3, gorev: ["terzi1"] }, "Ölçü defteri", "daire", 4, { ipucuSayisi: 3, ara: "defter", sakin: true, gorevli: "Terzi Nihat" },
    [["terzi", "Ölçü defterimi provaya gittiğim evde unuttum."], ["terzi", "O daireyi bul, defteri getir. Ev sahibi uyuyor, sessiz ol."]], [["terzi", "Defterim geldi. Bütün meydanın ölçüsü bunun içinde."]], [["terzi", "Defter orada kaldı. Yarın gece yine deneriz."]], { para: 75, hatir: 1, bayrak: "terzi_tamam" }),
  GR("kaptan1", "iskele", "sahil", "iskele", {}, "Vapur büfesi", "eslestir", 3, { tur: "esya", hedef: [{ cesit: "cay", adet: 24 }, { cesit: "simit", adet: 22 }], hamle: 22, kilit: 3 },
    [["iskele", "Dalga vurdu, vapurun büfesi birbirine girdi."], ["iskele", "Çayları ve simitleri topla. Vapur altı kırkta kalkacak."]], [["iskele", "Vapur vaktinde kalktı. Çaylar da sıcaktı, sağ ol."]], [["iskele", "Büfe kapalı kaldı. Yolcular çaysız gitti."]], { para: 90 }),
  GR("kaptan2", "iskele", "sahil", "iskele", { gorev: ["kaptan1"] }, "Hasan'ın çaydanlığı", "saklan", 4, { polis: 2, boy: 58, esya: "çaydanlık", varis: "İSKELE" },
    [["iskele", "Vapurun çaydanlığı delindi. Hasan'ınkini ödünç alacağız."], ["iskele", "Çaydanlığı iskeleye getir. İki devriye var, görünme."]], [["cayci", "Çaydanlığım vapurdaymış. Haber verseydiniz ben getirirdim."]], [["iskele", "Bu sabah çay yok. Yarın gece yine deneriz."]], { para: 100, kir: 1 }),
  GR("kaptan3", "iskele", "sahil", "iskele", { atm: 3, gorev: ["kaptan2"] }, "Martı grevi", "kacis", 4, { topla: "simit", hedef: 44, kovalayan: null, boy: 430, varis: "VAPUR", gece: false },
    [["iskele", "Vapurda simit bitti, martılar peşimizi bıraktı."], ["iskele", "Yoldaki simitleri topla, vapura getir. Martılar geri dönsün."]], [["iskele", "Martılar döndü. Turistler durmadan fotoğraf çekti."]], [["iskele", "Bugün martısız kalktık. Yarın yine deneriz."]], { para: 110, altin: 1, hatir: 1, bayrak: "kaptan_tamam" }),
  GR("temiz1", "gulbahar", "hava", "ichat", {}, "Kayıp eşya dolabı", "eslestir", 4, { tur: "esya", hedef: [{ cesit: "kumas", adet: 22 }, { cesit: "makara", adet: 20 }, { cesit: "dugme", adet: 16 }], hamle: 25, kilit: 4 },
    [["gulbahar", "Kayıp eşya dolabı devrildi, her şey yere saçıldı."], ["gulbahar", "Kumaşları, makaraları, düğmeleri ayır. Sabah denetim var."]], [["gulbahar", "Dolap tertemiz. Denetimden geçtik."]], [["gulbahar", "Dolabı zor kapattım. Yarın yine toplarız."]], { para: 140 }),
  GR("temiz2", "gulbahar", "hava", "ichat", { atm: 2, gorev: ["temiz1"] }, "Pilotun anahtarı", "daire", 5, { ipucuSayisi: 3, ara: "anahtar", sakin: true, gorevli: "Temizlikçi Gülbahar" },
    [["gulbahar", "Pilot Rıza dolabının anahtarını lojmanda unutmuş."], ["gulbahar", "O daireyi bul, anahtarı getir. İçeride uyuyan var, sessiz ol."]], [["riza", "Dolabım açıldı. Üniformam içerideydi, sağ ol."]], [["gulbahar", "Anahtar orada kaldı. Yarın gece yine deneriz."]], { para: 150 }),
  GR("temiz3", "gulbahar", "hava", "ichat", { atm: 3, gorev: ["temiz2"] }, "Bahşiş kutusu", "kacis", 4, { topla: "banknot", hedef: 36, kovalayan: "hirsiz", boy: 500, varis: "TERMİNAL", gece: true },
    [["gulbahar", "Temizlikçilerin bahşiş kutusu yolda devrildi."], ["gulbahar", "Paraları topla, terminale getir. Peşinde bir hırsız var."]], [["gulbahar", "Hepsini yetiştirdin. Arkadaşlar çok sevindi."]], [["gulbahar", "Paranın bir kısmı gitti. Yarın yine deneriz."]], { para: 160, altin: 1, hatir: 1, bayrak: "temiz_tamam" }),
  GR("coban1", "yayla", "koy", "yayla", {}, "Paşa sizi sevdi", "kacis", 4, { topla: "simit", hedef: 38, kovalayan: "kopek", boy: 540, varis: "AĞIL", gece: true },
    [["yayla", "Keçilere simit getiriyordum, hepsi yola döküldü."], ["yayla", "Simitleri topla, ağıla götür. Köpeğim Paşa peşinden koşar."]], [["yayla", "Keçiler doydu. Paşa da seninle oynamak istemiş."]], [["yayla", "Keçiler bu gece az yedi. Yarın yine deneriz."]], { para: 190 }),
  GR("coban2", "yayla", "koy", "yayla", { atm: 2, gorev: ["coban1"] }, "Yayla çayı", "saklan", 5, { polis: 2, boy: 62, esya: "çaydanlık", varis: "YAYLA EVİ" },
    [["yayla", "Yayla evinde çaydanlık yok, çobanlar çaysız kaldı."], ["yayla", "Çaydanlığı oraya götür. Gece yol kapalı, devriyeye görünme."]], [["yayla", "Çay oldu. Devriyeyi de çağırdık, iki bardak içti."]], [["yayla", "Devriye seni geri çevirmiş. Yarın gece yine deneriz."]], { para: 200, hatir: 1, bayrak: "coban_tamam" }),
  GR("ebe1", "saglik", "koy", "saglik", {}, "Ebenin gözlüğü", "daire", 6, { ipucuSayisi: 3, ara: "gözlük", sakin: true, gorevli: "Ebe Hacer" },
    [["saglik", "Bu gece doğum var ama gözlüğüm lojmanda kaldı."], ["saglik", "O daireyi bul, gözlüğü getir. İçeride uyuyan var, sessiz ol."]], [["saglik", "Gözlüğüm geldi. Doğum da kolay geçti."]], [["saglik", "Eski gözlükle idare ettim. Yarın yine ararız."]], { para: 190 }),
  GR("ebe2", "saglik", "koy", "saglik", { atm: 3, gorev: ["ebe1"] }, "Bebek yolda", "kacis", 6, { topla: "cay", hedef: 60, kovalayan: null, boy: 560, varis: "DOĞUM", gece: true },
    [["saglik", "Bir bebek geliyor. Bütün köy kapıda bekliyor, çay bitti."], ["saglik", "Çayları getiren çırak düştü, hepsi yola saçıldı. Topla, buraya getir."]], [["saglik", "Oğlan oldu! Bütün köy çayını içip kutladı."]], [["saglik", "Bebek doğdu ama kapıdakiler çaysız kaldı."]], { para: 220, altin: 1, hatir: 1, bayrak: "ebe_tamam" }),
];

// ---- Kendi bankanın işi: KREDİ MASASI, bölüm başına iki kişi. Hikâyedeki beş kişi masaya gelmez, onların sözü bölüm sahnesinde. Yük = (tutar + borc) / gelir. 3'e kadar ver, 6'ya kadar az, üstü olmaz. Sözü deftere uymuyorsa (yalan) bir basamak düşer
// etki: karara göre sayaç. Dönüş parası BANKA.oranlar'dan, sonucu sonraki bölümde kapıdan gelir
const KR = (kod, bolum, ad, tutar, gelir, borc, istek, not, soz, yalan, ver, az, olmaz, etki = {}) => ({ kod, bolum, ad, kim: GORUNUS[kod.replace(/\d$/, "")] || KISILER[kod.replace(/\d$/, "")] ? kod.replace(/\d$/, "") : null, tutar, gelir, borc, istek, not, soz, yalan, donus: { ver, az, olmaz }, etki });
export const KREDILER = [
  KR("degirmen", 0, "Değirmenci Hamdi", 200, 100, 0, "Değirmene yeni kayış alacak.", "İki kez borç almış, ikisini de ödemiş.", "Kayış koptu, kimseye un veremiyorum.", false, "Kayışı taktı, değirmen dönüyor. Borcunu ödedi.", "Ucuz bir kayış aldı, şimdilik dönüyor.", "Kayışı alamadı. Köy unsuz kaldı."),
  KR("talip", 0, "Talip", 400, 50, 0, "Köye kayak merkezi açacak.", "Köye en son dokuz yıl önce kar yağmış.", "Kar yağarsa ikimiz de zengin oluruz.", false, "Kar yağmadı, gelen olmadı. Borcunun çoğu kaldı.", "Bir çift kayak aldı ama kar yok. Borcu bitmedi.", "Karşıdaki şube ona hemen vermiş. Kar hâlâ yok."),
  KR("berber", 1, "Berber Kemal", 300, 120, 0, "Köyde ikinci dükkânını açacak.", "Mahalle'de dükkânı var. Borcunu hep ödemiş.", "Köyde berber yok. Müşterim hazır.", false, "İlk gün kapıda on kişi bekledi. Borcunu ödedi.", "Tek koltukla açtı, o da hiç boş kalmıyor.", "Dükkânı açamadı, Mahalle'ye döndü."),
  KR("cetin", 1, "Çetin", 200, 100, 0, "Köye bir dükkân açacak.", "Daha önce iki dükkân açıp kapatmış.", "Bu benim ilk dükkânım olacak.", true, "Bu dükkân da kapandı. Borcunun bir kısmı kaldı.", "Küçük bir tezgâh açtı, işi iyi gidiyor.", "Dükkânı açamadı, sana küstü."),
  KR("dondurma", 2, "Dondurmacı Perihan", 200, 80, 40, "Köye dondurma arabası getirecek.", "Sahil'de her yaz borcunu kapatmış.", "Köyde dondurmacı yok. Çok satarım.", false, "Bütün köy sıraya girdi. Borcunu ödedi.", "Küçük bir araba aldı, öğlene kadar satıp bitiriyor.", "Dondurma arabası gelmedi. Çocuklar üzüldü."),
  KR("tezgah", 2, "Tezgâhçı Şerif", 300, 90, 30, "Toptan ayakkabı alacak.", "Eski borcundan 30 Lopa duruyor.", "Bu sefer az alıp çok satacağım.", false, "Çok ayakkabı aldı, yarısı elinde kaldı. Borcu bitmedi.", "Yirmi çift aldı, hepsini sattı.", "Ayakkabı alamadı, eski mallarını satıyor."),
  KR("cicekci", 3, "Çiçekçi Nazlı", 200, 110, 0, "Köye sera kuracak.", "Beş yıldır her borcunu gününde ödemiş.", "Kışın da çiçek satarım.", false, "Serayı kurdu, ilk çiçeği sana getirdi.", "Küçük bir sera kurdu. Borcunu ödedi.", "Serayı kuramadı. Kışın çiçek yok."),
  KR("emlakci", 3, "Emlakçı Sedat", 500, 100, 0, "Dere kenarına ev yapacak.", "O arsayı her bahar su basıyor.", "Dere kenarı çok para eder.", false, "Evi su bastı. Borcunun bir kısmı kaldı.", "Küçük bir kulübe yaptı, hemen kiraya verdi.", "Ev yapılmadı. O arsayı yine su bastı."),
  KR("okul", 4, "Kantinci Sevim", 200, 100, 50, "Köy okuluna kantin açacak.", "50 Lopa borcu var, düzenli ödüyor.", "On bir öğrenci var, hepsi aç geliyor.", false, "Kantin açıldı, çocuklar artık tok. Borcunu ödedi.", "Bir tost makinesi aldı. Tostlar hemen bitiyor.", "Kantin açılmadı. Çocuklar yine aç geliyor.", { ver: { hatir: 1 } }),
  KR("tuncer", 4, "Tuncer", 300, 90, 0, "Traktörünü tamir ettirecek.", "Üstüne kayıtlı traktör yok.", "Traktörüm bozuldu, tarlada kaldı.", true, "Traktörü hiç yokmuş. Borcunun çoğunu ödemedi.", "Traktörü hiç yokmuş. Borcunun bir kısmı kaldı.", "Traktörü olmadığını sonra kendisi söyledi."),
  KR("otopark", 5, "Otoparkçı Turgut", 600, 150, 0, "Köye otopark yapacak.", "Köyde dört araba var.", "Yol yapılınca herkes arabayla gelir.", false, "Büyük otopark boş kaldı. Borcunun bir kısmı kaldı.", "Dört arabalık yer yaptı, hepsi dolu.", "Otopark yapılmadı. Arabalar yolda duruyor."),
  KR("kutucu", 5, "Takım elbiseli adam", 500, 60, 200, "Parayı ne yapacağını söylemiyor.", "Karşıdaki şubede çalışıyor.", "Karşıdaki şubeyi hiç tanımam.", true, "Karşıdaki şubenin adamıymış. Paranın çoğu gitti.", "Karşıdaki şubenin adamıymış. Paranın bir kısmı gitti.", "Karşıdaki şube onu seni denemeye yollamış."),
  KR("kooperatif", 6, "Emine Hala", 500, 130, 100, "Kooperatife soğuk depo yaptıracak.", "Eski borcundan 100 Lopa duruyor.", "Peynirler yazın bozuluyor.", false, "Depo pahalı geldi. Borcunun bir kısmı kaldı.", "Büyük bir buzdolabı aldı, peynirler kurtuldu.", "Dolap alamadı, peynirler yine bozuldu.", { az: { hatir: 1 } }),
  KR("talip2", 6, "Yine Talip", 300, 80, 200, "Kayak merkezine kar makinesi alacak.", "Karşıdaki şubeye 200 Lopa borcu var.", "Hiç borcum yok.", true, "Makine çalışmadı. Borcunun çoğunu ödeyemedi.", "Küçük bir makine aldı, kar hemen eridi. Borcu bitmedi.", "Kayak merkezinden vazgeçti, rahatladı."),
  KR("mudur", 7, "Eski Genel Müdür", 300, 90, 30, "Kendine küçük bir ev alacak.", "Emekli maaşı az ama her ay geliyor.", "Yirmi beş yıl ofiste yattım. Bir evim olsun.", false, "Ev pahalı geldi. Borcunun bir kısmı kaldı.", "Bir göz oda aldı, çok mutlu.", "Ev alamadı. Bütün gün kahvede oturuyor.", { az: { hatir: 1 } }),
  KR("kutu", 7, "Karşıdaki yapay zekâ", 800, 100, 400, "Tekerlekli bir ekranla geldi. Şubesinin zararını kapatacak.", "Hiç soru sormadan 214 kişiye borç vermiş. Çoğu ödememiş.", "Zararım yok. Sadece param bitti.", true, "Paranın çoğunu batırdı. Dört saniyede teşekkür etti.", "Paranın bir kısmını batırdı. Şube yine açılamadı.", "Karşıdaki şubenin ışıkları söndü."),
];

// ---- Kendi bankan: gerçek saatle açılan dokuz bölüm. kisi varsa bölüm ona ait: yardım ettiysen "iyi" sahnesi, etmediysen kendi sahnesi oynar
const OZUR = (kim, yazi, soz) => ({ yazi, satirlar: [[kim, soz]], etki: { para: -150, hatir: 1, bayrak: "yardim_" + kim } });
// Sır: ATM'lerin içinde insan olduğu. Her anlatışta bir kişi daha öğrenir, adı cevapta geçer
const BILSIN = (kim, yazi, soz) => ({ yazi, satirlar: [[kim, soz]], etki: { sir: 1 } });
export const BANKA = {
  adlar: ["Köy Sandığı", "Tabure Bankası", "Açık Kapak Bankası", "Çaylı Banka"],
  oranlar: { ver: { ver: .2, az: .08, olmaz: 0 }, az: { ver: -.3, az: .15, olmaz: 0 }, olmaz: { ver: -.6, az: -.25, olmaz: 0 } }, // [doğru karar][verilen karar]: verilen paranın bu oranı kazanç ya da zarar
  gunKisaltir: .5, gunTavan: 2, // biten her normal gün sıradaki bölümü yarım saat öne çeker, bölüm başına en çok iki saat: 48 saat en az 32 olur
  atmPayi: .1, tavanSaat: 8, // saatte bütün ATM'lerin günlük gelirinin onda biri, en çok sekiz saatlik birikir
  isabet: 20, // doğru karar başına masa ücreti
  bolumler: [
    { saat: 0, ad: "1. hafta: Açılış", satirlar: [["anne", "Eski şube artık senin bankan. Çok yakıştı oğlum."], ["sen", "Burada kimse saklanmayacak. Müşteriyle yüz yüze konuşacağız."], ["sahip", "Köyden de para kazanılıyormuş. Tam karşına yapay zekâlı şube açıyorum."], ["anne", "Köylü \"içeride kim var\" diye soruyor. Ne yapalım?"]], secim: [
      { yazi: "Köye çay ısmarla (-150)", satirlar: [["anne", "Bütün köy geldi, seninle tanıştı. Herkes senin bankanı konuşuyor."]], etki: { para: -150, hatir: 1, bayrak: "acilis_cay" } },
      { yazi: "Cama \"insan var\" yaz", satirlar: [["anne", "Önce Muhtar okudu. \"ATM'dekiler de mi insan?\" diye sordu."]], etki: { sir: 1, bayrak: "acilis_yazi" } },
      { yazi: "Perdeleri kapat", satirlar: [["anne", "İçerisi görünmüyor. Hani kimse saklanmayacaktı?"]], etki: { kir: 1, bayrak: "acilis_cam" } }] },
    { saat: 3, ad: "2. hafta: Karşıdaki şube", satirlar: [["sahip", "Yapay zekâm dört saniyede borç veriyor. Hiç soru sormuyor."], ["sen", "Biz önce soruyoruz, dinliyoruz. O yüzden uzun sürüyor."], ["anne", "Sıra uzadı, bekleyenler karşıya bakıyor. Ne yapalım?"]], secim: [
      { yazi: "Sandalye al (-200)", satirlar: [["anne", "Oturdular, sohbet ettiler. Kimse karşıya gitmedi."]], etki: { para: -200, hatir: 1, bayrak: "sandalye" } },
      { yazi: "Kapıda kendin karşıla", satirlar: [["anne", "Değirmenci Hamdi elini sıktı. \"ATM'deki de senmişsin\" dedi."]], etki: { sir: 1, bayrak: "karsiladin" } },
      { yazi: "Onların fişini çek", satirlar: [["anne", "Karşısı akşama kadar karanlık kaldı. Bunu sen yapmadın, değil mi?"]], etki: { kir: 1, bayrak: "fis_cekildi" } }] },
    { saat: 7, ad: "3. hafta: Hasan geldi", kisi: "cayci", zarar: "Listeyi bankaya sen verdin. Bütün sokaktan eski borçları topladılar.", satirlar: [["cayci", "Banka listeyi aldı, bütün sokaktan eski borçları topladı."], ["cayci", "Sen bana yardım etmedin. Yine de geldim, iş arıyorum."], ["cayci", "ATM'lerde insan saklandığını da artık herkes bilsin istiyorum."]], secim: [
      OZUR("cayci", "Özür dile, işe al (-150)", "Özrünü kabul ettim. Bundan sonra çaylar benden."), BILSIN("cayci", "Sırrı anlatsın (+1 kişi)", "Berber Kemal'e anlattım. Koşup ATM'nin kapağını çaldı."),
      { yazi: "Geri gönder", satirlar: [["cayci", "Yolum uzun. Akşam olmadan döneyim."]], etki: {} }],
      iyi: { satirlar: [["cayci", "Listeyi bankaya vermemiştin, unutmadım. Burada çay ocağı açayım mı?"], ["cayci", "Bir de ATM'lerde insan saklandığını herkese anlatalım mı?"]], secim: [
        { yazi: "Çay ocağı kur (-100)", satirlar: [["cayci", "ATM'deyken kimse yüzümü görmezdi. Burada herkes adımı biliyor."]], etki: { para: -100, hatir: 1 } }, BILSIN("cayci", "Sırrı anlatsın (+1 kişi)", "Berber Kemal'e anlattım. Koşup ATM'nin kapağını çaldı.")] } },
    { saat: 12, ad: "4. hafta: Vahit geldi", kisi: "saatci", zarar: "Bankaya \"geri kalıyor\" diye yazdın, beni kuleden çıkardılar.", satirlar: [["saatci", "Banka beni kuleden çıkardı, sen sesini çıkarmadın."], ["saatci", "Kırk yıllık saatçiyim. Burada bana göre bir iş var mı?"]], secim: [
      OZUR("saatci", "Özür dile, işe al (-150)", "Duvardaki saati kurdum bile. Barıştık."), BILSIN("saatci", "Sırrını anlatsın (+1 kişi)", "Postacı Şükrü'ye anlattım. Kırk yıl kuleye boşuna el sallamamış."),
      { yazi: "\"İş yok\" de", satirlar: [["saatci", "Gidiyorum. Bu arada duvardaki saatin beş dakika geri."]], etki: {} }],
      iyi: { satirlar: [["saatci", "Bankaya karşı beni korumuştun. Yeni sahip gelince kule de kapandı."], ["saatci", "Köyün saati yok. Buraya küçük bir kule yapayım mı?"]], secim: [
        { yazi: "Kule yaptır (-150)", satirlar: [["saatci", "Küçük bir kule oldu. Bu sefer kapısı da var."]], etki: { para: -150, hatir: 1 } }, BILSIN("saatci", "Sırrını anlatsın (+1 kişi)", "Postacı Şükrü'ye anlattım. Kırk yıl kuleye boşuna el sallamamış.")] } },
    { saat: 18, ad: "5. hafta: Derya geldi", kisi: "derya", zarar: "Sesimi kaydedip bankaya sen yolladın. Ben işsiz kaldım.", satirlar: [["derya", "Banka sesimi kaydedip beni çıkardı. Sen engel olmadın."], ["derya", "Şimdi karşıdaki şube benim sesimle konuşuyor. Dinle."]], secim: [
      OZUR("derya", "Özür dile, işe al (-150)", "Barıştık. Bu bankada kendim konuşurum, kaydım değil."), BILSIN("derya", "Sırrını anlatsın (+1 kişi)", "Kantinci Sevim inanmadı. \"Kartınızı alınız\" deyince inandı."),
      { yazi: "Duymazdan gel", satirlar: [["derya", "İyi günler. Bunu kayıt söylemedi, ben söyledim."]], etki: {} }],
      iyi: { satirlar: [["derya", "Sesimi bankaya vermemiştin. Yeni sahip gelince ben de işsiz kaldım."], ["derya", "Karşıdaki makine hep aynı cümleyi söylüyor. Burada ben konuşayım mı?"]], secim: [
        { yazi: "Mikrofon al (-150)", satirlar: [["derya", "Sabahları herkese adıyla günaydın diyorum."]], etki: { para: -150, hatir: 1 } }, BILSIN("derya", "Sırrını anlatsın (+1 kişi)", "Kantinci Sevim inanmadı. \"Kartınızı alınız\" deyince inandı.")] } },
    { saat: 24, ad: "6. hafta: Rıza geldi", kisi: "riza", satirlar: [["riza", "Uykusuz uçtuğumu biliyordun, yardım etmedin."], ["riza", "Şimdi işten de çıkardılar. Bu gece yatacak yerim yok."]], secim: [
      OZUR("riza", "Özür dile, yatak al (-150)", "On iki saat uyudum. Yarın sana yardıma gelirim."), BILSIN("riza", "Sırrını anlatsın (+1 kişi)", "Çoban Durmuş'a anlattım. Artık geçen her uçağa el sallıyor."),
      { yazi: "\"Yer yok\" de", satirlar: [["riza", "Otobüs durağında uyurum o zaman."]], etki: {} }],
      iyi: { satirlar: [["riza", "Otel paramı vermiştin. O uykuyu hiç unutmadım."], ["riza", "Uzak köylerden gelemeyenler var. Onları bankaya ben getireyim mi?"]], secim: [
        { yazi: "Minibüs kirala (-200)", satirlar: [["riza", "Günde iki sefer yapıyorum. Arada mola da var."]], etki: { para: -200, hatir: 1 } }, BILSIN("riza", "Sırrını anlatsın (+1 kişi)", "Çoban Durmuş'a anlattım. Artık geçen her uçağa el sallıyor.")] } },
    { saat: 32, ad: "7. hafta: Annen sırada", kisi: "anne", zarar: "Raporu senin yazdığını köylü öğrendi. Hepsi sana kırgın.", satirlar: [["anne", "Şube kapanırken sesini çıkarmadın. Köylü sana kırgın."], ["anne", "Ben kırgın değilim. Ben annenim."]], secim: [
      OZUR("anne", "Köyden özür dile (-150)", "Özür dileyip yemek verdin. Sofrada herkes barıştı."), BILSIN("anne", "Sırrımı anlatsın (+1 kişi)", "Emine Hala'ya anlattım. \"Küçükken de dolaba saklanırdı\" dedi."),
      { yazi: "\"Geçer\" de", satirlar: [["anne", "Kendi kendine geçmez oğlum."]], etki: {} }],
      iyi: { satirlar: [["anne", "O raporu yazmamıştın. Köylü bunu unutmadı."], ["anne", "Ben de sıraya girdim. Köye yemek yapacağım, kazan parası lazım."]], secim: [
        { yazi: "Kazan parası ver (-150)", satirlar: [["anne", "Kazanı ben kaynattım. Bütün köy doydu."]], etki: { para: -150, hatir: 1 } }, BILSIN("anne", "Sırrımı anlatsın (+1 kişi)", "Emine Hala'ya anlattım. \"Küçükken de dolaba saklanırdı\" dedi.")] } },
    { saat: 40, ad: "8. hafta: Müfettiş", satirlar: [["mufettis", "Ben müfettişim, devletten geliyorum."], ["mufettis", "Karşıdaki şubeyi kapattım. Soru sormadan önüne gelene borç vermiş."], ["mufettis", "Burada yapay zekâ göremedim. Hesabı kim tutuyor?"]], secim: [
      { yazi: "\"Hesabı biz tutuyoruz\" de", satirlar: [["mufettis", "İnsan tutuyor yani. Bugün ilk kez doğru cevap aldım."]], etki: { sir: 1, bayrak: "denetim_dogru" } },
      { yazi: "Defterleri aç, çay ver", satirlar: [["mufettis", "Hesapların temiz. Çay için de sağ ol."]], etki: { hatir: 1, bayrak: "denetim_defter" } },
      { yazi: "\"Yapay zekâ tutuyor\" de", satirlar: [["mufettis", "Göstermedin ama deftere yazdım. Bir gün yine gelirim."]], etki: { kir: 1, bayrak: "denetim_yalan" } }] },
    { saat: 48, ad: "9. hafta: Son karar", satirlar: [["sahip", "Köy'deki şubem battı, seninki ayakta. Bankanı bana sat."], ["sahip", "Karşılığında seni bütün bankanın Genel Müdürü yaparım."], ["anne", "Satacak mısın oğlum? Karar senin."]], secim: null },
  ],
};
// Birden çok tutarsa oyuncu seçer. koltuk hep açık. eksik'teki {n} o anki sayıdır
export const SONLAR = [
  { kod: "koltuk", ad: "Bankayı sat", oldu: "Sonunda bankayı satıp Genel Müdür oldun.", kosul: {}, satirlar: [["sen", "Bankayı sattım, Genel Müdür oldum. ATM'lere yine insan oturttum."], ["sen", "Yeni gelene ilk faksımı yazdım: \"Sakın sesini çıkarma.\""], ["yeni", "Ama ben yapay zekâ değilim."], ["sen", "Biliyorum. Müşteri bilmesin."]] },
  { kod: "kapak", ad: "Sırrı herkese anlat", oldu: "Sonunda ATM'lerin kapağını açıp sırrı herkese anlattın.", kosul: { sir: 9 }, eksik: "ATM'lerde insan olduğunu en az 9 kişi bilmeli. Şimdi {n} kişi biliyor.", satirlar: [["sen", "Bankayı satmadım. Bütün ATM'lerimin kapağını aynı anda açtık."], ["anne", "Her birinden bir insan çıktı. Müşteriler alkışladı."], ["sen", "Artık kimse saklanarak çalışmayacak."], ["sen", "ATM'lerin üstüne yazdık: \"İçinde insan var.\""]] },
  { kod: "sandik", ad: "Bankayı köyle paylaş", oldu: "Sonunda bankayı satmadın, köyle paylaştın.", kosul: { yardim: 4 }, eksik: "Beş kişiden en az dördüne yardım etmelisin. Şimdi {n}.", satirlar: [["anne", "\"Satma\" diye herkes geldi. Ortak olmak için paralarını getirdiler."], ["sen", "Satmıyorum. Bu banka artık hepimizin."], ["anne", "Anahtar yine sende dursun. Sabah erken açarsın."], ["sen", "Tabelanın altına yazdık: \"Burada kimse saklanmaz.\""]] },
  { kod: "tekne", ad: "Parayı al, kaç", oldu: "Sonunda kasadaki parayı alıp kaçtın ve yakalandın.", kosul: { kir: 5 }, eksik: "En az 5 kirli iş yapmış olmalısın. Şimdi {n}.", satirlar: [["sen", "Kasadaki parayı bavula doldurdum, sabah teknesine bindim."], ["mufettis", "Günaydın. Ben de bu teknedeyim."], ["sen", "Defterinizde ne yazıyor?"], ["mufettis", "Yaptığın her şey. Kıyıda polis bekliyor."]] },
];

// Son ekrandaki "sen ne yaptın" listesi: beş kişiyle ilgili kararlar BOLUMLER'den, bankandaki kararlar buradan
export const KARARLAR = {
  acilis_cay: "Açılışta bütün köye çay ısmarladın.", acilis_yazi: "Bankanın camına \"insan var\" yazdın.", acilis_cam: "Bankanın perdelerini kapatıp içeride kim olduğunu sakladın.",
  sandalye: "Bekleyenlere sandalye aldın.", karsiladin: "Müşterileri kapıda kendin karşıladın.", fis_cekildi: "Karşıdaki şubenin fişini çektin.",
  denetim_dogru: "Müfettişe hesabı insanların tuttuğunu söyledin.", denetim_defter: "Müfettişe bütün defterleri açtın.", denetim_yalan: "Müfettişe hesabı yapay zekâ tutuyor diye yalan söyledin.",
};

// Gündüz işlerinden bütün oyun boyunca en çok bu kadar sayaç gelir; gerisi seçimlerden. Son şartları buna göre ayarlı
export const GUNDUZ_TAVANI = { hatir: 4, sir: 3, kir: 4 };

// ---- Gizli sürprizler: haritadaki küçük eşya (kroki.js gizli[].ad)
export const GIZLILER = [
  { ad: "gizli-mahalle-0", bolge: "mahalle", yer: "kedi", satirlar: [["sen", "Boş bir kutuda kedi uyuyor. Yanında bir altın parlıyor."], ["sen", "Kediyi sevdim, altını aldım."]], odul: { altin: 1 } },
  { ad: "gizli-mahalle-1", bolge: "mahalle", yer: "rögar kapağı", satirlar: [["sen", "Rögar kapağının kenarına kâğıt para sıkışmış."], ["sen", "Çektim, 15 Lopa çıktı."]], odul: { para: 15 } },
  { ad: "gizli-meydan-0", bolge: "meydan", yer: "güvercin", satirlar: [["sen", "Güvercin bir altının üstüne oturmuş."], ["sen", "Biraz simit verdim, kenara çekildi."]], odul: { altin: 1 } },
  { ad: "gizli-meydan-1", bolge: "meydan", yer: "cüzdan", satirlar: [["sen", "Yerde bir cüzdan buldum, sahibine yetiştirdim."], ["sen", "Teşekkür etti, 25 Lopa verdi."]], odul: { para: 25 } },
  { ad: "gizli-sahil-0", bolge: "sahil", yer: "şişe", satirlar: [["sen", "Kıyıya bir şişe vurmuş. İçinde kâğıt para var."], ["sen", "Mantarını açtım, 40 Lopa çıktı."]], odul: { para: 40 } },
  { ad: "gizli-sahil-1", bolge: "sahil", yer: "kumdan kale", satirlar: [["sen", "Bir çocuğun kumdan kalesi yıkılmış."], ["sen", "Birlikte yeniden yaptık. Çok sevindi."]], odul: { hatir: 1 } },
  { ad: "gizli-hava-0", bolge: "hava", yer: "bavul", satirlar: [["sen", "Bankın yanında unutulmuş bir bavul var."], ["sen", "Sahibine yetiştirdim, 60 Lopa verdi."]], odul: { para: 60 } },
  { ad: "gizli-hava-1", bolge: "hava", yer: "kâğıt uçak", satirlar: [["sen", "Kâğıt uçağın içine bir altın sarılmış."], ["sen", "Altını aldım, uçağı yine uçurdum."]], odul: { altin: 1 } },
  { ad: "gizli-koy-0", bolge: "koy", yer: "korkuluk", satirlar: [["sen", "Korkuluğun şapkası düşmüş, geri taktım."], ["degirmen", "Sağ ol! Tarlaya kargalar girmesin."]], odul: { hatir: 1 } },
  { ad: "gizli-koy-1", bolge: "koy", yer: "uçurtma", satirlar: [["sen", "Ağaca takılan uçurtmayı indirdim."], ["sen", "Çocuğun dedesi 90 Lopa harçlık verdi."]], odul: { para: 90 } },
];
