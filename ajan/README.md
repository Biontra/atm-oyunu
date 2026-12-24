# Denge ajanı

Oyunun ekonomisini okuyan, gerçek kurallarla oynatıp ölçen ve tek bir öneri yazan ajan. **Oyunu değiştirmez.** Kararı insan verir.

```
node ajan/calistir.js                 ajan çalışır, öneriyi ajan/oneriler/ içine yazar
node ajan/onayla.js 02                öneriyi gösterir, başka oyunlarla yeniden ölçer, "evet" bekler
node ajan/onayla.js 02 oto.prim_payi=0.3    kendi sayınla düzelterek onaylarsın
```

Claude Code'un resmi komutuyla (abonelik) çalışır, API anahtarı yok. Model: claude-sonnet-5-6. Ajana Claude Code'un hiçbir hazır aracı verilmiyor (`--tools ""`), dünyası aşağıdaki üç araçtan ibaret. Sunucu [sunucu.js](sunucu.js): MCP, stdio, bağımlılık yok.

## Araçlar

| Araç | Ne alır | Ne verir |
|---|---|---|
| `ekonomi_oku` | `bolum` (boşsa bölüm listesi) | Sayılar, "yol = değer (anlamı)" biçiminde |
| `denge_olc` | `oyuncular`, `degisiklikler`, `gunluk`, `kalemler` | Dört oyuncu tipinin beş bölgeyi kaçıncı dakikada bitirdiği. Değişiklik verilirse yalnız kopyada dener, şimdiki hâlle yan yana gösterir |
| `oneri_yaz` | `baslik`, `sorun`, `gerekce`, `degisiklikler`, `risk` | Onay bekleyen bir dosya |

Tam tanımlar [araclar.js](araclar.js) içinde. "Writing effective tools for agents" yazısından uygulananlar:

- **Az ve iş bitiren araç.** Dosya okuma, betik çalıştırma, sonucu karşılaştırma ayrı araçlar değil: `denge_olc` hepsini tek çağrıda yapıyor.
- **İnsan adıyla yol.** `subeler.mahalle.atmler.Okul yanı.fiyat` yazılıyor, sıra numarası gerekmiyor.
- **Hata mesajı yol gösteriyor.** Yanlış ad yazınca o noktadaki doğru adları söylüyor.
- **Kısa cevap, istenirse ayrıntı.** Gelir kalemleri yalnız `kalemler: true` denince geliyor.
- **Ölçmeden öneri yok.** `oneri_yaz`, birebir aynı değişiklik ölçülmediyse reddediyor.

## İnsan onayı nerede

Ajan ile oyun arasında [onayla.js](onayla.js) duruyor. Ajanın onu çalıştırma yolu yok. Betik öneriyi gösterir, 24 yeni oyunla bağımsız ölçer, "evet" yazılmadan `ekonomi.json`'a dokunmaz, kararı ve kimin verdiğini önerinin dosyasına yazar. Öneri yazıldıktan sonra sayı elle değiştiyse uygulamaz.

Aşağıdaki iki kararı, proje sahibinin gece yetki verdiği Claude Code oturumu verdi; dosyalarda öyle yazıyor. Proje sahibi aynı betikle geri alabilir ya da yeniden karar verebilir.

## İki çalışma, iki hata

| | Ajan ne buldu | Ne önerdi | Karar |
|---|---|---|---|
| [1](kayit/01-ozet.md) | OTO'ya bırakan, oynayandan önce bitiriyor (86 ve 89 dk) | OTO her müşteride 0,5 yerine 6 saniye beklesin | **Reddedildi** |
| [2](kayit/02-ozet.md) | Kural düzeldikten sonra fark hâlâ az (94 ve 89 dk) | OTO'nun payı 0,5 yerine 0,2 | **0,3 olarak uygulandı**, sonuç 98 ve 89 dk |

**Hata 1: Belirtiyi tedavi etti.** İlk çalışmada OTO'nun payını sıfıra indirdi, sonuç neredeyse hiç değişmedi (89,1 dk). Bu, payın çoğu müşteride hiç uygulanmadığını gösteren bir işaretti. Ajan "demek ki neden prim değil" deyip beklemeyi uzatmayı önerdi. Oysa kodda bir hata vardı: işi çalışan yapınca pay kesiliyor, makine yapınca tam prim geliyordu. Hatayı ajan değil, kodu da okuyabilen Claude Code oturumu buldu, [testi](../test/oto.test.js) yazıldı.

**Hata 2: Kalemi yanlış okudu.** İkinci çalışmada "OTO, payı yarı olduğu hâlde primin büyük kısmını alıyor" dedi. O primin çoğu OTO'dan değil, bölgenin kendi işinden geliyor (para bozma, kumbara): bunları makine bilmez, oyuncu eliyle yapar. Kendi ölçümünde bile görünüyordu: OTO'nun payı sıfırken Köy'de günlük primin 116 Lopa'sından 92'si yerinde kaldı. Araç iki geliri aynı kalemde topluyordu, ajan da ayıramadı. Emin olmadığını kendisi yazdı.

**Öğrenilen:** Ajanın yanlışı çoğunlukla aracın sustuğu yerden geliyor. İlk çalışmadan sonra araca gelir kalemleri eklendi, ikinci öneri daha isabetli oldu. Ama araç yalnız sayıları gösterdiği sürece ajan koddaki hatayı göremez, yalnız sayıların tuhaflığını görebilir. O tuhaflığa "neden?" diye sorup koda bakmak ajanın dışında kalıyor.
