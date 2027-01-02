// Yalnız açılış ölçümü (gerçek cihaz, önceden derlenmiş kod): AKE_KIP=profile LISTE=acilis_olcum_test tool/cihaz_android_derle.sh
// Her açılış ürünün 0,7 sn sınırıyla oynar. İlk ölçüm uygulamanın ilk karesidir (soğuk). Sonuç satırları: AKE_OLCUM|
import 'dart:async';
import 'dart:ui' as ui;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/acilis_sahneleri.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

import '../test/sahte_magaza.dart';
import '../test/sahte_sunucu.dart';
import 'acilis_olcer.dart';

/// Hazırlığın payları, ekranda hiçbir şey çizilmezken: açılışın her görüntüsü tek başına ve uygulamadaki gibi hepsi birden.
Future<void> _parcalar(void Function(String) yaz) async {
  Future<ui.Image> oku(String y) async {
    final c = await ui.instantiateImageCodecFromBuffer(await ui.ImmutableBuffer.fromAsset(y));
    try {
      return (await c.getNextFrame()).image;
    } finally {
      c.dispose();
    }
  }

  Future<double> ms(Future<void> Function() f) async {
    final w = Stopwatch()..start();
    await f();
    return w.elapsedMicroseconds / 1000;
  }

  final ekran = WidgetsBinding.instance.platformDispatcher.views.first;
  for (var tekrar = 1; tekrar <= 2; tekrar++) {
    for (final tur in kAcilisSureleri.keys) {
      final yol = acilisGorselleri(tur, koyu: false, ekran: ekran.physicalSize / ekran.devicePixelRatio);
      for (final y in yol) {
        final u = await ms(() async => (await oku(y)).dispose());
        yaz('PARCA|$tekrar|$y tek=${u.toStringAsFixed(1)}');
      }
      final hep = await ms(() async {
        for (final g in await Future.wait([for (final y in yol) oku(y)])) {
          g.dispose();
        }
      });
      yaz('PARCA|$tekrar|$tur hepsi_birden=${hep.toStringAsFixed(1)}');
    }
  }
}

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized().framePolicy = LiveTestWidgetsFlutterBindingFramePolicy.fullyLive;
  testWidgets('açılış ölçümü', (t) async {
    void yaz(String s) => print('AKE_OLCUM|$s'); // ignore: avoid_print
    print('AKE_ISTE|1|animasyon|1'); // ignore: avoid_print
    AcilisSahnesi.hazirlikSiniri = AcilisSahnesi.urunSiniri;
    await Future<void>.delayed(const Duration(seconds: 4)); // cihaz sürücüsü sistem animasyonlarını açar (Test Lab telefonlarında kapalı gelir)
    final olcer = AcilisOlcer();
    var n = 0;
    // Yalnız Eşik Kapısı: öbür açılışlar aynı tablette sınırların içinde kaldı (Lenovo Tab P12, 7bf7d1a7, matrix-3dosl4apvi1h3).
    for (final tur in List.filled(9, 'esik')) {
      await t.pumpWidget(Directionality(textDirection: TextDirection.ltr, child: ColoredBox(color: const Color(0xFF000000), child: Center(child: Text('${++n}\n$tur', textAlign: TextAlign.center, style: const TextStyle(fontSize: 24, color: Color(0xFFFFFFFF)))))));
      await Future<void>.delayed(const Duration(milliseconds: 1500));
      AcilisSahnesi.sonOlcum = null;
      final api = AkeApi(taban: 'https://test.ake', istemci: SahteSunucu().istemci, depo: BellekDeposu(SahteSunucu.anahtar));
      final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'her', 'acilis_tur': tur, 'acilis_goruldu': '1'}))..magaza = SahteMagaza();
      await m.baslat();
      if (n < 9) olcer.basla();
      await t.pumpWidget(AkeUygulamasi(model: m));
      // Dokuzuncu oynatma ölçüm değildir: kapı açılırken ekran görüntüsü istenir (kanıt denetimi görüntü arar), görüntü almak süreyi bozar.
      if (n == 9) unawaited(Future<void>.delayed(const Duration(milliseconds: 1500), () => print('AKE_ISTE|2|ekran|KAPI-olcum'))); // ignore: avoid_print
      for (var j = 0; j < 80 && m.acilisOynat; j++) {
        await Future<void>.delayed(const Duration(milliseconds: 50));
      }
      final o = AcilisSahnesi.sonOlcum;
      if (n == 9) {
        await Future<void>.delayed(const Duration(seconds: 4));
        continue;
      }
      yaz('$n|${n == 1 ? 'soğuk' : 'sıcak'}|${o == null ? '$tur oynamadı (sistem animasyonları kapalı olabilir)' : '${await olcer.bitir(o)} | ${o.toJson()}'}');
    }
    await t.pumpWidget(const SizedBox());
    await Future<void>.delayed(const Duration(seconds: 1));
    await _parcalar(yaz);
    yaz('BITTI');
  }, timeout: const Timeout(Duration(minutes: 5)));
}
