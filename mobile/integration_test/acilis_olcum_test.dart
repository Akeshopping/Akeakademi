// Yalnız açılış ölçümü (gerçek cihaz, önceden derlenmiş kod): AKE_KIP=profile LISTE=acilis_olcum_test tool/cihaz_android_derle.sh
// Her açılış ürünün 0,7 sn sınırıyla oynar. İlk ölçüm uygulamanın ilk karesidir (soğuk). Sonuç satırları: AKE_OLCUM|
import 'dart:async';
import 'dart:ui' as ui;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/acilis_sahneleri.dart';
import 'package:ake_akademi/ui/esik.dart';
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

/// Hazırlığın payları, ekranda hiçbir şey çizilmezken: her görsel tek başına ve uygulamadaki gibi dördü birden; ayrıca aynı boyda hazır pikselin yalnız
/// ekran kartına yüklenmesi. Böylece dosyanın açılması ile yükleme birbirinden ayrılır. Ders Yörüngesi'nin saydamsız kareleri karşılaştırma içindir.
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

  for (var tekrar = 1; tekrar <= 2; tekrar++) {
    for (final y in [avluGorseli('avlu', koyu: false), avluGorseli('duvar', koyu: false), avluGorseli('cift/duvar', koyu: false)]) {
      final u = await ms(() async => (await oku(y)).dispose());
      yaz('PARCA|$tekrar|$y tek=${u.toStringAsFixed(1)}');
    }
    for (final ad in ['kapi', 'cift/kapi', 'saat']) {
      final yol = [for (var i = 0; i < 24; i++) avluGorseli(ad, koyu: false, no: i)];
      late ui.Image ilk;
      final tek = await ms(() async {
        for (final y in yol.take(8)) {
          ilk = await oku(y);
          if (y != yol[7]) ilk.dispose();
        }
      });
      final dortlu = await ms(() async {
        for (var i = 8; i < 24; i += 4) {
          for (final g in await Future.wait([for (final y in yol.sublist(i, i + 4)) oku(y)])) {
            g.dispose();
          }
        }
      });
      final en = ilk.width, boy = ilk.height, piksel = (await ilk.toByteData())!.buffer.asUint8List();
      ilk.dispose();
      final yukle = await ms(() async {
        for (var i = 0; i < 8; i++) {
          final c = Completer<ui.Image>();
          ui.decodeImageFromPixels(piksel, en, boy, ui.PixelFormat.rgba8888, c.complete);
          (await c.future).dispose();
        }
      });
      yaz('PARCA|$tekrar|$ad ${en}x$boy tek_kare=${(tek / 8).toStringAsFixed(1)} dortlu_kare_basina=${(dortlu / 16).toStringAsFixed(1)} yalniz_yukleme=${(yukle / 8).toStringAsFixed(1)}');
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
    // Süre tek başına yetmez: birleştirilen görüntü bu cihazın çizim motorunda da site dosyasıyla aynı olmalı.
    for (final (ad, koyu, no) in [('duvar', false, null), ('duvar', true, null), ('kapi', false, 0), ('kapi', false, 12), ('kapi', false, 23), ('kapi', true, 12)]) {
      final f = await saydamFarki(ad, koyu: koyu, no: no); // ignore: invalid_use_of_visible_for_testing_member
      yaz('GORUNTU|$ad ${koyu ? 'koyu' : 'acik'} ${no ?? ''} fark=${f.toStringAsFixed(2)}');
      expect(f, lessThan(2), reason: '$ad: açılıştaki görüntü site dosyasından farklı çiziliyor');
    }
    yaz('BITTI');
  }, timeout: const Timeout(Duration(minutes: 5)));
}
