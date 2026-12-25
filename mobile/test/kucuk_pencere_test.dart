// KÜÇÜLEN PENCERE: bölünmüş ekran açılırken, kapanırken ya da ayırıcı sürüklenirken uygulamanın penceresi kısa süre çok kısalır.
// Gerçek Lenovo Tab P12'de (Android 15, commit 4417bbc2, matris matrix-1cihdf13u6ysg, madde C3) bölme kapanırken ekran 6,2 piksel taştı. Bu dosya widget render'dır; cihaz kanıtı DEĞİLDİR.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac, bekle;
import 'sahte_sunucu.dart';

/// Pencereyi 1385 dp'den 0'a kısaltıp geri büyütür; taşan yükseklikleri ve ilk hatanın ayrıntısını toplar.
Future<void> _tara(WidgetTester t, double en, String yer) async {
  final kotu = <int, String>{};
  for (final boy in [for (var h = 1385; h >= 0; h -= h > 400 ? 85 : 12) h, 0, 700, 1385]) {
    t.view.physicalSize = Size(en, boy.toDouble());
    await t.pump(const Duration(milliseconds: 16));
    for (Object? h; (h = t.takeException()) != null;) {
      kotu.putIfAbsent(boy, () => '$h'.split('\n').first);
    }
  }
  expect(kotu, isEmpty, reason: '$yer · en ${en.round()}: taşan pencere yükseklikleri');
}

void main() {
  for (final en in [866.0, 390.0]) {
    Future<UygulamaModeli> hazirla(WidgetTester t) async {
      const pay = FakeViewPadding(top: 32);
      t.view.padding = pay;
      t.view.viewPadding = pay;
      addTearDown(t.view.resetPadding);
      addTearDown(t.view.resetViewPadding);
      return ac(t, SahteSunucu()..paketli = true, genislik: en, yukseklik: 1385);
    }

    testWidgets('sekmeler ve menü sayfaları · en ${en.round()}', (t) async {
      final m = await hazirla(t);
      for (var i = 0; i < 5; i++) {
        m.sekmeGit(i);
        await bekle(t);
        await _tara(t, en, 'sekme $i');
      }
      for (final x in MenuSayfasi.values) {
        m.menuyeGit(x);
        await bekle(t);
        await _tara(t, en, 'menü ${x.name}');
      }
    });

    testWidgets('soru ve deneme; seçim durur · en ${en.round()}', (t) async {
      final m = await hazirla(t);
      Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 1)));
      await bekle(t);
      await t.tap(find.text('b'));
      await bekle(t, 2);
      await _tara(t, en, 'soru');
      expect(find.text('Seçimin: B'), findsOneWidget, reason: 'pencere kısalıp uzayınca seçim durmalı');
      Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => DenemeEkrani(model: m, plan: const DenemePlani(adet: 2, sureDk: 20))));
      await bekle(t);
      await _tara(t, en, 'deneme');
      await t.pumpWidget(const SizedBox());
    });
  }
}
