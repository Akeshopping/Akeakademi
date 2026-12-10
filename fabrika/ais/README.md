# AI Studio soru partileri · hazırlık (ake-ais-01)

Kaynak: Google AI Studio sohbet dışa aktarımı iki dosya (gerçek sayım): **dosya 1** 260 soru (13 parti: TYT/AYT sayısal + YDT İngilizce, hepsinde cevap anahtarı), **dosya 2** 200 soru (10 parti: Türkçe ve Türk Dili ve Edebiyatı) + eski biçimli 3 deneme (Türkçe 16 çoktan seçmeli + 4 açık uçlu, Edebiyat 20, Matematik 19 ve yarım kesilmiş, cevap anahtarı yok). Adaylar: 460; eski denemeler (etiketsiz/eksik) ayrıca inceleme listesinde.

## Kabul ölçütü (bu PR'da)
`sorular/ake-ais-01.json` (web statik yolu = D1/V2 göç kaynağı) YALNIZ şunları içerir: yapısal kontrolü geçen, gösterimi siteye uygun, tekrar şüphesi olmayan **ve cevabı anahtar görülmeden kodla bağımsız çözülüp anahtarla aynı çıkan** sorular. Bu, eğitmen onayı DEĞİLDİR. Sözel dersler (Türkçe, Edebiyat, İngilizce, Biyoloji) `fabrika/KURALLAR.md` gereği kodla doğrulanamaz; eğitmen incelemesine bırakıldı. `fabrika/ais/inceleme.json` kabul edilmeyenlerin kimliklerini ve gerekçelerini tutar (soru metni yok).

## Veri dönüşümü
`kaynak-donusum/`: `ayristir.py` (dosya 1) · `ayristirB.py` (dosya 2) · `latex.py` (LaTeX → sitenin sade gösterimi: x^{2}, √{3}, (a)/(b); tablo ve dönüşmeyen yapılar inceleme listesine gider) · `normalize.py` (ders anahtarı/id/p) · `kontrol.py` (şık, anahtar-çözüm tutarlılığı, tekrar taraması) · `uret.py` (kabul/inceleme ayrımı). Ham dışa aktarım dosyaları depoda DURMAZ (yalnız kabul edilenler yayındadır).

## Geri alma
* Web: `sorular/liste.json`'dan `ake-ais-01.json` satırını ve `BEKLENEN`'den `"ake-ais-01"` girdisini çıkarıp dağıt; D1'e dokunmaz. Açık sekme/çevrimdışı önbellek yenilenene kadar eski listeyi gösterebilir; başlamış test bozulmaz.
* D1 (göç çalıştırıldıysa): göçten ÖNCE `soru` tablosunun yedeği alınır; geri alma = `kaynak = 'ake-ais-01'` satırlarını silmek (V2 açılmadan önce hiçbir oturum bu satırlara bağlanmamış olur). V2 açıldıktan sonra silme yerine karantina listesine alınır.
