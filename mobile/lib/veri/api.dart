import 'dart:async';
import 'dart:convert';
import 'dart:io' show TlsException;

import 'package:http/http.dart' as http;

import 'modeller.dart';
import 'oturum_deposu.dart';
import 'premium_modeller.dart';

/// Hata türleri ekranlarda ayrı durumlara bağlanır.
enum HataTuru {
  ag, // bağlantı yok / zaman aşımı
  oturum, // 401: oturum yok ya da süresi doldu
  limit, // 402: ücretsiz hak bitti
  kapali, // 404: sunucuda soru servisi henüz açık değil
  cokIstek, // 429
  cakisma, // 409
  sureDoldu, // 410
  gecersiz, // 400
  sunucu, // 5xx ve diğerleri
}

/// Ağ hatasının nedeni (yalnız HataTuru.ag için). İstisnanın kendisi (adres, istek içeriği, e-posta, kod, anahtar) ASLA saklanmaz;
/// yalnız bu kategori tutulur.
enum AgSebep {
  zamanAsimi, // cevap süresinde gelmedi
  dns, // sunucu adı çözülemedi (istek sunucuya ulaşmadı)
  tls, // güvenli bağlantı kurulamadı (istek sunucuya ulaşmadı)
  kopma, // bağlantı kuruldu ama yarıda koptu / sıfırlandı
  ulasilamadi, // diğer: bağlantı reddedildi, ağ erişilemez, bilinmeyen
}

class ApiHata implements Exception {
  final HataTuru tur;
  final int durum;
  final String kod;
  final String mesaj;
  final int? beklemeSn;
  final Map<String, dynamic> govde;

  /// Yalnız tur == ag iken dolu.
  final AgSebep? agSebep;

  /// true: yazma isteği (POST/PUT) gönderildi ama cevap alınamadı (zaman aşımı/bağlantı kopması); sunucu işlemi YAPMIŞ olabilir.
  /// Ekran "olmadı" demez; kullanıcıdan durumu kontrol edip tekrar denemesi istenir.
  final bool belirsiz;
  const ApiHata(this.tur, {this.durum = 0, this.kod = '', this.mesaj = '', this.beklemeSn, this.govde = const {}, this.agSebep, this.belirsiz = false});
  @override
  String toString() => 'ApiHata($tur, $durum, $kod${agSebep != null ? ', ${agSebep!.name}' : ''})';
}

/// İstisnayı kategoriye çevirir. Metin yalnız burada, yerelde eşleştirilir ve atılır (ekrana/günlüğe gitmez).
AgSebep agSebebiBul(Object e) {
  if (e is TimeoutException) return AgSebep.zamanAsimi;
  if (e is TlsException) return AgSebep.tls;
  final m = e.toString().toLowerCase();
  bool icerir(List<String> l) => l.any(m.contains);
  if (icerir(const ['handshake', 'certificate'])) return AgSebep.tls;
  if (icerir(const ['failed host lookup', 'no address associated', 'nodename nor servname', 'name or service not known', 'temporary failure in name resolution'])) {
    return AgSebep.dns;
  }
  if (icerir(const ['connection reset', 'connection closed', 'broken pipe', 'connection terminated', 'connection abort', 'software caused'])) {
    return AgSebep.kopma;
  }
  return AgSebep.ulasilamadi; // bağlantı reddedildi, ağ erişilemez ya da bilinmeyen
}

/// AKE sunucusuyla konuşan tek katman. Kimlik: "Authorization: Bearer <oturum anahtarı>". Çerez, CSRF üstbilgisi ya da sahte Origin KULLANILMAZ.
class AkeApi {
  final String taban;
  final http.Client _c;
  final OturumDeposu _depo;
  String? _anahtar;
  String? _hesapId;

  /// Şu an oturumu açık hesabın kimliği (giriş ya da /ben ile öğrenilir; çıkış ve 401'de silinir).
  String? get hesapId => _hesapId;

  /// 401 alındığında (anahtar silindikten sonra) bir kez çağrılır.
  void Function()? oturumBittiDinleyici;

