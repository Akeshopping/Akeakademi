// DENEME (Flutter) · işlev eşliği: Sonra bak (cihazda kalıcı), Cevabı sil (sözleşme eki), Cevap kâğıdı, Net Kurtarma kartı,
// çift dokunma / bağlantı kesilmesi. SAHTE sunucu + widget render: gerçek cihaz/emülatör kanıtı DEĞİLDİR.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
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

Future<void> _goster(WidgetTester t, Widget ekran) async {
  await t.pumpWidget(MaterialApp(key: UniqueKey(), theme: akeTema(koyu: false), home: ekran));
  await t.pumpAndSettle();
}

Future<void> _gor(WidgetTester t, Finder f) async {
  if (f.evaluate().isEmpty) {
    await t.dragUntilVisible(f, find.byType(Scrollable).first, const Offset(0, -150), maxIteration: 120);
  }
  await t.ensureVisible(f);
  await t.pumpAndSettle();
}

Future<void> _ust(WidgetTester t) async {
  final k = find.byType(Scrollable);
  if (k.evaluate().isNotEmpty) {
    await t.drag(k.first, const Offset(0, 5000), warnIfMissed: false);
    await t.pumpAndSettle();
  }
}

Future<void> _dokun(WidgetTester t, Finder f) async {
  await _gor(t, f);
  await t.tap(f);
  await t.pumpAndSettle();
}

Future<String> _oturum(UygulamaModeli m) async {
  final o = await m.api.oturumOlustur(istek: 'es1', adet: 2, ders: 'mat', sinav: true);
  await m.devamKaydi.denemeKaydet(m.kullanici!.id, o.oturum, DenemePlani(adet: 2, sureDk: 20, ders: 'mat'));
  return o.oturum;
}

