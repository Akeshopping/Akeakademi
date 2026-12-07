// AKE Net Kurtarma · mobil kart. SAHTE sunucuyla (mobile/test/sahte_sunucu.dart) çalışır: GERÇEK Preview, gerçek telefon ya da gerçek hesap testi DEĞİLDİR.
// Gerçek sunucu kuralları (paket yetkisi, hesap ayrımı, tekrar sayımı, yetersiz havuz) Node testlerinde: tests/net-kurtarma.test.mjs
import 'dart:convert';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/net_kurtarma.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/modeller.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_sunucu.dart';

const _oturum = 'o00000000000000000000000000000000000000000000001';

Map<String, dynamic> _oneri({int yanlis = 5}) => {'ders': 'mat', 'konu': 'Sayılar', 'yanlis': yanlis, 'cozulen': 8, 'yuzde': 38, 'neden': 'Bu oturumda 8 sorudan 5 yanlışın var (%38 doğru). Son 60 günde bu konuda 12 cevabın %40 doğru.', 'durum': 'zayif'};

Map<String, dynamic> _ucretsiz() => {'paket': 'ucretsiz', 'bugun': '2026-11-30', 'veri': {'cevap': 12, 'farkliSoru': 12}, 'oneri': _oneri(), 'oturum': {'id': _oturum, 'cevap': 8, 'yanlis': 5}};

Map<String, dynamic> _atilim({bool adimHazir = true, Map<String, dynamic>? neden}) => {
      ..._ucretsiz(),
      'paket': 'atilim',
      'atilim': {
        'nedenSecenekleri': [
          {'kod': 'bilmiyorum', 'etiket': 'Konuyu bilmiyorum'},
          {'kod': 'islem', 'etiket': 'İşlem hatası'},
          {'kod': 'dikkat', 'etiket': 'Dikkat'},
          {'kod': 'sure', 'etiket': 'Süre yetmedi'},
        ],
        'neden': neden,
        'adim': adimHazir
            ? {'durum': 'hazir', 'adet': 8, 'yeni': 22, 'toplam': 30, 'mesaj': 'Bu konuda çözmediğin 22 farklı soru var; 8 tanesiyle yaklaşık 15 dakikalık bir adım yapabilirsin.'}
            : {'durum': 'az_yeni', 'adet': 0, 'yeni': 2, 'toplam': 30, 'mesaj': 'Bu konuda çözmediğin yalnızca 2 soru kaldı (bankada 30 soru var). Aynı soruları tekrar çözmek farklı soru ilerlemesi sayılmaz; yanlış defterinden tekrar yapabilirsin.'},
        'gorev': {'id': 'g1', 'ders': 'mat', 'konu': 'Sayılar', 'gun': '2026-11-29', 'sonuc': {'yeniFarkli': 1, 'tekrarCozulen': 2, 'mesaj': 'Henüz 1 yeni farklı soru çözdün; konu durumunun değişip değişmediğini söylemek için en az 3 yeni farklı soru gerekir.'}},
        'tekrarSirasi': [
          {'ders': 'mat', 'konu': 'Limit', 'gunFarki': 3, 'vadeGeldi': true, 'durum': 'zayif', 'yuzde': 50, 'oneri': 'Kısa kontrol: 5 yeni soru; yeni soru yoksa yanlış defterinden tekrar (farklı soru sayılmaz).'}
        ],
      },
    };

Map<String, dynamic> _premium() => {
      ..._atilim(),
      'paket': 'premium',
      'premium': {
        'oncelik': [
          {'ders': 'mat', 'konu': 'Sayılar', 'yuzde': 40, 'cozulen': 12, 'tekrarYanlis': 1, 'neden': 'x'},
          {'ders': 'fizik', 'konu': 'Optik', 'yuzde': 25, 'cozulen': 8, 'tekrarYanlis': 0, 'neden': 'y'},
        ],
        'denemeKarsilastirma': {'sonNet': 10.5, 'oncekiNet': 6.75, 'fark': 3.75},
        'denemeler': [],
        'haftalik': {'yeterli': true, 'buHafta': {'cevap': 20, 'yuzde': 60}, 'oncekiHafta': {'cevap': 10, 'yuzde': 50}, 'iyilesen': [], 'kotulesen': []},
        'rotaIcin': {'yeterli': true},
      },
    };

Future<(UygulamaModeli, SahteSunucu)> _ac(WidgetTester t, SahteSunucu s, {double genislik = 390, double olcek = 1.0, bool koyu = false}) async {
  t.view.physicalSize = Size(genislik, 3600);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
  await m.baslat();
  await t.pumpWidget(MaterialApp(
    theme: akeTema(koyu: koyu),
    builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(textScaler: TextScaler.linear(olcek)), child: w!),
    home: SonucEkrani(model: m, sonuc: const OturumSonucu(dogru: 3, yanlis: 5, bos: 0), oturum: _oturum),
  ));
  await t.pumpAndSettle();
  return (m, s);
}

