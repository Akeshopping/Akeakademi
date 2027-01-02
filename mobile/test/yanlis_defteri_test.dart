// Özellik 1 · Yanlış defteri: liste, yeniden çözme, "öğrendim", benzer soru, çakışma ve çift dokunuş.
// SAHTE sunucu + widget testi: emülatör, simülatör ya da gerçek cihaz kanıtı DEĞİLDİR. Sunucu kuralının kendisi tests/yanlis-defteri.test.mjs'te gerçek SQL ile sınanır.
import 'dart:convert';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/yanlis.dart';
import 'package:ake_akademi/veri/hesap_verisi.dart';
import 'package:ake_akademi/veri/yanlis_defteri.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ac, gorunurDokun, model;
import 'sahte_sunucu.dart';

DateTime _saat() => DateTime(2026, 12, 23, 10);

Map<String, dynamic> _k(String id, {String ders = 'mat', String konu = 'Sayılar', int a = 2, int last = 1, int n = 1, int ok = 0, bool learned = false, String dk = '2026-12-23', int ts = 1000, Map<String, dynamic> ek = const {}}) => {
      'q': {'id': id, 's': ders, 't': konu, 'd': 1, 'q': 'Soru $id?', 'o': ['bir', 'iki', 'üç', 'dört', 'beş'], 'a': a, 'x': 'Çözüm $id', ...ek},
      'n': n, 'ts': ts, 'ok': ok, 'learned': learned, 'last': last, 'dk': dk,
    };

SahteSunucu _sunucu(Map<String, dynamic> m) => SahteSunucu()
  ..defterIsler = true
  ..belgeler['mistakes'] = {'mistakes': m}
  ..surumler['mistakes'] = 1;

Map _defter(SahteSunucu s) => s.belgeler['mistakes']!['mistakes'] as Map;

Future<UygulamaModeli> _ac(WidgetTester t, SahteSunucu s, {double w = 390, double h = 1600, double olcek = 1}) async {
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  final m = await ac(t, s, genislik: w, yukseklik: h, saat: _saat);
  m.menuyeGit(MenuSayfasi.yanlis);
  await t.pumpAndSettle();
  return m;
}

Finder _f(String k) => find.byKey(ValueKey(k));
Map<String, dynamic> _sonOturum(SahteSunucu s) => jsonDecode(s.sonOturumGovdesi!) as Map<String, dynamic>;

