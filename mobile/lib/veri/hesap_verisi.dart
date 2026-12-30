import 'api.dart' show rozetKimlikleri;
import 'kartlar.dart';
import 'yanlis_defteri.dart';

/// Hesaptan (sunucudan) okunan çalışma verisi: web ile aynı belgeler (`profile`, `stats`, `plan`). Salt okunur.
/// Hiçbir alan uydurulmaz: veri yoksa null/boş döner ve ekran bunu açıkça söyler.
class PlanGorevi {
  final String id;
  final String metin;
  final int gun; // 0 = Pazartesi
  final String ders;
  final int dakika;
  final bool bitti;
  const PlanGorevi({this.id = '', required this.metin, required this.gun, required this.ders, required this.dakika, required this.bitti});
}

class GunSayisi {
  final String gun; // yyyy-MM-dd
  final int soru;
  final int dogru;
  final Map<String, int> konuSayisi; // site `daily[gün].tp`: "ders|konu" -> o gün çözülen soru
  final int odakDk; // site `daily[gün].fm`: o gün odak odasında geçen dakika
  const GunSayisi(this.gun, this.soru, this.dogru, [this.konuSayisi = const {}, this.odakDk = 0]);
}

/// Web `exams` belgesindeki deneme özeti (web ve mobil denemeleri birlikte; `qs` yok sayılır).
class DenemeKaydi {
  final String id;
  final String baslik;
  final String tur; // site sınav türü (TYT, SAY, EA, SOZ, YDT); kayıtta yoksa boş
  final int tarihMs;
  final int dogru;
  final int yanlis;
  final int bos;
  final double net;
  final bool mobil;
  const DenemeKaydi({required this.id, required this.baslik, this.tur = '', required this.tarihMs, required this.dogru, required this.yanlis, required this.bos, required this.net, required this.mobil});
}

class KonuBasarisi {
  final String ders;
  final String konu;
  final int dogru;
  final int yanlis;
  final int bos; // boş bırakılan soru da o konuda görülmüş sorudur (site `S.topic[..][2]`)
  const KonuBasarisi(this.ders, this.konu, this.dogru, this.yanlis, [this.bos = 0]);
  /// Site `konuOzet().n` ile aynı: doğru + yanlış + boş.
  int get cozulen => dogru + yanlis + bos;
  int get yuzde => cozulen == 0 ? 0 : (dogru * 100 / cozulen).round();
}

/// Zayıf konu kuralı (site `weakTopics` ile AYNI, tests/ortak/gelisim.json): boşlar dahil en az 5 soru ve EKRANDA YAZAN (tam sayıya yuvarlanmış) yüzde 70'in altında.
/// Yuvarlanmış yüzde kullanılır ki "%70" yazan bir konu aynı anda "%70'in altında" sayılmasın.
const int kZayifEnAzSoru = 5;
const int kZayifYuzde = 70;
bool zayifMi(KonuBasarisi k) => k.konu.isNotEmpty && k.cozulen >= kZayifEnAzSoru && k.yuzde < kZayifYuzde;

/// En zayıftan başlayarak; yüzde eşitse çok çözülen önce.
List<KonuBasarisi> zayifKonular(List<KonuBasarisi> konular) =>
    konular.where(zayifMi).toList()..sort((a, b) => a.yuzde != b.yuzde ? a.yuzde.compareTo(b.yuzde) : b.cozulen.compareTo(a.cozulen));

class HesapVerisi {
  final String ad;
  final String alan;
  final int gunlukHedef;
  final String sinavTarihi;
  final Map<String, GunSayisi> gunluk;
  final List<KonuBasarisi> konular;
  final List<PlanGorevi> plan;
  final List<DenemeKaydi> denemeler; // eskiden yeniye
  /// Hedef YKS puanı (site `profile.hedefPuan`); 0 = belirtilmedi.
  final int hedefPuan;
  /// Tanışma adımları tamam mı (site `profile.ok`). Adını ve alanını Ayarlar'dan zaten yazmış öğrenciye de yeniden sorulmaz.
  final bool tanismaTamam;
  final Map<String, KartDurumu> kartlar; // tekrar kartlarının durumu
  final Set<String> rozetler; // kazanılmış rozetler (site `stats.badges`)
  final List<YanlisKaydi> defter; // yanlış defteri (tekrar günü yakın olan önce)
  const HesapVerisi({
    required this.ad,
    required this.alan,
    required this.gunlukHedef,
    required this.sinavTarihi,
    required this.gunluk,
    required this.konular,
    required this.plan,
    this.denemeler = const [],
    this.defter = const [],
    this.kartlar = const {},
    this.rozetler = const {},
    this.hedefPuan = 0,
    this.tanismaTamam = true,
  });

