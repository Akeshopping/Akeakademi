// Rozet kartı görüntüsü (Flutter widget render'ı). EMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR. Yalnız GORSEL_DIZIN verilirse çalışır.
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/ui/rozet.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../ozellik_test.dart' show ekran, model;
import '../sahte_sunucu.dart';
import 'font_yukle.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];

void main() {
  testWidgets('rozetler açık ve koyu', (t) async {
    await fontlariYukle();
    ekran(t, 780, yukseklik: 1500);
    final m = model(SahteSunucu()), k = GlobalKey();
    Widget sutun(bool koyu) => Expanded(child: Theme(data: akeTema(koyu: koyu), child: Builder(builder: (c) => Material(color: c.ake.kagit, child: ListView(padding: const EdgeInsets.all(16), children: [RozetKarti(model: m, kazanilan: const {'ilk', 'q100', 's3', 'dn1'})])))));
    await t.pumpWidget(MaterialApp(debugShowCheckedModeBanner: false, home: RepaintBoundary(key: k, child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [sutun(false), sutun(true)]))));
    await t.pumpAndSettle();
    for (final e in find.byKey(const ValueKey('rozet-hepsi')).evaluate().toList()) {
      await t.tap(find.byWidget(e.widget));
      await t.pumpAndSettle();
    }
    await t.runAsync(() async {
      final png = await (await t.renderObject<RenderRepaintBoundary>(find.byKey(k)).toImage()).toByteData(format: ui.ImageByteFormat.png);
      File('$_dizin/a2-rozetler.png')
        ..createSync(recursive: true)
        ..writeAsBytesSync(png!.buffer.asUint8List());
    });
  }, skip: _dizin == null);
}
