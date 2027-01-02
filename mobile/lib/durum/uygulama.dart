import 'dart:async';
import 'dart:convert';
import 'dart:math';

import 'package:flutter/foundation.dart';

import '../veri/api.dart';
import '../veri/devam_kaydi.dart';
import '../veri/gunun_konulari.dart';
import '../veri/hesap_verisi.dart';
import '../veri/ilerleme.dart';
import '../veri/kartlar.dart';
import '../veri/modeller.dart';
import '../veri/oturum_deposu.dart';
import '../odeme/magaza_koprusu.dart';
import '../odeme/odeme.dart';
import '../ui/palet.dart';
import 'odak.dart';
import 'ses.dart';
import 'package:flutter/material.dart' show Color, ThemeMode;

enum Faz { yukleniyor, ag, giris, oturumBitti, ana }

/// Menü sekmesinin alt sayfaları (sitedeki Menü bölümü): null = menü listesi.
enum MenuSayfasi { gelisim, plan, yanlis, kart, paket, ayarlar, rota, analiz }

/// Uygulamanın kök durumu: oturum var mı, süresi doldu mu, ağ var mı.
class UygulamaModeli extends ChangeNotifier {
  final AkeApi api;
  final IlerlemeSenkron senkron;
  final AyarDeposu ayar;
  /// Açık deneme oturumunun planı (cihazda, hesap başına): "Kaldığın yerden devam et" için.
  late final DevamKaydi devamKaydi = DevamKaydi(ayar);
  final DateTime Function() saat; // test için değiştirilebilir saat
  /// Odak odası sayacı (aktif hesaba bağlı; sekmeler arasında yaşar).
  OdakSayaci? odak;

  /// Tekrar kartları (aktif hesaba bağlı; hesap değişince yenisi kurulur).
  KartDeposu? kartlar;
  /// Sesli okuma: üretimde main() verir; null ise hiçbir ekranda hoparlör düğmesi çizilmez.
  SesOkuyucu? ses;

  /// Üretimde main() gerçek köprüyü verir; testler sahte köprü verebilir veya mağazayı hiç açmaz.
  MagazaKoprusu? magaza;
  /// Satın alma dinleyicisi ekranlar arasında yaşar, çıkışta ve hesap değişiminde kapanır.
  OdemeModeli? odeme;
  Faz faz = Faz.yukleniyor;
  Kullanici? kullanici;
  ThemeMode tema = ThemeMode.system;
  /// Renk paleti ve (varsa) özel vurgu rengi: yalnız BU cihazda saklanır; sitedeki seçimle otomatik eşlenmez.
  String palet = 'mercan';
  /// Şeffaflık: 'opak' | 'dengeli' | 'berrak'. Palet ve tema tercihlerinden BAĞIMSIZ, yalnız bu cihazda saklanır.
  String cam = 'dengeli';
  Color? ozelRenk;
  /// Hareket: 'normal' | 'azalt' | 'kapali'. Kontrast: 'yuksek' | 'standart' | null (cihaz ayarı izlenir). Şeffaflık seçimini değiştirmezler.
  String hareket = 'normal';
  String? kontrast;
  /// Uygulama içi yazı boyutu (site `ake.yazi` ile aynı değerler): 'n' | 'l' | 'xl'. Cihazın yazı ayarıyla ÇARPILIR; yalnız bu cihazda saklanır.
  String yazi = 'n';
  /// Açılış animasyonu sıklığı: 'ilk' | 'gun' | 'her' | 'kapali'. Mevcut 'acilis' kaydı kullanılır (eski 'kapali' aynen geçerli; eski '1' = 'ilk').
  String acilisSiklik = 'ilk';
  /// Hangi açılış oynasın: 'esik' (Eşik Kapısı; yeni kullanıcıda varsayılan) | 'ake' (kısa işaret; eski kullanıcıda varsayılan) | 'iz' | 'yogunlas' | 'sayfa' (site `ake.acilis` değerleri). Yalnız bu cihazda saklanır.
  String acilisTur = 'ake';
  /// Kayıtlı seçim okundu mu (okunmadan hiçbir animasyon başlamaz).
  bool acilisTurBelli = false;
  /// Odak Odası: süreye bağlı ışık açık mı (varsayılan açık).
  bool odakIsik = true;

