# AKE Rotası — Ortak tasarım kuralları (web + Flutter)

Bu belge web (`index.html`, `--ake-*` değişkenleri) ve Flutter (`mobile/lib/ui`) için aynı adları kullanır.

| Grup | Ad | Değer |
|---|---|---|
| Yazı | `--ake-yazi-*` | web `index.html` bloğundaki ölçek |
| Boşluk | `--ake-bosluk-*` | 4 tabanlı |
| Köşe | `--ake-kose-*` | küçük/orta/büyük |
| Dokunma hedefi | `--ake-hedef` / `--ake-hedef-ana` | 44px / 48px |
| Hareket | `--ake-dur-*` | 120 / 200 / 320 ms, `--ake-ease` |
| Gölge | `--ake-golge-1..3` | |
| Odak halkası | `--ake-odak`, `--ake-odak-kalinlik` | 3px; açık #1F1A24, koyu #F8F5F0 |

## Şeffaflık (palet ve açık/koyu temadan bağımsız)
- Opak: düz yüzey, bulanıklık yok.
- Dengeli (varsayılan): %92–96 örtülü yüzey, bulanıklık yok.
- Berrak: menü %70–72 örtülü + blur(22px); ikincil düğme %78 kart rengi + blur(14px). Ana düğme hiçbir zaman şeffaflaşmaz.
- Otomatik opak'a düşme: `backdrop-filter` yok, `prefers-reduced-transparency`, `prefers-contrast: more`, `forced-colors`, düşük güç/`prefers-reduced-motion` (`fx-lite`).
- Saklama: `ake.saydam` (on/off) + `ake.saydamSv` (dengeli/belirgin); eski "Şeffaf kartlar" tercihleri korunur.
- Web (Chromium) bileşik kontrast ölçümü: Berrak ≥ 5.6:1; ikincil düğme ≥ 4.5:1. Flutter Berrak yüzeyleri ayrıca widget görüntüsündeki GERÇEK arka plan pikselleriyle ölçülür (`test/gorsel/soru_yeni_gorsel_test.dart` → `olcum-berrak.json`; kenar/anti-alias pikselleri hariç). Son ölçüm: ipucu ≥ 6.14, alt gezinme etiketleri ≥ 4.79 (en düşük ölçülen piksel). Bu bir widget görüntüsüdür; cihaz ölçümü değildir.

## Flutter karşılığı
- Seçim anahtarı `cam` (opak/dengeli/berrak), palet ve temadan bağımsız; yalnız cihazda saklanır (`UygulamaModeli.camDegistir`).
- Gezinme yüzeyi opaklığı: Opak 1.00 · Dengeli 0.96 · Berrak 0.84 + blur 22; Berrak'ta pasif etiket `uzerindeKoyu2` (ölçüm: yukarıdaki piksel ölçümü; hesapla değil).
- Yüksek karşıtlık ve hareket azaltma açıkken Opak'a zorlanır (kullanıcının seçimi silinmez).
- Düzen kararı pencere alanına göre: `kTabletEsik` (600 dp) yan gezinme; dikey kat izi/menteşe varsa iki sütun izin iki yanına oturur ve üst kartlar sol sütunda kalır; her iki yan en az sütun alt sınırı değilse tek sütun.
- Berrak'ta gerçek içerik gezinmenin ARKASINDA kayar: `AltKatmanKabi` (içerik tam alan + alttaki çubuk üst katman), `AltKatman`/`AltinaTasan` kaydırma alanının sonuna çubuk yüksekliği kadar boşluk bırakır, böylece son öğe örtülmez. Opak/Dengeli eski Column düzeninde kalır. Yüksek karşıtlık / hareket azaltma → opak.
- İkincil (çizgili) düğme Berrak'ta cam: %78 kart örtüsü, %58 mürekkep kenarlık, blur 14. Ana düğme ve cevap şıkları camlaşmaz.

