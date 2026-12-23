import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/hesap_verisi.dart';
import 'ayarlar.dart' show ProfilDeposu;
import 'ortak.dart';
import 'tema.dart';

/// Tanışma: ad + alan → hedef puan → günlük hedef (site `obKart` ile aynı üç adım, aynı `profile` alanları).
/// Yalnız profili tamamlanmamış hesapta Ana sayfada görünür; çalışmayı engellemez. Hesaba ancak son adımda, tek koşullu yazmayla kaydedilir.
class Tanisma extends StatefulWidget {
  final UygulamaModeli model;
  final HesapVerisi veri;
  final VoidCallback bitti;
  const Tanisma({super.key, required this.model, required this.veri, required this.bitti});
  @override
  State<Tanisma> createState() => _TanismaState();
}

class _TanismaState extends State<Tanisma> {
  late final TextEditingController _ad = TextEditingController(text: widget.veri.ad);
  late String _alan = alanAdlari.containsKey(widget.veri.alan) ? widget.veri.alan : 'SAY';
  late int _puan = widget.veri.hedefPuan;
  late int _gunluk = widget.veri.gunlukHedef;
  int _adim = 1;
  bool _kaydediliyor = false;
  String? _hata;

  @override
  void dispose() {
    _ad.dispose();
    super.dispose();
  }

  void _git(int adim) {
    FocusScope.of(context).unfocus();
    setState(() {
      _adim = adim;
      _hata = null;
    });
  }

  Future<void> _kaydet() async {
    if (_kaydediliyor) return;
    setState(() {
      _kaydediliyor = true;
      _hata = null;
    });
    final ad = _ad.text.trim();
    final p = <String, Object>{if (ad.isNotEmpty) 'name': ad, 'alan': _alan, 'hedefPuan': _puan, 'gunluk': _gunluk, 'ok': true};
    try {
      await ProfilDeposu(widget.model.api).kaydet(p);
      if (!mounted) return;
      widget.model.profilKaydedildi(p);
      ScaffoldMessenger.maybeOf(context)?.showSnackBar(const SnackBar(content: Text('Hazırsın! Bugünün programı aşağıda.')));
      widget.bitti();
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _kaydediliyor = false;
        _hata = 'Kaydedilemedi: ${hataMetni(e)} Seçimlerin duruyor, tekrar dene.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final ikincil = TextStyle(color: t.murekkep2, fontSize: 13, height: 1.4);
    final soru = TextStyle(color: t.murekkep, fontWeight: FontWeight.w700);
    Widget cipler(List<Widget> l) => Wrap(spacing: 8, runSpacing: 8, children: l);
    final govde = switch (_adim) {
      1 => <Widget>[
          TextField(
            key: const ValueKey('tanisma-ad'),
            controller: _ad,
            maxLength: 40,
            textCapitalization: TextCapitalization.words,
            autofillHints: const [AutofillHints.givenName],
            textInputAction: TextInputAction.done,
            decoration: const InputDecoration(labelText: 'Adın', hintText: 'Adını yaz', border: OutlineInputBorder(), counterText: ''),
          ),
          const SizedBox(height: 14),
          Text('Alanın', style: soru),
          const SizedBox(height: 8),
          cipler([for (final e in alanAdlari.entries) SecimCipi(e.value, key: ValueKey('tanisma-alan-${e.key}'), secili: _alan == e.key, basinca: () => setState(() => _alan = e.key))]),
        ],
      2 => <Widget>[
          Text('Hedef YKS puanın ne?', style: soru),
          const SizedBox(height: 8),
          cipler([
            for (final p in {350, 400, 450, 480, if (_puan > 0) _puan}.toList()..sort()) SecimCipi('$p', key: ValueKey('tanisma-puan-$p'), secili: _puan == p, basinca: () => setState(() => _puan = p)),
            SecimCipi('Bilmiyorum', key: const ValueKey('tanisma-puan-0'), secili: _puan == 0, basinca: () => setState(() => _puan = 0)),
          ]),
          const SizedBox(height: 10),
          Text('Sonra Ayarlar\'dan değiştirebilirsin. Sitedeki hedef yol haritan da bu puanı kullanır.', style: ikincil),
        ],
      _ => <Widget>[
          Text('Günde kaç soru çözmek istersin?', style: soru),
          const SizedBox(height: 8),
          cipler([for (final g in {20, 40, 60, 100, _gunluk}.toList()..sort()) SecimCipi('$g soru', key: ValueKey('tanisma-gunluk-$g'), secili: _gunluk == g, basinca: () => setState(() => _gunluk = g))]),
          const SizedBox(height: 10),
          Text('Alışkanlık oluşturmak için küçük başla; hedefi istediğin zaman değiştirebilirsin.', style: ikincil),
        ],
    };
    return KartKutu(
      padding: const EdgeInsets.all(18),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        // Büyük yazıda "Adım 1/3" alt satıra iner; başlık kelime ortasından bölünmez.
        SizedBox(width: double.infinity, child: Wrap(alignment: WrapAlignment.spaceBetween, crossAxisAlignment: WrapCrossAlignment.center, spacing: 8, runSpacing: 2, children: [
          Semantics(header: true, liveRegion: true, child: Text(const ['Seni tanıyalım', 'Hedefin ne?', 'Günlük hedefin'][_adim - 1], style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700))),
          Text('Adım $_adim/3', key: const ValueKey('tanisma-adim'), style: TextStyle(color: t.murekkep2, fontSize: 13)),
        ])),
        const SizedBox(height: 14),
        ...govde,
        if (_hata != null) ...[const SizedBox(height: 12), Semantics(liveRegion: true, child: Text(_hata!, key: const ValueKey('tanisma-hata'), style: TextStyle(color: t.yanlis, fontWeight: FontWeight.w600, height: 1.4)))],
        const SizedBox(height: 16),
        Wrap(spacing: 10, runSpacing: 8, children: [
          if (_adim > 1) AkeDugme('Geri', key: const ValueKey('tanisma-geri'), genis: false, tur: DugmeTuru.cizgili, basinca: _kaydediliyor ? null : () => _git(_adim - 1)),
          AkeDugme(_adim < 3 ? 'Devam' : (_kaydediliyor ? 'Kaydediliyor…' : 'Başla'), key: const ValueKey('tanisma-devam'), genis: false, basinca: _kaydediliyor ? null : (_adim < 3 ? () => _git(_adim + 1) : _kaydet)),
        ]),
      ]),
    );
  }
}
