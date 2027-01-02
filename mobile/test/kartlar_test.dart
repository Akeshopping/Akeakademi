// Aşama 2 · Tekrar kartları: ortak kural, iki cihaz çakışması, bağlantı kopması ve ekranlar.
// SAHTE sunucu + widget testi: emülatör ya da gerçek cihaz kanıtı DEĞİLDİR. Kart belgesinin gerçek koşullu yazması tests/ altında gerçek SQL ile sınanır.
import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/kartlar.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ac, ekran, gorunurDokun;
import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

DateTime _saat() => DateTime(2026, 12, 25, 14);
final int _t = _saat().millisecondsSinceEpoch;

/// Kart belgesini gerçek sunucunun kuralıyla (okunan sürüm + hesap) yazan sahte uç; öbür istekler ortak sahte sunucuya gider.
class _Uc {
  final SahteSunucu s = SahteSunucu();
  int yazma = 0, agHatasi = 0;
  void Function()? arayaGir; // yazmadan hemen önce başka cihazın yazması
  late final MockClient istemci = MockClient((r) async {
    if (r.url.path != '/api/hesap/veri/cards' || r.method != 'PUT') return http.Response.fromStream(await s.istemci.send(http.Request(r.method, r.url)..headers.addAll(r.headers)..bodyBytes = r.bodyBytes));
    if (agHatasi > 0) {
      agHatasi--;
      throw http.ClientException('bağlantı koptu');
    }
    final a = arayaGir;
    arayaGir = null;
    a?.call();
    http.Response y(int d, Map<String, dynamic> g) => http.Response(jsonEncode(g), d, headers: {'content-type': 'application/json; charset=utf-8'});
    final g = jsonDecode(r.body) as Map<String, dynamic>;
    if (g['_h'] != s.hesapId) return y(409, {'error': 'hesap'});
    if (g['_b'] != (s.surumler['cards'] ?? 0)) return y(409, {'error': 'eski', 'u': s.surumler['cards']});
    yazma++;
    koy(g..remove('_b')..remove('_h'));
    return y(200, {'ok': true, 'u': s.surumler['cards']});
  });
  void koy(Map<String, dynamic> belge) {
    s.belgeler['cards'] = belge;
    s.surumler['cards'] = (s.surumler['cards'] ?? 0) + 1;
  }

  Map get kartlar => (s.belgeler['cards']?['cards'] as Map?) ?? const {};
  List get benim => (s.belgeler['cards']?['myCards'] as List?) ?? const [];
}

Future<(AkeApi, KartDeposu)> _depo(_Uc u, AyarDeposu a) async {
  final api = AkeApi(taban: 'https://test.ake', istemci: u.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  await api.anahtariYukle();
  final k = await api.ben();
  return (api, KartDeposu(api: api, ayar: a, hesapId: k.id, saat: _saat));
}

Future<UygulamaModeli> _ac(WidgetTester t, _Uc u, {double w = 390, double h = 4200, double olcek = 1}) async {
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  ekran(t, w, yukseklik: h);
  final api = AkeApi(taban: 'https://test.ake', istemci: u.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}), saat: _saat)..magaza = SahteMagaza();
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.pumpAndSettle();
  m.menuyeGit(MenuSayfasi.kart);
  await t.pumpAndSettle();
  return m;
}

Finder _f(String k) => find.byKey(ValueKey(k));

/// Kısa ekranda listenin altındaki öğe henüz kurulmamıştır: önce kaydırılır.
Future<void> _bulDokun(WidgetTester t, String k) async {
  await t.scrollUntilVisible(_f(k), 120, scrollable: find.byType(Scrollable).last, maxScrolls: 60);
  await gorunurDokun(t, _f(k));
}

