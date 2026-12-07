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

  Future<void> temizle(String hesap) async {
    if (hesap.isEmpty) return;
    await _d.yaz(_ad(hesap), '');
  }
}
