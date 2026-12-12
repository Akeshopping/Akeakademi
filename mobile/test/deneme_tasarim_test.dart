// DENEME (Flutter) · tasarım dilimi: sabit durum şeridi, son 5 dk, boş sorulara dönüş, bitirme onayı, sonuç süzgeci, süre doldu.
// SAHTE sunucu + widget render: gerçek cihaz/emülatör kanıtı DEĞİLDİR. Puanlama/hak/süre kaydı/cevap gönderme kodu değişmedi.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter/semantics.dart' show SemanticsFlag;
import 'package:flutter_test/flutter_test.dart';

import 'sahte_sunucu.dart';

Future<UygulamaModeli> _kur(WidgetTester t, SahteSunucu s, double w, double h, double olcek) async {
  t.view.physicalSize = Size(w, h);
  t.view.devicePixelRatio = 1.0;
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
  await m.baslat();
  return m;
}

Future<void> _goster(WidgetTester t, Widget ekran, {bool koyu = false}) async {
  await t.pumpWidget(MaterialApp(key: UniqueKey(), theme: akeTema(koyu: koyu), home: ekran));
  await t.pumpAndSettle();
}

void _temiz(WidgetTester t, String adim) => expect(t.takeException(), isNull, reason: 'taşma/çizim hatası: $adim');

Future<void> _ust(WidgetTester t) async {
  final k = find.byType(Scrollable);
  if (k.evaluate().isNotEmpty) {
    await t.drag(k.first, const Offset(0, 5000), warnIfMissed: false);
    await t.pumpAndSettle();
  }
}

Future<void> _gor(WidgetTester t, Finder f) async {
  if (f.evaluate().isEmpty) {
    await t.dragUntilVisible(f, find.byType(Scrollable).first, const Offset(0, -150), maxIteration: 120);
  }
  await t.ensureVisible(f);
  await t.pumpAndSettle();
}

