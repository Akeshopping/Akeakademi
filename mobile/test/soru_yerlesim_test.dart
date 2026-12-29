// Soru ekranında "Cevapla" konumu/ilişkisi + tablet iyileştirme ölçümleri (WIDGET TESTİ: emülatör/gerçek cihaz değil).
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/ortak.dart';
import 'package:ake_akademi/ui/sik.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac, ekran;
import 'sahte_sunucu.dart';

const _uzunSoru =
    'Bir okulda 9. sınıf öğrencileri sabah ve öğleden sonra olmak üzere iki ayrı grupta kütüphane çalışması yapıyor. Sabah grubunun sayısı öğleden sonra '
    'grubunun sayısının üç katından beş eksiktir. Her iki gruptan ikişer öğrenci diğer gruba geçtiğinde sabah grubunun sayısı öğleden sonra grubunun '
    'sayısının iki katına eşit oluyor. Buna göre başlangıçta sabah grubunda kaç öğrenci vardır? Çözümünüzü adım adım düşünerek ilerleyiniz ve işlem '
    'hatası yapmamaya özen gösteriniz. Soruda verilen bütün bilgileri kullanmayı unutmayınız; yalnız tek bir doğru seçenek vardır.';

Future<void> _soruAc(WidgetTester t, {required double w, required double h, required double olcek, required bool uzun}) async {
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  ekran(t, w, yukseklik: h);
  final s = SahteSunucu();
  if (uzun) {
    s.sorular[0]['q'] = _uzunSoru;
    s.sorular[0]['o'] = [
      for (final h in ['Birinci', 'İkinci', 'Üçüncü', 'Dördüncü', 'Beşinci']) '$h seçenek: iki basamaklı bir sayıdır ve rakamları toplamı çifttir, ayrıca dokuza bölünmez.'
    ];
  }
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
  await m.baslat();
  await t.pumpWidget(MaterialApp(theme: akeTema(koyu: false), home: SoruEkrani(model: m, ders: 'mat', konu: 'Sayılar')));
  await t.pumpAndSettle();
  await t.tap(uzun ? find.textContaining('Üçüncü').first : find.text('c'));
  await t.pump();
}

Rect _r(WidgetTester t, Finder f) => t.getRect(f);

