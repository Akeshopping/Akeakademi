// DENEME · GÖRÜNTÜLER (Flutter widget render'ı; gerçek soru metinleri gercek_veri.dart'tan). EMÜLATÖR / SİMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR.
// Yalnız GORSEL_DIZIN verilirse çalışır. Görüntüler bu HEAD'in kodundan, aynı çalıştırmada üretilir.
import 'dart:io';
import 'dart:ui' as ui;
import 'dart:ui' show DisplayFeature, DisplayFeatureState, DisplayFeatureType;

import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/tema.dart' show akeTema;
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../ozellik_test.dart' show ekran, model;
import '../sahte_sunucu.dart';
import 'font_yukle.dart';
import 'gercek_veri.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];

typedef _Cfg = (String ad, double w, double h, double olcek, List<DisplayFeature> ozellik);
final List<_Cfg> _cfgler = [
  ('320', 320, 640, 1.0, const []),
  ('320x2', 320, 640, 2.0, const []),
  ('390', 390, 844, 1.0, const []),
  ('390x2', 390, 844, 2.0, const []),
  ('820', 820, 1180, 1.0, const []),
  ('1180', 1180, 820, 1.0, const []),
  ('kat-genis', 1000, 1100, 1.0, const [DisplayFeature(bounds: Rect.fromLTWH(540, 0, 20, 1100), type: DisplayFeatureType.fold, state: DisplayFeatureState.unknown)]),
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

Future<void> _ust(WidgetTester t) async {
  final k = find.byType(Scrollable);
  if (k.evaluate().isNotEmpty) {
    await t.drag(k.first, const Offset(0, 5000), warnIfMissed: false);
    await t.pumpAndSettle();
  }
}

Future<void> _gor(WidgetTester t, Finder f) async {
  if (f.evaluate().isEmpty) {
    await t.dragUntilVisible(f, find.byType(Scrollable).first, const Offset(0, -150), maxIteration: 120);
  }
  await t.ensureVisible(f);
  await t.pumpAndSettle();
}

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    if (_dizin != null) await fontlariYukle();
  });
  for (final (ad, w, h, o, ozellik) in _cfgler) {
    final ciftler = ad == '390' ? [(false, 'opak'), (true, 'opak'), (false, 'berrak'), (true, 'berrak')] : [(false, 'opak'), (true, 'opak')];
    for (final (koyu, cam) in ciftler) {
      for (final durum in ['soru', 'bos-donus', 'bitir-onay', 'sonuc', 'isaret', 'kagit']) {
        final etiket = 'dn-$ad-${koyu ? 'koyu' : 'acik'}-$cam-$durum';
        testWidgets('görüntü $etiket', (t) async {
          t.platformDispatcher.textScaleFactorTestValue = o;
          addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
          ekran(t, w, yukseklik: h);
          if (ozellik.isNotEmpty) {
            t.view.displayFeatures = ozellik;
            addTearDown(t.view.resetDisplayFeatures);
          }
          final s = SahteSunucu();
          final q2 = Map<String, dynamic>.from(gercekUzun)..['id'] = 'q2';
          final q1 = Map<String, dynamic>.from(gercekKisa)..['id'] = 'q1';
          final q3 = Map<String, dynamic>.from(gercekKisa)..['id'] = 'q3';
          s.sorular
            ..clear()
            ..addAll([q1, q2, q3]);
          s.dogruSecenek..['q1'] = gercekKisaDogru..['q2'] = gercekUzunDogru..['q3'] = gercekKisaDogru;
          final m = model(s);
          await m.baslat();
          await m.camDegistir(cam);
          final k = GlobalKey();
          await t.pumpWidget(RepaintBoundary(key: k, child: MaterialApp(debugShowCheckedModeBanner: false, theme: akeTema(koyu: koyu), home: DenemeEkrani(model: m, plan: DenemePlani(adet: 3, ders: 'mat', sureDk: 4)))));
          await t.pumpAndSettle();
          if (durum != 'soru') {
            await _gor(t, find.byKey(const ValueKey('deneme-sik-1')));
            await t.tap(find.byKey(const ValueKey('deneme-sik-1'))); // soru 1: bir cevap
            await t.pumpAndSettle();
          }
          if (durum == 'isaret' || durum == 'kagit') {
            await _gor(t, find.byKey(const ValueKey('deneme-isaret')));
            await t.tap(find.byKey(const ValueKey('deneme-isaret')));
            await t.pumpAndSettle();
            await _gor(t, find.byKey(const ValueKey('deneme-kagit')));
          }
          if (durum == 'kagit') {
            await t.tap(find.byKey(const ValueKey('deneme-kagit')));
            await t.pumpAndSettle();
          }
          if (durum == 'bitir-onay' || durum == 'sonuc') {
            await _ust(t);
            await t.ensureVisible(find.byKey(const ValueKey('deneme-bitir')));
            await t.pumpAndSettle();
            await t.tap(find.byKey(const ValueKey('deneme-bitir')));
            await t.pumpAndSettle();
          }
          await _yaz(t, k, '$etiket-0');
          if (durum == 'bitir-onay') {
            final kay = find.byKey(const ValueKey('deneme-bitir-kaydirma'));
            await t.drag(kay, const Offset(0, -4000), warnIfMissed: false);
            await t.pumpAndSettle();
            await _yaz(t, k, '$etiket-1-son');
          }
          if (durum == 'sonuc') {
            await t.dragUntilVisible(find.byKey(const ValueKey('deneme-bitir-onay')), find.byKey(const ValueKey('deneme-bitir-kaydirma')), const Offset(0, -120), maxIteration: 80);
            await t.tap(find.byKey(const ValueKey('deneme-bitir-onay')));
            await t.pumpAndSettle();
            await _yaz(t, k, '$etiket-1-sonuc-ust');
            await t.drag(find.byType(Scrollable).first, const Offset(0, -900), warnIfMissed: false);
            await t.pumpAndSettle();
            await _yaz(t, k, '$etiket-2-sonuc-alt');
          }
          expect(t.takeException(), isNull);
          await t.pumpWidget(const SizedBox());
        }, skip: _dizin == null);
      }
    }
  }
}
