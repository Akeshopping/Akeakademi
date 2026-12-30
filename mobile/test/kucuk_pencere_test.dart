// KÜÇÜLEN PENCERE: bölünmüş ekran açılırken, kapanırken ya da ayırıcı sürüklenirken uygulamanın penceresi kısa süre çok kısalır.
// Gerçek Lenovo Tab P12'de (Android 15, commit 4417bbc2, matris matrix-1cihdf13u6ysg, madde C3) bölme kapanırken ekran 6,2 piksel taştı. Bu dosya widget render'dır; cihaz kanıtı DEĞİLDİR.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac, bekle;
import 'sahte_sunucu.dart';

/// Pencereyi 1385 dp'den 0'a kısaltıp geri büyütür; taşan yükseklikleri ve ilk hatanın ayrıntısını toplar.
Future<void> _tara(WidgetTester t, double en, String yer, Map<String, String> kotu) async {
  for (final boy in [for (var h = 1385; h >= 0; h -= h > 400 ? 85 : 12) h, 0, 700, 1385]) {
    t.view.physicalSize = Size(en, boy.toDouble());
    await t.pump(const Duration(milliseconds: 16));
    for (Object? h; (h = t.takeException()) != null;) {
      kotu.putIfAbsent('$yer · $boy dp', () => '$h'.split('\n').first);
    }
  }
}

