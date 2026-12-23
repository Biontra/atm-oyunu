# ATM'nin İçindeki Adam (çalışma adı)

> Kısa molada telefonunda oynayan biri için, dışarıdan kullanılan ATM simülatörleri yerine, makinenin içinde banknotu elle denkleştirme sayesinde "tam tutturdum" hissi veren oyun.

**Tema:** Mahalle ATM'si kendi kendine çalışmıyor, içinde minik bir çalışan var. Müşteri 180 yazıyor, sen 100 + 50 + 20 + 10 verip yuvadan itiyorsun. Banka ve para birimi (Lopa) uydurma.

**Görünüş:** 3 boyutlu, telefonda dik ekran, sabit kamera. Tarayıcıda çalışır (three.js, MIT lisansı), bütün modeller kodla çizilir, hazır model kullanılmaz.

![Oyun ekranı](oyun-ekrani.jpg)

## Çekirdek döngü

![Çalış, kazan, güçlen, devret, tayin](dongu.svg)

Seçim kuyruktan okunur: **kuyruk doluysa hız al** (paten, stajyer), **kuyruk boşsa müşteri çek** (tabela).

## Üç iş

| Müşteri | Sen ne yapıyorsun | Hata yaparsan |
|---|---|---|
| **Para çekiyor** | Tutarı banknotlarla denkleştirip VER'e basıyorsun | Fazlası senden kesilir, eksikse müşteri kızar |
| **Para yatırıyor** | Banknotlara bakıp sahte olana dokunuyor, AL'a basıyorsun | Kaçan sahte senden kesilir, gerçeği ayırırsan müşteri kızar |
| **Döviz bozduruyor** (havalimanı) | Tabeladaki kurla çarpıp Lopa veriyorsun | Para çekmeyle aynı |

Beş müşteriden ikisi kadarı para yatırıyor. Yatırılan banknotlar kasete giriyor, yani doldurma ihtiyacını azaltıyor. **Sahte para dört türlü:** rengi yanlış, LAPO yazıyor, üstündeki ATM'nin tek gözü var ya da öyle bir para yok (15 gibi).

**Maaş günü:** Arada bir 25 saniyelik kalabalık. Müşteriler çok sık gelir, primler 1,5 katına çıkar.

**Döviz:** İki uydurma para var, Dinka ve Yenko. Kur 45 saniyede bir değişir. "Kur çevirici" alana kadar hesabı oyuncu yapar.

**Kontrol:** Oyuncu yalnız dokunur, adam kendi yürür. Parayı parmakla sürüklemek konuşuldu, dokunmalı kalması seçildi (23 Aralık).

## İlk 5 dakika

| Süre | Ne oluyor | Oyuncu ne öğreniyor |
|---|---|---|
| 0:00 | İlk müşteri 50 istiyor, 50'lik destenin üstünde ok beliriyor | Dokun, VER'e bas |
| 0:15 | İkinci müşteri 130 istiyor | Banknotları birleştirmek |
| 0:25 civarı | Üçüncü müşteri para yatırıyor, içinden biri sahte | Sahteye dokun, AL'a bas |
| 0:30 civarı | İlk yükseltme: paten (40 Lopa) | Kazandığını harcamak |
| 1:00 civarı | Bir kaset bitiyor | Başka banknotla kurmak, kaset doldurtmak |
| 1:30 civarı | Üçüncü yükseltme | Kuyruğa bakıp seçmek |
| 2:30 civarı | İlk maaş günü | Kalabalıkta hızlı oynamak |
| 2:40 civarı | Stajyer geliyor, ilk işlemini yapıyor | Otomasyon |

**İyi hissettiren an:** Tutar tam denk gelince banknotlar sesle fırlar, altınlar dökülür, çalışan zıplar.

## Ekonomi

Bütün sayılar [ekonomi.json](../ekonomi.json) dosyasında.

