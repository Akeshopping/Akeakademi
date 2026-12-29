import 'sik_sira.dart';

/// Sunucu yanıtlarının tipli karşılıkları. Cevap anahtarı yalnızca CEVAPLANDIKTAN sonra gelir; Soru modelinde doğru şık alanı yoktur.
class Kullanici {
  final String id;
  final String eposta;
  final String ad;
  const Kullanici({required this.id, required this.eposta, required this.ad});
  factory Kullanici.fromJson(Map<String, dynamic> j) =>
      Kullanici(id: '${j['id'] ?? ''}', eposta: '${j['eposta'] ?? ''}', ad: '${j['ad'] ?? ''}');
}

class Soru {
  final String id;
  final String ders;
  final String konu;
  final int zorluk;
  final String? paragraf;
  final String metin;
  final List<String> secenekler; // ÖZGÜN sıra: seçim, cevap ve puanlama hep bu numaralarla
  /// Sunucunun `ks` işareti: şıkları karıştırılabilir. Yoksa (eski sunucu, belirsiz soru) sıra özgündür.
  final bool karisir;
  /// Ekrandaki sıra: sira[ekrandaki yer] = özgün şık numarası.
  final List<int> sira;
  const Soru({
    required this.id,
    required this.ders,
    required this.konu,
    required this.zorluk,
    required this.paragraf,
    required this.metin,
    required this.secenekler,
    this.karisir = false,
    this.sira = kOzgunSira,
  });
  /// Aynı soru, bu oturumun şık sırasıyla.
  Soru oturumda(String oturum) =>
      Soru(id: id, ders: ders, konu: konu, zorluk: zorluk, paragraf: paragraf, metin: metin, secenekler: secenekler, karisir: karisir, sira: sikSirasi(karisir && secenekler.length == 5, '$oturum|$id'));
  /// Özgün şık numarasının ekranda gördüğü harf.
  String harf(int ozgun) => const ['A', 'B', 'C', 'D', 'E'][sira.indexOf(ozgun)];
  factory Soru.fromJson(Map<String, dynamic> j) {
    final o = (j['o'] as List? ?? const []).map((e) => '$e').toList();
    if (o.length != 5 || j['q'] is! String) {
      throw const FormatException('Bozuk soru');
    }
    return Soru(
      id: '${j['id']}',
      ders: '${j['s']}',
      konu: '${j['t']}',
      zorluk: (j['d'] is num) ? (j['d'] as num).toInt() : 2,
      paragraf: (j['p'] is String && (j['p'] as String).isNotEmpty) ? j['p'] as String : null,
      metin: j['q'] as String,
      secenekler: o,
      karisir: j['ks'] == 1,
    );
  }
}

class OturumYaniti {
  final String oturum;
  final String mod;
  final int adet;
  final List<Soru> sorular;
  final bool sinirsiz;
  final int? kotaKalan;
  final int? sureDk; // deneme süresi (dk, 0 = süresiz); sunucuda saklanır, yoksa null (eski sunucu/pratik)
  const OturumYaniti({
    required this.oturum,
    required this.mod,
    required this.adet,
    required this.sorular,
    required this.sinirsiz,
    required this.kotaKalan,
    this.sureDk,
  });
  factory OturumYaniti.fromJson(Map<String, dynamic> j) {
    final kota = j['kota'] is Map ? Map<String, dynamic>.from(j['kota'] as Map) : const <String, dynamic>{};
    final sorular = <Soru>[];
    for (final s in (j['sorular'] as List? ?? const [])) {
      try {
        sorular.add(Soru.fromJson(Map<String, dynamic>.from(s as Map)).oturumda('${j['oturum']}'));
      } on FormatException {
        // bozuk soru atlanır
      }
    }
    return OturumYaniti(
      oturum: '${j['oturum']}',
      mod: '${j['mod']}',
      adet: (j['adet'] is num) ? (j['adet'] as num).toInt() : sorular.length,
      sorular: sorular,
      sinirsiz: kota['sinirsiz'] == true,
      kotaKalan: kota['kalan'] is num ? (kota['kalan'] as num).toInt() : null,
      sureDk: (j['sure'] is num) ? (j['sure'] as num).toInt() : null,
    );
  }
}

