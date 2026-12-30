import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../durum/odak.dart';
import '../durum/uygulama.dart';
import 'ake_tasarim.dart';
import 'esik.dart';
import 'odak.dart';
import 'tema.dart';

/// Süreye bağlı ışık (site `odakIsik` ile aynı): 0 = tur başı (loş), 1 = tur sonu (aydınlık). Kapalıysa ya da hareket azaltılmışsa sabit 0,6; molada 1.
double odakIsikDegeri({required bool acik, required bool hareketAz, required String mod, required int kalanSn, required int tamSn}) {
  if (!acik || hareketAz) return 0.6;
  if (mod == 'mola') return 1;
  return (1 - kalanSn / tamSn).clamp(0.0, 1.0).toDouble();
}

/// Tam sayfa Odak Odası: Plan'daki kartla AYNI sayaç ([UygulamaModeli.odak]); açılıp kapanması süreyi etkilemez.
/// Tam ekran (sistem çubukları gizli) ve süreye bağlı ışık isteğe bağlıdır; sayfa kapanınca sistem çubukları geri gelir.
class OdakOdasi extends StatefulWidget {
  final UygulamaModeli model;
  final int hesapBugunDk;
  final String? gorev; // bugünün ilk yarım görevi
  const OdakOdasi({super.key, required this.model, required this.hesapBugunDk, this.gorev});
  @override
  State<OdakOdasi> createState() => _OdakOdasiState();
}

