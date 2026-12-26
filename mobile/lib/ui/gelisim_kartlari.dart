import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/gelisim_kurallari.dart';
import '../veri/hesap_verisi.dart';
import '../veri/katalog.dart';
import '../veri/modeller.dart';
import '../veri/net_gruplari.dart';
import 'net_grafik.dart';
import 'soru.dart';
import 'tema.dart';

const _baslik = TextStyle(fontSize: 18, fontWeight: FontWeight.w700);

/// Çalışma serisi (site "Rozetler ve seri" kartının seri bölümü).
class SeriKarti extends StatelessWidget {
  final HesapVerisi veri;
  final DateTime simdi;
  const SeriKarti({super.key, required this.veri, required this.simdi});
  static const _kisa = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

  @override
  Widget build(BuildContext context) {
    final t = context.ake, s = seriHesapla(veri.gunluk, simdi);
    return KartKutu(
      key: const ValueKey('gelisim-seri'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Çalışma serisi', style: _baslik),
        const SizedBox(height: 8),
        Text.rich(key: const ValueKey('seri-gun'), TextSpan(children: [TextSpan(text: '${s.gun} gün', style: rakamStili(t.murekkep, 26)), TextSpan(text: ' seri', style: TextStyle(color: t.murekkep2, fontSize: 15))])),
        const SizedBox(height: 12),
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [for (final g in seriHaftasi(veri.gunluk, s, simdi)) Expanded(child: _gun(t, g))]),
        const SizedBox(height: 12),
        Text('Haftada bir gün atlasan seri bozulmaz. Bu haftanın koruması ${s.korumaHazir ? 'hazır' : 'kullanıldı'}.', style: TextStyle(color: t.murekkep2, height: 1.4)),
      ]),
    );
  }

  Widget _gun(AkeTok t, (int, int, GunHali) g) {
    final (i, n, hal) = g;
    final bilgi = switch (hal) {
      GunHali.tam => '$n soru çözüldü',
      GunHali.korunan => 'seri koruması kullanıldı',
      GunHali.bugun => 'bugün henüz soru çözülmedi',
      GunHali.gelecek => 'henüz gelmedi',
      GunHali.bos => 'soru çözülmedi',
    };
    final cerceve = hal == GunHali.korunan || hal == GunHali.bugun;
    return Semantics(
      container: true,
      label: '${gunAdlari[i]}: $bilgi',
      child: ExcludeSemantics(
        child: Column(children: [
          Container(
            key: ValueKey('seri-$i-${hal.name}'),
            width: 32,
            height: 32,
            alignment: Alignment.center,
            decoration: BoxDecoration(shape: BoxShape.circle, color: hal == GunHali.tam ? t.mercan : t.girinti, border: cerceve ? Border.all(color: t.mercan, width: 2) : null),
            child: hal == GunHali.tam
                ? Icon(Icons.check_rounded, size: 18, color: t.mercanUstu)
                : hal == GunHali.korunan
                    ? Container(width: 6, height: 6, decoration: BoxDecoration(shape: BoxShape.circle, color: t.murekkep2))
                    : null,
          ),
          const SizedBox(height: 6),
          FittedBox(fit: BoxFit.scaleDown, child: Text(_kisa[i], style: TextStyle(color: t.murekkep2, fontSize: 13))),
        ]),
      ),
    );
  }
}

/// Net tahmini (site ile aynı metin ve kural).
class NetTahminKarti extends StatelessWidget {
  final HesapVerisi veri;
  final DateTime simdi;
  const NetTahminKarti({super.key, required this.veri, required this.simdi});

  @override
  Widget build(BuildContext context) {
    final t = context.ake, l = netTahmini(veri.denemeler, veri.sinavTarihi, simdi);
    final not = TextStyle(color: t.murekkep2, height: 1.4);
    return KartKutu(
      key: const ValueKey('gelisim-tahmin'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Net tahmini', style: _baslik),
        const SizedBox(height: 8),
        if (l.isEmpty)
          Text('Aynı türden en az 2 deneme çözdüğünde, gidişatına göre netin burada tahmin edilir.', key: const ValueKey('tahmin-yok'), style: not)
        else ...[
          for (final x in l)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: MergeSemantics(
                child: Row(key: ValueKey('tahmin-${x.tur}'), crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('~${x.simdi.round()}', style: rakamStili(t.murekkep, 30)),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('${kSinavTurleri[x.tur]!.$1}: bugünkü seviyen, ${x.tam} soruluk tam sınava oranlandı', style: const TextStyle(height: 1.35)),
                      const SizedBox(height: 3),
                      Text(x.yeter ? '${x.adet} deneme, eğilim haftada ${x.hafta >= 0 ? '+' : ''}${netYaz(x.hafta)} net; bu gidişle sınav günü ~${x.tahmin.round()}' : '${x.adet} deneme. Sınav günü tahmini için aynı türden en az 4 deneme ve 3 haftalık kayıt gerekir.', style: not),
                    ]),
                  ),
                ]),
              ),
            ),
          Text('Mini denemelerin tam sınava çevrilerek hesaplanır. Kesin sonuç değildir.', key: const ValueKey('tahmin-not'), style: not),
        ],
      ]),
    );
  }
}

