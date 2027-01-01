// Seçili menü satırı renkli zeminde durur (web: --secili). Telefon ve tablette, açık/koyu temada, dört palette ve büyük yazıda simge ile ad zeminin içinde kalır, kesilmez.
// Gerçek yazı tipleriyle ölçülür; sahte sunucu + widget testi: gerçek cihaz DEĞİL.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/palet.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ekran;
import 'sahte_sunucu.dart';

/// (ad, en, boy, yan menü)
const _ekranlar = [
  ('telefon 320', 320.0, 640.0, false),
  ('telefon 390', 390.0, 844.0, false),
  ('telefon 430', 430.0, 932.0, false),
  ('telefon yatay 844', 844.0, 390.0, true),
  ('tablet 820', 820.0, 1180.0, true),
  ('tablet yatay 1180', 1180.0, 820.0, true),
  ('tablet 1366', 1366.0, 1024.0, true),
];

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    await fontlariYukle();
  });

  for (final (ad, w, h, yan) in _ekranlar) {
    testWidgets('$ad dp: seçili menüde taşma yok (4 palet × açık/koyu × 1, 1.5 ve 2 kat yazı)', (t) async {
      ekran(t, w, yukseklik: h);
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      final s = SahteSunucu();
      final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
      final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('yan-gezinme')), yan ? findsOneWidget : findsNothing);

      var olculen = 0;
      for (final palet in akePaletleri) {
        for (final koyu in [false, true]) {
          await m.paletDegistir(palet.kod);
          await m.temaDegistir(koyu ? ThemeMode.dark : ThemeMode.light);
          final renk = akeJetonu(koyu: koyu, palet: palet.kod).secili;
          for (final olcek in [1.0, 1.5, 2.0]) {
            t.platformDispatcher.textScaleFactorTestValue = olcek;
            for (var i = 0; i < 5; i++) {
              final yer = '$ad, ${palet.kod} koyu=$koyu yazı=$olcek sekme=$i';
              m.sekmeGit(i);
              await t.pumpAndSettle();
              expect(t.takeException(), isNull, reason: yer);
              final zemin = find.byWidgetPredicate((x) => x is Container && x.decoration is BoxDecoration && (x.decoration! as BoxDecoration).color == renk);
              final kutu = find.descendant(of: find.byKey(ValueKey('sekme-$i')), matching: zemin);
              expect(kutu, findsOneWidget, reason: '$yer: seçili satır renkli zeminde');
              for (var j = 0; j < 5; j++) {
                if (j != i) expect(find.descendant(of: find.byKey(ValueKey('sekme-$j')), matching: zemin), findsNothing, reason: '$yer: $j seçili görünmez');
              }
              final ic = t.getRect(find.descendant(of: kutu, matching: find.byType(DecoratedBox)).first); // kenar boşluğu hariç, boyanan zemin
              expect(ic.left >= 0 && ic.right <= w && ic.bottom <= h + .01, isTrue, reason: '$yer: zemin ekranın içinde ($ic)');
              final simge = t.getRect(find.descendant(of: kutu, matching: find.byType(Icon)));
              final yazi = find.descendant(of: kutu, matching: find.byType(RichText)).evaluate().where((e) => e.findAncestorWidgetOfExactType<Icon>() == null).single.renderObject! as RenderParagraph;
              final y = MatrixUtils.transformRect(yazi.getTransformTo(null), Offset.zero & yazi.size); // FittedBox küçültmesi dâhil
              for (final (n, r) in [('simge', simge), ('ad', y)]) {
                expect(r.left >= ic.left - .01 && r.right <= ic.right + .01 && r.top >= ic.top - .01 && r.bottom <= ic.bottom + .01, isTrue, reason: '$yer: $n $r zeminin $ic dışında');
              }
              expect(yazi.didExceedMaxLines, isFalse, reason: '$yer: menü adı "…" ile kesilmez');
              expect(y.height, greaterThanOrEqualTo(11), reason: '$yer: menü adı okunur boyda');
              olculen++;
            }
          }
        }
      }
      expect(olculen, 120);
      await t.pumpWidget(const SizedBox());
    });
  }
}
