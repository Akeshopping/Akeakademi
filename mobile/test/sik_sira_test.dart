// Şık karıştırma: sunucu ve siteyle aynı örnek tablo; ekrandaki harf, seçim, doğru cevap ve gönderilen numara aynı şıkkı gösterir.
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/modeller.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:ake_akademi/veri/sik_sira.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_sunucu.dart';

const _dogru = {'k-0': 0, 'k-1': 1, 'harfli': 2, 'k-2': 3, 'k-3': 4};

void main() {
  test('sıra: ortak örnek tablo (tests/ortak/sik-sira-ornekler.json)', () {
    final l = jsonDecode(File('../tests/ortak/sik-sira-ornekler.json').readAsStringSync()) as List;
    expect(l.length, greaterThan(8));
    for (final e in l) {
      expect(sikSirasi(true, e['tohum'] as String).join(), e['sira'], reason: '${e['tohum']}');
    }
    expect(sikSirasi(false, 'x'), kOzgunSira);
  });

  test('model: ks işareti olmayan soru özgün sırada; harf ekrandaki yere göre', () {
    Map<String, dynamic> j(bool ks) => {'id': 'q1', 's': 'mat', 't': 'T', 'd': 1, 'q': 'S?', 'o': ['a', 'b', 'c', 'd', 'e'], if (ks) 'ks': 1};
    final eski = Soru.fromJson(j(false)).oturumda('m-abc'), yeni = Soru.fromJson(j(true)).oturumda('m-abc');
    expect(eski.sira, kOzgunSira);
    expect(yeni.sira.join(), '32014'); // örnek tablodaki "m-abc|q1"
    expect([for (var i = 0; i < 5; i++) yeni.harf(yeni.sira[i])].join(), 'ABCDE');
    expect(yeni.harf(2), 'B');
  });

  Future<(SahteSunucu, UygulamaModeli, AkeApi)> kur(WidgetTester t) async {
    t.view.physicalSize = const Size(390, 2400);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final s = SahteSunucu()..paketli = true;
    s.sorular.clear();
    s.dogruSecenek.clear();
    for (final e in _dogru.entries) {
      s.sorular.add({'id': e.key, 's': 'mat', 't': 'Sayılar', 'd': 1, 'q': 'Soru metni ${e.key}', 'o': [for (var k = 0; k < 5; k++) 'secenek ${e.key} s$k'], if (e.key != 'harfli') 'ks': 1});
      s.dogruSecenek[e.key] = e.value;
      s.aciklamalar[e.key] = 'COZUM ${e.key}';
    }
    final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
    final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
    await m.baslat();
    return (s, m, api);
  }

  Future<void> goster(WidgetTester t, Widget w) async {
    await t.pumpWidget(MaterialApp(key: UniqueKey(), theme: akeTema(koyu: false), home: w));
    for (var i = 0; i < 8; i++) {
      await t.pump(const Duration(milliseconds: 200));
    }
  }

  /// Şıkların ekranda yukarıdan aşağı sırası (özgün numaralar).
  List<int> ekranSirasi(WidgetTester t, String id) => List.generate(5, (k) => k)..sort((a, b) => t.getTopLeft(find.text('secenek $id s$a')).dy.compareTo(t.getTopLeft(find.text('secenek $id s$b')).dy));

  testWidgets('alıştırma: karışık sırada seçilen şık özgün numarayla gider; doğru cevap ve senin cevabın ekrandaki harfle yazılır; işaretsiz soru karışmaz', (t) async {
    final (s, m, _) = await kur(t);
    await goster(t, SoruEkrani(model: m, adet: 5));
    final oturum = s.oturumSahibi.keys.single, idler = _dogru.keys.toList();
    var karisan = 0;
    for (var i = 0; i < idler.length; i++) {
      final id = idler[i], a = _dogru[id]!, secim = i.isEven ? a : (a + 2) % 5;
      final sira = id == 'harfli' ? kOzgunSira : sikSirasi(true, '$oturum|$id');
      if (sira.join() != '01234') karisan++;
      expect(ekranSirasi(t, id), sira, reason: id);
      await t.tap(find.text('secenek $id s$secim'));
      await t.pumpAndSettle();
      expect(t.widget<Text>(find.byKey(const ValueKey('soru-ipucu'))).data, 'Seçimin: ${'ABCDE'[sira.indexOf(secim)]}');
      await t.tap(find.text('Cevapla'));
      await t.pumpAndSettle();
      expect(s.cevaplar.values.single.last, (id, secim));
      expect(ekranSirasi(t, id), sira);
      expect(t.widget<Text>(find.byKey(const ValueKey('geri-dogru'))).data, 'Doğru cevap: ${'ABCDE'[sira.indexOf(a)]}) secenek $id s$a');
      if (secim != a) expect(t.widget<Text>(find.byKey(const ValueKey('geri-senin'))).data, 'Senin cevabın: ${'ABCDE'[sira.indexOf(secim)]}) secenek $id s$secim');
      if (i < idler.length - 1) {
        await t.tap(find.text('Sonraki soru'));
        await t.pumpAndSettle();
      }
    }
    expect(karisan, greaterThan(1));
    expect(t.takeException(), isNull);
  });

  testWidgets('yarım kalan oturum aynı sırada açılır; deneme sonucunda harf ve şık metni aynı', (t) async {
    final (_, m, api) = await kur(t);
    final o = await api.oturumOlustur(istek: 'e1', adet: 5);
    await api.cevapVer(oturum: o.oturum, soru: 'k-0', secim: 1);
    for (var tur = 0; tur < 2; tur++) {
      await goster(t, SoruEkrani(model: m, devam: o.oturum));
      expect(ekranSirasi(t, 'k-1'), sikSirasi(true, '${o.oturum}|k-1'), reason: 'tur $tur');
    }
    final d = await api.oturumOlustur(istek: 'e2', adet: 5, sinav: true);
    for (final id in _dogru.keys) {
      await api.sinavCevabi(oturum: d.oturum, soru: id, secim: 1);
    }
    final r = await api.bitir(d.oturum);
    await goster(t, DenemeSonucEkrani(model: m, sonuc: r, sorular: d.sorular, sureDoldu: false, harcananSn: 60, plan: DenemePlani(adet: 5, sureDk: 0)));
    for (final q in d.sorular) {
      final f = find.text('Soru metni ${q.id}');
      await t.scrollUntilVisible(f, 200, scrollable: find.byType(Scrollable).first);
      final kart = find.ancestor(of: f, matching: find.byType(Column)).first, a = _dogru[q.id]!;
      Finder ic(String m) => find.descendant(of: kart, matching: find.text(m));
      expect(ic('Doğru cevap: ${'ABCDE'[q.sira.indexOf(a)]}  secenek ${q.id} s$a'), findsOneWidget, reason: q.id);
      expect(ic('Senin cevabın: ${'ABCDE'[q.sira.indexOf(1)]}'), findsOneWidget, reason: q.id);
    }
  });
}
