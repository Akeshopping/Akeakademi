// HESAP SİLME ONAYI · YENİDEN ÜRETİM (yalnız taşma yok) · iPhone simülatöründe görülen 142 px RenderFlex taşması (9d1a772, 71-hesap-sil-onay-koyu).
// Widget render; klavye (viewInsets), güvenli alan, 320/390, 1×/2× yazı, açık/koyu. Silme kuralı değişmedi: "SİL" yazılmadan istek gitmez.
import 'package:ake_akademi/durum/uygulama.dart' show MenuSayfasi;
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac;
import 'sahte_sunucu.dart';

void main() {
  for (final (w, h) in [(320.0, 640.0), (390.0, 844.0)]) {
    for (final olcek in [1.0, 2.0]) {
      for (final klavye in [0.0, 300.0]) {
        for (final koyu in [false, true]) {
          final ad = '${w.toInt()}×${h.toInt()} yazı ×$olcek klavye ${klavye.toInt()} ${koyu ? 'koyu' : 'açık'}';
          testWidgets('hesap silme onayı taşma yok (yeniden üretim): $ad', (t) async {
            t.platformDispatcher.platformBrightnessTestValue = koyu ? Brightness.dark : Brightness.light;
            addTearDown(t.platformDispatcher.clearPlatformBrightnessTestValue);
            t.platformDispatcher.textScaleFactorTestValue = olcek;
            addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
            final s = SahteSunucu();
            final m = await ac(t, s, genislik: w, yukseklik: h);
            m.menuyeGit(MenuSayfasi.ayarlar);
            await t.pumpAndSettle();
            await t.dragUntilVisible(find.byKey(const ValueKey('hesap-sil')), find.byType(Scrollable).first, const Offset(0, -200), maxIteration: 120);
            await t.pumpAndSettle();
            await t.tap(find.byKey(const ValueKey('hesap-sil')));
            await t.pumpAndSettle();
            if (klavye > 0) {
              t.view.viewInsets = FakeViewPadding(bottom: klavye);
              t.view.padding = const FakeViewPadding(bottom: 34);
              t.view.viewPadding = const FakeViewPadding(bottom: 34);
              addTearDown(t.view.resetViewInsets);
              addTearDown(t.view.resetPadding);
              addTearDown(t.view.resetViewPadding);
              await t.pumpAndSettle();
            }
            expect(t.takeException(), isNull, reason: 'taşma/çizim hatası');
            expect(find.text('Hesabın silinsin mi?'), findsOneWidget);
          });
        }
      }
    }
  }
}