  /// [taban] ZORUNLU: varsayılan adres yoktur; test derlemesi yanlışlıkla Production'a bağlanamaz (bkz. Yapilandirma).
  /// [zamanAsimi]: bir istek için en çok bekleme. [yenidenDenemeBekleme]: GET'in tek yeniden denemesinden önceki kısa bekleme
  /// (Duration.zero = bekleme yok; testler zamanlayıcı kullanmadan çalışsın diye varsayılan sıfırdır, uygulama main.dart'ta kısa bir değer verir).
  AkeApi({
    required String taban,
    required http.Client istemci,
    required OturumDeposu depo,
    Duration zamanAsimi = const Duration(seconds: 20),
    Duration yenidenDenemeBekleme = Duration.zero,
  })  : taban = taban.replaceAll(RegExp(r'/+$'), ''),
        _c = istemci,
        _depo = depo,
        _zamanAsimi = zamanAsimi,
        _yenidenDenemeBekleme = yenidenDenemeBekleme;

  final Duration _zamanAsimi;
  final Duration _yenidenDenemeBekleme;

  bool get girisli => _anahtar != null;

  Future<bool> anahtariYukle() async {
    _anahtar = await _depo.oku();
    return girisli;
  }

  /// Tek ağ çağrısı. Yalnız GET (okuma, yan etkisi yok) ağ hatasında BİR kez yeniden denenir; POST/PUT (giriş kodu, kod doğrulama,
  /// cevap kaydı, satın alma, silme vb.) hiçbir koşulda otomatik yinelenmez: ilk istek sunucuya ulaşmış olabilir.
  /// HTTP hata yanıtları (4xx/5xx) ağ hatası değildir ve yeniden denenmez.
  Future<http.Response> _gonder(String yontem, Uri uri, Map<String, String> basliklar, Map<String, dynamic>? govde) async {
    for (var deneme = 1;; deneme++) {
      try {
        final Future<http.Response> f;
        if (yontem == 'GET') {
          f = _c.get(uri, headers: basliklar);
        } else if (yontem == 'PUT') {
          f = _c.put(uri, headers: basliklar, body: jsonEncode(govde ?? const {}));
        } else {
          f = _c.post(uri, headers: basliklar, body: jsonEncode(govde ?? const {}));
        }
        return await f.timeout(_zamanAsimi);
      } catch (e) {
        if (yontem == 'GET' && deneme == 1) {
          if (_yenidenDenemeBekleme > Duration.zero) await Future<void>.delayed(_yenidenDenemeBekleme);
          continue;
        }
        final sebep = agSebebiBul(e); // istisna burada atılır; ayrıntısı (adres, e-posta, kod, anahtar) saklanmaz
        final belirsiz = yontem != 'GET' && (sebep == AgSebep.zamanAsimi || sebep == AgSebep.kopma);
        throw ApiHata(HataTuru.ag, mesaj: 'Sunucuya ulaşılamadı.', agSebep: sebep, belirsiz: belirsiz);
      }
    }
  }

  Future<Map<String, dynamic>> _istek(String yontem, String yol,
      {Map<String, dynamic>? govde, bool kimlikli = true, String? beklenenHesap}) async {
    /// Bir kayıt belirli bir hesap için hazırlandıysa, gönderim anında oturum başka hesaba geçmişse AĞA HİÇ ÇIKMADAN reddedilir
    /// (kontrol ile gönderim arasında await yok; hesap değişimi araya giremez).
    if (beklenenHesap != null && beklenenHesap != _hesapId) {
      throw const ApiHata(HataTuru.oturum, kod: 'hesap_degisti', mesaj: 'Oturum başka bir hesaba geçti.');
    }
    final uri = Uri.parse('$taban$yol');
    final basliklar = <String, String>{'accept': 'application/json'};
    if (govde != null) basliklar['content-type'] = 'application/json';
    final gonderilenAnahtar = _anahtar;
    if (kimlikli) {
      if (gonderilenAnahtar == null) {
        throw const ApiHata(HataTuru.oturum, durum: 401, kod: 'oturum', mesaj: 'Giriş gerekli.');
      }
      basliklar['authorization'] = 'Bearer $gonderilenAnahtar';
    }
    final r = await _gonder(yontem, uri, basliklar, govde);
    Map<String, dynamic> m = const {};
    try {
      final d = jsonDecode(utf8.decode(r.bodyBytes));
      if (d is Map) m = Map<String, dynamic>.from(d);
    } catch (_) {}
    if (r.statusCode >= 200 && r.statusCode < 300) return m;
    final h = _hata(r.statusCode, m, r.headers);
    if (h.tur == HataTuru.oturum && kimlikli && gonderilenAnahtar != null && _anahtar == gonderilenAnahtar) {
      _anahtar = null;
      _hesapId = null;
      await _depo.sil();
      oturumBittiDinleyici?.call();
    }
    throw h;
  }

