/// Premium çalışma analizi ve 7 günlük rota (sunucu hesaplar; istemci yalnız gösterir, hiçbir değer uydurmaz).
/// Sözleşme: lib/premium.js · GET /api/soru/analiz, GET /api/soru/rota, POST /api/soru/rota-yenile.
Map<String, dynamic> _m(Object? v) => v is Map ? Map<String, dynamic>.from(v) : <String, dynamic>{};
List<Map<String, dynamic>> _l(Object? v) => v is List ? [for (final e in v) if (e is Map) Map<String, dynamic>.from(e)] : <Map<String, dynamic>>[];
int _i(Object? v) => v is num ? v.toInt() : 0;
int? _in(Object? v) => v is num ? v.toInt() : null;
double _d(Object? v) => v is num ? v.toDouble() : 0;

class KonuAnalizi {
  final String ders, konu, neden;
  final int dogru, yanlis, cozulen, yuzde, buYuzde, oncekiYuzde, tekrarYanlis;
  final int? degisim; // yüzde puanı; iki hafta da yeterli cevap yoksa null (uydurma yok)
  const KonuAnalizi({required this.ders, required this.konu, required this.neden, required this.dogru, required this.yanlis, required this.cozulen, required this.yuzde, required this.buYuzde, required this.oncekiYuzde, required this.tekrarYanlis, required this.degisim});
  factory KonuAnalizi.fromJson(Map<String, dynamic> j) => KonuAnalizi(
        ders: '${j['ders'] ?? ''}',
        konu: '${j['konu'] ?? ''}',
        neden: '${j['neden'] ?? ''}',
        dogru: _i(j['dogru']),
        yanlis: _i(j['yanlis']),
        cozulen: _i(j['cozulen']),
        yuzde: _i(j['yuzde']),
        buYuzde: _i(_m(j['buHafta'])['yuzde']),
        oncekiYuzde: _i(_m(j['oncekiHafta'])['yuzde']),
        tekrarYanlis: _i(j['tekrarYanlis']),
        degisim: _in(j['degisim']),
      );
}

class DenemeDersi {
  final String ders;
  final int dogru, yanlis, bos;
  final double net;
  const DenemeDersi(this.ders, this.dogru, this.yanlis, this.bos, this.net);
}

class DenemeAnalizi {
  final String tarih;
  final int dogru, yanlis, bos;
  final double net;
  final List<DenemeDersi> dersler;
  final List<(String ders, String konu, int yanlis)> enZayifKonular;
  const DenemeAnalizi(this.tarih, this.dogru, this.yanlis, this.bos, this.net, this.dersler, this.enZayifKonular);
}

class Analiz {
  final int cevap, dogru, yanlis, pencereGun;
  final bool yeterli;
  final List<KonuAnalizi> dersler, zayifKonular;
  final KonuAnalizi? devam;
  final List<DenemeAnalizi> denemeler;
  final ({double sonNet, double oncekiNet, double fark})? denemeDegisim;
  const Analiz({required this.cevap, required this.dogru, required this.yanlis, required this.pencereGun, required this.yeterli, required this.dersler, required this.zayifKonular, required this.devam, required this.denemeler, required this.denemeDegisim});
  factory Analiz.fromJson(Map<String, dynamic> j) {
    final zayif = [for (final k in _l(j['zayifKonular'])) KonuAnalizi.fromJson(k)];
    final dv = _m(j['devam']);
    final dd = j['denemeDegisim'] is Map ? _m(j['denemeDegisim']) : null;
    return Analiz(
      cevap: _i(j['cevap']),
      dogru: _i(j['dogru']),
      yanlis: _i(j['yanlis']),
      pencereGun: _i(j['pencereGun']),
      yeterli: j['yeterli'] == true,
      dersler: [for (final k in _l(j['dersler'])) KonuAnalizi.fromJson(k)],
      zayifKonular: zayif,
      devam: dv.isEmpty ? null : zayif.where((k) => k.ders == '${dv['ders']}' && k.konu == '${dv['konu']}').firstOrNull,
      denemeler: [
        for (final d in _l(j['denemeler']))
          DenemeAnalizi('${d['tarih'] ?? ''}', _i(d['dogru']), _i(d['yanlis']), _i(d['bos']), _d(d['net']), [
            for (final x in _l(d['dersler'])) DenemeDersi('${x['ders'] ?? ''}', _i(x['dogru']), _i(x['yanlis']), _i(x['bos']), _d(x['net']))
          ], [
            for (final x in _l(d['enZayifKonular'])) ('${x['ders'] ?? ''}', '${x['konu'] ?? ''}', _i(x['yanlis']))
          ]),
      ],
      denemeDegisim: dd == null ? null : (sonNet: _d(dd['sonNet']), oncekiNet: _d(dd['oncekiNet']), fark: _d(dd['fark'])),
    );
  }
}

