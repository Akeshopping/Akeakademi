// AKE Rotası · ikinci/üçüncü tur: şeffaflık ayarı, Ana sayfa odak durumları, kat izi düzeni, erişilebilirlik.
// SAHTE sunucu + widget render'ı: emülatör, simülatör ya da gerçek cihaz kanıtı DEĞİLDİR.
import 'dart:math' as math;

import 'dart:ui' show DisplayFeature, DisplayFeatureState, DisplayFeatureType;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/ake_tasarim.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/ui/ortak.dart' show SayfaListesi, kTabletEsik;
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show gorunurDokun;
import 'sahte_sunucu.dart';

UygulamaModeli _model(SahteSunucu s, BellekAyar ayar) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: ayar);
}

void _ekran(WidgetTester t, double w, double h) {
  t.view.physicalSize = Size(w, h);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
}

String _bugun() {
  final s = DateTime.now();
  return '${s.year}-${s.month.toString().padLeft(2, '0')}-${s.day.toString().padLeft(2, '0')}';
}

Future<UygulamaModeli> _ac(WidgetTester t, SahteSunucu s, BellekAyar ayar, {double w = 390, double h = 900}) async {
  _ekran(t, w, h);
  final m = _model(s, ayar);
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.pumpAndSettle();
  return m;
}

/// Önerilecek konu yok: kart günlük hedefe düşer. Konu önerisi: oneri_test.dart.
const _bosHavuz = {'toplam': 0, 'dersler': <String, dynamic>{}};

Map<String, dynamic> _alanlar({required int cozulen, bool gorevBitti = false, bool denemeBugun = false}) {
  final simdi = DateTime.now();
  return {
    'profile': {'_u': 1, 'profile': {'name': 'Test', 'alan': 'SAY', 'gunluk': 20}},
    'stats': {
      '_u': 1,
      'daily': {_bugun(): {'q': cozulen, 'c': cozulen ~/ 2, 'tp': {}}},
      'topic': {},
    },
    'plan': {'_u': 1, 'plan': {'tasks': [{'id': 'g1', 'day': simdi.weekday - 1, 'text': 'Hareket konu tekrarı', 's': 'fizik', 'min': 40, 'done': gorevBitti}]}},
    if (denemeBugun) 'exams': {'_u': 1, 'exams': [{'id': 'd1', 'kind': 'exam', 'title': 'Mini TYT', 'date': simdi.millisecondsSinceEpoch, 'd': 10, 'y': 5, 'b': 5, 'net': 8.75}]},
  };
}


const _uzunSoruMetni =
    'Bir okulda 9. sınıf öğrencileri sabah ve öğleden sonra olmak üzere iki ayrı grupta kütüphane çalışması yapıyor. Sabah grubunun sayısı öğleden sonra '
    'grubunun sayısının üç katından beş eksiktir. Her iki gruptan ikişer öğrenci diğer gruba geçtiğinde sabah grubunun sayısı öğleden sonra grubunun '
    'sayısının iki katına eşit oluyor. Buna göre başlangıçta sabah grubunda kaç öğrenci vardır? Çözümünüzü adım adım düşünerek ilerleyiniz ve işlem '
    'hatası yapmamaya özen gösteriniz. Soruda verilen bütün bilgileri kullanmayı unutmayınız; yalnız tek bir doğru seçenek vardır.';

/// Soru Çöz ekranını doğrudan açar (SAHTE sunucu, widget render). [sec]: bir şık seçilmiş başlar.
Future<UygulamaModeli> _soruAc(WidgetTester t, {required double w, required double h, double olcek = 1, String cam = 'dengeli', bool uzun = false, double altGuvenli = 0, List<DisplayFeature> ozellik = const [], bool sec = true}) async {
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  _ekran(t, w, h);
  if (altGuvenli > 0) {
    t.view.padding = FakeViewPadding(bottom: altGuvenli);
    t.view.viewPadding = FakeViewPadding(bottom: altGuvenli);
    addTearDown(t.view.resetPadding);
    addTearDown(t.view.resetViewPadding);
  }
  if (ozellik.isNotEmpty) {
    t.view.displayFeatures = ozellik;
    addTearDown(t.view.resetDisplayFeatures);
  }
  final s = SahteSunucu();
  if (uzun) {
    s.sorular[0]['q'] = _uzunSoruMetni;
    s.sorular[0]['o'] = [for (final h in ['Birinci', 'İkinci', 'Üçüncü', 'Dördüncü', 'Beşinci']) '$h seçenek: iki basamaklı bir sayıdır ve rakamları toplamı çifttir, ayrıca dokuza bölünmez.'];
  }
  final m = _model(s, BellekAyar({'acilis': 'kapali', 'cam': cam}));
  await m.baslat();
  await t.pumpWidget(MaterialApp(theme: akeTema(koyu: false), home: SoruEkrani(model: m, ders: 'mat', konu: 'Sayılar')));
  await t.pumpAndSettle();
  if (sec) {
    final f = uzun ? find.textContaining('Üçüncü').first : find.text('c');
    await t.ensureVisible(f);
    await t.pumpAndSettle();
    await t.tap(f);
    await t.pump();
    await t.pumpAndSettle();
  }
  return m;
}

