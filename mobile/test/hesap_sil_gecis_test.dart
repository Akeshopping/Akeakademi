// HESAP SİLME ONAYI · AŞAMALI KLAVYE VE GERÇEK iPHONE ÖLÇÜLERİ (aralıklı iOS taşması 142/182 px için yeniden üretim denemesi).
// Widget render. Kapsam: iPhone 17 Pro mantıksal ölçüsü 402×874 (üst güvenli alan 62, alt 34), yazı ×1/×1.3/×2, açık/koyu; klavye
// AŞAMALI yükselir (0→336, animasyon ortası dahil) ve diyalog açıkken VE kapalıyken taşma yok. Silme kuralı değişmedi.
// Bu test geçiyorsa iOS'taki aralıklı taşma widget düzeyinde yeniden ÜRETİLEMEDİ demektir; kök neden bulunmuş sayılmaz.
import 'package:ake_akademi/durum/uygulama.dart' show MenuSayfasi;
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac;
import 'sahte_sunucu.dart';

void main() {
  for (final olcek in [1.0, 1.3, 2.0]) {
    for (final koyu in [false, true]) {
      for (final diyalogAcik in [true, false]) {
        final ad = '402×874 yazı ×$olcek ${koyu ? 'koyu' : 'açık'} diyalog ${diyalogAcik ? 'açık' : 'kapalı'}: klavye 0→336 aşamalı';
        testWidgets('hesap silme · $ad', (t) async {
          t.platformDispatcher.platformBrightnessTestValue = koyu ? Brightness.dark : Brightness.light;
          addTearDown(t.platformDispatcher.clearPlatformBrightnessTestValue);
          t.platformDispatcher.textScaleFactorTestValue = olcek;
          addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
          final m = await ac(t, SahteSunucu(), genislik: 402, yukseklik: 874);
          t.view.padding = const FakeViewPadding(top: 62, bottom: 34);
          t.view.viewPadding = const FakeViewPadding(top: 62, bottom: 34);
          addTearDown(t.view.resetPadding);
          addTearDown(t.view.resetViewPadding);
          addTearDown(t.view.resetViewInsets);
          m.menuyeGit(MenuSayfasi.ayarlar);
          await t.pumpAndSettle();
          await t.dragUntilVisible(find.byKey(const ValueKey('hesap-sil')), find.byType(Scrollable).first, const Offset(0, -200), maxIteration: 120);
          await t.pumpAndSettle();
          if (diyalogAcik) {
            await t.tap(find.byKey(const ValueKey('hesap-sil')));
            await t.pumpAndSettle();
          }
          for (final k in [0.0, 40.0, 90.0, 142.0, 182.0, 240.0, 300.0, 336.0, 182.0, 0.0]) {
            t.view.viewInsets = FakeViewPadding(bottom: k);
            await t.pump(const Duration(milliseconds: 16)); // animasyon ortası: yerleşmeden denetle
            expect(t.takeException(), isNull, reason: 'taşma (klavye=$k, ara kare)');
            await t.pumpAndSettle();
            expect(t.takeException(), isNull, reason: 'taşma (klavye=$k, yerleşmiş)');
          }
        });
      }
    }
  }
}
