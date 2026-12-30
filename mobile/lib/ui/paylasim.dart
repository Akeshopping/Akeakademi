import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';

import 'marka.dart';
import 'ortak.dart';
import 'tema.dart';

/// Paylaşılacak deneme sonucu. Bilerek yalnız sınav adı ve sayılar vardır: ad, e-posta, hesap kimliği ve sorular karta girmez.
class DenemeKarti {
  final String baslik;
  final double net;
  final int dogru, yanlis, bos;
  const DenemeKarti({required this.baslik, required this.net, required this.dogru, required this.yanlis, required this.bos});
  String get netMetni => net.toStringAsFixed(2).replaceAll('.', ',').replaceFirst(RegExp(r',?0+$'), '');
  int get dogruluk => dogru + yanlis == 0 ? 0 : (dogru * 100 / (dogru + yanlis)).round();
}

/// 1080×1920 (hikâye boyutu) PNG; sitedeki `kartCiz` ile aynı düzen. Zemin her temada koyudur; [vurgu] seçili paletin koyu zemindeki rengidir. Cihazda çizilir, sunucuya gönderilmez.
Future<Uint8List> denemeKartiPng(DenemeKarti k, {String yil = '2027', Color? vurgu}) async {
  const w = 1080.0, h = 1920.0;
  final v = vurgu ?? AkeTok.koyuTema.koyudaVurgu;
  final kayit = ui.PictureRecorder();
  final c = Canvas(kayit, const Rect.fromLTWH(0, 0, w, h));
  c.drawRect(const Rect.fromLTWH(0, 0, w, h), Paint()..color = AkeTok.murekkepSabit);
  TextPainter yazi(String m, double boyut, Color renk, {FontWeight kalin = FontWeight.w600, double enCok = w - 160, double aralik = 0, TextAlign hiza = TextAlign.left}) {
    return TextPainter(
      text: TextSpan(text: m, style: TextStyle(fontFamily: AkeYazi.rakam, fontFamilyFallback: AkeYazi.yedek, fontSize: boyut, color: renk, fontWeight: kalin, letterSpacing: aralik, height: 1.15)),
      textDirection: TextDirection.ltr,
      textAlign: hiza,
      maxLines: 1,
      ellipsis: '…',
    )..layout(maxWidth: enCok);
  }

  const beyaz = AkeTok.porselen;
  // marka: AKE işareti
  c.save();
  c.translate(80, 100);
  c.scale(96 / AkeAmblemYolu.yukseklik);
  c.drawPath(AkeAmblemYolu.olustur(), Paint()..color = v..isAntiAlias = true);
  c.drawPath(AkeAmblemYolu.harfler(), Paint()..color = beyaz..isAntiAlias = true);
  c.restore();
  yazi('Akademi', 84, beyaz).paint(c, const Offset(330, 96));
  // içerik
  yazi('Deneme sonucu', 44, AkeTok.uzerindeKoyu2).paint(c, const Offset(80, 520));
  yazi(k.baslik, 46, beyaz).paint(c, const Offset(80, 584));
  var boyut = 420.0;
  var net = yazi(k.netMetni, boyut, beyaz, kalin: FontWeight.w700, enCok: double.infinity);
  while (net.width > w - 160 && boyut > 160) {
    boyut -= 20;
    net = yazi(k.netMetni, boyut, beyaz, kalin: FontWeight.w700, enCok: double.infinity);
  }
  net.paint(c, const Offset(74, 640));
  yazi('net', 54, AkeTok.uzerindeKoyu2).paint(c, Offset(84, 640 + net.height - 8));
  final satir = [('Doğru', '${k.dogru}'), ('Yanlış', '${k.yanlis}'), ('Boş', '${k.bos}'), ('Doğruluk', '%${k.dogruluk}')];
  const kutuW = (w - 160 - 24) / 2, kutuH = 150.0;
  for (var i = 0; i < satir.length; i++) {
    final x = 80 + (i % 2) * (kutuW + 24), y = 1230 + (i ~/ 2) * (kutuH + 24);
    c.drawLine(Offset(x, y), Offset(x + kutuW, y), Paint()..color = beyaz.withValues(alpha: 0.24)..strokeWidth = 2);
    yazi(satir[i].$1, 34, AkeTok.uzerindeKoyu2, enCok: kutuW - 80).paint(c, Offset(x, y + 24));
    yazi(satir[i].$2, 52, beyaz, kalin: FontWeight.w700, enCok: kutuW - 80).paint(c, Offset(x, y + 70));
  }
  final alt = yazi('akeakademi.com, YKS $yil', 38, AkeTok.uzerindeKoyu2);
  alt.paint(c, Offset((w - alt.width) / 2, h - 150));
  final resim = await kayit.endRecording().toImage(w.toInt(), h.toInt());
  try {
    final d = await resim.toByteData(format: ui.ImageByteFormat.png);
    return d!.buffer.asUint8List();
  } finally {
    resim.dispose();
  }
}

