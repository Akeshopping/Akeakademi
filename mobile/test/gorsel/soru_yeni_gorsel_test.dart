// YENİ DÜZEN GÖRÜNTÜLERİ + BERRAK PİKSEL ÖLÇÜMÜ (Flutter widget render'ı). EMÜLATÖR / SİMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR.
// Her görüntü bu HEAD'in kodundan, aynı çalıştırmada üretilir (eski görüntülerle karışmaz). Yalnız GORSEL_DIZIN verilirse çalışır.
// Ölçüm: yazı rengi widget'tan, ARKA PLAN piksel değerleri çizilmiş görüntüden okunur (hesapla elde edilen değer değildir).
import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;
import 'dart:ui' show DisplayFeature, DisplayFeatureState, DisplayFeatureType;

import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../ozellik_test.dart' show ekran, model;
import '../sahte_sunucu.dart';
import 'font_yukle.dart';
import 'gercek_veri.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];
final List<Map<String, Object?>> _olcumler = [];

const _mat = <String, dynamic>{
  'id': 'sc-mat-1',
  's': 'amat',
  't': 'Üslü sayılar',
  'd': 2,
  'q': '2^{x+1} · 4^{x} = 32 olduğuna göre √{3x + 5} ifadesinin değeri kaçtır?',
  'o': ['1', '2', '3', '4', '5'],
};

typedef _Cfg = (String ad, double w, double h, double olcek, List<DisplayFeature> ozellik);

final List<_Cfg> _cfgler = [
  ('390', 390, 844, 1.0, const []),
  ('390x2', 390, 844, 2.0, const []),
  ('820', 820, 1180, 1.0, const []),
  ('1180', 1180, 820, 1.0, const []),
  ('kat-genis', 1200, 800, 1.0, const [DisplayFeature(bounds: Rect.fromLTWH(590, 0, 20, 800), type: DisplayFeatureType.fold, state: DisplayFeatureState.postureFlat)]),
  ('kat-dar-kapak', 340, 800, 1.0, const []),
  ('kat-yatay-mentese', 800, 1100, 1.0, const [DisplayFeature(bounds: Rect.fromLTWH(0, 540, 800, 20), type: DisplayFeatureType.hinge, state: DisplayFeatureState.postureHalfOpened)]),
];

Future<Uint8List> _yaz(WidgetTester t, GlobalKey k, String ad) async {
  final ro = t.renderObject<RenderRepaintBoundary>(find.byKey(k));
  late Uint8List rgba;
  await t.runAsync(() async {
    final img = await ro.toImage(pixelRatio: 1.0);
    final png = await img.toByteData(format: ui.ImageByteFormat.png);
    File('$_dizin/$ad.png')
      ..createSync(recursive: true)
      ..writeAsBytesSync(png!.buffer.asUint8List());
    rgba = (await img.toByteData(format: ui.ImageByteFormat.rawRgba))!.buffer.asUint8List();
  });
  return rgba;
}

double _lum(int r, int g, int b) {
  double c(int v) {
    final x = v / 255.0;
    return x <= 0.03928 ? x / 12.92 : math.pow((x + 0.055) / 1.055, 2.4).toDouble();
  }
  return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
}

double _kontrast(double a, double b) => (math.max(a, b) + 0.05) / (math.min(a, b) + 0.05);

