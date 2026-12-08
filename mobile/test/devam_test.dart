// "Kaldığın yerden devam et" · SAHTE sunucuyla (mobile/test/sahte_sunucu.dart): gerçek telefon/hesap testi DEĞİLDİR.
// Gerçek sunucu kuralları (kota ikinci kez düşmez, başkasının oturumu 404, anahtar yalnız cevaplanmışta): tests/soru-devam.test.mjs
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/ana_sayfa.dart' show DevamKarti;
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:ake_akademi/veri/devam_kaydi.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_sunucu.dart';

Future<(UygulamaModeli, AkeApi)> _kur(WidgetTester t, SahteSunucu s) async {
  t.view.physicalSize = const Size(390, 2400);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
  await m.baslat();
  return (m, api);
}

Future<void> _goster(WidgetTester t, Widget ekran) async {
  await t.pumpWidget(MaterialApp(key: UniqueKey(), theme: akeTema(koyu: false), home: ekran)); // UniqueKey: aynı ekran türü yeniden kurulsun (State sızmasın)
  await t.pumpAndSettle();
}

void main() {
  testWidgets('pratik: aynı oturum açılır, verilmiş cevap korunur, ilk cevapsız soruya gidilir, yeni oturum/kota YOK', (t) async {
    final s = SahteSunucu();
    final (m, api) = await _kur(t, s);
    final o = await api.oturumOlustur(istek: 'i1', adet: 2, ders: 'mat', konu: 'Sayılar');
    await api.cevapVer(oturum: o.oturum, soru: 'q1', secim: 2);
    final kota = s.kotaKullanilan, oturumIstegi = s.istekler.where((r) => r.url.path == '/api/soru/oturum').length;

    await _goster(t, SoruEkrani(model: m, devam: o.oturum));

    expect(find.text('Soru 2 / 2'), findsOneWidget, reason: 'q1 zaten cevaplı → ilk cevapsız soru');
    expect(s.devamIstekleri, 1);
    expect(s.kotaKullanilan, kota, reason: 'ücretsiz hak ikinci kez düşmez');
    expect(s.istekler.where((r) => r.url.path == '/api/soru/oturum').length, oturumIstegi, reason: 'yeni oturum açılmadı');
  });

  testWidgets('pratik: tüm sorular cevaplıysa son soruda kalır ve verilmiş sonuç görünür', (t) async {
    final s = SahteSunucu();
    final (m, api) = await _kur(t, s);
    final o = await api.oturumOlustur(istek: 'i2', adet: 2, ders: 'mat', konu: 'Sayılar');
    await api.cevapVer(oturum: o.oturum, soru: 'q1', secim: 2);
    await api.cevapVer(oturum: o.oturum, soru: 'q2', secim: 1); // yanlış (doğru 0)

    await _goster(t, SoruEkrani(model: m, devam: o.oturum));

    expect(find.text('Soru 2 / 2'), findsOneWidget);
    expect(find.textContaining('Yanlış'), findsWidgets, reason: 'cevap geri yüklendi: öğrenci aynı soruyu yeniden cevaplamaz');
    expect(find.text('Cevapla'), findsNothing);
  });

  testWidgets('hata metinleri: süresi dolmuş, bitmiş, başkasının/yok; hiçbiri yeni oturum açmaz', (t) async {
    final s = SahteSunucu();
    final (m, api) = await _kur(t, s);
    final o = await api.oturumOlustur(istek: 'i3', adet: 2, ders: 'mat', konu: 'Sayılar');

    s.oturumDurumu[o.oturum] = 'doldu';
    await _goster(t, SoruEkrani(model: m, devam: o.oturum));
    expect(find.text('Bu soru oturumunun süresi doldu. Yeni bir oturum başlat.'), findsOneWidget);

    s.oturumDurumu[o.oturum] = 'bitti';
    await _goster(t, SoruEkrani(model: m, devam: o.oturum));
    expect(find.text('Bu oturum zaten bitmiş; devam ettirilemez.'), findsOneWidget);

    s.hesapId = 'u2'; // başka hesap aynı oturum kimliğini isterse
    s.oturumDurumu.remove(o.oturum);
    await _goster(t, SoruEkrani(model: m, devam: o.oturum));
    expect(find.text('Bu oturum artık bulunamıyor.'), findsOneWidget);
    expect(s.istekler.where((r) => r.url.path == '/api/soru/oturum').length, 1, reason: 'yalnız ilk (test hazırlığı) oturum açıldı');
  });

  testWidgets('kalıcı devam hataları (süresi dolmuş / bitmiş / yok): işe yaramayan "Tekrar dene" YOK, "Geri dön" çıkış eylemi var', (t) async {
    final s = SahteSunucu();
    final (m, api) = await _kur(t, s);
    final o = await api.oturumOlustur(istek: 'k1', adet: 2, ders: 'mat', konu: 'Sayılar');
    for (final durum in ['doldu', 'bitti', null]) {
      if (durum == null) { s.oturumDurumu.remove(o.oturum); s.hesapId = 'u2'; } else { s.oturumDurumu[o.oturum] = durum; }
      await _goster(t, SoruEkrani(model: m, devam: o.oturum));
      expect(find.text('Tekrar dene'), findsNothing, reason: 'kalıcı hata ($durum) tekrar denemekle düzelmez');
      expect(find.text('Geri dön'), findsOneWidget, reason: 'çıkış eylemi ($durum)');
    }
  });

  testWidgets('kalıcı devam hatası denemede: "Tekrar dene" yok, "Geri dön" var, cihazdaki deneme planı kaydı temizlenir', (t) async {
    final s = SahteSunucu();
    final (m, api) = await _kur(t, s);
    final o = await api.oturumOlustur(istek: 'k2', adet: 2, ders: 'mat', sinav: true);
    final hesap = m.kullanici!.id;
    await m.devamKaydi.denemeKaydet(hesap, o.oturum, DenemePlani(adet: 2, sureDk: 20, ders: 'mat'));
    s.oturumDurumu[o.oturum] = 'bitti';

    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20), devam: o.oturum));

    expect(find.text('Tekrar dene'), findsNothing);
    expect(find.text('Geri dön'), findsOneWidget);
    expect(await m.devamKaydi.denemePlani(hesap, o.oturum), isNull, reason: 'bitmiş oturumun planı cihazda kalmaz');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('ağ kaybı: devam hatası "Tekrar dene" ile AYNI oturumu açar, kota değişmez', (t) async {
    final s = SahteSunucu();
    final (m, api) = await _kur(t, s);
    final o = await api.oturumOlustur(istek: 'i4', adet: 2, ders: 'mat', konu: 'Sayılar');
    final kota = s.kotaKullanilan;
    s.devamAgHatasi = 1;

    await _goster(t, SoruEkrani(model: m, devam: o.oturum));
    expect(find.text('Sorular açılamadı'), findsOneWidget);

    await t.tap(find.text('Tekrar dene'));
    await t.pumpAndSettle();
    expect(find.text('Soru 1 / 2'), findsOneWidget);
    expect(s.devamIstekleri, 2);
    expect(s.kotaKullanilan, kota);
  });

  testWidgets('deneme: cevaplar geri gelir, KALAN süre sunucu saatine göre (10 dk geçmiş → 20 dk planda 10:00)', (t) async {
    final s = SahteSunucu();
    final (m, api) = await _kur(t, s);
    final plan = DenemePlani(adet: 2, sureDk: 20, ders: 'mat');
    final o = await api.oturumOlustur(istek: 'd1', adet: 2, ders: 'mat', sinav: true);
    await api.sinavCevabi(oturum: o.oturum, soru: 'q1', secim: 2);
    await m.devamKaydi.denemeKaydet(m.kullanici!.id, o.oturum, plan);
    s.sunucuSimdi += 10 * 60 * 1000;

    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 99), devam: o.oturum));

    expect(find.text('1 cevaplandı'), findsOneWidget);
    final sure = t.widget<Text>(find.descendant(of: find.byKey(const ValueKey('deneme-sure')), matching: find.byType(Text))).data!;
    expect(sure, anyOf('10:00', '09:59'), reason: 'cihazdaki plan (20 dk) − sunucu saatiyle geçen 10 dk');
    expect(s.kotaKullanilan, 1, reason: 'yeni oturum/hak yok');
    // ekrandan çıkarken Timer'ı kapat
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('deneme: cihaz planı SİLİNMİŞ olsa da süre SUNUCUDAN gelir (plan kaydı yok → 20 dk, varsayılan DEĞİL)', (t) async {
    final s = SahteSunucu();
    final (m, api) = await _kur(t, s);
    final o = await api.oturumOlustur(istek: 'd3', adet: 2, ders: 'mat', sinav: true, sure: 20);
    expect(s.sonOturumGovdesi, contains('"sure":20'), reason: 'deneme başlarken süre sunucuya yazılır');
    await api.sinavCevabi(oturum: o.oturum, soru: 'q1', secim: 2);
    // plan kaydı YOK (yeniden kurulum/temizlenmiş cihaz); 2 soruluk varsayılan süre 20 dk'dan farklı olsun diye adet=2 için varsayılanı kullanmıyoruz
    s.sunucuSimdi += 5 * 60 * 1000;

    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 99), devam: o.oturum));

    final sure = t.widget<Text>(find.descendant(of: find.byKey(const ValueKey('deneme-sure')), matching: find.byType(Text))).data!;
    expect(sure, anyOf('15:00', '14:59'), reason: 'sunucudaki 20 dk − geçen 5 dk');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('deneme: süre kapalıyken dolmuşsa kayıtlı cevaplarla bitirilir (sonuç ekranı)', (t) async {
    final s = SahteSunucu();
    final (m, api) = await _kur(t, s);
    final o = await api.oturumOlustur(istek: 'd2', adet: 2, ders: 'mat', sinav: true);
    await api.sinavCevabi(oturum: o.oturum, soru: 'q1', secim: 2);
    await m.devamKaydi.denemeKaydet(m.kullanici!.id, o.oturum, DenemePlani(adet: 2, sureDk: 20, ders: 'mat'));
    s.sunucuSimdi += 25 * 60 * 1000;

    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20), devam: o.oturum));

    expect(find.byKey(const ValueKey('deneme-net')), findsOneWidget);
    expect(s.sinavCevaplari[o.oturum]!.length, 1);
  });

  testWidgets('ana sayfa kartı: açık oturumlar listelenir; çift dokunuşta TEK ekran/istek açılır', (t) async {
    final s = SahteSunucu();
    final (m, api) = await _kur(t, s);
    final o = await api.oturumOlustur(istek: 'k1', adet: 2, ders: 'mat', konu: 'Sayılar');
    await api.cevapVer(oturum: o.oturum, soru: 'q1', secim: 2);

    await _goster(t, Scaffold(body: DevamKarti(model: m)));
    expect(find.text('Kaldığın yerden devam et'), findsOneWidget);
    expect(find.text('Soru çözme · 1/2 cevaplandı'), findsOneWidget);

    final dugme = find.byKey(ValueKey('devam-et-${o.oturum}'));
    await t.tap(dugme);
    await t.tap(dugme, warnIfMissed: false);
    await t.pumpAndSettle();
    expect(s.devamIstekleri, 1, reason: 'ikinci dokunuş ikinci oturum açmadı');
    expect(find.text('Soru 2 / 2'), findsOneWidget);
  });

  testWidgets('hesap değişimi: başka hesabın oturumu kartta görünmez', (t) async {
    final s = SahteSunucu();
    final (m, api) = await _kur(t, s);
    await api.oturumOlustur(istek: 'h1', adet: 2, ders: 'mat', konu: 'Sayılar'); // u1'in oturumu
    s.hesapId = 'u2';

    await _goster(t, Scaffold(body: DevamKarti(model: m)));
    expect(find.text('Kaldığın yerden devam et'), findsNothing);
  });

  test('plan kaydı hesap başına: başka hesap ve başka oturum okuyamaz; bozuk kayıt null', () async {
    final d = BellekAyar();
    final k = DevamKaydi(d);
    final plan = DenemePlani(adet: 2, sureDk: 20, ders: 'mat');
    await k.denemeKaydet('u1', 'o1', plan);
    expect((await k.denemePlani('u1', 'o1'))!.sureDk, 20);
    expect(await k.denemePlani('u2', 'o1'), isNull);
    expect(await k.denemePlani('u1', 'o2'), isNull);
    await d.yaz('devam_plan_u1', '{bozuk');
    expect(await k.denemePlani('u1', 'o1'), isNull);
    await k.denemeKaydet('u1', 'o1', plan);
    await k.temizle('u1');
    expect(await k.denemePlani('u1', 'o1'), isNull);
  });
}
