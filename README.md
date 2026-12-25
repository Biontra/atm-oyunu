# ATM'nin İçindeki Adam

ATM kendi kendine çalışmıyor. İçindeki adam sensin.

**[Oyna](https://biontra.github.io/atm-oyunu/)** (telefonda dik tut, kurulum yok) · **[60 saniyelik sessiz demo](docs/demo.mp4)**

<img src="docs/oyun-ekrani.jpg" width="820" alt="Soldan sağa: müşterinin istediği 130 Lopa'yı denkleştirmek, el yazısıyla yapılmış sahte 20'lik, avlulu evleriyle parmakla gezilen Mahalle haritası, alınca ne değişeceğini yazan dükkân">

Müşteri tutarı yazar, sen banknotları elle denkleştirip yuvadan itersin. Kartın şifresini, havalenin IBAN'ını kontrol eder, sahte banknotu ayırırsın. Akşam parayı hırsızlara kaptırmadan bankaya götürür, sokağa çıkarsın: dükkânların kirası, yemek, berber, kıyafet, ev. Gece ya birinin işine koşarsın ya uyursun.

Beş yer var, her birinin işi ve hikâyesi başka: Mahalle, Meydan, Sahil, Havalimanı, Köy. Sonunda kendi bankanı açarsın; bölümleri gerçek saatle iki güne yayılır, dört sondan birine çıkar. Banka da para birimi (Lopa) da uydurmadır.

## Nasıl oynanır

1. Ekranda yazan tutarı okuyup destelerdeki banknotlara dokun. Elindeki paraya iki kez dokun ya da **VER**'e bas.
2. Para yatırana bak: LAPO yazıyorsa sahtedir, **PARÇALA**. Kartta, şifrede, IBAN'da uymayan satırı işaretle.
3. Akşam çantayı bankaya götür, yolda hırsızın üstüne dokun.
4. Haritada yeni ATM kur, makineni geliştir, stajyer al. Bir yer dolunca otobüs seni sonrakine götürür.

Takılırsan "Hasan'a sor" sıradaki işi söyler. Kayıt kendi tarayıcında durur. Yalnız `?deneme=` linkiyle açılırsa oyun süresi ve bırakılan yer isimsiz sayılır.

## Ekonomi özeti

| Oyuncu | İlk hedef | Mahalle biter | Beş yer biter |
|---|---|---|---|
| Hiç dokunmayan | 5,2 dk | 46 dk | 222 dk |
| OTO'ya bırakan | 1,0 dk | 18 dk | 121 dk |
| Makul oynayan | 1,0 dk | 15 dk | 112 dk |
| Optimum oynayan | 0,7 dk | 8,6 dk | 74 dk |

Makul oynayan Mahalle'yi 9. günde, beş yeri 62. günde bitirir. İlk akşam tek yeni ATM'ye para yeter.

Süreler robot oyuncuyla ölçüldü (`node araclar/strateji.js`), insanla değil. Bütün sayılar `ekonomi.json` içinde, gerekçeleri [tasarım sayfasında](docs/tasarim.md#ekonomi).

## Bilinen eksikler

- Gerçek telefonda henüz denenmedi. Kare hızı düşerse görüntü kalitesi kendiliğinden iner.
- Henüz oyuncu testi yok: ölçüm hazır, ilk 10 oyuncu bekleniyor ([durum](docs/oyuncu-testi.md)).
- Sesler ölçülerek ayarlandı, kulakla tek tek dinlenmedi.
- Bankanın bölümleri gerçek saatle açılır, telefonun saatini ileri alan beklemeden geçer.
- Kayıt dosyasını elle değiştiren parasını artırabilir. Tek oyunculu olduğu için böyle bırakıldı ([deneme listesi](docs/kirma-testi.md)).

## Bilgisayarında çalıştır

```bash
python3 -m http.server 8862
```

Sonra tarayıcıda `http://localhost:8862` adresini aç.

## Nerede ne var

| Dosya | İş |
|---|---|
| `ekonomi.json` | Oyundaki bütün sayılar |
| `kurallar.js` | Oyunun kuralları, ekrandan bağımsız |
| `sahne.js`, `parca.js`, `el.js`, `yol.js` | 3B sahne, kodla çizilen modeller, müşterinin eli, bankaya yol |
| `incele.js`, `mercek.js`, `kiyici.js` | Para inceleme: büyüteç ve mor ışık, nerede durup ne zaman okudukları, parçalayıcı |
| `kisiler.js`, `yuz.js`, `ten.js`, `musteri.js`, `insan.js` | Herkesin görünüşü, yüzler, ten, saç ve kumaş, camdaki müşteriler, sokaktakiler ve çalışanlar |
| `gravur.js`, `govde.js` | Banknot baskısı tarzı: mürekkep kontur, basamaklı ışık, tarama. ATM'nin içindeki makine |
| `gorsel.js`, `manzara.js`, `sokak.js`, `cephe.js` | Işık ve yansıma, camın dışındaki sokak, gece sokakları ve varılan yerler |
| `kroki.js`, `mahalle.js`, `evler.js`, `carsi.js`, `anaekran.js` | Beş haritanın planı ve sahnesi, dükkânların dışı, akşam ekranı |
| `mekan.js`, `mekan-*.js` | Binaların içi: odalar, sahipleri, tezgâhtaki ürünler |
| `hizli-tur.js` | Kapaktan açılan 60 saniyelik hızlı tur: kendi rekoru var, asıl kayda dokunmaz |
| `bolge-is.js`, `is-panel.js` | Her bölgenin kendi gündüz işi |
| `yasam.js`, `esnaf.js`, `ev.js`, `evim.js` | Kira, yemek, enerji, uyku, dükkânlar, ev ve eşyası |
| `gorev.js`, `kacis.js`, `saklan.js`, `eslestir.js`, `daire.js` | Gece işleri ve dört oyunu |
| `banka.js`, `banka-ekran.js` | Kendi bankan, kredi masası, sonlar |
| `oyun-kural.js`, `salon.js` | Üç mini oyun: kuralı ve sahnesi |
| `hikaye-veri.js`, `anlati.js`, `hoca.js` | Konuşmalar, seçimlerin sonucu, Çaycı Hasan'ın öğüdü |
| `ses.js`, `ses-yap.js` | Kodla üretilen sesler |
| `araclar/hesap.js` | Yirmi bir oyuncu tipiyle hedefe kaç dakikada varıldığını ölçer: `npm run hesap` |
| `test/` | Kural testleri: `npm test` |

Belgeler:

- Araştırma: [rapor okuması](docs/okuma.md), [incelenen 8 oyun](docs/oyun-analizi.md), [rakiplerle ekran ekran karşılaştırma](docs/gorsel-karsilastirma.md)
- Tasarım: [tek sayfa ve ekonomi](docs/tasarim.md), [ilk tasarım notları](docs/tasarim-buyuk.md)
- Deneme: [oyuncu testi](docs/oyuncu-testi.md), [kırma denemesi](docs/kirma-testi.md), [slop denetimi](docs/slop-denetimi.md)
- Yapay zekâ: [denge ajanı](ajan/README.md), [ekrandan arayüz okuma](goruntu/README.md)

Kullanılan hazır parçalar: [three.js](https://threejs.org) (MIT), Grandstander ve Caveat Brush yazı tipleri (OFL). Lisansları `lib/` içinde.