  /// Profil kaydedildikten sonra belge yeniden okunmadan ekranda görünen kopya.
  HesapVerisi profille(Map<String, Object> p) => HesapVerisi(
        ad: '${p['name'] ?? ad}',
        alan: '${p['alan'] ?? alan}',
        gunlukHedef: (p['gunluk'] as int?) ?? gunlukHedef,
        sinavTarihi: '${p['examDate'] ?? sinavTarihi}',
        hedefPuan: (p['hedefPuan'] as int?) ?? hedefPuan,
        tanismaTamam: p['ok'] == true || tanismaTamam,
        gunluk: gunluk,
        konular: konular,
        plan: plan,
        denemeler: denemeler,
        defter: defter,
        kartlar: kartlar,
        rozetler: rozetler,
      );

  static const varsayilanSinav = '2027-06-19';

  static int _i(Object? v) => v is num ? v.toInt() : 0;
  static Map<String, dynamic> _m(Object? v) => v is Map ? Map<String, dynamic>.from(v) : <String, dynamic>{};

  factory HesapVerisi.alanlardan(Map<String, dynamic> alanlar) {
    final profil = _m(_m(alanlar['profile'])['profile']); // site belge biçimi: {_u, profile: {…}}
    final stats = _m(alanlar['stats']);
    final plan = _m(_m(alanlar['plan'])['plan']); // {_u, plan: {tasks}}
    final gunluk = <String, GunSayisi>{};
    _m(stats['daily']).forEach((g, v) {
      final d = _m(v);
      gunluk[g] = GunSayisi(g, _i(d['q']), _i(d['c']), {for (final e in _m(d['tp']).entries) e.key: _i(e.value)}, _i(d['fm']));
    });
    final konular = <KonuBasarisi>[];
    _m(stats['topic']).forEach((anahtar, v) {
      if (v is! List || v.length < 2) return;
      final parca = anahtar.split('|');
      konular.add(KonuBasarisi(parca.first, parca.length > 1 ? parca.sublist(1).join('|') : '', _i(v[0]), _i(v[1]), v.length > 2 ? _i(v[2]) : 0));
    });
    final gorevler = <PlanGorevi>[];
    final liste = plan['tasks'];
    if (liste is List) {
      for (final g in liste) {
        final t = _m(g);
        final metin = '${t['text'] ?? ''}'.trim();
        if (metin.isEmpty) continue;
        gorevler.add(PlanGorevi(id: '${t['id'] ?? ''}', metin: metin, gun: _i(t['day']).clamp(0, 6).toInt(), ders: '${t['s'] ?? ''}', dakika: _i(t['min']), bitti: t['done'] == true));
      }
    }
    final denemeler = <DenemeKaydi>[];
    final exListe = _m(alanlar['exams'])['exams'];
    if (exListe is List) {
      for (final e in exListe) {
        final m = _m(e);
        if (m['kind'] != 'exam' || m['net'] is! num) continue;
        denemeler.add(DenemeKaydi(
          id: '${m['id'] ?? ''}',
          baslik: '${m['title'] ?? 'Deneme'}',
          tur: '${m['type'] ?? ''}',
          tarihMs: _i(m['date']),
          dogru: _i(m['d']),
          yanlis: _i(m['y']),
          bos: _i(m['b']),
          net: (m['net'] as num).toDouble(),
          mobil: m['src'] == 'mobil',
        ));
      }
    }
    final hedef = _i(profil['gunluk']);
    final sinav = '${profil['examDate'] ?? ''}';
    return HesapVerisi(
      ad: '${profil['name'] ?? ''}'.trim(),
      alan: '${profil['alan'] ?? ''}',
      gunlukHedef: hedef > 0 ? hedef : 40,
      sinavTarihi: RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(sinav) ? sinav : varsayilanSinav,
      gunluk: gunluk,
      konular: konular,
      plan: gorevler,
      denemeler: denemeler,
      defter: yanlisKayitlari(alanlar['mistakes']),
      kartlar: kartDurumlari(alanlar['cards']),
      rozetler: rozetKimlikleri(stats['badges']),
      hedefPuan: _i(profil['hedefPuan']).clamp(0, 500).toInt(),
      tanismaTamam: profil['ok'] == true || ('${profil['name'] ?? ''}'.trim().isNotEmpty && alanAdlari.containsKey(profil['alan'])),
    );
  }

