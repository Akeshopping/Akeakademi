import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

/// Giriş-çıkış denetimi: büyük yazı, dar ekran, koyu tema, klavye ve hareketi azalt ayarlarında HER ekran taşmadan çizilir.
/// Başarısız olan ekranlar tek bir raporda adıyla listelenir (ilk hatada durmaz).
UygulamaModeli _model(SahteSunucu s, {String? anahtar}) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(anahtar));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}))..magaza = SahteMagaza();
}

void _ekran(WidgetTester t, double g, double y) {
  t.view.physicalSize = Size(g, y);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
}

void _ayarla(WidgetTester t, {required double yazi, required bool koyu, bool hareketAz = false}) {
  t.platformDispatcher.textScaleFactorTestValue = yazi;
  t.platformDispatcher.platformBrightnessTestValue = koyu ? Brightness.dark : Brightness.light;
  if (hareketAz) t.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(disableAnimations: true);
  addTearDown(t.platformDispatcher.clearAllTestValues);
}

String _metin(Object e) => '$e'.split('\n').first;

void main() {
  for (final g in [320.0, 390.0]) {
    for (final yazi in [1.5, 2.0]) {
      for (final koyu in [false, true]) {
        final et = '${g.toInt()} px · yazı ×$yazi · ${koyu ? 'koyu' : 'açık'}';
        testWidgets('DENETİM giriş akışı taşmadan çizilir ($et)', (t) async {
          _ekran(t, g, 640);
          _ayarla(t, yazi: yazi, koyu: koyu);
          final bul = <String>[];
          void kontrol(String nerede) {
            final e = t.takeException();
            if (e != null) bul.add('$nerede: ${_metin(e)}');
          }

          final s = SahteSunucu(), m = _model(s);
          await m.baslat();
          await t.pumpWidget(AkeUygulamasi(model: m));
          await t.pumpAndSettle();
          kontrol('karşılama');
          await t.tap(find.text('Ücretsiz başla'));
          await t.pumpAndSettle();
          kontrol('e-posta formu');
          await t.enterText(find.byType(TextField), 'ogrenci@ornek.com');
          t.view.viewInsets = const FakeViewPadding(bottom: 300); // klavye açık
          addTearDown(t.view.resetViewInsets);
          await t.pumpAndSettle();
          kontrol('e-posta formu + klavye');
          t.view.resetViewInsets();
          await t.tap(find.text('Giriş kodu gönder'));
          await t.pumpAndSettle();
          kontrol('kod formu');
          t.view.viewInsets = const FakeViewPadding(bottom: 300);
          await t.pumpAndSettle();
          kontrol('kod formu + klavye');
          t.view.resetViewInsets();
          await t.enterText(find.byType(TextField), '00000000');
          await t.tap(find.text('Giriş yap'));
          await t.pumpAndSettle();
          kontrol('yanlış kod hatası');
          expect(bul, isEmpty, reason: bul.join('\n'));
        });

        testWidgets('DENETİM uygulama ekranları taşmadan çizilir ($et)', (t) async {
          _ekran(t, g, 780);
          _ayarla(t, yazi: yazi, koyu: koyu);
          final bul = <String>[];
          Future<void> kontrol(String nerede) async {
            await t.pumpAndSettle();
            final e = t.takeException();
            if (e != null) bul.add('$nerede: ${_metin(e)}');
          }

          final s = SahteSunucu()..ilerlemeler['u1'] = {'mat|Sayılar': [7, 3, 0], 'fiz|Optik': [2, 8, 0]};
          final m = _model(s, anahtar: SahteSunucu.anahtar);
          await m.baslat();
          await t.pumpWidget(AkeUygulamasi(model: m));
          await kontrol('ana sayfa');
          for (final (i, ad) in [(1, 'soru çöz'), (2, 'deneme'), (3, 'AI kapısı'), (4, 'menü')]) {
            m.sekmeGit(i);
            await kontrol(ad);
          }
          for (final p in MenuSayfasi.values) {
            m.menuyeGit(p);
            await kontrol('menü/${p.name}');
          }
          s.paketli = true; // AI sohbeti ve paketli Paketler
          m.sekmeGit(3);
          await kontrol('AI sohbeti');
          m.menuyeGit(MenuSayfasi.paket);
          await kontrol('paketler (paketli)');
          expect(bul, isEmpty, reason: bul.join('\n'));
        });
      }
    }
  }

  testWidgets('DENETİM hareketi azalt açıkken tüm sekmeler çizilir', (t) async {
    _ekran(t, 390, 780);
    _ayarla(t, yazi: 1.0, koyu: false, hareketAz: true);
    final s = SahteSunucu();
    final m = _model(s, anahtar: SahteSunucu.anahtar);
    await m.baslat();
    await t.pumpWidget(AkeUygulamasi(model: m));
    await t.pumpAndSettle();
    for (var i = 0; i < 5; i++) {
      m.sekmeGit(i);
      await t.pumpAndSettle();
    }
    expect(t.takeException(), isNull);
  });
}