  /// Her yeni uygulama çalıştırıldığında bir kez oynayan giriş animasyonu.
  bool acilisOynat = false;
  /// «Açılışı izle» ile oynuyor: sahnenin hazırlanması daha uzun beklenir.
  bool acilisIzleniyor = false;
  /// Art arda yüklenemeden atlanan açılış sayısı. Üçten sonra uygulama açılışı beklemez; sahne hemen hazırsa yine oynar.
  int acilisDeneme = 0;
  bool _acilisKararlastirildi = false;

  /// Alt gezinmedeki etkin sekme (0 Ana sayfa, 1 Soru çöz, 2 Deneme, 3 AI, 4 Menü). Ekranlar buradan sekme değiştirebilir.
  int sekme = 0;

  /// Ana sayfadaki "Mini deneme" gibi kısayollar Deneme sekmesini hazır ayarla açar (ör. 'mini' = ¼ uzunluk); sekme bir kez okuyup temizler.
  String? denemeOnAyar;
  void sekmeGit(int i) {
    if (sekme == i) return;
    sekme = i;
    if (i == 4 && menuSayfasi == null) unawaited(planiTazele()); // Menü listesi açılırken Premium girişleri sunucudaki plana göre belirlenir
    notifyListeners();
  }

  /// Sunucunun söylediği paket (yalnız Menü'deki Premium girişlerini göstermek için; erişimi yine sunucu yetkilendirir).
  HesapDurumu? hesapDurumu;
  /// Test uzunluğu seçimi (3 · 5 · 10): Soru çöz ekranlarında ortak; uygulama açık kaldığı sürece korunur.
  int testAdedi = 10;
  bool get premiumMu => hesapDurumu?.plan == 'premium';
  int _planNesil = 0; // yalnız en son okuma uygulanır; hesap değiştiyse eski yanıt atılır

  Future<void> planiTazele() async {
    final id = kullanici?.id;
    if (id == null) return;
    final n = ++_planNesil;
    try {
      final d = await api.hesapDurumu(beklenenHesap: id);
      if (n == _planNesil && kullanici?.id == id) {
        hesapDurumu = d;
        notifyListeners();
      }
    } catch (_) {
      // okunamazsa önceki bilgi kalır; Premium girişleri yeni bir hesapta asla önceki hesaptan miras alınmaz (aşağıda sıfırlanır)
    }
  }

  /// Profilde KAYDEDİLEN güncel sınav tarihi (YYYY-AA-GG). Üst çubuk ve Ana sayfa karşılaması geri sayımı bundan okur; hesap verisi
  /// yeniden okunana kadar eski tarihte kalmasın diye. null = henüz profil kaydedilmedi (hesap verisindeki tarih geçerli).
  String? sinavTarihi;
  void sinavTarihiBildir(String tarih) {
    if (!RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(tarih) || tarih == sinavTarihi) return;
    sinavTarihi = tarih;
    notifyListeners();
  }

  void _planiSifirla() {
    sonVeri = null;
    sinavTarihi = null; // başka hesaba önceki hesabın sınav tarihi taşınmaz
    hesapDurumu = null;
    _planNesil++;
  }

  /// Menü sekmesinde açık alt sayfa (Gelişim, Plan, Ayarlar); null ise menü listesi.
  MenuSayfasi? menuSayfasi;
  void menuyeGit(MenuSayfasi? s) {
    sekme = 4;
    menuSayfasi = s;
    if (s == null) unawaited(planiTazele());
    notifyListeners();
  }

  /// Geri tuşu: önce menü alt sayfası, sonra Ana sayfaya; zaten Ana sayfadaysa false (sistem çıkar).
  bool geriGit() {
    if (sekme == 4 && menuSayfasi != null) {
      menuSayfasi = null;
    } else if (sekme != 0) {
      sekme = 0;
    } else {
      return false;
    }
    notifyListeners();
    return true;
  }

  /// Hesap silme: sunucu siler, yerel her şey temizlenir, giriş ekranına dönülür.
  Future<void> hesapSil() async {
    await api.hesapSil();
    _odemeyiKapat();
    _planiSifirla();
    senkron.temizle();
    kullanici = null;
    odak = null;
    kartlar = null;
    sekme = 0;
    menuSayfasi = null;
    faz = Faz.giris;
    notifyListeners();
  }

