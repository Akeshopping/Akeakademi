import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/test_ayari.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/hak_hesabi.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/modeller.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_sunucu.dart';

/// Test uzunluğu (3 · 5 · 10) ve hak uyarısı:
///  1) İstemci hesabı, GERÇEK sunucu koduyla aynı vaka tablosunu (tests/veri/hak-rezervasyon-vakalari.json) aynı sonuçlarla verir.
///     Sunucu tarafı aynı tabloyu tests/hak-rezervasyon-istemci-uyum.test.mjs ile gerçek oturum ucunda sınar.
///  2) Konu ekranı seçilen adedi gönderir, stoktan fazlasını seçtirmez, uyarı gerçekten ayrılacak sayıyı söyler.

UygulamaModeli _model(SahteSunucu s) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
}

Future<void> _buyukEkran(WidgetTester t) async {
  t.view.physicalSize = const Size(900, 2200);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
}

/// Sunucunun /api/soru/ozet biçimi: konu → zorluk → adet (0 olan zorluk yazılmaz, sunucu gibi).
Map<String, dynamic> _ozet(Map<String, Map<int, int>> konular) {
  var toplam = 0;
  final k = <String, dynamic>{};
  konular.forEach((konu, z) {
    final t = z.values.fold(0, (a, b) => a + b);
    toplam += t;
    k[konu] = {
      'toplam': t,
      'zorluk': {for (final e in z.entries) if (e.value > 0) '${e.key}': e.value},
    };
  });
  return {
    'toplam': toplam,
    'dersler': {
      'mat': {'toplam': toplam, 'konular': k},
    },
  };
}

/// Giriş yapılmış uygulamada Soru çöz → TYT → Matematik: konu listesi (KonuEkrani).
Future<void> _konuListesi(WidgetTester t, UygulamaModeli model) async {
  await model.baslat();
  await t.pumpWidget(AkeUygulamasi(model: model));
  await t.pumpAndSettle();
  await t.tap(find.byKey(const ValueKey('sekme-1')));
  await t.pumpAndSettle();
  await t.tap(find.text('TYT'));
  await t.pumpAndSettle();
  await t.tap(find.text('Matematik'));
  await t.pumpAndSettle();
}

List<String> _oturumGovdeleri(SahteSunucu s) => s.istekler.where((r) => r.url.path == '/api/soru/oturum').map((r) => r.body).toList();

Map<String, dynamic> _tabloyuOku() {
  for (final yol in ['../tests/veri/hak-rezervasyon-vakalari.json', 'tests/veri/hak-rezervasyon-vakalari.json']) {
    final f = File(yol);
    if (f.existsSync()) return jsonDecode(f.readAsStringSync()) as Map<String, dynamic>;
  }
  throw StateError('hak-rezervasyon-vakalari.json bulunamadı (mobile/ ya da depo kökünden çalıştırın)');
}

