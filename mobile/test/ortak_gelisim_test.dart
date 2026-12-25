// Ortak örnekler · UYGULAMA tarafı: tests/ortak/gelisim.json (site tarafı: tests/ortak-gelisim.test.mjs). İki taraf aynı girdide aynı sonucu vermelidir.
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/veri/gelisim_kurallari.dart';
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
        expect(isiBasamagi(o['yuzde'] == null ? null : v.konular.single.yuzde), o['isi'], reason: 'ısı rengi');
      });
    }
  });

  group('çalışma serisi (site ile aynı)', () {
    for (final o in _l('seri')) {
      test('${o['ad']}', () {
        final a = (o['simdi'] as List).cast<int>(), g = o['gunluk'] as Map<String, dynamic>;
        final v = HesapVerisi.alanlardan({'stats': {'daily': {for (final e in g.entries) e.key: {'q': e.value, 'c': 0, 'fm': 25}}}});
        final s = seriHesapla(v.gunluk, DateTime(a[0], a[1], a[2], a[3]));
        expect((s.gun, s.korunan, s.korumaHazir).toString(), (o['n'], o['koprulu'], o['hazir']).toString());
      });
    }
  });

  group('net tahmini (site ile aynı)', () {
    for (final o in _l('tahmin')) {
      test('${o['ad']}', () {
        final v = HesapVerisi.alanlardan({
          'profile': {'profile': {'examDate': o['sinav']}},
          'exams': {'exams': [for (final (i, d) in (o['denemeler'] as List).cast<List>().indexed) {'id': '$i', 'kind': 'exam', 'type': d[0], 'date': d[1], 'd': d[2], 'y': d[3], 'b': d[4], 'net': (d[2] as num) - (d[3] as num) / 4}]},
        });
        final r = netTahmini(v.denemeler, v.sinavTarihi, DateTime.fromMillisecondsSinceEpoch(o['simdiMs'] as int)), b = (o['sonuc'] as List).cast<Map<String, dynamic>>();
        expect(r.length, b.length);
        for (final (i, x) in r.indexed) {
          expect(x.yeter, b[i]['yeter'], reason: 'yeterli veri');
          expect((x.tur, x.adet, x.tam), (b[i]['tur'], b[i]['adet'], b[i]['tam']));
          expect(x.simdi, closeTo((b[i]['simdi'] as num).toDouble(), 1e-5));
          expect(x.tahmin, closeTo((b[i]['tahmin'] as num).toDouble(), 1e-5));
          expect(x.hafta, closeTo((b[i]['hafta'] as num).toDouble(), 1e-5));
        }
      });
    }
  });
}