/// Devam eden oturumda daha önce verilmiş bir cevap. Pratikte doğru/anahtar/açıklama sunucudan gelir (öğrenci o cevabı zaten görmüştü);
/// sınavda yalnız seçim gelir (anahtar bitişe kadar yok).
class DevamCevap {
  final String soru;
  final int secim;
  final bool? dogru;
  final int? dogruSecenek;
  final String? aciklama;
  const DevamCevap({required this.soru, required this.secim, this.dogru, this.dogruSecenek, this.aciklama});
  factory DevamCevap.fromJson(Map<String, dynamic> j) => DevamCevap(
        soru: '${j['soru']}',
        secim: (j['secim'] as num).toInt(),
        dogru: j['dogru'] is bool ? j['dogru'] as bool : null,
        dogruSecenek: j['a'] is num ? (j['a'] as num).toInt() : null,
        aciklama: j['x'] is String && (j['x'] as String).isNotEmpty ? j['x'] as String : null,
      );
  CevapSonucu? get sonuc => dogru == null || dogruSecenek == null ? null : CevapSonucu(dogru: dogru!, dogruSecenek: dogruSecenek!, aciklama: aciklama);
}

/// POST /api/soru/devam yanıtı: aynı sunucu oturumu + verilmiş cevaplar. Süre sunucu saatine göre (cihaz saati farkı etkilemesin).
class DevamYaniti {
  final OturumYaniti oturum;
  final List<DevamCevap> cevaplar;
  final int? simdi;
  final int? olusturma;
  const DevamYaniti({required this.oturum, required this.cevaplar, this.simdi, this.olusturma});
  factory DevamYaniti.fromJson(Map<String, dynamic> j) {
    final c = <DevamCevap>[];
    for (final e in (j['cevaplar'] as List? ?? const [])) {
      try {
        c.add(DevamCevap.fromJson(Map<String, dynamic>.from(e as Map)));
      } catch (_) {
        // bozuk satır atlanır
      }
    }
    return DevamYaniti(
      oturum: OturumYaniti.fromJson(j),
      cevaplar: c,
      simdi: j['simdi'] is num ? (j['simdi'] as num).toInt() : null,
      olusturma: j['olusturma'] is num ? (j['olusturma'] as num).toInt() : null,
    );
  }

  /// Oturum açıldığından beri geçen saniye (sunucu saatiyle); bilinmiyorsa 0.
  int get gecenSn => (simdi != null && olusturma != null) ? ((simdi! - olusturma!) ~/ 1000).clamp(0, 1 << 30).toInt() : 0;
}

/// GET /api/soru/acik satırı: "Kaldığın yerden devam et" kartı için.
class AcikOturum {
  final String oturum;
  final String mod; // practice | exam
  final int adet;
  final int cevaplanan;
  const AcikOturum({required this.oturum, required this.mod, required this.adet, required this.cevaplanan});
  bool get sinav => mod == 'exam';
  factory AcikOturum.fromJson(Map<String, dynamic> j) => AcikOturum(
        oturum: '${j['oturum']}',
        mod: '${j['mod']}',
        adet: (j['adet'] as num?)?.toInt() ?? 0,
        cevaplanan: (j['cevaplanan'] as num?)?.toInt() ?? 0,
      );
}

class CevapSonucu {
  final bool dogru;
  final int dogruSecenek;
  final String? aciklama;
  const CevapSonucu({required this.dogru, required this.dogruSecenek, required this.aciklama});
  factory CevapSonucu.fromJson(Map<String, dynamic> j) => CevapSonucu(
        dogru: j['dogru'] == true,
        dogruSecenek: (j['a'] is num) ? (j['a'] as num).toInt() : -1,
        aciklama: j['x'] is String && (j['x'] as String).isNotEmpty ? j['x'] as String : null,
      );
}

/// Bitişte sunucunun döndüğü soru satırı. Sınav (deneme) cevap anahtarı yalnız BURADA, oturum bittikten sonra gelir.
class SonucSatir {
  final String id;
  final int? secim;
  final int? dogruSecenek;
  final String? aciklama;
  final bool? dogru;
  const SonucSatir({required this.id, required this.secim, required this.dogruSecenek, required this.aciklama, required this.dogru});
  factory SonucSatir.fromJson(Map<String, dynamic> j) => SonucSatir(
        id: '${j['id']}',
        secim: j['secim'] is num ? (j['secim'] as num).toInt() : null,
        dogruSecenek: j['a'] is num ? (j['a'] as num).toInt() : null,
        aciklama: j['x'] is String && (j['x'] as String).isNotEmpty ? j['x'] as String : null,
        dogru: j['dogru'] is bool ? j['dogru'] as bool : null,
      );
}

