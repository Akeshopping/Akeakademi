import 'package:flutter/material.dart';

import 'avlu_renk.dart';
import 'tema.dart';

/// Dört palet (Eşik 2.2 · Avlu) ve isteğe bağlı özel vurgu rengi. Değerler `avlu_renk.dart`'tan okunur; web ile aynı kaynaktan üretilir.
/// Kodlar eski sürümle aynıdır: öğrencinin kayıtlı seçimi olduğu gibi çalışır, yalnız görünen ad ve tonlar yenidir.
/// Doğru / yanlış / uyarı renkleri HER paletle aynıdır; durum renkleri kişisel renkle karışmaz.
@immutable
class AkePalet {
  final String kod, aciklama;
  const AkePalet(this.kod, this.aciklama);
  String get ad => avluPaletleri[kod]!.$1;
  AvluRenk get acik => avluPaletleri[kod]!.$2;
  AvluRenk get koyu => avluPaletleri[kod]!.$3;
}

const List<AkePalet> akePaletleri = [
  AkePalet('mercan', 'Baskı mürekkebi kırmızısı (varsayılan)'),
  AkePalet('lavanta', 'İznik çinisi mavisi'),
  AkePalet('zumrut', 'Sedir ağacı yeşili'),
  AkePalet('bakir', 'Safran sarısı'),
];

/// Kendi rengini seçenler için öneriler (web: RENK_ONAY ile aynı liste).
const List<(String, Color)> akeOzelOneriler = [
  ('Deniz mavisi', Color(0xFF1D6FA5)),
  ('Gül', Color(0xFFA23B72)),
  ('Arduvaz', Color(0xFF4A5560)),
  ('Ceviz', Color(0xFF6B4E3D)),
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

/// Seçilen palet (ve varsa özel vurgu) için tam renk jetonu. Yumuşak zeminler web'deki `color-mix` oranlarıyla hesaplanır.
AkeTok akeJetonu({required bool koyu, String palet = 'mercan', Color? ozel}) {
  final p = akePaletiBul(palet), r = koyu ? p.koyu : p.acik;
  const beyaz = Color(0xFFFFFFFF);
  Color yumusak(Color c, double a) => Color.lerp(r.zemin, c, a)!;

  var vurgu = r.vurgu, vurguUst = koyu ? r.zemin : beyaz, dolgu = r.dolgu, dolguUst = r.dolguUst, ilerleme = r.ilerleme, ilerlemeKenar = r.ilerlemeKenar, secili = r.secili, koyudaVurgu = p.koyu.vurgu;
  if (ozel != null) {
    final zeminler = [r.zemin, r.kart, r.girinti];
    vurgu = akeGuvenliRenk(ozel, zeminler, 4.5, ac: koyu);
    ilerleme = koyu ? vurgu : akeGuvenliRenk(ozel, zeminler, 3, ac: false);
    vurguUst = akeKontrast(vurgu, beyaz) >= akeKontrast(vurgu, p.koyu.zemin) ? beyaz : p.koyu.zemin;
    dolgu = vurgu;
    ilerlemeKenar = ilerleme;
    secili = yumusak(vurgu, koyu ? 0.17 : 0.12);
    dolguUst = vurguUst;
    koyudaVurgu = akeGuvenliRenk(ozel, [p.koyu.zemin, p.koyu.kart, p.koyu.yukselen], 4.5, ac: true);
  }
  return AkeTok(
    koyu: koyu,
    kagit: r.zemin,
    kart: r.kart,
    girinti: r.girinti,
    yukselen: r.yukselen,
    murekkep: r.murekkep,
    murekkep2: r.murekkep2,
    murekkep3: r.murekkep3,
    cizgi: r.cizgi,
    cizgi2: r.cizgi2,
    cizgiGuclu: r.cizgiGuclu,
    mercan: vurgu,
    mercanUstu: vurguUst,
    mercanYumusak: yumusak(vurgu, koyu ? 0.15 : 0.10),
    mercanDeko: ilerleme,
    dolgu: dolgu,
    dolguUst: dolguUst,
    secili: secili,
    ilerlemeKenar: ilerlemeKenar,
    koyudaVurgu: koyudaVurgu,
    dogru: r.dogru,
    dogruZemin: yumusak(r.dogru, koyu ? 0.16 : 0.11),
    yanlis: r.yanlis,
    yanlisZemin: yumusak(r.yanlis, koyu ? 0.16 : 0.11),
    uyari: r.uyari,
    uyariZemin: yumusak(r.uyari, koyu ? 0.16 : 0.11),
    dersTr: r.dersTr,
    dersMat: r.dersMat,
    dersFen: r.dersFen,
    dersSos: r.dersSos,
    dersDil: r.dersDil,
    ustCubuk: r.zemin,
  );
}
