# kp1 · ELENEN TASLAKLAR VE NEDENLERİ

**Taslak · öğrenciye yayımlanmadı · D1'e aktarılmadı.** Kusurlu ya da mevcut sorulara fazla yakın taslaklar 25'e tamamlamak için tutulmadı. Toplam 33 taslak yazıldı: 25 kabul, 8 elenen/yedek. Elenen taslakların yerine yazılan yeni kurgular: M4 (M1 yerine), R3 (R1 yerine), U3 (U1 yerine), I3 (I2 yerine), H3 (H2 yerine).

| Taslak | Konu | Durum | Neden | Ölçülen benzerlik (en yakın) |
|---|---|---|---|---|
| X1 | Hareket Problemleri | elendi | Mevcut banka f1-mat-024 ile aynı kurgu ve aynı sayılar (60/40 km/sa, yolun yarıları); metin Jaccard 0,629. Doğrudan kopya sayıldı. | metin 0,629 · iskelet 0,617 — banka:r01.json:f1-mat-024 |
| X3 | Olasılık | elendi | Mevcut f1-mat-034 (iki zarda toplam 7) ile aynı örnek uzay fikri (36 sonuç, toplam sayımı); yalnız hedef toplam değişmiş. Metin Jaccard 0,626. | metin 0,626 · iskelet 0,626 — banka:r01.json:f1-mat-034 |
| U1 | Üslü sayılar | elendi | Mevcut f1-mat-001 ve f1-mat-004 ile aynı kalıp (3^(x+1)−3^x=54, 5^(x+2)−5^x=600: üslü terimleri ortak çarpana alma); iskelet benzerliği 0,926. Sorulan nicelik farklı olsa da aynı fikrin sayı değişmiş hâli. | metin 0,537 · iskelet 0,926 — banka:r01.json:f1-mat-001 |
| M1 | Mutlak değer | elendi | Mevcut f1-mat-008 (\|x−3\|+\|x+2\|=9, çarpım) ile aynı teknik ailesi: iki mutlak değerli toplam denklemi, aralık aralık açma. Fark yalnız katsayı 2 ve aralık dışı kök tuzağıdır. İskelet benzerliği (f1-mat-007) 0,983. | metin 0,775 · iskelet 0,983 — banka:r01.json:f1-mat-007 |
| R1 | Köklü sayılar | elendi | Mevcut f1-mat-006 (√(6+2√5)) ve z2-mat-019 (√(11+6√2)+√(11−6√2)) ile aynı iç içe kök açma fikri; √(17+12√2)=3+2√2 yalnızca sayı değişikliği. | metin 0,538 · iskelet 0,649 — banka:cikti/r02-zor60.json:z1-mat-001 |
| I2 | İş problemleri | elendi | Mevcut z1-mat-031 ile aynı kurgu: iki doldurucu, bir boşaltıcı boru, 3 saat sonra bir borunun kapanması. Fark yalnız hangi borunun kapandığı ve sayılar. Metin 0,536, iskelet 0,552; z2-mat-029 da aynı ailede. | metin 0,536 · iskelet 0,552 — banka:cikti/r02-zor60.json:z1-mat-031 |
| H2 | Hareket Problemleri | elendi | Mevcut z2-mat-036 ile aynı senaryo ve aynı sayılar (akıntı yönünde 4 saat, karşı yönde 6 saat); yalnız sorulan nicelik (uzaklık yerine sürüklenen cismin süresi) değişmiş. Gizli ilişki (yol = 24 × akıntı hızı) aynı olduğundan kopya sayıldı. Metin benzerliği 0,409 ile eşik altında kaldı; kavram taramasında fark edildi. | metin 0,409 · iskelet 0,414 — banka:cikti/r03-zor60.json:z2-mat-036 |
| X2 | Fonksiyonlar | yedek (kusursuz, plan fazlası) | Kusurlu değil; plan dağılımını (Fonksiyonlar 3) aştığı ve sıradan iki adımlı doğrusal fonksiyon alıştırması olduğu için yedek bırakıldı. Bağımsız doğrulama uyumlu. | metin 0,278 · iskelet 0,353 — banka:r01.json:f1-mat-044 |

**Soru metinleri (kayıt için):**

- **X1:** Bir araç, gideceği yolun ilk yarısını saatte 60 km, ikinci yarısını saatte 40 km hızla alıyor. Aracın bütün yol boyunca ortalama hızı saatte kaç kilometredir?
- **X3:** İki hilesiz zar aynı anda atılıyor. Üste gelen sayıların toplamının asal sayı olma olasılığı kaçtır?
- **U1:** 2^(x+2) + 2^(x−1) = 72 olduğuna göre 4^x kaçtır?
- **M1:** |x − 4| + |2x + 2| = 13 denkleminin çözüm kümesindeki elemanların toplamı kaçtır?
- **R1:** a ve b pozitif tam sayılar olmak üzere √(17 + 12√2) = a + b√2 olduğuna göre a·b kaçtır?
- **I2:** Boş bir havuzu A musluğu tek başına 6 saatte, B musluğu tek başına 9 saatte doldurabilmektedir. C musluğu ise dolu havuzu tek başına 18 saatte boşaltabilmektedir. Havuz boşken üç musluk birlikte açılıyor, 3 saat sonra B musluğu kapatılıyor. Buna göre havuz, ilk açılıştan itibaren toplam kaç saatte dolar?
- **H2:** Bir motorlu tekne, kendi hızı sabit olmak üzere A limanından B limanına akıntı yönünde 4 saatte, B limanından A limanına akıntıya karşı 6 saatte gidiyor. Akıntı hızı sabit olduğuna göre akıntı hızıyla sürüklenen bir tahta parçası A'dan B'ye kaç saatte gider?
- **X2:** f doğrusal bir fonksiyondur. f(2) = 7 ve f(5) = −2 olduğuna göre f(f(1)) kaçtır?

**Elemenin aşaması:** X1, X3, U1, M1, R1 benzerlik taramasının eşik üstü çıkanlarıdır (metin ya da iskelet ≥ 0,60). I2 ve H2 eşik altında kaldı (I2: 0,536 / 0,552; H2: 0,409 / 0,414) ve konu bazlı kavram taramasında kopya olarak fark edildi; bu yüzden eşik tek başına yeterli sayılmadı.

**Taslak yazımı sırasında düzeltilen hatalar (kayıt):** P3'te bağımsız betiğin 9 noktalık kurulumu hatalıydı ((−1,2), (0,1), (1,0) doğrusaldı; soru değil kurulum hatası) ve taramayla yeniden kuruldu; çeldirici havuzundaki tekrarlayan değerler (P1, F1, F2, I2, X1) ve anlamsız çeldiriciler (H1, H2, M2, U2, A2) ayıklandı. Hiçbir soru, bağımsız çözümle uyuşmadığı için elenmedi: 33 taslağın 33'ü bağımsız yöntemle işaretli cevaba eşit çıktı.
