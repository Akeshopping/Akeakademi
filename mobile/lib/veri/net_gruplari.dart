import 'hesap_verisi.dart';

/// Net grafikleri sınav türü VE deneme uzunluğuna göre ayrılır (site `sinavGrubu` ile aynı kural): farklı türler ya da uzunluklar
/// aynı çizgide birleşmez. Tür → (ad, tam denemedeki soru sayısı).
const Map<String, (String, int)> kSinavTurleri = {
  'TYT': ('TYT', 120),
  'SAY': ('AYT Sayısal', 80),
  'EA': ('AYT Eşit Ağırlık', 80),
  'SOZ': ('AYT Sözel', 80),
  'YDT': ('YDT İngilizce', 80),
};

class NetGrubu {
  final String kod;
  final String ad;
  final int soru; // gruptaki en yeni denemenin soru sayısı
  final List<DenemeKaydi> denemeler; // eskiden yeniye
  const NetGrubu(this.kod, this.ad, this.soru, this.denemeler);
}

({String kod, String ad, int soru}) sinavGrubu(DenemeKaydi e) {
  final n = e.dogru + e.yanlis + e.bos;
  final tur = kSinavTurleri[e.tur];
  // Türü kayıtlı olmayan eski/mobil kayıt: başlık ve soru sayısı birlikte ayırır (türü bilinmeyenler birbirine karışmaz).
  if (tur == null) return (kod: '?|${e.baslik}|$n', ad: '${e.baslik}, $n soru', soru: n);
  final (ad, tam) = tur;
  final o = n / tam;
  if (o >= 0.88) return (kod: '${e.tur}|tam', ad: ad, soru: n);
  if ((o - 0.5).abs() <= 0.06) return (kod: '${e.tur}|yarim', ad: 'Yarım $ad', soru: n);
  if ((o - 0.25).abs() <= 0.04) return (kod: '${e.tur}|mini', ad: 'Mini $ad', soru: n);
  return (kod: '${e.tur}|n$n', ad: '$ad, $n soru', soru: n);
}

/// En son çözülen gruptan başlayarak; her grupta denemeler tarih sırasıyla.
List<NetGrubu> netGruplari(List<DenemeKaydi> denemeler) {
  final sirali = [...denemeler]..sort((a, b) => b.tarihMs.compareTo(a.tarihMs));
  final m = <String, NetGrubu>{};
  for (final e in sirali) {
    final g = sinavGrubu(e);
    (m[g.kod] ??= NetGrubu(g.kod, g.ad, g.soru, [])).denemeler.insert(0, e);
  }
  return m.values.toList();
}
