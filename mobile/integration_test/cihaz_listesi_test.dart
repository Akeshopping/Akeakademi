// Fiziksel cihaz listesinin (29 madde; uygulama bölümü) OTOMATİK hali + ek senaryolar. Android'de Instrumentation, iOS'ta XCTest içinde koşar; Firebase Test Lab aynı paketi çalıştırır.
// Sunucu, uygulamanın içindeki bellek içi sahte sunucudur: gerçek hesap, öğrenci verisi ve ağ yazması YOKTUR. Tek gerçek ağ isteği (madde 7) oturumsuz bir okuma isteğidir.
// Cihaz hareketleri (kilit, arka plan, döndürme, sistem yazı boyutu, uçak modu, geri tuşu, bölünmüş ekran) Android'de CihazSurucusu.java'dan istenir (cihaz_paketi/).
// Sürücünün yapamadığı hareket "YAPILMADI" yazılır ve test atlanmış görünür; geçti sayılmaz.
// Günlük satırı: AKE_MADDE|<kod>|GECTI ya da KALDI ya da YAPILMADI|<ad>|<ayrıntı>
import 'dart:async';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/durum/ses.dart';
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/ana_sayfa.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/esik.dart';
import 'package:ake_akademi/ui/acilis_sahneleri.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/marka.dart' show AkeYaziMarka;
import 'package:ake_akademi/ui/palet.dart';
import 'package:ake_akademi/ui/sik.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart' show AkeDokun, AkeDugme;
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:ake_akademi/veri/hesap_verisi.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/kartlar.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:ake_akademi/veri/yanlis_defteri.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:integration_test/integration_test.dart';

import '../test/destek/kaydirici_secici.dart';
import '../test/destek/sira_oku.dart';
import '../test/gorsel/ornek_ogrenci.dart';
import 'acilis_olcer.dart';
import 'hata_kaydi.dart';
import 'tasma.dart';
import '../test/sahte_magaza.dart';
import '../test/sahte_sunucu.dart';

const _commit = String.fromEnvironment('AKE_COMMIT', defaultValue: 'yerel');
const _surucuVar = bool.fromEnvironment('AKE_SURUCU');
const _agAdresi = String.fromEnvironment('AKE_AG_ADRESI'); // yalnız https://*.akeakademi-test.pages.dev
const _hesapAnahtari = String.fromEnvironment('AKE_HESAP_ANAHTARI'); // F1: yalnız o koşu için üretilen yapay hesabın oturumu; koşudan sonra silinir. Hiçbir yere yazılmaz
final _agAdresiUygun = RegExp(r'^https://[a-z0-9-]+\.akeakademi-test\.pages\.dev$').hasMatch(_agAdresi);

bool _icinde(RenderObject o, RenderObject ata) {
  for (RenderObject? x = o; x != null; x = x.parent) {
    if (x == ata) return true;
  }
  return false;
}

class _Yapilmadi implements Exception {
  final String neden;
  _Yapilmadi(this.neden);
}

void _yaz(String s) {
  print(s); // ignore: avoid_print
  // Gerçek iPhone'da print günlüğe düşmeyebilir: aynı satırlar geçici dosyaya da yazılır, RunnerTests.m (ZAkeGunluk) sonunda basar.
  if (Platform.isIOS) File('${Directory.systemTemp.path}/ake_sonuc.txt').writeAsStringSync('$s\n', mode: FileMode.append, flush: true);
}

int _istekNo = 0;

/// iPhone ve iPad'de test paketinin içindeki yardımcı (RunnerTests.m) yanıt verdi mi? Yalnız uygulamanın içinden yapılabilen işleri görür: iOS yazı girişi, ekran görüntüsü, paylaşım penceresi.
/// Kilit, uçak modu, sistem yazı boyutu, arka plan ve bölünmüş ekran iOS'ta uygulama içinden YAPILAMAZ; o maddeler YAPILMADI kalır.
bool _iosSurucu = false;
const _iosIsler = {'cihaz', 'ekran', 'gir', 'sil', 'paylasim'};

/// Yalnız iOS SİMÜLATÖRÜNDE: arka plan, sistem yazı boyutu ve (iPad) döndürme isteğini Mac'teki tool/simulator_surucu.sh yapar. Gerçek iPhone/iPad'de bu dosya hiç oluşmaz, maddeler YAPILMADI kalır.
const _simIsler = {'arka', 'yazi', 'yon'};
bool get _simSurucu => Platform.isIOS && File('${Directory.systemTemp.path}/ake_sim_hazir').existsSync();
bool get _arkaVar => _surucuVar || _simSurucu;

/// Cihaz sürücüsünden bir hareket ister, yanıtını bekler. Uygulama arka plandayken kare çizilmez: burada `pump` KULLANILMAZ.
Future<String> _surucu(String komut, {int sn = 45}) async {
  final ios = Platform.isIOS && _iosIsler.contains(komut.split('|').first) && (_iosSurucu || komut == 'cihaz');
  final sim = _simIsler.contains(komut.split('|').first) && _simSurucu;
  if (!_surucuVar && !ios && !sim) throw _Yapilmadi('bu ortamda cihaz sürücüsü yok ($komut)');
  final no = '${DateTime.now().millisecondsSinceEpoch}_${++_istekNo}';
  if (ios || sim) {
    File('${Directory.systemTemp.path}/ake_taslak_$no').writeAsStringSync(komut, flush: true);
    File('${Directory.systemTemp.path}/ake_taslak_$no').renameSync('${Directory.systemTemp.path}/${sim ? 'ake_simiste' : 'ake_iste'}_$no');
  } else {
    _yaz('AKE_ISTE|$no|$komut');
  }
  final d = Directory.systemTemp.path;
  final yerler = [File('$d/ake_yanit_$no'), File('${Directory.systemTemp.parent.path}/cache/ake_yanit_$no')];
  for (var i = 0; i < sn * 5; i++) {
    for (final f in yerler) {
      if (f.existsSync()) {
        final y = f.readAsStringSync().trim();
        if (y.isEmpty) continue;
        if (y.startsWith('YAPILMADI')) throw _Yapilmadi(y);
        return y;
      }
    }
    await Future<void>.delayed(const Duration(milliseconds: 200));
  }
  throw _Yapilmadi('sürücü $sn sn içinde yanıt vermedi ($komut)');
}

Future<bool> sanalMi() async {
  if (Platform.isIOS) return _simSurucu || Platform.environment.containsKey('SIMULATOR_UDID'); // XCTest içinde ortam değişkeni yok: test yardımcısının yanıtı esas
  final c = _surucuVar ? await _surucu('cihaz').catchError((_) => '') : '';
  return RegExp(r'sdk_gphone|emulator|generic|ranchu|goldfish', caseSensitive: false).hasMatch(c) || c.isEmpty;
}

/// Cihazın güvenli deposu (Keystore / Anahtar Zinciri) kullanılabiliyor mu? İmzasız iOS SİMÜLATÖR uygulaması -34018 alır: bu bir ortam sınırıdır, "YAPILMADI" yazılır.
/// Başka her hata (ve gerçek cihazdaki -34018) gerçek hatadır.
Future<bool> _guvenliDepoVar() async {
  try {
    await GuvenliAyar().yaz('cihaz_testi', '1');
    return true;
  } on PlatformException catch (e) {
    if (Platform.isIOS && Platform.environment.containsKey('SIMULATOR_UDID') && '$e'.contains('34018')) return false;
    rethrow;
  }
}

/// Ekranı çevirir: Android'de cihaz sürücüsü, iPad simülatöründe Mac'teki sürücü (iPadOS uygulamanın yön isteğini dinlemez), iPhone'da uygulamanın yön isteği.
Future<void> _yonVer(WidgetTester t, bool yatay) async {
  if (_surucuVar || (_simSurucu && t.view.physicalSize.shortestSide / t.view.devicePixelRatio >= 600)) {
    await _surucu('yon|${yatay ? 1 : 0}', sn: _surucuVar ? 45 : 150); // simülatör penceresi ilk döndürmede açılır, yüklü makinede 45 sn'yi aşabiliyor
  } else {
    await SystemChrome.setPreferredOrientations(yatay ? [DeviceOrientation.landscapeLeft] : [DeviceOrientation.portraitUp]);
  }
}

/// Pencere değiştikçe boyunu (dp) kaydeder.
class _PencereBoylari with WidgetsBindingObserver {
  final WidgetTester t;
  final gorulen = <String>[];
  _PencereBoylari(this.t);
  @override
  void didChangeMetrics() {
    final x = '${t.gen.round()}x${t.yuk.round()}';
    if (gorulen.isEmpty || gorulen.last != x) gorulen.add(x);
  }
}

void _madde(String kod, String ad, Future<void> Function(WidgetTester t) f) => testWidgets('$kod · $ad', (t) async {
      // Ekran bölünüp kapanınca Android uygulamayı yeniden kurar ve liste baştan başlar. Bu kurulumda sonucu yazılmış madde ikinci kez koşmaz (cihaz süresi); ilk sonucu geçerlidir.
      final biten = File('${Directory.systemTemp.path}/ake_biten.txt');
      if (Platform.isAndroid && biten.existsSync() && biten.readAsLinesSync().contains(kod)) return markTestSkipped('önceki turda koştu');
      void bitti() {
        if (Platform.isAndroid) biten.writeAsStringSync('$kod\n', mode: FileMode.append, flush: true);
      }

      final birak = hataYeriniYaz(_yaz, () => kod);
      try {
        await f(t);
        _tasmaYok(t, 'taşma ya da çizim hatası');
        _yaz('AKE_MADDE|$kod|GECTI|$ad|');
      } on _Yapilmadi catch (y) {
        _yaz('AKE_MADDE|$kod|YAPILMADI|$ad|${y.neden}');
        markTestSkipped('YAPILMADI: ${y.neden}');
      } catch (h) {
        _yaz('AKE_MADDE|$kod|KALDI|$ad|${'$h'.replaceAll('\n', ' ').replaceAll('|', '/').characters.take(500)}');
        if (_surucuVar || _iosSurucu) await _surucu('ekran|HATA-$kod', sn: 10).catchError((_) => '');
        rethrow;
      } finally {
        bitti();
        AnaSayfa.tanismaAcik = false;
        await t.pumpWidget(const SizedBox());
        await t.pump();
        birak();
      }
    });

Finder _k(String k) => find.byKey(ValueKey(k));

/// Hem Flutter'ın kendi hata bildirimi hem yerleşim ölçümü (tasma.dart): önceden derlenmiş pakette yalnız ikincisi konuşur.
void _tasmaYok(WidgetTester t, String neden) {
  expect(t.takeException(), isNull, reason: neden);
  expect(tasma(), isNull, reason: neden);
}