/// Konu ısı haritası: her kare bir konu. Renk tek başına bilgi taşımaz: yüzde karede yazar, seçilen konunun adı ve sayısı altta okunur.
class IsiHaritasiKarti extends StatefulWidget {
  final UygulamaModeli model;
  final HesapVerisi veri;
  const IsiHaritasiKarti({super.key, required this.model, required this.veri});
  @override
  State<IsiHaritasiKarti> createState() => _IsiHaritasiKartiState();
}

class _IsiHaritasiKartiState extends State<IsiHaritasiKarti> {
  Ozet? _ozet;
  bool _hata = false;
  String? _ders, _konu;

  @override
  void initState() {
    super.initState();
    _yukle();
  }

  Future<void> _yukle() async {
    try {
      final o = await widget.model.api.ozet();
      if (mounted) setState(() => _ozet = o);
    } catch (_) {
      if (mounted) setState(() => _hata = true);
    }
  }

  static const _alanSinavi = {'SAY': 'SAY', 'EA': 'EA', 'SOZ': 'SOZ', 'DIL': 'YDT'};

  int _cozulen(String d) => widget.veri.konular.where((k) => k.ders == d).fold(0, (a, k) => a + k.cozulen);

  /// Site `isiHaritasi`: TYT + alanın dersleri, ardından çözülmüş başka dersler.
  List<String> _dersler() {
    final kod = _alanSinavi[widget.veri.alan], r = <String>{};
    for (final s in Katalog.sinavlar) {
      if (s.anahtar == 'TYT' || s.anahtar == kod) r.addAll(s.dersler);
    }
    r.addAll(Katalog.dersler.keys.where((d) => _cozulen(d) > 0));
    return r.toList();
  }

  Color _renk(AkeTok t, int b) => switch (b) {
        1 => Color.lerp(t.kart, t.yanlis, .28)!,
        2 => Color.lerp(t.kart, t.yanlis, .58)!,
        3 => Color.lerp(t.kart, t.uyari, .62)!,
        4 => Color.lerp(t.kart, t.dogru, .58)!,
        5 => t.dogru,
        _ => t.girinti,
      };

