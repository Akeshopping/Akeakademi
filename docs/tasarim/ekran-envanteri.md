# Ekran envanteri — AKE Rotası (web + Flutter) · 11 Aralık 2026

Kaynak: kodun bu HEAD'deki hâli (`index.html` rotaları, `mobile/lib/ui/*`) ve testlerin kapsadığı ekranlar. "Rota" = AKE Rotası tasarım sistemi
(şeffaflık Opak/Dengeli/Berrak, mercan palet, tek-eylem kartı, büyük yazı ≥1,5× kuralı, yatay menteşe/katlama uyarlaması) uygulanmış demektir.
**Uygulamanın tamamı bitmedi:** Ana, Soru Çöz, Plan, Gelişim, Giriş/Açılış ve (taslak dilimle, #74) Deneme Rota'ya taşındı; geri kalanı eski görünümde.

| # | Ekran | Web (rota) | Flutter (dosya) | Durum | Platform farkı | Öncelik |
|---|-------|------------|-----------------|-------|----------------|---------|
| 1 | Giriş / hesap açma | `#hesap` (`vHesap`, `girisFormu`) | `giris.dart` `AcilisEkrani` | **Rota (bu tur)**: koyu marka başlığı iki platformda aynı; Geri/odak/duyuru; kontrast ölçüldü | Web: Google + e-posta kodu, misafir kullanım var. Flutter: yalnız e-posta kodu, misafir YOK (davranış değişmedi) | Bitti (cihaz kanıtı yok) |
| 2 | Açılış animasyonu | `atl3dAcilis` / `akeAlternatifAcilis` / 2B yedek | `acilis.dart` `AcilisKatmani` | **Rota (bu tur)**: yalnız ilk açılışta otomatik; hareketi azalt = sabit görünüm; sahne ışıkları kısıldı | Web: sahne seçimi (`ERISIM.acilis`) korunur, "Önizle" her zaman çalışır. Flutter: tek K amblem animasyonu, "Geç" düğmesi | Bitti |
| 3 | Tanıtım (promo) | `#tanitim` (`vTanitim`) | yok (uygulama içinde karşılığı giriş başlığı) | Koyu başlık Rota ile uyumlu; bölümlerin geri kalanı eski | Yalnız web | Orta |
| 4 | Ana sayfa | `#bugun` (`vHome`) | `ana_sayfa.dart` | **Rota** (Tasarım 1–3, tek eylem kartı, günlük program) | Flutter yatay menteşe uyarlamalı | Bitti |
| 5 | Soru Çöz (konu seçimi + çözüm) | `#banka` çözüm akışı, `#studyo` | `soru.dart`, `secim.dart` | **Rota** | Web'de ders/konu seçimi `vBank` içinde (eski görünüm, aşağıya bak) | Bitti (çözüm akışı) |
| 6 | Soru arama / banka listesi | `#banka` (`vBank`) | `soru.dart` içinde liste | **Eski** | Web daha zengin filtre | Yüksek |
| 7 | Paragraf | `#paragraf` (`vPara`) | ayrı ekran yok (`soru.dart` dersi olarak) | **Eski** | Yalnız web ayrı sayfa | Orta |
| 8 | Deneme | `#deneme` (`vExam`, `vRun`), `#sonuc` | `deneme.dart` | **Rota (taslak dilim, PR #74; #73 üstünde)**: durum şeridi, boşa dönüş, her zaman onaylı bitirme, son 5 dk, sonuç süzgeci; web: ikincil araçlar (Sonra bak / Cevabı sil) soru altında tek satırda, kullanılabilir soru alanı 320×2'de %38 → %64 | **Eşlik (PR #75, taslak)**: Flutter'da Sonra bak (yalnız cihazda, web gibi), Cevabı sil (sözleşme eki: `secim:null`), Cevap kâğıdı, sonuçta Net Kurtarma kartı. **AÇIK FARKLAR**: AI kartı Flutter Deneme sonucunda yok; web cevapları bitirmede toplu yazar (ilk cevap kazanır), Flutter her seçimde yazar (son cevap kazanır); Sonra bak işaretleri cihazlar arası senkron değil (her iki platform). 'Tam platform eşliği' DENMEZ | Bitti (taslak; widget/CI/emülatör/simülatör; gerçek cihaz ve VoiceOver/TalkBack yok) |
| 9 | Plan | `#plan` (`vPlan`) | `plan.dart` | **Rota** | "Haftayı sıfırla" yalnız Flutter'da | Bitti |
| 10 | Gelişim | `#gelisim` (`vProgress`) | `gelisim.dart` | **Rota** | Aynı kurallar; Flutter'da menteşe uyarlaması | Bitti |
| 11 | AI öğretmen | `#ogretmen` (`vTutor`) | `ai.dart` | **Eski** | Web sohbet geçmişi; Flutter tek ekran | Yüksek |
| 12 | Menü / Daha fazla | yan menü + `header()` | `menu.dart` | **Eski** | Web: kalıcı yan menü; Flutter: alt sekme + liste | Orta |
| 13 | Ayarlar | `#ayarlar` (`vSettings`) | `ayarlar.dart` | **Kısmen**: Şeffaflık seçimi + erişilebilir adlar; düzen eski | Flutter menteşe uyarlamalı | Orta |
| 14 | Hesap / paket / ödeme | `#hesap` (girişli hâl), `#premium`, `vPremium` | `paket.dart`, `premium.dart` | **Eski** | Mağaza ödemesi yalnız Flutter köprüsü (kapalı); web Shopier | Düşük (mağaza kapalı) |
| 15 | Hata / boş / yükleniyor durumları | kart içinde (`hesapHataKart`, `.empty`) | `ortak.dart` `DurumKutusu`/`Yukleniyor` | Gelişim/Plan/Soru için **Rota**; diğer ekranlarda eski | Flutter bu turda menteşe bandından aşağı alınıyor | Orta |
| 16 | Lig, Sınıf, Koç, SSS, Hakkımızda, Yasal | `vLig`, `vSinif`, `vKoc`, `vSSS`, `vHakkimizda`, `vLegal` | yok | **Eski** | Yalnız web | Düşük |

## Öncelik sırası (öneri)
1. Soru arama (banka), 2. AI öğretmen, 3. Menü + Ayarlar düzeni, 4. Paragraf, 5. Tanıtım gövdesi, 6. Paket/ödeme (mağaza açılınca).
Her biri için kural: web ve Flutter birlikte; kontrast ekran pikseline karşı; 320/390/820/1180/katlama; 1× ve 2× yazı; Opak/Berrak; açık/koyu.

## Kanıt sınıfları (bu turda hiçbir şey gerçek cihazda sınanmadı)
- Flutter widget render (CI): görüntü + piksel ölçümü. Emülatör/simülatör işleri CI'da ayrıca koşar. Gerçek cihaz: **yok**.
- Web: gerçek Chromium + sentetik arka uç. VoiceOver/TalkBack: **sınanmadı**.
