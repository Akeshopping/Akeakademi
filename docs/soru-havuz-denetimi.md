# Soru havuzu denetimi (site paketindeki banka)

Ölçüm: `index.html` içindeki hazır banka (`allQ()` içinden kalıp/üretilmiş `gen` sorular HARİÇ), konu başına FARKLI soru sayısı. 30 Kas 2026, yerel tarayıcıda ölçüldü.
Bu, sitenin kendi paketidir; mobil uygulamanın kullandığı sunucu (D1) havuzu ayrı sayılır ve burada ölçülmedi.

- Toplam hazır soru: **1127**, konu sayısı: **302**, en kalabalık konu: **28** soru.
- 5'ten az farklı sorusu olan konu: **206** / 302; 8'den az: 265; 15'ten az: 300.

| Ders | Konu | Soru | 5'ten az soruluk konu |
|---|---|---|---|
| abiyoloji | 9 | 13 | 9 |
| afizik | 18 | 70 | 12 |
| akimya | 12 | 71 | 4 |
| amat | 15 | 81 | 6 |
| biyoloji | 14 | 30 | 13 |
| cografya | 18 | 54 | 13 |
| cografya2 | 18 | 27 | 18 |
| din | 12 | 34 | 9 |
| edebiyat | 22 | 66 | 16 |
| felsefe | 14 | 31 | 13 |
| fizik | 9 | 28 | 7 |
| geo | 9 | 40 | 3 |
| ingilizce | 19 | 108 | 11 |
| kimya | 11 | 27 | 10 |
| mantik | 8 | 21 | 6 |
| mat | 33 | 150 | 18 |
| psikoloji | 9 | 21 | 8 |
| sosyoloji | 8 | 19 | 7 |
| tarih | 15 | 82 | 9 |
| tarih2 | 12 | 34 | 10 |
| turkce | 17 | 120 | 4 |

## Sonuç ve alınan önlem
- Çoğu konuda "bugün 15 dakikalık adım" için yeterli ÇÖZÜLMEMİŞ farklı soru yoktur. Bu yüzden AKE Net Kurtarma adımı, bir konuda çözülmemiş en az 5 farklı soru yoksa BAŞLAMAZ ve bunu açıkça söyler; soru uydurulmaz, aynı sorular "yeni" sayılmaz.
- Konu durumu ("zayıf/iyi") en az 4 cevap ve 3 farklı soru olmadan söylenmez; küçük havuzda ilerleme yalancı görünmesin diye "veri az" denir.
- Soru ekleme ayrı, denetimli bir iştir (soru bankası + yönetici onayı); bu çalışmada yeni soru üretilmedi, ücretli AI çağrısı yapılmadı.
- Öğrenci raporları ("Soruyu bildir", mobil) sunucuda kayıt düşer ve yöneticiye listelenir; hiçbir soru otomatik silinmez/yayından kalkmaz.
