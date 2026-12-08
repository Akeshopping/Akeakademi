import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/api.dart';
import '../veri/katalog.dart';
import 'ortak.dart';
import 'soru.dart';
import 'tema.dart';

/// AKE Net Kurtarma (site ile aynı kurallar ve metinler; sunucu hesaplar, istemci sayaç ya da "kazanılan net" uyduramaz).
/// Ücretsiz: en zor konu + nedeni. Atılım: yanlış nedeni, 15 dk adım, tekrar sırası. Premium: öncelik sırası, deneme karşılaştırma, haftalık özet.
/// Paket yetkisini SUNUCU uygular (yetkisiz istek 403); bu kart yalnız sunucunun döndürdüğü alanları gösterir. Yeni soru üretilmez, AI çağrılmaz.
class NetKurtarmaKarti extends StatefulWidget {
  final UygulamaModeli model;
  final String oturum;
  const NetKurtarmaKarti({super.key, required this.model, required this.oturum});
  @override
  State<NetKurtarmaKarti> createState() => _NetKurtarmaKartiState();
}

class _NetKurtarmaKartiState extends State<NetKurtarmaKarti> {
  Map<String, dynamic>? _v;
  Object? _hata;
  bool _yukleniyor = true;
  bool _mesgul = false;
  String? _uyari;
  int _nesil = 0;
  late final String _hesap = widget.model.kullanici?.id ?? '';

  AkeApi get _api => widget.model.api;
  int get _tz => widget.model.saat().timeZoneOffset.inMinutes;

  @override
  void initState() {
    super.initState();
    _yukle();
  }

  Future<void> _yukle() async {
    final n = ++_nesil;
    setState(() { _yukleniyor = true; _hata = null; });
    try {
      final v = await _api.netKurtarma(tzDk: _tz, oturum: widget.oturum, beklenenHesap: _hesap.isEmpty ? null : _hesap);
      if (n == _nesil && mounted) setState(() { _v = v; _yukleniyor = false; });
    } catch (e) {
      if (n == _nesil && mounted) setState(() { _hata = e; _yukleniyor = false; });
    }
  }

  Map<String, dynamic> _m(Object? x) => x is Map ? Map<String, dynamic>.from(x) : <String, dynamic>{};
  List<Map<String, dynamic>> _l(Object? x) => [for (final e in (x as List? ?? const [])) if (e is Map) Map<String, dynamic>.from(e)];

  Future<void> _nedenSec(Map<String, dynamic> o, String kod) async {
    if (_mesgul) return;
    setState(() { _mesgul = true; _uyari = null; });
    try {
      await _api.netKurtarmaNeden(oturum: widget.oturum, ders: '${o['ders']}', konu: '${o['konu']}', neden: kod, beklenenHesap: _hesap.isEmpty ? null : _hesap);
      await _yukle();
    } catch (e) {
      if (mounted) setState(() => _uyari = hataMetni(e));
    } finally {
      if (mounted) setState(() => _mesgul = false);
    }
  }

