// Ana öğrenci akışı, web ve uygulama: aynı örnek öğrenciyle aynı bilgiler görünür. Liste ortaktır (tasarim-2.2/onizleme/ortak-akis.json);
// web tarafını akis-web.mjs denetler. Widget testi; cihaz kanıtı değildir.
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'gorsel/ornek_ogrenci.dart';
import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

String _sade(String m) => m.replaceAll(RegExp(r'\s*\n+\s*'), ' | ').replaceAll(' · ', ', ').replaceAll(RegExp('[−–]'), '-').replaceAll(RegExp(r'[ \t\u00A0]+'), ' ');

/// Ekrandaki yazılar, çizim sırasıyla; satır içi simgelerin yer tutucusu atılır.
String _ekran(WidgetTester t) => _sade(t
    .widgetList<RichText>(find.byType(RichText).hitTestable(at: Alignment.topLeft))
    .where((r) => !(r.text.style?.fontFamily ?? '').contains('MaterialIcons'))
    .map((r) => r.text.toPlainText(includePlaceholders: false).trim())
    .where((m) => m.isNotEmpty)
    .join('\n'));

void main() {
  setUpAll(fontlariYukle);

  testWidgets('ana sayfa, plan, yanlış defteri, gelişim, soru çöz, deneme, ayarlar, soru ve çözüm: ortak liste', (t) async {
    final liste = jsonDecode(File('../tasarim-2.2/onizleme/ortak-akis.json').readAsStringSync()) as Map<String, dynamic>;
    t.view.physicalSize = const Size(390, 7000);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final s = ornekSunucu();
    final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
    final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}))..magaza = SahteMagaza();
    await m.baslat();
    await t.pumpWidget(AkeUygulamasi(model: m));
    await t.pumpAndSettle();
    final eksik = <String>[];
    void bak(String ekran) {
      final metin = _ekran(t);
      final yok = [for (final b in (liste[ekran] as List).cast<String>()) if (!metin.contains(_sade(b))) b];
      if (yok.isNotEmpty) eksik.add('$ekran: $yok\n   ekranda: ${metin.length > 900 ? metin.substring(0, 900) : metin}');
    }

    bak('bugun');
    for (final (ad, sayfa) in const [('plan', MenuSayfasi.plan), ('yanlislar', MenuSayfasi.yanlis), ('gelisim', MenuSayfasi.gelisim), ('ayarlar', MenuSayfasi.ayarlar)]) {
      m.menuyeGit(sayfa);
      await t.pumpAndSettle();
      bak(ad);
    }
    for (final (ad, i) in const [('studyo', 1), ('deneme', 2)]) {
      m.sekmeGit(i);
      await t.pumpAndSettle();
      bak(ad);
    }
    s.sorular.removeRange(1, s.sorular.length);
    t.state<NavigatorState>(find.byType(Navigator).first).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, ders: 'mat', adet: 1)));
    await t.pumpAndSettle();
    bak('soru');
    await t.tap(find.text('3'));
    await t.pumpAndSettle();
    await t.tap(find.text('Cevapla'));
    await t.pumpAndSettle();
    bak('cozum');
    expect(eksik, isEmpty, reason: eksik.join('\n'));
    await t.pumpWidget(const SizedBox());
  });
}
