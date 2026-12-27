// GENEL GÖRÜNÜM DENETİMİ (27 Aralık): görüntülerden gözle bulunan uyumsuzlukların ölçümü. Widget render'dır; cihaz kanıtı DEĞİLDİR.
import 'dart:ui' show DisplayFeature, DisplayFeatureState, DisplayFeatureType;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ac, bekle;
import 'sahte_sunucu.dart';

DateTime _saat() => DateTime(2026, 12, 11, 10); // Cuma
String _gun(int geri) => DateTime(2026, 12, 11 - geri).toIso8601String().substring(0, 10);

SahteSunucu _sunucu() => SahteSunucu()
  ..paketli = true
  ..veriAlanlari = {
    'stats': {
      'daily': {for (var i = 0; i < 14; i++) _gun(i): {'q': 20 + i, 'c': 12, 'fm': 25}},
      'topic': {'mat|Denklemler': [30, 5], 'fizik|Hareket': [6, 24], 'kimya|Mol': [18, 9]},
    },
    'exams': {
      'exams': [for (var i = 0; i < 3; i++) {'id': 'd$i', 'kind': 'exam', 'title': 'TYT Deneme ${i + 1}', 'date': DateTime(2026, 12, 11 - 6 * i, 12).millisecondsSinceEpoch, 'd': 50 + i, 'y': 20, 'b': 10, 'net': 45.25 + i}],
    },
    'plan': {
      '_u': 1,
      'plan': {
        'tasks': [
          {'id': 'b1', 'day': 4, 'text': 'Türev tekrarı', 's': 'mat', 'min': 45, 'done': false},
          {'id': 'b2', 'day': 5, 'text': 'Paragraf 25 soru', 's': 'turkce', 'min': 30, 'done': false},
        ],
      },
    },
    'profile': {'_u': 1, 'profile': {'name': 'Deniz', 'alan': 'SAY', 'gunluk': 40, 'examDate': '2027-06-19'}},
  };

void _olcek(WidgetTester t, double o) {
  t.platformDispatcher.textScaleFactorTestValue = o;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
}

/// Ekrandaki metinlerde satır sonunda ORTASINDAN bölünen kelimeler ("Bugü|nün", "çözül|en").
List<String> _bolunen() {
  final cikan = <String>[];
  for (final e in find.byType(RichText).evaluate()) {
    final ro = e.renderObject;
    if (ro is! RenderParagraph || !ro.hasSize || ro.size.isEmpty) continue;
    final metin = ro.text.toPlainText();
    for (final m in RegExp(r'[A-Za-zÇĞİÖŞÜçğıöşü]{2,}').allMatches(metin)) {
      final ustler = {for (final k in ro.getBoxesForSelection(TextSelection(baseOffset: m.start, extentOffset: m.end))) k.top.round()};
      if (ustler.length > 1 && !metin.contains('@')) cikan.add('${m[0]} («${metin.length > 40 ? metin.substring(0, 40) : metin}»)');
    }
  }
  return cikan;
}

