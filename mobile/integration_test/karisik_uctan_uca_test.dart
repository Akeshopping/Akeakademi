// GERÇEK UÇTAN UCA · karışık test, uygulama yarısı. Ana sayfadaki düğmeden başlar; gerçek HTTP ile YALITILMIŞ sunucuya (tests/uctan-uca/karisik.mjs: gerçek functions/ kodu, bellekte veritabanı) bağlanır.
// Aynı yapay hesapta site de aynı testi açar; sonuçlar veritabanından okunur. Sahte sunucu yoktur, Production adresinde çalışmaz.
// Kip sunucudan okunur: tam · eski-uygulama · eski-sunucu. Yalnız iki sürümde de bulunan arayüz kullanılır: aynı dosya önceki uygulama sürümüyle de derlenir.
// Çalıştırma: SENARYO=karisik mobile/tool/uctan_uca.sh (Android emülatörü) · mobile/tool/uctan_uca_ios.sh (iPhone simülatörü)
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
import 'package:http/http.dart' as http;
import 'package:integration_test/integration_test.dart';

import '../test/destek/kaydirici_secici.dart';
import 'hata_kaydi.dart';

const _adres = String.fromEnvironment('AKE_API');
Finder _k(String k) => find.byKey(ValueKey(k));
void _yaz(String s) => print(s); // ignore: avoid_print
final _dugme = _k('rota-odagi-eylem');

