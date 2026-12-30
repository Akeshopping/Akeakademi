// Android tablet emülatöründe GERÇEK döndürme ve bölünmüş ekran (sahte sunucu; gerçek cihaz değil). Pencereyi tool/emulator_tablet_pencere.sh değiştirir:
// test "PENCERE_ISTE_<sıra>_<aşama>" yazar, betik adb ile pencereyi değiştirir, test yeni ölçüyü görünce sürer. Ölçü değişmezse test DÜŞER.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

import '../test/destek/pencere_yuruyusu.dart';

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  testWidgets('tablet: döndürme ve bölünmüş ekran', (t) async {
    await binding.convertFlutterSurfaceToImage();
    var sira = 0;
    var tamEn = 0.0;
    Size olcu() => t.view.physicalSize / t.view.devicePixelRatio;
    bool uygun(String a, Size b) => switch (a) {
          'dikey' => b.height > b.width && b.width > 700,
          'bolunmus' => tamEn > 0 && b.width < tamEn * 0.7 && b.height > 0,
          _ => b.width > b.height && b.width > 1000,
        };
    await pencereYuruyusu(
      t,
      pencere: (a) async {
        sira++;
        // ignore: avoid_print
        print('PENCERE_ISTE_${sira}_$a');
        final once = olcu();
        bool oldu() => uygun(a, olcu()) && (sira == 1 || olcu() != once); // ilk aşama zaten dikey başlar; sonrakilerde pencere GERÇEKTEN değişmeli
        for (var i = 0; i < 600 && !oldu(); i++) {
          await Future<void>.delayed(const Duration(milliseconds: 100));
          await t.pump(const Duration(milliseconds: 16));
        }
        final b = olcu();
        if (a == 'yatay' || a == 'tam') tamEn = b.width;
        // ignore: avoid_print
        print('PENCERE_OLCU_${sira}_$a=${b.width.toStringAsFixed(1)}x${b.height.toStringAsFixed(1)} yazi=${t.platformDispatcher.textScaleFactor}');
        expect(oldu(), isTrue, reason: '$a istendi, pencere ${b.width}x${b.height}');
      },
      goruntu: (ad) async => binding.takeScreenshot('pencere-$ad'),
    );
  }, timeout: const Timeout(Duration(minutes: 15)));
}
