# K1000 · Parti 002 raporu

**Durum: TASLAK. Hiçbir soru "yayına hazır" değildir; öğretmen/ekip kararı bekler.**

## Envanter
| Üretilen | Kontrolleri geçen | Elenen | Öğretmen incelemesi bekleyen | Yayına hazır |
|---:|---:|---:|---:|---:|
| 25 | 25 | 0 | 25 | 0 |

## Kapılar
- K1 şema/doğrulayıcı: 0 şema hatası; Toplam 25 soru · ders: {"amat":25} · zorluk(1/2/3): 4/19/2 · doğru şık konumu: {"D":5,"B":5,"E":5,"A":5,"C":5} | HATA: 0 · UYARI: 8
- K2: Doğru cevap, kurucuda (yap.mjs) formül ve ikinci yöntemle hesaplanır; uyuşmazlıkta dosya üretilmez. Bu, öğretmen incelemesi DEĞİLDİR.
- K3: referans 1341 soru ({"gomulu-ozet":728,"statik":399,"pr47":189,"k1000-p1":25}); ≥0,60 hata, ≥0,35 uyarı (3'lü sözcük kümesi Jaccard; ikinci ölçü sayıları # yapan kurgu iskeleti)
- K4: şık başına eleme gerekçesi ve cevap-çözüm tutarlılığı
- K5: aşağıdaki dağılımlar

## Dağılım
- Doğru şık konumu: {"D":5,"B":5,"E":5,"A":5,"C":5}
- Zorluk (ADAY; 1/2/3): 4/19/2
- Soru türü: {"sayisal":25}
- Doğru şık tek başına en uzun olan soru sayısı: 0/25; doğru şık uzunluğu − diğer şık ortalaması (karakter): -0.07
- Konular: amat · Türev (5); amat · İntegral (3); amat · Limit (1); amat · Trigonometri (3); amat · Logaritma (3); amat · Diziler ve seriler (3); amat · Karmaşık sayılar (1); amat · Parabol (1); amat · Fonksiyonlar ve uygulamaları (2); amat · Limit ve süreklilik (2); amat · Permütasyon-kombinasyon-olasılık (1)

## Benzerlik (en yüksek 8)
| Soru | Skor | Tür | En yakın |
|---|---:|---|---|
| k1000-p002-amat-022 | 0.47 | kurgu-iskelet | f1-amat-016 |
| k1000-p002-amat-012 | 0.38 | kurgu-iskelet | gomulu-ozet |
| k1000-p002-amat-001 | 0.35 | metin (parti içi) | k1000-p002-amat-018 |
| k1000-p002-amat-018 | 0.35 | metin (parti içi) | k1000-p002-amat-001 |
| k1000-p002-amat-023 | 0.33 | kurgu-iskelet | gomulu-ozet |
| k1000-p002-amat-025 | 0.32 | kurgu-iskelet | f1-amat-028 |
| k1000-p002-amat-019 | 0.29 | kurgu-iskelet | f1-amat-010 |
| k1000-p002-amat-014 | 0.28 | kurgu-iskelet | f1-amat-007 |

## Şüpheli / uyarılı sorular
- **k1000-p002-amat-001**: benzerlik 0.35 (metin (parti içi)) → k1000-p002-amat-018 «f(x) = x² · sin x olduğuna göre f′(π) kaçtır?»
- **k1000-p002-amat-008**: dogrula.mjs: yeni konu adı: Diziler ve seriler
- **k1000-p002-amat-009**: dogrula.mjs: yeni konu adı: Diziler ve seriler
- **k1000-p002-amat-012**: dogrula.mjs: yeni konu adı: Fonksiyonlar ve uygulamaları | benzerlik 0.38 (kurgu-iskelet) → gomulu-ozet «f(x) = 2x + 3 olduğuna göre f⁻¹(7) kaçtır?»
- **k1000-p002-amat-015**: dogrula.mjs: yeni konu adı: Limit ve süreklilik
- **k1000-p002-amat-017**: dogrula.mjs: yeni konu adı: Limit ve süreklilik
- **k1000-p002-amat-018**: benzerlik 0.35 (metin (parti içi)) → k1000-p002-amat-001 «f(x) = x · ln x olduğuna göre f′(e²) kaçtır?»
- **k1000-p002-amat-020**: dogrula.mjs: yeni konu adı: Permütasyon-kombinasyon-olasılık
- **k1000-p002-amat-021**: dogrula.mjs: yeni konu adı: Diziler ve seriler
- **k1000-p002-amat-022**: benzerlik 0.47 (kurgu-iskelet) → f1-amat-016 «x dar açı ve tan x = 3/4 olduğuna göre sin x değeri kaçtır?»
- **k1000-p002-amat-023**: dogrula.mjs: yeni konu adı: Fonksiyonlar ve uygulamaları

## Zorluk aday gerekçeleri
| ID | Aday | Gerekçe |
|---|---:|---|
| k1000-p002-amat-001 | 2 | çarpım kuralı + ln türevi + değer yerine koyma |
| k1000-p002-amat-002 | 3 | iki değişkeni teke indirip türevle minimum bulma, çok kavramlı |
| k1000-p002-amat-003 | 2 | değişken değiştirme (u = ln x) ve sınır dönüşümü |
| k1000-p002-amat-004 | 2 | 1 − cos 4x dönüşümü ve sin x / x limiti |
| k1000-p002-amat-005 | 1 | tek formül: 2 sin a cos a = sin 2a |
| k1000-p002-amat-006 | 2 | taban değiştirme zinciri |
| k1000-p002-amat-007 | 2 | log₂x = t değişken değiştirme, kökleri x'e çevirme |
| k1000-p002-amat-008 | 2 | oranı bulma ve sonsuz seri formülü |
| k1000-p002-amat-009 | 1 | a_n = S_n − S_(n−1) |
| k1000-p002-amat-010 | 2 | kutupsal biçim ve De Moivre |
| k1000-p002-amat-011 | 2 | diskriminant koşulu, açık aralıkta tam sayı sayma |
| k1000-p002-amat-012 | 2 | ters fonksiyonu bulma ve değer |
| k1000-p002-amat-013 | 2 | işaretli integral → alan, sınırları köklerden bulma |
| k1000-p002-amat-014 | 1 | f′(2) = 0 koşulundan parametre |
| k1000-p002-amat-015 | 2 | eşlenikle belirsizlik giderme |
| k1000-p002-amat-016 | 2 | sin x'e göre ikinci derece, birim çemberde kök sayma |
| k1000-p002-amat-017 | 2 | e^u − 1 ≈ u ve sin v ≈ v denklikleri, katsayı oranı |
| k1000-p002-amat-018 | 2 | çarpım kuralı + trigonometrik değer |
| k1000-p002-amat-019 | 2 | pay = paydanın türevi, ln integrali |
| k1000-p002-amat-020 | 2 | genel terim ve üssü sıfır yapma |
| k1000-p002-amat-021 | 2 | toplanan terimleri aritmetik toplama çevirme |
| k1000-p002-amat-022 | 1 | tek bağıntı: sin 2x = 2tan x/(1 + tan²x) |
| k1000-p002-amat-023 | 2 | bileşkeden katsayıları bulma, koşul (a > 0) ile eleme |
| k1000-p002-amat-024 | 3 | teğet denklemi + dışarıdaki noktadan koşul + kökler çarpımı |
| k1000-p002-amat-025 | 2 | taban < 1 iken yön değiştirme + tanım kümesi |

## Sınırlar
- Bağımsız hesap kodla yapılmıştır; bu insan/öğretmen incelemesi değildir.
- Mantık sorusu (yok) kodla tüm atamalar taranarak doğrulanmıştır.
- Konu başlıkları güncel müfredatla doğrulanmamıştır.
- Zorluk etiketleri aday; pilot veri ve öğretmen kararı olmadan geçerli değildir.
