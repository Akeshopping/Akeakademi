// GERÇEK UÇTAN UCA TEST · mobil yarısı. Uygulama, gerçek HTTP ile YALITILMIŞ test sunucusuna (tests/uctan-uca/sunucu.mjs: gerçek functions/ kodu, bellekte boş veritabanı) bağlanır; öbür yarı
// (tests/uctan-uca/web.mjs) aynı yapay hesapta gerçek siteyi çalıştırır. Sahte sunucu KULLANILMAZ. Production adresinde çalışmaz: adres yalnız 10.0.2.2 ya da 127.0.0.1 olabilir.
// Çalıştırma: mobile/tool/uctan_uca.sh (emülatörü açılmış CI işi)
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/gelisim_kurallari.dart';
import 'package:ake_akademi/veri/hesap_verisi.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:integration_test/integration_test.dart';

import '../test/destek/kaydirici_secici.dart';
import 'hata_kaydi.dart';

const _adres = String.fromEnvironment('AKE_API');
const _eposta = 'uctanuca@ornek.com';

Finder _k(String k) => find.byKey(ValueKey(k));
void _yaz(String s) => print(s); // ignore: avoid_print

/// Test sunucusunun kumandası (yalnız test sunucusunda vardır).
Future<dynamic> _kumanda(String ad, [Map<String, String> p = const {}]) async {
  final c = HttpClient();
  try {
    final i = await c.getUrl(Uri.parse('$_adres/__test/$ad').replace(queryParameters: p.isEmpty ? null : p));
    final y = await i.close();
    expect(y.statusCode, 200, reason: 'test sunucusu: $ad');
    return jsonDecode(await y.transform(utf8.decoder).join());
  } finally {
    c.close();
  }
}

Future<void> _asamaBekle(String ad) async {
  for (var i = 0; i < 24; i++) {
    if ((await _kumanda('bekle', {'ad': ad}) as Map)['geldi'] == true) return;
  }
  fail('site aşaması gelmedi: $ad');
}

Finder _anaKaydirici() {
  final l = sayfaKaydiricilari().evaluate().where((e) {
    final p = ((e as StatefulElement).state as ScrollableState).position;
    return p.axis == Axis.vertical && p.hasContentDimensions && p.hasViewportDimension;
  }).toList();
  if (l.isEmpty) return sayfaKaydiriciSon();
  double boy(Element e) => ((e as StatefulElement).state as ScrollableState).position.viewportDimension;
  final son = l.reduce((a, b) => boy(b) >= boy(a) ? b : a);
  return find.byElementPredicate((e) => e == son, description: 'ana dikey kaydırıcı');
}

extension on WidgetTester {
  Future<void> otur([int adim = 6]) async {
    for (var i = 0; i < adim; i++) {
      await Future<void>.delayed(const Duration(milliseconds: 40));
      await pump(const Duration(milliseconds: 80));
    }
  }

  Future<bool> gelir(Finder f, {int sn = 20}) async {
    for (var i = 0; i < sn * 8 && f.evaluate().isEmpty; i++) {
      await otur(1);
    }
    return f.evaluate().isNotEmpty;
  }

  Future<void> gelsin(Finder f, {int sn = 25, String? ad}) async => expect(await gelir(f, sn: sn), isTrue, reason: '${ad ?? f} ekrana gelmedi');

  Future<void> gorun(Finder f, {String? ad}) async {
    await gelir(f, sn: 3);
    for (final yon in [220.0, -220.0]) {
      if (f.evaluate().isNotEmpty) break;
      try {
        await scrollUntilVisible(f, yon, scrollable: _anaKaydirici(), maxScrolls: 60);
      } catch (_) {/* öbür yön denenir */}
    }
    await gelsin(f, ad: ad);
    await ensureVisible(f.first);
    await otur(4);
  }

  Future<void> bas(Finder f, {String? ad}) async {
    await gorun(f, ad: ad);
    for (var i = 0; i < 40 && f.hitTestable().evaluate().isEmpty; i++) {
      await otur(1);
      if (i % 10 == 9) await ensureVisible(f.first);
    }
    expect(f.hitTestable(), findsWidgets, reason: '${ad ?? f} dokunulabilir değil');
    await tap(f.hitTestable().first);
    await otur();
  }

