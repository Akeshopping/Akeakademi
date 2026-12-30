// Avlu kapısında tek kemer ve tek hareketli kapı: duvar görselinde kemerin içi boştur, kapı karesinin saydam yerinden doğrudan avlu görünür.
// (Duvara işlenmiş yarı açık sabit kapı, hareketli kapı açılınca arkadan görünüyordu.) Görseller site ile aynı dosyalardır.
import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:ake_akademi/ui/acilis_sahneleri.dart' show saydamBirlestir;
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

  // Açılış kapıyı ve duvarı saydamsız çift dosyadan okur (yavaş tablette saydam WebP on kat geç açılıyor); ekranda aynı görüntü çıkmalıdır.
  for (final t in ['acik', 'koyu']) {
    testWidgets('$t tema: açılışın birleştirilmiş görüntüsü site dosyasıyla aynıdır', (w) async {
      await w.runAsync(() async {
        for (final (ad, boy) in [for (var i = 0; i < 24; i++) ('kapi-$t-${'$i'.padLeft(2, '0')}', 798), ('duvar-$t', 876)]) {
          final (asil, en, b) = await _oku('assets/avlu/$ad.webp');
          expect(b, boy, reason: ad);
          final k = await (await ui.instantiateImageCodec(File('assets/avlu/cift/$ad.webp').readAsBytesSync())).getNextFrame();
          expect((k.image.width, k.image.height), (en, (boy + 15) ~/ 16 * 32), reason: ad);
          final y = saydamBirlestir(k.image, boy), yeni = (await y.toByteData())!;
          expect((y.width, y.height), (en, boy), reason: ad);
          var renk = 0, saydamlik = 0, n = 0, enCok = 0;
          for (var i = 0; i < en * boy * 4; i += 4 * 7) {
            for (var j = 0; j < 4; j++) {
              final f = (asil.getUint8(i + j) - yeni.getUint8(i + j)).abs();
              if (j == 3) saydamlik += f; else renk += f; // ignore: curly_braces_in_flow_control_structures
              if (f > enCok) enCok = f;
            }
            n++;
          }
          expect(renk / n / 3, lessThan(2), reason: '$ad: renk farkı (255 üzerinden ortalama)');
          expect(saydamlik / n, lessThan(1.5), reason: '$ad: saydamlık farkı');
          expect(enCok, lessThan(40), reason: '$ad: en büyük tek nokta farkı');
          y.dispose();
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
}
