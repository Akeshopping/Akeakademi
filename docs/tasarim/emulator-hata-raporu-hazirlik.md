# Android emülatör çökmesi — hata raporu hazırlığı (HEAD `c1769035`/`04bb8b0e`, #75)

Bu dosya yalnız emülatör/CI çıktısı içerir; soru metni veya cevap anahtarı YOKTUR. Kök neden: **bilinmiyor**.

## Ortam
- Emülatör 37.3.10 (`$ANDROID_HOME/emulator/source.properties` → `Pkg.Revision`), AVD `system-images;android-34;google_apis;x86_64`, pixel_6, `hw.ramSize=4096`.
- Runner: GitHub `ubuntu-latest`, KVM açık, 2 çekirdek (`-cores 4` istenir), GPU yok.
- Başlatma: `emulator -avd tablet -no-window -gpu swiftshader_indirect -noaudio -no-boot-anim -camera-back none -camera-front none -cores 4 -no-snapshot -verbose`
- İş yükü: Flutter `integration_test` ekran yürüyüşü, 820×1.0 (≈60 ekran, açık/koyu, her biri PNG ekran görüntüsü).
- Cihaz parmak izi (çökme başlığından): `google/sdk_gphone64_x86_64/emu64xa:14/UE1A.230829.050/12077443:user`

## Gözlemler (aynı kod, aynı AVD)
| Kip | Sonuç | Emülatör çıkış kodu | Son ekran |
|---|---|---|---|
| swiftshader_indirect (mevcut) | 6 koşuda KIRMIZI, 1 koşuda GEÇTİ (04bb8b0e, 554 sn, son ekran 71-hesap-sil-onay-koyu) | 139 (SIGSEGV) × 6 | 61-gelisim-acik, 40-sonuc-acik/koyu, 45-deneme-baslangic-koyu/acik |
| swangle_indirect | 6/6 KIRMIZI | 132 (SIGILL), ~80–103 sn | ekran yok |
| guest | 5/5 KIRMIZI | 124 (sürücü zaman aşımı) × 4, 132 × 1 | ekran yok |
| swiftshader_indirect + `-feature -Vulkan` | SONUÇSUZ: açılıştan sonra 78 dk çıktı yok, iş sınırında iptal | yakalanamadı | yok |

Mevcut kipte çökme kesin değildir (aralıklı).

## Çökmeden hemen önceki emülatör çıktısı (SIGSEGV koşusu, 40-sonuc-acik)
```
DEBUG   | ColorBuffer 349, 1093x1493, VK_FORMAT_R8G8B8A8_UNORM, Memory [size: 6537744, type: 0, props: 15 / 1]
ERROR        | Failed to find ColorBuffer: 323
ERROR        | Failed to bind to texture: invalid color buffer.
DEBUG   | ColorBuffer 350, 1093x1493, ...
(ardından emülatör süreci çıkış kodu 139 ile ölür)
```
İpucu (kanıt değil): çökmeden önce geçersiz ColorBuffer bağlama hatası ve çok sayıda büyük (≈1093×1500) tampon tahsisi var. `Failed to find ColorBuffer` yalnız bu koşuda görüldü; diğer SIGSEGV koşularının tam çıktısı CI artefaktında.

## Rapora eklenecekler
Tam `emulator-cikti-*.txt` ve `cokme-*` dosyaları iş artefaktı `ake-emulator-gpu-karsilastirma` / `ake-emulator-vulkan-karsilastirma` içinde (7 gün); süresi dolmadan indirilmeli. Android Studio Issue Tracker "Emulator" bileşenine: sürüm, parmak izi, komut satırı, yukarıdaki tablo ve ilk hata satırı.

## Eksik kanıt
Gerçek Android tablet denemesi yapılmadı (emülatör ≠ gerçek cihaz). Ayrı eksik kanıt olarak açık.
