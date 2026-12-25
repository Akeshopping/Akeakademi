import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart' show rootBundle;

import 'api.dart';
import 'oturum_deposu.dart';

/// Tekrar kartları · hesaptaki `cards` belgesi (site ile aynı): {cards: {kimlik: {b: kutu 0–5, due: ms}}, myCards: [{id, f, b}]}.
/// Kural (tests/ortak/kart.json): bilinen kart bir üst kutuya çıkar ve 1, 2, 4, 8, 16 gün sonra döner; bilinmeyen 1. kutuya iner, 10 dakika sonra döner.
const List<int> kKutuGunleri = [0, 1, 2, 4, 8, 16];
const int kGunMs = 86400000;
const int kTekrarMs = 600000;
const int kYeniKart = 15; // bir turda en çok yeni kart
const int kSerbestKart = 20; // vakti gelen ve yeni kart yoksa
const String kBenimDeste = 'mine';

class KartDurumu {
  final int kutu;
  final int vade;
  const KartDurumu(this.kutu, this.vade);

  static KartDurumu? ham(Object? v) => v is Map && v['due'] is num ? KartDurumu((v['b'] is num ? (v['b'] as num).toInt() : 0).clamp(0, 5).toInt(), (v['due'] as num).toInt()) : null;

  KartDurumu notla(bool biliyor, int simdi) {
    if (!biliyor) return KartDurumu(1, simdi + kTekrarMs);
    final k = math.min(5, kutu + 1);
    return KartDurumu(k, simdi + kKutuGunleri[k] * kGunMs);
  }

  /// Kartın en son ne zaman çalışıldığı, tekrar tarihinden geri hesaplanır (site ve sunucudaki `kartZamani` ile aynı). İki cihazdan en son çalışılan kalır.
  int calisildi(int simdi) => kutu == 1 && vade - kTekrarMs <= simdi ? vade - kTekrarMs : vade - kKutuGunleri[kutu] * kGunMs;
}

class Kart {
  final String id;
  final String on;
  final String arka;
  const Kart(this.id, this.on, this.arka);
}

class Deste {
  final String id;
  final String ad;
  final List<Kart> kartlar;
  const Deste(this.id, this.ad, this.kartlar);
}

/// Sitedeki hazır desteler (assets/kartlar/desteler.json, mobile/tool/kart_uret.mjs üretir). Kimlik = deste + sıra numarası.
List<Deste> desteleriCoz(String json) => [
      for (final d in (jsonDecode(json) as List).cast<Map<String, dynamic>>())
        Deste(d['id'] as String, d['ad'] as String, [
          for (final (i, k) in (d['kartlar'] as List).cast<List<dynamic>>().indexed) Kart('${d['id']}:$i', k[0] as String, k[1] as String),
        ]),
    ];
Future<List<Deste>>? _hazir;
Future<List<Deste>> hazirDesteler() => _hazir ??= rootBundle.loadString('assets/kartlar/desteler.json').then(desteleriCoz);

/// Hesaptan okunan kart belgesi. Bozuk kayıt atlanır, uydurulmaz.
Map<String, KartDurumu> kartDurumlari(Object? belge) {
  final m = belge is Map ? belge['cards'] : null;
  final r = <String, KartDurumu>{};
  if (m is Map) {
    m.forEach((k, v) {
      final d = KartDurumu.ham(v);
      if (d != null) r['$k'] = d;
    });
  }
  return r;
}

Deste _benimDeste(Object? belge) {
  final l = belge is Map ? belge['myCards'] : null;
  return Deste(kBenimDeste, 'Benim kartlarım', [
    if (l is List)
      for (final e in l)
        if (e is Map && e['id'] != null && e['f'] is String && e['b'] is String) Kart('m:${e['id']}', e['f'] as String, e['b'] as String),
  ]);
}

/// Bir turun kart sırası: vakti gelenler + en çok 15 yeni kart; ikisi de yoksa karışık 20 kart (site `deckStart`).
List<String> turKartlari(Deste d, Map<String, KartDurumu> durum, int simdi, math.Random r) {
  final vakti = [for (final k in d.kartlar) if (durum[k.id] case final s? when s.vade <= simdi) k.id];
  final yeni = [for (final k in d.kartlar) if (!durum.containsKey(k.id)) k.id]..shuffle(r);
  final l = [...vakti, ...yeni.take(kYeniKart)];
  return l.isNotEmpty ? l : ([for (final k in d.kartlar) k.id]..shuffle(r)).take(kSerbestKart).toList();
}

enum KartKaydi { tamam, bekliyor }

/// Kart belgesinin okuyup yazan tek yeri. Her not önce CİHAZA yazılır, sonra hesaba işlenir: bağlantı koparsa ya da uygulama kapanırsa çalışma kaybolmaz.
/// Hesaba yazma koşulludur; araya başka cihaz girdiyse belge yeniden okunur ve her kartta en son çalışılan durum kalır.
class KartDeposu extends ChangeNotifier {
  final AkeApi api;
  final AyarDeposu ayar;
  final String hesapId;
  final DateTime Function() saat;
  KartDeposu({required this.api, required this.ayar, required this.hesapId, required this.saat});

  Map<String, KartDurumu> durum = const {};
  Deste benim = const Deste(kBenimDeste, 'Benim kartlarım', []);
  Map<String, KartDurumu> _bekleyen = {};
  List<Map<String, String>> _yeniKartlar = [];
  bool _yuklendi = false;
  Future<void> _kuyruk = Future<void>.value();

