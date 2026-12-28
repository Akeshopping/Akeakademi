// Eşik 2.1 · uygulama işlevleri. SAHTE sunucu + widget render'ı: emülatör, simülatör ya da gerçek cihaz kanıtı DEĞİLDİR.
// Her test kendi modelini ve bellek içi ayar deposunu kurar; ağ, cihaz ayarı ya da başka testin durumu kullanılmaz.
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/acilis.dart' show AcilisKatmani;
import 'package:ake_akademi/ui/ake_tasarim.dart';
import 'package:ake_akademi/ui/esik.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/odak_odasi.dart';
import 'package:ake_akademi/ui/palet.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/hesap_verisi.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/net_gruplari.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

UygulamaModeli _model(SahteSunucu s, AyarDeposu ayar, {DateTime Function()? saat}) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: ayar, saat: saat)..magaza = SahteMagaza();
}

Future<UygulamaModeli> _ac(WidgetTester t, SahteSunucu s, {Map<String, String> ayar = const {}, AyarDeposu? depo, double w = 390, double h = 1600, double olcek = 1, DateTime Function()? saat}) async {
  KapiSahnesi.sonKare = 0;
  t.view.physicalSize = Size(w, h);
  t.view.devicePixelRatio = 1;
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.view.reset);
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  addTearDown(t.platformDispatcher.clearAccessibilityFeaturesTestValue);
  final m = _model(s, depo ?? BellekAyar({'acilis': 'kapali', ...ayar}), saat: saat);
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.pumpAndSettle();
  return m;
}

SahteSunucu _hesap({int soru = 0, int hedef = 20, List<Map<String, dynamic>> gorevler = const [], List<Map<String, dynamic>> denemeler = const [], DateTime? gun}) => SahteSunucu()
  ..veriAlanlari = {
    'profile': {'_u': 1, 'profile': {'name': 'Test', 'alan': 'SAY', 'gunluk': hedef}},
    'stats': {'_u': 1, 'daily': {HesapVerisi.gunAnahtari(gun ?? DateTime.now()): {'q': soru, 'c': soru ~/ 2, 'tp': {}}}, 'topic': {}},
    'plan': {'_u': 1, 'plan': {'tasks': gorevler}},
    if (denemeler.isNotEmpty) 'exams': {'_u': 1, 'exams': denemeler},
  };

DenemeKaydi _d(String tur, int soru, double net, int gun, {String baslik = 'Deneme'}) => DenemeKaydi(id: '$tur$soru$gun', baslik: baslik, tur: tur, tarihMs: DateTime(2026, 12, gun).millisecondsSinceEpoch, dogru: net.ceil(), yanlis: 0, bos: soru - net.ceil(), net: net, mobil: false);

String? _kapi(WidgetTester t) {
  final f = find.byKey(const ValueKey('kapi-resmi'));
  return f.evaluate().isEmpty ? null : (t.widget<Image>(f).image as AssetImage).assetName;
}

BuildContext _icerik(WidgetTester t) => t.element(find.byType(Scaffold).first);

Future<void> _dokun(WidgetTester t, String anahtar) async {
  final f = find.byKey(ValueKey(anahtar));
  await t.ensureVisible(f);
  await t.pumpAndSettle();
  await t.tap(f);
  await t.pumpAndSettle();
}

