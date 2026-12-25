import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/kartlar.dart';
import 'ortak.dart';
import 'tema.dart';

/// Tekrar kartları: sitedeki altı hazır deste ve öğrencinin kendi kartları (aynı metin, aynı tekrar kuralı, aynı hesap kaydı).
class KartSekmesi extends StatefulWidget {
  final UygulamaModeli model;
  const KartSekmesi({super.key, required this.model});
  @override
  State<KartSekmesi> createState() => _KartSekmesiState();
}

class _KartSekmesiState extends State<KartSekmesi> {
  final TextEditingController _on = TextEditingController(), _arka = TextEditingController();
  List<Deste>? _hazir;
  Object? _hata;
  bool _eksik = false;
  KartDeposu? get _depo => widget.model.kartlar;

  @override
  void initState() {
    super.initState();
    _oku();
  }

  @override
  void dispose() {
    _on.dispose();
    _arka.dispose();
    super.dispose();
  }

  Future<void> _oku() async {
    setState(() => _hata = null);
    try {
      final h = await hazirDesteler();
      await _depo?.oku();
      if (mounted) setState(() => _hazir = h);
    } catch (e) {
      if (mounted) setState(() => _hata = e);
    }
  }

  Future<void> _calis(Deste d) async {
    final depo = _depo;
    if (depo == null) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => KartCalisma(depo: depo, deste: d, saat: widget.model.saat)));
    if (mounted) setState(() {});
  }

  Future<void> _ekle() async {
    final f = _on.text.trim(), b = _arka.text.trim();
    if (f.isEmpty || b.isEmpty) {
      setState(() => _eksik = true);
      return;
    }
    await _depo?.kartEkle(f, b);
    if (!mounted) return;
    FocusScope.of(context).unfocus();
    setState(() {
      _eksik = false;
      _on.clear();
      _arka.clear();
    });
    ScaffoldMessenger.maybeOf(context)?.showSnackBar(const SnackBar(content: Text('Kart "Benim kartlarım" destesine eklendi.')));
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake, depo = _depo, hazir = _hazir;
    if (_hata != null) {
      return DurumKutusu(key: const ValueKey('kart-hata'), simge: Icons.cloud_off, baslik: 'Kartlar getirilemedi', aciklama: '${hataMetni(_hata!)}\nKayıtların silinmedi.', dugme: 'Tekrar dene', basinca: _oku);
    }
    if (depo == null || hazir == null) return const Yukleniyor(metin: 'Kartların getiriliyor…');
    return ListenableBuilder(
      listenable: depo,
      builder: (context, _) => SayfaListesi(
        ust: [
          const Text('Tekrar kartları', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, height: 1.15)),
          const SizedBox(height: 6),
          Text('Unuttuğun kart sık, bildiğin kart seyrek gelir.', style: TextStyle(color: t.murekkep2, height: 1.4)),
          const SizedBox(height: 14),
          KartKayitNotu(depo: depo),
        ],
        sol: [
          for (final d in [...hazir, depo.benim]) ...[_deste(t, depo, d), const SizedBox(height: 12)],
        ],
        sag: [
          KartKutu(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Text('Kendi kartını ekle', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
              const SizedBox(height: 12),
              TextField(key: const ValueKey('kart-on'), controller: _on, maxLength: 140, minLines: 1, maxLines: 3, textInputAction: TextInputAction.next, decoration: const InputDecoration(labelText: 'Ön yüz', hintText: 'Örn. Sinüs teoremi', border: OutlineInputBorder())),
              const SizedBox(height: 8),
              TextField(key: const ValueKey('kart-arka'), controller: _arka, maxLength: 200, minLines: 1, maxLines: 4, decoration: const InputDecoration(labelText: 'Arka yüz', hintText: 'a / sin A = 2R', border: OutlineInputBorder())),
              if (_eksik) Padding(padding: const EdgeInsets.only(top: 6), child: Text('Kartın iki yüzünü de yaz.', key: const ValueKey('kart-eksik'), style: TextStyle(color: t.yanlis))),
              const SizedBox(height: 10),
              AkeDugme('Kartı ekle', key: const ValueKey('kart-ekle'), tur: DugmeTuru.cizgili, basinca: _ekle),
            ]),
          ),
          const SizedBox(height: 14),
        ],
      ),
    );
  }

  Widget _deste(AkeTok t, KartDeposu depo, Deste d) {
    final simdi = widget.model.saat().millisecondsSinceEpoch;
    var vakti = 0, yeni = 0;
    for (final k in d.kartlar) {
      final s = depo.durum[k.id];
      if (s == null) {
        yeni++;
      } else if (s.vade <= simdi) {
        vakti++;
      }
    }
    final alt = d.kartlar.isEmpty ? 'Henüz kartın yok. Aşağıdan ekleyebilirsin.' : [if (vakti > 0) '$vakti kartın tekrar zamanı geldi', if (yeni > 0) '$yeni yeni kart', if (vakti == 0 && yeni == 0) 'Şimdilik hepsi tamam'].join(' · ');
    return KartKutu(
      key: ValueKey('deste-${d.id}'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Expanded(child: Text(d.ad, style: const TextStyle(fontSize: 16.5, fontWeight: FontWeight.w700, height: 1.25))),
          const SizedBox(width: 8),
          Hap('${d.kartlar.length} kart', zemin: t.girinti, yazi: t.murekkep2),
        ]),
        const SizedBox(height: 6),
        Text(alt, style: TextStyle(color: t.murekkep2, fontSize: 13.5, height: 1.4)),
        if (d.kartlar.isNotEmpty) ...[
          const SizedBox(height: 12),
          Semantics(label: d.ad, child: AkeDugme(vakti > 0 ? 'Tekrar et' : 'Çalış', key: ValueKey('deste-calis-${d.id}'), kompakt: true, genis: false, tur: vakti > 0 ? DugmeTuru.dolu : DugmeTuru.cizgili, basinca: () => _calis(d))),
        ],
      ]),
    );
  }
}

