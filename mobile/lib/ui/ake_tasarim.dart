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
