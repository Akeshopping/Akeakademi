import 'dart:ui' show DisplayFeatureType;

import 'package:flutter/widgets.dart';

/// AKE Rotası ortak tasarım değişkenleri. Adlar webdeki `--ake-*` değişkenleriyle aynıdır
/// (bkz. docs/tasarim-sistemi.md). Düzen genişliğe göre karar verir, cihaz adına göre değil.
class AkeTasarim {
  AkeTasarim._();
  // Dokunma hedefi
  static const double hedef = 44; // --ake-hedef
  static const double hedefAna = 48; // --ake-hedef-ana
  // Hareket süreleri (--ake-dur-*)
  static const Duration durHizli = Duration(milliseconds: 120);
  static const Duration durNormal = Duration(milliseconds: 200);
  static const Duration durYavas = Duration(milliseconds: 320);
  // Odak halkası (--ake-odak-kalinlik)
  static const double odakKalinlik = 3;
  // Düzen eşikleri (mantıksal px): kullanılabilir genişliğe göre
  static const double dar = 600; // telefon / dar katlanır pencere
  static const double genis = 840; // tablet / açık katlanır
}

/// Şeffaflık (Opak / Dengeli / Berrak) ayarının bir yüzeye uygulanan hâli. Web'deki `data-cam` ile aynı üç değer.
/// Opak'a ZORLA düşme: yüksek karşıtlık ya da hareket azaltma (düşük güç/hareket tercihi) açıkken; Flutter'da ayrı bir
/// "şeffaflığı azalt" API'si olmadığı için bu iki işaret kullanılır.
class CamYuzeyi {
  final double alfa; // yüzey rengi opaklığı (1 = tam opak)
  final double bulaniklik; // arka planı bulandırma (0 = yok)
  final bool zorunluOpak; // sistem tercihi yüzünden opak mı
  const CamYuzeyi(this.alfa, this.bulaniklik, {this.zorunluOpak = false});
  bool get cam => bulaniklik > 0;
}

/// Ayarlar → Hareket: 'normal' | 'azalt' | 'kapali'. Kök [MaterialApp] sarar; sarılmamış yerde yalnız cihaz ayarı geçerlidir.
/// azalt: kayan, dönen ve süren hareket yok; kısa opaklık geçişleri kalır. kapali: hiçbir geçiş yok.
class HareketAlani extends InheritedWidget {
  final String hareket;
  final bool sistemAz; // cihazın "hareketi azalt" ayarı
  const HareketAlani({super.key, required this.hareket, required this.sistemAz, required super.child});
  static HareketAlani? maybeOf(BuildContext context) => context.dependOnInheritedWidgetOfExactType<HareketAlani>();
  @override
  bool updateShouldNotify(HareketAlani eski) => eski.hareket != hareket || eski.sistemAz != sistemAz;
}

/// Kayan/dönen/süren hareket gösterilmesin mi (cihaz ayarı ya da uygulamadaki seçim)?
bool hareketAz(BuildContext context) => MediaQuery.disableAnimationsOf(context) || (HareketAlani.maybeOf(context)?.hareket ?? 'normal') != 'normal';

/// Geçiş süresi. Boyut/konum geçişleri Azaltılmış ve Kapalı'da sıfırdır; [solma] (yalnız opaklık) Azaltılmış'ta kalır.
Duration gecisSuresi(BuildContext context, Duration d, {bool solma = false}) => (solma ? MediaQuery.disableAnimationsOf(context) : hareketAz(context)) ? Duration.zero : d;

/// Ayarlar → Yazı boyutu: site ile aynı oranlar (Normal, Büyük %112, Çok büyük %125).
const Map<String, double> kYaziCarpani = {'n': 1, 'l': 1.12, 'xl': 1.25};

/// Uygulama içi seçim cihazın yazı ayarıyla çarpılır; sonuç en çok 2 kattır. Cihaz ayarı zaten 2 katın üstündeyse seçim onu küçültmez.
TextScaler yaziOlcegi(TextScaler cihaz, String yazi) {
  final c = kYaziCarpani[yazi] ?? 1;
  return c == 1 ? cihaz : _YaziOlcegi(cihaz, c);
}

