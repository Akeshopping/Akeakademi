// GÖRÜNTÜ ÜRETİMİ (Flutter widget render'ı). EMÜLATÖR VEYA GERÇEK CİHAZ KANITI DEĞİLDİR: gerçek uygulama kodunun
// test motorunda (yazılım çizimi, gerçek AkeSans yazı tipleri) çizilmiş halidir. Yalnız GORSEL_DIZIN verilirse çalışır.
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';

import '../ozellik_test.dart' show ekran, model;
import '../sahte_sunucu.dart';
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

/// Test motoru varsayılan olarak "Ahem" (kutu) yazı tipini kullanır; gerçek AkeSans/AkeSerif/AkeRakam ve Material simgeleri yüklenir.
Future<void> _fontlariYukle() async {
  for (final aile in ['AkeSans', 'AkeSerif', 'AkeRakam']) {
    final y = FontLoader(aile);
    for (final f in Directory('assets/fontlar').listSync().whereType<File>().where((f) => f.path.contains('/$aile-'))) {
      y.addFont(Future.value(ByteData.sublistView(f.readAsBytesSync())));
    }
    await y.load();
  }
  final kok = Platform.environment['FLUTTER_ROOT'];
  final ikon = kok == null ? null : File('$kok/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
  if (ikon != null && ikon.existsSync()) {
    final y = FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(ikon.readAsBytesSync())));
    await y.load();
  } else {
    stdout.writeln('UYARI: MaterialIcons bulunamadı; simgeler kutu görünür');
  }
}

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    if (_dizin != null) await _fontlariYukle();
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
        await t.pump();
        await _yaz(t, k, '$etiket-gercek-${uzun ? 'uzun' : 'kisa'}-1-secili');
        await t.tap(find.text('Cevapla'));
        await t.pumpAndSettle();
        await _yaz(t, k, '$etiket-gercek-${uzun ? 'uzun' : 'kisa'}-2-cevaplandi');
        await t.pumpWidget(const SizedBox());
      }, skip: _dizin == null);
    }
  }
}
