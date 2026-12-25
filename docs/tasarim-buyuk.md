# Büyük sürüm: ilk tasarım notları

**Bu sayfa 24 Aralık'taki ilk nottur, birçok kural ve fiyat sonradan değişti.** Bugünkü kurallar [tasarim.md](tasarim.md) içinde, bugünkü sayılar [ekonomi.json](../ekonomi.json) içinde.

Yazılar [hikaye-veri.js](../hikaye-veri.js), denetimi `test/hikaye-veri.test.js`. Kira, enerji, yemek, uyku, ev ve dekor `yasam.js` ile `ekonomi.json` "yasam" bölümünde yazıldı, burada tekrarlanmaz.

## 1. Bir gün

| Saat | Ne olur |
|---|---|
| Sabah | Genelge, varsa `sabah` sahnesi |
| Gündüz | Gişe. Arada o bölgenin kendi işi gelir, kuyrukta en çok bir tane |
| Akşam | Çanta bankaya. Kira kapı kapı, yemek, alışveriş, ünlemli kapılar |
| Gece | Bir yan görev ya da doğrudan yatmak |

Gün "yarına geç" ile değil evde yatınca biter. Bölge işini çalışan ve OTO yapamaz, üstünde "bu sende" yazar; çalışan arkadakine bakar. Bölge işi kaçarsa ceza yok.

## 2. Kayıtta yeni alanlar

| Alan | Varsayılan | Ne |
|---|---|---|
| `hatir, sir, kir` | 0 | Üç gizli sayaç, 0'ın altına inmez |
| `bayrak` | `[]` | Verilen kararlar |
| `gorevler`, `gizli` | `[]` | Kazanılan yan görevler, bulunan sürprizler |
| `kiraOzel` | `{}` | Hikâyenin değiştirdiği günlük kira, `{ berber: 3 }` |
| `gorduGun` | `{}` | Sahnenin görüldüğü gün. Yoksa 0 sayılır |
| `banka` | `null` | `{ ad, t0, enGec, bolum, krediler }` |
| `sonlar` | `[]` | Görülen sonlar. Baştan başlayınca silinmez |

Eski kayıtta hepsi varsayılanla dolar. Kaçırılan sahneler otobüsle dönünce kapılarda bekler, o yüzden eski kayıttan da dört sona varılır. Eskiden müdür olan `son` sahnesini görmüştür: Köy bitince yalnız `kutu` oynar. `sonlar` yeni oyunda sıfırlanan kaydın dışında durmalı.

## 3. Sahne kuralları

- `kosul` alanlarının hepsi tutmalı. `gun` oyunun günü, `subeGun` bölgenin günü, `atm` o bölgede kurulu en az.
- `sonra`: o sahneler **önceki bir günde** görülmüş olmalı, yoksa seçimin sonucu aynı akşam çıkar. Gün `gorduGun`da tutulur. `final` ve `banka` sahnelerinde bekleme yok.
- `acik`: `acikBolge` tam bu sayı. `calisan`: bölgenin çalışanı işe alınmış. `mudur`: müdür olmuş. `bolum`: bankanın o bölümü oynanmış.
- Sahnenin kendi `etki`si seçimsiz uygulanır.
- Kapısı olan sahne binada ünlemle bekler. Kapısı olmayan akşamda en çok ikisi kendiliğinden açılır.
- Aynı kapıda ünlem, kira ve laf varsa sıra: kira, sahne, laf.
- Para isteyen seçim paran yetmiyorsa gridir. Her sahnede bedava bir seçenek vardır.
- Kapıyı açan kişi: `KAPIDA[bolge][kapi]`, yoksa kapının anahtarı.
- "cayci" hem mahalledeki kahvenin hem Sahil'deki çay bahçesinin sahibi Hasan'dır, dostluğu tektir.
- Ünlem ya da baloncuk kaldıysa durakta "Arkanda 2 ünlem, 1 iş kaldı" yazar. Kimse durdurulmaz. Gece işinden sonra da otobüs çalışır: oyuncu eski mahallede bir iş yapıp aynı gece döner, orada çalışmak zorunda kalmaz.
- Kira almayan dükkânda (kahve, büfe, berber, giyim) günün ilk ziyareti dostluk +1. Yoksa Hasan'ın dostluk lafları Sahil'e kadar açılmaz.

