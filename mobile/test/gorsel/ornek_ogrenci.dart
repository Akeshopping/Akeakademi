// Web önizlemesiyle AYNI örnek öğrenci ve sorular (kaynak: tasarim-2.2/onizleme/ornek.js → ornek-json.mjs). Bütün veri uydurmadır.
import 'dart:convert';

import 'package:ake_akademi/veri/hesap_verisi.dart';
import 'package:ake_akademi/veri/katalog.dart';

import '../sahte_sunucu.dart';
import 'ornek_ogrenci_veri.dart';

/// Dosyadaki tarihler sabit bir güne göredir; ekranlar "bugün"ü cihaz saatinden okuduğu için bütün tarihler bugüne kaydırılır.
SahteSunucu ornekSunucu() {
  var metin = ornekOgrenciJson;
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

Map<String, dynamic> siraAkisi() => jsonDecode(siraAkisiJson) as Map<String, dynamic>;

/// Örnek öğrencinin gün içindeki bir anı ([adim]: sira-akisi.json). Soru havuzu web önizlemesindekiyle aynıdır: `sorusuz` konularda soru yoktur.
SahteSunucu siraSunucusu(Map<String, dynamic> adim) {
  final s = ornekSunucu(), simdi = DateTime.now();
  String gun(int f) => DateTime.utc(simdi.year, simdi.month, simdi.day + f).toIso8601String().substring(0, 10);
  for (final k in (siraAkisi()['sorusuz'] as List).cast<String>()) {
    final p = k.split('|');
    (((s.ozetOzel!['dersler'] as Map)[p[0]] as Map)['konular'] as Map).remove(p[1]);
  }
  final bugun = ((s.veriAlanlari!['stats'] as Map)['daily'] as Map)[gun(0)] as Map;
  bugun['q'] = adim['q'];
  bugun['tp'] = <String, dynamic>{for (final k in (adim['biten'] as List).cast<String>()) k: 10};
  if (adim['tekrar'] == true) {
    for (final m in ((s.veriAlanlari!['mistakes'] as Map)['mistakes'] as Map).values.cast<Map>()) {
      if (m['learned'] != true && (m['dk'] as String).compareTo(gun(0)) <= 0) {
        m['ok'] = 1;
        m['dk'] = gun(3);
      }
    }
  }
  return s;
}

Map<String, dynamic> oneriAkisi() => jsonDecode(oneriAkisiJson) as Map<String, dynamic>;

/// Öneri listesindeki uydurma hesap, bugünün [adim] anında. Önerilen konular SİTEDEN okunmuş listeden gelir (`gunler`, ayın günü).
/// Çözülen konular konu sayaçlarına da işlenir: konu artık "yeni" ya da zayıf değildir, yine de günün listesinden düşmemelidir.
SahteSunucu oneriSunucusu(Map<String, dynamic> h, Map<String, dynamic> adim) {
  final simdi = DateTime.now(), konular = ((h['gunler'] as Map)['${simdi.day}'] as List).cast<String>(), biten = [for (final i in adim['biten'] as List) konular[i as int]];
  final havuz = (oneriAkisi()['havuz'] as Map).map((d, k) => MapEntry('$d', (k as List).cast<String>()));
  return SahteSunucu()
    ..paketli = h['paket'] == true
    ..ozetOzel = {
      'toplam': havuz.values.fold<int>(0, (a, l) => a + l.length),
      'dersler': {for (final e in havuz.entries) e.key: {'toplam': e.value.length, 'konular': {for (final k in e.value) k: {'toplam': 1, 'zorluk': {'2': 1}}}}},
    }
    ..veriAlanlari = {
      'profile': {'_u': 1, 'profile': {'name': 'Örnek', 'ok': true, 'alan': h['alan'], 'gunluk': h['gunluk']}},
      'stats': {
        '_u': 1,
        'daily': {HesapVerisi.gunAnahtari(simdi): {'q': adim['hedefTamam'] == true ? h['hedef'] : [(h['hedef'] as int) - 1, biten.length * 10].reduce((a, b) => a < b ? a : b), 'c': 0, 'tp': {for (final k in biten) k: 10}}},
        'topic': {
          if (h['hepsi'] != null) for (final e in havuz.entries) for (final k in e.value) '${e.key}|$k': h['hepsi'],
          ...(h['konular'] as Map).cast<String, dynamic>(),
          for (final k in biten) k: [9, 1, 0],
        },
      },
    };
}

/// Ana sayfada beklenen kart ve liste (sira_oku.dart [siraFarki] biçimi).
Map<String, dynamic> oneriBeklenen(Map<String, dynamic> h, Map<String, dynamic> adim) {
  final ad = [for (final k in ((h['gunler'] as Map)['${DateTime.now().day}'] as List).cast<String>()) (Katalog.dersAdi(k.split('|').first), k.substring(k.indexOf('|') + 1))];
  final sira = adim['sirada'], biten = adim['biten'] as List;
  return {
    'sirada': sira is int ? '${ad[sira].$1}, ${ad[sira].$2}' : sira,
    'haftalik': true, // hiç deneme yok: haftalık mini deneme satırı açık durur
    'satir': [for (final (i, (d, k)) in ad.indexed) ['$d: $k', biten.contains(i) ? 'Tamam' : i == sira ? 'Sırada' : 'Çöz'], ['Mini deneme', 'Başla']],
  };
}
