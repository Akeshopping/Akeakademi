// Günün konu önerisi: boş hesap, az veri, bir zayıf konu, sorusu olmayan konu… Aynı hesap ve aynı soru havuzunda site ne öneriyorsa uygulama da onu önerir.
// Beklenen liste SİTEDEN okunmuştur: tasarim-2.2/onizleme/oneri-akisi.json (oneri-web.mjs --yaz). Gerçek cihazda aynı liste: cihaz listesi E9.
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/gunun_konulari.dart';
import 'package:ake_akademi/veri/hesap_verisi.dart';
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

Future<UygulamaModeli> _ac(WidgetTester t, SahteSunucu s, BellekAyar ayar) async {
  t.view.physicalSize = const Size(390, 3000);
  t.view.devicePixelRatio = 1;
  addTearDown(t.view.reset);
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: ayar)..magaza = SahteMagaza();
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.pumpAndSettle();
  return m;
}

void main() {
  setUpAll(fontlariYukle);
  final l = oneriAkisi(), hesaplar = (l['hesaplar'] as List).cast<Map<String, dynamic>>();
  final havuz = {for (final e in (l['havuz'] as Map).entries) '${e.key}': {for (final k in e.value as List) '$k': 1}};

  test('cihazdaki kopya web listesiyle aynıdır', () {
    expect(jsonDecode(oneriAkisiJson), jsonDecode(File('../tasarim-2.2/onizleme/oneri-akisi.json').readAsStringSync()), reason: 'node tasarim-2.2/onizleme/ornek-json.mjs çalıştır');
  });

  for (final h in hesaplar) {
    test('ayın 31 günü siteyle aynı iki konu: ${h['ad']}', () {
      final v = HesapVerisi.alanlardan({
        'profile': {'profile': {'alan': h['alan'], 'ok': true}},
        'stats': {'topic': {if (h['hepsi'] != null) for (final e in havuz.entries) for (final k in e.value.keys) '${e.key}|$k': h['hepsi'], ...(h['konular'] as Map).cast<String, dynamic>()}},
      });
      for (var g = 1; g <= 31; g++) {
        expect([for (final (s, t) in gununKonulariSec(v, DateTime(2027, 1, g), havuz)) '$s|$t'], (h['gunler'] as Map)['$g'], reason: 'ayın $g. günü');
      }
    });

    testWidgets('gün içinde ana sayfa: ${h['ad']}', (t) async {
      final ayar = BellekAyar({'acilis': 'kapali'}); // aynı cihaz: konular gün boyu saklanır
      for (final a in (h['adimlar'] as List).cast<Map<String, dynamic>>()) {
        final m = await _ac(t, oneriSunucusu(h, a), ayar);
        expect(siraFarki(t, oneriBeklenen(h, a)), isNull, reason: 'biten: ${a['biten']}');
        expect(m.gunlukHedef(m.sonVeri!), h['hedef'], reason: 'ücretsiz hesapta günlük hedef 20 soruyu geçmez');
        await t.pumpWidget(const SizedBox());
      }
    });
  }

  testWidgets('yeni öğrenci: "İlk soruyu çöz" önerilen konunun sorularını açar', (t) async {
    final h = hesaplar.first, a = (h['adimlar'] as List).first as Map<String, dynamic>, s = oneriSunucusu(h, a), konu = ((h['gunler'] as Map)['${DateTime.now().day}'] as List).first as String;
    await _ac(t, s, BellekAyar({'acilis': 'kapali'}));
    expect(find.text('İlk soruyu çöz'), findsOneWidget);
    await t.tap(find.byKey(const ValueKey('rota-odagi-eylem')));
    await t.pumpAndSettle();
    final e = t.widget<SoruEkrani>(find.byType(SoruEkrani));
    expect('${e.ders}|${e.konu}', konu);
    expect(e.adet, h['paket'] == true ? 10 : 5, reason: 'ücretsiz günde konu payı 5 soru');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('soru havuzu okunamazsa ana sayfa açılır; seçim saklanmaz, havuz gelince öneri de gelir', (t) async {
    final ayar = BellekAyar({'acilis': 'kapali'}), h = hesaplar.first, a = (h['adimlar'] as List).first as Map<String, dynamic>;
    final s = oneriSunucusu(h, a)..ozetOzel = {'toplam': 0, 'dersler': <String, dynamic>{}};
    await _ac(t, s, ayar);
    expect(siraKarti(t), 'Bir konu seçip başla');
    expect(await ayar.oku('gun_konulari'), isNull);
    await t.pumpWidget(const SizedBox());
    await _ac(t, oneriSunucusu(h, a), ayar);
    expect(siraFarki(t, oneriBeklenen(h, a)), isNull);
    expect(await ayar.oku('gun_konulari'), isNotNull);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('aynı cihazda başka hesap ya da dünün seçimi kullanılmaz; bozuk kayıt sayılmaz', (t) async {
    final h = hesaplar[2], a = (h['adimlar'] as List).first as Map<String, dynamic>, bugun = HesapVerisi.gunAnahtari(DateTime.now());
    for (final eski in [
      jsonEncode({'h': 'baska-hesap', 'd': bugun, 'w': [['mat', 'Limit'], ['fizik', 'Basınç']]}),
      jsonEncode({'h': '', 'd': '2020-01-01', 'w': [['mat', 'Limit'], ['fizik', 'Basınç']]}),
      '{bozuk',
    ]) {
      await _ac(t, oneriSunucusu(h, a), BellekAyar({'acilis': 'kapali', 'gun_konulari': eski}));
      expect(siraFarki(t, oneriBeklenen(h, a)), isNull, reason: eski);
      await t.pumpWidget(const SizedBox());
    }
  });
}