  String get _anahtar => 'kart_bekleyen_$hesapId'; // hesaba bağlı: başka hesabın çalışması hiçbir zaman karışmaz
  int get _simdi => saat().millisecondsSinceEpoch;
  KartKaydi get kayit => _bekleyen.isEmpty && _yeniKartlar.isEmpty ? KartKaydi.tamam : KartKaydi.bekliyor;
  int get vaktiGelen => durum.values.where((k) => k.vade <= _simdi).length;

  Future<void> _yerelOku() async {
    if (_yuklendi) return;
    try {
      final j = jsonDecode(await ayar.oku(_anahtar) ?? '{}');
      if (j is Map) {
        _bekleyen = {...kartDurumlari(j), ..._bekleyen};
        final y = j['yeni'];
        if (y is List) _yeniKartlar = [for (final e in y) if (e is Map) {'id': '${e['id']}', 'f': '${e['f']}', 'b': '${e['b']}'}, ..._yeniKartlar];
      }
    } catch (_) {
      // bozuk yerel kayıt: hesaptaki belge geçerlidir
    }
    _yuklendi = true;
  }

  Future<void> _yerelYaz() async {
    try {
      await ayar.yaz(_anahtar, jsonEncode({'cards': {for (final e in _bekleyen.entries) e.key: {'b': e.value.kutu, 'due': e.value.vade}}, 'yeni': _yeniKartlar}));
    } catch (_) {}
  }

  KartDurumu _son(KartDurumu? hesap, KartDurumu burada) => hesap != null && hesap.calisildi(_simdi) > burada.calisildi(_simdi) ? hesap : burada;

  void _uygula(Object? belge) {
    final h = kartDurumlari(belge), b = _benimDeste(belge), var_ = {for (final k in b.kartlar) k.id};
    durum = {...h, for (final e in _bekleyen.entries) e.key: _son(h[e.key], e.value)};
    benim = Deste(b.id, b.ad, [...b.kartlar, for (final y in _yeniKartlar) if (!var_.contains('m:${y['id']}')) Kart('m:${y['id']}', y['f']!, y['b']!)]);
    notifyListeners();
  }

  /// Hesaptan okur. Okunamazsa hata fırlatır (ekran "kart yok" demez).
  Future<void> oku() async {
    await _yerelOku();
    final (alanlar, _) = await api.veriOkuSurumlu();
    _uygula(alanlar['cards']);
    if (kayit == KartKaydi.bekliyor) unawaited(esitle());
  }

  /// Cihazda bekleyen çalışma varsa hesaba yollar; yoksa istek atmaz.
  Future<void> bekleyeniGonder() async {
    await _yerelOku();
    if (kayit == KartKaydi.bekliyor) await esitle();
  }

  Future<void> notla(String id, bool biliyor) async {
    await _yerelOku();
    final y = (durum[id] ?? const KartDurumu(0, 0)).notla(biliyor, _simdi);
    _bekleyen[id] = y;
    durum = {...durum, id: y};
    await _yerelYaz();
    notifyListeners();
    unawaited(esitle());
  }

  Future<void> kartEkle(String on, String arka) async {
    await _yerelOku();
    final id = '${_simdi.toRadixString(36)}${math.Random().nextInt(1 << 25).toRadixString(36)}';
    _yeniKartlar = [..._yeniKartlar, {'id': id, 'f': on, 'b': arka}];
    benim = Deste(benim.id, benim.ad, [...benim.kartlar, Kart('m:$id', on, arka)]);
    await _yerelYaz();
    notifyListeners();
    unawaited(esitle());
  }

  /// Bekleyenleri hesaba işler. Sırayla çalışır, hata fırlatmaz; yazılamayan cihazda kalır ve sonraki okumada ya da notta yeniden denenir.
  Future<void> esitle() => _kuyruk = _kuyruk.then((_) => _esitle()).catchError((Object _) {});

  Future<void> _esitle() async {
    for (var deneme = 0; deneme < 5 && kayit == KartKaydi.bekliyor; deneme++) {
      if (api.hesapId != null && api.hesapId != hesapId) return; // başka hesaba geçildi
      final gonder = Map.of(_bekleyen), yeni = [..._yeniKartlar];
      final (alanlar, u) = await api.veriOkuSurumlu();
      final belge = alanlar['cards'] is Map ? Map<String, dynamic>.from(alanlar['cards'] as Map) : <String, dynamic>{};
      final kartlar = belge['cards'] is Map ? Map<String, dynamic>.from(belge['cards'] as Map) : <String, dynamic>{};
      final benimkiler = belge['myCards'] is List ? List<dynamic>.of(belge['myCards'] as List) : <dynamic>[];
      gonder.forEach((id, k) {
        final h = KartDurumu.ham(kartlar[id]);
        if (identical(_son(h, k), k)) kartlar[id] = {if (kartlar[id] is Map) ...Map<String, dynamic>.from(kartlar[id] as Map), 'b': k.kutu, 'due': k.vade};
      });
      final var_ = {for (final e in benimkiler) if (e is Map) '${e['id']}'};
      benimkiler.addAll([for (final y in yeni) if (!var_.contains(y['id'])) y]);
      final son = {'cards': kartlar, 'myCards': benimkiler};
      try {
        await api.veriYaz('cards', son, u['cards'] ?? 0);
      } on ApiHata catch (e) {
        if (e.tur == HataTuru.cakisma && e.kod == 'eski') continue;
        return;
      }
      // Yazma sürerken aynı karta yeni not verildiyse o not bekleyende kalır.
      gonder.forEach((id, k) {
        if (identical(_bekleyen[id], k)) _bekleyen.remove(id);
      });
      final giden = {for (final y in yeni) y['id']};
      _yeniKartlar = [for (final y in _yeniKartlar) if (!giden.contains(y['id'])) y];
      await _yerelYaz();
      _uygula(son);
    }
  }
}