  ApiHata _hata(int durum, Map<String, dynamic> m, Map<String, String> basliklar) {
    final kod = '${m['error'] ?? ''}', mesaj = '${m['message'] ?? ''}';
    final bekle = int.tryParse(basliklar['retry-after'] ?? '');
    HataTuru t;
    if (durum == 401) {
      t = HataTuru.oturum;
    } else if (durum == 402) {
      t = HataTuru.limit;
    } else if (durum == 404 && kod == 'yok') {
      t = HataTuru.kapali;
    } else if (durum == 429) {
      t = HataTuru.cokIstek;
    } else if (durum == 409) {
      t = HataTuru.cakisma;
    } else if (durum == 410) {
      t = HataTuru.sureDoldu;
    } else if (durum >= 400 && durum < 500) {
      t = HataTuru.gecersiz;
    } else {
      t = HataTuru.sunucu;
    }
    return ApiHata(t, durum: durum, kod: kod, mesaj: mesaj, beklemeSn: bekle, govde: m);
  }

  // ---------- hesap ----------
  Future<void> kodGonder(String eposta) async {
    await _istek('POST', '/api/hesap/kod-gonder', govde: {'eposta': eposta}, kimlikli: false);
  }

  /// Kod doğruysa sunucu oturum anahtarını döner (yalnızca istemci:"mobil" istenirse); anahtar güvenli depoya yazılır.
  Future<Kullanici> kodDogrula(String eposta, String kod) async {
    final y = await _istek('POST', '/api/hesap/kod-dogrula',
        govde: {'eposta': eposta, 'kod': kod, 'istemci': 'mobil'}, kimlikli: false);
    final anahtar = y['oturumAnahtari'];
    if (anahtar is! String || anahtar.length < 40) {
      throw const ApiHata(HataTuru.sunucu, mesaj: 'Sunucu oturum anahtarı vermedi.');
    }
    await _depo.yaz(anahtar);
    _anahtar = anahtar;
    final k = Kullanici.fromJson(Map<String, dynamic>.from(y['kullanici'] as Map));
    _hesapId = k.id;
    return k;
  }

  Future<Kullanici> ben() async {
    final y = await _istek('GET', '/api/hesap/ben');
    final k = Kullanici.fromJson(Map<String, dynamic>.from(y['kullanici'] as Map));
    _hesapId = k.id;
    return k;
  }

  Future<void> cikis() async {
    try {
      if (_anahtar != null) await _istek('POST', '/api/hesap/cikis', govde: const {});
    } on ApiHata {
      // sunucuya ulaşılamasa da yerel oturum silinir
    }
    _anahtar = null;
    _hesapId = null;
    await _depo.sil();
  }

  // ---------- konu anlatımı (TASLAK dalı; sunucu: functions/api/konu, erişim kuralı SUNUCUDA) ----------
  /// Konu anlatımı uçları. Giriş varsa Bearer gider (erişim hesabın paketine göre sunucuda hesaplanır); yoksa kimliksiz (yalnız 1 dakikalık özet ücretsiz).
  Future<Map<String, dynamic>> konuIstek(String yontem, String yol, {Map<String, dynamic>? govde}) =>
      _istek(yontem, '/api/konu/$yol', govde: govde, kimlikli: _anahtar != null);

  // ---------- soru bankası (sunucu tarafı oturum; cevap anahtarı yalnızca cevaptan sonra gelir) ----------
  Future<Ozet> ozet() async => Ozet.fromJson(await _istek('GET', '/api/soru/ozet'));

