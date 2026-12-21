// PLAN EKRANI · YENİ DÜZEN GÖRÜNTÜLERİ + PİKSEL ÖLÇÜMÜ (Flutter widget render'ı). EMÜLATÖR / SİMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR.
// Her görüntü bu HEAD'in kodundan, aynı çalıştırmada üretilir. Yalnız GORSEL_DIZIN verilirse çalışır.
import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;
import 'dart:ui' show DisplayFeature, DisplayFeatureState, DisplayFeatureType;

import 'package:ake_akademi/durum/uygulama.dart' show MenuSayfasi;
import 'package:ake_akademi/ui/kok.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../ozellik_test.dart' show ekran, model;
import '../sahte_sunucu.dart';
import 'font_yukle.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];
final List<Map<String, Object?>> _olcumler = [];

DateTime _saat() => DateTime(2026, 12, 11, 10, 0, 0); // Cuma = gün 4

typedef _Cfg = (String ad, double w, double h, double olcek, List<DisplayFeature> ozellik);

final List<_Cfg> _cfgler = [
  ('320', 320, 640, 1.0, const []),
  ('320x2', 320, 640, 2.0, const []),
  ('390', 390, 844, 1.0, const []),
  ('390x2', 390, 844, 2.0, const []),
  ('820', 820, 1180, 1.0, const []),
  ('1180', 1180, 820, 1.0, const []),
  ('kat-genis', 1000, 1100, 1.0, const [DisplayFeature(bounds: Rect.fromLTWH(540, 0, 20, 1100), type: DisplayFeatureType.fold, state: DisplayFeatureState.unknown)]),
  ('kat-dar-kapak', 340, 800, 1.0, const []),
  ('kat-yatay-mentese', 800, 1100, 1.0, const [DisplayFeature(bounds: Rect.fromLTWH(0, 540, 800, 20), type: DisplayFeatureType.hinge, state: DisplayFeatureState.postureHalfOpened)]),
];

Map<String, dynamic> _g(String id, int gun, String metin, {bool bitti = false, String ders = 'mat', int dk = 30}) => {'id': id, 'day': gun, 'text': metin, 's': ders, 'min': dk, 'done': bitti};

const _uzun = 'Türev konusunu baştan sona tekrar et, sonra paragraf sorularında yanlış yaptığım kısımlara dön ve her birinin çözümünü kendi cümlelerinle yaz';

