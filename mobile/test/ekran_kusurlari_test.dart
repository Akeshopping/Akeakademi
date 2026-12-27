// Gerçek iPad Pro 11 (BrowserStack a6fc67f5) ve iPhone SE (Firebase) ekran görüntülerinde bulunan görünüm kusurları. Bu dosya widget render'dır; cihaz kanıtı DEĞİLDİR.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/ortak.dart' show tasinacakKartlar;
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ac, ekran;
import 'sahte_sunucu.dart';

DateTime _saat() => DateTime(2026, 12, 11, 10); // Cuma

String _gun(int geri) => DateTime(2026, 12, 11 - geri).toIso8601String().substring(0, 10);

/// Gelişim verisi. [cok]: 14 günlük kayıt, 12 konu, 5 deneme; değilse 3 gün, 2 konu, deneme yok.
Map<String, dynamic> _veri({required bool cok, int? konu}) => {
      'stats': {
        'daily': {for (var i = 0; i < (cok ? 14 : 3); i++) _gun(i): {'q': 20 + i, 'c': 12 + i ~/ 2, 'fm': 25}},
        'topic': {for (var i = 0; i < (konu ?? (cok ? 12 : 2)); i++) 'mat|Konu ${i + 1}': [6 + i, 4]},
      },
      if (cok)
        'exams': {
          'exams': [
            for (var i = 0; i < 5; i++) {'id': 'd$i', 'kind': 'exam', 'title': 'TYT denemesi ${i + 1}', 'date': DateTime(2026, 12, 11 - 6 * i, 12).millisecondsSinceEpoch, 'd': 50 + i, 'y': 20, 'b': 10, 'net': 45 + i},
          ],
        },
      'profile': {'_u': 1, 'profile': {'name': 'Deniz', 'alan': 'SAY', 'gunluk': 40, 'examDate': '2027-06-19'}},
    };

/// İki sütunun her birinde en alttaki kartın (ya da kart dışındaki düğmenin) alt kenarı ve bunların ortak üst kenarı.
({double ust, double sol, double sag}) _sutunlar(WidgetTester t) {
  final sayfa = find.byKey(const ValueKey('sayfa-iki-sutun'));
  expect(sayfa, findsOneWidget);
  final orta = t.getRect(sayfa).center.dx;
  var ust = double.infinity, sol = 0.0, sag = 0.0;
  for (final e in find.descendant(of: sayfa, matching: find.byWidgetPredicate((x) => x is KartKutu || x is AkeDugme)).evaluate()) {
    final k = e.renderObject! as RenderBox;
    final r = k.localToGlobal(Offset.zero) & k.size;
    if (r.left < orta && r.right > orta) continue; // tam genişlik
    if (r.top < ust) ust = r.top;
    if (r.center.dx < orta) {
      if (r.bottom > sol) sol = r.bottom;
    } else if (r.bottom > sag) {
      sag = r.bottom;
    }
  }
  return (ust: ust, sol: sol, sag: sag);
}