class _YaziOlcegi extends TextScaler {
  final TextScaler cihaz;
  final double carpan;
  const _YaziOlcegi(this.cihaz, this.carpan);
  @override
  double scale(double fontSize) {
    final d = cihaz.scale(fontSize), ust = fontSize * 2;
    if (d >= ust) return d;
    final y = d * carpan;
    return y > ust ? ust : y;
  }

  @override
  // ignore: deprecated_member_use
  double get textScaleFactor => scale(14) / 14;
  @override
  bool operator ==(Object o) => o is _YaziOlcegi && o.cihaz == cihaz && o.carpan == carpan;
  @override
  int get hashCode => Object.hash(cihaz, carpan);
}

const List<String> kCamDegerleri = ['opak', 'dengeli', 'berrak'];

/// [cam]: 'opak' | 'dengeli' | 'berrak'. Gezinme yüzeyinde en kötü arka plan (açık temada mürekkep, koyu temada beyaz) üzerinde bile pasif
/// etiket ≥ 4.5:1 kalacak değerler (test/avlu_test.dart ölçer): Berrak %84 örtü + bulanıklık, Dengeli %96.
CamYuzeyi camYuzeyiHesapla(BuildContext context, String cam, {bool yan = false}) {
  // Yalnız CİHAZIN hareket azaltma ayarı opak yapar; uygulamadaki Hareket seçimi şeffaflık tercihini değiştirmez (site ile aynı).
  final zorunlu = MediaQuery.highContrastOf(context) || (HareketAlani.maybeOf(context)?.sistemAz ?? MediaQuery.disableAnimationsOf(context));
  if (cam == 'opak') return const CamYuzeyi(1.0, 0);
  if (zorunlu) return const CamYuzeyi(1.0, 0, zorunluOpak: true);
  if (cam == 'berrak') return const CamYuzeyi(0.84, 22);
  // Dengeli: yan gezinme önceki varsayılanı korur (%92 + hafif bulanıklık); alt çubuğun arkasında içerik kaymadığı için düz kalır.
  return yan ? const CamYuzeyi(0.92, 14) : const CamYuzeyi(0.96, 0);
}

/// Dikey kat izi / menteşe: pencere içindeki sol-sağ sınırı (pencere koordinatlarında). Yoksa null.
/// Cihaz adına değil, platformun bildirdiği görüntü özelliğine bakılır; bölünmüş pencerede özellik yoksa null döner.
({double sol, double sag})? dikeyKatlama(BuildContext context) {
  final boy = MediaQuery.sizeOf(context);
  for (final f in MediaQuery.displayFeaturesOf(context)) {
    final k = f.bounds;
    final dikey = k.height >= boy.height * 0.9 && k.width < boy.width * 0.2;
    final katlama = f.type == DisplayFeatureType.fold || f.type == DisplayFeatureType.hinge;
    if (dikey && katlama && k.left > 0 && k.right < boy.width) return (sol: k.left, sag: k.right);
  }
  return null;
}

/// Yatay kat izi / menteşe (masaüstü/"tabletop" konumu): pencere içindeki üst-alt sınırı (pencere koordinatlarında). Yoksa null.
/// Menteşenin kapattığı bant içerik taşımamalı; [dikeyKatlama] ile aynı ilke: cihaz adına değil, bildirilen görüntü özelliğine bakılır.
({double ust, double alt})? yatayKatlama(BuildContext context) {
  final boy = MediaQuery.sizeOf(context);
  for (final f in MediaQuery.displayFeaturesOf(context)) {
    final k = f.bounds;
    final yatay = k.width >= boy.width * 0.9 && k.height < boy.height * 0.2;
    final katlama = f.type == DisplayFeatureType.fold || f.type == DisplayFeatureType.hinge;
    if (yatay && katlama && k.top > 0 && k.bottom < boy.height) return (ust: k.top, alt: k.bottom);
  }
  return null;
}

/// Şeffaflık ayarını (opak | dengeli | berrak) ağaçta aşağı taşır; kök [MaterialApp] ve doğrudan açılan ekranlar sarar.
/// Sarılmamış bir yerde 'dengeli' (varsayılan) sayılır, yani eski görünüm değişmez.
class CamAlani extends InheritedWidget {
  final String cam;
  const CamAlani({super.key, required this.cam, required super.child});
  static String of(BuildContext context) => context.dependOnInheritedWidgetOfExactType<CamAlani>()?.cam ?? 'dengeli';
  @override
  bool updateShouldNotify(CamAlani eski) => eski.cam != cam;
}

