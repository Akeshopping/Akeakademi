// Aynı Mac'te iki commit'in açılış hazırlığını karşılaştırır (SİMÜLATÖR; gerçek cihaz değil). Geçti/kaldı kararı vermez, yalnız süre yazar.
// Ürünün 0,7 sn sınırı burada 15 sn'ye alınır ki hazırlığın gerçek süresi görülsün; ürün kodu ve asıl testler değişmez.
import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/acilis_sahneleri.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

import '../test/sahte_magaza.dart';
import '../test/sahte_sunucu.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized().framePolicy = LiveTestWidgetsFlutterBindingFramePolicy.fullyLive;
  testWidgets('ab', (t) async {
    void yaz(String s) => debugPrintSynchronously('AKE_AB|$s');
    AcilisSahnesi.hazirlikSiniri = const Duration(seconds: 15);
    final ilk = const String.fromEnvironment('AB_ILK') == 'sayfa' ? ['sayfa', 'esik'] : ['esik', 'sayfa'];
    var n = 0;
    for (final tur in [...ilk, ...ilk, ...ilk]) {
      n++;
      await t.pumpWidget(const Directionality(textDirection: TextDirection.ltr, child: SizedBox()));
      await Future<void>.delayed(const Duration(milliseconds: 1200));
      AcilisSahnesi.sonOlcum = null;
      final api = AkeApi(taban: 'https://test.ake', istemci: SahteSunucu().istemci, depo: BellekDeposu(SahteSunucu.anahtar));
      final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'her', 'acilis_tur': tur, 'acilis_goruldu': '1'}))..magaza = SahteMagaza();
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      for (var j = 0; j < 400 && m.acilisOynat; j++) {
        await Future<void>.delayed(const Duration(milliseconds: 50));
      }
      yaz('$n|$tur|${n == 1 ? 'soguk' : (n == 2 ? 'ilk' : 'sicak')}|${jsonEncode(AcilisSahnesi.sonOlcum?.toJson())}');
    }
    await t.pumpWidget(const SizedBox());
    yaz('BITTI');
  }, timeout: const Timeout(Duration(minutes: 4)));
}