void main() {
  test('tasinacakKartlar: yalnız uzun sütundan, farkı gerçekten azaltan kartlar taşınır', () {
    expect(tasinacakKartlar([100, 100, 100, 100, 100, 200], solAdet: 2), {5}, reason: '200 / 500 yerine 400 / 300');
    expect(tasinacakKartlar([713, 980, 700, 292], solAdet: 1), {2}, reason: '713 / 1972 yerine 1413 / 1272');
    expect(tasinacakKartlar([500, 100, 100, 100], solAdet: 3), {1, 2});
    expect(tasinacakKartlar([300, 310], solAdet: 1), isEmpty);
    expect(tasinacakKartlar([300, 300, 20], solAdet: 1), isEmpty, reason: '20 dp için kart yer değiştirmez');
    expect(tasinacakKartlar([100, 900], solAdet: 1), isEmpty, reason: 'sütunun ilk kartı yerinde kalır');
    expect(tasinacakKartlar([50, 400, 400, 300, 60], solAdet: 4, sabit: 3), {3}, reason: 'kat izinde üst kartlar solda kalır');
    expect(tasinacakKartlar([80, 80], solAdet: 0), {1});
  });

  setUpAll(() async => fontlariYukle());

  group('İki sütunlu sayfada sütunlardan biri boş kalmaz', () {
    for (final (ad, w, h) in [('iPad Pro 11 yatay', 1210.0, 834.0), ('iPad mini yatay', 1133.0, 744.0), ('Android tablet yatay', 1280.0, 800.0)]) {
      for (final (sayfa, veriAdi, cok, kur) in <(MenuSayfasi, String, bool, void Function(SahteSunucu))>[
        (MenuSayfasi.ayarlar, 'ücretsiz', false, (s) {}),
        (MenuSayfasi.ayarlar, 'paketli', false, (s) => s.paketli = true),
        (MenuSayfasi.gelisim, 'az veri', false, (s) {}),
        (MenuSayfasi.gelisim, 'çok veri', true, (s) {}),
        (MenuSayfasi.gelisim, 'çok deneme az konu', true, (s) => s.veriAlanlari = _veri(cok: true, konu: 1)),
        (MenuSayfasi.gelisim, 'çok konu', true, (s) => s.veriAlanlari = _veri(cok: true, konu: 24)),
      ]) {
        testWidgets('$ad · ${sayfa.name} · $veriAdi', (t) async {
          final s = SahteSunucu()..veriAlanlari = _veri(cok: cok);
          kur(s);
          final m = await ac(t, s, genislik: w, yukseklik: h, saat: _saat);
          m.menuyeGit(sayfa);
          await t.pumpAndSettle();
          final k = _sutunlar(t);
          final sol = k.sol - k.ust, sag = k.sag - k.ust;
          final oran = sol < sag ? sol / sag : sag / sol;
          // ignore: avoid_print
          print('SUTUN $ad ${sayfa.name} $veriAdi sol ${sol.round()} sağ ${sag.round()} oran ${oran.toStringAsFixed(2)}');
          expect(oran, greaterThan(0.6), reason: 'kısa sütun uzun sütunun en az %60\'ı kadar olmalı (sol ${sol.round()}, sağ ${sag.round()})');
          expect(t.takeException(), isNull);
        });
      }
    }

    testWidgets('sütunların ilk kartları aynı hizada başlar; dokunduktan sonra kartlar sütun değiştirmez; klavye odağı kaybolmaz', (t) async {
      final s = SahteSunucu()..veriAlanlari = _veri(cok: false);
      final m = await ac(t, s, genislik: 1210, yukseklik: 834, saat: _saat);
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      final sayfa = find.byKey(const ValueKey('sayfa-iki-sutun')), orta = t.getRect(sayfa).center.dx;
      final kartlar = find.descendant(of: sayfa, matching: find.byType(KartKutu));
      List<Rect> yerler() => [for (final e in kartlar.evaluate()) (e.renderObject! as RenderBox).localToGlobal(Offset.zero) & (e.renderObject! as RenderBox).size];
      double enUst(bool sagda) => yerler().where((r) => (r.center.dx > orta) == sagda).map((r) => r.top).reduce((a, b) => a < b ? a : b);
      expect(enUst(false), closeTo(enUst(true), 0.5));
      final once = [for (final r in yerler()) r.left];
      await t.ensureVisible(find.byKey(const ValueKey('profil-ad')));
      await t.tap(find.byKey(const ValueKey('profil-ad')));
      await t.enterText(find.byKey(const ValueKey('profil-ad')), 'Deniz Yeni');
      await t.pumpAndSettle();
      expect([for (final r in yerler()) r.left], once, reason: 'kartlar parmağın altında yer değiştirmez');
      expect(find.text('Deniz Yeni'), findsOneWidget);
      expect(t.testTextInput.hasAnyClients, isTrue, reason: 'klavye açık kalır');
    });
  });

  testWidgets('Ana sayfa: mobilde bulunan Tekrar kartları "henüz yok" listesinde görünmez; gerçekten olmayanlar durur', (t) async {
    await ac(t, SahteSunucu());
    final liste = find.text('Sitede var, mobilde henüz yok');
    await t.scrollUntilVisible(liste, 300, scrollable: find.byType(Scrollable).hitTestable().first, maxScrolls: 60);
    final kart = find.ancestor(of: liste, matching: find.byType(KartKutu)).first;
    expect(find.descendant(of: kart, matching: find.textContaining('kart', findRichText: true)), findsNothing);
    expect(find.descendant(of: kart, matching: find.text('Canlı deneme')), findsOneWidget);
    expect(find.descendant(of: kart, matching: find.text('Arkadaş ligi ve Sınıfım')), findsOneWidget);
  });

  group('Cevap gönderilemeyince hata metni "Cevapla" panelinin üstünde tam görünür', () {
    for (final (ad, w, h, alt, olcek) in [('iPhone SE', 375.0, 667.0, 0.0, 1.0), ('iPhone SE büyük yazı', 375.0, 667.0, 0.0, 1.5), ('iPhone 16 Pro', 402.0, 874.0, 34.0, 1.0), ('dar Android', 320.0, 640.0, 24.0, 1.0), ('iPad yatay', 1210.0, 834.0, 20.0, 1.0)]) {
      for (final cam in ['opak', 'berrak']) {
        testWidgets('$ad · $cam', (t) async {
          t.platformDispatcher.textScaleFactorTestValue = olcek;
          addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
          ekran(t, w, yukseklik: h);
          t.view.padding = t.view.viewPadding = FakeViewPadding(top: 20, bottom: alt);
          addTearDown(t.view.resetPadding);
          addTearDown(t.view.resetViewPadding);
          final s = SahteSunucu();
          final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
          final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali', 'cam': cam}));
          await m.baslat();
          await t.pumpWidget(MaterialApp(theme: akeTema(koyu: false), home: SoruEkrani(model: m, ders: 'mat', konu: 'Sayılar')));
          await t.pumpAndSettle();
          await t.ensureVisible(find.text('e'));
          await t.pumpAndSettle();
          await t.tap(find.text('c'));
          await t.pump();
          s.agYok = true;
          await t.tap(find.text('Cevapla'));
          for (var i = 0; i < 100; i++) {
            await t.pump(const Duration(milliseconds: 200)); // yeniden denemeler sahte saatle geçer
          }
          await t.pumpAndSettle();
          final hata = find.textContaining('kaydedil', skipOffstage: false);
          expect(hata, findsOneWidget);
          final r = t.getRect(hata);
          final panel = find.byWidgetPredicate((x) => x.key == const ValueKey('soru-alt-eylem') || x.key == const ValueKey('soru-alt-eylem-berrak'));
          final ust = t.getRect(panel).top;
          expect(r.bottom, lessThanOrEqualTo(ust + 0.5), reason: 'hata metni panelin altında (metin alt ${r.bottom.round()}, panel üst ${ust.round()})');
          expect(r.top, greaterThanOrEqualTo(0));
          expect(t.takeException(), isNull);
          await t.pumpWidget(const SizedBox());
        });
      }
    }
  });
}
