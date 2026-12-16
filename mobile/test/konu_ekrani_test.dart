import 'dart:convert';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/konu.dart';
import 'package:ake_akademi/veri/konu.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

/// Konu anlatımı ekranı (taslak dalı): sunucu sözleşmesini (lib/konu-api.js) taklit eden SENTETİK sunucu; gerçek taslak metni kullanılmaz.
/// Kanıt sınıfı: widget (Flutter widget render). Emülatör/simülatör/gerçek cihaz DEĞİL.
class _Sunucu {
  bool kapali = false, satinAlmaAcik = false;
  String? acModu; // null | 'kes' (bağlantı kesildi) | '503' (tablo hazır değil)
  /// /ilgili yanıtı: uygunSayi null → etiket yok. Sunucu etiketi "Bu konuya bağlı sorular" dese bile kimlikDurumu ai-onerisi ise mobil bekleyen etiketini gösterir.
  int? uygunSayi = 6;  // düzen testlerinde de aynı değer: 6
  String kimlikDurumu = 'ai-onerisi', ilgiliEtiket = 'Önerilen sorular — eğitmen incelemesi bekliyor';
  /// Hesap planı (sunucu belgesi + sürüm): PUT koşullu; veriCakismasi>0 → ilk N yazma 409 'eski'.
  List<Map<String, dynamic>> gorevler = [];
  int surum = 1, veriCakismasi = 0;
  final yazmalar = <Map<String, dynamic>>[];
  final istekler = <String>[];
  http.Response _y(int d, Map<String, dynamic> g) => http.Response(jsonEncode(g), d, headers: {'content-type': 'application/json; charset=utf-8'});
  Map<String, dynamic> get _ozet => {'id': 'tyt-mat-x', 'sinav': 'TYT', 'ders': 'mat', 'konu': 'Deneme konusu', 'altKonu': 'Alt konu', 'sira': 1, 'durum': 'taslak', 'etiket': 'TASLAK — eğitmen incelemesi bekliyor', 'kazanimNotu': 'Resmî kazanım eşlemesi bekliyor.', 'surum': 1, 'guncelle2027': true};
  Map<String, dynamic> get _kisa => {'sureSn': 60, 'metin': 'Kısa özet metni', 'maddeler': ['Madde bir', 'Madde iki']};
  Map<String, dynamic> get _kilit => {'gerekli': 'atilim', 'satinAlmaAcik': satinAlmaAcik, 'kodVar': true, 'mesaj': 'Her dersin seçilmiş bir ücretsiz tam konusu vardır. Diğer konular Atılım paketiyle açılır.'};
  late final MockClient istemci = MockClient((r) async {
    istekler.add('${r.method} ${r.url.path}');
    if (kapali) return _y(404, {'error': 'bulunamadi'});
    if (r.url.path == '/api/hesap/veri' && r.method == 'GET') return _y(200, {'alanlar': {'plan': {'plan': {'tasks': gorevler}}}, 'u': {'plan': surum}});
    if (r.url.path == '/api/hesap/veri/plan' && r.method == 'PUT') {
      final g = jsonDecode(r.body) as Map<String, dynamic>;
      yazmalar.add(g);
      if (veriCakismasi > 0) { veriCakismasi--; surum++; return _y(409, {'error': 'eski', 'u': surum}); }
      if (g['_b'] != surum) return _y(409, {'error': 'eski', 'u': surum});
      gorevler = [for (final t in (g['plan']['tasks'] as List)) Map<String, dynamic>.from(t as Map)];
      surum++;
      return _y(200, {'ok': true, 'u': surum});
    }
    final y = r.url.path.replaceFirst('/api/konu/', '');
    if (y == 'katalog') {
      return _y(200, {'erisimKurallari': [{'kod': 'ozet', 'baslik': 'Ücretsiz özet', 'metin': 'Her konunun 1 dakikalık özeti herkese açık; giriş gerekmez.', 'sende': true}, {'kod': 'ilk-konu', 'baslik': 'Her dersin bir tam konusu', 'metin': 'Giriş yaptığında seçilmiş bir tam konuyu ücretsiz okursun.', 'sende': false}, {'kod': 'atilim', 'baslik': 'Atılım', 'metin': 'Tüm konuların tam anlatımı.', 'sende': false, 'not': 'Satın alma henüz açılmadı; erişim kodun varsa girebilirsin.'}, {'kod': 'premium', 'baslik': 'Premium', 'metin': 'Kişisel tekrar.', 'sende': false}], 'dersler': {'mat': {'ad': 'Matematik', 'sinav': 'TYT', 'adayKonu': 45, 'hazir': 1, 'bos': '', 'konular': [{..._ozet, 'erisim': {'tam': true}}]}, 'turkce': {'ad': 'Türkçe', 'sinav': 'TYT', 'adayKonu': 17, 'hazir': 0, 'bos': 'Bu ders için konu anlatımı henüz hazır değil.', 'konular': []}}, 'sayac': {'toplam': 387, 'taslak': 3, 'incelemede': 0, 'onayli': 0, 'yayinda': 0}, 'giris': true, 'plan': null, 'limit': _kilit});
    }
    if (y == 'tyt-mat-x/kisa') return _y(200, {'konu': {..._ozet, 'kisa': _kisa}});
    if (y == 'tyt-mat-x/tam') {
      return _y(200, {'konu': {..._ozet, 'kisa': _kisa, 'tam': {'bolumler': [{'id': 'b1', 'baslik': 'Birinci bölüm', 'govde': 'Birinci bölüm gövdesi'}], 'ornekler': [{'id': 'o1', 'soru': 'Örnek soru', 'adimlar': [{'metin': 'Adım bir'}], 'sonuc': 'x = 4'}], 'yayginHatalar': [{'hata': 'Hata metni', 'duzeltme': 'Doğrusu metni'}]},
        'yoklama': [for (var i = 0; i < 3; i++) {'id': 'y$i', 'soru': 'Kontrol sorusu $i', 'secenekler': ['A$i', 'B$i', 'C$i', 'D$i']}], 'tekrarAdimi': {'baslik': 'Tekrar adımı', 'sureDk': 15, 'aralikGun': [1, 3, 7]}, 'ilgiliSoru': {'ders': 'mat', 'konular': ['Deneme konusu'], 'adet': 3}}});
    }
    if (y == 'tyt-mat-x/yoklama') {
      final c = (jsonDecode(r.body)['cevaplar'] as List).cast<int>();
      return _y(200, {'skor': c.where((e) => e == 0).length, 'toplam': 3, 'sonuclar': [for (final e in c) {'id': 'y', 'secilen': e, 'dogru': e == 0, 'dogruSecenek': 0, 'aciklama': 'Açıklama'}], 'kisiselTekrar': {'kilitli': true, 'mesaj': 'Yanlışlarına göre kişisel tekrar Premium ile açılır.'}});
    }
    if (y == 'tyt-mat-x/ilgili') return _y(200, {'ders': 'mat', 'konular': ['Deneme konusu'], 'uygunSayi': uygunSayi, 'kimlikDurumu': kimlikDurumu, 'etiket': uygunSayi == null ? null : ilgiliEtiket, 'soruCoz': {'ders': 'mat', 'konu': 'Deneme konusu'}});
    if (y == 'tyt-mat-x/ac' && acModu == 'kes') throw http.ClientException('bağlantı kesildi');
    if (y == 'tyt-mat-x/ac' && acModu == '503') return _y(503, {'error': 'hazir_degil'});
    if (y == 'tyt-mat-x/ac') return _y(200, {'ok': true});
    if (y == 'tyt-mat-x/bitir') return _y(200, {'bitti': true, 'tekrarAdimi': {}, 'sonraki': {'id': 'tyt-mat-y', 'limit': _kilit}});
    return _y(404, {'error': 'bulunamadi'});
  });
}

