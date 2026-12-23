import 'api.dart';
import 'ilerleme.dart';

/// Hesaptaki yanlış defteri (`mistakes` belgesi) · site index.html "Tekrar" sayfasıyla aynı belge ve aynı kural:
/// yanlış ya da boş bırakılan soru girer; 1, 3 ve 7 gün arayla üç doğru tekrar "öğrenildi" yapar.
/// Yanlışları deftere SUNUCU ekler (lib/yanlis-defteri.js, ilerleme işlemiyle birlikte); uygulama yalnız okur ve "öğrendim" işaretini yazar.
const int kTekrarHedef = 3;

/// Bir oturumda en çok bu kadar yanlış yeniden çözülür (site ve sunucu sınırı).
const int kTekrarEnCok = 30;

/// Eğitmen kararı bekleyen sorular (tek kaynak: fabrika/karantina.json; tests/mobil-karantina.test.mjs ikisini eşler). Site gibi defterde gösterilmez.
final Set<String> karantinaSorulari = {for (var i = 1; i <= 20; i++) 'AKE-MAT-200-YKS-${i.toString().padLeft(3, '0')}'};

String _gun(DateTime d) => '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

class YanlisKaydi {
  final String id;
  final String ders;
  final String konu;
  final String? paragraf;
  final String metin;
  final List<String> secenekler;
  final int dogruSecenek;
  final String aciklama;
  final int kac; // kaç kez yanlış ya da boş
  final int sonSecim; // -1 = boş
  final int tekrarDogru; // tekrarda doğru sayısı (0-3)
  final bool ogrenildi;
  final int tarihMs;
  final String tekrarGunu; // yyyy-MM-dd
  /// Sitede üretilen (bankada olmayan) soru: sunucudan yeniden açılamaz, yalnız çözümü okunur.
  final bool uretilmis;
  const YanlisKaydi({
    required this.id,
    required this.ders,
    required this.konu,
    required this.paragraf,
    required this.metin,
    required this.secenekler,
    required this.dogruSecenek,
    required this.aciklama,
    required this.kac,
    required this.sonSecim,
    required this.tekrarDogru,
    required this.ogrenildi,
    required this.tarihMs,
    required this.tekrarGunu,
    required this.uretilmis,
  });

  /// Bozuk ya da eksik kayıt null döner (ekran uydurma satır göstermez).
  static YanlisKaydi? ham(String id, Object? v) {
    if (v is! Map || v['q'] is! Map || karantinaSorulari.contains(id)) return null;
    final m = Map<String, dynamic>.from(v), q = Map<String, dynamic>.from(m['q'] as Map);
    int i(Object? x, [int yok = 0]) => x is num ? x.toInt() : yok;
    final o = [for (final e in (q['o'] is List ? q['o'] as List : const [])) '$e'];
    final a = i(q['a'], -1);
    if (q['q'] is! String || a < 0 || a >= o.length) return null;
    final ts = i(m['ts']);
    return YanlisKaydi(
      id: id,
      ders: '${q['s'] ?? ''}',
      konu: '${q['t'] ?? ''}',
      paragraf: q['p'] is String && (q['p'] as String).isNotEmpty ? q['p'] as String : null,
      metin: q['q'] as String,
      secenekler: o,
      dogruSecenek: a,
      aciklama: q['x'] is String ? q['x'] as String : '',
      kac: i(m['n'], 1),
      sonSecim: i(m['last'], -1),
      tekrarDogru: i(m['ok']).clamp(0, kTekrarHedef).toInt(),
      ogrenildi: m['learned'] == true,
      tarihMs: ts,
      tekrarGunu: m['dk'] is String ? m['dk'] as String : _gun(DateTime.fromMillisecondsSinceEpoch(ts)),
      uretilmis: q['gen'] != null || '${q['src'] ?? ''}' == 'ai',
    );
  }

  /// Bugün (ya da daha önce) tekrar zamanı geldi mi.
  bool vakti(DateTime simdi) => !ogrenildi && tekrarGunu.compareTo(_gun(simdi)) <= 0;

  /// Bugün doğru tekrar edildi mi: sunucu ve site doğru tekrarda sıradaki günü o günden 3 ya da 7 gün sonraya koyar.
  bool bugunTekrarEdildi(DateTime simdi) =>
      !ogrenildi && (tekrarDogru == 1 || tekrarDogru == 2) && tekrarGunu == _gun(DateTime(simdi.year, simdi.month, simdi.day + (tekrarDogru == 1 ? 3 : 7)));

  /// "Bugün tekrar" · "Yarın" · "5 gün sonra"
  String tekrarEtiketi(DateTime simdi) {
    if (vakti(simdi)) return 'Bugün tekrar';
    final d = DateTime.tryParse(tekrarGunu);
    if (d == null) return 'Bugün tekrar';
    final fark = DateTime.utc(d.year, d.month, d.day).difference(DateTime.utc(simdi.year, simdi.month, simdi.day)).inDays;
    return fark == 1 ? 'Yarın' : '$fark gün sonra';
  }
}

/// Belgeden kayıtlar. Tekrar edilecekler: tekrar günü yakın olan önce, eşitse en yeni önce (site ile aynı sıra).
List<YanlisKaydi> yanlisKayitlari(Object? belge) {
  final m = belge is Map ? belge['mistakes'] : null;
  if (m is! Map) return const [];
  final r = <YanlisKaydi>[];
  m.forEach((k, v) {
    final y = YanlisKaydi.ham('$k', v);
    if (y != null) r.add(y);
  });
  return r..sort((a, b) => a.tekrarGunu != b.tekrarGunu ? a.tekrarGunu.compareTo(b.tekrarGunu) : b.tarihMs.compareTo(a.tarihMs));
}

class DefterDeposu {
  final AkeApi api;
  final IlerlemeSenkron senkron;
  DefterDeposu(this.api, this.senkron);

  /// Önce bekleyen cevaplar sunucuya işlenir (yeni yanlışlar deftere girsin), sonra defter okunur.
  Future<List<YanlisKaydi>> oku() async {
    await senkron.bosalt();
    final (alanlar, _) = await api.veriOkuSurumlu();
    return yanlisKayitlari(alanlar['mistakes']);
  }

  /// "Öğrendim" işaretini koyar ya da geri alır. Belge her denemede yeniden okunur: araya giren site/sunucu yazması kaybolmaz;
  /// aynı işlem iki kez gönderilse de sonuç aynıdır. Kayıt bu arada yeniden yanlış yapıldıysa ([kac] değiştiyse) işaret konmaz (false döner).
  Future<bool> ogrenildi(YanlisKaydi y, bool deger) async {
    for (var deneme = 0; deneme < 4; deneme++) {
      final (alanlar, u) = await api.veriOkuSurumlu();
      final belge = alanlar['mistakes'] is Map ? Map<String, dynamic>.from(alanlar['mistakes'] as Map) : <String, dynamic>{};
      final m = belge['mistakes'] is Map ? Map<String, dynamic>.from(belge['mistakes'] as Map) : <String, dynamic>{};
      final k = m[y.id];
      if (k is! Map || (k['n'] is num ? (k['n'] as num).toInt() : 1) != y.kac) return false;
      if ((k['learned'] == true) == deger) return true;
      m[y.id] = Map<String, dynamic>.from(k)..['learned'] = deger;
      belge['mistakes'] = m;
      try {
        await api.veriYaz('mistakes', belge, u['mistakes'] ?? 0);
        return true;
      } on ApiHata catch (e) {
        if (e.tur == HataTuru.cakisma && e.kod == 'eski' && deneme < 3) continue;
        rethrow;
      }
    }
    return false;
  }
}