  UygulamaModeli(this.api, this.senkron, {AyarDeposu? ayar, DateTime Function()? saat})
      : ayar = ayar ?? BellekAyar(),
        saat = saat ?? DateTime.now {
    senkron.addListener(_ilerlemeIzle);
    api.oturumBittiDinleyici = () {
      _odemeyiKapat();
      _planiSifirla();
      sekme = 0;
      menuSayfasi = null;
      kullanici = null;
      odak = null;
      kartlar = null;
      senkron.oturumBitti();
      faz = Faz.oturumBitti;
      notifyListeners();
    };
  }

  int _islenen = 0;

  /// Yeni bir çalışma hesaba işlenince rozetler sunucuda bir kez hesaplanır (site her çalışmadan sonra aynı denetimi yapar). Olmazsa sessizce geçer:
  /// Gelişim açılınca yeniden denenir, çalışma kaydı etkilenmez.
  void _ilerlemeIzle() {
    if (senkron.islenen == _islenen) return;
    _islenen = senkron.islenen;
    unawaited(rozetKontrol().then((_) {}, onError: (Object _) {}));
  }

  Future<Set<String>> rozetKontrol() => api.rozetKontrol(tzDk: saat().timeZoneOffset.inMinutes, beklenenHesap: kullanici?.id);

  Future<void> ayarlariYukle() async {
    if (_acilisKararlastirildi) return; // Aynı süreçte ağ nedeniyle yeniden başlatma animasyonu tekrarlamaz.
    _acilisKararlastirildi = true;
    acilisOynat = true;
    try {
      final t = await ayar.oku('tema');
      tema = t == 'acik' ? ThemeMode.light : (t == 'koyu' ? ThemeMode.dark : ThemeMode.system);
      final pk = await ayar.oku('palet');
      palet = akePaletiBul(pk).kod;
      ozelRenk = akeRenkCoz(await ayar.oku('ozelrenk'));
      final c = await ayar.oku('cam');
      cam = (c == 'opak' || c == 'berrak') ? c! : 'dengeli';
      // Eski sürümlerin '1' (görüldü) kaydı artık açılışı engellemez.
      // Tam animasyon YALNIZ ilk açılışta; tekrar gelen kullanıcı beklemez (görüldü kaydı 'acilis_goruldu'). 'acilis'='kapali' her zaman kapatır.
      final h = await ayar.oku('hareket');
      hareket = (h == 'azalt' || h == 'kapali') ? h! : 'normal';
      final k = await ayar.oku('kontrast');
      kontrast = (k == 'yuksek' || k == 'standart') ? k : null;
      final y = await ayar.oku('yazi');
      yazi = (y == 'l' || y == 'xl') ? y! : 'n';
      final a = await ayar.oku('acilis');
      acilisSiklik = const ['gun', 'her', 'kapali'].contains(a) ? a! : 'ilk';
      final at = await ayar.oku('acilis_tur');
      if (at == null) {
        // Seçim hiç yapılmamış. YENİ kullanıcı (bu cihazda hiçbir ayar ve görüldü kaydı yok): Eşik Kapısı. Uygulamayı daha önce kullanan: alıştığı açılış kalır.
        // Karar bir kez verilip yazılır; hiçbir kayıtlı tercih silinmez ya da değiştirilmez.
        final eski = [t, pk, c, h, k, a, await ayar.oku('ozelrenk'), await ayar.oku('odak_isik'), await ayar.oku('acilis_goruldu'), await ayar.oku('acilis_gun')].any((x) => x != null) || await api.anahtariYukle();
        acilisTur = eski ? 'ake' : 'esik';
        await ayar.yaz('acilis_tur', acilisTur);
      } else {
        acilisTur = _acilisTurleri.contains(at) ? at : 'ake';
      }
      odakIsik = (await ayar.oku('odak_isik')) != 'kapali';
      acilisDeneme = int.tryParse(await ayar.oku('acilis_deneme') ?? '') ?? 0;
      acilisOynat = hareket == 'normal' &&
          switch (acilisSiklik) {
            'her' => true,
            'gun' => (await ayar.oku('acilis_gun')) != HesapVerisi.gunAnahtari(saat()),
            'kapali' => false,
            _ => (await ayar.oku('acilis_goruldu')) == null,
          };
    } catch (_) {
      // Ayar deposu okunamazsa bile o süreçte açılışın gösterilmesine izin ver.
    }
    acilisTurBelli = true;
  }

