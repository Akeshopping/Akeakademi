import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/rozet.dart';
import 'tema.dart';

/// Rozetler (site "Rozetler ve seri" kartının rozet bölümü). Kazanılanı sunucu söyler; okunamazsa hesapta kayıtlı olanlar gösterilir.
class RozetKarti extends StatefulWidget {
  final UygulamaModeli model;
  final Set<String> kazanilan;
  const RozetKarti({super.key, required this.model, required this.kazanilan});
  @override
  State<RozetKarti> createState() => _RozetKartiState();
}

class _RozetKartiState extends State<RozetKarti> {
  Set<String> _yeni = const {};
  bool _hepsi = false;

  @override
  void initState() {
    super.initState();
    widget.model.rozetKontrol().then((r) {
      if (mounted) setState(() => _yeni = r);
    }, onError: (Object _) {});
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final k = {...widget.kazanilan, ..._yeni};
    final l = _hepsi ? kRozetler : ozetRozetler(k);
    return KartKutu(
      key: const ValueKey('gelisim-rozet'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Rozetler', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
        const SizedBox(height: 4),
        Text('${kRozetler.where((r) => k.contains(r.id)).length}/${kRozetler.length} rozet', key: const ValueKey('rozet-sayi'), style: TextStyle(color: t.murekkep2, fontSize: 13)),
        const SizedBox(height: 12),
        LayoutBuilder(builder: (context, c) {
          const ara = 8.0;
          final enAz = 96 * MediaQuery.textScalerOf(context).scale(1).clamp(1.0, 2.0);
          final n = (c.maxWidth + ara) ~/ (enAz + ara), sutun = n < 1 ? 1 : n;
          return Wrap(spacing: ara, runSpacing: ara, children: [for (final r in l) SizedBox(width: (c.maxWidth - ara * (sutun - 1)) / sutun - .01, child: _madalya(t, r, k.contains(r.id)))]);
        }),
        const SizedBox(height: 12),
        AkeDugme(_hepsi ? 'Daha az göster' : 'Tüm rozetler (${kRozetler.length})', key: const ValueKey('rozet-hepsi'), kompakt: true, genis: false, tur: DugmeTuru.cizgili, basinca: () => setState(() => _hepsi = !_hepsi)),
      ]),
    );
  }

  Widget _madalya(AkeTok t, Rozet r, bool var_) => Semantics(
        container: true, // her rozet ayrı okunur; yoksa ekran okuyucu bütün rozetleri tek cümlede birleştirir
        label: '${r.ad}: ${r.metin}. ${var_ ? 'Kazanıldı' : 'Henüz kazanılmadı'}',
        child: ExcludeSemantics(
          child: Container(
            key: ValueKey('rozet-${r.id}'),
            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 10),
            decoration: BoxDecoration(color: var_ ? t.girinti : null, borderRadius: BorderRadius.circular(8), border: var_ ? null : Border.all(color: t.cizgi)),
            child: Column(children: [
              Container(
                width: 44,
                height: 44,
                alignment: Alignment.center,
                padding: const EdgeInsets.all(4),
                decoration: BoxDecoration(shape: BoxShape.circle, color: var_ ? AkeTok.murekkepSabit : t.girinti),
                child: FittedBox(fit: BoxFit.scaleDown, child: Text(r.simge, textScaler: TextScaler.noScaling, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: var_ ? AkeTok.porselen : t.murekkep2))),
              ),
              const SizedBox(height: 6),
              Text(r.ad, textAlign: TextAlign.center, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, height: 1.25)),
              const SizedBox(height: 2),
              Text(var_ ? 'Kazanıldı' : r.metin, textAlign: TextAlign.center, style: TextStyle(fontSize: 12, height: 1.3, color: t.murekkep2)),
            ]),
          ),
        ),
      );
}
