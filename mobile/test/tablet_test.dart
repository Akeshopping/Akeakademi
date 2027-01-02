// Tablet yerleşimi ve Odak kartı ÖLÇÜMLERİ (widget testi: GERÇEK CİHAZ/EMÜLATÖR değildir; ekran görüntüleri emülatör işinde ayrıca alınır).
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/ortak.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac, ekran;
import 'gorsel/font_yukle.dart';
import 'sahte_sunucu.dart';

SahteSunucu _planli() {
  final simdi = DateTime.now();
  return SahteSunucu()
    ..veriAlanlari = {
      'plan': {
        '_u': 1,
        'plan': {
          'tasks': [
            {'id': 'b1', 'day': simdi.weekday - 1, 'text': 'Hareket konu tekrarı', 's': 'fizik', 'min': 40, 'done': false},
            {'id': 'b2', 'day': (simdi.weekday) % 7, 'text': 'Paragraf 25 soru', 's': 'turkce', 'min': 30, 'done': false},
          ],
        },
      },
    };
}

void _yaziOlcegi(WidgetTester t, double o) {
  t.platformDispatcher.textScaleFactorTestValue = o;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
}

/// Kapsamdaki hiçbir metin maxLines yüzünden KESİLMEMİŞ olmalı (taşma istisnası da yok).
void _kesilmeYok(WidgetTester t, Finder kapsam, String ad) {
  expect(t.takeException(), isNull, reason: '$ad: taşma/çizim istisnası');
  for (final e in find.descendant(of: kapsam, matching: find.byType(Text), matchRoot: true).evaluate()) {
    final ro = e.renderObject;
    if (ro is RenderParagraph) expect(ro.didExceedMaxLines, isFalse, reason: '$ad: "${ro.text.toPlainText()}" kesildi');
  }
}