  @override
  Widget build(BuildContext context) {
    final t = context.ake, not = TextStyle(color: t.murekkep2, height: 1.4), kenar = t.murekkep.withValues(alpha: .14);
    final dersler = _dersler();
    var ders = _ders ?? dersler.first;
    if (_ders == null) {
      for (final d in dersler) {
        if (_cozulen(d) > _cozulen(ders)) ders = d;
      }
    }
    final cozum = {for (final k in widget.veri.konular) if (k.ders == ders && k.konu.isNotEmpty) k.konu: k};
    final konular = {...?_ozet?.konular[ders]?.keys, ...cozum.keys}.toList()..sort(_trSira);
    final secili = konular.contains(_konu) ? _konu : null;
    String bilgi(String k) => cozum[k] == null || cozum[k]!.cozulen == 0 ? 'henüz çözülmedi' : '%${cozum[k]!.yuzde}, ${cozum[k]!.cozulen} soru';
    int basamak(String k) => isiBasamagi((cozum[k]?.cozulen ?? 0) == 0 ? null : cozum[k]!.yuzde);
    return KartKutu(
      key: const ValueKey('gelisim-isi'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Konu ısı haritası', style: _baslik),
        const SizedBox(height: 10),
        DropdownButtonFormField<String>(
          key: const ValueKey('isi-ders'),
          initialValue: ders,
          isExpanded: true,
          decoration: const InputDecoration(labelText: 'Ders'),
          items: [for (final d in dersler) DropdownMenuItem(value: d, child: Text(Katalog.dersAdi(d), overflow: TextOverflow.ellipsis))],
          onChanged: (d) => setState(() {
            _ders = d;
            _konu = null;
          }),
        ),
        const SizedBox(height: 12),
        if (_ozet == null && !_hata) Padding(padding: const EdgeInsets.only(bottom: 10), child: Text('Konular getiriliyor…', style: not)),
        if (_hata)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Konu listesi getirilemedi; yalnız çözdüğün konular görünüyor.', key: const ValueKey('isi-hata'), style: not),
              const SizedBox(height: 8),
              AkeDugme('Tekrar dene', key: const ValueKey('isi-tekrar'), kompakt: true, genis: false, tur: DugmeTuru.cizgili, basinca: () {
                setState(() => _hata = false);
                _yukle();
              }),
            ]),
          ),
        LayoutBuilder(builder: (context, c) {
          const ara = 6.0;
          final sutun = ((c.maxWidth + ara) / (48 + ara)).floor().clamp(1, 24), en = (c.maxWidth - ara * (sutun - 1)) / sutun - .01;
          return Wrap(spacing: ara, runSpacing: ara, children: [
            for (final k in konular)
              Semantics(
                container: true,
                button: true,
                selected: k == secili,
                label: '$k: ${bilgi(k)}',
                child: ExcludeSemantics(
                  child: GestureDetector(
                    key: ValueKey('isi-$k'),
                    behavior: HitTestBehavior.opaque,
                    onTap: () => setState(() => _konu = k),
                    child: Container(
                      width: en,
                      height: 48,
                      alignment: Alignment.center,
                      padding: const EdgeInsets.all(4),
                      decoration: BoxDecoration(color: _renk(t, basamak(k)), borderRadius: BorderRadius.circular(6), border: Border.all(color: k == secili ? t.murekkep : kenar, width: k == secili ? 2 : 1)),
                      child: basamak(k) == 0 ? null : FittedBox(fit: BoxFit.scaleDown, child: Text('%${cozum[k]!.yuzde}', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: uzerineYazi(_renk(t, basamak(k)))))),
                    ),
                  ),
                ),
              ),
          ]);
        }),
        const SizedBox(height: 14),
        ExcludeSemantics(
          child: Wrap(spacing: 14, runSpacing: 6, children: [
            for (var i = 0; i < 6; i++)
              Row(mainAxisSize: MainAxisSize.min, children: [
                Container(width: 14, height: 14, decoration: BoxDecoration(color: _renk(t, i), borderRadius: BorderRadius.circular(3), border: Border.all(color: kenar))),
                const SizedBox(width: 6),
                Flexible(child: Text(kIsiAdlari[i], style: TextStyle(color: t.murekkep2, fontSize: 13))),
              ]),
          ]),
        ),
        const SizedBox(height: 12),
        if (secili == null)
          Text('Her kare bir konu. Adını görmek ve soru çözmek için bir kareye dokun.', style: not)
        else ...[
          Semantics(liveRegion: true, child: Text('$secili · ${bilgi(secili)}', key: const ValueKey('isi-secili'), style: const TextStyle(fontWeight: FontWeight.w700, height: 1.35))),
          const SizedBox(height: 8),
          AkeDugme('Bu konudan çöz', key: const ValueKey('isi-coz'), kompakt: true, genis: false, basinca: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: widget.model, ders: ders, konu: secili)))),
        ],
      ]),
    );
  }
}

/// Karenin zemininde okunur yazı (WCAG en az 4,5:1): önce tasarımın mürekkebi, yetmezse beyaz, orta tonlarda siyah. Siyah/beyaz ikilisi her zeminde en az 4,58:1 verir.
Color uzerineYazi(Color zemin) {
  double oran(Color a) {
    final x = a.computeLuminance(), y = zemin.computeLuminance();
    return x > y ? (x + .05) / (y + .05) : (y + .05) / (x + .05);
  }

  return const [AkeTok.murekkepSabit, Color(0xFFFFFFFF), Color(0xFF000000)].firstWhere((r) => oran(r) >= 4.5);
}

/// Türkçe alfabe sırası (site `localeCompare(…, "tr")`).
int _trSira(String a, String b) {
  const alfabe = 'aâbcçdefgğhıiîjklmnoöpqrsştuûüvwxyz';
  String kucuk(String s) => s.replaceAll('I', 'ı').replaceAll('İ', 'i').toLowerCase();
  final x = kucuk(a), y = kucuk(b);
  int sira(String c) {
    final i = alfabe.indexOf(c);
    return i < 0 ? c.codeUnitAt(0) - 1000 : i;
  }

  for (var i = 0; i < x.length && i < y.length; i++) {
    final f = sira(x[i]) - sira(y[i]);
    if (f != 0) return f;
  }
  return x.length - y.length;
}
