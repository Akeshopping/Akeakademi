// Profildeki sınav tarihi değişince ÜST ÇUBUKTAKİ geri sayım güncellenir mi? · SAHTE sunucuyla (gerçek telefon testi DEĞİL).
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_sunucu.dart';

final _etiket = RegExp(r'sınavına (\d+) gün kaldı');

int? _ustGun(WidgetTester t) {
  final f = find.bySemanticsLabel(_etiket);
  if (f.evaluate().isEmpty) return null;
  return int.parse(_etiket.firstMatch(t.getSemantics(f).label)!.group(1)!);
}

Future<UygulamaModeli> _ac(WidgetTester t, SahteSunucu s) async {
  t.view.physicalSize = const Size(900, 2600);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  await t.pumpAndSettle();
  return m;
}

void main() {
  testWidgets('profilde sınav tarihi değişip kaydedilince üstteki geri sayım yeni tarihe göre değişir (+6 gün)', (t) async {
    final sem = t.ensureSemantics();
    final s = SahteSunucu()
      ..veriAlanlari = {
        'profile': {'_u': 1, 'profile': {'name': 'Ali', 'alan': 'SAY', 'gunluk': 40, 'examDate': '2027-06-19'}},
      };
    final m = await _ac(t, s);
    final once = _ustGun(t);
    expect(once, isNotNull, reason: 'üst çubukta geri sayım görünmeli');

    m.menuyeGit(MenuSayfasi.ayarlar);
    await t.pumpAndSettle();
    await t.tap(find.byKey(const ValueKey('profil-tarih')));
    await t.pumpAndSettle();
    await t.tap(find.text('25')); // aynı ay, +6 gün
    await t.tap(find.descendant(of: find.byType(Dialog), matching: find.byType(TextButton)).last);
    await t.pumpAndSettle();
    await t.tap(find.byKey(const ValueKey('profil-kaydet')));
    await t.pumpAndSettle();
    expect((s.veriYazmalari.last['profile'] as Map)['examDate'], '2027-06-25', reason: 'tarih sunucuya yazıldı');

    expect(_ustGun(t), once! + 6, reason: 'üst geri sayım kaydedilen yeni sınav tarihini yansıtmalı (yeniden başlatma gerekmemeli)');
    sem.dispose();
  });

  testWidgets('üst geri sayımın okunuş metni sabit "2027" demez: sınav tarihinin yılını söyler', (t) async {
    final sem = t.ensureSemantics();
    final s = SahteSunucu()
      ..veriAlanlari = {
        'profile': {'_u': 1, 'profile': {'name': 'Ali', 'alan': 'SAY', 'gunluk': 40, 'examDate': '2028-06-17'}},
      };
    await _ac(t, s);
    expect(find.bySemanticsLabel(RegExp(r'YKS 2028 sınavına \d+ gün kaldı')), findsOneWidget);
    expect(find.descendant(of: find.byKey(const ValueKey('yks-sayaci')), matching: find.textContaining('kalan gün')), findsOneWidget, reason: 'sayaç yalnız sayı değil, görünür "kalan gün" etiketi taşır');
    sem.dispose();
  });
}
