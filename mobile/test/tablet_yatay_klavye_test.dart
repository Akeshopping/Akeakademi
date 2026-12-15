// TABLET YATAY + KLAVYE (CI emülatörü 1180×1.0'da "41-soru-ara-acik" ekranında 21 px RenderFlex taşması çıktı: mantıksal 1181.6×760.9, klavye 487, üst güvenli alan 32).
// Widget render (emülatör/cihaz DEĞİL). Amaç: aynı ölçüyü widget düzeyinde yeniden üretip taşıyan widget zincirini yazdırmak.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac, sekme;
import 'sahte_sunucu.dart';

String _ayrinti(Object? e) => e is FlutterError ? e.diagnostics.map((d) => d.toStringDeep()).join('\n') : '$e';

void main() {
  for (final olcek in [1.0, 1.5]) {
    for (final olcu in [const Size(1181.6, 760.9), const Size(821.0, 1121.5), const Size(1181.6, 820)]) {
      testWidgets('Tablet ${olcu.width}×${olcu.height} yazı ×$olcek · Soru ara klavye 0→487 taşma yok', (t) async {
        await ac(t, SahteSunucu(), genislik: olcu.width, yukseklik: olcu.height);
        t.view.padding = const FakeViewPadding(top: 32);
        t.view.viewPadding = const FakeViewPadding(top: 32);
        addTearDown(t.view.resetPadding);
        addTearDown(t.view.resetViewPadding);
        addTearDown(t.view.resetViewInsets);
        t.platformDispatcher.textScaleFactorTestValue = olcek;
        addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
        await sekme(t, 1);
        await t.tap(find.byKey(const ValueKey('soru-sekme-1')));
        await t.pumpAndSettle();
        await t.enterText(find.byKey(const ValueKey('ara-girdi')), 'asal sayı');
        await t.pumpAndSettle();
        for (final k in [0.0, 200.0, 487.0, 200.0, 0.0]) {
          t.view.viewInsets = FakeViewPadding(bottom: k);
          await t.pump(const Duration(milliseconds: 16));
          final a = t.takeException();
          expect(a, isNull, reason: 'taşma (klavye=$k, ara kare)\n${_ayrinti(a)}');
          await t.pumpAndSettle();
          final b = t.takeException();
          expect(b, isNull, reason: 'taşma (klavye=$k, yerleşmiş)\n${_ayrinti(b)}');
        }
      });
    }
  }
}
