// Eşik Kapısı kareleri uygulamanın kendi oynatıcısından (Flutter widget render'ı). EMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR; akıcılık ölçmez. Yalnız GORSEL_DIZIN verilirse çalışır.
import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:ake_akademi/ui/esik_kapisi.dart';
import 'package:ake_akademi/ui/palet.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../ozellik_test.dart' show ekran;
import 'font_yukle.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];
const _anlar = [500, 1100, 1700, 2500, 3400, 4800];

void main() {
  for (final (ad, w, h) in const [('telefon', 390.0, 844.0), ('tablet-yatay', 1180.0, 820.0), ('tablet-dikey', 820.0, 1180.0)]) {
    testWidgets('eşik kapısı $ad', (t) async {
      await fontlariYukle();
      ekran(t, w, yukseklik: h);
      final o = 260 / w, kareler = <(int, int, ui.Image)>[];
      for (final (sira, p) in akePaletleri.indexed) {
        final k = GlobalKey();
        await t.pumpWidget(MaterialApp(
          key: ValueKey(p.kod),
          debugShowCheckedModeBanner: false,
          theme: akeTema(koyu: false, palet: p.kod),
          home: RepaintBoundary(key: k, child: EsikKapisi(palet: p.kod, bitti: () {}, oku: (y) async => ByteData.sublistView(File(y).readAsBytesSync()))),
        ));
        var ms = 0;
        for (var i = 0; i < 20 && t.state<EsikKapisiState>(find.byType(EsikKapisi)).gorunenKare < 0; i++) {
          await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 20)));
          await t.pump();
        }
        for (final (a, an) in _anlar.indexed) {
          while (ms < an) {
            await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 15)));
            await t.pump(const Duration(milliseconds: 33));
            ms += 33;
          }
          await t.runAsync(() async => kareler.add((sira, a, await t.renderObject<RenderRepaintBoundary>(find.byKey(k)).toImage(pixelRatio: o))));
        }
        await t.pumpWidget(const SizedBox());
      }
      await t.runAsync(() async {
        final r = ui.PictureRecorder(), c = Canvas(r);
        for (final (s, a, g) in kareler) {
          c.drawImage(g, Offset(a * 268.0, s * (h * o + 8)), Paint());
        }
        final png = await (await r.endRecording().toImage(_anlar.length * 268, (4 * (h * o + 8)).round())).toByteData(format: ui.ImageByteFormat.png);
        File('$_dizin/a2-esik-kapisi-$ad.png')
          ..createSync(recursive: true)
          ..writeAsBytesSync(png!.buffer.asUint8List());
      });
    }, skip: _dizin == null);
  }
}
