# r17 · beş revizyon adayı: mevcut ve önerilen sürüm yan yana

> **Bu dosya cevap içerir (✔ işaretleri); kör çözüm için AÇMAYIN.** Kör çözümcü için ayrı dosya: `r17-oneri-kor-inceleme.md` (yalnız önerilen sürümler, cevapsız). Anahtar ve şık gerekçeleri: `r17-oneri-kor-anahtar.md`.

**Durum:** öneridir. Kanonik soru dosyaları (`cikti/r16-*.json`), D1, yayın ve `main` DEĞİŞMEDİ; önerilen sürümler yalnız bu üç dosyada durur. Mevcut sorular topluca yeniden yazılmadı: yalnız envanterde ayrılan 5 aday.

**Dürüst sınırlar:**
- Önerilen sürümler ekip içinde anahtarsız çözüldü: ilk tur 1 Aralık 20:40 (K1 E, K2 C, K3 E, K4 D, K5 A), düzeltilen K1 ve yeni K3 taslağı 21:10 (K1 E, K3 D); tümü anahtarla eşleşti. Çözücüler aynı parçaların eski sürümlerini daha önce görmüştü: bu **bağımsız çözüm değildir, öğretmen onayı değildir, yayın uygunluğu değildir.** K3'ün ilk (kramp) sürümü geri çekildi, kaydı hiçbir güncel sürüm için geçerli değil. K3'ün ikinci taslağı da uygulanmaz: eşleşme, taslağın yeterli bir kontrol olduğunu göstermez.
- Hiçbir soru bu aşamada 'yayına hazır' değildir; K2 ve K5 öğretmen incelemesi için adaydır. Mevcut sürümler için kayıtlı ekip içi kör çözümler, önerilen sürümlerin uygulandığı sorularda o sorular için geçersiz olur.
- Yüzey ölçümü (uzunluk, biçim, sözcük örtüşmesi) otomatiktir; anlam ipucunu ölçmez. Öneriyi yazan ve ölçen aynı modeldir. **Uzunluk eşitliği kalite kanıtı değildir:** bu önerilerde asıl hedef, her sorunun hangi okuma becerisini daha iyi ölçtüğü ve ikinci cevap riskidir.
- 'd' etiketi hiçbirinde değişmedi (hepsi orta/2). Etiket yükseltilmedi; yeni sürümlerin zorluğu için kör çözüm ve öğrenci verisi gerekir.
- Hepsi öğretmen kararıdır: kabul, kısmen kabul ya da reddedilebilir. Öğretmen onayı ya da yayın uygunluğu iddiası yoktur.

## Özet

| Soru | K | Karar | Mevcut beceri | Önerilen beceri | İkinci cevap riski | Doğru şık (mevcut → önerilen) | Ekip içi kör çözüm (öneri) |
|---|---|---|---|---|---|---|---|
| z3-turkce-015 | K4 | **mevcut sürümü koru** | Son cümleyi bulup sözcük eşleştirmek. | Ana düşünceyi, destekleyici bir ayrıntıdan, karşı çıkılan görüşten ve eklenen bir neden iddiasından ayırmak. | Orta | A → D | geçerli |
| z4-turkce-010 | K1 | **uygula (öğretmen onayına bağlı aday)** | İki ifadeyi birleştirip abartı/ters şıkları elemek. | Neyin neye göre karşılaştırıldığını izleyerek veriyi doğru okumak (değişken, grup, yön). | Düşük–orta | E → E | geçerli |
| z2-turkce-017 | K3 | **uygulanmaz; yeni kurgu veya öğretmen kararı bekliyor (mevcut kanonik sürüm kalır)** | Üçüncü bir etkenin iki olguyu birlikte açıkladığını görmek (z2-turkce-010 ve z2-turkce-004 ile aynı beceri). | Sıcaklığı benzer tutan karşılaştırmayı, çıkarımı sınamada yararlı ama sınırlı bir kontrol olarak seçmek; yalnız birlikte değişimi yineleyen karşılaştırmaları elemek. | Orta | B → D | geçerli |
| z3-turkce-010 | K5 | **uygula (öğretmen onayına bağlı aday)** | Yazarın karşıt görüşü eksik bulduğunu seçmek (z2-turkce-003 ile aynı beceri ve kalıp). | Bir yazarın karşı görüşe yanıtını destekleyen kanıt türünü (örnek / veri / uzman / deney / öncülü reddetme) ayırt etmek. | Düşük–orta | E → A | geçerli |
| z3-turkce-016 | K2 | **uygula (öğretmen onayına bağlı aday)** | Parçada eleştirilen anlayışı bulup tarif etmek (z2-turkce-005 ile aynı beceri). | Parçanın düşüncesinden mantıksal sonucu çıkarmak (paragraf tamamlama): parçayla tutarlı ama onu yinelemeyen sonucu, ters ya da konu dışı sonuçlardan ayırmak. | Orta | A → C | geçerli |

## z3-turkce-015 (ana düşünce, d=2)

