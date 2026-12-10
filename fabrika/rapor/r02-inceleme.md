# Parti 2 · 60 zor soru (d:3) · inceleme raporu

Dosya: `fabrika/cikti/r02-zor60.json` (üretici: `node fabrika/r02.mjs`). Dağılım: 20 Paragraf (turkce), 20 Problemler (mat), 20 Sayılar (mat). Hepsi `d: 3`.

## Kontroller
| Kontrol | Sonuç |
|---|---|
| Fabrika doğrulayıcısı (`dogrula.mjs`) | 0 hata, 0 uyarı |
| Üretim kanonik doğrulayıcısı (`lib/soru-kanonik.js`) | 0 hata; 60 benzersiz içerik özeti (kopya yok) |
| Cevap konumu | A 11, B 13, C 13, D 12, E 11 |
| **Sayısal (40 soru) bağımsız çözüm** | `fabrika/dogrula-bagimsiz-r02.mjs`: yazım kodundan değer almadan, cebir / farklı tarama / tam hesapla yeniden çözüldü; **40/40 işaretli cevapla eşleşti** |
| Tek çözüm | Sayısal sorularda çözüm taraması tek sonuç döndürmediyse üretim hata verir (`tek()`); hepsi tek çözümlü |
| **Sözel (20 soru) ikinci inceleme** | Her sorunun doğru şıkkı için metinde dayanak cümle, her yanlış şık için çelişki/dayanaksızlık gerekçesi tek tek tekrar sınandı (aşağıdaki not) |

## Sözel ikinci incelemede bulunup düzeltilenler
- Paragraf 5, III. öncül: "düşürülebilir/yükseltilebilir" bir çıkarım gerektiriyordu; metindeki ifadeye yaslanacak biçimde yeniden yazıldı.
- Paragraf 15 (cümle sıralama): alternatif sıralama savunulabilirdi; I. cümle "Bu eksiklik yüzünden" diye değiştirilerek tek sıra zorunlu kılındı.
- Elenen soru yok; sayıyı 60'a tamamlamak için hiçbir soru yayımlanmadı ya da değiştirilmedi.

## Dürüst sınırlar
- Sözel ikinci inceleme, soruları yazan modelin **ikinci turudur**; bağımsız bir insan ya da ayrı bir model incelemesi değildir. `fabrika/KURALLAR.md` gereği öğretmen/Alfa onayı yine gerekir.
- Zorluk "d:3" etiketidir; gerçek öğrenci verisiyle (doğru yapma oranı) henüz ölçülmedi.
- Soru bankasına YAZILMADI. Denetimli içe aktarma ve onay (`soru-karar`) ayrıca yapılacak.
