// Avlu açılışlarının kareleri (Flutter widget render'ı). EMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR; akıcılık ölçmez. Yalnız GORSEL_DIZIN verilirse çalışır.
// Her sahne için 100 ms'de bir kare: acilis/<tur>-<cihaz>-<tema>/NN.png
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/ui/acilis.dart';
import 'package:ake_akademi/ui/acilis_sahneleri.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../ozellik_test.dart' show ekran;
import 'font_yukle.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];
Future<ui.Image> _oku(String yol) async => (await (await ui.instantiateImageCodec(File(yol).readAsBytesSync())).getNextFrame()).image;

void main() {
  AcilisSahnesi.hazirlikSiniri = const Duration(minutes: 1); // görüntü üretimi: sahte ve gerçek saat karşılaştırılamaz
  for (final (cihaz, w, h) in const [('telefon', 390.0, 844.0), ('tablet', 1180.0, 820.0)]) {
    for (final (tur, _) in kAcilisTurleri) {
      for (final koyu in [false, true]) {
        testWidgets('$tur $cihaz ${koyu ? 'koyu' : 'açık'}', (t) async {
          await fontlariYukle();
          ekran(t, w, yukseklik: h);
          final k = GlobalKey();
          await t.pumpWidget(MaterialApp(
            debugShowCheckedModeBanner: false,
            theme: akeTema(koyu: koyu),
            home: RepaintBoundary(
              key: k,
              child: Builder(
                builder: (c) => ColoredBox(
                  color: c.ake.kagit,
                  child: tur == 'ake' ? AcilisKatmani(bitti: () {}) : AcilisSahnesi(tur: tur, bitti: () {}, oku: _oku),
                ),
              ),
            ),
          ));
          for (var i = 0; tur != 'ake' && i < 200 && find.byKey(ValueKey('acilis-sahne-$tur')).evaluate().isEmpty; i++) {
            await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 20)));
            await t.pump();
          }
          final sure = kAcilisSureleri[tur]?.$2 ?? 1400;
          for (var i = 0; i * 100 <= sure; i++) {
            await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 90)));
            await t.pump(i == 0 ? Duration.zero : const Duration(milliseconds: 100));
            await t.runAsync(() async {
              final g = await t.renderObject<RenderRepaintBoundary>(find.byKey(k)).toImage(pixelRatio: w < 600 ? .62 : .5);
              final png = await g.toByteData(format: ui.ImageByteFormat.png);
              File('$_dizin/acilis/$tur-$cihaz-${koyu ? 'koyu' : 'acik'}/${'$i'.padLeft(2, '0')}.png')
                ..createSync(recursive: true)
                ..writeAsBytesSync(png!.buffer.asUint8List());
            });
          }
          await t.pumpWidget(const SizedBox());
        }, skip: _dizin == null);
      }
    }
  }
}