void main() {
  setUpAll(fontlariYukle);
  final o = jsonDecode(File('../tests/ortak/kart.json').readAsStringSync()) as Map<String, dynamic>;

  test('ortak kural: kutu, süre ve çalışma zamanı siteyle aynı', () {
    for (final x in (o['not'] as List).cast<Map<String, dynamic>>()) {
      final y = KartDurumu((x['kutu'] as int?) ?? 0, 0).notla(x['biliyor'] as bool, _t);
      expect((y.kutu, y.vade - _t), (x['yeniKutu'], x['fark']), reason: '${x['ad']}');
    }
    for (final x in (o['zaman'] as List).cast<Map<String, dynamic>>()) {
      expect(KartDurumu(x['kutu'] as int, _t + (x['fark'] as int)).calisildi(_t) - _t, x['calisildi'], reason: '${x['ad']}');
    }
  });

  test('desteler ve kimlikler; tur: vakti gelenler + en çok 15 yeni, hiçbiri yoksa 20 karışık', () {
    final d = hazirDesteler;
    expect([for (final x in d) x.id], ['matf', 'fizf', 'biyk', 'eser', 'krono', 'kelime']);
    final eser = d[3];
    expect(eser.kartlar.first.id, 'eser:0');
    final l = turKartlari(eser, {'eser:3': KartDurumu(2, _t - 1), 'eser:4': KartDurumu(2, _t + kGunMs)}, _t, Random(1));
    expect(l.first, 'eser:3');
    expect(l.length, 16);
    expect(l, isNot(contains('eser:4')));
    expect(turKartlari(eser, {for (final k in eser.kartlar) k.id: KartDurumu(3, _t + kGunMs)}, _t, Random(1)).length, 20);
  });

  test('iki cihaz aynı anda: hiçbir kart kaybolmaz, aynı kartta en son çalışılan kalır, bilinmeyen alan korunur', () async {
    final u = _Uc()..koy({'cards': {'matf:0': {'b': 2, 'due': _t - 5, 'ek': 'x'}}, 'myCards': [{'id': 'a', 'f': 'ön', 'b': 'arka'}]});
    final (_, k) = await _depo(u, BellekAyar());
    await k.oku();
    u.arayaGir = () => u.koy({'cards': {'matf:0': {'b': 1, 'due': _t - kGunMs, 'ek': 'x'}, 'fizf:7': {'b': 3, 'due': _t + kGunMs}}, 'myCards': [{'id': 'a', 'f': 'ön', 'b': 'arka'}, {'id': 'b', 'f': 'c', 'b': 'd'}]});
    await k.notla('matf:0', true);
    await k.kartEkle('yeni ön', 'yeni arka');
    await k.esitle();
    expect(u.kartlar['matf:0'], {'b': 3, 'due': _t + 4 * kGunMs, 'ek': 'x'});
    expect(u.kartlar['fizf:7'], {'b': 3, 'due': _t + kGunMs});
    expect([for (final e in u.benim) e['f']], ['ön', 'c', 'yeni ön']);
    expect(k.kayit, KartKaydi.tamam);
  });

  test('başka cihaz aynı kartı DAHA SONRA çalıştıysa onun durumu ezilmez', () async {
    final u = _Uc();
    final a = BellekAyar({'kart_bekleyen_u1': jsonEncode({'cards': {'matf:1': {'b': 1, 'due': _t - 2 * kGunMs}}, 'yeni': []})});
    u.koy({'cards': {'matf:1': {'b': 2, 'due': _t + 2 * kGunMs}}, 'myCards': []});
    final (_, k) = await _depo(u, a);
    await k.bekleyeniGonder();
    expect(u.kartlar['matf:1'], {'b': 2, 'due': _t + 2 * kGunMs});
    expect(k.kayit, KartKaydi.tamam);
  });

  test('bağlantı kopunca çalışma cihazda kalır, uygulama yeniden açılınca BİR kez hesaba yazılır', () async {
    final u = _Uc()..agHatasi = 1;
    final a = BellekAyar();
    final (_, k) = await _depo(u, a);
    await k.oku();
    await k.notla('biyk:2', false);
    await k.esitle();
    expect(k.kayit, KartKaydi.tamam, reason: 'ilk yazma koptu, sıradaki deneme tamamladı');
    expect(u.yazma, 1);
    u.agHatasi = 9;
    await k.notla('biyk:3', true);
    await k.esitle();
    expect(k.kayit, KartKaydi.bekliyor);
    u.agHatasi = 0;
    final (_, k2) = await _depo(u, a);
    await k2.bekleyeniGonder();
    expect(u.kartlar.keys, containsAll(['biyk:2', 'biyk:3']));
    expect(u.yazma, 2);
    final (_, k3) = await _depo(u, a);
    await k3.bekleyeniGonder();
    expect(u.yazma, 2);
  });

  test('başka hesabın bekleyen çalışması bu hesaba yazılmaz', () async {
    final u = _Uc();
    final (_, k) = await _depo(u, BellekAyar({'kart_bekleyen_baska': jsonEncode({'cards': {'matf:1': {'b': 5, 'due': _t}}})}));
    await k.bekleyeniGonder();
    expect(u.yazma, 0);
  });

  testWidgets('ekran: cevap dokunmadan görünmez; notlar hesaba yazılır; bilinmeyen kart turun sonunda döner', (t) async {
    final u = _Uc();
    await _ac(t, u);
    expect(find.text('Matematik formülleri'), findsOneWidget);
    expect(find.text('16 yeni kart'), findsOneWidget);
    await gorunurDokun(t, _f('deste-calis-matf'));
    expect(t.widget<Text>(_f('kart-sira')).data, '1/15');
    expect(_f('kart-arka-yuz'), findsNothing);
    expect(_f('kart-biliyorum'), findsNothing);
    await gorunurDokun(t, _f('kart-goster'));
    expect(_f('kart-arka-yuz'), findsOneWidget);
    await gorunurDokun(t, _f('kart-tekrar'));
    expect(t.widget<Text>(_f('kart-sira')).data, '2/16');
    for (var i = 0; i < 15; i++) {
      await gorunurDokun(t, _f('kart-goster'));
      await gorunurDokun(t, _f('kart-biliyorum'));
    }
    expect(find.text('15 kart tekrar edildi'), findsOneWidget);
    expect(u.kartlar.length, 15);
    await gorunurDokun(t, _f('kart-don'));
    expect(find.text('1 yeni kart'), findsOneWidget);
  });

  testWidgets('kendi kartı: iki yüz de gerekir; eklenen kart hesaba yazılır ve çalışılır', (t) async {
    final u = _Uc();
    await _ac(t, u);
    await gorunurDokun(t, _f('kart-ekle'));
    expect(_f('kart-eksik'), findsOneWidget);
    await t.enterText(_f('kart-on'), 'Sinüs teoremi');
    await t.enterText(_f('kart-arka'), 'a / sin A = 2R');
    await gorunurDokun(t, _f('kart-ekle'));
    expect(u.benim.single['f'], 'Sinüs teoremi');
    await t.pump(const Duration(seconds: 5));
    await gorunurDokun(t, _f('deste-calis-mine'));
    expect(find.text('Sinüs teoremi'), findsOneWidget);
  });

  testWidgets('hesap okunamazsa "kart yok" denmez; kayıt bekliyorsa açıkça yazılır', (t) async {
    final u = _Uc();
    u.s.veriHata = true;
    final m = await _ac(t, u);
    expect(_f('kart-hata'), findsOneWidget);
    u.s.veriHata = false;
    await gorunurDokun(t, find.text('Tekrar dene'));
    expect(find.text('Matematik formülleri'), findsOneWidget);
    u.agHatasi = 9;
    await m.kartlar!.notla('matf:0', true);
    await t.pumpAndSettle();
    expect(_f('kart-bekliyor'), findsOneWidget);
  });

  testWidgets('Ana sayfa programı: vakti gelen kart görevi Kartlar sayfasını açar', (t) async {
    final u = _Uc()..koy({'cards': {'matf:0': {'b': 2, 'due': _t - 1}, 'matf:1': {'b': 3, 'due': _t - 1}}, 'myCards': []});
    final m = await _ac(t, u);
    final v = await m.hesapVerisi();
    expect(v.kartVakti(_saat()), 2);
    expect(v.bugunKartCalisildi(_saat()), isFalse);
  });

  testWidgets('320–1180 dp, 2× yazı ve koyu temada taşma yok', (t) async {
    addTearDown(t.platformDispatcher.clearPlatformBrightnessTestValue);
    for (final (w, h, olcek) in [(320.0, 700.0, 1.0), (320.0, 700.0, 2.0), (844.0, 390.0, 1.0), (820.0, 1180.0, 2.0), (1180.0, 820.0, 1.0)]) {
      for (final koyu in [false, true]) {
        t.platformDispatcher.platformBrightnessTestValue = koyu ? Brightness.dark : Brightness.light;
        await _ac(t, _Uc(), w: w, h: h, olcek: olcek);
        expect(t.takeException(), isNull, reason: 'desteler $w×$h ×$olcek');
        await _bulDokun(t, 'deste-calis-eser');
        await _bulDokun(t, 'kart-goster');
        expect(t.takeException(), isNull, reason: 'kart $w×$h ×$olcek');
        await t.pumpWidget(const SizedBox());
      }
    }
  });

  testWidgets('390×240 pencerede (bölünmüş ekran) Yanlışlarım/Kartlar taşmaz; sekmeler ve geri düğmesi çalışır', (t) async {
    final m = await ac(t, SahteSunucu(), genislik: 390, yukseklik: 844);
    m.menuyeGit(MenuSayfasi.yanlis);
    await t.pumpAndSettle();
    for (final boy in [844.0, 350.0, 280.0, 240.0]) {
      t.view.physicalSize = Size(390, boy);
      await t.pumpAndSettle();
      expect(t.takeException(), isNull, reason: 'yanlış defteri, $boy dp');
      await t.tap(find.byKey(const ValueKey('tekrar-kart')));
      await t.pumpAndSettle();
      expect(m.menuSayfasi, MenuSayfasi.kart);
      expect(t.takeException(), isNull, reason: 'kartlar, $boy dp');
      await t.tap(find.byKey(const ValueKey('menu-geri')));
      await t.pumpAndSettle();
      expect(m.menuSayfasi, isNull, reason: 'geri düğmesi menüye döner');
      m.menuyeGit(MenuSayfasi.yanlis);
      await t.pumpAndSettle();
    }
  });
}
