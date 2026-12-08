# ake-mat-200: 20 etiket ÖNERİSİ — UYGULANMADI, eğitmen incelemesi bekliyor

> Karar (8 Aralık 2026): bu etiket değişikliği #66'dan ÇIKARILDI; `sorular/ake-mat-200.json` ana sürümle aynı. Aşağıdaki tablo yalnız inceleme listesidir. **Beş belirsiz etiketle olası çakışma:** bu listedeki "orta" güvenli 5 soru (001, 003, 005, 009, 015) ile "5 belirsiz etiket" aynı küme olabilir; bunu eğitmen netleştirir (depoda 5'lik ayrı bir liste yok, çakışma DOĞRULANMADI).

Kapsam: `sorular/ake-mat-200.json` içindeki 200 soru. Soru metni, şıklar, cevap, çözüm ve zorluk **değişmedi** (test: `tests/mat200-sinav-etiket.test.mjs`, gövde özeti ana sürüm `93c46c5` ile birebir aynı). Yalnız `s` (TYT `mat` / AYT `amat`) ve `t` (konu) alanları değişti; kimlikler aynı.

## Neden değişti
Önceden 20 "YKS ileri düzey" sorunun hepsi `s: mat` (TYT Matematik) ve konu `YKS ileri düzey karma` idi. Sonuç: logaritma, trigonometri, türev, integral, polinom, parabol gibi **AYT konuları TYT öğrencisine** TYT adıyla çıkıyordu, konu listesinde de genel bir "karma" başlığı vardı. Hepsini toplu AYT yapmak da yanlış: 9 soru TYT konusudur (EBOB-EKOK, problemler, mantık, mutlak değer vb.).

## Önce / sonra (20 soru)
Sonuç: **9 TYT, 11 AYT**.

| Soru | Önce | Sonra | Güven | Gerekçe (içerik ve müfredat) |
|---|---|---|---|---|
| YKS-001 | TYT Matematik · YKS ileri düzey karma | **TYT** Matematik · Bölme ve bölünebilme | orta | Asal çarpanlı bölen toplamı; TYT bölme-bölünebilme/asal çarpan konusu. Bölenler-toplamı formülü derinlik katıyor. |
| YKS-002 | TYT Matematik · YKS ileri düzey karma | **TYT** Matematik · Mutlak değer | yüksek | Mutlak değer denklemi + eşitsizlik, doğrusal sınırlar; TYT mutlak değer/eşitsizlik kapsamı. |
| YKS-003 | TYT Matematik · YKS ileri düzey karma | **AYT** Matematik · Üstel fonksiyon | orta | Gerçel üslü 2^x, 4^y ve y=±2x çıkarımı üstel fonksiyonun birebirliğine dayanır (11. sınıf üstel fonksiyon); TYT yalnız üslü sayı işlemini kapsar. |
| YKS-004 | TYT Matematik · YKS ileri düzey karma | **TYT** Matematik · EBOB - EKOK | yüksek | EBOB-EKOK ilişkisi, çarpanlar; TYT. |
| YKS-005 | TYT Matematik · YKS ileri düzey karma | **TYT** Matematik · Özdeşlikler | orta | a+b+c=0 özdeşlikleriyle kuvvet toplamı; TYT çarpanlara ayırma/özdeşlik. Çözümde polinom kökü dili var ama özdeşlikle çözülür. |
| YKS-006 | TYT Matematik · YKS ileri düzey karma | **TYT** Matematik · Hareket problemleri | yüksek | Karşılaşma/hız-yol-zaman; TYT problemler. |
| YKS-007 | TYT Matematik · YKS ileri düzey karma | **TYT** Matematik · Yüzde problemleri | yüksek | Yüzde, alış-satış-kâr; TYT problemler. |
| YKS-008 | TYT Matematik · YKS ileri düzey karma | **TYT** Matematik · Mantık | yüksek | Önerme + küme işlemleri; TYT mantık/kümeler. |
| YKS-009 | TYT Matematik · YKS ileri düzey karma | **TYT** Matematik · Fonksiyonlar | orta | Parçalı tanımlı fonksiyon bileşkesi + mutlak değer; TYT fonksiyonlar kapsamında, ileri düzey. |
| YKS-010 | TYT Matematik · YKS ileri düzey karma | **AYT** Matematik · Polinomlar | yüksek | Polinom bölmesi, kalan, çift katlı kök; polinomlar TYT kapsamında değil (AYT). |
| YKS-011 | TYT Matematik · YKS ileri düzey karma | **AYT** Matematik · Karmaşık sayılar | yüksek | z ve eşleniği; karmaşık sayılar AYT. |
| YKS-012 | TYT Matematik · YKS ileri düzey karma | **AYT** Matematik · Parabol | yüksek | Parabol, tepe noktası, Δ<0 eşitsizliği; parabol/ikinci dereceden eşitsizlik AYT. |
| YKS-013 | TYT Matematik · YKS ileri düzey karma | **AYT** Matematik · Logaritma | yüksek | Değişken tabanlı logaritmik eşitsizlik; logaritma TYT kapsamında değil. |
| YKS-014 | TYT Matematik · YKS ileri düzey karma | **AYT** Matematik · Diziler | yüksek | Aritmetik ve geometrik dizi + log bağıntısı; AYT. |
| YKS-015 | TYT Matematik · YKS ileri düzey karma | **TYT** Matematik · Olasılık | orta | Alt küme sayma ve olasılık; koşul "X∪Y=A" saymayla çözülür (koşullu olasılık formülü gerekmez); TYT sayma/olasılık. |
| YKS-016 | TYT Matematik · YKS ileri düzey karma | **AYT** Matematik · Trigonometri | yüksek | Trigonometrik denklem; trigonometri TYT kapsamında değil. |
| YKS-017 | TYT Matematik · YKS ileri düzey karma | **AYT** Matematik · Limit ve süreklilik | yüksek | Süreklilik/limit; AYT. |
| YKS-018 | TYT Matematik · YKS ileri düzey karma | **AYT** Matematik · Türev uygulamaları | yüksek | Teğet, türevle ekstremum; AYT. |
| YKS-019 | TYT Matematik · YKS ileri düzey karma | **AYT** Matematik · İntegral | yüksek | Ters fonksiyon integrali, değişken değiştirme; AYT. |
| YKS-020 | TYT Matematik · YKS ileri düzey karma | **AYT** Matematik · Çember (analitik geometri) | yüksek | Koordinat düzleminde çember-doğru kirişi; çember analitiği AYT. |

