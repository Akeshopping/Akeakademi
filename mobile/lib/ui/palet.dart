import 'package:flutter/material.dart';

import 'tema.dart';

/// Sitedeki renk paletleri (index.html · PALET) ve özel vurgu rengi.
/// Palet yalnız marka/vurgu ve yüzey tonlarını değiştirir. Doğru / yanlış / uyarı renkleri
/// (AkeTok.dogru, yanlis, uyari) HER paletle aynıdır; bu sayede durum renkleri kişisel renkle karışmaz.
/// K amblemi ve markanın sabit mürekkep tonları da palete bağlı değildir.
@immutable
class AkePalet {
  final String kod, ad, aciklama;
  final Color acikVurgu, koyuVurgu, acikZemin, koyuZemin, koyuKart, sabitYuzey, cizgiRengi;
  const AkePalet(this.kod, this.ad, this.aciklama, {required this.acikVurgu, required this.koyuVurgu, required this.acikZemin, required this.koyuZemin, required this.koyuKart, required this.sabitYuzey, required this.cizgiRengi});
}

const List<AkePalet> akePaletleri = [
  AkePalet('mercan', 'Mercan', 'Sıcak ve odaklı (varsayılan)', acikVurgu: Color(0xFFB73F36), koyuVurgu: Color(0xFFF27D6D), acikZemin: Color(0xFFF8F5F0), koyuZemin: Color(0xFF1E1A21), koyuKart: Color(0xFF28232C), sabitYuzey: Color(0xFF28232C), cizgiRengi: Color(0xFFD94F43)),
  AkePalet('zumrut', 'Zümrüt', 'Sakin ve ferah', acikVurgu: Color(0xFF0F766E), koyuVurgu: Color(0xFF5CD6C0), acikZemin: Color(0xFFF6F3EA), koyuZemin: Color(0xFF111D1A), koyuKart: Color(0xFF1A2924), sabitYuzey: Color(0xFF1B2A26), cizgiRengi: Color(0xFF14907F)),
  AkePalet('lavanta', 'Lavanta', 'Yumuşak ve gece odaklı', acikVurgu: Color(0xFF5B49B8), koyuVurgu: Color(0xFFB9ABFF), acikZemin: Color(0xFFF6F4FB), koyuZemin: Color(0xFF15122A), koyuKart: Color(0xFF1F1B3A), sabitYuzey: Color(0xFF1F1B3A), cizgiRengi: Color(0xFF7B68D6)),
  AkePalet('bakir', 'Bakır', 'Sıcak ve ciddi', acikVurgu: Color(0xFF9C4B1F), koyuVurgu: Color(0xFFF0A573), acikZemin: Color(0xFFF7F4F0), koyuZemin: Color(0xFF1A1A1A), koyuKart: Color(0xFF242424), sabitYuzey: Color(0xFF242424), cizgiRengi: Color(0xFFC2642E)),
];

/// Sitedeki hazır özel renk önerileri (index.html · RENK_ONAY).
const List<(String, Color)> akeOzelOneriler = [
  ('Mercan', Color(0xFFB73F36)),
  ('Zümrüt', Color(0xFF0F766E)),
  ('Lavanta', Color(0xFF5B49B8)),
  ('Bakır', Color(0xFF9C4B1F)),
  ('Deniz mavisi', Color(0xFF1D6FA5)),
  ('Amber', Color(0xFF8A5A00)),
  ('Gül', Color(0xFFA23B72)),
  ('Orman', Color(0xFF3F6B3A)),
];

AkePalet akePaletiBul(String? kod) => akePaletleri.firstWhere((p) => p.kod == kod, orElse: () => akePaletleri.first);

/// '#RRGGBB' / 'RRGGBB' / '#RGB' → Color; geçersizse null.
Color? akeRenkCoz(String? girdi) {
  var h = (girdi ?? '').trim().replaceFirst('#', '');
  if (h.length == 3) h = h.split('').map((c) => '$c$c').join();
  if (!RegExp(r'^[0-9a-fA-F]{6}$').hasMatch(h)) return null;
  return Color(0xFF000000 | int.parse(h, radix: 16));
}

String akeRenkMetni(Color c) {
  final v = c.toARGB32() & 0xFFFFFF;
  return '#${v.toRadixString(16).padLeft(6, '0').toUpperCase()}';
}

