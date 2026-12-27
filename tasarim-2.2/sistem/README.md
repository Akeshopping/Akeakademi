# AKE Akademi · Eşik 2.2 tasarım sistemi

Avlu yönünün kuralları. Bir öğrencinin her gün açtığı bir çalışma aracı için: sakin zemin, güçlü sayı, tek vurgu, gerçek malzeme.

> Durum: **öneri**. Alfa onaylayana kadar yalnız `tasarim/esik-2.2-yonler` dalında yaşar. Canlı sitede Eşik 2.1 vardır.

## Beş kural

1. **Kutu yerine çizgi.** Bölümler `line` ile ayrılır. Yüzey rengi (`card`, `sunk`) yalnız gerçekten ayrı bir nesne içindir: form alanı, seçim özeti, açılır pencere.
2. **Ekranda tek dolu vurgu.** `accent` yalnız o ekranın asıl eyleminde dolu kullanılır. Seçili durum `ink` ile gösterilir.
3. **Ders rengi küçük karedir.** 8 px kare ve ilerleme çizgisi. Kart, zemin ya da kenar boyanmaz.
4. **Rakam konuşur.** Sayı büyük ve kalın, birimi küçük ve ikinci renkte. Açıklama cümlesi gerekmiyorsa yazılmaz.
5. **Işık bir yerden gelir.** Bütün görüntüler aynı avludandır: sıva, kireçtaşı, meşe, tunç, zeytin. Parıltı, neon, cam ve parçacık yoktur.

## Metin

- Başlık en çok üç sözcük. Düğme en çok üç sözcük.
- “Sıradaki adım”, “8 soru kaldı”, “Tekrar et”, “Haftalık analiz”, “Görevler tamamlandı”.
- Kuralın ayrıntısı “Nasıl çalışır?” satırının altında açılır.
- Soru metni, eğitim içeriği, güvenlik uyarısı ve hukuki metin kısaltılmaz.

## Renk

Dört palet aynı düzendir, malzeme değişir: **Baskı Kırmızısı** (varsayılan), **Çini Mavisi**, **Sedir Yeşili**, **Safran**. Kayıtlı tercih anahtarları değişmedi (`mercan`, `zumrut`, `lavanta`, `bakir`).

- Zemin `paper`, form alanı `card`, içe çekilmiş yüzey `sunk`.
- Yazı `ink`, ikinci yazı `ink-2`, üçüncü yazı `ink-3`. Üçü de her zeminde en az 4,5:1.
- Koyu tema ayrı seçilmiş tonlardır; açık temanın ters çevrilmişi değildir. Vurgu açılır, yazı saf beyaz olmaz.
- Doğru ve yanlış renkleri (`ok`, `bad`) yazı ve işaretle birlikte kullanılır, tek başına anlam taşımaz.

## Yazı

- **Source Sans 3** arayüz, başlık ve sayı. **Source Serif 4** soru, paragraf, çözüm ve AI yanıtı. İkisi de OFL lisanslıdır ve sitede yerel dosyadır.
- İ, ı, ğ, ş harfleri ve ₂, √, ≤, ′ gibi matematik işaretleri her iki dosyada da vardır.
- Soru metni 19 px, şık 18 px, satır aralığı 1,55. Satır 64 karakteri geçmez.
- “Okuma dostu” yazı seçeneği iki aileyi de değiştirir.

## Boşluk ve köşe

- Bölüm arası 28 px, sütun arası 40 px, satır içi 12 px.
- Köşe 4, 6 ve 10 px. Hap biçimi yoktur.
- Dokunma alanı en az 44 px.

## Hareket

| Açılış | Koreografi | Süre |
| --- | --- | --- |
| Eşik Kapısı | Kanatlar açılır, avluya yürünür, gün ışığı kâğıda karışır | 3,1 sn |
| Işık İzi | Gölgedeki sıvaya ince ışık vurur, açılınca işaret olur | 2,7 sn |
| Ders Yörüngesi | Güneş saati: çubuğun gölgesi yedi dersi sırayla gösterir | 2,9 sn |
| Sayfa Akışı | Kitapçığın üç yaprağı döner, son boş sayfa ekranı kaplar | 3,0 sn |

- Hepsi geçilebilir, Escape ile kapanır, “hareketi azalt” ayarında oynamaz.
- Görüntüler 1,8 saniyede hazır değilse açılış atlanır.
- Ana sayfadaki kapı, günün hedefi kadar açılır.

## Logo

Üç aday vardır, seçim yapılmadı. Sitede mevcut logo duruyor. Önerim **Taş ve Işık**.