**Yol gösterme:** Her bölgede dördüncü ATM'de biri otobüsün neyi beklediğini söyler (`durak`, `d_durak`, `s_durak`, `h_durak`, `k_durak`). Durağın etiketinde hep "ATM 4/5, alet 2/4" yazar. İkisi de dolunca yanıp söner. Faks beşinci ATM'de sıradaki yeri söyler.

## 4. Bölge işleri

Sayılar `ekonomi.json` "bolge_isi" bölümünde, kurallar `bolge-is.js`te.

| Bölge | İş | Başlar | Doğru | Yanlış |
|---|---|---|---|---|
| Mahalle | Veresiye | 3. gün | parayla | parayla |
| Meydan | Para bozma | 1. gün | tutarın %6'sı + 3 + kâğıt başına 0,8 | VER yanmaz |
| Sahil | Ses | 2. gün | 14 | ihtar |
| Havalimanı | Bavul, dövizle birlikte | 1. gün | 24 | ihtar |
| Köy | Tartı | 2. gün | tutarın %16'sı | fazlası senden |

**Veresiye.** Kart: istediği, sözü, son iki satır. Üç iz: duran borç, deftere uymayan söz, son aldığının iki katından fazlası. İz yoksa TAMAM, bir izde YARISI, iki izde YOK.

| Verdiğin | İz yok | Bir iz | İki iz |
|---|---|---|---|
| TAMAM | +%25 | batar | batar |
| YARISI | +%25 | +%25 | batar |
| YOK | hatır -1 | 0 | 4 Lopa |

Para senin cebinden çıkar, sonucu ertesi sabah tek satırdır (`donus`). Şans yok. İlk gelen İsmet izsizdir.

**Para bozma.** Büyük parayı uzatır, şartını söyler (`sart`): istemediği banknot, en az, en çok ya da tam kaç kâğıt. İsteğe bağlı ek, günde bir **dalga**: 20 saniyede 4 müşteri, sabırları 12 saniye, prim 1,5 kat; 3 saniye önce `SOZLER.dalga`dan bir satır.

**Ses.** Üç cevap karışık sırada. İnsanca cevap 13 bahşiş getirir ama şüphe lambası bir artar. 2. günden 7. güne kadar her sabah bir kural eklenir; panelde o sorunun kuralı yazar.

**Bavul.** 6-9 siluet. Yasak olana dokun, halka çıkar; düğmede "GEÇİR" ya da "2 EŞYA AYIR" yazar. İlk yedi sabah birer kural gelir, aynı anda en çok üçü geçerlidir.

**Tartı.** Tahtada günün fiyatı, fiyat çarpı miktar ödenir. Hilede teraziye dokununca fazlalık kalkar, +12 Lopa. Boşuna dokunursan köylü darılır, sabrı 5 saniye azalır. Üç kalem toplam 300'ü geçmez.

## 5. Fiyatlar

