/// Konu anlatımı modelleri (sunucu sözleşmesi: lib/konu-api.js). Ücretli tam metin yalnız erişimi olan hesapta gelir; cevap anahtarı yoklama gönderilince döner.
Map<String, dynamic> _m(Object? v) => v is Map ? Map<String, dynamic>.from(v) : const {};
List<T> _l<T>(Object? v, T Function(Map<String, dynamic>) f) => v is List ? [for (final e in v) if (e is Map) f(Map<String, dynamic>.from(e))] : <T>[];
List<String> _s(Object? v) => v is List ? [for (final e in v) '$e'] : <String>[];

class KonuOzeti {
  final String id, sinav, ders, konu, altKonu, durum;
  final String? etiket, kazanimNotu;
  final int sira;
  final bool tamErisim;
  const KonuOzeti({required this.id, required this.sinav, required this.ders, required this.konu, required this.altKonu, required this.durum, required this.sira, this.etiket, this.kazanimNotu, this.tamErisim = false});
  factory KonuOzeti.fromJson(Map<String, dynamic> j) => KonuOzeti(
        id: '${j['id']}', sinav: '${j['sinav']}', ders: '${j['ders']}', konu: '${j['konu']}', altKonu: '${j['altKonu'] ?? ''}', durum: '${j['durum']}',
        sira: (j['sira'] as num?)?.toInt() ?? 0, etiket: j['etiket'] as String?, kazanimNotu: j['kazanimNotu'] as String?, tamErisim: _m(j['erisim'])['tam'] == true);
}

class KonuDersi {
  final String kod, ad, sinav, bos;
  final int adayKonu, hazir;
  final List<KonuOzeti> konular;
  const KonuDersi({required this.kod, required this.ad, required this.sinav, required this.adayKonu, required this.hazir, required this.konular, required this.bos});
}

/// Sunucunun verdiği erişim açıklaması (ücretsiz özet / her dersin bir tam konusu / Atılım / Premium). Satın alma eylemi YOK; yalnız metin.
class KonuErisimKurali {
  final String baslik, metin, ek;
  final bool sende;
  const KonuErisimKurali({required this.baslik, required this.metin, required this.ek, required this.sende});
  factory KonuErisimKurali.fromJson(Map<String, dynamic> j) => KonuErisimKurali(baslik: '${j['baslik'] ?? ''}', metin: '${j['metin'] ?? ''}', ek: '${j['not'] ?? ''}', sende: j['sende'] == true);
}

class KonuKatalogu {
  final List<KonuDersi> dersler;
  final int toplam, taslak, onayli, yayinda;
  final KonuKilidi? limit;
  final List<KonuErisimKurali> erisim;
  const KonuKatalogu({required this.dersler, required this.toplam, required this.taslak, required this.onayli, required this.yayinda, this.limit, this.erisim = const []});
  factory KonuKatalogu.fromJson(Map<String, dynamic> j) {
    final d = _m(j['dersler']), s = _m(j['sayac']);
    int n(String k) => (s[k] as num?)?.toInt() ?? 0;
    return KonuKatalogu(
      dersler: [
        for (final e in d.entries)
          KonuDersi(kod: e.key, ad: '${_m(e.value)['ad']}', sinav: '${_m(e.value)['sinav']}', adayKonu: (_m(e.value)['adayKonu'] as num?)?.toInt() ?? 0, hazir: (_m(e.value)['hazir'] as num?)?.toInt() ?? 0, bos: '${_m(e.value)['bos'] ?? ''}', konular: _l(_m(e.value)['konular'], KonuOzeti.fromJson))
      ],
      toplam: n('toplam'), taslak: n('taslak'), onayli: n('onayli'), yayinda: n('yayinda'),
      limit: j['limit'] is Map ? KonuKilidi.fromJson(_m(j['limit'])) : null,
      erisim: _l(j['erisimKurallari'], KonuErisimKurali.fromJson));
  }
}

/// Ücretsiz sınır bilgisi. satinAlmaAcik=false iken ekran "Satın al" düğmesi GÖSTERMEZ (yalnız kod girişi).
class KonuKilidi {
  final String mesaj, gerekli;
  final bool satinAlmaAcik, kodVar;
  const KonuKilidi({required this.mesaj, required this.gerekli, required this.satinAlmaAcik, required this.kodVar});
  factory KonuKilidi.fromJson(Map<String, dynamic> j) => KonuKilidi(mesaj: '${j['mesaj'] ?? ''}', gerekli: '${j['gerekli'] ?? ''}', satinAlmaAcik: j['satinAlmaAcik'] == true, kodVar: j['kodVar'] == true);
}

class KonuBolum { final String baslik, govde; const KonuBolum(this.baslik, this.govde); }
class KonuOrnek { final String soru, sonuc; final List<String> adimlar; const KonuOrnek(this.soru, this.adimlar, this.sonuc); }
class KonuHata { final String hata, duzeltme; const KonuHata(this.hata, this.duzeltme); }
class KonuYoklama { final String id, soru; final List<String> secenekler; const KonuYoklama(this.id, this.soru, this.secenekler); }