## Güven düzeyi ve sınırlar
- **yüksek**: konu açıkça tek sınava ait.
- **orta**: konu TYT'de de AYT'de de geçebilir; kararı sorunun ASIL çözüm yöntemi belirledi. Orta güvenli 5 soru (001, 003, 005, 009, 015) için eğitmen onayı önerilir. Bunlar karar değişirse yalnız `s`/`t` alanıyla geri alınır.
- Müfredat dayanağı: TYT'nin polinom, logaritma, trigonometri, limit/türev/integral, karmaşık sayı, diziyi kapsamadığı; AYT'nin polinom, parabol/ikinci derece eşitsizlik, trigonometri, logaritma, üstel fonksiyon, diziler, limit-süreklilik, türev, integral, karmaşık sayılar ve analitik çemberi kapsadığı bilgisi herkese açık ikincil kaynaklardan (ör. unikazan.com TYT/AYT 2027 konu listeleri) ve MEB programı bilgisinden alındı. **ÖSYM 2027 kılavuzu ve MEB kazanım listesi bu çalışmada doğrudan açılıp karşılaştırılmadı**; resmî doğrulama kalan iştir.
- Cevap anahtarları bu işte yeniden doğrulanmadı; yalnız 6 soru (001, 004, 009, 013, 015, 016) kodla örneklendi ve anahtarlarla uyumlu çıktı. Diğerleri bu işin kapsamı dışında.

## Diğer 180 soru (TYT-001..180)
Hepsi `mat` kaldı; konu başlıkları (İşlem önceliği, Sayı kümeleri, Tek-çift, Ardışık, Pozitif-negatif) TYT temel kavramlarıdır. AYT'ye özgü bir konu sözcüğü yok. **Konu etiketi uyumsuz 7 soru bulundu, değiştirilmedi** (karar sahibine bırakıldı):

| Soru | Mevcut konu | Soru ne istiyor | Öneri |
|---|---|---|---|
| TYT-026, 056, 110 | Ardışık sayılar | Her adımda sabit artan terimlerin toplamı (aritmetik örüntü/problem) | Problemler (örüntü) |
| TYT-178 | Ardışık sayılar | Kümeyi ikiye bölüp aritmetik ortalama karşılaştırma | Ortalama / Kümeler |
| TYT-107 | Sayı kümeleri | Rakamlı denklemde çarpımın en küçük değeri | Basamak analizi / Denklemler |
| TYT-157, 161 | Sayı kümeleri | Sayma sayılarıyla denklem, toplamın uç değeri | Denklemler / Tam sayı çözümleri |

Not: 026, 056, 110 aritmetik dizi mantığıyla çözülür; TYT'de "dizi" konusu yoktur ama toplam formülü ardışık sayı toplamı olarak öğretilir. Bu yüzden TYT'de bırakıldı.
