// Günün önerileri bitince ana sayfa düğmesi karışık testi doğrudan başlatır (site `quick mix` → `startRun`). SAHTE sunucuyla; gerçek cihaz testi DEĞİLDİR.
// Aynı kurallar: site tasarim-2.2/onizleme/karisik-web.mjs, gerçek sunucu kodu tests/karisik-test-oturumu.test.mjs
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/karisik_test.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/hesap_verisi.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/karisik.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'destek/sira_oku.dart';
import 'gorsel/font_yukle.dart';
import 'gorsel/ornek_ogrenci.dart';
import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

Finder _k(String k) => find.byKey(ValueKey(k));
final _dugme = _k('rota-odagi-eylem');

/// Önerilen iki konusu bitmiş, günlük hedefi sürmekte olan uydurma öğrenci; havuzda 25 soru.
SahteSunucu _gunSonu({bool paketli = false, int hak = 12}) {
  final h = (oneriAkisi()['hesaplar'] as List).cast<Map<String, dynamic>>().firstWhere((h) => h['paket'] == paketli && (h['adimlar'] as List).length == 4);
  final s = oneriSunucusu(h, (h['adimlar'] as List)[2] as Map<String, dynamic>)
    ..hakIsler = true
    ..kalanSoruHak = hak;
  s.sorular.clear();
  for (var i = 1; i <= 25; i++) {
    s.sorular.add({'id': 'k$i', 's': i.isEven ? 'mat' : 'turkce', 't': 'Konu $i', 'd': 2, 'q': 'Karışık $i?', 'o': ['a', 'b', 'c', 'd', 'e']});
    s.dogruSecenek['k$i'] = 1;
  }
  return s;
}

Future<UygulamaModeli> _ac(WidgetTester t, SahteSunucu s) async {
  SoruEkrani.hakBildirimiAcik = true; // uygulamadaki gerçek değer; SahteSunucu öbür testler için kapatır
  addTearDown(() => SoruEkrani.hakBildirimiAcik = false);
  t.view.physicalSize = const Size(390, 1600);
  t.view.devicePixelRatio = 1;
  addTearDown(t.view.reset);
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  // Öğrenci bugünün iki konusunu bu cihazda çözdü: günün konuları sabahtan saklıdır (yeni cihazda site gibi iki yeni konu önerilirdi).
  final bugun = DateTime.now(), tp = ((((s.veriAlanlari!['stats'] as Map)['daily'] as Map).values.single as Map)['tp'] as Map).keys.cast<String>();
  final gun = jsonEncode({'h': s.hesapId, 'd': HesapVerisi.gunAnahtari(bugun), 'w': [for (final k in tp) k.split('|')]});
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali', 'gun_konulari': gun}))..magaza = SahteMagaza();
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.pumpAndSettle();
  return m;
}

/// Bir cevabı verilmiş yarım test bırakır.
Future<String> _yarim(SahteSunucu s, {bool sinav = false}) async {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  await api.anahtariYukle();
  final o = await api.oturumOlustur(istek: 'yarim-test-kimligi-1', adet: 5, sinav: sinav);
  await api.cevapVer(oturum: o.oturum, soru: 'k1', secim: 1);
  s.oturumIstekleri.clear();
  return o.oturum;
}

