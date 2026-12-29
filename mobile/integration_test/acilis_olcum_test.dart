// Yalnız açılış ölçümü (gerçek cihaz, önceden derlenmiş kod): AKE_KIP=profile LISTE=acilis_olcum_test tool/cihaz_android_derle.sh
// Her açılış ürünün 0,7 sn sınırıyla oynar. İlk ölçüm uygulamanın ilk karesidir (soğuk). Sonuç satırları: AKE_OLCUM|
import 'dart:async';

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
import 'acilis_olcer.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized().framePolicy = LiveTestWidgetsFlutterBindingFramePolicy.fullyLive;
  testWidgets('açılış ölçümü', (t) async {
    void yaz(String s) => print('AKE_OLCUM|$s'); // ignore: avoid_print
    print('AKE_ISTE|1|animasyon|1'); // ignore: avoid_print
    AcilisSahnesi.hazirlikSiniri = AcilisSahnesi.urunSiniri;
    await Future<void>.delayed(const Duration(seconds: 4)); // cihaz sürücüsü sistem animasyonlarını açar (Test Lab telefonlarında kapalı gelir)
    final olcer = AcilisOlcer();
    var n = 0;
    for (final tur in ['sayfa', 'esik', 'esik', 'esik', 'yogunlas', 'yogunlas', 'yogunlas', 'iz', 'iz', 'sayfa', 'sayfa', 'sayfa']) {
      await t.pumpWidget(Directionality(textDirection: TextDirection.ltr, child: ColoredBox(color: const Color(0xFF000000), child: Center(child: Text('${++n}\n$tur', textAlign: TextAlign.center, style: const TextStyle(fontSize: 24, color: Color(0xFFFFFFFF)))))));
      await Future<void>.delayed(const Duration(milliseconds: 1500));
      AcilisSahnesi.sonOlcum = null;
      final api = AkeApi(taban: 'https://test.ake', istemci: SahteSunucu().istemci, depo: BellekDeposu(SahteSunucu.anahtar));
      final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'her', 'acilis_tur': tur, 'acilis_goruldu': '1'}))..magaza = SahteMagaza();
      await m.baslat();
      olcer.basla();
      await t.pumpWidget(AkeUygulamasi(model: m));
      for (var j = 0; j < 80 && m.acilisOynat; j++) {
        await Future<void>.delayed(const Duration(milliseconds: 50));
      }
      final o = AcilisSahnesi.sonOlcum;
      yaz('$n|${n == 1 ? 'soğuk' : 'sıcak'}|${o == null ? '$tur oynamadı (sistem animasyonları kapalı olabilir)' : '${await olcer.bitir(o)} | ${o.toJson()}'}');
    }
    yaz('BITTI');
    await t.pumpWidget(const SizedBox());
  }, timeout: const Timeout(Duration(minutes: 5)));
}
