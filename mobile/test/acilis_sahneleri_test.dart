// Avlu açılışları (Eşik Kapısı, Işık İzi, Ders Yörüngesi, Sayfa Akışı, AKE): seçim saklanır, geçilebilir, hareket azaltmada oynamaz, uygulamayı bekletmez,
// bellek sınırlıdır. Widget testi; gerçek cihaz akıcılığı burada ÖLÇÜLMEZ.
import 'dart:async';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/acilis.dart';
import 'package:ake_akademi/ui/acilis_sahneleri.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/palet.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ekran, gorunurDokun;
import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

Future<UygulamaModeli> _model(Map<String, String> ayar, {bool oturum = true}) async {
  final api = AkeApi(taban: 'https://test.ake', istemci: SahteSunucu().istemci, depo: BellekDeposu(oturum ? SahteSunucu.anahtar : null));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar(ayar))..magaza = SahteMagaza();
  await m.baslat();
  return m;
}

/// Görüntü çözme gerçek zamanda, animasyon sahte zamanda ilerler: her adımda ikisine de fırsat verilir.
Future<void> _ilerlet(WidgetTester t, int ms, {int adim = 33}) async {
  for (var g = 0; g < ms; g += adim) {
    await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 12)));
    await t.pump(Duration(milliseconds: adim));
  }
}

/// Görüntüler gerçek zamanda hazır olana dek bekler (sahte zaman ilerlemez).
Future<void> _hazir(WidgetTester t, String tur) async {
  for (var i = 0; i < 200 && find.byKey(ValueKey('acilis-sahne-$tur')).evaluate().isEmpty; i++) {
    await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 20)));
    await t.pump();
  }
  expect(find.byKey(ValueKey('acilis-sahne-$tur')), findsOneWidget, reason: '$tur görüntüleri hazır olmalı');
}

Future<ui.Image> _dosyadan(String yol) async => (await (await ui.instantiateImageCodec(File(yol).readAsBytesSync())).getNextFrame()).image;

Widget _tek(String tur, VoidCallback bitti, {bool koyu = false, String palet = 'mercan', GoruntuOku? oku}) =>
    MaterialApp(theme: akeTema(koyu: koyu, palet: palet), home: AcilisSahnesi(tur: tur, bitti: bitti, oku: oku ?? _dosyadan));

