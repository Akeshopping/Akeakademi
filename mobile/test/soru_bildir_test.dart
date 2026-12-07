// "Soruyu bildir" · SAHTE sunucuyla (mobile/test/sahte_sunucu.dart): gerçek Preview/telefon/hesap testi DEĞİLDİR.
// Gerçek sunucu kuralları (görülmemiş soru 404, günlük sınır, otomatik silme YOK, aynı öğrenciye tekrar gösterilmez): tests/soru-rapor.test.mjs
import 'dart:convert';

import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_sunucu.dart';

Future<SahteSunucu> _soruAc(WidgetTester t, SahteSunucu s, {double genislik = 390, double olcek = 1.0}) async {
  t.view.physicalSize = Size(genislik, 3000);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
  await m.baslat();
  await t.pumpWidget(MaterialApp(
    theme: akeTema(koyu: false),
    builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(textScaler: TextScaler.linear(olcek)), child: w!),
    home: SoruEkrani(model: m, ders: 'mat', konu: 'Sayılar'),
  ));
  await t.pumpAndSettle();
  await t.tap(find.text('c')); // q1'in doğru şıkkı
  await t.pump();
  await t.tap(find.text('Cevapla'));
  await t.pumpAndSettle();
  return s;
}

void main() {
  testWidgets('bildir düğmesi yalnız cevaptan sonra görünür; neden + not sunucuya doğru gider; başarı mesajı çıkar', (t) async {
    final s = SahteSunucu();
    final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
    expect(api, isNotNull);
    await _soruAc(t, s);
    expect(find.byKey(const ValueKey('bildir-ac')), findsOneWidget);
    await t.ensureVisible(find.byKey(const ValueKey('bildir-ac')));
    await t.tap(find.byKey(const ValueKey('bildir-ac')));
    await t.pumpAndSettle();
    for (final k in ['cevap', 'soru', 'cozum', 'diger']) {
      expect(find.byKey(ValueKey('bildir-neden-$k')), findsOneWidget);
    }
    await t.tap(find.byKey(const ValueKey('bildir-neden-soru')));
    await t.enterText(find.byKey(const ValueKey('bildir-not')), 'Seçenek D hatalı');
    await t.pump();
    await t.tap(find.byKey(const ValueKey('bildir-gonder')));
    await t.pumpAndSettle();
    expect(s.raporlar, hasLength(1));
    expect(jsonDecode(s.raporlar.single), {'soru': 'q1', 'neden': 'soru', 'not': 'Seçenek D hatalı'});
    expect(find.byKey(const ValueKey('bildir-durum')), findsOneWidget);
    expect(find.textContaining('kararı biz vereceğiz'), findsOneWidget);
    expect(find.byKey(const ValueKey('bildir-ac')), findsNothing);
  });

  testWidgets('sunucu reddederse (404) hata mesajı görünür, kâğıt açık kalır ve tekrar denenebilir', (t) async {
    final s = SahteSunucu()..raporGorulmemis = 1;
    await _soruAc(t, s);
    await t.ensureVisible(find.byKey(const ValueKey('bildir-ac')));
    await t.tap(find.byKey(const ValueKey('bildir-ac')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const ValueKey('bildir-gonder')));
    await t.pumpAndSettle();
    expect(find.byKey(const ValueKey('bildir-hata')), findsOneWidget);
    expect(find.byKey(const ValueKey('bildir-durum')), findsNothing);
    await t.tap(find.byKey(const ValueKey('bildir-gonder')));
    await t.pumpAndSettle();
    expect(s.raporlar, hasLength(2));
    expect(find.byKey(const ValueKey('bildir-durum')), findsOneWidget);
  });

  testWidgets('320 dp ve 2x yazıda bildir kâğıdı taşmaz', (t) async {
    final s = SahteSunucu();
    await _soruAc(t, s, genislik: 320, olcek: 2.0);
    await t.ensureVisible(find.byKey(const ValueKey('bildir-ac')));
    await t.tap(find.byKey(const ValueKey('bildir-ac')));
    await t.pumpAndSettle();
    expect(t.takeException(), isNull);
    expect(find.bySemanticsLabel('Soruyu bildir'), findsWidgets);
  });
}