## Günlük program kuralı (web + Flutter)
- Haftalık madde (mini deneme) listede kalır ama günlük sayaca ve "bugünkü adımlar tamam" kararına girmez; tamam kartı onu ayrıca söyler.
- Hesap verisi **yüklenemedi** ≠ **henüz veri yok**: ilki başarılı boş durum göstermez, "Tekrar dene" + "Yine de soru çöz" sunar; ikincisi ilk adımı "Henüz çalışma verin yok" notuyla gösterir.
- Misafirde "Başla" giriş açıyorsa düğme "Giriş yap ve başla" der.
- `fx-lite` (hareket azaltma, veri tasarrufu, ≤2 GB bellek, ≤3 çekirdek) üst/alt çubuk bulanıklığını da kapatır; Berrak bu cihazlarda cam göstermez.

## Soru Çöz
- Telefon: tek sütun (≤720 dp), alt eylem çubuğu güvenli alanda, uzun soru / 2× yazıda son şık çubuğun altında kalmaz. Pasif "Cevapla"nın nedeni yazılır ("Cevaplamak için bir şık seç" / "Seçimin: C").
- Geniş pencere (≥900 dp) ve dikey kat izi: iki panel — solda soru, sağda şıklar + açıklama; Cevapla sağ panelin hizasında. Paneller en az sütun genişliğinin %90'ı değilse tek sütun.
- Web: sabit `.qnav` Berrak'ta cam (<900 px); Opak/Dengeli ve sistem "şeffaflığı azalt" açıkken opak.
- Yatay katlama/menteşe (Flutter, yalnız Soru Çöz): menteşe şeridi içeriği kesiyorsa soru üst yarıda, şıklar + Cevapla alt yarıda; yarılardan biri çok darsa (<200/<240 dp) tek sütun. Diğer ekranlar yatay menteşe için henüz ele alınmadı.
- Çalışma (study) modunda web ve Flutter aynı iki adımı izler: şık seç → "Cevapla · X" → kayıt + açıklama. Web artık dokunuşta kaydetmez; kayıt/kota mantığı aynı, yalnız tetik adımı Cevapla'ya taşındı. Deneme (exam) modunda seçim açıklama göstermeden değiştirilebilir, açıklama sonda gelir; bu bilinçli bir ürün kuralıdır (amaç: bitene kadar geri bildirim yok). Çalışmada onaylanmamış seçim, bitirişte boş sayılır.
- Web alt çubuğu ≤480 px: tek satır (Önceki + seçim/Cevapla), 48 px dokunma yüksekliği; 320 px + 2× yazıda 151 → 79 px.
- Ayarlar: Berrak seçili ama cihaz hafif efekt modundaysa (hareket azaltma, veri tasarrufu, düşük bellek/çekirdek) etkin durum ve kısa neden yazılır.
- 320 px aralıklı yatay taşma: kaynak belirme animasyonunun 3B dönüşümüydü (2× yazı + hafif efekt); `#main .view{overflow-x:clip}` ve `tests/tasma-320-web.mjs` (kare kare örnekleme) ile korunur.
- Soru doğruluğu, hak ayırma, oturum ve cevap gönderme davranışı değişmedi (kayıt sayısı testlerle doğrulandı).

## Plan ekranı (web + Flutter birlikte)

