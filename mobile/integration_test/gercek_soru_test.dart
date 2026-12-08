// EMÜLATÖRDE gerçek yayımlı sorular: işaretli (üst simge, kök, alt simge, eksi) matematik/fen soruları + gerçek kısa ve uzun soru.
// Sunucu bellek içi sahte sunucudur; YALNIZ soru ve açıklama metinleri Production'da yayımlı gerçek satırlardır (test/gorsel/gercek_veri.dart).
// Ekranda çizilen tüm metinler günlüğe EKRAN_METIN satırı olarak yazılır; kaynakla karşılaştırma betikle yapılır.
// Çalıştırma: flutter drive --driver=test_driver/integration_test.dart --target=integration_test/gercek_soru_test.dart -d <emülatör> --dart-define=GENISLIK=390
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

import '../test/gorsel/gercek_veri.dart';
import '../test/sahte_sunucu.dart';

const _beklenenGenislik = int.fromEnvironment('GENISLIK', defaultValue: 0);
const _olcek = String.fromEnvironment('OLCEK', defaultValue: 'x1');

UygulamaModeli _model(SahteSunucu s) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
}

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  final sorular = <(String, Map<String, dynamic>, int, String, String)>[
    for (final q in gercekIsaretliSorular) ((q['id'] as String), q, q['a'] as int, q['yanlis'] as String, q['x'] as String),
    ('ok-9361e8bbc7', gercekKisa, gercekKisaDogru, '3', 'Açıklama (bu soru için sahte sunucu açıklaması)'),
    ('ake-tyt-trk-159', gercekUzun, gercekUzunDogru, 'Liderlerin çalışanlar üzerindeki otoritesini güçlendiren olumlu bir süreç olduğu', 'Açıklama (bu soru için sahte sunucu açıklaması)'),
  ];

  for (final koyu in [false, true]) {
    testWidgets('emülatör: gerçek yayımlı sorular (${koyu ? 'koyu' : 'açık'})', (t) async {
      await binding.convertFlutterSurfaceToImage();
      final boyut = t.view.physicalSize / t.view.devicePixelRatio;
      // ignore: avoid_print
      print('CIHAZ_MANTIKSAL_GENISLIK=${boyut.width.toStringAsFixed(1)} yukseklik=${boyut.height.toStringAsFixed(1)} dpr=${t.view.devicePixelRatio} yazi=${t.platformDispatcher.textScaleFactor}');
      if (_beklenenGenislik > 0) expect(boyut.width, closeTo(_beklenenGenislik.toDouble(), 1.0));
      final g = '${boyut.width.round()}';
      final tema = koyu ? 'koyu' : 'acik';

      Future<void> yaz(String id, String durum) async {
        await t.pumpAndSettle();
        await t.pump(const Duration(milliseconds: 400));
        await t.pumpAndSettle();
        expect(t.takeException(), isNull, reason: 'taşma/çizim hatası: $id $durum');
        for (final r in t.widgetList<RichText>(find.byType(RichText))) {
          final m = r.text.toPlainText();
          if (m.trim().isNotEmpty) {
            // ignore: avoid_print
            print('EKRAN_METIN|$id|$durum|$tema|${m.replaceAll('\n', '\\n')}');
          }
        }
        await binding.takeScreenshot('$g-$_olcek-gercek-$id-$durum-$tema');
      }

      for (final (id, q, dogru, yanlis, x) in sorular) {
        final s = SahteSunucu();
        s.sorular
          ..clear()
          ..add(Map<String, dynamic>.from(q)..remove('a')..remove('yanlis')..remove('x'));
        s.dogruSecenek
          ..clear()
          ..[id] = dogru;
        s.aciklama = x;
        final m = _model(s);
        await m.baslat();
        await t.pumpWidget(MaterialApp(debugShowCheckedModeBanner: false, theme: akeTema(koyu: koyu), home: SoruEkrani(model: m, ders: '${q['s']}', konu: '${q['t']}')));
        await t.pumpAndSettle();
        await yaz(id, '0-bos');
        final f = find.text(yanlis);
        await t.ensureVisible(f.first);
        await t.tap(f.first);
        await t.pumpAndSettle();
        await yaz(id, '1-secili');
        await t.tap(find.text('Cevapla'));
        await t.pumpAndSettle();
        await yaz(id, '2-cevaplandi');
        await t.pumpWidget(const SizedBox());
      }
    });
  }
}
