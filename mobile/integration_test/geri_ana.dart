// Test altyapısı OLMADAN açılan uygulama: sistemin geri tuşu ve geri kaydırması gerçek uygulamada ne yapıyor? tool/geri_denetimi.sh çalıştırır (yalnız emülatör; mağaza paketi değildir).
// Sunucu bellek içi sahte sunucudur; gerçek hesap ve ağ yazması yoktur. Uygulama açılışta Plan sayfasına gider ve gezinme durumunu günlüğe yazar.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/widgets.dart';

import '../test/sahte_magaza.dart';
import '../test/sahte_sunucu.dart';

void _yaz(String s) => print('AKE_GERI|$s'); // ignore: avoid_print

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final s = SahteSunucu()..veriAlanlari = {'profile': {'profile': {'name': 'Gizli Ad', 'alan': 'SAY', 'gunluk': 20, 'ok': true}}};
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}))..magaza = SahteMagaza();
  await m.baslat();
  runApp(AkeUygulamasi(model: m));
  var no = 0;
  m.addListener(() => _yaz('${++no}|sekme=${m.sekme}|sayfa=${m.menuSayfasi?.name ?? 'yok'}'));
  await Future<void>.delayed(const Duration(seconds: 4));
  m.menuyeGit(MenuSayfasi.plan);
  await Future<void>.delayed(const Duration(seconds: 2));
  _yaz('hazir');
}
