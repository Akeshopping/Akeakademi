// GELİŞİM · durumlar, dürüst karşılaştırma, grafik metin karşılığı, tek eylem (SAHTE sunucu; widget render, emülatör/cihaz DEĞİL).
import 'dart:ui' show DisplayFeature, DisplayFeatureState, DisplayFeatureType;

import 'package:ake_akademi/durum/uygulama.dart' show MenuSayfasi;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac;
import 'sahte_sunucu.dart';

DateTime _saat() => DateTime(2026, 12, 11, 10, 0, 0); // Cuma

String _g(int geri) {
  final d = DateTime(2026, 12, 11 - geri);
  return '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
}

Map<String, dynamic> _stats({Map<int, List<int>> gun = const {}, Map<String, List<int>> konu = const {}, int odak = 0}) => {
      'daily': {for (final e in gun.entries) _g(e.key): {'q': e.value[0], 'c': e.value[1], 'fm': e.key == 0 ? odak : 0}},
      'topic': {for (final e in konu.entries) e.key: e.value},
    };

Future<SahteSunucu> _ac(WidgetTester t, {Map<String, dynamic>? stats, List<Map<String, dynamic>> denemeler = const [], bool hata = false, double w = 390, double h = 900, double olcek = 1}) async {
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  final s = SahteSunucu()..paketli = true; // günlük hedef 40: ücretsiz hesapta en çok 20 gösterilir
  if (hata) {
    s.veriHata = true;
  } else {
    s.veriAlanlari = {
      if (stats != null) 'stats': stats,
      if (denemeler.isNotEmpty) 'exams': {'exams': denemeler},
      'profile': {'_u': 1, 'profile': {'name': 'Ali', 'alan': 'SAY', 'gunluk': 40, 'examDate': '2027-06-19'}},
    };
  }
  final m = await ac(t, s, genislik: w, yukseklik: h, saat: _saat);
  m.menuyeGit(MenuSayfasi.gelisim);
  await t.pumpAndSettle();
  return s;
}

Map<String, dynamic> _dn(String id, String baslik, int gunOnce, num net) => {'id': id, 'kind': 'exam', 'title': baslik, 'date': DateTime(2026, 12, 11 - gunOnce, 12).millisecondsSinceEpoch, 'd': 50, 'y': 20, 'b': 10, 'net': net};

