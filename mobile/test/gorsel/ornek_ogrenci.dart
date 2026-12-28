// Web önizlemesiyle AYNI örnek öğrenci ve sorular (kaynak: tasarim-2.2/onizleme/ornek.js → ornek-json.mjs). Bütün veri uydurmadır.
import 'dart:convert';
import 'dart:io';

import '../sahte_sunucu.dart';

/// Dosyadaki tarihler sabit bir güne göredir; ekranlar "bugün"ü cihaz saatinden okuduğu için bütün tarihler bugüne kaydırılır.
SahteSunucu ornekSunucu() {
  var metin = File('test/gorsel/ornek_ogrenci.json').readAsStringSync();
  final an = DateTime.parse((jsonDecode(metin) as Map)['gun'] as String), simdi = DateTime.now(), bugun = DateTime(simdi.year, simdi.month, simdi.day);
  final fark = DateTime.utc(bugun.year, bugun.month, bugun.day).difference(DateTime.utc(an.year, an.month, an.day)).inDays;
  metin = metin.replaceAllMapped(RegExp(r'"(20\d\d)-(\d\d)-(\d\d)"'), (m) => '"${DateTime.utc(int.parse(m[1]!), int.parse(m[2]!), int.parse(m[3]!) + fark).toIso8601String().substring(0, 10)}"');
  metin = metin.replaceAllMapped(RegExp(r'\b1[78]\d{11}\b'), (m) => '${int.parse(m[0]!) + fark * 86400000}');
  final d = jsonDecode(metin) as Map<String, dynamic>;
  final s = SahteSunucu()..veriAlanlari = Map<String, dynamic>.from(d['alanlar'] as Map);
  // Haftanın günü de kayar: "bugünün" görevleri bugünde kalsın.
  final tasks = ((s.veriAlanlari!['plan'] as Map)['plan'] as Map)['tasks'] as List;
  for (final t in tasks.cast<Map<String, dynamic>>()) {
    t['day'] = ((t['day'] as int) + fark) % 7;
  }
  s.sorular.clear();
  final konular = <String, Map<String, int>>{};
  for (final q in (d['sorular'] as List).cast<Map<String, dynamic>>()) {
    s.dogruSecenek[q['id'] as String] = q['a'] as int;
    s.aciklamalar[q['id'] as String] = q['x'] as String;
    s.sorular.add({...q}..remove('a')..remove('x'));
    final k = konular.putIfAbsent(q['s'] as String, () => {});
    k[q['t'] as String] = (k[q['t'] as String] ?? 0) + 1;
  }
  s.ozetOzel = {
    'toplam': s.sorular.length,
    'dersler': {
      for (final e in konular.entries) e.key: {'toplam': e.value.values.fold(0, (a, b) => a + b), 'konular': {for (final k in e.value.entries) k.key: {'toplam': k.value, 'zorluk': {'2': k.value}}}},
    },
  };
  return s..paketli = true;
}
