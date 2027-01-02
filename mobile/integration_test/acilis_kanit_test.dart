// Sayfa Akışı neden oynamadı? Uygulama tek başına açılır, açılışlar ÜRÜNÜN 0,7 sn sınırıyla art arda denenir ve hazırlığın her parçası yazılır.
// tool/acilis_kanit_ios.sh aynı uygulamayı boş ve bilerek yüklenmiş Mac'te çalıştırır. Simülatör kanıtıdır, gerçek cihaz değildir.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/acilis_sahneleri.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

import '../test/sahte_magaza.dart';
import '../test/sahte_sunucu.dart';

void yaz(String s) => print('AKE_KANIT|$s'); // ignore: avoid_print

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized().framePolicy = LiveTestWidgetsFlutterBindingFramePolicy.fullyLive;
  testWidgets('açılışlar ürün sınırıyla', (t) async {
    AcilisSahnesi.hazirlikSiniri = AcilisSahnesi.urunSiniri;
    var kotu = 0;
    for (final (i, tur) in ['sayfa', 'sayfa', 'sayfa', 'sayfa', 'esik', 'iz', 'yogunlas', 'sayfa'].indexed) {
      await t.pumpWidget(const SizedBox());
      AcilisSahnesi.sonOlcum = null;
      final api = AkeApi(taban: 'https://test.ake', istemci: SahteSunucu().istemci, depo: BellekDeposu(SahteSunucu.anahtar));
      final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'her', 'acilis_tur': tur, 'acilis_goruldu': '1'}))..magaza = SahteMagaza();
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      var gorundu = false;
      for (var j = 0; j < 120 && m.acilisOynat; j++) {
        await Future<void>.delayed(const Duration(milliseconds: 50));
        gorundu = gorundu || find.byKey(ValueKey('acilis-sahne-$tur')).evaluate().isNotEmpty;
      }
      await Future<void>.delayed(const Duration(milliseconds: 1500)); // geç biten hazırlık da yazılsın
      final o = AcilisSahnesi.sonOlcum!, anaVar = find.byKey(const ValueKey('sekme-0')).evaluate().isNotEmpty;
      // Kural: 0,7 sn içinde hazırsa oynar ve kendiliğinden biter; değilse oynamaz ve ana sayfa bekletilmez.
      final uygun = anaVar && (gorundu ? o.bitis == 'tamam' && o.hazirMs <= 700 : o.bitis == 'hazir_degil' && o.toplamMs <= 1000);
      if (!uygun) kotu++;
      yaz('${i + 1}|$tur|${gorundu ? 'OYNADI' : 'OYNAMADI'}|${uygun ? 'kurala uygun' : 'KURALA AYKIRI'}|${o.toJson()}');
    }
    yaz('BITTI|aykiri=$kotu');
    await t.pumpWidget(const SizedBox());
    expect(kotu, 0);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
