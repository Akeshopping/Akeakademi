// Aşama 2 · Açılış sahneleri: varsayılan değişmez, seçim saklanır, geçilebilir, hareket azaltmada oynamaz. Widget testi; gerçek cihaz kanıtı DEĞİLDİR.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/acilis.dart';
import 'package:ake_akademi/ui/acilis_sahneleri.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ekran, gorunurDokun;
import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

Future<UygulamaModeli> _model(Map<String, String> ayar) async {
  final api = AkeApi(taban: 'https://test.ake', istemci: SahteSunucu().istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar(ayar))..magaza = SahteMagaza();
  await m.baslat();
  return m;
}

void main() {
  setUpAll(fontlariYukle);

  test('varsayılan bugünkü açılıştır; bozuk kayıt da ona döner', () async {
    expect((await _model({})).acilisTur, 'ake');
    expect((await _model({'acilis_tur': 'esik'})).acilisTur, 'ake', reason: 'Eşik Kapısı görsel onaya kadar seçilemez');
    expect((await _model({'acilis_tur': 'iz'})).acilisTur, 'iz');
    expect([for (final (k, _) in kAcilisTurleri) k], ['ake', 'iz', 'yogunlas', 'sayfa']);
  });

  for (final (tur, ad) in kAcilisTurleri.skip(1)) {
    testWidgets('$ad: oynar, kendiliğinden biter, altındaki ekran kullanılabilir', (t) async {
      ekran(t, 390);
      final m = await _model({'acilis_tur': tur});
      expect(m.acilisOynat, isTrue);
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.pump();
      expect(find.byType(AcilisSahnesi), findsOneWidget);
      expect(find.byType(AcilisKatmani), findsNothing);
      for (var i = 0; i < 16; i++) {
        await t.pump(const Duration(milliseconds: 200));
        expect(t.takeException(), isNull);
      }
      expect(find.byType(AcilisSahnesi), findsOneWidget);
      await t.tap(find.byKey(const ValueKey('sekme-4')));
      await t.pump();
      expect(m.sekme, 4, reason: 'sahne dokunuşu engellemez');
      await t.pump(const Duration(seconds: 1));
      await t.pump();
      expect(find.byType(AcilisSahnesi), findsNothing);
      expect(m.acilisOynat, isFalse);
      expect(await m.ayar.oku('acilis_goruldu'), '1');
    });
  }

  testWidgets('"Animasyonu geç" hemen bitirir; Ayarlar\'dan seçim saklanır ve önizlenir', (t) async {
    ekran(t, 390, yukseklik: 5000);
    final m = await _model({'acilis_tur': 'sayfa'});
    await t.pumpWidget(AkeUygulamasi(model: m));
    await t.pump();
    await t.tap(find.byKey(const ValueKey('acilis-gec')));
    await t.pump();
    expect(find.byType(AcilisSahnesi), findsNothing);
    m.menuyeGit(MenuSayfasi.ayarlar);
    await t.pumpAndSettle();
    await gorunurDokun(t, find.byKey(const ValueKey('acilis-tur-yogunlas')));
    expect(await m.ayar.oku('acilis_tur'), 'yogunlas');
    expect(find.byType(AcilisSahnesi), findsNothing, reason: 'seçim anında oynatmaz');
    await t.ensureVisible(find.byKey(const ValueKey('acilis-onizle')));
    await t.tap(find.byKey(const ValueKey('acilis-onizle')));
    await t.pump();
    expect(find.byKey(const ValueKey('acilis-sahne-yogunlas')), findsOneWidget);
    await t.pump(const Duration(seconds: 4));
    await t.pump();
    expect(find.byType(AcilisSahnesi), findsNothing);
  });

  testWidgets('hareket azaltılmışsa hiçbir sahne oynamaz', (t) async {
    ekran(t, 390);
    t.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(t.platformDispatcher.clearAccessibilityFeaturesTestValue);
    final m = await _model({'acilis_tur': 'iz'});
    await t.pumpWidget(AkeUygulamasi(model: m));
    await t.pump();
    await t.pump();
    expect(find.byType(AcilisSahnesi), findsNothing);
    expect(m.acilisOynat, isFalse);
    m
      ..hareket = 'azalt'
      ..acilisOnizle();
    expect(m.acilisOynat, isFalse);
  });

  testWidgets('dar ekran, yatay ve 2× yazıda taşma yok', (t) async {
    addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
    for (final (w, h, o) in [(320.0, 568.0, 2.0), (844.0, 390.0, 1.0), (1180.0, 820.0, 1.0)]) {
      t.platformDispatcher.textScaleFactorTestValue = o;
      ekran(t, w, yukseklik: h);
      await t.pumpWidget(AkeUygulamasi(key: UniqueKey(), model: await _model({'acilis_tur': 'sayfa'})));
      await t.pump(const Duration(milliseconds: 900));
      expect(t.takeException(), isNull, reason: '$w×$h');
      await t.pump(const Duration(seconds: 4));
    }
  });
}