/// Yazı kutusu içindeki ARKA PLAN piksellerini yazı pikselinden ayırıp yazı rengiyle kontrastını ölçer.
/// Yazı pikseli: yazı rengine, arka plan medyanından daha yakın olanlar. Kenar yumuşatma bandı (yazı rengine %90'dan yakın pikseller) dışarıda bırakılır.
Map<String, Object?>? _olc(Uint8List rgba, int w, int h, Rect r, Color yazi) {
  final x0 = r.left.floor().clamp(0, w - 1).toInt(), x1 = r.right.ceil().clamp(1, w).toInt(), y0 = r.top.floor().clamp(0, h - 1).toInt(), y1 = r.bottom.ceil().clamp(1, h).toInt();
  final px = <List<int>>[];
  for (var y = y0; y < y1; y++) {
    for (var x = x0; x < x1; x++) {
      final i = (y * w + x) * 4;
      px.add([rgba[i], rgba[i + 1], rgba[i + 2]]);
    }
  }
  if (px.length < 20) return null;
  final yr = (yazi.r * 255).round(), yg = (yazi.g * 255).round(), yb = (yazi.b * 255).round();
  double dist(List<int> p) => math.sqrt(math.pow(p[0] - yr, 2) + math.pow(p[1] - yg, 2) + math.pow(p[2] - yb, 2));
  final lumlar = px.map((p) => _lum(p[0], p[1], p[2])).toList()..sort();
  final medL = lumlar[lumlar.length ~/ 2];
  // arka plan referansı: kutunun medyan parlaklığına en yakın piksel
  final ref = px.reduce((a, b) => (_lum(a[0], a[1], a[2]) - medL).abs() <= (_lum(b[0], b[1], b[2]) - medL).abs() ? a : b);
  final aralik = dist(ref);
  if (aralik < 40) return null; // yazı rengi arka planla neredeyse aynı: ölçüm anlamsız
  final yl = _lum(yr, yg, yb);
  final kont = <double>[];
  for (final p in px) {
    if (dist(p) > 0.9 * aralik) kont.add(_kontrast(yl, _lum(p[0], p[1], p[2])));
  }
  if (kont.length < 10) return null;
  kont.sort();
  return {'min': double.parse(kont.first.toStringAsFixed(2)), 'p5': double.parse(kont[(kont.length * 0.05).floor()].toStringAsFixed(2)), 'medyan': double.parse(kont[kont.length ~/ 2].toStringAsFixed(2)), 'n': kont.length};
}

