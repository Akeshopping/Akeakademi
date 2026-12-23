# Kanıt dalları: saklama ve arşiv planı

**Hiçbir dal silinmedi ve bu plan kendiliğinden bir şey silmez.** Her adım ayrı onay ister.

## Bugünkü durum (23 Aralık 2026)

| | |
| --- | ---: |
| `kanit/...` dalı | 1.103 |
| Önceki envanterdeki sayı | 1.058 (aradaki 45 dal, envanterden sonraki CI koşularından) |
| Dosyaların toplamı | 26,8 GB |
| Aynı dosyalar bir kez sayılınca | 3,8 GB |
| GitHub'ın bildirdiği depo boyutu | 2,3 GB |

Dalları CI bırakıyor: her tam koşu yaklaşık sekiz dal açıyor. Her dal tek commit'tir, başka dala bağlı değildir. Tam liste: `docs/arsiv/kanit-dallari.tsv`.

## İki grup

| Grup | Dal | Ne |
| --- | ---: | --- |
| Dal olarak kalır | 246 | PR, yorum ya da belgede bağlantısı olanlar; belgede koşu numarası geçenler; PR'ların son commit'ine ait olanlar |
| Arşive alınabilir | 857 | Ara commit'lerin görüntüleri. Hiçbir yerde bağlantısı yok |

Başarısız koşuların belgede geçen kayıtları ilk gruptadır; başarısız olduğu için hiçbir kayıt elenmez.

## Arşiv yöntemi: kayıpsız

1. `arsiv/kanit` adlı tek bir dal açılır. Her commit'i, 50 kanıt dalının commit'ini ebeveyn olarak gösterir. Dosyalar kopyalanmaz.
2. Böylece 857 commit'in hepsi tek daldan erişilir kalır. `.../blob/<commit>/<dosya>` biçimindeki bağlantılar çalışmaya devam eder.
3. Denetim: tablodaki her commit için `git merge-base --is-ancestor <commit> arsiv/kanit` çalıştırılır. Biri bile düşerse durulur.
4. Ancak bundan sonra, **ayrı onayla**, 857 dalın adı kaldırılabilir. Geri almak için: `git push origin <commit>:refs/heads/<dal>`.

Bu yöntem dal listesini 1.103'ten 247'ye indirir ama **depo boyutunu küçültmez**.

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
3. 857 dalın adını kaldırmak (ancak 1. adım doğrulandıktan sonra).
