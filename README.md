# ATM'nin İçindeki Adam

ATM kendi kendine çalışmıyor. İçindeki adam sensin.

**[Oyna](https://biontra.github.io/atm-oyunu/)** (telefonda dik tut, kurulum yok)

<img src="docs/oyun-ekrani.jpg" width="820" alt="Solda ATM\'nin içi: dişliler, para yuvası ve camdan bakan müşteriler. Ortada akşam vakti Sahil haritası. Sağda para çantasıyla bankaya giden yol">

Müşteri tutarı yazar, sen banknotları elle denkleştirip yuvadan itersin. Kartın şifresini, havalenin IBAN'ını kontrol eder, sahte banknotu ayırırsın. Akşam parayı hırsızlara kaptırmadan bankaya götürür, sokağa çıkarsın: dükkânların kirası, yemek, berber, kıyafet, ev. Gece ya birinin işine koşarsın ya uyursun.

Beş yer var, her birinin işi ve hikâyesi başka: Mahalle, Meydan, Sahil, Havalimanı, Köy. Sonunda kendi bankanı açarsın; bölümleri gerçek saatle iki güne yayılır, dört sondan birine çıkar. Banka da para birimi (Lopa) da uydurmadır.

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
| `gorsel.js`, `manzara.js`, `sokak.js`, `cephe.js` | Işık ve yansıma, camın dışındaki sokak, gece sokakları ve varılan yerler |
| `kroki.js`, `mahalle.js`, `evler.js`, `carsi.js`, `anaekran.js` | Beş haritanın planı ve sahnesi, dükkânların dışı, akşam ekranı |
| `mekan.js`, `mekan-*.js` | Binaların içi: odalar, sahipleri, tezgâhtaki ürünler |
| `bolge-is.js`, `is-panel.js` | Her bölgenin kendi gündüz işi |
| `yasam.js`, `esnaf.js`, `ev.js`, `evim.js` | Kira, yemek, enerji, uyku, dükkânlar, ev ve eşyası |
| `gorev.js`, `kacis.js`, `saklan.js`, `eslestir.js`, `daire.js` | Gece işleri ve dört oyunu |
| `banka.js`, `banka-ekran.js` | Kendi bankan, kredi masası, sonlar |
| `oyun-kural.js`, `salon.js` | Üç mini oyun: kuralı ve sahnesi |
| `hikaye-veri.js`, `anlati.js`, `hoca.js` | Konuşmalar, seçimlerin sonucu, Çaycı Hasan'ın öğüdü |
| `ses.js`, `ses-yap.js` | Kodla üretilen sesler |
| `araclar/hesap.js` | On altı oyuncu tipiyle hedefe kaç dakikada varıldığını ölçer: `npm run hesap` |
| `test/` | Kural testleri: `npm test` |

Tasarım kararları: [docs/tasarim.md](docs/tasarim.md), ayrıntılı kurallar: [docs/tasarim-buyuk.md](docs/tasarim-buyuk.md)

Kullanılan hazır parçalar: [three.js](https://threejs.org) (MIT), Barlow Condensed yazı tipi (OFL). Lisansları `lib/` içinde.
