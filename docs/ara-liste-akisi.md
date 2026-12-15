# `ara-liste` uçtan uca akış (TASLAK; UYGULANMADI)

Durum 2026-12-15. Uygulanmadı, yalnız tasarım. Bağlı PR'lar: #80 (web-calisma hak düzeltmesi), #81 (katı Türkçe arama).

## Neden yalnız `{id, ders, konu, zorluk}` yetmez
Bir satıra dokununca iki şey gerekir: (1) metni göstermek, (2) testi güvenle başlatmak. Metadata ikisini de vermez. Webde yerel metni olan kimlik için (1) çözülüdür; sunucuda olup webde olmayan kimlik bugün YOK (sunucu ⊂ web, Preview'da 1331 ⊂ 1511), ama V2 veri göçüyle gelebilir. Bu yüzden akış iki yoldan oluşur.

## Dört küme, dört etiket (hiçbiri sessizce gizlenmez)
| Küme | Bugün (Preview) | Satır etiketi | Test nasıl başlar |
|---|---|---|---|
| A. Webde de sunucuda da | 1331 | "Hesap bankasında" | `web-calisma` (kayıt + hak, #80) |
| B. Yalnız webde (180 `AKE-MAT-200-TYT-*`) | 180 | "Yalnız bu cihazda" | KARAR VERİLDİ (A, ürün sahibi): hak `web-calisma` içinde aynı çalışma kimliğiyle atomik ayrılır, run açılır, cevap sunucuya yazılmaz (PR #83, taslak; sözleşme `docs/web-calisma-yerel-hak.md`). `ara-liste` bu yolun doğrulanmasından sonra ayrıca onaylanırsa uygulanır; webdeki mevcut erişim kaldırılmaz |
| C. Yalnız sunucuda | 0 | "Hesap bankasında (bu cihazda yok)" | sunucu oturumu, aşağıda |
| D. Karantina (web 20) | 20 | gösterilmez; sayaçta "karantinada N" | başlatılamaz |

Sayaç satırı: `Bu cihazda N · Hesap bankasında M · ortak K`. "Aynı sayı" iddiası yok. B kümesi için karar bekliyor: yalnız-web sorular hesap hakkıyla ve analiz kaydıyla çözülemez; ya sunucu bankasına alınır (eğitmen/veri kararı) ya "kayıt dışı alıştırma" olarak kalır. Her iki durumda satır görünür ve etiketlidir.

## Satıra dokununca
1. A (yerel metin var): bugünkü yol. Web yerel metni açar; test `web-calisma` ile başlar; sunucu `izinliIdler` ile uyuşmayan kimlik varsa kullanıcıya sayı söylenir (#80).
2. B: yol henüz belli değil (#80 PR açıklamasındaki A/B/C seçenekleri). Karar verilene kadar webdeki mevcut erişim (main davranışı) KALDIRILMAZ; satır görünür ve etiketlidir.
3. C (yerel metin yok): güvenli yol mevcut sunucu oturumudur (cevap anahtarı ve çözüm ASLA gelmez; cevap `/cevap` ile doğrulanır). Eksik olan: `POST /api/soru/oturum`a **kimlik listesiyle başlatma** (`kimlikler`, en çok 50). Kurallar: her kimlik `UYGUN` olmalı (hak ayrılmadan önce denetlenir, #80 ile aynı ilke), hak = uygun kimlik sayısı, kota ve atomiklik mevcut oturum yoluyla aynı, bildirilen sorular elenir. Onay ekranı: "N soru, N hak ayrılacak".
4. Metadata satırı kendi başına metin göstermez; ücretsiz hesapta metin yalnız oturum açıldıktan sonra gelir (içerik sızmaz).

## `ara-liste` kuralları
Giriş şart; V2 kapalıysa 404 → web yalnız yerel liste (Production'da erişim daralmaz). Sayfa boyutu ≤ 50 + imleç; hız sınırı `ara-ozet` ile aynı sepet; hak AYIRMAZ; karantina sunucuda UYGUN dışı olduğu için zaten dönmez; katı Türkçe kural ana sonuç, geniş eşleşme ayrı parametre (`genis: true`) ve ayrı sayfa. Yanıt yalnız `{id, ders, konu, zorluk}`; sızıntı testi `sizintiBul` ile.

## Açık işler (uygulama için gerekli)
- `oturum`a `kimlikler` seçeneği + test (uygunsuz kimlikte hak yok, eşzamanlı, 3/5/10).
- Web: üç etiketli liste, B kümesi için "kayıt dışı" akışı, sayaç metni.
- Mobil (Flutter): `ara-liste` istemcisi ve satır → `kimlikler` ile oturum; widget ve emülatör testleri. Gerçek cihaz yok.
- Ürün kararı: B kümesinin (180) akıbeti.