typedef Paylasici = Future<void> Function(Uint8List png, String dosyaAdi, Rect konum);

class DenemePaylasimi {
  /// Üretimde sistemin paylaşım penceresi; testler bunun yerine kaydedici verir.
  static Paylasici gonder = sistemPenceresi;
  static Future<Uint8List> Function(DenemeKarti k, {String yil, Color? vurgu}) ciz = denemeKartiPng;

  static Future<void> sistemPenceresi(Uint8List png, String ad, Rect konum) async {
    await SharePlus.instance.share(ShareParams(files: [XFile.fromData(png, mimeType: 'image/png')], fileNameOverrides: [ad], sharePositionOrigin: konum)); // konum: iPad balonunun çıkış yeri (zorunlu)
  }

  /// Önizleme açılır; öğrenci "Paylaş"a dokunmadan hiçbir şey cihazdan çıkmaz.
  static Future<void> ac(BuildContext context, DenemeKarti k, {String yil = '2027'}) {
    final vurgu = context.ake.koyudaVurgu;
    return showDialog<void>(context: context, builder: (_) => _Onizleme(kart: k, png: ciz(k, yil: yil, vurgu: vurgu)));
  }
}

class _Onizleme extends StatefulWidget {
  final DenemeKarti kart;
  final Future<Uint8List> png;
  const _Onizleme({required this.kart, required this.png});
  @override
  State<_Onizleme> createState() => _OnizlemeState();
}

class _OnizlemeState extends State<_Onizleme> {
  final GlobalKey _dugme = GlobalKey();
  bool _mesgul = false;
  String? _hata;

  Future<void> _paylas(Uint8List png) async {
    if (_mesgul) return;
    final kutu = _dugme.currentContext?.findRenderObject() as RenderBox?;
    final konum = kutu == null ? const Rect.fromLTWH(0, 0, 1, 1) : kutu.localToGlobal(Offset.zero) & kutu.size;
    setState(() {
      _mesgul = true;
      _hata = null;
    });
    try {
      await DenemePaylasimi.gonder(png, 'ake-akademi-deneme.png', konum);
    } catch (_) {
      if (mounted) setState(() => _hata = 'Paylaşım penceresi açılamadı. Tekrar dene.');
    } finally {
      if (mounted) setState(() => _mesgul = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Dialog(
      backgroundColor: t.kart,
      insetPadding: const EdgeInsets.all(20),
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 420),
        child: FutureBuilder<Uint8List>(
          future: widget.png,
          builder: (context, s) => SingleChildScrollView(
            padding: const EdgeInsets.all(18),
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Semantics(header: true, child: const BolumBasligi('Sonucu paylaş')),
              const SizedBox(height: 12),
              SizedBox(
                height: (MediaQuery.sizeOf(context).height * 0.42).clamp(160, 420).toDouble(),
                child: Center(
                  child: s.hasError
                      ? Text('Kart hazırlanamadı.', key: const ValueKey('paylas-hata'), style: TextStyle(color: t.uyari))
                      : s.hasData
                          ? ClipRRect(borderRadius: BorderRadius.circular(AkeKose.md), child: Image.memory(s.data!, fit: BoxFit.contain, semanticLabel: '${widget.kart.baslik}: ${widget.kart.netMetni} net, ${widget.kart.dogru} doğru, ${widget.kart.yanlis} yanlış, ${widget.kart.bos} boş'))
                          : CircularProgressIndicator(color: t.mercan),
                ),
              ),
              const SizedBox(height: 12),
              Text('Kartta yalnız sınav adı ve sonucun var; adın görünmez.', style: TextStyle(color: t.murekkep2, fontSize: 14, height: 1.4)),
              if (_hata != null) Padding(padding: const EdgeInsets.only(top: 8), child: Text(_hata!, style: TextStyle(color: t.yanlis))),
              const SizedBox(height: 14),
              AkeDugme(_mesgul ? 'Açılıyor…' : 'Paylaş', key: _dugme, basinca: s.hasData && !_mesgul ? () => _paylas(s.data!) : null),
              const SizedBox(height: 8),
              AkeDugme('Kapat', key: const ValueKey('paylas-kapat'), tur: DugmeTuru.metin, basinca: () => Navigator.of(context).pop()),
            ]),
          ),
        ),
      ),
    );
  }
}
