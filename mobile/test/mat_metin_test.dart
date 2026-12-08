import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/mat_metin.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'akis_test.dart' show kurModel, sorulariAc, buyukEkran;
import 'mat_gercek_ornekler.dart';
import 'sahte_sunucu.dart';

final RegExp _madde = RegExp(r'(^|\n)\* ');
String _maddeli(String s) => s.replaceAllMapped(_madde, (m) => '${m[1]}• ');

/// En üst düzeydeki (başka bir simgenin içinde olmayan) üst/alt simge sayısı = ekranda WidgetSpan sayısı.
int _simgeSay(List<MatParca> p) {
  var n = 0;
  for (final x in p) {
    if (x.tur == MatTur.ust || x.tur == MatTur.alt) {
      n++;
    } else if (x.tur == MatTur.kok || x.tur == MatTur.kalin) {
      n += _simgeSay(x.cocuk);
    }
  }
  return n;
}

int _widgetSpanSay(InlineSpan s) {
  var n = 0;
  s.visitChildren((c) {
    if (c is WidgetSpan) n++;
    return true;
  });
  return n;
}

Widget _sar(Widget c, {required double genislik, double olcek = 1.0, Brightness parlaklik = Brightness.light}) {
  return MaterialApp(
    theme: ThemeData(brightness: parlaklik),
    home: MediaQuery(
      data: MediaQueryData(size: Size(genislik, 800), textScaler: TextScaler.linear(olcek)),
      child: Scaffold(body: SingleChildScrollView(child: SizedBox(width: genislik, child: c))),
    ),
  );
}