class OturumSonucu {
  final int dogru;
  final int yanlis;
  final int bos;
  final List<SonucSatir> sorular;
  const OturumSonucu({required this.dogru, required this.yanlis, required this.bos, this.sorular = const []});
  factory OturumSonucu.fromJson(Map<String, dynamic> j) => OturumSonucu(
        dogru: (j['dogru'] as num?)?.toInt() ?? 0,
        yanlis: (j['yanlis'] as num?)?.toInt() ?? 0,
        bos: (j['bos'] as num?)?.toInt() ?? 0,
        sorular: [
          for (final e in (j['sorular'] as List? ?? const []))
            if (e is Map) SonucSatir.fromJson(Map<String, dynamic>.from(e)),
        ],
      );

  /// Site ile aynı net: doğru − yanlış/4 (yüzde bire yuvarlı).
  double get net => ((dogru - yanlis / 4) * 100).round() / 100;
}

/// /api/hesap/ben: paket, AI kullanımı ve ücretsiz haklar (sunucu söyler; istemci hesap yapmaz).
class HesapDurumu {
  final String? plan; // null = paket yok
  final String bitis;
  final int aiMesaj;
  final int aiMesajLimit;
  final int aiGuclu;
  final int aiGucluLimit;
  final bool ucretsizVar;
  final int? kalanSoru;
  final int? kalanDeneme;
  const HesapDurumu({this.plan, this.bitis = '', this.aiMesaj = 0, this.aiMesajLimit = 0, this.aiGuclu = 0, this.aiGucluLimit = 0, this.ucretsizVar = false, this.kalanSoru, this.kalanDeneme});
  bool get paketli => plan != null;
  factory HesapDurumu.fromJson(Map<String, dynamic> j) {
    Map<String, dynamic> m(Object? v) => v is Map ? Map<String, dynamic>.from(v) : <String, dynamic>{};
    int n(Object? v) => v is num ? v.toInt() : 0;
    final paket = j['paket'] is Map ? m(j['paket']) : null;
    final k = m(j['kullanim']), l = m(j['limit']), u = m(j['ucretsiz']);
    return HesapDurumu(
      plan: paket == null ? null : '${paket['plan'] ?? ''}',
      bitis: paket == null ? '' : '${paket['bitis'] ?? ''}',
      aiMesaj: n(k['mesaj']),
      aiMesajLimit: n(l['mesaj']),
      aiGuclu: n(k['guclu']),
      aiGucluLimit: n(l['guclu']),
      ucretsizVar: u.isNotEmpty && u['sinirsiz'] != true,
      kalanSoru: u['kalanSoru'] is num ? n(u['kalanSoru']) : null,
      kalanDeneme: u['kalanDeneme'] is num ? n(u['kalanDeneme']) : null,
    );
  }
}

class SunucuIslemi {
  final String platform, urun, plan, durum, bitis;
  final bool erisim, test;
  const SunucuIslemi(this.platform, this.urun, this.plan, this.durum, this.bitis, this.erisim, this.test);
}

/// /api/hesap/magaza: sunucunun bildiği ürünler (plan/dönem), bu hesap için takma adlar ve hesabın mağaza işlemleri.
class MagazaDurumu {
  final List<(String, String, String)> urunler; // (id, plan, donem)
  final String? kimlikGoogle;
  final String? kimlikApple;
  final List<SunucuIslemi> islemler;
  final HesapDurumu? hesap;

  /// Sunucunun GERÇEK hak ayarları (ortamla değişebilir): {ucretsiz:{soru,deneme}, orta:{mesaj,guclu}, premium:{mesaj,guclu}}. Yoksa ekran rakam yazmaz.
  final Map<String, Map<String, int>> haklar;
  const MagazaDurumu(this.urunler, this.kimlikGoogle, this.kimlikApple, this.islemler, this.hesap, [this.haklar = const {}]);
  factory MagazaDurumu.fromJson(Map<String, dynamic> j) {
    final k = j['hesapKimligi'] is Map ? Map<String, dynamic>.from(j['hesapKimligi'] as Map) : <String, dynamic>{};
    return MagazaDurumu(
      [for (final u in (j['urunler'] is List ? j['urunler'] as List : const [])) if (u is Map) ('${u['id']}', '${u['plan']}', '${u['donem']}')],
      k['google'] == null ? null : '${k['google']}',
      k['apple'] == null ? null : '${k['apple']}',
      [
        for (final i in (j['islemler'] is List ? j['islemler'] as List : const []))
          if (i is Map) SunucuIslemi('${i['platform']}', '${i['urun']}', '${i['plan']}', '${i['durum']}', '${i['bitis']}', i['erisim'] == true, i['test'] == true)
      ],
      HesapDurumu.fromJson({'paket': j['paket']}),
      {
        if (j['haklar'] is Map)
          for (final e in (j['haklar'] as Map).entries)
            if (e.value is Map) '${e.key}': {for (final h in (e.value as Map).entries) if (h.value is num) '${h.key}': (h.value as num).toInt()}
      },
    );
  }
}