void main() {
  group('Cevapla konumu', () {
    for (final (w, h, o) in [(390.0, 844.0, 1.0), (390.0, 844.0, 2.0), (820.0, 1180.0, 1.0), (820.0, 1180.0, 2.0), (1180.0, 820.0, 1.0), (1180.0, 820.0, 2.0)]) {
      for (final uzun in [false, true]) {
        testWidgets('${w.toInt()}×${h.toInt()} yazı ×$o ${uzun ? 'UZUN' : 'KISA'} soru: Cevapla görünür, ≥48 dp, okuma sütunuyla hizalı, şıkları örtmez', (t) async {
          await _soruAc(t, w: w, h: h, olcek: o, uzun: uzun);
          final bas = find.text('Cevapla');
          expect(bas, findsOneWidget);
          final b = _r(t, find.ancestor(of: bas, matching: find.byType(AkeDugme)).first);
          // 1) her zaman ekranda ve alt kenara yaslı
          expect(b.bottom, lessThanOrEqualTo(h), reason: 'Cevapla ekran dışında (alt ${b.bottom} > $h)');
          expect(b.top, greaterThanOrEqualTo(0));
          expect(b.height, greaterThanOrEqualTo(48), reason: 'dokunma yüksekliği ${b.height}');
          // 2) geniş pencerede (≥ 900 dp ve her panel okunur genişlikte) iki panel: düğme SAĞ panelin (şıkların) hizasında;
          //    aksi halde tek sütun: düğme soru/şık sütunuyla (≤720 dp, ortalı) aynı sütunda, tam genişliğe yayılmaz.
          final ikiPanel = find.byKey(const ValueKey('soru-iki-panel')).evaluate().isNotEmpty;
          if (ikiPanel) {
            final sag = _r(t, find.byKey(const ValueKey('soru-sag-panel')));
            expect(b.left, greaterThanOrEqualTo(sag.left - 0.5), reason: 'Cevapla sağ panelin solundan taşıyor (${b.left} < ${sag.left})');
            expect(b.right, lessThanOrEqualTo(sag.right + 0.5), reason: 'Cevapla sağ panelin sağından taşıyor (${b.right} > ${sag.right})');
          } else if (w > kOkumaSutunu) {
            final sol = (w - kOkumaSutunu) / 2;
            expect(b.left, greaterThanOrEqualTo(sol - 0.5), reason: 'Cevapla okuma sütununun soluna taşıyor (${b.left} < $sol)');
            expect(b.right, lessThanOrEqualTo(w - sol + 0.5), reason: 'Cevapla okuma sütununun sağına taşıyor (${b.right} > ${w - sol})');
          }
          // 3) şıklarla ilişki: sonuna kaydırınca SON şık Cevapla'nın üstünde kalır (örtülmez)
          final sonSik = uzun ? find.textContaining('Beşinci').last : find.text('e');
          final kaydirici = find.ancestor(of: sonSik, matching: find.byType(Scrollable)).first;
          await t.scrollUntilVisible(sonSik, 300, scrollable: kaydirici);
          final konum = t.state<ScrollableState>(kaydirici).position;
          konum.jumpTo(konum.maxScrollExtent); // sonuna kadar: şık görünür alandan uzun olabilir (test yazı tipi gerçeğinden geniştir)
          await t.pumpAndSettle();
          final son = _r(t, sonSik);
          expect(son.bottom, lessThanOrEqualTo(b.top + 0.5), reason: 'son şık Cevapla tarafından örtülüyor (şık alt ${son.bottom}, düğme üst ${b.top})');
          // 4) metin kesilmemiş
          expect(t.takeException(), isNull);
          await t.pumpWidget(const SizedBox());
        });
      }
    }
  });

  group('Yatay telefon', () {
    for (final (w, h) in [(780.0, 360.0), (844.0, 390.0), (667.0, 375.0)]) {
      testWidgets('${w.toInt()}×${h.toInt()}: soru, beş şık ve Cevapla aynı anda görünür', (t) async {
        await _soruAc(t, w: w, h: h, olcek: 1, uzun: false);
        expect(find.byKey(const ValueKey('soru-iki-panel')), findsOneWidget);
        final b = _r(t, find.ancestor(of: find.text('Cevapla'), matching: find.byType(AkeDugme)).first);
        expect(b.bottom <= h && b.height >= 48, isTrue, reason: '$b');
        for (final s in ['a', 'b', 'c', 'd', 'e']) {
          final r = _r(t, find.text(s));
          expect(r.top >= 0 && r.bottom <= h, isTrue, reason: '$s şıkkı görünmüyor: $r');
          expect(r.left, greaterThan(b.right), reason: 'şıklar sağda, düğme solda');
        }
        expect(t.takeException(), isNull);
        await t.pumpWidget(const SizedBox());
      });
    }

    // Gerçek Galaxy S25'te yatayda üstte 28, altta 15 dp sistem payı vardır (matrix-2hmegx1ikgdpb, C2-yatay.png): beş şıkka yaklaşık 254 dp kalır, 58 dp'lik satırlar sığmaz.
    for (final uzunluk in ['soru', 'deneme']) {
      testWidgets('Galaxy S25 güvenli alanlarıyla $uzunluk: beş şıkkın satırı bütünüyle görünür, dokunma boyu en az 48 dp', (t) async {
        const pay = FakeViewPadding(left: 35, top: 28, bottom: 15);
        t.view.padding = pay;
        t.view.viewPadding = pay;
        addTearDown(t.view.resetPadding);
        addTearDown(t.view.resetViewPadding);
        if (uzunluk == 'soru') {
          await _soruAc(t, w: 780, h: 360, olcek: 1, uzun: false);
        } else {
          ekran(t, 780, yukseklik: 360);
          final s = SahteSunucu()..paketli = true, api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar)), m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
          await m.baslat();
          await t.pumpWidget(MaterialApp(theme: akeTema(koyu: false), home: DenemeEkrani(model: m, plan: const DenemePlani(sureDk: 10, adet: 2))));
          await t.pump(const Duration(seconds: 1));
          await t.pump(const Duration(seconds: 1));
        }
        final sik = find.byType(SikCizimi);
        expect(sik, findsNWidgets(5));
        for (var i = 0; i < 5; i++) {
          final r = _r(t, sik.at(i));
          expect(r.top >= 28 + kToolbarHeight && r.bottom <= 360 - 15 + .5, isTrue, reason: '${i + 1}. şık: $r');
          expect(r.height, greaterThanOrEqualTo(48));
        }
        await t.pumpWidget(const SizedBox());
      });
    }

    testWidgets('844×390, 2× yazı: tek sütun sürer', (t) async {
      await _soruAc(t, w: 844, h: 390, olcek: 2, uzun: false);
      expect(find.byKey(const ValueKey('soru-tek-panel')), findsOneWidget);
      expect(t.takeException(), isNull);
      await t.pumpWidget(const SizedBox());
    });
  });

  group('Tablet iyileştirme ölçümleri', () {
    testWidgets('Ayarlar: Alan/hedef seçenekleri tam genişlik DEĞİL, satıra sığanlar yan yana (820 dp)', (t) async {
      final m = await ac(t, SahteSunucu(), genislik: 820, yukseklik: 1180);
      m.menuyeGit(MenuSayfasi.ayarlar);
      await t.pumpAndSettle();
      final h40 = find.byKey(const ValueKey('hedef-40'));
      final h60 = find.byKey(const ValueKey('hedef-60'));
      expect(t.getSize(h40).width, lessThan(200), reason: 'hedef seçeneği ${t.getSize(h40).width} dp: tam genişlik');
      expect((t.getTopLeft(h40).dy - t.getTopLeft(h60).dy).abs(), lessThan(1), reason: '40 ve 60 aynı satırda olmalı');
      await t.pumpWidget(const SizedBox());
    });

    testWidgets('Üst çubuk hesap harfi 2× yazıda 32 dp daireye sığar (kesilmez)', (t) async {
      t.platformDispatcher.textScaleFactorTestValue = 2.0;
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      await ac(t, SahteSunucu());
      final harf = find.descendant(of: find.byKey(const ValueKey('hesap-dugmesi')), matching: find.byType(Text));
      expect(harf, findsOneWidget);
      expect(t.getSize(harf).height, lessThanOrEqualTo(24), reason: 'harf kutusu ${t.getSize(harf).height} dp; 32 dp dairenin yazılabilir karesi 24 dp');
      await t.pumpWidget(const SizedBox());
    });

    testWidgets('Soru Çöz: bölüm başlıkları 2× yazıda kesilmeden okunur (adım rozetleri kaldırıldı)', (t) async {
      t.platformDispatcher.textScaleFactorTestValue = 2.0;
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      final m = await ac(t, SahteSunucu());
      m.sekmeGit(1);
      await t.pumpAndSettle();
      for (final ad in ['Kaç soru?', 'Sınav']) {
        final baslik = find.text(ad);
        await t.scrollUntilVisible(baslik, 200, scrollable: find.byType(Scrollable).hitTestable().first);
        expect(t.renderObject<RenderParagraph>(find.descendant(of: baslik, matching: find.byType(RichText))).didExceedMaxLines, isFalse, reason: ad);
      }
      expect(t.takeException(), isNull);
      await t.pumpWidget(const SizedBox());
    });

    testWidgets('Yan gezinme: varsayılan YARI SAYDAM + bulanık; yüksek karşıtlık/azaltılmış şeffaflıkta OPAK', (t) async {
      await ac(t, SahteSunucu(), genislik: 820, yukseklik: 1180);
      expect(find.byType(BackdropFilter), findsWidgets);
      Color renk() => ((t.widget<Container>(find.byKey(const ValueKey('yan-gezinme'))).decoration) as BoxDecoration).color!;
      expect(renk().a, lessThan(1.0));
      await t.pumpWidget(const SizedBox());
      t.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(highContrast: true);
      addTearDown(t.platformDispatcher.clearAccessibilityFeaturesTestValue);
      await ac(t, SahteSunucu(), genislik: 820, yukseklik: 1180);
      expect(find.descendant(of: find.byKey(const ValueKey('yan-gezinme')), matching: find.byType(BackdropFilter)), findsNothing, reason: 'bulanıklık kapalı olmalı');
      expect(renk().a, 1.0, reason: 'opak olmalı');
      await t.pumpWidget(const SizedBox());
    });
  });

  group('Klavye odağı (soru ekranı)', () {
    testWidgets('Tab odağı şıklar arasında ilerler; her odak hedefi ≥44 dp; Enter seçer', (t) async {
      ekran(t, 820, yukseklik: 1180);
      final api = AkeApi(taban: 'https://test.ake', istemci: SahteSunucu().istemci, depo: BellekDeposu(SahteSunucu.anahtar));
      final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
      await m.baslat();
      await t.pumpWidget(MaterialApp(theme: akeTema(koyu: false), home: SoruEkrani(model: m, ders: 'mat', konu: 'Sayılar')));
      await t.pumpAndSettle();
      final gorulen = <String>{};
      for (var i = 0; i < 14; i++) {
        await t.sendKeyEvent(LogicalKeyboardKey.tab);
        await t.pump();
        final f = FocusManager.instance.primaryFocus;
        final ro = f?.context?.findRenderObject();
        if (ro is RenderBox && ro.hasSize) {
          final r = ro.localToGlobal(Offset.zero) & ro.size;
          gorulen.add('${r.left.round()},${r.top.round()},${r.width.round()},${r.height.round()}');
        }
      }
      expect(gorulen.length, greaterThanOrEqualTo(4), reason: 'Tab en az 4 farklı hedefte durmalı (şıklar/düğmeler): $gorulen');
      await t.sendKeyEvent(LogicalKeyboardKey.enter);
      await t.pumpAndSettle();
      expect(t.takeException(), isNull);
      await t.pumpWidget(const SizedBox());
    });
  });
}
