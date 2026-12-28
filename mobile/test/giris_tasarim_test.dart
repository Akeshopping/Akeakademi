// GİRİŞ + AÇILIŞ · AKE Rotası (SAHTE sunucu; widget render, emülatör/cihaz DEĞİL).
// Gerçek e-posta kodu, hesap ve oturum davranışı değişmedi; yalnız yerleşim, odak, geri dönüş ve açılış politikası sınanır.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/acilis.dart';
import 'package:ake_akademi/ui/giris.dart' show AcilisEkrani;
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter/semantics.dart' show SemanticsFlag;
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ekran;
import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

UygulamaModeli _model(SahteSunucu s, BellekAyar ayar, {bool oturum = false}) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(oturum ? SahteSunucu.anahtar : null));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: ayar)..magaza = SahteMagaza();
}

Future<UygulamaModeli> _ac(WidgetTester t, {double w = 390, double h = 844, double olcek = 1, BellekAyar? ayar}) async {
  ekran(t, w, yukseklik: h);
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  final m = _model(SahteSunucu(), ayar ?? BellekAyar({'acilis': 'kapali'}));
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.pump(const Duration(milliseconds: 300));
  return m;
}

void main() {
  group('Açılış politikası: tam animasyon yalnız ilk açılışta', () {
    test('ilk açılış: oynar; bitince "görüldü" yazılır ve sonraki açılışta oynamaz', () async {
      final ayar = BellekAyar();
      final m1 = _model(SahteSunucu(), ayar);
      await m1.ayarlariYukle();
      expect(m1.acilisOynat, isTrue);
      m1.acilisBitti();
      await Future<void>.delayed(Duration.zero);
      expect(await ayar.oku('acilis_goruldu'), '1');

      final m2 = _model(SahteSunucu(), ayar);
      await m2.ayarlariYukle();
      expect(m2.acilisOynat, isFalse, reason: 'tekrar gelen kullanıcı animasyon beklemez');
    });

    test("'acilis' = 'kapali' her zaman kapatır (kullanıcı seçimi korunur)", () async {
      final m = _model(SahteSunucu(), BellekAyar({'acilis': 'kapali'}));
      await m.ayarlariYukle();
      expect(m.acilisOynat, isFalse);
    });

    testWidgets('ilk açılışta "Geç" görünür; dokununca biter ve giriş ekranı kalır', (t) async {
      final m = await _ac(t, ayar: BellekAyar({'acilis_tur': 'ake'})); // yeni kullanıcının varsayılanı artık Eşik Kapısı: acilis_sahneleri_test.dart
      expect(find.byType(AcilisKatmani), findsOneWidget);
      expect(find.text('Animasyonu geç'), findsOneWidget);
      await t.tap(find.text('Animasyonu geç'));
      await t.pump(const Duration(milliseconds: 400));
      await t.pump(const Duration(milliseconds: 400));
      expect(m.acilisOynat, isFalse);
      expect(find.text('Ücretsiz başla'), findsOneWidget);
    });

    testWidgets('hareketi azalt açıkken animasyon çizilmez; giriş ekranı sabit görünür', (t) async {
      t.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(disableAnimations: true);
      addTearDown(t.platformDispatcher.clearAccessibilityFeaturesTestValue);
      await _ac(t, ayar: BellekAyar());
      await t.pump(const Duration(milliseconds: 500));
      expect(find.text('Animasyonu geç'), findsNothing);
      expect(find.text('Ücretsiz başla'), findsOneWidget);
    });
  });

  group('Giriş ekranı: yerleşim ve akış', () {
    testWidgets('320×640 ×1: tam başlık ve "Ücretsiz başla" ilk ekranda; düğme ≥48', (t) async {
      await _ac(t, w: 320, h: 640);
      expect(find.text('Soru bankası, denemeler ve kişisel çalışma planı.'), findsOneWidget);
      final r = t.getRect(find.byKey(const ValueKey('giris-baslat')));
      expect(r.height, greaterThanOrEqualTo(48));
      expect(r.bottom, lessThanOrEqualTo(640));
      expect(t.takeException(), isNull);
    });

    testWidgets('320×640 ×2: kompakt başlık (açıklama gizli, amblem küçük), eylem erişilebilir, taşma yok', (t) async {
      await _ac(t, w: 320, h: 640, olcek: 2);
      expect(find.text('Soru bankası, denemeler ve kişisel çalışma planı.'), findsNothing);
      expect(t.getSize(find.byKey(const ValueKey('giris-kahraman'))).height, lessThan(640 * 0.6));
      expect(t.getSize(find.byKey(const ValueKey('giris-baslat'))).height, greaterThanOrEqualTo(48));
      await t.ensureVisible(find.byKey(const ValueKey('giris-baslat')));
      await t.tap(find.byKey(const ValueKey('giris-baslat')));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('giris-eposta')), findsOneWidget);
      expect(t.takeException(), isNull);
    });

    testWidgets('e-posta adımı: alan otomatik odaklı, geçersiz adres anlaşılır hata verir, "Geri" karşılamaya döner', (t) async {
      await _ac(t);
      await t.ensureVisible(find.byKey(const ValueKey('giris-baslat')));
      await t.tap(find.byKey(const ValueKey('giris-baslat')));
      await t.pumpAndSettle();
      final alan = t.widget<TextField>(find.byKey(const ValueKey('giris-eposta')));
      expect(alan.autofocus, isTrue);
      await t.enterText(find.byKey(const ValueKey('giris-eposta')), 'yanlis');
      await t.ensureVisible(find.byKey(const ValueKey('giris-kod-gonder')));
      await t.tap(find.byKey(const ValueKey('giris-kod-gonder')));
      await t.pump();
      expect(find.text('E-posta adresi geçerli görünmüyor.'), findsOneWidget);
      await t.ensureVisible(find.byKey(const ValueKey('giris-geri')));
      await t.tap(find.byKey(const ValueKey('giris-geri')));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('giris-baslat')), findsOneWidget);
      expect(find.byKey(const ValueKey('giris-eposta')), findsNothing);
    });

    testWidgets('kod adımı: kısa kod hata verir; "E-postayı değiştir" e-posta adımına döner; başlıklar ekran okuyucuda başlık', (t) async {
      final sem = t.ensureSemantics();
      await _ac(t);
      await t.ensureVisible(find.byKey(const ValueKey('giris-baslat')));
      await t.tap(find.byKey(const ValueKey('giris-baslat')));
      await t.pumpAndSettle();
      await t.enterText(find.byKey(const ValueKey('giris-eposta')), 'ogrenci@ornek.com');
      await t.ensureVisible(find.byKey(const ValueKey('giris-kod-gonder')));
      await t.tap(find.byKey(const ValueKey('giris-kod-gonder')));
      await t.pumpAndSettle();
      expect(find.text('Kodunu gir'), findsOneWidget);
      expect(t.widget<TextField>(find.byKey(const ValueKey('giris-kod'))).autofocus, isTrue);
      expect(t.getSemantics(find.text('Kodunu gir')).hasFlag(SemanticsFlag.isHeader), isTrue);
      await t.enterText(find.byKey(const ValueKey('giris-kod')), '123');
      await t.ensureVisible(find.byKey(const ValueKey('giris-dogrula')));
      await t.tap(find.byKey(const ValueKey('giris-dogrula')));
      await t.pump();
      expect(find.text('Kod 8 haneli.'), findsOneWidget);
      await t.ensureVisible(find.byKey(const ValueKey('giris-baska-eposta')));
      await t.tap(find.byKey(const ValueKey('giris-baska-eposta')));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('giris-eposta')), findsOneWidget);
      sem.dispose();
    });

    testWidgets('oturum süresi dolunca: uyarı görünür, doğrudan e-posta adımı, "Geri" yok', (t) async {
      ekran(t, 390, yukseklik: 844);
      final m = _model(SahteSunucu(), BellekAyar({'acilis': 'kapali'}));
      await t.pumpWidget(MaterialApp(theme: akeTema(koyu: false), home: AcilisEkrani(model: m, oturumBitti: true)));
      await t.pumpAndSettle();
      expect(find.textContaining('Oturumunun süresi doldu'), findsOneWidget);
      expect(find.byKey(const ValueKey('giris-eposta')), findsOneWidget);
      expect(find.byKey(const ValueKey('giris-geri')), findsNothing);
    });
  });
}
