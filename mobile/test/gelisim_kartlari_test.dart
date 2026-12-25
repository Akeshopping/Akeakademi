// Aşama 2 · Çalışma serisi, net tahmini ve ısı haritası kartları. Widget testi; gerçek cihaz kanıtı DEĞİLDİR. Kurallar: ortak_gelisim_test.dart.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/gelisim_kartlari.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ekran, gorunurDokun, model;
import 'sahte_sunucu.dart';

Finder _f(String k) => find.byKey(ValueKey(k));
final _simdi = DateTime(2026, 12, 25, 14);

/// Cuma günü; Çarşamba boş (seri koruması), iki TYT denemesi.
Map<String, dynamic> gelisimVerisi() => {
      'profile': {'profile': {'name': 'Ali', 'alan': 'SAY', 'ok': true, 'examDate': '2027-06-19', 'gunluk': 40}},
      'stats': {
        'daily': {for (final (g, n) in const [('2026-12-24', 12), ('2026-12-22', 20), ('2026-12-21', 9)]) g: {'q': n, 'c': n ~/ 2}},
        'topic': {'mat|Sayılar': [9, 1, 0], 'mat|Örnek konu': [3, 1, 1]},
      },
      'exams': {'exams': [
        {'id': 'a', 'kind': 'exam', 'type': 'TYT', 'title': 'TYT', 'date': DateTime.utc(2026, 12, 4).millisecondsSinceEpoch, 'd': 60, 'y': 20, 'b': 40, 'net': 55.0},
        {'id': 'b', 'kind': 'exam', 'type': 'TYT', 'title': 'TYT', 'date': DateTime.utc(2026, 12, 18).millisecondsSinceEpoch, 'd': 66, 'y': 20, 'b': 34, 'net': 61.0},
      ]},
    };

Future<UygulamaModeli> _ac(WidgetTester t, {double w = 390, double h = 6000, double olcek = 1, List<Map<String, Object>>? denemeler}) async {
  ekran(t, w, yukseklik: h);
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  final m = model(SahteSunucu()..veriAlanlari = {...gelisimVerisi(), if (denemeler != null) 'exams': {'exams': denemeler}}, saat: () => _simdi);
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(key: UniqueKey(), model: m));
  await t.pumpAndSettle();
  m.menuyeGit(MenuSayfasi.gelisim);
  await t.pumpAndSettle();
  return m;
}

void main() {
  setUpAll(fontlariYukle);

  testWidgets('seri: gün sayısı, haftanın halleri ve koruma notu; ekran okuyucu her günü ayrı okur', (t) async {
    final h = t.ensureSemantics();
    await _ac(t);
    expect(t.widget<Text>(_f('seri-gun')).textSpan!.toPlainText(), '3 gün seri');
    for (final k in ['seri-0-tam', 'seri-1-tam', 'seri-2-korunan', 'seri-3-tam', 'seri-4-bugun', 'seri-5-gelecek', 'seri-6-gelecek']) {
      expect(_f(k), findsOneWidget, reason: k);
    }
    expect(find.textContaining('Bu haftanın koruması kullanıldı.'), findsOneWidget);
    expect(find.bySemanticsLabel('Çarşamba: seri koruması kullanıldı'), findsOneWidget);
    h.dispose();
  });

  testWidgets('net tahmini: az veride yalnız bugünkü seviye; dört deneme ve üç haftada sınav günü tahmini', (t) async {
    await _ac(t);
    expect(find.descendant(of: _f('tahmin-TYT'), matching: find.textContaining('2 deneme. Sınav günü tahmini için')), findsOneWidget);
    expect(find.textContaining('bu gidişle sınav günü'), findsNothing, reason: 'iki denemeyle sınav gününe tahmin yürütülmez');
    await _ac(t, denemeler: [for (final (g, d) in [(28, 58), (20, 60), (12, 63), (4, 66)]) {'id': '$g', 'kind': 'exam', 'type': 'TYT', 'title': 'TYT', 'date': _simdi.millisecondsSinceEpoch - g * 86400000, 'd': d, 'y': 20, 'b': 100 - d, 'net': d - 5.0}]);
    expect(find.descendant(of: _f('tahmin-TYT'), matching: find.textContaining('4 deneme, eğilim haftada +')), findsOneWidget);
    expect(find.textContaining('bu gidişle sınav günü'), findsOneWidget);
    expect(find.textContaining('Kesin sonuç değildir.'), findsOneWidget);
  });

  testWidgets('ısı haritası: en çok çözülen ders açılır, kare konuyu seçer, düğme o konudan soru açar', (t) async {
    final h = t.ensureSemantics();
    await _ac(t);
    expect(_f('isi-Sayılar'), findsOneWidget);
    expect(find.bySemanticsLabel('Örnek konu: %60, 5 soru'), findsOneWidget);
    expect(_f('isi-coz'), findsNothing);
    await gorunurDokun(t, _f('isi-Örnek konu'));
    expect(t.widget<Text>(_f('isi-secili')).data, 'Örnek konu · %60, 5 soru');
    await gorunurDokun(t, _f('isi-Sayılar'));
    await gorunurDokun(t, _f('isi-coz'));
    final s = t.widget<SoruEkrani>(find.byType(SoruEkrani));
    expect((s.ders, s.konu), ('mat', 'Sayılar'));
    h.dispose();
  });

  testWidgets('320–1180 dp, 2× yazı ve koyu temada taşma yok', (t) async {
    addTearDown(t.platformDispatcher.clearPlatformBrightnessTestValue);
    for (final (w, o) in [(320.0, 1.0), (320.0, 2.0), (390.0, 1.0), (820.0, 2.0), (1180.0, 1.0)]) {
      for (final b in Brightness.values) {
        t.platformDispatcher.platformBrightnessTestValue = b;
        await _ac(t, w: w, h: 9000, olcek: o);
        expect(t.takeException(), isNull, reason: '$w ×$o $b');
        expect(_f('gelisim-isi'), findsOneWidget);
      }
    }
  });

  test('ısı karesindeki yazı her basamakta okunur (en az 4,5:1)', () {
    for (final t in [AkeTok.acik, AkeTok.koyuTema]) {
      for (final z in [Color.lerp(t.kart, t.yanlis, .28)!, Color.lerp(t.kart, t.yanlis, .58)!, Color.lerp(t.kart, t.uyari, .62)!, Color.lerp(t.kart, t.dogru, .58)!, t.dogru]) {
        final a = uzerineYazi(z).computeLuminance(), b = z.computeLuminance();
        expect((a > b ? (a + .05) / (b + .05) : (b + .05) / (a + .05)), greaterThanOrEqualTo(4.5), reason: '$z');
      }
    }
  });
}