/// Hesap belgesi + sürümü (koşullu yazma için). [surum] sunucunun `u` değeridir.
class SurumluBelge {
  final Map<String, dynamic> belge;
  final int surum;
  const SurumluBelge(this.belge, this.surum);
}

class Ozet {
  final int toplam;
  /// ders anahtarı → (konu adı → soru sayısı)
  final Map<String, Map<String, int>> konular;
  /// ders → konu → zorluk (1 kolay · 2 orta · 3 zor) → soru sayısı. Sunucu özeti zorluk kırılımı vermediyse boştur (stok bilinmez).
  final Map<String, Map<String, Map<int, int>>> zorlukStoku;
  /// ders → bu hesabın bildirdiği (artık kendisine gelmeyen) soru sayısı. Eski sunucu göndermez: boş kalır.
  final Map<String, int> bildirilen;
  const Ozet({required this.toplam, required this.konular, this.zorlukStoku = const {}, this.bildirilen = const {}});
  factory Ozet.fromJson(Map<String, dynamic> j) {
    final k = <String, Map<String, int>>{};
    final z = <String, Map<String, Map<int, int>>>{};
    final dersler = j['dersler'] is Map ? Map<String, dynamic>.from(j['dersler'] as Map) : const <String, dynamic>{};
    dersler.forEach((ders, v) {
      final konular = (v is Map && v['konular'] is Map) ? Map<String, dynamic>.from(v['konular'] as Map) : const <String, dynamic>{};
      final m = <String, int>{};
      final zm = <String, Map<int, int>>{};
      konular.forEach((konu, kv) {
        final n = (kv is Map && kv['toplam'] is num) ? (kv['toplam'] as num).toInt() : 0;
        if (n > 0) m[konu] = n;
        if (n > 0 && kv is Map && kv['zorluk'] is Map) {
          final d = <int, int>{};
          Map<String, dynamic>.from(kv['zorluk'] as Map).forEach((zk, zv) {
            final zi = int.tryParse(zk);
            if (zi != null && zv is num) d[zi] = zv.toInt();
          });
          if (d.isNotEmpty) zm[konu] = d;
        }
      });
      if (m.isNotEmpty) k[ders] = m;
      if (zm.isNotEmpty) z[ders] = zm;
    });
    return Ozet(toplam: (j['toplam'] as num?)?.toInt() ?? 0, konular: k, zorlukStoku: z, bildirilen: {if (j['bildirilen'] is Map) for (final e in (j['bildirilen'] as Map).entries) if (e.value is num) '${e.key}': (e.value as num).toInt()});
  }
  int dersToplami(String ders) => (konular[ders] ?? const <String, int>{}).values.fold(0, (a, b) => a + b);

  /// Seçime (ders, isteğe bağlı konu, isteğe bağlı zorluk) uyan çözülebilir soru sayısı. Zorluk seçildiyse ve sunucu özeti
  /// o kırılımı vermediyse null (bilinmez); seçimde hiç soru yoksa 0.
  int? stok(String ders, {String? konu, int? zorluk}) {
    final genel = konu == null ? dersToplami(ders) : (konular[ders]?[konu] ?? 0);
    if (genel == 0) return 0;
    if (zorluk == null) return genel;
    final dz = zorlukStoku[ders];
    if (dz == null) return null;
    if (konu != null) {
      final kz = dz[konu];
      return kz == null ? null : (kz[zorluk] ?? 0);
    }
    var t = 0;
    for (final ad in konular[ders]!.keys) {
      final kz = dz[ad];
      if (kz == null) return null;
      t += kz[zorluk] ?? 0;
    }
    return t;
  }
}
