// KAYDIRICI SEÇİCİSİ · CI emülatör kaydı (#84 b8cf237 / run 50510313056, 1180 dp, yazı ×1,5): ikinci yürüyüşte
// `scrollUntilVisible(hesap-sil, scrollable: find.byType(Scrollable).first)` "Bad state: No element" ile düştü.
// ŞÜPHE (doğrulanmadı): tablette .first yan menünün kaydırıcısını seçiyor. Bu dosya widget render'dır (emülatör kanıtı DEĞİL):
// ham .first'ün neyi seçtiğini ÖLÇER (yazar, varsayımı assert etmez) ve sayfa seçicisinin yan menüyü seçmediğini + hesap-sil'e ulaştığını sınar.
import 'package:ake_akademi/durum/uygulama.dart' show MenuSayfasi;
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'destek/kaydirici_secici.dart';
import 'ozellik_test.dart' show ac;
import 'sahte_sunucu.dart';

void main() {
  for (final olcek in [1.0, 1.5]) {
    for (final (w, h) in [(1180.0, 760.0), (820.0, 1120.0)]) {
      testWidgets('Tablet $w×$h yazı ×$olcek · Ayarlar: sayfa seçicisi yan menüyü seçmez ve "Hesabımı sil"e ulaşır', (t) async {
        t.platformDispatcher.textScaleFactorTestValue = olcek;
        addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
        final m = await ac(t, SahteSunucu(), genislik: w, yukseklik: h);
        m.menuyeGit(MenuSayfasi.ayarlar);
        await t.pumpAndSettle();

        final ham = find.byType(Scrollable).first;
        // ignore: avoid_print
        print('KAYDIRICI_OLCUM $w×$h ×$olcek hamFirstYanMenude=${yanMenudeMi(t.element(ham))} envanter: ${kaydiriciEnvanteri()}');

        final sayfa = sayfaKaydiriciIlk();
        expect(sayfa, findsOneWidget);
        expect(yanMenudeMi(t.element(sayfa)), isFalse, reason: 'sayfa seçicisi yan menü kaydırıcısını seçti');

        await t.scrollUntilVisible(find.byKey(const ValueKey('hesap-sil')), 300, scrollable: sayfa);
        await t.pumpAndSettle();
        expect(find.byKey(const ValueKey('hesap-sil')).hitTestable(), findsOneWidget, reason: '"Hesabımı sil" kaydırıldıktan sonra dokunulabilir değil\n${kaydiriciEnvanteri()}');
        expect(t.takeException(), isNull);
      });
    }
  }
}
