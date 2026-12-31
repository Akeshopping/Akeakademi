import 'dart:async';
import 'dart:convert';

import 'package:ake_akademi/ui/ana_sayfa.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

/// Gerçek sunucu sözleşmesini (docs/soru-bankasi-api.md, functions/api/hesap) taklit eden bellek içi sunucu.
/// Çerez KULLANMAZ: kimlik yalnızca "Authorization: Bearer" ile gelir; yoksa 401.
class SahteSunucu {
  /// Eski testler hak bildirimi OLMADAN açılan akışları sınar: burada kapatılır. Bildirimin kendi testi (hak_bildirimi_test.dart) açık bırakır.
  SahteSunucu() {
    SoruEkrani.hakBildirimiAcik = false;
    AnaSayfa.tanismaAcik = false; // aynı kural: tanışma adımlarının kendi testi (tanisma_test.dart) açar
  }
  static const anahtar = 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4';
  final List<http.Request> istekler = [];
  /// Hesaba göre sunucu tarafı ilerleme (stats.topic): hesap -> "ders|konu" -> [doğru, yanlış, boş]
  final Map<String, Map<String, List<int>>> ilerlemeler = {};
  String hesapId = 'u1'; // şu an giriş yapılan hesap (kod-dogrula bunu döner)
  final Map<String, String> oturumSahibi = {}; // oturum -> hesap
  final Map<String, List<(String soru, int secim)>> cevaplar = {};
  final Set<String> islendi = {}; // "hesap|oturum|soru": tekil işleme
  final Map<String, String> istekOturum = {}; // "hesap|istek" -> oturum
  final List<(String hesap, String oturum)> ilerlemeCagrilari = [];
  int kotaKullanilan = 0; // yeni (tekrar olmayan) oturum sayısı
  int yanitKaybi = 0; // ilk N /oturum isteği: sunucu işler, ama yanıt istemciye ulaşmaz
  bool oturumGecerli = true;
  bool soruServisiAcik = true;
  bool limitDoldu = false;
  bool agYok = false;
  String aciklama = 'Açıklama metni'; // cevaptan sonra dönen açıklama (uzun açıklama testi için değiştirilebilir)
  /// Soruya özel çözüm (gerçek sunucu gibi: çözüm sorunun KENDİ kaydından gelir). Burada olmayan soruda [aciklama] döner.
  final Map<String, String> aciklamalar = {};
  String _cozum(Object? id) => aciklamalar['$id'] ?? aciklama;
  /// Emülatör ekran kanıtı için: doluysa /api/hesap/veri bunu 'alanlar' olarak döndürür (profil/istatistik/plan test verisi).
  Map<String, dynamic>? veriAlanlari;
  /// Tekrar kartları belgesi yalnız bunu açan testte yazılabilir.
  bool kartYazilir = false;
  /// Doluysa /api/soru/ozet bunu döndürür (ders/konu listesi test verisi).
  Map<String, dynamic>? ozetOzel;
  int cevapSayisi = 0;
  // ---- hesap belgeleri (plan/profil): web ile aynı koşullu yazma sözleşmesi (_b = okunan sürüm, _h = hesap) ----
  final Map<String, Map<String, dynamic>> belgeler = {}; // alan -> belge (veriAlanlari yoksa)
  final Map<String, int> surumler = {};
  final List<Map<String, dynamic>> veriYazmalari = []; // gövde + '_alan' (hangi belge)
  /// true: yanlış cevap ilerleme işlenirken hesabın yanlış defterine girer, vakti gelen doğru tekrar ilerler (sunucu kuralı: lib/yanlis-defteri.js). [bugun] sunucunun günüdür.
  bool defterIsler = false;
  String bugun = '2026-12-23';
  int veriCakismasi = 0; // ilk N koşullu yazma 409 'eski' dönsün (araya başka yazma girmiş gibi)
  // ---- paket / AI ----
  bool paketli = false;
  int kalanDeneme = 3;
  /// true: ücretsiz hesapta pratik oturumu, sunucudaki gibi min(istenen, kalan, stok) hakkı oturum AÇILIRKEN bir kez düşer; hak yoksa 402 (lib/soru-api.js).
  bool hakIsler = false;
  final List<String> oturumIstekleri = []; // gelen her /soru/oturum isteğinin `istek` kimliği (yinelenenler dahil)
  int kalanSoruHak = 12; // /api/hesap/ben ücretsiz kalan soru hakkı (0 = bugünkü hak bitti)
  bool aiKotaDoldu = false;
  final List<List<Map<String, dynamic>>> aiIstekleri = [];
  bool silindi = false;
  // ---- mağaza (sunucu sözleşmesi: lib/magaza.js). magazaGercek = "mağazanın gerçekten var dediği" işlem kimlikleri; sunucu yalnız bunları kabul eder.
  String magazaModu = 'sandbox'; // 'kapali' → 503
  final Set<String> magazaGercek = {};
  final List<Map<String, dynamic>> magazaDogrulamalari = []; // gelen her doğrulama isteği
  String? magazaHata; // doluysa her doğrulama bu hata koduyla reddedilir (örn. hesap_eslesmedi)
  int magazaAgHatasi = 0; // ilk N doğrulama isteğinde sunucu 502 magaza_ulasilamadi dönsün
  bool magazaPaketAcik = false;
  bool atilimAbonelikli = false; // etkin ATILIM mağaza aboneliği (Premium değil)
  Map<String, dynamic>? magazaHaklar = {'ucretsiz': {'soru': 20, 'deneme': 1}, 'orta': {'mesaj': 200, 'guclu': 20}, 'premium': {'mesaj': 500, 'guclu': 60}}; // null: sunucu haklar göndermiyor
  String magazaAktifDurum = 'aktif'; // etkin işlem satırının durumu (aktif | iptal: süre bitene dek erişim, yenilenmez)
  String? magazaBitenDurum; // paket açık değilken işlem satırı bu durumla görünür (bitti | iade): erişim yok
  int magazaGetSayisi = 0; // /hesap/magaza GET istekleri
  bool magazaGetAgYok = false; // yalnız mağaza durumu GET'i ağ hatasıyla düşer
  bool magazaGetTut = false; // true iken GET yanıtı İSTEK ANINDAKİ durumla hazırlanır ama [magazaTutulan] bırakılana dek gecikir
  final List<Completer<void>> magazaTutulan = [];
  /// Premium uçları (sözleşme: lib/premium.js). Premium değilse sunucu 403 premium_gerekli döner.
  Map<String, dynamic>? analizYaniti;
  Map<String, dynamic>? rotaYaniti; // GET /rota gövdesi; null → {rota:null, yeterli: rotaYeterli}
  Map<String, dynamic>? rotaYenileYaniti; // POST /rota-yenile {rota:{…}}; null → 422 veri_yetersiz
  bool rotaYeterli = false;
  int premiumHatasi = 0; // ilk N premium isteği 503 dönsün
  int premiumAgHatasi = 0; // ilk N premium isteği bağlantı hatasıyla (ClientException) düşsün
  bool premiumTut = false; // true iken yanıt istek anındaki gövdeyle hazırlanır ama [premiumTutulan] bırakılana dek gecikir
  final List<Completer<void>> premiumTutulan = [];
  final List<String> premiumIstekleri = []; // "GET /analiz?tz=180" gibi
  /// AKE Net Kurtarma (sözleşme: lib/net-kurtarma.js). SAHTE sunucu: gövdeyi testler verir; paket yetkisi (403) gerçek sunucudaki gibi taklit edilir.
  int nkSeviye = 0; // 0 ücretsiz · 1 Atılım · 2 Premium (yalnız POST uçlarındaki 403 için)
  Map<String, dynamic>? nkYaniti; // GET /net-kurtarma gövdesi
  Map<String, dynamic>? nkAdimYaniti; // POST /net-kurtarma-adim; null → 409 yeni_soru_az
  int nkAgHatasi = 0; // ilk N Net Kurtarma isteği bağlantı hatasıyla düşsün
  final List<String> raporlar = []; // "POST rapor {…}" (soru bildirimi)
  int raporGorulmemis = 0; // true benzeri: >0 ise ilk N bildirim 404 yok döner (soru bu hesapta puanlanmamış)
  final List<String> nkIstekleri = []; // "GET ?tz=180&oturum=o0…" · "POST neden {…}" · "POST adim {…}"
  bool magazaPremiumKapali = false; // true: sunucu Premium ürünleri listelemez (ilk satış yalnız Atılım)
  bool benTut = false; // true iken /hesap/ben yanıtı İSTEK ANINDAKİ durumla hazırlanır ama [benTutulan] bırakılana dek gecikir (geç gelen eski yanıt)
  final List<Completer<void>> benTutulan = [];
  int _sur(String a) => surumler[a] ?? ((veriAlanlari?.containsKey(a) ?? false) ? 1 : 0);
  String? sonOturumGovdesi;
  // ---- odak odası ----
  final List<Map<String, dynamic>> odakIstekleri = []; // gelen her /odak isteği (hatalı denemeler dahil)
  final Set<String> odakTurlari = {};
  int odakFm = 0;
  bool odakHata = false;
  bool veriHata = false; // true: /api/hesap/veri GET 500 döner (Ana sayfa gerçek 'veri yok' durumu)
  String? sonModu;
  final Map<String, List<(String soru, int secim)>> sinavCevaplari = {};
  // ---- devam (GET /acik · POST /devam): sözleşme docs/soru-bankasi-api.md ----
  final Map<String, String> oturumModu = {}; // oturum -> practice | exam
  final Map<String, String> oturumDurumu = {}; // oturum -> bitti | doldu (yoksa açık)
  final Map<String, int> oturumOlusturma = {}; // oturum -> açılış (sunucu saati, ms)
  final Map<String, int> oturumSure = {}; // exam oturumu -> sunucuda saklanan süre (dk)
  int sunucuSimdi = 1800000000000; // sunucu saati (testler ilerletir; cihaz saatinden BAĞIMSIZ)
  int devamIstekleri = 0;
  int devamAgHatasi = 0; // ilk N /devam isteği ağ hatasıyla düşsün
  int ilerlemeHata500 = 0; // ilk N /ilerleme isteği 500 dönsün
  final List<Map<String, dynamic>> sorular = [
    {'id': 'q1', 's': 'mat', 't': 'Sayılar', 'd': 1, 'q': 'Soru 1?', 'o': ['a', 'b', 'c', 'd', 'e']},
    {'id': 'q2', 's': 'mat', 't': 'Sayılar', 'd': 3, 'p': 'Paragraf', 'q': 'Soru 2?', 'o': ['a', 'b', 'c', 'd', 'e']},
  ];
  final Map<String, int> dogruSecenek = {'q1': 2, 'q2': 0}; // yalnızca sunucuda; istemciye cevaptan sonra gider
  late final MockClient istemci = MockClient(_isle);