void main() {
  group('Gelişim · ayrı durumlar', () {
    testWidgets('veri okunamadı ≠ boş hesap: ayrı metin ve eylem', (t) async {
      await _ac(t, hata: true);
      expect(find.byKey(const ValueKey('gelisim-hata')), findsOneWidget);
      expect(find.text('İlerleme getirilemedi'), findsOneWidget);
      expect(find.text('Tekrar dene'), findsOneWidget);
      expect(find.textContaining('hiç soru çözmediğin anlamına gelmez'), findsOneWidget);
      expect(find.text('Henüz ilerleme yok'), findsNothing);
      expect(find.byKey(const ValueKey('gelisim-bos')), findsNothing);
      expect(find.byKey(const ValueKey('gelisim-oneri')), findsNothing);
    });

    testWidgets('gerçek boş hesap: sahte sayı/grafik yok, tek eylem "İlk soruyu çöz"', (t) async {
      await _ac(t);
      expect(find.byKey(const ValueKey('gelisim-bos')), findsOneWidget);
      expect(find.text('Henüz ilerleme yok'), findsOneWidget);
      expect(find.byKey(const ValueKey('gelisim-ilk-soru')), findsOneWidget);
      expect(find.text('%0'), findsNothing);
      expect(find.byKey(const ValueKey('gelisim-son-gunler')), findsNothing);
      expect(find.byKey(const ValueKey('gelisim-donem')), findsNothing);
      expect(find.byKey(const ValueKey('gelisim-hata')), findsNothing);
    });

    testWidgets('birkaç soru: sayılar gerçek; dönem karşılaştırması sayı/ok göstermez, nedenini yazar; net karşılaştırması yok', (t) async {
      await _ac(t, stats: _stats(gun: {0: [6, 4]}, konu: {'mat|Türev': [4, 2]}));
      expect(find.byKey(const ValueKey('gelisim-bos')), findsNothing);
      expect(find.text('6'), findsWidgets);
      expect(find.text('%67'), findsOneWidget);
      expect(find.textContaining('en az 10 soru gerekir'), findsOneWidget);
      expect(find.textContaining('Son 7 gün:'), findsNothing, reason: 'veri yetersizken karşılaştırma cümlesi kurulmaz');
      expect(find.textContaining('aynı türden 2 deneme gerekir'), findsOneWidget);
      expect(find.textContaining('Odak odasında'), findsNothing, reason: 'odak verisi yok: 0 dk gösterilmez');
      expect(find.textContaining('▲'), findsNothing);
      expect(find.textContaining('▼'), findsNothing);
      expect(t.takeException(), isNull);
    });

    testWidgets('yalnız deneme çözülmüş (soru yok): doğru oranı "%0" DEĞİL "–"', (t) async {
      await _ac(t, denemeler: [_dn('a', 'TYT denemesi', 3, 40)]);
      expect(find.text('%0'), findsNothing);
      expect(find.text('–'), findsWidgets);
      await t.dragUntilVisible(find.byKey(const ValueKey('deneme-gecmisi')), find.byType(Scrollable).first, const Offset(0, -300), maxIteration: 200);
      expect(find.byKey(const ValueKey('deneme-gecmisi')), findsOneWidget);
    });

    testWidgets('dolu geçmiş: iki dönem de ≥10 soru → karşılaştırma yazılır; aynı türden iki deneme → net karşılaştırması; odak süresi', (t) async {
      await _ac(t,
          stats: _stats(gun: {0: [20, 14], 1: [15, 9], 2: [12, 8], 8: [14, 7], 9: [10, 6], 10: [12, 5]}, konu: {'mat|Türev': [30, 5], 'fizik|Hareket': [24, 6]}, odak: 50),
          denemeler: [_dn('a', 'TYT denemesi', 9, 28), _dn('b', 'TYT denemesi', 2, 33.5)]);
      expect(find.textContaining('Son 7 gün: 47 soru'), findsOneWidget);
      expect(find.textContaining('Önceki 7 gün: 36 soru'), findsOneWidget);
      expect(find.textContaining('Son net 33,5, bir önceki 28'), findsOneWidget);
      expect(find.textContaining('Odak odasında son 7 günde 50 dk'), findsOneWidget);
      expect(t.takeException(), isNull);
    });
  });

  group('Gelişim · "Şimdi ne yapmalıyım?" tek eylem (kural tabanlı)', () {
    testWidgets('zayıf konu (≥5 soru, <%70) varsa o konu; kartta ölçülmüş etki/onay iddiası yok', (t) async {
      await _ac(t, stats: _stats(gun: {0: [50, 30]}, konu: {'mat|Türev': [30, 5], 'fizik|Hareket': [6, 24]}));
      expect(find.byKey(const ValueKey('gelisim-oneri')), findsOneWidget);
      expect(find.textContaining('Tekrar et: Hareket'), findsOneWidget);
      expect(find.textContaining('%20'), findsWidgets);
      expect(find.byKey(const ValueKey('gelisim-oneri-dugme')), findsOneWidget);
      expect(find.textContaining('Fizik, 30 soruda %20 doğru, en düşük konun'), findsOneWidget);
      // Kural sınırı ("ölçülmüş etki/eğitmen onayı değildir") arayüzde YAZILMAZ; docs/tasarim-sistemi.md ve test raporunda tutulur.
      expect(find.textContaining('eğitmen onayı'), findsNothing);
      expect(find.textContaining('Ölçülmüş'), findsNothing);
    });

    testWidgets('yeterli kayıt yok (<30 soru): kişisel konu çıkarımı yapılmaz; genel başlangıç + dayanak', (t) async {
      await _ac(t, stats: _stats(gun: {0: [6, 4]}, konu: {'mat|Türev': [4, 2]}));
      expect(find.textContaining('Tekrar et: Türev'), findsNothing);
      expect(find.text('Bugünkü hedefe 34 soru kaldı'), findsOneWidget);
      expect(find.textContaining('Konu önerisi 30 sorudan sonra çıkar'), findsOneWidget);
    });

    testWidgets('zayıf konu yok, günlük hedefin altındaysa: kalan soru sayısı', (t) async {
      await _ac(t, stats: _stats(gun: {0: [12, 10]}, konu: {'mat|Türev': [10, 2]}), denemeler: [_dn('a', 'TYT', 3, 30)]);
      expect(find.text('Bugünkü hedefe 28 soru kaldı'), findsOneWidget);
    });

    testWidgets('hedef tamam + deneme yok → ilk deneme; hepsi tamam → eylem düğmesi yok', (t) async {
      await _ac(t, stats: _stats(gun: {0: [45, 40]}, konu: {'mat|Türev': [40, 5]}));
      expect(find.text('İlk denemeni çöz'), findsOneWidget);
      await t.pumpWidget(const SizedBox());
      await _ac(t, stats: _stats(gun: {0: [45, 40]}, konu: {'mat|Türev': [40, 5]}), denemeler: [_dn('a', 'TYT', 3, 30)]);
      expect(find.text('Bugünkü hedefin tamam'), findsOneWidget);
      expect(find.byKey(const ValueKey('gelisim-oneri-dugme')), findsNothing);
    });
  });

  group('Gelişim · erişilebilirlik ve yerleşim', () {
    testWidgets('grafiğin yazılı karşılığı görünür ve ekran okuyucu etiketi günlük değerleri söyler', (t) async {
      final h = t.ensureSemantics();
      await _ac(t, stats: _stats(gun: {0: [20, 14], 1: [15, 9]}, konu: {'mat|Türev': [23, 6]}));
      final grafik = find.byKey(const ValueKey('gelisim-son-gunler'));
      await t.dragUntilVisible(grafik, find.byType(Scrollable).first, const Offset(0, -300), maxIteration: 200);
      for (final yazi in ['35 soru', '15', '20', 'Per', 'Cum']) {
        expect(find.descendant(of: grafik, matching: find.text(yazi)), findsOneWidget, reason: 'sayı ve gün sütunun üstünde yazılı: $yazi');
      }
      expect(find.bySemanticsLabel(RegExp('^Son 7 günde 35 soru çözüldü: .*Perşembe 15.*Cuma 20')), findsOneWidget);
      h.dispose();
    });

    for (final (w, hh, o) in [(320.0, 640.0, 1.0), (320.0, 640.0, 2.0), (390.0, 844.0, 2.0)]) {
      testWidgets('telefon ${w.toInt()}×${hh.toInt()} yazı ×$o: dolu veri taşmaz; tek eylem ve düğmesi ilk ekranda', (t) async {
        await _ac(t, stats: _stats(gun: {0: [50, 30], 1: [15, 9], 8: [14, 7]}, konu: {'fizik|Hareket Hareket Hareket Hareket': [6, 24]}), denemeler: [_dn('a', 'TYT denemesi', 9, 28), _dn('b', 'TYT denemesi', 2, 33.5)], w: w, h: hh, olcek: o);
        final dugme = t.getRect(find.byKey(const ValueKey('gelisim-oneri-dugme')));
        expect(dugme.height, greaterThanOrEqualTo(44));
        if (o >= 1.5) {
          // flutter_test'in Ahem yazı tipi çok geniştir: mutlak yükseklik değil sıra sınanır; gerçek yazıyla ilk ekran görsellerde ve web testinde sınanır.
          final kutu = find.text('çözülen soru');
          // Sayı kutuları eylemin ALTINDA: ya hiç yapılmamış (tembel liste, ekran dışı) ya da daha aşağıda.
          if (kutu.evaluate().isNotEmpty) expect(dugme.top, lessThan(t.getTopLeft(kutu).dy), reason: 'büyük yazıda tek eylem sayı kutularından önce gelir');
        } else {
          expect(dugme.top, lessThan(hh - 66.0), reason: 'eylem ilk ekranda başlar (üst ${dugme.top})');
        }
        await t.dragUntilVisible(find.byKey(const ValueKey('deneme-gecmisi')), find.byType(Scrollable).first, const Offset(0, -300), maxIteration: 200);
        expect(t.takeException(), isNull);
      });
    }

    testWidgets('tablet 1180×820: kartlar iki sütun, taşma yok', (t) async {
      await _ac(t, stats: _stats(gun: {0: [50, 30], 1: [15, 9]}, konu: {'fizik|Hareket': [24, 6]}), w: 1180, h: 820);
      expect(find.byKey(const ValueKey('sayfa-iki-sutun')), findsOneWidget);
      expect(t.takeException(), isNull);
    });
  });

  group('Gelişim · yatay menteşe: bant içerik taşımaz', () {
    const mentese = DisplayFeature(bounds: Rect.fromLTWH(0, 540, 800, 20), type: DisplayFeatureType.hinge, state: DisplayFeatureState.postureHalfOpened);
    testWidgets('veri okunamadı: ikon, başlık ve düğme menteşe bandının altında', (t) async {
      t.view.displayFeatures = [mentese];
      addTearDown(t.view.resetDisplayFeatures);
      await _ac(t, hata: true, w: 800, h: 1100);
      await t.pumpAndSettle();
      for (final f in [find.byIcon(Icons.cloud_off), find.text('İlerleme getirilemedi'), find.text('Tekrar dene')]) {
        final r = t.getRect(f.first);
        expect(r.top >= 560 || r.bottom <= 540, isTrue, reason: 'menteşe bandına biniyor: $r');
      }
      expect(t.takeException(), isNull);
    });

    testWidgets('dolu geçmiş: başlık, sayı kutuları ve tek eylem üst yarıda; bant boş', (t) async {
      t.view.displayFeatures = [mentese];
      addTearDown(t.view.resetDisplayFeatures);
      await _ac(t, stats: _stats(gun: {0: [20, 14], 1: [15, 9], 8: [14, 7], 9: [10, 6]}, konu: {'mat|Türev': [30, 5], 'fizik|Hareket': [6, 24]}), denemeler: [_dn('a', 'TYT denemesi', 9, 28), _dn('b', 'TYT denemesi', 2, 33.5)], w: 800, h: 1100);
      expect(t.getRect(find.byKey(const ValueKey('gelisim-oneri'))).bottom, lessThanOrEqualTo(540));
      expect(t.getRect(find.byKey(const ValueKey('gelisim-oneri-dugme'))).bottom, lessThanOrEqualTo(540));
      expect(t.takeException(), isNull);
    });
  });
}
