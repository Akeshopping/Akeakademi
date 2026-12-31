// Cihaz testindeki taşma ölçümü (integration_test/tasma.dart) gerçek taşmayı bulur, sağlam ekranda susar.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import '../integration_test/tasma.dart';
import 'ozellik_test.dart' show ac;
import 'sahte_sunucu.dart';

void main() {
  testWidgets('taşan satır ve sütun bulunur; kapalı sekmedeki sayılmaz', (t) async {
    Widget k(Widget w) => Directionality(textDirection: TextDirection.ltr, child: Center(child: SizedBox(width: 100, height: 40, child: w)));
    await t.pumpWidget(k(const Row(children: [SizedBox(width: 70), SizedBox(width: 50)])));
    expect(t.takeException(), isNotNull, reason: 'Flutter da taşma der');
    expect(tasma(), contains('satır 20.0 dp'));
    await t.pumpWidget(k(const ExcludeSemantics(child: Column(children: [SizedBox(height: 30), SizedBox(height: 25)]))));
    expect(t.takeException(), isNotNull);
    expect(tasma(), contains('sütun 15.0 dp'));
    await t.pumpWidget(k(const IndexedStack(children: [SizedBox(), Row(children: [SizedBox(width: 200)])])));
    expect(t.takeException(), isNull);
    expect(tasma(), isNull);
    await t.pumpWidget(k(const Row(children: [SizedBox(width: 60), SizedBox(width: 40)])));
    expect(tasma(), isNull);
  });

  testWidgets('uygulamanın ekranlarında taşma yok', (t) async {
    final m = await ac(t, SahteSunucu()..paketli = true, genislik: 375, yukseklik: 667);
    for (var i = 0; i < 4; i++) {
      m.sekmeGit(i);
      await t.pumpAndSettle();
      expect(tasma(), isNull, reason: 'sekme $i');
    }
    for (final x in MenuSayfasi.values) {
      m.menuyeGit(x);
      await t.pumpAndSettle();
      expect(tasma(), isNull, reason: x.name);
    }
    await t.pumpWidget(const SizedBox());
  });
}