void main() {
  group('Zayıf konu kuralı', () {
    test('en az 5 soru VE %70 altı; sınır değerleri ve sıralama', () {
      const l = [
        KonuBasarisi('mat', 'Dört soru', 0, 4),
        KonuBasarisi('mat', 'Tam yetmiş', 7, 3),
        KonuBasarisi('mat', 'Yüzde altmış dokuz buçuk', 139, 61),
        KonuBasarisi('mat', 'Beş soru', 2, 3),
        KonuBasarisi('fizik', 'Aynı oran, çok soru', 8, 12),
        KonuBasarisi('fizik', '', 0, 20),
      ];
      expect(zayifKonular(l).map((k) => k.konu), ['Aynı oran, çok soru', 'Beş soru']); // %69,5 ekranda %70 yazar: site gibi zayıf sayılmaz (ortak kural: tests/ortak/gelisim.json)
    });
  });

  group('Eşik kapısı ilerlemesi', () {
    test('oran → kare: başlanmadıysa kapalı, bitmeden tam açık değil, bozuk değer güvenli', () {
      expect([0.0, -1.0, double.nan, 0.01, 0.25, 0.5, 0.6, 0.99, 1.0, 1.4].map(kapiKaresi), [0, 0, 0, 5, 25, 50, 60, 95, 100, 100]);
    });

    test('her tema ve kare için görsel var; Odak Odası sahneleri tam; bütün görseller site ile birebir aynı dosya', () {
      final beklenen = <String>{};
      for (final koyu in [false, true]) {
        for (var k = 0; k <= 100; k += 5) {
          beklenen.add(kapiGorseli(koyu: koyu, kare: k));
        }
        for (final yatay in [false, true]) {
          for (final i in [0, 1]) {
            beklenen.add(odakGorseli(yatay: yatay, koyu: koyu, isik: i));
          }
        }
      }
      expect(beklenen.length, greaterThanOrEqualTo(2 * 20 + 8), reason: 'yirmi bir ilerleme adımının kareleri ayrıdır');
      for (final f in beklenen) {
        expect(File(f).existsSync(), isTrue, reason: f);
      }
      for (final f in Directory('assets/avlu').listSync().whereType<File>()) {
        final web = File('../icons/avlu/${f.uri.pathSegments.last}');
        expect(web.existsSync() && web.lengthSync() == f.lengthSync(), isTrue, reason: '${f.path} site dosyasıyla aynı olmalı');
        expect(web.readAsBytesSync(), f.readAsBytesSync(), reason: f.path);
      }
    });

    for (final (soru, kare) in [(0, 0), (5, 25), (12, 60), (20, 100), (31, 100)]) {
      testWidgets('ana sayfa: $soru/20 soru → kapı %$kare', (t) async {
        await _ac(t, _hesap(soru: soru));
        expect(_kapi(t), kapiGorseli(koyu: false, kare: kare));
        expect(t.takeException(), isNull);
      });
    }

    testWidgets('veri okunamadı: kapı hiç çizilmez (kapalı kapı "0 ilerleme" sanılmaz)', (t) async {
      await _ac(t, SahteSunucu()..veriHata = true);
      expect(find.text('Çalışma verin yüklenemedi'), findsOneWidget);
      expect(find.byType(KapiSahnesi), findsNothing);
    });

    testWidgets('koyu tema kapıya da uygulanır; yüksek kontrast ve büyük yazıda düz kart', (t) async {
      final m = await _ac(t, _hesap(soru: 12), ayar: {'palet': 'zumrut', 'tema': 'koyu'});
      expect(_kapi(t), kapiGorseli(koyu: true, kare: 60));
      await m.kontrastDegistir('yuksek');
      await t.pumpAndSettle();
      expect(find.byType(KapiSahnesi), findsNothing);
      await t.pumpWidget(const SizedBox());
      await _ac(t, _hesap(soru: 12), olcek: 2);
      expect(find.byType(KapiSahnesi), findsNothing);
      expect(t.takeException(), isNull);
    });

    testWidgets('kapı Normal harekette açılır; Azaltılmışta doğrudan yerindedir', (t) async {
      Widget sar(String hareket) => MaterialApp(key: UniqueKey(), theme: akeTema(koyu: false), home: HareketAlani(hareket: hareket, sistemAz: false, child: const Center(child: SizedBox(width: 340, height: 170, child: KapiSahnesi(oran: 1)))));
      KapiSahnesi.sonKare = 0;
      await t.pumpWidget(sar('normal'));
      expect(_kapi(t), contains('-00.webp'));
      await t.pump(const Duration(milliseconds: 1200));
      expect(_kapi(t), contains('-23.webp'));
      KapiSahnesi.sonKare = 0;
      await t.pumpWidget(sar('azalt'));
      expect(_kapi(t), contains('-23.webp'));
    });
  });

  group('Net grafikleri', () {
    test('tür ve uzunluk ayrı grup; en yeni grup önce; türü bilinmeyenler karışmaz', () {
      final g = netGruplari([_d('TYT', 30, 17.5, 1), _d('TYT', 31, 19.75, 10), _d('SAY', 20, 6.75, 14), _d('TYT', 120, 71, 17), _d('TYT', 30, 22.25, 19), _d('', 4, 1, 2, baslik: 'Mobil deneme'), _d('', 4, 2, 3, baslik: 'Eski')]);
      expect(g.map((x) => (x.ad, x.denemeler.length)), [('Mini TYT', 3), ('TYT', 1), ('Mini AYT Sayısal', 1), ('Eski, 4 soru', 1), ('Mobil deneme, 4 soru', 1)]);
      expect(g.first.denemeler.map((e) => e.net), [17.5, 19.75, 22.25], reason: 'grup içinde tarih sırası');
      expect(sinavGrubu(_d('TYT', 60, 30, 1)).ad, 'Yarım TYT');
      expect(sinavGrubu(_d('TYT', 45, 30, 1)).ad, 'TYT, 45 soru');
    });

    testWidgets('Gelişim: seçili grup değişir; tek denemeli grupta çizgi yok, nedeni yazılı', (t) async {
      Map<String, dynamic> e(String id, String tur, int soru, num net, int gunOnce) => {'id': id, 'kind': 'exam', 'type': tur, 'title': tur, 'date': DateTime.now().subtract(Duration(days: gunOnce)).millisecondsSinceEpoch, 'd': net.ceil(), 'y': 0, 'b': soru - net.ceil(), 'net': net};
      final m = await _ac(t, _hesap(soru: 12, denemeler: [e('a', 'TYT', 30, 17.5, 21), e('b', 'TYT', 30, 22.25, 9), e('c', 'TYT', 120, 71, 3)]), h: 3200);
      m.menuyeGit(MenuSayfasi.gelisim);
      await t.pumpAndSettle();
      expect(find.textContaining('Mini TYT · 30 soru üzerinden, son 2 deneme. +4,75 net.'), findsOneWidget);
      await _dokun(t, 'net-grup-TYT|tam');
      expect(find.textContaining('TYT: 1 deneme, 71 net.'), findsOneWidget);
      expect(find.byKey(const ValueKey('net-ozet')), findsNothing);
      expect(t.takeException(), isNull);
    });
  });

  group('Görev düzenleme', () {
    testWidgets('metin, gün ve süre değişir; kimlik, sıra, "yapıldı" ve diğer görevler aynı kalır', (t) async {
      final s = _hesap(gorevler: [
        {'id': 'a', 'day': 1, 'text': 'Birinci', 's': 'mat', 'min': 25, 'done': false},
        {'id': 'b', 'day': 1, 'text': 'İkinci', 's': 'amat', 'min': 50, 'done': true},
        {'id': 'c', 'day': 3, 'text': 'Üçüncü', 's': '', 'min': 0, 'done': false},
      ]);
      final m = await _ac(t, s, saat: () => DateTime(2026, 12, 22, 10)); // Salı = 1
      m.menuyeGit(MenuSayfasi.plan);
      await t.pumpAndSettle();
      await _dokun(t, 'gorev-duzenle-b');
      expect(find.text('Görevi düzenle'), findsOneWidget);
      expect(t.widget<TextField>(find.byKey(const ValueKey('gorev-metin'))).controller!.text, 'İkinci');
      expect(find.text('50 dk'), findsOneWidget, reason: 'listede olmayan süre kaybolmaz');
      await t.enterText(find.byKey(const ValueKey('gorev-metin')), '  Türev, 15 soru  ');
      await _dokun(t, 'gun-4');
      await _dokun(t, 'gorev-kaydet');
      final l = ((s.veriYazmalari.single['plan'] as Map)['tasks'] as List).cast<Map>();
      expect(l.map((g) => g['id']), ['a', 'b', 'c']);
      expect(l[1], {'id': 'b', 'day': 4, 'text': 'Türev, 15 soru', 's': 'amat', 'min': 50, 'done': true});
      expect(l[0]['text'], 'Birinci');
      expect(t.takeException(), isNull);
    });

    testWidgets('gün seçenekleri karışmaz (Cuma/Cumartesi, Pazartesi/Pazar) ve yan yana durur', (t) async {
      final m = await _ac(t, _hesap(gorevler: [{'id': 'a', 'day': 1, 'text': 'Birinci', 's': 'mat', 'min': 25, 'done': false}]), saat: () => DateTime(2026, 12, 22, 10));
      m.menuyeGit(MenuSayfasi.plan);
      await t.pumpAndSettle();
      await _dokun(t, 'gorev-duzenle-a');
      String yazi(int i) => t.widget<Text>(find.descendant(of: find.byKey(ValueKey('gun-$i')), matching: find.byType(Text))).data!;
      expect([for (var i = 0; i < 7; i++) yazi(i)], ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']);
      final ilk = t.getRect(find.byKey(const ValueKey('gun-0'))), ikinci = t.getRect(find.byKey(const ValueKey('gun-1')));
      expect(ikinci.top, ilk.top, reason: 'seçenekler satırı tek başına kaplamaz');
      expect(ilk.height, greaterThanOrEqualTo(44));
      expect(t.takeException(), isNull);
    });

    testWidgets('formu kapatmak hiçbir şey yazmaz; boş metin kaydedilemez', (t) async {
      final s = _hesap(gorevler: [{'id': 'a', 'day': 1, 'text': 'Birinci', 's': 'mat', 'min': 25, 'done': false}]);
      final m = await _ac(t, s, saat: () => DateTime(2026, 12, 22, 10));
      m.menuyeGit(MenuSayfasi.plan);
      await t.pumpAndSettle();
      await _dokun(t, 'gorev-duzenle-a');
      await t.enterText(find.byKey(const ValueKey('gorev-metin')), '   ');
      await t.pump();
      expect(t.widget<AkeDugme>(find.byKey(const ValueKey('gorev-kaydet'))).basinca, isNull);
      Navigator.of(t.element(find.byKey(const ValueKey('gorev-metin')))).pop();
      await t.pumpAndSettle();
      expect(s.veriYazmalari, isEmpty);
    });
  });

  group('Açılış sıklığı (tek kayıt: acilis)', () {
    Future<bool> oynar(Map<String, String> ayar, {DateTime? simdi}) async {
      final m = _model(SahteSunucu(), BellekAyar(ayar), saat: () => simdi ?? DateTime(2026, 12, 22, 9));
      await m.ayarlariYukle();
      return m.acilisOynat;
    }

    test('ilk, gün, her, kapalı', () async {
      expect(await oynar({}), isTrue);
      expect(await oynar({'acilis_goruldu': '1'}), isFalse);
      expect(await oynar({'acilis': 'her', 'acilis_goruldu': '1'}), isTrue);
      expect(await oynar({'acilis': 'gun', 'acilis_goruldu': '1', 'acilis_gun': '2026-12-21'}), isTrue);
      expect(await oynar({'acilis': 'gun', 'acilis_goruldu': '1', 'acilis_gun': '2026-12-22'}), isFalse);
      expect(await oynar({'acilis': 'kapali'}), isFalse);
      expect(await oynar({'acilis': 'her', 'hareket': 'azalt'}), isFalse, reason: 'hareket azaltılmışken oynamaz');
    });

    testWidgets('seçim anında oynatmaz, kaydedilir; yeniden açılışta geçerli olur', (t) async {
      final depo = BellekAyar({'acilis': 'kapali'});
      final m = await _ac(t, _hesap(), depo: depo, h: 4000);
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      await _dokun(t, 'acilis-her');
      expect(find.byType(AcilisKatmani), findsNothing);
      expect(await depo.oku('acilis'), 'her');
      final m2 = _model(SahteSunucu(), depo);
      await m2.ayarlariYukle();
      expect(m2.acilisOynat, isTrue);
    });
  });

  group('Tema, kontrast ve hareket', () {
    testWidgets('üç tema seçeneği mevcut kaydı kullanır; Sistemle aynı cihazı izler', (t) async {
      final depo = BellekAyar({'acilis': 'kapali', 'tema': 'acik'});
      t.platformDispatcher.platformBrightnessTestValue = Brightness.dark;
      addTearDown(t.platformDispatcher.clearPlatformBrightnessTestValue);
      final m = await _ac(t, _hesap(), depo: depo, h: 4000);
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      expect(_icerik(t).ake.koyu, isFalse);
      await _dokun(t, 'tema-system');
      expect(_icerik(t).ake.koyu, isTrue);
      expect(await depo.oku('tema'), 'sistem');
      t.platformDispatcher.platformBrightnessTestValue = Brightness.light;
      await t.pumpAndSettle();
      expect(_icerik(t).ake.koyu, isFalse);
      await _dokun(t, 'tema-dark');
      expect(await depo.oku('tema'), 'koyu');
    });

    testWidgets('hareket seçimi şeffaflığı ve sıklığı değiştirmez; Kapalı bütün ekranlara cihaz ayarı gibi ulaşır', (t) async {
      final depo = BellekAyar({'acilis': 'gun', 'acilis_gun': HesapVerisi.gunAnahtari(DateTime.now()), 'cam': 'berrak'});
      final m = await _ac(t, _hesap(), depo: depo, h: 4000);
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      expect(hareketAz(_icerik(t)), isFalse);
      await _dokun(t, 'hareket-azalt');
      expect((hareketAz(_icerik(t)), MediaQuery.disableAnimationsOf(_icerik(t))), (true, false));
      expect(gecisSuresi(_icerik(t), const Duration(milliseconds: 200)), Duration.zero);
      expect(gecisSuresi(_icerik(t), const Duration(milliseconds: 200), solma: true), const Duration(milliseconds: 200));
      expect(find.byKey(const ValueKey('acilis-notu')), findsOneWidget);
      await _dokun(t, 'hareket-kapali');
      expect(MediaQuery.disableAnimationsOf(_icerik(t)), isTrue);
      expect(gecisSuresi(_icerik(t), const Duration(milliseconds: 200), solma: true), Duration.zero);
      expect((m.cam, m.acilisSiklik), ('berrak', 'gun'));
      expect(find.byKey(const ValueKey('alt-gezinme-berrak')), findsOneWidget, reason: 'cam seçimi uygulama hareket ayarıyla kapanmaz');
      expect(await depo.oku('hareket'), 'kapali');
    });

    testWidgets('yüksek kontrast: ikincil yazı ≥7:1 (dört palet, iki tema), cam opak; Standart cihaz ayarının önüne geçer', (t) async {
      for (final koyu in [false, true]) {
        for (final p in akePaletleri) {
          final k = akeTema(koyu: koyu, palet: p.kod, kontrast: true).extension<AkeTok>()!;
          for (final z in [k.kagit, k.kart]) {
            expect(akeKontrast(k.murekkep2, z), greaterThanOrEqualTo(7), reason: '${p.kod} koyu=$koyu');
            expect(akeKontrast(k.murekkep3, z), greaterThanOrEqualTo(7), reason: '${p.kod} koyu=$koyu');
            expect(akeKontrast(k.cizgi, z), greaterThanOrEqualTo(3), reason: '${p.kod} koyu=$koyu');
          }
        }
      }
      t.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(highContrast: true);
      final m = await _ac(t, _hesap(), ayar: {'cam': 'berrak'}, h: 4000);
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      expect(MediaQuery.highContrastOf(_icerik(t)), isTrue, reason: 'seçim yoksa cihaz izlenir');
      expect(find.byKey(const ValueKey('alt-gezinme-opak')), findsOneWidget);
      await _dokun(t, 'kontrast-standart');
      expect(MediaQuery.highContrastOf(_icerik(t)), isFalse);
      expect(_icerik(t).ake.murekkep2, AkeTok.acik.murekkep2);
    });

    testWidgets('bozuk kayıtlar güvenli varsayılana döner', (t) async {
      final m = await _ac(t, _hesap(), ayar: {'hareket': 'x', 'kontrast': 'y', 'tema': 'z'});
      expect((m.hareket, m.kontrast, m.tema), ('normal', null, ThemeMode.system));
      expect(t.takeException(), isNull);
    });
  });

  group('Odak Odası', () {
    test('ışık: süreyle artar; kapalı ya da hareket azaltılmışken sabit; molada tam', () {
      double i({bool acik = true, bool az = false, String mod = 'odak', required int kalan}) => odakIsikDegeri(acik: acik, hareketAz: az, mod: mod, kalanSn: kalan, tamSn: 1500);
      expect([i(kalan: 1500), i(kalan: 750), i(kalan: 0)], [0, 0.5, 1]);
      expect([i(kalan: 1500, acik: false), i(kalan: 100, az: true)], [0.6, 0.6]);
      expect(i(kalan: 300, mod: 'mola'), 1);
    });

    testWidgets('kartla aynı sayaç; sayfa açılıp kapanınca süre bozulmaz; tam ekran yalnız istenince ve çıkışta geri alınır', (t) async {
      var simdi = DateTime(2026, 12, 22, 10);
      final cagri = <String>[];
      t.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, (c) async {
        if (c.method.startsWith('SystemChrome.setEnabledSystemUI')) cagri.add('${c.method.split('.').last} ${c.arguments}');
        return null;
      });
      addTearDown(() => t.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, null));
      final m = await _ac(t, _hesap(gorevler: [{'id': 'a', 'day': 1, 'text': 'Paragraf okuma', 's': 'turkce', 'min': 25, 'done': false}]), saat: () => simdi);
      m.menuyeGit(MenuSayfasi.plan);
      await t.pumpAndSettle();
      await _dokun(t, 'odak-tam');
      expect(find.byKey(const ValueKey('odak-odasi-sayfa')), findsOneWidget);
      expect(t.widget<Text>(find.byKey(const ValueKey('odak-oda-is'))).data, 'Paragraf okuma');
      expect(cagri, isEmpty, reason: 'tam ekran kendiliğinden açılmaz');
      await t.tap(find.byKey(const ValueKey('odak-oda-basla')));
      simdi = simdi.add(const Duration(minutes: 5));
      await t.pump(const Duration(seconds: 1));
      expect(t.widget<Text>(find.byKey(const ValueKey('odak-oda-saat'))).data, '20:00');
      await t.tap(find.byKey(const ValueKey('odak-oda-tam')));
      await t.pump();
      expect(cagri.single, contains('immersiveSticky'));
      await t.tap(find.byKey(const ValueKey('odak-oda-geri')));
      await t.pump();
      await t.pump(const Duration(seconds: 1));
      expect(cagri.length, 2, reason: 'sayfa kapanınca sistem çubukları geri gelir');
      expect(find.byKey(const ValueKey('odak-odasi-sayfa')), findsNothing);
      m.sekmeGit(0);
      await t.pump(const Duration(seconds: 1));
      simdi = simdi.add(const Duration(minutes: 5));
      m.menuyeGit(MenuSayfasi.plan);
      for (var i = 0; i < 3; i++) {
        await t.pump(const Duration(seconds: 1));
      }
      expect(t.widget<Text>(find.byKey(const ValueKey('odak-saat'))).data, '15:00');
      expect(m.odak!.calisiyor, isTrue);
      m.odak!.sifirla();
      await t.pumpWidget(const SizedBox());
      expect(t.takeException(), isNull);
    });

    for (final (w, h, o) in [(320.0, 640.0, 1.0), (320.0, 640.0, 2.0), (390.0, 844.0, 1.0), (844.0, 390.0, 1.0), (1180.0, 820.0, 1.5)]) {
      testWidgets('taşma yok: ${w.toInt()}×${h.toInt()} yazı ×$o', (t) async {
        final m = await _ac(t, _hesap(), w: w, h: h, olcek: o);
        await t.pumpWidget(MaterialApp(theme: akeTema(koyu: false), home: OdakOdasi(model: m, hesapBugunDk: 40, gorev: 'Üslü sayılar ve köklü sayılar konu tekrarı, uzun bir görev adı')));
        await t.pump(const Duration(milliseconds: 300));
        expect(t.takeException(), isNull);
        expect(t.getSize(find.byKey(const ValueKey('odak-oda-basla'))).height, greaterThanOrEqualTo(48));
        await t.pumpWidget(const SizedBox());
      });
    }

    testWidgets('ışık seçimi kaydedilir; yüksek kontrastta sahne çizilmez', (t) async {
      final depo = BellekAyar({'acilis': 'kapali'});
      final m = await _ac(t, _hesap(), depo: depo);
      await t.pumpWidget(MaterialApp(theme: akeTema(koyu: false), home: OdakOdasi(model: m, hesapBugunDk: 0)));
      expect(find.byType(Image), findsNWidgets(2));
      expect(find.byKey(const ValueKey('odak-oda-gecis')), findsOneWidget, reason: 'dikeyde saatin altında geçiş var');
      await t.tap(find.byKey(const ValueKey('odak-oda-isik')));
      await t.pump();
      expect(await depo.oku('odak_isik'), 'kapali');
      await t.pumpWidget(MaterialApp(theme: akeTema(koyu: false), home: MediaQuery(data: const MediaQueryData(highContrast: true, size: Size(390, 844)), child: OdakOdasi(model: m, hesapBugunDk: 0))));
      expect(find.byType(Image), findsNothing);
      await t.pumpWidget(const SizedBox());
    });
  });
}