**Mevcut sürümün sorunu:** Doğrudan tekrar + zayıf çeldirici. Doğru şık parçanın son cümlesinin ('okumanın azalması değil, biçim değiştirmesi') kısa yeniden ifadesi; ana düşünce sözcük eşleştirmesiyle bulunabilir. Çeldiricilerden yalnız biri (okuma süresi kısalıyor) makul: parçanın karşı çıktığı görüş. Ekrandaki yazıların kitaptan yararlı olduğu ve ekrandaki yazıların bırakılması gerektiği şıkları parçada hiç geçmez, cazip değil.

| | Mevcut (r16) | Önerilen |
|---|---|---|
| Parça | Bazıları gençlerin artık okumadığını söyler. Oysa gençler her gün saatlerce okuyor; yalnızca okudukları şey kitap değil, ekrandaki yazılardır. Sorun okumanın azalması değil, okumanın biçim değiştirmesidir. | (aynı) |
| Kök | Yazarın asıl vurgulamak istediği aşağıdakilerden hangisidir? | (aynı) |
| A | Gençlerin okuması azalmamış olup okuma biçimi değişmiştir. ✔ | Gençlerin okuma süresi son yıllarda giderek kısalmaktadır. |
| B | Gençlerin okuma süresi son yıllarda giderek kısalmaktadır. | Okumanın azalması, ekrandaki yazıların artmasından kaynaklanmaktadır. |
| C | Ekrandaki yazıları okumak kitap okumaktan daha yararlıdır. | Gençler her gün saatlerce ekrandaki yazıları okumaktadır. |
| D | Okuma alışkanlığı gençler için eskisi kadar önemli görülmemektedir. | Okuma gençler arasında sürmekte, değişen şey okunan ortamdır. ✔ |
| E | Gençlere okumayı sevdirmek için ekrandaki yazılar bırakılmalıdır. | Okuma alışkanlığı gençler için eskisi kadar önemli görülmemektedir. |
| Doğru şık | A | D |

**Ne değişti:** Doğru şık 'okumanın biçim değiştirmesi' ifadesinden uzaklaştırıldı. Yanlışlardan ikisi (ekrandaki yazılar kitaptan yararlıdır / ekrandaki yazılar bırakılmalıdır) kaldırıldı; yerlerine parçada doğru olan ama ana düşünce olmayan bir ayrıntı ile parçada geçmeyen bir neden iddiası konuldu.

**Hangi beceri:** mevcut sürüm — Son cümleyi bulup sözcük eşleştirmek. Önerilen — Ana düşünceyi, destekleyici bir ayrıntıdan, karşı çıkılan görüşten ve eklenen bir neden iddiasından ayırmak.

**Karar: mevcut sürümü koru.** Yeni doğru şık ('okuma sürmekte, değişen ortamdır') parçanın son cümlesinin ('okumanın azalması değil, biçim değiştirmesi') yeniden ifadesidir; sözcükler değişti, düşünce aynı. Ana düşünce sorusunda asıl kısayol bu: parça ana düşüncesini kendisi söylüyor. Kazanç yalnız çeldiricilerde (ayrıntı ve neden şıkkı; sözcük örtüşmesi en yüksek şık artık doğru şık değil), hedefte değil. Doğru şık hâlâ son cümleyi bulup eşleştirmeyle seçilebiliyor, yani becerisi gerçekten daha iyi ölçülmüyor. Gerçek çözüm parçanın yeniden tasarlanmasıdır (ana düşüncenin tek cümlede yazılmadığı, iki üç cümleden çıkarılması gereken bir parça); bu turda yapılmadı. Öneri, öğretmen isterse kullanabileceği bir ara iyileştirme olarak yedekte kalır.

**Olası ikinci cevap riski (önerilen sürüm): Orta.** 'Gençler her gün saatlerce ekrandaki yazıları okumaktadır' parçada açıkça doğrudur; kökte 'asıl vurgulamak' olduğu için ana düşünce değildir, ama aceleyle okuyan ya da 'ana düşünce = parçada geçen en belirgin bilgi' diye düşünen öğrenci bunu seçebilir. Bu şıkkı korumanın bedeli budur; kör çözümde özellikle bu şık izlenmeli.

**Aile etkisi:** Ana düşünce ailesi (4 soru) aynı kalır; bu soru 'son cümleyi bul'dan 'ana düşünce ↔ ayrıntı ↔ karşı görüş' ayrımına döner.

**Yüzey ölçümü (yalnız yüzey; kalite kanıtı değil):**
- Mevcut: uzunluklar 58/58/58/67/65 · doğru A · doğru/ortalama 0.94 · tek başına en uzun hayır · biçim ipucu: yok · metinle sözcük örtüşmesi (A–E) 0.83/0.33/0.67/0.25/0.57 (en yüksek şık doğru mu: EVET)
- Önerilen: uzunluklar 58/69/57/61/67 · doğru D · doğru/ortalama 0.97 · tek başına en uzun hayır · biçim ipucu: yok · metinle sözcük örtüşmesi (A–E) 0.33/0.67/1/0.43/0.25 (en yüksek şık doğru mu: hayır)