void main() {
  setUpAll(() async => fontlariYukle());

  group('Büyük yazıda kelime ortadan bölünmez', () {
    for (final (w, h, o) in [(320.0, 640.0, 2.0), (390.0, 844.0, 2.0), (320.0, 640.0, 1.3)]) {
      testWidgets('${w.round()}×${h.round()} yazı ×$o', (t) async {
        _olcek(t, o);
        final m = await ac(t, _sunucu(), genislik: w, yukseklik: h, saat: _saat);
        final kotu = <String>{};
        Future<void> tara(String ad) async {
          await bekle(t);
          for (var k = 0; k < 14; k++) {
            kotu.addAll(_bolunen().map((x) => '$ad: $x'));
            final kaydir = find.byWidgetPredicate((x) => x is Scrollable && x.axisDirection == AxisDirection.down).hitTestable();
            if (kaydir.evaluate().isEmpty) break;
            final p = t.state<ScrollableState>(kaydir.first).position;
            if (p.pixels >= p.maxScrollExtent) break;
            p.jumpTo((p.pixels + 400).clamp(0, p.maxScrollExtent).toDouble());
            await t.pump(const Duration(milliseconds: 100));
          }
        }

        for (var i = 0; i < 4; i++) {
          m.sekmeGit(i);
          await tara('sekme $i');
        }
        for (final x in MenuSayfasi.values) {
          m.menuyeGit(x);
          await tara('menü ${x.name}');
        }
        for (final x in kotu) {
          // ignore: avoid_print
          print('BOLUNEN ${w.round()}x$o $x');
        }
        expect(kotu, isEmpty);
      });
    }
  });

  group('Yatay telefonda yan gezinme', () {
    for (final (ad, w, h, ust, alt) in [('iPhone 16 Pro', 874.0, 402.0, 0.0, 21.0), ('iPhone SE', 667.0, 375.0, 0.0, 0.0), ('Android', 844.0, 390.0, 24.0, 0.0), ('Android kısa', 800.0, 360.0, 24.0, 0.0)]) {
      testWidgets('$ad ${w.round()}×${h.round()}: beş sekmenin adı da tam görünür, dokunma alanı en az 48', (t) async {
        t.view.padding = t.view.viewPadding = FakeViewPadding(top: ust, bottom: alt);
        addTearDown(t.view.resetPadding);
        addTearDown(t.view.resetViewPadding);
        await ac(t, _sunucu(), genislik: w, yukseklik: h, saat: _saat);
        for (var i = 0; i < 5; i++) {
          final r = t.getRect(find.byKey(ValueKey('sekme-$i')));
          expect(r.bottom, lessThanOrEqualTo(h - alt + 0.5), reason: 'sekme $i alt kenarı ${r.bottom}');
          expect(r.height, greaterThanOrEqualTo(48));
        }
        expect(t.takeException(), isNull);
      });
    }
  });

  testWidgets('dar telefonda alt gezinme adları "…" ile kesilmez (320 dp, en büyük yazı)', (t) async {
    _olcek(t, 2);
    final m = await ac(t, _sunucu(), genislik: 320, yukseklik: 640, saat: _saat);
    for (var s = 0; s < 5; s++) {
      m.sekmeGit(s);
      await bekle(t);
      for (var i = 0; i < 5; i++) {
        for (final e in find.descendant(of: find.byKey(ValueKey('sekme-$i')), matching: find.byType(RichText)).evaluate()) {
          final p = e.renderObject! as RenderParagraph;
          expect(p.didExceedMaxLines, isFalse, reason: '"${p.text.toPlainText()}" kesildi (seçili $s)');
        }
      }
    }
  });

  for (final (ad, w, h) in [('telefon', 390.0, 844.0), ('tablet dikey', 820.0, 1180.0), ('tablet yatay', 1180.0, 820.0)]) {
    testWidgets('$ad · AI: mesaj hakkı başlık satırının sağ ucunda, yazma çubuğu içerik alanını kenardan kenara kaplar', (t) async {
      final m = await ac(t, _sunucu(), genislik: w, yukseklik: h, saat: _saat);
      m.sekmeGit(3);
      await t.pumpAndSettle();
      final hak = t.getRect(find.byKey(const ValueKey('ai-hak')));
      final metin = t.getRect(find.byKey(const ValueKey('ai-aciklama')));
      expect(hak.right, closeTo(metin.right, 1));
      final cubuk = t.getRect(find.byKey(const ValueKey('ai-yazma-cubugu')));
      final yan = find.byKey(const ValueKey('yan-gezinme'));
      final sol = yan.evaluate().isEmpty ? 0.0 : t.getRect(yan).right;
      expect(cubuk.left, closeTo(sol, 1));
      expect(cubuk.right, closeTo(w, 1));
      final girdi = t.getRect(find.byKey(const ValueKey('ai-girdi')));
      expect(girdi.width, lessThanOrEqualTo(720));
      expect((girdi.left - metin.left).abs(), lessThan(1), reason: 'yazma alanı metin sütunuyla hizalı');
    });
  }

  testWidgets('Gelişim: geçmiş denemede net değerleri kartın sağ ucunda hizalı; üç sayı kutusu eşit boyda', (t) async {
    for (final (w, h, o) in [(820.0, 1180.0, 1.0), (390.0, 844.0, 2.0), (320.0, 640.0, 2.0)]) {
      _olcek(t, o);
      final m = await ac(t, _sunucu(), genislik: w, yukseklik: h, saat: _saat);
      m.menuyeGit(MenuSayfasi.gelisim);
      await t.pumpAndSettle();
      Future<void> kaydir(Finder f) => t.scrollUntilVisible(f, 200, scrollable: find.descendant(of: find.byKey(const ValueKey('sayfa-tek-sutun')), matching: find.byType(Scrollable)).first, maxScrolls: 90);
      await kaydir(find.byKey(const ValueKey('gelisim-sayi-soru'))); // büyük yazıda sayı kutuları öneri kartının altındadır (liste görünmeyeni kurmaz)
      final kutular = [for (final a in ['soru', 'oran', 'bugun']) t.getRect(find.byKey(ValueKey('gelisim-sayi-$a')))];
      expect({for (final k in kutular) k.height.round()}, hasLength(1), reason: '$w ×$o: ${kutular.map((k) => k.height)}');
      final net = find.byKey(const ValueKey('deneme-net-d0'));
      await kaydir(net);
      final kart = t.getRect(find.ancestor(of: net, matching: find.byType(KartKutu)).first);
      final birim = t.getRect(find.ancestor(of: net, matching: find.byType(Row)).first);
      expect(kart.right - birim.right, lessThan(24), reason: '$w ×$o: net kartın sağından ${kart.right - birim.right} dp içeride');
      await t.pumpWidget(const SizedBox());
    }
  });

  testWidgets('Katlanabilir (dikey menteşe): ana sayfada iki sütun aynı hizada başlar', (t) async {
    t.view.displayFeatures = const [DisplayFeature(bounds: Rect.fromLTWH(545, 0, 24, 1100), type: DisplayFeatureType.hinge, state: DisplayFeatureState.postureHalfOpened)];
    addTearDown(t.view.resetDisplayFeatures);
    await ac(t, _sunucu(), genislik: 1100, yukseklik: 1100, saat: _saat);
    final sayfa = find.byKey(const ValueKey('sayfa-kat-iki-sutun'));
    expect(sayfa, findsOneWidget);
    final sag = [for (final e in find.descendant(of: sayfa, matching: find.byType(KartKutu)).evaluate()) (e.renderObject! as RenderBox).localToGlobal(Offset.zero) & (e.renderObject! as RenderBox).size].where((r) => r.left > 560).map((r) => r.top).reduce((a, b) => a < b ? a : b);
    expect(sag, closeTo(t.getRect(sayfa).top + 14, 1), reason: 'sağ sütunun ilk kartı sayfa boşluğundan başlar');
  });
}
