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

    for (final uzun in [false, true]) {
      testWidgets('görüntü $etiket soru ${uzun ? 'uzun' : 'kisa'}', (t) async {
        t.platformDispatcher.textScaleFactorTestValue = o;
        addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
        ekran(t, w, yukseklik: h);
        final s = SahteSunucu();
        if (uzun) {
          s.sorular[0]['q'] = 'Bir okulda 9. sınıf öğrencileri sabah ve öğleden sonra olmak üzere iki ayrı grupta kütüphane çalışması yapıyor. Sabah grubunun sayısı öğleden sonra grubunun sayısının üç katından beş eksiktir. Her iki gruptan ikişer öğrenci diğer gruba geçtiğinde sabah grubunun sayısı öğleden sonra grubunun sayısının iki katına eşit oluyor. Buna göre başlangıçta sabah grubunda kaç öğrenci vardır? Çözümünüzü adım adım düşünerek ilerleyiniz ve işlem hatası yapmamaya özen gösteriniz.';
          s.sorular[0]['o'] = [for (final x in ['Birinci', 'İkinci', 'Üçüncü', 'Dördüncü', 'Beşinci']) '$x seçenek: iki basamaklı bir sayıdır ve rakamları toplamı çifttir.'];
        }
        final m = model(s);
        await m.baslat();
        final k = GlobalKey();
        await t.pumpWidget(RepaintBoundary(key: k, child: MaterialApp(debugShowCheckedModeBanner: false, theme: akeTema(koyu: koyu), home: SoruEkrani(model: m, ders: 'mat', konu: 'Sayılar'))));
        await t.pumpAndSettle();
        await t.tap(uzun ? find.textContaining('Üçüncü').first : find.text('c'));
        await t.pump();
        await _yaz(t, k, '$etiket-soru-${uzun ? 'uzun' : 'kisa'}');
        await t.pumpWidget(const SizedBox());
      }, skip: _dizin == null);
    }
  }
}
