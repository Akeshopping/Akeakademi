// Gelişim kartları görüntüleri (Flutter widget render'ı). EMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR. Yalnız GORSEL_DIZIN verilirse çalışır. Veri sahtedir.
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../gelisim_kartlari_test.dart' show gelisimVerisi;
import '../ozellik_test.dart' show ekran, gorunurDokun, model;
import '../sahte_sunucu.dart';
import 'font_yukle.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];

void main() {
  for (final (ad, w, h, koyu) in const [('390-acik', 390.0, 3300.0, false), ('390-koyu', 390.0, 3300.0, true), ('1180-acik', 1180.0, 1700.0, false)]) {
    testWidgets('gelişim $ad', (t) async {
      await fontlariYukle();
      ekran(t, w, yukseklik: h);
      final m = model(SahteSunucu()..veriAlanlari = gelisimVerisi(), saat: () => DateTime(2026, 12, 25, 14)), k = GlobalKey();
      await m.baslat();
      await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
      await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
      await t.pumpAndSettle();
      m.menuyeGit(MenuSayfasi.gelisim);
      await t.pumpAndSettle();
      await gorunurDokun(t, find.byKey(const ValueKey('isi-Örnek konu')));
      await t.runAsync(() async {
        final png = await (await t.renderObject<RenderRepaintBoundary>(find.byKey(k)).toImage()).toByteData(format: ui.ImageByteFormat.png);
        File('$_dizin/a2-gelisim-$ad.png')
          ..createSync(recursive: true)
          ..writeAsBytesSync(png!.buffer.asUint8List());
      });
    }, skip: _dizin == null);
  }
}
