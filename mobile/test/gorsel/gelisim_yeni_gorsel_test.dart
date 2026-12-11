// GELİŞİM EKRANI · GÖRÜNTÜLER (Flutter widget render'ı). EMÜLATÖR / SİMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR.
// Yalnız GORSEL_DIZIN verilirse çalışır. Her görüntü bu HEAD'in kodundan, aynı çalıştırmada üretilir.
import 'dart:io';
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
DateTime _saat() => DateTime(2026, 12, 11, 10, 0, 0);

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

String _g(int geri) {
  final d = DateTime(2026, 12, 11 - geri);
  return '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
}

Map<String, dynamic> _stats(Map<int, List<int>> gun, Map<String, List<int>> konu, int odak) => {
      'daily': {for (final e in gun.entries) _g(e.key): {'q': e.value[0], 'c': e.value[1], 'fm': e.key == 0 ? odak : 0}},
      'topic': konu,
    };

Map<String, dynamic> _dn(String id, int gunOnce, num net) => {'id': id, 'kind': 'exam', 'title': 'TYT denemesi', 'date': DateTime(2026, 12, 11 - gunOnce, 12).millisecondsSinceEpoch, 'd': 50, 'y': 20, 'b': 10, 'net': net};

Map<String, dynamic>? _alanlar(String d) {
  switch (d) {
    case 'az':
      return {'stats': _stats({0: [6, 4]}, {'mat|Türev': [4, 2]}, 0)};
    case 'dolu':
      return {
        'stats': _stats({0: [20, 14], 1: [15, 9], 2: [12, 8], 8: [14, 7], 9: [10, 6], 10: [12, 5]}, {'mat|Türev': [30, 5], 'fizik|Hareket': [6, 24], 'kimya|Mol': [18, 9]}, 50),
        'exams': {'exams': [_dn('a', 9, 28), _dn('b', 2, 33.5)]},
      };
    default:
      return {};
  }
}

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
  for (final (ad, w, h, o, ozellik) in _cfgler) {
    final ciftler = ad == '390' || ad == '320' ? [(false, 'opak'), (true, 'berrak'), (false, 'berrak'), (true, 'opak')] : [(false, 'opak'), (true, 'berrak')];
    for (final (koyu, cam) in ciftler) {
      for (final durum in ['hata', 'bos', 'az', 'dolu']) {
        if ((ad.startsWith('kat-') || ad.endsWith('x2')) && durum == 'az') continue;
        final etiket = 'ge-$ad-${koyu ? 'koyu' : 'acik'}-$cam-$durum';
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
            s.veriAlanlari = {..._alanlar(durum)!, 'profile': {'_u': 1, 'profile': {'name': 'Ali', 'alan': 'SAY', 'gunluk': 40}}};
          }
          final m = model(s, saat: _saat);
          await m.baslat();
          await m.camDegistir(cam);
          await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
          final k = GlobalKey();
          await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
          await t.pumpAndSettle();
          m.menuyeGit(MenuSayfasi.gelisim);
          await t.pumpAndSettle();
          await _yaz(t, k, '$etiket-0-ust');
          final kay = find.byType(Scrollable);
          if (kay.evaluate().isNotEmpty) {
            await t.drag(kay.first, const Offset(0, -500), warnIfMissed: false);
            await t.pumpAndSettle();
            await _yaz(t, k, '$etiket-1-orta');
            await t.drag(kay.first, const Offset(0, -4000), warnIfMissed: false);
            await t.pumpAndSettle();
            await _yaz(t, k, '$etiket-2-son');
          }
          await t.pumpWidget(const SizedBox());
        }, skip: _dizin == null);
      }
    }
  }
}
