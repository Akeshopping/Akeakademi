import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/palet.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_sunucu.dart';

UygulamaModeli _model(SahteSunucu s, BellekAyar ayar) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: ayar);
}

void _ekran(WidgetTester t, double genislik, {double yukseklik = 2600}) {
  t.view.physicalSize = Size(genislik, yukseklik);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
}

void main() {
  group('palet jetonları: okunaklılık (WCAG)', () {
    for (final p in akePaletleri) {
      for (final koyu in [false, true]) {
        test('${p.kod} ${koyu ? 'koyu' : 'açık'}: vurgu metni ve düğme yazısı ≥ 4,5', () {
          final t = akeJetonu(koyu: koyu, palet: p.kod);
          expect(akeKontrast(t.mercan, t.kagit), greaterThanOrEqualTo(4.5), reason: 'vurgu / sayfa');
          expect(akeKontrast(t.mercan, t.kart), greaterThanOrEqualTo(4.5), reason: 'vurgu / kart');
          expect(akeKontrast(t.mercanUstu, t.mercan), greaterThanOrEqualTo(4.5), reason: 'düğme yazısı');
          expect(akeKontrast(t.murekkep, t.kagit), greaterThanOrEqualTo(7), reason: 'ana metin');
          expect(akeKontrast(t.murekkep, t.kart), greaterThanOrEqualTo(7));
          expect(akeKontrast(t.mercan, t.ustCubuk), greaterThanOrEqualTo(4.5), reason: 'üst çubukta vurgu');
          for (final z in [t.dogruZemin, t.yanlisZemin, t.uyariZemin]) {
            expect(akeKontrast(t.murekkep, z), greaterThanOrEqualTo(7), reason: 'durum zemininde metin');
          }
          expect(akeKontrast(t.dogru, t.kagit), greaterThanOrEqualTo(4.5));
          expect(akeKontrast(t.yanlis, t.kagit), greaterThanOrEqualTo(4.5));
          expect(akeKontrast(t.uyari, t.kagit), greaterThanOrEqualTo(4.5));
        });
      }
    }

    test('doğru / yanlış / uyarı renkleri her paletle ve özel renkle aynı kalır', () {
      for (final koyu in [false, true]) {
        final taban = akeJetonu(koyu: koyu);
        for (final p in akePaletleri) {
          for (final ozel in <Color?>[null, const Color(0xFF1D6FA5), const Color(0xFFFF0000)]) {
            final t = akeJetonu(koyu: koyu, palet: p.kod, ozel: ozel);
            expect([t.dogru, t.yanlis, t.uyari], [taban.dogru, taban.yanlis, taban.uyari]);
            // Zeminler sayfa rengine karıştırılır (site ile aynı değer); özel renk onları da değiştirmez.
            final p0 = akeJetonu(koyu: koyu, palet: p.kod);
            expect([t.dogruZemin, t.yanlisZemin, t.uyariZemin], [p0.dogruZemin, p0.yanlisZemin, p0.uyariZemin]);
          }
        }
      }
    });

    test('varsayılan palet Baskı Kırmızısı\'dır', () {
      for (final koyu in [false, true]) {
        final yeni = akeJetonu(koyu: koyu), eski = koyu ? AkeTok.koyuTema : AkeTok.acik;
        expect(yeni.mercan, eski.mercan);
        expect(yeni.kagit, eski.kagit);
        expect(yeni.kart, eski.kart);
        expect(yeni.mercanUstu, eski.mercanUstu);
      }
    });

    test('özel renk: çok açık, çok koyu ve saf renklerde de okunaklı kalır', () {
      for (final c in const [Color(0xFFFFFF00), Color(0xFFFFFFFF), Color(0xFF000000), Color(0xFF00FF00), Color(0xFF0000FF), Color(0xFFFF69B4), Color(0xFF1D6FA5)]) {
        for (final p in akePaletleri) {
          for (final koyu in [false, true]) {
            final t = akeJetonu(koyu: koyu, palet: p.kod, ozel: c);
            final ad = '${akeRenkMetni(c)} ${p.kod} ${koyu ? 'koyu' : 'açık'}';
            expect(akeKontrast(t.mercan, t.kagit), greaterThanOrEqualTo(4.5), reason: '$ad vurgu/sayfa');
            expect(akeKontrast(t.mercan, t.kart), greaterThanOrEqualTo(4.5), reason: '$ad vurgu/kart');
            expect(akeKontrast(t.mercanUstu, t.mercan), greaterThanOrEqualTo(4.5), reason: '$ad düğme yazısı');
            expect(akeKontrast(t.mercan, t.ustCubuk), greaterThanOrEqualTo(4.5), reason: '$ad üst çubuk');
          }
        }
      }
    });
  });

  group('renk kodu', () {
    test('geçerli ve geçersiz girdiler', () {
      expect(akeRenkCoz('#1D6FA5'), const Color(0xFF1D6FA5));
      expect(akeRenkCoz('1d6fa5'), const Color(0xFF1D6FA5));
      expect(akeRenkCoz('#abc'), const Color(0xFFAABBCC));
      expect(akeRenkCoz(''), isNull);
      expect(akeRenkCoz(null), isNull);
      expect(akeRenkCoz('#12345'), isNull);
      expect(akeRenkCoz('mavi'), isNull);
      expect(akeRenkMetni(const Color(0xFF1D6FA5)), '#1D6FA5');
    });
  });

  group('cihazda kalıcılık', () {
    test('seçilen palet ve özel renk yeni süreçte (yeni model) geri gelir', () async {
      final depo = BellekAyar({'acilis': 'kapali'});
      final m1 = _model(SahteSunucu(), depo);
      await m1.baslat();
      expect(m1.palet, 'mercan');
      expect(m1.ozelRenk, isNull);
      await m1.paletDegistir('lavanta');
      await m1.ozelRenkAyarla(const Color(0xFF1D6FA5));
      final m2 = _model(SahteSunucu(), depo);
      await m2.baslat();
      expect(m2.palet, 'lavanta');
      expect(m2.ozelRenk, const Color(0xFF1D6FA5));
      await m2.ozelRenkAyarla(null);
      final m3 = _model(SahteSunucu(), depo);
      await m3.baslat();
      expect(m3.palet, 'lavanta', reason: 'özel rengi kaldırmak paleti değiştirmez');
      expect(m3.ozelRenk, isNull);
    });

    test('bozuk kayıt varsayılana düşer, çökmez', () async {
      final m = _model(SahteSunucu(), BellekAyar({'acilis': 'kapali', 'palet': 'yok-boyle', 'ozelrenk': 'zzz'}));
      await m.baslat();
      expect(m.palet, 'mercan');
      expect(m.ozelRenk, isNull);
    });

    test('bu cihaz ayarı sunucuya gitmez (siteyle otomatik eşleşme yok)', () async {
      final s = SahteSunucu();
      final m = _model(s, BellekAyar({'acilis': 'kapali'}));
      await m.baslat();
      final once = s.istekler.length;
      await m.paletDegistir('zumrut');
      await m.ozelRenkAyarla(const Color(0xFF9C4B1F));
      expect(s.istekler.length, once);
    });
  });

  group('Ayarlar → Görünüm', () {
    testWidgets('palet seçilince tema vurgu rengi değişir; 320 dp ve 2x yazıda taşma yok', (t) async {
      _ekran(t, 320);
      t.platformDispatcher.textScaleFactorTestValue = 2.0;
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      final m = _model(SahteSunucu(), BellekAyar({'acilis': 'kapali'}));
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.pumpAndSettle();
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      AkeTok jeton() => Theme.of(t.element(find.byType(Scaffold).first)).extension<AkeTok>()!;
      final once = jeton().mercan;
      await t.scrollUntilVisible(find.byKey(const ValueKey('palet-zumrut')), 300, scrollable: find.byType(Scrollable).first);
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('palet-zumrut')));
      await t.pumpAndSettle();
      expect(m.palet, 'zumrut');
      expect(jeton().mercan, isNot(once));
      expect(jeton().mercan, akeJetonu(koyu: jeton().koyu, palet: 'zumrut').mercan);
      expect(t.takeException(), isNull);
    });

    testWidgets('özel renk önerisi ve geçersiz kod: öneri uygulanır, geçersiz kod hata gösterir ve değişiklik yapmaz', (t) async {
      _ekran(t, 390);
      final m = _model(SahteSunucu(), BellekAyar({'acilis': 'kapali'}));
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.pumpAndSettle();
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      await t.ensureVisible(find.byKey(const ValueKey('ozel-ac')));
      await t.tap(find.byKey(const ValueKey('ozel-ac')));
      await t.pumpAndSettle();
      await t.ensureVisible(find.byKey(const ValueKey('ozel-Deniz mavisi')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('ozel-Deniz mavisi')));
      await t.pumpAndSettle();
      expect(m.ozelRenk, const Color(0xFF1D6FA5));
      await t.ensureVisible(find.byKey(const ValueKey('ozel-hex')));
      await t.enterText(find.byKey(const ValueKey('ozel-hex')), 'mavi');
      await t.ensureVisible(find.byKey(const ValueKey('ozel-uygula')));
      await t.tap(find.byKey(const ValueKey('ozel-uygula')));
      await t.pumpAndSettle();
      expect(find.textContaining('#RRGGBB'), findsOneWidget);
      expect(m.ozelRenk, const Color(0xFF1D6FA5), reason: 'geçersiz kod mevcut rengi bozmaz');
      await t.ensureVisible(find.byKey(const ValueKey('ozel-kaldir')));
      await t.tap(find.byKey(const ValueKey('ozel-kaldir')));
      await t.pumpAndSettle();
      expect(m.ozelRenk, isNull);
      expect(t.takeException(), isNull);
    });

    testWidgets('ekran okuyucu: palet seçenekleri seçili durumu söyler', (t) async {
      _ekran(t, 390);
      final tutamak = t.ensureSemantics();
      final m = _model(SahteSunucu(), BellekAyar({'acilis': 'kapali'}));
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.pumpAndSettle();
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      expect(find.bySemanticsLabel(RegExp(r'Renk paleti: Baskı Kırmızısı.*Seçili')), findsOneWidget);
      expect(find.bySemanticsLabel(RegExp(r'Renk paleti: Sedir Yeşili(?!.*Seçili)')), findsOneWidget);
      tutamak.dispose();
    });
  });
}
