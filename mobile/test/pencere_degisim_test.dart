// Döndürme ve bölünmüş ekran ölçüleri: WIDGET render'ı (emülatör ya da cihaz DEĞİL). Aynı adımların emülatör koşusu: integration_test/pencere_test.dart.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'destek/pencere_yuruyusu.dart';
import 'gorsel/font_yukle.dart';

void main() {
  setUpAll(fontlariYukle); // gerçek yazı tipleri: varsayılan test yazı tipi her harfi kare çizer, sahte taşma üretir
  for (final olcek in [1.0, 1.5, 2.0]) {
    // 'bolunmus' yatayda yarım (586) ve üçte bir (386) pencere; dikey bölmede yarım yükseklik (820×586).
    for (final (ad, bolunmus) in [('yarım', const Size(586, 820)), ('üçte bir', const Size(386, 820)), ('üst üste', const Size(820, 586))]) {
      testWidgets('tablet penceresi değişir, içerik korunur, taşma yok: $ad, yazı ×$olcek', (t) async {
        t.view.devicePixelRatio = 1;
        t.platformDispatcher.textScaleFactorTestValue = olcek;
        addTearDown(t.view.reset);
        addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
        t.view.physicalSize = const Size(820, 1180);
        await pencereYuruyusu(
          t,
          pencere: (a) async => t.view.physicalSize = switch (a) { 'dikey' => const Size(820, 1180), 'bolunmus' => bolunmus, _ => const Size(1180, 820) },
          goruntu: (_) async {},
        );
      });
    }
  }
}