  Future<OturumYaniti> oturumOlustur({required String istek, required int adet, String? ders, String? konu, int? zorluk, String? ara, bool sinav = false, List<Map<String, dynamic>>? bolumler, String? tur, String? uzunluk, bool yeni = false, int? sure, List<String>? tekrar, List<String>? haric, String? karisik}) async {
    final g = <String, dynamic>{'istek': istek, 'mod': sinav ? 'exam' : 'practice', 'adet': adet};
    if (tekrar != null) {
      // Yanlış defterinden yeniden çözme: sunucu yalnız bu hesabın defterindeki soruları açar; başka seçim alanı birlikte gönderilmez.
      g['tekrar'] = tekrar;
      return OturumYaniti.fromJson(await _istek('POST', '/api/soru/oturum', govde: g));
    }
    if (karisik != null) g['karisik'] = karisik; // karışık test: dersleri alana göre sunucu seçer
    if (haric != null) g['haric'] = haric; // "Benzerini çöz": aynı konu, bu soru dışında
    if (sinav && sure != null) g['sure'] = sure; // deneme süresi (dk) sunucuda saklanır: cihazdan plan silinse de süre kaybolmaz
    if (yeni) g['yeni'] = true; // Net Kurtarma adımı: yalnız bu hesabın daha önce çözmediği sorular (sunucu uygular)
    if (ara != null) g['ara'] = ara;
    if (ders != null) g['ders'] = ders;
    if (konu != null) g['konu'] = konu;
    if (zorluk != null) g['zorluk'] = zorluk; // 1 kolay · 2 orta · 3 zor; yoksa karışık
    if (bolumler != null) {
      // Bölümlü deneme (yalnız sınav modu): ders başına adet; toplam `adet` ile aynı olmalı. `tur`/`uzunluk` başlık ve exams.type içindir.
      g['bolumler'] = bolumler;
      if (tur != null) g['tur'] = tur;
      if (uzunluk != null) g['uzunluk'] = uzunluk;
    }
    return OturumYaniti.fromJson(await _istek('POST', '/api/soru/oturum', govde: g));
  }

  /// Açık (bitmemiş, süresi dolmamış) oturumlar; salt okuma. [beklenenHesap]: hesap değiştiyse ağa çıkmadan reddedilir.
  Future<List<AcikOturum>> acikOturumlar({String? beklenenHesap}) async {
    final y = await _istek('GET', '/api/soru/acik', beklenenHesap: beklenenHesap);
    return [for (final e in (y['oturumlar'] as List? ?? const [])) AcikOturum.fromJson(Map<String, dynamic>.from(e as Map))];
  }

  /// Aynı sunucu oturumunu cevaplarıyla yeniden açar. Ücretsiz hak ikinci kez DÜŞMEZ (sunucu salt okur).
  /// Sunucu "yok" (404) kaybolmuş/başkasının oturumu için döner; genel eşleme bunu "servis kapalı" sayar, burada doğru türe çevrilir.
  Future<DevamYaniti> oturumDevam(String oturum, {String? beklenenHesap}) async {
    try {
      return DevamYaniti.fromJson(await _istek('POST', '/api/soru/devam', govde: {'oturum': oturum}, beklenenHesap: beklenenHesap));
    } on ApiHata catch (e) {
      if (e.tur == HataTuru.kapali) throw const ApiHata(HataTuru.gecersiz, durum: 404, kod: 'oturum_yok');
      rethrow;
    }
  }

  Future<CevapSonucu> cevapVer({required String oturum, required String soru, required int secim}) async =>
      CevapSonucu.fromJson(await _istek('POST', '/api/soru/cevap', govde: {'oturum': oturum, 'soru': soru, 'secim': secim}));

  /// Sınav (deneme) cevabı: sunucu yalnız kaydeder; doğru/yanlış ve anahtar DÖNMEZ (bitişe kadar). Şık bitene kadar değiştirilebilir.
  Future<void> sinavCevabi({required String oturum, required String soru, required int secim}) async {
    final y = await _istek('POST', '/api/soru/cevap', govde: {'oturum': oturum, 'soru': soru, 'secim': secim});
    if (y['kaydedildi'] != true) throw const ApiHata(HataTuru.sunucu, mesaj: 'Cevap kaydedilemedi.');
  }

  Future<OturumSonucu> bitir(String oturum) async =>
      OturumSonucu.fromJson(await _istek('POST', '/api/soru/bitir', govde: {'oturum': oturum}));

  // ---------- hesap durumu, veri, AI, hesap silme ----------
  /// Paket, AI kullanımı, ücretsiz haklar (sunucudan).
  Future<HesapDurumu> hesapDurumu({String? beklenenHesap}) async => HesapDurumu.fromJson(await _istek('GET', '/api/hesap/ben', beklenenHesap: beklenenHesap));

  /// Erişim kodunu hesaba bağlar (sunucu doğrular). Yanlış/kullanılmış kod ayrı mesaj vermez.
  Future<HesapDurumu> kodBagla(String kod) async {
    await _istek('POST', '/api/hesap/kod-bagla', govde: {'kod': kod.trim()});
    return hesapDurumu();
  }

