// "Geri al" düğmeli bildirimler 6 saniye sonra kendiliğinden kapanır. Flutter'ın yeni sürümünde düğmeli bildirim varsayılan olarak HİÇ kapanmıyor (persist);
// uçtan uca test, defterde "Öğrendim" dedikten sonra soru ekranındaki "Cevapla" düğmesinin örtülü kaldığını buldu. Widget testidir, cihaz kanıtı DEĞİLDİR.
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart' show MenuSayfasi;
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac, gorunurDokun;
import 'sahte_sunucu.dart';

Finder _f(String k) => find.byKey(ValueKey(k));

void main() {
  testWidgets('Öğrendim bildirimi 6 saniyede kapanır', (t) async {
    final s = SahteSunucu()
      ..defterIsler = true
      ..belgeler['mistakes'] = {'mistakes': {'q1': {'q': {'id': 'q1', 's': 'mat', 't': 'Sayılar', 'd': 1, 'q': 'Soru?', 'o': ['a', 'b', 'c', 'd', 'e'], 'a': 2, 'x': 'Ç'}, 'n': 1, 'ts': 1000, 'ok': 0, 'learned': false, 'last': 1, 'dk': '2026-12-23'}}}
      ..surumler['mistakes'] = 1;
    final m = await ac(t, s, genislik: 390, yukseklik: 1600, saat: () => DateTime(2026, 12, 23, 10));
    m.menuyeGit(MenuSayfasi.yanlis);
    await t.pumpAndSettle();
    await gorunurDokun(t, _f('defter-ogrendim-q1'));
    await t.pumpAndSettle();
    expect(find.byType(SnackBar), findsOneWidget);
    expect(find.text('Geri al'), findsOneWidget);
    await t.pump(const Duration(seconds: 7));
    await t.pumpAndSettle();
    expect(find.byType(SnackBar), findsNothing);
  });

  testWidgets('görev silme bildirimi 6 saniyede kapanır', (t) async {
    final s = SahteSunucu()..veriAlanlari = {'plan': {'_u': 1, 'plan': {'tasks': [{'id': 'a', 'day': 4, 'text': 'Birinci', 's': 'mat', 'min': 30, 'done': false}]}}};
    final m = await ac(t, s, genislik: 390, yukseklik: 1600, saat: () => DateTime(2026, 12, 11, 10));
    m.menuyeGit(MenuSayfasi.plan);
    await t.pumpAndSettle();
    await gorunurDokun(t, _f('gorev-sil-a'));
    await t.pumpAndSettle();
    expect(_f('plan-silindi'), findsOneWidget);
    await t.pump(const Duration(seconds: 7));
    await t.pumpAndSettle();
    expect(_f('plan-silindi'), findsNothing);
  });

  test('düğmeli her bildirim persist: false taşır', () {
    for (final f in Directory('lib').listSync(recursive: true).whereType<File>().where((f) => f.path.endsWith('.dart'))) {
      final s = f.readAsStringSync();
      expect('persist: false'.allMatches(s).length, 'action: SnackBarAction('.allMatches(s).length, reason: f.path);
    }
  });
}