  Future<void> metin(String anahtar, String deger) async {
    await bas(_k(anahtar));
    await enterText(_k(anahtar), deger);
    await otur(8);
    expect(widget<TextField>(_k(anahtar)).controller!.text, deger);
    FocusManager.instance.primaryFocus?.unfocus();
    await otur(6);
  }
}

/// Cihazın güvenli deposu. İmzasız iOS SİMÜLATÖRÜ -34018 verirse oturum bu koşuda bellekte tutulur ve günlüğe yazılır (güvenli depo o ortamda sınanmış SAYILMAZ).
OturumDeposu _depo = GuvenliDepo();
Future<void> _depoSec() async {
  try {
    await GuvenliDepo().sil();
    await GuvenliAyar().yaz('uctan_uca', '1');
  } catch (e) {
    if (!(Platform.isIOS && Platform.environment.containsKey('SIMULATOR_UDID') && '$e'.contains('34018'))) rethrow;
    _depo = BellekDeposu();
    _yaz('AKE_UCTAN|güvenli depo YAPILMADI: imzasız simülatör');
  }
}

/// Uygulamayı baştan kurar: yeni model, yeni bağlantı, cihazın güvenli deposundaki oturum (uygulamanın kapanıp açılması gibi).
Future<UygulamaModeli> _ac(WidgetTester t) async {
  await t.pumpWidget(const SizedBox());
  final api = AkeApi(taban: _adres, istemci: http.Client(), depo: _depo, yenidenDenemeBekleme: const Duration(milliseconds: 400));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.otur(12);
  return m;
}

Future<void> _giris(WidgetTester t, {bool yanlisKod = false}) async {
  if (_k('giris-baslat').evaluate().isNotEmpty) await t.bas(_k('giris-baslat'));
  await t.metin('giris-eposta', _eposta);
  await _kumanda('beklemesiz', {'eposta': _eposta});
  await t.bas(_k('giris-kod-gonder'));
  await t.gelsin(_k('giris-kod'), ad: 'kod alanı');
  final kod = (await _kumanda('kod', {'eposta': _eposta}) as Map)['kod'] as String;
  expect(kod, hasLength(8));
  if (yanlisKod) {
    await t.metin('giris-kod', kod == '11111111' ? '22222222' : '11111111');
    await t.bas(_k('giris-dogrula'));
    await t.otur(10);
    expect(_k('sekme-0'), findsNothing, reason: 'yanlış kod girmemeli');
  }
  await t.metin('giris-kod', kod);
  await t.bas(_k('giris-dogrula'));
  await t.gelsin(_k('sekme-0'), ad: 'ana sayfa');
}

String _duz(String s) => s.replaceAll(RegExp(r'\s+'), ' ').trim();