List<Map<String, dynamic>> _gorevler(String d) {
  switch (d) {
    case 'var':
      return [_g('a', 4, 'Paragraf: 25 soru', bitti: true, ders: 'turkce', dk: 30), _g('b', 4, 'Türev tekrarı', dk: 45), _g('c', 4, 'Hareket konu özeti', ders: 'fizik', dk: 40), _g('d', 4, 'Kelime kartları', bitti: true, ders: '', dk: 15), _g('e', 5, 'Geometri: 20 soru', ders: 'geo', dk: 40), _g('f', 3, 'Tarih tekrarı', ders: 'tarih')];
    case 'tamam':
      return [_g('a', 4, 'Paragraf: 25 soru', bitti: true, ders: 'turkce'), _g('b', 4, 'Türev tekrarı', bitti: true, dk: 45), _g('e', 5, 'Geometri: 20 soru', ders: 'geo', dk: 40)];
    case 'gun-bos':
    case 'baska-gun':
      return [_g('e', 5, 'Geometri: 20 soru', ders: 'geo', dk: 40), _g('f', 6, 'Kimya mol problemleri', ders: 'kimya', dk: 35)];
    case 'cok-uzun':
      return [_g('u', 4, _uzun, dk: 90), for (var i = 0; i < 11; i++) _g('m$i', 4, 'Görev ${i + 1}: ${i % 3 == 0 ? 'Orta uzunlukta bir görev adı' : 'Kısa'}', ders: ['mat', 'fizik', 'turkce'][i % 3], dk: 20 + i, bitti: i % 4 == 0), _g('z', 6, _uzun, ders: 'kimya', dk: 60)];
    default:
      return [];
  }
}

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
      File('$_dizin/olcum-plan.json')
        ..createSync(recursive: true)
        ..writeAsStringSync(const JsonEncoder.withIndent(' ').convert(_olcumler));
    }
  });

  for (final (ad, w, h, o, ozellik) in _cfgler) {
    final ciftler = ad == '390' ? [(false, 'opak'), (true, 'berrak'), (false, 'berrak'), (true, 'opak')] : [(false, 'opak'), (true, 'berrak')];
    for (final (koyu, cam) in ciftler) {
      for (final durum in ['var', 'tamam', 'gun-bos', 'bos', 'baska-gun', 'hata', 'cok-uzun']) {
        // kat/menteşe ve 320x2 için tüm durumlar çok fazla: ana üç durum yeter
        if ((ad.startsWith('kat-') || ad == '320x2') && !['var', 'cok-uzun', 'hata'].contains(durum)) continue;
        final etiket = 'pl-$ad-${koyu ? 'koyu' : 'acik'}-$cam-$durum';
        testWidgets('görüntü $etiket', (t) async {
          t.platformDispatcher.textScaleFactorTestValue = o;
          addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
          ekran(t, w, yukseklik: h);
          if (ozellik.isNotEmpty) {
            t.view.displayFeatures = ozellik;
            addTearDown(t.view.resetDisplayFeatures);
          }
          final s = SahteSunucu();
          if (durum == 'hata') {
            s.veriHata = true;
          } else {
            s.veriAlanlari = {'plan': {'_u': 1, 'plan': {'tasks': _gorevler(durum)}}};
          }
          final m = model(s, saat: _saat);
          await m.baslat();
          await m.camDegistir(cam);
          await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
          final k = GlobalKey();
          await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
          await t.pumpAndSettle();
          m.menuyeGit(MenuSayfasi.plan);
          await t.pumpAndSettle();
          if (durum == 'baska-gun') {
            await t.tap(find.byKey(const ValueKey('plan-gun-5')));
            await t.pumpAndSettle();
          }
          final rgba0 = await _yaz(t, k, '$etiket-0-ust');
          if (ad == 'kat-yatay-mentese' && cam == 'opak') {
            // Menteşe bandı (y 540–560): hiçbir metin/düğme pikseli olmamalı → band satırları tek renk (aynı satırda ≤2 farklı renk).
            var bozuk = 0;
            for (var y = 540; y < 560; y++) {
              final renkler = <int>{};
              for (var x = 100; x < w.toInt(); x++) { // x<100: soldaki gezinme rayı tüm yüksekliği kaplar (içerik değil)
                final i = (y * w.toInt() + x) * 4;
                renkler.add((rgba0[i] >> 2) << 16 | (rgba0[i + 1] >> 2) << 8 | (rgba0[i + 2] >> 2));
              }
              if (renkler.length > 2) bozuk++;
            }
            _olcumler.add({'ad': etiket, 'oge': 'mentese-bandi-tekduze', 'bozuk_satir': bozuk, 'satir': 20});
          }
          // Sayfayı sona kaydır (gün kartları, Odak odası, düğmeler): görüntü + Berrak ölçümü
          final kay = find.byType(Scrollable);
          if (kay.evaluate().isNotEmpty) {
            await t.drag(kay.first, const Offset(0, -420), warnIfMissed: false);
            await t.pumpAndSettle();
          }
          await _yaz(t, k, '$etiket-1-orta');
          if (cam == 'berrak' && o == 1.0 && durum == 'var' && ad != 'kat-yatay-mentese') {
            // Ölçülen öğe önce üst çubuk (≈110 dp) ve alt gezinme (≈70 dp) ile ÇAKIŞMAYAN güvenli bölgeye kaydırılır; görüntü o durumda yeniden alınır.
            // (Önceki sürümde başlık üst çubuğun altında kalan bölgeden ölçülüp 2.14:1 çıkmıştı: ölçüm aracı hatası.)
            for (final (oge, f) in [('tamamlananlar-baslik', find.byKey(const ValueKey('plan-tamamlananlar'))), ('bitmis-gorev', find.text('Paragraf: 25 soru')), ('haftayi-sifirla', find.descendant(of: find.byKey(const ValueKey('plan-haftayi-sifirla')), matching: find.text('Haftayı sıfırla')))]) {
              if (oge != 'haftayi-sifirla' && f.evaluate().isEmpty) {
                _olcumler.add({'ad': etiket, 'oge': oge, 'tema': koyu ? 'koyu' : 'acik', 'olculemedi': 'öğe bulunamadı'});
                continue;
              }
              // Uzun listelerde öğe tembel yapılır: önce görünür olana kadar kaydır.
              if (oge == 'haftayi-sifirla') {
                try {
                  await t.dragUntilVisible(f, kay.first, const Offset(0, -300), maxIteration: 200);
                  await t.pumpAndSettle();
                } catch (_) {}
                if (f.evaluate().isEmpty) {
                  _olcumler.add({'ad': etiket, 'oge': oge, 'tema': koyu ? 'koyu' : 'acik', 'olculemedi': 'öğe kaydırmayla bulunamadı'});
                  continue;
                }
              }
              var r = t.getRect(f.first);
              final hedefY = h * 0.45;
              if (r.top < 150 || r.bottom > h - 110) {
                await t.drag(kay.first, Offset(0, -(r.top - hedefY)), warnIfMissed: false);
                await t.pumpAndSettle();
                r = t.getRect(f.first);
              }
              if (r.top < 150 || r.bottom > h - 110) {
                _olcumler.add({'ad': etiket, 'oge': oge, 'tema': koyu ? 'koyu' : 'acik', 'olculemedi': 'öğe güvenli bölgeye getirilemedi'});
                continue;
              }
              final rgba = await _yaz(t, k, '$etiket-olc-$oge');
              final ol = _olc(rgba, w.toInt(), h.toInt(), r, _yaziRengi(t, f.first));
              _olcumler.add(ol == null ? {'ad': etiket, 'oge': oge, 'tema': koyu ? 'koyu' : 'acik', 'olculemedi': 'ölçüm bölgesi yetersiz'} : {'ad': etiket, 'oge': oge, 'tema': koyu ? 'koyu' : 'acik', ...ol});
            }
          }
          await t.drag(kay.first, const Offset(0, -4000), warnIfMissed: false);
          await t.pumpAndSettle();
          await _yaz(t, k, '$etiket-2-son');
          await t.pumpWidget(const SizedBox());
        }, skip: _dizin == null);
      }
    }
  }
}
