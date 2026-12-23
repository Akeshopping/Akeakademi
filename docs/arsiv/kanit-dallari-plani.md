# Kanıt dalları: saklama ve arşiv planı

**Hiçbir dal silinmedi ve bu plan kendiliğinden bir şey silmez.** Her adım ayrı onay ister.

## Bugünkü durum (23 Aralık 2026)

| | |
| --- | ---: |
| `kanit/...` dalı | 1.124 |
| Önceki envanterdeki sayı | 1.058 (aradaki 66 dal, envanterden sonraki CI koşularından) |
| Dosyaların toplamı (ilk 1.103 dal) | 26,8 GB |
| Aynı dosyalar bir kez sayılınca | 3,8 GB |
| GitHub'ın bildirdiği depo boyutu | 2,3 GB |

Dalları CI bırakıyor: her tam koşu yaklaşık sekiz dal açıyor. Her dal tek commit'tir, başka dala bağlı değildir. Tam liste: `docs/arsiv/kanit-dallari.tsv`.

## İki grup

| Grup | Dal | Ne |
| --- | ---: | --- |
| Dal olarak kalır | 348 | PR, yorum ya da belgede bağlantısı olanlar; belgede koşu numarası geçenler; PR'ların son commit'ine ait olanlar |
| Arşive alınabilir | 776 | Ara commit'lerin görüntüleri. Hiçbir yerde bağlantısı yok |

İlk listedeki 857 dalın 81'i artık **kalır** grubunda: araç bütün dalların son commit'ini ve bütün belge türlerini de tarıyor. Eski listeden arşive geçen dal yok.

Başarısız koşuların belgede geçen kayıtları ilk gruptadır; başarısız olduğu için hiçbir kayıt elenmez.

## Arşiv yöntemi: kayıpsız

1. `arsiv/kanit` adlı tek bir dal açılır. Her commit'i, 50 kanıt dalının commit'ini ebeveyn olarak gösterir. Dosyalar kopyalanmaz.
2. Böylece 776 commit'in hepsi tek daldan erişilir kalır. `.../blob/<commit>/<dosya>` biçimindeki bağlantılar çalışmaya devam eder.
3. Denetim: tablodaki her commit için `git merge-base --is-ancestor <commit> arsiv/kanit` çalıştırılır. Biri bile düşerse durulur.
4. Ancak bundan sonra, **ayrı onayla**, 776 dalın adı kaldırılabilir. Geri almak için: `git push origin <commit>:refs/heads/<dal>`.

Bu yöntem dal listesini 1.124'ten 349'a indirir ama **depo boyutunu küçültmez**.

## Araç ve deneme sonucu (23 Aralık 2026)

`fabrika/kanit-arsivi.mjs` listeyi çıkarır, arşivi **yerelde** kurar, denetler ve geri yükleme komutunu yazar. GitHub'a göndermez, dal silmez. Test: `tests/kanit-arsivi.test.mjs` (7 test, sentetik depo).

Gerçek dalların yerel kopyasında yapılan deneme:

| Kontrol | Sonuç |
| --- | --- |
| 776 commit arşiv dalından erişiliyor | 776 / 776 |
| Kopyada 776 dal kaldırıldı, yalnız arşiv dalının içindeki listeyle geri yüklendi | 1.124 dalın adı ve commit'i GitHub ile aynı |
| 12 arşiv dalının dosyaları indirilip özetleri doğrulandı | 1.488 farklı dosya, eksik yok |
| PR, yorum, commit mesajı ve belgelerdeki bağlantılar | arşiv grubundaki hiçbir dala bağlantı yok; adresle verilen 3 dosya bağlantısı açılıyor |

GitHub'daki depoda arşiv dalı kurulmadı, hiçbir dal değişmedi. Claude'daki dört proje belgesinden ikisi (cihaz test listesi, eşitleme planı) okundu, kanıt dalına bağlantı yok. Dosya envanteri ile işlev tablosu uygulamadan önce ayrıca taranmalı.

Uygulamadan hemen önce liste **yeniden üretilir**: o güne kadar açılan PR ve belgeler yeni bağlantı eklemiş olabilir. Araç, bağlantısı olan bir dal arşiv grubundaysa hata koduyla durur.

```
git ls-remote origin 'refs/heads/kanit/*' > dallar.txt
node fabrika/kanit-arsivi.mjs liste dallar.txt pr.txt yorum.txt belge.txt > liste.tsv
node fabrika/kanit-arsivi.mjs kur <depo> liste.tsv arsiv/kanit
node fabrika/kanit-arsivi.mjs denetle <depo> liste.tsv arsiv/kanit pr.txt yorum.txt belge.txt
node fabrika/kanit-arsivi.mjs geri-yukle liste.tsv kanit/<dal>
```

## Boyutu küçültmek istenirse

Yalnız ikinci grupta bulunan dosyalar yaklaşık 2,1 GB. Bunları depodan çıkarmak için önce depo dışında bir kopya gerekir (kendi bilgisayarın ya da harici disk), sonra kopyanın özet değerleri doğrulanır. Bu adım kalıcı kayıp riski taşır; önerilmiyor ve ancak depo boyutu gerçek bir sorun olursa açılmalı.

## Bundan sonrası için saklama kuralı

| Koşu | Saklama |
| --- | --- |
| Taslak PR'daki ara commit | Yalnız CI eki, 30 gün; dal açılmaz |
| `tam-ci` ile koşulan son commit | Dal açılır, kalır |
| Başarısız koşu | Günlük ve ölçüm dosyaları dalda kalır, görüntüler ekte |
| Yayınlanan sürüm | Kalıcı |

Bu kural `.github/workflows/mobil.yml` içinde küçük bir değişiklik ister. Bu PR'da yapılmadı.

## Onay sırası

1. `arsiv/kanit` dalını oluşturmak (hiçbir şey silmez).
2. CI saklama kuralını değiştirmek.
3. 776 dalın adını kaldırmak (ancak 1. adım doğrulandıktan sonra).