class RotaGorevi {
  final String id, tur, ders, konu, neden, tarih;
  final int gun, adet, yapilan;
  final bool bugun, bitti;
  /// Sunucu: bu konuda bankada yeterli farklı soru yok; görev sayıma girmez, Başla gösterilmez.
  final bool yeterliSoruYok;
  const RotaGorevi({required this.id, required this.tur, required this.ders, required this.konu, required this.neden, required this.tarih, required this.gun, required this.adet, required this.yapilan, required this.bugun, required this.bitti, this.yeterliSoruYok = false});
  factory RotaGorevi.fromJson(Map<String, dynamic> j) => RotaGorevi(
        id: '${j['id'] ?? ''}',
        tur: '${j['tur'] ?? ''}',
        ders: '${j['ders'] ?? ''}',
        konu: '${j['konu'] ?? ''}',
        neden: '${j['neden'] ?? ''}',
        tarih: '${j['tarih'] ?? ''}',
        gun: _i(j['gun']),
        adet: _i(j['adet']),
        yapilan: _i(j['yapilan']),
        bugun: j['bugun'] == true,
        bitti: j['bitti'] == true,
        yeterliSoruYok: j['yeterliSoruYok'] == true,
      );
}

class Rota {
  final String baslangic;
  final int gunNo, tamam, toplam;
  final bool suresiDoldu;
  final List<RotaGorevi> gorevler;
  final ({int tamam, int toplam})? onceki;
  const Rota({required this.baslangic, required this.gunNo, required this.tamam, required this.toplam, required this.suresiDoldu, required this.gorevler, required this.onceki});
  factory Rota.fromJson(Map<String, dynamic> j) {
    final o = j['onceki'] is Map ? _m(j['onceki']) : null;
    return Rota(
      baslangic: '${j['baslangic'] ?? ''}',
      gunNo: _i(j['gunNo']),
      tamam: _i(j['tamam']),
      toplam: _i(j['toplam']),
      suresiDoldu: j['suresiDoldu'] == true,
      gorevler: [for (final g in _l(j['gorevler'])) RotaGorevi.fromJson(g)],
      onceki: o == null ? null : (tamam: _i(o['tamam']), toplam: _i(o['toplam'])),
    );
  }
}

/// GET /rota yanıtı: rota yoksa [rota] null; [yeterli] rota için yeterli veri olup olmadığını söyler.
class RotaYaniti {
  final Rota? rota;
  final bool yeterli;
  final int gerekenCevap, gerekenFarkli;
  /// Rota yokken öğrencinin şu anki durumu (sunucu söylerse): çözülmüş cevap ve farklı soru sayısı; bilinmiyorsa null.
  final int? cevap, farkliSoru;
  const RotaYaniti(this.rota, this.yeterli, this.gerekenCevap, [this.gerekenFarkli = 15, this.cevap, this.farkliSoru]);
  factory RotaYaniti.fromJson(Map<String, dynamic> j) => RotaYaniti(j['rota'] is Map ? Rota.fromJson(_m(j['rota'])) : null, j['yeterli'] == true, _i(j['gerekenCevap']) == 0 ? 20 : _i(j['gerekenCevap']), _i(j['gerekenFarkli']) == 0 ? 15 : _i(j['gerekenFarkli']),
      j['cevap'] is num ? _i(j['cevap']) : null, j['farkliSoru'] is num ? _i(j['farkliSoru']) : null);
}