class _OdakOdasiState extends State<OdakOdasi> with WidgetsBindingObserver {
  Timer? _zaman;
  bool _tam = false;
  OdakSayaci? get _s => widget.model.odak;
  late final OdakSayaci? _bagli = _s;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _bagli?.addListener(_yenile);
    // Yalnız görüntü: süre duvar saatinden hesaplanır, bu tik sayacı ilerletmez.
    _zaman = Timer.periodic(const Duration(seconds: 1), (_) {
      if (_s?.calisiyor != true) return;
      _s!.guncelle();
      _yenile();
    });
  }

  void _yenile() {
    if (mounted) setState(() {});
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState durum) {
    if (durum != AppLifecycleState.resumed) return;
    _s?.guncelle();
    _yenile();
  }

  void _tamEkran(bool ac) {
    _tam = ac;
    SystemChrome.setEnabledSystemUIMode(ac ? SystemUiMode.immersiveSticky : SystemUiMode.manual, overlays: ac ? null : SystemUiOverlay.values);
    _yenile();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _bagli?.removeListener(_yenile);
    _zaman?.cancel();
    if (_tam) SystemChrome.setEnabledSystemUIMode(SystemUiMode.manual, overlays: SystemUiOverlay.values);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final s = _s;
    if (s == null) return Scaffold(backgroundColor: t.kagit);
    final yatay = MediaQuery.sizeOf(context).width > MediaQuery.sizeOf(context).height;
    final sahne = !MediaQuery.highContrastOf(context);
    final m = widget.model;
    final isik = odakIsikDegeri(acik: m.odakIsik, hareketAz: hareketAz(context), mod: s.mod, kalanSn: s.kalanSn, tamSn: s.tamSn);
    Widget kat(int i) => Image.asset(odakGorseli(yatay: yatay, koyu: t.koyu, isik: i),
        fit: BoxFit.cover, alignment: yatay ? const Alignment(1, 0.4) : const Alignment(0.24, 0.44), gaplessPlayback: true, excludeFromSemantics: true, opacity: i == 0 ? null : AlwaysStoppedAnimation(isik));
    Widget simge(String anahtar, String etiket, IconData ic, VoidCallback f, {bool? secili}) => MergeSemantics(
          child: Semantics(
            button: true,
            toggled: secili,
            label: etiket,
            child: AkeDokun(basinca: f, child: SizedBox(key: ValueKey(anahtar), width: 48, height: 48, child: Icon(ic, color: t.murekkep.withValues(alpha: secili == false ? 0.65 : 1), size: 24))),
          ),
        );
    Widget not(String metin, {Key? key}) => Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
          decoration: BoxDecoration(color: t.kagit.withValues(alpha: sahne ? 0.82 : 1), borderRadius: BorderRadius.circular(AkeKose.md)),
          child: Text(metin, key: key, textAlign: yatay ? TextAlign.start : TextAlign.center, style: TextStyle(color: t.murekkep, fontSize: 14, height: 1.4)),
        );
    final saat = Semantics(
      label: s.mod == 'odak' ? 'Odak sayacı' : 'Mola sayacı',
      child: FittedBox(fit: BoxFit.scaleDown, child: Text(odakSaati(s.kalanSn), key: const ValueKey('odak-oda-saat'), textScaler: TextScaler.noScaling, style: rakamStili(t.murekkep, 112))),
    );
    final isiYazi = Text(s.mod == 'mola' ? 'Mola zamanı' : (widget.gorev ?? 'Tek bir işe odaklan'), key: const ValueKey('odak-oda-is'), textAlign: yatay ? TextAlign.start : TextAlign.center, maxLines: 3, overflow: TextOverflow.ellipsis, style: TextStyle(color: t.murekkep, fontSize: 18, fontWeight: FontWeight.w600, height: 1.3));
    // Dar ekranda görev adı kapının üstüne gelir; sahne varken yazının altında zemin olur.
    final isi = sahne ? Container(padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5), decoration: BoxDecoration(color: t.kagit.withValues(alpha: 0.82), borderRadius: BorderRadius.circular(AkeKose.md)), child: isiYazi) : isiYazi;
    final modlar = Align(alignment: yatay ? Alignment.centerLeft : Alignment.center, heightFactor: 1, child: DilimZemini(child: Wrap(spacing: 2, runSpacing: 2, children: [for (final (k, ad) in const [('odak', 'Odak 25 dk'), ('mola', 'Mola 5 dk')]) odakModSecenegi(context, s, k, ad)])));
    // Çizgili düğme sahnenin üstünde de okunur: altında kâğıt yüzeyi olur.
    Widget yuzey(Widget w) => DecoratedBox(decoration: BoxDecoration(color: t.kagit.withValues(alpha: sahne ? 0.9 : 1), borderRadius: BorderRadius.circular(AkeKose.md)), child: w);
    final ana = s.calisiyor
        ? yuzey(AkeDugme('Duraklat', key: const ValueKey('odak-oda-duraklat'), tur: DugmeTuru.cizgili, basinca: s.duraklat))
        : AkeDugme(s.kismenKullanildi ? 'Devam et' : 'Başlat', key: const ValueKey('odak-oda-basla'), basinca: s.basla);
    // Büyük yazıda düğmeler alt alta: etiket harf harf bölünmez.
    final buyuk = MediaQuery.textScalerOf(context).scale(1.0) >= 1.5;
    Widget sifirla() => yuzey(AkeDugme('Sıfırla', key: const ValueKey('odak-oda-sifirla'), genis: buyuk, tur: DugmeTuru.cizgili, basinca: s.sifirla));
    final Widget dugmeler = buyuk ? Column(children: [ana, const SizedBox(height: 10), sifirla()]) : Row(children: [Expanded(child: ana), const SizedBox(width: 10), sifirla()]);
    final bugun = not('Bugün ${s.bugunOdakDk(widget.hesapBugunDk)} dakika odaklandın.', key: const ValueKey('odak-oda-bugun'));
    const ara = SizedBox(height: 14);
    final icerik = yatay
        ? Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [modlar, saat, isi, ara, dugmeler, const SizedBox(height: 10), bugun])
        : Column(children: [saat, isi, const Spacer(), const SizedBox(height: 24), modlar, ara, dugmeler, const SizedBox(height: 10), bugun]);
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: t.koyu ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark,
      child: Scaffold(
        key: const ValueKey('odak-odasi-sayfa'),
        backgroundColor: t.kagit,
        body: Stack(fit: StackFit.expand, children: [
          if (sahne) ...[kat(0), kat(1)],
          // Dikeyde saat kemerin üstüne gelebilir: kâğıt renginden saydama yumuşak geçiş rakamları her palette okunur tutar.
          if (sahne && !yatay)
            DecoratedBox(
              key: const ValueKey('odak-oda-gecis'),
              decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, stops: const [0, 0.16, 0.36], colors: [t.kagit.withValues(alpha: 0.86), t.kagit.withValues(alpha: 0.86), t.kagit.withValues(alpha: 0)])),
            ),
          SafeArea(
            child: Column(children: [
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 6),
                child: Row(children: [
                  simge('odak-oda-geri', 'Geri', Icons.arrow_back_rounded, () => Navigator.of(context).maybePop()),
                  Expanded(child: Text('Odak Odası', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700, fontSize: 16))),
                  simge('odak-oda-isik', 'Süreye bağlı ışık', m.odakIsik ? Icons.light_mode_rounded : Icons.light_mode_outlined, () {
                    m.odakIsikDegistir(!m.odakIsik);
                    _yenile();
                  }, secili: m.odakIsik),
                  simge('odak-oda-tam', _tam ? 'Tam ekrandan çık' : 'Tam ekran', _tam ? Icons.fullscreen_exit_rounded : Icons.fullscreen_rounded, () => _tamEkran(!_tam), secili: _tam),
                ]),
              ),
              Expanded(
                // Küçük ekran + büyük yazıda içerik taşmaz, kaydırılır.
                child: LayoutBuilder(
                  builder: (context, k) => SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(20, 4, 20, 16),
                    child: Align(
                      alignment: yatay ? Alignment.topLeft : Alignment.topCenter,
                      child: ConstrainedBox(
                        constraints: BoxConstraints(maxWidth: yatay ? (k.maxWidth * 0.48).clamp(280.0, 460.0).toDouble() : 460, minHeight: yatay ? 0 : (k.maxHeight - 20).clamp(0.0, double.infinity).toDouble()),
                        child: yatay ? icerik : IntrinsicHeight(child: icerik),
                      ),
                    ),
                  ),
                ),
              ),
            ]),
          ),
        ]),
      ),
    );
  }
}