void main() {
  eksiIsaretiTesti();
  matOnTesti();
  group('ayrıştırma', () {
    test('üst simge, alt simge, kök, kalın', () {
      final p = matAyristir('x^{2} + a_{n} + √{3} + **önemli**');
      expect(p.map((e) => e.tur).toList(), [MatTur.duz, MatTur.ust, MatTur.duz, MatTur.alt, MatTur.duz, MatTur.kok, MatTur.duz, MatTur.kalin]);
      expect(matKaynak(p[1].cocuk), '2');
      expect(matKaynak(p[3].cocuk), 'n');
      expect(matKaynak(p[5].cocuk), '3');
      expect(matKaynak(p[7].cocuk), 'önemli');
    });

    test('iç içe: 2^{x^{2}} ve çok karakterli üs x+y (harf/işaret kaybolmaz)', () {
      final a = matAyristir('2^{x^{2}}');
      expect(a.length, 2);
      expect(a[1].tur, MatTur.ust);
      expect(a[1].cocuk.map((e) => e.tur).toList(), [MatTur.duz, MatTur.ust]);
      final b = matAyristir('2^{-(x+y)}');
      expect(matKaynak(b[1].cocuk), '-(x+y)');
    });

    test('log tabanı alt simgede kesir çizgisi korunur: log_{x/4}(x + 4)', () {
      final p = matAyristir('log_{x/4}(x + 4)');
      expect(p[1].tur, MatTur.alt);
      expect(matKaynak(p[1].cocuk), 'x/4');
      expect(p[2].metin, '(x + 4)');
    });

    test('kapanmamış işaret düz metin kalır (veri kaybı yok)', () {
      final p = matAyristir('a^{2 ve b_{3');
      expect(p.length, 1);
      expect(p.single.tur, MatTur.duz);
      expect(p.single.metin, 'a^{2 ve b_{3');
    });

    test('küme/parçalı süslü parantezleri simge sanılmaz', () {
      final p = matAyristir('{2, 3, 4} kümesi ve\n{ |x - 2|, x < 4');
      expect(p.length, 1);
      expect(p.single.tur, MatTur.duz);
    });

    test('satır başı "* " madde işareti "• " olur; satır ortası yıldız dokunulmaz', () {
      expect(matKaynak(matAyristir('Şunlar bilinir:\n* x irrasyonel\n* y rasyonel')), 'Şunlar bilinir:\n• x irrasyonel\n• y rasyonel');
      expect(matKaynak(matAyristir('3 * 4 = 12')), '3 * 4 = 12');
    });

    test('işaretleme yoksa matIsaretliMi false (sade Text yolu)', () {
      expect(matIsaretliMi('Soru 1?'), isFalse);
      expect(matIsaretliMi('x^{2}'), isTrue);
    });
  });

  group('gerçek sorular (ake-mat-200.json, değiştirilmemiş metin)', () {
    final tumMetinler = <String>[
      for (final g in gercekMatSorulari) ...[g.metin, ...g.secenekler, g.cozum]
    ];

    test('kayıpsız: ayrıştır → yeniden yaz = özgün metin (madde işareti hariç)', () {
      for (final s in tumMetinler) {
        expect(matKaynak(matAyristir(s)), _maddeli(s));
      }
    });

    test('okunuşta işaret karakterleri yok; sayı, harf ve işlemler duruyor', () {
      for (final s in tumMetinler) {
        final o = matOkunus(s);
        expect(o.contains('^'), isFalse, reason: s);
        expect(o.contains('_{'), isFalse, reason: s);
        expect(o.contains('√{'), isFalse, reason: s);
        expect(o.contains('**'), isFalse, reason: s);
      }
    });

    test('örnek okunuşlar (YKS-005, YKS-016, YKS-019)', () {
      expect(matOkunus('a^{5} + b^{5} + c^{5}'), 'a üzeri 5 + b üzeri 5 + c üzeri 5');
      expect(matOkunus('= -√{3}'), '= - karekök 3');
      expect(matOkunus('∫_{2}^{8} f^{-1}(x) dx'), '∫ alt 2 üzeri 8 f üzeri -1 (x) dx');
    });
  });

  group('ekran (widget): 320/390/820 px, açık/koyu, büyük yazı', () {
    final boyutlar = <(double, double, Brightness)>[
      (320, 1.0, Brightness.light),
      (320, 2.0, Brightness.light),
      (390, 1.3, Brightness.dark),
      (820, 1.0, Brightness.light),
      (820, 2.0, Brightness.dark),
    ];
    for (final (g, o, p) in boyutlar) {
      testWidgets('gerçek sorular taşmadan çizilir: ${g.toInt()} px, yazı ×$o, $p', (t) async {
        for (final soru in gercekMatSorulari) {
          await t.pumpWidget(_sar(
            Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              MatMetin(soru.metin, stil: const TextStyle(fontSize: 17.5, height: 1.5, fontWeight: FontWeight.w600)),
              for (final s in soru.secenekler) MatMetin(s, stil: const TextStyle(fontSize: 16, height: 1.4)),
              MatMetin(soru.cozum, stil: const TextStyle(fontSize: 15.5, height: 1.6)),
            ]),
            genislik: g,
            olcek: o,
            parlaklik: p,
          ));
          expect(t.takeException(), isNull, reason: soru.id);
          // Her işaretli parça gerçekten çizildi: üst/alt simge sayısı kadar WidgetSpan var.
          var beklenen = 0, gorulen = 0;
          for (final m in [soru.metin, ...soru.secenekler, soru.cozum]) {
            beklenen += _simgeSay(matAyristir(m));
          }
          for (final r in t.widgetList<RichText>(find.descendant(of: find.byType(MatMetin), matching: find.byType(RichText)))) {
            gorulen += _widgetSpanSay(r.text);
          }
          // İç içe Text.rich (simgenin içeriği) da RichText'tir; üst düzey sayısı en az beklenen kadardır.
          expect(gorulen >= beklenen, isTrue, reason: '${soru.id}: $gorulen < $beklenen');
        }
      });
    }

    testWidgets('işaretsiz metin sade Text olarak kalır', (t) async {
      await t.pumpWidget(_sar(const MatMetin('Düz metin'), genislik: 320));
      expect(find.text('Düz metin'), findsOneWidget);
    });

    testWidgets('ekran okuyucu: "x üzeri 2 + karekök 3"', (t) async {
      final h = t.ensureSemantics();
      await t.pumpWidget(_sar(const MatMetin('x^{2} + √{3}'), genislik: 320));
      expect(t.getSemantics(find.byType(MatMetin)).label, 'x üzeri 2 + karekök 3');
      h.dispose();
    });

    testWidgets('maxLines/ellipsis işaretli metinde de çalışır (deneme sonuç özeti)', (t) async {
      await t.pumpWidget(_sar(
        MatMetin('x^{2} + y^{2} ' * 60, maxLines: 4, overflow: TextOverflow.ellipsis),
        genislik: 320,
      ));
      expect(t.takeException(), isNull);
      final r = t.widget<RichText>(find.descendant(of: find.byType(MatMetin), matching: find.byType(RichText)).first);
      expect(r.maxLines, 4);
    });
  });

  group('uygulama akışı: gerçek soru → şıklar → cevap → açıklama', () {
    testWidgets('YKS-005: simgeli soru ve çözüm ekranda MatMetin ile gösterilir; şık okunuşu işaretsiz', (t) async {
      await buyukEkran(t);
      final g = gercekMatSorulari.first; // AKE-MAT-200-YKS-005
      final s = SahteSunucu();
      s.sorular
        ..clear()
        ..add({'id': 'm1', 's': 'mat', 't': 'Sayılar', 'd': 3, 'q': g.metin, 'o': g.secenekler});
      s.dogruSecenek['m1'] = 4;
      s.aciklama = g.cozum;
      final model = kurModel(s);
      await model.baslat();
      await t.pumpWidget(AkeUygulamasi(model: model));
      await t.tap(find.text('Ücretsiz başla'));
      await t.pump();
      await t.enterText(find.byType(TextField), 'ogrenci@ornek.com');
      await t.tap(find.text('Giriş kodu gönder'));
      await t.pumpAndSettle();
      await t.enterText(find.byType(TextField), '12345678');
      await t.tap(find.text('Giriş yap'));
      await t.pumpAndSettle();
      await sorulariAc(t);
      await t.tap(find.text('TYT'));
      await t.pumpAndSettle();
      await t.tap(find.text('Matematik'));
      await t.pumpAndSettle();
      await t.tap(find.text('Sayılar'));
      await t.pumpAndSettle();

      final metinler = t.widgetList<MatMetin>(find.byType(MatMetin)).map((m) => m.metin).toList();
      expect(metinler.contains(g.metin), isTrue, reason: 'soru metni MatMetin ile çizilmeli');
      expect(find.textContaining('^{'), findsNothing, reason: 'ham ^{ işareti ekranda görünmemeli');
      expect(find.textContaining('_{'), findsNothing);

      await t.tap(find.text('25')); // doğru şık: E
      await t.pump();
      await t.tap(find.text('Cevapla'));
      await t.pumpAndSettle();
      expect(find.text('Doğru!'), findsOneWidget);
      final sonra = t.widgetList<MatMetin>(find.byType(MatMetin)).map((m) => m.metin).toList();
      expect(sonra.contains(g.cozum), isTrue, reason: 'çözüm metni MatMetin ile çizilmeli');
      expect(t.takeException(), isNull);
    });
  });
}

