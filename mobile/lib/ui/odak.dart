import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../durum/odak.dart';
import '../durum/uygulama.dart';
import 'odak_odasi.dart';
import 'ortak.dart';
import 'tema.dart';

String odakSaati(int sn) {
  final s = sn < 0 ? 0 : sn;
  return '${(s ~/ 60).toString().padLeft(2, '0')}:${(s % 60).toString().padLeft(2, '0')}';
}

/// Odak / Mola seçici düğmesi (kart ve Odak Odası ortak kullanır). Sayaç çalışırken kapalıdır.
Widget odakModSecenegi(BuildContext context, OdakSayaci s, String k, String ad) {
  final t = context.ake;
  final on = s.mod == k;
  return Semantics(
    button: true,
    selected: on,
    label: ad,
    child: ExcludeSemantics(
      child: AkeDokun(
        basinca: s.calisiyor ? null : () => s.modSec(k),
        child: Container(
          key: ValueKey('odak-mod-$k'),
          constraints: const BoxConstraints(minHeight: 48, minWidth: 96),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          decoration: dilimSusu(t, on),
          child: Row(mainAxisSize: MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [Flexible(child: Text(ad, textAlign: TextAlign.center, style: dilimYazisi(t, on, kapali: s.calisiyor && !on)))]),
        ),
      ),
    ),
  );
}

/// Plan sayfasındaki Odak odası (sitedeki Odak odası): Odak 25 dk / Mola 5 dk, Başlat / Duraklat / Devam et / Sıfırla.
/// Sayaç [UygulamaModeli.odak] içinde yaşar (sekme değişse de sürer); süre duvar saatinden hesaplanır, uygulama öne gelince yeniden okunur.
class OdakKarti extends StatefulWidget {
  final UygulamaModeli model;
  final int hesapBugunDk; // hesaptaki bugünkü odak dakikası (sunucudan)
  /// Kompakt: görev listesinin altında yer tutan küçük kart (sayaç 40 pt, açıklamalar "Nasıl çalışır?" altında). Varsayılan tam görünüm.
  final bool kompakt;
  final String? gorev; // Odak Odası'nda gösterilen iş (bugünün ilk yarım görevi)
  const OdakKarti({super.key, required this.model, required this.hesapBugunDk, this.kompakt = false, this.gorev});
  @override
  State<OdakKarti> createState() => _OdakKartiState();
}

