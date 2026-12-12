// AI SOHBET · KLAVYE İLE TAŞMA (iPhone simülatöründe aralıklı görülen "51-ai-sohbet-acik" 134 px RenderFlex taşması için yeniden üretim denemesi).
// Widget render (cihaz/simülatör DEĞİL). iPhone 17 Pro mantıksal ölçüsü 402×874, güvenli alan 62/34, yazı ×1/×2, açık/koyu;
// klavye AŞAMALI yükselir (0→336), mesaj yokken ve mesaj varken. Geçerse: widget düzeyinde ÜRETİLEMEDİ; kök neden bulunmuş sayılmaz.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac, sekme;
import 'sahte_sunucu.dart';

void main() {
  for (final olcek in [1.0, 2.0]) {
    for (final koyu in [false, true]) {
      for (final mesajVar in [false, true]) {
        testWidgets('AI sohbet · klavye 0→336 taşma yok · 402×874 yazı ×$olcek ${koyu ? 'koyu' : 'açık'} ${mesajVar ? 'mesajlı' : 'boş'}', (t) async {
          t.platformDispatcher.platformBrightnessTestValue = koyu ? Brightness.dark : Brightness.light;
          addTearDown(t.platformDispatcher.clearPlatformBrightnessTestValue);
          await ac(t, SahteSunucu(), genislik: 402, yukseklik: 874);
          t.view.padding = const FakeViewPadding(top: 62, bottom: 34);
          t.view.viewPadding = const FakeViewPadding(top: 62, bottom: 34);
          addTearDown(t.view.resetPadding);
          addTearDown(t.view.resetViewPadding);
          addTearDown(t.view.resetViewInsets);
          await sekme(t, 3);
          await t.enterText(find.byKey(const ValueKey('ai-kod')), 'AKE-TEST-1234');
          await t.tap(find.text('Kodu bağla'));
          await t.pumpAndSettle();
          expect(find.byKey(const ValueKey('ai-girdi')), findsOneWidget);
          // Yazı ölçeği kod bağlandıktan SONRA uygulanır (×2'de "Kodu bağla" düğmesi ekran dışına düşüp test kurulumunu bozuyordu).
          t.platformDispatcher.textScaleFactorTestValue = olcek;
          addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
          await t.pumpAndSettle();
          if (mesajVar) {
            await t.enterText(find.byKey(const ValueKey('ai-girdi')), 'Asal sayı nedir?');
            await t.tap(find.byKey(const ValueKey('ai-gonder')));
            await t.pumpAndSettle();
            expect(find.textContaining('SAHTE YANIT'), findsOneWidget);
          }
          for (final k in [0.0, 60.0, 150.0, 250.0, 336.0, 250.0, 0.0]) {
            t.view.viewInsets = FakeViewPadding(bottom: k);
            await t.pump(const Duration(milliseconds: 16));
            expect(t.takeException(), isNull, reason: 'taşma (klavye=$k, ara kare)');
            await t.pumpAndSettle();
            expect(t.takeException(), isNull, reason: 'taşma (klavye=$k, yerleşmiş)');
          }
        });
      }
    }
  }
}
