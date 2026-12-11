// AKE Rotası · ikinci/üçüncü tur: şeffaflık ayarı, Ana sayfa odak durumları, kat izi düzeni, erişilebilirlik.
// SAHTE sunucu + widget render'ı: emülatör, simülatör ya da gerçek cihaz kanıtı DEĞİLDİR.
import 'dart:ui' show DisplayFeature, DisplayFeatureState, DisplayFeatureType;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/ortak.dart' show kTabletEsik;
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
      expect(find.textContaining('okunur, opak'), findsOneWidget);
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
      final s = SahteSunucu()..veriAlanlari = _alanlar(cozulen: 5);
      final m = await _ac(t, s, BellekAyar({'acilis': 'kapali'}), h: 1600);
      expect(find.byKey(const ValueKey('rota-odagi')), findsOneWidget);
      expect(find.text('SIRADAKİ'), findsOneWidget);
      expect(find.text('20 soru çöz'), findsOneWidget, reason: 'odak kartında bir kez; program listesinde yok');
      await t.tap(find.byKey(const ValueKey('rota-odagi-eylem')));
      await t.pumpAndSettle();
      expect(m.sekme, 1, reason: 'eylem Soru çöz sekmesini açar');
    });

    testWidgets('gün tamam: günlük hedef bitince haftalık mini deneme beklemeden "adımlar tamam" der; mini deneme ayrı satırda kalır', (t) async {
      final s = SahteSunucu()..veriAlanlari = _alanlar(cozulen: 20, gorevBitti: true);
      final m = await _ac(t, s, BellekAyar({'acilis': 'kapali'}), h: 1600);
      expect(find.text('Bugünkü adımlar tamam'), findsOneWidget, reason: 'haftalık madde günü tamamlanmamış göstermez');
      expect(find.textContaining('Haftalık mini deneme de hazır'), findsOneWidget);
      expect(find.text('1/1 tamam'), findsOneWidget, reason: 'sayaç yalnız günlük maddeleri sayar');
      expect(find.text('Mini deneme'), findsOneWidget, reason: 'haftalık madde listede ayrı satır olarak durur');
      await t.tap(find.byKey(const ValueKey('rota-odagi-eylem')));
      await t.pumpAndSettle();
      expect(m.sekme, 1);
    });

    testWidgets('gün tamam: bugün mini deneme de yapıldıysa satır "Tamam" görünür ve sayaç değişmez', (t) async {
      final s = SahteSunucu()..veriAlanlari = _alanlar(cozulen: 20, gorevBitti: true, denemeBugun: true);
      await _ac(t, s, BellekAyar({'acilis': 'kapali'}), h: 1600);
      expect(find.text('Bugünkü adımlar tamam'), findsOneWidget);
      expect(find.textContaining('Haftalık mini deneme de hazır'), findsNothing);
      expect(find.text('1/1 tamam'), findsOneWidget);
      expect(find.text('Mini deneme'), findsOneWidget);
      expect(find.text('Tamam'), findsWidgets);
    });

    testWidgets('hiç çalışma verisi yok (hesap okundu): "İLK ADIM", hata gibi görünmez', (t) async {
      final s = SahteSunucu()..veriAlanlari = _alanlar(cozulen: 0);
      final m = await _ac(t, s, BellekAyar({'acilis': 'kapali'}), h: 1600);
      expect(find.text('İLK ADIM'), findsOneWidget);
      expect(find.textContaining('Henüz çalışma verin yok'), findsOneWidget);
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
      expect(find.text('İLK ADIM'), findsNothing);
      expect(find.text('Hesap verin getirilemedi'), findsNothing, reason: 'eski metin ve ikinci hata kartı yok');
      // Yeniden dene: sunucu düzelince program gelir.
      s.veriHata = false;
      s.veriAlanlari = _alanlar(cozulen: 5);
      await gorunurDokun(t, find.byKey(const ValueKey('rota-odagi-eylem')));
      await t.pumpAndSettle();
      expect(find.text('Çalışma verin yüklenemedi'), findsNothing);
      expect(find.text('SIRADAKİ'), findsOneWidget);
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
        expect(t.getRect(find.text('Tekrar çözmeye değer')).left, greaterThanOrEqualTo(560), reason: 'sağ bölme izin sağında başlar');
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
      expect(find.bySemanticsLabel(RegExp(r'20 soru çöz')), findsWidgets);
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
}
