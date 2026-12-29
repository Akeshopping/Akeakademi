import 'package:flutter/material.dart';

import 'ake_tasarim.dart';
import 'mat_metin.dart';
import 'tema.dart';

enum SikDurumu { normal, dogru, yanlis }

/// Bir şıkkın görünümü: kutu değil, ince çizgiyle ayrılan satır. Seçim ve sonuç satırın bütün zeminiyle, sonuç ayrıca sağdaki ✓ / ✕ ile
/// söylenir (renk tek başına anlam taşımaz). Dokunma ve ekran okuyucu etiketi çağıran ekrandadır.
class SikCizimi extends StatelessWidget {
  final String harf;
  final String metin;
  final bool secili;
  final SikDurumu durum;
  /// Yatay telefonda satır 58 yerine 48 dp: beş şık kaydırmadan sığar, dokunma boyu yeterli kalır.
  final bool alcak;
  const SikCizimi({super.key, required this.harf, required this.metin, required this.secili, this.durum = SikDurumu.normal, this.alcak = false});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final sonuclu = durum != SikDurumu.normal, renk = durum == SikDurumu.dogru ? t.dogru : t.yanlis;
    final zemin = sonuclu ? (durum == SikDurumu.dogru ? t.dogruZemin : t.yanlisZemin) : (secili ? t.girinti : t.girinti.withValues(alpha: 0));
    final dolu = sonuclu ? renk : (secili ? t.murekkep : null);
    return AnimatedContainer(
      duration: gecisSuresi(context, const Duration(milliseconds: 180)),
      curve: Curves.easeOut,
      constraints: BoxConstraints(minHeight: alcak ? 48 : 58),
      padding: EdgeInsets.symmetric(horizontal: dolu != null ? 10 : 0, vertical: alcak ? 8 : 10),
      decoration: BoxDecoration(color: zemin, border: Border(bottom: BorderSide(color: t.cizgi))),
      child: Row(crossAxisAlignment: CrossAxisAlignment.center, children: [
        Container(
          key: secili && !sonuclu ? ValueKey('secili-$harf') : null,
          width: 32,
          height: 32,
          alignment: Alignment.center,
          decoration: BoxDecoration(color: dolu, borderRadius: BorderRadius.circular(AkeKose.sm), border: Border.all(color: dolu ?? t.cizgiGuclu, width: 1.5)),
          child: FittedBox(fit: BoxFit.scaleDown, child: Text(harf, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15, color: dolu == null ? t.murekkep : (sonuclu && !t.koyu ? Colors.white : t.kagit)))),
        ),
        const SizedBox(width: 14),
        Expanded(child: MatMetin(metin, stil: AkeYazi.sik)),
        if (sonuclu) ...[const SizedBox(width: 10), Icon(durum == SikDurumu.dogru ? Icons.check_rounded : Icons.close_rounded, size: 22, color: renk)],
      ]),
    );
  }
}
