// Ortak örnekler · UYGULAMA tarafı: tests/ortak/gelisim.json (site tarafı: tests/ortak-gelisim.test.mjs). İki taraf aynı girdide aynı sonucu vermelidir.
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/veri/hesap_verisi.dart';
import 'package:flutter_test/flutter_test.dart';

final Map<String, dynamic> _o = jsonDecode(File('../tests/ortak/gelisim.json').readAsStringSync()) as Map<String, dynamic>;
List<Map<String, dynamic>> _l(String k) => (_o[k] as List).cast<Map<String, dynamic>>();

void main() {
  group('konu yüzdesi ve zayıf konu (site ile aynı)', () {
    for (final o in _l('konu')) {
      test('${o['ad']}', () {
        final v = HesapVerisi.alanlardan({'stats': {'topic': {'mat|Örnek': o['konu']}}});
        if (o['yuzde'] != null) expect(v.konular.single.yuzde, o['yuzde'], reason: 'yüzde');
        expect(zayifKonular(v.konular).isNotEmpty, o['zayif'], reason: 'zayıf konu');
      });
    }
  });
}
