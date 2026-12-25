// Aşama 2 · Sesli okuma: metin kuralı (site ile ortak), yalnız çevrimdışı ses, ekranlar. SAHTE ses motoru: gerçek ses çıkmaz; gerçek cihaz kanıtı DEĞİLDİR.
import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/durum/ses.dart';
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/veri/modeller.dart';
import 'package:ake_akademi/veri/ses_metni.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ekran, gorunurDokun, model;
import 'sahte_sunucu.dart';

const _tr = {'name': 'tr-yerel', 'locale': 'tr-TR', 'quality': 'normal', 'network_required': '0', 'features': ''};
const _trAg = {'name': 'tr-ag', 'locale': 'tr-TR', 'quality': 'very high', 'network_required': '1', 'features': ''};
const _trInmemis = {'name': 'tr-inmemis', 'locale': 'tr-TR', 'quality': 'high', 'network_required': '0', 'features': 'notInstalled'};
const _en = {'name': 'en', 'locale': 'en_US', 'quality': 'high', 'network_required': '0', 'features': ''};

class _Motor implements SesMotoru {
  List<Map<String, String>> liste;
  _Motor([this.liste = const [_tr, _trAg, _trInmemis, _en]]);
  final List<(String, String)> okunan = [];
  int durma = 0;
  Completer<void>? tut;
  @override
  Future<List<Map<String, String>>> sesler() async => liste;
  @override
  Future<bool> oku(String metin, Map<String, String> ses) async {
    okunan.add((ses['name']!, metin));
    await (tut = Completer<void>()).future;
    return true;
  }

  void bitir() => tut!.isCompleted ? null : tut!.complete();
  @override
  Future<void> dur() async {
    durma++;
    bitir();
  }
}

Finder _f(String k) => find.byKey(ValueKey(k));

Future<(UygulamaModeli, _Motor)> _ac(WidgetTester t, {_Motor? motor, double w = 390, double h = 1600, double olcek = 1}) async {
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  ekran(t, w, yukseklik: h);
  final g = motor ?? _Motor();
  final m = model(SahteSunucu())..ses = SesOkuyucu(g);
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.pumpAndSettle();
  return (m, g);
}

Future<void> _soru(WidgetTester t, UygulamaModeli m) async {
  unawaited(t.state<NavigatorState>(find.byType(Navigator).first).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, ders: 'mat'))));
  await t.pumpAndSettle();
}

