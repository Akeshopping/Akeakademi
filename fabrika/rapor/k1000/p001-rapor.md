# K1000 · Parti 001 raporu

**Durum: TASLAK. Hiçbir soru "yayına hazır" değildir; öğretmen/ekip kararı bekler.**

## Envanter
| Üretilen | Kontrolleri geçen | Elenen | Öğretmen incelemesi bekleyen | Yayına hazır |
|---:|---:|---:|---:|---:|
| 25 | 25 | 0 | 25 | 0 |

## Kapılar
- K1 şema/doğrulayıcı: 0 şema hatası; Toplam 25 soru · ders: {"mat":25} · zorluk(1/2/3): 5/16/4 · doğru şık konumu: {"B":5,"D":5,"A":5,"E":5,"C":5} | HATA: 0 · UYARI: 24
- K2: Doğru cevap, kurucuda (yap.mjs) formül ve ikinci yöntemle hesaplanır; uyuşmazlıkta dosya üretilmez. Bu, öğretmen incelemesi DEĞİLDİR.
- K3: referans 1316 soru ({"gomulu-ozet":728,"statik":399,"pr47":189}); ≥0,60 hata, ≥0,35 uyarı (3'lü sözcük kümesi Jaccard; ikinci ölçü sayıları # yapan kurgu iskeleti)
- K4: şık başına eleme gerekçesi ve cevap-çözüm tutarlılığı
- K5: aşağıdaki dağılımlar

## Dağılım
- Doğru şık konumu: {"B":5,"D":5,"A":5,"E":5,"C":5}
- Zorluk (ADAY; 1/2/3): 5/16/4
- Soru türü: {"sayisal":24,"mantik":1}
- Doğru şık tek başına en uzun olan soru sayısı: 2/25; doğru şık uzunluğu − diğer şık ortalaması (karakter): 0.25
- Konular: mat · Sayılar ve basamaklar (2); mat · Bölme-bölünebilme, EBOB-EKOK (3); mat · Rasyonel sayılar (2); mat · Üslü ve köklü sayılar (2); mat · Çarpanlara ayırma, özdeşlikler (3); mat · Oran-orantı (1); mat · Yüzde-kâr-zarar (1); mat · Hareket problemleri (1); mat · Mantık (önermeler) (1); mat · Fonksiyonlar (1); mat · Permütasyon-kombinasyon-olasılık (2); mat · Sayısal mantık / akıl yürütme (1); mat · Denklem çözme (1); mat · Karışım problemleri (1); mat · İşçi-havuz problemleri (1); mat · Veri, tablo ve grafik yorumu (1); mat · Eşitsizlik ve mutlak değer (1)

## Benzerlik (en yüksek 8)
| Soru | Skor | Tür | En yakın |
|---|---:|---|---|
| k1000-p001-mat-006 | 0.35 | metin | z3-mat-005 |
| k1000-p001-mat-005 | 0.33 | kurgu-iskelet | gomulu-ozet |
| k1000-p001-mat-004 | 0.32 | kurgu-iskelet | gomulu-ozet |
| k1000-p001-mat-011 | 0.31 | kurgu-iskelet | f1-mat-043 |
| k1000-p001-mat-017 | 0.29 | kurgu-iskelet | gomulu-ozet |
| k1000-p001-mat-014 | 0.28 | kurgu-iskelet | z2-mat-019 |
| k1000-p001-mat-021 | 0.28 | kurgu-iskelet | z1-mat-018 |
| k1000-p001-mat-016 | 0.21 | kurgu-iskelet | z1-mat-024 |

## Şüpheli / uyarılı sorular
- **k1000-p001-mat-001**: dogrula.mjs: yeni konu adı: Sayılar ve basamaklar
- **k1000-p001-mat-002**: dogrula.mjs: yeni konu adı: Bölme-bölünebilme, EBOB-EKOK
- **k1000-p001-mat-003**: dogrula.mjs: yeni konu adı: Rasyonel sayılar
- **k1000-p001-mat-004**: dogrula.mjs: yeni konu adı: Üslü ve köklü sayılar
- **k1000-p001-mat-005**: dogrula.mjs: yeni konu adı: Üslü ve köklü sayılar
- **k1000-p001-mat-006**: dogrula.mjs: yeni konu adı: Çarpanlara ayırma, özdeşlikler
- **k1000-p001-mat-007**: dogrula.mjs: yeni konu adı: Oran-orantı
- **k1000-p001-mat-008**: dogrula.mjs: yeni konu adı: Yüzde-kâr-zarar
- **k1000-p001-mat-009**: dogrula.mjs: yeni konu adı: Hareket problemleri
- **k1000-p001-mat-010**: dogrula.mjs: yeni konu adı: Mantık (önermeler)
- **k1000-p001-mat-012**: dogrula.mjs: yeni konu adı: Permütasyon-kombinasyon-olasılık
- **k1000-p001-mat-013**: dogrula.mjs: yeni konu adı: Sayısal mantık / akıl yürütme
- **k1000-p001-mat-014**: dogrula.mjs: yeni konu adı: Çarpanlara ayırma, özdeşlikler
- **k1000-p001-mat-015**: dogrula.mjs: yeni konu adı: Denklem çözme
- **k1000-p001-mat-016**: dogrula.mjs: yeni konu adı: Karışım problemleri
- **k1000-p001-mat-017**: dogrula.mjs: yeni konu adı: İşçi-havuz problemleri
- **k1000-p001-mat-018**: dogrula.mjs: yeni konu adı: Veri, tablo ve grafik yorumu
- **k1000-p001-mat-019**: dogrula.mjs: yeni konu adı: Çarpanlara ayırma, özdeşlikler
- **k1000-p001-mat-020**: dogrula.mjs: yeni konu adı: Eşitsizlik ve mutlak değer
- **k1000-p001-mat-021**: dogrula.mjs: yeni konu adı: Sayılar ve basamaklar
- **k1000-p001-mat-022**: dogrula.mjs: yeni konu adı: Bölme-bölünebilme, EBOB-EKOK
- **k1000-p001-mat-023**: dogrula.mjs: yeni konu adı: Rasyonel sayılar
- **k1000-p001-mat-024**: dogrula.mjs: yeni konu adı: Permütasyon-kombinasyon-olasılık
- **k1000-p001-mat-025**: dogrula.mjs: yeni konu adı: Bölme-bölünebilme, EBOB-EKOK

## Zorluk aday gerekçeleri
| ID | Aday | Gerekçe |
|---|---:|---|
| k1000-p001-mat-001 | 2 | iki bilinmeyenli kurulum + yer değiştirme |
| k1000-p001-mat-002 | 3 | 5 ve 9 kuralları birlikte, iki vaka, farklı a değerlerinin toplamı |
| k1000-p001-mat-003 | 2 | çok adımlı, işaret ve ters çevirme dikkati |
| k1000-p001-mat-004 | 1 | tabanı 2'ye çevirip üs eşitleme |
| k1000-p001-mat-005 | 2 | iki kesri rasyonelleştirme ve toplama |
| k1000-p001-mat-006 | 2 | tam kare özdeşliği ve işaret |
| k1000-p001-mat-007 | 2 | ters orantıyı kurma |
| k1000-p001-mat-008 | 2 | iki yüzde, farklı taban |
| k1000-p001-mat-009 | 2 | birim dönüşümü ve toplam yol |
| k1000-p001-mat-010 | 3 | koşullu önermenin yanlış olma koşundan değer çıkarma, beş bileşiği değerlendirme |
| k1000-p001-mat-011 | 2 | bileşkeden iç fonksiyonu bulma |
| k1000-p001-mat-012 | 2 | tümleyen sayma |
| k1000-p001-mat-013 | 2 | kural çıkarma ve ardışık uygulama |
| k1000-p001-mat-014 | 1 | iki kare farkı özdeşliğini fark etme |
| k1000-p001-mat-015 | 1 | payda eşitleme, işaret dikkati |
| k1000-p001-mat-016 | 2 | iki bilinen derişimden denklem |
| k1000-p001-mat-017 | 2 | kısmi iş ve kalan iş |
| k1000-p001-mat-018 | 2 | sıralama, çift sayıda veride medyan, ortalama |
| k1000-p001-mat-019 | 2 | (a+b)² özdeşliğini iki bağıntıdan ab'ye taşıma |
| k1000-p001-mat-020 | 3 | ifadenin minimum aralığını bulup tam sayıları sayma (iki aşama, yanılgı çeşitli) |
| k1000-p001-mat-021 | 3 | vaka ayırma (a=1,2,3) ve sıralı üçlü sayma; vaka unutma yanılgıları |
| k1000-p001-mat-022 | 1 | aritmetik toplama formülü, son terimi doğru belirleme |
| k1000-p001-mat-023 | 1 | devirli ondalık kuralı, tek adım |
| k1000-p001-mat-024 | 2 | 36 durumdan koşula uyanları sayma |
| k1000-p001-mat-025 | 2 | EKOK'tan türetme ve en küçük üç basamaklı koşulu |

## Sınırlar
- Bağımsız hesap kodla yapılmıştır; bu insan/öğretmen incelemesi değildir.
- Mantık sorusu (k1000-p001-mat-010) kodla tüm atamalar taranarak doğrulanmıştır.
- Konu başlıkları güncel müfredatla doğrulanmamıştır.
- Zorluk etiketleri aday; pilot veri ve öğretmen kararı olmadan geçerli değildir.
