# docs/tasarim/ — AKE Ritmi görünüm üretim süreci

> **Emekli (Aralık 2026).** `index.html` artık doğrudan düzenlenir. `uret.py` özgün eski tabandan (`870e057`) çalıştığı için üzerine yazsaydı sonraki bütün işlevler silinirdi; bu yüzden depo içine yazmayı reddeder. Klasör silinmedi: `tests/tasarim-uretici-taban.test.mjs` ve tasarım geçmişi ona bağlı.

## Karşılaştırma için çalıştırma (Python 3, ek paket yok)

    python3 docs/tasarim/uret.py --out /tmp/eski.html   # --out zorunlu ve depo dışında

Yol sabit değildir; her şey bu klasöre göre bulunur. Aynı girdiyle aynı çıktı üretilir (kontrol: iki kez çalıştırıp `cmp`).

## Dosyalar

| Dosya | Görev |
|---|---|
| `tokens.css` | Renk, yazı, gölge değişkenleri (varsayılan Mercan & Mürekkep, açık/koyu) |
| `ritim.css` | Bileşen kuralları + 4 palet (`data-pal`), özel renk bağları, şeffaf kart/cam, plan yerleşimi |
| `jsedits.py` | Ana görünüm kodu düzenlemeleri (`rep(eski, yeni, adet)`; adet tutmazsa durur) |
| `jsedits_acilis.py` | Açılış seçenekleri ve Ayarlar seçimi |
| `jsedits_renk.py` | Palet, özel renk (kontrast denetimli), şeffaf kartlar, plan ve rozet düzeni |
| `jsedits_tanitim.py` | Tanıtım ilk ekran: somut ürün cümlesi, gerçek sayılar (atlVeri), harita açıklaması |
| `jsedits_studyo.py` | Stüdyo yapışkan "Teste başla" çubuğu (mobil/tablet) |
| `giris_ai.patch` | Giriş yolu (tanıtım/ilk kart/üst çubuk), Gelişim boş ısı haritası durumu, AI sohbet akışında akıllı kaydırma; özgün tabana, diğer düzenlemelerden önce uygulanır |
| `jsedits_video.py` | Mevcut serinin haftalık görsel zinciri (seri hesabı ve rozet koşulları değişmez) |
| `acilis_recolor.py`, `gen_icons.py` | Açılış/ikon yeniden renklendirme (gerekirse; varsayılan yol = depo kökü) |
| `rakam.woff2` | Rakam yazı tipi alt kümesi |

Statik dosyalar (üretilmez, doğrudan düzenlenir): `acilis/*.css`, `acilis/ortak/renk.js`, sahne dosyaları.

## Güvenlik sınırı

Üretici yalnızca görünümle ilgili CSS/JS metinlerini değiştirir. Giriş, kota, soru bankası, soru API'si, cevap anahtarı, güvenli mod ve D1 koduna dokunmaz; her düzenleme tam eşleşme ve adet doğrulamasıyla yapılır, eşleşmeyen düzenleme üretimi durdurur.

## Yeni ayar eklemek

Ayar anahtarlarını `jsedits_renk.py` içine yazın (ERISIM + `erisimSet` izinli değerler + Ayarlar kartı). `jsedits.py` ve `uret.py` değişmeden kalır; ayarlar yeniden üretimde kaybolmaz.

Not: klasör `docs/` altındadır çünkü depo kökündeki her üst düzey öğe yol-koruma testiyle sınıflandırılmak zorundadır; `docs/` zaten korunan (yayına verilmeyen) klasördür.