- Yapı (iki platformda aynı): üstte "Planım/Çalışma planı" + sayaç + **Görev ekle**; 7 günlük şerit (gün adı, görev/tamam sayısı, seçili gün, "bugün" işareti); seçili günün **hero kartı** (ilerleme çubuğu, SIRADAKİ GÖREV, yarım görevler, "Tamamlananlar · n" sönük); diğer günler kartları; Odak odası (zamanlayıcı davranışı değişmedi).
- Durumlar ayrı metin ve eylemle: görevli gün · bugünkü görevler tamam · bugün görev yok (plan dolu) · plan hiç yok ("Henüz planın yok / İlk görevini ekle") · başka gün seçili ("Bugüne dön") · yükleme hatası ("Planın yüklenemedi / Tekrar dene"; boş durum gibi görünmez) · çok uzun ad/çok görev.
- Veri: görev saklama, kota, hesap belgesi (`plan.tasks`) ve sürüm çakışması davranışı DEĞİŞMEDİ. Tamamlama yalnız o görevin `done` alanını yazar; haftalık mini deneme günlük görev sayacına girmez.
- Web yükleme durumu yalnız `cloud.state` (loading/slow/retry) üzerinden gösterilir; web'de plan yerel+bulut eşitlemeli olduğu için gerçek "yüklenemedi" nadirdir.
- Flutter: şerit düğmeleri ≥44 dp yüksek, ≥36 dp geniş (320 dp'de 7 gün tek satır; `FittedBox`). Büyük yazıda (≥1.5×) Görev ekle 48 dp simge düğmesine döner. Başlık+sayaç tek satırda ölçeklenir; hero başlığı `Wrap`.
- Tablet: yatayda iki sütun (görevler solda, Odak sağda); dikeyde (820×1180) ortak kural gereği tek sütun; dar pencere/kapak tek sütun. Dikey kat izi: `sayfa-kat-iki-sutun`. Yatay menteşe: `SayfaListesi(yatayUstAdet:)` üst yarı (başlık, şerit, hero) ve alt yarı (diğer günler, Odak) menteşenin iki yanına ayrı kaydırılır; üst yarı <200 dp ya da alt <240 dp ise eski tek düzen. Yatay menteşe yalnız Soru Çöz ve Plan'da işlenir.
- Berrak: yalnız ölçülmüş değerler yazılır (web: ekran görüntüsü pikselleri, `tests/plan-web.mjs`; Flutter: `olcum-plan.json`). Hesaplanmış değer ölçüm sayılmaz.

### Plan kapanışı (2× yazı, gün çipleri, silme)
- Büyük yazıda (≥1,5×) üst başlık satırı kalkar: sıradaki görev + "Görev ekle" (48 dp yuvarlak düğme) ilk ekranda; gün şeridi sıradaki görevin ALTINA iner. Yazı küçültülmez, sıra/yükseklik değişir.
- Gün çipleri: 7 sütun yalnız her çip ≥44 dp ise; değilse 4+3 iki satır (320 dp'de 69 dp genişlik). Web ≤359 px'te aynı.
- Silme: web ve Flutter'da hemen yazılır + 6 sn "Geri al" (aynı yere geri koyar, çift kayıt olmaz).

## Gelişim ekranı (web + Flutter birlikte)
- Dört AYRI durum: veri okunamadı ("İlerleme getirilemedi" + Tekrar dene; "hiç soru çözmediğin anlamına gelmez") ≠ gerçek boş hesap ("Henüz ilerleme yok", tek eylem "İlk soruyu çöz") ≠ birkaç soru (<30 soru ve <2 deneme) ≠ dolu geçmiş.
- Dürüst sayılar: soru yokken doğruluk "–" (asla %0); dönem karşılaştırması yalnız iki dönemde de ≥10 soru varsa; net karşılaştırması yalnız aynı türden ≥2 deneme varsa; yoksa nedeni yazılır. Odak süresi 0 ise yazılmaz. Deneme süresi verisi yok: "süre" yalnız odak dakikasıdır.
- "Şimdi ne yapmalıyım?" TEK eylem, kural tabanlı: (1) ≥30 kayıtlı soru VE ≥5 soruluk, <%70 en zayıf konu → o konuda 10 soru; (2) günlük hedefe kalan; (3) deneme yoksa ilk deneme; (4) hepsi tamam → düğmesiz. Kartta HER ZAMAN kısa "Dayanak:" satırı (hangi konunun kaç sorusuna bakıldı). 30'dan az soruda kişisel çıkarım yapılmaz; genel başlangıç eylemi + "Henüz az kayıt var" yazılır. SINIR (yalnız belge ve test raporunda, arayüzde YOK): öneri ölçülmüş etki ya da eğitmen onayı değildir.
- Grafiklerin yazılı karşılığı görünür (günlük değerler, deneme netleri); web'de `aria-describedby`, Flutter'da Semantics etiketi.
- Büyük yazıda (≥1,5×) tek eylem sayı kutularından önce gelir.

## Giriş ve açılış (web + Flutter birlikte)
- Açılış politikası: tam animasyon YALNIZ ilk açılış/ziyarette otomatik oynar (web `ake.acilis.goruldu`, eski `ake.intro`/`ake.intro3d` kayıtları da "görüldü" sayılır; Flutter `acilis_goruldu`). Tekrar gelen kullanıcı beklemez. Web "Önizle" ve Flutter `acilis=kapali` tercihi korunur. Hareketi azalt açıkken animasyon yok; sayfa/giriş ekranı sabit görünür.
- Sakin görünüm: 3B sahnede kapı ışığı, parıltı, huzme, havuz ve toz opaklıkları ile marka kartındaki parlama/kenar çizgisi kısıldı. Sahne seçimi, paletler ve Opak/Dengeli/Berrak değişmedi.
- Marka eşleşmesi: giriş başlığı iki platformda koyu mürekkep zemin (#4A3A44→#28232C), K amblemi, "YKS 2027" (#F9A99D, ≥4,5:1 ölçüldü) ve "AKE Akademi". Web kart üstü bant; Flutter tam genişlik başlık.
- Flutter büyük yazı (≥1,5×): amblem 40 dp, açıklama satırı gizli, boşluklar kısık; metinler küçültülmez. E-posta/kod alanları otomatik odaklı; "Geri" yalnız oturum süresi dolmamışken; başlıklar ekran okuyucuda başlık.
- Web: hata satırı `role="alert"`; kod adımında odak kod alanında, "E-postayı değiştir" sonrası e-posta alanında.
- Davranış değişmedi: gerçek e-posta kodu, hesap ve oturum akışı (testler sahte uçla koşar).
- Platform farkı: web'de misafir kullanım ve Google girişi var; Flutter'da misafir yok, yalnız e-posta kodu.

## Plan: "Haftayı sıfırla" bulgusu
Yalnız Flutter Plan ekranında var, yalnız en az bir görev tamamlanmışsa görünür; onay iletişim kutusu + SnackBar "Geri al" (6 sn). Web Plan'da haftalık sıfırlama yok (`planClearAsk` "Plan silinsin mi?" ayrı).

## Hesap silme onayı (iOS simülatör taşması, 9d1a772)
- **Bulgu:** iPhone simülatöründe "Hesabın silinsin mi?" penceresi koyu temada 142 px RenderFlex taşması verdi. Widget testinde yeniden üretildi (62ddc66): 320×640, yazı ×2, klavye 300 → 262 px taşma (açık ve koyu); diğer 14 durum geçti. Neden: `AlertDialog` içeriği kaydırılıyordu ama başlık + eylem satırı kaydırılmıyordu; klavye ve büyük yazıda sabit kısım ekranı aşıyordu.
- **Düzeltme:** başlık, metin, "SİL" alanı ve iki eylem tek kaydırılabilir gövdede. "Vazgeç" dolu ve üstte, "Hesabı kalıcı sil" çizgili ve altta, aralarında 16 dp boşluk; silme "SİL" yazılana kadar kapalı (kural değişmedi).
- **Test:** `test/hesap_sil_onay_test.dart` (16 durum: 320/390 × yazı 1×/2× × klavye 0/300 × açık/koyu; ≥48 dp, boşluk ≥12 dp, klavyenin altında kalmaz, SİL yazılmadan istek gitmez).

## Platform eşliği: "Haftayı sıfırla"
- Flutter Plan'da vardı, web Plan'da yalnız "Tikleri temizle" (onaysız, geri alınamaz) ve "Planı sil" vardı. Aynı plan verisi (`S.plan.tasks[].done`) olduğundan fark giderildi: web'de de "Haftayı sıfırla" yalnız tamamlanan görev varsa görünür, onay sorar, görevleri silmez, 6 sn "Geri al" verir. Test: `tests/plan-web.mjs` 3d.

## Açılış süresi (ilk ziyaret)
- **Sorun:** ana sitedeki 3B açılış 5 sn'lik sahne + 3 sn'lik marka finali + çerçeve yükleme beklemesinden oluşuyordu; üstelik sahne ilerlemesi kare süresiyle (üst sınırlı) sayıldığından yavaş yazılım GL'de süre uzuyordu (aynı ölçüm düzeneğinde eski kod ≈19,4 sn'de kapandı; kullanıcının gördüğü ≈7 sn bu sürenin bir kesiti). Katman, kapanana kadar ilk eylemi (Başla / giriş) kapatıyordu.
- **Tasarım:** (1) ana site modunda ilerleme GERÇEK saatle: yavaş cihazda kare atlanır, süre uzamaz; (2) sahne 5 → 3,2 sn, marka finali 3 → 1,9 sn (logo zaten 1,8 sn'de tamamlanıyor), kenar ışığı 2,2 → 1,5 sn; (3) çerçeve yüklendikten sonra hazır olmazsa 6 → 3 sn'de sessizce kapanır, tavan 30 → 9 sn; (4) "Animasyonu geç", Escape, sahne seçimi (`ERISIM.acilis`) ve azaltılmış hareket aynen kaldı; yalnız ilk ziyarette oynar (önceki tur).
- **Kanıt sınıfı:** yalnız Chromium + yazılım GL (swiftshader). Eski kod 19,4 sn, yeni kod ≈3,7 sn katman ömrü (`tests/giris-web.mjs`, "ÖLÇÜM açılış"). **Gerçek cihaz/GPU ölçümü yoktur; gerçek cihazda performansın iyileştiği iddia edilmez**, yalnız toplam süre sınırı kısaldı ve süre artık kare hızına bağlı değil.

## Deneme ekranı (web + Flutter) — taslak dilim
Ayrı dal `tasarim/ake-rotasi-deneme`; **taban `tasarim/ake-rotasi` (#73, `d37d3ff`)**. #73 birleşmeden bu dilim birleşmez; #73 yeniden yazılırsa bu dal onun üzerine yeniden alınmalıdır.
- **Değişmeyenler:** puanlama, hak ayırma, süre kaydı, cevap gönderme, sunucu çağrıları, kota. Yalnız görünüm ve gezinme.
- **Durum şeridi (iki platformda):** hangi soru, kaç cevaplandı, kaç boş (web'de işaretli de), ilerleme çubuğu; kaydırmayla kaybolmaz (web: sabit üst çubuğun içinde; Flutter: listenin dışında).
- **Boşa dönüş:** "Sıradaki boş soru (n)" düğmesi (≥44/48 px); bitirme onayında boş sorular numaralı düğmelerle listelenir, "Boş sorulara dön" bitirmeden götürür.
- **Yanlışlıkla bitirme:** Bitirme HER ZAMAN onay ister (web'de eskiden hiç boş yoksa doğrudan bitiyordu — bu bir davranış değişikliği, ürün kararı olarak kayıtlı). Güvenli eylem üstte/dolu, "Bitir" altta/çizgili.
- **Son 5 dakika:** süre simge + güçlü renk/çerçeve ile belirginleşir; animasyon ve canlı anons (aria-live / liveRegion) YOK; ekran okuyucu süreyi yalnız odak gelince okur ("Kalan süre 03:59, son 5 dakika").
- **Sonuç:** net, D/Y/B (değişmedi), Ders ders, soru listesi için Tümü/Yanlış/Boş/Doğru süzgeci (yalnız görünüm).
- **Platform farkları (kalan):** web'de "Sonra bak/işaret" ve "Cevabı sil" var, Flutter'da yok (özellik farkı; bu dilimde eklenmedi, ürün kararı gerekir). Flutter'da cevap sunucuya anında yazılır ve silinemez; web'de yerel tutulur, bitişte gönderilir.
- **"Boş soruları gözden geçir" pilotu:** mevcut işlev ya da kanıtlanmış başarı DEĞİLDİR. Burada yalnız uygulanabilir taslak çözüm (boş sayısı + numaralı dönüş) vardır; etkisi ölçülmemiştir, ürün kararı (ör. ayrı gözden geçirme sayfası, süre eşiği) ayrıca kaydedilmelidir.

### Deneme — ek ayrıntılar (73246cf)
- Yazı ≥1,5× iken durum şeridi sabit çubuk olmaz, listenin ilk öğesi olur (sabit çubuklar görünümün büyük kısmını kaplamasın); alt eylemler (Önceki/Sonraki) alt alta tam genişlikte olur; süre hapsi yazısı en çok 1,3×.
- Gerekçe: 320 dp ve 2× yazıda "Deneme", "Önceki", "Sonraki" kelimenin ortasından bölünüyordu (CI görüntüsünde görüldü).
- Kalan kusur: web'de 320 dp 2× yazıda sabit çubuklar görünümün ~%51'ini kaplar; web alt çubukta "Sonra bak / Cevabı sil / Sonraki" 390 dp 2× yazıda kalabalıktır (önceden vardı, bu dilimde çözülmedi).
- Temizlik: kullanılmayan dosya silinmedi (temizlik listesi ayrı PR).
