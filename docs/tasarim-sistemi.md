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
- Ölçülen en kötü bileşik kontrast (metin/menü): Berrak ≥ 5.6:1; ikincil düğme ≥ 4.5:1.

## Flutter karşılığı
- Seçim anahtarı `cam` (opak/dengeli/berrak), palet ve temadan bağımsız; yalnız cihazda saklanır (`UygulamaModeli.camDegistir`).
- Gezinme yüzeyi opaklığı: Opak 1.00 · Dengeli 0.96 · Berrak 0.84 + blur 22; Berrak'ta pasif etiket `uzerindeKoyu2` (en kötü arka planda hesapla ≥ 4.5:1).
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
- Soru doğruluğu, hak ayırma, oturum ve cevap gönderme davranışı bu turda değişmedi.
