# Android kapalı test sürümü (Google Play) · yükleme anahtarı ve AAB

Durum: AAB'yi CI üretir ve doğrular. **Yükleme anahtarı olmadan üretilen dosya İMZASIZDIR ve Play'e yüklenemez.** Anahtar, parola ve keystore repoya/sohbete/loga yazılmaz.

## 1) Yükleme anahtarı
`docs/imza-adimlari.md`, "Android" bölümü. Araç: `mobile/tool/android-anahtar.mjs`. Anahtar kaybolursa Play'de yükleme anahtarı sıfırlaması için destek gerekir.

## 2) Play Console'da ilk adım
Henüz yoksa **Uygulama oluştur** (ad: AKE Akademi, dil: Türkçe, tür: Uygulama). Ardından Test → Kapalı test → sürüm oluştur adımında yukarıdaki imzalı AAB'yi yükleyip **Play Uygulama İmzalama**'ya katıl. Uygulamanın paket kimliği ilk yüklemeyle sabitlenir: `com.akeakademi.ake_akademi`. Bu doküman yükleme yapmaz; yüklemeyi sen yaparsın.

## 3) CI'ın her AAB'de doğruladıkları (`mobile/tool/aab_dogrula.sh`)
Paket kimliği · sürüm kodu (= Actions çalıştırma numarası; Play her yüklemede artan kod ister) · `com.android.vending.BILLING` ve `INTERNET` izni · `debuggable` değil · gömülü API adresi bu dalın Preview adresi (eski dal adresi yok) · imza (debug anahtarı kabul edilmez).

## 4) Abonelik ürünleri
Ürün kimlikleri ve sunucu kurulumu: `docs/magaza-odeme-kurulum.md`. Gerçek satın alma yalnız lisans test hesabıyla ve kapalı testte denenir; "Google Play sandbox ödemesi geçti" ancak o testten sonra söylenebilir.
