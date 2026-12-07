import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

AkeApi _api(SahteSunucu s) => AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));

Future<UygulamaModeli> _ac(WidgetTester t, SahteSunucu s) async {
  t.view.physicalSize = const Size(390, 2400);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
  final api = _api(s);
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}))..magaza = SahteMagaza();
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.pumpAndSettle();
  return m;
}

Map<String, dynamic> _gorev(String id, int gun, String tur, {String ders = 'mat', String konu = 'Sayılar', int adet = 14, int yapilan = 0, bool bitti = false, bool bugun = false, String neden = '20 sorudan 12 yanlışın var (%40 doğru).'}) => {
      'id': id, 'gun': gun, 'tur': tur, 'ders': ders, 'konu': konu, 'adet': adet, 'neden': neden, 'tarih': '2026-11-${29 + gun > 30 ? '30' : 29 + gun}', 'bugun': bugun, 'yapilan': yapilan, 'bitti': bitti,
    };

Map<String, dynamic> _rota({int tamam = 0, bool doldu = false, Map<String, dynamic>? onceki}) => {
      'baslangic': '2026-11-29', 'gunNo': 1, 'suresiDoldu': doldu, 'tamam': tamam, 'toplam': 3, 'onceki': onceki,
      'gorevler': [
        _gorev('g0-0', 0, 'soru', bugun: true, bitti: tamam > 0, yapilan: tamam > 0 ? 14 : 0),
        _gorev('g1-0', 1, 'soru', konu: 'Limit', adet: 10, neden: '8 sorudan 5 yanlışın var (%38 doğru); geçen haftaya göre %20 düştü.'),
        _gorev('g6-1', 6, 'deneme', ders: '', konu: '', adet: 1, neden: 'Hafta sonu ölçümü: çalıştığın konuların denemede nasıl yansıdığını gör.'),
      ],
    };

Map<String, dynamic> _analiz() => {
      'pencereGun': 60, 'cevap': 48, 'dogru': 30, 'yanlis': 18, 'yeterli': true,
      'dersler': [
        {'ders': 'mat', 'konu': '', 'dogru': 30, 'yanlis': 18, 'cozulen': 48, 'yuzde': 63, 'buHafta': {'dogru': 10, 'yanlis': 2, 'yuzde': 83}, 'oncekiHafta': {'dogru': 8, 'yanlis': 6, 'yuzde': 57}, 'degisim': 26},
        {'ders': 'fizik', 'konu': '', 'dogru': 4, 'yanlis': 6, 'cozulen': 10, 'yuzde': 40, 'buHafta': {'dogru': 1, 'yanlis': 1, 'yuzde': 50}, 'oncekiHafta': {'dogru': 0, 'yanlis': 0, 'yuzde': 0}, 'degisim': null},
      ],
      'zayifKonular': [
        {'ders': 'mat', 'konu': 'Limit', 'dogru': 5, 'yanlis': 12, 'cozulen': 17, 'yuzde': 29, 'tekrarYanlis': 3, 'degisim': -20, 'buHafta': {'dogru': 1, 'yanlis': 5, 'yuzde': 17}, 'oncekiHafta': {'dogru': 4, 'yanlis': 2, 'yuzde': 67}, 'neden': '17 sorudan 12 yanlışın var (%29 doğru); 3 soruyu birden fazla kez yanlış yaptın.'},
        {'ders': 'fizik', 'konu': 'Optik', 'dogru': 2, 'yanlis': 6, 'cozulen': 8, 'yuzde': 25, 'tekrarYanlis': 0, 'degisim': null, 'buHafta': {'dogru': 1, 'yanlis': 1, 'yuzde': 50}, 'oncekiHafta': {'dogru': 0, 'yanlis': 0, 'yuzde': 0}, 'neden': '8 sorudan 6 yanlışın var (%25 doğru).'},
      ],
      'devam': {'ders': 'mat', 'konu': 'Limit', 'neden': '17 sorudan 12 yanlışın var (%29 doğru); 3 soruyu birden fazla kez yanlış yaptın.'},
      'denemeler': [
        {'tarih': '2026-11-28', 'dogru': 12, 'yanlis': 6, 'bos': 2, 'net': 10.5, 'dersler': [{'ders': 'mat', 'dogru': 12, 'yanlis': 6, 'bos': 2, 'net': 10.5}], 'enZayifKonular': [{'ders': 'mat', 'konu': 'Limit', 'yanlis': 4}]},
        {'tarih': '2026-11-21', 'dogru': 9, 'yanlis': 9, 'bos': 2, 'net': 6.75, 'dersler': [{'ders': 'mat', 'dogru': 9, 'yanlis': 9, 'bos': 2, 'net': 6.75}], 'enZayifKonular': []},
      ],
      'denemeDegisim': {'sonNet': 10.5, 'oncekiNet': 6.75, 'fark': 3.75},
    };

