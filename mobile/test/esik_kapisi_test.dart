// Eşik Kapısı (hazır kareler): paketler, seçim, süre, bellek sınırı, geçme, bozuk dosya. Widget testi; gerçek cihaz akıcılığı burada ÖLÇÜLMEZ.
import 'dart:io';
import 'dart:typed_data';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/esik_kapisi.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/palet.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ekran;
import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

ByteData _dosya(String yol) => ByteData.sublistView(File(yol).readAsBytesSync());

Future<UygulamaModeli> _model(Map<String, String> ayar) async {
  final api = AkeApi(taban: 'https://test.ake', istemci: SahteSunucu().istemci, depo: BellekDeposu(SahteSunucu.anahtar));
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

Widget _tek(VoidCallback bitti, {String palet = 'mercan', Future<ByteData> Function(String)? oku}) =>
    MaterialApp(theme: akeTema(koyu: false), home: EsikKapisi(palet: palet, bitti: bitti, oku: oku ?? (y) async => _dosya(y)));

void main() {
  setUpAll(fontlariYukle);

  test('dört palet × iki yön: paketler tam, 97 kare; bozuk paket reddedilir', () {
    for (final p in akePaletleri) {
      for (final yatay in [false, true]) {
        expect(KarePaketi.coz(_dosya(kapiPaketYolu(yatay: yatay, palet: p.kod))).adet, 97, reason: '${p.kod} $yatay');
      }
    }
    final d = _dosya(kapiPaketYolu(yatay: false, palet: 'mercan'));
    for (final b in [ByteData(0), ByteData(3), ByteData(64), ByteData.sublistView(d, 0, d.lengthInBytes - 1)]) {
      expect(() => KarePaketi.coz(b), throwsFormatException);
    }
  });

  test('özel renk en yakın paletin kareleriyle oynar', () {
    expect(kapiPaleti('bakir', const Color(0xFF0000FF)), 'bakir');
    expect(kapiPaleti('ozel', const Color(0xFF00C8A0)), 'zumrut');
    expect(kapiPaleti('ozel', const Color(0xFF7A60FF)), 'lavanta');
    expect(kapiPaleti('ozel', const Color(0xFFFF5040)), 'mercan');
  });

  testWidgets('kareler sırayla oynar, bellekte en çok 5 kare durur, süre 5,5 sn', (t) async {
    ekran(t, 390, yukseklik: 844);
    var bitti = 0;
    await t.pumpWidget(_tek(() => bitti++));
    final d = t.state<EsikKapisiState>(find.byType(EsikKapisi));
    var son = -1;
    for (var i = 0; i < 95; i++) {
      await _ilerlet(t, 33);
      expect(d.gorunenKare, greaterThanOrEqualTo(son));
      son = d.gorunenKare;
    }
    expect(son, greaterThan(85));
    expect(find.byKey(const ValueKey('kapi-final')), findsNothing);
    await _ilerlet(t, 700);
    expect(find.byKey(const ValueKey('kapi-final')), findsOneWidget);
    expect(bitti, 0);
    await t.pump(const Duration(milliseconds: 1400));
    await t.pump(const Duration(milliseconds: 600));
    expect(bitti, 1);
    final o = EsikKapisi.sonOlcum!;
    expect((o.paket, o.bitis), ('dikey-mercan', 'tamam'));
    expect(o.enCokBellekteKare, lessThanOrEqualTo(5));
    expect(o.enCokBellekBayt, lessThanOrEqualTo(5 * 900 * 1200 * 4));
    expect(t.takeException(), isNull);
  });

  testWidgets('yatay ekran yatay kareleri, tablet dikey dikey kareleri kullanır', (t) async {
    for (final (w, h, ad) in [(1180.0, 820.0, 'yatay-lavanta'), (820.0, 1180.0, 'dikey-lavanta'), (844.0, 390.0, 'yatay-lavanta')]) {
      ekran(t, w, yukseklik: h);
      final yol = <String>[];
      await t.pumpWidget(KeyedSubtree(key: UniqueKey(), child: _tek(() {}, palet: 'lavanta', oku: (y) async {
        yol.add(y);
        return _dosya(y);
      })));
      await _ilerlet(t, 200);
      expect(yol, ['assets/acilis/$ad.bin']);
      expect(t.takeException(), isNull);
      await t.pumpWidget(const SizedBox());
    }
  });

  testWidgets('dosya bozuk ya da çok yavaşsa uygulama bekletilmez: marka finali oynar ve biter', (t) async {
    for (final oku in <Future<ByteData> Function(String)>[(_) async => ByteData(8), (_) => Future<ByteData>.delayed(const Duration(minutes: 1), () => ByteData(8))]) {
      var bitti = 0;
      await t.pumpWidget(KeyedSubtree(key: UniqueKey(), child: _tek(() => bitti++, oku: oku)));
      await t.pump(const Duration(milliseconds: 1600));
      await t.pump(const Duration(milliseconds: 700));
      expect(find.byKey(const ValueKey('kapi-final')), findsOneWidget);
      await t.pump(const Duration(milliseconds: 1700));
      await t.pump();
      expect(bitti, 1);
      await t.pumpWidget(const SizedBox());
      await t.pump(const Duration(minutes: 2));
      expect(t.takeException(), isNull);
    }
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
    // Görüldükten sonra "her açılışta" seçerse yine Eşik Kapısı oynar.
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

  testWidgets('uygulamada: seçilince oynar, "Animasyonu geç" hemen açar, hareket azaltmada oynamaz', (t) async {
    ekran(t, 390);
    final h = t.ensureSemantics();
    final m = await _model({'acilis_tur': 'esik'});
    await t.pumpWidget(AkeUygulamasi(model: m));
    await _ilerlet(t, 200);
    expect(find.byType(EsikKapisi), findsOneWidget);
    expect(find.bySemanticsLabel('Animasyonu geç'), findsOneWidget);
    await t.tap(find.byKey(const ValueKey('acilis-gec')));
    await t.pump();
    expect(find.byType(EsikKapisi), findsNothing);
    expect(await m.ayar.oku('acilis_goruldu'), '1');
    m.acilisOynat = true;
    await m.hareketDegistir('azalt');
    await t.pump();
    await t.pump();
    expect(find.byType(EsikKapisi), findsNothing);
    h.dispose();
  });
}