  // ---------- mağaza (Google Play / App Store) ----------
  /// Mağaza durumu: ürün kimlikleri, bu hesap için takma adlar ve hesabın mağaza işlemleri. Kapalıysa ApiHata(kod: 'kapali').
  Future<MagazaDurumu> magazaDurumu({String? beklenenHesap}) async => MagazaDurumu.fromJson(await _istek('GET', '/api/hesap/magaza', beklenenHesap: beklenenHesap));

  /// Mağaza işlemini SUNUCUYA doğrulatır (kimlik yalnızca anahtardır). Başarılıysa paket açılmıştır; aksi hâlde ApiHata (govde.sonuc[0].hata).
  Future<void> magazaDogrula(String platform, String kimlik, {String? beklenenHesap}) async {
    await _istek('POST', '/api/hesap/magaza/dogrula', govde: {'platform': platform, 'kimlik': kimlik}, beklenenHesap: beklenenHesap);
  }

  /// AI öğretmen: sunucu hesabı, paketi ve kotayı denetler. JSON modu (akış yok). Anahtar ve model sunucudadır.
  Future<AiYaniti> aiSor({required List<Map<String, String>> mesajlar, String katman = 'quick'}) async {
    final y = await _istek('POST', '/api/ai', govde: {'messages': mesajlar, 'tier': katman, 'json': true});
    return AiYaniti('${y['text'] ?? ''}', y['truncated'] == true);
  }

  /// Hesabı ve çalışma verilerini kalıcı siler (sunucu: POST /api/hesap/sil). Başarılıysa yerel oturum da silinir.
  Future<void> hesapSil() async {
    await _istek('POST', '/api/hesap/sil', govde: const {});
    _anahtar = null;
    _hesapId = null;
    await _depo.sil();
  }

  // ---------- Premium: analiz ve 7 günlük rota (sunucu yalnız Premium'a verir; yoksa 403 premium_gerekli) ----------
  Future<Analiz> premiumAnaliz({required int tzDk, String? beklenenHesap}) async => Analiz.fromJson(await _istek('GET', '/api/soru/analiz?tz=$tzDk', beklenenHesap: beklenenHesap));

  Future<RotaYaniti> rotaOku({required int tzDk, String? beklenenHesap}) async => RotaYaniti.fromJson(await _istek('GET', '/api/soru/rota?tz=$tzDk', beklenenHesap: beklenenHesap));

  /// Rotayı güncel veriden yeniden hesaplatır. Veri yetersizse 422 `veri_yetersiz` (mesaj sunucudan).
  Future<Rota> rotaYenile({required int tzDk, String? beklenenHesap}) async {
    final y = await _istek('POST', '/api/soru/rota-yenile?tz=$tzDk', govde: const {}, beklenenHesap: beklenenHesap);
    return Rota.fromJson(Map<String, dynamic>.from(y['rota'] as Map));
  }

  /// "Soruyu bildir": yalnız kayıt düşer; sunucu soruyu SİLMEZ/DÜZELTMEZ, karar yöneticidedir. Soru bu hesabın puanlanmış oturumunda olmalı (aksi 404).
  Future<String> soruBildir({required String soru, required String neden, String? not, String? beklenenHesap}) async {
    final y = await _istek('POST', '/api/soru/rapor', govde: {'soru': soru, 'neden': neden, if (not != null && not.trim().isNotEmpty) 'not': not.trim()}, beklenenHesap: beklenenHesap);
    return '${y['mesaj'] ?? 'Bildirimin iletildi.'}';
  }

  // ---------- AKE Net Kurtarma (kural tabanlı; AI yok; paket yetkisini SUNUCU uygular) ----------
  Future<Map<String, dynamic>> netKurtarma({required int tzDk, String? oturum, String? beklenenHesap}) =>
      _istek('GET', '/api/soru/net-kurtarma?tz=$tzDk${oturum != null ? '&oturum=$oturum' : ''}', beklenenHesap: beklenenHesap);

  Future<void> netKurtarmaNeden({required String oturum, required String ders, required String konu, required String neden, String? beklenenHesap}) async {
    await _istek('POST', '/api/soru/net-kurtarma-neden', govde: {'oturum': oturum, 'ders': ders, 'konu': konu, 'neden': neden}, beklenenHesap: beklenenHesap);
  }