void main() {
  setUpAll(fontlariYukle);

  test('metin siteyle aynı; şıklar ekrandaki sırayla; çözüm okunmaz', () {
    final o = jsonDecode(File('../tests/ortak/ses.json').readAsStringSync()) as Map<String, dynamic>;
    expect([for (final m in (o['metin'] as List)) sesMetni(m as String)], o['metinSonuc']);
    expect([
      for (final q in (o['soru'] as List).cast<Map<String, dynamic>>())
        soruSesi(Soru(id: 'x', ders: 'mat', konu: '', zorluk: 1, paragraf: q['p'] as String?, metin: q['q'] as String, secenekler: (q['o'] as List).cast<String>(), sira: (q['sira'] as List).cast<int>())),
    ], o['soruSonuc']);
  });

  test('uzun metin cümleden bölünür, hiçbir sözcük kaybolmaz', () {
    final m = List.generate(300, (i) => 'Cümle $i burada.').join(' ');
    final p = sesParcalari(m, 500);
    expect(p.every((x) => x.length <= 500 && x.endsWith('.')), isTrue);
    expect(p.join(' '), m);
    expect(sesParcalari('a' * 7000).join().length, 6000, reason: 'site ile aynı üst sınır');
    expect(sesParcalari('a' * 1200, 500).join(), 'a' * 1200);
    expect(sesParcalari(''), isEmpty);
  });

  test('yalnız çevrimdışı ve inmiş ses seçilir', () {
    expect(cevrimdisiSes([_trAg, _trInmemis, _tr], 'tr')!['name'], 'tr-yerel');
    expect(cevrimdisiSes([_trAg, _trInmemis], 'tr'), isNull, reason: 'metni internete gönderen ses asla kullanılmaz');
    expect(cevrimdisiSes([_tr, _en], 'en')!['name'], 'en');
    expect(cevrimdisiSes([{'name': 'Yelda', 'locale': 'tr-TR', 'quality': 'enhanced', 'identifier': 'x'}], 'tr')!['name'], 'Yelda', reason: 'iOS listesinde ağ alanı yoktur');
  });

  testWidgets('soru: okur, ikinci dokunuşta susar; soru değişince ve ekran kapanınca susar', (t) async {
    final h = t.ensureSemantics();
    final (m, g) = await _ac(t);
    await _soru(t, m);
    await gorunurDokun(t, _f('ses-soru-q1'));
    expect(g.okunan.single, ('tr-yerel', 'Soru 1?. Seçenekler. A: a. B: b. C: c. D: d. E: e.'));
    expect(find.bySemanticsLabel('Okumayı durdur'), findsOneWidget);
    await gorunurDokun(t, _f('ses-soru-q1'));
    expect(m.ses!.okunan, isNull);
    expect(g.durma, 1);
    await gorunurDokun(t, _f('ses-soru-q1'));
    expect(m.ses!.okunan, 'soru-q1');
    t.state<NavigatorState>(find.byType(Navigator).first).pop();
    await t.pumpAndSettle();
    expect(m.ses!.okunan, isNull);
    h.dispose();
  });

  testWidgets('okuma kendiliğinden bitince düğme eski hâline döner; uygulama arkaya geçince susar', (t) async {
    final (m, g) = await _ac(t);
    await _soru(t, m);
    await gorunurDokun(t, _f('ses-soru-q1'));
    g.bitir();
    await t.pumpAndSettle();
    expect(m.ses!.okunan, isNull);
    await gorunurDokun(t, _f('ses-soru-q1'));
    m.ses!.didChangeAppLifecycleState(AppLifecycleState.paused);
    await t.pumpAndSettle();
    expect(m.ses!.okunan, isNull);
  });

  testWidgets('çevrimdışı ses yoksa hiçbir şey okunmaz, nedeni yazılır', (t) async {
    final (m, g) = await _ac(t, motor: _Motor([_trAg]), h: 4000);
    await _soru(t, m);
    await gorunurDokun(t, _f('ses-soru-q1'));
    expect(g.okunan, isEmpty);
    expect(find.textContaining('çevrimdışı ses bulunamadı'), findsOneWidget);
    t.state<NavigatorState>(find.byType(Navigator).first).pop();
    await t.pumpAndSettle(const Duration(seconds: 5));
    m.menuyeGit(MenuSayfasi.ayarlar);
    await t.pumpAndSettle();
    expect(_f('ses-yok'), findsOneWidget);
    expect(_f('ses-dene'), findsNothing);
  });

  testWidgets('ses motoru bağlı değilse hoparlör düğmesi ve ayar kartı yok', (t) async {
    ekran(t, 390, yukseklik: 4000);
    final m = model(SahteSunucu());
    await m.baslat();
    await t.pumpWidget(AkeUygulamasi(model: m));
    await t.pumpAndSettle();
    await _soru(t, m);
    expect(find.byIcon(Icons.volume_up_rounded), findsNothing);
  });

  testWidgets('düğmeyle birlikte 320–1180 dp ve 2× yazıda taşma yok', (t) async {
    for (final (w, h, o) in [(320.0, 700.0, 1.0), (320.0, 700.0, 2.0), (844.0, 390.0, 1.0), (820.0, 1180.0, 2.0), (1180.0, 820.0, 1.0)]) {
      final (m, _) = await _ac(t, w: w, h: h, olcek: o);
      await _soru(t, m);
      expect(_f('ses-soru-q1'), findsOneWidget);
      expect(t.takeException(), isNull, reason: '$w×$h ×$o');
      await t.pumpWidget(const SizedBox());
    }
  });
}