void main() {
  for (final (w, h) in [(320.0, 640.0), (390.0, 844.0)]) {
    for (final olcek in [1.0, 2.0]) {
      for (final koyu in [false, true]) {
        final ad = '${w.toInt()}×${h.toInt()} yazı ×$olcek ${koyu ? 'koyu' : 'açık'}';
        testWidgets('deneme akışı: şerit, boşa dönüş, bitirme onayı, sonuç süzgeci · $ad', (t) async {
          final s = SahteSunucu();
          final m = await _kur(t, s, w, h, olcek);
          await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, ders: 'mat', sureDk: 4)), koyu: koyu);
          expect(t.takeException(), isNull);
          // Sabit şerit: soru no, cevaplanan, boş; son 5 dk belirgin (simge) — animasyon yok.
          expect(find.byKey(const ValueKey('deneme-serit')), findsOneWidget);
          expect(find.text('Soru 1 / 2'), findsOneWidget);
          expect(find.text('0 cevaplandı'), findsOneWidget);
          expect(find.text('2 boş'), findsOneWidget);
          expect(find.byIcon(Icons.hourglass_bottom_rounded), findsOneWidget, reason: '4 dk plan → son 5 dk durumu');
          // Alt eylemler ve başlık kelimenin ortasından bölünmez (tek satır): yükseklik 1,8 satırı aşmaz.
          for (final e in ['Önceki', 'Sonraki', 'Deneme']) {
            expect(t.getSize(find.text(e).first).height, lessThan(16 * olcek * 1.8), reason: '$e tek satır');
          }
          // Boşa dönüş: sıradaki boş soru
          await _ust(t);
          await t.ensureVisible(find.byKey(const ValueKey('deneme-siradaki-bos')));
          await t.pumpAndSettle();
          await t.tap(find.byKey(const ValueKey('deneme-siradaki-bos')));
          await t.pumpAndSettle();
          _temiz(t, 'adım 1');
          expect(find.text('Soru 2 / 2'), findsOneWidget);
          await _gor(t, find.byKey(const ValueKey('deneme-sik-2')));
          _temiz(t, 'adım 2');
          await t.tap(find.byKey(const ValueKey('deneme-sik-2')));
          await t.pumpAndSettle();
          _temiz(t, 'adım 3');
          await _ust(t);
          expect(find.text('1 cevaplandı'), findsOneWidget);
          expect(find.text('1 boş'), findsOneWidget);
          // Bitirme onayı: her zaman sorulur; boş soru numarasıyla görünür
          await _ust(t);
          await t.ensureVisible(find.byKey(const ValueKey('deneme-bitir')));
          await t.pumpAndSettle();
          await t.tap(find.byKey(const ValueKey('deneme-bitir')));
          await t.pumpAndSettle();
          _temiz(t, 'adım 4');
          expect(t.takeException(), isNull, reason: 'onay penceresi taşmaz');
          expect(find.text('Denemeyi bitir?'), findsOneWidget);
          expect(find.byKey(const ValueKey('deneme-bitir-ozet')), findsOneWidget);
          expect(find.byKey(const ValueKey('deneme-bos-0')), findsOneWidget);
          final kay = find.byKey(const ValueKey('deneme-bitir-kaydirma'));
          await t.dragUntilVisible(find.byKey(const ValueKey('deneme-bitir-onay')), kay, const Offset(0, -120), maxIteration: 80);
          await t.pumpAndSettle();
          _temiz(t, 'adım 5');
          final don = t.getRect(find.byKey(const ValueKey('deneme-bosa-don'))), bit = t.getRect(find.byKey(const ValueKey('deneme-bitir-onay')));
          expect(don.height, greaterThanOrEqualTo(48));
          expect(bit.height, greaterThanOrEqualTo(48));
          expect(bit.top - don.bottom, greaterThanOrEqualTo(12), reason: 'güvenli eylem ile Bitir arasında boşluk');
          // "Devam et": hiçbir şey gitmez
          await t.dragUntilVisible(find.text('Devam et'), kay, const Offset(0, 120), maxIteration: 80);
          await t.tap(find.text('Devam et'));
          await t.pumpAndSettle();
          _temiz(t, 'adım 6');
          expect(s.istekler.where((r) => r.url.path.contains('bitir')), isEmpty, reason: 'onaysız bitirme yok');
          // "Boş sorulara dön": bitirmeden soru 1'e gider
          await _ust(t);
          await t.ensureVisible(find.byKey(const ValueKey('deneme-bitir')));
          await t.pumpAndSettle();
          await t.tap(find.byKey(const ValueKey('deneme-bitir')));
          await t.pumpAndSettle();
          _temiz(t, 'adım 7');
          await t.dragUntilVisible(find.byKey(const ValueKey('deneme-bosa-don')), kay, const Offset(0, 120), maxIteration: 80);
          await t.tap(find.byKey(const ValueKey('deneme-bosa-don')));
          await t.pumpAndSettle();
          _temiz(t, 'adım 8');
          expect(find.text('Soru 1 / 2'), findsOneWidget);
          expect(s.istekler.where((r) => r.url.path.contains('bitir')), isEmpty);
          // Gerçekten bitir: soru 1 boş kalır
          await _ust(t);
          await t.ensureVisible(find.byKey(const ValueKey('deneme-bitir')));
          await t.pumpAndSettle();
          await t.tap(find.byKey(const ValueKey('deneme-bitir')));
          await t.pumpAndSettle();
          _temiz(t, 'adım 9');
          await t.dragUntilVisible(find.byKey(const ValueKey('deneme-bitir-onay')), kay, const Offset(0, -120), maxIteration: 80);
          await t.tap(find.byKey(const ValueKey('deneme-bitir-onay')));
          await t.pumpAndSettle();
          _temiz(t, 'adım 10');
          expect(find.byKey(const ValueKey('deneme-net')), findsOneWidget);
          expect(find.textContaining('doğru ·'), findsOneWidget);
          // Sonuç süzgeci: Boş → yalnız boş kart
          await t.dragUntilVisible(find.byKey(const ValueKey('deneme-filtre-bos')), find.byType(Scrollable).first, const Offset(0, -150), maxIteration: 80);
          await t.tap(find.byKey(const ValueKey('deneme-filtre-bos')));
          await t.pumpAndSettle();
          _temiz(t, 'adım 11');
          expect(find.textContaining('Boş bıraktın'), findsOneWidget);
          expect(t.takeException(), isNull);
          await t.pumpWidget(const SizedBox());
        });
      }
    }
  }

  testWidgets('süre azalınca ad ve simge değişir, liveRegion YOK; 20 dk planda simge yok', (t) async {
    final h = t.ensureSemantics();
    final s = SahteSunucu();
    final m = await _kur(t, s, 390, 844, 1.0);
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, ders: 'mat', sureDk: 4)));
    expect(find.bySemanticsLabel(RegExp('Kalan süre .*son 5 dakika')), findsOneWidget);
    final n = t.getSemantics(find.bySemanticsLabel(RegExp('Kalan süre')));
    expect(n.hasFlag(SemanticsFlag.isLiveRegion), isFalse, reason: 'sürekli anons yok');
    await t.pumpWidget(const SizedBox());
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, ders: 'mat', sureDk: 20)));
    expect(find.byIcon(Icons.hourglass_bottom_rounded), findsNothing);
    expect(find.bySemanticsLabel(RegExp('Kalan süre ')), findsOneWidget);
    await t.pumpWidget(const SizedBox());
    h.dispose();
  });

  testWidgets('süre doldu: devam edilen oturum kayıtlı cevaplarla otomatik bitirilir ve ayrı durum gösterilir', (t) async {
    final s = SahteSunucu();
    final m = await _kur(t, s, 390, 844, 1.0);
    final o = await m.api.oturumOlustur(istek: 'd9', adet: 2, ders: 'mat', sinav: true);
    await m.api.sinavCevabi(oturum: o.oturum, soru: 'q1', secim: 2);
    await m.devamKaydi.denemeKaydet(m.kullanici!.id, o.oturum, DenemePlani(adet: 2, sureDk: 20, ders: 'mat'));
    s.sunucuSimdi += 25 * 60 * 1000;
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 99), devam: o.oturum));
    await t.pumpAndSettle();
    expect(find.text('Süre doldu, deneme otomatik bitirildi.'), findsOneWidget);
    expect(find.byKey(const ValueKey('deneme-net')), findsOneWidget);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('bağlantı hatası ve devam edilebilir oturum ayrı durumlar: başlatılamadı → Tekrar dene', (t) async {
    final s = SahteSunucu();
    final m = await _kur(t, s, 390, 844, 1.0);
    s.agYok = true; // sahte sunucu bağlantıyı keser
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, ders: 'mat', sureDk: 20)));
    expect(find.text('Deneme başlatılamadı'), findsOneWidget);
    expect(find.text('Tekrar dene'), findsOneWidget);
    expect(find.byKey(const ValueKey('deneme-serit')), findsNothing);
    await t.pumpWidget(const SizedBox());
  });
}