class _OdakKartiState extends State<OdakKarti> with WidgetsBindingObserver {
  Timer? _zaman;
  OdakSayaci? _bagli;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _baglan();
  }

  void _baglan() {
    final s = widget.model.odak;
    if (identical(s, _bagli)) return;
    _bagli?.removeListener(_degisti);
    _bagli = s;
    s?.addListener(_degisti);
    _zamanla();
  }

  @override
  void didUpdateWidget(covariant OdakKarti eski) {
    super.didUpdateWidget(eski);
    _baglan();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _bagli?.removeListener(_degisti);
    _zaman?.cancel();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState durum) {
    if (durum == AppLifecycleState.resumed) {
      _bagli?.guncelle(); // arka planda süre dolmuş olabilir
      _bagli?.bekleyenleriGonder();
      if (mounted) setState(() {});
      _zamanla();
    }
  }

  void _degisti() {
    if (!mounted) return;
    setState(() {});
    _zamanla();
    final olay = _bagli?.olayTuket();
    if (olay != null) {
      HapticFeedback.heavyImpact();
      ScaffoldMessenger.maybeOf(context)?.showSnackBar(SnackBar(content: Text(olay == 'odak' ? '25 dakikalık odak turu bitti. Şimdi 5 dakika mola.' : 'Mola bitti. Hazırsan yeni odak turunu başlat.')));
    }
  }

  void _zamanla() {
    final calisiyor = _bagli?.calisiyor == true;
    if (calisiyor && _zaman == null) {
      _zaman = Timer.periodic(const Duration(seconds: 1), (_) {
        _bagli?.guncelle();
        if (mounted) setState(() {});
      });
    } else if (!calisiyor && _zaman != null) {
      _zaman!.cancel();
      _zaman = null;
    }
  }

  bool _bilgiAcik = false;

  void _odayiAc() => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => OdakOdasi(model: widget.model, hesapBugunDk: widget.hesapBugunDk, gorev: widget.gorev)));

  /// Planım'da görevlerin ALTINDA duran kompakt Odak kartı: aynı anahtarlar, aynı sayaç/durum; yalnız yerleşim sıkıdır.
  Widget _kompaktKart(AkeTok t, OdakSayaci s, bool calisiyor, int bugun, Widget Function(String, String) mod) {
    return KartKutu(
      key: const ValueKey('odak-odasi'),
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 12),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          const Expanded(child: BolumBasligi('Odak odası')),
          MergeSemantics(
            child: Semantics(
              button: true,
              label: 'Odak Odası’nı tam sayfa aç',
              child: AkeDokun(basinca: _odayiAc, child: SizedBox(key: const ValueKey('odak-tam'), width: 48, height: 48, child: Icon(Icons.open_in_full_rounded, size: 20, color: t.murekkep))),
            ),
          ),
        ]),
        DilimZemini(child: Wrap(spacing: 2, runSpacing: 2, children: [mod('odak', 'Odak 25 dk'), mod('mola', 'Mola 5 dk')])),
        const SizedBox(height: 8),
        Wrap(crossAxisAlignment: WrapCrossAlignment.center, spacing: 12, runSpacing: 4, children: [
          Semantics(
            label: s.mod == 'odak' ? 'Odak sayacı' : 'Mola sayacı',
            child: Text(odakSaati(s.kalanSn), key: const ValueKey('odak-saat'), style: rakamStili(t.murekkep, 48, agirlik: FontWeight.w700)),
          ),
          calisiyor
              ? AkeDugme('Duraklat', key: const ValueKey('odak-duraklat'), kompakt: true, genis: false, tur: DugmeTuru.cizgili, basinca: s.duraklat)
              : AkeDugme(s.kismenKullanildi ? 'Devam et' : 'Başlat', key: const ValueKey('odak-basla'), kompakt: true, genis: false, basinca: s.basla),
          AkeDugme('Sıfırla', key: const ValueKey('odak-sifirla'), kompakt: true, genis: false, tur: DugmeTuru.metin, basinca: s.sifirla),
        ]),
        const SizedBox(height: 6),
        Text('Bugün odaklı çalışma: $bugun dk.', key: const ValueKey('odak-bugun'), style: TextStyle(color: t.murekkep2, fontSize: 14, height: 1.4)),
        if (s.bekleyen.isNotEmpty) ...[
          const SizedBox(height: 4),
          Text('${s.bekleyen.length} tur hesabına yazılmayı bekliyor; bağlantı gelince otomatik yazılır.', key: const ValueKey('odak-bekleyen'), style: TextStyle(color: t.murekkep2, fontSize: 14, height: 1.4)),
        ],
        if (_bilgiAcik) ...[
          const SizedBox(height: 6),
          Text('25 dakika tek bir işe odaklan, sonra 5 dakika mola. Uygulama arka plandayken de sayılır; süre dolunca bildirim gelmez.', style: TextStyle(color: t.murekkep2, fontSize: 14, height: 1.4)),
        ],
        Align(
          alignment: Alignment.centerLeft,
          child: Transform.translate(offset: const Offset(-16, 0), child: AkeDugme(_bilgiAcik ? 'Gizle' : 'Nasıl çalışır?', key: const ValueKey('odak-bilgi'), kompakt: true, genis: false, tur: DugmeTuru.metin, basinca: () => setState(() => _bilgiAcik = !_bilgiAcik))),
        ),
      ]),
    );
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final s = widget.model.odak;
    if (s == null) return const SizedBox.shrink();
    final calisiyor = s.calisiyor;
    final bugun = s.bugunOdakDk(widget.hesapBugunDk);
    Widget mod(String k, String ad) => odakModSecenegi(context, s, k, ad);
    if (widget.kompakt) return _kompaktKart(t, s, calisiyor, bugun, mod);
    return KartKutu(
      key: const ValueKey('odak-odasi'),
      padding: const EdgeInsets.fromLTRB(18, 18, 18, 16),
      child: Column(children: [
        const Align(alignment: Alignment.centerLeft, child: const BolumBasligi('Odak odası')),
        const SizedBox(height: 12),
        DilimZemini(child: Wrap(spacing: 2, runSpacing: 2, alignment: WrapAlignment.center, children: [mod('odak', 'Odak 25 dk'), mod('mola', 'Mola 5 dk')])),
        const SizedBox(height: 10),
        Semantics(
          label: s.mod == 'odak' ? 'Odak sayacı' : 'Mola sayacı',
          child: Text(odakSaati(s.kalanSn), key: const ValueKey('odak-saat'), style: rakamStili(t.murekkep, 64, agirlik: FontWeight.w700)),
        ),
        const SizedBox(height: 10),
        Wrap(alignment: WrapAlignment.center, crossAxisAlignment: WrapCrossAlignment.center, spacing: 10, runSpacing: 6, children: [
          calisiyor
              ? AkeDugme('Duraklat', key: const ValueKey('odak-duraklat'), kompakt: true, genis: false, tur: DugmeTuru.cizgili, basinca: s.duraklat)
              : AkeDugme(s.kismenKullanildi ? 'Devam et' : 'Başlat', key: const ValueKey('odak-basla'), kompakt: true, genis: false, basinca: s.basla),
          AkeDugme('Sıfırla', key: const ValueKey('odak-sifirla'), kompakt: true, genis: false, tur: DugmeTuru.metin, basinca: s.sifirla),
        ]),
        const SizedBox(height: 10),
        AkeDugme('Odak Odası’nı aç', key: const ValueKey('odak-tam'), kompakt: true, genis: false, tur: DugmeTuru.cizgili, simge: Icons.open_in_full_rounded, basinca: _odayiAc),
        const SizedBox(height: 12),
        Text('Bugün odaklı çalışma: $bugun dk.', key: const ValueKey('odak-bugun'), textAlign: TextAlign.center, style: TextStyle(color: t.murekkep2, fontSize: 14, height: 1.4)),
        if (s.bekleyen.isNotEmpty) ...[
          const SizedBox(height: 6),
          Text('${s.bekleyen.length} tur hesabına yazılmayı bekliyor; bağlantı gelince otomatik yazılır.', key: const ValueKey('odak-bekleyen'), textAlign: TextAlign.center, style: TextStyle(color: t.uyari, fontSize: 14, height: 1.35)),
        ],
        const SizedBox(height: 6),
        Text('Uygulama arka plandayken de sayılır; süre dolunca bildirim gelmez.', textAlign: TextAlign.center, style: TextStyle(color: t.murekkep3, fontSize: 14, height: 1.4)),
      ]),
    );
  }
}
