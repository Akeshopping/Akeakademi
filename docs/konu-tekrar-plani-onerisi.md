# Konu tekrar planı — öneri (UYGULANMADI, şema değişmedi) — 2026-12-16

## Bugünkü gerçek
Pilot veride `tekrarAdimi.aralikGun = [1, 3, 7]` var. Web ve Flutter düğmesi **yalnız ilk günü** (bugün + 1) haftalık plana tek görev olarak yazar. Plan belgesi (`plan.tasks`: `id, day, text, s, min, done`) **haftanın günü** (0–6) tutar; tarih yoktur.
Bu yüzden düğme artık **"İlk tekrarı planıma ekle"** der ve altında "yalnız İLK tekrar eklenir; 3./7. gün için tarihli tekrar henüz yok" yazar (web + Flutter). 3 tekrar vaadi verilmez.

## Neden mevcut plana sıkıştırılmaz
- `day` haftalık döngüdür: 7. gün = bugünle aynı haftanın günü; "bu hafta mı, gelecek hafta mı" ayırt edilemez. Hafta sıfırlama (web/mobil) yapılmış görevleri "yapılmadı" yapar → tarihli tekrar yanlışlıkla yeniden açılır.
- Aynı konu için 3 görev aynı metni taşır; mevcut tekilleştirme (`metin + gün + yapılmamış`) birbirini engeller ya da yanlış çoğaltır.
- Saat dilimi: gün sınırı cihaza göre; iki cihaz farklı "bugün" hesaplayabilir.

## Önerilen ayrı veri tasarımı (onay gerekir; bu turda yazılmadı)
Yeni bir hesap alanı `tekrar` (plan belgesinden AYRI; `ALANLAR` listesine sunucu tarafı ekleme + koşullu yazma, mobil/web aynı sözleşme):
```
{ "tekrar": { "ogeler": [ { "kimlik": "<konuId>:<asama>", "konu": "<konuId>", "asama": 1|2|3, "hedefTarih": "YYYY-MM-DD", "durum": "bekliyor|yapildi|atlandi", "olusturma": <ms>, "tamamlama": <ms|null> } ] } }
```
- **Tekrar kimliği** `konuId:asama` deterministik → aynı istek tekrarı çift kayıt üretmez (PUT idempotent; 409'da yeniden oku-uygula).
- **Tarih**: `hedefTarih` istemci yerel gününe göre, ama `olusturma` anındaki saat dilimi kaydı (`tz`) ile birlikte yazılır; gösterimde tarih esas, haftanın günü türetilir.
- "Tekrarı planla" tek eylemle üç aşamayı (1., 3., 7. gün) oluşturur; yapılmış aşama yeniden açılmaz; hafta sıfırlama bu alana dokunmaz.
- Plan ekranı bu alanı AYRI bölümde ("Konu tekrarları") gösterir; haftalık `plan.tasks` ile karışmaz.
- Geri dönüş: alan tek belge; bayrakla kapatılır, silinirse haftalık plan etkilenmez.
- Maliyet: sunucu alan doğrulaması + iki platformda ekran + testler (tarih/saat dilimi, Pazar→Pazartesi, hafta sonu, iki cihaz yarışı). Ayrı iş olarak planlanır.

## Bu turda yapılanlar (şema değişmeden)
- Düğme etiketi/uyarı metni (web + Flutter).
- Gün hesabı saf fonksiyonda: Pazar→Pazartesi (6→0), Cumartesi→Pazar, `aralikGun[0]=0` ise 1 gün.
- Görev metni: başlıkta konu adı yoksa konu adı eklenir → aynı başlıklı farklı konular birbirini engellemez.
- Tamamlanmış görevden sonra dokunmak **yeni** yapılmamış tekrar ekler (açık eylem); tamamlanan silinmez; yeni görev varken tekrar dokunmak çift eklemez.
