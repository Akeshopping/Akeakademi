# Şık karıştırmayı koruyan kalıcı çözüm · plan

Durum (24 Aralık 2026): Aşama 1 ve Aşama 3 **kodlandı**, taslak PR'da onay bekliyor. Aşama 2 (çözümdeki harfi ekrana göre yazma) yapılmadı: her soru için insan onayı gerekir. Bu yüzden çözümü harf anan sorular hâlâ karışmaz.

## Uygulanan
- Kural tek dosyada: `lib/sik-sira.js`. `index.html` ve `mobile/lib/veri/sik_sira.dart` aynı kuralı taşır; ortak örnek tablo (`tests/ortak/sik-sira-ornekler.json`) üçünü de sınar.
- Kural plandakinden daha sıkı: çözümde tek başına duran **herhangi bir** A-E harfi yeter, soru karışmaz. Yayın adayındaki 728 sorudan 524'ü sırası değişebilir türde; 503'ü karışır, 21'i özgün kalır.
- Kararı sunucu verir ve yalnız `ks: 1` işareti gönderir. İşaret yoksa (eski sunucu, eski uygulama, belirsiz soru) sıra özgündür.
- Karışan 524 soruda doğru cevabın yeri: A %21, B %20, C %20, D %20, E %19 (öncesi A %36'ya varıyordu, main'deki 643 soruda).
- Deneme incelemesi artık öğrencinin sınavda gördüğü sırayı ve harfi gösterir.
- Cevap her yerde özgün şık numarasıyla gider; puanlama ve cevap anahtarı koruması değişmedi.

## Sorun
Çözüm metinleri şıkkı harfle anlatıyor ("B'de …"). Alıştırmada şıklar karışınca ekrandaki B başka bir şık olabiliyor. #95 bunu alıştırmada karıştırmayı kapatarak düzeltiyor: çözüm artık hep doğru şıkkı gösterir. Bedeli şu: doğru cevapların şıklara dağılımı alıştırmada özgün hâliyle görünür.

## Ölçüm (main f390054b, sayfadaki 1.327 gömülü soru; 23 Aralık 2026)
| | Soru |
| --- | --- |
| Karıştırılabilen (sayı ve "I, II" şıklılar dışında) | 643 |
| Çözümünde şık harfi geçme ihtimali olan (geniş desen) | 29 |
| Bunlardan elle okununca gerçekten şıkkı anlatan | 27 |
| Harf olup şık olmayan ("B'nin işareti" manyetik alan, "tümel olumsuz (E)") | 2 |

Karıştırılabilen 643 soruda doğru cevabın yeri:

| | A | B | C | D | E |
| --- | --- | --- | --- | --- | --- |
| Özgün sıra (#95 sonrası alıştırma) | %36 | %23 | %16 | %11 | %14 |
| Aşama 1 sonrası beklenen | %21 | %20 | %20 | %19 | %20 |

428 soru üreticisinin 20'şer örneğinde (8.558 soru) harf geçen 4 üretici çıktı; dördü de şıkkı değil başka bir şeyi anlatıyor (konuşmacı A, karbon C, B. F. Skinner, A–O önermeleri).

Sunucudaki soru havuzu bu ölçüme **dahil değil**: canlı veritabanına bağlanılmadı.

## Neden harfleri otomatik değiştirmiyoruz
Desen tek başına güvenli değil: 29 eşleşmenin 2'si şık değil. "B'nin işareti"ni "D'nin işareti" yapmak doğru bir çözümü bozar. Çözüm metnini değiştirmek ayrıca sorunun yeniden incelenmesini gerektirir. Bu yüzden metne dokunulmaz.

## Çözüm

### Aşama 1 · Yalnız güvenli soruları karıştır
- Çözümünde şık harfi geçme **ihtimali bile** olan soru özgün sırada kalır (bugün 29 soru). Kalan 614 soru yeniden karışır.
- Yanlış alarmın zararı yok: o soru yalnız karışmaz.
- Yeni eklenen her soru aynı denetimden kendiliğinden geçer; liste tutulmaz.

### Aşama 2 · Harfi ekrana göre yaz
- Çözüm metni değişmez. Yanına bir **atıf kaydı** eklenir: metnin hangi yerindeki harf, hangi özgün şıkkı anlatıyor. Kayıt metnin özetine (SHA-256) bağlıdır; metin değişirse kayıt geçersiz olur ve soru özgün sıraya döner.
- Ekran, harfi o anki sıraya çevirir. Türkçe ek de uyar: beş harften yalnız A kalın ünlülüdür (A'da, A'nın, A'yı, A'dır; öbürleri -de, -nin, -yi, -dir).
- Atıf kaydını kod önerir, bir insan okuyup onaylar. Onaysız kayıt kullanılmaz. Bu onay soru onayının yerine geçmez.

### Aşama 3 · Web, iOS ve Android'de aynı sıra
- Sıra rastgele değil, oturum ve soru kimliğinden hesaplanır: aynı oturum her cihazda aynı sırada açılır, yarım kalan test sırayı kaybetmez.
- Kural tek yerde tanımlanır; web ve Flutter aynı örnek tabloyla sınanır.
- Sunucuya bugünkü gibi **özgün şık numarası** gider. Puanlama ve cevap anahtarı koruması değişmez. Hesaba doğru cevap girmez; istemci sıradan cevabı çıkaramaz.
- Eski uygulama sürümü özgün sırayı göstermeye devam eder, bozulmaz.

## Harfin yazıldığı ve birlikte değişmesi gereken yerler
Soru ekranı, "Doğru cevap X", cevap kâğıdı, çözüm metni, sesli okuma, AI öğretmene giden soru metni, deneme incelemesi, günün sorusu, canlı deneme sonucu, yanlış defteri ve soru bildirimi. Bugün deneme incelemesi özgün harfleri gösterir: öğrencinin sınavda B diye gördüğü şık incelemede D olabilir. Aşama 3'te sıra sonuçla birlikte saklanarak aynı harf gösterilir.

## Test
1. Karışan her soruda çözümde şık harfi yok ya da onaylı atıf kaydı var (bütün banka, her PR'da).
2. Bir sorunun 120 sırasında da çözümdeki harf ile şık metni eşleşir (atıf kaydı olan her soru).
3. Doğru cevabın yeri: her şık %17 ile %23 arasında (10.000 oturumluk benzetim).
4. Puanlama, yarım kalan oturum, benzer soru ve inceleme: #95'teki 31 kontrol aynen geçer.
5. Web ve Flutter aynı girdide aynı sırayı üretir.
6. Cevap anahtarı sızıntı testleri değişmeden geçer.

## Geri alma
Her aşama tek başına geri alınır: karıştırma kapatılınca sorular özgün sıraya döner, veri değişmez.

## Sıra ve karar
#95 → Aşama 1 → Aşama 2 → Aşama 3. Aşama 1 küçük bir web değişikliğidir. Aşama 2'de 27 sorunun atıf kaydını bir insanın okuması gerekir. Aşama 3 uygulamayı da değiştirdiği için gerçek cihaz testlerinden sonra yapılmalıdır.

**Onay bekleyen karar:** #95 yayınlanınca Aşama 1 için ayrı PR açılsın mı?