  /// 15 dakikalık adımı başlatır; sunucu yeterli yeni soru yoksa 409 `yeni_soru_az` döner (mesaj sunucudan).
  Future<Map<String, dynamic>> netKurtarmaAdim({required int tzDk, required String ders, required String konu, String? beklenenHesap}) =>
      _istek('POST', '/api/soru/net-kurtarma-adim?tz=$tzDk', govde: {'ders': ders, 'konu': konu}, beklenenHesap: beklenenHesap);

  // ---------- ilerleme ----------
  /// Hesap verisi (salt okuma): web ile aynı alanlar.
  Future<Map<String, dynamic>> veriOku() async => (await veriOkuSurumlu()).$1;

  /// Alanlar + her alanın sürümü (`u`): koşullu yazma bu sürümle yapılır.
  Future<(Map<String, dynamic>, Map<String, int>)> veriOkuSurumlu() async {
    final y = await _istek('GET', '/api/hesap/veri');
    final alanlar = y['alanlar'] is Map ? Map<String, dynamic>.from(y['alanlar'] as Map) : <String, dynamic>{};
    final u = <String, int>{};
    if (y['u'] is Map) {
      (y['u'] as Map).forEach((k, v) {
        if (v is num) u['$k'] = v.toInt();
      });
    }
    return (alanlar, u);
  }

  /// Bir alanı KOŞULLU yazar (`_b` = okunan sürüm, `_h` = bu hesap). Araya başka yazma girdiyse [HataTuru.cakisma] (409) fırlar;
  /// çağıran yeniden okuyup uygular. Yalnız profil, plan, yanlış defteri (öğrendim işareti) ve tekrar kartları için kullanılır; `stats` mobilden YAZILMAZ (sunucu hesaplar).
  Future<int> veriYaz(String alan, Map<String, dynamic> belge, int okunanSurum) async {
    assert(alan == 'plan' || alan == 'profile' || alan == 'mistakes' || alan == 'cards');
    final g = Map<String, dynamic>.from(belge)..remove('_u');
    g['_b'] = okunanSurum;
    if (_hesapId != null) g['_h'] = _hesapId;
    final y = await _istek('PUT', '/api/hesap/veri/$alan', govde: g);
    return (y['u'] as num?)?.toInt() ?? 0;
  }

  /// Sunucuya "cevaplarımı hesabıma işle" der. [oturum] verilmezse yalnız BU hesabın bekleyen oturumları işlenir (süpürme).
  /// Dönen sayı: hâlâ işlenmemiş oturum sayısı. İstemci hiçbir sayaç göndermez; sunucu kendi kayıtlarından uygular (tekil, atomik).
  Future<int> ilerlemeIsle({String? oturum, required int tzDk, String? beklenenHesap}) async {
    final g = <String, dynamic>{'tz': tzDk};
    if (oturum != null) g['oturum'] = oturum;
    final y = await _istek('POST', '/api/soru/ilerleme', govde: g, beklenenHesap: beklenenHesap);
    return (y['bekleyen'] as num?)?.toInt() ?? 0;
  }
}

/// Hesaptaki çalışmadan kazanılan rozetleri sunucuya hesaplatır (lib/rozet.js). İstemci rozet adı GÖNDERMEZ. Dönen: kazanılmış rozet kimlikleri.
extension RozetUcu on AkeApi {
  Future<Set<String>> rozetKontrol({required int tzDk, String? beklenenHesap}) async {
    final y = await _istek('POST', '/api/soru/rozet', govde: {'tz': tzDk}, beklenenHesap: beklenenHesap);
    return rozetKimlikleri(y['rozetler']);
  }
}

/// `stats.badges` → kazanılmış rozet kimlikleri (site: kimlik → kazanma zamanı).
Set<String> rozetKimlikleri(Object? v) => {
      if (v is Map)
        for (final e in v.entries)
          if (e.value is num && (e.value as num) > 0) '${e.key}',
    };

/// Biten bir odak turunu (25 dk) günün odak dakikasına ekletir. [tur] tek seferliktir (tekrar çağrı çift saymaz).
/// Dönen sayı: sunucudaki günün toplam odak dakikası.
extension OdakUcu on AkeApi {
  Future<int> odakTuru({required String tur, required int tzDk, String? beklenenHesap}) async {
    final y = await _istek('POST', '/api/soru/odak', govde: {'tur': tur, 'tz': tzDk}, beklenenHesap: beklenenHesap);
    return (y['fm'] as num?)?.toInt() ?? 0;
  }
}

class AiYaniti {
  final String metin;
  final bool kesildi;
  const AiYaniti(this.metin, this.kesildi);
}