  Future<void> _adimBaslat(String ders, String konu) async {
    if (_mesgul) return;
    setState(() { _mesgul = true; _uyari = null; });
    try {
      final y = await _api.netKurtarmaAdim(tzDk: _tz, ders: ders, konu: konu, beklenenHesap: _hesap.isEmpty ? null : _hesap);
      final ist = _m(y['oturumIstegi']);
      if (!mounted) return;
      await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: widget.model, ders: '${ist['ders']}', konu: '${ist['konu']}', adet: (ist['adet'] as num?)?.toInt() ?? 8, yeni: true)));
      if (mounted) _yukle();
    } catch (e) {
      if (mounted) setState(() => _uyari = e is ApiHata && e.kod == 'yeni_soru_az' && e.mesaj.isNotEmpty ? e.mesaj : hataMetni(e));
    } finally {
      if (mounted) setState(() => _mesgul = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    if (_yukleniyor) {
      return KartKutu(key: const ValueKey('nk-yukleniyor'), child: Row(children: [SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: t.mercan)), const SizedBox(width: 12), const Expanded(child: Text('Net Kurtarma hazırlanıyor…'))]));
    }
    if (_hata != null) {
      return KartKutu(
        key: const ValueKey('nk-hata'),
        renk: t.uyariZemin,
        kenar: t.uyari,
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('Net Kurtarma şu an açılamadı.', style: TextStyle(color: t.uyari, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text(hataMetni(_hata!), style: TextStyle(color: t.uyari)),
          const SizedBox(height: 12),
          AkeDugme('Tekrar dene', key: const ValueKey('nk-tekrar'), basinca: _yukle, tur: DugmeTuru.cizgili, genis: false),
        ]),
      );
    }
    final v = _v!, oneri = v['oneri'] is Map ? _m(v['oneri']) : null, at = v['atilim'] is Map ? _m(v['atilim']) : null, pr = v['premium'] is Map ? _m(v['premium']) : null;
    final paket = '${v['paket']}';
    final ad = paket == 'premium' ? 'Premium' : paket == 'atilim' ? 'Atılım' : 'Ücretsiz';
    return KartKutu(
      key: const ValueKey('nk-kart'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(child: Semantics(header: true, child: Text('AKE Net Kurtarma', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w800, fontSize: 17)))),
          Hap(ad, zemin: t.girinti, yazi: t.murekkep2),
        ]),
        const SizedBox(height: 10),
        if (oneri == null)
          Text('${v['mesaj'] ?? 'Öneri için yeterli veri yok.'}', key: const ValueKey('nk-mesaj'), style: TextStyle(color: t.murekkep2, height: 1.4))
        else ...[
          Text('${oneri['konu']}', key: const ValueKey('nk-konu'), style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700, fontSize: 16)),
          Text(Katalog.dersAdi('${oneri['ders']}'), style: TextStyle(color: t.murekkep3)),
          const SizedBox(height: 6),
          Text('${oneri['neden']}', key: const ValueKey('nk-neden-metin'), style: TextStyle(color: t.murekkep2, height: 1.4)),
        ],
        if (at == null) ...[
          const SizedBox(height: 10),
          Text('Yanlış nedenini işaretleme, 15 dakikalık kısa adım ve tekrar sırası Atılım ve Premium paketlerindedir.', key: const ValueKey('nk-paket-notu'), style: TextStyle(color: t.murekkep3, fontSize: 13, height: 1.4)),
        ] else ..._atilim(t, oneri, at),
        if (pr != null) ..._premium(t, pr),
        if (_uyari != null) ...[const SizedBox(height: 10), Text(_uyari!, key: const ValueKey('nk-uyari'), style: TextStyle(color: t.uyari, fontWeight: FontWeight.w600))],
        const SizedBox(height: 10),
        Text('Kural tabanlıdır; yeni soru üretilmez ve kesin bir net artışı vaat edilmez.', style: TextStyle(color: t.murekkep3, fontSize: 12, height: 1.4)),
      ]),
    );
  }

  List<Widget> _atilim(AkeTok t, Map<String, dynamic>? oneri, Map<String, dynamic> at) {
    final w = <Widget>[];
    final secenekler = _l(at['nedenSecenekleri']), secili = at['neden'] is Map ? '${_m(at['neden'])['kod']}' : null;
    if (oneri != null && (oneri['yanlis'] as num? ?? 0) > 0 && secenekler.isNotEmpty) {
      w.add(const SizedBox(height: 14));
      w.add(Text('Bu yanlışlar neden oldu? (isteğe bağlı)', style: TextStyle(color: t.murekkep3, fontSize: 13)));
      w.add(const SizedBox(height: 6));
      w.add(Wrap(spacing: 8, runSpacing: 8, children: [
        for (final s in secenekler)
          ChoiceChip(
            key: ValueKey('nk-neden-${s['kod']}'),
            label: Text('${s['etiket']}'),
            selected: secili == s['kod'],
            onSelected: _mesgul ? null : (_) => _nedenSec(oneri, '${s['kod']}'),
          ),
      ]));
    }
    final adim = at['adim'] is Map ? _m(at['adim']) : null;
    if (adim != null && oneri != null) {
      w.add(const SizedBox(height: 14));
      w.add(Semantics(header: true, child: Text('Bugün 15 dakikalık adım', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700))));
      w.add(const SizedBox(height: 4));
      w.add(Text('${adim['mesaj']}', key: const ValueKey('nk-adim-mesaj'), style: TextStyle(color: t.murekkep2, height: 1.4)));
      if (adim['durum'] == 'hazir') {
        w.add(const SizedBox(height: 10));
        w.add(AkeDugme('${adim['adet']} yeni soruyla başla', key: const ValueKey('nk-adim-baslat'), basinca: _mesgul ? null : () => _adimBaslat('${oneri['ders']}', '${oneri['konu']}')));
      }
    }
    final g = at['gorev'] is Map ? _m(at['gorev']) : null;
    if (g != null) {
      final s = _m(g['sonuc']);
      w.add(const SizedBox(height: 14));
      w.add(Container(
        key: const ValueKey('nk-gorev'),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(color: t.girinti, borderRadius: BorderRadius.circular(12)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('Son adımın · ${g['konu']}', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text('Yeni farklı soru: ${s['yeniFarkli'] ?? 0} · Tekrar çözülen: ${s['tekrarCozulen'] ?? 0}${(s['tekrarCozulen'] as num? ?? 0) > 0 ? ' (farklı soru sayılmaz)' : ''}. ${s['mesaj'] ?? ''}', style: TextStyle(color: t.murekkep2, height: 1.4)),
        ]),
      ));
    }
    final tekrar = _l(at['tekrarSirasi']);
    if (tekrar.isNotEmpty) {
      w.add(const SizedBox(height: 14));
      w.add(Semantics(header: true, child: Text('Tekrar sırası', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700))));
      for (final r in tekrar) {
        w.add(Padding(
          padding: const EdgeInsets.only(top: 6),
          child: Text('${r['konu']} · ${r['gunFarki']} gün önce · ${r['oneri']}', key: ValueKey('nk-tekrar-${r['konu']}'), style: TextStyle(color: t.murekkep2, height: 1.4)),
        ));
      }
    }
    return w;
  }

  List<Widget> _premium(AkeTok t, Map<String, dynamic> pr) {
    final w = <Widget>[];
    final oncelik = _l(pr['oncelik']);
    w.add(const SizedBox(height: 14));
    w.add(Semantics(header: true, child: Text('Öncelik sırası', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700))));
    if (oncelik.isEmpty) {
      w.add(Text('Zayıf sayılan konu yok.', style: TextStyle(color: t.murekkep2)));
    } else {
      for (var i = 0; i < oncelik.length && i < 5; i++) {
        final k = oncelik[i];
        w.add(Padding(padding: const EdgeInsets.only(top: 4), child: Text('${i + 1}. ${k['konu']} · ${Katalog.dersAdi('${k['ders']}')} · %${k['yuzde']} doğru (${k['cozulen']} cevap)', style: TextStyle(color: t.murekkep2, height: 1.4))));
      }
    }
    final dd = pr['denemeKarsilastirma'];
    w.add(const SizedBox(height: 14));
    w.add(Semantics(header: true, child: Text('Denemeler arası karşılaştırma', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700))));
    String denemeMetni() {
      if (dd is! Map) return 'Karşılaştırma için en az 2 deneme gerekir.';
      final d = _m(dd), f = (d['fark'] as num?)?.toDouble() ?? 0;
      return 'Son deneme ${d['sonNet']} net, öncekinden ${f.abs()} net ${f >= 0 ? 'fazla' : 'az'}.';
    }
    w.add(Text(denemeMetni(), key: const ValueKey('nk-deneme'), style: TextStyle(color: t.murekkep2, height: 1.4)));
    final h = _m(pr['haftalik']);
    w.add(const SizedBox(height: 14));
    w.add(Semantics(header: true, child: Text('Bu hafta ne değişti?', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700))));
    final bu = _m(h['buHafta']), once = _m(h['oncekiHafta']);
    w.add(Text(h['yeterli'] == true ? 'Bu hafta ${bu['cevap']} soru, %${bu['yuzde']} doğru; önceki hafta ${once['cevap']} soru, %${once['yuzde']} doğru.' : 'İki hafta için de cevap olmadığından karşılaştırma yapılamıyor.', key: const ValueKey('nk-haftalik'), style: TextStyle(color: t.murekkep2, height: 1.4)));
    return w;
  }
}
