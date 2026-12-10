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