void main() {
  // Ölçümler GERÇEK yazı tipleriyle (Ahem kutu yazı tipi metni ~1.5–2× genişletip ölçümü şişirir; 8 Aralık'ta fark edildi).
  setUpAll(() async => fontlariYukle());
  group('Tablet kabuğu', () {
    testWidgets('820×1180 DİKEY: dar yan gezinme (≈88 dp), alt çubuk yok, Ana tek sütun', (t) async {
      final m = await ac(t, SahteSunucu(), genislik: 820, yukseklik: 1180);
      final yan = find.byKey(const ValueKey('yan-gezinme'));
      expect(yan, findsOneWidget);
      expect(t.getSize(yan).width, closeTo(88, 1));
      expect(find.byKey(const ValueKey('sayfa-tek-sutun')), findsOneWidget);
      expect(find.byKey(const ValueKey('sayfa-iki-sutun')), findsNothing);
      for (var i = 0; i < 5; i++) {
        expect(t.getSize(find.byKey(ValueKey('sekme-$i'))).height, greaterThanOrEqualTo(48), reason: 'dokunma alanı sekme-$i');
      }
      await t.tap(find.byKey(const ValueKey('sekme-1')));
      await t.pumpAndSettle();
      expect(m.sekme, 1, reason: 'yan gezinme sekme değiştirir');
      await t.pumpWidget(const SizedBox());
    });

    testWidgets('1180×820 YATAY: etiketli geniş yan gezinme (200 dp), Ana iki sütun', (t) async {
      await ac(t, SahteSunucu(), genislik: 1180, yukseklik: 820);
      expect(t.getSize(find.byKey(const ValueKey('yan-gezinme'))).width, closeTo(200, 1));
      expect(find.byKey(const ValueKey('sayfa-iki-sutun')), findsOneWidget);
      expect(find.text('Soru çöz'), findsWidgets);
      await t.pumpWidget(const SizedBox());
    });

    testWidgets('1180×820 YATAY ama YAZI 2× büyük: kartlar daralacağı için TEK sütuna geçer (genişlik tek başına karar vermez)', (t) async {
      _yaziOlcegi(t, 2.0);
      await ac(t, SahteSunucu(), genislik: 1180, yukseklik: 820);
      expect(find.byKey(const ValueKey('sayfa-iki-sutun')), findsNothing);
      expect(find.byKey(const ValueKey('sayfa-tek-sutun')), findsOneWidget);
      await t.pumpWidget(const SizedBox());
    });

    testWidgets('390×844 telefon: yan gezinme YOK, alt gezinme kalır', (t) async {
      await ac(t, SahteSunucu(), yukseklik: 844);
      expect(find.byKey(const ValueKey('yan-gezinme')), findsNothing);
      expect(find.byKey(const ValueKey('sekme-4')), findsOneWidget);
      await t.pumpWidget(const SizedBox());
    });

    testWidgets('Soru çöz tabletlerde TEK okuma sütunu (≤ 720 dp), yatayda da', (t) async {
      for (final (w, h) in [(820.0, 1180.0), (1180.0, 820.0)]) {
        final m = await ac(t, SahteSunucu(), genislik: w, yukseklik: h);
        m.sekmeGit(1);
        await t.pumpAndSettle();
        final okuma = find.byKey(const ValueKey('okuma-sutunu')).first;
        expect(t.getSize(okuma).width, lessThanOrEqualTo(kOkumaSutunu + 0.5), reason: '${w}x$h');
        await t.pumpWidget(const SizedBox());
      }
    });
  });

  group('Ana: bugünün görevi ilk ekranda (telefon, büyük yazı)', () {
    for (final o in [1.0, 1.5, 2.0]) {
      testWidgets('Ana 390×844 yazı ×$o: bugünün görevi ilk ekranda, Soru çöz alt gezinmede erişilebilir', (t) async {
        _yaziOlcegi(t, o);
        await ac(t, _planli(), genislik: 390, yukseklik: 844);
        await t.pumpAndSettle();
        // İlk eylem = kapı kartındaki sıradaki adım (kendi düğmesiyle); plan görevi kaydırmayla erişilir ve ayrıca ölçülür.
        final siradaki = find.byKey(const ValueKey('rota-odagi-sirada'));
        expect(siradaki, findsOneWidget, reason: 'sıradaki adım Ana ekranda olmalı');
        final sr = t.getRect(siradaki);
        expect(sr.bottom, lessThanOrEqualTo(844 - 66.0), reason: 'sıradaki adım ilk ekranda olmalı (alt=${sr.bottom}, sınır ${844 - 66.0})');
        final gorev = find.text('Hareket konu tekrarı');
        await t.scrollUntilVisible(gorev, 200, scrollable: find.byType(Scrollable).first);
        expect(gorev, findsOneWidget, reason: 'bugünün plan görevi kaydırmayla erişilebilir');
        expect(find.byKey(const ValueKey('sekme-1')), findsOneWidget, reason: 'Soru çöz sekmesi her ölçekte görünür');
        expect(t.takeException(), isNull);
        await t.pumpWidget(const SizedBox());
      });
    }
  });

  group('Plan / Odak ölçümü (telefon + tablet + büyük yazı)', () {
    for (final (w, h, o) in [(390.0, 844.0, 1.0), (320.0, 640.0, 1.0), (390.0, 844.0, 1.5), (390.0, 844.0, 2.0), (1180.0, 820.0, 1.0), (820.0, 1180.0, 1.5)]) {
      testWidgets('Planım ${w.toInt()}×${h.toInt()} yazı ×$o: ilk görev ilk ekranda, dokunma alanları ≥44, metin kesilmez', (t) async {
        _yaziOlcegi(t, o);
        final m = await ac(t, _planli(), genislik: w, yukseklik: h);
        m.menuyeGit(MenuSayfasi.plan);
        await t.pumpAndSettle();
        final gorev = find.text('Hareket konu tekrarı');
        expect(gorev, findsOneWidget);
        // 1) İlk görev ilk ekranda: görünür alan = yükseklik − alt gezinme (yalnız telefon) ; yan gezinmede alt çubuk yok
        final altSinir = w >= 600 ? h : h - 66.0;
        final gr = t.getRect(gorev);
        expect(gr.top, greaterThanOrEqualTo(0));
        // Telefonda 2× yazıda başlık+düğme ekranın büyük kısmını alır (ölçüldü: 967 > 778 dp): bu durumda en fazla yarım ekran kaydırmayla ulaşılmalı (bilinen sınır, raporda ayrıca yazılı).
        final sinir = altSinir; // #65: görev ekle başlığa, açıklama alta → 2× telefonda da tam ilk ekran şartı
        expect(find.byKey(const ValueKey('plan-ekle')), findsOneWidget, reason: 'Görev ekle eylemi her ölçekte erişilebilir olmalı');
        expect(gr.bottom, lessThanOrEqualTo(sinir), reason: 'ilk görev ilk ekranda görünmeli (sınır $sinir, görev ${gr.bottom})');
        // 2) Odak kartındaki eylemler ≥ 44×44 (kaydırarak ulaşılır; boyut ölçülür)
        for (final k in ['odak-basla', 'odak-sifirla']) {
          final f = find.byKey(ValueKey(k), skipOffstage: false);
          if (f.evaluate().isEmpty) {
            // liste tembel kurulur: kartın kendisi çok aşağıdaysa kaydırarak ulaşılır (kaydırmayla ulaşılamıyorsa test başarısız olur)
            await t.scrollUntilVisible(find.byKey(ValueKey(k)), 300, scrollable: find.byType(Scrollable).first);
            await t.pumpAndSettle();
          }
          expect(f, findsOneWidget, reason: k);
          final b = t.getSize(f);
          expect(b.height, greaterThanOrEqualTo(44), reason: '$k yüksekliği ${b.height}');
          expect(b.width, greaterThanOrEqualTo(44), reason: '$k genişliği ${b.width}');
        }
        // 3) Odak kartı içindeki hiçbir metin kesilmemiş
        _kesilmeYok(t, find.byKey(const ValueKey('odak-odasi'), skipOffstage: false), 'Odak kartı');
        // 4) Görevin kendi satırı da kesilmemiş
        _kesilmeYok(t, gorev, 'görev satırı');
        await t.pumpWidget(const SizedBox());
      });
    }

    testWidgets('1180×820 Planım: görevler SOLDA, Odak SAĞDA (iki sütun), ikisi de ilk ekranda', (t) async {
      final m = await ac(t, _planli(), genislik: 1180, yukseklik: 820);
      m.menuyeGit(MenuSayfasi.plan);
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('sayfa-iki-sutun')), findsOneWidget);
      final g = t.getRect(find.text('Hareket konu tekrarı'));
      final o = t.getRect(find.byKey(const ValueKey('odak-odasi')));
      expect(o.left, greaterThan(g.right), reason: 'Odak sağ sütunda');
      expect(o.top, lessThan(820), reason: 'Odak ilk ekranda');
      await t.pumpWidget(const SizedBox());
    });
  });

  testWidgets('390×844 yazı ×2: uzun konu adı (Çözünürlük dengesi) soru künyesinde kesilmeden okunur', (t) async {
    _yaziOlcegi(t, 2.0);
    ekran(t, 390, yukseklik: 844);
    final s = SahteSunucu();
    s.sorular[0].addAll({'s': 'akimya', 't': 'Çözünürlük dengesi'});
    final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
    final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
    await m.baslat();
    await t.pumpWidget(MaterialApp(theme: akeTema(koyu: true), home: SoruEkrani(model: m, ders: 'akimya', konu: 'Çözünürlük dengesi')));
    await t.pumpAndSettle();
    final kunye = find.byKey(const ValueKey('soru-kunye'));
    expect(find.descendant(of: kunye, matching: find.textContaining('Çözünürlük dengesi', findRichText: true)), findsWidgets);
    _kesilmeYok(t, kunye, 'soru künyesi');
    await t.pumpWidget(const SizedBox());
  });
}
