import 'dart:math' as math;

import 'package:flutter/scheduler.dart';

/// Yalnızca kanıt derlemesinde (`--dart-define=AKE_OLCUM=1`) açılış animasyonunun gerçek süresini ve kare sürelerini logcat'e yazar.
/// Normal derlemelerde hiçbir şey yapmaz.
const _olcum = bool.fromEnvironment('AKE_OLCUM');
final List<FrameTiming> _olcumKareleri = [];
final Stopwatch _olcumSaati = Stopwatch();
bool _olcumDinliyor = false;

void acilisOlcumBasla() {
  if (!_olcum) return;
  _olcumSaati
    ..reset()
    ..start();
  if (_olcumDinliyor) return;
  _olcumDinliyor = true;
  SchedulerBinding.instance.addTimingsCallback(_olcumKareleri.addAll);
  // ignore: avoid_print
  print('AKE_OLCUM acilis_basladi');
}

void acilisOlcumBitir(String neden, {String ek = ''}) {
  if (!_olcum) return;
  final sureMs = _olcumSaati.elapsedMilliseconds;
  Future<void>.delayed(const Duration(milliseconds: 900), () {
    final k = _olcumKareleri.map((f) => f.totalSpan.inMicroseconds / 1000).toList();
    final ort = k.isEmpty ? 0.0 : k.reduce((a, b) => a + b) / k.length;
    final enKotu = k.isEmpty ? 0.0 : k.reduce(math.max);
    // Hazırlama (UI iş parçacığı: build+layout+paint) ve çizim (raster/GPU) süreleri ayrı: yavaşlık hangisinde?
    double ortalama(Iterable<double> d) => d.isEmpty ? 0.0 : d.reduce((a, b) => a + b) / d.length;
    final ortHazirla = ortalama(_olcumKareleri.map((f) => f.buildDuration.inMicroseconds / 1000));
    final ortCizim = ortalama(_olcumKareleri.map((f) => f.rasterDuration.inMicroseconds / 1000));
    // ignore: avoid_print
    if (ek.isNotEmpty) print('AKE_OLCUM $ek');
    // ignore: avoid_print
    print('AKE_OLCUM acilis_bitti neden=$neden sure_ms=$sureMs kare=${k.length} ort_kare_ms=${ort.toStringAsFixed(1)} en_kotu_kare_ms=${enKotu.toStringAsFixed(1)} '
        'kare_16ms_ustu=${k.where((x) => x > 16.7).length} kare_33ms_ustu=${k.where((x) => x > 33.4).length} ort_hazirlama_ms=${ortHazirla.toStringAsFixed(1)} ort_cizim_raster_ms=${ortCizim.toStringAsFixed(1)}');
  });
}