  /// Hesap verisi (profil, günlük sayılar, konu başarısı, plan): önce bekleyen cevaplar yazılır, sonra SUNUCUDAN okunur.
  Future<HesapVerisi> hesapVerisi() async {
    final id = kullanici?.id;
    await senkron.bosalt();
    final v = HesapVerisi.alanlardan(await api.veriOku());
    if (id != null && kullanici?.id == id) _veriBildir(v);
    return v;
  }

  /// Karışık test açılırken (yarım test sorgusu sürerken) ana düğme ikinci dokunuşu almaz.
  bool karisikAciliyor = false;
  void karisikAciliyorYap(bool v) {
    if (karisikAciliyor == v) return;
    karisikAciliyor = v;
    notifyListeners();
  }

  /// Bir test ekranından dönülünce artar: "Kaldığın yerden devam et" kartı listesini yeniden okur.
  final acikOturumlarDegisti = ValueNotifier<int>(0);

  /// Soru havuzunun özeti (ders → konu → soru sayısı). Uygulama açıkken bir kez okunur; okunamazsa boş kalır ve her konuda soru var sayılır.
  Ozet? havuz;
  Future<void>? _havuzIsi;
  bool konudaSoruYok(String ders, String konu) => havuz != null && havuz!.konular.isNotEmpty && (havuz!.konular[ders]?[konu] ?? 0) == 0;
  Future<void> havuzuOku() => havuz != null ? Future.value() : (_havuzIsi ??= _havuzOku());
  /// Karışık testte düşecek hak gösterilmeden önce sayılar tazelenir; okunamazsa eldeki sayılar kalır.
  Future<void> havuzuYenile() => _havuzIsi ??= _havuzOku();
  Future<void> _havuzOku() async {
    try {
      havuz = await api.ozet();
      notifyListeners();
    } catch (_) {
    } finally {
      _havuzIsi = null;
    }
  }

  /// Günlük soru hedefi (site `gunlukHedef`): ücretsiz hesapta günde 20 soru sınırını aşan hedef gösterilmez. Paket henüz okunmadıysa ücretsiz sayılır.
  int gunlukHedef(HesapVerisi v) => hesapDurumu?.paketli == true ? v.gunlukHedef : min(v.gunlukHedef, 20);

  /// Günün konuları gün boyu aynı kalır (site `ake.gp`): konu çözülünce zayıf ya da yeni olmaktan çıkar ama bugünün listesinden düşmez. Bu cihazda, hesap ve gün ile saklanır.
  ({String hesap, String gun, List<(String, String)> konular})? _gunKonulari;
  bool _gunKonulariOkundu = false;
  Future<void> gununKonulariniOku() async {
    if (_gunKonulariOkundu) return;
    try {
      final j = jsonDecode(await ayar.oku('gun_konulari') ?? 'null');
      if (j is Map && _gunKonulari == null) _gunKonulari = (hesap: '${j['h']}', gun: '${j['d']}', konular: [for (final k in j['w'] as List) ('${(k as List)[0]}', '${k[1]}')]);
    } catch (_) {
      // okunamayan kayıt yok sayılır, konular yeniden seçilir
    }
    _gunKonulariOkundu = true;
  }

  List<(String, String)> gununKonulari(HesapVerisi v, DateTime simdi) {
    final h = kullanici?.id ?? '', g = HesapVerisi.gunAnahtari(simdi), k = _gunKonulari;
    if (k != null && k.hesap == h && k.gun == g) return k.konular;
    final l = gununKonulariSec(v, simdi, havuz?.konular ?? const {});
    if ((havuz?.konular.isNotEmpty ?? false) && _gunKonulariOkundu) {
      // Havuz gelmeden seçim saklanmaz: yoksa öğrenci bütün gün önerisiz kalır.
      _gunKonulari = (hesap: h, gun: g, konular: l);
      unawaited(ayar.yaz('gun_konulari', jsonEncode({'h': h, 'd': g, 'w': [for (final (s, t) in l) [s, t]]})).catchError((Object _) {}));
    }
    return l;
  }

  /// Son okunan hesap verisi: üst çubuk, Menü ve Ayarlar'daki öğrenci profili için. Hesap değişince sıfırlanır.
  HesapVerisi? sonVeri;
  void _veriBildir(HesapVerisi v) {
    final e = sonVeri;
    sonVeri = v;
    if (e == null || e.ad != v.ad || e.alan != v.alan || e.gunlukHedef != v.gunlukHedef || e.hedefPuan != v.hedefPuan || e.tanismaTamam != v.tanismaTamam) notifyListeners();
  }