void main() {
  group('hak hesabı = sunucu vaka tablosu', () {
    final tablo = _tabloyuOku();
    for (final v in (tablo['vakalar'] as List).cast<Map<String, dynamic>>()) {
      test('${v['ad']}', () {
        final zStok = (v['zorlukStok'] as Map).map((k, n) => MapEntry(int.parse('$k'), n as int));
        final ozet = Ozet.fromJson(_ozet({'K': zStok}));
        final zorluk = v['zorluk'] as int?;
        final stok = ozet.stok('mat', konu: 'K', zorluk: zorluk);
        final h = hakHesabi(istenen: v['istenen'] as int, kalan: v['kalan'] as int, stok: stok);
        expect(h.ayrilacak, v['beklenen'], reason: 'sunucu bu vakada ${v['beklenen']} hak ayırıyor');
        expect(h.neden.name, v['neden']);
        expect(h.sonrakiKalan, (v['kalan'] as int) - (v['beklenen'] as int));
      });
    }
  });

  test('zorluk kırılımı olmayan özet: zorluk seçilince stok bilinmez (null) ve yalnız kalan hak sınırlar', () {
    final ozet = Ozet.fromJson({
      'toplam': 8,
      'dersler': {'mat': {'toplam': 8, 'konular': {'K': {'toplam': 8}}}},
    });
    expect(ozet.stok('mat', konu: 'K'), 8);
    expect(ozet.stok('mat', konu: 'K', zorluk: 3), isNull);
    expect(hakHesabi(istenen: 10, kalan: 20, stok: null).ayrilacak, 10);
    expect(hakHesabi(istenen: 10, kalan: 6, stok: null).neden, HakKisaltma.hak);
    expect(ozet.stok('mat', konu: 'Yok'), 0);
  });

  testWidgets('konu ekranı: satır "Bu konuda N soru var" der (test uzunluğu değil); 3 · 5 · 10 seçimi görünür', (t) async {
    await _buyukEkran(t);
    final s = SahteSunucu()..ozetOzel = _ozet({'Sayılar': {1: 10, 2: 10, 3: 10}, 'Az': {1: 1, 2: 1, 3: 1}});
    await _konuListesi(t, _model(s));
    expect(find.text('Bu konuda 30 soru var'), findsOneWidget);
    expect(find.text('Bu konuda 3 soru var'), findsOneWidget);
    for (final a in [3, 5, 10]) {
      expect(find.byKey(ValueKey('adet-$a')), findsOneWidget);
    }
    expect(find.text('Karışık 10 soru'), findsOneWidget, reason: 'varsayılan 10, ders stoku 33');
  });

  testWidgets('5 seçili, konuda yalnız 3 soru var: uyarı 3 soru hakkı der, başlamadan hak düşmez, istek seçilen adedi taşır', (t) async {
    await _buyukEkran(t);
    final s = SahteSunucu()..ozetOzel = _ozet({'Sayılar': {1: 10, 2: 10, 3: 10}, 'Az': {1: 1, 2: 1, 3: 1}});
    SoruEkrani.hakBildirimiAcik = true;
    addTearDown(() => SoruEkrani.hakBildirimiAcik = false);
    await _konuListesi(t, _model(s));

    await t.tap(find.byKey(const ValueKey('adet-5')));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('konu-kisa-Az')), findsOneWidget);
    expect(t.widget<Text>(find.byKey(const ValueKey('konu-kisa-Az'))).data, startsWith('3 soruluk test başlar'));
    expect(find.byKey(const ValueKey('konu-kisa-Sayılar')), findsNothing);

    await t.tap(find.text('Az'));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('hak-bildirimi')), findsOneWidget);
    expect(find.textContaining('Bu test 3 soru hakkı ayırır (seçtiğin 5 soruydu, bu seçimde yalnız 3 soru var)'), findsOneWidget);
    expect(find.textContaining('Bugün kalan hakkın: 12; testten sonra 9 hakkın kalır'), findsOneWidget);
    expect(find.text('Başla · 3 soru hakkı'), findsOneWidget);
    expect(_oturumGovdeleri(s), isEmpty);
    expect(s.kotaKullanilan, 0);

    await t.tap(find.text('Başla · 3 soru hakkı'));
    await t.pumpAndSettle();
    expect(_oturumGovdeleri(s).single, contains('"adet":5'), reason: 'istek seçilen adedi taşır; sunucu stoka göre 3 verir (tests/hak-rezervasyon-istemci-uyum.test.mjs)');
    expect(s.kotaKullanilan, 1);
  });

  testWidgets('3 soru seçili ve konuda 3 soru var: kısaltma yok, uyarı tam 3 der', (t) async {
    await _buyukEkran(t);
    final s = SahteSunucu()..ozetOzel = _ozet({'Az': {1: 1, 2: 1, 3: 1}, 'Sayılar': {1: 10, 2: 10, 3: 10}});
    SoruEkrani.hakBildirimiAcik = true;
    addTearDown(() => SoruEkrani.hakBildirimiAcik = false);
    await _konuListesi(t, _model(s));
    await t.tap(find.byKey(const ValueKey('adet-3')));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('konu-kisa-Az')), findsNothing);
    await t.tap(find.text('Az'));
    await t.pumpAndSettle();
    expect(find.textContaining('Bu test 3 soru hakkı ayırır. Bugün kalan hakkın: 12; testten sonra 9 hakkın kalır'), findsOneWidget);
    expect(find.textContaining('seçtiğin'), findsNothing);
  });

  testWidgets('derste toplam 4 soru var: 5 ve 10 kapalıdır, seçtirmez; "Karışık" düğmesi gerçek sayıyı yazar', (t) async {
    await _buyukEkran(t);
    final s = SahteSunucu()..ozetOzel = _ozet({'Küçük': {1: 2, 2: 2}});
    await _konuListesi(t, _model(s));
    expect(find.text('Karışık 4 soru'), findsOneWidget, reason: 'varsayılan 10 ders stokuna (4) sığdırılır');
    await t.tap(find.byKey(const ValueKey('adet-10')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const ValueKey('adet-5')));
    await t.pumpAndSettle();
    expect(find.text('Karışık 4 soru'), findsOneWidget, reason: 'kapalı seçenekler seçimi değiştirmez');
    await t.tap(find.byKey(const ValueKey('adet-3')));
    await t.pumpAndSettle();
    expect(find.text('Karışık 3 soru'), findsOneWidget);
  });

  testWidgets('seçilen zorlukta soru yoksa: oturum açılmaz, hak ayrılmaz, neden yazılır', (t) async {
    await _buyukEkran(t);
    final s = SahteSunucu()..ozetOzel = _ozet({'Sayılar': {1: 4, 2: 4}});
    SoruEkrani.hakBildirimiAcik = true;
    addTearDown(() => SoruEkrani.hakBildirimiAcik = false);
    await _konuListesi(t, _model(s));
    await t.tap(find.byKey(const ValueKey('zorluk-3')));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('karisik-yok')), findsOneWidget);
    expect(t.widget<Text>(find.byKey(const ValueKey('konu-kisa-Sayılar'))).data, 'Bu zorlukta soru yok');
    await t.tap(find.text('Sayılar'));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('hak-bildirimi')), findsNothing);
    expect(_oturumGovdeleri(s), isEmpty);
    expect(s.kotaKullanilan, 0);
  });

  testWidgets('paketli hesap: uyarı yok; seçilen adet isteğe gider', (t) async {
    await _buyukEkran(t);
    final s = SahteSunucu()
      ..paketli = true
      ..ozetOzel = _ozet({'Sayılar': {1: 10, 2: 10, 3: 10}});
    SoruEkrani.hakBildirimiAcik = true;
    addTearDown(() => SoruEkrani.hakBildirimiAcik = false);
    await _konuListesi(t, _model(s));
    await t.tap(find.byKey(const ValueKey('adet-5')));
    await t.pumpAndSettle();
    await t.tap(find.text('Sayılar'));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('hak-bildirimi')), findsNothing);
    expect(_oturumGovdeleri(s).single, contains('"adet":5'));
  });

  testWidgets('sonuç ekranı: "Yeni N soru" aynı uzunlukla başlar (3 seçildiyse 10 değil)', (t) async {
    await _buyukEkran(t);
    final s = SahteSunucu()..ozetOzel = _ozet({'Sayılar': {1: 10, 2: 10, 3: 10}});
    await _konuListesi(t, _model(s));
    await t.tap(find.byKey(const ValueKey('adet-3')));
    await t.pumpAndSettle();
    await t.tap(find.text('Sayılar'));
    await t.pumpAndSettle();
    expect(_oturumGovdeleri(s).single, contains('"adet":3'));
    await t.tap(find.text('c'));
    await t.pump();
    await t.tap(find.text('Cevapla'));
    await t.pumpAndSettle();
    await t.tap(find.text('Sonraki soru'));
    await t.pumpAndSettle();
    await t.tap(find.text('b'));
    await t.pump();
    await t.tap(find.text('Cevapla'));
    await t.pumpAndSettle();
    await t.tap(find.text('Bitir'));
    await t.pumpAndSettle();
    expect(find.text('Yeni 3 soru'), findsOneWidget);
    expect(find.text('Yeni 10 soru'), findsNothing);
    await t.tap(find.text('Yeni 3 soru'));
    await t.pumpAndSettle();
    expect(_oturumGovdeleri(s).length, 2);
    expect(_oturumGovdeleri(s).last, contains('"adet":3'));
  });

  group('Soru çöz ekranında konuya girmeden önce seçici ve hak panelleri', () {
    Future<void> sekmeAc(WidgetTester t, UygulamaModeli model) async {
      await model.baslat();
      await t.pumpWidget(AkeUygulamasi(model: model));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('sekme-1')));
      await t.pumpAndSettle();
    }

    testWidgets('ilk Soru çöz ekranında (ders seçmeden) 3 · 5 · 10 seçici, kalan hak ve yapı numarası görünür; seçim konu ekranına taşınır', (t) async {
      await _buyukEkran(t);
      final s = SahteSunucu()..ozetOzel = _ozet({'Sayılar': {1: 10, 2: 10, 3: 10}});
      await sekmeAc(t, _model(s));
      expect(find.byKey(const ValueKey('ayar-baslik')), findsOneWidget);
      for (final a in [3, 5, 10]) {
        expect(find.byKey(ValueKey('adet-$a')), findsOneWidget);
      }
      expect(find.byKey(const ValueKey('yapi-no')), findsOneWidget);
      expect(t.widget<Text>(find.byKey(const ValueKey('yapi-no'))).data, 'Yapı: $kYapiNo');
      expect(t.widget<Text>(find.byKey(const ValueKey('ayar-hak'))).data, 'Bugün kalan hakkın: 12 soru');
      expect(find.byKey(const ValueKey('ayar-stok')), findsNothing, reason: 'ders seçilmeden stok bilinmez');
      expect(t.widget<Text>(find.byKey(const ValueKey('ayar-ayrilacak'))).data, startsWith('Bu test 10 soru hakkı ayırır'));

      await t.tap(find.byKey(const ValueKey('adet-5')));
      await t.pumpAndSettle();
      expect(t.widget<Text>(find.byKey(const ValueKey('ayar-ayrilacak'))).data, 'Bu test 5 soru hakkı ayırır; sonra 7 hakkın kalır.');

      await t.tap(find.text('TYT'));
      await t.pumpAndSettle();
      await t.tap(find.text('Matematik'));
      await t.pumpAndSettle();
      expect(find.text('Karışık 5 soru'), findsOneWidget, reason: 'önceki ekranda seçilen 5 konu ekranına taşınır');
      expect(t.widget<Text>(find.byKey(const ValueKey('ayar-stok'))).data, 'Bu seçimde soru stoku: 30 soru');
      expect(t.widget<Text>(find.byKey(const ValueKey('ayar-hak'))).data, 'Bugün kalan hakkın: 12 soru');
    });

    testWidgets('kalan hak 0: sebep yazılır, Karışık ve konu satırları pasif, hiçbir oturum isteği gitmez', (t) async {
      await _buyukEkran(t);
      final s = SahteSunucu()
        ..kalanSoruHak = 0
        ..ozetOzel = _ozet({'Sayılar': {1: 10, 2: 10, 3: 10}});
      await sekmeAc(t, _model(s));
      expect(find.byKey(const ValueKey('ayar-hak-bitti')), findsOneWidget);
      expect(find.byKey(const ValueKey('ayar-ayrilacak')), findsNothing);

      await t.tap(find.text('TYT'));
      await t.pumpAndSettle();
      await t.tap(find.text('Matematik'));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('ayar-hak-bitti')), findsOneWidget);
      expect(t.widget<AkeDugme>(find.byKey(const ValueKey('karisik-baslat'))).basinca, isNull, reason: 'hak 0: başlatma düğmesi pasif');
      await t.tap(find.text('Sayılar'), warnIfMissed: false);
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('hak-bildirimi')), findsNothing);
      expect(_oturumGovdeleri(s), isEmpty);
    });

    testWidgets('Soru ara sekmesinde de seçici görünür; seçim model üzerinde tutulur', (t) async {
      await _buyukEkran(t);
      final s = SahteSunucu()..ozetOzel = _ozet({'Sayılar': {1: 10, 2: 10, 3: 10}});
      final m = _model(s);
      await sekmeAc(t, m);
      await t.tap(find.byKey(const ValueKey('adet-3')));
      await t.pumpAndSettle();
      await t.tap(find.text('Soru ara'));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('adet-3')), findsOneWidget);
      expect(m.testAdedi, 3);
    });

    testWidgets('hak 0 iken Ara ve çöz pasif', (t) async {
      await _buyukEkran(t);
      final s0 = SahteSunucu()
        ..kalanSoruHak = 0
        ..ozetOzel = _ozet({'Sayılar': {1: 10, 2: 10, 3: 10}});
      await sekmeAc(t, _model(s0));
      await t.tap(find.text('Soru ara'));
      await t.pumpAndSettle();
      await t.enterText(find.byKey(const ValueKey('ara-girdi')), 'asal');
      await t.pumpAndSettle();
      expect(t.widget<AkeDugme>(find.byKey(const ValueKey('ara-baslat'))).basinca, isNull);
    });
  });
  });
}
