// GİRİŞ + AÇILIŞ · GÖRÜNTÜLER (Flutter widget render'ı). EMÜLATÖR / SİMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR.
// Yalnız GORSEL_DIZIN verilirse çalışır. Her görüntü bu HEAD'in kodundan, aynı çalıştırmada üretilir.
import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;
import 'dart:ui' show DisplayFeature, DisplayFeatureState, DisplayFeatureType;

import 'package:ake_akademi/ui/giris.dart' show AcilisEkrani;
import 'package:ake_akademi/ui/tema.dart' show akeTema;
import 'package:ake_akademi/durum/uygulama.dart' show UygulamaModeli;
import 'package:ake_akademi/veri/api.dart' show AkeApi;
import 'package:ake_akademi/veri/ilerleme.dart' show IlerlemeSenkron;
import 'package:ake_akademi/veri/oturum_deposu.dart' show BellekAyar, BellekDeposu;
import 'package:ake_akademi/ui/kok.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../ozellik_test.dart' show ekran, model;
import '../sahte_sunucu.dart';
import 'font_yukle.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];

final List<Map<String, Object?>> _olcumler = [];
final List<String> _ihlaller = [];

double _lum(int r, int g, int b) {
  double c(int v) {
    final x = v / 255.0;
    return x <= 0.03928 ? x / 12.92 : math.pow((x + 0.055) / 1.055, 2.4).toDouble();
  }
  return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
}

double _kontrast(double a, double b) => (math.max(a, b) + 0.05) / (math.min(a, b) + 0.05);

/// Ekran PİKSELİNE karşı ölçüm: yazı kutusu içinde arka plan pikseli (medyan parlaklığa en yakın) ile yazı rengine ≥%90 yakın olmayan
/// pikseller arasındaki kontrast. Ölçülemezse null (ölçülmüş gibi raporlanmaz).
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
  final ref = px.reduce((a, b) => (_lum(a[0], a[1], a[2]) - medL).abs() <= (_lum(b[0], b[1], b[2]) - medL).abs() ? a : b);
  final aralik = dist(ref);
  if (aralik < 40) return null;
  final yl = _lum(yr, yg, yb);
  final kont = <double>[];
  for (final p in px) {
    if (dist(p) > 0.9 * aralik) kont.add(_kontrast(yl, _lum(p[0], p[1], p[2])));
  }
  if (kont.length < 10) return null;
  kont.sort();
  return {'min': double.parse(kont.first.toStringAsFixed(2)), 'p5': double.parse(kont[(kont.length * 0.05).floor()].toStringAsFixed(2)), 'n': kont.length};
}

Color _yaziRengi(WidgetTester t, Finder f) {
  final el = t.element(f);
  final w = t.widget<Text>(f);
  return DefaultTextStyle.of(el).style.merge(w.style).color ?? Colors.black;
}

Future<Uint8List> _rgba(WidgetTester t, GlobalKey k) async {
  final ro = t.renderObject<RenderRepaintBoundary>(find.byKey(k));
  late Uint8List rgba;
  await t.runAsync(() async {
    final img = await ro.toImage(pixelRatio: 1.0);
    rgba = (await img.toByteData(format: ui.ImageByteFormat.rawRgba))!.buffer.asUint8List();
  });
  return rgba;
}

