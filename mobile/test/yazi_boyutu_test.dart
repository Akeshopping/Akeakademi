// Aşama 2 · Uygulama içi yazı boyutu. SAHTE sunucu + widget testi; emülatör ya da gerçek cihaz kanıtı DEĞİLDİR.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/ake_tasarim.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ac, gorunurDokun;
import 'sahte_sunucu.dart';

UygulamaModeli _model(BellekAyar a) {
  final api = AkeApi(taban: 'https://test.ake', istemci: SahteSunucu().istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: a);
}

double _olcek(WidgetTester t) => MediaQuery.textScalerOf(t.element(find.byKey(const ValueKey('sekme-0')))).scale(1);

void main() {
  setUpAll(fontlariYukle);

  test('site ile aynı oranlar; cihaz ayarıyla çarpılır, en çok 2 kat, cihaz ayarı küçülmez', () {
    double o(double cihaz, String y) => yaziOlcegi(TextScaler.linear(cihaz), y).scale(10) / 10;
    expect([o(1, 'n'), o(1, 'l'), o(1, 'xl')], [1, closeTo(1.12, 1e-9), closeTo(1.25, 1e-9)]);
    expect(o(1.3, 'xl'), closeTo(1.625, 1e-9));
    expect(o(1.8, 'xl'), 2);
    expect(o(2, 'xl'), 2);
    expect(o(3, 'xl'), 3);
    expect(o(1, 'bozuk'), 1);
    expect(yaziOlcegi(const TextScaler.linear(1.3), 'l'), yaziOlcegi(const TextScaler.linear(1.3), 'l'));
    expect(yaziOlcegi(const TextScaler.linear(1), 'xl').clamp(maxScaleFactor: 1.2).scale(10), closeTo(12, 1e-9), reason: 'alt gezinmenin kendi sınırı çalışır');
  });

  test('seçim cihazda saklanır; bozuk kayıt Normal sayılır', () async {
    final a = BellekAyar();
    final m = _model(a);
    await m.ayarlariYukle();
    expect(m.yazi, 'n');
    await m.yaziDegistir('xl');
    expect(await a.oku('yazi'), 'xl');
    final m2 = _model(a);
    await m2.ayarlariYukle();
    expect(m2.yazi, 'xl');
    final m3 = _model(BellekAyar({'yazi': '999'}));
    await m3.ayarlariYukle();
    expect(m3.yazi, 'n');
  });

  testWidgets('Ayarlar: seçim bütün uygulamaya hemen uygulanır, geri alınabilir', (t) async {
    final m = await ac(t, SahteSunucu(), yukseklik: 3000);
    expect(_olcek(t), 1);
    m.menuyeGit(MenuSayfasi.ayarlar);
    await t.pumpAndSettle();
    await gorunurDokun(t, find.byKey(const ValueKey('yazi-xl')));
    expect(_olcek(t), closeTo(1.25, 1e-9));
    await gorunurDokun(t, find.byKey(const ValueKey('yazi-n')));
    expect(_olcek(t), 1);
  });

  testWidgets('Çok büyük seçiliyken bütün sekme ve menü sayfaları taşmaz (cihaz 1×, 1,3× ve 2×)', (t) async {
    addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
    for (final (w, h) in [(320.0, 640.0), (390.0, 844.0), (844.0, 390.0), (820.0, 1180.0), (1180.0, 820.0)]) {
      for (final o in [1.0, 1.3, 2.0]) {
        t.platformDispatcher.textScaleFactorTestValue = o;
        final m = await ac(t, SahteSunucu(), genislik: w, yukseklik: h);
        await m.yaziDegistir('xl');
        for (var i = 0; i < 5; i++) {
          m.sekmeGit(i);
          await t.pumpAndSettle();
          expect(t.takeException(), isNull, reason: 'sekme $i $w×$h ×$o');
        }
        for (final s in [MenuSayfasi.gelisim, MenuSayfasi.plan, MenuSayfasi.yanlis, MenuSayfasi.ayarlar]) {
          m.menuyeGit(s);
          await t.pumpAndSettle();
          expect(t.takeException(), isNull, reason: '$s $w×$h ×$o');
        }
      }
    }
  });
}