/// WCAG kontrast oranı.
double akeKontrast(Color a, Color b) {
  final x = a.computeLuminance(), y = b.computeLuminance();
  final ust = x > y ? x : y, alt = x > y ? y : x;
  return (ust + 0.05) / (alt + 0.05);
}

/// Rengi, verilen TÜM zeminlere karşı en az [min] kontrasta gelene dek koyulaştırır (açmaz) ya da açar. Sitedeki rkGuvenli ile aynı mantık.
Color akeGuvenliRenk(Color c, List<Color> zeminler, double min, {required bool ac}) {
  final hedef = ac ? const Color(0xFFFFFFFF) : const Color(0xFF000000);
  var r = c;
  for (var i = 1; i <= 40 && zeminler.any((z) => akeKontrast(r, z) < min); i++) {
    r = Color.lerp(c, hedef, i / 40)!;
  }
  return r;
}

/// Seçilen palet (ve varsa özel vurgu) için tam renk jetonu. Durum renkleri tabandan aynen korunur.
AkeTok akeJetonu({required bool koyu, String palet = 'mercan', Color? ozel}) {
  final p = akePaletiBul(palet);
  final taban = koyu ? AkeTok.koyuTema : AkeTok.acik;
  const beyaz = Color(0xFFFFFFFF), siyah = Color(0xFF000000);

  final kagit = koyu ? p.koyuZemin : p.acikZemin;
  final kart = koyu ? p.koyuKart : beyaz;
  final girinti = koyu ? Color.lerp(p.koyuZemin, p.koyuKart, 0.5)! : Color.lerp(p.acikZemin, siyah, 0.04)!;
  final yukselen = koyu ? Color.lerp(p.koyuKart, beyaz, 0.06)! : beyaz;
  final cizgi = koyu ? Color.lerp(p.koyuKart, beyaz, 0.10)! : Color.lerp(p.acikZemin, siyah, 0.07)!;
  final ustCubuk = koyu ? p.koyuZemin : p.sabitYuzey;

  Color mercan, mercanUstu, mercanDeko, mercanAcik, mercanYumusak;
  if (ozel == null) {
    mercan = koyu ? p.koyuVurgu : p.acikVurgu;
    mercanUstu = koyu ? p.koyuZemin : beyaz;
    mercanDeko = koyu ? p.koyuVurgu : p.cizgiRengi;
    mercanAcik = p.koyuVurgu;
  } else {
    final zemin = koyu ? [kagit, kart] : [kagit, beyaz];
    mercan = akeGuvenliRenk(ozel, zemin, 4.5, ac: koyu);
    mercanDeko = koyu ? mercan : akeGuvenliRenk(ozel, zemin, 3, ac: false);
    final acik = Color.lerp(ozel, beyaz, koyu ? 0 : 0.45)!;
    mercanAcik = akeGuvenliRenk(acik, [koyu ? p.koyuZemin : p.sabitYuzey], 4.5, ac: true);
    mercanUstu = akeKontrast(mercan, beyaz) >= akeKontrast(mercan, const Color(0xFF161616)) ? beyaz : const Color(0xFF161616);
  }
  mercanYumusak = koyu ? mercan.withValues(alpha: 0.14) : Color.lerp(kagit, mercan, 0.12)!;

  return AkeTok(
    koyu: koyu,
    kagit: kagit,
    kart: kart,
    girinti: girinti,
    yukselen: yukselen,
    murekkep: taban.murekkep,
    murekkep2: taban.murekkep2,
    murekkep3: taban.murekkep3,
    cizgi: cizgi,
    cizgiGuclu: taban.cizgiGuclu,
    mercan: mercan,
    mercanUstu: mercanUstu,
    mercanYumusak: mercanYumusak,
    mercanDeko: mercanDeko,
    mercanAcik: mercanAcik,
    dogru: taban.dogru,
    dogruZemin: taban.dogruZemin,
    yanlis: taban.yanlis,
    yanlisZemin: taban.yanlisZemin,
    uyari: taban.uyari,
    uyariZemin: taban.uyariZemin,
    ustCubuk: ustCubuk,
    ustMetin: taban.ustMetin,
    ustMetin2: taban.ustMetin2,
  );
}
