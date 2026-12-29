# AKE Rotası — Ortak tasarım kuralları (web + Flutter)

> **Eşik 2.2 önerisi (onay bekliyor):** renk, dört palet, yazı ve kurallar `tasarim-2.2/sistem/README.md` ve `tasarim-2.2/renk.py` dosyalarındadır. Web karşılığı `index.html` içindeki `ake-ritmi` bloğunun `avlu:bas … avlu:son` bölümüdür; `python3 tasarim-2.2/uygula.py` ile üretilir, elle düzenlenmez. Aşağıdaki değerler onaya kadar Eşik 2.1 ve Flutter için geçerlidir.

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

- Yapı: (Eşik 2.1'de web Planı haftalık takvim oldu, aşağıda "Eşik 2.1 ekranları"; bu madde Flutter için geçerlidir.) Üstte "Planım/Çalışma planı" + sayaç + **Görev ekle**; 7 günlük şerit (gün adı, görev/tamam sayısı, seçili gün, "bugün" işareti); seçili günün **hero kartı** (ilerleme çubuğu, SIRADAKİ GÖREV, yarım görevler, "Tamamlananlar · n" sönük); diğer günler kartları; Odak odası (zamanlayıcı davranışı değişmedi).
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

## AKE Design System 1.0 · Eşik 2.1

Onaylı görsel kimlik "Eşik 2.1"dir. Yeni tasarım ayrı bir CSS sistemi değildir: `index.html` içindeki `<style id="ake-ritmi">` katmanı yerinde düzenlenir, yerini aldığı kural silinir.

| Parça | Kural |
|---|---|
| Kart | tek yüzey: `--card`, 1 px `--line`, köşe `--ake-kose-md` (12 px), iç boşluk 16 px telefon / 20 px masaüstü; kart içinde kart yok |
| Düğme | ana 48 px, ikincil 44 px, köşe 10 px; ekranda tek ana (`.btn.pri`) düğme |
| Seçim | seçili = mürekkep (`--ink`), eylem = palet vurgusu (`--coral`); durum renkleri (doğru, yanlış, uyarı) paletten bağımsız |
| Sol menü | ≥900 px, tam yükseklik, sola yapışık; seçili satır vurgu zemini + `--on-coral` yazı |
| Alt menü | telefonda beş sekme, opak zemin; Berrak seçilirse cam |
| Kapı sahnesi | `kapiSahne()`; tek sayı `--k` (0 kapalı, 1 açık) = bugünkü soru / günlük hedef. Görseller `icons/esik/` (dört palet × iki tema). Dekoratiftir: `aria-hidden`, bilgi her zaman yazıyla da verilir |
| Hareket | kapı yalnız `--k` değişince 1100 ms döner; Hareket Kapalı, `prefers-reduced-motion` ve `fx-lite` → geçişsiz. Soru çözerken dekoratif hareket yok |
| Yüksek kontrast | `html[data-kontrast="yuksek"]`: ikincil yazı ve çizgiler mürekkebe yaklaşır, cam ve zemin ışığı kapanır |

Denetim: `tests/tasarim-kurallari.test.mjs` (stil bloğu, `!important`, sabit renk, yazı boyutu, yinelenen animasyon ve sahipsiz düğme sayısı artamaz) ve `tests/islev-web.mjs` (59 işlev).

### Eşik 2.1 ekranları (web)
- Ana sayfa: Eşik kapılı hedef kartı (tek ana eylem), bu hafta, bugünün programı, zayıf konular, net çizgisi, "Daha fazla" (kendiliğinden kapanmaz).
- Çalışma planı: masaüstünde haftalık takvim, Gün/Hafta seçici, ders renkli görevler, görev düzenleme, Odak Odası kartı.
- Gelişim: öneri, dört sayı, üç sütun, ders ders ısı haritası.
- Soru Çözüm Stüdyosu: soru, şık ve çözüm her zaman düz zeminde; telefon yatayda iki sütun.
- Odak Odası (`#odak`): süreye bağlı ışık ve tam ekran isteğe bağlı.
- AI Öğretmen: yanıt düz metin, soru sağda sade balon; araçlar ≥44 px.
- Tanıtım: tam alan Eşik sahnesi; konu haritası kemerin içinde, kendi kendine dönmez. Dokunmada ilk dokunuş bilgiyi gösterir, ikincisi dersi açar.

### Platform eşliği: yedi işlev ve yeni ayarlar

| İşlev | Web | Flutter |
|---|---|---|
| Görev düzenleme | var | var (kimlik, sıra ve "yapıldı" korunur) |
| Açılış animasyonu sıklığı | `ake.acilisSiklik` | mevcut `acilis` kaydı: ilk / gun / her / kapali |
| Yüksek kontrast seçimi | `ake.kontrast` | `kontrast`; seçim yoksa cihaz ayarı izlenir |
| Odak Odası tam ekran + ışık | `#odak` | `OdakOdasi`; kartla aynı sayaç |
| Hedef kartından sıradaki çalışma | var; yarım kalan oturum önce | var |
| Net grafiği tür ve uzunluğa göre | `netGruplari` | `lib/veri/net_gruplari.dart`, aynı kural. Türü kayıtlı olmayan denemeler başlık + soru sayısıyla ayrılır |
| Zayıf konu kuralı (≥5 soru ve <%70) | var | `zayifKonular`, aynı kural |
| Tema: Açık / Koyu / Sistemle aynı | `ake.tema` light / dark / auto; hiç seçim yoksa açık | `tema` acik / koyu / sistem; hiç seçim yoksa sistem (önceki davranış) |
| Hareket: Normal / Azaltılmış / Kapalı | `ake.hareket` on / az / off | `hareket` normal / azalt / kapali |

Hareket kuralı (iki platform): Azaltılmışta kayan, dönen ve süren hareket yok, yalnız solma ve renk geçişi kalır; kapı doğrudan yerindedir, Odak ışığı sabittir, açılış oynamaz. Kapalıda hiçbir geçiş yok. Bu seçim Şeffaflık ve sıklık seçimini değiştirmez. Cihazın kendi hareket azaltma ayarı her zaman geçerlidir.

Eşik kapısı: bugünkü soru / günlük hedef. Flutter site ile aynı 24 kareyi kullanır (`mobile/assets/avlu/`, `icons/avlu` ile birebir aynı dosyalar); adım %5'tir. İlerleme okunmadıysa (yükleniyor, hata) kapı çizilmez; hedef dolmadan tam açık görünmez. Yazı ≥1,3× veya yüksek karşıtlıkta düz karta döner.

### Uygulamada hâlâ olmayanlar (ayrı onay gerekir)
Google ile giriş ve misafir gezinme; ilk tanışma soruları; günün sorusu ve koç; ÖSYM tarzı ayrı bölüm; sesli okuma; bölümlü tam deneme ve canlı deneme; yanlış defteri ve bilgi kartları; AI ile haftalık plan; rozetler, net tahmini, ısı haritası ve veli raporu; arkadaş ligi ve sınıf; bildirim ayarları; uygulama içinden yazı boyutu (telefon ayarı kullanılır); dört açılış sahnesinden seçim (tek sahne var); yedek alma ve geri yükleme.

## Avlu (Eşik 2.2) · Flutter
Web kuralları `tasarim-2.2/README.md` içindedir. Uygulama karşılığı:

| Konu | Yer |
|---|---|
| Renk | `mobile/lib/ui/avlu_renk.dart`; `tasarim-2.2/renk.py` üretir (`python3 tasarim-2.2/sistem/ortak.py`), elle düzenlenmez. Kayıtlı anahtarlar `mercan`, `lavanta`, `zumrut`, `bakir` aynı kalır |
| Yazı | AkeArayuz = Source Sans 3 (400, 600, 700), AkeMetin = Source Serif 4 (400, 600). Web'deki dosyalardan üretilen sabit TTF; ağdan yazı yüklenmez |
| İşaret | `lib/ui/marka.dart`, Taş ve Işık. Yalnız uygulama içinde; başlatıcı ve mağaza ikonu ayrı onay bekler |
| Görseller | `mobile/assets/avlu/`, web dosyalarıyla birebir aynı (test denetler), paletten bağımsız |
| Kutu | Bölümler kutu değil üstte ince çizgidir. Kutu yalnız ayrı bir nesnedir: seçilebilen kart, kapı sahnesi, iletişim penceresi |
| Köşe | 4 / 6 / 10 |
| Açılışlar | `acilis_sahneleri.dart`: site koreografisi, uygulamada en çok 2,6 sn. Görüntüler 0,7 sn içinde hazır değilse oynamaz; ana iş parçacığı meşgul olup sınırı geçirdiyse de başlamaz. Ekrana dokunmak bitirir, alttaki düğmeye basmaz; hızlı ikinci dokunuş da 0,3 sn alınmaz. Sayfa Akışı'nın sayfaları hazır görüntüdür (`assets/kitap`, kaynağı `test/gorsel/kitapcik_uret_test.dart`) |
| Sıradaki adım | Web `siradakiCalisma` ile aynı sıra: sorusu olan konu, tekrar ve kart, günlük hedef. Ortak liste `tasarim-2.2/onizleme/sira-akisi.json`; web `sira-web.mjs`, uygulama `avlu_sira_test.dart` ve cihaz listesi E7 |
| Açılış ölçümü | `integration_test/acilis_olcer.dart`: hazırlık, oynatma ve çizim ayrı yazılır. Çizim hızı motorun kare kaydından (`FrameTiming`) gelir; `cizilenKare` yalnız kaç hazır görüntünün gösterildiğidir |
| Yardım metni | Tekrarlanan açıklama yerine `KisaBilgi` (dokununca açılır) |
