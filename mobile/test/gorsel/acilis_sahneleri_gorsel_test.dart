// Açılış sahnelerinin kareleri (Flutter widget render'ı). EMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR. Yalnız GORSEL_DIZIN verilirse çalışır.
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/ui/acilis_sahneleri.dart';
import 'package:ake_akademi/ui/palet.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../ozellik_test.dart' show ekran;
import 'font_yukle.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];

void main() {
  testWidgets('üç sahne × beş an × açık/koyu', (t) async {
    await fontlariYukle();
    ekran(t, 5 * 316 + 16, yukseklik: 6 * 286 + 16);
    final k = GlobalKey();
    await t.pumpWidget(MaterialApp(
      debugShowCheckedModeBanner: false,
      home: RepaintBoundary(
        key: k,
        child: Material(
          child: Column(children: [
            for (final (i, koyu) in [false, true].indexed)
              for (final (tur, _) in kAcilisTurleri.skip(2))
                Row(children: [
                  for (final ms in const [500.0, 1000.0, 1500.0, 2000.0, 3000.0])
                    Theme(
                      data: akeTema(koyu: koyu, palet: akePaletleri[i].kod),
                      child: Builder(builder: (c) => Container(width: 300, height: 270, margin: const EdgeInsets.all(8), color: c.ake.kagit, child: CustomPaint(painter: AcilisSahneBoyaci(tur, ms, c.ake)))),
                    ),
                ]),
          ]),
        ),
      ),
    ));
    await t.pumpAndSettle();
    final ro = t.renderObject<RenderRepaintBoundary>(find.byKey(k));
    await t.runAsync(() async {
      final png = await (await ro.toImage()).toByteData(format: ui.ImageByteFormat.png);
      File('$_dizin/a2-acilis-sahneleri.png')
        ..createSync(recursive: true)
        ..writeAsBytesSync(png!.buffer.asUint8List());
    });
  }, skip: _dizin == null);
}