void main() {
  testWidgets('Sonra bak: ekran okuyucu ipucu işaretin yalnız bu cihazda tutulduğunu söyler (işaretliyken de)', (t) async {
    final h = t.ensureSemantics();
    final s = SahteSunucu();
    final m = await _kur(t, s, 390, 844, 1.0);
    final oturum = await _oturum(m);
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20, ders: 'mat'), devam: oturum));
    final dugme = find.byKey(const ValueKey('deneme-isaret'));
    expect(t.getSemantics(dugme).hint, contains('yalnız bu cihazda'), reason: 'işaretsizken ipucu okunur');
    expect(t.getSemantics(dugme).hint, contains('eşitlenmez'));
    await _dokun(t, dugme);
    expect(t.getSemantics(dugme).hint, contains('yalnız bu cihazda'), reason: 'işaretliyken de ipucu okunur');
    h.dispose();
  });

  testWidgets('Sonra bak: işaretlenir, sayı/palet/kâğıt/bitirme onayında görünür; ekrandan çıkıp dönünce KORUNUR (cihazda)', (t) async {
    final h = t.ensureSemantics();
    final s = SahteSunucu();
    final m = await _kur(t, s, 390, 844, 1.0);
    final oturum = await _oturum(m);
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20, ders: 'mat'), devam: oturum));
    expect(find.byKey(const ValueKey('deneme-isaret-sayi')), findsNothing);
    await _dokun(t, find.byKey(const ValueKey('deneme-isaret')));
    expect(find.text('İşareti kaldır'), findsOneWidget);
    await _ust(t);
    expect(find.text('1 işaretli · bu cihazda'), findsOneWidget);
    await _gor(t, find.byKey(const ValueKey('palet-0')));
    expect(find.bySemanticsLabel(RegExp('Soru 1, boş, işaretli')), findsOneWidget);
    expect(s.istekler.where((e) => e.url.path.contains('isaret')).length, 0, reason: 'işaret sunucuya gitmez');
    // ekrandan çık, aynı oturuma dön
    await t.pumpWidget(const SizedBox());
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20, ders: 'mat'), devam: oturum));
    await _ust(t);
    expect(find.text('1 işaretli · bu cihazda'), findsOneWidget, reason: 'oturuma dönünce işaret korunur');
    // işareti kaldır → kalıcı olarak da kalkar
    await _dokun(t, find.byKey(const ValueKey('deneme-isaret')));
    expect(await m.devamKaydi.isaretler(m.kullanici!.id, oturum), isEmpty);
    // başka oturumun işareti okunmaz
    await m.devamKaydi.isaretKaydet(m.kullanici!.id, oturum, {'q1'});
    expect(await m.devamKaydi.isaretler(m.kullanici!.id, 'baska-oturum'), isEmpty);
    expect(await m.devamKaydi.isaretler('baska-hesap', oturum), isEmpty);
    await t.pumpWidget(const SizedBox());
    h.dispose();
  });

  testWidgets('Cevabı sil: sunucuda silinir, soru boşa döner, oturuma dönünce cevap GELMEZ; silinen soru yeniden cevaplanır', (t) async {
    final s = SahteSunucu();
    final m = await _kur(t, s, 390, 844, 1.0);
    final oturum = await _oturum(m);
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20, ders: 'mat'), devam: oturum));
    expect(find.byKey(const ValueKey('deneme-cevap-sil')), findsNothing, reason: 'cevap yokken düğme yok');
    await _dokun(t, find.byKey(const ValueKey('deneme-sik-1')));
    expect(s.sinavCevaplari[oturum]!.length, 1);
    await _dokun(t, find.byKey(const ValueKey('deneme-cevap-sil')));
    expect(s.sinavCevaplari[oturum]!, isEmpty);
    await _ust(t);
    expect(find.text('0 cevaplandı'), findsOneWidget);
    await _dokun(t, find.byKey(const ValueKey('deneme-sik-2')));
    expect(s.sinavCevaplari[oturum]!.single.$2, 2);
    await _dokun(t, find.byKey(const ValueKey('deneme-cevap-sil')));
    await t.pumpWidget(const SizedBox());
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20, ders: 'mat'), devam: oturum));
    await _ust(t);
    expect(find.text('0 cevaplandı'), findsOneWidget, reason: 'silinen cevap devamda geri gelmez');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('eski sunucu (secim:null desteklemiyor): silme hata gösterir, cevap OLDUĞU GİBİ kalır', (t) async {
    final s = SahteSunucu()..eskiSunucu = true;
    final m = await _kur(t, s, 390, 844, 1.0);
    final oturum = await _oturum(m);
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20, ders: 'mat'), devam: oturum));
    await _dokun(t, find.byKey(const ValueKey('deneme-sik-1')));
    await _dokun(t, find.byKey(const ValueKey('deneme-cevap-sil')));
    expect(s.sinavCevaplari[oturum]!.single.$2, 1, reason: 'sunucudaki cevap değişmedi');
    await _ust(t);
    expect(find.text('1 cevaplandı'), findsOneWidget, reason: 'arayüz de cevaplı kalır');
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('çift dokunma: aynı şık art arda → sunucuda TEK cevap kaydı; bağlantı kesilince cevap "kayıp" görünmez, geri gelince tekrar denenir', (t) async {
    final s = SahteSunucu();
    final m = await _kur(t, s, 390, 844, 1.0);
    final oturum = await _oturum(m);
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20, ders: 'mat'), devam: oturum));
    final sik = find.byKey(const ValueKey('deneme-sik-1'));
    await _gor(t, sik);
    await t.tap(sik);
    await t.tap(sik, warnIfMissed: false); // ikinci dokunuş, ilk istek bitmeden
    await t.pumpAndSettle();
    expect(s.sinavCevaplari[oturum]!.length, 1, reason: 'aynı soru için tek kayıt');
    expect(s.sinavCevaplari[oturum]!.single.$2, 1);
    // bağlantı kes → yeni cevap sunucuya yazılamaz, arayüz "cevaplandı" DEMEZ
    s.agYok = true;
    await _dokun(t, find.byKey(const ValueKey('deneme-sik-3')));
    expect(s.sinavCevaplari[oturum]!.single.$2, 1, reason: 'sunucuda eski cevap');
    await _ust(t);
    expect(find.text('1 cevaplandı'), findsOneWidget, reason: 'yazılamayan cevap sayılmaz');
    // bağlantı geri geldi → tekrar dokun → yazılır, çift kayıt yok
    s.agYok = false;
    await _dokun(t, find.byKey(const ValueKey('deneme-sik-3')));
    expect(s.sinavCevaplari[oturum]!.length, 1);
    expect(s.sinavCevaplari[oturum]!.single.$2, 3);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('Cevap kâğıdı: şık/boş/işaretli listesi; satıra dokununca o soruya gider; bitirme onayında işaretli numaralar', (t) async {
    final h = t.ensureSemantics();
    final s = SahteSunucu();
    final m = await _kur(t, s, 390, 844, 1.0);
    final oturum = await _oturum(m);
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20, ders: 'mat'), devam: oturum));
    await _dokun(t, find.byKey(const ValueKey('deneme-sik-2'))); // Soru 1 → C
    await _dokun(t, find.byKey(const ValueKey('deneme-isaret')));
    await _dokun(t, find.byKey(const ValueKey('deneme-kagit')));
    expect(find.text('Cevap kâğıdı · 1/2 cevaplandı'), findsOneWidget);
    expect(find.byKey(const ValueKey('kagit-sinir')), findsOneWidget, reason: 'işaretin yalnız bu cihazda kaldığı açık yazılı');
    expect(find.bySemanticsLabel(RegExp('Soru 1, şık C, işaretli, bu soruya git')), findsOneWidget);
    expect(find.bySemanticsLabel(RegExp('Soru 2, boş, bu soruya git')), findsOneWidget);
    await t.tap(find.byKey(const ValueKey('kagit-1')));
    await t.pumpAndSettle();
    await _ust(t);
    expect(find.text('Soru 2 / 2'), findsOneWidget);
    await _ust(t);
    await t.tap(find.byKey(const ValueKey('deneme-bitir')));
    await t.pumpAndSettle();
    expect(find.text('İşaretli sorular (sonra bak · yalnız bu cihazda)'), findsOneWidget);
    expect(find.byKey(const ValueKey('deneme-isaretli-0')), findsOneWidget);
    await t.tap(find.byKey(const ValueKey('deneme-isaretli-0')));
    await t.pumpAndSettle();
    await _ust(t);
    expect(find.text('Soru 1 / 2'), findsOneWidget, reason: 'işaretliye dokununca o soruya döner, deneme bitmez');
    await t.pumpWidget(const SizedBox());
    h.dispose();
  });

  testWidgets('Sonuç ekranında Net Kurtarma kartı (sunucu hesaplar); bitirme sonrası cihazdaki işaretler temizlenir', (t) async {
    final s = SahteSunucu();
    final m = await _kur(t, s, 390, 844, 1.0);
    final oturum = await _oturum(m);
    await _goster(t, DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20, ders: 'mat'), devam: oturum));
    await _dokun(t, find.byKey(const ValueKey('deneme-isaret')));
    await _ust(t);
    await t.tap(find.byKey(const ValueKey('deneme-bitir')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const ValueKey('deneme-bitir-onay')));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('deneme-net')), findsOneWidget);
    await t.dragUntilVisible(find.textContaining('Net Kurtarma'), find.byType(Scrollable).first, const Offset(0, -150), maxIteration: 60);
    expect(find.textContaining('Net Kurtarma'), findsWidgets);
    expect(await m.devamKaydi.isaretler(m.kullanici!.id, oturum), isEmpty, reason: 'oturum bitince işaret kaydı silinir');
    await t.pumpWidget(const SizedBox());
  });
}
