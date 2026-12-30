// TABLET YAN GEZİNME + KLAVYE. Gerçek CI kaydı (#84 dd38582, iş 155390160989, emülatör 1180 dp / 1,5× yazı):
//   mantıksal 1180.0×760.0, dpr 1.3, "41-soru-ara-acik" adımında RenderFlex 41 px alttan taştı (tam widget zinciri loga YAZILMADI).
// Gerçek logda OLMAYAN ölçüler (klavye yüksekliği, üst/alt güvenli alan) TAHMİNDİR: #75'teki önceki emülatör kaydından (klavye 487, üst 32) alındı
// ve 0..487 arası taranır. Bu dosya widget render'dır; emülatör/cihaz kanıtı DEĞİLDİR.
// Amaç: (1) yan gezinme klavye/yazı ölçeği/genişlik kombinasyonlarında taşmaz, (2) yan menü ile sayfa kaydırıcısı karışmaz,
// (3) klavye kapalıyken yan menü kaydırılabilir olmaz (taşma gizlenmiyor, yazı küçültülmüyor, tolerans yok).
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac, sekme;
import 'sahte_sunucu.dart';

String _ayrinti(Object? e) => e is FlutterError ? e.diagnostics.map((d) => d.toStringDeep()).join('\n') : '$e';

/// (genişlik, yükseklik) mantıksal dp: 1180×760 ve 820×1120 gerçek CI günlüğünden (CIHAZ_MANTIKSAL_GENISLIK satırı); 1181.6×760.9 #75 kaydından.
const _olculer = [Size(1180, 760), Size(820, 1120), Size(1181.6, 760.9), Size(1180, 820)];

Future<void> _hazirla(WidgetTester t, Size olcu, double olcek) async {
  await ac(t, SahteSunucu(), genislik: olcu.width, yukseklik: olcu.height);
  t.view.padding = const FakeViewPadding(top: 32); // TAHMİN (üst güvenli alan)
  t.view.viewPadding = const FakeViewPadding(top: 32);
  addTearDown(t.view.resetPadding);
  addTearDown(t.view.resetViewPadding);
  addTearDown(t.view.resetViewInsets);
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  await sekme(t, 1);
  await t.tap(find.byKey(const ValueKey('soru-sekme-1')));
  await t.pumpAndSettle();
  await t.enterText(find.byKey(const ValueKey('ara-girdi')), 'asal sayı');
  await t.pumpAndSettle();
}

/// Yan menünün kaydırıcısı: 'yan-gezinme-kaydir' anahtarlı SingleChildScrollView'un TEK Scrollable'ı (yoksa/birden fazlaysa test düşer).
ScrollableState _yanKaydirici(WidgetTester t) {
  final anahtar = find.byKey(const ValueKey('yan-gezinme-kaydir'));
  expect(anahtar, findsOneWidget, reason: 'yan menü kaydırıcısı (yan-gezinme-kaydir) yok');
  final f = find.descendant(of: anahtar, matching: find.byType(Scrollable));
  expect(f, findsOneWidget);
  return t.state<ScrollableState>(f);
}

/// Sayfa gövdesinin kaydırıcısı: arama alanının EN YAKIN Scrollable atası (tahmin değil, bağlam ağacından).
ScrollableState _sayfaKaydirici(WidgetTester t) {
  final s = t.element(find.byKey(const ValueKey('ara-girdi'))).findAncestorStateOfType<ScrollableState>();
  expect(s, isNotNull, reason: 'arama alanının kaydırıcı atası yok');
  return s!;
}

void main() {
  for (final olcek in [1.0, 1.5]) {
    for (final olcu in _olculer) {
      testWidgets('TASMA-TARAMASI · Tablet ${olcu.width}×${olcu.height} yazı ×$olcek · klavye 0→487→0 yan gezinme taşmaz', (t) async {
        await _hazirla(t, olcu, olcek);
        for (final k in [0.0, 150.0, 300.0, 487.0, 300.0, 0.0]) {
          t.view.viewInsets = FakeViewPadding(bottom: k);
          await t.pump(const Duration(milliseconds: 16));
          final a = t.takeException();
          expect(a, isNull, reason: 'taşma (klavye=$k, ara kare)\n${_ayrinti(a)}');
          await t.pumpAndSettle();
          final b = t.takeException();
          expect(b, isNull, reason: 'taşma (klavye=$k, yerleşmiş)\n${_ayrinti(b)}');
        }
      });
    }
  }

  for (final olcek in [1.0, 1.5]) {
    testWidgets('1180×760 yazı ×$olcek · klavye KAPALI: yan menü kaydırılabilir değil (taşma kaydırmayla gizlenmiyor)', (t) async {
      await _hazirla(t, const Size(1180, 760), olcek);
      expect(_yanKaydirici(t).position.maxScrollExtent, 0.0, reason: 'klavye yokken 5 sekme sığmalı');
      expect(t.takeException(), isNull);
    });

    testWidgets('1180×760 yazı ×$olcek · klavye 487 AÇIK: yan menü ve sayfa kaydırıcısı birbirinden bağımsız', (t) async {
      await _hazirla(t, const Size(1180, 760), olcek);
      t.view.viewInsets = const FakeViewPadding(bottom: 487);
      await t.pumpAndSettle();
      expect(t.takeException(), isNull);

      final yan = _yanKaydirici(t);
      final sayfa = _sayfaKaydirici(t);
      // Gerçekten FARKLI kaydırıcılar: durum, konum, bağlam ağacı (yan menü sekmesi sayfa kaydırıcısının içinde değil, arama alanı yan menününkinde değil).
      expect(identical(yan, sayfa), isFalse, reason: 'yan menü ve sayfa AYNI kaydırıcı');
      expect(identical(yan.position, sayfa.position), isFalse, reason: 'iki kaydırıcı aynı konumu paylaşıyor');
      expect(yan.widget.axis, Axis.vertical);
      expect(sayfa.widget.axis, Axis.vertical);
      final sekme0 = find.byKey(const ValueKey('sekme-0'));
      expect(sekme0, findsOneWidget);
      expect(identical(t.element(sekme0).findAncestorStateOfType<ScrollableState>(), yan), isTrue, reason: 'sekme-0 yan menü kaydırıcısında değil');
      expect(find.descendant(of: find.byWidget(sayfa.widget), matching: sekme0), findsNothing, reason: 'yan menü sekmesi sayfa kaydırıcısının içinde');
      expect(find.descendant(of: find.byWidget(yan.widget), matching: find.byKey(const ValueKey('ara-girdi'))), findsNothing, reason: 'arama alanı yan menü kaydırıcısının içinde');
      expect(yan.position.maxScrollExtent, greaterThan(0), reason: 'klavye açıkken yan menü kaydırılabilir olmalı');
      final yan0 = yan.position.pixels, sayfa0 = sayfa.position.pixels;

      await t.drag(find.byWidget(yan.widget), const Offset(0, -80)); // yan menüyü kaydır
      await t.pumpAndSettle();
      expect(yan.position.pixels, greaterThan(yan0), reason: 'yan menü kaymadı');
      expect(sayfa.position.pixels, sayfa0, reason: 'yan menü kaydırması sayfayı da kaydırdı');

      final yan1 = yan.position.pixels;
      await t.drag(find.byWidget(sayfa.widget), const Offset(0, -80)); // sayfayı kaydır
      await t.pumpAndSettle();
      expect(yan.position.pixels, yan1, reason: 'sayfa kaydırması yan menüyü de kaydırdı');
      expect(t.takeException(), isNull);
    });
  }
}