/// Sayfanın ana dikey kaydırıcısı: yazı alanlarının ve yatay şeritlerin kendi kaydırıcıları değil, en yüksek dikey olan.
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
  /// Gerçek zamanda bekler; bulunamazsa açık mesajla düşer.
  Future<void> gelsin(Finder f, {int sn = 12, String? ad}) async {
    for (var i = 0; i < sn * 10 && f.evaluate().isEmpty; i++) {
      await Future<void>.delayed(const Duration(milliseconds: 60));
      await pump(const Duration(milliseconds: 40));
    }
    expect(f, findsWidgets, reason: '${ad ?? f} ekrana gelmedi');
  }

  Future<void> otur([int adim = 6]) async {
    for (var i = 0; i < adim; i++) {
      await Future<void>.delayed(const Duration(milliseconds: 40));
      await pump(const Duration(milliseconds: 80));
    }
  }

  /// Öğrenci gibi: ekranda yoksa kaydırır, yerleşim sabitlenince dokunur.
  Future<void> bas(Finder f, {String? ad}) async {
    if (f.evaluate().isEmpty) {
      await otur();
      if (f.evaluate().isEmpty) {
        for (final yon in [220.0, -220.0]) {
          try {
            await scrollUntilVisible(f, yon, scrollable: _anaKaydirici(), maxScrolls: 60);
            break;
          } catch (_) {
            if (yon < 0) await gelsin(f, sn: 4, ad: ad);
          }
        }
      }
    }
    await ensureVisible(f.first);
    Offset? once;
    var sabit = 0;
    for (var i = 0; i < 60 && sabit < 3; i++) {
      await otur(1);
      if (f.evaluate().isEmpty) {
        sabit = 0;
        continue;
      }
      final p = getCenter(f.first);
      sabit = once != null && (p - once).distance < .5 && f.hitTestable().evaluate().isNotEmpty ? sabit + 1 : 0;
      once = p;
      if (i % 10 == 9) await ensureVisible(f.first);
    }
    expect(sabit, greaterThanOrEqualTo(3), reason: '${ad ?? f} dokunulabilir değil');
    await tap(f.first);
    await otur();
  }

  String _alan(String anahtar) => widget<TextField>(_k(anahtar)).controller!.text;

  /// Metni cihazın kendi giriş yolundan yazar (önce eski metni siler). Android: klavyelerin kullandığı InputConnection; iOS: klavyenin kullandığı UIKit girişi. Ekrandaki klavyenin tuşuna basılmaz.
  /// `enterText` yalnız sürücü yokken kullanılır: cihazın klavye bağlantısını atladığı için gerçek iPhone'da sistem eski metni geri yolluyor (koşu 51657515610: A2, A4, B1).
  /// Alandaki metin her durumda doğrulanır; klavye kapanınca da durmalıdır.
  Future<void> metin(String anahtar, String deger) async {
    if (_surucuVar || _iosSurucu) {
      await bas(_k(anahtar));
      final eski = _alan(anahtar).length;
      if (eski > 0) await _surucu('sil|$eski');
      await _surucu('gir|$deger');
      for (var i = 0; i < 60 && _alan(anahtar) != deger; i++) {
        await otur(3); // yavaş cihazda tuşlar geç işlenir
      }
    } else {
      await bas(_k(anahtar)); // odak kapandıysa yeniden açılır: enterText aynı alana ikinci kez kendisi odaklanmaz
      await enterText(_k(anahtar), deger);
      await otur(9);
    }
    expect(_alan(anahtar), deger, reason: '$anahtar alanına yazılan metin durmalı');
    FocusManager.instance.primaryFocus?.unfocus();
    await otur(8);
    if (_k(anahtar).evaluate().isNotEmpty) expect(_alan(anahtar), deger, reason: '$anahtar: klavye kapanınca metin durmalı');
  }

  double get gen => view.physicalSize.width / view.devicePixelRatio;
  double get yuk => view.physicalSize.height / view.devicePixelRatio;
}

UygulamaModeli _model(SahteSunucu s, {AyarDeposu? ayar, OturumDeposu? depo, DateTime Function()? saat}) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: depo ?? BellekDeposu(SahteSunucu.anahtar));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: ayar ?? BellekAyar({'acilis': 'kapali'}), saat: saat)..magaza = SahteMagaza();
}

/// flutter_test her testten sonra "uygulama önde" bilgisini siler (SchedulerBinding.resetInternalState). Bilgi yokken Flutter, Android 16'nın geri tuşu düzenine hiç bağlanmaz ve sistem geri tuşunda
/// uygulamayı arka plana atar (Galaxy S25, koşu 51657515610, A9). Gerçek uygulamada bu bilgiyi sistem verir; burada aynı ileti yeniden yollanır. Testsiz kanıt: geri_ana.dart + tool/geri_denetimi.sh
Future<void> _ondeBildir() async {
  if (WidgetsBinding.instance.lifecycleState != null) return;
  await TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger.handlePlatformMessage('flutter/lifecycle', const StringCodec().encodeMessage('AppLifecycleState.resumed'), (_) {});
  if (WidgetsBinding.instance.lifecycleState != AppLifecycleState.resumed) throw StateError('uygulamanın önde olduğu Flutter\'a bildirilemedi');
}

Future<UygulamaModeli> _ac(WidgetTester t, SahteSunucu s, {AyarDeposu? ayar, OturumDeposu? depo, DateTime Function()? saat}) async {
  await t.pumpWidget(const SizedBox());
  await _ondeBildir();
  final m = _model(s, ayar: ayar, depo: depo, saat: saat);
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.otur(12);
  return m;
}

SahteSunucu _hesap({int soru = 0, Map<String, dynamic> ek = const {}}) => SahteSunucu()
  ..veriAlanlari = {
    'profile': {'profile': {'name': 'Gizli Ad', 'alan': 'SAY', 'gunluk': 20, 'examDate': '2027-06-19', 'ok': true}},
    'stats': {'daily': {HesapVerisi.gunAnahtari(DateTime.now()): {'q': soru, 'c': soru ~/ 2, 'tp': <String, dynamic>{}}}, 'topic': <String, dynamic>{}},
    'plan': {'plan': {'tasks': [{'id': 'a', 'day': 1, 'text': 'Birinci', 's': 'mat', 'min': 25, 'done': false}, {'id': 'b', 'day': 1, 'text': 'İkinci', 's': 'amat', 'min': 50, 'done': true}]}},
    ...ek,
  };

String _gun(int fark) => HesapVerisi.gunAnahtari(DateTime.now().add(Duration(days: fark)));

