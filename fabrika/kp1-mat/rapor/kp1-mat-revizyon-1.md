# kp1 · REVİZYON 1 (kör çözüm geri bildirimi sonrası)

**Taslak · öğrenciye yayımlanmadı · D1'e aktarılmadı.** Kör çözümde 25/25 işaretli cevapla eşleşti; iki soruda ifade belirsizliği bildirildi. Sorular düzeltildi; **bu iki soru için eski kör çözüm geçerli sayılmaz, yeniden kör çözülmelidir.** Diğer 23 soru değişmedi.

| Soru | Sorun | Değişiklik | Cevap |
|---|---|---|---|
| kp1-mat-014 | Kalkışların eş zamanlılığı belirtilmemişti. B'deki kalkış saatleri A'dakilere göre kaymışsa karşılaşma sayısı değişir. B kalkışları A'dakilerden `s` dakika kaymışsa sayım (kesin kesir taraması): {'0': 17, '1': 18, '5': 18, '10': 18, '19': 18} (s → sayı). Yani s=0 iken 17, s>0 iken 18. | Metne “İki kentten kalkışlar eş zamanlıdır: A'dan her otobüs kalktığında B'den de bir otobüs kalkıyor.” eklendi. Kurgu, çeldiriciler ve çözüm aynı kaldı. | 17 (değişmedi) |
| kp1-mat-019 | “hem 4'ün katı hem de 9'un katı olmaması” değilleme kapsamı belirsizdi: “ikisini birden sağlamama” okumasında 39/40 çıkar. | “4'ün katı da 9'un katı da olmaması (ne 4'ün ne de 9'un katı olması)” yapıldı. Şıklar ve çözüm aynı kaldı. | 27/40 (değişmedi) |

**Not (019):** 1/40 şıkkı (“yalnız 36'nın olasılığı”) ve açıklamaları yeni okumayla da tutarlıdır; 39/40 şıkkı eklenmedi, çünkü yeni metin o okumayı dışlar.

**Yeniden çalıştırılan kontroller:** `kontrol-hepsi.sh` 10/10 çıkış kodu 0 (bağımsız doğrulama 33/33, dogrula.mjs hata 0, son denetim 25/25, kör denetim temiz, mutasyonlar 6/6 ve 7/7). `tests/` ve uygulama kodu değişmediğinden proje test paketi yeniden koşulmadı; önceki iki koşu `kp1-mat-test-kaydi.md`'dedir.
