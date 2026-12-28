// Açılışın ölçümü: üç ayrı şey ayrı yazılır.
//  1. Hazırlık: görüntülerin (ve Sayfa Akışı'nda kitapçığın) hazır olması. AcilisOlcumu.hazirMs
//  2. Oynatma: hazır olduktan sonra sahnenin sürdüğü zaman. toplamMs - hazirMs
//  3. Çizim: o sürede ekrana gerçekten verilen kareler. Motorun kendi kaydı (FrameTiming); animasyonun kaç kez ilerletildiği DEĞİLDİR.
import 'dart:ui' as ui;

import 'package:ake_akademi/ui/acilis_sahneleri.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

class AcilisOlcer {
  final List<ui.FrameTiming> _k = [];
  void _topla(List<ui.FrameTiming> l) => _k.addAll(l);
  void basla() {
    _k.clear();
    WidgetsBinding.instance.addTimingsCallback(_topla);
  }

  Future<String> bitir(AcilisOlcumu o) async {
    await Future<void>.delayed(const Duration(milliseconds: 1300)); // kayıtlar yaklaşık saniyede bir toplu gelir
    WidgetsBinding.instance.removeTimingsCallback(_topla);
    final hz = WidgetsBinding.instance.platformDispatcher.views.first.display.refreshRate;
    final kip = kReleaseMode ? 'release' : (kProfileMode ? 'profile' : 'debug');
    final bas = '${o.sahne} bitis=${o.bitis} hazir_ms=${o.hazirMs} oynatma_ms=${o.toplamMs - o.hazirMs} toplam_ms=${o.toplamMs} hazir_goruntu=${o.cizilenKare}/24 ilerletme=${o.ekranKaresi} derleme=$kip ekran_hz=${hz.round()}';
    final k = [for (final f in _k) if (o.ilkKareNo != null && f.frameNumber >= o.ilkKareNo! && f.frameNumber <= o.sonKareNo!) f]..sort((a, b) => a.frameNumber.compareTo(b.frameNumber));
    if (k.length < 3) return '$bas cizim=ölçülemedi (kayıt ${k.length})';
    double us(ui.FrameTiming f) => f.timestampInMicroseconds(ui.FramePhase.rasterFinish).toDouble();
    final son = [for (final f in k) us(f)]..sort();
    final sn = (son.last - son.first) / 1e6;
    final aralik = [for (var i = 1; i < son.length; i++) (son[i] - son[i - 1]) / 1000]..sort();
    final hazirla = [for (final f in k) f.buildDuration.inMicroseconds / 1000]..sort(), ciz = [for (final f in k) f.rasterDuration.inMicroseconds / 1000]..sort();
    String y(List<double> l, double p) => l[((l.length - 1) * p).round()].toStringAsFixed(1);
    final butce = 1000 / (hz > 0 ? hz : 60);
    return '$bas cizilen=${k.length} cizim_fps=${((k.length - 1) / sn).toStringAsFixed(1)} aralik_ort_ms=${y(aralik, .5)} aralik_p95_ms=${y(aralik, .95)} en_uzun_ms=${y(aralik, 1)} '
        'hazirlama_ort_ms=${y(hazirla, .5)} hazirlama_p95_ms=${y(hazirla, .95)} cizim_ort_ms=${y(ciz, .5)} cizim_p95_ms=${y(ciz, .95)} '
        'butce_ms=${butce.toStringAsFixed(1)} butceyi_asan=${[for (final f in k) if (f.buildDuration.inMicroseconds / 1000 > butce || f.rasterDuration.inMicroseconds / 1000 > butce) f].length} takilma_33ms=${aralik.where((x) => x > 33.4).length}';
  }
}