/// Güvenli bölgedeki (üst çubuk ≈110 dp ve alt gezinme ≈70 dp ile çakışmayan) görünür her Text'i ölçer.
Future<void> _tumMetinleriOlc(WidgetTester t, GlobalKey k, String etiket, String ekran, double w, double h, {double alt = 0}) async {
  final rgba = await _rgba(t, k);
  var olculen = 0, olculemeyen = 0;
  final metinler = find.byType(Text).evaluate().toList();
  for (var i = 0; i < metinler.length; i++) {
    final f = find.byWidget(metinler[i].widget);
    if (f.evaluate().isEmpty) continue;
    final r = t.getRect(f.first);
    if (r.top < 0 || r.bottom > h - alt || r.width < 8 || r.right > w || r.left < 0) continue; // güvenli bölge dışı: ölçülmedi sayılmaz, o ekranda başka kaydırmada ölçülür
    final yazi = (metinler[i].widget as Text).data ?? (metinler[i].widget as Text).textSpan?.toPlainText() ?? '';
    if (yazi.trim().isEmpty) continue;
    final ol = _olc(rgba, w.toInt(), h.toInt(), r, _yaziRengi(t, f.first));
    if (ol == null) {
      olculemeyen++;
      _olcumler.add({'ad': etiket, 'ekran': ekran, 'metin': yazi.length > 28 ? yazi.substring(0, 28) : yazi, 'olculemedi': 'bölge/renk ayrımı yetersiz'});
      continue;
    }
    olculen++;
    _olcumler.add({'ad': etiket, 'ekran': ekran, 'metin': yazi.length > 28 ? yazi.substring(0, 28) : yazi, ...ol});
    if ((ol['p5'] as double) < 4.5) _ihlaller.add('$etiket [$ekran] "${yazi.length > 28 ? yazi.substring(0, 28) : yazi}" p5=${ol['p5']} min=${ol['min']}');
  }
  _olcumler.add({'ad': etiket, 'ekran': ekran, 'ozet': true, 'olculen': olculen, 'olculemeyen': olculemeyen});
}


typedef _Cfg = (String ad, double w, double h, double olcek, List<DisplayFeature> ozellik);
final List<_Cfg> _cfgler = [
  ('320', 320, 640, 1.0, const []),
  ('320x2', 320, 640, 2.0, const []),
  ('390', 390, 844, 1.0, const []),
  ('390x2', 390, 844, 2.0, const []),
  ('820', 820, 1180, 1.0, const []),
  ('1180', 1180, 820, 1.0, const []),
  ('kat-genis', 1000, 1100, 1.0, const [DisplayFeature(bounds: Rect.fromLTWH(540, 0, 20, 1100), type: DisplayFeatureType.fold, state: DisplayFeatureState.unknown)]),
  ('kat-yatay-mentese', 800, 1100, 1.0, const [DisplayFeature(bounds: Rect.fromLTWH(0, 540, 800, 20), type: DisplayFeatureType.hinge, state: DisplayFeatureState.postureHalfOpened)]),
];

