import 'modeller.dart';

/// Sesli okunacak metin. Site (`plainQ`, `sesMetin`, `soruMetni`) ile aynı sonucu verir: tests/ortak/ses.json.
String _duz(String s) => s
    .replaceAllMapped(RegExp(r'\^\{([^}]*)\}'), (m) => '^${m[1]}')
    .replaceAllMapped(RegExp(r'_\{([^}]*)\}'), (m) => '_${m[1]}')
    .replaceAllMapped(RegExp(r'√\{([^}]*)\}'), (m) => '√(${m[1]})');

String sesMetni(String t) => t
    .replaceAll(RegExp(r'```[\s\S]*?```'), ' ')
    .replaceAll(RegExp(r'[#*_`>|]'), ' ')
    .replaceAllMapped(RegExp(r'\[([^\]]*)\]\([^)]*\)'), (m) => m[1]!)
    .replaceAllMapped(RegExp(r'\^\{([^}]*)\}'), (m) => ' üssü ${m[1]} ')
    .replaceAllMapped(RegExp(r'\^(\d+)'), (m) => ' üssü ${m[1]} ')
    .replaceAllMapped(RegExp(r'√\{([^}]*)\}'), (m) => ' karekök ${m[1]} ')
    .replaceAll('√', ' karekök ')
    .replaceAll('π', ' pi ')
    .replaceAll('≤', ' küçük eşit ')
    .replaceAll('≥', ' büyük eşit ')
    .replaceAll('≠', ' eşit değil ')
    .replaceAll('\u2212', '-')
    .replaceAll(RegExp(r'\s+'), ' ')
    .trim();

/// Soru ve EKRANDAKİ sırayla şıklar. Çözüm ve doğru cevap hiçbir zaman okunmaz (denemede ipucu olmasın).
String soruSesi(Soru s) {
  final sik = [for (final (yer, i) in s.sira.indexed) if (i < s.secenekler.length) '${'ABCDE'[yer]}: ${_duz(s.secenekler[i])}.'].join(' ');
  return sesMetni('${s.paragraf == null || s.paragraf!.isEmpty ? '' : '${_duz(s.paragraf!)}. '}${_duz(s.metin)}. Seçenekler. $sik');
}

/// Telefonun ses motoru tek seferde sınırlı uzunluk kabul eder: metin cümle sonlarından bölünür (en çok [en] karakter).
List<String> sesParcalari(String m, [int en = 3500]) {
  final r = <String>[];
  var kalan = m.length > 6000 ? m.substring(0, 6000) : m; // site ile aynı üst sınır
  while (kalan.length > en) {
    var i = kalan.lastIndexOf(RegExp(r'[.!?]\s'), en - 1);
    if (i < en ~/ 2) i = kalan.lastIndexOf(' ', en - 1);
    if (i <= 0) i = en - 1;
    r.add(kalan.substring(0, i + 1).trim());
    kalan = kalan.substring(i + 1).trim();
  }
  if (kalan.isNotEmpty) r.add(kalan);
  return r;
}
