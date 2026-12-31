// Günün adımları · UYGULAMA tarafı (ortak örnekler: tests/ortak/gun-adimi.json; site: tests/gun-adimi.test.mjs).
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/veri/gun_adimi.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('5 + 5 + 10: konuda az soru varsa eksiği karışık test tamamlar, ücretsiz toplam 20 kalır', () {
    final o = (jsonDecode(File('../tests/ortak/gun-adimi.json').readAsStringSync()) as Map)['ornekler'] as List;
    for (final Map e in o.cast<Map>()) {
      final stok = (e['stok'] as List).cast<int>(), a = gunAdimi(e['ucretsiz'] as bool, stok);
      expect((a.konu, a.karma), (e['konu'], e['karma']), reason: '$e');
      if (e['ucretsiz'] == true) expect(stok.fold(0, (t, n) => t + (n < 5 ? n : 5)) + a.karma, 20);
    }
  });
}