/// Berrak modda alttaki çubuk (gezinme ya da "Cevapla" çubuğu) içeriğin ÜSTÜNE biner; içerik çubuğun arkasında kayar.
/// Çubuğun ölçülen yüksekliğini aşağıya taşır: [AltSayfa] sayfayı çubuğun üstünde tutar, [AltinaTasan] seçen kaydırmalı sayfa
/// kendini çubuğun arkasına uzatır ve liste payına [ekle] ile aynı yüksekliği ekler (son öğe çubuğun altında kalmaz).
class AltKatman extends InheritedWidget {
  final double yukseklik;
  const AltKatman({super.key, required this.yukseklik, required super.child});
  static double of(BuildContext context) => context.dependOnInheritedWidgetOfExactType<AltKatman>()?.yukseklik ?? 0;
  static EdgeInsets ekle(BuildContext context, EdgeInsets p) {
    final h = of(context);
    return h == 0 ? p : p.copyWith(bottom: p.bottom + h);
  }

  @override
  bool updateShouldNotify(AltKatman eski) => eski.yukseklik != yukseklik;
}

/// Sayfayı alt çubuğun üstünde tutar (çubuk yokken ya da çubuk yer kaplıyorsa hiçbir şey yapmaz).
class AltSayfa extends StatelessWidget {
  final Widget child;
  const AltSayfa({super.key, required this.child});
  @override
  Widget build(BuildContext context) {
    // Yapı her zaman aynı kalır (h = 0 iken de Padding): Şeffaflık değişince alttaki sayfaların durumu (kaydırma) sıfırlanmaz.
    return Padding(padding: EdgeInsets.only(bottom: AltKatman.of(context)), child: child);
  }
}

/// Kaydırmalı sayfa kendini alt çubuğun arkasına uzatır ([AltSayfa]'nın bıraktığı boşluğu geri alır).
class AltinaTasan extends StatelessWidget {
  final Widget child;
  const AltinaTasan({super.key, required this.child});
  @override
  Widget build(BuildContext context) {
    final h = AltKatman.of(context);
    return LayoutBuilder(
      builder: (context, k) {
        // Sınırsız yükseklikte (kaydırma içinde) uzatılacak bir alan yoktur.
        if (!k.hasBoundedHeight) return child;
        return OverflowBox(alignment: Alignment.topCenter, minHeight: k.maxHeight + h, maxHeight: k.maxHeight + h, child: child);
      },
    );
  }
}

/// İçerik + üstüne binen alt çubuk. Çubuğun yüksekliği yerleşimden sonra ölçülür ve [AltKatman] ile aşağı verilir.
class AltKatmanKabi extends StatefulWidget {
  final Widget icerik;
  final Widget cubuk;
  const AltKatmanKabi({super.key, required this.icerik, required this.cubuk});
  @override
  State<AltKatmanKabi> createState() => _AltKatmanKabiState();
}

class _AltKatmanKabiState extends State<AltKatmanKabi> {
  final GlobalKey _anahtar = GlobalKey();
  double _h = 0;

  void _olc() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final kutu = _anahtar.currentContext?.findRenderObject();
      if (kutu is RenderBox && kutu.hasSize && (kutu.size.height - _h).abs() > 0.5) setState(() => _h = kutu.size.height);
    });
  }

  @override
  Widget build(BuildContext context) {
    _olc();
    return Stack(children: [
      Positioned.fill(child: AltKatman(yukseklik: _h, child: widget.icerik)),
      Positioned(left: 0, right: 0, bottom: 0, child: KeyedSubtree(key: _anahtar, child: widget.cubuk)),
    ]);
  }
}

/// Yatay tutulan telefon: yükseklik az, genişlik çok. Soru ekranları burada iki sütundur: solda soru ve düğme, sağda bütün yükseklikte şıklar
/// (site de yatayda iki sütundur). Büyük yazıda sütunlar dar kalacağı için tek sütun sürer.
bool yatayTelefon(BuildContext context) {
  final mq = MediaQuery.of(context);
  return mq.size.height < 480 && mq.size.width >= 600 && mq.textScaler.scale(1) < 1.3 && dikeyKatlama(context) == null && yatayKatlama(context) == null;
}