void main() {
  setUpAll(fontlariYukle);

  group('defter verisi', () {
    test('site belgesi okunur; bozuk ve karantinadaki kayıt gösterilmez; sıra tekrar gününe göre', () {
      final l = yanlisKayitlari({
        'mistakes': {
          'b': _k('b', dk: '2026-12-25'),
          'a': _k('a', dk: '2026-12-20', ts: 5),
          'c': _k('c', dk: '2026-12-20', ts: 9),
          'bozuk': {'q': {'q': 'x', 'o': ['1'], 'a': 4}},
          'bozuk2': 'yazı',
          'AKE-MAT-200-YKS-007': _k('AKE-MAT-200-YKS-007'),
        },
      });
      expect([for (final y in l) y.id], ['c', 'a', 'b']);
      expect(yanlisKayitlari(null), isEmpty);
      expect(yanlisKayitlari({'mistakes': []}), isEmpty);
    });

    test('tekrar günü: bugün, yarın, n gün sonra; öğrenilen sayılmaz; üretilmiş soru yeniden açılmaz', () {
      YanlisKaydi y(Map<String, dynamic> m) => YanlisKaydi.ham('x', m)!;
      expect(y(_k('x', dk: '2026-12-23')).tekrarEtiketi(_saat()), 'Bugün tekrar');
      expect(y(_k('x', dk: '2026-12-01')).vakti(_saat()), isTrue);
      expect(y(_k('x', dk: '2026-12-24')).tekrarEtiketi(_saat()), 'Yarın');
      expect(y(_k('x', dk: '2026-12-30')).tekrarEtiketi(_saat()), '7 gün sonra');
      expect(y(_k('x', learned: true)).vakti(_saat()), isFalse);
      final v = HesapVerisi.alanlardan({'mistakes': {'mistakes': {'g': _k('g', ek: {'gen': 1}), 'q1': _k('q1')}}});
      expect([for (final e in v.tekrarBekleyen(_saat())) e.id], ['q1']);
    });
  });

  group('ekran', () {
    testWidgets('Menüden açılır; sayılar, soru, tekrar günü ve gizli çözüm görünür; çözüm harfi doğru şıkla aynı', (t) async {
      final s = _sunucu({'q1': _k('q1', n: 3), 'q2': _k('q2', a: 0, last: -1, dk: '2026-12-26'), 'e': _k('e', learned: true)});
      final m = await ac(t, s, yukseklik: 1600, saat: _saat);
      m.sekmeGit(4);
      await t.pumpAndSettle();
      await gorunurDokun(t, _f('menu-yanlis'));
      expect(m.menuSayfasi, MenuSayfasi.yanlis);
      expect(find.text('Tekrar et (2)'), findsOneWidget);
      expect(find.text('Öğrenildi (1)'), findsOneWidget);
      expect(find.textContaining('3 kez yanlış'), findsOneWidget);
      expect(find.text('Bugün tekrar'), findsOneWidget);
      expect(find.text('3 gün sonra'), findsOneWidget);
      expect(find.textContaining('Doğru cevap'), findsNothing, reason: 'çözüm istenmeden cevap gösterilmez');
      await gorunurDokun(t, _f('defter-cozum-q1'));
      expect(find.text('Doğru cevap: C) üç'), findsOneWidget);
      expect(find.text('Senin cevabın: B) iki'), findsOneWidget);
      expect(find.text('Çözüm q1'), findsOneWidget);
      await gorunurDokun(t, _f('defter-cozum-q2'));
      expect(find.text('Doğru cevap: A) bir'), findsOneWidget);
      expect(find.text('Boş bıraktın'), findsOneWidget);
    });

    testWidgets('ders süzgeci yalnız o dersi gösterir ve çözülecek soruları da süzer', (t) async {
      final s = _sunucu({'q1': _k('q1'), 'q2': _k('q2', ders: 'fizik', konu: 'Hareket')});
      await _ac(t, s);
      expect(find.text('Bugünün 2 sorusunu çöz'), findsOneWidget);
      await gorunurDokun(t, _f('defter-ders-fizik'));
      expect(_f('defter-q1'), findsNothing);
      expect(_f('defter-q2'), findsOneWidget);
      await gorunurDokun(t, _f('defter-bugun'));
      expect(_sonOturum(s)['tekrar'], ['q2']);
    });

    testWidgets('boş defter ve okuma hatası AYRI durumlardır', (t) async {
      final s = SahteSunucu();
      final m = await _ac(t, s);
      expect(_f('defter-bos'), findsOneWidget);
      expect(_f('defter-bugun'), findsNothing);
      m.menuyeGit(null);
      await t.pumpAndSettle();
      s.veriHata = true;
      m.menuyeGit(MenuSayfasi.yanlis);
      await t.pumpAndSettle();
      expect(_f('defter-hata'), findsOneWidget);
      expect(_f('defter-bos'), findsNothing);
      s.veriHata = false;
      await gorunurDokun(t, find.text('Tekrar dene'));
      expect(_f('defter-bos'), findsOneWidget);
    });
  });

  group('yeniden çözme', () {
    testWidgets('bugünkü tekrar: yalnız vakti gelenler gider, doğru cevap tekrarı ilerletir, dönüşte liste yenilenir', (t) async {
      final s = _sunucu({'q1': _k('q1'), 'q2': _k('q2', a: 0, dk: '2026-12-29')});
      await _ac(t, s);
      await gorunurDokun(t, _f('defter-bugun'));
      final g = _sonOturum(s);
      expect(g['tekrar'], ['q1']);
      expect(g['adet'], 1);
      expect(g['mod'], 'practice');
      expect(g.keys.toSet(), {'istek', 'mod', 'adet', 'tekrar'}, reason: 'sunucu tekrar ile başka seçim alanını kabul etmez');
      await gorunurDokun(t, find.text('c')); // doğru şık
      await gorunurDokun(t, find.text('Cevapla'));
      await gorunurDokun(t, find.text('Bitir'));
      expect(find.textContaining('Yeni 1 soru'), findsNothing, reason: 'tekrar listesi hemen yeniden açılmaz');
      await gorunurDokun(t, _f('sonuc-don'));
      expect(find.text('1/3 tekrar'), findsOneWidget);
      expect(_defter(s)['q1']['ok'], 1);
      expect(_f('defter-bugun'), findsNothing);
      expect(_f('defter-sonraki'), findsOneWidget);
    });

    testWidgets('"şimdi çöz" vakti gelmeyenleri de alır, önce vakti gelenler; en çok 30 soru', (t) async {
      final s = _sunucu({for (var i = 0; i < 34; i++) 'k$i': _k('k$i', dk: i < 2 ? '2026-12-20' : '2026-12-27', ts: 100 - i)});
      s.sorular.addAll([for (var i = 0; i < 34; i++) {'id': 'k$i', 's': 'mat', 't': 'Sayılar', 'd': 1, 'q': 'S$i', 'o': ['a', 'b', 'c', 'd', 'e']}]);
      await _ac(t, s);
      await gorunurDokun(t, _f('defter-hepsi'));
      final l = (_sonOturum(s)['tekrar'] as List).cast<String>();
      expect(l.length, 30);
      expect(l.take(2).toList(), ['k0', 'k1']);
    });

    testWidgets('tek soru "Çöz"; soru yayından kalktıysa açık mesaj', (t) async {
      final s = _sunucu({'q1': _k('q1'), 'eski': _k('eski')});
      await _ac(t, s);
      await gorunurDokun(t, _f('defter-coz-eski'));
      expect(_sonOturum(s)['tekrar'], ['eski']);
      expect(find.textContaining('şu an yayında değil'), findsOneWidget);
    });

    testWidgets('"Benzerini çöz": aynı ders ve konu, bu soru dışında, 5 soru', (t) async {
      final s = _sunucu({'q1': _k('q1')});
      await _ac(t, s);
      await gorunurDokun(t, _f('defter-benzer-q1'));
      final g = _sonOturum(s);
      expect([g['ders'], g['konu'], g['haric'], g['adet']], ['mat', 'Sayılar', ['q1'], 5]);
      expect(g.containsKey('tekrar'), isFalse);
      expect(find.text('Soru 1?'), findsNothing);
      expect(find.text('Soru 2?'), findsOneWidget);
    });

    testWidgets('sitede üretilmiş soru yeniden açılmaz; çözümü okunur', (t) async {
      final s = _sunucu({'gen1': _k('gen1', ek: {'src': 'ai'})});
      await _ac(t, s);
      expect(_f('defter-coz-gen1'), findsNothing);
      expect(_f('defter-benzer-gen1'), findsNothing);
      expect(_f('defter-bugun'), findsNothing);
      expect(_f('defter-cozum-gen1'), findsOneWidget);
    });
  });

  group('öğrendim', () {
    testWidgets('işaret yalnız o kayda yazılır, öbür kayıtlar ve alanlar korunur; geri alınır', (t) async {
      final s = _sunucu({'q1': _k('q1'), 'q2': _k('q2', n: 4, ok: 1)});
      s.belgeler['mistakes']!['baskaAlan'] = {'x': 1};
      final once = jsonEncode(_defter(s)['q2']);
      await _ac(t, s);
      await gorunurDokun(t, _f('defter-ogrendim-q1'));
      expect(_defter(s)['q1']['learned'], isTrue);
      expect(jsonEncode(_defter(s)['q2']), once);
      expect(s.belgeler['mistakes']!['baskaAlan'], {'x': 1});
      expect(find.text('Tekrar et (1)'), findsOneWidget);
      expect(find.text('Öğrenilenlere taşındı'), findsOneWidget);
      await t.tap(find.text('Geri al'));
      await t.pumpAndSettle();
      expect(_defter(s)['q1']['learned'], isFalse);
      expect(find.text('Tekrar et (2)'), findsOneWidget);
    });

    testWidgets('araya site yazması girerse yeniden okunur: sitedeki yeni kayıt silinmez', (t) async {
      final s = _sunucu({'q1': _k('q1')});
      final m = model(s, saat: _saat);
      await m.baslat();
      final kayit = (await DefterDeposu(m.api, m.senkron).oku()).single;
      s.veriCakismasi = 2;
      _defter(s)['siteden'] = _k('siteden');
      expect(await DefterDeposu(m.api, m.senkron).ogrenildi(kayit, true), isTrue);
      expect(_defter(s).keys.toSet(), {'q1', 'siteden'});
      expect(_defter(s)['q1']['learned'], isTrue);
      expect(s.veriYazmalari.length, 3, reason: 'iki çakışma + bir başarılı yazma');
    });

    testWidgets('soru bu arada başka cihazda yeniden yanlış yapıldıysa işaret konmaz', (t) async {
      final s = _sunucu({'q1': _k('q1')});
      await _ac(t, s);
      _defter(s)['q1'] = _k('q1', n: 2);
      await gorunurDokun(t, _f('defter-ogrendim-q1'));
      expect(_defter(s)['q1']['learned'], isFalse);
      expect(s.veriYazmalari, isEmpty);
      expect(_f('defter-islem-hatasi'), findsOneWidget);
    });

    testWidgets('çift dokunuş tek yazma yapar; ağ hatasında kayıt değişmez ve hata söylenir', (t) async {
      final s = _sunucu({'q1': _k('q1'), 'q2': _k('q2')});
      await _ac(t, s);
      await t.ensureVisible(_f('defter-ogrendim-q1'));
      await t.tap(_f('defter-ogrendim-q1'));
      await t.tap(_f('defter-ogrendim-q1'));
      await t.pumpAndSettle();
      expect(s.veriYazmalari.length, 1);
      s.agYok = true;
      await gorunurDokun(t, _f('defter-ogrendim-q2'));
      s.agYok = false;
      expect(_defter(s)['q2']['learned'], isFalse);
      expect(_f('defter-islem-hatasi'), findsOneWidget);
      expect(_f('defter-q2'), findsOneWidget, reason: 'okunmuş liste ekranda kalır');
    });
  });

  group('ana sayfa', () {
    testWidgets('programda "Yanlış tekrarı" vakti gelen sayıyla görünür ve o soruları açar', (t) async {
      final s = _sunucu({'q1': _k('q1', dk: '2020-01-01'), 'q2': _k('q2', dk: '2099-01-01')});
      // Konu önerisi ayın gününe göre değişir ve kural gereği tekrardan önce açılır; bu madde yalnız tekrarı sınar, havuz boş verilir
      // (30 Aralık 2026'da kaldı: 5'in katı günlerde örnek havuzdan konu geliyordu).
      s.ozetOzel = {'toplam': 0, 'dersler': <String, dynamic>{}};
      await ac(t, s, yukseklik: 1800);
      expect(find.text('1 sorunun tekrar zamanı geldi'), findsWidgets);
      expect(find.text('Yanlış tekrarı'), findsOneWidget); // sıradaki adım: eylemi kapı kartında
      await gorunurDokun(t, find.byKey(const ValueKey('rota-odagi-eylem')));
      expect(_sonOturum(s)['tekrar'], ['q1']);
    });

    testWidgets('vakti gelen yanlış yoksa programa madde eklenmez', (t) async {
      final s = _sunucu({'q2': _k('q2', dk: '2099-01-01')});
      await ac(t, s, yukseklik: 1800);
      expect(find.text('Yanlış tekrarı'), findsNothing);
    });
  });

  group('taşma', () {
    for (final (w, h) in const [(320.0, 640.0), (390.0, 844.0), (844.0, 390.0), (820.0, 1180.0), (1180.0, 820.0), (1440.0, 900.0)]) {
      for (final olcek in const [1.0, 2.0]) {
        testWidgets('${w.toInt()}x${h.toInt()} yazı x$olcek', (t) async {
          final s = _sunucu({
            'q1': _k('q1', n: 12, ok: 2, konu: 'Birinci Dereceden Denklemler ve Eşitsizlikler'),
            'q2': _k('q2', ders: 'edebiyat', konu: 'Cumhuriyet Dönemi Türk Edebiyatı', dk: '2026-12-30'),
          });
          await _ac(t, s, w: w, h: h, olcek: olcek);
          expect(t.takeException(), isNull);
          await t.scrollUntilVisible(_f('defter-cozum-q1'), 200, scrollable: find.descendant(of: find.byType(YanlisSekmesi), matching: find.byType(Scrollable)).first);
          await gorunurDokun(t, _f('defter-cozum-q1'));
          expect(t.takeException(), isNull);
          for (final d in ['defter-coz-q1', 'defter-benzer-q1', 'defter-ogrendim-q1']) {
            expect(t.getSize(_f(d)).height, greaterThanOrEqualTo(48), reason: d);
          }
        });
      }
    }
  });
}
