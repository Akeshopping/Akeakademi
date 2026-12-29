// Ana sayfadaki "Sıradaki adım" listesini ve kapı kartını okur; sira-akisi.json ile karşılaştırır (widget testi ve gerçek cihaz listesi ortak kullanır).
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

String siraKarti(WidgetTester t) => t.widget<Text>(find.byKey(const ValueKey('rota-odagi-sirada'), skipOffstage: false)).data!;

/// Fark yoksa null; varsa okunabilir açıklama.
String? siraFarki(WidgetTester t, Map<String, dynamic> a) {
  final beklenenKart = a['sirada'] == null ? (a['haftalik'] == true ? 'Haftalık mini deneme hazır' : 'Bugünkü adımlar bitti') : a['sirada'] == 'hedef' ? 'Sırada soru çözmek var' : 'Sırada ${a['sirada']}';
  final kart = siraKarti(t);
  final yazilar = [
    for (final e in find.descendant(of: find.byKey(const ValueKey('bugunun-programi'), skipOffstage: false), matching: find.byType(Text, skipOffstage: false), skipOffstage: false).evaluate())
      (e.widget as Text).data ?? '',
  ];
  const durumlar = {'Tamam', 'Sırada', 'Çöz', 'Başla', 'Aç'};
  final adlar = [for (final s in a['satir'] as List) (s as List)[0] as String];
  final satir = <List<String>>[];
  for (final y in yazilar) {
    if (y == 'Plan') break;
    if (adlar.contains(y) || y == 'Mini deneme' || y == 'Kart tekrarı') satir.add([y]);
    if (durumlar.contains(y) && satir.isNotEmpty && satir.last.length == 1) satir.last.add(y);
  }
  if (kart != beklenenKart) return 'kart "$kart", beklenen "$beklenenKart"';
  return jsonEncode(satir) == jsonEncode(a['satir']) ? null : 'liste ${jsonEncode(satir)}, beklenen ${jsonEncode(a['satir'])}';
}
