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

const List<String> kCamDegerleri = ['opak', 'dengeli', 'berrak'];

/// [cam]: 'opak' | 'dengeli' | 'berrak'. Koyu gezinme yüzeyinde en kötü arka plan (beyaz) üzerinde bile pasif etiket ≥ 4.5:1
/// kalacak değerler (bkz. docs/tasarim-sistemi.md): Berrak %84 örtü, Dengeli %96.
CamYuzeyi camYuzeyiHesapla(BuildContext context, String cam, {bool yan = false}) {
  final zorunlu = MediaQuery.highContrastOf(context) || MediaQuery.disableAnimationsOf(context);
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