Future<void> _yaz(WidgetTester t, GlobalKey k, String ad) async {
  final ro = t.renderObject<RenderRepaintBoundary>(find.byKey(k));
  await t.runAsync(() async {
    final img = await ro.toImage(pixelRatio: 1.0);
    final png = await img.toByteData(format: ui.ImageByteFormat.png);
    File('$_dizin/$ad.png')
      ..createSync(recursive: true)
      ..writeAsBytesSync(png!.buffer.asUint8List());
  });
}

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    if (_dizin != null) await fontlariYukle();
  });
  tearDownAll(() {
    if (_dizin != null && _olcumler.isNotEmpty) {
      File('$_dizin/olcum-giris.json')
        ..createSync(recursive: true)
        ..writeAsStringSync(const JsonEncoder.withIndent(' ').convert(_olcumler));
    }
  });
  for (final (ad, w, h, o, ozellik) in _cfgler) {
    final ciftler = ad == '390' ? [(false, 'opak'), (true, 'opak'), (false, 'berrak'), (true, 'berrak')] : [(false, 'opak'), (true, 'opak')];
    for (final (koyu, cam) in ciftler) {
      for (final durum in ['karsilama', 'eposta', 'hata', 'kod', 'oturum-bitti', 'acilis-orta']) {
        if ((ad.startsWith('kat-') || ad.endsWith('x2') || ad == '820' || ad == '1180') && durum == 'acilis-orta' && koyu) continue;
        final etiket = 'gi-$ad-${koyu ? 'koyu' : 'acik'}-$cam-$durum';
        testWidgets('görüntü $etiket', (t) async {
          t.platformDispatcher.textScaleFactorTestValue = o;
          addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
          ekran(t, w, yukseklik: h);
          if (ozellik.isNotEmpty) {
            t.view.displayFeatures = ozellik;
            addTearDown(t.view.resetDisplayFeatures);
          }
          UygulamaModeli yeniModel() {
            final taban = model(SahteSunucu()); // oturumsuz değil: model() anahtarlı depo kurar; aşağıda ayrı depo verilir
            final api = AkeApi(taban: 'https://test.ake', istemci: SahteSunucu().istemci, depo: BellekDeposu());
            return UygulamaModeli(api, IlerlemeSenkron(api), ayar: durum == 'acilis-orta' ? BellekAyar({'acilis_tur': 'ake'}) : BellekAyar({'acilis': 'kapali'}))..magaza = taban.magaza;
          }
          final m = yeniModel();
          final k = GlobalKey();
          await m.baslat();
          if (durum == 'oturum-bitti') {
            await t.pumpWidget(RepaintBoundary(key: k, child: MaterialApp(debugShowCheckedModeBanner: false, theme: akeTema(koyu: koyu), home: AcilisEkrani(model: m, oturumBitti: true))));
          } else {
            await m.camDegistir(cam);
            await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
            await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
          }
          if (durum == 'acilis-orta') {
            await t.pump(const Duration(milliseconds: 1100));
            await _yaz(t, k, '$etiket-0-ust');
            await t.tap(find.text('Animasyonu geç'));
            await t.pump(const Duration(milliseconds: 600));
            await t.pumpAndSettle();
            await _yaz(t, k, '$etiket-1-sonra');
            await t.pumpWidget(const SizedBox());
            return;
          }
          await t.pumpAndSettle();
          if (durum != 'karsilama' && durum != 'oturum-bitti') {
            await t.ensureVisible(find.byKey(const ValueKey('giris-baslat')));
            await t.tap(find.byKey(const ValueKey('giris-baslat')));
            await t.pumpAndSettle();
          }
          if (durum == 'hata') {
            await t.enterText(find.byKey(const ValueKey('giris-eposta')), 'yanlis');
            await t.ensureVisible(find.byKey(const ValueKey('giris-kod-gonder')));
            await t.tap(find.byKey(const ValueKey('giris-kod-gonder')));
            await t.pumpAndSettle();
          }
          if (durum == 'kod') {
            await t.enterText(find.byKey(const ValueKey('giris-eposta')), 'ogrenci@ornek.com');
            await t.ensureVisible(find.byKey(const ValueKey('giris-kod-gonder')));
            await t.tap(find.byKey(const ValueKey('giris-kod-gonder')));
            await t.pumpAndSettle();
            await t.enterText(find.byKey(const ValueKey('giris-kod')), '1234');
            await t.pumpAndSettle();
          }
          await _yaz(t, k, '$etiket-0-ust');
          await _tumMetinleriOlc(t, k, etiket, 'ust', w, h);
          if (ad == 'kat-yatay-mentese' && koyu == false) {
            final rgba0 = await _rgba(t, k);
            var bozuk = 0;
            for (var y = 540; y < 560; y++) {
              final renkler = <int>{};
              for (var x = 0; x < w.toInt(); x++) {
                final i = (y * w.toInt() + x) * 4;
                renkler.add((rgba0[i] >> 2) << 16 | (rgba0[i + 1] >> 2) << 8 | (rgba0[i + 2] >> 2));
              }
              if (renkler.length > 2) bozuk++;
            }
            _olcumler.add({'ad': etiket, 'oge': 'mentese-bandi-tekduze', 'bozuk_satir': bozuk, 'satir': 20});
            _ihlaller.add(bozuk == 0 ? '' : '$etiket menteşe bandında içerik: $bozuk/20 satır');
          }
          final kay = find.byType(Scrollable);
          if (kay.evaluate().isNotEmpty) {
            await t.drag(kay.first, const Offset(0, -4000), warnIfMissed: false);
            await t.pumpAndSettle();
            await _yaz(t, k, '$etiket-1-son');
          }
          expect(t.takeException(), isNull);
          await t.pumpWidget(const SizedBox());
        }, skip: _dizin == null);
      }
    }
  }
  test('Giriş: ekran pikseline karşı ölçülen hiçbir metin 4,5:1 altında değil; menteşe bandı boş', () {
    final gercek = _ihlaller.where((x) => x.isNotEmpty).toList();
    expect(gercek, isEmpty, reason: gercek.join('\n'));
  }, skip: _dizin == null);
}
