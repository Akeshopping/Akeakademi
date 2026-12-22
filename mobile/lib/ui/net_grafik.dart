import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../veri/hesap_verisi.dart';
import '../veri/net_gruplari.dart';
import 'tema.dart';

String netYaz(double n) => n.toStringAsFixed(2).replaceAll('.', ',').replaceFirst(RegExp(r',?0+$'), '');
const _ay = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
String _tarih(DenemeKaydi e) {
  final d = DateTime.fromMillisecondsSinceEpoch(e.tarihMs);
  return '${d.day} ${_ay[d.month - 1]}';
}

/// Deneme netleri: grup seçici + yalnız SEÇİLİ grubun çizgisi. Tek denemeli grupta çizgi çizilmez, nedeni yazılır.
class NetGrafikKarti extends StatefulWidget {
  final List<DenemeKaydi> denemeler;
  const NetGrafikKarti({super.key, required this.denemeler});
  @override
  State<NetGrafikKarti> createState() => _NetGrafikKartiState();
}

class _NetGrafikKartiState extends State<NetGrafikKarti> {
  String? _kod;

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final gruplar = netGruplari(widget.denemeler);
    if (gruplar.isEmpty) return const SizedBox.shrink();
    // Varsayılan: çizgisi olan en yeni grup; yoksa en yeni grup.
    final g = gruplar.firstWhere((x) => x.kod == _kod, orElse: () => gruplar.firstWhere((x) => x.denemeler.length >= 2, orElse: () => gruplar.first));
    final l = g.denemeler.length > 10 ? g.denemeler.sublist(g.denemeler.length - 10) : g.denemeler;
    final fark = l.last.net - l.first.net;
    Widget secenek(NetGrubu x) {
      final on = x.kod == g.kod;
      return Semantics(
        button: true,
        selected: on,
        label: x.ad,
        child: ExcludeSemantics(
          child: AkeDokun(
            basinca: () => setState(() => _kod = x.kod),
            child: Container(
              key: ValueKey('net-grup-${x.kod}'),
              constraints: const BoxConstraints(minHeight: 44),
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              decoration: BoxDecoration(color: on ? t.murekkep : t.kart, borderRadius: BorderRadius.circular(10), border: Border.all(color: on ? t.murekkep : t.cizgiGuclu)),
              child: Text(x.ad, style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700, color: on ? t.kart : t.murekkep)),
            ),
          ),
        ),
      );
    }

    return KartKutu(
      key: const ValueKey('net-grafik'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Deneme netleri', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
        if (gruplar.length > 1) ...[
          const SizedBox(height: 10),
          Wrap(spacing: 6, runSpacing: 6, children: [for (final x in gruplar) secenek(x)]),
        ],
        const SizedBox(height: 10),
        if (l.length < 2)
          Text('${g.ad}: 1 deneme, ${netYaz(l.single.net)} net. Çizgi için aynı türden ve uzunluktan en az 2 deneme gerekir.', key: const ValueKey('net-tek'), style: TextStyle(color: t.murekkep2, height: 1.4))
        else ...[
          Text('${g.ad} · ${g.soru} soru üzerinden, son ${l.length} deneme. ${fark >= 0 ? '+' : ''}${netYaz(fark)} net.', key: const ValueKey('net-ozet'), style: TextStyle(color: t.murekkep2, height: 1.4)),
          const SizedBox(height: 10),
          Semantics(
            label: '${g.ad} denemelerinin net grafiği: ${l.map((e) => '${_tarih(e)} ${netYaz(e.net)}').join(', ')}',
            child: ExcludeSemantics(
              child: SizedBox(
                height: 132,
                width: double.infinity,
                child: CustomPaint(painter: _NetCizgi([for (final e in l) (e.net, _tarih(e))], cizgi: t.mercanDeko, izgara: t.cizgi, yazi: t.murekkep, soluk: t.murekkep2)),
              ),
            ),
          ),
        ],
      ]),
    );
  }
}

class _NetCizgi extends CustomPainter {
  final List<(double, String)> v;
  final Color cizgi, izgara, yazi, soluk;
  const _NetCizgi(this.v, {required this.cizgi, required this.izgara, required this.yazi, required this.soluk});

  @override
  void paint(Canvas c, Size s) {
    final d = [for (final x in v) math.max(0.0, x.$1)];
    final mx = d.reduce(math.max), mn = d.reduce(math.min);
    final alt = math.max(0.0, mn - math.max(2.0, mx - mn) * 1.2);
    const p = 24.0;
    double x(int i) => p + i * (s.width - 2 * p) / math.max(1, d.length - 1);
    double y(double n) => 32 + (s.height - 62) * (1 - (n - alt) / math.max(1.0, mx - alt));
    c.drawLine(Offset(6, s.height - 24), Offset(s.width - 6, s.height - 24), Paint()..color = izgara);
    final yol = Path()..moveTo(x(0), y(d[0]));
    for (var i = 1; i < d.length; i++) {
      yol.lineTo(x(i), y(d[i]));
    }
    c.drawPath(yol, Paint()..color = cizgi..style = PaintingStyle.stroke..strokeWidth = 2..strokeJoin = StrokeJoin.round);
    void metin(String m, double cx, double ust, Color r, FontWeight w, double boy) {
      final tp = TextPainter(text: TextSpan(text: m, style: TextStyle(fontFamily: AkeYazi.govde, fontFamilyFallback: AkeYazi.yedek, fontSize: boy, fontWeight: w, color: r)), textDirection: TextDirection.ltr)..layout();
      tp.paint(c, Offset((cx - tp.width / 2).clamp(0.0, math.max(0.0, s.width - tp.width)).toDouble(), ust));
    }

    for (var i = 0; i < d.length; i++) {
      final son = i == d.length - 1;
      c.drawCircle(Offset(x(i), y(d[i])), son ? 5 : 3.5, Paint()..color = cizgi);
      if (d.length <= 4 || i == 0 || son) {
        metin(netYaz(v[i].$1), x(i), y(d[i]) - 24, yazi, FontWeight.w700, 13);
        metin(v[i].$2, x(i), s.height - 18, soluk, FontWeight.w400, 12);
      }
    }
  }

  @override
  bool shouldRepaint(_NetCizgi e) => e.v != v || e.cizgi != cizgi || e.yazi != yazi;
}
