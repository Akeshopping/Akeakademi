import 'dart:math' as math;

import 'hesap_verisi.dart';
import 'net_gruplari.dart';

/// Gelişim hesapları. Kurallar sitedekiyle aynıdır (index.html `streakInfo`, `isiSinif`, `netTahmin`) ve iki taraf da tests/ortak/gelisim.json ile sınanır.
/// Hepsi hesaptan okunan veriden telefonda hesaplanır; hesaba hiçbir şey yazılmaz.

/// Çalışma serisi: soru çözülen günler. Her takvim haftasında (Pazartesi başlar) bir boş gün seriyi bozmaz.
class Seri {
  final int gun;
  final List<String> korunan; // seri koruması kullanılan günler (yeniden eskiye)
  final bool korumaHazir; // bu haftanın koruması duruyor mu
  const Seri(this.gun, this.korunan, this.korumaHazir);
}

String _hafta(DateTime d) => HesapVerisi.gunAnahtari(DateTime(d.year, d.month, d.day - (d.weekday - 1)));

Seri seriHesapla(Map<String, GunSayisi> gunluk, DateTime simdi) {
  bool var_(DateTime d) => (gunluk[HesapVerisi.gunAnahtari(d)]?.soru ?? 0) > 0;
  DateTime once(DateTime d) => DateTime(d.year, d.month, d.day - 1);
  final kullanilan = <String>{}, korunan = <String>[];
  var n = 0, d = DateTime(simdi.year, simdi.month, simdi.day);
  if (!var_(d)) d = once(d); // bugün henüz çözülmediyse seri dünden sürer
  for (var i = 0; i < 4000; i++) {
    if (var_(d)) {
      n++;
    } else if (!kullanilan.contains(_hafta(d)) && var_(once(d))) {
      kullanilan.add(_hafta(d));
      korunan.add(HesapVerisi.gunAnahtari(d));
    } else {
      break;
    }
    d = once(d);
  }
  return Seri(n, korunan, !kullanilan.contains(_hafta(simdi)));
}

enum GunHali { tam, korunan, bugun, gelecek, bos }

/// Bu haftanın yedi günü (Pazartesi'den): (gün adı sırası, çözülen soru, hal).
List<(int, int, GunHali)> seriHaftasi(Map<String, GunSayisi> gunluk, Seri s, DateTime simdi) {
  final bugun = DateTime(simdi.year, simdi.month, simdi.day);
  return [
    for (var i = 0; i < 7; i++)
      () {
        final d = DateTime(bugun.year, bugun.month, bugun.day - (bugun.weekday - 1) + i), k = HesapVerisi.gunAnahtari(d), n = math.max(0, gunluk[k]?.soru ?? 0);
        final hal = n > 0
            ? GunHali.tam
            : s.korunan.contains(k)
                ? GunHali.korunan
                : d == bugun
                    ? GunHali.bugun
                    : d.isAfter(bugun)
                        ? GunHali.gelecek
                        : GunHali.bos;
        return (i, n, hal);
      }()
  ];
}

/// Isı haritası rengi: 0 çözülmedi · 1 %40 altı · 2 %40–55 · 3 %55–70 · 4 %70–85 · 5 %85 ve üstü.
int isiBasamagi(int? yuzde) => yuzde == null
    ? 0
    : yuzde < 40
        ? 1
        : yuzde < 55
            ? 2
            : yuzde < 70
                ? 3
                : yuzde < 85
                    ? 4
                    : 5;
const List<String> kIsiAdlari = ['Çözülmedi', '%40 altı', '%40–55', '%55–70', '%70–85', '%85 ve üstü'];

/// Aynı türden denemelerin eğiliminden net tahmini. Kesin sonuç DEĞİLDİR; ekran bunu yazar.
class NetTahmini {
  final String tur;
  final int adet; // o türdeki deneme sayısı
  final int tam; // tam sınavın soru sayısı
  final double simdi, tahmin, hafta; // bugünkü seviye · sınav günü · haftalık değişim (net)
  final bool yeter; // eğilim ve sınav günü tahmini gösterilecek kadar veri var mı: en az 4 deneme ve 3 hafta
  const NetTahmini(this.tur, this.adet, this.tam, this.simdi, this.tahmin, this.hafta, this.yeter);
}

List<NetTahmini> netTahmini(List<DenemeKaydi> denemeler, String sinavTarihi, DateTime simdi) {
  const hafta = 7 * 86400000.0;
  final m = <String, List<(double, double)>>{};
  for (final e in denemeler) {
    final n = e.dogru + e.yanlis + e.bos;
    if (kSinavTurleri.containsKey(e.tur) && n >= 8) (m[e.tur] ??= []).add((e.tarihMs.toDouble(), e.net / n));
  }
  final p = sinavTarihi.split('-').map(int.parse).toList();
  final sinavMs = DateTime.utc(p[0], p[1], p[2], 7, 15).millisecondsSinceEpoch; // 10:15 +03:00
  double sinirla(double v) => v.clamp(0.0, 1.0).toDouble();
  return [
    for (final MapEntry(key: tur, value: l) in m.entries)
      if (l.length >= 2)
        () {
          final son = l.length > 8 ? l.sublist(l.length - 8) : l, n = son.length, tam = kSinavTurleri[tur]!.$2;
          final mx = son.fold(0.0, (a, e) => a + e.$1) / n, my = son.fold(0.0, (a, e) => a + e.$2) / n;
          var sxx = 0.0, sxy = 0.0;
          for (final (x, y) in son) {
            sxx += (x - mx) * (x - mx);
            sxy += (x - mx) * (y - my);
          }
          // Denemeler çok sık aralıkla çözüldüyse eğilim hesaplanmaz; haftada en çok ±%3 sayılır.
          final egim = (sxx > hafta * hafta / 50 ? sxy / sxx : 0.0).clamp(-0.03 / hafta, 0.03 / hafta).toDouble();
          final bugun = sinirla(my + egim * (son.last.$1 - mx));
          final gun = sinirla(bugun + egim * math.max(0, sinavMs - simdi.millisecondsSinceEpoch) * 0.6);
          return NetTahmini(tur, l.length, tam, bugun * tam, gun * tam, egim * hafta * tam, n >= 4 && son.last.$1 - son.first.$1 >= 3 * hafta);
        }()
  ];
}