void main() {
  setUpAll(fontlariYukle);
  // Widget testinde sahne sahte saatle, görüntü çözme gerçek saatle ilerler; ikisi karşılaştırılamaz. Ürünün 0,7 sn sınırı kendi testlerinde (aşağıda) ve cihaz listesinde (E1, E2) denenir.
  setUp(() => AcilisSahnesi.hazirlikSiniri = const Duration(minutes: 1));
  tearDown(() => AcilisSahnesi.hazirlikSiniri = AcilisSahnesi.urunSiniri);

  testWidgets('ana iş parçacığı meşgulken 0,7 sn geçtiyse görüntüler hazır olsa da açılış başlamaz', (t) async {
    AcilisSahnesi.hazirlikSiniri = AcilisSahnesi.urunSiniri;
    var bitti = 0;
    await t.pumpWidget(_tek('iz', () => bitti++, oku: (y) async {
      final g = await _dosyadan(y);
      sleep(const Duration(milliseconds: 400)); // iki görüntü: 0,8 sn; sınırın saati bu sırada çalamaz
      return g;
    }));
    for (var i = 0; i < 100 && bitti == 0; i++) {
      await t.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 20)));
      await t.pump();
      expect(find.byKey(const ValueKey('acilis-sahne-iz')), findsNothing, reason: 'sahne görünmez');
    }
    expect((bitti, AcilisSahnesi.sonOlcum!.bitis), (1, 'hazir_degil'));
    expect(AcilisSahnesi.sonOlcum!.gecHazirMs, greaterThan(700));
    await t.pumpWidget(const SizedBox());
  });

  // Birleştirme Android tabletin yavaşlığı için; iPhone'da kareleri yavaşlatıyordu (24 görüntünün 4-11'i). İki yol da aynı kapıyı oynatır.
  for (final (platform, on) in [(TargetPlatform.iOS, ''), (TargetPlatform.android, 'cift/')]) {
    testWidgets('Eşik Kapısı ${platform.name}: kapı ve duvar ${on.isEmpty ? 'saydam dosyadan' : 'çift dosyadan'} okunur', (t) async {
      debugDefaultTargetPlatformOverride = platform;
      try {
        final okunan = <String>{};
        var bitti = 0;
        await t.pumpWidget(_tek('esik', () => bitti++, oku: (y) {
          okunan.add(y.split('/avlu/').last);
          return _dosyadan(y);
        }));
        await _hazir(t, 'esik');
        for (var i = 0; i < 200 && bitti == 0; i++) {
          await _ilerlet(t, 100);
        }
        expect((bitti, AcilisSahnesi.sonOlcum!.bitis, t.takeException()), (1, 'tamam', null));
final kapi = okunan.where((y) => y.contains('kapi-')).toList();
        expect(okunan, containsAll(<String>['avlu-acik.webp', '${on}duvar-acik.webp', '${on}kapi-acik-00.webp', '${on}kapi-acik-23.webp']));
        expect(okunan.length, kapi.length + 2, reason: 'duvar tek dosyadan okunur');
        expect(kapi.every((y) => y.startsWith('${on}kapi-acik-')), isTrue, reason: '$kapi');
        await t.pumpWidget(const SizedBox());
      } finally {
        debugDefaultTargetPlatformOverride = null;
      }
    });
  }

  test('kayıtlı seçim geçerlidir; bozuk kayıt kısa açılışa döner', () async {
    expect((await _model({'acilis_tur': 'bozuk'})).acilisTur, 'ake');
    expect((await _model({'acilis_tur': 'iz'})).acilisTur, 'iz');
    expect([for (final (k, _) in kAcilisTurleri) k], ['esik', 'ake', 'iz', 'yogunlas', 'sayfa']);
  });

  test('yeni kullanıcı Eşik Kapısı ile başlar; eski kullanıcının açılışı ve hiçbir tercihi değişmez', () async {
    Future<UygulamaModeli> m(Map<String, String> ayar, {bool oturum = false}) async {
      final api = AkeApi(taban: 'https://test.ake', istemci: SahteSunucu().istemci, depo: BellekDeposu(oturum ? SahteSunucu.anahtar : null));
      final x = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar(ayar));
      await x.ayarlariYukle();
      return x;
    }

    final yeni = await m({});
    expect((yeni.acilisTur, yeni.acilisOynat, await yeni.ayar.oku('acilis_tur')), ('esik', true, 'esik'));
    expect((await m({'acilis_tur': 'esik', 'acilis_goruldu': '1', 'acilis': 'her'})).acilisTur, 'esik');
    for (final eski in [{'acilis_goruldu': '1'}, {'acilis': '1'}, {'acilis': 'her', 'acilis_goruldu': '1'}, {'tema': 'koyu'}, {'palet': 'bakir'}, {'hareket': 'azalt'}]) {
      final x = await m({...eski});
      expect(x.acilisTur, 'ake', reason: '$eski');
      for (final e in eski.entries) {
        expect(await x.ayar.oku(e.key), e.value, reason: 'kayıtlı tercih değişmez');
      }
    }
    expect((await m({}, oturum: true)).acilisTur, 'ake', reason: 'oturumu olan eski kullanıcıdır');
    for (final tur in ['ake', 'iz', 'yogunlas', 'sayfa', 'esik']) {
      expect((await m({'acilis_tur': tur})).acilisTur, tur);
    }
  });

  test('uygulamadaki süreler sitedekinden uzun değildir, en uzunu 2,6 sn', () {
    for (final e in kAcilisSureleri.entries) {
      expect(e.value.$2, lessThanOrEqualTo(e.value.$1), reason: e.key);
      expect(e.value.$2, lessThanOrEqualTo(2600), reason: e.key);
    }
  });

  for (final tur in ['esik', 'iz', 'yogunlas', 'sayfa']) {
    testWidgets('$tur: uygulamada oynar, kendiliğinden biter, altındaki uygulama hazır olur', (t) async {
      ekran(t, 390, yukseklik: 844);
      final m = await _model({'acilis_tur': tur});
      expect(m.acilisOynat, isTrue);
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.pump();
      expect(find.byType(AcilisSahnesi), findsOneWidget);
      expect(find.byType(AcilisKatmani), findsNothing);
      expect(find.byKey(const ValueKey('sekme-0'), skipOffstage: false), findsOneWidget, reason: 'ana ekran animasyonla birlikte yüklenir, sonrasına kalmaz');
      await _hazir(t, tur);
      await _ilerlet(t, kAcilisSureleri[tur]!.$2 + 200);
      expect(t.takeException(), isNull);
      expect(find.byType(AcilisSahnesi), findsNothing);
      expect(m.acilisOynat, isFalse);
      expect(await m.ayar.oku('acilis_goruldu'), '1');
      expect(AcilisSahnesi.sonOlcum!.bitis, 'tamam');
      await t.tap(find.byKey(const ValueKey('sekme-4')));
      await t.pump();
      expect(m.sekme, 4);
      await t.pumpAndSettle();
    });
  }

  testWidgets('kareler sırayla akar; bellekte en çok 5 kare durur; dört palet ve iki tema aynı görüntü kümesini kullanır', (t) async {
    ekran(t, 390, yukseklik: 844);
    for (final (tur, koyu, palet) in [('esik', false, 'mercan'), ('esik', true, 'zumrut'), ('yogunlas', false, 'bakir'), ('yogunlas', true, 'lavanta')]) {
      var bitti = 0;
      final yollar = <String>[];
      await t.pumpWidget(KeyedSubtree(
        key: UniqueKey(),
        child: _tek(tur, () => bitti++, koyu: koyu, palet: palet, oku: (y) {
          yollar.add(y);
          return _dosyadan(y);
        }),
      ));
      await _hazir(t, tur);
      await _ilerlet(t, 2700, adim: 16); // telefonun 60 Hz'i. 33 ms'lik adımda bütün kareler hazır olsa bile hızlı bölümde en çok 19'u ekrana düşer
      expect(bitti, 1, reason: tur);
      final o = AcilisSahnesi.sonOlcum!;
      expect((o.sahne, o.bitis), ('$tur-${koyu ? 'koyu' : 'acik'}', 'tamam'));
      expect(o.cizilenKare, greaterThanOrEqualTo(20), reason: '24 karenin çoğu görünür: ${o.toJson()}');
      expect(o.enCokBellekteKare, lessThanOrEqualTo(5));
      expect(yollar.where((y) => !y.contains(koyu ? '-koyu' : '-acik')), isEmpty);
      for (final p in akePaletleri) {
        expect(yollar.where((y) => y.contains(p.kod)), isEmpty, reason: 'görüntüler paletten bağımsızdır');
      }
      await t.pumpWidget(const SizedBox());
      expect(t.takeException(), isNull);
    }
  });

  testWidgets('görüntü bozuk ya da çok yavaşsa uygulama en çok 0,7 sn bekler', (t) async {
    AcilisSahnesi.hazirlikSiniri = AcilisSahnesi.urunSiniri;
    for (final (oku, neden) in <(GoruntuOku, String)>[((_) => Future<ui.Image>.error('bozuk'), 'okunamadi'), ((_) => Completer<ui.Image>().future, 'hazir_degil')]) {
      for (final tur in kAcilisSureleri.keys) {
        var bitti = 0;
        await t.pumpWidget(KeyedSubtree(key: UniqueKey(), child: _tek(tur, () => bitti++, oku: oku)));
        await t.pump(const Duration(milliseconds: 1));
        await t.pump(const Duration(milliseconds: 701));
        await t.pump();
        expect(bitti, 1, reason: '$tur $neden');
        expect(AcilisSahnesi.sonOlcum!.bitis, neden, reason: tur);
        await t.pumpWidget(const SizedBox());
        expect(t.takeException(), isNull);
      }
    }
  });

  testWidgets('"Animasyonu geç" ve ekrana dokunmak hemen bitirir; dokunuş alttaki düğmeye basmaz', (t) async {
    ekran(t, 390, yukseklik: 844);
    final h = t.ensureSemantics();
    for (final tur in ['esik', 'ake']) {
      for (final dugme in [true, false]) {
        final m = await _model({'acilis_tur': tur});
        await t.pumpWidget(AkeUygulamasi(key: UniqueKey(), model: m));
        await t.pump();
        await t.pump(const Duration(milliseconds: 50));
        expect(find.bySemanticsLabel('Animasyonu geç'), findsOneWidget, reason: 'ilk kareden itibaren görünür');
        expect(t.getSize(find.byKey(const ValueKey('acilis-gec'))).height, greaterThanOrEqualTo(48));
        dugme ? await t.tap(find.byKey(const ValueKey('acilis-gec'))) : await t.tapAt(t.getCenter(find.byKey(const ValueKey('sekme-4'))));
        await t.pump();
        expect(m.acilisOynat, isFalse, reason: '$tur düğme=$dugme');
        expect(m.sekme, 0, reason: 'görünmeyen düğmeye basılmaz');
        await t.pumpAndSettle();
      }
    }
    h.dispose();
  });

  testWidgets('hızlı çift dokunuşta ikinci dokunuş da alttaki düğmeye basmaz; hemen sonraki dokunuş çalışır', (t) async {
    ekran(t, 390, yukseklik: 844);
    for (final (tur, _) in kAcilisTurleri) {
      final m = await _model({'acilis_tur': tur});
      await t.pumpWidget(AkeUygulamasi(key: UniqueKey(), model: m));
      await t.pump();
      await t.pump(const Duration(milliseconds: 300));
      final p = t.getCenter(find.byKey(const ValueKey('acilis-gec')));
      await t.tapAt(p);
      await t.pump(const Duration(milliseconds: 90));
      await t.tapAt(p);
      await t.pump();
      expect((m.acilisOynat, m.sekme, m.menuSayfasi), (false, 0, null), reason: tur);
      await t.pump(const Duration(milliseconds: 350));
      await t.tap(find.byKey(const ValueKey('sekme-4')));
      await t.pump();
      expect(m.sekme, 4, reason: tur);
      await t.pumpAndSettle();
    }
  });

  testWidgets('AKE açılışı 1,4 saniyede biter', (t) async {
    ekran(t, 390, yukseklik: 844);
    final m = await _model({'acilis_tur': 'ake'});
    await t.pumpWidget(AkeUygulamasi(model: m));
    await t.pump();
    expect(find.byType(AcilisKatmani), findsOneWidget);
    await t.pump(const Duration(milliseconds: 1300));
    expect(m.acilisOynat, isTrue);
    await t.pump(const Duration(milliseconds: 110));
    await t.pump();
    expect(m.acilisOynat, isFalse);
    await t.pumpAndSettle();
  });

  testWidgets('Ayarlar\'dan seçim saklanır ve önizlenir', (t) async {
    ekran(t, 390, yukseklik: 5000);
    final m = await _model({'acilis_tur': 'sayfa', 'acilis': 'kapali'});
    await t.pumpWidget(AkeUygulamasi(model: m));
    await t.pump();
    m.menuyeGit(MenuSayfasi.ayarlar);
    await t.pumpAndSettle();
    await gorunurDokun(t, find.byKey(const ValueKey('acilis-tur-yogunlas')));
    expect(await m.ayar.oku('acilis_tur'), 'yogunlas');
    expect(find.byType(AcilisSahnesi), findsNothing, reason: 'seçim anında oynatmaz');
    await t.ensureVisible(find.byKey(const ValueKey('acilis-onizle')));
    await t.tap(find.byKey(const ValueKey('acilis-onizle')));
    await t.pump();
    await _hazir(t, 'yogunlas');
    await _ilerlet(t, 2400);
    expect(find.byType(AcilisSahnesi), findsNothing);
  });

  testWidgets('hareket azaltılmışsa hiçbir sahne oynamaz', (t) async {
    ekran(t, 390);
    t.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(t.platformDispatcher.clearAccessibilityFeaturesTestValue);
    for (final (tur, _) in kAcilisTurleri) {
      final m = await _model({'acilis_tur': tur});
      await t.pumpWidget(AkeUygulamasi(key: UniqueKey(), model: m));
      await t.pump();
      await t.pump();
      expect(find.byType(AcilisSahnesi), findsNothing, reason: tur);
      expect(find.byType(AcilisKatmani), findsNothing, reason: tur);
      expect(m.acilisOynat, isFalse);
      m
        ..hareket = 'azalt'
        ..acilisOnizle();
      expect(m.acilisOynat, isFalse);
    }
  });

  testWidgets('dar ekran, yatay, bölünmüş ekran ve 2× yazıda taşma yok', (t) async {
    addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
    for (final (w, h, o) in [(320.0, 568.0, 2.0), (844.0, 390.0, 1.0), (507.0, 820.0, 1.0), (1180.0, 820.0, 1.0)]) {
      for (final tur in kAcilisSureleri.keys) {
        t.platformDispatcher.textScaleFactorTestValue = o;
        ekran(t, w, yukseklik: h);
        await t.pumpWidget(KeyedSubtree(key: UniqueKey(), child: _tek(tur, () {})));
        await _hazir(t, tur);
        await _ilerlet(t, 1500, adim: 150);
        expect(t.takeException(), isNull, reason: '$tur $w×$h');
        await t.pumpWidget(const SizedBox());
      }
    }
  });
}
