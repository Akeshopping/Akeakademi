import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_sunucu.dart';

/// Ücretsiz hesapta test hakkı, oturum AÇILIRKEN soru sayısı kadar ayrılır (kasıtlı rezervasyon; web ile aynı kural).
/// Bu testler bildirimin başlamadan gösterildiğini ve hakkın ancak "Başla" ile düştüğünü doğrular.
UygulamaModeli _model(SahteSunucu s) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
}

Future<void> _buyukEkran(WidgetTester t) async {
  t.view.physicalSize = const Size(900, 2200);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
}

/// Giriş yapılmış uygulamada Soru çöz → TYT → Matematik → Sayılar konusuna dokunur.
Future<void> _konuyaGit(WidgetTester t, UygulamaModeli model) async {
  await model.baslat();
  await t.pumpWidget(AkeUygulamasi(model: model));
  await t.pumpAndSettle();
  await t.tap(find.byKey(const ValueKey('sekme-1')));
  await t.pumpAndSettle();
  await t.tap(find.text('TYT'));
  await t.pumpAndSettle();
  await t.tap(find.text('Matematik'));
  await t.pumpAndSettle();
  await t.tap(find.text('Sayılar'));
  await t.pumpAndSettle();
}

int _oturumIstegi(SahteSunucu s) => s.istekler.where((r) => r.url.path == '/api/soru/oturum').length;

void main() {
  testWidgets('ücretsiz hesap: test başlamadan hak ayırma bildirimi gösterilir; hak ancak "Başla" ile düşer', (t) async {
    await _buyukEkran(t);
    final s = SahteSunucu();
    SoruEkrani.hakBildirimiAcik = true;
    addTearDown(() => SoruEkrani.hakBildirimiAcik = false);
    await _konuyaGit(t, _model(s));

    expect(find.byKey(const ValueKey('hak-bildirimi')), findsOneWidget);
    expect(find.text('Bu test günlük hakkından düşer'), findsOneWidget);
    expect(find.textContaining('Bu test 10 soru hakkı ayırır'), findsOneWidget);
    expect(find.textContaining('Bugün kalan hakkın: 12'), findsOneWidget);
    expect(find.textContaining('çözmeden bıraktığın sorular geri verilmez'), findsOneWidget);
    expect(_oturumIstegi(s), 0, reason: 'bildirim gösterilirken sunucuda oturum/hak ayrılmamış olmalı');
    expect(s.kotaKullanilan, 0);

    await t.tap(find.text('Başla · 10 soru hakkı'));
    await t.pumpAndSettle();
    expect(find.text('Soru 1 / 2'), findsOneWidget);
    expect(_oturumIstegi(s), 1);
    expect(s.kotaKullanilan, 1);
  });

  testWidgets('"Vazgeç": oturum açılmaz, hak ayrılmaz', (t) async {
    await _buyukEkran(t);
    final s = SahteSunucu();
    SoruEkrani.hakBildirimiAcik = true;
    addTearDown(() => SoruEkrani.hakBildirimiAcik = false);
    await _konuyaGit(t, _model(s));

    expect(find.byKey(const ValueKey('hak-bildirimi')), findsOneWidget);
    await t.tap(find.text('Vazgeç'));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('hak-bildirimi')), findsNothing);
    expect(_oturumIstegi(s), 0);
    expect(s.kotaKullanilan, 0);
  });

  testWidgets('paketli hesap: bildirim yok, test doğrudan açılır (hak düşmez)', (t) async {
    await _buyukEkran(t);
    final s = SahteSunucu()..paketli = true;
    SoruEkrani.hakBildirimiAcik = true;
    addTearDown(() => SoruEkrani.hakBildirimiAcik = false);
    await _konuyaGit(t, _model(s));

    expect(find.byKey(const ValueKey('hak-bildirimi')), findsNothing);
    expect(find.text('Soru 1 / 2'), findsOneWidget);
  });
}