  /// Profil sunucuya yazıldıktan sonra çağrılır.
  void profilKaydedildi(Map<String, Object> degisen) {
    final v = sonVeri;
    if (v != null) _veriBildir(v.profille(degisen));
    if (degisen['examDate'] is String) sinavTarihiBildir('${degisen['examDate']}');
  }

  /// Ekranda görünen ad: profildeki ad, yoksa hesap adı (ikisi de yoksa boş).
  String get gorunenAd {
    final ad = sonVeri?.ad ?? '';
    return ad.isNotEmpty ? ad : (kullanici?.ad.trim() ?? '');
  }

  Future<void> temaDegistir(ThemeMode m) async {
    tema = m;
    notifyListeners();
    try {
      await ayar.yaz('tema', m == ThemeMode.light ? 'acik' : (m == ThemeMode.dark ? 'koyu' : 'sistem'));
    } catch (_) {}
  }

  Future<void> paletDegistir(String kod) async {
    palet = akePaletiBul(kod).kod;
    notifyListeners();
    try {
      await ayar.yaz('palet', palet);
    } catch (_) {}
  }

  Future<void> camDegistir(String deger) async {
    cam = (deger == 'opak' || deger == 'berrak') ? deger : 'dengeli';
    notifyListeners();
    try {
      await ayar.yaz('cam', cam);
    } catch (_) {}
  }

  Future<void> hareketDegistir(String deger) async {
    hareket = (deger == 'azalt' || deger == 'kapali') ? deger : 'normal';
    notifyListeners();
    try {
      await ayar.yaz('hareket', hareket);
    } catch (_) {}
  }

  Future<void> kontrastDegistir(String deger) async {
    kontrast = deger == 'yuksek' ? 'yuksek' : 'standart';
    notifyListeners();
    try {
      await ayar.yaz('kontrast', kontrast!);
    } catch (_) {}
  }

  Future<void> yaziDegistir(String deger) async {
    yazi = (deger == 'l' || deger == 'xl') ? deger : 'n';
    notifyListeners();
    try {
      await ayar.yaz('yazi', yazi);
    } catch (_) {}
  }

  Future<void> odakIsikDegistir(bool acik) async {
    odakIsik = acik;
    notifyListeners();
    try {
      await ayar.yaz('odak_isik', acik ? 'acik' : 'kapali');
    } catch (_) {}
  }

  /// Seçim anında oynatmaz; sıradaki uygun açılışta geçerli olur.
  Future<void> acilisSiklikDegistir(String deger) async {
    acilisSiklik = const ['gun', 'her', 'kapali'].contains(deger) ? deger : 'ilk';
    notifyListeners();
    try {
      await ayar.yaz('acilis', acilisSiklik);
    } catch (_) {}
    await _acilisGoruldu();
  }

  static const Set<String> _acilisTurleri = {'esik', 'iz', 'yogunlas', 'sayfa'};

  /// Seçim anında oynatmaz; sıradaki uygun açılışta ya da "Açılışı izle" ile oynar.
  Future<void> acilisTurDegistir(String deger) async {
    acilisTur = _acilisTurleri.contains(deger) ? deger : 'ake';
    notifyListeners();
    try {
      await ayar.yaz('acilis_tur', acilisTur);
    } catch (_) {}
  }

  /// Ayarlar → Açılışı izle: seçili açılış bir kez oynar (sıklık seçimi değişmez).
  void acilisOnizle() {
    if (acilisOynat || hareket != 'normal') return;
    acilisOynat = acilisIzleniyor = true;
    notifyListeners();
  }

  Future<void> _acilisGoruldu() async {
    try {
      await ayar.yaz('acilis_goruldu', '1');
      await ayar.yaz('acilis_gun', HesapVerisi.gunAnahtari(saat()));
      if (await ayar.oku('acilis_deneme') != null) await ayar.yaz('acilis_deneme', '0');
    } catch (_) {}
  }

  /// [renk] null ise özel renk kaldırılır (seçili palet geçerli kalır).
  Future<void> ozelRenkAyarla(Color? renk) async {
    ozelRenk = renk;
    notifyListeners();
    try {
      await ayar.yaz('ozelrenk', renk == null ? '' : akeRenkMetni(renk));
    } catch (_) {}
  }