class KonuTam {
  final KonuOzeti ozet;
  final String kisaMetin;
  final List<String> kisaMaddeler;
  final List<KonuBolum> bolumler;
  final List<KonuOrnek> ornekler;
  final List<KonuHata> hatalar;
  final List<KonuYoklama> yoklama;
  final String tekrarBaslik;
  final int tekrarDakika;
  final List<int> tekrarGunleri;
  final String ilgiliDers;
  const KonuTam({required this.ozet, required this.kisaMetin, required this.kisaMaddeler, this.bolumler = const [], this.ornekler = const [], this.hatalar = const [], this.yoklama = const [], this.tekrarBaslik = '', this.tekrarDakika = 0, this.tekrarGunleri = const [], this.ilgiliDers = ''});
  bool get tamAcik => bolumler.isNotEmpty;
  factory KonuTam.fromJson(Map<String, dynamic> j) {
    final k = _m(j['kisa']), t = _m(j['tam']), tk = _m(j['tekrarAdimi']);
    return KonuTam(
      ozet: KonuOzeti.fromJson(j), kisaMetin: '${k['metin'] ?? ''}', kisaMaddeler: _s(k['maddeler']),
      bolumler: _l(t['bolumler'], (e) => KonuBolum('${e['baslik']}', '${e['govde']}')),
      ornekler: _l(t['ornekler'], (e) => KonuOrnek('${e['soru']}', _l(e['adimlar'], (a) => '${a['metin']}'), '${e['sonuc']}')),
      hatalar: _l(t['yayginHatalar'], (e) => KonuHata('${e['hata']}', '${e['duzeltme']}')),
      yoklama: _l(j['yoklama'], (e) => KonuYoklama('${e['id']}', '${e['soru']}', _s(e['secenekler']))),
      tekrarBaslik: '${tk['baslik'] ?? ''}', tekrarDakika: (tk['sureDk'] as num?)?.toInt() ?? 0, tekrarGunleri: [for (final g in (tk['aralikGun'] as List? ?? const [])) (g as num).toInt()],
      ilgiliDers: '${_m(j['ilgiliSoru'])['ders'] ?? ''}');
  }
}

class YoklamaSonucu {
  final int skor, toplam;
  final List<({bool dogru, int dogruSecenek, String aciklama})> maddeler;
  final String? kisiselMesaj;
  const YoklamaSonucu(this.skor, this.toplam, this.maddeler, this.kisiselMesaj);
  factory YoklamaSonucu.fromJson(Map<String, dynamic> j) {
    final kt = _m(j['kisiselTekrar']);
    return YoklamaSonucu((j['skor'] as num?)?.toInt() ?? 0, (j['toplam'] as num?)?.toInt() ?? 0,
        [for (final e in (j['sonuclar'] as List? ?? const [])) (dogru: _m(e)['dogru'] == true, dogruSecenek: (_m(e)['dogruSecenek'] as num?)?.toInt() ?? 0, aciklama: '${_m(e)['aciklama'] ?? ''}')],
        kt['kilitli'] == true ? '${kt['mesaj'] ?? ''}' : null);
  }
}

/// Konunun "ilgili soru" sayısı (sunucu /ilgili): yalnız konunun kazanımına göre İNCELENEN soru kimliklerinin sayısı; kimlik/gövde/cevap gelmez.
/// Eğitmen kararı kaydı olmadığı için etiket HER ZAMAN "eğitmen incelemesi bekliyor"dur; sunucunun etiketi ne derse desin onaylı gibi gösterilmez.
/// (Onaylı etiketi, karar kaydı gelip sunucu sözleşmesi netleşince AYRI bir değişiklikle eklenecek; tests/egitmen-onay-iddia.test.mjs bu dosyada onay iddiasını yasaklar.)
class KonuIlgili {
  static const bekleyenEtiket = 'Önerilen sorular — eğitmen incelemesi bekliyor';
  final int? uygunSayi;
  const KonuIlgili({this.uygunSayi});
  bool get gorunur => uygunSayi != null;
  String get etiket => bekleyenEtiket;
  factory KonuIlgili.fromJson(Map<String, dynamic> j) => KonuIlgili(uygunSayi: (j['uygunSayi'] as num?)?.toInt());
}

/// Tekrar planı günü (haftanın günü, 0 = Pazartesi … 6 = Pazar): bugün + ilk tekrar aralığı (yoksa ya da 0 ise 1 gün). Pazar(6)+1 → Pazartesi(0). Web `konuPlanGunu` ile aynı kural.
int konuPlanGunu(int bugunIdx, List<int> aralikGun) => (bugunIdx + (aralikGun.isEmpty || aralikGun.first == 0 ? 1 : aralikGun.first)) % 7;

/// Plan görev metni (≤140): başlıkta konu adı yoksa başa eklenir; aynı başlığı taşıyan farklı konular birbirini "zaten planında" diye engellemesin. Şema değişmez. Web `konuPlanMetni` ile aynı.
String konuPlanMetni(String konu, String baslik) {
  final m = konu.isNotEmpty && !baslik.contains(konu) ? '$konu — $baslik' : baslik;
  return m.length > 140 ? m.substring(0, 140) : m;
}

