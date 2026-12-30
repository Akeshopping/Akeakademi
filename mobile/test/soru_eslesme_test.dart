// Ekrandaki soru, şık sırası, doğru cevap, çözüm ve sonuç kaydı AYNI soruya mı ait? SAHTE sunucu + widget render'ı; cihaz kanıtı DEĞİLDİR.
// Her sorunun şıkları ve çözümü kendi kimliğini taşır: karışma olursa metin başka kimlik gösterir. Sunucu tarafı: tests/soru-eslesme.test.mjs.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/modeller.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_sunucu.dart';

const _harf = ['A', 'B', 'C', 'D', 'E'];
const _dogru = {'trk-0': 0, 'mat-0': 1, 'trk-1': 2, 'mat-1': 3, 'trk-2': 4};

SahteSunucu _sunucu() {
  final s = SahteSunucu()..paketli = true;
  s.sorular.clear();
  s.dogruSecenek.clear();
  for (final e in _dogru.entries) {
    final id = e.key, mat = id.startsWith('mat');
    s.sorular.add({'id': id, 's': mat ? 'mat' : 'turkce', 't': mat ? 'Sayılar' : 'Paragraf', 'd': 1, 'q': 'Soru metni $id', 'o': [for (var k = 0; k < 5; k++) 'secenek $id s$k']});
    s.dogruSecenek[id] = e.value;
    s.aciklamalar[id] = 'COZUM $id';
  }
  return s;
}

Future<(UygulamaModeli, AkeApi)> _kur(WidgetTester t, SahteSunucu s) async {
  t.view.physicalSize = const Size(390, 2400);
  t.view.devicePixelRatio = 1;
  addTearDown(t.view.reset);
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
  await m.baslat();
  return (m, api);
}

Future<void> _goster(WidgetTester t, Widget w) async {
  await t.pumpWidget(MaterialApp(key: UniqueKey(), theme: akeTema(koyu: false), home: w));
  for (var i = 0; i < 8; i++) {
    await t.pump(const Duration(milliseconds: 200));
  }
}

/// Ekranda [id] sorusu ve kendi şıkları, sunucudaki sırayla (A = 0 …) duruyor.
void _soruVeSiklar(WidgetTester t, String id) {
  expect(find.text('Soru metni $id'), findsOneWidget);
  var oncekiY = -1.0;
  for (var k = 0; k < 5; k++) {
    final f = find.text('secenek $id s$k');
    expect(f, findsOneWidget);
    final y = t.getTopLeft(f).dy;
    expect(y, greaterThan(oncekiY), reason: '$id: şık sırası sunucudakiyle aynı');
    oncekiY = y;
  }
  for (final b in _dogru.keys.where((x) => x != id)) {
    expect(find.textContaining('$b s'), findsNothing, reason: '$id ekranında $b şıkkı var');
    expect(find.textContaining('COZUM $b'), findsNothing, reason: '$id ekranında $b çözümü var');
  }
}

void _cozum(WidgetTester t, String id, int secim) {
  final a = _dogru[id]!;
  expect(t.widget<Text>(find.byKey(const ValueKey('geri-dogru'))).data, 'Doğru cevap: ${_harf[a]}) secenek $id s$a');
  if (secim == a) {
    expect(find.byKey(const ValueKey('geri-senin')), findsNothing);
  } else {
    expect(t.widget<Text>(find.byKey(const ValueKey('geri-senin'))).data, 'Senin cevabın: ${_harf[secim]}) secenek $id s$secim');
  }
  expect(find.text('COZUM $id'), findsOneWidget);
}