  static String gunAnahtari(DateTime d) => '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

  GunSayisi bugun(DateTime simdi) => gunluk[gunAnahtari(simdi)] ?? GunSayisi(gunAnahtari(simdi), 0, 0);

  /// Bugün tekrar zamanı gelen, bankadan yeniden açılabilen yanlışlar.
  List<YanlisKaydi> tekrarBekleyen(DateTime simdi) => defter.where((y) => !y.uretilmis && y.vakti(simdi)).toList();

  /// Tekrar vakti gelen kart sayısı (site `dueCount`) ve bugün kart çalışıldı mı.
  int kartVakti(DateTime simdi) => kartlar.values.where((k) => k.vade <= simdi.millisecondsSinceEpoch).length;
  bool bugunKartCalisildi(DateTime simdi) => kartlar.values.any((k) => gunAnahtari(DateTime.fromMillisecondsSinceEpoch(k.calisildi(simdi.millisecondsSinceEpoch))) == gunAnahtari(simdi));

  bool bugunTekrarEdildi(DateTime simdi) => defter.any((y) => y.bugunTekrarEdildi(simdi));

  /// Bugünden geriye [n] gün (eskiden yeniye).
  List<GunSayisi> sonGunler(DateTime simdi, int n) {
    final r = <GunSayisi>[];
    for (var i = n - 1; i >= 0; i--) {
      final g = gunAnahtari(DateTime(simdi.year, simdi.month, simdi.day - i));
      r.add(gunluk[g] ?? GunSayisi(g, 0, 0));
    }
    return r;
  }

  /// Site (`totals()`) ile aynı kaynak: günlük sayaçların toplamı. Günlük kayıt hiç yoksa konu toplamına düşer.
  int get toplamSoru => gunluk.isNotEmpty ? gunluk.values.fold(0, (a, g) => a + g.soru) : konular.fold(0, (a, k) => a + k.cozulen);
  int get toplamDogru => gunluk.isNotEmpty ? gunluk.values.fold(0, (a, g) => a + g.dogru) : konular.fold(0, (a, k) => a + k.dogru);

  /// Sınava kalan tam gün (en az 0). Site: ceil((sınav 10:15 +03:00 − şimdi) / gün).
  int kalanGun(DateTime simdi) => kalanGunTarih(sinavTarihi, simdi);

  /// Yalnız tarih metninden (YYYY-AA-GG) hesaplar: profil kaydedilince üst çubuk/karşılama, hesap verisini yeniden okumadan günceller.
  static int kalanGunTarih(String sinavTarihi, DateTime simdi) {
    final p = sinavTarihi.split('-').map(int.parse).toList();
    final hedef = DateTime.utc(p[0], p[1], p[2], 7, 15); // 10:15 +03:00
    final fark = hedef.difference(simdi.toUtc()).inMinutes / 1440;
    final g = fark.ceil();
    return g < 0 ? 0 : g;
  }

  /// "2027-06-19" → "2027"
  static String sinavYili(String sinavTarihi) => sinavTarihi.split('-').first;
}

const gunAdlari = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const aylarTr = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

/// "24 Kasım Salı"
/// Sunucunun 2027-06-30 biçimindeki tarihi ekranda 30.06.2027 olur; başka biçim olduğu gibi kalır.
String tarihNoktali(String iso) {
  final m = RegExp(r'^(\d{4})-(\d{2})-(\d{2})').firstMatch(iso);
  return m == null ? iso : '${m[3]}.${m[2]}.${m[1]}';
}

String tarihMetni(DateTime d) => '${d.day} ${aylarTr[d.month - 1]} ${gunAdlari[d.weekday - 1]}';

const alanAdlari = {'SAY': 'Sayısal', 'EA': 'Eşit Ağırlık', 'SOZ': 'Sözel', 'DIL': 'Dil'};