void main() {
  testWidgets('Ücretsiz: en zor konu ve neden görünür; neden seçimi, adım ve tekrar sırası yok; paket notu var', (t) async {
    final s = SahteSunucu()..nkYaniti = _ucretsiz();
    await _ac(t, s);
    expect(find.text('Sayılar'), findsWidgets);
    expect(find.byKey(const ValueKey('nk-neden-metin')), findsOneWidget);
    expect(find.byKey(const ValueKey('nk-paket-notu')), findsOneWidget);
    expect(find.byKey(const ValueKey('nk-neden-bilmiyorum')), findsNothing);
    expect(find.byKey(const ValueKey('nk-adim-baslat')), findsNothing);
    expect(find.textContaining('Bugün 15 dakikalık adım'), findsNothing);
    expect(find.textContaining('Öncelik sırası'), findsNothing);
    expect(s.nkIstekleri.single, contains('oturum=$_oturum'));
    expect(find.textContaining('kesin bir net artışı vaat edilmez'), findsOneWidget);
  });

  testWidgets('Atılım: 4 neden seçeneği; seçim sunucuya doğru gövdeyle gider; adım yeni:true oturum açar', (t) async {
    final s = SahteSunucu()..nkSeviye = 1..nkYaniti = _atilim()..nkAdimYaniti = {'gorev': 'g2', 'oturumIstegi': {'mod': 'practice', 'adet': 8, 'ders': 'mat', 'konu': 'Sayılar', 'yeni': true}, 'adim': {'durum': 'hazir', 'adet': 8}};
    await _ac(t, s);
    for (final k in ['bilmiyorum', 'islem', 'dikkat', 'sure']) {
      expect(find.byKey(ValueKey('nk-neden-$k')), findsOneWidget);
    }
    await t.tap(find.byKey(const ValueKey('nk-neden-islem')));
    await t.pumpAndSettle();
    final post = s.nkIstekleri.firstWhere((e) => e.startsWith('POST neden'));
    expect(jsonDecode(post.substring('POST neden '.length)), {'oturum': _oturum, 'ders': 'mat', 'konu': 'Sayılar', 'neden': 'islem'});
    expect(find.text('Son adımın · Sayılar'), findsOneWidget);
    expect(find.textContaining('Tekrar çözülen: 2 (farklı soru sayılmaz)'), findsOneWidget);
    expect(find.textContaining('en az 3 yeni farklı soru gerekir'), findsOneWidget);
    expect(find.byKey(const ValueKey('nk-tekrar-Limit')), findsOneWidget);
    await t.tap(find.byKey(const ValueKey('nk-adim-baslat')));
    await t.pumpAndSettle();
    expect(s.nkIstekleri.any((e) => e.startsWith('POST adim') && e.contains('"ders":"mat"') && e.contains('"konu":"Sayılar"')), isTrue);
    final g = jsonDecode(s.sonOturumGovdesi!) as Map<String, dynamic>;
    expect(g['yeni'], true);
    expect(g['mod'], 'practice');
    expect(g['adet'], 8);
    expect(find.byType(SoruEkrani), findsOneWidget);
  });

  testWidgets('Yeterli yeni soru yoksa adım başlatılmaz; sunucu mesajı gösterilir, farklı soru uydurulmaz', (t) async {
    final s = SahteSunucu()..nkSeviye = 1..nkYaniti = _atilim(adimHazir: false);
    await _ac(t, s);
    expect(find.byKey(const ValueKey('nk-adim-baslat')), findsNothing);
    expect(find.textContaining('yalnızca 2 soru kaldı'), findsOneWidget);
    expect(find.textContaining('farklı soru ilerlemesi sayılmaz'), findsWidgets);
    expect(s.nkIstekleri.where((e) => e.startsWith('POST adim')), isEmpty);
  });

  testWidgets('Adım isteğinde sunucu 409 yeni_soru_az derse sunucu mesajı görünür ve oturum açılmaz', (t) async {
    final s = SahteSunucu()..nkSeviye = 1..nkYaniti = _atilim(); // kart "hazır" der ama sunucu o anda reddeder
    await _ac(t, s);
    await t.tap(find.byKey(const ValueKey('nk-adim-baslat')));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('nk-uyari')), findsOneWidget);
    expect(find.textContaining('yalnızca 2 soru kaldı'), findsWidgets);
    expect(find.byType(SoruEkrani), findsNothing);
  });

  testWidgets('Ağ hatası: hata kartı + Tekrar dene; tekrar denenince veri gelir', (t) async {
    final s = SahteSunucu()..nkAgHatasi = 2..nkYaniti = _ucretsiz(); // GET bir kez yeniden denenir: ilk deneme + yeniden deneme düşer
    await _ac(t, s);
    expect(find.byKey(const ValueKey('nk-hata')), findsOneWidget);
    expect(find.textContaining('İnternet bağlantına ulaşılamadı'), findsOneWidget);
    await t.tap(find.byKey(const ValueKey('nk-tekrar')));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('nk-kart')), findsOneWidget);
    expect(find.byKey(const ValueKey('nk-hata')), findsNothing);
  });

  testWidgets('Veri yetersiz / yanlış yok: öneri uydurulmaz, sunucu mesajı gösterilir', (t) async {
    final s = SahteSunucu()..nkYaniti = {'paket': 'ucretsiz', 'bugun': '2026-11-30', 'veri': {'cevap': 3, 'farkliSoru': 3}, 'oneri': null, 'mesaj': 'Bu oturumda yanlışın yok; zorlanılan konu önerilmedi.'};
    await _ac(t, s);
    expect(find.byKey(const ValueKey('nk-mesaj')), findsOneWidget);
    expect(find.byKey(const ValueKey('nk-konu')), findsNothing);
    expect(find.byKey(const ValueKey('nk-adim-baslat')), findsNothing);
  });

  testWidgets('Premium: öncelik sırası, deneme karşılaştırma ve haftalık özet sunucu verisinden', (t) async {
    final s = SahteSunucu()..nkSeviye = 2..nkYaniti = _premium();
    await _ac(t, s);
    expect(find.textContaining('1. Sayılar'), findsOneWidget);
    expect(find.textContaining('2. Optik'), findsOneWidget);
    expect(find.text('Son deneme 10.5 net, öncekinden 3.75 net fazla.'), findsOneWidget);
    expect(find.text('Bu hafta 20 soru, %60 doğru; önceki hafta 10 soru, %50 doğru.'), findsOneWidget);
    expect(find.textContaining('+3'), findsNothing);
  });

  testWidgets('Yetkisiz sunucu: ücretsiz hesapta neden POST 403 paket_gerekli döner (istemci gizleme tek güvenlik değildir)', (t) async {
    final s = SahteSunucu()..nkSeviye = 0;
    final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
    await api.anahtariYukle();
    await expectLater(api.netKurtarmaNeden(oturum: _oturum, ders: 'mat', konu: 'Sayılar', neden: 'islem'), throwsA(isA<ApiHata>().having((e) => e.kod, 'kod', 'paket_gerekli')));
    await expectLater(api.netKurtarmaAdim(tzDk: 180, ders: 'mat', konu: 'Sayılar'), throwsA(isA<ApiHata>().having((e) => e.kod, 'kod', 'paket_gerekli')));
  });

  for (final koyu in [false, true]) {
    for (final w in [320.0, 390.0]) {
      testWidgets('Net Kurtarma kartı ${w.toInt()} dp, ${koyu ? 'koyu' : 'açık'}, 2x yazı: taşma yok, başlıklar ekran okuyucuya başlık', (t) async {
        final sem = t.ensureSemantics();
        t.view.physicalSize = Size(w, 3600);
        t.view.devicePixelRatio = 1.0;
        addTearDown(t.view.resetPhysicalSize);
        addTearDown(t.view.resetDevicePixelRatio);
        final s = SahteSunucu()..nkSeviye = 2..nkYaniti = _premium();
        final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
        final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
        await m.baslat();
        // yalnız KART ayrı ölçülür: sonuç ekranının kendi yerleşimi ayrı testte (aşağıda)
        await t.pumpWidget(MaterialApp(
          theme: akeTema(koyu: koyu),
          builder: (c, x) => MediaQuery(data: MediaQuery.of(c).copyWith(textScaler: const TextScaler.linear(2.0)), child: x!),
          home: Scaffold(body: SingleChildScrollView(padding: const EdgeInsets.all(16), child: NetKurtarmaKarti(model: m, oturum: _oturum))),
        ));
        await t.pumpAndSettle();
        expect(t.takeException(), isNull);
        expect(find.byKey(const ValueKey('nk-kart')), findsOneWidget);
        expect(find.bySemanticsLabel('Öncelik sırası'), findsOneWidget);
        expect(find.bySemanticsLabel('Bu hafta ne değişti?'), findsOneWidget);
        expect(find.bySemanticsLabel('Bugün 15 dakikalık adım'), findsOneWidget);
        sem.dispose();
      });
    }
  }

  testWidgets('sonuç ekranı 320 dp, 2x yazı: halka ve kart taşmaz', (t) async {
    final s = SahteSunucu()..nkYaniti = _ucretsiz();
    await _ac(t, s, genislik: 320, olcek: 2.0);
    expect(t.takeException(), isNull);
    expect(find.byKey(const ValueKey('nk-kart')), findsOneWidget);
  });
}
