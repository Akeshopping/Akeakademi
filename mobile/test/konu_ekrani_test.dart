import 'dart:convert';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/konu.dart';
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
  final istekler = <String>[];
  http.Response _y(int d, Map<String, dynamic> g) => http.Response(jsonEncode(g), d, headers: {'content-type': 'application/json; charset=utf-8'});
  Map<String, dynamic> get _ozet => {'id': 'tyt-mat-x', 'sinav': 'TYT', 'ders': 'mat', 'konu': 'Deneme konusu', 'altKonu': 'Alt konu', 'sira': 1, 'durum': 'taslak', 'etiket': 'TASLAK — eğitmen incelemesi bekliyor', 'kazanimNotu': 'Resmî kazanım eşlemesi bekliyor.', 'surum': 1, 'guncelle2027': true};
  Map<String, dynamic> get _kisa => {'sureSn': 60, 'metin': 'Kısa özet metni', 'maddeler': ['Madde bir', 'Madde iki']};
  Map<String, dynamic> get _kilit => {'gerekli': 'atilim', 'satinAlmaAcik': satinAlmaAcik, 'kodVar': true, 'mesaj': 'Her dersin seçilmiş bir ücretsiz tam konusu vardır. Diğer konular Atılım paketiyle açılır.'};
  late final MockClient istemci = MockClient((r) async {
    istekler.add('${r.method} ${r.url.path}');
    if (kapali) return _y(404, {'error': 'bulunamadi'});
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
}
