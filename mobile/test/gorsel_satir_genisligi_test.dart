// Okuma satırı genişliği: tablet/geniş ekranda soru ve şıklar tüm ekran boyunca uzamaz (okunabilir satır uzunluğu).
// SAHTE sunucu + widget testi: gerçek tablet/telefonda görülmedi.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_sunucu.dart';

Future<double> _secenekGenisligi(WidgetTester t, double w, double h) async {
  t.view.physicalSize = Size(w, h);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
  final s = SahteSunucu();
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
  await m.baslat();
  await t.pumpWidget(MaterialApp(theme: akeTema(koyu: false), home: SoruEkrani(model: m, ders: 'mat', konu: 'Sayılar')));
  await t.pumpAndSettle();
  final satir = find.byWidgetPredicate((x) => x.runtimeType.toString() == '_SecenekSatiri');
  expect(satir, findsWidgets);
  return t.getSize(satir.first).width;
}

void main() {
  testWidgets('telefon (390): şık satırı ekranı doldurur (ölçüt değişmedi)', (t) async {
    final g = await _secenekGenisligi(t, 390, 844);
    expect(g, greaterThan(330));
  });

  testWidgets('tablet dikey (820) ve yatay (1180): şık satırı en çok 760 dp (≈ 70-80 karakter satır)', (t) async {
    expect(await _secenekGenisligi(t, 820, 1180), lessThanOrEqualTo(760));
    expect(await _secenekGenisligi(t, 1180, 820), lessThanOrEqualTo(760));
  });
}
