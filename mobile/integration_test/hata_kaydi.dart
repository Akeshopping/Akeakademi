import 'package:flutter/foundation.dart';

/// Çizim hatasının YERİNİ günlüğe yazar (hangi widget, hangi dosya ve satır). Hatayı yutmaz: asıl işleyiciye aynen geçirir, madde yine KALDI olur.
/// Gerekçe: iş 160911569743 "26 piksel taşma" dedi, hangi ekranda olduğu bulunamadı.
VoidCallback hataYeriniYaz(void Function(String) yaz, String Function() nerede) {
  final eski = FlutterError.onError;
  FlutterError.onError = (d) {
    final satirlar = d.toString(minLevel: DiagnosticLevel.debug).split('\n').where((x) => x.trim().isNotEmpty).take(45);
    yaz('AKE_CIZIM|adım: ${nerede()}');
    for (final s in satirlar) {
      yaz('AKE_CIZIM|${s.length > 300 ? s.substring(0, 300) : s}');
    }
    eski?.call(d);
  };
  return () => FlutterError.onError = eski;
}
