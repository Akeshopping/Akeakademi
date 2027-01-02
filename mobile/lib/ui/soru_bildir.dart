import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import 'ortak.dart';
import 'tema.dart';

const bildirNedenleri = <(String, String)>[
  ('cevap', 'Cevap anahtarı yanlış'),
  ('soru', 'Soru ya da seçenekler hatalı'),
  ('cozum', 'Çözüm yetersiz'),
  ('diger', 'Diğer'),
];

/// Cevaplanmış soruda "Soruyu bildir". Yalnız kayıt düşer: soru otomatik silinmez, yayından kalkmaz, düzeltilmez; karar yöneticide.
/// Bildirilen soru bu hesaba tekrar gösterilmez (sunucu uygular). Ağ hatasında mesaj gösterilir ve tekrar denenebilir.
class SoruBildirButonu extends StatefulWidget {
  final UygulamaModeli model;
  final String soruId;
  const SoruBildirButonu({super.key, required this.model, required this.soruId});
  @override
  State<SoruBildirButonu> createState() => _SoruBildirButonuState();
}

class _SoruBildirButonuState extends State<SoruBildirButonu> {
  String? _bilgi; // başarı mesajı (sunucudan)

  Future<void> _ac() async {
    final m = await showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      builder: (_) => _BildirKagidi(model: widget.model, soruId: widget.soruId),
    );
    if (m != null && mounted) setState(() => _bilgi = m);
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    if (_bilgi != null) {
      return Padding(padding: const EdgeInsets.only(top: 10), child: Semantics(liveRegion: true, child: Text(_bilgi!, key: const ValueKey('bildir-durum'), style: TextStyle(color: t.murekkep2, height: 1.4))));
    }
    return Align(
      alignment: Alignment.centerLeft,
      child: TextButton.icon(key: const ValueKey('bildir-ac'), onPressed: _ac, style: TextButton.styleFrom(foregroundColor: t.murekkep2, padding: const EdgeInsets.symmetric(vertical: 12), minimumSize: const Size(48, 48)), icon: const Icon(Icons.flag_outlined, size: 18), label: const Text('Soruyu bildir')),
    );
  }
}

class _BildirKagidi extends StatefulWidget {
  final UygulamaModeli model;
  final String soruId;
  const _BildirKagidi({required this.model, required this.soruId});
  @override
  State<_BildirKagidi> createState() => _BildirKagidiState();
}

class _BildirKagidiState extends State<_BildirKagidi> {
  String _neden = 'cevap';
  final _not = TextEditingController();
  bool _mesgul = false;
  String? _hata;
  late final String _hesap = widget.model.kullanici?.id ?? '';

  @override
  void dispose() {
    _not.dispose();
    super.dispose();
  }

  Future<void> _gonder() async {
    if (_mesgul) return;
    setState(() { _mesgul = true; _hata = null; });
    try {
      final msj = await widget.model.api.soruBildir(soru: widget.soruId, neden: _neden, not: _not.text, beklenenHesap: _hesap.isEmpty ? null : _hesap);
      if (mounted) Navigator.of(context).pop(msj);
    } catch (e) {
      if (mounted) setState(() { _hata = hataMetni(e); _mesgul = false; });
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return SafeArea(
      child: SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(16, 16, 16, 16 + MediaQuery.viewInsetsOf(context).bottom),
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Semantics(header: true, child: Text('Soruyu bildir', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700, fontSize: 18))),
          const SizedBox(height: 6),
          Text('İnceleyip karar veririz. Bu soru sana tekrar gösterilmez.', style: TextStyle(color: t.murekkep2, height: 1.4)),
          const SizedBox(height: 10),
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final (kod, et) in bildirNedenleri) SecimCipi(et, key: ValueKey('bildir-neden-$kod'), secili: _neden == kod, basinca: _mesgul ? null : () => setState(() => _neden = kod)),
          ]),
          const SizedBox(height: 12),
          TextField(key: const ValueKey('bildir-not'), controller: _not, maxLength: 300, maxLines: 3, decoration: const InputDecoration(labelText: 'Not (isteğe bağlı)', hintText: 'Doğru cevabın ne olması gerektiğini yazabilirsin')),
          if (_hata != null) Padding(padding: const EdgeInsets.only(bottom: 8), child: Semantics(liveRegion: true, child: Text(_hata!, key: const ValueKey('bildir-hata'), style: TextStyle(color: t.yanlis, fontWeight: FontWeight.w600)))),
          AkeDugme(_mesgul ? 'Gönderiliyor…' : 'Gönder', key: const ValueKey('bildir-gonder'), basinca: _mesgul ? null : _gonder),
        ]),
      ),
    );
  }
}