void main() {
  testWidgets('alıştırma: beş soruda metin, şık sırası, doğru cevap ve çözüm aynı soruya ait; sunucuya giden seçim ekrandaki şık', (t) async {
    final s = _sunucu();
    final (m, _) = await _kur(t, s);
    await _goster(t, SoruEkrani(model: m, adet: 5));
    final idler = _dogru.keys.toList();
    for (var i = 0; i < idler.length; i++) {
      final id = idler[i], secim = i.isEven ? _dogru[id]! : (_dogru[id]! + 2) % 5;
      _soruVeSiklar(t, id);
      expect(find.byKey(const ValueKey('geri-dogru')), findsNothing, reason: 'yeni soruda önceki çözüm kalmaz');
      await t.tap(find.text('secenek $id s$secim'));
      await t.pumpAndSettle();
      await t.tap(find.text('Cevapla'));
      await t.pumpAndSettle();
      _soruVeSiklar(t, id);
      _cozum(t, id, secim);
      expect(s.cevaplar.values.single.last, (id, secim));
      if (i < idler.length - 1) {
        await t.tap(find.text('Sonraki soru'));
        await t.pumpAndSettle();
      }
    }
    expect(t.takeException(), isNull);
  });

  testWidgets('devam: cevaplanan sorular atlanır, açılan soru kendi şıklarıyla gelir; hepsi cevaplıysa son sorunun kendi çözümü görünür', (t) async {
    final s = _sunucu();
    final (m, api) = await _kur(t, s);
    final o = await api.oturumOlustur(istek: 'e1', adet: 5);
    await api.cevapVer(oturum: o.oturum, soru: 'mat-0', secim: 4);
    await api.cevapVer(oturum: o.oturum, soru: 'trk-0', secim: 0);
    await _goster(t, SoruEkrani(model: m, devam: o.oturum));
    _soruVeSiklar(t, 'trk-1');
    expect(find.byKey(const ValueKey('geri-dogru')), findsNothing);
    await api.cevapVer(oturum: o.oturum, soru: 'trk-2', secim: 1);
    await api.cevapVer(oturum: o.oturum, soru: 'mat-1', secim: 3);
    await api.cevapVer(oturum: o.oturum, soru: 'trk-1', secim: 2);
    await _goster(t, SoruEkrani(model: m, devam: o.oturum));
    _soruVeSiklar(t, 'trk-2');
    _cozum(t, 'trk-2', 1);
  });

  testWidgets('deneme: sonuç satırı sunucudan farklı sırada gelse de her soru kendi cevabı ve çözümüyle eşleşir', (t) async {
    final s = _sunucu();
    final (m, api) = await _kur(t, s);
    final o = await api.oturumOlustur(istek: 'e2', adet: 5, sinav: true);
    const secimler = {'trk-0': 0, 'mat-0': 0, 'trk-1': 2, 'trk-2': 3}; // mat-1 boş
    for (final e in secimler.entries) {
      await api.sinavCevabi(oturum: o.oturum, soru: e.key, secim: e.value);
    }
    final r = await api.bitir(o.oturum);
    final ters = OturumSonucu(dogru: r.dogru, yanlis: r.yanlis, bos: r.bos, sorular: r.sorular.reversed.toList());
    expect([r.dogru, r.yanlis, r.bos], [2, 2, 1]);
    await _goster(t, DenemeSonucEkrani(model: m, sonuc: ters, sorular: o.sorular, sureDoldu: false, harcananSn: 60, plan: DenemePlani(adet: 5, sureDk: 0)));
    for (final id in _dogru.keys) {
      final soru = find.text('Soru metni $id');
      await t.scrollUntilVisible(soru, 200, scrollable: find.byType(Scrollable).first);
      final kart = find.ancestor(of: soru, matching: find.byType(Column)).first;
      Finder ic(String metin) => find.descendant(of: kart, matching: find.text(metin));
      expect(ic('Doğru cevap: ${_harf[_dogru[id]!]}  secenek $id s${_dogru[id]}'), findsOneWidget, reason: id);
      expect(ic('COZUM $id'), findsOneWidget, reason: id);
      expect(ic(secimler.containsKey(id) ? 'Senin cevabın: ${_harf[secimler[id]!]}' : 'Boş bıraktın'), findsOneWidget, reason: id);
    }
    expect(t.takeException(), isNull);
  });
}
