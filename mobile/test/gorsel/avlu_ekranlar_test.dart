// AVLU MOBİL · bütün ekranların görüntüsü, web önizlemesiyle aynı örnek veriyle (Flutter widget render'ı).
// EMÜLATÖR / SİMÜLATÖR / GERÇEK CİHAZ KANITI DEĞİLDİR. Yalnız GORSEL_DIZIN verilirse çalışır.
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/esik.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/konu.dart';
import 'package:ake_akademi/ui/odak_odasi.dart';
import 'package:ake_akademi/ui/palet.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import '../ozellik_test.dart' show ekran;
import '../sahte_magaza.dart';
import '../sahte_sunucu.dart';
import 'font_yukle.dart';
import 'ornek_ogrenci.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];

/// (ad, en, boy, yazı ölçeği, koyu, palet, dar küme)
final _yapilar = <(String, double, double, double, bool, String, bool)>[
  ('390-acik', 390, 844, 1, false, 'mercan', false),
  ('390-koyu', 390, 844, 1, true, 'mercan', false),
  ('1180-acik', 1180, 820, 1, false, 'mercan', false),
  ('820-koyu', 820, 1180, 1, true, 'mercan', false),
  ('320x2-acik', 320, 640, 2, false, 'mercan', false),
  ('844x390-acik', 844, 390, 1, false, 'mercan', false),
  ('bolunmus-507-acik', 507, 820, 1, false, 'mercan', false),
  for (final p in ['lavanta', 'zumrut', 'bakir']) ('320x2-$p', 320, 640, 2, false, p, true),
  for (final p in ['mercan', 'lavanta', 'zumrut', 'bakir']) ...[('820x1.5-$p-koyu', 820, 1180, 1.5, true, p, true), ('1180x2-$p-acik', 1180, 820, 2, false, p, true), ('320x2-$p-koyu', 320, 640, 2, true, p, true)],
  for (final p in ['lavanta', 'zumrut', 'bakir'])
    for (final koyu in [false, true]) ('390-$p-koyu$koyu', 390, 844, 1, koyu, p, true),
];

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    if (_dizin != null) await fontlariYukle();
  });

  Future<void> yaz(WidgetTester t, GlobalKey k, String ad) async {
    await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 220))); // görseller gerçek zamanda çözülür
    await t.pump(const Duration(milliseconds: 50));
    await t.pump(const Duration(seconds: 1));
    final ro = t.renderObject<RenderRepaintBoundary>(find.byKey(k));
    await t.runAsync(() async {
      final png = await (await ro.toImage(pixelRatio: ro.size.shortestSide < 600 ? 2 : 1.5)).toByteData(format: ui.ImageByteFormat.png);
      File('$_dizin/$ad.png')
        ..createSync(recursive: true)
        ..writeAsBytesSync(png!.buffer.asUint8List());
    });
  }

  for (final (ad, w, h, olcek, koyu, palet, dar) in _yapilar) {
    Future<(UygulamaModeli, GlobalKey)> kur(WidgetTester t, {bool giris = false, bool abonelik = false}) async {
      t.platformDispatcher.textScaleFactorTestValue = olcek;
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      ekran(t, w, yukseklik: h);
      KapiSahnesi.sonKare = 0;
      final s = ornekSunucu()..magazaPaketAcik = abonelik;
      final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(giris ? null : SahteSunucu.anahtar));
      final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}))..magaza = SahteMagaza();
      await m.baslat();
      await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
      await m.paletDegistir(palet);
      final k = GlobalKey();
      await t.pumpWidget(RepaintBoundary(key: k, child: AkeUygulamasi(model: m)));
      await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 200)));
      await t.pumpAndSettle();
      return (m, k);
    }

    Future<void> kaydir(WidgetTester t, GlobalKey k, String isim) async {
      final l = find.byType(Scrollable).hitTestable().evaluate().where((e) => ((e.widget as Scrollable).axisDirection == AxisDirection.down)).toList();
      if (l.isEmpty) return;
      final d = ((l.first as StatefulElement).state as ScrollableState).position;
      if (d.maxScrollExtent < 60) return;
      d.jumpTo((d.pixels + d.viewportDimension * .9).clamp(0, d.maxScrollExtent).toDouble());
      await t.pumpAndSettle();
      await yaz(t, k, '$ad-$isim-2');
    }

    testWidgets('$ad: sekmeler ve menü ekranları', (t) async {
      final (m, k) = await kur(t);
      await yaz(t, k, '$ad-ana');
      if (!dar) await kaydir(t, k, 'ana');
      if (!dar) {
        for (final (i, isim) in const [(1, 'sorucoz'), (2, 'deneme'), (3, 'ai'), (4, 'menu')]) {
          m.sekmeGit(i);
          await t.pumpAndSettle();
          await yaz(t, k, '$ad-$isim');
        }
      }
      for (final s in dar ? [MenuSayfasi.ayarlar, MenuSayfasi.paket] : MenuSayfasi.values) {
        m.menuyeGit(s);
        await t.pump();
        await t.pump(const Duration(seconds: 1));
        await yaz(t, k, '$ad-${s.name}');
        if (!dar) await kaydir(t, k, s.name);
      }
      expect(t.takeException(), isNull);
      await t.pumpWidget(const SizedBox());
    }, skip: _dizin == null);

    testWidgets('$ad: etkin mağaza aboneliği', (t) async {
      final (m, k) = await kur(t, abonelik: true);
      m.menuyeGit(MenuSayfasi.paket);
      await t.pumpAndSettle();
      await t.scrollUntilVisible(find.byKey(const ValueKey('paket-yonet')), 150, scrollable: find.byType(Scrollable).hitTestable().first); // büyük yazıda ilk ekranın altındadır
      await t.pumpAndSettle();
      await yaz(t, k, '$ad-paket-yonet');
      expect(find.byKey(const ValueKey('paket-yonet')), findsOneWidget);
      await t.pumpWidget(const SizedBox());
    }, skip: _dizin == null);

    testWidgets('$ad: soru, deneme, odak, giriş', (t) async {
      var (m, k) = await kur(t);
      NavigatorState gezgin() => t.state<NavigatorState>(find.byType(Navigator).first);
      gezgin().push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, ders: 'mat', adet: 3)));
      await t.pumpAndSettle();
      await yaz(t, k, '$ad-soru');
      await t.ensureVisible(find.text('3').first);
      await t.pumpAndSettle();
      await t.tap(find.text('3').first);
      await t.pumpAndSettle();
      if (!dar) await yaz(t, k, '$ad-soru-secili');
      await t.tap(find.text('Cevapla'));
      await t.pumpAndSettle();
      await yaz(t, k, '$ad-soru-cevap');
      gezgin().popUntil((r) => r.isFirst);
      if (!dar) {
        gezgin().push(MaterialPageRoute<void>(builder: (_) => DenemeEkrani(model: m, plan: const DenemePlani(adet: 5, sureDk: 10))));
        await t.pump();
        await t.pump(const Duration(seconds: 1));
        await yaz(t, k, '$ad-deneme-oturum');
        await t.pumpWidget(const SizedBox());
        (m, k) = await kur(t);
        gezgin().push(MaterialPageRoute<void>(builder: (_) => KonuEkrani(model: m)));
        await t.pumpAndSettle();
        await yaz(t, k, '$ad-konu');
        gezgin().popUntil((r) => r.isFirst);
        await t.pumpAndSettle();
        gezgin().push(MaterialPageRoute<void>(builder: (_) => OdakOdasi(model: m, hesapBugunDk: 25, gorev: 'Eşitsizlikler: 20 soru')));
        await t.pumpAndSettle();
        await yaz(t, k, '$ad-odak');
        await t.pumpWidget(const SizedBox());
        (_, k) = await kur(t, giris: true);
        await yaz(t, k, '$ad-giris');
      }
      expect(t.takeException(), isNull);
      await t.pumpWidget(const SizedBox());
    }, skip: _dizin == null);
  }

  test('dört palet tanımlı', () => expect(akePaletleri.length, 4));
}
