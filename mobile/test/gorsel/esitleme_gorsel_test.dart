// PLATFORM EŞİTLEME · yeni uygulama ekranlarının görüntüleri (Flutter widget render'ı). EMÜLATÖR / SİMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR.
// Yalnız GORSEL_DIZIN verilirse çalışır. Veri sahtedir.
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/durum/uygulama.dart' show MenuSayfasi, UygulamaModeli;
import 'package:ake_akademi/ui/ana_sayfa.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/paylasim.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../ozellik_test.dart' show ekran, model;
import '../sahte_sunucu.dart';
import 'font_yukle.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];
DateTime _saat() => DateTime(2026, 12, 23, 10);
int _ts(int g) => DateTime(2026, 12, 23 - g, 9).millisecondsSinceEpoch;

Map<String, dynamic> _y(String ders, String konu, String soru, {int n = 1, int ok = 0, String dk = '2026-12-23', int gun = 1, bool ogrenildi = false}) => {
      'q': {'s': ders, 't': konu, 'q': soru, 'o': ['−4', '−2', '2', '4', '6'], 'a': 3, 'x': 'Önce bilinenleri bir tarafa topla. 3x − 5 = 7 ise 3x = 12, x = 4.'},
      'n': n, 'ts': _ts(gun), 'ok': ok, 'learned': ogrenildi, 'last': 1, 'dk': dk,
    };

Map<String, dynamic> _alanlar({bool tanisma = false}) => {
      'profile': {'profile': tanisma ? <String, dynamic>{} : {'name': 'Deniz', 'alan': 'SAY', 'gunluk': 40, 'hedefPuan': 450, 'ok': true}},
      'stats': {
        'daily': {
          for (var i = 0; i < 14; i++) '2026-12-${(23 - i).toString().padLeft(2, '0')}': {'q': 14 + (i * 5) % 11, 'c': i < 7 ? 11 : 8},
          _bugunGercek(): {'q': 12, 'c': 9},
        },
        'topic': {'mat|Denklemler': [4, 9, 0], 'fizik|Hareket': [6, 7, 0], 'kimya|Mol kavramı': [12, 3, 0], 'turkce|Paragraf': [30, 6, 0]},
      },
      'mistakes': {'mistakes': {
        'q1': _y('mat', 'Birinci dereceden denklemler', '3x − 5 = 7 olduğuna göre x kaçtır?', n: 3, ok: 1),
        'q2': _y('fizik', 'Hareket', 'Sabit hızla giden bir araç 2 saatte 120 km yol aldığına göre hızı kaç km/sa olur?', gun: 2),
        'q3': _y('mat', 'Birinci dereceden denklemler', 'İki sayının toplamı 10, farkı 2 olduğuna göre büyük sayı kaçtır?', dk: '2026-12-26', gun: 3),
        'q4': _y('kimya', 'Mol kavramı', '36 gram su kaç moldür?', ogrenildi: true, gun: 9),
      }},
      'exams': {'exams': [
        {'id': 'a', 'kind': 'exam', 'type': 'TYT', 'title': 'TYT denemesi · mini', 'date': _ts(12), 'd': 18, 'y': 8, 'b': 4, 'net': 16},
        {'id': 'b', 'kind': 'exam', 'type': 'TYT', 'title': 'TYT denemesi · mini', 'date': _ts(3), 'd': 21, 'y': 6, 'b': 3, 'net': 19.5},
      ]},
    };
// Ana sayfa programı cihazın gerçek gününü kullanır; görüntüde "bugün" boş kalmasın.
String _bugunGercek() => DateTime.now().toIso8601String().substring(0, 10);

const _cfg = <(String, double, double, double, bool)>[
  ('320x2-acik', 320, 640, 2, false),
  ('390-acik', 390, 844, 1, false),
  ('390-koyu', 390, 844, 1, true),
  ('telefon-yatay-acik', 844, 390, 1, false),
  ('820-koyu', 820, 1180, 1, true),
  ('1180-acik', 1180, 820, 1, false),
  ('1440-acik', 1440, 900, 1, false),
];

