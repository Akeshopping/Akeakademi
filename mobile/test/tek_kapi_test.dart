// Avlu kapısında tek kemer ve tek hareketli kapı: duvar görselinde kemerin içi boştur, kapı karesinin saydam yerinden doğrudan avlu görünür.
// (Duvara işlenmiş yarı açık sabit kapı, hareketli kapı açılınca arkadan görünüyordu.) Görseller site ile aynı dosyalardır.
import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter_test/flutter_test.dart';

Future<(ByteData, int, int)> _oku(String yol) async {
  final k = await (await ui.instantiateImageCodec(File(yol).readAsBytesSync())).getNextFrame();
  return ((await k.image.toByteData())!, k.image.width, k.image.height);
}

void main() {
  // metre: duvar −8,1…3,3 · kapı karesi −2,5…1,3 (acilis.js ve KapiSahne ile aynı); karenin yumuşak kenarı sayılmaz
  const sol = -8.1, en = 11.4, kx0 = -2.5, ken = 3.8;
  for (final t in ['acik', 'koyu']) {
    testWidgets('$t tema: hiçbir karede hareketli kapının arkasında ikinci kapı yok', (w) async {
      await w.runAsync(() async {
        final (d, dw, dh) = await _oku('assets/avlu/duvar-$t.webp');
        int duvar(double x, double y) => d.getUint8(((y * dh).floor() * dw + ((x - sol) / en * dw).floor()) * 4 + 3);
        for (var i = 0; i < 24; i++) {
          final (k, kw, kh) = await _oku('assets/avlu/kapi-$t-${'$i'.padLeft(2, '0')}.webp');
          var acik = 0, dolu = 0;
          for (var x = -1.7; x < .65; x += .01) {
            for (var y = .02; y < .98; y += .005) {
              if (k.getUint8(((y * kh).floor() * kw + ((x - kx0) / ken * kw).floor()) * 4 + 3) > 8) continue;
              acik++;
              if (duvar(x, y) > 0) dolu++;
            }
          }
          expect(dolu, 0, reason: 'kare $i: açıklıkta $dolu/$acik noktada duvar görselinden kapı görünüyor');
          if (i == 23) expect(acik, greaterThan(5000), reason: 'tam açık karede avlu geniş görünür');
        }
      });
    });
  }

  test('site ve uygulama aynı duvar, avlu ve kapı dosyalarını kullanır', () {
    for (final t in ['acik', 'koyu']) {
      for (final a in ['duvar-$t', 'avlu-$t', for (var i = 0; i < 24; i++) 'kapi-$t-${'$i'.padLeft(2, '0')}']) {
        expect(File('assets/avlu/$a.webp').readAsBytesSync(), File('../icons/avlu/$a.webp').readAsBytesSync(), reason: a);
      }
    }
  });

  test('açılışın yüzeyleri siteninkiyle aynıdır ve saydam değildir (yavaş tablette saydam WebP on kat geç açılıyordu)', () {
    for (final t in ['acik', 'koyu']) {
      for (final a in [for (final g in ['dar', 'genis']) ...['esik-duvar-$g', 'esik-avlu-$g'], 'esik-zemin', 'esik-kanat', 'saat-isik', 'saat-golge', 'siva-isik', 'siva-golge', 'masa']) {
        final d = File('assets/avlu/$a-$t.webp').readAsBytesSync();
        expect(d, File('../icons/avlu/$a-$t.webp').readAsBytesSync(), reason: '$a-$t');
        expect(String.fromCharCodes(d.sublist(12, 16)), 'VP8 ', reason: '$a-$t: yalın, saydamsız WebP');
      }
    }
  });
}