Future<Map<String, dynamic>> _kumanda(String ad, [Map<String, String> p = const {}]) async {
  final c = HttpClient();
  try {
    final y = await (await c.getUrl(Uri.parse('$_adres/__test/$ad').replace(queryParameters: p.isEmpty ? null : p))).close();
    expect(y.statusCode, 200, reason: 'test sunucusu: $ad');
    return jsonDecode(await y.transform(utf8.decoder).join()) as Map<String, dynamic>;
  } finally {
    c.close();
  }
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


class _Hesap {
  final String eposta;
  final BellekDeposu depo = BellekDeposu();
  final BellekAyar ayar = BellekAyar({'acilis': 'kapali'});
  _Hesap(this.eposta);
}

String _duz(String s) => s.replaceAll(RegExp(r'\s+'), ' ').trim();

void main() {
  final b = IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  b.framePolicy = LiveTestWidgetsFlutterBindingFramePolicy.fullyLive;
  var sonAdim = 'başlangıç', kotu = 0;
  void adim(String s) => _yaz('AKE_UCTAN|${sonAdim = s}');
  Future<void> dene(String ad, bool ok, [Object? ek]) async {
    if (!ok) kotu++;
    adim('${ok ? 'geçti' : 'DÜŞTÜ'}: $ad${ok ? '' : ' · $ek'}');
    await _kumanda('dene', {'ad': ad, 'ok': ok ? '1' : '0', 'ek': ok ? '' : '$ek'.substring(0, '$ek'.length.clamp(0, 1500))});
  }

  /// Uygulamanın kapanıp açılması: aynı cihaz kayıtları, yeni model.
  Future<UygulamaModeli> ac(WidgetTester t, _Hesap h) async {
    await t.pumpWidget(const SizedBox());
    final api = AkeApi(taban: _adres, istemci: http.Client(), depo: h.depo, yenidenDenemeBekleme: const Duration(milliseconds: 400));
    final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: h.ayar);
    await m.baslat();
    await t.pumpWidget(AkeUygulamasi(model: m));
    await t.otur(12);
    return m;
  }

  /// Hesap sitede açılır; öğrenci sabah uygulamaya girer (günün iki konusu seçilir), konuları bitirir ve uygulamayı yeniden açar.
  Future<UygulamaModeli> gunSonu(WidgetTester t, _Hesap h, String alan, {bool paket = false}) async {
    final web = (await _kumanda('profil', {'eposta': h.eposta, 'alan': alan, 'paket': paket ? '1' : '0'}))['konular'];
    await ac(t, h);
    if (_k('giris-baslat').evaluate().isNotEmpty) await t.bas(_k('giris-baslat'));
    await t.metin('giris-eposta', h.eposta);
    await _kumanda('beklemesiz', {'eposta': h.eposta});
    await t.bas(_k('giris-kod-gonder'));
    await t.gelsin(_k('giris-kod'), ad: 'kod alanı');
    await t.metin('giris-kod', (await _kumanda('kod', {'eposta': h.eposta}))['kod'] as String);
    await t.bas(_k('giris-dogrula'));
    await t.gelsin(_k('sekme-0'), ad: 'ana sayfa');
    String? g;
    for (var i = 0; i < 160 && (g = await h.ayar.oku('gun_konulari')) == null; i++) {
      await t.otur(1);
    }
    final konular = (jsonDecode(g ?? '{"w":[]}') as Map)['w'];
    await dene('$alan: günün iki konusu sitede ve uygulamada aynı', jsonEncode(konular) == jsonEncode(web), '$konular / $web');
    await _kumanda('gunBitir', {'eposta': h.eposta, 'konular': jsonEncode(konular)});
    final m = await ac(t, h);
    await t.gelsin(find.text('Sırada karışık test'), ad: 'öneriler bitti kartı');
    return m;
  }

  String kart(WidgetTester t) => t.widget<Text>(_k('rota-odagi-sirada')).data!;
  Future<Map<String, dynamic>> durum(_Hesap h) => _kumanda('durum', {'eposta': h.eposta});
  List<Map> oturumlar(Map<String, dynamic> d) => (d['oturumlar'] as List).cast<Map>();
  Future<void> geri(WidgetTester t) async {
    Navigator.of(t.element(find.byType(SoruEkrani))).pop();
    await t.otur(10);
    await t.gelsin(_dugme, ad: 'ana düğme');
  }

  /// "Başla · N soru hakkı" düğmesindeki sayı; bildirim yoksa null.
  int? gosterilen(WidgetTester t) {
    final f = find.textContaining(RegExp(r'^Başla · \d+ soru hakkı$'));
    return f.evaluate().isEmpty ? null : int.parse(RegExp(r'\d+').firstMatch(t.widget<Text>(f.first).data!)![0]!);
  }

  Future<void> hizliCift(WidgetTester t, Finder f) async {
    await t.gorun(f);
    final p = t.getCenter(f.hitTestable().first);
    await t.tapAt(p);
    await t.tapAt(p);
    await t.otur(10);
  }

  Future<void> cevapla(WidgetTester t, String id) async {
    final o = ((await _kumanda('soru', {'id': id}))['o'] as List).cast<String>();
    await t.bas(find.text(_duz(o[0]), findRichText: true), ad: 'şık ${o[0]}');
    await t.bas(find.text('Cevapla'));
    await t.gelsin(_k('geri-dogru'), ad: 'cevap sonucu');
  }

  Future<void> siradanTest(WidgetTester t, UygulamaModeli m, _Hesap h) async {
    final once = (await durum(h))['hak'] as int;
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 5, ders: 'turkce')));
    await t.gelsin(_k('hak-bildirimi'));
    final n = gosterilen(t);
    await t.bas(find.text('Başla · $n soru hakkı'));
    final acildi = await t.gelir(find.text('Soru 1 / 5'));
    final d = await durum(h);
    await dene('ders seçerek başlayan olağan test açılıyor; gösterilen $n hak, düşen ${once - (d['hak'] as int)}', acildi && n == 5 && once - (d['hak'] as int) == 5 && oturumlar(d).length == 1, d);
    await geri(t);
  }

  Future<void> uyum(WidgetTester t, String kip) async {
    final h = _Hesap('uyum@ornek.com'), m = await gunSonu(t, h, 'DIL');
    await t.bas(_dugme);
    await t.otur(20);
    if (kip == 'eski-uygulama') {
      final d = await durum(h);
      await dene('eski uygulama + yeni sunucu: ana düğme eskisi gibi Soru Çöz sekmesini açıyor, hak düşmüyor', find.byType(SoruEkrani).evaluate().isEmpty && m.sekme == 1 && d['hak'] == 20 && oturumlar(d).isEmpty, 'sekme ${m.sekme} · $d');
      await _kumanda('goruntu', {'ad': 'uyum-eski-uygulama'});
      m.sekmeGit(0);
      await t.otur(10);
    } else {
      await t.gelsin(_k('hak-bildirimi'));
      final n = gosterilen(t);
      await t.bas(find.text('Başla · $n soru hakkı'));
      final hata = await t.gelir(find.text('Sorular açılamadı'), sn: 40);
      final metin = [for (final e in find.descendant(of: find.byType(SoruEkrani), matching: find.byType(Text)).evaluate()) (e.widget as Text).data ?? ''].join(' | '), d = await durum(h);
      await _kumanda('goruntu', {'ad': 'uyum-eski-sunucu'});
      await _kumanda('bilgi', {'ad': 'yeni uygulama + eski sunucu ekranı: $metin'});
      await dene('yeni uygulama + eski sunucu: karışık test AÇILMIYOR, hata ekranı çıkıyor; hak ve oturum değişmiyor', hata && d['hak'] == 20 && oturumlar(d).isEmpty, d);
      await t.bas(find.text('Geri dön'));
      await t.gelsin(_dugme, ad: 'ana düğme');
    }
    await siradanTest(t, m, h);
  }

  Future<void> tam(WidgetTester t) async {
    // 1 · beş alan: aynı hesapta uygulama ve site, 20 soruluk ders dağılımı
    for (final (ad, alan) in [('Dil', 'DIL'), ('Sayısal', 'SAY'), ('Eşit Ağırlık', 'EA'), ('Sözel', 'SOZ'), ('Alan seçilmemiş', '')]) {
      final h = _Hesap('alan-${alan.isEmpty ? 'yok' : alan.toLowerCase()}@ornek.com');
      await gunSonu(t, h, alan, paket: true);
      final k = kart(t);
      await t.bas(_dugme);
      await t.gelsin(find.text('Soru 1 / 20'), ad: '$ad: 20 soruluk test');
      await dene('$ad: paketli hesapta hak bildirimi yok', gosterilen(t) == null);
      if (alan == 'DIL') await _kumanda('goruntu', {'ad': 'dil-karisik'});
      await _kumanda('dagilim', {'eposta': h.eposta, 'alan': alan, 'ad': ad, 'kart': k});
    }

    // 2 · ücretsiz Dil öğrencisi, az stok: site ile aynı sorular, gösterilen hak = düşen hak
    final h = _Hesap('ucretsiz@ornek.com');
    await gunSonu(t, h, 'DIL');
    final stok = await _kumanda('stokAzalt');
    await _kumanda('siteCoz', {'eposta': h.eposta, 'mat': (stok['mat'] as List)[0] as String, 'ing': (stok['ingilizce'] as List)[0] as String});
    final site = await _kumanda('siteBildirim', {'eposta': h.eposta});
    await ac(t, h);
    await t.gelsin(find.text('Sırada karışık test'));
    var once = await durum(h);
    await t.bas(_dugme);
    await t.gelsin(_k('hak-bildirimi'));
    var n = gosterilen(t);
    await _kumanda('goruntu', {'ad': 'hak-bildirimi'});
    await dene('az stokta iki tarafın gösterdiği hak aynı: uygulama $n, site "${site['dugme']}"', n == 7 && site['dugme'] == 'Başla · 7 soru hakkı');
    await dene('onaydan önce sunucuya istek gitmedi, hak düşmedi', jsonEncode(await durum(h)) == jsonEncode(once));
    await t.bas(find.text('Vazgeç'));
    await dene('hak bildiriminde vazgeçince oturum yok, hak aynı', jsonEncode(await durum(h)) == jsonEncode(once) && find.byType(SoruEkrani).evaluate().isEmpty);

    // 3 · hızlı çift dokunuş: ana düğmede ve "Başla"da
    await hizliCift(t, _dugme);
    await t.gelsin(_k('hak-bildirimi'));
    final ekran = find.byType(SoruEkrani, skipOffstage: false).evaluate().length;
    await hizliCift(t, find.text('Başla · $n soru hakkı'));
    await t.gelsin(find.text('Soru 1 / 7'));
    await t.otur(15);
    var d = await durum(h);
    final o1 = oturumlar(d).first;
    await dene('çift dokunuş: tek ekran, tek istek, veritabanında tek oturum; gösterilen $n, düşen ${(once['hak'] as int) - (d['hak'] as int)}',
        ekran == 1 && (d['istek'] as int) - (once['istek'] as int) == 1 && oturumlar(d).length == 1 && o1['hak'] == n && (once['hak'] as int) - (d['hak'] as int) == n, d);
    final ids = [for (final q in o1['sorular'] as List) (q as Map)['id'] as String];
    await dene('az stokta uygulamaya gelen sorular sitenin seçtikleriyle birebir aynı (çözülmüş ve bildirilen yok, fenle doldurulmadı)', jsonEncode([...ids]..sort()) == jsonEncode(site['idler']), '$ids / ${site['idler']}');

    // 4 · yarım test
    await cevapla(t, ids.first);
    await geri(t);
    once = await durum(h);
    await dene('yarım testin ilk cevabı sunucuda', (oturumlar(once).first['sorular'] as List).where((q) => (q as Map)['secim'] != null).length == 1, once);
    await hizliCift(t, _dugme);
    await t.gelsin(_k('yarim-test'));
    await _kumanda('goruntu', {'ad': 'yarim-test'});
    await dene('yarım test penceresi bir tane, üç seçenekli', _k('yarim-test').evaluate().length == 1 && ['Vazgeç', 'Eskisine devam et', 'Yenisini başlat'].every((x) => find.text(x).evaluate().length == 1));
    await t.bas(_k('yarim-vazgec'));
    await dene('Vazgeç: oturum, cevap ve hak aynen kaldı', jsonEncode(await durum(h)) == jsonEncode(once) && find.byType(SoruEkrani).evaluate().isEmpty);
    await t.bas(_dugme);
    await t.bas(_k('yarim-eski'));
    await t.gelsin(find.text('Soru 2 / 7'), ad: 'eski test ikinci soruda');
    await dene('Eskisine devam et: aynı oturum cevabıyla açıldı, hak düşmedi', jsonEncode(await durum(h)) == jsonEncode(once));
    await geri(t);
    await t.bas(_dugme);
    await t.bas(_k('yarim-yeni'));
    await t.gelsin(_k('hak-bildirimi'));
    n = gosterilen(t);
    await dene('Yenisini başlat: önce hak gösterildi ($n), henüz düşmedi', n == 7 && jsonEncode(await durum(h)) == jsonEncode(once));
    await hizliCift(t, find.text('Başla · $n soru hakkı'));
    await t.gelsin(find.text('Soru 1 / $n'));
    d = await durum(h);
    await dene('yeni test açıldı: iki oturum, hak bir kez düştü (${once['hak']} → ${d['hak']}); eski oturum ve cevabı duruyor', oturumlar(d).length == 2 && (once['hak'] as int) - (d['hak'] as int) == n && jsonEncode(oturumlar(d).first) == jsonEncode(oturumlar(once).first), d);
    await geri(t);
    await t.bas(_k('devam-et-${o1['id']}'), ad: 'eski testin Sürdür düğmesi');
    await t.gelsin(find.text('Soru 2 / 7'));
    await cevapla(t, ids[1]);
    await geri(t);
    d = await durum(h);
    await dene('saklanan eski test ana sayfadan sürdürüldü: iki cevabı da kayıtlı, yeni hak düşmedi', (oturumlar(d).first['sorular'] as List).where((q) => (q as Map)['secim'] != null).length == 2 && d['hak'] == 4, d);

    // 5 · yanıtı yolda kaybolan başlatma ve hakkın dolması
    once = d;
    await t.bas(_dugme);
    await t.bas(_k('yarim-yeni'));
    await t.gelsin(_k('hak-bildirimi'));
    n = gosterilen(t);
    await _kumanda('kes', {'kim': 'mobil', 'yol': r'/soru/oturum$', 'm': 'POST', 'tur': 'yanit'});
    await t.bas(find.text('Başla · $n soru hakkı'));
    for (var i = 0; i < 6 && !await t.gelir(find.text('Soru 1 / $n'), sn: 6); i++) {
      if (find.text('Tekrar dene').evaluate().isNotEmpty) await t.bas(find.text('Tekrar dene'));
    }
    d = await durum(h);
    await dene('yanıtı kaybolan başlatma yeniden denendi: tek yeni oturum; gösterilen $n, düşen ${(once['hak'] as int) - (d['hak'] as int)}', n == 4 && oturumlar(d).length == 3 && d['hak'] == 0 && find.text('Soru 1 / 4').evaluate().isNotEmpty, d);
    await geri(t);
    once = d;
    await t.bas(_dugme);
    await t.bas(_k('yarim-yeni'));
    final sinir = await t.gelir(find.text('Ücretsiz hakkın bitti'));
    await _kumanda('goruntu', {'ad': 'hak-doldu'});
    d = await durum(h);
    await dene('hak dolunca sınır ekranı açıldı; oturumlar ve hak değişmedi', sinir && find.text('Paketleri gör').evaluate().isNotEmpty && jsonEncode(d['oturumlar']) == jsonEncode(once['oturumlar']) && d['hak'] == 0, d);
    await t.bas(find.text('Geri dön'));

    // 6 · sitede çift tıklama
    final s = _Hesap('site-cift@ornek.com');
    await gunSonu(t, s, 'DIL');
    await _kumanda('siteCift', {'eposta': s.eposta});
  }

  testWidgets('karışık test: site ve uygulama gerçek sunucu koduyla', (t) async {
    final birak = hataYeriniYaz(_yaz, () => 'son biten: $sonAdim');
    try {
      final u = Uri.parse(_adres);
      expect(['10.0.2.2', '127.0.0.1'].contains(u.host) && u.scheme == 'http', isTrue, reason: 'yalnız yalıtılmış yerel sunucu');
      final kip = (await _kumanda('kip'))['kip'] as String;
      adim('kip: $kip');
      kip == 'tam' ? await tam(t) : await uyum(t, kip);
      expect(t.takeException(), isNull, reason: 'taşma ya da çizim hatası');
      expect(kotu, 0, reason: '$kotu madde düştü');
      adim('TAMAM');
      await _kumanda('bitti', {'ok': '1'});
    } catch (h, iz) {
      adim('KALDI|${'$h'.replaceAll('\n', ' ')} · ${'$iz'.split('\n').where((x) => x.contains('uctan_uca_test')).take(4).join(' ← ')}');
      await _kumanda('goruntu', {'ad': 'kaldi'});
      await _kumanda('bitti', {'ok': '0'});
      rethrow;
    } finally {
      birak();
    }
  }, timeout: const Timeout(Duration(minutes: 30)));
}
