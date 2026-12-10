# ake-mat-200 göç kaynak listesi + etiket karantinası (taslak PR)

- `BEKLENEN` artık `ake-mat-200: 200` içerir; göç planı bu kaynak için "beklenmeyen kaynak" sapması vermez.
- `fabrika/karantina.json`: etiketi (`s`/`t`) eğitmen onayı bekleyen **20** soru (`AKE-MAT-200-YKS-001…020`). Bunlar göçle **içe aktarılmaz** (yeni `banka` satırı oluşmaz, V2'ye girmez). Kaynak dosyası (`sorular/ake-mat-200.json`) DEĞİŞMEDİ; etiket önerisi uygulanmadı (`docs/mat-200-etiket-oneri-inceleme.md`).
- Sayı denetimi ham sayıyı kullanır: kalan 180 + karantina 20 = 200. Biri eksilirse `sayi_uyusmuyor` sapması çıkar.
- **Eğitmen kararı gelince:** (1) kararı `sorular/ake-mat-200.json`'a ayrı PR ile işle, (2) `fabrika/karantina.json`'dan ilgili kimlikleri çıkar, (3) göçü yeniden kuru çalıştır. Bu PR hiçbir etiketi onaylanmış saymaz.
- Production'a hiçbir şey yazmaz; bu değişiklik birleşse bile göç ancak ayrı onayla çalıştırılır.