void main() {
  for (final en in [866.0, 390.0]) {
    Future<UygulamaModeli> hazirla(WidgetTester t) async {
      const pay = FakeViewPadding(top: 32);
      t.view.padding = pay;
      t.view.viewPadding = pay;
      addTearDown(t.view.resetPadding);
      addTearDown(t.view.resetViewPadding);
      return ac(t, SahteSunucu()..paketli = true, genislik: en, yukseklik: 1385);
    }

    testWidgets('sekmeler ve menü sayfaları · en ${en.round()}', (t) async {
      final m = await hazirla(t), kotu = <String, String>{};
      for (var i = 0; i < 5; i++) {
        m.sekmeGit(i);
        await bekle(t);
        await _tara(t, en, 'sekme $i', kotu);
      }
      for (final x in MenuSayfasi.values) {
        m.menuyeGit(x);
        await bekle(t);
        await _tara(t, en, 'menü ${x.name}', kotu);
      }
      expect(kotu, isEmpty, reason: 'taşan ekran ve pencere yüksekliği');
    });

    testWidgets('soru ve deneme; seçim durur · en ${en.round()}', (t) async {
      final m = await hazirla(t), kotu = <String, String>{};
      Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 1)));
      await bekle(t);
      await t.tap(find.text('b'));
      await bekle(t, 2);
      await _tara(t, en, 'soru', kotu);
      expect(find.byKey(const ValueKey('secili-B')), findsOneWidget, reason: 'pencere kısalıp uzayınca seçim durmalı');
      Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => DenemeEkrani(model: m, plan: const DenemePlani(adet: 2, sureDk: 20))));
      await bekle(t);
      await _tara(t, en, 'deneme', kotu);
      await t.pumpWidget(const SizedBox());
      expect(kotu, isEmpty, reason: 'taşan ekran ve pencere yüksekliği');
    });
  }

  testWidgets('390×280 pencerede deneme başlat düğmesine kaydırarak ulaşılır; 844 dp boyunda düğme altta sabittir', (t) async {
    final m = await ac(t, SahteSunucu()..paketli = true, genislik: 390, yukseklik: 844);
    m.sekmeGit(2);
    await bekle(t);
    final dugme = find.text('Denemeyi başlat');
    expect(dugme.hitTestable(), findsOneWidget);
    t.view.physicalSize = const Size(390, 280);
    await bekle(t);
    await t.scrollUntilVisible(dugme, 160, scrollable: find.byType(Scrollable).hitTestable().first, maxScrolls: 60);
    await bekle(t, 2);
    expect(dugme.hitTestable(), findsOneWidget);
    expect(t.takeException(), isNull);
  });

  testWidgets('AI sekmesinde yazılan soru pencere kısalıp uzayınca silinmez; 390×280 pencerede yazma alanına ulaşılır', (t) async {
    final m = await ac(t, SahteSunucu()..paketli = true, genislik: 390, yukseklik: 844);
    m.sekmeGit(3);
    await bekle(t);
    final girdi = find.byKey(const ValueKey('ai-girdi'));
    await t.enterText(girdi, 'Limit nedir?');
    t.view.physicalSize = const Size(390, 280);
    await bekle(t);
    await t.scrollUntilVisible(girdi, 160, scrollable: find.byType(Scrollable).hitTestable().first, maxScrolls: 60);
    await bekle(t, 2);
    expect(girdi.hitTestable(), findsOneWidget);
    expect(find.text('Limit nedir?'), findsOneWidget);
    t.view.physicalSize = const Size(390, 844);
    await bekle(t);
    expect(girdi.hitTestable(), findsOneWidget);
    expect(find.text('Limit nedir?'), findsOneWidget);
    expect(t.takeException(), isNull);
  });

  testWidgets('iPhone\'un en büyük yazısında (3,1 kat) "Menü › sayfa" satırı kırpılmaz; normal yazıda satır 48 dp', (t) async {
    final m = await ac(t, SahteSunucu(), genislik: 402, yukseklik: 874);
    m.menuyeGit(MenuSayfasi.analiz);
    await bekle(t);
    final satir = find.byKey(const ValueKey('menu-geri')), yazi = find.descendant(of: satir, matching: find.text('Menü'));
    expect(t.getSize(satir).height, 48);
    t.platformDispatcher.textScaleFactorTestValue = 3.1;
    addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
    await bekle(t);
    final boy = TextPainter(text: TextSpan(text: 'Menü', style: DefaultTextStyle.of(t.element(yazi)).style.merge(t.widget<Text>(yazi).style)), textScaler: const TextScaler.linear(3.1), textDirection: TextDirection.ltr)..layout();
    expect(t.getSize(satir).height, greaterThanOrEqualTo(boy.height), reason: 'yazının kendi boyu satıra sığmalı');
    expect(t.takeException(), isNull);
  });

  // iPhone'da çentik (62) ve alt çizgi (34) payı toplam 96 dp'dir; yukarıdaki tarama 32 dp payla yapılıyordu.
  // Gerekçe: iPhone simülatöründe uçtan uca test bir kez "26 piksel taşma" verdi (iş 160911569743), ekranı bilinmiyordu.
  Future<void> iphoneTara(WidgetTester t, String yer, Map<String, String> kotu) async {
    void topla(String olcu) {
      for (Object? h; (h = t.takeException()) != null;) {
        kotu.putIfAbsent('$yer · $olcu', () => '$h'.split('\n').first);
      }
    }

    for (final boy in [for (var h = 874; h >= 0; h -= h > 420 ? 60 : 10) h, 0, 874]) {
      t.view.physicalSize = Size(402, boy.toDouble());
      await t.pump(const Duration(milliseconds: 16));
      topla('pencere $boy dp');
    }
    for (var k = 0; k <= 440; k += 20) {
      t.view.viewInsets = FakeViewPadding(bottom: k.toDouble());
      t.view.padding = FakeViewPadding(top: 62, bottom: k > 34 ? 0 : 34);
      await t.pump(const Duration(milliseconds: 16));
      topla('klavye $k dp');
    }
    t.view.resetViewInsets();
    t.view.padding = const FakeViewPadding(top: 62, bottom: 34);
    await t.pump(const Duration(milliseconds: 16));
    topla('klavye kapandı');
  }

  Future<UygulamaModeli> iphone(WidgetTester t) async {
    const pay = FakeViewPadding(top: 62, bottom: 34);
    t.view.padding = pay;
    t.view.viewPadding = pay;
    addTearDown(t.view.resetPadding);
    addTearDown(t.view.resetViewPadding);
    addTearDown(t.view.resetViewInsets);
    return ac(t, SahteSunucu()..paketli = true, genislik: 402, yukseklik: 874);
  }

  testWidgets('iPhone payları: sekmeler ve menü sayfaları kısalan pencerede ve klavye açılırken taşmaz', (t) async {
    final m = await iphone(t), kotu = <String, String>{};
    for (var i = 0; i < 5; i++) {
      m.sekmeGit(i);
      await bekle(t);
      await iphoneTara(t, 'sekme $i', kotu);
    }
    for (final x in MenuSayfasi.values) {
      m.menuyeGit(x);
      await bekle(t);
      await iphoneTara(t, 'menü ${x.name}', kotu);
    }
    m.menuyeGit(MenuSayfasi.plan);
    await bekle(t);
    await t.tap(find.byKey(const ValueKey('plan-ekle')).hitTestable());
    await bekle(t);
    await iphoneTara(t, 'görev formu', kotu);
    Navigator.of(t.element(find.byKey(const ValueKey('gorev-metin')))).pop();
    await bekle(t);
    m.menuyeGit(MenuSayfasi.kart);
    await bekle(t);
    await t.ensureVisible(find.byKey(const ValueKey('deste-calis-matf')));
    await t.tap(find.byKey(const ValueKey('deste-calis-matf')));
    await bekle(t);
    await iphoneTara(t, 'kart çalışma', kotu);
    expect(kotu.entries.map((e) => '${e.key}: ${e.value}').join('\n'), isEmpty, reason: 'taşan ekran ve ölçü');
  });

  testWidgets('iPhone payları: soru, cevap ve deneme kısalan pencerede ve klavye açılırken taşmaz', (t) async {
    final m = await iphone(t), kotu = <String, String>{};
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, adet: 1)));
    await bekle(t);
    await iphoneTara(t, 'soru, seçimsiz', kotu);
    await t.tap(find.text('b'));
    await bekle(t, 2);
    await iphoneTara(t, 'soru, seçili', kotu);
    await t.tap(find.text('Cevapla'));
    await bekle(t);
    await iphoneTara(t, 'soru, cevaplı', kotu);
    for (var i = 0; i < 40 && find.text('Bitir').evaluate().isEmpty; i++) {
      // sahte sunucu istenenden çok soru verebilir: hepsi cevaplanır
      for (final x in ['Sonraki soru', 'b', 'Cevapla']) {
        if (find.text(x).hitTestable().evaluate().isNotEmpty) await t.tap(find.text(x).hitTestable().first);
        await bekle(t, 3);
      }
    }
    await t.tap(find.text('Bitir'));
    await bekle(t);
    await iphoneTara(t, 'sonuç', kotu);
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => DenemeEkrani(model: m, plan: const DenemePlani(adet: 2, sureDk: 20))));
    await bekle(t);
    await iphoneTara(t, 'deneme', kotu);
    await t.pumpWidget(const SizedBox());
    expect(kotu.entries.map((e) => '${e.key}: ${e.value}').join('\n'), isEmpty, reason: 'taşan ekran ve ölçü');
  });
}
