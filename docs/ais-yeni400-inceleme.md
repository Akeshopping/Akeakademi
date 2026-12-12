# AKE-AIS4 — 400 soruluk yeni kaynak partisi: inceleme kaydı ve kapsam/geri alma planı

Durum: **inceleme kaydı; hiçbir soru havuza, Preview'a veya Production'a yazılmadı.** Soru metni ve cevap anahtarı bu depoda YOK; yalnız kimlik, sayı ve gerekçe var. Tam metinler özel çalışma alanında (depo dışı) tutuluyor. Eğitmen onayı: **0**. Hiçbir soru "kabul edildi / eğitmen onayladı / yayıma hazır" sayılmaz.

## 1. Kaynak sayımı (ekteki dosya, 2026-12-12)

| Adım | Sayı | Not |
|---|---|---|
| Dosyada okunan aday | **400** | 20 tam parti (001–400), her partide 20 soru; 5 sonda `devam` mesajı soru üretmemiş (401–500 yok); başta örnek `001` soru sayılmadı; ilk denemede yarım kalan 021–024, tam Parti 2 ile ikinci kez sayılmadı |
| Her birinde 5 farklı şık + anahtar + çözüm | 400 | boş anahtar 0, şık sayısı ≠5: 0, birebir aynı şık: 0 |
| **001–260: önceki AIS1 dosyasıyla alan alan aynı** | 260 | yeni sayılmaz: 204 teknik kabul (167 ake-ais-03 + 37 ake-ais-01), 55 bekleyen inceleme, 1 reddedilen (AYT-MAT-159) — durumları DEĞİŞMEDİ |
| **261–400: gerçekten yeni** | **140** | kimlik biçimi `AKE-AIS4-<SINAV>-<DERS>-<no>` |
| Yapısal olarak geçerli (yeni 140) | 140 | 18 tanesine gösterim/biçim bayrağı var (aşağıda) |
| Tekrar şüpheli (yeni 140) | 6 | birebir kopya 0; şablon/kalıp benzerliği (aşağıda) |
| Bağımsız doğrulanan (anahtara bakmadan çözüm = anahtar) | **139 / 140** | 112 mat/fen: 112 uyuşuyor; 28 YDT: 27 uyuşuyor, 1 uyuşmuyor |
| Eğitmen incelemesi bekleyen | **140** | 112 mat/fen (bağımsız doğrulanmış olsa da onay yok) + 28 YDT (yoruma açık, eğitmen kuyruğu) |
| Reddedilen (yeni 140) | **0** | otomatik düzeltme yapılmadı; uyuşmayan 1 soru eğitmene ayrıldı |

Yeni 140 dağılımı: YDT 28, AYT Mat 21, TYT Mat 21, TYT Geo 14, AYT Kimya 10, AYT Fizik 9, AYT Biyoloji 9, TYT Fizik 7, TYT Biyoloji 7, TYT Kimya 7, AYT Geo 7. Zorluk: Orta 70, Zor 56, Kolay 14.

## 2. Bağımsız çözüm
Cevap anahtarı görülmeden çözüldü (hesaplı sorular Python/sympy ile, kavramsal fen soruları bilgi kontrolüyle). Mat 42, Geometri 21, Fizik 16, Kimya 17, Biyoloji 16 = 112 soru: hepsi anahtarla aynı. YDT 28: 27 aynı.

**Uyuşmayan:** `YDT-ING-295` (cloze, bağlaç). Kör cevap C ("Although"), anahtar A ("Because"). Sonradan okuyunca anahtar anlamlı görünüyor (yavaş metabolizma → hücreler binlerce yıl yaşar), ama kararı ben vermem: otomatik düzeltme yok, eğitmen kuyruğunda "uyuşmazlık" etiketiyle.

Kavramsal (yoruma yakın) fen soruları eğitmen incelemesinde ayrıca bakılmak üzere işaretlenebilir: bağımsız çözümün kavramsal sorularda kanıt gücü hesaplı sorulardan düşüktür (bilgi kontrolü, hesap değil).

## 3. Tekrar şüpheleri (yeni 140; kimlik + metin/anlam benzerliği)
Karşılaştırılan havuz: 803 statik + 728 gömülü + 460 AIS aday + 15 Preview D1 `ai` taslak satırı = 2006 kayıt. Üretim D1 (166) statik/gömülü kayda dahildir; Preview D1 (728 gömülü + 603 statik + 98 `ai`) ile kimlik çakışması yok. Birebir/aynı-soru kopyası: **0**. Elle incelenen şablon benzerlikleri:

- `AYT-MAT-290` — kalıp ortak: "x tam sayılarının toplamı" (303/321 ile)
- `TYT-MAT-303` — kalıp ortak: "x tam sayılarının toplamı" (290/321 ile)
- `AYT-GEO-314` — şablon benzerliği: AKE-AIS1-AYT-GEO-067 (aynı kurgu, farklı değerler)
- `AYT-MAT-321` — kalıp ortak: "x tam sayılarının toplamı" (290/303 ile)
- `AYT-MAT-361` — şablon benzerliği: AKE-AIS1-AYT-MAT-201 (parametreli süreklilik)
- `TYT-MAT-363` — şablon benzerliği: AKE-AIS1-TYT-MAT-096 (tek/çift işaret mantığı)