**Kör çözüm durumu:** mevcut sürüm — r15 parti 4 kör çözüm (10 sorunun 10'u) uyuştu, belirgin ikinci cevap yok; çözülen sürüm güncel sürümle birebir aynı (kullanıcının anahtarsız çözümü; öğretmen onayı değildir). Önerilen sürüm — **kör çözüm:** ekip içi kör çözüm (1 Aralık 20:40, K4): cevap D, anahtarla uyuştu; çözülen sürüm bu sürümle birebir aynı. Bağımsız değil (çözücüler aynı parçaların eski sürümlerini görmüştü); öğretmen onayı ya da yayın uygunluğu değildir.

## z4-turkce-010 (veri yorumu, d=2)

**Mevcut sürümün sorunu:** Doğrudan tekrar + çeldiriciler kolay elenir. Doğru şık parçanın iki ifadesinin ('artmaya devam etti', 'daha az arttı') birleşimi. Dört yanlıştan üçü açıkça ters ya da abartı (azalmıştır / ortadan kalkmıştır / artmamıştır); öğrencinin 'daha az arttı' bilgisini ve karşılaştırma grubunu doğru okuması gerekmeden elenir. En cazip yanlış okumalar (neyin neye göre karşılaştırıldığını karıştırmak) yok.

| | Mevcut (r16) | Önerilen |
|---|---|---|
| Parça | Bir kentte ücretsiz toplu ulaşım uygulanan üç ilçede araç sahipliği son iki yılda artmaya devam etti; ancak aynı ilçelerde trafik yoğunluğu, uygulama olmayan ilçelere göre daha az arttı. | (aynı) |
| Kök | Bu parçaya göre aşağıdakilerden hangisi söylenebilir? | (aynı) |
| A | Ücretsiz ulaşım uygulanan üç ilçede araç sahipliği son iki yılda azalmıştır. | Ücretsiz toplu ulaşım uygulanan üç ilçede araç sahipliği son iki yılda azalmıştır. |
| B | Uygulama olmayan ilçelerde araç sahipliği son iki yılda daha az artmıştır. | Ücretsiz toplu ulaşım uygulanan ilçelerde araç sahipliği, uygulama olmayan ilçelere göre daha az artmıştır. |
| C | Ücretsiz ulaşım uygulanan ilçelerde trafik yoğunluğu ortadan kalkmıştır. | Ücretsiz toplu ulaşım uygulanan ilçelerde trafik yoğunluğu, uygulama olmayan ilçelere göre daha çok artmıştır. |
| D | Ücretsiz ulaşım uygulanan ilçelerde trafik yoğunluğu son iki yılda artmamıştır. | Ücretsiz toplu ulaşım uygulanmayan ilçelerde trafik yoğunluğu son iki yılda değişmemiştir. |
| E | Araç sahipliği artmayı sürdürmüş olup yoğunluk diğer ilçelerden az artmıştır. ✔ | Üç ilçede araç sahipliği artarken trafik yoğunluğu, uygulama olmayan ilçelerdekinden daha az artmıştır. ✔ |
| Doğru şık | E | E |

**Ne değişti:** Doğru şık parçadaki sözcüklerden ('devam etti', 'daha az arttı') uzaklaştırıldı. 'Ortadan kalkmıştır' ve 'artmamıştır' çeldiricileri kaldırıldı; yerlerine karşılaştırma karışıklığı kuran üç çeldirici kondu (yanlış değişken, ters grup, karşılaştırma grubunun durumunu yanlış okuma). 'Azalmıştır' tutuldu. Nedensellik iddiası içeren şık eklenmedi (nedensellik ailesi zaten 5 soru).

**Hangi beceri:** mevcut sürüm — İki ifadeyi birleştirip abartı/ters şıkları elemek. Önerilen — Neyin neye göre karşılaştırıldığını izleyerek veriyi doğru okumak (değişken, grup, yön).

**Karar: uygula (öğretmen onayına bağlı aday).** 'Söylenebilir' kökünde doğru şıkkın parçadaki iki bilgiyi birleştirmesi biçimin doğasındadır; sorun doğru şıkta değil, yanlışlardaydı: üçü kolayca elenen ters/abartı şıklardı. Yeni çeldiriciler değişkeni (sahiplik ↔ yoğunluk), grubu (uygulama olan ↔ olmayan) ve karşılaştırma grubunun durumunu karıştırmayı gerektirdiğinden öğrencinin veriyi doğru okuması gerekir. 'Araç sayısı' ↔ 'araç sahipliği' ayrımı giderildi: doğru şık artık parçadaki terimi ('araç sahipliği') kullanır. Doğru şık hâlâ parçadaki iki bilginin birleşimidir ve parçayı yakından yeniden söyler (iki ifade neredeyse sözcük sözcük karşılığıyla yer alır); bunu açıkça kaydediyoruz. Kazanç yalnız çeldiricilerdedir. Düzeltilmiş sürüm 1 Aralık 21:10'da ekip içinde çözüldü (E, anahtarla uyuştu); kayıt bu sürüm için geçerli, bağımsız değil, öğretmen onayı değil. 'd' orta (2) kalır, yükseltilmedi; öğretmen incelemesi adayıdır.

**Olası ikinci cevap riski (önerilen sürüm): Düşük–orta.** Karşılaştırma şıklarının üçü de 'uygulama olan/olmayan ilçe' ve 'artış' sözcüklerini taşıdığı için dikkatsiz okumada karışabilir; parça karşılaştırmayı açık verdiği için doğru şık tek başına karşılanır. Şık 2 (sahiplik karşılaştırması) 'metinde yok' diye elenir; bazı öğrenciler bunu 'olabilir' diye bırakabilir, ama kök 'söylenebilir' dediği için çıkarılamayan şık doğru sayılmaz.

**Aile etkisi:** Veri yorumu ailesinde kalır; nedensellik ailesine (5) eklenmez, çünkü nedensellik şıkkı kondurulmadı.

**Yüzey ölçümü (yalnız yüzey; kalite kanıtı değil):**
- Mevcut: uzunluklar 76/74/72/79/77 · doğru E · doğru/ortalama 1.02 · tek başına en uzun hayır · biçim ipucu: yok · metinle sözcük örtüşmesi (A–E) 0.88/0.88/0.75/1/0.56 (en yüksek şık doğru mu: hayır)
- Önerilen: uzunluklar 82/107/110/90/103 · doğru E · doğru/ortalama 1.06 · tek başına en uzun hayır · biçim ipucu: yok · metinle sözcük örtüşmesi (A–E) 0.89/0.91/0.91/0.89/0.82 (en yüksek şık doğru mu: hayır)

**Kör çözüm durumu:** mevcut sürüm — r16 parti 5 kör çözüm (10 sorunun 10'u) uyuştu, belirgin ikinci cevap yok; çözülen sürüm güncel sürümle birebir aynı (kullanıcının anahtarsız çözümü; öğretmen onayı değildir). Önerilen sürüm — **kör çözüm:** ekip içi kör çözüm (1 Aralık 21:10, K1): cevap E, anahtarla uyuştu; çözülen sürüm bu sürümle birebir aynı. Bağımsız değil (çözücüler aynı parçaların eski sürümlerini görmüştü); öğretmen onayı ya da yayın uygunluğu değildir.

## z2-turkce-017 (nedensellik, d=2)

**Mevcut sürümün sorunu:** İçerik tekrarı. 'En çok zayıflatan' kökü ve 'üçüncü bir etken iki olguyu birlikte açıklar' kurgusu z2-turkce-010 ile aynı beceri; z2-turkce-004 de aynı üçüncü-etken becerisini 'güvenilmezliğin nedeni' köküyle ölçüyor. Üç soru aynı beceriyi ölçüyor.

| | Mevcut (r16) | Önerilen |
|---|---|---|
| Parça | Bir kentte dondurma satışlarıyla denizde boğulma olayları yaz aylarında birlikte artıyor. Bazı kişiler bu birlikteliğe bakarak dondurma tüketiminin boğulmaları artırdığı sonucuna varıyor. | (aynı) |
| Kök | Bu çıkarımı en çok zayıflatan ifade aşağıdakilerden hangisidir? | Bu çıkarımın doğru olup olmadığını sınamak için aşağıdakilerden hangisi yapılmalıdır? |
| A | Dondurma satışlarının yaz aylarında kentin her bölgesinde aynı oranda artması | Dondurma satışlarının en düşük olduğu kış aylarında boğulma sayılarının ne olduğuna bakmak |
| B | Sıcak havanın hem dondurma tüketimini hem de denize girme sıklığını artırması ✔ | Boğulma olaylarının yaşandığı yerlerdeki dondurma satış noktalarını haritada işaretlemek |
| C | Boğulma olaylarının çoğunun dondurma satış noktalarına yakın yerlerde yaşanması | Yaz aylarında dondurma satan işletmelerin sayısının yıllara göre değişimini karşılaştırmak |
| D | Dondurma fiyatlarının yaz aylarında önceki yıllara göre değişmemiş olması | Sıcaklığı benzer günleri dondurma satışına göre ayırıp boğulma sayılarını karşılaştırmak ✔ |
| E | Boğulanların büyük bölümünün o gün dondurma yemiş olduğunun saptanması | Boğulanların yaş ve cinsiyet dağılımını dondurma satışlarının dağılımıyla karşılaştırmak |
| Doğru şık | B | D |

**Ne değişti:** Önceki öneri (kök 'güçlendiren', doğru şık dondurma-kramp bilgisi) GERİ ÇEKİLDİ: kramp bilgisi boğulma verisi değildir ve tıbbi bir varsayım gerektirir; üstelik anahtar dayandığı dondurma-kramp fikrini yanlış inanış diye tanımlıyordu. Yeni taslak aynı parçayla tıbbi bir varsayım gerektirmeyen bir beceri ölçer: çıkarımı sınamak için hangi karşılaştırmanın yapılacağı (sıcaklığı benzer tutma; sınırlı bir kontrol).

**Hangi beceri:** mevcut sürüm — Üçüncü bir etkenin iki olguyu birlikte açıkladığını görmek (z2-turkce-010 ve z2-turkce-004 ile aynı beceri). Önerilen — Sıcaklığı benzer tutan karşılaştırmayı, çıkarımı sınamada yararlı ama sınırlı bir kontrol olarak seçmek; yalnız birlikte değişimi yineleyen karşılaştırmaları elemek.

**Karar: uygulanmaz; yeni kurgu veya öğretmen kararı bekliyor (mevcut kanonik sürüm kalır).** İlk öneri (kramp) geri çekildi: kramp verisi boğulma verisi değil, tıbbi varsayım gerektiriyor ve anahtar bu fikri yanlış inanış diye tanımlıyordu; C için 'yeni bilgi eklemez' gerekçesi de fazla güçlüydü. İkinci taslak (sıcaklığı benzer günleri karşılaştırmak) 1 Aralık 21:10'da ekip içinde çözüldü (D, anahtarla uyuştu) ama UYGULANMAZ: sıcaklığı benzer tutmak yararlı bir kontroldür, yeterli değildir. Günlük toplam dondurma satışı ve boğulma sayısı bireysel tüketimi ve riski ölçmez; denize giren kişi sayısı gibi etkenler açık kalır. Anahtardaki 'ortak neden dışarıda bırakılır' iddiası kaldırıldı. Aynı dondurma–boğulma örneğini küçük şık değişiklikleriyle düzeltmeye devam edilmez: sorun şık düzeyinde değil, örneğin kendisinde (kişi düzeyinde tüketim–risk verisi yok). Mevcut kanonik sürüm ('en çok zayıflatan', kör çözümlü) kalır; bu ID yeni bir kurgu (farklı örnek ya da farklı beceri) veya öğretmen kararı bekliyor.

**Olası ikinci cevap riski (önerilen sürüm): Orta.** Bu taslak UYGULANMAZ (bkz. karar): günlük toplam satış ve boğulma sayısı bireysel tüketimi ve riski ölçmez, denize giren kişi sayısı gibi etkenler açık kalır; 'sınamak için yapılmalıdır' kökü bu yetersizliği gizler. Parça sıcaklıktan hiç söz etmez; çözücünün 'yaz = sıcak' çıkarımını kendisinin yapması gerekir. İlk şık (kış ayları) bazı öğrencilere doğal bir sınama gibi görünebilir (hem mevsimi hem satışı değiştirir); bunu elemek için sıcaklığın karışık durduğunu görmek gerekir. Soru yine nedensellik ailesindedir (5 soru): beceri 'zayıflatanı bul'dan 'sınama düzeni kur'a değişir, aileden çıkmaz. Parçada 'sıcak' sözcüğü yoktur; öğretmen isterse parçaya 'yaz aylarında' yerine 'sıcak yaz aylarında' ekleyerek bu yükü azaltabilir (parça değişirse eski kör çözümler geçersiz olur).

**Aile etkisi:** Mevcut kanonik sürüm kalır; nedensellik ailesi 5 soru olarak sürer ve z2-turkce-010 / z2-turkce-004 ile aynı 'üçüncü etken' becerisini ölçmeye devam eder. Bu ID yeni kurgu veya öğretmen kararı bekliyor (ör. farklı örnek ya da farklı beceri; aileyi küçültme kararı öğretmenindir).

**Yüzey ölçümü (yalnız yüzey; kalite kanıtı değil):**
- Mevcut: uzunluklar 77/77/79/73/70 · doğru B · doğru/ortalama 1.03 · tek başına en uzun hayır · biçim ipucu: yok · metinle sözcük örtüşmesi (A–E) 0.38/0.5/0.44/0.25/0.29 (en yüksek şık doğru mu: EVET)
- Önerilen: uzunluklar 90/88/90/88/88 · doğru D · doğru/ortalama 0.99 · tek başına en uzun hayır · biçim ipucu: yok · metinle sözcük örtüşmesi (A–E) 0.5/0.44/0.22/0.3/0.5 (en yüksek şık doğru mu: hayır)

**Kör çözüm durumu:** mevcut sürüm — r17 envanteri sonrası ekip içi kör çözüm (kullanıcı, 1 Aralık 19:00): cevap B, anahtarla uyuştu; çözülen sürüm güncel sürümle birebir aynı (sürüm özeti e9081e3c55c6eb56). Ekip içi kayıttır: öğretmen onayı ya da yayın uygunluğu değildir; soru değişirse bu kayıt geçersiz olur. Önceki sürümden sonra değişen: şık D. Önerilen sürüm — **kör çözüm:** ekip içi kör çözüm (1 Aralık 21:10, K3): cevap D, anahtarla uyuştu; çözülen sürüm bu sürümle birebir aynı. Bağımsız değil (çözücüler aynı parçaların eski sürümlerini görmüştü); öğretmen onayı ya da yayın uygunluğu değildir.

## z3-turkce-010 (yazarın tutumu, d=2)

**Mevcut sürümün sorunu:** İçerik tekrarı. z2-turkce-003 ile aynı beceri: yazar karşıt görüşü 'yetersiz/eksik' bulur; çeldiriciler aynı kalıpta (reddediyor / katılıyor / zararlı buluyor). Doğru şıkların biçimi artık neredeyse aynı ('iddialarını yetersiz buluyor' / 'görüşlerini eksik buluyor').

| | Mevcut (r16) | Önerilen |
|---|---|---|
| Parça | Yapay zekâ çevirilerinin hızla yaygınlaşmasına bakıp çevirmenlik mesleğinin biteceğini söyleyenler, geçmişte daktilonun yazarlığı, hesap makinesinin de matematikçiliği bitirmediğini göz ardı ediyor. | (aynı) |
| Kök | Yazarın, çevirmenlik mesleğinin biteceğini söyleyenlere karşı tutumu aşağıdakilerden hangisidir? | Yazar, çevirmenlik mesleğinin biteceğini söyleyenlere karşı hangi yola başvurmaktadır? |
| A | Yapay zekâ çevirilerinin kalitesinin insan çevirisine eşdeğer olduğunu savunuyor. | Geçmişteki benzer gelişmelerin sonuçlarını örnek göstererek karşılık veriyor. ✔ |
| B | Mesleğin biteceği görüşünü çevirmen sayısındaki artışa dayanarak çürütüyor. | Çevirmen sayısındaki artışı gösteren verilere dayanarak karşılık veriyor. |
| C | Çevirmenlik mesleğinin yakın gelecekte biteceği görüşüne katılıyor. | Alanında söz sahibi kişilerin görüşlerini aktararak karşılık veriyor. |
| D | Daktilo ve hesap makinesinin yazarlığı ve matematikçiliği bitirdiğini ileri sürüyor. | İnsan ve yapay zekâ çevirilerini karşılaştıran bir deneye dayanarak karşılık veriyor. |
| E | Geçmişteki benzer örnekleri göz ardı ettikleri için görüşlerini eksik buluyor. ✔ | Yapay zekâ çevirilerinin yaygınlaşmadığını göstermeye çalışarak karşılık veriyor. |
| Doğru şık | E | A |

**Ne değişti:** Parça aynı; kök tutumdan yönteme çevrildi ('karşı tutumu' yerine 'hangi yola başvurmaktadır'). Eski sürümdeki tutum şıkları ('çürütüyor', 'katılıyor', 'eşdeğer savunuyor') yerine dört yöntem şıkkı kondu: örnek, veri, uzman görüşü, deney ve öncülü reddetme. Doğru şık artık z2-turkce-003'teki gibi 'eksik/yetersiz buluyor' değil, argüman yöntemini adlandırır.

**Hangi beceri:** mevcut sürüm — Yazarın karşıt görüşü eksik bulduğunu seçmek (z2-turkce-003 ile aynı beceri ve kalıp). Önerilen — Bir yazarın karşı görüşe yanıtını destekleyen kanıt türünü (örnek / veri / uzman / deney / öncülü reddetme) ayırt etmek.

**Karar: uygula (öğretmen onayına bağlı aday).** Tutum ailesindeki z2-turkce-003 kalıbından ayrılıp argüman yöntemini ölçer; doğru şık parçadaki iki örneği ('daktilo', 'hesap makinesi') genelleyerek adlandırır (parçayı yinelemez), çeldiriciler parçada olmayan kanıt türleridir. Kör çözümde A seçildi, ikinci cevap raporlanmadı (ekip içi, bağımsız değil).

**Olası ikinci cevap riski (önerilen sürüm): Düşük–orta.** Kök 'yola' diye sorduğu için çeldiriciler parçada bulunmayan yöntem adlarıdır; parçada dayanağı olan tek yöntem örnek göstermedir. Risk: son şık (öncülü reddetme) 'geçmişte benzer örnekler göz ardı ediliyor' ifadesiyle karıştırılabilir, ama parça yaygınlaşmayı reddetmez. Doğru şık parçadaki iki örneği ('daktilo', 'hesap makinesi') adıyla anmaz, 'benzer gelişmeler' diye genellediği için hafif bir soyutlama gerektirir; parçadaki iki örnek bu genellemenin kapsamına girer, metni aşmaz.

**Aile etkisi:** Yazarın tutumu ailesi 4 → 3 olur (z2-turkce-003 ile aynı kalıptan ayrılır); 'argüman yöntemi' becerisi bu aileye yeni bir ayrıntı katar.

**Yüzey ölçümü (yalnız yüzey; kalite kanıtı değil):**
- Mevcut: uzunluklar 81/75/67/84/78 · doğru E · doğru/ortalama 1.02 · tek başına en uzun hayır · biçim ipucu: yok · metinle sözcük örtüşmesi (A–E) 0.29/0.38/0.43/0.75/0.22 (en yüksek şık doğru mu: hayır)
- Önerilen: uzunluklar 77/73/69/85/81 · doğru A · doğru/ortalama 1 · tek başına en uzun hayır · biçim ipucu: yok · metinle sözcük örtüşmesi (A–E) 0.25/0.25/0.14/0.43/0.57 (en yüksek şık doğru mu: hayır)

**Kör çözüm durumu:** mevcut sürüm — r17 envanteri sonrası ekip içi kör çözüm (kullanıcı, 1 Aralık 19:00): cevap E, anahtarla uyuştu; çözülen sürüm güncel sürümle birebir aynı (sürüm özeti 21cdcb277326a87f). Ekip içi kayıttır: öğretmen onayı ya da yayın uygunluğu değildir; soru değişirse bu kayıt geçersiz olur. Önceki sürümden sonra değişen: şık E. Önerilen sürüm — **kör çözüm:** ekip içi kör çözüm (1 Aralık 20:40, K5): cevap A, anahtarla uyuştu; çözülen sürüm bu sürümle birebir aynı. Bağımsız değil (çözücüler aynı parçaların eski sürümlerini görmüştü); öğretmen onayı ya da yayın uygunluğu değildir.

## z3-turkce-016 (yazarın tutumu, d=2)

**Mevcut sürümün sorunu:** İçerik tekrarı. z2-turkce-005 ile aynı beceri: parçanın 'Oysa/…' cümlesinde adı geçen eleştirilen görüşü seçmek; doğru şık parçadaki ifadenin yeniden ifadesi. z4-turkce-009 ('eleştirilen yazar tutumu') benzetme çözmeyi de gerektirdiği için ayrı sayılabilir.

| | Mevcut (r16) | Önerilen |
|---|---|---|
| Parça | Bir şehrin tarihî dokusu yalnızca binalardan oluşmaz; o binaların çevresinde yaşayan zanaatkârlar, bayramlarda kurulan pazarlar ve kuşaktan kuşağa aktarılan dükkân adları da bu dokunun parçasıdır. Binaları onarıp insanları ve alışkanlıkları dışarı atan bir koruma anlayışı, kabuğu koruyup canlıyı yitirir. | (aynı) |
| Kök | Bu parçada eleştirilen koruma anlayışı aşağıdakilerden hangisidir? | Bu parçanın sonuna aşağıdakilerden hangisi getirilebilir? |
| A | Yapıları onarırken çevresindeki yaşamı gözetmeyen ✔ | Bu yüzden tarihî yapıların yerine çağdaş binalar yapılması daha yararlı olur. |
| B | Eski yapıları bakımsız bırakıp çürümeye terk eden | Bu nedenle onarım çalışmalarının daha hızlı yürütülmesi gerekir. |
| C | Eski yapıları yıkıp yerine yenilerini yapan | Bu nedenle koruma çalışmaları yapının yanında yaşamı da gözetmelidir. ✔ |
| D | Zanaatkârları ve pazarları da koruma kapsamına alan | Bu nedenle tarihî dokunun korunmasını yalnızca uzmanlara bırakmak doğru olur. |
| E | Eski yapıların çevresinde yeni konut alanları açan | Bu nedenle bayram pazarlarının tarihî alanın dışına taşınması dokuyu daha iyi korur. |
| Doğru şık | A | C |

**Ne değişti:** Parça aynı; kök 'eleştirilen koruma anlayışı'ndan 'sona getirilebilecek cümle'ye çevrildi. Eski şıklar ('onarırken yaşamı gözetmeyen' vb.) tamamen değişti. Paragraf tamamlama ailesinde şimdilik yalnız z2-turkce-011 var.

**Hangi beceri:** mevcut sürüm — Parçada eleştirilen anlayışı bulup tarif etmek (z2-turkce-005 ile aynı beceri). Önerilen — Parçanın düşüncesinden mantıksal sonucu çıkarmak (paragraf tamamlama): parçayla tutarlı ama onu yinelemeyen sonucu, ters ya da konu dışı sonuçlardan ayırmak.

**Karar: uygula (öğretmen onayına bağlı aday).** Eleştirilen anlayışı bulmaktan (z2-turkce-005 ile aynı) paragraf tamamlamaya geçer; ailede yalnız z2-turkce-011 var. Doğru şık parçanın düşüncesinin sonucudur ('yaşamı da gözetmelidir'), yeni bilgi eklemez ama sözcükleri parçadan ayrıdır. Kör çözümde C seçildi (ekip içi, bağımsız değil). 'Onarım hızlansın' ve 'uzmanlara bırakılsın' şıkları ikinci cevap açısından izlenmeli.

**Olası ikinci cevap riski (önerilen sürüm): Orta.** Paragraf tamamlama kökünde ikinci cevap riski şıklara bağlıdır. 'Onarım hızlanmalı' (2. şık) ve 'uzmanlara bırakılmalı' (4. şık) parçaya doğrudan ters düşmez, yalnızca parçanın söylemediği şeyleri söyler; dikkatsiz öğrenci 'koruma' kavramına bakıp seçebilir. Doğru şık 'yaşam' sözcüğünü kullanır; parçadaki 'insanlar ve alışkanlıklar' ile 'canlı' benzetmesinin ortak adıdır, yani yeni bir yeniden ifadedir ama düşünceyi aynen sürdürür. Beğenilmezse öğretmen daha ileri bir sonuç cümlesi (ör. koruma ölçütünün değişmesi) isteyebilir.

**Aile etkisi:** Yazarın tutumu ailesi 3 → 2 olur; paragraf tamamlama ailesi 1 → 2 olur (z2-turkce-011 ile).

**Yüzey ölçümü (yalnız yüzey; kalite kanıtı değil):**
- Mevcut: uzunluklar 49/49/43/51/50 · doğru A · doğru/ortalama 1.02 · tek başına en uzun hayır · biçim ipucu: yok · metinle sözcük örtüşmesi (A–E) 0.4/0/0/0.5/0.14 (en yüksek şık doğru mu: hayır)
- Önerilen: uzunluklar 77/64/69/77/84 · doğru C · doğru/ortalama 0.91 · tek başına en uzun hayır · biçim ipucu: yok · metinle sözcük örtüşmesi (A–E) 0.22/0.14/0.14/0.33/0.3 (en yüksek şık doğru mu: hayır)

**Kör çözüm durumu:** mevcut sürüm — r15 parti 4 kör çözüm (10 sorunun 10'u) uyuştu, belirgin ikinci cevap yok; çözülen sürüm güncel sürümle birebir aynı (kullanıcının anahtarsız çözümü; öğretmen onayı değildir). Önerilen sürüm — **kör çözüm:** ekip içi kör çözüm (1 Aralık 20:40, K2): cevap C, anahtarla uyuştu; çözülen sürüm bu sürümle birebir aynı. Bağımsız değil (çözücüler aynı parçaların eski sürümlerini görmüştü); öğretmen onayı ya da yayın uygunluğu değildir.

## Geri çekilen K3 önerisi (z2-turkce-017; kanonik değildir)

Kök: Bu çıkarımı en çok güçlendiren bilgi aşağıdakilerden hangisidir?

A) Dondurma satışlarının yaz aylarında kentin her bölgesinde aynı oranda artmış olması
B) Sıcak havanın hem dondurma tüketimini hem de denize girme sıklığını artırmış olması
C) Dondurma satışlarının en çok arttığı ayların, boğulmaların en çok arttığı aylarla aynı olması
D) Dondurma fiyatlarının yaz aylarında önceki yıllara göre aynı düzeyde kalmış olması
E) Denize girmeden önce dondurma yiyenlerde kramp görülme oranının yemeyenlerden yüksek çıkması ✔

