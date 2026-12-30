// YATAY TUTUŞ: sistem gezinme çubuğu (Android, sağda/solda 48 dp) ve çentik (iPhone, iki yanda 59 dp) hiçbir yazı, simge ya da düğmeyi örtmez.
// Gerçek Galaxy S25'te (matris matrix-3eeox5oedkg68, C2-yatay.png) soru ekranının "1/2" sayacı gezinme çubuğunun altında kalmıştı. Bu dosya widget render'dır; cihaz kanıtı DEĞİLDİR.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac, bekle, sekme;
import 'sahte_sunucu.dart';

const _pencereler = [
  (ad: 'Galaxy S25, çubuk sağda', en: 780.0, boy: 360.0, sol: 0.0, sag: 48.0),
  (ad: 'Galaxy S25, çubuk solda', en: 780.0, boy: 360.0, sol: 48.0, sag: 0.0),
  (ad: 'iPhone 16 Pro, çentik', en: 874.0, boy: 402.0, sol: 59.0, sag: 59.0),
];

/// Görünen her yazı, simge ve dokunma alanı güvenli bölgede mi? Yatay kayan şeritlerin (ör. ders sekmeleri) içi sayılmaz: kaydırınca görünür, kendi görünüm alanı güvenli bölgededir.
void _denetle(WidgetTester t, ({String ad, double en, double boy, double sol, double sag}) p, String yer) {
  final kotu = <String>[];
  for (final f in [find.byType(Text), find.byType(Icon), find.byType(AkeDokun)]) {
    for (final e in f.evaluate()) {
      final r = e.renderObject;
      if (r is! RenderBox || !r.hasSize || r.size.isEmpty) continue;
      final k = r.localToGlobal(Offset.zero) & r.size;
      if (k.bottom <= 0 || k.top >= p.boy || k.right <= 0 || k.left >= p.en) continue;
      var serit = false;
      e.visitAncestorElements((a) => !(serit = a.widget is Scrollable && axisDirectionToAxis((a.widget as Scrollable).axisDirection) == Axis.horizontal));
      if (serit) continue;
      if (k.left < p.sol - .5 || k.right > p.en - p.sag + .5) kotu.add('${e.widget is Text ? '"${(e.widget as Text).data}"' : e.widget.runtimeType} ${k.left.toStringAsFixed(0)}–${k.right.toStringAsFixed(0)}');
    }
  }
  expect(kotu, isEmpty, reason: '$yer · ${p.ad}: güvenli alan ${p.sol}–${p.en - p.sag} dışına taşanlar');
  expect(t.takeException(), isNull, reason: '$yer · ${p.ad}');
}

void main() {
  for (final p in _pencereler) {
    Future<(UygulamaModeli, SahteSunucu)> hazirla(WidgetTester t) async {
      final pay = FakeViewPadding(left: p.sol, right: p.sag, top: 24, bottom: p.sol == p.sag ? 21 : 0);
      t.view.padding = pay;
      t.view.viewPadding = pay;
      addTearDown(t.view.resetPadding);
      addTearDown(t.view.resetViewPadding);
      final s = SahteSunucu()..paketli = true;
      return (await ac(t, s, genislik: p.en, yukseklik: p.boy), s);
    }

    testWidgets('sekmeler ve menü sayfaları · ${p.ad}', (t) async {
      final (m, _) = await hazirla(t);
      for (var i = 0; i < 5; i++) {
        m.sekmeGit(i);
        await bekle(t);
        _denetle(t, p, 'sekme $i');
      }
      for (final x in MenuSayfasi.values) {
        m.menuyeGit(x);
        await bekle(t);
        _denetle(t, p, 'menü ${x.name}');
      }
    });

    testWidgets('soru, çözüm ve sonuç · ${p.ad}', (t) async {
      final (m, _) = await hazirla(t);
      Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 1)));
      await bekle(t);
      _denetle(t, p, 'soru');
      final sik = find.text('b');
      await t.ensureVisible(sik);
      await bekle(t, 2);
      await t.tap(sik);
      await bekle(t, 2);
      await t.tap(find.text('Cevapla'));
      await bekle(t);
      _denetle(t, p, 'çözüm');
      for (final d in ['Sonraki soru', 'Bitir']) {
        if (find.text(d).evaluate().isEmpty) continue;
        await t.tap(find.text(d));
        await bekle(t);
        _denetle(t, p, 'çözümden sonra ($d)');
      }
    });

    testWidgets('deneme · ${p.ad}', (t) async {
      final (m, _) = await hazirla(t);
      Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => DenemeEkrani(model: m, plan: const DenemePlani(adet: 2, sureDk: 20))));
      await bekle(t);
      expect(find.byKey(const ValueKey('deneme-sure')), findsOneWidget);
      _denetle(t, p, 'deneme');
      await t.pumpWidget(const SizedBox());
    });
  }

  testWidgets('dikey tutuşta üst çubuk eskisiyle aynı yerde (geri 4 dp, sağ 8 dp)', (t) async {
    final m = await ac(t, SahteSunucu(), genislik: 390, yukseklik: 844);
    await sekme(t, 0);
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 2)));
    await bekle(t);
    expect(t.getRect(find.ancestor(of: find.byIcon(Icons.arrow_back_rounded), matching: find.byType(AkeDokun)).first).left, 4);
  });
}
