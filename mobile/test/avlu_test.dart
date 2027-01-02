// Avlu mobil: renkler tek kaynaktan, dört palet × iki temada okunaklılık (cam yüzey ve abonelik düğmesi dahil), kayıtlı palet anahtarları.
// Kaynak eşitliği (renk.py → web, JSON, Dart) ayrıca tests/avlu-gorsel.test.mjs içinde denetlenir.
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/ana_sayfa.dart';
import 'package:ake_akademi/ui/avlu_renk.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/palet.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

void main() {
  test('yalnız dört palet vardır; kayıtlı anahtarlar ve adlar ortak kaynakla aynıdır', () {
    final kaynak = (jsonDecode(File('../tasarim-2.2/sistem/renkler.json').readAsStringSync()) as Map)['paletler'] as Map;
    expect(avluPaletleri.keys, kaynak.keys);
    expect([for (final p in akePaletleri) (p.kod, p.ad)], [('mercan', 'Baskı Kırmızısı'), ('lavanta', 'Çini Mavisi'), ('zumrut', 'Sedir Yeşili'), ('bakir', 'Safran')]);
    for (final p in akePaletleri) {
      expect(p.ad, (kaynak[p.kod] as Map)['ad']);
      for (final koyu in [false, true]) {
        final t = akeJetonu(koyu: koyu, palet: p.kod), r = koyu ? avluPaletleri[p.kod]!.$3 : avluPaletleri[p.kod]!.$2;
        expect([t.kagit, t.kart, t.girinti, t.murekkep, t.murekkep2, t.murekkep3, t.cizgi, t.mercan, t.dolgu, t.dolguUst, t.mercanDeko, t.ilerlemeKenar, t.secili, t.dogru, t.yanlis, t.uyari],
            [r.zemin, r.kart, r.girinti, r.murekkep, r.murekkep2, r.murekkep3, r.cizgi, r.vurgu, r.dolgu, r.dolguUst, r.ilerleme, r.ilerlemeKenar, r.secili, r.dogru, r.yanlis, r.uyari], reason: '${p.kod} koyu=$koyu');
      }
    }
  });

  test('ana düğme ve ilerleme dört palette sitedekiyle aynı tondadır; Safran düğmesinde yazı koyudur', () {
    const ton = {'mercan': (0xFFC6382B, 0xFFFF8066), 'lavanta': (0xFF205DCE, 0xFF76A8FF), 'zumrut': (0xFF157448, 0xFF62D39A), 'bakir': (0xFFF4AB23, 0xFFFFC048)};
    for (final e in ton.entries) {
      for (final (koyu, renk) in [(false, e.value.$1), (true, e.value.$2)]) {
        final t = akeJetonu(koyu: koyu, palet: e.key);
        expect([t.dolgu, t.mercanDeko], [Color(renk), Color(renk)], reason: '${e.key} koyu=$koyu');
      }
    }
    expect(akeJetonu(koyu: false, palet: 'bakir').dolguUst.computeLuminance(), lessThan(0.05));
  });

  test('metin, düğme, ders işareti ve cam yüzey: dört palet × iki temada okunaklı', () {
    for (final p in akePaletleri) {
      for (final koyu in [false, true]) {
        final t = akeJetonu(koyu: koyu, palet: p.kod), ad = '${p.kod} koyu=$koyu';
        for (final z in [t.kagit, t.kart, t.girinti]) {
          expect(akeKontrast(t.murekkep2, z), greaterThanOrEqualTo(4.5), reason: '$ad ikincil metin');
          expect(akeKontrast(t.murekkep3, z), greaterThanOrEqualTo(4.5), reason: '$ad üçüncül metin');
          expect(akeKontrast(t.cizgiGuclu, z), greaterThanOrEqualTo(3), reason: '$ad kutu kenarı');
        }
        expect(akeKontrast(t.dolguUst, t.dolgu), greaterThanOrEqualTo(4.5), reason: '$ad ana düğme');
        for (final z in [t.kagit, t.kart, t.cizgi]) {
          expect(akeKontrast(t.ilerlemeKenar, z), greaterThanOrEqualTo(3), reason: '$ad ilerleme çubuğu');
        }
        expect(akeKontrast(t.murekkep, t.secili), greaterThanOrEqualTo(7), reason: '$ad seçili menü yazısı');
        expect(akeKontrast(t.mercan, t.secili), greaterThanOrEqualTo(4.5), reason: '$ad seçili menü simgesi');
        expect(t.secili, isNot(t.kagit), reason: '$ad seçili menü zemini renklidir');
        for (final d in [t.dersTr, t.dersMat, t.dersFen, t.dersSos, t.dersDil]) {
          expect(akeKontrast(d, t.kagit), greaterThanOrEqualTo(3), reason: '$ad ders karesi');
        }
        // Berrak alt gezinme %84 opaktır; arkasından en kötü durumda düz mürekkep ya da ana düğme rengi geçer.
        for (final arka in [t.murekkep, t.dolgu, t.kagit]) {
          final yuzey = Color.alphaBlend(t.kart.withValues(alpha: 0.84), arka);
          expect(akeKontrast(t.murekkep, yuzey), greaterThanOrEqualTo(4.5), reason: '$ad cam üstünde metin');
        }
      }
    }
  });

  testWidgets('Paketler: "Aboneliğimi yönet" dört palet × açık/koyu × opak/berrak yüzeyde okunur, ≥48 dp', (t) async {
    t.view.physicalSize = const Size(390, 2400);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    for (final p in akePaletleri) {
      for (final koyu in [false, true]) {
        for (final cam in ['opak', 'berrak']) {
          final s = SahteSunucu()..magazaPaketAcik = true;
          final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
          final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali', 'palet': p.kod, 'tema': koyu ? 'koyu' : 'acik', 'cam': cam}))..magaza = SahteMagaza();
          await m.baslat();
          await t.pumpWidget(AkeUygulamasi(key: UniqueKey(), model: m));
          await t.pumpAndSettle();
          m.menuyeGit(MenuSayfasi.paket);
          await t.pumpAndSettle();
          final dugme = find.byKey(const ValueKey('paket-yonet'));
          expect(dugme, findsOneWidget);
          await t.ensureVisible(dugme);
          await t.pumpAndSettle();
          final yazi = t.renderObject<RenderParagraph>(find.descendant(of: dugme, matching: find.byType(RichText)).first).text.style!.color!;
          final zemin = t.widget<Container>(find.descendant(of: dugme, matching: find.byType(Container)).first).decoration! as BoxDecoration;
          final jeton = t.element(dugme).ake, ad = '${p.kod} koyu=$koyu $cam';
          for (final arka in [jeton.kagit, jeton.kart, jeton.girinti]) {
            expect(akeKontrast(yazi, Color.alphaBlend(zemin.color ?? Colors.transparent, arka)), greaterThanOrEqualTo(7), reason: ad);
          }
          expect(t.getSize(dugme).height, greaterThanOrEqualTo(48), reason: ad);
          expect(t.takeException(), isNull);
          await t.pumpWidget(const SizedBox());
        }
      }
    }
  });

  test('sıradaki adım sırası site ile aynıdır: önce konu, sonra tekrar, en son günlük hedef; bitince yok', () {
    ProgramMaddesi m(String ad, {String? ders, bool hedef = false, bool haftalik = false, bool bitti = false}) => ProgramMaddesi(baslik: ad, alt: '', bitti: bitti, eylem: 'Çöz', haftalik: haftalik, hedef: hedef, ders: ders, calistir: () {});
    final hedef = m('Hedef', hedef: true), tekrar = m('Yanlış tekrarı'), konu = m('Fizik: Hareket', ders: 'fizik'), mini = m('Mini deneme', haftalik: true);
    expect(siradakiAdim([hedef, tekrar, konu, mini])!.baslik, 'Fizik: Hareket');
    expect(siradakiAdim([hedef, tekrar, mini])!.baslik, 'Yanlış tekrarı');
    expect(siradakiAdim([hedef, mini])!.baslik, 'Hedef');
    expect(siradakiAdim([mini]), isNull, reason: 'haftalık deneme günün adımı değildir');
  });
}