Future<UygulamaModeli> _model(_Sunucu s) async {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu('a' * 48));
  await api.anahtariYukle();
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
}

Future<void> _ekran(WidgetTester t, UygulamaModeli m, {Size boyut = const Size(390, 844), double yazi = 1.0, bool koyu = false}) async {
  t.view.physicalSize = boyut;
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
  await t.pumpWidget(MaterialApp(
    theme: akeTema(koyu: koyu),
    builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(textScaler: TextScaler.linear(yazi)), child: w!),
    home: KonuEkrani(model: m),
  ));
  await t.pumpAndSettle();
}

/// ListView tembel kurulur: hedef ekranda değilse önce kaydır.
Future<void> _goster(WidgetTester t, Finder f) async {
  await t.scrollUntilVisible(f, 300, scrollable: find.byType(Scrollable).first);
  await t.pump();
}

void main() {
  testWidgets('bayrak kapalıyken dürüst boş durum, sahte içerik yok', (t) async {
    final s = _Sunucu()..kapali = true;
    await _ekran(t, await _model(s));
    expect(find.text('Konu anlatımı henüz açık değil'), findsOneWidget);
    expect(find.text('Kısa özet metni'), findsNothing);
  });

  testWidgets('liste: sınav/ders, hazır olmayan ders için dürüst mesaj, sayaçlar', (t) async {
    await _ekran(t, await _model(_Sunucu()));
    expect(find.text('TYT'), findsOneWidget);
    expect(find.textContaining('henüz hazır değil'), findsOneWidget);
    expect(find.textContaining('taslak 3 · onaylı 0 · yayında 0'), findsOneWidget);
  });

  testWidgets('akış: özet → tam → kontrol (sunucuda puanlanır) → bitir; kilit görünür, satın alma kapalıyken "Paketleri gör" YOK', (t) async {
    final s = _Sunucu();
    await _ekran(t, await _model(s));
    await t.tap(find.text('Deneme konusu'));
    await t.pumpAndSettle();
    expect(find.text('Kısa özet metni'), findsOneWidget);
    expect(find.textContaining('TASLAK — eğitmen incelemesi bekliyor'), findsOneWidget);
    expect(find.text('Birinci bölüm gövdesi'), findsNothing);
    await t.tap(find.text('Tam anlatımı aç'));
    await t.pumpAndSettle();
    expect(find.text('Birinci bölüm gövdesi'), findsOneWidget);
    for (var i = 0; i < 3; i++) {
      await _goster(t, find.byKey(ValueKey('konu-sec-$i-0')));
      await t.tap(find.byKey(ValueKey('konu-sec-$i-0')));
      await t.pump();
    }
    await _goster(t, find.text('Kontrol et'));
    await t.tap(find.text('Kontrol et'));
    await t.pumpAndSettle();
    expect(find.textContaining('3/3 doğru'), findsOneWidget);
    expect(find.textContaining('Premium ile açılır'), findsOneWidget);
    await _goster(t, find.text('Konuyu bitir'));
    await t.tap(find.text('Konuyu bitir'));
    await t.pumpAndSettle();
    await _goster(t, find.text('Sonraki konular kilitli'));
    expect(find.text('Sonraki konular kilitli'), findsOneWidget);
    expect(find.text('Satın alma henüz açılmadı.'), findsOneWidget);
    expect(find.text('Paketleri gör'), findsNothing);
    expect(s.istekler, contains('POST /api/konu/tyt-mat-x/yoklama'));
  });

  testWidgets('satın alma sunucuda açıksa "Paketleri gör" görünür', (t) async {
    final s = _Sunucu()..satinAlmaAcik = true;
    await _ekran(t, await _model(s));
    await t.tap(find.text('Deneme konusu'));
    await t.pumpAndSettle();
    await t.tap(find.text('Tam anlatımı aç'));
    await t.pumpAndSettle();
    await _goster(t, find.text('Konuyu bitir'));
    await t.tap(find.text('Konuyu bitir'));
    await t.pumpAndSettle();
    await _goster(t, find.text('Paketleri gör'));
    expect(find.text('Paketleri gör'), findsOneWidget);
  });

  for (final b in const [Size(320, 640), Size(390, 844), Size(820, 1180), Size(1180, 820), Size(673, 841)]) {
    for (final koyu in const [false, true]) {
      testWidgets('düzen ${b.width.toInt()}x${b.height.toInt()} ${koyu ? "koyu" : "açık"} 2x yazı: taşma/istisna yok', (t) async {
        await _ekran(t, await _model(_Sunucu()), boyut: b, yazi: 2.0, koyu: koyu);
        await _goster(t, find.text('Deneme konusu'));
        await t.tap(find.text('Deneme konusu'));
        await t.pumpAndSettle();
        expect(find.text('Kısa özet metni'), findsOneWidget);
        await _goster(t, find.text('Tam anlatımı aç'));
        await t.tap(find.text('Tam anlatımı aç'));
        await t.pumpAndSettle();
        await _goster(t, find.textContaining('Önerilen sorular — eğitmen incelemesi bekliyor: 6 soru'));
        expect(find.textContaining('Önerilen sorular — eğitmen incelemesi bekliyor: 6 soru'), findsOneWidget);
        await _goster(t, find.text('İlk tekrarı planıma ekle'));
        expect(find.text('İlk tekrarı planıma ekle'), findsOneWidget);
        expect(t.takeException(), isNull);
      });
    }
  }

  testWidgets('erişim açıklaması listede görünür (web ile aynı dört sınır), satın alma eylemi yok; tam anlatım açılınca açılış kaydı POST ile gider (GET yazmaz)', (t) async {
    final s = _Sunucu();
    await _ekran(t, await _model(s));
    expect(find.text('Ne açık, ne kapalı?'), findsOneWidget);
    expect(find.textContaining('Ücretsiz özet'), findsOneWidget);
    expect(find.textContaining('Her dersin bir tam konusu'), findsOneWidget);
    expect(find.textContaining('Atılım'), findsOneWidget);
    expect(find.textContaining('Premium'), findsOneWidget);
    expect(find.text('Paketleri gör'), findsNothing);
    await t.tap(find.text('Deneme konusu'));
    await t.pumpAndSettle();
    await t.tap(find.text('Tam anlatımı aç'));
    await t.pumpAndSettle();
    expect(s.istekler, contains('POST /api/konu/tyt-mat-x/ac'));
    expect(s.istekler.where((e) => e.startsWith('GET') && e.endsWith('/ac')), isEmpty);
  });

  Future<void> _tamaKadar(WidgetTester t, _Sunucu s, {DateTime? saat}) async {
    final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu('a' * 48));
    await api.anahtariYukle();
    final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}), saat: () => saat ?? DateTime(2026, 12, 16, 10)); // Çarşamba
    await _ekran(t, m);
    await t.tap(find.text('Deneme konusu'));
    await t.pumpAndSettle();
    await t.tap(find.text('Tam anlatımı aç'));
    await t.pumpAndSettle();
  }

  testWidgets('ilgili soru: "Önerilen sorular — eğitmen incelemesi bekliyor" + sayı; sunucu etiketi onaylı dese de kimlikDurumu ai-onerisi iken onaylı gibi görünmez; kimlik/gövde yok', (t) async {
    final s = _Sunucu()..ilgiliEtiket = 'Bu konuya bağlı sorular';
    await _tamaKadar(t, s);
    await _goster(t, find.textContaining('eğitmen incelemesi bekliyor: 6 soru'));
    expect(find.textContaining('Önerilen sorular — eğitmen incelemesi bekliyor: 6 soru'), findsOneWidget);
    expect(find.textContaining('Bu konuya bağlı sorular'), findsNothing);
    expect(find.textContaining('tek tek incelenen soru kimliklerinden'), findsOneWidget);
    expect(s.istekler, contains('GET /api/konu/tyt-mat-x/ilgili'));
  });

  testWidgets('ilgili soru: incelenmiş kimlik yoksa (uygunSayi null) hiçbir etiket ya da sayı gösterilmez', (t) async {
    final s = _Sunucu()..uygunSayi = null;
    await _tamaKadar(t, s);
    await _goster(t, find.text('Konuyu bitir'));
    expect(find.textContaining('Önerilen sorular'), findsNothing);
    expect(find.textContaining('soru. Bu sayı'), findsNothing);
  });

  testWidgets('plan: konu açmak/tam anlatım plan YAZMAZ; yalnız düğmeye dokununca 1 görev yazılır (gün = bugün + ilk aralık, 15 dk, yapılmadı)', (t) async {
    final s = _Sunucu();
    await _tamaKadar(t, s);
    expect(s.yazmalar, isEmpty);
    expect(s.gorevler, isEmpty);
    await _goster(t, find.text('İlk tekrarı planıma ekle'));
    await t.tap(find.text('İlk tekrarı planıma ekle'));
    await t.pumpAndSettle();
    expect(s.yazmalar, hasLength(1));
    expect(s.gorevler, hasLength(1));
    expect(s.gorevler.first['text'], 'Deneme konusu — Tekrar adımı');
    expect(s.gorevler.first['day'], 3); // Çarşamba(2) + 1 gün = Perşembe(3)
    expect(s.gorevler.first['min'], 15);
    expect(s.gorevler.first['s'], 'mat');
    expect(s.gorevler.first['done'], false);
    expect(find.text('İlk tekrar planına eklendi.'), findsOneWidget);
  });

  testWidgets('plan: aynı isteğin tekrarı çift görev oluşturmaz (ikinci dokunuş: "zaten planında", ek yazma yok)', (t) async {
    final s = _Sunucu();
    await _tamaKadar(t, s);
    await _goster(t, find.text('İlk tekrarı planıma ekle'));
    await t.tap(find.text('İlk tekrarı planıma ekle'));
    await t.pumpAndSettle();
    await t.pump(const Duration(seconds: 5));
    await t.tap(find.text('İlk tekrarı planıma ekle'));
    await t.pumpAndSettle();
    expect(s.gorevler, hasLength(1));
    expect(s.yazmalar, hasLength(1));
    expect(find.text('Bu tekrar zaten planında.'), findsOneWidget);
  });

  testWidgets('plan: art arda hızlı iki dokunuş tek görev yazar (düğme yazım bitene dek kapalı)', (t) async {
    final s = _Sunucu();
    await _tamaKadar(t, s);
    await _goster(t, find.text('İlk tekrarı planıma ekle'));
    await t.tap(find.text('İlk tekrarı planıma ekle'));
    await t.pump(); // yazım sürüyor: ikinci dokunuş
    final ikinci = find.text('Ekleniyor…');
    if (ikinci.evaluate().isNotEmpty) await t.tap(ikinci, warnIfMissed: false);
    await t.pumpAndSettle();
    expect(s.gorevler, hasLength(1));
  });

  testWidgets('plan: koşullu yazma 409 verirse yeniden okuyup bir kez yazar; sonuçta yine tek görev', (t) async {
    final s = _Sunucu()..veriCakismasi = 1;
    await _tamaKadar(t, s);
    await _goster(t, find.text('İlk tekrarı planıma ekle'));
    await t.tap(find.text('İlk tekrarı planıma ekle'));
    await t.pumpAndSettle();
    expect(s.yazmalar, hasLength(2)); // 1. deneme 409, 2. deneme başarılı
    expect(s.gorevler, hasLength(1));
  });

  testWidgets('plan: aynı konu başka bir cihazda zaten eklenmişse (planda var) hiç yazılmaz', (t) async {
    final s = _Sunucu()..gorevler = [{'id': 'baska', 'day': 3, 'text': 'Deneme konusu — Tekrar adımı', 's': 'mat', 'min': 15, 'done': false}];
    await _tamaKadar(t, s);
    await _goster(t, find.text('İlk tekrarı planıma ekle'));
    await t.tap(find.text('İlk tekrarı planıma ekle'));
    await t.pumpAndSettle();
    expect(s.yazmalar, isEmpty);
    expect(s.gorevler, hasLength(1));
  });

  testWidgets('plan: Pazar → Pazartesi geçişi (Pazar + 1 gün = gün 0)', (t) async {
    final s = _Sunucu();
    await _tamaKadar(t, s, saat: DateTime(2026, 12, 20, 10)); // Pazar
    await _goster(t, find.text('İlk tekrarı planıma ekle'));
    await t.tap(find.text('İlk tekrarı planıma ekle'));
    await t.pumpAndSettle();
    expect(s.gorevler.single['day'], 0);
  });

  test('konuPlanGunu / konuPlanMetni: saf kurallar (web ile aynı)', () {
    expect(konuPlanGunu(6, [1, 3, 7]), 0);
    expect(konuPlanGunu(5, [1, 3, 7]), 6);
    expect(konuPlanGunu(0, [0]), 1);
    expect(konuPlanGunu(4, []), 5);
    expect(konuPlanMetni('Üslü sayılar', 'Üslü sayılar · 5 soruluk tekrar'), 'Üslü sayılar · 5 soruluk tekrar');
    expect(konuPlanMetni('Köklü sayılar', '5 soruluk tekrar'), isNot(konuPlanMetni('Üslü sayılar', '5 soruluk tekrar')));
    expect(konuPlanMetni('K', 'x' * 200).length, 140);
  });

  testWidgets('plan: aynı başlıklı BAŞKA konunun görevi bu konunun eklenmesini engellemez', (t) async {
    final s = _Sunucu()..gorevler = [{'id': 'baska', 'day': 3, 'text': 'Tekrar adımı', 's': 'mat', 'min': 15, 'done': false}];
    await _tamaKadar(t, s);
    await _goster(t, find.text('İlk tekrarı planıma ekle'));
    await t.tap(find.text('İlk tekrarı planıma ekle'));
    await t.pumpAndSettle();
    expect(s.gorevler, hasLength(2));
  });

  testWidgets('plan: tamamlanmış görevden sonra dokunmak YENİ tekrar ekler, tamamlanan silinmez; sonra tekrar dokunmak çift eklemez', (t) async {
    final s = _Sunucu()..gorevler = [{'id': 'bitmis', 'day': 3, 'text': 'Deneme konusu — Tekrar adımı', 's': 'mat', 'min': 15, 'done': true}];
    await _tamaKadar(t, s);
    await _goster(t, find.text('İlk tekrarı planıma ekle'));
    await t.tap(find.text('İlk tekrarı planıma ekle'));
    await t.pumpAndSettle();
    expect(s.gorevler.map((g) => g['done']).toList(), [true, false]);
    await t.pump(const Duration(seconds: 5));
    await t.tap(find.text('İlk tekrarı planıma ekle'));
    await t.pumpAndSettle();
    expect(s.gorevler, hasLength(2));
  });

  testWidgets('plan düğmesi dürüst: yalnız İLK tekrar eklenir, 3./7. gün için tarihli tekrar henüz yok', (t) async {
    await _tamaKadar(t, _Sunucu());
    await _goster(t, find.text('İlk tekrarı planıma ekle'));
    expect(find.textContaining('Plana yalnız İLK tekrar (1. gün sonrası) eklenir.'), findsOneWidget);
    expect(find.textContaining('tarihli tekrar henüz yok'), findsOneWidget);
    expect(find.text('Tekrarı planıma ekle'), findsNothing);
  });

  for (final mod in const ['kes', '503']) {
    testWidgets('açılış kaydı başarısız ($mod): okuma sürer, "ilerlemene kaydedilemedi" uyarısı; "kaydedildi" denmez; tekrar deneyince uyarı kalkar', (t) async {
      final s = _Sunucu()..acModu = mod;
      await _tamaKadar(t, s);
      // İLK GÖRÜNÜM: kaydırma YOK; uyarı ve düğme ekranda ve dokunulabilir. Okuma engellenmez (tam anlatım kuruldu).
      expect(find.text('Bu konunun açılışı ilerlemene kaydedilemedi.').hitTestable(), findsOneWidget);
      expect(find.text('Kaydı tekrar dene').hitTestable(), findsOneWidget);
      expect(find.text('Birinci bölüm gövdesi'), findsOneWidget);
      expect(find.textContaining('kaydedildi'), findsNothing);
      s.acModu = null;
      await t.tap(find.text('Kaydı tekrar dene')); // kaydırmadan
      await t.pumpAndSettle();
      expect(find.text('Bu konunun açılışı ilerlemene kaydedilemedi.'), findsNothing);
      expect(find.textContaining('kaydedildi'), findsNothing);
      expect(s.istekler.where((e) => e == 'POST /api/konu/tyt-mat-x/ac').length, 2);
    });
  }

  testWidgets('açılış kaydı başarılıysa uyarı yok', (t) async {
    await _tamaKadar(t, _Sunucu());
    expect(find.text('Bu konunun açılışı ilerlemene kaydedilemedi.'), findsNothing);
  });

  for (final b in const [Size(320, 640), Size(390, 844), Size(673, 841), Size(820, 1180)]) {
    for (final yazi in const [1.0, 2.0]) {
      testWidgets('açılış kaydı uyarısı ilk görünümde erişilebilir ${b.width.toInt()}x${b.height.toInt()} ${yazi}x yazı (kaydırmadan), taşma yok', (t) async {
        final s = _Sunucu()..acModu = 'kes';
        final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu('a' * 48));
        await api.anahtariYukle();
        final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
        await _ekran(t, m, boyut: b, yazi: yazi);
        // Gezinme: katalog listesinde konuya ve "Tam anlatımı aç"a ulaşmak için kaydırma gerekebilir (küçük ekran/2x yazı). UYARI için kaydırma YOK:
        await _goster(t, find.text('Deneme konusu'));
        await t.tap(find.text('Deneme konusu'));
        await t.pumpAndSettle();
        await _goster(t, find.text('Tam anlatımı aç'));
        await t.tap(find.text('Tam anlatımı aç'));
        await t.pumpAndSettle();
        // Açılış kaydı başarısız oldu; liste uyarıyı göstermek için en üste döner. Bundan sonra HİÇ kaydırma yok:
        expect(find.text('Bu konunun açılışı ilerlemene kaydedilemedi.').hitTestable(), findsOneWidget);
        expect(find.text('Kaydı tekrar dene').hitTestable(), findsOneWidget);
        expect(t.takeException(), isNull);
      });
    }
  }
}