/// Hesaba henüz yazılamayan çalışma varsa bunu açıkça söyler; "kaydedildi" sanılmaz.
class KartKayitNotu extends StatelessWidget {
  final KartDeposu depo;
  const KartKayitNotu({super.key, required this.depo});
  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: depo,
        builder: (context, _) => depo.kayit == KartKaydi.tamam
            ? const SizedBox.shrink()
            : Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Semantics(
                  liveRegion: true,
                  child: Text('Çalışman bu cihazda duruyor; bağlantı kurulunca hesabına yazılacak.', key: const ValueKey('kart-bekliyor'), style: TextStyle(color: context.ake.uyari, height: 1.4)),
                ),
              ),
      );
}

/// Bir deste turu. Kart açılmadan cevap görünmez; "Tekrar et" denen kart aynı turun sonunda yeniden gelir.
class KartCalisma extends StatefulWidget {
  final KartDeposu depo;
  final Deste deste;
  final DateTime Function() saat;
  const KartCalisma({super.key, required this.depo, required this.deste, required this.saat});
  @override
  State<KartCalisma> createState() => _KartCalismaState();
}

class _KartCalismaState extends State<KartCalisma> {
  late final Map<String, Kart> _kartlar = {for (final k in widget.deste.kartlar) k.id: k};
  late final List<String> _sira = turKartlari(widget.deste, widget.depo.durum, widget.saat().millisecondsSinceEpoch, math.Random());
  int _i = 0;
  bool _acik = false;
  bool _yaziyor = false; // çift dokunuş aynı kartı iki kez notlamaz

  Future<void> _notla(bool biliyor) async {
    if (_yaziyor || !_acik) return;
    _yaziyor = true;
    final id = _sira[_i];
    await widget.depo.notla(id, biliyor);
    _yaziyor = false;
    if (!mounted) return;
    setState(() {
      if (!biliyor) _sira.add(id);
      _i++;
      _acik = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake, bitti = _i >= _sira.length;
    return Scaffold(
      appBar: AppBar(title: Text(widget.deste.ad, maxLines: 1, overflow: TextOverflow.ellipsis)),
      body: SafeArea(
        child: OkumaSutunu(
          child: ListView(padding: const EdgeInsets.fromLTRB(16, 14, 16, 24), children: [
            KartKayitNotu(depo: widget.depo),
            if (bitti) ..._son(t) else ..._kart(t, _kartlar[_sira[_i]]!),
          ]),
        ),
      ),
    );
  }

  List<Widget> _son(AkeTok t) => [
        KartKutu(
          key: const ValueKey('kart-bitti'),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('${_sira.toSet().length} kart tekrar edildi', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
            const SizedBox(height: 8),
            Text('Bildiğin kartlar her seferinde daha uzun aralıkla geri gelir.', style: TextStyle(color: t.murekkep2, height: 1.4)),
            const SizedBox(height: 14),
            AkeDugme('Destelere dön', key: const ValueKey('kart-don'), basinca: () => Navigator.of(context).pop()),
          ]),
        ),
      ];

  List<Widget> _kart(AkeTok t, Kart k) {
    final kutu = widget.depo.durum[k.id]?.kutu ?? 0;
    return [
      Text('${_i + 1}/${_sira.length}', key: const ValueKey('kart-sira'), textAlign: TextAlign.end, style: rakamStili(t.murekkep2, 14)),
      const SizedBox(height: 8),
      KartKutu(
        padding: const EdgeInsets.fromLTRB(20, 28, 20, 20),
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 190),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            Text(k.on, key: const ValueKey('kart-on-yuz'), textAlign: TextAlign.center, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, height: 1.25)),
            if (_acik) ...[
              Padding(padding: const EdgeInsets.symmetric(vertical: 16), child: Divider(height: 1, color: t.cizgi)),
              Semantics(liveRegion: true, child: Text(k.arka, key: const ValueKey('kart-arka-yuz'), textAlign: TextAlign.center, style: const TextStyle(fontSize: 19, height: 1.4))),
            ],
            const SizedBox(height: 20),
            Semantics(
              label: 'Kutu $kutu / 5',
              child: ExcludeSemantics(
                child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  for (var b = 1; b <= 5; b++) Container(width: 22, height: 6, margin: const EdgeInsets.symmetric(horizontal: 3), decoration: BoxDecoration(color: kutu >= b ? t.mercan : t.cizgi, borderRadius: BorderRadius.circular(3))),
                ]),
              ),
            ),
          ]),
        ),
      ),
      const SizedBox(height: 16),
      if (!_acik)
        AkeDugme('Cevabı göster', key: const ValueKey('kart-goster'), basinca: () => setState(() => _acik = true))
      else ...[
        AkeDugme('Biliyorum', key: const ValueKey('kart-biliyorum'), basinca: () => _notla(true)),
        const SizedBox(height: 10),
        AkeDugme('Tekrar et', key: const ValueKey('kart-tekrar'), tur: DugmeTuru.cizgili, basinca: () => _notla(false)),
      ],
      const SizedBox(height: 14),
      Text('Bildiğin kart 1, 2, 4, 8 ve 16 gün arayla geri gelir.', textAlign: TextAlign.center, style: TextStyle(color: t.murekkep2, fontSize: 13, height: 1.4)),
    ];
  }
}