void main() {
  setUpAll(fontlariYukle);

  test('ders dağılımı site ve sunucuyla aynı, toplam 20', () {
    final site = File('../index.html').readAsStringSync(), i = site.indexOf('function mixParts()'), g = site.substring(i, site.indexOf('\n}', i));
    Map<String, int> oku(String l) => {for (final m in RegExp(r'\["(\w+)", (\d+)\]').allMatches(l)) m[1]!: int.parse(m[2]!)};
    for (final e in kKarisik.entries) {
      final l = e.key == 'TYT' ? g.substring(g.lastIndexOf('||')) : RegExp('${e.key}: (\\[\\[.*?\\]\\])').firstMatch(g)![1]!;
      expect(e.value, oku(l), reason: e.key);
      expect(e.value.values.fold(0, (a, b) => a + b), kKarisikAdet, reason: e.key);
    }
  });

  testWidgets('havuzda az soru varsa bildirim gerçekten düşecek hakkı söyler', (t) async {
    final s = _gunSonu();
    ((s.ozetOzel!['dersler'] as Map)).removeWhere((d, _) => d != 'geo' && d != 'fizik');
    await _ac(t, s);
    await t.tap(_dugme);
    await t.pumpAndSettle();
    expect(find.text('Başla · 4 soru hakkı'), findsOneWidget, reason: 'geometriden 2, fizikten 2');
    await t.tap(find.text('Vazgeç'));
    await t.pumpAndSettle();
    // Uygulama açıkken sayılar değişti ve öğrenci fizikten bir soru bildirdi: bildirim güncel sayıyı söyler.
    ((s.ozetOzel!['dersler'] as Map)).remove('geo');
    final f = ((s.ozetOzel!['dersler'] as Map)['fizik'] as Map)['toplam'] as int;
    s.ozetOzel!['bildirilen'] = {'fizik': f - 1};
    await t.tap(_dugme);
    await t.pumpAndSettle();
    expect(find.text('Başla · 1 soru hakkı'), findsOneWidget);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('ücretsiz hesap: düşecek hak önce gösterilir, onaydan önce istek gitmez; onayla bir kez düşer ve test başlar', (t) async {
    final s = _gunSonu();
    await _ac(t, s);
    expect(siraKarti(t), 'Sırada karışık test');
    await t.tap(_dugme);
    await t.pumpAndSettle();
    expect(_k('hak-bildirimi'), findsOneWidget);
    expect(find.text('Başla · 12 soru hakkı'), findsOneWidget, reason: 'karışık pay 18, kalan 12 hakka kısalır');
    expect((s.oturumIstekleri.length, s.kalanSoruHak), (0, 12));
    await t.tap(find.text('Başla · 12 soru hakkı'));
    await t.pumpAndSettle();
    expect(find.text('Soru 1 / 12'), findsOneWidget);
    expect((s.oturumIstekleri.length, s.kalanSoruHak), (1, 0));
    final g = jsonDecode(s.sonOturumGovdesi!) as Map;
    expect((g['mod'], g['adet'], g['karisik'], g['ders']), ('practice', 18, 'SAY', null), reason: 'günün 20 sorusu: konularda birer soru var, kalan 18 karışık testten');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('ücretsiz günün başı (5 + 5 + 10): karışık test konu çözülmeden listeden seçilir ve 10 sorudur', (t) async {
    final s = _gunSonu(hak: 20);
    final gun = ((s.veriAlanlari!['stats'] as Map)['daily'] as Map).values.single as Map;
    gun['q'] = 0;
    for (final k in [...(gun['tp'] as Map).keys]) {
      (gun['tp'] as Map)[k] = 0;
    }
    for (final d in (s.ozetOzel!['dersler'] as Map).values) {
      for (final k in ((d as Map)['konular'] as Map).values) {
        (k as Map)['toplam'] = 6;
      }
      d['toplam'] = (d['konular'] as Map).length * 6;
    }
    await _ac(t, s);
    expect(find.text('5 soru, bugün 0/5'), findsNWidgets(2));
    expect(find.text('10 soru, günün toplamı 0/20'), findsOneWidget);
    final satir = find.ancestor(of: find.text('10 soru, günün toplamı 0/20'), matching: find.byType(Row)).first;
    await t.tap(find.descendant(of: satir, matching: find.text('Çöz')));
    await t.pumpAndSettle();
    await t.tap(find.text('Başla · 10 soru hakkı'));
    await t.pumpAndSettle();
    final g = jsonDecode(s.sonOturumGovdesi!) as Map;
    expect((g['adet'], g['karisik'], s.kalanSoruHak), (10, 'SAY', 10));
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('hak bildiriminde vazgeçmek hakkı korur, ana sayfaya döner', (t) async {
    final s = _gunSonu();
    await _ac(t, s);
    await t.tap(_dugme);
    await t.pumpAndSettle();
    await t.tap(find.text('Vazgeç'));
    await t.pumpAndSettle();
    expect((find.byType(SoruEkrani).evaluate().length, s.oturumIstekleri.length, s.kalanSoruHak), (0, 0, 12));
    expect(siraKarti(t), 'Sırada karışık test');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('hak dolmuşsa sınır ekranı açılır, test başlamaz', (t) async {
    final s = _gunSonu(hak: 0);
    await _ac(t, s);
    await t.tap(_dugme);
    await t.pumpAndSettle();
    expect(find.text('Ücretsiz hakkın bitti'), findsOneWidget);
    expect(find.text('Paketleri gör'), findsOneWidget);
    expect((s.oturumSahibi.length, s.kalanSoruHak), (0, 0));
    await t.tap(find.text('Geri dön'));
    await t.pumpAndSettle();
    expect(_dugme, findsOneWidget);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('paketli hesap: hak bildirimi yok, 20 soruluk test doğrudan açılır', (t) async {
    final s = _gunSonu(paketli: true);
    await _ac(t, s);
    await t.tap(_dugme);
    await t.pumpAndSettle();
    expect(_k('hak-bildirimi'), findsNothing);
    expect(find.textContaining('Soru 1 / '), findsOneWidget);
    final g = jsonDecode(s.sonOturumGovdesi!) as Map;
    expect((g['adet'], g['karisik']), (20, 'TYT'), reason: 'alan seçilmemiş');
    await t.pumpWidget(const SizedBox());
  });

  group('yarım test varken', () {
    for (final yol in ['Vazgeç düğmesi', 'pencerenin dışı']) {
      testWidgets('$yol: yarım test ve hak aynen kalır, istek gitmez', (t) async {
        final s = _gunSonu(), o = await _yarim(s);
        expect(s.kalanSoruHak, 7);
        await _ac(t, s);
        await t.tap(_dugme);
        await t.pumpAndSettle();
        expect(_k('yarim-test'), findsOneWidget);
        expect(find.textContaining('1/25 cevap'), findsWidgets);
        for (final x in ['Vazgeç', 'Eskisine devam et', 'Yenisini başlat']) {
          expect(find.text(x), findsOneWidget);
        }
        yol == 'Vazgeç düğmesi' ? await t.tap(_k('yarim-vazgec')) : await t.tapAt(const Offset(5, 5));
        await t.pumpAndSettle();
        expect(_k('yarim-test'), findsNothing);
        expect(find.byType(SoruEkrani), findsNothing);
        expect((s.oturumIstekleri.length, s.devamIstekleri, s.kalanSoruHak), (0, 0, 7));
        expect(s.oturumSahibi.keys, [o]);
        expect(s.oturumDurumu, isEmpty);
        expect(s.cevaplar[o], hasLength(1));
        await t.tap(_dugme); // düğme kilitli kalmaz
        await t.pumpAndSettle();
        expect(_k('yarim-test'), findsOneWidget);
        await t.pumpWidget(const SizedBox());
      });
    }

    testWidgets('"Eskisine devam et": aynı test cevabıyla açılır, yeni hak düşmez', (t) async {
      final s = _gunSonu(), o = await _yarim(s);
      await _ac(t, s);
      await t.tap(_dugme);
      await t.pumpAndSettle();
      await t.tap(_k('yarim-eski'));
      await t.pumpAndSettle();
      expect(t.widget<SoruEkrani>(find.byType(SoruEkrani)).devam, o);
      expect(find.text('Soru 2 / 25'), findsOneWidget, reason: 'ilk soru zaten cevaplı');
      expect((s.oturumIstekleri.length, s.devamIstekleri, s.kalanSoruHak), (0, 1, 7));
      await t.pumpWidget(const SizedBox());
    });

    testWidgets('yarım kalan deneme ise deneme ekranında sürer', (t) async {
      final s = _gunSonu(), o = await _yarim(s, sinav: true);
      await _ac(t, s);
      await t.tap(_dugme);
      await t.pumpAndSettle();
      expect(find.textContaining('Deneme, 1/25 cevap'), findsWidgets);
      await t.tap(_k('yarim-eski'));
      await t.pump(const Duration(seconds: 1)); // deneme sayacı işler: pumpAndSettle beklemez
      await t.pump(const Duration(seconds: 1));
      expect(t.widget<DenemeEkrani>(find.byType(DenemeEkrani)).devam, o);
      expect(s.oturumIstekleri, isEmpty);
      await t.pumpWidget(const SizedBox());
    });

    testWidgets('"Yenisini başlat": hak yine önce gösterilir; eski test silinmez ve ana sayfada sürdürülebilir', (t) async {
      final s = _gunSonu(), o = await _yarim(s);
      await _ac(t, s);
      await t.tap(_dugme);
      await t.pumpAndSettle();
      await t.tap(_k('yarim-yeni'));
      await t.pumpAndSettle();
      expect((_k('hak-bildirimi').evaluate().length, s.oturumIstekleri.length, s.kalanSoruHak), (1, 0, 7));
      await t.tap(find.text('Başla · 7 soru hakkı'));
      await t.pumpAndSettle();
      expect(find.text('Soru 1 / 7'), findsOneWidget);
      expect((s.oturumIstekleri.length, s.kalanSoruHak, s.oturumSahibi.length, s.cevaplar[o]!.length), (1, 0, 2, 1));
      Navigator.of(t.element(find.byType(SoruEkrani))).pop();
      await t.pumpAndSettle();
      for (final id in s.oturumSahibi.keys) {
        expect(_k('devam-et-$id'), findsOneWidget, reason: 'dönünce iki yarım test de listelenir');
      }
      await t.pumpWidget(const SizedBox());
    });
  });

  testWidgets('hızlı çift dokunuş: ana düğmede tek ekran, "Başla"da tek oturum ve tek hak', (t) async {
    final s = _gunSonu();
    await _ac(t, s);
    await t.tap(_dugme);
    await t.tap(_dugme, warnIfMissed: false); // araya kare girmeden
    await t.pumpAndSettle();
    expect(find.byType(SoruEkrani, skipOffstage: false), findsOneWidget);
    final basla = find.text('Başla · 12 soru hakkı');
    final p = t.getCenter(basla);
    await t.tapAt(p);
    await t.tapAt(p);
    await t.pumpAndSettle();
    expect((s.oturumIstekleri.length, s.oturumSahibi.length, s.kalanSoruHak), (1, 1, 0));
    expect(find.text('Soru 1 / 12'), findsOneWidget);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('yarım test varken çift dokunuş tek pencere açar', (t) async {
    final s = _gunSonu();
    await _yarim(s);
    await _ac(t, s);
    await t.tap(_dugme);
    await t.tap(_dugme, warnIfMissed: false);
    await t.pumpAndSettle();
    expect(_k('yarim-test'), findsOneWidget);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('bağlantı yokken: hata söylenir, hak düşmez; bağlantı gelince bir kez başlar', (t) async {
    final s = _gunSonu();
    await _ac(t, s);
    s.agYok = true;
    await t.tap(_dugme);
    await t.pumpAndSettle();
    expect(find.byType(SoruEkrani), findsOneWidget);
    await t.tap(find.text('Başla · 12 soru hakkı')); // son bilinen hak gösterilir
    await t.pumpAndSettle();
    expect(find.text('Tekrar dene'), findsOneWidget);
    expect(s.kalanSoruHak, 12);
    s.agYok = false;
    await t.tap(find.text('Tekrar dene'));
    await t.pumpAndSettle();
    expect((find.text('Soru 1 / 12').evaluate().length, s.kalanSoruHak, s.oturumSahibi.length), (1, 0, 1));
    await t.pumpWidget(const SizedBox());
  });
}
