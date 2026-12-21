// DOKUNULABİLİRLİK · klavye açıkken giriş düğmesi (SAHTE sunucu; widget render, emülatör/cihaz DEĞİL).
// Gerçek CI kaydı (b99c268, telefon işi 155773894307, 320 dp): "Giriş kodu gönder" tap() hit-test uyarısı verdi; ardından 'giris-kod' bulunamadı.
// O günlükte klavye yüksekliği YAZILMAMIŞTI; aşağıdaki 250/300/350 dp değerleri TAHMİNDİR (taranır). Bu dosya yalnız şunu sınar:
// klavye açıkken düğme kaydırıcıyla görünür ve dokunulabilir olur, dokununca kod adımı açılır (kullanıcı düğmeye ulaşabilir).
// Kaydırmadan önceki durum ölçülüp yazılır; ürün düzeni bu sonuca göre karar verilir, burada gizlenmez.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ekran;
import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

UygulamaModeli _model(SahteSunucu s) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(null));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}))..magaza = SahteMagaza();
}

void main() {
  for (final olcek in [1.0, 1.5]) {
    for (final klavye in [250.0, 300.0, 350.0]) {
      testWidgets('Telefon 320×656 yazı ×$olcek · klavye $klavye AÇIK: "Giriş kodu gönder" kaydırılarak dokunulabilir olur ve kod adımı açılır', (t) async {
        ekran(t, 320, yukseklik: 656);
        addTearDown(t.view.resetViewInsets);
        t.platformDispatcher.textScaleFactorTestValue = olcek;
        addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
        final m = _model(SahteSunucu());
        await m.baslat();
        await t.pumpWidget(AkeUygulamasi(model: m));
        await t.pump(const Duration(milliseconds: 300));
        await t.ensureVisible(find.byKey(const ValueKey('giris-baslat')));
        await t.tap(find.byKey(const ValueKey('giris-baslat')));
        await t.pumpAndSettle();
        await t.enterText(find.byKey(const ValueKey('giris-eposta')), 'ogrenci@ornek.com');
        t.view.viewInsets = FakeViewPadding(bottom: klavye);
        await t.pumpAndSettle();

        final f = find.byKey(const ValueKey('giris-kod-gonder'));
        final r0 = t.getRect(f);
        // ignore: avoid_print
        print('DOKUNMA_ONCESI yazı×$olcek klavye=$klavye hedefUst=${r0.top.toStringAsFixed(1)} hedefAlt=${r0.bottom.toStringAsFixed(1)} kaydirmadanDokunulabilir=${f.hitTestable().evaluate().isNotEmpty}');

        await t.ensureVisible(f);
        await t.pumpAndSettle();
        expect(f.hitTestable(), findsOneWidget, reason: 'kaydırdıktan sonra da düğme dokunulabilir değil: kullanıcı ulaşamıyor (ürün düzeni düzeltilmeli)');
        await t.tap(f);
        await t.pumpAndSettle();
        expect(find.byKey(const ValueKey('giris-kod')), findsOneWidget, reason: 'dokunuş kod adımını açmadı');
        expect(t.takeException(), isNull);
      });
    }
  }
}