Mahalle bugünkü gibi kalır, jüri ilk bölgeyi 5 dakikada görür. Gelir ve kira `ekonomi.json`daki gibi, yalnız fiyatlar artar. (26 Aralık'ta değişti, güncel tablo: [tasarım](tasarim.md#ekonomi).)

| Bölge | Gün | Yeni ATM | Aletler | Kıyafet | Kaset | Salon ödülü |
|---|---|---|---|---|---|---|
| Mahalle | 45 sn | 30, 45, 60, 80 | 35, 55, 45, 70, 60, 85 | x1 | 15 | x1 |
| Meydan | 47 | 90, 130, 180, 240 | 80, 120, 170, 230, 300 | x2 | 20 | x2 |
| Sahil | 50 | 240, 310, 390, 470 | 200, 280, 360, 440, 520 | x3 | 30 | x3 |
| Havalimanı | 50 | 480, 580, 690, 800 | 420, 520, 620, 720, 820 | x4 | 45 | x4 |
| Köy | 50 | 700, 850, 1000, 1150 | 600, 700, 800, 900, 1000 | x5 | 60 | x5 |

- **Bölge şartı:** Meydan'dan itibaren otobüs 5 ATM ve 4 alet ister, Köy'den Merkez'e giden de. `terfiDurumu` ve Hasan'ın öğüdü (`hoca.js`) ikisine de bakmalı, yoksa Hasan kalkmayan otobüsü gösterir.
- **Yakın hedef:** ekranda hep en ucuz sıradaki şey yazar. Üç akşam üst üste parası yetmeyene o şey %25 iner. Parası yetip almayana inmez, yoksa beklemek kârlı olur.

**Süre, ölçüldü.** `hesap.js` botları bu fiyatlarla, kira, yemek ve bölge işleri açıkken, dört alet şartıyla oynatıldı (beşer oyun, ortanca):

| Oyuncu | Bölgelerin bittiği gün | Müdür | Bot süresi |
|---|---|---|---|
| Usta | 3, 6, 13, 21 | 32. gün | 67 dk |
| Makul | 3, 8, 16, 27 | 40. gün | 85 dk |
| Yeni başlayan | 6, 13, 24, 38 | 54. gün | 116 dk |

Üst üste en çok iki akşam bir şey alınmadan geçiyor. Bot akşam gezmez, konuşma okumaz, gece işine çıkmaz; bunlar günde 1-2 dakika eklerse makul oyuncu 2-3 saat oynar (tahmin). Ev, kıyafet ve berber harcaması ölçüme girmedi, girerse uzar. Önceki fiyatlarla Köy tek başına 18 gün sürüyordu, o yüzden Sahil'den sonrası indirildi.

## 6. Yan görevler

Gece başına bir tane, kapıda baloncuk. Çıkmak 25 enerji. Kaybeden aynı gece bedava yeniden dener, her denemede bir basamak kolaylaşır; bırakırsa iş ertesi gece yine oradadır. Kovalanıyorsa baloncuk kırmızıdır.

| Kim | Kapı | Adımlar |
|---|---|---|
| Postacı Şükrü | Mahalle, park | kaçış, daire, saklanma |
| Müzeyyen Teyze | Mahalle, fırın | daire, eşleştirme |
| Çalgıcı Rüştü | Meydan, çiçekçi | kaçış, saklanma, eşleştirme |
| Terzi Nihat | Meydan, terzi | eşleştirme, daire |
| Kaptan Yusuf | Sahil, iskele | eşleştirme, saklanma, kaçış |
| Temizlikçi Gülbahar | Havalimanı, iç hatlar | eşleştirme, daire, kaçış |
| Çoban Durmuş | Köy, yayla | kaçış, saklanma |
| Ebe Hacer | Köy, sağlık ocağı | daire, kaçış |

- **Zorluk:** motorların 0-8 basamağı, `GOREVLER[].seviye`. Motorların test botlarıyla ölçüldü: acemi bot ilk denemede en zorda (keçi koşusu) %47, saklanmada %88 kazanıyor. Kovalayan yoksa kaçışta yakalanma da yok, o iki görevde zorluk hedeften gelir ve bot hiç kaybetmiyor.
- **Süre:** kaçış, saklanma 50-75 saniye. Daire botla 15-25 saniye, insanda biraz uzar; 45'in altında kalan tek motor o.
- **Ödül:** bölgenin günlük kazancının beşte biri ile üçte biri arası, 20 Lopa'dan 220'ye. Son adım hep hatır +1, beşinde altın da var.
- Derece 2'de para 1,15, derece 3'te 1,3 kat.
- `odul.dekor`: oturduğun evde o seçenek bedava alınmış sayılır.
- Hızlı oyuncu Mahalle'de üç gece geçirir, beş işin hepsine yetişmez. Kalanlar bekler.
- Kapısında hem ünlem hem baloncuk varsa önce ünlem.

## 7. Üç sayaç

| Sayaç | Artıran | Oyuncu nerede görür |
|---|---|---|
| hatir | Birine iyilik | Defterde "Seni seven" ve son iki isim |
| sir | İçeride insan olduğunu söylemek | "Sırrı bilen" |
| kir | Hile, yalan, gizli iş | "Kirli iş" |

Defterde sayı yazmaz, dolan bir çubuk durur. Seçimden sonra ekranda "Zehra bunu unutmaz" gibi tek satır yeter.

**Tavan şart:** ses ve veresiye her müşteride sayaç artırırsa bütün sonlar birkaç günde kendiliğinden açılır, seçimler boşa gider. Gündüz işlerinden bütün oyunda en çok hatır 4, sır 3, kir 4 gelsin (`GUNDUZ_TAVANI`). Hile yapılan gün `kir` +1.

Dostluk (`dost`) ayrıdır: kira elden ödendikçe artar, 3'te ve 7'de yeni laf açar.

## 8. İkinci perde: kendi bankası

Köy bitip müdür olunca `final` sahneleri peş peşe oynar, `kutu` sahnesi `banka_acik` bayrağını ve 800 Lopa tazminatı verir: kredi masası boş ceple açılmaz. Oyuncu dört hazır addan birini seçer, köydeki "banka" kapısı artık onundur.

**Bölümler:** 0, 3, 7, 12, 18, 24, 32, 40, 48. saat. Kaçmaz, birikir, sırayla oynanır. Çıkışta "Sıradaki 14.20'de" yazar.

**Bir uğrayış:** hikâye ve masa 2-3 dakika, yanında bir normal günle 5 dakika.
1. Geçen bölümün kredileri kapıdan döner (`donus`).
2. Bölümün sahnesi ve seçimi.
3. Eski kararların izi: `banka` sahneleri.
4. Kredi masası, üç kişi.
5. İsteyen beş bölgeye döner, normal gün oynar. **Biten her gün sıradaki bölümü yarım saat öne çeker**, bölüm başına en çok 2 saat (`gunKisaltir`, `gunTavan`: `t0` geri alınır). Hiç oynamayan 48, çok oynayan en az 32 saatte bitirir. Böylece iki bölüm arasında gelen boş dönmez.

Paranın gideceği yer: krediler, bölüm seçimleri (150-700), köşk (2600) ve dekoru.

**Kredi masası.** Kartta kişi, istek, tutar, aylık kazancı, borcu, defter notu ve sözü durur.
- Yük = (tutar + borç) / aylık kazanç. 3'e kadar VER, 6'ya kadar AZ VER (yarısı), üstü OLMAZ.
- Sözü deftere uymuyorsa bir basamak düş. Kural masanın üstünde asılı durur.
- Verilen para hemen çıkar, sıradaki bölümde kazancı ya da zararıyla döner (`BANKA.oranlar`). Doğru karar ayrıca 20 Lopa masa ücreti getirir.

| Doğrusu | VER | AZ VER | OLMAZ |
|---|---|---|---|
| VER | +%20 | +%8 | 0 |
| AZ VER | -%30 | +%15 | 0 |
| OLMAZ | -%60 | -%25 | 0 |

Bazı başvurularda doğru karar kalbi kırar (`etki`): ebenin arabası zarar ettirir ama hatır +2 verir. Paran tutara yetmiyorsa VER gri olur.

**Arkada dönen ATM'ler:** saatte, bütün ATM'lerin günlük gelirinin %10'u, yani 43 Lopa (`atmPayi`). Tavan ilk perdede 2, burada 8 saat (`tavanSaat`). %15'te beklemek kredilerden çok kazandırıyordu, seçimlerin fiyatı hissedilmiyordu.

**Saat:** `banka.t0` ile tutulur. Telefon saati geri alınırsa `enGec` geçerlidir. Jüri için `?perde2`: 1 saat = 5 saniye, ayrı kayıt.

## 9. Sonlar

48. saatte levhanın altına ne yazılacağı sorulur. Tutanlar arasından oyuncu seçer, kapalı olanda ne eksik yazar.

| Son | Şart |
|---|---|
| Koltuk | hep açık |
| Açık kapak | sir 10 |
| Herkesin sandığı | hatir 25 |
| Sabah teknesi | kir 12 |

Şartlar kâğıt üstünde biner rastgele oyunla ayarlandı. Gündüz işlerinden tavanın yarısını toplayan rastgele oyuncuların %27'si yalnız Koltuk'a varıyor, dördünü birden açan %1. Birinin peşinden giden, yan görev ve gündüz sayacı olmadan da varıyor. Son ekran `KARARLAR` listesinden ne yaptığını okur: her bölgeden son karar, bankadan son iki. Altında "Sonlar 1/4" yazar. Sondan sonra 48. saatin öncesine dönülüp başka son denenebilir.

## 10. Gizli sürprizler

Haritada küçük, etiketsiz, bir kez dokunulur (`gizli-<bolge>-0/1`).

| Bölge | Nerede | Ödül |
|---|---|---|
| Mahalle | Kedi | 1 altın |
| Mahalle | Rögar kapağı, **1. not** | 15 Lopa |
| Meydan | Güvercin | 1 altın |
| Meydan | Cüzdan | 25 Lopa |
| Sahil | Şişe, **2. not** | 40 Lopa |
| Sahil | Kumdan kale | hatır +1 |
| Havalimanı | Bavul | 60 Lopa |
| Havalimanı | Kâğıt uçak | 1 altın |
| Köy | Korkuluk | hatır +1 |
| Köy | Uçurtma, **3. not** | 90 Lopa |

Üç not da "F." imzalı. Üçü bulununca Hasan kim olduğunu söyler (2 altın), 24. saatte Fikret'le ayrı bir konuşma açılır (sir +1).

## 11. Kodlarken

- **`sabah` sahneleri hiç açılmıyor:** `oyun.js` yalnız "acilis" ve "final" soruyor. `d_bozma`, `s_ses`, `h_fikret`, `k_tarti` bölge işini anlatan sahneler, genelgeden önce sorulmalı.
- **Kapıyı açan kişi:** `esnaf.js` kapının anahtarını kişi sanıyor. Mahalle lokantasında Mesut çıkar, kahvede adı "kahve" yazar. Ad, yüz, laf ve dostluk `kapidaki()` ile alınmalı.
- **Final yarıda kalırsa:** açılışta `son` görülmüşse final bir daha sorulmuyor, `kutu` kaçar, banka hiç açılmaz. Şart `son` değil `banka_acik` bayrağı olsun. `son_bavul_*` ve `kutu` arka arkaya açılmalı.
- Köy'ün "banka" kapısı `banka_acik` olunca defter yerine kendi bankanı açar. Açılış ekranında da bölüm düğmesi olsun.
- `ekonomi.json`: `bolge_isi.mahalle.ilk_gun` 4 yerine 3. Makul oyuncu Mahalle'yi 3. akşam bitiriyor, 4 kalırsa veresiyeyi hiç görmez.
- `SOZLER.kira_*` ve `tekrar_acildi` bağlı değil, `esnaf.js` kendi cümlelerini yazıyor.
- `sahile` sahnesi artık Meydan'ı söyler, adı aynı.
- Eski iş listesi (Sahil'de para kurutma) geçersiz, 4. bölüm geçerli.
- **Kalan sıra:** sabah sahneleri, `kapidaki`, fiyatlar, dört alet şartı, final zinciri, ikinci perdenin ekranı, sonlar, gizliler, dalga. Yetişmezse dalga çıkar. Sonlar çıkmaz.