// Widget render'ında görüldü: AkeSans'ta U+2212 yok → eksi işareti boş çiziliyordu. Görünümde artık kısa çizgi kullanılır.
void eksiIsaretiTesti() {
  testWidgets('MatMetin: gerçek eksi (U+2212) görünümde kısa çizgiye çevrilir, metin kaybolmaz', (t) async {
    await t.pumpWidget(const MaterialApp(home: Scaffold(body: MatMetin('3x − 5 ≤ x + 1'))));
    expect(find.textContaining('−'), findsNothing);
    expect(find.textContaining('3x – 5'), findsOneWidget);
  });
}

// Düz yazılmış üst/alt simge ve kök (Production'daki yayımlı sorular böyle yazılmış): web'deki matOn ile AYNI kural, ortak test verisi.
void matOnTesti() {
  group('matOn: düz yazılmış simgeler (web ile ortak veri: tests/fixtures/mat-on.json)', () {
    final vakalar = (jsonDecode(File('../tests/fixtures/mat-on.json').readAsStringSync()) as List).cast<Map<String, dynamic>>();
    test('her vaka beklenen işaretlemeyi üretir (web testiyle aynı dosya)', () {
      for (final v in vakalar) {
        expect(matOn(v['giris'] as String), v['cikis'], reason: jsonEncode(v['giris']));
      }
    });
    test('yinelenebilir ve kaynak metin değişmez (yalnız görünüm dönüştürülür)', () {
      for (final v in vakalar) {
        final g = v['giris'] as String;
        expect(matOn(matOn(g)), matOn(g), reason: g);
      }
    });
    test('ekran okuyucu: x^2 → "x üzeri 2", √(…) → karekök, t_çıkış → "t alt çıkış"', () {
      expect(matOkunus('x^2'), 'x üzeri 2');
      expect(matOkunus('t_çıkış = 4 s'), 't alt çıkış = 4 s');
      expect(matOkunus('√(2*80/10) = 4'), 'karekök 2*80/10 = 4');
    });
  });

  testWidgets('MatMetin: düz yazılmış x^2, 10^-5, t_çıkış gerçek simge olarak çizilir (harfi harfine ^ _ görünmez)', (t) async {
    await t.pumpWidget(const MaterialApp(home: Scaffold(body: MatMetin('x^2 − 4 = 0, 1,6×10^-5 ve t_çıkış'))));
    final span = t.widget<RichText>(find.byType(RichText).first).text;
    var n = 0;
    span.visitChildren((c) {
      if (c is WidgetSpan) n++;
      return true;
    });
    expect(n, 3, reason: 'üst simge 2, üst simge −5, alt simge çıkış');
    expect(find.textContaining('^'), findsNothing);
    expect(find.textContaining('_'), findsNothing);
  });
}