Finder _f(String k) => find.byKey(ValueKey(k));

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    if (_dizin != null) await fontlariYukle();
  });

  Future<void> yaz(WidgetTester t, GlobalKey k, String ad) async {
    final ro = t.renderObject<RenderRepaintBoundary>(find.byKey(k));
    await t.runAsync(() async {
      final png = await (await ro.toImage(pixelRatio: 1)).toByteData(format: ui.ImageByteFormat.png);
      File('$_dizin/es-$ad.png')
        ..createSync(recursive: true)
        ..writeAsBytesSync(png!.buffer.asUint8List());
    });
  }

  for (final (ad, w, h, o, koyu) in _cfg) {
    Future<(UygulamaModeli, GlobalKey)> kur(WidgetTester t, {bool tanisma = false}) async {
      t.platformDispatcher.textScaleFactorTestValue = o;
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      ekran(t, w, yukseklik: h);
      final s = SahteSunucu()
        ..paketli = true
        ..veriAlanlari = _alanlar(tanisma: tanisma);
      AnaSayfa.tanismaAcik = true;
      final m = model(s, saat: _saat);
      await m.baslat();
      await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
      final k = GlobalKey();
      await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
      // Görseller (Eşik kapısı) gerçek zamanda çözülür
      await t.runAsync(() async => Future<void>.delayed(const Duration(milliseconds: 300)));
      await t.pumpAndSettle();
      return (m, k);
    }

    Future<void> goster(WidgetTester t, Type ekranTuru, String hedef) async {
      final l = find.descendant(of: find.byType(ekranTuru), matching: find.byType(Scrollable)).first;
      await t.scrollUntilVisible(_f(hedef), 120, scrollable: l, maxScrolls: 80);
      await t.pumpAndSettle();
      await Scrollable.ensureVisible(t.element(_f(hedef)), alignment: 0.05);
      await t.pumpAndSettle();
    }

    testWidgets('görüntü $ad: defter, menü, gelişim, ayarlar, AI', (t) async {
      final (m, k) = await kur(t);
      await yaz(t, k, '$ad-ana');
      await goster(t, AnaSayfa, 'gun-sorusu');
      await yaz(t, k, '$ad-gun-sorusu');
      m.menuyeGit(null);
      await t.pumpAndSettle();
      await yaz(t, k, '$ad-menu');
      m.menuyeGit(MenuSayfasi.yanlis);
      await t.pumpAndSettle();
      await yaz(t, k, '$ad-defter');
      await t.dragUntilVisible(_f('defter-cozum-q1'), find.byType(RefreshIndicator).last, const Offset(0, -120));
      await t.ensureVisible(_f('defter-cozum-q1'));
      await t.pumpAndSettle();
      await t.tap(_f('defter-cozum-q1'));
      await t.pumpAndSettle();
      await yaz(t, k, '$ad-defter-cozum');
      m.menuyeGit(MenuSayfasi.gelisim);
      await t.pumpAndSettle();
      await t.dragUntilVisible(_f('hata-analizi'), find.byType(RefreshIndicator).last, const Offset(0, -120));
      await Scrollable.ensureVisible(t.element(_f('hata-analizi')), alignment: 0.05);
      await t.pumpAndSettle();
      await yaz(t, k, '$ad-hata-analizi');
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      await yaz(t, k, '$ad-profil');
      m.sekmeGit(3);
      await t.pumpAndSettle();
      await yaz(t, k, '$ad-ai');
    }, skip: _dizin == null);

    testWidgets('görüntü $ad: tanışma', (t) async {
      final (_, k) = await kur(t, tanisma: true);
      for (var i = 1; i <= 3; i++) {
        await goster(t, AnaSayfa, 'tanisma');
        await yaz(t, k, '$ad-tanisma-$i');
        if (i < 3) {
          await t.ensureVisible(_f('tanisma-devam'));
          await t.pumpAndSettle();
          await t.tap(_f('tanisma-devam'));
          await t.pumpAndSettle();
        }
      }
    }, skip: _dizin == null);
  }

  testWidgets('görüntü: paylaşım kartı', (t) async {
    await t.runAsync(() async {
      File('$_dizin/es-paylasim-karti.png').writeAsBytesSync(await denemeKartiPng(const DenemeKarti(baslik: 'TYT denemesi · mini', net: 19.5, dogru: 21, yanlis: 6, bos: 3)));
    });
  }, skip: _dizin == null);
}