Future<void> _menu(WidgetTester t, UygulamaModeli m, MenuSayfasi s) async {
  m.menuyeGit(s);
  await t.pumpAndSettle();
}

void main() {
  testWidgets('P1) Menü: Premium girişleri yalnız sunucu Premium dediğinde görünür; Paketler satırı Premium satmaz', (t) async {
    final s = SahteSunucu();
    final m = await _ac(t, s);
    m.menuyeGit(null);
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('menu-rota')), findsNothing);
    expect(find.byKey(const ValueKey('menu-analiz')), findsNothing);
    expect(find.textContaining('Premium'), findsNothing, reason: 'Premium satışa kapalıyken menüde Premium reklamı yok');
    s.magazaPaketAcik = true; // sunucu hesabı Premium olarak döner
    m.sekmeGit(0);
    m.menuyeGit(null);
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('menu-rota')), findsOneWidget);
    expect(find.byKey(const ValueKey('menu-analiz')), findsOneWidget);
    expect(t.takeException(), isNull);
  });

  testWidgets('P2) Premium olmayan hesap sayfaya zorla gitse de sunucu 403 verir; "Premium pakete dahildir" görünür, çökme yok', (t) async {
    final s = SahteSunucu();
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    expect(find.text('Premium pakete dahildir'), findsOneWidget);
    await _menu(t, m, MenuSayfasi.analiz);
    expect(find.text('Premium pakete dahildir'), findsOneWidget);
    expect(s.premiumIstekleri.every((e) => e.startsWith('GET ')), isTrue);
    expect(t.takeException(), isNull);
  });

  testWidgets('P3) Rota: veri yetersizken uydurma rota yok; "Soru çöz" yönlendirmesi', (t) async {
    final s = SahteSunucu()..paketli = true;
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    expect(find.byKey(const ValueKey('rota-yok')), findsOneWidget);
    expect(find.text('Rota için biraz daha çözüm gerek'), findsOneWidget);
    expect(find.byKey(const ValueKey('rota-olustur')), findsNothing);
    await t.tap(find.byKey(const ValueKey('rota-soru-coz')));
    await t.pumpAndSettle();
    expect(m.sekme, 1);
  });

  testWidgets('P4) Rota: oluştur → görevler ve NEDEN yazar; sayaç; Başla soru ekranını ilgili konuyla açar; dönünce yeniden okunur', (t) async {
    final s = SahteSunucu()..paketli = true..rotaYeterli = true..rotaYenileYaniti = _rota();
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    expect(find.text('Rotanı oluşturmaya hazırsın'), findsOneWidget);
    await t.tap(find.byKey(const ValueKey('rota-olustur')));
    await t.pumpAndSettle();
    expect(s.premiumIstekleri.where((e) => e.startsWith('POST /rota-yenile')).length, 1);
    expect(find.byKey(const ValueKey('rota-ozet')), findsOneWidget);
    expect(find.text('0 / 3 görev tamamlandı'), findsOneWidget);
    expect(find.textContaining('Neden: 20 sorudan 12 yanlışın var'), findsOneWidget);
    expect(find.textContaining('Neden: 8 sorudan 5 yanlışın var'), findsOneWidget);
    expect(find.text('Mini deneme çöz'), findsOneWidget);
    expect(find.text('Günü gelince açılır.'), findsWidgets, reason: 'gelecek günlerin görevi bugün başlatılamaz');
    final okuma = s.premiumIstekleri.where((e) => e.startsWith('GET /rota')).length;
    await t.tap(find.byKey(const ValueKey('rota-basla-g0-0')));
    await t.pumpAndSettle();
    final govde = s.istekler.lastWhere((r) => r.url.path == '/api/soru/oturum').body;
    expect(govde, contains('"ders":"mat"'));
    expect(govde, contains('"konu":"Sayılar"'));
    s.rotaYaniti = {'rota': _rota(tamam: 1)}; // soru ekranında çözüldü → sunucu görevi tamamlandı sayar
    Navigator.of(t.element(find.byType(Scaffold).first)).pop();
    await t.pumpAndSettle();
    expect(s.premiumIstekleri.where((e) => e.startsWith('GET /rota')).length, okuma + 1, reason: 'dönüşte rota yeniden okundu');
    expect(find.text('1 / 3 görev tamamlandı'), findsOneWidget);
    expect(find.text('Tamamlandı'), findsOneWidget);
    expect(t.takeException(), isNull);
  });

  testWidgets('P5) Rota: ağ/sunucu hatasında anlaşılır hata + Tekrar dene; eski bilgi "güncel" diye sunulmaz', (t) async {
    final s = SahteSunucu()..paketli = true..rotaYaniti = {'rota': _rota()};
    s.premiumHatasi = 1;
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    expect(find.text('Rota getirilemedi'), findsOneWidget);
    await t.tap(find.text('Tekrar dene'));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('rota-ozet')), findsOneWidget);
    // rota varken yenileme başarısız olursa eski bilgi uyarıyla gösterilir
    s.premiumHatasi = 1;
    m.sekmeGit(0);
    m.sekmeGit(4);
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('rota-eski')), findsOneWidget);
    expect(find.byKey(const ValueKey('rota-ozet')), findsOneWidget);
  });

  testWidgets('P6) Rota: veri_yetersiz 422 sunucu mesajıyla gösterilir; rota değişmez', (t) async {
    final s = SahteSunucu()..paketli = true..rotaYeterli = true; // GET "yeterli" der ama yenile 422 döner (örn. veri arada değişti)
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    await t.tap(find.byKey(const ValueKey('rota-olustur')));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('rota-uyari')), findsOneWidget);
    expect(find.textContaining('en az 20 cevap'), findsOneWidget);
    expect(find.byKey(const ValueKey('rota-ozet')), findsNothing);
  });

  testWidgets('P7) Rota: geç gelen ESKİ yanıt yeni durumu ezmez (sekmeye dönüşte iki okuma yarışır)', (t) async {
    final s = SahteSunucu()..paketli = true..rotaYaniti = {'rota': _rota()};
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    expect(find.text('0 / 3 görev tamamlandı'), findsOneWidget);
    s.premiumTut = true;
    m.sekmeGit(0);
    await t.pump();
    m.sekmeGit(4); // okuma #1: sunucu 0 görev tamam diyor
    await t.pump();
    await t.pump();
    s.rotaYaniti = {'rota': _rota(tamam: 1)};
    m.sekmeGit(0);
    await t.pump();
    m.sekmeGit(4); // okuma #2: sunucu 1 görev tamam diyor
    await t.pump();
    await t.pump();
    expect(s.premiumTutulan.length, 2);
    s.premiumTutulan[1].complete(); // yeni yanıt önce
    await t.pump();
    await t.pump();
    expect(find.text('1 / 3 görev tamamlandı'), findsOneWidget);
    s.premiumTutulan[0].complete(); // ESKİ yanıt sonra
    await t.pump();
    await t.pump();
    expect(find.text('1 / 3 görev tamamlandı'), findsOneWidget, reason: 'eski yanıt yeni durumu ezmemeli');
    expect(find.text('0 / 3 görev tamamlandı'), findsNothing);
  });

  testWidgets('P8) Rota: 7 günü dolunca "Yeni rota oluştur"; önceki rotanın sonucu şeffaf gösterilir; geçmiş günler "Bu gün geçti"', (t) async {
    final r = _rota(doldu: true, onceki: {'tamam': 4, 'toplam': 9});
    r['gunNo'] = 7;
    final s = SahteSunucu()..paketli = true..rotaYaniti = {'rota': r};
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    expect(find.text('Rotanın 7 günü doldu'), findsOneWidget);
    expect(find.text('Yeni rota oluştur'), findsOneWidget);
    expect(find.textContaining('Önceki rotanda 4 / 9'), findsOneWidget);
    expect(find.text('Bu gün geçti'), findsWidgets);
  });

  testWidgets('P9) Analiz: devam konusu + nedeni, zayıf konular, ders değişimi, deneme farkı; "Bu konudan soru çöz" konuyu açar', (t) async {
    final s = SahteSunucu()..paketli = true..analizYaniti = _analiz();
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.analiz);
    expect(find.byKey(const ValueKey('analiz-devam')), findsOneWidget);
    expect(find.text('Matematik · Limit'), findsWidgets);
    expect(find.textContaining('3 soruyu birden fazla kez yanlış yaptın'), findsWidgets);
    expect(find.byKey(const ValueKey('analiz-zayif')), findsOneWidget);
    expect(find.text('Fizik · Optik'), findsOneWidget);
    expect(find.text('+26 puan'), findsOneWidget);
    expect(find.textContaining('Karşılaştırma için az veri'), findsOneWidget, reason: 'yetersiz veride değişim uydurulmaz');
    expect(find.textContaining('+3,75 net'), findsOneWidget);
    expect(find.textContaining('En çok yanlış: Limit (4)'), findsOneWidget);
    await t.tap(find.byKey(const ValueKey('analiz-devam-coz')));
    await t.pumpAndSettle();
    final govde = s.istekler.lastWhere((r) => r.url.path == '/api/soru/oturum').body;
    expect(govde, contains('"konu":"Limit"'));
    expect(t.takeException(), isNull);
  });

  testWidgets('P10) Analiz: veri yokken boş durum; hata + Tekrar dene', (t) async {
    final s = SahteSunucu()..paketli = true;
    s.premiumHatasi = 1;
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.analiz);
    expect(find.text('Analiz getirilemedi'), findsOneWidget);
    await t.tap(find.text('Tekrar dene'));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('analiz-bos')), findsOneWidget);
  });

  testWidgets('P11) Hesap ayrımı: oturum başka hesaba geçtiyse Premium istekleri ağa HİÇ çıkmaz', (t) async {
    final s = SahteSunucu()..paketli = true;
    final api = _api(s);
    await api.anahtariYukle();
    await api.ben();
    final once = s.premiumIstekleri.length;
    await expectLater(api.rotaOku(tzDk: 180, beklenenHesap: 'baska-hesap'), throwsA(isA<ApiHata>().having((e) => e.kod, 'kod', 'hesap_degisti')));
    await expectLater(api.premiumAnaliz(tzDk: 180, beklenenHesap: 'baska-hesap'), throwsA(isA<ApiHata>().having((e) => e.kod, 'kod', 'hesap_degisti')));
    await expectLater(api.rotaYenile(tzDk: 180, beklenenHesap: 'baska-hesap'), throwsA(isA<ApiHata>().having((e) => e.kod, 'kod', 'hesap_degisti')));
    expect(s.premiumIstekleri.length, once);
  });

  testWidgets('P12) Çıkış ve yeni hesap: önceki hesabın Premium girişi yeni hesaba miras kalmaz', (t) async {
    final s = SahteSunucu()..magazaPaketAcik = true;
    final m = await _ac(t, s);
    m.menuyeGit(null);
    await t.pumpAndSettle();
    expect(m.premiumMu, isTrue);
    await m.cikis();
    await t.pumpAndSettle();
    expect(m.premiumMu, isFalse);
    expect(m.hesapDurumu, isNull);
  });

  testWidgets('P13) Rota: havuzu yetmeyen konu "Yeterli soru yok" görünür, Başla çıkmaz; ilerleme "farklı soru" olarak yazılır', (t) async {
    final r = _rota();
    final g = (r['gorevler'] as List)[0] as Map<String, dynamic>;
    g['yeterliSoruYok'] = true;
    g['adet'] = 5;
    final s = SahteSunucu()..paketli = true..rotaYaniti = {'rota': r};
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    expect(find.byKey(const ValueKey('rota-yetersiz-g0-0')), findsOneWidget);
    expect(find.text('Yeterli soru yok'), findsOneWidget);
    expect(find.text('Bu konuda yeterli soru yok'), findsOneWidget);
    expect(find.byKey(const ValueKey('rota-basla-g0-0')), findsNothing, reason: 'çözülecek soru olmayan göreve Başla verilmez');
    expect(find.textContaining('0 / 10 farklı soru'), findsOneWidget);
  });

  testWidgets('P14) Sıradaki adım: bugünün görevi ilk kartta; ilerleme varsa "Devam et" ve kalan soru sayısı yazılır', (t) async {
    final r = _rota();
    final s = SahteSunucu()..paketli = true..rotaYaniti = {'rota': r};
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    expect(find.byKey(const ValueKey('rota-siradaki')), findsOneWidget);
    expect(find.text('Sıradaki adım'), findsOneWidget);
    expect(find.text('Bugün 14 farklı soru çözmen yeterli.'), findsOneWidget);
    expect(find.text('Başla'), findsWidgets);
    (r['gorevler'] as List)[0]['yapilan'] = 3;
    m.sekmeGit(0);
    m.sekmeGit(4);
    await t.pumpAndSettle();
    expect(find.text('Bugün 3 / 14 farklı soru çözdün; 11 soru kaldı.'), findsOneWidget);
    expect(find.text('Devam et'), findsWidgets);
    expect(find.byKey(const ValueKey('rota-siradaki-basla')), findsOneWidget);
  });

  testWidgets('P15) Havuzu yetmeyen bugünkü görev: ilk kartta NEDEN ve bugün yapılabilecek adım; yarının görevi açılmaz', (t) async {
    final r = _rota();
    final g0 = (r['gorevler'] as List)[0] as Map<String, dynamic>;
    g0['yeterliSoruYok'] = true;
    g0['adet'] = 5;
    final s = SahteSunucu()..paketli = true..rotaYaniti = {'rota': r};
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    final kart = find.byKey(const ValueKey('rota-siradaki'));
    expect(kart, findsOneWidget);
    expect(find.descendant(of: kart, matching: find.textContaining('yeterli farklı soru yok')), findsOneWidget, reason: 'neden ilk görünen kartta');
    expect(find.descendant(of: kart, matching: find.textContaining('Matematik')), findsOneWidget);
    expect(find.descendant(of: kart, matching: find.textContaining('günü gelince açılır')), findsOneWidget, reason: 'sonraki günler erken açılmaz');
    expect(find.byKey(const ValueKey('rota-siradaki-basla')), findsNothing);
    expect(find.byKey(const ValueKey('rota-basla-g1-0')), findsNothing, reason: 'yarının görevi erken açılmaz');
    expect(find.byKey(const ValueKey('rota-yetersiz-aciklama-g0-0')), findsOneWidget);
    m.sekmeGit(4);
    await t.tap(find.byKey(const ValueKey('rota-siradaki-serbest')));
    await t.pumpAndSettle();
    expect(m.sekme, 1, reason: 'bugünkü uygun adım: Soru çöz sekmesinde serbest çalışma');
  });

  testWidgets('P17) Rota yokken öğrenci nerede olduğunu görür: "Şu an: 12 cevap, 9 farklı soru."', (t) async {
    final s = SahteSunucu()..paketli = true..rotaYaniti = {'rota': null, 'yeterli': false, 'cevap': 12, 'farkliSoru': 9, 'gerekenCevap': 20, 'gerekenFarkli': 15};
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    expect(find.text('Şu an: 12 cevap, 9 farklı soru.'), findsOneWidget);
    expect(find.textContaining('en az 20 cevap (en az 15 farklı soru)'), findsOneWidget);
    expect(find.byKey(const ValueKey('rota-soru-coz')), findsOneWidget);
  });

  testWidgets('P18) "Rotayı yeniden hesapla" görev listesinin SONUNDA ikincil eylem; onay ilerlemeye etkisini açıklar, Vazgeç istek göndermez', (t) async {
    final r = _rota(tamam: 1);
    final s = SahteSunucu()..paketli = true..rotaYaniti = {'rota': r}..rotaYenileYaniti = _rota();
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    final liste = find.byKey(const ValueKey('rota-liste'));
    final yenile = find.byKey(const ValueKey('rota-yenile'));
    expect(find.descendant(of: find.byKey(const ValueKey('rota-ozet')), matching: yenile), findsNothing, reason: 'özet kartında ikincil eylem yok');
    await t.dragUntilVisible(yenile, liste, const Offset(0, -300));
    await t.ensureVisible(yenile);
    await t.pumpAndSettle();
    final sonGorev = t.getTopLeft(find.byKey(const ValueKey('rota-gorev-g6-1'))).dy;
    expect(t.getTopLeft(yenile).dy, greaterThan(sonGorev), reason: 'son görevden sonra gelir');
    await t.tap(yenile);
    await t.pumpAndSettle();
    expect(find.text('Rota yeniden hesaplansın mı?'), findsOneWidget);
    expect(find.descendant(of: find.byType(AlertDialog), matching: find.textContaining('1 / 3 görev tamamlandı')), findsOneWidget, reason: 'mevcut ilerleme yazılır');
    expect(find.descendant(of: find.byType(AlertDialog), matching: find.textContaining('önceki rota')), findsOneWidget);
    expect(find.textContaining('sayaç 0'), findsOneWidget);
    expect(find.textContaining('silinmez'), findsOneWidget);
    await t.tap(find.text('Vazgeç'));
    await t.pumpAndSettle();
    expect(s.premiumIstekleri.where((e) => e.startsWith('POST /rota-yenile')), isEmpty, reason: 'vazgeçince istek yok');
    await t.tap(yenile);
    await t.pumpAndSettle();
    await t.tap(find.text('Yeniden hesapla'));
    await t.pumpAndSettle();
    expect(s.premiumIstekleri.where((e) => e.startsWith('POST /rota-yenile')).length, 1);
    await t.dragUntilVisible(find.byKey(const ValueKey('rota-sayac')), liste, const Offset(0, 300));
    expect(find.text('0 / 3 görev tamamlandı'), findsOneWidget);
    expect(t.takeException(), isNull);
  });

  testWidgets('P19) Rota yok açıklaması: "Tekrarlar farklı soru sayısını artırmaz."; eski cümle yok', (t) async {
    final s = SahteSunucu()..paketli = true..rotaYaniti = {'rota': null, 'yeterli': false, 'cevap': 12, 'farkliSoru': 9, 'gerekenCevap': 20, 'gerekenFarkli': 15};
    final m = await _ac(t, s);
    await _menu(t, m, MenuSayfasi.rota);
    expect(find.textContaining('Tekrarlar farklı soru sayısını artırmaz.'), findsOneWidget);
    expect(find.textContaining('Aynı soruları tekrar çözmek'), findsNothing);
  });

  for (final (genislik, tema) in [(320.0, 'acik'), (320.0, 'koyu'), (390.0, 'acik'), (390.0, 'koyu')]) {
    testWidgets('P20) Büyük yazı (2x) ve ekran okuyucu ($genislik dp, $tema): rota sonu, onay, yeterli soru yok kartı taşmaz; düğmeler etiketli', (t) async {
      final handle = t.ensureSemantics();
      t.view.physicalSize = Size(genislik, 2400);
      t.view.devicePixelRatio = 1.0;
      t.platformDispatcher.textScaleFactorTestValue = 2.0;
      addTearDown(t.view.resetPhysicalSize);
      addTearDown(t.view.resetDevicePixelRatio);
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      final r = _rota(tamam: 1);
      ((r['gorevler'] as List)[1] as Map<String, dynamic>)['yeterliSoruYok'] = true;
      final s = SahteSunucu()..paketli = true..rotaYaniti = {'rota': r}..rotaYenileYaniti = _rota();
      final api = _api(s);
      final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali', 'tema': tema}))..magaza = SahteMagaza();
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.pumpAndSettle();
      await _menu(t, m, MenuSayfasi.rota);
      final sorunlar = <String>[];
      Future<void> denetle(String ad) async {
        for (final k in [androidTapTargetGuideline, labeledTapTargetGuideline, textContrastGuideline]) {
          final e = await k.evaluate(t);
          if (!e.passed) sorunlar.add('[$ad] ${k.description}: ${e.reason}');
        }
      }
      await denetle('rota-ust');
      final yenile = find.byKey(const ValueKey('rota-yenile'));
      await t.dragUntilVisible(yenile, find.byKey(const ValueKey('rota-liste')), const Offset(0, -300));
      await t.ensureVisible(yenile);
      await t.pumpAndSettle();
      expect(t.getSemantics(yenile).label, contains('Rotayı yeniden hesapla'));
      await denetle('rota-son');
      await t.tap(yenile);
      await t.pumpAndSettle();
      expect(find.text('Rota yeniden hesaplansın mı?'), findsOneWidget);
      expect(t.getSemantics(find.text('Yeniden hesapla')).label, contains('Yeniden hesapla'));
      expect(t.getSemantics(find.text('Vazgeç')).label, contains('Vazgeç'));
      await denetle('onay');
      expect(t.takeException(), isNull, reason: 'büyük yazıda taşma/hata yok');
      handle.dispose();
      expect(sorunlar, isEmpty, reason: sorunlar.join('\n'));
    });
  }

  for (final (genislik, tema) in [(320.0, 'acik'), (320.0, 'koyu'), (390.0, 'acik'), (390.0, 'koyu')]) {
    testWidgets('P16) Erişilebilirlik ($genislik dp, $tema): dokunma hedefi, etiket ve metin karşıtlığı — rota, rota yok, analiz', (t) async {
      final handle = t.ensureSemantics();
      Future<UygulamaModeli> ac(SahteSunucu s) async {
        t.view.physicalSize = Size(genislik, 2400);
        t.view.devicePixelRatio = 1.0;
        await t.pumpWidget(const SizedBox());
        final api = _api(s);
        final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali', 'tema': tema}))..magaza = SahteMagaza();
        await m.baslat();
        await t.pumpWidget(AkeUygulamasi(model: m));
        await t.pumpAndSettle();
        return m;
      }
      addTearDown(t.view.resetPhysicalSize);
      addTearDown(t.view.resetDevicePixelRatio);
      final sorunlar = <String>[];
      Future<void> denetle(String ad) async {
        for (final k in [androidTapTargetGuideline, labeledTapTargetGuideline, textContrastGuideline]) {
          final e = await k.evaluate(t);
          if (!e.passed) sorunlar.add('[$ad] ${k.description}: ${e.reason}');
        }
      }

      var s = SahteSunucu()..paketli = true..rotaYaniti = {'rota': _rota()};
      var m = await ac(s);
      await _menu(t, m, MenuSayfasi.rota);
      await denetle('rota');
      s = SahteSunucu()..paketli = true;
      m = await ac(s);
      await _menu(t, m, MenuSayfasi.rota);
      await denetle('rota-yok');
      s = SahteSunucu()..paketli = true..analizYaniti = _analiz();
      m = await ac(s);
      await _menu(t, m, MenuSayfasi.analiz);
      await denetle('analiz');
      handle.dispose();
      expect(sorunlar, isEmpty, reason: sorunlar.join('\n'));
    });
  }
}
