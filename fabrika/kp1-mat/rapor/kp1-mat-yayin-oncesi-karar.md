# kp1 · YAYIN ÖNCESİ İNCELEME KARARLARI

**Taslak · öğrenciye yayımlanmadı · D1'e aktarılmadı · PR #48 taslak.**

## Kayıt ve sınırlar

- Uzak dal başı doğrulandı: yerel HEAD, uzak `icerik/kp1-mat-25` ve PR #48 başı bu düzeltmenin başında aynıydı (`f194602`). Düzeltme sonrası güncel baş PR sayfasındadır.
- **Bağımsız kör inceleme durumu:** 22 değişmemiş soru için, anahtarı görmemiş ayrı bir çözücünün (sizin bildirdiğiniz) sonucu işaretli cevapla eşleşti; bu kayıt yalnız metni değişmemiş 22 soru için geçerlidir. **`kp1-mat-014`, `kp1-mat-016` ve `kp1-mat-019`'un güncel metinleri için bağımsız kör inceleme: bekliyor** (yapılmadı; sonuç yok). Eski kör çözüm bu üç sorunun yeni sürümüne kanıt sayılmadı. Ben yazar olarak yeniden çözdüm; bu **bağımsız inceleme değildir** ve öyle kaydedilmedi.
- Bu tabloyu yazan, soruları da yazandır (yazar incelemesi). Öğretmen incelemesi yapılmamıştır. ‘Kabul’ = yayıma aday; öğrenci bankasına alınma ayrı onay gerektirir.

## Zorluk ölçütü (öğrenci verisi yok)

- **d=1 kolay adayı:** tek kavram, ≤3 mekanik adım, tuzak yok.
- **d=2 orta:** bilinen şablon, birkaç koşul veya adım, bir-iki tuzak. Şablonu bilen için rutin.
- **d=3 zor adayı:** tek bilinen şablon/hile yetmez; şablon + birbirini etkileyen koşul, modelleme veya uç durum takibi gerekir. Sayıların büyüklüğü veya işlem uzunluğu ölçüt değildir.
- Bu ölçüğe göre ilk yazımdaki 11 zor adayından 6'sı orta, 4 orta soru kolay olarak yeniden etiketlendi (etiketler öğretmen onayı bekler; kör çözümü etkilemez).

## Karar tablosu

