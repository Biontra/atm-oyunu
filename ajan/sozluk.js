// Ekonomi dosyasındaki sayıların tek cümlelik anlamı: ajan bunları okuyarak hangi sayının neyi değiştirdiğini bilir.
export const BOLUM = {
  genel: "Gün uzunluğu, prim, müşteri sıklığı, banknotlar",
  isler: "Müşterinin istediği işlerin sıklığı ve ek primleri",
  oto: "OTO düğmesi: para sayma makinesi oyuncunun yerine çalışınca",
  ekip: "Çalışanın (Tolga, Selim, Ece, Nermin, Zeliha) kendi gişesinde yaptığı iş",
  makine: "Para sayma makinesinin hızı", dedektor: "Sahte para dedektörünün hızı", okuyucu: "Evrak okuyucunun hızı",
  yatirma: "Müşterinin para yatırması ve sahte yakalama ödülleri",
  hile: "Müşteriyi kandırıp para saklama: kazanç, yakalanma riski, ceza", temiz_gun: "Hile yapmadan geçen günün ödülü",
  subeler: "Beş bölge: ATM fiyatı, geliri, kirası ve yükseltmelerin fiyatı (basamaklar)", kartlar: "Yükseltmelerin etkisi",
  doviz: "Havalimanında döviz", maas_gunu: "Maaş gününde kalabalık", bolge_isi: "Her bölgenin kendine özgü işi",
  yol: "Akşam parayı bankaya götürürken hırsızlar", yasam: "Yemek, enerji, ev, berber", kisisel: "Eşyalar: hız, zekâ, güç, karizma, şans, dikkat",
  cevrimdisi: "Oyun kapalıyken kazanç ve tavanı", reklam: "Oyun içi sahte reklam ödülü", oyunlar: "Mini oyun eşikleri ve ödülleri", cocuk: "Tuşlara basan çocuk", magaza: "Altınla alınanlar", altin: "Altın kazanma",
};
export const ANLAM = {
  ilk_gun_sn: "1. günün süresi (sn)", gun_sn: "bir günün süresi (sn); bölge kendi değerini verebilir", prim_orani: "oyuncunun verdiği her tutardan aldığı pay", seri_adedi: "kaç hatasız müşteride bir bahşiş gelir", seri_bahsisi: "o bahşişin tutarı",
  musteri_araligi_sn: "iki müşteri arası süre", musteri_sabri_sn: "müşterinin beklediği süre", limit: "bir müşterinin çekebileceği en çok para", ikmal_ucreti: "kaset doldurma ücreti", ihtar_bedava: "günde cezasız ihtar sayısı",
  "oto.prim_payi": "OTO açıkken oyuncunun gişesinden gelen primin kalan payı (1 = kendin yapmakla aynı)", "oto.devral_sn": "OTO'nun müşteriyi devralma süresi", "oto.bas_sn": "OTO'nun tuşa basma süresi",
  "ekip.prim_payi": "çalışanın yaptığı işten kalan prim payı", "ekip.islem_sn": "çalışanın bir müşteriye harcadığı süre", "ekip.musteri_carpani": "ikinci gişe açılınca müşteri aralığı bununla çarpılır (küçük = daha çok müşteri)",
  "makine.bekleme_sn": "para sayma makinesinin iki kullanım arası beklemesi", "makine.banknot_sn": "makinenin bir banknotu sayma süresi", "cevrimdisi.saatte": "oyun kapalıyken saatte kazanç", "cevrimdisi.tavan_saat": "kapalıyken en çok kaç saat sayılır",
  "yatirma.prim_orani": "yatırılan paradan pay", "yatirma.yakalama_odulu": "yakalanan her sahte için ödül",
};