Ekip içi kör çözüm: E (anahtarla uyuştu), ama bu sürüm geri çekildi; kayıt hiçbir güncel sürüm için geçerli değil. Geri çekme gerekçeleri:

- Doğru şık tıbbi bir varsayım gerektiriyordu: dondurma-kramp ilişkisi. Anahtarın kendisi bu fikri yanlış inanış diye tanımlıyordu; yanlış bir inanışı 'güçlendiren bilgi' diye doğru şık yapmak, öğrenciye bu inanışı doğru bilgi gibi sunar.
- Kramp verisi boğulma verisi değildir: kramp geçirmek ile boğulmak arasında ayrı bir köprü (kramp → boğulma) gerekir; bu köprü parçada ve şıklarda yoktu. Yani doğru şık bile çıkarımı doğrudan güçlendirmiyordu.
- C şıkkı için 'yeni bir bilgi eklemez' gerekçesi fazla güçlüydü: en yüksek aylar çakışıyorsa bu, parçadaki 'birlikte artıyor' bilgisinden daha ince bir zamansal uyumdur ve çıkarımı zayıf da olsa destekler. Doğrusu: C çıkarımı güçlendirir ama yalnız ilişkinin gücünü artırır, nedenselliği ve ortak nedeni ayırmaz. Güçlendirme kökünde C makul bir ikinci cevap olurdu; ikinci cevap riski 'Orta' değil 'Yüksek' sayılmalıydı.

## Ortak not
İki öneri (z2-turkce-017, z3-turkce-016) doğru şıkta yine parçadaki fikri taşır; bu, 'sonuç' ve 'güçlendirme' kökünün doğası gereği. Şıkları ne kadar uzaklaştırırsak ikinci cevap riski o kadar artar; bu denge öğretmenin kararıdır.