void main() {
  final b = IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  b.framePolicy = LiveTestWidgetsFlutterBindingFramePolicy.fullyLive;

  Future<void> not(String k, Object v) => _kumanda('not', {'k': k, 'v': jsonEncode(v)});
  Future<Map> veri(String alan) async => ((await _kumanda('veri', {'eposta': _eposta})) as Map)[alan] as Map? ?? {};
  var sonAdim = 'başlangıç';
  void adim(String s) => _yaz('AKE_UCTAN|${sonAdim = s}');

  Future<void> senaryo(WidgetTester t) async {
    final u = Uri.parse(_adres);
    expect(['10.0.2.2', '127.0.0.1'].contains(u.host) && u.scheme == 'http', isTrue, reason: 'yalnız yalıtılmış yerel sunucu');
    await _depoSec();
    await _asamaBekle('web-hazir');
    final web = ((await _kumanda('not')) as Map)['web'] as Map, yanlisWeb = web['W'] as String, gorevWeb = web['gorev'] as String;

    // 1 · giriş ve sitede yazılanlar
    var m = await _ac(t);
    await _giris(t, yanlisKod: true);
    adim('giriş tamam');
    m.menuyeGit(null);
    final profil = await t.gelir(find.textContaining('günde 60 soru')) && find.textContaining('Eşit Ağırlık').evaluate().isNotEmpty && find.textContaining('450 puan').evaluate().isNotEmpty;
    m.menuyeGit(MenuSayfasi.plan);
    await t.gorun(_k('gorev-$gorevWeb'), ad: 'sitede eklenen görev');
    final plan = find.text('Web görevi').evaluate().isNotEmpty;
    m.menuyeGit(MenuSayfasi.yanlis);
    await t.gorun(_k('defter-$yanlisWeb'), ad: 'sitede yapılan yanlış');
    adim('profil=$profil plan=$plan defter=true');

    // 2 · uygulamada değişiklik
    await t.bas(_k('defter-ogrendim-$yanlisWeb'));
    m.menuyeGit(MenuSayfasi.plan);
    await t.bas(find.descendant(of: _k('gorev-$gorevWeb'), matching: find.text('Web görevi')));
    await t.bas(_k('plan-ekle'));
    await t.metin('gorev-metin', 'Mobil görevi');
    await t.bas(_k('gorev-kaydet'));
    await t.gorun(find.text('Mobil görevi'));
    adim('plan ve defter değişti');

    // 3 · üç soru: ilki yanlış, ikincisi doğru, üçüncüsünün yanıtı yolda kaybolur
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 3, ders: 'biyoloji')));
    final sorular = <Map<String, Object?>>[];
    var ids = <dynamic>[];
    for (var i = 0; i < 40 && ids.length != 3; i++) {
      await t.otur(4);
      ids = ((await _kumanda('oturum', {'eposta': _eposta})) as Map)['sorular'] as List;
    }
    expect(ids, hasLength(3), reason: 'sunucuda üç soruluk oturum açılmalı');
    for (var i = 0; i < 3; i++) {
      final id = ids[i] as String;
      final q = await _kumanda('soru', {'id': id}) as Map, o = (q['o'] as List).cast<String>(), a = q['a'] as int, dogruMu = i > 0, sec = dogruMu ? a : (a + 1) % 5;
      Finder sik(int j) => find.text(_duz(o[j]), findRichText: true);
      final siklar = <String>[], yer = <(double, double, int)>[];
      for (var j = 0; j < 5; j++) {
        await t.gorun(sik(j), ad: 'soru $id şık ${o[j]}');
        siklar.add(_duz(o[j]));
        final p = t.getTopLeft(sik(j).first), k = Scrollable.maybeOf(t.element(sik(j).first))?.position.pixels ?? 0;
        yer.add((p.dy + k, p.dx, j));
      }
      yer.sort((x, y) => (x.$1 - y.$1).abs() > 2 ? x.$1.compareTo(y.$1) : x.$2.compareTo(y.$2));
      final harf = 'ABCDE'[yer.indexWhere((x) => x.$3 == a)];
      if (i == 2) await _kumanda('kes', {'kim': 'mobil', 'yol': r'/soru/cevap$', 'm': 'POST', 'tur': 'yanit'});
      await t.bas(sik(sec));
      await t.bas(find.text('Cevapla'));
      for (var k = 0; k < 8 && !await t.gelir(_k('geri-dogru'), sn: 6); k++) {
        final d = find.text('Tekrar dene').evaluate().isNotEmpty ? find.text('Tekrar dene') : find.text('Cevapla');
        if (d.evaluate().isNotEmpty) await t.bas(d); // öğrenci gibi yeniden dener
      }
      await t.gorun(_k('geri-dogru'));
      final geri = _duz(t.widget<Text>(_k('geri-dogru')).data!);
      expect(geri, 'Doğru cevap: $harf) ${_duz(o[a])}', reason: 'gösterilen harf ekrandaki sıraya, metin kaynağa uymalı ($id)');
      sorular.add({'id': id, 'dogru': dogruMu, 'siklar': siklar, 'dogruMetin': _duz(o[a]), 'harf': harf});
      adim('soru ${i + 1}: $id · $geri');
      await t.bas(i < 2 ? find.text('Sonraki soru') : find.text('Bitir'));
    }
    final yanlisim = sorular.first['id']! as String;
    for (var i = 0; i < 100 && (((await veri('mistakes'))['mistakes'] as Map?) ?? {})[yanlisim] == null; i++) {
      await t.otur(3);
    }
    Navigator.of(t.element(find.byType(Scaffold).last)).popUntil((r) => r.isFirst);
    m.menuyeGit(MenuSayfasi.gelisim);
    await t.otur(8);
    m.menuyeGit(MenuSayfasi.yanlis);
    await t.gorun(_k('defter-$yanlisim'), ad: 'uygulamadaki yanlış defterde');
    await not('mobil1', {'profil': profil, 'plan': plan, 'defter': true, 'sorular': sorular});
    await _kumanda('koy', {'ad': 'mobil-1'});

    // 4 · aynı anda düzenleme ve bağlantı kesikken görev ekleme
    await _asamaBekle('web-2');
    m.menuyeGit(MenuSayfasi.ayarlar);
    await t.metin('profil-puan', '480');
    await _kumanda('koy', {'ad': 'mobil-ayni-an'});
    await _asamaBekle('web-ayni-an');
    await t.bas(_k('profil-kaydet'));
    await t.otur(20);
    m.menuyeGit(MenuSayfasi.plan);
    await t.gorun(find.text('Mobil görevi'));
    await t.bas(_k('plan-ekle'));
    await t.metin('gorev-metin', 'Kesikte eklenen');
    await _kumanda('baglanti', {'kim': 'mobil', 'acik': '0'});
    await t.bas(_k('gorev-kaydet'));
    await t.gelsin(_k('gorev-hata'), sn: 60, ad: 'bağlantı uyarısı');
    expect(t.widget<TextField>(_k('gorev-metin')).controller!.text, 'Kesikte eklenen', reason: 'yazılan görev kaybolmamalı');
    await _kumanda('baglanti', {'kim': 'mobil', 'acik': '1'});
    await t.bas(_k('gorev-kaydet'));
    await t.gorun(find.text('Kesikte eklenen'));
    for (var i = 0; i < 60 && ((await veri('profile'))['profile'] as Map)['hedefPuan'] != 480; i++) {
      await t.otur(3);
    }
    adim('aynı anda düzenleme ve kesik bağlantı tamam');
    await _kumanda('koy', {'ad': 'mobil-2'});

    // 4b · Aşama 2: kartlar uygulamada çalışılır; seri, ısı haritası, zayıf konu, net tahmini ve rozetler uygulamanın kendi koduyla hesaplanıp siteyle karşılaştırılır
    await _asamaBekle('web-4');
    for (final deste in ['mine', 'fizf']) {
      m.menuyeGit(null);
      m.menuyeGit(MenuSayfasi.kart);
      await t.bas(_k('deste-calis-$deste'), ad: 'deste $deste');
      await t.gelsin(_k('kart-on-yuz'));
      if (deste == 'mine') expect(find.text('Sinüs teoremi'), findsOneWidget, reason: 'sitede eklenen kart');
      await t.bas(_k('kart-goster'));
      await t.bas(_k('kart-biliyorum'));
      Navigator.of(t.element(find.byType(Scaffold).last)).popUntil((r) => r.isFirst);
      await t.otur(6);
      for (var i = 0; i < 80; i++) {
        final k = ((await veri('cards'))['cards'] as Map?) ?? {};
        if (k.entries.any((e) => deste == 'mine' ? '${e.key}'.startsWith('m:') && (e.value as Map)['b'] == 2 : '${e.key}'.startsWith('fizf:'))) break;
        await t.otur(3);
      }
    }
    adim('kartlar çalışıldı');
    m.menuyeGit(MenuSayfasi.gelisim);
    for (final k in ['seri-gun', 'tahmin-TYT', 'gelisim-isi', 'rozet-sayi']) {
      await t.gorun(_k(k), ad: 'gelişim: $k');
    }
    final v = await m.hesapVerisi(), simdi = m.saat(), seri = seriHesapla(v.gunluk, simdi), p = v;
    expect(t.widget<Text>(_k('rozet-sayi')).data, '${v.rozetler.length}/17 rozet');
    List<String> sirala(Iterable<String> l) => l.toList()..sort();
    await not('mobil4', {
      'profil': [p.ad, p.alan, p.hedefPuan, p.gunlukHedef].join('|'),
      'plan': sirala(v.plan.map((g) => [g.id, g.metin, g.gun, g.bitti].join('|'))),
      'defter': sirala(v.defter.map((y) => [y.id, y.kac, y.ogrenildi].join('|'))),
      'kart': sirala(v.kartlar.entries.map((e) => [e.key, e.value.kutu, e.value.vade].join('|'))),
      'kendi': [for (final c in (((await veri('cards'))['myCards'] as List?) ?? []).cast<Map>()) '${c['f']}|${c['b']}'],
      'rozet': sirala(v.rozetler),
      'seri': [seri.gun, seri.korunan.join(','), seri.korumaHazir].join('|'),
      'konu': sirala(v.konular.map((k) => ['${k.ders}|${k.konu}', k.cozulen, k.yuzde, 'h${isiBasamagi(k.cozulen == 0 ? null : k.yuzde)}'].join('|'))),
      'zayif': sirala(zayifKonular(v.konular).map((k) => '${k.ders}|${k.konu}')),
      'tahmin': [for (final x in netTahmini(v.denemeler, v.sinavTarihi, simdi)) [x.tur, x.adet, x.tam, x.simdi, x.tahmin, x.hafta, x.yeter]],
    });
    adim('gelişim, rozet ve kart karşılaştırması gönderildi');
    await _kumanda('koy', {'ad': 'mobil-4'});

    // 5 · uygulama kapanıp açılınca oturum durur; sunucu oturumu düşürünce yeniden giriş istenir, veri aynı kalır
    m = await _ac(t);
    await t.gelsin(_k('sekme-0'), ad: 'yeniden açılışta oturum');
    m.menuyeGit(MenuSayfasi.plan);
    await t.gorun(find.text('Kesikte eklenen'));
    const kalici = true;
    adim('uygulama yeniden açıldı, oturum ve veri duruyor');
    await _kumanda('koy', {'ad': 'mobil-kalici'}); // site oturumu ancak bundan sonra düşürür
    await _asamaBekle('oturum-dustu');
    m.menuyeGit(MenuSayfasi.gelisim);
    await t.otur(6);
    m.menuyeGit(MenuSayfasi.yanlis);
    await t.gelsin(find.textContaining('süresi doldu'), sn: 40, ad: 'oturum süresi doldu uyarısı');
    await _asamaBekle('web-3');
    await _giris(t);
    m.menuyeGit(MenuSayfasi.yanlis);
    await t.gorun(_k('defter-$yanlisim'));
    m.menuyeGit(MenuSayfasi.plan);
    await t.gelsin(find.byType(Scaffold));
    final sunucudaki = (((await veri('plan'))['plan'] as Map)['tasks'] as List).cast<Map>();
    final gorulen = <String>[];
    for (final g in sunucudaki) {
      await t.bas(_k('plan-gun-${g['day']}'));
      await t.gorun(_k('gorev-${g['id']}'), ad: 'görev ${g['text']}');
      expect(find.descendant(of: _k('gorev-${g['id']}'), matching: find.text(g['text'] as String)), findsOneWidget);
      gorulen.add(g['text'] as String);
    }
    await not('mobil3', {'kalici': kalici, 'yeniden': true, 'gorevler': gorulen});
    await _depo.sil();
  }

  testWidgets('site ile uygulama aynı hesapta', (t) async {
    final birak = hataYeriniYaz(_yaz, () => 'son biten: $sonAdim');
    try {
      await senaryo(t);
      expect(t.takeException(), isNull, reason: 'taşma ya da çizim hatası');
      adim('TAMAM');
      await _kumanda('koy', {'ad': 'mobil-3'});
    } catch (h, iz) {
      adim('KALDI|${'$h'.replaceAll('\n', ' ')} · ${'$iz'.split('\n').where((x) => x.contains('uctan_uca_test')).take(4).join(' ← ')}');
      rethrow;
    } finally {
      birak();
    }
  }, timeout: const Timeout(Duration(minutes: 30)));
}
