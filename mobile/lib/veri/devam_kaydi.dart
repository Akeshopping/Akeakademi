import 'dart:convert';

import 'deneme_plani.dart';
import 'oturum_deposu.dart';

/// Cihazda, HESAP BAŞINA saklanan tek kayıt: açık deneme oturumunun planı (süre, ders bölümleri).
/// Sunucu cevapları ve soruları zaten tutuyor; süre ve plan yalnız istemcide bilindiği için burada durur.
/// Hesap kimliği anahtarın parçasıdır: başka hesap bu kaydı okuyamaz. Kayıt yoksa/bozuksa devam yine çalışır (varsayılan süre).
class DevamKaydi {
  final AyarDeposu _d;
  DevamKaydi(this._d);

  static String _ad(String hesap) => 'devam_plan_$hesap';
  static String _isaretAd(String hesap) => 'devam_isaret_$hesap';

  Future<void> denemeKaydet(String hesap, String oturum, DenemePlani plan) async {
    if (hesap.isEmpty) return;
    await _d.yaz(_ad(hesap), jsonEncode({'oturum': oturum, 'plan': plan.toJson()}));
  }

  /// Yalnız aynı oturuma ait kayıt döner.
  Future<DenemePlani?> denemePlani(String hesap, String oturum) async {
    if (hesap.isEmpty) return null;
    try {
      final r = await _d.oku(_ad(hesap));
      if (r == null || r.isEmpty) return null;
      final j = jsonDecode(r) as Map;
      if (j['oturum'] != oturum) return null;
      return DenemePlani.fromJson(j['plan']);
    } catch (_) {
      return null;
    }
  }

  /// "Sonra bak" işaretleri: YALNIZ bu cihazda (web'deki gibi); sunucuda işaret alanı yok. Hesap + oturum anahtarlıdır:
  /// başka hesap/oturum okuyamaz, bozuk kayıt boş döner. Oturum bitince [temizle] siler.
  Future<void> isaretKaydet(String hesap, String oturum, Set<String> soruIdleri) async {
    if (hesap.isEmpty) return;
    await _d.yaz(_isaretAd(hesap), soruIdleri.isEmpty ? '' : jsonEncode({'oturum': oturum, 'sorular': soruIdleri.toList()}));
  }

  Future<Set<String>> isaretler(String hesap, String oturum) async {
    if (hesap.isEmpty) return {};
    try {
      final r = await _d.oku(_isaretAd(hesap));
      if (r == null || r.isEmpty) return {};
      final j = jsonDecode(r) as Map;
      if (j['oturum'] != oturum) return {};
      return {for (final x in (j['sorular'] as List)) if (x is String) x};
    } catch (_) {
      return {};
    }
  }

  Future<void> temizle(String hesap) async {
    if (hesap.isEmpty) return;
    await _d.yaz(_ad(hesap), '');
    await _d.yaz(_isaretAd(hesap), '');
  }
}
