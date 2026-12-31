import 'dart:async';

import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/deneme_plani.dart';
import '../veri/karisik.dart';
import '../veri/modeller.dart';
import 'deneme.dart';
import 'soru.dart';

/// Sitedeki karışık testin soru sayısı (index.html `mixParts` toplamı). Ücretsiz hesapta test günün kalan payıdır (veri/gun_adimi.dart, çoğunlukla 10); hak daha azsa sunucu kısaltır.
const int kKarisikAdet = 20;

/// Bitmemiş oturumu aynı cevaplarla açan ekran ("Kaldığın yerden devam et"). Yeni hak düşmez.
Widget oturumuSurdur(UygulamaModeli model, AcikOturum a) => a.sinav
    ? DenemeEkrani(model: model, plan: DenemePlani(adet: a.adet, sureDk: denemeSuresiDk(a.adet)), devam: a.oturum)
    : SoruEkrani(model: model, adet: a.adet, devam: a.oturum);

enum _Secim { eski, yeni }

/// Günün önerileri bitince ana sayfadaki düğme (site `quick mix` → `startRun`): karışık test, uygulamanın her testte kullandığı soru ekranından başlar.
/// Sıra site ile aynıdır: önce yarım test sorulur, sonra (soru ekranında) düşecek hak gösterilir ya da hak bittiyse sınır ekranı açılır.
/// Bu işlev oturum AÇMAZ ve hak düşürmez; oturumu yalnız [SoruEkrani] açar. "Vazgeç"te hiçbir istek gitmez.
/// Siteden bilinçli fark: "Yenisini başlat" yarım testi silmez, ana sayfadan sürdürülebilir.
Future<void> karisikTestBaslat(BuildContext context, UygulamaModeli model) async {
  if (model.karisikAciliyor) return; // hızlı çift dokunuş
  model.karisikAciliyorYap(true);
  try {
    final hesap = model.kullanici?.id;
    AcikOturum? yarim;
    try {
      yarim = (await model.api.acikOturumlar(beklenenHesap: hesap).timeout(const Duration(seconds: 5))).firstOrNull; // en yenisi önce gelir
    } catch (_) {
      // Liste okunamadı: yarım test silinmediği için yenisini açmak onu bozmaz; bağlantı yoksa hatayı soru ekranı söyler.
    }
    if (!context.mounted || model.kullanici?.id != hesap) return;
    final veri = model.sonVeri;
    Widget ekran = SoruEkrani(model: model, adet: veri == null ? kKarisikAdet : model.gunAdimlari(model.gununKonulari(veri, DateTime.now())).karma, karisik: karisikAlan(model.sonVeri?.alan ?? ''));
    if (yarim != null) {
      final a = yarim, secim = await showDialog<_Secim>(context: context, builder: (c) => _YarimTest(a));
      if (secim == null || !context.mounted || model.kullanici?.id != hesap) return;
      if (secim == _Secim.eski) ekran = oturumuSurdur(model, a);
    }
    unawaited(Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => ekran)).then((_) => model.acikOturumlarDegisti.value++));
    await WidgetsBinding.instance.endOfFrame; // yeni ekran üste gelene kadar ikinci dokunuş alınmaz
  } finally {
    model.karisikAciliyorYap(false);
  }
}

class _YarimTest extends StatelessWidget {
  final AcikOturum a;
  const _YarimTest(this.a);
  @override
  Widget build(BuildContext context) => AlertDialog(
        key: const ValueKey('yarim-test'),
        title: const Text('Yarım kalan testin var'),
        content: Text('${a.sinav ? 'Deneme' : 'Soru çözme'}, ${a.cevaplanan}/${a.adet} cevap. Yenisini başlatırsan bu test silinmez, ana sayfadan sürdürebilirsin.'),
        actions: [
          TextButton(key: const ValueKey('yarim-vazgec'), onPressed: () => Navigator.of(context).pop(), child: const Text('Vazgeç')),
          TextButton(key: const ValueKey('yarim-eski'), onPressed: () => Navigator.of(context).pop(_Secim.eski), child: const Text('Eskisine devam et')),
          TextButton(key: const ValueKey('yarim-yeni'), onPressed: () => Navigator.of(context).pop(_Secim.yeni), child: const Text('Yenisini başlat')),
        ],
      );
}
