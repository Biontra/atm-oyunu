# ATM'nin İçindeki Adam

ATM kendi kendine çalışmıyor. İçindeki adam sensin.

**[Oyna](https://biontra.github.io/atm-oyunu/)** (telefonda dik tut, kurulum yok)

<img src="docs/oyun-ekrani.jpg" width="300" alt="Makinenin içinden görünüş: dev müşteriler camdan bakıyor, önde banknot kasetleri var">

Müşteri tutarı yazar, sen banknotları elle denkleştirip yuvadan itersin. Tam tutturursan prim, fazla verirsen kesinti, geç kalırsan kızgın müşteri. Para yatıranların sahte banknotunu ayırırsın, havalimanına tayin olunca döviz bozarsın. Banka da para birimi (Lopa) da uydurmadır.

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
| `sahne.js`, `parca.js` | 3B sahne ve kodla çizilen modeller |
| `ses.js` | Kodla üretilen sesler |
| `araclar/hesap.js` | Dört oyuncu tipiyle hedefe kaç dakikada varıldığını ölçer: `npm run hesap` |
| `test/` | Kural testleri: `npm test` |

Tasarım kararları: [docs/tasarim.md](docs/tasarim.md)

Kullanılan hazır parçalar: [three.js](https://threejs.org) (MIT), Barlow Condensed yazı tipi (OFL). Lisansları `lib/` içinde.