void main() {
  final b = IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  b.framePolicy = LiveTestWidgetsFlutterBindingFramePolicy.fullyLive;

  setUpAll(() async {
    // XCTest erişilebilirliği açar; açılış ilk testin ortasına denk gelirse Flutter bunu testin bıraktığı kaynak sanıyor. Önce açılması beklenir.
    for (var i = 0; Platform.isIOS && i < 100 && !WidgetsBinding.instance.platformDispatcher.semanticsEnabled; i++) {
      await Future<void>.delayed(const Duration(milliseconds: 100));
    }
    _yaz('AKE_ORTAM|sistem=${Platform.operatingSystem} ${Platform.operatingSystemVersion}|commit=$_commit|surucu=$_surucuVar');
    if (_surucuVar) _yaz('AKE_ORTAM|cihaz=${await _surucu('cihaz').catchError((Object e) => 'okunamadı')}');
    if (_surucuVar) _yaz('AKE_ORTAM|sistem animasyonu: ${await _surucu('animasyon|1').catchError((Object e) => 'açılamadı: $e')}');
    if (Platform.isIOS) {
      try {
        final c = await _surucu('cihaz', sn: 20);
        _yaz('AKE_ORTAM|cihaz=$c');
        _iosSurucu = true;
        // XCTest içindeki uygulamada SIMULATOR_UDID değişkeni yok (koşu 51847837602): simülatör, test yardımcısının yanıtından tanınır.
        for (var i = 0; c.startsWith('SIMULATOR') && i < 100 && !_simSurucu; i++) {
          await Future<void>.delayed(const Duration(milliseconds: 200));
        }
        if (c.startsWith('SIMULATOR')) _yaz('AKE_ORTAM|simülatör sürücüsü=$_simSurucu');
      } on _Yapilmadi catch (y) {
        _yaz('AKE_ORTAM|iOS yardımcısı yok: ${y.neden}');
      }
    }
  });

  Future<void> resim(String ad) async {
    if (_surucuVar || _iosSurucu) await _surucu('ekran|$ad', sn: 15).catchError((_) => '');
  }

  /// Açılışı kayıtlı seçimle, ürünün 0,7 sn sınırıyla açar.
  Future<UygulamaModeli> acilisla(WidgetTester t, String tur, {Map<String, String> ek = const {}, SahteSunucu? sunucu}) async {
    await t.pumpWidget(const SizedBox());
    await _ondeBildir();
    AcilisSahnesi.hazirlikSiniri = AcilisSahnesi.urunSiniri;
    AcilisSahnesi.sonOlcum = null;
    final m = _model(sunucu ?? _hesap(), ayar: BellekAyar({'acilis': 'her', 'acilis_tur': tur, 'acilis_goruldu': '1', ...ek}));
    await m.baslat();
    await t.pumpWidget(AkeUygulamasi(model: m));
    return m;
  }

  Future<void> bitsin(UygulamaModeli m) async {
    for (var i = 0; i < 80 && m.acilisOynat; i++) {
      await Future<void>.delayed(const Duration(milliseconds: 50));
    }
    expect(m.acilisOynat, isFalse, reason: 'açılış 4 sn içinde bitmedi');
  }

  // Listenin ilk maddesi: yazı tipleri ve çizim yolu henüz ısınmamıştır, öğrencinin uygulamayı ilk açtığı ana en yakın ölçüm budur.
  /// Android emülatörü görüntüleri yazılımla çözer ve 0,7 sn'ye yetişemeyebilir. O zaman sahne orada görülmemiştir: madde GEÇTİ değil YAPILMADI yazılır.
  /// iPhone simülatöründe ve gerçek cihazda böyle bir ayrıcalık yoktur.
  Future<void> yavasEmulator(AcilisOlcumu o) async {
    if (o.bitis == 'hazir_degil' && Platform.isAndroid && await sanalMi()) throw _Yapilmadi('emülatör 0,7 sn içinde hazırlayamadı, sahne görülmedi: ${o.toJson()}');
  }

  _madde('E0', 'İlk açılış: uygulamayı ilk kez açan öğrencide Eşik Kapısı oynar; hazırlık süresi ve görünen kare yazılır; oynayınca görüldü sayılır', (t) async {
    await _ondeBildir();
    AcilisSahnesi.hazirlikSiniri = AcilisSahnesi.urunSiniri;
    AcilisSahnesi.sonOlcum = null;
    final ayar = BellekAyar({}), m = _model(_hesap(), ayar: ayar, depo: BellekDeposu()), olcer = AcilisOlcer();
    await m.baslat();
    expect((m.acilisTur, m.acilisOynat), ('esik', true));
    olcer.basla();
    await t.pumpWidget(AkeUygulamasi(model: m));
    await bitsin(m);
    final o = AcilisSahnesi.sonOlcum!;
    _yaz('AKE_ORTAM|E0 ilk açılış ${o.bitis == 'tamam' ? 'oynadı' : 'oynamadı'} ${await olcer.bitir(o)} | ${o.toJson()}');
    await yavasEmulator(o);
    expect((o.bitis, o.hazirMs <= 700), ('tamam', true), reason: '${o.toJson()}');
    expect(await ayar.oku('acilis_goruldu'), '1');
  });

  _madde('E1', 'Sayfa Akışı: 0,7 sn içinde hazırsa oynar ve biter; hazır değilse oynamaz ve ana sayfa bekletilmez (ilk açılış ve beş tekrar)', (t) async {
    final sanal = await sanalMi();
    var oynadi = 0;
    for (var i = 0; i < 6; i++) {
      final m = await acilisla(t, 'sayfa');
      expect(m.acilisOynat, isTrue);
      var gorundu = false;
      for (var j = 0; j < 80 && m.acilisOynat; j++) {
        await Future<void>.delayed(const Duration(milliseconds: 50));
        gorundu = gorundu || _k('acilis-sahne-sayfa').evaluate().isNotEmpty;
      }
      await Future<void>.delayed(const Duration(milliseconds: 400));
      final o = AcilisSahnesi.sonOlcum!;
      _yaz('AKE_ORTAM|E1 ${i == 0 ? 'ilk açılış' : 'tekrar $i'} ${gorundu ? 'oynadı' : 'oynamadı'} ${o.toJson()}');
      if (gorundu) {
        oynadi++;
        expect((o.bitis, o.hazirMs <= 700), ('tamam', true), reason: '${o.toJson()}');
      } else {
        expect(o.bitis, 'hazir_degil', reason: '${o.toJson()}');
        if (sanal && Platform.isAndroid && o.toplamMs > 1000) throw _Yapilmadi('emülatör süre ölçümüne yetişemiyor: ${o.toJson()}');
        expect(o.toplamMs, lessThanOrEqualTo(1000), reason: 'ana sayfa bekletilmez');
      }
      await t.otur(2);
      expect(_k('sekme-0'), findsOneWidget);
      await t.tap(_k('sekme-4'));
      await t.otur(1);
      expect(m.sekme, 4, reason: 'ana sayfa kullanıma açık');
    }
    if (sanal && oynadi == 0) throw _Yapilmadi('sanal cihaz hiçbir denemede 0,7 sn içinde hazırlayamadı; oynadığı burada görülmedi');
    if (!sanal) expect(oynadi, 6, reason: 'gerçek cihazda her açılışta oynar');
  });

  _madde('A1', 'Uygulama kurulur ve açılır', (t) async {
    await _ac(t, _hesap());
    await t.gelsin(_k('sekme-0'), sn: 40);
    _yaz('AKE_ORTAM|ekran=${t.gen.round()}x${t.yuk.round()} dp @${t.view.devicePixelRatio}');
    for (final p in ['assets/avlu/kapi-', 'assets/avlu/odak-']) {
      final l = (await AssetManifest.loadFromAssetBundle(rootBundle)).listAssets().where((a) => a.startsWith(p)).toList();
      expect(l, isNotEmpty);
      final k = await (await ui.instantiateImageCodec((await rootBundle.load(l.first)).buffer.asUint8List())).getNextFrame();
      expect(k.image.width, greaterThan(100), reason: '${l.first} bu cihazda çözülmeli');
    }
    await resim('A1-ana');
  });

  _madde('A2', 'E-posta koduyla giriş; yanlış kod girmez; oturum bu cihazın güvenli deposunda kalır', (t) async {
    final guvenli = await _guvenliDepoVar();
    final s = _hesap();
    final OturumDeposu depo = guvenli ? GuvenliDepo() : BellekDeposu();
    await depo.sil();
    await _ac(t, s, depo: depo);
    await t.bas(_k('giris-baslat'));
    await t.metin('giris-eposta', 'cihaz@ornek.com');
    await t.bas(_k('giris-kod-gonder'));
    await t.gelsin(_k('giris-kod'));
    await t.metin('giris-kod', '00000000');
    await t.bas(_k('giris-dogrula'));
    expect(_k('sekme-0'), findsNothing);
    await t.metin('giris-kod', '12345678');
    await t.bas(_k('giris-dogrula'));
    await t.gelsin(_k('sekme-0'), ad: 'ana sayfa');
    if (!guvenli) throw _Yapilmadi('giriş doğru; imzasız simülatörde güvenli depo yok');
    await _ac(t, s, depo: GuvenliDepo());
    await t.gelsin(_k('sekme-0'), ad: 'yeniden açılışta oturum');
    await depo.sil();
  });

  _madde('A3', 'Soru cevaplanınca ana sayfadaki kapı açılır; şık, cevap ve çözüm aynı soruya ait', (t) async {
    String kapi() => ((t.widget<Image>(_k('kapi-resmi'))).image as AssetImage).assetName;
    KapiSahnesi.sonKare = 0;
    await _ac(t, _hesap());
    final once = kapi();
    KapiSahnesi.sonKare = 0;
    final s = _hesap(soru: 3), m = await _ac(t, s);
    await t.otur(20);
    expect(kapi(), isNot(once), reason: '3/20 soru: kapı kapalı kareden farklı olmalı');
    s.aciklamalar.addAll({'q1': 'Çözüm bir', 'q2': 'Çözüm iki'});
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 2)));
    await t.gelsin(find.text('Soru 1?'));
    await t.bas(find.text('b'));
    expect(s.cevapSayisi, 0, reason: 'şık seçmek cevabı göndermez');
    await t.bas(find.text('Cevapla'));
    await t.gelsin(find.textContaining('Doğru cevap: C) c'));
    expect(find.textContaining('Çözüm bir', findRichText: true), findsWidgets);
    expect(s.cevaplar.values.single.single, ('q1', 1), reason: 'sunucuya özgün şık numarası gider');
    await resim('A3-cozum');
  });

  _madde('A4', 'Plan görevi düzenlenir: gün ve metin kaydedilir, öbür görev ve "yapıldı" işareti kalır', (t) async {
    final s = _hesap(), m = await _ac(t, s, saat: () => DateTime(2026, 12, 22, 10));
    m.menuyeGit(MenuSayfasi.plan);
    await t.otur(10);
    await t.bas(_k('gorev-duzenle-b'));
    await t.metin('gorev-metin', 'Turev15soru');
    expect(t.widget<TextField>(_k('gorev-metin')).controller!.text, 'Turev15soru', reason: 'klavye kapanınca metin durmalı');
    await t.bas(_k('gun-4'));
    await t.bas(_k('gorev-kaydet'));
    final l = ((s.veriYazmalari.last['plan'] as Map)['tasks'] as List).cast<Map>();
    expect(l[1], {'id': 'b', 'day': 4, 'text': 'Turev15soru', 's': 'amat', 'min': 50, 'done': true});
    expect(l[0]['text'], 'Birinci');
    await resim('A4-plan');
  });

  int saniye(WidgetTester t, String k) {
    final p = t.widget<Text>(_k(k)).data!.split(':');
    return int.parse(p[0]) * 60 + int.parse(p[1]);
  }

  _madde('A5', 'Odak Odası: ekran kilitlenip açılınca süre gerçek saatle doğru', (t) async {
    final m = await _ac(t, _hesap());
    m.menuyeGit(MenuSayfasi.plan);
    await t.otur(10);
    await t.bas(_k('odak-tam'));
    await t.bas(_k('odak-oda-basla'));
    final d0 = DateTime.now(), s0 = saniye(t, 'odak-oda-saat');
    await t.bas(_k('odak-oda-tam'));
    await resim('A5-odak');
    try {
      await _surucu('kilit|15', sn: 90);
      await t.otur(15);
      final gecen = DateTime.now().difference(d0).inSeconds;
      expect(gecen, greaterThanOrEqualTo(15));
      expect(s0 - saniye(t, 'odak-oda-saat'), closeTo(gecen, 3), reason: 'kilitliyken geçen süre sayılmalı');
      expect(m.odak!.calisiyor, isTrue);
    } finally {
      m.odak?.sifirla();
    }
  });

  _madde('A6', 'Tema, kontrast, hareket ve açılış seçimleri uygulama kapanıp açılınca durur (cihazın güvenli deposu)', (t) async {
    if (!await _guvenliDepoVar()) throw _Yapilmadi('imzasız simülatörde güvenli depo yok');
    final m = await _ac(t, _hesap(), ayar: GuvenliAyar());
    m.menuyeGit(MenuSayfasi.ayarlar);
    await t.otur(10);
    for (final k in ['tema-dark', 'kontrast-yuksek', 'hareket-azalt', 'acilis-gun']) {
      await t.bas(_k(k), ad: k);
    }
    final a = GuvenliAyar();
    final m2 = _model(_hesap(), ayar: a);
    await m2.ayarlariYukle();
    expect((m2.tema, m2.hareket, m2.acilisSiklik), (ThemeMode.dark, 'azalt', 'gun'));
    await resim('A6-ayarlar');
    for (final e in {'tema': 'sistem', 'kontrast': 'cihaz', 'hareket': 'normal', 'acilis': 'ilk'}.entries) {
      await a.yaz(e.key, e.value);
    }
  });

  _madde('A7', 'Uçak modu: gerçek ağ isteği hata verir, uygulama kapanmaz; bağlantı gelince aynı istek çalışır', (t) async {
    if (!_agAdresiUygun) throw _Yapilmadi('ağ adresi verilmedi');
    Future<int> dene() async {
      final c = http.Client();
      try {
        return (await c.get(Uri.parse('$_agAdresi/api/hesap/ben')).timeout(const Duration(seconds: 20))).statusCode;
      } catch (_) {
        return 0;
      } finally {
        c.close();
      }
    }

    var ilk = await dene();
    for (var i = 0; i < 3 && ilk == 0; i++) {
      await Future<void>.delayed(const Duration(seconds: 5)); // cihazın ağı yeni açılmış olabilir
      ilk = await dene();
    }
    expect(ilk, 401, reason: 'bağlantı varken oturumsuz istek 401 döner');
    await _surucu('ucak|1');
    try {
      await Future<void>.delayed(const Duration(seconds: 3));
      expect(await dene(), 0, reason: 'uçak modunda istek yanıt almamalı');
    } finally {
      await _surucu('ucak|0');
    }
    var son = 0;
    for (var i = 0; i < 12 && son != 401; i++) {
      await Future<void>.delayed(const Duration(seconds: 3));
      son = await dene();
    }
    expect(son, 401, reason: 'bağlantı geri gelince istek çalışmalı');
  });

  _madde('A7b', 'Bağlantı kesikken soru cevaplanır: anlaşılır hata, seçim durur; bağlantı gelince aynı cevap bir kez kaydedilir', (t) async {
    final s = _hesap(), m = await _ac(t, s);
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 2)));
    await t.gelsin(find.text('Soru 1?'));
    await t.bas(find.text('b'));
    s.agYok = true;
    await t.bas(find.text('Cevapla'));
    await t.gelsin(find.textContaining(RegExp('[Bb]ağlantı|[İi]nternet|[Aa]ğ')), ad: 'bağlantı uyarısı');
    expect(find.textContaining('Doğru cevap'), findsNothing);
    await resim('A7b-hata');
    s.agYok = false;
    final tekrar = find.text('Tekrar dene');
    await t.bas(tekrar.evaluate().isNotEmpty ? tekrar : find.text('Cevapla'));
    await t.gelsin(find.textContaining('Doğru cevap: C) c'));
    expect(s.cevaplar.values.expand((e) => e).where((e) => e.$1 == 'q1').length, 1);
  });

  Future<void> gez(WidgetTester t, UygulamaModeli m, String ad) async {
    for (var i = 0; i < 4; i++) {
      m.sekmeGit(i);
      await t.otur(8);
      _tasmaYok(t, '$ad: sekme $i taşıyor');
    }
    for (final y in MenuSayfasi.values) {
      m.menuyeGit(y);
      await t.otur(8);
      _tasmaYok(t, '$ad: ${y.name} taşıyor');
      final k = sayfaKaydiricilari();
      if (k.evaluate().isNotEmpty) {
        await t.drag(k.first, const Offset(0, -900), warnIfMissed: false);
        await t.otur(4);
      }
      _tasmaYok(t, '$ad: ${y.name} alt bölümü taşıyor');
    }
  }

  _madde('A8', 'Sistem yazı boyutu en büyük: hiçbir ekran taşmaz', (t) async {
    final m = await _ac(t, _hesap());
    await _surucu('yazi|2.0');
    try {
      for (var i = 0; i < 50 && t.platformDispatcher.textScaleFactor < 1.5; i++) {
        await t.otur(2);
      }
      expect(t.platformDispatcher.textScaleFactor, greaterThanOrEqualTo(1.5), reason: 'sistem yazı boyutu uygulamaya ulaşmalı');
      await gez(t, m, 'yazı ${t.platformDispatcher.textScaleFactor}');
      await resim('A8-yazi');
    } finally {
      await _surucu('yazi|1.0');
      await t.otur(10);
    }
  });

  _madde('A8b', 'Yazı 2 kat (uygulama içi benzetim), yüksek kontrast, dört palet × açık/koyu: taşma yok', (t) async {
    t.platformDispatcher.textScaleFactorTestValue = 2;
    try {
      for (final p in akePaletleri) {
        for (final tema in ['acik', 'koyu']) {
          final m = await _ac(t, _hesap(soru: 8), ayar: BellekAyar({'acilis': 'kapali', 'tema': tema, 'palet': p.kod, 'kontrast': 'yuksek'}));
          if (p == akePaletleri.first) {
            await gez(t, m, '${p.kod} $tema');
          } else {
            m.menuyeGit(MenuSayfasi.gelisim);
            await t.otur(8);
          }
          _tasmaYok(t, '${p.kod} $tema');
        }
      }
    } finally {
      t.platformDispatcher.clearTextScaleFactorTestValue();
    }
  });

  _madde('A9', 'Geri tuşu bir önceki ekrana döner, uygulamadan atmaz', (t) async {
    final m = await _ac(t, _hesap());
    m.menuyeGit(MenuSayfasi.plan);
    await t.otur(10);
    if (_surucuVar) {
      expect(await _surucu('geri'), 'tamam', reason: 'geri tuşu uygulamayı kapatmamalı');
    } else if (Platform.isAndroid) {
      throw _Yapilmadi('sürücü yok');
    } else {
      await t.binding.handlePopRoute();
    }
    await t.otur(15);
    expect(m.menuSayfasi, isNull, reason: 'Plan → Menü');
    expect(_k('sekme-0'), findsOneWidget);
  });

  _madde('B1', 'Tanışma: ad, alan, hedef puan ve günlük hedef kaydedilir, Menü\'de aynı görünür', (t) async {
    final s = SahteSunucu();
    AnaSayfa.tanismaAcik = true;
    final m = await _ac(t, s);
    await t.gelsin(find.text('Seni tanıyalım'));
    await t.metin('tanisma-ad', 'Ece Şağlı');
    await t.bas(_k('tanisma-alan-EA'));
    await t.bas(_k('tanisma-devam'));
    await t.bas(_k('tanisma-puan-450'));
    await t.bas(_k('tanisma-devam'));
    await t.bas(_k('tanisma-gunluk-60'));
    await t.bas(_k('tanisma-devam'));
    expect(s.belgeler['profile']!['profile'], {'name': 'Ece Şağlı', 'alan': 'EA', 'hedefPuan': 450, 'gunluk': 60, 'ok': true});
    m.menuyeGit(null);
    await t.otur(10);
    expect(find.text('Eşit Ağırlık, günde 60 soru, hedef 450 puan'), findsOneWidget);
    await resim('B1-profil');
  });

  Map<String, dynamic> kayit(String id, int a, {String? dk}) => {'q': {'id': id, 's': 'mat', 't': 'Sayılar', 'd': 1, 'q': 'Soru ${id.substring(1)}?', 'o': ['a', 'b', 'c', 'd', 'e'], 'a': a, 'x': 'Çözüm $id'}, 'n': 1, 'ts': 1000, 'ok': 0, 'learned': false, 'last': 1, 'dk': dk ?? _gun(0)};

  _madde('B2', 'Yanlış yapılan soru Yanlış defterim\'de çıkar', (t) async {
    final s = _hesap()..defterIsler = true, m = await _ac(t, s);
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 2)));
    await t.gelsin(find.text('Soru 1?'));
    await t.bas(find.text('b'));
    await t.bas(find.text('Cevapla'));
    await t.gelsin(find.textContaining('Doğru cevap'));
    for (var i = 0; i < 40 && s.veriAlanlari?['mistakes'] == null; i++) {
      await t.otur(2);
    }
    if (s.veriAlanlari?['mistakes'] == null) {
      await t.bas(find.text('Sonraki soru'));
      await t.bas(find.text('a'));
      await t.bas(find.text('Cevapla'));
      await t.bas(find.text('Bitir'));
      await t.otur(20);
    }
    Navigator.of(t.element(find.byType(Scaffold).last)).popUntil((r) => r.isFirst);
    m.menuyeGit(MenuSayfasi.yanlis);
    await t.gelsin(_k('defter-q1'));
    await resim('B2-defter');
  });

  _madde('B3', 'Defterde Çöz ve Benzerini çöz soru açar; Öğrendim taşır; öbür kayıt değişmez', (t) async {
    final s = _hesap(ek: {'mistakes': {'mistakes': {'q1': kayit('q1', 2), 'q2': kayit('q2', 0)}}}), m = await _ac(t, s);
    Future<void> defter() async {
      Navigator.of(t.element(find.byType(Scaffold).last)).popUntil((r) => r.isFirst);
      m.menuyeGit(MenuSayfasi.yanlis);
      await t.gelsin(_k('defter-q1'));
    }

    await defter();
    await t.bas(_k('defter-coz-q1'));
    await t.gelsin(find.text('Soru 1?'));
    expect(s.sonOturumGovdesi, contains('"tekrar":["q1"]'));
    await defter();
    await t.bas(_k('defter-benzer-q1'));
    await t.gelsin(find.text('Soru 2?'));
    expect(s.sonOturumGovdesi, contains('"haric":["q1"]'));
    await defter();
    await t.bas(_k('defter-ogrendim-q1'));
    final d = s.veriAlanlari!['mistakes']['mistakes'] as Map;
    expect((d['q1']['learned'], d['q2']['learned']), (true, false));
  });

  _madde('B4', 'Eşitleme: araya başka cihazın yazması girince kayıt ezilmez ve iki kez yazılmaz', (t) async {
    final s = _hesap(ek: {'mistakes': {'mistakes': {'q1': kayit('q1', 2), 'q2': kayit('q2', 0)}}})..veriCakismasi = 1, m = await _ac(t, s);
    m.menuyeGit(MenuSayfasi.yanlis);
    await t.gelsin(_k('defter-q1'));
    (s.veriAlanlari!['mistakes']['mistakes'] as Map)['site'] = kayit('q9', 1);
    await t.bas(_k('defter-ogrendim-q1'));
    await t.otur(20);
    final d = s.veriAlanlari!['mistakes']['mistakes'] as Map;
    expect(d.keys.toSet(), {'q1', 'q2', 'site'});
    expect(d['q1']['learned'], isTrue);
  });

  _madde('B5', 'Günün sorusu cevaplanır; uygulama kapanıp açılınca hatırlanır (cihazın güvenli deposu)', (t) async {
    final guvenli = await _guvenliDepoVar(), bellek = BellekAyar({'acilis': 'kapali'});
    final s = _hesap();
    final AyarDeposu ayar = guvenli ? GuvenliAyar() : bellek;
    await ayar.yaz('gunsoru_u1', '');
    s.sorular.removeLast();
    await _ac(t, s, ayar: ayar);
    await t.bas(_k('gun-sorusu-ac'));
    await t.gelsin(find.text('Soru 1?'));
    await t.bas(find.text('c'));
    await t.bas(find.text('Cevapla'));
    await t.bas(find.text('Bitir'));
    await t.bas(find.text('Ana sayfaya dön'));
    await _ac(t, s, ayar: guvenli ? GuvenliAyar() : bellek);
    if (find.textContaining('Bugünkünü çözdün').evaluate().isEmpty) await t.scrollUntilVisible(find.textContaining('Bugünkünü çözdün'), 220, scrollable: _anaKaydirici(), maxScrolls: 60);
    expect(find.textContaining('Bugünkünü çözdün'), findsOneWidget);
    await ayar.yaz('gunsoru_u1', '');
  });

  _madde('B6', 'Deneme biter, sonuç paylaşım kartı 1080×1920 çizilir; öğrencinin adı yok; sistem paylaşım penceresi açılır', (t) async {
    final s = _hesap(ek: {'exams': {'exams': [{'id': 'b', 'kind': 'exam', 'type': 'TYT', 'title': 'TYT denemesi · mini', 'date': 2, 'd': 20, 'y': 8, 'b': 2, 'net': 18}]}}), m = await _ac(t, s);
    m.menuyeGit(MenuSayfasi.gelisim);
    await t.otur(10);
    await t.bas(_k('gecmis-paylas'));
    await t.gelsin(find.text('Paylaş'));
    await t.otur(20);
    expect(find.textContaining('Gizli Ad'), findsNothing);
    expect(find.textContaining('yalnız sınav adı ve sonucun var; adın görünmez'), findsOneWidget);
    await resim('B6-kart');
    if (!_surucuVar && !_iosSurucu) throw _Yapilmadi('kart ve gizlilik metni doğru; sistem paylaşım penceresini kapatacak sürücü yok');
    final y = _surucu('paylasim', sn: 60);
    await t.tap(find.text('Paylaş'));
    for (var i = 0; i < 10; i++) {
      await Future<void>.delayed(const Duration(milliseconds: 200));
    }
    expect(await y, contains('ACILDI'));
    await t.otur(10);
  });

  _madde('B7', 'Gelişim\'de haftalık hata analizi görünür ve yanlış defterini açar', (t) async {
    final simdi = DateTime.now().millisecondsSinceEpoch; // tek zaman: iki ayrı okuma 1 ms farkla düşünce defter q2'yi başa alıyor, q1 ekranın altında kalıyordu (S25, matrix-2314uz87e52yd)
    final m = await _ac(t, _hesap(soru: 12, ek: {'mistakes': {'mistakes': {for (final id in ['q1', 'q2']) id: {...kayit(id, 0), 'ts': simdi}}}}));
    m.menuyeGit(MenuSayfasi.gelisim);
    await t.otur(10);
    await t.bas(_k('hata-defter'));
    await t.gelsin(_k('defter-q1'));
  });

  // ---- Aşama 2 (D maddeleri) ----

  Future<bool> sanalCihaz() => sanalMi();

  /// Açılışı gerçek zamanda oynatır; bitince ölçümü döndürür.
  Future<AcilisOlcumu> kapi(WidgetTester t, String palet, {String? goruntu}) async {
    await t.pumpWidget(const SizedBox());
    await _ondeBildir();
    AcilisSahnesi.sonOlcum = null;
    AcilisSahnesi.hazirlikSiniri = AcilisSahnesi.urunSiniri; // her ortamda öğrencinin gördüğü 0,7 sn sınırı
    final m = _model(_hesap(), ayar: BellekAyar({'acilis': 'her', 'acilis_tur': 'esik', 'acilis_goruldu': '1', 'palet': palet}));
    await m.baslat();
    expect(m.acilisOynat, isTrue);
    await t.pumpWidget(AkeUygulamasi(model: m));
    if (goruntu != null) {
      await Future<void>.delayed(const Duration(milliseconds: 900));
      await resim(goruntu);
    }
    for (var i = 0; i < 200 && m.acilisOynat; i++) {
      await Future<void>.delayed(const Duration(milliseconds: 100));
    }
    expect(m.acilisOynat, isFalse, reason: 'açılış 20 sn içinde bitmedi');
    await t.otur(4);
    expect(_k('sekme-0'), findsOneWidget, reason: 'açılıştan sonra uygulama kullanılabilir');
    await yavasEmulator(AcilisSahnesi.sonOlcum!);
    return AcilisSahnesi.sonOlcum!;
  }

  _madde('D1', 'Eşik Kapısı: dört palette oynar, uygulama açılır; açılmış görüntüler 48 MB altında', (t) async {
    for (final p in akePaletleri) {
      final o = await kapi(t, p.kod, goruntu: 'D1-${p.kod}');
      _yaz('AKE_ORTAM|D1 ${o.toJson()}');
      expect(o.bitis, 'tamam');
      expect(o.cizilenKare, greaterThan(0), reason: 'sahne çizilmedi');
      expect(o.goruntuBayt, lessThan(48 << 20));
    }
  });

  _madde('D2', 'Eşik Kapısı süresi ve akıcılığı: sahnenin en az 60 ayrı ânı çizilir, ilk kare 0,7 sn içinde gelir, toplam en çok 3,5 sn', (t) async {
    final kare = <ui.FrameTiming>[];
    void topla(List<ui.FrameTiming> l) => kare.addAll(l);
    WidgetsBinding.instance.addTimingsCallback(topla);
    final AcilisOlcumu o;
    try {
      o = await kapi(t, 'mercan');
      await Future<void>.delayed(const Duration(milliseconds: 1200)); // zamanlama kayıtları toplu gelir
    } finally {
      WidgetsBinding.instance.removeTimingsCallback(topla);
    }
    final ms = [for (final k in kare) k.totalSpan.inMicroseconds / 1000]..sort();
    final ozet = '${o.toJson()} ekran_karesi=${ms.length} ortanca_ms=${ms.isEmpty ? '-' : ms[ms.length ~/ 2].toStringAsFixed(1)} p95_ms=${ms.isEmpty ? '-' : ms[(ms.length * .95).floor()].toStringAsFixed(1)} 33ms_ustu=${ms.where((x) => x > 33.4).length}';
    _yaz('AKE_ORTAM|D2 $ozet');
    if (await sanalCihaz()) throw _Yapilmadi('sanal cihazın ekran kartı yazılımdır, akıcılık ölçümü sayılmaz: $ozet');
    expect(o.hazirMs, lessThanOrEqualTo(700));
    expect(o.toplamMs, inInclusiveRange(2500, 3500));
    expect(o.cizilenKare, greaterThanOrEqualTo(60)); // 2,6 sn'de saniyede 23 kare; ölçülen sayı özet satırındadır
  });

  _madde('D3', 'Öteki açılışlar (AKE, Işık İzi, Ders Yörüngesi, Sayfa Akışı) oynar ve kendiliğinden biter; hareket azaltmada hiçbiri oynamaz', (t) async {
    AcilisSahnesi.hazirlikSiniri = AcilisSahnesi.urunSiniri;
    for (final (tur, az) in [('ake', false), ('iz', false), ('yogunlas', false), ('sayfa', false), ('esik', true)]) {
      await t.pumpWidget(const SizedBox());
      await _ondeBildir();
      final m = _model(_hesap(), ayar: BellekAyar({'acilis': 'her', 'acilis_tur': tur, 'acilis_goruldu': '1', if (az) 'hareket': 'azalt'}));
      await m.baslat();
      expect(m.acilisOynat, !az, reason: tur);
      await t.pumpWidget(AkeUygulamasi(model: m));
      if (!az) {
        await Future<void>.delayed(const Duration(milliseconds: 1100));
        if (!m.acilisOynat && AcilisSahnesi.sonOlcum != null) await yavasEmulator(AcilisSahnesi.sonOlcum!);
        // Animasyonları kapalı telefonda açılış atlanıyor, madde yine de geçiyordu (matrix-27cq6yy0brwn6): gerçekten oynadığına bakılır.
        expect(m.acilisOynat, isTrue, reason: '$tur: açılış oynamadan kapandı (${AcilisSahnesi.sonOlcum?.toJson()})');
        await resim('D3-$tur');
      }
      for (var i = 0; i < 120 && m.acilisOynat; i++) {
        await Future<void>.delayed(const Duration(milliseconds: 100));
      }
      expect(m.acilisOynat, isFalse, reason: tur);
      await t.otur(3);
      _tasmaYok(t, tur);
    }
  });

  // ---- Avlu (E maddeleri) ----

  _madde('E2', 'Görüntüler hiç gelmezse ana sayfa 0,7 sn sonra kullanılır (dört sahne)', (t) async {
    addTearDown(() => AcilisSahnesi.testOku = null);
    AcilisSahnesi.testOku = (_) => Completer<ui.Image>().future;
    for (final tur in kAcilisSureleri.keys) {
      final m = await acilisla(t, tur);
      expect(_k('sekme-0'), findsOneWidget, reason: '$tur: ana sayfa animasyonla aynı anda kurulur');
      await bitsin(m);
      final o = AcilisSahnesi.sonOlcum!;
      _yaz('AKE_ORTAM|E2 $tur ${o.toJson()}');
      expect(o.bitis, 'hazir_degil', reason: tur);
      if (o.toplamMs > 1000 && Platform.isAndroid && await sanalMi()) throw _Yapilmadi('emülatör süre ölçümüne yetişemiyor: ${o.toJson()}');
      expect(o.toplamMs, inInclusiveRange(690, 1000), reason: tur);
      await t.otur(2);
      await t.tap(_k('sekme-4'));
      await t.otur(2);
      expect(m.sekme, 4, reason: '$tur: ana sayfa dokunuşa yanıt verir');
    }
  });

  _madde('E3', 'Açılışı geçmek: düğme, ekrana dokunma ve çift dokunma açılışı bitirir, alttaki hiçbir düğmeyi tetiklemez', (t) async {
    for (final (tur, _) in kAcilisTurleri) {
      for (final yer in ['düğme', 'alt menünün üstü', 'ana düğmenin üstü', 'çift dokunma']) {
        final s = _hesap(), m = await acilisla(t, tur, sunucu: s);
        await Future<void>.delayed(const Duration(milliseconds: 650)); // ana sayfa altta yüklenir, dokunulan yerde gerçek düğme vardır
        if (!m.acilisOynat) {
          await yavasEmulator(AcilisSahnesi.sonOlcum!);
          throw TestFailure('$tur: dokunmadan önce kapandı ${AcilisSahnesi.sonOlcum?.toJson()}');
        }
        final p = t.getCenter(_k(yer == 'alt menünün üstü' ? 'sekme-4' : yer == 'ana düğmenin üstü' ? 'rota-odagi-eylem' : 'acilis-gec'));
        final once = s.cevaplar.length;
        await t.tapAt(p);
        if (yer == 'çift dokunma') {
          await Future<void>.delayed(const Duration(milliseconds: 90));
          await t.tapAt(p);
        }
        await Future<void>.delayed(const Duration(milliseconds: 60));
        expect(m.acilisOynat, isFalse, reason: '$tur, $yer: dokununca biter');
        await t.otur(6);
        expect((m.sekme, m.menuSayfasi, find.byType(SoruEkrani).evaluate().length, s.cevaplar.length), (0, null, 0, once), reason: '$tur, $yer: alttaki düğme tetiklenmez');
        await t.tap(_k('sekme-4'));
        await t.otur(2);
        expect(m.sekme, 4, reason: '$tur, $yer: sonraki dokunuş çalışır');
      }
    }
    _yaz('AKE_ORTAM|E3 ${kAcilisTurleri.length} açılış × 4 dokunma yeri');
  });

  _madde('E4', 'Eşik Kapısı ve güneş saati: ekran kaydı ve ayrı ölçüm (hazırlık, oynatma, çizim)', (t) async {
    final olcer = AcilisOlcer();
    for (final (tur, ad) in [('esik', 'Eşik Kapısı'), ('yogunlas', 'Ders Yörüngesi · güneş saati'), ('sayfa', 'Sayfa Akışı')]) {
      for (final tur2 in [1, 2, 3]) {
        // Ekran kaydında bölümün başı bulunabilsin diye ad kartı
        await t.pumpWidget(Directionality(textDirection: TextDirection.ltr, child: ColoredBox(color: const Color(0xFF000000), child: Center(child: Text('$ad\n$tur2. oynatma', textAlign: TextAlign.center, style: const TextStyle(fontSize: 24, color: Color(0xFFFFFFFF)))))));
        await Future<void>.delayed(const Duration(milliseconds: 1500));
        olcer.basla();
        final m = await acilisla(t, tur);
        await bitsin(m);
        final o = AcilisSahnesi.sonOlcum!;
        _yaz('AKE_ORTAM|E4 $tur2 ${await olcer.bitir(o)}');
        await yavasEmulator(o);
        expect(o.bitis, 'tamam', reason: '$tur ${o.toJson()}');
        expect(o.hazirMs, lessThanOrEqualTo(700), reason: tur);
        expect(o.toplamMs, lessThanOrEqualTo(3500), reason: tur);
        await t.otur(3);
      }
    }
  });

  _madde('E5', 'Uygulamadaki "Azalt" ve "Kapalı" hareket seçimi: hiçbir açılış oynamaz, ana sayfa hemen gelir, seçim durur', (t) async {
    for (final h in ['azalt', 'kapali']) {
      for (final (tur, _) in kAcilisTurleri) {
        final m = await acilisla(t, tur, ek: {'hareket': h});
        expect(m.acilisOynat, isFalse, reason: '$h $tur');
        await t.otur(1);
        expect(find.byType(AcilisSahnesi), findsNothing, reason: '$h $tur');
        expect(_k('sekme-0'), findsOneWidget);
        expect((await m.ayar.oku('hareket'), await m.ayar.oku('acilis_tur')), (h, tur), reason: 'kayıtlı seçim değişmez');
      }
    }
  });

  _madde('E5b', 'Telefonun kendi hareketi azaltma ayarı: hiçbir açılış oynamaz', (t) async {
    if (!_surucuVar) throw _Yapilmadi('iPhone ve iPad\'in sistem ayarı test içinden değiştirilemiyor');
    expect(await _surucu('animasyon|0'), startsWith('tamam'));
    try {
      await t.otur(4);
      for (final (tur, _) in kAcilisTurleri) {
        final m = await acilisla(t, tur);
        await t.otur(1);
        expect(find.byType(AcilisSahnesi), findsNothing, reason: tur);
        expect(m.acilisOynat, isFalse, reason: tur);
      }
    } finally {
      await _surucu('animasyon|1');
      await t.otur(4);
    }
  });

  _madde('E6', 'Üst şerit: logo, hesap, tema ve YKS sayacı büyük yazıda da ayrı ve tam görünür', (t) async {
    addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
    for (final (yazi, tema) in [(1.0, 'acik'), (1.0, 'koyu'), (1.35, 'acik'), (2.0, 'acik'), (2.0, 'koyu')]) {
      t.platformDispatcher.textScaleFactorTestValue = yazi;
      await _ac(t, ornekSunucu(), ayar: BellekAyar({'acilis': 'kapali', 'tema': tema}));
      final marka = find.byType(AkeYaziMarka).first, sayac = _k('yks-sayaci');
      final r = {'logo': t.getRect(marka), 'hesap': t.getRect(_k('hesap-dugmesi')), 'tema': t.getRect(_k('tema-dugmesi')), 'sayac': t.getRect(sayac)};
      final ust = MediaQuery.paddingOf(t.element(find.byType(Scaffold).first)).top;
      final ozet = [for (final e in r.entries) '${e.key} ${e.value.left.round()}–${e.value.right.round()} (${e.value.width.round()}×${e.value.height.round()})'].join(', ');
      _yaz('AKE_ORTAM|E6 yazı $yazi $tema en ${t.gen.round()} dp: $ozet, sayaç ölçeği ${(r['sayac']!.width / t.getSize(sayac).width).toStringAsFixed(2)}, logo ölçeği ${(r['logo']!.width / t.getSize(marka).width).toStringAsFixed(2)}');
      final l = r.values.toList();
      for (var i = 0; i < l.length; i++) {
        expect(l[i].left >= 0 && l[i].right <= t.gen + .5 && l[i].top >= ust - .5, isTrue, reason: 'ekranın dışında ya da çentiğin altında: $ozet');
        if (i > 0) expect(l[i].left, greaterThanOrEqualTo(l[i - 1].right - .5), reason: 'üst üste biniyor: $ozet');
      }
      expect(r['sayac']!.width / t.getSize(sayac).width, greaterThan(.95), reason: 'sayaç küçülmez');
      expect(r['logo']!.width / t.getSize(marka).width, greaterThan(.95), reason: 'logo küçülmez');
      _tasmaYok(t, 'taşma');
      await resim('E6-yazi${(yazi * 100).round()}-$tema');
    }
  });

  _madde('E7', '"Sıradaki adım": aynı örnek öğrencinin gününde satırlar, sıra ve işaret web ile aynıdır', (t) async {
    for (final (i, a) in (siraAkisi()['adimlar'] as List).cast<Map<String, dynamic>>().indexed) {
      await _ac(t, siraSunucusu(a));
      await t.gelsin(_k('bugunun-programi'));
      await t.otur(4);
      expect(siraFarki(t, a), isNull, reason: a['ad'] as String);
      _yaz('AKE_ORTAM|E7 ${a['ad']}: ${siraKarti(t)}');
      await resim('E7-${i + 1}');
    }
  });

  _madde('E9', 'Günün konu önerisi: boş hesap, az veri, zayıf konu ve sorusu olmayan konuda site ile aynı iki konu, aynı sıra', (t) async {
    for (final (i, h) in (oneriAkisi()['hesaplar'] as List).cast<Map<String, dynamic>>().indexed) {
      final ayar = BellekAyar({'acilis': 'kapali'});
      for (final a in (h['adimlar'] as List).cast<Map<String, dynamic>>()) {
        await _ac(t, oneriSunucusu(h, a), ayar: ayar);
        await t.gelsin(_k('bugunun-programi'));
        await t.otur(4);
        expect(siraFarki(t, oneriBeklenen(h, a)), isNull, reason: '${h['ad']}, biten ${a['biten']}');
        _yaz('AKE_ORTAM|E9 ${h['ad']}, biten ${(a['biten'] as List).length}: ${siraKarti(t)}');
        if ((a['biten'] as List).isEmpty) await resim('E9-${i + 1}');
      }
    }
  });

  _madde('E8', 'Örnek öğrenciyle Ana Sayfa, Soru Çöz, Plan, Ayarlar ve soru ekranı: açık ve koyu', (t) async {
    for (final (palet, tema) in [('mercan', 'acik'), ('mercan', 'koyu'), ('zumrut', 'acik')]) {
      final s = ornekSunucu(), m = await _ac(t, s, ayar: BellekAyar({'acilis': 'kapali', 'palet': palet, 'tema': tema}));
      await t.otur(8);
      await resim('E8-$palet-$tema-ana');
      m.sekmeGit(1);
      await t.otur(10);
      await resim('E8-$palet-$tema-soru-coz');
      for (final (ad, sayfa) in [('plan', MenuSayfasi.plan), ('ayarlar', MenuSayfasi.ayarlar)]) {
        m.menuyeGit(sayfa);
        await t.otur(10);
        await resim('E8-$palet-$tema-$ad');
      }
      s.sorular.removeRange(1, s.sorular.length);
      Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, ders: 'mat', adet: 1)));
      await t.otur(12);
      await resim('E8-$palet-$tema-soru');
      _tasmaYok(t, '$palet $tema');
    }
  });

  _madde('D4', 'Tekrar kartı çalışılır, hesaba yazılır, uygulama kapanıp açılınca durur', (t) async {
    final ayar = BellekAyar({'acilis': 'kapali'}), s = SahteSunucu()
      ..kartYazilir = true
      ..belgeler['profile'] = {'profile': {'name': 'Gizli Ad', 'alan': 'SAY', 'gunluk': 20, 'ok': true}};
    var m = await _ac(t, s, ayar: ayar);
    m.menuyeGit(MenuSayfasi.kart);
    await t.bas(_k('deste-calis-matf'));
    await t.bas(_k('kart-goster'));
    await resim('D4-kart');
    await t.bas(_k('kart-biliyorum'));
    for (var i = 0; i < 60 && ((s.belgeler['cards']?['cards'] as Map?) ?? {}).isEmpty; i++) {
      await t.otur(2);
    }
    final k = (s.belgeler['cards']!['cards'] as Map).cast<String, dynamic>();
    expect(k.length, 1);
    expect((k.values.single as Map)['b'], 1);
    Navigator.of(t.element(find.byType(Scaffold).last)).popUntil((r) => r.isFirst);
    m = await _ac(t, s, ayar: ayar);
    expect((await m.hesapVerisi()).kartlar.keys.single, k.keys.single);
  });

  _madde('D5', 'Gelişim: seri, net tahmini, ısı haritası ve rozetler görünür; ısı karesinden soru açılır', (t) async {
    final gunler = {for (final f in [0, -1, -2]) _gun(f): {'q': 12, 'c': 7}};
    int once(int g) => DateTime.now().millisecondsSinceEpoch - g * 86400000;
    final m = await _ac(t, _hesap(ek: {
      'stats': {'daily': gunler, 'topic': {'mat|Sayılar': [4, 2, 1]}, 'badges': {'ilk': 1, 's3': 1}},
      'exams': {'exams': [for (final (id, g, d) in [('a', 21, 60), ('b', 7, 68)]) {'id': id, 'kind': 'exam', 'type': 'TYT', 'title': 'TYT', 'date': once(g), 'd': d, 'y': 20, 'b': 100 - d, 'net': d - 5.0}]},
    }));
    m.menuyeGit(MenuSayfasi.gelisim);
    await t.otur(10);
    for (final x in ['seri-gun', 'tahmin-TYT', 'gelisim-isi', 'rozet-sayi']) {
      if (_k(x).evaluate().isEmpty) await t.scrollUntilVisible(_k(x), 220, scrollable: _anaKaydirici(), maxScrolls: 60);
      await t.ensureVisible(_k(x));
      await t.otur(4);
      await resim('D5-$x');
    }
    await t.bas(_k('isi-Sayılar'));
    expect(t.widget<Text>(_k('isi-secili')).data, 'Sayılar: %57, 7 soru');
    await t.bas(_k('isi-coz'));
    await t.gelsin(find.byType(SoruEkrani));
  });

  _madde('D6', 'Yazı boyutu "Çok büyük" seçilir, kaydedilir, ana ekranlar taşmaz', (t) async {
    final ayar = BellekAyar({'acilis': 'kapali'});
    var m = await _ac(t, _hesap(soru: 8), ayar: ayar);
    m.menuyeGit(MenuSayfasi.ayarlar);
    await t.otur(8);
    await t.bas(_k('yazi-xl'));
    m = await _ac(t, _hesap(soru: 8), ayar: ayar);
    final o = MediaQuery.textScalerOf(t.element(_k('sekme-0'))).scale(100);
    expect(o, greaterThanOrEqualTo(124.0), reason: 'seçim yeniden açılışta geçerli');
    await gez(t, m, 'çok büyük yazı');
    await resim('D6-yazi');
  });

  _madde('D7', 'Sesli okuma: cihazda çevrimdışı Türkçe ses varsa soru okunur ve durdurulur; yoksa açıklama görünür', (t) async {
    final ses = SesOkuyucu(CihazSesMotoru());
    try {
      final v = await ses.ses('tr');
      _yaz('AKE_ORTAM|D7 çevrimdışı Türkçe ses: ${v?['name'] ?? 'yok'}');
      await t.pumpWidget(const SizedBox());
      await _ondeBildir();
      final m = _model(_hesap())..ses = ses;
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.otur(12);
      Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 2)));
      await t.gelsin(find.text('Soru 1?'));
      await t.bas(_k('ses-soru-q1'));
      if (v == null) throw _Yapilmadi('cihazda çevrimdışı Türkçe ses yok; ses duyulması sınanamadı');
      final s = Stopwatch()..start();
      while (ses.okunan != null && s.elapsed < const Duration(seconds: 40)) {
        await t.otur(2);
      }
      _yaz('AKE_ORTAM|D7 okuma süresi ${s.elapsedMilliseconds} ms');
      expect(s.elapsedMilliseconds, inInclusiveRange(1500, 39000), reason: 'ses motoru metni gerçekten okuyup bitirmeli');
    } finally {
      await ses.dur();
    }
  });

  _madde('D8', 'Net tahmini az veriyle yanıltmaz: tek denemede tahmin yok, iki denemede sınav günü tahmini yok, dört deneme ve üç haftada var', (t) async {
    Map<String, dynamic> d(int gun, int dogru) => {'id': 'g$gun', 'kind': 'exam', 'type': 'TYT', 'title': 'TYT', 'date': DateTime.now().millisecondsSinceEpoch - gun * 86400000, 'd': dogru, 'y': 20, 'b': 100 - dogru, 'net': dogru - 5.0};
    for (final (l, metin, gun) in [([d(1, 60)], 'Aynı türden 2 deneme çözünce açılır', false), ([d(14, 60), d(1, 66)], 'Sınav günü tahmini için 4 deneme ve 3 hafta gerekir', false), ([d(30, 58), d(20, 60), d(10, 63), d(1, 66)], '4 deneme, eğilim haftada', true)]) {
      final m = await _ac(t, _hesap(soru: 5, ek: {'exams': {'exams': l}}));
      m.menuyeGit(MenuSayfasi.gelisim);
      await t.otur(8);
      if (_k('gelisim-tahmin').evaluate().isEmpty) await t.scrollUntilVisible(_k('gelisim-tahmin'), 220, scrollable: _anaKaydirici(), maxScrolls: 60);
      await t.ensureVisible(_k('gelisim-tahmin'));
      await t.otur(3);
      Finder ic(String x) => find.descendant(of: _k('gelisim-tahmin'), matching: find.textContaining(x));
      expect(ic(metin), findsOneWidget, reason: '${l.length} deneme');
      expect(ic('sınav günü ~'), gun ? findsOneWidget : findsNothing, reason: '${l.length} deneme');
      await resim('D8-${l.length}-deneme');
    }
  });

  _madde('D9', 'Döndürme: açılış oynarken ve Kartlar, Gelişim, Ayarlar ekranlarında taşma yok; metin çentik ve sistem çubuğu altında kalmaz', (t) async {
    final ilk = t.gen > t.yuk;
    Future<void> don(bool yatay) async {
      await _yonVer(t, yatay);
      for (var i = 0; i < 60 && (t.gen > t.yuk) != yatay; i++) {
        await t.otur(2);
      }
      if ((t.gen > t.yuk) != yatay) throw _Yapilmadi('ekran dönmedi (${t.gen.round()}x${t.yuk.round()})');
    }

    try {
      await t.pumpWidget(const SizedBox());
      await _ondeBildir();
      var m = _model(_hesap(soru: 9), ayar: BellekAyar({'acilis': 'her', 'acilis_tur': 'esik', 'acilis_goruldu': '1'}));
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      await Future<void>.delayed(const Duration(milliseconds: 500));
      await don(!ilk);
      for (var i = 0; i < 200 && m.acilisOynat; i++) {
        await Future<void>.delayed(const Duration(milliseconds: 100));
      }
      expect(m.acilisOynat, isFalse, reason: 'açılış döndürmeden sonra da biter');
      await t.otur(6);
      for (final yatay in [!ilk, ilk]) {
        await don(yatay);
        for (final (sayfa, ad) in [(MenuSayfasi.kart, 'kart'), (MenuSayfasi.gelisim, 'gelisim'), (MenuSayfasi.ayarlar, 'ayarlar')]) {
          m.menuyeGit(sayfa);
          await t.otur(10);
          _tasmaYok(t, '$ad ${t.gen.round()}x${t.yuk.round()} taşıyor');
          final pay = MediaQuery.paddingOf(t.element(find.byType(Scaffold).last)), ortulen = <String>[];
          for (final e in find.byType(Text).evaluate()) {
            final k = t.getRect(find.byElementPredicate((x) => x == e));
            if (k.bottom > 0 && k.top < t.yuk && (k.left < pay.left - .5 || k.right > t.gen - pay.right + .5)) ortulen.add('${(e.widget as Text).data} ${k.left.round()}–${k.right.round()}');
          }
          expect(ortulen, isEmpty, reason: '$ad: sistem çubuğu ya da çentik altında (pay ${pay.left.round()}/${pay.right.round()}, en ${t.gen.round()})');
          await resim('D9-$ad-${yatay ? 'yatay' : 'dikey'}');
        }
      }
    } finally {
      // Başlangıç yönüne dönülür ve orada kalınır: yön serbest bırakılınca iPhone simülatörü yan döndü, sıradaki C1 yan ekranda koştu (koşu 51826278272).
      if (_surucuVar) await SystemChrome.setPreferredOrientations([]);
      await _yonVer(t, ilk).catchError((_) {});
      for (var i = 0; i < 40 && (t.gen > t.yuk) != ilk; i++) {
        await t.otur(2);
      }
    }
  });

  _madde('D10', 'Eski kullanıcının kayıtlı tercihleri cihazın güvenli deposunda aynen kalır ve açılışı değişmez; yeni kullanıcı Eşik Kapısı ile başlar', (t) async {
    if (!await _guvenliDepoVar()) throw _Yapilmadi('imzasız simülatörde güvenli depo yok');
    const depo = FlutterSecureStorage(aOptions: AndroidOptions(encryptedSharedPreferences: true));
    const adlar = ['tema', 'palet', 'ozelrenk', 'cam', 'hareket', 'kontrast', 'acilis', 'acilis_tur', 'acilis_goruldu', 'acilis_gun', 'odak_isik', 'yazi'];
    Future<void> temizle() async {
      for (final a in adlar) {
        await depo.delete(key: 'ake_ayar_$a');
      }
    }

    try {
      // Eski sürümün bıraktığı kayıt: açılış türü kaydı YOK (o sürümde böyle bir ayar yoktu).
      await temizle();
      const eski = {'tema': 'koyu', 'palet': 'bakir', 'kontrast': 'yuksek', 'acilis': 'gun', 'acilis_goruldu': '1', 'acilis_gun': '2026-12-20'};
      for (final e in eski.entries) {
        await GuvenliAyar().yaz(e.key, e.value);
      }
      final m = _model(_hesap(), ayar: GuvenliAyar(), depo: BellekDeposu(null));
      await m.ayarlariYukle();
      expect((m.acilisTur, m.tema, m.palet, m.kontrast, m.acilisSiklik), ('ake', ThemeMode.dark, 'bakir', 'yuksek', 'gun'));
      for (final e in eski.entries) {
        expect(await GuvenliAyar().oku(e.key), e.value, reason: '${e.key} değişmemeli');
      }
      final m2 = _model(_hesap(), ayar: GuvenliAyar(), depo: BellekDeposu(null));
      await m2.ayarlariYukle();
      expect((m2.acilisTur, m2.palet), ('ake', 'bakir'), reason: 'ikinci açılışta da aynı');
      await temizle();
      final yeni = _model(_hesap(), ayar: GuvenliAyar(), depo: BellekDeposu(null));
      await yeni.ayarlariYukle();
      expect((yeni.acilisTur, yeni.acilisOynat), ('esik', true));
    } finally {
      await temizle();
    }
  });

  _madde('D11', 'Aynı hesap iki oturumda aynı anda: kartlar ve yanlış defteri birleşir, hiçbir kayıt kaybolmaz ve iki kez yazılmaz', (t) async {
    final s = _hesap(ek: {'mistakes': {'mistakes': {for (final (i, k) in ['q1', 'q2', 'q3', 'q4'].indexed) k: kayit(k, i)}}, 'cards': {'cards': <String, dynamic>{}, 'myCards': <dynamic>[]}})..kartYazilir = true;
    final a = await _ac(t, s), b = _model(s);
    await b.baslat();
    await a.kartlar!.oku();
    await b.kartlar!.oku();
    Future<void> ogren(UygulamaModeli m, String id) async {
      final d = DefterDeposu(m.api, m.senkron), y = (await d.oku()).firstWhere((x) => x.id == id);
      expect(await d.ogrenildi(y, true), isTrue, reason: id);
    }

    await Future.wait([
      for (var i = 0; i < 6; i++) (i.isEven ? a : b).kartlar!.notla('matf:$i', true),
      a.kartlar!.kartEkle('A yüzü', 'A arkası'),
      b.kartlar!.kartEkle('B yüzü', 'B arkası'),
      ogren(a, 'q1'),
      ogren(b, 'q2'),
    ]);
    for (var i = 0; i < 100 && (a.kartlar!.kayit != KartKaydi.tamam || b.kartlar!.kayit != KartKaydi.tamam); i++) {
      await t.otur(1);
    }
    final k = s.veriAlanlari!['cards'] as Map, d = s.veriAlanlari!['mistakes']['mistakes'] as Map;
    expect((k['cards'] as Map).keys.toSet(), {for (var i = 0; i < 6; i++) 'matf:$i'});
    expect((k['cards'] as Map).values.every((x) => (x as Map)['b'] == 1), isTrue, reason: 'her kart bir kez ilerler');
    expect([for (final x in k['myCards'] as List) (x as Map)['f']]..sort(), ['A yüzü', 'B yüzü']);
    expect(d.keys.toSet(), {'q1', 'q2', 'q3', 'q4'});
    expect((d['q1']['learned'], d['q2']['learned']), (true, true));
    await a.kartlar!.oku();
    await b.kartlar!.oku();
    expect(a.kartlar!.durum.keys.toSet(), b.kartlar!.durum.keys.toSet(), reason: 'iki oturum aynı kartları görür');
  });

  _madde('D12', 'Erişilebilirlik: Kartlar, Gelişim ve Ayarlar ekranlarında dokunma alanları yeterli ve her düğmenin adı var', (t) async {
    final h = t.ensureSemantics();
    try {
      final m = await _ac(t, _hesap(soru: 9));
      final sorun = <String>[];
      for (final (sayfa, ad) in [(MenuSayfasi.kart, 'kart'), (MenuSayfasi.gelisim, 'gelişim'), (MenuSayfasi.ayarlar, 'ayarlar')]) {
        m.menuyeGit(sayfa);
        await t.otur(10);
        for (final g in [androidTapTargetGuideline, labeledTapTargetGuideline]) {
          final e = await g.evaluate(t);
          if (!e.passed) sorun.add('[$ad] ${g.description}: ${e.reason}');
        }
      }
      expect(sorun, isEmpty);
    } finally {
      h.dispose();
    }
  });

  _madde('C1', 'Yarım kalan deneme: arka plana alınıp dönünce cevap, soru ve süre doğru; bitişte puan doğru', (t) async {
    final s = _hesap()..paketli = true, m = await _ac(t, s);
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => DenemeEkrani(model: m, plan: const DenemePlani(adet: 2, sureDk: 20))));
    await t.gelsin(find.text('Soru 1?'));
    await t.bas(_k('deneme-sik-2'));
    await t.gelsin(find.text('1 cevaplandı'), sn: 4);
    final arka = _arkaVar;
    if (arka) {
      await _surucu('arka|6', sn: 60);
      await t.otur(15);
      expect(find.text('1 cevaplandı'), findsWidgets, reason: 'arka plandan dönünce cevap durmalı');
      expect(s.oturumSahibi.length, 1, reason: 'yeni oturum açılmamalı');
    }
    await t.bas(find.text('Sonraki'));
    await t.bas(_k('deneme-sik-1'));
    expect(find.textContaining('Doğru cevap'), findsNothing, reason: 'denemede çözüm bitişten önce görünmez');
    await t.bas(find.text('Bitir'));
    await t.bas(_k('deneme-bitir-onay'));
    await t.gelsin(_k('deneme-net'));
    expect(find.textContaining('0,75'), findsWidgets, reason: '1 doğru, 1 yanlış = 0,75 net');
    if (!arka) throw _Yapilmadi('puan doğru; arka plana alma için sürücü yok');
  });

  _madde('C2', 'Döndürme: soru seçiliyken yatay ve dikeyde taşma yok, seçim kaybolmaz', (t) async {
    final s = _hesap(), m = await _ac(t, s);
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 2)));
    await t.gelsin(find.text('Soru 1?'));
    await t.bas(find.text('b'));
    final ilk = t.gen > t.yuk;
    for (final yatay in [!ilk, ilk]) {
      await _yonVer(t, yatay);
      for (var i = 0; i < 60 && (t.gen > t.yuk) != yatay; i++) {
        await t.otur(2);
      }
      if ((t.gen > t.yuk) != yatay) throw _Yapilmadi('ekran dönmedi (${t.gen.round()}x${t.yuk.round()})');
      await t.otur(12);
      _tasmaYok(t, '${t.gen.round()}x${t.yuk.round()} taşıyor');
      expect(find.textContaining('Cevapla'), findsWidgets);
      final pay = MediaQuery.paddingOf(t.element(find.byType(Scaffold).last)), ortulen = <String>[];
      for (final f in [find.byType(Text), find.byType(Icon)]) {
        for (final e in f.evaluate()) {
          final k = t.getRect(find.byElementPredicate((x) => x == e));
          if (k.bottom > 0 && k.top < t.yuk && (k.left < pay.left - .5 || k.right > t.gen - pay.right + .5)) ortulen.add('${e.widget is Text ? (e.widget as Text).data : 'simge'} ${k.left.round()}–${k.right.round()}');
        }
      }
      expect(ortulen, isEmpty, reason: 'sistem çubuğu ya da çentik altında kalanlar (pay ${pay.left.round()}/${pay.right.round()}, en ${t.gen.round()})');
      // Katlanabilir (gerçek Pixel 9 Pro Fold bulgusu, matrix-15cjbnevuenjl): iki yarılı düzende kısa soru şıklarla aynı hizada başlar
      final ust = _k('soru-yatay-ust').evaluate().isNotEmpty;
      _yaz('AKE_ORTAM|C2 ${yatay ? 'yatay' : 'dikey'} iki yarılı düzen=$ust');
      if (ust) {
        final yazilar = find.descendant(of: _k('soru-yatay-ust'), matching: find.byType(Text));
        final sol = [for (var i = 0; i < yazilar.evaluate().length; i++) t.getRect(yazilar.at(i)).left].reduce((a, b) => a < b ? a : b);
        final sik = t.getRect(find.ancestor(of: find.descendant(of: _k('soru-yatay-alt'), matching: find.text('b')), matching: find.byType(AkeDokun)).first).left;
        _yaz('AKE_ORTAM|C2 soru solu=${sol.round()} şık solu=${sik.round()}');
        expect(sol, closeTo(sik, 24), reason: 'soru ile şıklar aynı sol hizada başlar');
      }
      await resim('C2-${yatay ? 'yatay' : 'dikey'}');
    }
    await t.bas(find.text('Cevapla'));
    expect(s.cevaplar.values.single.single, ('q1', 1), reason: 'döndürünce seçim değişmemeli');
    await SystemChrome.setPreferredOrientations([]);
  });

  _madde('E10', 'Soru ekranı dikey ve yatay: normal yazıda beş şık ve "Cevapla" yatayda aynı anda görünür; büyük yazıda hepsine ulaşılır, cevap kaydedilir', (t) async {
    addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
    final ilk = t.gen > t.yuk;
    try {
      for (final yatay in [false, true]) {
        await t.pumpWidget(const SizedBox());
        await _yonVer(t, yatay);
        for (var i = 0; i < 60 && (t.gen > t.yuk) != yatay; i++) {
          await t.otur(2);
        }
        if ((t.gen > t.yuk) != yatay) throw _Yapilmadi('ekran dönmedi (${t.gen.round()}x${t.yuk.round()})');
        for (final yazi in [1.0, 1.35, 2.0]) {
          t.platformDispatcher.textScaleFactorTestValue = yazi;
          final s = ornekSunucu(), m = await _ac(t, s), yer = '${yatay ? 'yatay' : 'dikey'}, yazı $yazi';
          s.sorular.removeRange(1, s.sorular.length);
          Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, ders: 'mat', adet: 1)));
          await t.gelsin(find.text('Cevapla'));
          await t.otur(10);
          final sik = find.byType(SikCizimi), dugme = find.ancestor(of: find.text('Cevapla'), matching: find.byType(AkeDugme)).first;
          expect(sik.evaluate().length, 5);
          // Tam görünür: kenarları ekranın güvenli alanında ve üstünü başka bir şey örtmüyor (üst ve alt kenarına da dokunulabilir).
          final pay = MediaQuery.viewPaddingOf(t.element(find.byType(Scaffold).last));
          bool tam(Finder f) {
            final r = t.getRect(f);
            if (r.top < pay.top - .5 || r.bottom > t.yuk - pay.bottom + .5 || r.left < pay.left - .5 || r.right > t.gen - pay.right + .5) return false;
            final kutu = t.renderObject(f);
            return [r.topCenter + const Offset(0, 3), r.bottomCenter - const Offset(0, 3)].every((p) => t.hitTestOnBinding(p).path.any((e) => e.target == kutu || (e.target is RenderObject && _icinde(e.target as RenderObject, kutu))));
          }

          final gorunen = [for (var i = 0; i < 5; i++) tam(sik.at(i))].where((x) => x).length;
          _yaz('AKE_ORTAM|E10 $yer (${t.gen.round()}x${t.yuk.round()} dp): kaydırmadan $gorunen/5 şık, Cevapla ${tam(dugme) ? 'görünür' : 'GÖRÜNMEZ'}, şık boyu ${t.getSize(sik.first).height.round()} dp');
          await resim('E10-${yatay ? 'yatay' : 'dikey'}-${(yazi * 100).round()}');
          expect(tam(dugme), isTrue, reason: '$yer: Cevapla her zaman görünür');
          if (yatay && yazi == 1.0) expect(gorunen, 5, reason: '$yer: beş şık aynı anda görünür');
          for (var i = 0; i < 5; i++) {
            await t.bas(sik.at(i), ad: '$yer: ${i + 1}. şık');
            expect(t.widget<SikCizimi>(sik.at(i)).secili, isTrue, reason: '$yer: ${i + 1}. şık seçilir');
          }
          _tasmaYok(t, '$yer taşıyor');
          await t.bas(find.text('Cevapla'), ad: '$yer: Cevapla');
          await t.gelsin(find.textContaining('Doğru cevap'), ad: '$yer: sonuç');
          expect(s.cevaplar.values.expand((e) => e).length, 1, reason: '$yer: cevap bir kez kaydedilir');
          await t.gelsin(find.text('Bitir'));
          _tasmaYok(t, '$yer sonuç taşıyor');
        }
      }
    } finally {
      t.platformDispatcher.clearTextScaleFactorTestValue();
      await _yonVer(t, ilk).catchError((_) {});
      for (var i = 0; i < 40 && (t.gen > t.yuk) != ilk; i++) {
        await t.otur(2);
      }
      if (_surucuVar) await SystemChrome.setPreferredOrientations([]);
    }
  });

  _madde('C3', 'Bölünmüş ekran: soru ve plan taşmaz, seçim durur', (t) async {
    final s = _hesap(), m = await _ac(t, s);
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 2)));
    await t.gelsin(find.text('Soru 1?'));
    await t.bas(find.text('b'));
    final alan = t.gen * t.yuk, boylar = _PencereBoylari(t);
    WidgetsBinding.instance.addObserver(boylar);
    await _surucu('bol|1', sn: 60);
    try {
      for (var i = 0; i < 40 && t.gen * t.yuk > alan * .8; i++) {
        await t.otur(2);
      }
      if (t.gen * t.yuk > alan * .8) throw _Yapilmadi('sistem ekranı bölmedi');
      await t.otur(12);
      _tasmaYok(t, 'bölünmüş ${t.gen.round()}x${t.yuk.round()} taşıyor');
      await resim('C3-bolunmus');
      await t.bas(find.text('Cevapla'));
      expect(s.cevaplar.values.single.single, ('q1', 1));
      Navigator.of(t.element(find.byType(Scaffold).last)).popUntil((r) => r.isFirst);
      m.menuyeGit(MenuSayfasi.plan);
      await t.otur(12);
      _tasmaYok(t, 'bölünmüş plan taşıyor');
    } finally {
      await _surucu('bol|0', sn: 60);
      await t.otur(15);
      WidgetsBinding.instance.removeObserver(boylar);
      // Taşma, bölme kapanırken pencere bir an kısalınca çıkmıştı (gerçek Lenovo Tab P12, matrix-1cihdf13u6ysg): hangi boylardan geçildiği yazılır
      _yaz('AKE_ORTAM|C3 pencere boyları (dp)=${boylar.gorulen.join(', ')}');
    }
    _tasmaYok(t, 'bölme kapanırken taşma: ${boylar.gorulen.join(', ')}');
    await resim('C3-kapandi');
  });

  _madde('C4', 'Oturum başka yerde kapanınca giriş istenir, önceki öğrencinin adı kalmaz', (t) async {
    final s = _hesap(), m = await _ac(t, s);
    s.oturumGecerli = false;
    m.menuyeGit(MenuSayfasi.plan);
    await t.otur(10);
    await m.api.ben().then((_) {}, onError: (_) {});
    await t.gelsin(_k('oturumBitti'));
    expect(find.textContaining('Gizli Ad'), findsNothing);
  });

  // En sonda durur: hareketle gezinmeyi açmak sistem ayarını değiştirir, öteki maddeleri etkilemesin.
  _madde('A9b', 'Ekranın kenarından geri kaydırma: Plan → Menü → Ana sayfa, uygulama kapanmaz', (t) async {
    if (!Platform.isAndroid) throw _Yapilmadi('yalnız Android hareketi');
    final m = await _ac(t, _hesap()), ilk = await _surucu('hareket|1', sn: 60);
    _yaz('AKE_ORTAM|A9b hareketle gezinme: $ilk');
    try {
      m.menuyeGit(MenuSayfasi.plan);
      await t.otur(15);
      for (final (ad, oldu) in [('Plan → Menü', () => m.sekme == 4 && m.menuSayfasi == null), ('Menü → Ana sayfa', () => m.sekme == 0)]) {
        // Hareket yalnız ekranda hiçbir şey değişmediyse yinelenir; kaçıncıda algılandığı yazılır.
        var deneme = 0;
        while (!oldu() && deneme < 3) {
          deneme++;
          expect(await _surucu('kaydir|${100 + 150 * deneme}'), 'tamam', reason: '$ad: geri kaydırması uygulamayı kapatmamalı');
          for (var i = 0; i < 25 && !oldu(); i++) {
            await t.otur(2);
          }
        }
        expect(oldu(), isTrue, reason: '$ad: geri kaydırması $deneme denemede algılanmadı (sekme=${m.sekme}, sayfa=${m.menuSayfasi?.name})');
        _yaz('AKE_ORTAM|A9b $ad $deneme. denemede');
        await t.otur(8);
        await resim('A9b-${ad.startsWith('Plan') ? 'menu' : 'ana'}');
      }
    } finally {
      if (ilk == 'acildi') await _surucu('hareket|0', sn: 60);
    }
  });
  // ---- Gerçek sunucu kodu (yalıtılmış #147 önizlemesi) ----

  _madde('F1', 'Yapay hesap #147 önizlemesinde: oturum açık, plan görevi, soru cevabı, yarım teste dönüş ve yanlış defteri sunucuda; ikinci cihaz aynısını görür', (t) async {
    if (!_agAdresiUygun || _hesapAnahtari.length < 40) throw _Yapilmadi('yapay hesap verilmedi');
    final baglar = <http.Client>[];
    Future<UygulamaModeli> cihaz(AyarDeposu ayar) async {
      final c = http.Client();
      baglar.add(c);
      final api = AkeApi(taban: _agAdresi, istemci: c, depo: BellekDeposu(_hesapAnahtari), yenidenDenemeBekleme: const Duration(milliseconds: 400));
      final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: ayar)..magaza = SahteMagaza();
      await m.baslat();
      return m;
    }

    Future<UygulamaModeli> ac(AyarDeposu ayar) async {
      await t.pumpWidget(const SizedBox());
      await _ondeBildir();
      final m = await cihaz(ayar);
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.gelsin(_k('sekme-0'), sn: 40, ad: 'ana sayfa');
      await t.otur(12);
      return m;
    }

    try {
      // Hesap, paket derlendikten sonra önizlemenin test veritabanında açılır: en çok 4 dakika beklenir.
      final c = http.Client();
      baglar.add(c);
      var kod = 0;
      for (var i = 0; i < 24 && kod != 200; i++) {
        try {
          kod = (await c.get(Uri.parse('$_agAdresi/api/hesap/ben'), headers: {'Authorization': 'Bearer $_hesapAnahtari'}).timeout(const Duration(seconds: 15))).statusCode;
        } catch (_) {
          kod = 0;
        }
        if (kod != 200) await Future<void>.delayed(const Duration(seconds: 10));
      }
      if (kod != 200) throw _Yapilmadi('önizlemede yapay hesap açılmadı (yanıt $kod)');

      final ayar = BellekAyar({'acilis': 'kapali'});
      var m = await ac(ayar);
      expect(m.kullanici, isNotNull, reason: 'oturum gerçek sunucuda açık');

      // 1 · plan
      final gorev = 'Cihaz${DateTime.now().millisecondsSinceEpoch % 1000000}';
      m.menuyeGit(MenuSayfasi.plan);
      await t.otur(10);
      await t.bas(_k('plan-ekle'));
      await t.metin('gorev-metin', gorev);
      await t.bas(_k('gorev-kaydet'));
      await t.gelsin(find.text(gorev), sn: 30, ad: 'eklenen görev');
      await resim('F1-plan');
      await t.bas(_k('sekme-0'));

      // 2 · ana düğmeden test; önceki cihazdan yarım test kaldıysa yenisi başlatılır
      final dugme = _k('rota-odagi-eylem');
      await t.bas(dugme);
      for (var i = 0; i < 300 && find.textContaining('Soru 1 / ').evaluate().isEmpty; i++) {
        if (_k('yarim-yeni').evaluate().isNotEmpty) await t.bas(_k('yarim-yeni'));
        final basla = find.textContaining(RegExp(r'^Başla · \d+ soru hakkı$'));
        if (basla.evaluate().isNotEmpty) await t.bas(basla);
        await t.otur(1);
      }
      await t.gelsin(find.textContaining('Soru 1 / '), ad: 'ilk soru');
      final adet = int.parse(t.widget<Text>(find.textContaining('Soru 1 / ').first).data!.split('/').last.trim());
      // Yanlış defteri için bir yanlış gerekir: hep A seçilir, yanlış çıkınca durulur (en çok testin sondan bir önceki sorusuna kadar).
      var cevaplanan = 0, yanlis = false;
      while (!yanlis && cevaplanan < adet - 1) {
        await t.bas(find.byType(SikCizimi).first, ad: 'A şıkkı');
        await t.bas(find.text('Cevapla'));
        await t.gelsin(_k('geri-dogru'), sn: 40, ad: 'cevap sonucu');
        cevaplanan++;
        yanlis = !t.widget<Text>(_k('geri-dogru')).data!.contains('Doğru cevap: A)');
        if (!yanlis && cevaplanan < adet - 1) await t.bas(find.text('Sonraki soru'));
      }
      await resim('F1-cevap');
      expect(yanlis, isTrue, reason: '$cevaplanan sorunun hepsinde A doğru çıktı; yanlış defteri sınanamadı');

      // 3 · uygulama yarım testte kapanır, yeniden açılır ve ana sayfadaki «Sürdür» ile aynı yerden sürer (en yeni yarım test başta gelir)
      m = await ac(ayar);
      final surdur = find.byWidgetPredicate((w) => w.key is ValueKey && '${(w.key! as ValueKey).value}'.startsWith('devam-et-'));
      await t.gelsin(surdur, sn: 30, ad: 'yarım test kartı');
      await resim('F1-yarim');
      await t.bas(surdur.first);
      await t.gelsin(find.text('Soru ${cevaplanan + 1} / $adet'), sn: 30, ad: 'yarım testin sıradaki sorusu');

      // 4 · ikinci cihaz: kendi boş ayarıyla açılır, her şeyi sunucudan okur
      final ikinci = await cihaz(BellekAyar({'acilis': 'kapali'}));
      var v = await ikinci.hesapVerisi();
      for (var i = 0; i < 20 && v.defter.isEmpty; i++) {
        await Future<void>.delayed(const Duration(seconds: 1));
        v = await ikinci.hesapVerisi();
      }
      expect(v.plan.map((g) => g.metin), contains(gorev), reason: 'plan görevi ikinci cihazda');
      expect(v.defter, isNotEmpty, reason: 'yanlış, ikinci cihazın defterinde');
      _yaz('AKE_ORTAM|F1 testte $adet soru, cevaplanan $cevaplanan; ikinci cihazda plan ${v.plan.length}, yanlış defteri ${v.defter.length}');
      m = await ac(BellekAyar({'acilis': 'kapali'}));
      m.menuyeGit(MenuSayfasi.yanlis);
      await t.gelsin(_k('defter-${v.defter.first.id}'), sn: 30, ad: 'ikinci cihazın ekranında yanlış');
      await resim('F1-defter');
    } finally {
      for (final c in baglar) {
        c.close();
      }
    }
  });
}
