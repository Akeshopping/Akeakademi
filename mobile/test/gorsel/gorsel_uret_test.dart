// GÖRÜNTÜ ÜRETİMİ (Flutter widget render'ı). EMÜLATÖR VEYA GERÇEK CİHAZ KANITI DEĞİLDİR: gerçek uygulama kodunun
// test motorunda (yazılım çizimi, gerçek AkeSans yazı tipleri) çizilmiş halidir. Yalnız GORSEL_DIZIN verilirse çalışır.
import 'dart:io';
import 'dart:ui' as ui;
import 'dart:ui' show DisplayFeature, DisplayFeatureState, DisplayFeatureType;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/esik.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/hesap_verisi.dart';

import '../destek/kaydirici_secici.dart';
import '../ozellik_test.dart' show ekran, model;
import '../sahte_sunucu.dart';
import 'font_yukle.dart';
import 'gercek_veri.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];

SahteSunucu _sunucu() {
  final simdi = DateTime.now();
  final s = SahteSunucu()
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
  return s;
}

Future<void> _yaz(WidgetTester t, GlobalKey k, String ad) async {
  final ro = t.renderObject<RenderRepaintBoundary>(find.byKey(k));
  await t.runAsync(() async {
    final img = await ro.toImage(pixelRatio: 1.0);
    final b = await img.toByteData(format: ui.ImageByteFormat.png);
    final f = File('$_dizin/$ad.png')..createSync(recursive: true);
    f.writeAsBytesSync(b!.buffer.asUint8List());
  });
}

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    if (_dizin != null) await fontlariYukle();
  });
  final yapilandirmalar = <(String, double, double, double, bool)>[
    ('820', 820, 1180, 1.0, false),
    ('820', 820, 1180, 2.0, false),
    ('820', 820, 1180, 1.0, true),
    ('1180', 1180, 820, 1.0, false),
    ('1180', 1180, 820, 2.0, false),
    ('1180', 1180, 820, 1.0, true),
    ('390', 390, 844, 1.0, false),
    ('390', 390, 844, 2.0, false),
    ('390', 390, 844, 1.0, true),
    ('820', 820, 1180, 2.0, true),
    ('1180', 1180, 820, 2.0, true),
    ('390', 390, 844, 2.0, true),
  ];
  for (final (ad, w, h, o, koyu) in yapilandirmalar) {
    final etiket = '$ad-x${o.toStringAsFixed(0)}-${koyu ? 'koyu' : 'acik'}';
    testWidgets('görüntü $etiket', (t) async {
      t.platformDispatcher.textScaleFactorTestValue = o;
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      ekran(t, w, yukseklik: h);
      final m = model(_sunucu());
      await m.baslat();
      await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
      final k = GlobalKey();
      await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
      await t.pumpAndSettle();
      await _yaz(t, k, '$etiket-ana');
      m.sekmeGit(1);
      await t.pumpAndSettle();
      await _yaz(t, k, '$etiket-sorucoz');
      for (final (ad2, s) in [('plan', MenuSayfasi.plan), ('gelisim', MenuSayfasi.gelisim), ('ayarlar', MenuSayfasi.ayarlar)]) {
        m.menuyeGit(s);
        await t.pumpAndSettle();
        await _yaz(t, k, '$etiket-$ad2');
      }
      await t.pumpWidget(const SizedBox());
    }, skip: _dizin == null);

    testWidgets('görüntü $etiket gelisim-dolu', (t) async {
      t.platformDispatcher.textScaleFactorTestValue = o;
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      ekran(t, w, yukseklik: h);
      final sd = SahteSunucu()..veriAlanlari = doluHesapAlanlari(DateTime.now());
      final m = model(sd);
      await m.baslat();
      await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
      final k = GlobalKey();
      await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
      await t.pumpAndSettle();
      m.menuyeGit(MenuSayfasi.gelisim);
      await t.pumpAndSettle();
      await _yaz(t, k, '$etiket-gelisim-dolu');
      await t.pumpWidget(const SizedBox());
    }, skip: _dizin == null);

    for (final uzun in [false, true]) {
      testWidgets('görüntü $etiket GERÇEK soru ${uzun ? 'uzun' : 'kisa'}', (t) async {
        t.platformDispatcher.textScaleFactorTestValue = o;
        addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
        ekran(t, w, yukseklik: h);
        final s = SahteSunucu();
        final gercek = Map<String, dynamic>.from(uzun ? gercekUzun : gercekKisa);
        s.sorular
          ..clear()
          ..add(gercek);
        s.dogruSecenek[gercek['id'] as String] = uzun ? gercekUzunDogru : gercekKisaDogru;
        final m = model(s);
        await m.baslat();
        final k = GlobalKey();
        await t.pumpWidget(RepaintBoundary(key: k, child: MaterialApp(debugShowCheckedModeBanner: false, theme: akeTema(koyu: koyu), home: SoruEkrani(model: m, ders: '${gercek['s']}', konu: '${gercek['t']}'))));
        await t.pumpAndSettle();
        await _yaz(t, k, '$etiket-gercek-${uzun ? 'uzun' : 'kisa'}-0-bos');
        // YANLIŞ şık (C) seçilir: seçili durum, ardından cevap sonrası (yanlış C + doğru B) görüntülenir
        await t.tap(uzun ? find.textContaining('Liderlerin').first : find.text('3').first);
        await t.pumpAndSettle(); // 180 ms seçim animasyonu bitsin (önceki sürümde tek kare alınıp rozet yarı geçişte silik görünüyordu)
        await _yaz(t, k, '$etiket-gercek-${uzun ? 'uzun' : 'kisa'}-1-secili');
        await t.tap(find.text('Cevapla'));
        await t.pumpAndSettle();
        await _yaz(t, k, '$etiket-gercek-${uzun ? 'uzun' : 'kisa'}-2-cevaplandi');
        await t.pumpWidget(const SizedBox());
      }, skip: _dizin == null);
    }
  }

  // AKE Rotası: Ana sayfa durumları (sıradaki / gün tamam / devam eden test / veri yok) ve Şeffaflık ayarı, açık+koyu.
  for (final (ad, w, h) in [('390', 390.0, 1500.0), ('820', 820.0, 1180.0)]) {
    for (final koyu in [false, true]) {
      final etiket = '$ad-${koyu ? 'koyu' : 'acik'}';
      for (final durum in ['siradaki', 'tamam', 'devam', 'veriyok']) {
        testWidgets('görüntü rota $etiket ana-$durum', (t) async {
          ekran(t, w, yukseklik: h);
          final simdi = DateTime.now();
          final gun = '${simdi.year}-${simdi.month.toString().padLeft(2, '0')}-${simdi.day.toString().padLeft(2, '0')}';
          final tamam = durum == 'tamam';
          final s = SahteSunucu()
            ..veriHata = durum == 'veriyok'
            ..veriAlanlari = {
              'profile': {'_u': 1, 'profile': {'name': 'Test', 'alan': 'SAY', 'gunluk': 20}},
              'stats': {'_u': 1, 'daily': {gun: {'q': tamam ? 20 : 5, 'c': 3, 'tp': {}}}, 'topic': {}},
              'plan': {'_u': 1, 'plan': {'tasks': [{'id': 'g1', 'day': simdi.weekday - 1, 'text': 'Hareket konu tekrarı', 's': 'fizik', 'min': 40, 'done': tamam}]}},
            };
          final m = model(s);
          await m.baslat();
          if (durum == 'devam') {
            final o = await m.api.oturumOlustur(istek: 'i1', adet: 4, ders: 'mat', konu: 'Sayılar');
            await m.api.cevapVer(oturum: o.oturum, soru: 'q1', secim: 2);
          }
          await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
          final k = GlobalKey();
          await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
          await t.pumpAndSettle();
          await _yaz(t, k, '$etiket-rota-ana-$durum');
          await t.pumpWidget(const SizedBox());
        }, skip: _dizin == null);
      }
      for (final cam in ['opak', 'dengeli', 'berrak']) {
        testWidgets('görüntü rota $etiket ayarlar-cam-$cam', (t) async {
          ekran(t, w, yukseklik: 1900);
          final m = model(_sunucu());
          await m.baslat();
          await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
          await m.camDegistir(cam);
          final k = GlobalKey();
          await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
          await t.pumpAndSettle();
          m.menuyeGit(MenuSayfasi.ayarlar);
          await t.pumpAndSettle();
          await _yaz(t, k, '$etiket-rota-ayarlar-cam-$cam');
          await t.pumpWidget(const SizedBox());
        }, skip: _dizin == null);
      }
    }
  }
  // Eşik 2.1: kapı ilerlemesi, Odak Odası, görev düzenleme, net grafiği ve yeni ayarlar (widget render, cihaz değil)
  Future<void> resimler(WidgetTester t) async {
    await t.runAsync(() async {
      for (final e in find.byType(Image).evaluate().toList()) {
        await precacheImage((e.widget as Image).image, e);
      }
    });
    await t.pump(const Duration(milliseconds: 100));
  }

  for (final (ad, w, h, koyu, palet, soru) in <(String, double, double, bool, String, int)>[
    ('390-acik', 390, 844, false, 'mercan', 10),
    ('390-koyu', 390, 844, true, 'mercan', 26),
    ('390-zumrut', 390, 844, false, 'zumrut', 40),
    ('390-lavanta-koyu', 390, 844, true, 'lavanta', 0),
    ('320-bakir', 320, 640, false, 'bakir', 16),
    ('820-acik', 820, 1180, false, 'mercan', 26),
    ('1180-koyu', 1180, 820, true, 'mercan', 26),
    ('844-yatay', 844, 390, false, 'mercan', 26),
  ]) {
    testWidgets('görüntü esik $ad', (t) async {
      ekran(t, w, yukseklik: h);
      final simdi = DateTime.now();
      final alan = doluHesapAlanlari(simdi);
      ((alan['stats'] as Map)['daily'] as Map)[HesapVerisi.gunAnahtari(simdi)] = {'q': soru, 'c': soru ~/ 2, 'fm': 40, 'tp': {}};
      for (final e in ((alan['exams'] as Map)['exams'] as List).cast<Map>()) {
        e['type'] = 'TYT';
      }
      final m = model(SahteSunucu()..veriAlanlari = alan);
      await m.baslat();
      await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
      await m.paletDegistir(palet);
      final k = GlobalKey();
      KapiSahnesi.sonKare = 0;
      await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
      await t.pumpAndSettle();
      await resimler(t);
      await _yaz(t, k, 'esik-$ad-ana');
      m.menuyeGit(MenuSayfasi.gelisim);
      await t.pumpAndSettle();
      await t.dragUntilVisible(find.byKey(const ValueKey('net-grafik')), sayfaKaydiriciIlk(), const Offset(0, -200), maxIteration: 80);
      await t.ensureVisible(find.byKey(const ValueKey('net-grafik')));
      await t.pumpAndSettle();
      await _yaz(t, k, 'esik-$ad-net');
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      await t.dragUntilVisible(find.byKey(const ValueKey('acilis-ilk')), sayfaKaydiriciIlk(), const Offset(0, -200), maxIteration: 80);
      await t.ensureVisible(find.byKey(const ValueKey('acilis-ilk')));
      await t.pumpAndSettle();
      await _yaz(t, k, 'esik-$ad-ayarlar');
      m.menuyeGit(MenuSayfasi.plan);
      await t.pumpAndSettle();
      await _yaz(t, k, 'esik-$ad-plan');
      await t.dragUntilVisible(find.byKey(const ValueKey('gorev-duzenle-d1')), sayfaKaydiriciIlk(), const Offset(0, -150), maxIteration: 80);
      await t.ensureVisible(find.byKey(const ValueKey('gorev-duzenle-d1')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('gorev-duzenle-d1')));
      await t.pumpAndSettle();
      await _yaz(t, k, 'esik-$ad-duzenle');
      Navigator.of(t.element(find.byKey(const ValueKey('gorev-metin')))).pop();
      await t.pumpAndSettle();
      await t.dragUntilVisible(find.byKey(const ValueKey('odak-tam')), sayfaKaydiriciIlk(), const Offset(0, -150), maxIteration: 80);
      await t.ensureVisible(find.byKey(const ValueKey('odak-tam')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('odak-tam')));
      await t.pumpAndSettle();
      await resimler(t);
      await _yaz(t, k, 'esik-$ad-odak');
      await t.pumpWidget(const SizedBox());
    }, skip: _dizin == null);
  }

  testWidgets('görüntü rota katlanabilir 1000x1100 kat izi (widget render, cihaz değil)', (t) async {
    ekran(t, 1000, yukseklik: 1100);
    t.view.displayFeatures = [const DisplayFeature(bounds: Rect.fromLTWH(540, 0, 20, 1100), type: DisplayFeatureType.fold, state: DisplayFeatureState.unknown)];
    addTearDown(t.view.resetDisplayFeatures);
    final m = model(_sunucu());
    await m.baslat();
    final k = GlobalKey();
    await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
    await t.pumpAndSettle();
    await _yaz(t, k, 'katlanabilir-1000-ana');
    m.menuyeGit(MenuSayfasi.ayarlar);
    await t.pumpAndSettle();
    await _yaz(t, k, 'katlanabilir-1000-ayarlar');
    await t.pumpWidget(const SizedBox());
  }, skip: _dizin == null);
}