  /// Açılış animasyonu bitti ya da geçildi: bu süreçte tekrar oynatılmaz.
  void acilisBitti() {
    if (!acilisOynat) return;
    acilisOynat = acilisIzleniyor = false;
    acilisDeneme = 0;
    unawaited(_acilisGoruldu()); // görüldü; 'ilk' ve 'gun' sıklığında bir sonraki açılışta oynamaz
    notifyListeners();
  }

  /// Sahne oynamadan kapandı (görüntüler vaktinde hazır olmadı): görüldü sayılmaz, uygulamanın sıradaki açılışında yeniden denenir.
  void acilisAtlandi() {
    if (!acilisOynat) return;
    if (!acilisIzleniyor) {
      acilisDeneme++;
      unawaited(ayar.yaz('acilis_deneme', '$acilisDeneme').catchError((Object _) {}));
    }
    acilisOynat = acilisIzleniyor = false;
    notifyListeners();
  }

  Future<void> baslat() async {
    faz = Faz.yukleniyor;
    await ayarlariYukle();
    notifyListeners();
    if (!await api.anahtariYukle()) {
      faz = Faz.giris;
      notifyListeners();
      return;
    }
    try {
      kullanici = await api.ben();
      faz = Faz.ana;
      _hesabaGec(kullanici!.id);
    } on ApiHata catch (h) {
      if (h.tur == HataTuru.oturum) {
        faz = Faz.oturumBitti; // dinleyici de aynı durumu kurar
      } else {
        faz = Faz.ag;
      }
    }
    notifyListeners();
  }

  Future<void> kodIste(String eposta) => api.kodGonder(eposta.trim().toLowerCase());

  Future<void> kodDogrula(String eposta, String kod) async {
    kullanici = await api.kodDogrula(eposta.trim().toLowerCase(), kod.replaceAll(RegExp(r'\D'), ''));
    faz = Faz.ana;
    sekme = 0;
    _hesabaGec(kullanici!.id);
    notifyListeners();
  }

  /// Aktif hesap bu kimliktir: başka hesabın bekleyen kayıtları silinir; bu hesabın işlenmemiş cevapları sunucudan toparlanır.
  void _hesabaGec(String id) {
    _odemeyiKapat();
    _planiSifirla();
    menuSayfasi = null;
    if (magaza != null) {
      odeme = OdemeModeli(api, magaza!, hesapId: id);
      unawaited(odeme!.baslat());
    }
    odak = OdakSayaci(
      ayar: ayar,
      hesapId: id,
      simdi: saat,
      gonder: (tur) => api.odakTuru(tur: tur, tzDk: saat().timeZoneOffset.inMinutes, beklenenHesap: id),
      yeniKimlik: () => yeniIstekKimligi(),
    )..yukle();
    kartlar = KartDeposu(api: api, ayar: ayar, hesapId: id, saat: saat);
    unawaited(kartlar!.bekleyeniGonder()); // önceki çalıştırmada yazılamayan kart çalışması
    senkron.hesapAyarla(id);
    senkron.supur();
    senkron.bosalt();
  }

  Future<void> cikis() async {
    _odemeyiKapat();
    _planiSifirla();
    await api.cikis();
    senkron.temizle();
    kullanici = null;
    odak = null;
    kartlar = null;
    sekme = 0;
    menuSayfasi = null;
    faz = Faz.giris;
    notifyListeners();
  }

  void yenidenGirisYap() {
    faz = Faz.giris;
    notifyListeners();
  }

  void _odemeyiKapat() {
    odeme?.dispose();
    odeme = null;
  }

  @override
  void dispose() {
    senkron.removeListener(_ilerlemeIzle);
    ses?.dispose();
    _odemeyiKapat();
    super.dispose();
  }

  /// Aynı istek tekrarlandığında sunucu aynı oturumu döner (kota ikinci kez düşmez). Her yeni oturum için yeni kimlik üretilir.
  static String yeniIstekKimligi([Random? r]) {
    final rnd = r ?? Random.secure();
    const harf = 'abcdefghijklmnopqrstuvwxyz0123456789';
    return 'm-${List.generate(30, (_) => harf[rnd.nextInt(harf.length)]).join()}';
  }
}
