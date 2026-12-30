// "Sıradaki adım" sırası: aynı örnek öğrencinin gününde web ile aynı satırlar, aynı sıra, aynı işaret (tasarim-2.2/onizleme/sira-akisi.json).
// Web tarafı: sira-web.mjs. Gerçek cihazda aynı liste: cihaz listesi E7.
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'destek/sira_oku.dart';
import 'gorsel/font_yukle.dart';
import 'gorsel/ornek_ogrenci.dart';
import 'gorsel/ornek_ogrenci_veri.dart';
import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

void main() {
  setUpAll(fontlariYukle);

  test('cihazdaki kopya web listesiyle aynıdır', () {
    expect(jsonDecode(siraAkisiJson), jsonDecode(File('../tasarim-2.2/onizleme/sira-akisi.json').readAsStringSync()), reason: 'node tasarim-2.2/onizleme/ornek-json.mjs çalıştır');
  });

  for (final a in (siraAkisi()['adimlar'] as List).cast<Map<String, dynamic>>()) {
    testWidgets('sıra: ${a['ad']}', (t) async {
      t.view.physicalSize = const Size(390, 3000);
      t.view.devicePixelRatio = 1;
      addTearDown(t.view.reset);
      final api = AkeApi(taban: 'https://test.ake', istemci: siraSunucusu(a).istemci, depo: BellekDeposu(SahteSunucu.anahtar));
      final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}))..magaza = SahteMagaza();
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.pumpAndSettle();
      expect(siraFarki(t, a), isNull);
      await t.pumpWidget(const SizedBox());
    });
  }

  testWidgets('havuz okunamazsa konu yine sırada olur (çevrimdışı öğrenci yönsüz kalmaz)', (t) async {
    t.view.physicalSize = const Size(390, 3000);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final a = (siraAkisi()['adimlar'] as List)[1] as Map<String, dynamic>, s = siraSunucusu(a)..ozetOzel = {'toplam': 0, 'dersler': <String, dynamic>{}};
    final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
    final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}))..magaza = SahteMagaza();
    await m.baslat();
    await t.pumpWidget(AkeUygulamasi(model: m));
    await t.pumpAndSettle();
    expect(siraKarti(t), 'Sırada Fizik, Hareket');
    await t.pumpWidget(const SizedBox());
  });
}