Rect _kare(WidgetTester t, Finder f) => t.getRect(f);

/// Kaydırılabilir alanı en sona sürükler (tembel listede "bulundu" ≠ "ekranda").
Future<void> _sonaKaydir(WidgetTester t, Finder alan) async {
  for (var i = 0; i < 6; i++) {
    await t.drag(alan, const Offset(0, -3000), warnIfMissed: false);
    await t.pumpAndSettle();
  }
}

Color _renk(WidgetTester t, Finder f) => ((t.widget<Container>(f).decoration) as BoxDecoration).color!;

void main() {
  group('Şeffaflık ayarı (Opak / Dengeli / Berrak)', () {
    testWidgets('Ayarlar: seçim yapılır, önizleme ve gezinme değişir; palet ve tema bağımsız kalır', (t) async {
      final ayar = BellekAyar({'acilis': 'kapali'});
      final m = await _ac(t, SahteSunucu(), ayar);
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      expect(m.cam, 'dengeli', reason: 'varsayılan');
      await t.scrollUntilVisible(find.byKey(const ValueKey('cam-berrak')), 300, scrollable: find.byType(Scrollable).first);
      final palet = m.palet, tema = m.tema;
      await gorunurDokun(t, find.byKey(const ValueKey('cam-berrak')));
      expect(m.cam, 'berrak');
      expect(m.palet, palet);
      expect(m.tema, tema);
      expect(find.byKey(const ValueKey('cam-onizleme-nav-berrak')), findsOneWidget, reason: 'önizleme seçimi hemen yansıtır');
      await gorunurDokun(t, find.byKey(const ValueKey('cam-opak')));
      expect(find.byKey(const ValueKey('cam-onizleme-nav-opak')), findsOneWidget);
      // Palet / tema değişince şeffaflık değişmez.
      await m.paletDegistir('zumrut');
      await m.temaDegistir(ThemeMode.dark);
      expect(m.cam, 'opak');
      expect(t.takeException(), isNull);
    });

    testWidgets('uygulama yeniden açılınca seçim korunur; geçersiz saklı değer Dengeli olur', (t) async {
      final ayar = BellekAyar({'acilis': 'kapali'});
      final m1 = _model(SahteSunucu(), ayar);
      await m1.baslat();
      await m1.camDegistir('berrak');
      final m2 = _model(SahteSunucu(), ayar);
      await m2.baslat();
      expect(m2.cam, 'berrak');
      final m3 = _model(SahteSunucu(), BellekAyar({'acilis': 'kapali', 'cam': 'bozuk'}));
      await m3.baslat();
      expect(m3.cam, 'dengeli');
    });

    for (final (ad, w, h) in [('telefon 390', 390.0, 900.0), ('tablet 820', 820.0, 1180.0), ('tablet yatay 1180', 1180.0, 820.0)]) {
      testWidgets('$ad: gezinme yüzeyi seçime göre opaklık alır (opak 1.0 · dengeli .96 alt / .92 yan · berrak .84)', (t) async {
        final ayar = BellekAyar({'acilis': 'kapali'});
        final m = await _ac(t, SahteSunucu(), ayar, w: w, h: h);
        final yan = w >= kTabletEsik;
        final bul = yan ? find.byKey(const ValueKey('yan-gezinme')) : find.byWidgetPredicate((x) => x.key.toString().contains('alt-gezinme-'));
        for (final (kod, alfa) in [('opak', 1.0), ('dengeli', yan ? 0.92 : 0.96), ('berrak', 0.84)]) {
          await m.camDegistir(kod);
          await t.pumpAndSettle();
          expect(_renk(t, bul).a, closeTo(alfa, 0.01), reason: '$ad / $kod');
        }
        expect(t.takeException(), isNull);
      });
    }

    testWidgets('yüksek karşıtlık ve hareket azaltma Berrak\'ı okunur opak yüzeye düşürür; Ayarlar bunu söyler', (t) async {
      final ayar = BellekAyar({'acilis': 'kapali', 'cam': 'berrak'});
      final m = await _ac(t, SahteSunucu(), ayar);
      final alt = find.byWidgetPredicate((x) => x.key.toString().contains('alt-gezinme-'));
      expect(_renk(t, alt).a, closeTo(0.84, 0.01));
      t.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(highContrast: true);
      addTearDown(t.platformDispatcher.clearAccessibilityFeaturesTestValue);
      await t.pumpAndSettle();
      expect(_renk(t, alt).a, 1.0, reason: 'yüksek karşıtlık → opak');
      t.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(disableAnimations: true);
      await t.pumpAndSettle();
      expect(_renk(t, alt).a, 1.0, reason: 'hareket azaltma → opak');
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      await t.scrollUntilVisible(find.byKey(const ValueKey('cam-aciklama')), 300, scrollable: find.byType(Scrollable).first);
      expect(find.textContaining('yüzeyler opak gösteriliyor'), findsOneWidget);
      expect(m.cam, 'berrak', reason: 'kullanıcı seçimi silinmez; yalnız gösterim opaklaşır');
    });

    testWidgets('en küçük pencere ve 2× yazıda Şeffaflık bölümü taşmaz; ekran okuyucu seçili durumu söyler', (t) async {
      final tutamak = t.ensureSemantics();
      t.platformDispatcher.textScaleFactorTestValue = 2.0;
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      final m = await _ac(t, SahteSunucu(), BellekAyar({'acilis': 'kapali'}), w: 320, h: 700);
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      await t.scrollUntilVisible(find.byKey(const ValueKey('cam-onizleme')), 300, scrollable: find.byType(Scrollable).first);
      expect(find.bySemanticsLabel(RegExp(r'Şeffaflık: Dengeli. Seçili')), findsOneWidget);
      expect(find.bySemanticsLabel(RegExp(r'Şeffaflık: Berrak(?!. Seçili)')), findsOneWidget);
      expect(find.bySemanticsLabel(RegExp(r'Şeffaflık önizlemesi')), findsOneWidget);
      expect(t.takeException(), isNull);
      tutamak.dispose();
    });
  });

  group('Ana sayfa · odak kartı durumları (sahte sunucu verisi)', () {
    testWidgets('sıradaki adım: tek odak kartı, program listesi aynı görevi tekrar etmez, eylem çalışır', (t) async {
      final s = SahteSunucu()..ozetOzel = _bosHavuz..veriAlanlari = _alanlar(cozulen: 5);
      final m = await _ac(t, s, BellekAyar({'acilis': 'kapali'}), h: 1600);
      expect(find.byKey(const ValueKey('rota-odagi')), findsOneWidget);
      expect(find.byKey(const ValueKey('rota-odagi-sirada')), findsOneWidget);
      expect(find.text('15 soru kaldı'), findsOneWidget, reason: 'odak kartında bir kez; program listesinde yok');
      await t.tap(find.byKey(const ValueKey('rota-odagi-eylem')));
      await t.pumpAndSettle();
      expect(find.byType(SoruEkrani), findsOneWidget, reason: 'öneri kalmadıysa eylem karışık testi doğrudan açar (site kuralı; ayrıntı karisik_test_test.dart)');
      expect(m.sekme, 0);
    });

    testWidgets('gün tamam: günlük hedef bitince haftalık mini deneme beklemeden "adımlar tamam" der; mini deneme ayrı satırda kalır', (t) async {
      final s = SahteSunucu()..ozetOzel = _bosHavuz..veriAlanlari = _alanlar(cozulen: 20, gorevBitti: true);
      final m = await _ac(t, s, BellekAyar({'acilis': 'kapali'}), h: 1600);
      expect(find.text('Hedef tamam'), findsOneWidget, reason: 'haftalık madde günü tamamlanmamış göstermez');
      expect(find.textContaining('Haftalık mini deneme hazır'), findsOneWidget);
      expect(find.byKey(const ValueKey('program-sayaci')), findsNothing, reason: 'sayaç yalnız günlük adımları sayar; bugün başka günlük adım yok');
      expect(find.text('Mini deneme'), findsOneWidget, reason: 'haftalık madde listede ayrı satır olarak durur');
      await t.tap(find.byKey(const ValueKey('rota-odagi-eylem')));
      await t.pumpAndSettle();
      expect(m.sekme, 1);
    });

    testWidgets('gün tamam: bugün mini deneme de yapıldıysa satır "Tamam" görünür ve sayaç değişmez', (t) async {
      final s = SahteSunucu()..ozetOzel = _bosHavuz..veriAlanlari = _alanlar(cozulen: 20, gorevBitti: true, denemeBugun: true);
      await _ac(t, s, BellekAyar({'acilis': 'kapali'}), h: 1600);
      expect(find.text('Hedef tamam'), findsOneWidget);
      expect(find.textContaining('Haftalık mini deneme hazır'), findsNothing);
      expect(find.byKey(const ValueKey('program-sayaci')), findsNothing);
      expect(find.text('Mini deneme'), findsOneWidget);
      expect(find.text('Tamam'), findsWidgets);
    });

    testWidgets('hiç çalışma verisi yok (hesap okundu): ilk adım söylenir ve düğmesi vardır, hata gibi görünmez', (t) async {
      final s = SahteSunucu()..ozetOzel = _bosHavuz..veriAlanlari = _alanlar(cozulen: 0);
      final m = await _ac(t, s, BellekAyar({'acilis': 'kapali'}), h: 1600);
      expect(find.text('Bir konu seçip başla'), findsOneWidget);
      expect(find.text('İlk soruyu çöz'), findsOneWidget);
      expect(find.text('Çalışma verin yüklenemedi'), findsNothing);
      expect(find.text('Tekrar dene'), findsNothing);
      await t.tap(find.byKey(const ValueKey('rota-odagi-eylem')));
      await t.pumpAndSettle();
      expect(m.sekme, 1);
    });

    testWidgets('hesap verisi yüklenemedi: başarılı boş durum yok; "Tekrar dene" yeniden yükler, "Yine de soru çöz" Soru çöz\'e götürür', (t) async {
      final s = SahteSunucu()..veriHata = true;
      final m = await _ac(t, s, BellekAyar({'acilis': 'kapali'}), h: 1600);
      expect(find.text('Çalışma verin yüklenemedi'), findsOneWidget);
      expect(find.text('Çalışmaya başla'), findsNothing, reason: 'hata, "henüz veri yok" gibi gösterilmez');
      expect(find.text('Bir konu seçip başla'), findsNothing);
      expect(find.byKey(const ValueKey('hedef-sayisi')), findsNothing, reason: 'okunamayan ilerleme 0 gibi gösterilmez');
      expect(find.text('Hesap verin getirilemedi'), findsNothing, reason: 'eski metin ve ikinci hata kartı yok');
      // Yeniden dene: sunucu düzelince program gelir.
      s.veriHata = false;
      s.veriAlanlari = _alanlar(cozulen: 5);
      await gorunurDokun(t, find.byKey(const ValueKey('rota-odagi-eylem')));
      await t.pumpAndSettle();
      expect(find.text('Çalışma verin yüklenemedi'), findsNothing);
      expect(find.text('15 soru kaldı'), findsOneWidget);
      // İkinci eylem (yeniden hata): Soru çöz'e gider.
      expect(m.sekme, 0);
    });

    testWidgets('yüklenemedi: "Yine de soru çöz" Soru çöz sekmesini açar', (t) async {
      final s = SahteSunucu()..veriHata = true;
      final m = await _ac(t, s, BellekAyar({'acilis': 'kapali'}), h: 1600);
      await gorunurDokun(t, find.byKey(const ValueKey('rota-odagi-ikinci')));
      expect(m.sekme, 1);
    });
  });

  group('Kat izi ve uyarlanabilir düzen (pencere alanına göre)', () {
    void kat(WidgetTester t, Rect r, DisplayFeatureType tur) {
      t.view.displayFeatures = [DisplayFeature(bounds: r, type: tur, state: DisplayFeatureState.unknown)];
      addTearDown(t.view.resetDisplayFeatures);
    }

    for (final tur in [DisplayFeatureType.fold, DisplayFeatureType.hinge]) {
      testWidgets('açık katlanabilir (${tur.name}, 1000×1100): içerik izin iki yanına oturur, hiçbir kart izin üzerinden geçmez', (t) async {
        final s = SahteSunucu()..veriAlanlari = _alanlar(cozulen: 3);
        _ekran(t, 1000, 1100);
        kat(t, const Rect.fromLTWH(540, 0, 20, 1100), tur);
        final m = _model(s, BellekAyar({'acilis': 'kapali'}));
        await m.baslat();
        await t.pumpWidget(AkeUygulamasi(model: m));
        await t.pumpAndSettle();
        expect(find.byKey(const ValueKey('sayfa-kat-iki-sutun')), findsOneWidget);
        for (final k in ['rota-odagi', 'bugunun-programi']) {
          final r = t.getRect(find.byKey(ValueKey(k)));
          expect(r.right, lessThanOrEqualTo(540), reason: '$k sol bölmede kalır');
        }
        expect(t.getRect(find.byKey(const ValueKey('hafta-karti'))).left, greaterThanOrEqualTo(560), reason: 'sağ bölme izin sağında başlar');
        expect(t.takeException(), isNull);
      });
    }

    testWidgets('dar pencere (390) ve kat izi yoksa: tek sütun; yan gezinme yok, alt gezinme var', (t) async {
      final s = SahteSunucu()..veriAlanlari = _alanlar(cozulen: 3);
      await _ac(t, s, BellekAyar({'acilis': 'kapali'}));
      expect(find.byKey(const ValueKey('sayfa-tek-sutun')), findsOneWidget);
      expect(find.byKey(const ValueKey('yan-gezinme')), findsNothing);
    });

    testWidgets('kat izi pencereyi iki dar parçaya böler (sol < sütun alt sınırı): düzen tek sütunda kalır, taşma yok', (t) async {
      final s = SahteSunucu()..veriAlanlari = _alanlar(cozulen: 3);
      _ekran(t, 700, 1100);
      kat(t, const Rect.fromLTWH(340, 0, 20, 1100), DisplayFeatureType.fold);
      final m = _model(s, BellekAyar({'acilis': 'kapali'}));
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('sayfa-kat-iki-sutun')), findsNothing);
      expect(t.takeException(), isNull);
    });
  });

  group('Erişilebilirlik', () {
    testWidgets('gezinme sekmeleri ad + seçili durum söyler; odak kartı eylemi etiketlidir', (t) async {
      final tutamak = t.ensureSemantics();
      final s = SahteSunucu()..veriAlanlari = _alanlar(cozulen: 5);
      await _ac(t, s, BellekAyar({'acilis': 'kapali'}), h: 1600);
      expect(find.bySemanticsLabel('Ana sayfa'), findsWidgets);
      expect(find.bySemanticsLabel(RegExp(r'Bugün \d+ soru, hedef 20')), findsWidgets);
      final dugme = t.getSemantics(find.byKey(const ValueKey('rota-odagi-eylem')));
      expect(dugme.label, isNotEmpty);
      tutamak.dispose();
    });

    for (final o in [1.0, 2.0]) {
      testWidgets('Ana sayfa 320 dp, yazı ×$o: odak kartı, düğme ve alt gezinme kesilmez', (t) async {
        t.platformDispatcher.textScaleFactorTestValue = o;
        addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
        final s = SahteSunucu()..veriAlanlari = _alanlar(cozulen: 5);
        await _ac(t, s, BellekAyar({'acilis': 'kapali'}), w: 320, h: 640);
        final eylem = t.getRect(find.byKey(const ValueKey('rota-odagi-eylem')));
        expect(eylem.bottom, lessThanOrEqualTo(640 - 60), reason: 'ana eylem ilk ekranda ve alt gezinmenin üstünde (alt=${eylem.bottom})');
        expect(eylem.height, greaterThanOrEqualTo(44), reason: 'dokunma hedefi');
        expect(find.byKey(const ValueKey('sekme-4')), findsOneWidget);
        expect(t.takeException(), isNull);
      });
    }
  });

  group('Soru Çöz · tasarım kuralları (SAHTE sunucu; widget render, emülatör/cihaz değil)', () {
    for (final (w, h, o, cam) in [(390.0, 844.0, 2.0, 'dengeli'), (390.0, 844.0, 2.0, 'berrak'), (320.0, 640.0, 2.0, 'opak'), (390.0, 844.0, 1.0, 'berrak')]) {
      testWidgets('${w.toInt()}×${h.toInt()} yazı ×$o $cam, UZUN soru: Cevapla güvenli alanda; sona kaydırınca son şık örtülmez', (t) async {
        await _soruAc(t, w: w, h: h, olcek: o, cam: cam, uzun: true, altGuvenli: 34);
        await t.pumpAndSettle();
        final dugme = find.ancestor(of: find.text('Cevapla'), matching: find.byType(AkeDugme)).first;
        final b = _kare(t, dugme);
        expect(b.bottom, lessThanOrEqualTo(h - 34 + 0.5), reason: 'Cevapla güvenli alanın (alt 34 dp) altında kalıyor: alt ${b.bottom}');
        expect(b.height, greaterThanOrEqualTo(48));
        final son = find.textContaining('Beşinci').last;
        await _sonaKaydir(t, find.byKey(const ValueKey('soru-tek-panel')));
        expect(_kare(t, son).bottom, lessThanOrEqualTo(_kare(t, dugme).top + 0.5), reason: 'son şık Cevapla çubuğunun altında kalıyor');
        expect(t.takeException(), isNull);
      });
    }

    testWidgets('Berrak: çubuk cam (%84 + bulanıklık) ve içerik çubuğun ARKASINDA kayar; Opak/Dengeli: opak çubuk, içerik çubuğun üstünde biter', (t) async {
      await _soruAc(t, w: 390, h: 844, uzun: true, cam: 'berrak');
      final cubuk = find.byKey(const ValueKey('soru-alt-eylem-berrak'));
      expect(cubuk, findsOneWidget);
      expect(find.ancestor(of: cubuk, matching: find.byType(BackdropFilter)), findsOneWidget);
      expect(_renk(t, cubuk).a, closeTo(0.84, 0.01));
      expect(_kare(t, find.byKey(const ValueKey('soru-tek-panel'))).bottom, greaterThanOrEqualTo(_kare(t, cubuk).bottom - 0.5), reason: 'kaydırılan alan çubuğun altına uzanır (gerçek içerik arkada)');
      await t.pumpWidget(const SizedBox());
      for (final kod in ['opak', 'dengeli']) {
        await _soruAc(t, w: 390, h: 844, uzun: true, cam: kod);
        final c = find.byKey(const ValueKey('soru-alt-eylem'));
        expect(c, findsOneWidget, reason: kod);
        expect(find.ancestor(of: c, matching: find.byType(BackdropFilter)), findsNothing, reason: kod);
        expect(_renk(t, c).a, 1.0, reason: '$kod: eski opak çubuk');
        expect(_kare(t, find.byKey(const ValueKey('soru-tek-panel'))).bottom, lessThanOrEqualTo(_kare(t, c).top + 0.5), reason: '$kod: içerik çubuğun üstünde biter');
        await t.pumpWidget(const SizedBox());
      }
    });

    testWidgets('yüksek karşıtlık Berrak çubuğu okunur opak yüzeye düşürür', (t) async {
      t.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(highContrast: true);
      addTearDown(t.platformDispatcher.clearAccessibilityFeaturesTestValue);
      await _soruAc(t, w: 390, h: 844, cam: 'berrak');
      final c = find.byKey(const ValueKey('soru-alt-eylem'));
      expect(c, findsOneWidget);
      expect(_renk(t, c).a, 1.0);
    });

    testWidgets('pasif düğmenin nedeni söylenir; seçince harf işaretlenir ve açıklama kalkar, cevaplayınca ipucu kalkar ve Sonraki/Bitir çıkar (davranış aynı)', (t) async {
      await _soruAc(t, w: 390, h: 844, sec: false);
      expect(find.text('Cevaplamak için bir şık seç'), findsOneWidget);
      await t.tap(find.text('c'));
      await t.pump();
      expect(find.byKey(const ValueKey('secili-C')), findsOneWidget);
      expect(find.text('Cevaplamak için bir şık seç'), findsNothing);
      await t.tap(find.text('Cevapla'));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('soru-ipucu')), findsNothing);
      expect(find.text('Sonraki soru').evaluate().length + find.text('Bitir').evaluate().length, 1, reason: 'cevaptan sonra tek eylem: Sonraki soru ya da Bitir');
    });

    for (final (ad, w, h, o, beklenen) in [('1180×820', 1180.0, 820.0, 1.0, true), ('1180×820 yazı ×2', 1180.0, 820.0, 2.0, false), ('820×1180 dikey', 820.0, 1180.0, 1.0, false), ('390×844', 390.0, 844.0, 1.0, false)]) {
      testWidgets('$ad: ${beklenen ? 'İKİ panel (solda soru, sağda şıklar), Cevapla sağ panelde' : 'tek sütun'}', (t) async {
        await _soruAc(t, w: w, h: h, olcek: o, sec: false);
        expect(find.byKey(const ValueKey('soru-iki-panel')).evaluate().isNotEmpty, beklenen);
        expect(find.byKey(const ValueKey('soru-tek-panel')).evaluate().isNotEmpty, !beklenen);
        if (beklenen) {
          final sol = _kare(t, find.byKey(const ValueKey('soru-sol-panel'))), sag = _kare(t, find.byKey(const ValueKey('soru-sag-panel')));
          expect(sol.right, lessThanOrEqualTo(sag.left));
          expect(find.descendant(of: find.byKey(const ValueKey('soru-sag-panel')), matching: find.text('c')), findsOneWidget, reason: 'şıklar sağ panelde');
          expect(find.descendant(of: find.byKey(const ValueKey('soru-sol-panel')), matching: find.text('c')), findsNothing);
          final b = _kare(t, find.ancestor(of: find.text('Cevapla'), matching: find.byType(AkeDugme)).first);
          expect(b.left, greaterThanOrEqualTo(sag.left - 0.5));
          expect(b.right, lessThanOrEqualTo(sag.right + 0.5));
        }
      });
    }

    testWidgets('katlanabilir: dikey kat izi paneli ikiye ayırır; hiçbir içerik izin altında kalmaz, Cevapla sağ panelde', (t) async {
      await _soruAc(t, w: 1200, h: 800, sec: false, ozellik: [DisplayFeature(bounds: const Rect.fromLTWH(590, 0, 20, 800), type: DisplayFeatureType.fold, state: DisplayFeatureState.postureFlat)]);
      expect(find.byKey(const ValueKey('soru-iki-panel')), findsOneWidget);
      final sol = _kare(t, find.byKey(const ValueKey('soru-sol-panel'))), sag = _kare(t, find.byKey(const ValueKey('soru-sag-panel')));
      expect(sol.right, lessThanOrEqualTo(590));
      expect(sag.left, greaterThanOrEqualTo(610));
      final b = _kare(t, find.ancestor(of: find.text('Cevapla'), matching: find.byType(AkeDugme)).first);
      expect(b.left, greaterThanOrEqualTo(610));
    });

    testWidgets('YATAY menteşe (800×1100, bant 540–560): soru üst yarıda, şıklar + Cevapla alt yarıda; hiçbir içerik menteşe bandına girmez', (t) async {
      await _soruAc(t, w: 800, h: 1100, sec: false, ozellik: [DisplayFeature(bounds: const Rect.fromLTWH(0, 540, 800, 20), type: DisplayFeatureType.hinge, state: DisplayFeatureState.postureHalfOpened)]);
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('soru-yatay')), findsOneWidget);
      final ust = _kare(t, find.byKey(const ValueKey('soru-yatay-ust'))), alt = _kare(t, find.byKey(const ValueKey('soru-yatay-alt')));
      expect(ust.bottom, lessThanOrEqualTo(540), reason: 'üst panel menteşeye taşıyor');
      expect(alt.top, greaterThanOrEqualTo(560), reason: 'alt panel menteşenin altından başlamalı');
      expect(find.descendant(of: find.byKey(const ValueKey('soru-yatay-alt')), matching: find.text('c')), findsOneWidget, reason: 'şıklar alt yarıda');
      expect(find.descendant(of: find.byKey(const ValueKey('soru-yatay-ust')), matching: find.text('c')), findsNothing);
      final b = _kare(t, find.ancestor(of: find.text('Cevapla'), matching: find.byType(AkeDugme)).first);
      expect(b.top, greaterThanOrEqualTo(560), reason: 'Cevapla menteşenin altında');
      expect(t.takeException(), isNull);
      // Gerçek Pixel 9 Pro Fold (matrix-15cjbnevuenjl, C2-yatay): kısa soru kendi eni kadar yer kaplayıp ortaya kayıyor, şıklarla hizası bozuluyordu
      final yazilar = find.descendant(of: find.byKey(const ValueKey('soru-yatay-ust')), matching: find.byType(Text));
      final solUc = [for (var i = 0; i < yazilar.evaluate().length; i++) _kare(t, yazilar.at(i)).left].reduce(math.min);
      final sik = _kare(t, find.ancestor(of: find.descendant(of: find.byKey(const ValueKey('soru-yatay-alt')), matching: find.text('c')), matching: find.byType(AkeDokun)).first);
      expect(solUc, closeTo(sik.left, 24), reason: 'soru ile şıklar aynı sol hizada başlar');
    });

    testWidgets('YATAY menteşe çok dar bir üst yarı bırakırsa tek sütun (içerik yine okunur)', (t) async {
      await _soruAc(t, w: 800, h: 700, sec: false, ozellik: [DisplayFeature(bounds: const Rect.fromLTWH(0, 200, 800, 20), type: DisplayFeatureType.fold, state: DisplayFeatureState.postureFlat)]);
      expect(find.byKey(const ValueKey('soru-yatay')), findsNothing);
      expect(t.takeException(), isNull);
    });

    testWidgets('Berrak ikincil düğme cam; Opak/Dengeli ve yüksek karşıtlıkta düz; ana düğme hiçbir modda camlaşmaz', (t) async {
      Future<void> kur(String cam) => t.pumpWidget(MaterialApp(theme: akeTema(koyu: false), home: CamAlani(cam: cam, child: Scaffold(body: Column(children: [
            AkeDugme('Ikincil', basinca: () {}, tur: DugmeTuru.cizgili),
            AkeDugme('Ana', basinca: () {}),
          ])))));
      final ikincil = find.ancestor(of: find.text('Ikincil'), matching: find.byType(AkeDugme));
      final ana = find.ancestor(of: find.text('Ana'), matching: find.byType(AkeDugme));
      await kur('berrak');
      expect(find.descendant(of: ikincil, matching: find.byType(BackdropFilter)), findsOneWidget);
      expect(find.descendant(of: ana, matching: find.byType(BackdropFilter)), findsNothing);
      for (final kod in ['dengeli', 'opak']) {
        await kur(kod);
        expect(find.descendant(of: ikincil, matching: find.byType(BackdropFilter)), findsNothing, reason: kod);
      }
      t.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(highContrast: true);
      addTearDown(t.platformDispatcher.clearAccessibilityFeaturesTestValue);
      await kur('berrak');
      await t.pump();
      expect(find.descendant(of: ikincil, matching: find.byType(BackdropFilter)), findsNothing, reason: 'yüksek karşıtlık');
    });
  });

  group('Berrak · gerçek içerik gezinmenin arkasında kayar (telefon)', () {
    testWidgets('Ana sayfa: kaydırılan alan gezinmenin altına uzanır; sona kaydırınca son kart gezinmeyi aşar (örtülmez); Opak\'ta eski düzen', (t) async {
      final s = SahteSunucu()..veriAlanlari = _alanlar(cozulen: 5);
      final m = await _ac(t, s, BellekAyar({'acilis': 'kapali', 'cam': 'berrak'}), h: 844);
      final nav = find.byKey(const ValueKey('alt-gezinme-berrak'));
      expect(nav, findsOneWidget);
      expect(find.ancestor(of: nav, matching: find.byType(AltKatmanKabi)), findsOneWidget);
      final liste = find.byType(SayfaListesi).first;
      final govde = find.descendant(of: liste, matching: find.byType(Scrollable)).first;
      expect(_kare(t, govde).bottom, greaterThanOrEqualTo(_kare(t, nav).bottom - 0.5), reason: 'kaydırılan alan gezinmenin arkasına uzanır');
      // Liste tembel çizilir: ilk çekişte sayfa boyu tahminidir. Gerçek sona varılana kadar kaydırılır ve sonda olunduğu ayrıca doğrulanır.
      final konum = t.state<ScrollableState>(govde).position;
      for (var i = 0; i < 6; i++) {
        await t.drag(liste, const Offset(0, -4000));
        await t.pumpAndSettle();
      }
      expect(konum.extentAfter, lessThan(0.5), reason: 'liste gerçekten sonda');
      final kartlar = find.descendant(of: liste, matching: find.byType(KartKutu)).evaluate().map((e) => t.getRect(find.byWidget(e.widget))).toList();
      expect(kartlar, isNotEmpty);
      final enAlt = kartlar.map((k) => k.bottom).reduce((x, y) => x > y ? x : y);
      expect(enAlt, lessThanOrEqualTo(_kare(t, nav).top + 0.5), reason: 'sona kaydırınca son kart gezinmenin altında kalıyor');
      await m.camDegistir('opak');
      await t.pumpAndSettle();
      final navOpak = find.byKey(const ValueKey('alt-gezinme-opak'));
      expect(navOpak, findsOneWidget);
      expect(find.byType(AltKatmanKabi), findsNothing, reason: 'Opak: eski Column düzeni');
      expect(_kare(t, find.byType(SayfaListesi).first).bottom, lessThanOrEqualTo(_kare(t, navOpak).top + 0.5));
    });

    testWidgets('Ayarlar\'ta Şeffaflık değişince sayfa kaydırması ve açık ekran korunur (yer değiştirme durumu sıfırlamaz)', (t) async {
      final m = await _ac(t, SahteSunucu(), BellekAyar({'acilis': 'kapali'}));
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      await t.scrollUntilVisible(find.byKey(const ValueKey('cam-berrak')), 300, scrollable: find.byType(Scrollable).first);
      final kaydirma = t.state<ScrollableState>(find.byType(Scrollable).first);
      final once = kaydirma.position.pixels;
      expect(once, greaterThan(100));
      await gorunurDokun(t, find.byKey(const ValueKey('cam-berrak')));
      expect(find.byType(AltKatmanKabi), findsOneWidget, reason: 'Berrak: gezinme içeriğin üstüne biner');
      final sonra = t.state<ScrollableState>(find.byType(Scrollable).first).position.pixels;
      expect(sonra, greaterThan(once * 0.8), reason: 'kaydırma korunur, başa dönmez ($once → $sonra)');
      expect(find.byKey(const ValueKey('cam-onizleme-nav-berrak')), findsOneWidget);
    });
  });
}
