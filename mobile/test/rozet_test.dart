// Aşama 2 · Rozetler: liste siteyle aynı, kazanılanı yalnız sunucu söyler, ekran. SAHTE sunucu + widget testi; emülatör ya da gerçek cihaz kanıtı DEĞİLDİR.
// Kazanma kuralı ve veritabanı yazması tests/rozet.test.mjs'te gerçek sunucu koduyla sınanır.
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:ake_akademi/veri/rozet.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ekran, gorunurDokun;
import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

Finder _f(String k) => find.byKey(ValueKey(k));

Future<(UygulamaModeli, List<String>)> _ac(WidgetTester t, {Map<String, int>? yanit, double w = 390, double h = 5000, double olcek = 1}) async {
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  ekran(t, w, yukseklik: h);
  final s = SahteSunucu()
    ..veriAlanlari = {
      'stats': {'daily': {'2026-12-25': {'q': 120, 'c': 90}}, 'topic': {'mat|Sayılar': [90, 30, 0]}, 'badges': {'ilk': 5}},
      'profile': {'profile': {'name': 'Ali', 'alan': 'SAY', 'ok': true}},
    };
  final govde = <String>[];
  final istemci = MockClient((r) async {
    if (r.url.path != '/api/soru/rozet') return http.Response.fromStream(await s.istemci.send(http.Request(r.method, r.url)..headers.addAll(r.headers)..bodyBytes = r.bodyBytes));
    govde.add(r.body);
    return yanit == null ? http.Response('{"error":"gecici"}', 503) : http.Response(jsonEncode({'rozetler': yanit, 'yeni': []}), 200, headers: {'content-type': 'application/json; charset=utf-8'});
  });
  final api = AkeApi(taban: 'https://test.ake', istemci: istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}), saat: () => DateTime(2026, 12, 25, 14))..magaza = SahteMagaza();
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.pumpAndSettle();
  m.menuyeGit(MenuSayfasi.gelisim);
  await t.pumpAndSettle();
  return (m, govde);
}

void main() {
  setUpAll(fontlariYukle);

  test('liste siteyle aynı; özet: son kazanılan ve sıradaki ikisi', () {
    final l = ((jsonDecode(File('../tests/ortak/rozet.json').readAsStringSync()) as Map)['liste'] as List).cast<Map<String, dynamic>>();
    expect([for (final r in kRozetler) '${r.id}|${r.ad}|${r.simge}|${r.metin}'], [for (final r in l) '${r['id']}|${r['ad']}|${r['simge']}|${r['metin']}']);
    expect([for (final r in ozetRozetler({})) r.id], ['ilk', 'q100', 'q500']);
    expect([for (final r in ozetRozetler({'ilk', 'q100'})) r.id], ['q100', 'q500', 'q1000']);
    expect([for (final r in ozetRozetler({for (final r in kRozetler) r.id})) r.id], ['tr10']);
  });

  testWidgets('kazanılanı sunucu söyler; uygulama rozet adı göndermez', (t) async {
    final h = t.ensureSemantics();
    final (_, govde) = await _ac(t, yanit: {'ilk': 5, 'q100': 9});
    expect(t.widget<Text>(_f('rozet-sayi')).data, '2/17 rozet');
    expect(govde.every((g) => (jsonDecode(g) as Map).keys.join() == 'tz'), isTrue);
    expect(find.bySemanticsLabel('Yüzlük: 100 soru çöz. Kazanıldı'), findsOneWidget);
    await gorunurDokun(t, _f('rozet-hepsi'));
    expect(_f('rozet-tr10'), findsOneWidget);
    expect(find.text('Daha az göster'), findsOneWidget);
    h.dispose();
  });

  testWidgets('sunucu yanıt vermezse hesapta kayıtlı rozetler görünür, ekran bozulmaz', (t) async {
    await _ac(t);
    expect(t.widget<Text>(_f('rozet-sayi')).data, '1/17 rozet');
    expect(t.takeException(), isNull);
  });

  testWidgets('320–1180 dp, 2× yazı ve koyu temada bütün rozetler taşmaz', (t) async {
    addTearDown(t.platformDispatcher.clearPlatformBrightnessTestValue);
    for (final (w, h, o) in [(320.0, 5000.0, 1.0), (320.0, 9000.0, 2.0), (820.0, 5000.0, 2.0), (1180.0, 5000.0, 1.0)]) {
      for (final koyu in [false, true]) {
        t.platformDispatcher.platformBrightnessTestValue = koyu ? Brightness.dark : Brightness.light;
        await _ac(t, yanit: {'ilk': 5}, w: w, h: h, olcek: o);
        await gorunurDokun(t, _f('rozet-hepsi'));
        expect(t.takeException(), isNull, reason: '$w ×$o');
        await t.pumpWidget(const SizedBox());
      }
    }
  });
}
