// Tekrar kartları görüntüleri (Flutter widget render'ı). EMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR. Yalnız GORSEL_DIZIN verilirse çalışır. Veri sahtedir.
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../ozellik_test.dart' show ekran, gorunurDokun, model;
import '../sahte_sunucu.dart';
import 'font_yukle.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];

void main() {
  for (final (ad, w, h, koyu) in const [('390-acik', 390.0, 844.0, false), ('390-koyu', 390.0, 844.0, true), ('1180-acik', 1180.0, 820.0, false)]) {
    testWidgets('kartlar $ad', (t) async {
      await fontlariYukle();
      ekran(t, w, yukseklik: h);
      final simdi = DateTime(2026, 12, 25, 14), ms = simdi.millisecondsSinceEpoch;
      final s = SahteSunucu()..belgeler['cards'] = {'cards': {'matf:0': {'b': 2, 'due': ms - 1}, 'matf:1': {'b': 3, 'due': ms - 1}, 'fizf:0': {'b': 1, 'due': ms + 86400000}}, 'myCards': [{'id': 'a', 'f': 'Sinüs teoremi', 'b': 'a / sin A = 2R'}]};
      final m = model(s, saat: () => simdi);
      await m.baslat();
      await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
      final k = GlobalKey();
      await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
      await t.pumpAndSettle();
      Future<void> yaz(String e) => t.runAsync(() async {
            final png = await (await t.renderObject<RenderRepaintBoundary>(find.byKey(k)).toImage()).toByteData(format: ui.ImageByteFormat.png);
            File('$_dizin/a2-$e-$ad.png')
              ..createSync(recursive: true)
              ..writeAsBytesSync(png!.buffer.asUint8List());
          });
      m.menuyeGit(MenuSayfasi.kart);
      await t.pumpAndSettle();
      await yaz('kart-desteler');
      await gorunurDokun(t, find.byKey(const ValueKey('deste-calis-matf')));
      await gorunurDokun(t, find.byKey(const ValueKey('kart-goster')));
      await yaz('kart-calisma');
    }, skip: _dizin == null);
  }
}
