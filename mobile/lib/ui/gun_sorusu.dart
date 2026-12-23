import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/hesap_verisi.dart';
import '../veri/katalog.dart';
import '../veri/modeller.dart';
import 'ortak.dart';
import 'soru.dart';
import 'tema.dart';

/// Alanın dersleri (site `alanDersleri`): TYT dersleri + alanın AYT/YDT dersleri; sıra sabit, yineleme yok.
List<String> alanDersleri(String alan) {
  final kod = alan == 'DIL' ? 'YDT' : alan;
  final r = <String>[];
  for (final s in Katalog.sinavlar) {
    if (s.anahtar != 'TYT' && s.anahtar != kod) continue;
    for (final d in s.dersler) {
      if (!r.contains(d)) r.add(d);
    }
  }
  return r;
}

/// Günün dersi: aynı gün ve aynı hesapta hep aynı ders; yalnız stokta sorusu olan dersler arasından. Hiç yoksa null.
String? gununDersi({required String alan, required String hesap, required String gun, required Ozet ozet}) {
  final l = alanDersleri(alan).where((d) => (ozet.konular[d] ?? const {}).isNotEmpty).toList();
  if (l.isEmpty) return null;
  var h = 2166136261; // FNV-1a (site gsHash ile aynı)
  for (final b in '$gun|$hesap'.codeUnits) {
    h = ((h ^ b) * 16777619) & 0xFFFFFFFF;
  }
  return l[h % l.length];
}

/// Ana sayfa · "Günün sorusu": alandan bir ders, bir soru, bir hak. Soru ve çözüm normal soru ekranında, cevap kuralı sunucuda aynıdır.
/// "Bugünkü çözüldü" bilgisi yalnız bu cihazda tutulur; hesaba ek alan yazılmaz.
class GunSorusuKarti extends StatefulWidget {
  final UygulamaModeli model;
  final HesapVerisi veri;
  const GunSorusuKarti({super.key, required this.model, required this.veri});
  @override
  State<GunSorusuKarti> createState() => _GunSorusuKartiState();
}

class _GunSorusuKartiState extends State<GunSorusuKarti> {
  bool _bitti = false;
  bool _mesgul = false;
  String? _hata;

  String get _hesap => widget.model.kullanici?.id ?? '';
  String get _gun => HesapVerisi.gunAnahtari(widget.model.saat());
  String get _anahtar => 'gunsoru_$_hesap';

  @override
  void initState() {
    super.initState();
    _oku();
  }

  Future<void> _oku() async {
    try {
      final g = await widget.model.ayar.oku(_anahtar);
      if (mounted && g == _gun) setState(() => _bitti = true);
    } catch (_) {
      // okunamazsa kart yeniden çözülebilir görünür; hesap verisi etkilenmez
    }
  }

  Future<void> _cozuldu(String gun) async {
    if (mounted) setState(() => _bitti = gun == _gun);
    try {
      await widget.model.ayar.yaz(_anahtar, gun);
    } catch (_) {}
  }

  Future<void> _ac() async {
    if (_mesgul) return;
    setState(() {
      _mesgul = true;
      _hata = null;
    });
    final gun = _gun;
    try {
      final ozet = await widget.model.api.ozet();
      if (!mounted) return;
      final ders = gununDersi(alan: widget.veri.alan, hesap: _hesap, gun: gun, ozet: ozet);
      if (ders == null) {
        setState(() => _hata = 'Alanında şu an açık soru yok.');
      } else {
        await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: widget.model, ders: ders, adet: 1, donusBildir: () => _cozuldu(gun))));
      }
    } catch (e) {
      if (mounted) setState(() => _hata = hataMetni(e));
    } finally {
      if (mounted) setState(() => _mesgul = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return KartKutu(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Günün sorusu', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
        const SizedBox(height: 4),
        Text(
          _bitti ? 'Bugünkü sorunu çözdün. Yarın başka bir dersten yeni soru gelir.' : 'Her gün alanındaki derslerden birinden tek soru. Bir soru hakkı kullanır.',
          key: const ValueKey('gun-sorusu-metin'),
          style: TextStyle(color: t.murekkep2, height: 1.4),
        ),
        if (_hata != null) Padding(padding: const EdgeInsets.only(top: 8), child: Semantics(liveRegion: true, child: Text(_hata!, key: const ValueKey('gun-sorusu-hata'), style: TextStyle(color: t.uyari, height: 1.4)))),
        const SizedBox(height: 12),
        AkeDugme(_mesgul ? 'Açılıyor…' : (_bitti ? 'Bir soru daha' : 'Soruyu aç'), key: const ValueKey('gun-sorusu-ac'), genis: false, tur: DugmeTuru.cizgili, basinca: _mesgul ? null : _ac),
      ]),
    );
  }
}