| Kimlik | Tek doğru cevap | Metin açıklığı | Çeldiriciler | Bankayla kurgu tekrarı | Zorluk (eski → yeni) | Karar |
|---|---|---|---|---|---|---|
| kp1-mat-001 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta | kabul |
| kp1-mat-002 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Her çeldirici adlandırılmış hata. | f1-mat-033 aynı rakam sayma ailesinden, mekanizma (4'e bölünme çiftleri) farklı. | zor adayı → orta (düzeltildi) | kabul (etiket düzeltildi, öğretmen onayı bekler) |
| kp1-mat-003 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta → kolay (düzeltildi) | kabul (etiket düzeltildi, öğretmen onayı bekler) |
| kp1-mat-004 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta | kabul |
| kp1-mat-005 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta | kabul |
| kp1-mat-006 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta | kabul |
| kp1-mat-007 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta | kabul |
| kp1-mat-008 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta → kolay (düzeltildi) | kabul (etiket düzeltildi, öğretmen onayı bekler) |
| kp1-mat-009 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | zor adayı → orta (düzeltildi) | kabul (etiket düzeltildi, öğretmen onayı bekler) |
| kp1-mat-010 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta | kabul |
| kp1-mat-011 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta → kolay (düzeltildi) | kabul (etiket düzeltildi, öğretmen onayı bekler) |
| kp1-mat-012 | Bağımsız script uyumlu; kör çözüm eşleşti. | Parçalı tanım ‘x<1 ise … x≥1 ise’ biçiminde yazılı; küme parantezi yok ama okunuş net. | Net. | Bankada yok. | zor adayı | kabul |
| kp1-mat-013 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta | kabul |
| kp1-mat-014 | Bağımsız script: uyumlu. Güncel metin için kör çözüm **yok**. | Eş zamanlılık ve seferlerin sürekliliği açıkça yazıldı (önceki sürüm 17/18 belirsizdi). | 9, 10, 16, 18 adlandırılmış hata; 18 ‘bir terminal buluşması da sayıldı’ okumasıyla örtüşür ve bilerek çeldiricidir. | Bankada yok (z5-mat-004 farklı kavram). | zor adayı | **insan kararı bekliyor** (yeniden kör çözüm gerekli) |
| kp1-mat-015 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | z3-mat-020 ile aynı ‘beş sayı, ortalama–medyan’ ailesi; kısıtlar ve sorulan nicelik farklı. Aynı aileden iki soru bankada olması insan kararına bırakıldı, kopya sayılmadı. | zor adayı | kabul |
| kp1-mat-016 | Bağımsız script: uyumlu. Güncel metin için kör çözüm **yok**. | Önceki sürümde okulda başka sınıf olup olmadığı yazmıyordu (başka sınıflara 60 öğrenci düşerse 12. sınıf 80 olabilirdi; tek cevap yoktu). Yeni metin ‘yalnız 9, 10, 11 ve 12. sınıflar’ diyor; tek cevap 100. | Net. | GRF-007/010 iki grafik karşılaştırır; farklı. | orta → kolay (düzeltildi) | **insan kararı bekliyor** (yeniden kör çözüm gerekli) |
| kp1-mat-017 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | zor adayı → orta (düzeltildi) | kabul (etiket düzeltildi, öğretmen onayı bekler) |
| kp1-mat-018 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | zor adayı → orta (düzeltildi) | kabul (etiket düzeltildi, öğretmen onayı bekler) |
| kp1-mat-019 | Bağımsız script: uyumlu. Güncel metin için kör çözüm **yok**. | Değilleme kapsamı netleştirildi (önceki sürüm 39/40 okumasına açıktı). | Net; 1/40 şıkkı yeni okumada da yanlış. | Bankada yok. | orta | **insan kararı bekliyor** (yeniden kör çözüm gerekli) |
| kp1-mat-020 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | zor adayı → orta (düzeltildi) | kabul (etiket düzeltildi, öğretmen onayı bekler) |
| kp1-mat-021 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | zor adayı → orta (düzeltildi) | kabul (etiket düzeltildi, öğretmen onayı bekler) |
| kp1-mat-022 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net; m sınırı olmadan toplam sonsuz olurdu, sınır metinde var. | Net. | PILOT-017 tam sayı çözüm sayma ailesi; mekanizma farklı. | zor adayı | kabul |
| kp1-mat-023 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net; ‘iş kaçıncı gün biter’ gün içinde bitmeyi kapsar. | 4, 5, 6, 8 adlandırılmış hata (B ile başlama = 10 şıkta yok). | Bankada dönüşümlü çalışma yok. | zor adayı | kabul |
| kp1-mat-024 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta | kabul |
| kp1-mat-025 | Bağımsız script uyumlu; kör çözüm eşleşti. | Net. | Net. | Bankada kopya yok (benzerlik taraması + kavram taraması). | orta | kabul |

## Sonuç

- **Yayıma aday:** 22 soru. **İnsan kararı / yeniden kör çözüm bekleyen:** 3 (`kp1-mat-014`, `kp1-mat-016`, `kp1-mat-019`). **Çıkarılan:** 0. **Açık düzeltme:** 0 (uygulananlar: 014 metin ekleri, 016 sınıf kapsamı, 10 etiket).
- Yayıma aday 22 sorunun zorluk dağılımı: d=1: 3, d=2: 15, d=3: 4. Yalnız 5 soru zor adayıdır (014 dahil); bankanın hedefi olan ~%25 zor için bu pilot yeterli zor soru üretmedi, bu bilinen bir eksiktir ve 25'e tamamlamak için etiket şişirilmedi.
- Önerilen sonraki adım: 014, 016 ve 019'u anahtarsız yeniden çözdürmek; 22 soruyu ve 10 etiket değişikliğini bir öğretmene göstermek.