Color _yaziRengi(WidgetTester t, Finder f) {
  final el = t.element(f);
  final w = t.widget<Text>(f);
  return DefaultTextStyle.of(el).style.merge(w.style).color ?? Colors.black;
}

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    if (_dizin != null) await fontlariYukle();
  });
  tearDownAll(() {
    if (_dizin != null && _olcumler.isNotEmpty) {
      File('$_dizin/olcum-berrak.json')
        ..createSync(recursive: true)
        ..writeAsStringSync(const JsonEncoder.withIndent(' ').convert(_olcumler));
    }
  });

  for (final (ad, w, h, o, ozellik) in _cfgler) {
    final ciftler = ad == '390' ? [(false, 'opak'), (true, 'berrak'), (false, 'berrak'), (true, 'opak')] : [(false, 'opak'), (true, 'berrak')];
    for (final (koyu, cam) in ciftler) {
      for (final soru in ['kisa', 'uzun', 'mat']) {
        final etiket = 'sc-$ad-${koyu ? 'koyu' : 'acik'}-$cam-$soru';
        testWidgets('görüntü $etiket', (t) async {
          t.platformDispatcher.textScaleFactorTestValue = o;
          addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
          ekran(t, w, yukseklik: h);
          if (ozellik.isNotEmpty) {
            t.view.displayFeatures = ozellik;
            addTearDown(t.view.resetDisplayFeatures);
          }
          final s = SahteSunucu();
          final q = Map<String, dynamic>.from(soru == 'kisa' ? gercekKisa : (soru == 'uzun' ? gercekUzun : _mat));
          s.sorular
            ..clear()
            ..add(q);
          s.dogruSecenek[q['id'] as String] = soru == 'kisa' ? gercekKisaDogru : (soru == 'uzun' ? gercekUzunDogru : 2);
          final m = model(s);
          await m.baslat();
          await m.camDegistir(cam);
          final k = GlobalKey();
          await t.pumpWidget(RepaintBoundary(key: k, child: MaterialApp(debugShowCheckedModeBanner: false, theme: akeTema(koyu: koyu), home: SoruEkrani(model: m, ders: '${q['s']}', konu: '${q['t']}'))));
          await t.pumpAndSettle();
          await _yaz(t, k, '$etiket-0-bos');
          final sec = soru == 'uzun' ? find.textContaining('Liderlerin').first : find.text('3').first;
          await t.ensureVisible(sec);
          await t.pumpAndSettle();
          await t.tap(sec);
          await t.pumpAndSettle();
          if (cam == 'berrak') {
            // Çubuğun arkasında gerçek içerik görünsün: kaydırmayı biraz geri al (kısa soruda kaydırılacak yer yoktur, düz kalır).
            final tek = find.byKey(const ValueKey('soru-tek-panel'));
            if (tek.evaluate().isNotEmpty) {
              await t.drag(tek, const Offset(0, 180), warnIfMissed: false);
              await t.pumpAndSettle();
            }
          }
          final rgba = await _yaz(t, k, '$etiket-1-secili');
          if (cam == 'berrak' && o == 1.0 && ad != 'kat-yatay-mentese') {
            final ip = find.byKey(const ValueKey('soru-ipucu'));
            if (ip.evaluate().isNotEmpty) {
              final r = _olc(rgba, w.toInt(), h.toInt(), t.getRect(ip), _yaziRengi(t, ip));
              if (r != null) _olcumler.add({'ad': etiket, 'oge': 'soru-ipucu', 'tema': koyu ? 'koyu' : 'acik', ...r});
            }
          }
          await t.tap(find.text('Cevapla'));
          await t.pumpAndSettle();
          await _yaz(t, k, '$etiket-2-cevaplandi');
          await t.pumpWidget(const SizedBox());
        }, skip: _dizin == null);
      }
    }
  }

  // Berrak alt gezinme: içerik (Ana sayfa kartları) ÇUBUĞUN ARKASINDA kayarken etiketlerin gerçek piksel kontrastı; 4 palet × açık/koyu.
  for (final palet in ['mercan', 'zumrut', 'lavanta', 'bakir']) {
    for (final koyu in [false, true]) {
      final etiket = 'nav-berrak-$palet-${koyu ? 'koyu' : 'acik'}';
      testWidgets('ölçüm $etiket', (t) async {
        ekran(t, 390, yukseklik: 844);
        final simdi = DateTime.now();
        final gun = '${simdi.year}-${simdi.month.toString().padLeft(2, '0')}-${simdi.day.toString().padLeft(2, '0')}';
        final s = SahteSunucu()
          ..veriAlanlari = {
            'profile': {'_u': 1, 'profile': {'name': 'Test', 'alan': 'SAY', 'gunluk': 20}},
            'stats': {'_u': 1, 'daily': {gun: {'q': 5, 'c': 3, 'tp': {}}}, 'topic': {}},
            'plan': {'_u': 1, 'plan': {'tasks': [{'id': 'g1', 'day': simdi.weekday - 1, 'text': 'Hareket konu tekrarı', 's': 'fizik', 'min': 40, 'done': false}]}},
          };
        final m = model(s);
        await m.baslat();
        await m.paletDegistir(palet);
        await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
        await m.camDegistir('berrak');
        final k = GlobalKey();
        await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
        await t.pumpAndSettle();
        // içeriği, kartlar gezinmenin arkasına gelecek kadar kaydır
        await t.drag(find.byType(Scrollable).first, const Offset(0, -260), warnIfMissed: false);
        await t.pumpAndSettle();
        final rgba = await _yaz(t, k, etiket);
        final nav = find.byWidgetPredicate((x) => x.key.toString().contains('alt-gezinme-berrak'));
        for (final ad in ['Ana sayfa', 'Soru çöz', 'Deneme', 'AI', 'Menü']) {
          final f = find.descendant(of: nav, matching: find.text(ad));
          if (f.evaluate().isEmpty) continue;
          final r = _olc(rgba, 390, 844, t.getRect(f.first), _yaziRengi(t, f.first));
          if (r != null) _olcumler.add({'ad': etiket, 'oge': 'nav:$ad', 'palet': palet, 'tema': koyu ? 'koyu' : 'acik', ...r});
        }
        await t.pumpWidget(const SizedBox());
      }, skip: _dizin == null);
    }
  }
}
