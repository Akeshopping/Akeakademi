// Emülatörde GERÇEK uygulama kodu: "Soru çöz" ekranında 3/5/10 seçici + hak paneli. Sunucu = test/sahte_sunucu.dart (TEST VERİSİ; gerçek hesap/Preview değil).
// Çalıştırma: flutter drive --driver=test_driver/integration_test.dart --target=integration_test/secici_test.dart -d <emülatör> --dart-define=AKE_BUILD=<yapı>
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/test_ayari.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

import '../test/sahte_sunucu.dart';

Map<String, dynamic> _ozet() => {
      'toplam': 30,
      'dersler': {
        'mat': {
          'toplam': 30,
          'konular': {
            'Sayılar': {'toplam': 20, 'zorluk': {'1': 6, '2': 8, '3': 6}},
            'Rasyonel sayılar': {'toplam': 10, 'zorluk': {'1': 3, '2': 4, '3': 3}},
          },
        },
      },
    };

UygulamaModeli _model(SahteSunucu s) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
}

/// Yan gezinmenin (tablet/yatay) kaydırıcısı hariç sayfa kaydırıcısı.
Finder sayfaKaydirici() {
  // Yan gezinme ağaçta sayfadan ÖNCE gelir: onun kaydırıcıları atlanır (telefonda k=0 → eski davranışın aynısı).
  final k = find.descendant(of: find.byKey(const ValueKey('yan-gezinme')), matching: find.byType(Scrollable)).evaluate().length;
  return find.byType(Scrollable).at(k);
}

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  Future<void> yuru(WidgetTester t, {required int kalan, required String ad}) async {
    await binding.convertFlutterSurfaceToImage();
    final s = SahteSunucu()
      ..kalanSoruHak = kalan
      ..ozetOzel = _ozet();
    final m = _model(s);
    await m.baslat();
    await t.pumpWidget(AkeUygulamasi(model: m));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const ValueKey('sekme-1')));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('ayar-baslik')), findsOneWidget, reason: 'seçici, ders seçmeden önce görünmeli');
    expect(find.byKey(const ValueKey('adet-3')), findsOneWidget);
    expect(find.byKey(const ValueKey('adet-5')), findsOneWidget);
    expect(find.byKey(const ValueKey('adet-10')), findsOneWidget);
    // ignore: avoid_print
    print('YAPI_NO=$kYapiNo');
    await binding.takeScreenshot('$ad-1-soru-coz-secici');
    await t.tap(find.byKey(const ValueKey('adet-5')));
    await t.pumpAndSettle();
    await binding.takeScreenshot('$ad-2-soru-coz-5-secili');
    await t.tap(find.text('TYT'));
    await t.pumpAndSettle();
    await t.scrollUntilVisible(find.text('Matematik'), 200, scrollable: sayfaKaydirici().first);
    await t.drag(sayfaKaydirici().first, const Offset(0, -220)); // alt gezinme çubuğunun altında kalmasın
    await t.pumpAndSettle();
    await t.tap(find.text('Matematik'));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('ayar-baslik')), findsOneWidget);
    await binding.takeScreenshot('$ad-3-konu-listesi-secici');
    expect(t.takeException(), isNull);
  }

  testWidgets('seçici görünür: kalan hak 12', (t) => yuru(t, kalan: 12, ad: 'hak12'));
  testWidgets('seçici görünür, hak 0: başlatma pasif ve sebep yazılı', (t) async {
    await yuru(t, kalan: 0, ad: 'hak0');
    expect(find.byKey(const ValueKey('ayar-hak-bitti')), findsOneWidget);
  });
}