  http.Response _y(int durum, Map<String, dynamic> govde, [Map<String, String>? ek]) =>
      http.Response(jsonEncode(govde), durum, headers: {'content-type': 'application/json; charset=utf-8', ...?ek});

  void _deftereIsle(String soru, int secim) {
    final kaynak = Map<String, dynamic>.from(veriAlanlari ?? belgeler);
    final m = Map<String, dynamic>.from((kaynak['mistakes']?['mistakes'] as Map?) ?? const {});
    final k = m[soru] == null ? null : Map<String, dynamic>.from(m[soru] as Map);
    String gun(int n) => DateTime.parse('${bugun}T00:00:00Z').add(Duration(days: n)).toIso8601String().substring(0, 10);
    if (secim == dogruSecenek[soru]) {
      if (k == null || k['learned'] == true || '${k['dk']}'.compareTo(bugun) > 0) return;
      k['ok'] = (k['ok'] as int) + 1;
      k['ok'] == 3 ? k['learned'] = true : k['dk'] = gun(k['ok'] == 1 ? 3 : 7);
      m[soru] = k;
    } else {
      final q = sorular.firstWhere((e) => e['id'] == soru);
      m[soru] = {'q': {...q, 'a': dogruSecenek[soru], 'x': _cozum(soru)}, 'n': ((k?['n'] as int?) ?? 0) + 1, 'ts': sunucuSimdi, 'ok': 0, 'learned': false, 'last': secim, 'dk': gun(1)};
    }
    surumler['mistakes'] = _sur('mistakes') + 1;
    belgeler['mistakes'] = {'mistakes': m};
    veriAlanlari?['mistakes'] = belgeler['mistakes'];
  }