Eşik üstü ama zayıf benzerlik (elle bakıldı, kopya değil): 271, 278, 301, 305, 309, 329, 349, 350, 369, 381, 390, 394. Karar eğitmenin: "aynı soru farklı sayı" kabul edilebilir mi?

## 4. Gösterim / biçim bayrakları (18)
- Tablo/matris/parçalı fonksiyon (gösterim elle kontrol): TYT-BIY-268, AYT-MAT-279, AYT-MAT-281, TYT-MAT-343, AYT-MAT-361
- Şekil/tablo gereksinimi: TYT-MAT-343
- LaTeX kalıntısı: TYT-MAT-323, TYT-MAT-349
- YDT biçim notu (kökte boşluk/soru işareti yok; çoğu cloze dışı tür, sorun olmayabilir): YDT-ING-275, YDT-ING-282, YDT-ING-291, YDT-ING-300, YDT-ING-315, YDT-ING-335, YDT-ING-342, YDT-ING-351, YDT-ING-360, YDT-ING-375, YDT-ING-395

Bunlar web ve mobilde aynı görünmeden öğrenciye açılmaz; Flutter'da `\begin{cases}` ve tablo gösterimi için ayrıca test gerekir.

## 5. Tam liste
Soru başına durum: `fabrika/ais/yeni400-durum.json` (kimlik, sınav, ders, bayraklar, tekrar şüphesi, bağımsız sonuç, eğitmen yolu). Metin ve anahtar içermez.

## 6. Kabul sonrası web + mobil eşitlik testi (sonraya, kabul kararından sonra)
1. Kabul edilen kimlikler `sorular/ake-ais-04.json` gibi tek kaynak dosyaya girer; web statik havuzu, D1/V2 tohumu ve Flutter paketi AYNI dosyadan türetilir.
2. `tests/ais-kabul-esitligi.test.mjs` kapsamı genişletilir: her kabul kimliği için web API yanıtı, statik dosya ve mobil kaynak aynı kök/şık/anahtar/çözüm özetini (hash) vermeli.
3. Gösterim bayraklı sorular için Flutter widget testi ve web ekran görüntüsü karşılaştırması.
4. Eğitmen onayı olmayan kimlik hiçbir kaynakta bulunmamalı (negatif test).

## 7. Preview/Production yazma öncesi kapsam ve geri alma planı (UYGULANMADI)
- Kapsam: yalnız eğitmenin kabul ettiği kimlikler; önce Preview D1 `akeakademi-preview-test` (açık yetki gerekir), sonra ayrı rapor ve açık onayla Production.
- Yazma öncesi: hedef D1'den kimlik listesi + satır sayısı SELECT ile alınır (yedek özet); `INSERT` yalnız yeni kimlikler, `UPDATE`/`DELETE` yok.
- Geri alma: eklenen kimlikler `kaynak='ake-ais-04'` ile etiketli; geri alma = `DELETE FROM soru WHERE kaynak='ake-ais-04'` (yalnız o etiket) + statik dosyanın önceki sürüme dönmesi; V2 kapalı kaldığı sürece öğrenci görünürlüğü yok.
- Production'a yazma, V2 açma, mağaza: **bu iş kapsamında yapılmadı**, açık onay beklenir.

## 8. Özel eğitmen karar dosyası (2026-12-12)
Yalnız 261–400 arası **140** aday için ÖZEL bir xlsx hazırlandı (depo dışı; tam soru, 5 şık, kaynak anahtarı, çözüm, ders/konu, gerekçe içerir; **bu depoya konmaz**). 001–260 önceki AIS partisinin birebir kopyasıdır, yeniden eklenmedi. Eğitmen karar sütunu: `kabul / düzelt / ret` (liste doğrulamalı).

| Sayı | Değer |
|---|---|
| Aday | 140 (YDT 28, mat/fen 112) |
| Gösterim bayrağı | 18 |
| Benzerlik şüphesi | 6 |
| Anahtar uyuşmazlığı | 1 (YDT-ING-295) |
| Birden çok bayrağı olan | 1 (AYT-MAT-361: gösterim + benzerlik) |
| Hiç bayrağı olmayan | 116 |
| Eğitmen kararı: kabul / düzelt / ret / bekleyen | 0 / 0 / 0 / **140** |

Bayraklar örtüşebilir; toplamları aday sayısı değildir. "139 anahtarla uyuştu" bir eğitmen onayı veya yayıma uygunluk değildir. Karar işleme: `python3 fabrika/ais/yeni400-karar-oku.py <doldurulmuş.xlsx>` yalnız kimlik + sayı üretir; hiçbir yere soru yazmaz (ne depo, ne D1, ne web/mobil).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01SDc7dc6b3oPevZA4Myd5sC
