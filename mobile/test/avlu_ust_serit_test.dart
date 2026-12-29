// Üst şerit: logo, hesap, tema ve YKS sayacı dar telefonda ve büyük yazıda ayrı, tam ve ekranın içinde. Gerçek cihazdaki karşılığı: cihaz listesi E6.
// GORSEL_DIZIN verilirse aynı görünümlerin üst bölümü PNG olarak yazılır.
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/marka.dart' show AkeYaziMarka;
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'gorsel/ornek_ogrenci.dart';
import 'ozellik_test.dart' show ekran;
import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

void main() {
  setUpAll(fontlariYukle);
  final dizin = Platform.environment['GORSEL_DIZIN'];

  for (final en in [320.0, 360.0, 390.0]) {
    for (final yazi in [1.0, 1.35, 2.0]) {
      for (final koyu in [false, true]) {
        testWidgets('üst şerit ${en.round()} dp, yazı $yazi, ${koyu ? 'koyu' : 'açık'}', (t) async {
          t.platformDispatcher.textScaleFactorTestValue = yazi;
          addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
          ekran(t, en, yukseklik: 720);
          final api = AkeApi(taban: 'https://test.ake', istemci: ornekSunucu().istemci, depo: BellekDeposu(SahteSunucu.anahtar));
          final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali', 'tema': koyu ? 'koyu' : 'acik'}))..magaza = SahteMagaza();
          await m.baslat();
          final k = GlobalKey();
          await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
          await t.pumpAndSettle();
          final marka = find.byType(AkeYaziMarka).first, sayac = find.byKey(const ValueKey('yks-sayaci'));
          final l = [t.getRect(marka), t.getRect(find.byKey(const ValueKey('hesap-dugmesi'))), t.getRect(find.byKey(const ValueKey('tema-dugmesi'))), t.getRect(sayac)];
          for (var i = 0; i < l.length; i++) {
            expect(l[i].left >= 0 && l[i].right <= en && l[i].top >= 0 && l[i].bottom <= 60.5, isTrue, reason: '${l[i]}');
            if (i > 0) expect(l[i].left, greaterThanOrEqualTo(l[i - 1].right - .5), reason: '$l');
          }
          expect(l[3].width / t.getSize(sayac).width, greaterThan(.95), reason: 'sayaç küçülmez');
          expect(l[0].width / t.getSize(marka).width, greaterThan(.95), reason: 'logo küçülmez');
          expect(find.descendant(of: sayac, matching: find.text('${m.sonVeri!.kalanGun(DateTime.now())}')), findsOneWidget);
          expect(t.takeException(), isNull);
          if (dizin != null) {
            await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 250)));
            await t.pump(const Duration(milliseconds: 50));
            final ro = t.renderObject<RenderRepaintBoundary>(find.byKey(k));
            await t.runAsync(() async {
              final png = await (await ro.toImage(pixelRatio: 2)).toByteData(format: ui.ImageByteFormat.png);
              File('$dizin/ust-${en.round()}-${(yazi * 100).round()}-${koyu ? 'koyu' : 'acik'}.png')
                ..createSync(recursive: true)
                ..writeAsBytesSync(png!.buffer.asUint8List());
            });
          }
          await t.pumpWidget(const SizedBox());
        });
      }
    }
  }
}
