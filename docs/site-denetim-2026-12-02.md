# Web sitesi uçtan uca denetim · 2026-12-02

Kapsam: yalnız web sitesi (`index.html`, `functions/`, `lib/`, `sw.js`). Mobil uygulama ve yeni soru üretimi ayrı tutuldu.
**Bu belgedeki "Production" ifadesi, canlı siteden (akeakademi.com) salt okunur GET ile ölçülen durumdur. Production D1'e, gerçek hesaba ve ödemeye hiçbir yazma yapılmadı.**

## 1. Güncel durum tablosu

Doğrulama (2026-12-02): uzak `main` = `e60e0c9`. Canlı `index.html` ve dört `sorular/*.json` dosyası, `main`'deki dosyalarla bayt bayt aynı (tek fark Cloudflare analiz etiketi). Açık PR'lar: #48, #47, #46, #45, #44, #43 (taslak), #41, #40 (taslak değil), #33, #10 (taslak), #1.

| Özellik | `main` kodunda | Production'da çalışıyor | Yalnız taslak PR'da | Kanıt |
|---|---|---|---|---|
| E-posta kodu girişi, oturum, hesap silme | var | evet (canlı HTML = main) | – | canlı/`main` karma eşleşmesi; `tests/hesap-*.test.mjs` |
| Google ile giriş | var (ortam değişkeni ister) | ortam değişkenine bağlı; **bu denetimde doğrulanmadı** | – | `functions/api/hesap/[[yol]].js` |
| Soru çözme, açıklamalar, arama/filtre | var | evet | – | canlı sayfa, yerel tur: 1127 soru, 0 yinelenen kimlik, 0 bozuk kayıt |
| Ücretsiz kota (günde 20 soru, ayda 1 deneme), sunucuda | var | evet | – | `tests/kota*.test.mjs`; yerel tur: 25 soru istenince 20 verildi, yenilemede ikinci kez düşmedi |
| Plan, Gelişim | var | evet (sayfa metninde mevcut) | – | canlı sayfa metni |
| AI öğretmen + erişim kodu (Paketler) | var | evet (arayüz mevcut); **ödeme/AI canlı akışı denenmedi** | – | canlı sayfa metni; `tests/ai-gorsel.test.mjs`, `tests/shopier-webhook.test.mjs` |
| Çevrimdışı kullanım, eski sekme/önbellek | var (`sw.js`) | evet | – | `tests/sw-guncelleme-regresyon.mjs` 30/30 |
| Palet ve "Merhaba" çizgisi | palet var; **çizgi palete uymuyordu** | aynı (canlı = main) | düzeltme PR #46'da (Net Kurtarma ile iç içe) | bkz. bulgu B4; bu PR düzeltmeyi bağımsız taşır |
| Soru bildirimi (sunucuya iletim) | **web'de yalnız yerelde kalıyordu** | aynı | sunucu tarafı `soru_rapor` PR #46'da | bkz. bulgu B3 |
| Net Kurtarma | **yok** | **yok** (canlı HTML'de geçmiyor) | PR #46 (PR #44 üstüne, taslak) | canlıda yok; Preview'da (`ozellik-net-kurtarma.akeakademi.pages.dev`) var |
| Mağaza satın alma (Google Play/StoreKit) | yok | yok | PR #44 | yalnız taslak dal |
| Korumalı soru API'si (V2) | kod var, bayrak kapalı | **kapalı** (`/api/soru/ozet` → 404) | – | canlıda 404; Preview'da 401 (açık) |
| Mobil uygulama | yok | yok | PR #43/#44/#46 | kapsam dışı |
| kp1 (25 mat) ve PR #47 (42 sözel) soruları | yok | **yok** | PR #48, #47 | `main`'de bu dosyalar yok; canlı soru listesi aşağıda |

**Soru sayıları (ayrı ayrı):**

| Ortam | Statik (`sorular/*.json`: 200+100+99) | `/api/sorular` (D1 onaylı) | Toplam |
|---|---|---|---|
| Production | 399 | 89 | **488** |
| Preview (PR #46 dalı) | 399 | 0 | **399** |

Aday sorular (kp1, PR #47) bu sayılara **girmez**; hiçbiri yayımlanmış değildir.

## 2. Bulgular

Önem: P0 = veri kaybı / hesap karışması / yanlış yetki; P1 = kırık akış / kişisel veri; P2 = görsel ve küçük kusur.

### B1 · P0 · Başka hesabın yerel ilerlemesi yeni hesaba yazılıyordu
- **Adımlar:** A hesabıyla gir, ilerleme/profil yaz, "Çıkış yap"; aynı tarayıcıda B hesabıyla gir.
- **Beklenen:** B kendi (boş) verisini görür; A'nın verisi B'ye geçmez.
- **Gerçek:** Çıkış, yerel kopyayı bilerek bırakıyordu ("Bu cihazdaki ilerlemen duruyor"). B girince `hesapEsitle` yerel kopyayı B'nin hesabına yazdı. Ters yönde de karışma: A geri dönünce B'nin verisi A'nın hesabına yazıldı.
- **Kanıt:** gerçek `index.html` + sentetik arka uç, önce kırmızı: 5 senaryo kaldı (örn. `B uzak veri: A KİŞİSİ`). Düzeltmeden sonra 7/7 geçti. `tests/hesap-yerel-veri-ayrimi.mjs`.
- **Kök neden:** yerel kopyanın sahibi bilinmiyordu.
- **Düzeltme:** `ake.sahip` ile sahip kaydı; farklı hesap girince önceki kopya `ake.yedek.<hesap>` altına alınır, yeni hesaba yazılmaz/görünmez, geri dönen hesabın kopyası geri yüklenir. Sahibi olmayan (misafir) ilerleme ilk girişte hesaba geçer (eski davranış korundu). Eski hesabın erişim kodu yeni hesaba otomatik bağlanmaz.

### B2 · P1 · Çıkışta, 6 sn dolmamış kayıt hesaba yazılmadan bırakılıyordu
- **Adımlar:** Bir şey değiştir, 6 sn dolmadan "Çıkış yap".
- **Beklenen:** Değişiklik hesaba yazılır. **Gerçek:** `cloud.col = null` yapıldığı için bekleyen kayıt yüklenmedi.
- **Kanıt:** `tests/hesap-yerel-veri-ayrimi.mjs` senaryo 1 (kırmızı → yeşil). **Düzeltme:** çıkıştan önce bekleyen kayıt gönderilir.

### B3 · P1 · Web'de soru bildirimi kimseye ulaşmıyordu
- **Adımlar:** akeakademi.com'da soruyu bildir → "Gönder".
- **Beklenen:** Bildirim sunucuya iletilir. **Gerçek:** Gönderim yalnızca Claude paneli veritabanı varsa yapılıyordu; web'de bildirim sadece bu cihazda saklanıp soru gizleniyordu (not ve soru metni yönetime gitmiyordu).
- **Kanıt:** `tests/soru-bildirim-web.mjs` (kırmızı: 3 senaryo kaldı → yeşil 5/5).
- **Düzeltme:** web'de `/api/geribildirim` (tür: soru) ile iletilir; sunucu hata verirse iletilmedi bilgisi dürüst kalır ("bu cihaza kaydedildi").
- **Kalan:** yönetim panelinde bildirim listesi/durumu yok (PR #46'daki `soru_rapor` ile gelir); bu PR yalnızca iletimi açar.

### B4 · P2 · "Merhaba" çizgisi seçilen renk paletine uymuyordu
- **Adımlar:** Ayarlar → Görünüm → Zümrüt/Lavanta/Bakır seç, Bugün sayfasına bak.
- **Beklenen:** Çizgi seçilen renge uyar. **Gerçek:** çizgi her paletde sabit mercan (`rgb(242,125,109)` / `rgb(217,79,67)`).
- **Kanıt:** yerel ölçüm, 4 palet × açık/koyu (8/8 durak değeri): önce sabit mercan, sonra paletin `--coral-light`/`--coral-deco` değeri. Canlıda da aynıydı (canlı = main). `tests/merhaba-cizgi-renk.test.mjs` (eski kodda 2 kaldı).
- **Düzeltme:** PR #46'daki `0430f8c` düzeltmesi bağımsız taşındı (Net Kurtarma'ya bağlı değil). PR #46 birleşince çakışma beklenmez: aynı iki satır.

### B5 · P1 · Hesap silinince bildirim abonelikleri kalıyordu
- **Adımlar:** Bildirimlere abone ol, hesabı sil. **Beklenen:** abonelik silinir. **Gerçek:** `push` tablosundaki satırlar (`kid`) silinmiyordu; silinen hesabın cihazına bildirim gidebilirdi.
- **Kanıt:** `tests/hesap-sil-bildirim.test.mjs` (kırmızı → yeşil 2/2). **Düzeltme:** `sil` ucu `push` satırlarını da siler; tablo yoksa silme yine başarılı.

## 3. Bulundu ama bu PR'da düzeltilmedi

| # | Önem | Konu | Neden düzeltilmedi |
|---|---|---|---|
| K1 | P1 | Soru anahtarları ve açıklamalar tarayıcıya iniyor (`sorular/*.json`, `index.html`); ücretli/ücretsiz ayrımı kota ile sınırlı, içerik korumalı değil | Çözüm V2 sunucu tarafı oturum API'si; kod `main`'de var ama bayrak kapalı (Production 404). Açma kararı ve geçiş sırası ayrı iştir |
| K2 | P2 | Çıkışta yerel ilerleme bilerek duruyor; ortak cihazda sonraki kişi misafir olarak onu görür | Ürün kararı (mesaj açıkça yazıyor). Hesaplar arası karışma B1 ile giderildi |
| K3 | P2 | Hesap silme yerel kopyayı silmez (metin açıkça söylüyor); aynı e-postayla yeni hesap açılınca yerel kopya artık yeni hesaba **geçmiyor** (B1'in yan etkisi, istenen) | Bilgi |
| K4 | P2 | Çıkışta cihazın bildirim aboneliği kapatılmıyor | Küçük; ayrı iş |
| K5 | P2 | Başlatılıp bırakılan oturumun kotası iade edilmiyor (hak başlangıçta ayrılır) | Ürün kararı; metin "hak ayrılır" diyor |
| K6 | P2 | `.github/workflows` yok: `tests/*.mjs` içindeki tarayıcı regresyonları (`sw-guncelleme`, `pages-erisim`, `hesap-fail-closed` … ve bu PR'ın iki dosyası) hiçbir CI'da koşmuyor; `node --test tests/*.test.mjs` yalnızca birim testleri kapsıyor | CI kurulumu ayrı iş |
| K7 | – | Yönetim paneli, AI sohbet, canlı deneme, sosyal/lig, Google girişi canlıda **uçtan uca denenmedi** | Gerçek hesap/ödeme/yönetici oturumu gerekir; test hesabı olmadan Production'a yazma yapılmadı |

## 4. Görsel tur (yerel, gerçek `index.html`, Chrome)
- 320, 390, 768, 1440 px × açık/koyu × 8 sayfa (Bugün, Deneme, Gelişim, Ayarlar, Paketler, Plan, Hesap, Yanlışlar) = **64 görünümde yatay taşma 0**.
- Yazı boyutu normal/büyük/çok büyük × 320 ve 390 px × 7 sayfa, hareketi azalt açık: taşma 0, sonsuz animasyon 0.
- Klavye: Bugün sayfasında ilk 40 Tab durağında odak halkası görünmeyen öğe 0.
- Paletler (mercan, zümrüt, lavanta, bakır) × açık/koyu: yalnız Merhaba çizgisi uymuyordu (B4, düzeltildi).
- Sınır: canlı sitede ekran görüntüsü yalnız tarayıcı bölmesiyle alınabildi; ölçümler yerel kopyada yapıldı. Yerel kopyada giriş/ödeme gerçek sunucuya bağlı değildir (sentetik arka uç).

## 2. tur: hesap ayrımı sertleştirme (PR #49, taslak)

Her satır: eski kodda KIRMIZI (aynı test `INDEX_YOLU=<eski index.html>` ya da eski `functions` ile çalıştırıldı) → düzeltmede YEŞİL → kalan risk.

| # | Bulgu | Kırmızı (eski kod) | Yeşil | Test |
|---|---|---|---|---|
| C1 | Eski sürümden kalan, `ake.sahip`i olmayan A verisi, oturumsuzken ilk kez giren B'nin hesabına yazılıyordu | B'nin hesabına "ESKİ A" gitti (1, 2, 3, 4, 5 kaldı) | Veri `ake.yedek.bilinmeyen.<zaman>` altına ayrı saklanır, B'ye yazılmaz; Hesabım'da "Bu hesaba aktar / Sil" kartı, ikisi de onay ister (16/16) | `tests/hesap-eski-surum-gecis.mjs` |
| C1b | Koruma: bu sürümle yeni başlayan gerçek misafirin ilerlemesi ilk hesaba taşınır | — (davranış korundu) | "misafir" damgası; ilk hesaba taşınır, ayrı kopya/kart çıkmaz (11–14) | aynı dosya |
| C2 | `ake.yedek.*`/`ake.sahip` yazma sonucu yok sayılıyordu | A'nın yerel verisi silindi, B'ye boş/yanlış durum yazıldı (10 kontrol kaldı) | Her yazma geri okunarak doğrulanır; doğrulanamazsa hesap DEĞİŞMEZ, eşitleme durur ("kilit"), uyarı gösterilir, sosyal başlatma kapanır; sahip yazılamazsa durum geri alınır (13/13) | `tests/hesap-depolama-hatasi.mjs` |
| C3 | Hesap silmede push DELETE batch dışında, hata yutularak çalışıyordu | Tablo var + DELETE hata → 200 döndü, hesap silindi, abonelik kaldı | DELETE ana batch içinde (tablo `sqlite_master`'da varsa); hata → 500, hesap/oturum/abonelik aynen kalır, çerez silinmez; tablo yoksa silme çalışır (5/5) | `tests/hesap-sil-bildirim.test.mjs` |
| C4 | Çıkışta ağ kesik / kayıt >3 sn | Çıkış başarısızken "Çıkış yapıldı" deniyordu; 7 sn'lik kaydı bekledi; bekleyen veri hakkında bilgi yoktu | En çok 3 sn beklenir; çıkış isteği başarısızsa oturum açık kalır ve bunu söyler; başarılıysa bekleyen verinin ulaştığının doğrulanamadığı, A hesabına bağlı saklandığı ve aynı hesapla girince gönderildiği söylenir (14/14) | `tests/hesap-cikis-kesinti.mjs` |
| C5 | Tarayıcı regresyonları yalnız yerelde elle çalışıyordu | — | `.github/workflows/test.yml`: Node testleri + `tests/tarayici-calistir.sh` (8 tarayıcı dosyası, Playwright Chromium) | CI |

### Kalan riskler (bilerek kabul edilen / açık)
- **Oturum açıkken yükseltme:** (3. turda kapatıldı, aşağıya bak.)
- **Sahip yazılamazsa geri alma da yazılamazsa** (depolama tamamen dolu) bellek A'da kalır ama `ake.state` B'nin boş durumu olabilir; kilit kullanıcıyı uyarır ve hiçbir şey yüklenmez. Depolama yazılabilir olunca yeniden giriş gerekir.
- **Çıkış, istek hiç gitmediyse yapılmaz** (paylaşılan cihazda oturum açık kalır; kullanıcıya açıkça söylenir). Sunucuda oturum süresi dolunca kapanır.
- **Push/sosyal silme:** (3. turda düzeltildi, aşağıya bak.)
- **CI:** iş akışı bu dalda yazıldı; ilk GitHub çalıştırma sonucu aşağıdaki PR notunda ayrıca belirtilir. Playwright sürümü sabitlendi (1.63.0).


## 3. tur: iki açık + silme atomikliği

| # | Bulgu | Kırmızı (0a8c759) | Yeşil | Test |
|---|---|---|---|---|
| D1 | `ake.state` dolu, `ake.sahip` yok, B'nin oturumu zaten açık, normal URL: veri B'ye devralınıp gönderiliyordu (2. turda yalnız `giris=ok` / form girişi ayrılıyordu) | Normal URL: B'nin hesabına "ESKİ A" ve `mat-1` gitti, kopya yok, kart yok (1–5 kaldı) | Oturum açık olsa da yeni giriş olsa da veri `ake.yedek.bilinmeyen.*` altına alınır, B'ye atanmaz/gönderilmez, flush da göndermez; kart + onay beklenir. Koruma: yeni kurulum (misafir), boş eski kayıt ve sahibi zaten hesap olan kayıt ayrı kopya üretmeden devralınır (15/15) | `tests/hesap-acik-oturum-yukseltme.mjs` |
| D2 | `eskiVeriOnayla` sırasında `ake.state` yazması başarısız: önce `touch` ile bellek/dirty/zamanlayıcı değişiyordu | Bellek aktarılan veriyle kaldı, dirty `plan,stats`, 6 sn sonra zamanlayıcı veriyi gönderdi (put 1→3), mesaj "silinmedi" demekle yetindi (5 kontrol kaldı) | Önce kopya üzerinde hazırlanır, yazma geri okunarak doğrulanır; yalnız başarıda belleğe/dirty'ye dokunulur. Başarısızlıkta bellek, dirty, zamanlayıcı, bulut durumu aynen kalır; eski kayıt durur; hata kalkınca yeniden onay çalışır (9/9). Ayrıca boş alanlar artık "dolu" sayılmıyor | `tests/hesap-ice-alma-hatasi.mjs` |
| D3 | Hesap silmede `sosyalSil` ana batch'ten ÖNCE ve hata yutularak çalışıyordu: batch başarısız olursa sosyal veri silinir, lig sahipliği devredilir, hesap kalırdı | Test 6: sosyal veri silinmişti; test 7: okuma hatasında 200 döndü | `sosyalSilIslemleri` yalnız okuyup deyimleri döndürür; deyimler hesap + push ile AYNI D1 batch'inde çalışır. Batch başarısız → 500, sosyal veri/lig sahipliği/hesap/oturum aynen kalır. Hazırlık (okuma) hatası → hiçbir şey silinmeden 500 (7/7) | `tests/hesap-sil-bildirim.test.mjs` |

### Atomiklik iddiasının gerçek kapsamı
- **Tek işlemde (D1 batch):** push abonelikleri, sosyal veri (lig üyeliği/sahiplik devri, sınıflar, xp, takma ad, özet, canlı sonuçlar), `veri`, `oturum`, `kullanim`, `ucretsiz`, `kod`, `giris`, `kullanici`.
- **İşlem dışı:** (a) `kotaKorumaYaz` batch'ten önce, hata yutularak çalışır: e-postadan türetilen takma adlı kota kaydıdır; silme başarısız olursa hesap kalır ve kayıt aynı hesabın kota kaydı olarak durur (zararsız). (b) `kotaTemizle` batch'ten sonra, best-effort: eski dönem takma adlı kayıtlar kalabilir. (c) Okuma ile batch arasında yeni üyelik/abonelik oluşursa o satırlar kalabilir (yarış, nadir).
- **Bilinen değişiklik:** sosyal tablolar okunamazsa hesap silinemez (500, tekrar denenebilir); önceden sosyal hata yutulup hesap siliniyordu.

### Kalan riskler (3. tur)
- Eski sürümden gelen ve gerçekten kendi verisini taşıyan kullanıcı, yükseltmeden sonra bir kez "Sahibi bilinmeyen eski ilerleme" kartı görür; hesabında zaten eşitlenmiş verisi varsa aktarmadan da kaybı olmaz (eski kopya cihazda durur). Eski sürümde başka hesabın verisi zaten yüklenmişse geriye dönük düzeltilemez.
- Depolama tamamen dolarsa kilit uyarısı çıkar; yer açılana kadar hesap değiştirilemez ve eşitleme durur.
- Aktarma yalnızca bölüm bazında "daha yeni olan kazanır" birleştirir; aynı bölümde iki tarafın farklı kayıtları tek parça olarak seçilir (alan içi birleştirme yok).

## 4. tur: sahip kontrolü bitene kadar güvenli görünüm

| # | Bulgu | Kırmızı (aa3287e) | Yeşil | Test |
|---|---|---|---|---|
| E1 | Açılışta ve `/ben` yanıtı beklenirken A'nın yerel adı/ilerlemesi, B'nin oturum çerezi açıkken B ekranında görünüyordu (`initHesap` sahip uyumundan önce `render` ediyordu); depolama hatasıyla kilitlenen geçişte de A verisi B ekranında kalıyordu | `/ben` 2,5 sn gecikirken 48 ekran örneğinde A'nın adı göründü; `/veri` gecikmesinde, sahibi bilinmeyen kayıtta ve kilitli geçişte (66 örnek) de göründü; kilit görünümü ve `kilitTekrar` yoktu | `SAHIP_KONTROL` perdesi: yerel veri bir hesaba ait / sahibi bilinmiyorsa kontrol bitene kadar yalnız "Hesabın kontrol ediliyor…" görünür. Kilitli geçişte yalnız kilit görünümü (Tekrar dene / Çıkış yap) görünür. Doğrulanamazsa (ağ yok, üretim ana makinesi) "Tekrar dene / çevrimdışı devam et" görünür, ilerleme kullanıcı bilerek devam edene kadar gösterilmez (17/17) | `tests/hesap-guvenli-yukleme.mjs` |

Korunanlar (aynı dosya + önceki testler): oturumsuz cihazda yerel ilerleme görünür; `misafir` verisi perdesiz görünür; boş cihazda perde çıkmaz; başarılı geçiş, misafir ve yeniden giriş testleri değişmedi.

### Kalan riskler (4. tur)
- Hesaba ait yerel veriyle her açılışta, `/ben` yanıtı gelene kadar kısa bir "kontrol ediliyor" ekranı görünür (yavaş ağda 12 sn'ye kadar; ardından "doğrulanamadı" seçenekleri).
- "Çevrimdışı devam et" kullanıcının bilinçli seçimidir: bu cihazdaki ilerleme, hesap doğrulanmadan görünür; hesaba bağlanınca sahip yeniden denetlenir.
- Ekran perdesi yalnız uygulama arayüzünü kapsar; sekme başlığı ve `localStorage` içeriği (cihazın kendisine erişen biri için) kapsam dışıdır.
- Zamanlama temelli bir Node testi (`kota` eşzamanlılık, "5 kez paralel") tarayıcı takımıyla aynı anda koşulunca bir kez kaldı; tek başına ve boş makinede 309/309 geçti. CI'da işler ayrı koşar.