  Future<http.Response> _isle(http.Request r) async {
    istekler.add(r);
    if (agYok) throw http.ClientException('ağ yok');
    final yol = r.url.path;
    if (r.headers.containsKey('cookie')) return _y(400, {'error': 'cerez_olmamali'});
    if (yol == '/api/hesap/kod-gonder') return _y(200, {'ok': true});
    if (yol == '/api/hesap/kod-dogrula') {
      final b = jsonDecode(r.body) as Map<String, dynamic>;
      if (b['kod'] != '12345678') return _y(400, {'error': 'kod_yanlis', 'message': 'Kod hatalı ya da süresi dolmuş.'});
      return _y(200, {
        'kullanici': {'id': hesapId, 'eposta': b['eposta'], 'ad': ''},
        if (b['istemci'] == 'mobil') 'oturumAnahtari': anahtar,
      });
    }
    final yetkili = r.headers['authorization'] == 'Bearer $anahtar' && oturumGecerli;
    if (!yetkili) return _y(401, {'error': 'giris'});
    if (silindi) return _y(401, {'error': 'giris'});
    if (yol == '/api/hesap/ben') {
      final y = _y(200, {
        'kullanici': {'id': hesapId, 'eposta': 'ogrenci@ornek.com', 'ad': ''},
        'paket': paketli || magazaPaketAcik ? {'plan': 'premium', 'bitis': '2027-06-30'} : null,
        'kullanim': {'mesaj': aiIstekleri.length, 'guclu': 0},
        'limit': paketli ? {'mesaj': 500, 'guclu': 60} : null,
        'ucretsiz': paketli ? {'sinirsiz': true} : {'sinirsiz': false, 'kalanSoru': kalanSoruHak, 'kalanDeneme': kalanDeneme},
      });
      if (benTut) {
        final c = Completer<void>();
        benTutulan.add(c);
        await c.future;
      }
      return y;
    }
    if (yol == '/api/hesap/kod-bagla') {
      final b = jsonDecode(r.body) as Map<String, dynamic>;
      if (b['kod'] != 'AKE-TEST-1234') return _y(400, {'error': 'kod_gecersiz'});
      paketli = true;
      return _y(200, {'paket': {'plan': 'premium', 'bitis': '2027-06-30'}});
    }
    if (yol.startsWith('/api/hesap/magaza')) {
      if (magazaModu == 'kapali') return _y(503, {'error': 'kapali', 'message': ''});
      if (yol == '/api/hesap/magaza' && r.method == 'GET') {
        magazaGetSayisi++;
        if (magazaGetAgYok) throw http.ClientException('ağ yok');
        final y = _y(200, {
          'mod': magazaModu,
          'urunler': [
            {'id': 'atilim_aylik', 'plan': 'orta', 'donem': 'ay'},
            {'id': 'atilim_yillik', 'plan': 'orta', 'donem': 'yil'},
            if (!magazaPremiumKapali) {'id': 'premium_aylik', 'plan': 'premium', 'donem': 'ay'},
            if (!magazaPremiumKapali) {'id': 'premium_yillik', 'plan': 'premium', 'donem': 'yil'},
          ],
          'hesapKimligi': {'google': 'g-$hesapId', 'apple': '00000000-0000-4000-8000-000000000001'},
          'islemler': magazaPaketAcik
              ? [{'platform': 'google', 'urun': 'premium_aylik', 'plan': 'premium', 'durum': magazaAktifDurum, 'bitis': '2027-06-30', 'erisim': true, 'test': true}]
              : atilimAbonelikli
                  ? [{'platform': 'google', 'urun': 'atilim_aylik', 'plan': 'orta', 'durum': 'aktif', 'bitis': '2027-06-30', 'erisim': true, 'test': true}]
                  : (magazaBitenDurum != null ? [{'platform': 'google', 'urun': 'premium_aylik', 'plan': 'premium', 'durum': magazaBitenDurum, 'bitis': '2026-11-01', 'erisim': false, 'test': true}] : []),
          'paket': magazaPaketAcik || paketli ? {'plan': 'premium', 'bitis': '2027-06-30'} : (atilimAbonelikli ? {'plan': 'orta', 'bitis': '2027-06-30'} : null),
          if (magazaHaklar != null) 'haklar': magazaHaklar,
        });
        if (magazaGetTut) {
          final c = Completer<void>();
          magazaTutulan.add(c);
          await c.future;
        }
        return y;
      }
      if (yol == '/api/hesap/magaza/dogrula' && r.method == 'POST') {
        final b = jsonDecode(r.body) as Map<String, dynamic>;
        magazaDogrulamalari.add(b);
        if (magazaAgHatasi > 0) {
          magazaAgHatasi--;
          return _y(502, {'sonuc': [{'ok': false, 'hata': 'magaza_ulasilamadi'}]});
        }
        if (magazaHata != null) return _y(409, {'sonuc': [{'ok': false, 'hata': magazaHata}]});
        if (!magazaGercek.contains(b['kimlik'])) return _y(404, {'sonuc': [{'ok': false, 'hata': 'islem_bulunamadi'}]});
        magazaPaketAcik = true; // yalnız sunucu mağazadan doğruladıktan sonra
        return _y(200, {'sonuc': [{'ok': true}], 'paket': {'plan': 'premium', 'bitis': '2027-06-30'}});
      }
      return _y(404, {'error': 'yok'});
    }
    if (yol == '/api/hesap/sil' && r.method == 'POST') {
      silindi = true;
      return _y(200, {'ok': true});
    }
    if (yol == '/api/ai' && r.method == 'POST') {
      if (!paketli) return _y(402, {'error': 'paket'});
      if (aiKotaDoldu) return _y(429, {'error': 'kota'});
      final b = jsonDecode(r.body) as Map<String, dynamic>;
      aiIstekleri.add([for (final m in (b['messages'] as List)) Map<String, dynamic>.from(m as Map)]);
      return _y(200, {'text': 'SAHTE YANIT ${aiIstekleri.length}: önce yöntemi kur.', 'truncated': false, 'plan': 'premium'});
    }
    if (yol == '/api/hesap/cikis') return _y(200, {'ok': true});
    if (yol == '/api/hesap/veri' && r.method == 'GET') {
      if (veriHata) return _y(500, {'error': 'sunucu_hatasi'});
      if (veriAlanlari != null) return _y(200, {'alanlar': veriAlanlari, 'u': {for (final k in veriAlanlari!.keys) k: _sur(k)}, 'hesap': hesapId});
      final t = ilerlemeler[hesapId];
      return _y(200, {'alanlar': {if (t != null) 'stats': {'topic': t}, ...belgeler}, 'u': {...surumler}, 'hesap': hesapId});
    }
    if (yol.startsWith('/api/hesap/veri/') && r.method == 'PUT') {
      final alan = yol.substring('/api/hesap/veri/'.length);
      if (alan != 'plan' && alan != 'profile' && alan != 'mistakes' && !(kartYazilir && alan == 'cards')) return _y(500, {'error': 'mobil_veri_yazmamali'}); // uygulama yalnız plan, profil ve yanlış defteri işaretini yazar; stats sunucuda hesaplanır
      final g = jsonDecode(r.body) as Map<String, dynamic>;
      veriYazmalari.add({...g, '_alan': alan});
      if (g['_h'] != hesapId) return _y(409, {'error': 'hesap'});
      final b = g['_b'] as int?;
      if (b == null) return _y(400, {'error': '_b'});
      if (veriCakismasi > 0) {
        veriCakismasi--;
        surumler[alan] = _sur(alan) + 1; // araya başka yazma girdi
        return _y(409, {'error': 'eski', 'u': surumler[alan]});
      }
      if (_sur(alan) != b) return _y(409, {'error': 'eski', 'u': _sur(alan)});
      final belge = Map<String, dynamic>.from(g)..remove('_b')..remove('_h');
      belgeler[alan] = belge;
      veriAlanlari?[alan] = belge;
      surumler[alan] = b + 1;
      return _y(200, {'ok': true, 'u': b + 1});
    }
    if (yol.startsWith('/api/hesap/veri/')) return _y(500, {'error': 'mobil_veri_yazmamali'});
    if (yol == '/api/soru/analiz' || yol == '/api/soru/rota' || yol == '/api/soru/rota-yenile') {
      premiumIstekleri.add('${r.method} ${yol.substring(9)}?tz=${r.url.queryParameters['tz']}');
      if (!paketli && !magazaPaketAcik) return _y(403, {'error': 'premium_gerekli', 'message': 'Bu özellik Premium pakete dahildir.'});
      if (premiumAgHatasi > 0) {
        premiumAgHatasi--;
        throw http.ClientException('bağlantı yok');
      }
      if (premiumHatasi > 0) {
        premiumHatasi--;
        return _y(503, {'error': 'gecici', 'message': ''});
      }
      final http.Response yanit;
      if (yol == '/api/soru/analiz') {
        yanit = _y(200, analizYaniti ?? {'cevap': 0, 'dogru': 0, 'yanlis': 0, 'pencereGun': 60, 'yeterli': false, 'dersler': [], 'zayifKonular': [], 'devam': null, 'denemeler': [], 'denemeDegisim': null});
      } else if (yol == '/api/soru/rota') {
        yanit = _y(200, rotaYaniti ?? {'rota': null, 'yeterli': rotaYeterli, 'gerekenCevap': 20});
      } else {
        yanit = rotaYenileYaniti == null ? _y(422, {'error': 'veri_yetersiz', 'message': 'Rota için en az 20 cevap ve en az bir zayıf konu gerekir.'}) : _y(200, {'rota': rotaYenileYaniti});
        if (rotaYenileYaniti != null) rotaYaniti = {'rota': rotaYenileYaniti};
      }
      if (premiumTut) {
        final c = Completer<void>();
        premiumTutulan.add(c);
        await c.future;
      }
      return yanit;
    }
    if (yol == '/api/soru/rapor') {
      raporlar.add(r.body);
      if (raporGorulmemis > 0) {
        raporGorulmemis--;
        return _y(404, {'error': 'yok', 'message': 'Bu soruyu henüz çözmediğin için bildiremezsin.'});
      }
      return _y(200, {'ok': true, 'mesaj': 'Bildirimin iletildi, teşekkürler. İnceleyip kararı biz vereceğiz; bu soru sana tekrar gösterilmez.'});
    }
    if (yol.startsWith('/api/soru/net-kurtarma')) {
      if (nkAgHatasi > 0) {
        nkAgHatasi--;
        throw http.ClientException('bağlantı yok');
      }
      if (yol == '/api/soru/net-kurtarma') {
        nkIstekleri.add('GET ?${r.url.query}');
        return _y(200, nkYaniti ?? {'paket': 'ucretsiz', 'bugun': '2026-11-30', 'veri': {'cevap': 0, 'farkliSoru': 0}, 'oneri': null, 'mesaj': 'Bu oturumda puanlanmış cevap yok.'});
      }
      final gb = jsonDecode(r.body) as Map<String, dynamic>;
      nkIstekleri.add('POST ${yol.substring('/api/soru/net-kurtarma-'.length)} ${jsonEncode(gb)}');
      if (nkSeviye < 1) return _y(403, {'error': 'paket_gerekli', 'message': 'Bu özellik Atılım ve Premium paketlerine dahildir.'});
      if (yol == '/api/soru/net-kurtarma-neden') return _y(200, {'neden': gb['neden'], 'etiket': gb['neden']});
      return nkAdimYaniti == null ? _y(409, {'error': 'yeni_soru_az', 'message': 'Bu konuda çözmediğin yalnızca 2 soru kaldı (bankada 30 soru var). Aynı soruları tekrar çözmek farklı soru ilerlemesi sayılmaz; yanlış defterinden tekrar yapabilirsin.'}) : _y(200, nkAdimYaniti!);
    }
    if (yol.startsWith('/api/soru/')) {
      if (!soruServisiAcik) return _y(404, {'error': 'yok', 'message': ''});
      if (yol == '/api/soru/ozet') {
        if (ozetOzel != null) return _y(200, ozetOzel!);
        return _y(200, {
          'toplam': 40,
          'dersler': {
            'mat': {'toplam': 30, 'konular': {'Sayılar': {'toplam': 30, 'zorluk': {'1': 10, '2': 10, '3': 10}}}},
            'turkce': {'toplam': 10, 'konular': {'Paragraf': {'toplam': 10, 'zorluk': {'2': 10}}}},
          },
        });
      }
      if (yol == '/api/soru/acik') {
        final l = [
          for (final e in oturumSahibi.entries)
            if (e.value == hesapId && !oturumDurumu.containsKey(e.key))
              {
                'oturum': e.key,
                'mod': oturumModu[e.key] ?? 'practice',
                'adet': sorular.length,
                'cevaplanan': (oturumModu[e.key] == 'exam' ? sinavCevaplari[e.key]?.length : cevaplar[e.key]?.length) ?? 0,
                'olusturma': oturumOlusturma[e.key] ?? sunucuSimdi,
                'sonaErme': sunucuSimdi + 86400000,
              }
        ];
        return _y(200, {'oturumlar': l});
      }
      final b = jsonDecode(r.body) as Map<String, dynamic>;
      if (yol == '/api/soru/devam') {
        devamIstekleri++;
        if (devamAgHatasi > 0) {
          devamAgHatasi--;
          throw http.ClientException('ağ koptu');
        }
        final id = '${b['oturum']}';
        if (oturumSahibi[id] != hesapId) return _y(404, {'error': 'yok'});
        if (oturumDurumu[id] == 'bitti') return _y(409, {'error': 'oturum_bitti'});
        if (oturumDurumu[id] == 'doldu') return _y(410, {'error': 'sure_doldu'});
        final sinav = oturumModu[id] == 'exam';
        final liste = sinav ? (sinavCevaplari[id] ?? const <(String, int)>[]) : (cevaplar[id] ?? const <(String, int)>[]);
        return _y(200, {
          'oturum': id,
          'mod': oturumModu[id] ?? 'practice',
          'adet': sorular.length,
          'sonaErme': sunucuSimdi + 86400000,
          'sorular': sorular,
          'kota': {'tur': 'soru', 'limit': 30, 'kalan': 30 - kotaKullanilan},
          'simdi': sunucuSimdi,
          'olusturma': oturumOlusturma[id] ?? sunucuSimdi,
          if (oturumSure[id] != null) 'sure': oturumSure[id],
          'cevaplar': [
            for (final (soru, secim) in liste)
              sinav ? {'soru': soru, 'secim': secim} : {'soru': soru, 'secim': secim, 'dogru': secim == dogruSecenek[soru], 'a': dogruSecenek[soru], 'x': _cozum(soru)}
          ],
        });
      }
      if (yol == '/api/soru/odak') {
        odakIstekleri.add(b);
        if (odakHata) return _y(503, {'error': 'gecici'});
        if (odakTurlari.add('${b['tur']}')) odakFm += 25; // aynı tur ikinci kez sayılmaz (sunucu gibi)
        return _y(200, {'fm': odakFm});
      }
      if (yol == '/api/soru/oturum') {
        sonOturumGovdesi = r.body;
        sonModu = '${b['mod']}';
        // Yanlış defteri: yalnız bu hesabın defterindeki sorular yeniden açılır; `haric` o soruyu dışarıda bırakır (docs/soru-bankasi-api.md)
        final tekrar = (b['tekrar'] as List?)?.cast<String>(), haric = (b['haric'] as List?)?.cast<String>() ?? const <String>[];
        if (tekrar != null) {
          if (b.keys.any((k) => !const {'istek', 'mod', 'adet', 'tekrar'}.contains(k))) return _y(400, {'error': 'tekrar'});
          final m = ((veriAlanlari ?? belgeler)['mistakes']?['mistakes'] as Map?) ?? const {};
          if (tekrar.any((id) => !m.containsKey(id))) return _y(400, {'error': 'tekrar'});
        }
        oturumIstekleri.add('${b['istek']}');
        if (b['karisik'] != null && (b['mod'] != 'practice' || b.keys.any((k) => !const {'istek', 'mod', 'adet', 'karisik'}.contains(k)) || !const {'SAY', 'EA', 'SOZ', 'DIL', 'TYT'}.contains(b['karisik']))) return _y(400, {'error': 'karisik'});
        var verilen = sorular.where((q) => (tekrar == null || tekrar.contains(q['id'])) && !haric.contains(q['id'])).toList();
        if (verilen.isEmpty) return _y(503, {'error': 'banka_yok', 'message': 'Uygun soru yok.'});
        final anahtarIstek = '$hesapId|${b['istek']}';
        var oturum = istekOturum[anahtarIstek];
        if (oturum == null) {
          if (limitDoldu || (b['mod'] == 'exam' && !paketli && kalanDeneme < 1)) return _y(402, {'error': 'limit', 'message': 'Ücretsiz hakkın bitti.'});
          if (b['mod'] == 'exam' && !paketli) kalanDeneme--;
          if (hakIsler && !paketli && b['mod'] == 'practice') {
            if (kalanSoruHak < 1) return _y(402, {'error': 'limit', 'message': 'Ücretsiz hakkın bitti.'});
            verilen = verilen.take([b['adet'] as int, kalanSoruHak].reduce((a, b) => a < b ? a : b)).toList();
            kalanSoruHak -= verilen.length;
          }
          kotaKullanilan++;
          oturum = 'o${kotaKullanilan.toString().padLeft(47, '0')}';
          istekOturum[anahtarIstek] = oturum;
          oturumSahibi[oturum] = hesapId;
          oturumModu[oturum] = '${b['mod']}';
          oturumOlusturma[oturum] = sunucuSimdi;
          if (b['sure'] != null) oturumSure[oturum] = b['sure'] as int;
        }
        if (yanitKaybi > 0) {
          yanitKaybi--;
          throw http.ClientException('yanıt kayboldu');
        }
        return _y(200, {'oturum': oturum, 'mod': '${b['mod']}', 'adet': verilen.length, 'sonaErme': 0, if (oturumSure[oturum] != null) 'sure': oturumSure[oturum], 'sorular': verilen, 'kota': {'tur': 'soru', 'limit': 30, 'kalan': 30 - kotaKullanilan}});
      }
      if (yol == '/api/soru/ilerleme') {
        if (ilerlemeHata500 > 0) {
          ilerlemeHata500--;
          return _y(500, {'error': 'sunucu'});
        }
        if (b.keys.any((k) => k != 'oturum' && k != 'tz')) return _y(400, {'error': 'bilinmeyen_alan'});
        final ids = b['oturum'] != null ? [b['oturum'] as String] : oturumSahibi.entries.where((e) => e.value == hesapId).map((e) => e.key).toList();
        for (final id in ids) {
          if (oturumSahibi[id] != hesapId) return _y(404, {'error': 'yok'});
          ilerlemeCagrilari.add((hesapId, id));
          for (final (soru, secim) in cevaplar[id] ?? const <(String, int)>[]) {
            if (!islendi.add('$hesapId|$id|$soru')) continue;
            final t = ilerlemeler.putIfAbsent(hesapId, () => {}).putIfAbsent('mat|Sayılar', () => [0, 0, 0]);
            t[secim == dogruSecenek[soru] ? 0 : 1]++;
            if (defterIsler) _deftereIsle(soru, secim);
          }
        }
        final bekleyen = oturumSahibi.entries.where((e) => e.value == hesapId && (cevaplar[e.key] ?? []).any((c) => !islendi.contains('$hesapId|${e.key}|${c.$1}'))).length;
        return _y(200, {'bekleyen': bekleyen});
      }
      if (yol == '/api/soru/cevap' && sonModu == 'exam') {
        cevapSayisi++;
        final l = sinavCevaplari.putIfAbsent(b['oturum'] as String, () => []);
        l.removeWhere((e) => e.$1 == b['soru']);
        l.add((b['soru'] as String, b['secim'] as int));
        return _y(200, {'kaydedildi': true}); // sınav: anahtar YOK
      }
      if (yol == '/api/soru/cevap') {
        cevapSayisi++;
        final dogru = dogruSecenek[b['soru']]!;
        (cevaplar[b['oturum'] as String] ??= []).add((b['soru'] as String, b['secim'] as int));
        return _y(200, {'dogru': b['secim'] == dogru, 'a': dogru, 'x': _cozum(b['soru'])});
      }
      if (yol == '/api/soru/bitir') oturumDurumu['${b['oturum']}'] = 'bitti';
      if (yol == '/api/soru/bitir' && sonModu == 'exam') {
        final l = sinavCevaplari[b['oturum'] as String] ?? [];
        var d = 0, y = 0;
        final satirlar = <Map<String, dynamic>>[];
        for (final q in sorular) {
          final c = l.where((e) => e.$1 == q['id']).toList();
          final a = dogruSecenek[q['id']]!;
          if (c.isEmpty) {
            satirlar.add({'id': q['id'], 'secim': null, 'a': a, 'x': _cozum(q['id']), 'dogru': null});
          } else {
            final ok = c.first.$2 == a;
            ok ? d++ : y++;
            satirlar.add({'id': q['id'], 'secim': c.first.$2, 'a': a, 'x': _cozum(q['id']), 'dogru': ok});
          }
        }
        return _y(200, {'oturum': b['oturum'], 'mod': 'exam', 'dogru': d, 'yanlis': y, 'bos': sorular.length - d - y, 'sorular': satirlar});
      }
      if (yol == '/api/soru/bitir') return _y(200, {'oturum': b['oturum'], 'mod': 'practice', 'dogru': 1, 'yanlis': 1, 'bos': 0, 'sorular': []});
    }
    return _y(404, {'error': 'yok'});
  }
}
