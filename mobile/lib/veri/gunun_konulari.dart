import 'hesap_verisi.dart';
import 'katalog.dart';

/// Alanın dersleri (site `alanDersleri`): TYT dersleri + alanın AYT/YDT dersleri; sıra sabit, yineleme yok.
List<String> alanDersleri(String alan) {
  final kod = alan == 'DIL' ? 'YDT' : alan;
  final r = <String>[];
  for (final s in Katalog.sinavlar) {
    if (s.anahtar != 'TYT' && s.anahtar != kod) continue;
    for (final d in s.dersler) {
      if (!r.contains(d)) r.add(d);
    }
  }
  return r;
}

const _alfabe = 'abcçdefgğhıijklmnoöpqrsştuüvwxyz';
const _isaret = ' _-–—,;:!?.·\'’"“”()[]{}@*/\\&#%+<=>|~\$0123456789';
String _kucuk(String s) => s.replaceAll('I', 'ı').replaceAll('İ', 'i').toLowerCase();

/// Türkçe alfabe sırası (site `localeCompare(…, "tr")`): boşluk ve noktalama harflerden önce; â, î, û yalnız eşitlikte ayırır.
int turkceSira(String a, String b) {
  String yalin(String s) => _kucuk(s).replaceAll('â', 'a').replaceAll('î', 'i').replaceAll('û', 'u');
  int sira(String c) {
    final i = _alfabe.indexOf(c);
    if (i >= 0) return 1000 + i;
    final j = _isaret.indexOf(c);
    return j >= 0 ? j : 2000 + c.codeUnitAt(0);
  }

  final x = yalin(a), y = yalin(b);
  for (var i = 0; i < x.length && i < y.length; i++) {
    final f = sira(x[i]) - sira(y[i]);
    if (f != 0) return f;
  }
  if (x.length != y.length) return x.length - y.length;
  final sapka = _kucuk(a).compareTo(_kucuk(b));
  return sapka != 0 ? sapka : b.compareTo(a); // küçük harf önce
}

/// Günün iki konusu (site `gunlukProgram`): önce zayıf konular; iki konu dolmuyorsa alanın derslerinden, daha önce bakılmamış konular önerilir.
/// Öneri ayın gününe göre değişir; [havuz] (ders → konu → soru sayısı) boşsa yalnız zayıf konular döner.
/// Ortak liste: tasarim-2.2/onizleme/oneri-akisi.json (site: oneri-web.mjs, uygulama: test/oneri_test.dart).
List<(String, String)> gununKonulariSec(HesapVerisi v, DateTime gun, Map<String, Map<String, int>> havuz) {
  final w = [for (final k in zayifKonular(v.konular).take(2)) (k.ders, k.konu)];
  final ds = alanDersleri(v.alan), bakilan = {for (final k in v.konular) '${k.ders}|${k.konu}'};
  for (var i = 0; w.length < 2 && i < ds.length * 2; i++) {
    final s = ds[(gun.day + i * 5) % ds.length], hepsi = [...?havuz[s]?.keys]..sort(turkceSira);
    final yeni = [for (final t in hepsi) if (!bakilan.contains('$s|$t')) t], l = yeni.isEmpty ? hepsi : yeni;
    if (l.isEmpty) continue;
    final t = l[(gun.day + i) % l.length];
    if (!w.contains((s, t))) w.add((s, t));
  }
  return w;
}