| Gelir | Miktar |
|---|---|
| Doğru para çekme | tutarın %10'u |
| Doğru para yatırma | tutarın %4'ü |
| Yakalanan sahte | 5 Lopa |
| Doğru döviz bozdurma | tutarın %15'i |
| Üst üste 5 doğru işlem | 10 Lopa bahşiş |
| Mesai ücreti | dakikada 20 Lopa |
| Stajyerin işlemi | primin yarısı |
| Oyun kapalıyken | stajyer kazancının %5'i, en çok 2 saat (ilk stajyerle yaklaşık 165 Lopa) |

| Maliyet | Miktar |
|---|---|
| Kaset doldurma | 15 Lopa ve 6 saniye kapalı |
| Fazla para verme | fark senden kesilir, en çok 20 Lopa |
| Sahte para kabul etme | banknotun değeri senden kesilir, en çok 50 Lopa |
| Eksik verme ya da geç kalma | prim yok, müşteri gider |

**Fiyat formülü:** `fiyat = ilk fiyat × 2^seviye`. Yani her alışta fiyat ikiye katlanır.

| Yükseltme | İlk 3 fiyat | Her seviyede | En çok |
|---|---|---|---|
| Paten | 40, 80, 160 | yuvaya gidip gelme %25 kısalır (başta 4 sn) | 6 |
| Kaset | 60, 120, 240 | her banknottan %50 daha fazla (başta 8 adet) | 5 |
| Tabela | 70, 140, 280 | müşteri arası %25 kısalır (başta 6 sn) | 6 |
| Limit | 80, 160, 320 | en yüksek tutar %50 artar (başta 200) | 5 |
| **Stajyer (otomasyon)** | 120, 240, 480 | kendi başına işlem yapar (12 sn), sonra %30 hızlanır | 5 |
| Kur çevirici (havalimanı) | 600 | dövizin Lopa karşılığını ekranda gösterir | 1 |

**İlk hedef:** 2.200 Lopa biriktirip havalimanı ATM'sine tayin olmak. **İkinci hedef:** havalimanında 5.000 Lopa ile müdür olmak.

### Hedeflere kaç dakika?

| Oyuncu | İlk yükseltme | Stajyer | Havalimanı tayini | Sonra müdürlük |
|---|---|---|---|---|
| Makul oynayan | 0,4 dk | 2,6 dk | **13,5 dk** | 12,7 dk |
| Hızlı ve hatasız oynayan | 0,5 dk | 2,5 dk | 8,3 dk | 7,8 dk |
| Hiç yükseltme almayan | - | - | 16,3 dk | 32,9 dk |
| Müşteriye hiç bakmayan | 6,0 dk | 6,0 dk | 32,1 dk | 26,4 dk |

Bunlar [hesap.js](../araclar/hesap.js) ile 40'ar oyunun ortancası, oyunun gerçek kurallarıyla oynatıldı. Oyuncunun okuma, sahte bulma ve dokunma hızı varsayım, gerçek oyuncuyla ölçülmedi.

**Hesabın yakaladığı iki hata**
- İlk fiyat denemesinde (hedef 1.200) hiç yükseltme almayan 13,9 dakikada, alan 15,6 dakikada bitiriyordu. Yani yükseltme almak zarardı. Yükseltmelerin etkisi güçlendi, hedef büyüdü.
- Para yatırma eklenince o iş fazla kazandırdı ve yükseltme almak yine önemsizleşti. Yatırmanın primi ve sahte ödülü düşürüldü, hedef 2.200 oldu.

## Vazgeçilen 2 fikir

- **Gökyüzü memuru:** Kasabanın çelişen hava isteklerini yönetmek. İlginçti ama kuralı anlatmak uzun sürüyor, bir günde dengelemek zor.
- **Otomatın içindeki adam:** ATM'nin ilk haliydi. Raftan ürün atmak tek hareketti, para denkleştirmek her müşteride küçük bir bulmaca çıkarıyor.
