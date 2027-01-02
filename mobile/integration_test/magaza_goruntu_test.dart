// Mağaza ekran görüntüleri: gerçek uygulama ekranları, örnek öğrenci (uydurma veri), ücretsiz hesap, satış kapalı. Emülatör ve SİMÜLATÖRDE çalışır.
// Her ekranda bir satır yazar (AKE_MAGAZA|ekran|<ad>) ve bekler; görüntüyü dışarıdan tool/magaza_goruntu.sh alır.
import 'dart:io' show Platform;

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/odak_odasi.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:ake_akademi/yapilandirma.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

import '../test/gorsel/ornek_ogrenci.dart';
import '../test/sahte_magaza.dart';
import '../test/sahte_sunucu.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized().framePolicy = LiveTestWidgetsFlutterBindingFramePolicy.fullyLive;
  testWidgets('mağaza ekranları', (t) async {
    Yapilandirma.magazaPaketi = true;
    final s = ornekSunucu()
      ..paketli = false
      ..kalanDeneme = 1; // ücretsiz hesabın gerçek hakkı
    // Örnek havuz 22 sorudur; tam deneme kurulabilsin diye sayılar büyütülür (gerçek havuzda beş sınavın tamı kurulur).
    for (final d in (s.ozetOzel!['dersler'] as Map).values.cast<Map>()) {
      d['toplam'] = (d['toplam'] as int) * 40;
      for (final k in (d['konular'] as Map).values.cast<Map>()) {
        k['toplam'] = (k['toplam'] as int) * 40;
        k['zorluk'] = {'2': k['toplam']};
      }
    }
    final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
    final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}))..magaza = SahteMagaza();
    await m.baslat();
    await m.temaDegistir(ThemeMode.light);
    Future<void> otur([int ms = 1500]) async {
      for (var i = 0; i < ms ~/ 100; i++) {
        await Future<void>.delayed(const Duration(milliseconds: 100));
        await t.pump();
      }
    }

    Future<void> cek(String ad) async {
      await otur();
      expect(t.takeException(), isNull, reason: ad);
      print('AKE_MAGAZA|ekran|$ad'); // ignore: avoid_print
      await otur(Platform.isIOS ? 22000 : 9000); // simülatörün görüntü aracı bazen 10 saniyeyi aşıyor
    }

    await t.pumpWidget(AkeUygulamasi(model: m));
    await otur(4000);
    await cek('1-ana');
    NavigatorState gezgin() => t.state<NavigatorState>(find.byType(Navigator).first);
    gezgin().push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, ders: 'mat', adet: 3)));
    await otur(2500);
    await t.ensureVisible(find.text('3').first);
    await otur(600);
    await t.tap(find.text('3').first);
    await otur(600);
    await t.tap(find.text('Cevapla'));
    await otur();
    for (final e in find.byType(Scrollable).hitTestable().evaluate()) {
      final p = ((e as StatefulElement).state as ScrollableState).position;
      if (p.axis == Axis.vertical) p.jumpTo(0); // soru metni de görünsün
    }
    await cek('2-soru');
    gezgin().popUntil((r) => r.isFirst);
    for (final (sayfa, ad) in [(MenuSayfasi.yanlis, '3-yanlis-defteri'), (MenuSayfasi.plan, '4-plan'), (MenuSayfasi.gelisim, '5-gelisim')]) {
      m.menuyeGit(sayfa);
      await cek(ad);
    }
    m.sekmeGit(2);
    await cek('6-deneme');
    gezgin().push(MaterialPageRoute<void>(builder: (_) => OdakOdasi(model: m, hesapBugunDk: 25, gorev: 'Eşitsizlikler: 20 soru')));
    await cek('7-odak');
    print('AKE_MAGAZA|BITTI'); // ignore: avoid_print
    await otur(1500);
  }, timeout: const Timeout(Duration(minutes: 12)));
}
