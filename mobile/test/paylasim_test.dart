// Özellik 3b · Deneme sonucu paylaşımı: kart yalnız sınav adı ve sayılardan oluşur, öğrenci onaylamadan hiçbir şey gönderilmez.
// SAHTE sunucu + widget testi; sistemin paylaşım penceresi burada açılmaz (gerçek cihazda ayrıca denenmeli).
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/paylasim.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ac, ekran, gorunurDokun;
import 'sahte_sunucu.dart';

Finder _f(String k) => find.byKey(ValueKey(k));
// 1×1 saydam PNG: önizleme alanı için
final _png = Uint8List.fromList(const [137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0, 0, 13, 73, 68, 65, 84, 120, 156, 99, 96, 96, 96, 96, 0, 0, 0, 5, 0, 1, 165, 246, 69, 64, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130]);

void main() {
  final gidenler = <(int, String, Rect)>[];
  final cizilenler = <(DenemeKarti, String)>[];
  setUpAll(fontlariYukle);
  setUp(() {
    gidenler.clear();
    cizilenler.clear();
    DenemePaylasimi.gonder = (p, ad, k) async => gidenler.add((p.length, ad, k));
    DenemePaylasimi.ciz = (k, {String yil = '', Color vurgu = Colors.red}) async {
      cizilenler.add((k, yil));
      return _png;
    };
  });
  tearDown(() {
    DenemePaylasimi.gonder = DenemePaylasimi.sistemPenceresi;
    DenemePaylasimi.ciz = denemeKartiPng;
  });

  testWidgets('kart 1080×1920 PNG olarak çizilir; çok uzun ad ve eksi net taşmaz', (t) async {
    await t.runAsync(() async {
      for (final k in const [
        DenemeKarti(baslik: 'TYT denemesi', net: 87.25, dogru: 95, yanlis: 31, bos: 4),
        DenemeKarti(baslik: 'AYT Eşit Ağırlık denemesi · çok uzun bir ad ile birlikte yazılmış', net: -12.75, dogru: 0, yanlis: 51, bos: 0),
      ]) {
        final b = await denemeKartiPng(k);
        final r = (await (await ui.instantiateImageCodec(b)).getNextFrame()).image;
        expect((r.width, r.height), (1080, 1920));
      }
    });
  });

  test('sayılar: net virgüllü, doğruluk boşları saymaz, hiç cevap yoksa sıfır', () {
    const k = DenemeKarti(baslik: 'x', net: 12.5, dogru: 15, yanlis: 10, bos: 95);
    expect([k.netMetni, k.dogruluk], ['12,5', 60]);
    expect(const DenemeKarti(baslik: 'x', net: 0, dogru: 0, yanlis: 0, bos: 40).dogruluk, 0);
    expect(const DenemeKarti(baslik: 'x', net: 100, dogru: 100, yanlis: 0, bos: 0).netMetni, '100');
  });

  test('deneme adı hesaptaki kayıtla aynı kuraldadır', () {
    const satir = [DenemeSatiri('Matematik', 'mat', 40, 10)];
    expect(denemeAdi(const DenemePlani(tur: 'SAY', uzunluk: DenemeUzunluk.mini, satirlar: satir, adet: 10, sureDk: 5)), 'AYT Sayısal denemesi · mini');
    expect(denemeAdi(const DenemePlani(tur: 'TYT', satirlar: satir, adet: 10, sureDk: 5)), 'TYT denemesi');
    expect(denemeAdi(const DenemePlani(ders: 'mat', adet: 20, sureDk: 28)), 'Matematik denemesi');
    expect(denemeAdi(const DenemePlani(adet: 20, sureDk: 28)), 'Karışık deneme');
  });

  group('Gelişim → Son denemeyi paylaş', () {
    SahteSunucu sunucu() => SahteSunucu()
      ..veriAlanlari = {
        'profile': {'profile': {'name': 'Gizli Ad', 'alan': 'SAY', 'examDate': '2028-06-17', 'ok': true}},
        'exams': {'exams': [
          {'id': 'a', 'kind': 'exam', 'type': 'TYT', 'title': 'TYT denemesi', 'date': 1, 'd': 60, 'y': 20, 'b': 40, 'net': 55},
          {'id': 'b', 'kind': 'exam', 'type': 'TYT', 'title': 'TYT denemesi · mini', 'date': 2, 'd': 20, 'y': 8, 'b': 2, 'net': 18},
        ]},
      };

    testWidgets('önizleme açılır, "Paylaş"a dokunmadan gönderilmez; kartta öğrencinin adı yoktur', (t) async {
      final m = await ac(t, sunucu(), yukseklik: 2400);
      m.menuyeGit(MenuSayfasi.gelisim);
      await t.pumpAndSettle();
      await gorunurDokun(t, _f('gecmis-paylas'));
      final (k, yil) = cizilenler.single;
      expect([k.baslik, k.net, k.dogru, k.yanlis, k.bos, yil], ['TYT denemesi · mini', 18, 20, 8, 2, '2028'], reason: 'en son deneme ve hesabın sınav yılı');
      expect(k.baslik.contains('Gizli Ad'), isFalse);
      expect(find.textContaining('Adın, e-postan ve çözdüğün sorular görünmez'), findsOneWidget);
      expect(gidenler, isEmpty);
      await t.tap(find.text('Paylaş'));
      await t.pumpAndSettle();
      expect(gidenler.single.$2, 'ake-akademi-deneme.png');
      expect(gidenler.single.$3.width, greaterThan(10), reason: 'iPad balonu için düğmenin gerçek konumu gider');
      await t.tap(_f('paylas-kapat'));
      await t.pumpAndSettle();
      expect(find.text('Sonucu paylaş'), findsNothing);
    });

    testWidgets('pencere açılamazsa hata söylenir ve yeniden denenebilir; kart çizilemezse Paylaş kapalıdır', (t) async {
      DenemePaylasimi.gonder = (_, __, ___) async => throw Exception('yok');
      final m = await ac(t, sunucu(), yukseklik: 2400);
      m.menuyeGit(MenuSayfasi.gelisim);
      await t.pumpAndSettle();
      await gorunurDokun(t, _f('gecmis-paylas'));
      await t.tap(find.text('Paylaş'));
      await t.pumpAndSettle();
      expect(find.textContaining('açılamadı'), findsOneWidget);
      await t.tap(_f('paylas-kapat'));
      await t.pumpAndSettle();
      DenemePaylasimi.ciz = (k, {String yil = '', Color vurgu = Colors.red}) async {
        await Future<void>.delayed(const Duration(milliseconds: 10));
        throw Exception('çizilemedi');
      };
      await gorunurDokun(t, _f('gecmis-paylas'));
      expect(_f('paylas-hata'), findsOneWidget);
      expect(t.widget<AkeDugme>(find.widgetWithText(AkeDugme, 'Paylaş')).basinca, isNull);
    });

    for (final (w, h) in const [(320.0, 640.0), (844.0, 390.0), (820.0, 1180.0)]) {
      testWidgets('önizleme ${w.toInt()}x${h.toInt()} yazı x2: taşmaz', (t) async {
        t.platformDispatcher.textScaleFactorTestValue = 2;
        addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
        ekran(t, w, yukseklik: h);
        await t.pumpWidget(MaterialApp(theme: akeTema(koyu: true), home: Builder(builder: (c) => Scaffold(body: TextButton(onPressed: () => DenemePaylasimi.ac(c, const DenemeKarti(baslik: 'TYT', net: 1, dogru: 1, yanlis: 0, bos: 0)), child: const Text('aç'))))));
        await t.tap(find.text('aç'));
        await t.pumpAndSettle();
        await t.ensureVisible(_f('paylas-kapat'));
        expect(t.takeException(), isNull);
      });
    }
  });
}
