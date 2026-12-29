import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/api.dart';
import '../veri/deneme_plani.dart';
import '../veri/katalog.dart';
import '../veri/modeller.dart';
import '../veri/ses_metni.dart';
import '../veri/hesap_verisi.dart';
import 'ake_tasarim.dart' show yatayTelefon;
import 'gelisim.dart' show DenemeGecmisiKarti;
import 'mat_metin.dart';
import 'ortak.dart';
import 'paylasim.dart';
import 'ses.dart';
import 'sik.dart';
import 'tema.dart';


/// Sitedeki TYT süresi: 120 soru / 165 dk (≈1,375 dk/soru). Süre istemcide sayılır; oturumun gerçek ömrü sunucuda 6 saattir.
int denemeSuresiDk(int adet) => (adet * 165 / 120).ceil();

String sureMetni(int sn) {
  final s = sn < 0 ? 0 : sn;
  final dk = s ~/ 60, kal = s % 60;
  return '${dk.toString().padLeft(2, '0')}:${kal.toString().padLeft(2, '0')}';
}

/// Denemenin adı; hesaptaki kayıtla aynı kural (lib/ilerleme.js denemeBasligi).
String denemeAdi(DenemePlani p) {
  if (!p.bolumlu) return p.ders == null ? 'Karışık deneme' : '${Katalog.dersAdi(p.ders!)} denemesi';
  final ek = switch (p.uzunluk) { DenemeUzunluk.tam => '', DenemeUzunluk.yarim => ' · yarım', DenemeUzunluk.mini => ' · mini', DenemeUzunluk.ozel => ' · özel' };
  return '${DenemeKatalogu.tur(p.tur!).ad} denemesi$ek';
}

/// "Deneme" sekmesi: sitedeki Deneme merkezi. Oturum (TYT, AYT Sayısal/EA/Sözel, YDT), uzunluk (tam, yarım, mini, kendi dağılımım),
/// bölüm tablosu ve süre; cevap anahtarı bitene kadar sunucuda kalır. "Serbest" tek ders ya da karışık deneme (20/40/80 soru) içindir.
/// Canlı deneme bu sürümde YOK.
class DenemeSekmesi extends StatefulWidget {
  final UygulamaModeli model;
  const DenemeSekmesi({super.key, required this.model});
  @override
  State<DenemeSekmesi> createState() => _DenemeSekmesiState();
}

const _serbest = 'SERBEST';

class _DenemeSekmesiState extends State<DenemeSekmesi> {
  late Future<(Ozet, HesapDurumu)> _f;
  String _tur = 'TYT'; // oturum; profil alanına göre ilk yüklemede ayarlanır
  bool _turSecildi = false;
  DenemeUzunluk _uzunluk = DenemeUzunluk.tam;
  final Map<String, int> _ozel = {};
  int? _sureDk; // null = otomatik
  String? _ders; // serbest: null = karışık
  int _adet = 20;
  List<DenemeKaydi> _gecmis = const []; // Gelişim ile aynı kaynak (hesaptaki `exams`); okunamazsa liste boş kalır, ekran bozulmaz
  late int _sonSekme;
  int _nesil = 0; // geç gelen eski okuma geçmişi/hakkı ezmesin

  @override
  void initState() {
    super.initState();
    _f = _yukle();
    _sonSekme = widget.model.sekme;
    widget.model.addListener(_modelDegisti);
  }

  @override
  void dispose() {
    widget.model.removeListener(_modelDegisti);
    super.dispose();
  }

  /// Sekme zaten açıkken Ana sayfadan "Mini deneme" kısayolu gelirse ¼ uzunluk hemen seçilir.
  void _modelDegisti() {
    final yeni = widget.model.sekme;
    if (yeni != _sonSekme) {
      _sonSekme = yeni;
      if (yeni == 2 && mounted) _yenile(); // Paketler'den dönüşte deneme hakkını tekrar oku.
    }
    if (widget.model.denemeOnAyar == 'mini' && mounted) {
      widget.model.denemeOnAyar = null;
      setState(() {
        _uzunluk = DenemeUzunluk.mini;
        _sureDk = null;
      });
    }
  }

  Future<(Ozet, HesapDurumu)> _yukle() async {
    final n = ++_nesil;
    final o = await widget.model.api.ozet();
    final h = await widget.model.api.hesapDurumu(beklenenHesap: widget.model.kullanici?.id);
    try {
      final v = await widget.model.hesapVerisi();
      if (n == _nesil) {
        _gecmis = v.denemeler;
        if (!_turSecildi) _tur = DenemeKatalogu.varsayilanTur(v.alan);
      }
    } catch (_) {
      if (n == _nesil) _gecmis = const [];
    }
    if (widget.model.denemeOnAyar == 'mini') {
      _uzunluk = DenemeUzunluk.mini; // Ana sayfa "Mini deneme" kısayolu (site: sıradaki mini deneme = ¼ uzunluk)
      widget.model.denemeOnAyar = null;
    }
    return (o, h);
  }

  void _yenile() {
    setState(() {
      _f = _yukle();
    });
  }

  void _turSec(String k) => setState(() {
        _tur = k;
        _turSecildi = true;
        _sureDk = null;
      });

  /// Seçime göre başlatılacak plan; başlatılamıyorsa null (soru yok).
  DenemePlani? _plan(Ozet ozet, List<DenemeSatiri> etkin, int adetSerbest, int sure) {
    if (_tur == _serbest) return DenemePlani(ders: _ders, adet: adetSerbest, sureDk: denemeSuresiDk(adetSerbest));
    final top = etkin.fold(0, (a, b) => a + b.n);
    if (top == 0) return null;
    return DenemePlani(tur: _tur, uzunluk: _uzunluk, satirlar: etkin, adet: top, sureDk: sure);
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return FutureBuilder<(Ozet, HesapDurumu)>(
      future: _f,
      builder: (context, s) {
        if (s.connectionState != ConnectionState.done) return const Yukleniyor(metin: 'Deneme hazırlanıyor…');
        if (s.hasError) return DurumKutusu(simge: Icons.cloud_off, baslik: 'Yüklenemedi', aciklama: hataMetni(s.error!), dugme: 'Tekrar dene', basinca: _yenile);
        final (ozet, hesap) = s.data!;
        final serbest = _tur == _serbest;
        // Serbest mod
        final dersler = Katalog.dersler.keys.where((d) => ozet.dersToplami(d) > 0).toList();
        final secilenToplam = _ders == null ? ozet.toplam : ozet.dersToplami(_ders!);
        final adetler = [20, 40, 80].where((a) => a <= secilenToplam || a == 20).toList();
        final adetS = adetler.contains(_adet) ? _adet : adetler.first;
        // Bölümlü mod: havuzda olmayan sorular istenmez (sunucuya giden sayı = en çok havuz kadar)
        final tur = DenemeKatalogu.tur(_tur == _serbest ? 'TYT' : _tur);
        final satirlar = DenemeKatalogu.satirlar(tur, _uzunluk, _ozel);
        final etkin = [for (final r in satirlar) if (math.min(r.n, ozet.dersToplami(r.ders)) > 0) DenemeSatiri(r.bolum, r.ders, r.tam, math.min(r.n, ozet.dersToplami(r.ders)))];
        final istenen = satirlar.fold(0, (a, b) => a + b.n);
        final toplam = etkin.fold(0, (a, b) => a + b.n);
        final otomatik = DenemeKatalogu.otomatikSure(tur, toplam);
        final sure = _sureDk ?? otomatik;
        final plan = _plan(ozet, etkin, adetS, sure);
        final hakYok = !hesap.paketli && hesap.kalanDeneme != null && hesap.kalanDeneme! < 1;
        final eksik = [for (final r in satirlar) if (r.n > ozet.dersToplami(r.ders)) '${Katalog.dersAdi(r.ders)} (${ozet.dersToplami(r.ders)})'];
        final ozetMetni = serbest ? '$adetS soru · ${denemeSuresiDk(adetS)} dk' : (toplam == 0 ? 'Bu oturum için havuzda soru yok; başka bir tür seç.' : '$toplam soru · ${sure == 0 ? 'süresiz' : '$sure dk'}');
        // Bölünmüş ekranın kısa penceresinde (360 dp altı) başlat bölümü alta sabitlenmez, listenin sonunda durur: sabit çubuklar pencereye sığmıyordu.
        final kisa = MediaQuery.sizeOf(context).height < 360;
        final baslat = Container(
          decoration: BoxDecoration(color: t.kart, border: Border(top: BorderSide(color: t.cizgi))),
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(serbest ? 'Serbest deneme' : (_uzunluk == DenemeUzunluk.tam ? tur.ad : '${tur.ad} · ${_uzunluk.ad}'), maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15)),
            Text(ozetMetni, key: const ValueKey('deneme-ozet'), style: TextStyle(color: t.murekkep2, fontSize: 14)),
            const SizedBox(height: 8),
            AkeDugme(
              'Denemeyi başlat',
              basinca: hakYok || plan == null
                  ? null
                  : () async {
                      await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => DenemeEkrani(model: widget.model, plan: plan)));
                      if (mounted) _yenile();
                    },
            ),
          ]),
        );
        return Column(children: [
          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
              children: [
                const SayfaBasligi('Denemeler'),
                const SizedBox(height: 8),
                Text(
                  hesap.paketli
                      ? 'Paketinde aylık deneme sınırı yok.'
                      : (hesap.kalanDeneme == null ? 'Bu ayki deneme hakkın okunamadı.' : (hakYok ? 'Bu ayki ücretsiz deneme hakkın bitti. Ay değişince yenilenir.' : 'Bu ay ${hesap.kalanDeneme} deneme hakkın var. Başlayınca düşer, yarım kalırsa geri verilmez.')),
                  key: const ValueKey('deneme-hak'),
                  style: TextStyle(color: hakYok ? t.uyari : t.murekkep2, height: 1.4),
                ),
                if (hakYok) ...[
                  const SizedBox(height: 10),
                  AkeDugme('Paketleri gör', key: const ValueKey('deneme-paketler'), tur: DugmeTuru.cizgili, basinca: () => widget.model.menuyeGit(MenuSayfasi.paket)),
                ],
                const SizedBox(height: 22),
                KartKutu(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const BolumBasligi('Oturum'),
                    const SizedBox(height: 10),
                    Bolmeli<String>(secenekler: [for (final x in DenemeKatalogu.turler) (x.kod, x.ad), (_serbest, 'Serbest')], secili: _tur, secince: _turSec, anahtar: (k) => 'deneme-tur-${k == _serbest ? 'serbest' : k}'),
                    const SizedBox(height: 10),
                    Text(
                      serbest ? 'Tek ders ya da karışık.' : '${tur.uzun} · resmî oturum ${tur.tamSoru} soru, ${tur.dakika} dakika',
                      key: const ValueKey('deneme-tur-aciklama'),
                      style: TextStyle(color: t.murekkep2, fontSize: 15, height: 1.35),
                    ),
                  ]),
                ),
                const SizedBox(height: 24),
                if (serbest)
                  KartKutu(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      const BolumBasligi('Ders'),
                      const SizedBox(height: 10),
                      Wrap(spacing: 8, runSpacing: 8, children: [
                        SecimCipi('Karışık', key: const ValueKey('deneme-ders-karisik'), secili: _ders == null, basinca: () => setState(() => _ders = null)),
                        for (final d in dersler) SecimCipi(Katalog.dersAdi(d), key: ValueKey('deneme-ders-$d'), secili: _ders == d, basinca: () => setState(() => _ders = d)),
                      ]),
                      const SizedBox(height: 16),
                      const BolumBasligi('Soru sayısı'),
                      const SizedBox(height: 10),
                      Bolmeli<int>(secenekler: [for (final a in adetler) (a, '$a soru, ${denemeSuresiDk(a)} dk')], secili: adetS, secince: (a) => setState(() => _adet = a), anahtar: (a) => 'deneme-adet-$a'),
                    ]),
                  )
                else ...[
                  KartKutu(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      const BolumBasligi('Uzunluk'),
                      const SizedBox(height: 10),
                      Bolmeli<DenemeUzunluk>(secenekler: [for (final u in DenemeUzunluk.values) (u, u.ad)], secili: _uzunluk, secince: (u) => setState(() { _uzunluk = u; _sureDk = null; }), anahtar: (u) => 'deneme-uzunluk-${u.kod}'),
                    ]),
                  ),
                  const SizedBox(height: 24),
                  _BolumTablosu(satirlar: satirlar, ozet: ozet, ozel: _uzunluk == DenemeUzunluk.ozel, toplam: istenen, degistir: (r, d) => setState(() { _ozel[r.anahtar] = (r.n + d).clamp(0, r.tam).toInt(); _sureDk = null; })),
                  if (eksik.isNotEmpty) ...[
                    const SizedBox(height: 8),
                    Text('Havuzda daha az soru var: ${eksik.join(', ')}.', key: const ValueKey('deneme-havuz-uyari'), style: TextStyle(color: t.uyari, fontSize: 14, height: 1.4)),
                  ],
                  const SizedBox(height: 24),
                  KartKutu(
                    child: Row(children: [
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          const BolumBasligi('Süre'),
                          const SizedBox(height: 2),
                          Text(_sureDk == null ? 'Otomatik: $otomatik dk' : (sure == 0 ? 'Süresiz çalışma' : 'Kendi süren'), key: const ValueKey('deneme-sure-aciklama'), style: TextStyle(color: t.murekkep2, fontSize: 15)),
                        ]),
                      ),
                      _Adimlayici(
                        anahtar: 'deneme-sure',
                        metin: sure == 0 ? '∞' : '$sure',
                        azalt: sure <= 0 ? null : () => setState(() => _sureDk = math.max(0, sure - 5)),
                        arttir: sure >= 300 ? null : () => setState(() => _sureDk = math.min(300, sure + 5)),
                      ),
                    ]),
                  ),
                ],
                if (_gecmis.isNotEmpty) ...[
                  const SizedBox(height: 28),
                  DenemeGecmisiKarti(denemeler: _gecmis),
                ],
                const SizedBox(height: 10),
                Text('Canlı deneme şimdilik yalnız akeakademi.com\'da.', style: TextStyle(color: t.murekkep3, fontSize: 14, height: 1.4)),
                if (kisa) ...[const SizedBox(height: 12), baslat],
              ],
            ),
          ),
          if (!kisa) baslat,
        ]);
      },
    );
  }
}

/// Bölüm tablosu (site: Bölüm · Ders · Havuz · Soru). "Kendi dağılımım"da her satır − / + ile ayarlanır.
class _BolumTablosu extends StatelessWidget {
  final List<DenemeSatiri> satirlar;
  final Ozet ozet;
  final bool ozel;
  final int toplam;
  final void Function(DenemeSatiri, int) degistir;
  const _BolumTablosu({required this.satirlar, required this.ozet, required this.ozel, required this.toplam, required this.degistir});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    String? son;
    return KartKutu(
      key: const ValueKey('deneme-bolumler'),
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 10),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        BaslikSatiri(
          baslik: const BolumBasligi('Bölümler'),
          yan: Text('Havuz ve soru', style: TextStyle(color: t.murekkep3, fontSize: 14)),
        ),
        const SizedBox(height: 4),
        for (final r in satirlar) ...[
          if (r.bolum != (son)) Padding(padding: const EdgeInsets.only(top: 10), child: Text((son = r.bolum), style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700, fontSize: 15))),
          Container(
            constraints: const BoxConstraints(minHeight: 44),
            decoration: BoxDecoration(border: Border(bottom: BorderSide(color: t.cizgi2))),
            child: Row(children: [
              Expanded(child: BolunmezMetin(Katalog.dersAdi(r.ders), style: TextStyle(color: t.murekkep, fontSize: 16))),
              Text('${ozet.dersToplami(r.ders)}', key: ValueKey('deneme-havuz-${r.ders}'), style: TextStyle(color: t.murekkep3, fontSize: 14)),
              const SizedBox(width: 12),
              if (ozel)
                _Adimlayici(anahtar: 'deneme-satir-${r.ders}', metin: '${r.n}', azalt: r.n <= 0 ? null : () => degistir(r, -1), arttir: r.n >= r.tam ? null : () => degistir(r, 1))
              else
                SizedBox(width: 36, child: Text('${r.n}', key: ValueKey('deneme-satir-${r.ders}'), textAlign: TextAlign.right, style: const TextStyle(fontWeight: FontWeight.w700))),
            ]),
          ),
        ],
        Container(
          margin: const EdgeInsets.only(top: 8),
          padding: const EdgeInsets.only(top: 8),
          decoration: BoxDecoration(border: Border(top: BorderSide(color: t.cizgi))),
          child: Row(children: [
            const Expanded(child: Text('Toplam', style: TextStyle(fontWeight: FontWeight.w700))),
            Text('$toplam', key: const ValueKey('deneme-toplam'), style: const TextStyle(fontWeight: FontWeight.w700)),
          ]),
        ),
      ]),
    );
  }
}

/// − değer + (44 dp dokunma hedefi).
class _Adimlayici extends StatelessWidget {
  final String anahtar;
  final String metin;
  final VoidCallback? azalt;
  final VoidCallback? arttir;
  const _Adimlayici({required this.anahtar, required this.metin, required this.azalt, required this.arttir});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    Widget dugme(String etiket, IconData ic, VoidCallback? f, String k) => Semantics(
          button: true,
          label: etiket,
          child: ExcludeSemantics(
            child: AkeDokun(
              basinca: f,
              child: Container(key: ValueKey(k), width: 44, height: 44, alignment: Alignment.center, child: Icon(ic, size: 22, color: f == null ? t.cizgiGuclu : t.murekkep)),
            ),
          ),
        );
    return Row(mainAxisSize: MainAxisSize.min, children: [
      dugme('Azalt', Icons.remove_rounded, azalt, '$anahtar-eksi'),
      SizedBox(width: 38, child: Text(metin, key: ValueKey('$anahtar-deger'), textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15))),
      dugme('Artır', Icons.add_rounded, arttir, '$anahtar-arti'),
    ]);
  }
}

/// Sınav oturumu: soru gezinme paleti, geri sayım, cevap sunucuya yazılır (anahtar dönmez), bitirince sonuç.
class DenemeEkrani extends StatefulWidget {
  final UygulamaModeli model;
  final DenemePlani plan;
  /// Doluysa yeni oturum AÇILMAZ: bu sunucu oturumu cevaplarıyla ve KALAN süreyle yeniden açılır. [plan] yalnız cihazda kayıt yoksa varsayılandır.
  final String? devam;
  const DenemeEkrani({super.key, required this.model, required this.plan, this.devam});
  @override
  State<DenemeEkrani> createState() => _DenemeEkraniState();
}

class _DenemeEkraniState extends State<DenemeEkrani> {
  OturumYaniti? _oturum;
  Object? _hata;
  bool _yukleniyor = true;
  int _sira = 0;
  final Map<String, int> _cevaplar = {}; // yalnız sunucuya KAYDEDİLEN cevaplar
  bool _kaydediliyor = false;
  bool _bitiyor = false;
  Object? _cevapHatasi;
  Timer? _zamanlayici;
  late int _kalanSn = _plan.sureDk * 60; // süresizde (0) geçen süre sayılır
  final String _istek = UygulamaModeli.yeniIstekKimligi();
  DateTime _baslangic = DateTime.now();
  late DenemePlani _plan = widget.plan; // devamda cihazdaki kayıtla değişebilir
  late final String _hesapId = widget.model.kullanici?.id ?? '';

  AkeApi get _api => widget.model.api;

  @override
  void initState() {
    super.initState();
    _baslat();
  }

  @override
  void dispose() {
    _zamanlayici?.cancel();
    sesiSustur(widget.model);
    super.dispose();
  }

  Future<void> _baslat() async {
    setState(() {
      _yukleniyor = true;
      _hata = null;
    });
    if (widget.devam != null) return _devamEt();
    try {
      final p = _plan;
      final o = p.bolumlu
          ? await _api.oturumOlustur(istek: _istek, adet: p.adet, sinav: true, bolumler: p.bolumlerJson(), tur: p.tur, uzunluk: p.uzunluk.kod, sure: p.sureDk)
          : await _api.oturumOlustur(istek: _istek, adet: p.adet, ders: p.ders, sinav: true, sure: p.sureDk);
      if (!mounted) return;
      setState(() {
        _oturum = o;
        _yukleniyor = false;
      });
      unawaited(widget.model.devamKaydi.denemeKaydet(_hesapId, o.oturum, p));
      _zamanlayici?.cancel();
      _zamanlayici = Timer.periodic(const Duration(seconds: 1), (_) => _tik());
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _hata = e;
        _yukleniyor = false;
      });
    }
  }

  /// Aynı sunucu oturumunu açar: cevaplar geri gelir, geçen süre SUNUCU saatiyle hesaplanır (cihaz saati oynansa da etkilemez).
  /// Plan cihazdaki kayıttan okunur; yoksa (yeniden kurulum) soru sayısına göre varsayılan süre kullanılır.
  Future<void> _devamEt() async {
    try {
      final y = await _api.oturumDevam(widget.devam!, beklenenHesap: _hesapId.isEmpty ? null : _hesapId);
      final kayit = await widget.model.devamKaydi.denemePlani(_hesapId, y.oturum.oturum);
      if (!mounted) return;
      final o = y.oturum;
      // Süre: SUNUCU değeri esastır (cihaz planı silinse/yeniden kurulsa da kaybolmaz); sunucuda yoksa (eski oturum) cihaz planı, o da yoksa varsayılan.
      final sunucuSure = o.sureDk;
      final plan = kayit != null
          ? (sunucuSure == null ? kayit : DenemePlani(tur: kayit.tur, uzunluk: kayit.uzunluk, satirlar: kayit.satirlar, ders: kayit.ders, adet: kayit.adet, sureDk: sunucuSure))
          : DenemePlani(adet: o.adet, sureDk: sunucuSure ?? denemeSuresiDk(o.adet));
      final verilen = {for (final c in y.cevaplar) c.soru: c.secim};
      var sira = o.sorular.indexWhere((q) => !verilen.containsKey(q.id));
      if (sira < 0) sira = 0;
      setState(() {
        _plan = plan;
        _oturum = o;
        _cevaplar
          ..clear()
          ..addAll(verilen);
        _sira = sira;
        _baslangic = DateTime.now().subtract(Duration(seconds: y.gecenSn));
        _kalanSn = plan.sureDk == 0 ? y.gecenSn : plan.sureDk * 60 - y.gecenSn;
        _yukleniyor = false;
      });
      _zamanlayici?.cancel();
      _zamanlayici = Timer.periodic(const Duration(seconds: 1), (_) => _tik());
      if (plan.sureDk > 0 && _kalanSn <= 0) unawaited(_bitir(sureDoldu: true)); // süre kapalıyken dolmuş: kayıtlı cevaplarla bitir
    } catch (e) {
      if (kaliciOturumHatasi(e)) unawaited(widget.model.devamKaydi.temizle(_hesapId)); // bitmiş/dolmuş oturumun planı cihazda kalmasın
      if (!mounted) return;
      setState(() {
        _hata = e;
        _yukleniyor = false;
      });
    }
  }

  void _tik() {
    if (!mounted || _oturum == null || _bitiyor) return;
    final gecen = DateTime.now().difference(_baslangic).inSeconds;
    if (_plan.sureDk == 0) {
      setState(() => _kalanSn = gecen); // süresiz: geçen süre görünür, otomatik bitirme yok
      return;
    }
    final kalan = _plan.sureDk * 60 - gecen;
    setState(() => _kalanSn = kalan);
    if (kalan <= 0) {
      _zamanlayici?.cancel();
      _bitir(sureDoldu: true);
    }
  }

  Future<void> _sec(int secim) async {
    final o = _oturum;
    if (o == null || _kaydediliyor || _bitiyor) return;
    final soru = o.sorular[_sira];
    setState(() {
      _kaydediliyor = true;
      _cevapHatasi = null;
    });
    try {
      await _api.sinavCevabi(oturum: o.oturum, soru: soru.id, secim: secim);
      if (mounted) setState(() => _cevaplar[soru.id] = secim);
    } catch (e) {
      if (mounted) setState(() => _cevapHatasi = e);
    } finally {
      if (mounted) setState(() => _kaydediliyor = false);
    }
  }

  Future<void> _bitirSor() async {
    final o = _oturum;
    if (o == null) return;
    final bos = o.sorular.length - _cevaplar.length;
    final onay = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Denemeyi bitir?'),
        content: Text(bos == 0 ? 'Tüm soruları cevapladın. Sonuç açıklanacak.' : '$bos soru boş. Bitirirsen cevaplar değiştirilemez ve sonuç açıklanır.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(c).pop(false), child: const Text('Devam et')),
          TextButton(key: const ValueKey('deneme-bitir-onay'), onPressed: () => Navigator.of(c).pop(true), child: const Text('Bitir')),
        ],
      ),
    );
    if (onay == true) await _bitir();
  }

  Future<void> _bitir({bool sureDoldu = false}) async {
    final o = _oturum;
    if (o == null || _bitiyor) return;
    setState(() {
      _bitiyor = true;
      _cevapHatasi = null;
    });
    try {
      final s = await _api.bitir(o.oturum);
      unawaited(widget.model.devamKaydi.temizle(_hesapId));
      // Deneme sonucu Gelişim geçmişine SUNUCUDA işlenir (stats + deneme özeti, çift sayım korumalı); uygulama sayaç göndermez.
      final hesap = widget.model.kullanici?.id ?? '';
      if (hesap.isNotEmpty) {
        widget.model.senkron.ekle(hesapId: hesap, oturum: o.oturum);
        widget.model.senkron.bosalt();
      }
      if (!mounted) return;
      _zamanlayici?.cancel();
      await Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => DenemeSonucEkrani(model: widget.model, sonuc: s, sorular: o.sorular, sureDoldu: sureDoldu, harcananSn: DateTime.now().difference(_baslangic).inSeconds, plan: _plan)));
    } catch (e) {
      if (mounted) {
        setState(() {
          _cevapHatasi = e;
          _bitiyor = false;
        });
      }
    }
  }

  Future<bool> _cikisSor() async {
    if (_oturum == null) return true;
    final onay = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Denemeden çıkılsın mı?'),
        content: const Text('Çıkarsan sonra Ana sayfadaki "Kaldığın yerden devam et" ile dönebilirsin. Cevapların ve kalan süren korunur; süre dolarsa oturum kapanır.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(c).pop(false), child: const Text('Devam et')),
          TextButton(onPressed: () => Navigator.of(c).pop(true), child: const Text('Çık')),
        ],
      ),
    );
    return onay == true;
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final o = _oturum;
    return PopScope(
      canPop: o == null,
      onPopInvokedWithResult: (didPop, _) async {
        if (didPop) return;
        final nav = Navigator.of(context);
        if (await _cikisSor()) {
          _zamanlayici?.cancel();
          nav.pop();
        }
      },
      child: AkeSayfa(
        kendiKenari: true,
        sinirsiz: o != null && yatayTelefon(context),
        baslik: o == null ? 'Deneme' : 'Soru ${_sira + 1} / ${o.sorular.length}',
        sag: o == null
            ? null
            : Padding(
                padding: const EdgeInsets.only(right: 8),
                child: Row(mainAxisSize: MainAxisSize.min, children: [
                  Container(key: const ValueKey('deneme-sure'), child: Text(sureMetni(_kalanSn), style: rakamStili(_plan.sureDk > 0 && _kalanSn < 300 ? t.yanlis : t.murekkep2, 16, agirlik: FontWeight.w600))),
                  if (widget.model.ses != null) SesDugmesi(model: widget.model, anahtar: 'soru-${o.sorular[_sira].id}', metin: () => soruSesi(o.sorular[_sira]), dil: o.sorular[_sira].ders == 'ingilizce' ? 'en' : 'tr'),
                ]),
              ),
        govde: _yukleniyor
            ? const Yukleniyor(metin: 'Deneme hazırlanıyor…')
            : (_hata != null || o == null)
                ? DurumKutusu(
                    simge: Icons.cloud_off,
                    baslik: _hata is ApiHata && (_hata as ApiHata).tur == HataTuru.limit ? 'Deneme hakkın bitti' : 'Deneme başlatılamadı',
                    aciklama: hataMetni(_hata ?? 'x'),
                    dugme: _hata is ApiHata && (_hata as ApiHata).tur == HataTuru.limit ? 'Paketleri gör' : (widget.devam != null && kaliciOturumHatasi(_hata) ? 'Geri dön' : 'Tekrar dene'),
                    basinca: _hata is ApiHata && (_hata as ApiHata).tur == HataTuru.limit
                        ? () { Navigator.of(context).pop(); widget.model.menuyeGit(MenuSayfasi.paket); }
                        : (widget.devam != null && kaliciOturumHatasi(_hata) ? () => Navigator.of(context).pop() : _baslat),
                  )
                : _icerik(t, o),
      ),
    );
  }

  void _soruyaGit(int i) {
    sesiSustur(widget.model);
    setState(() => _sira = i);
  }

  Widget _icerik(AkeTok t, OturumYaniti o) {
    final soru = o.sorular[_sira];
    final secili = _cevaplar[soru.id];
    final mq = MediaQuery.paddingOf(context); // yatayda çentik / sistem gezinme çubuğu payı (dikeyde 0)
    final sol = math.max(16.0, mq.left + 8), sag = math.max(16.0, mq.right + 8);
    final soruBolumu = <Widget>[
      Row(children: [
        DersKaresi(dersRengi(context, soru.ders).metin),
        const SizedBox(width: 8),
        Expanded(child: Text(Katalog.dersAdi(soru.ders), style: TextStyle(color: t.murekkep2, fontSize: 14))),
        Text('${_cevaplar.length} cevaplandı', style: TextStyle(color: t.murekkep2, fontSize: 14)),
      ]),
      const SizedBox(height: 14),
      if (soru.paragraf != null) ...[
        Text(soru.paragraf!, style: AkeYazi.parca.copyWith(color: t.murekkep)),
        const SizedBox(height: 18),
        Divider(height: 1, thickness: 1, color: t.cizgi),
        const SizedBox(height: 18),
      ],
      MatMetin(soru.metin, stil: AkeYazi.soru),
    ];
    final sikBolumu = <Widget>[
      for (final i in soru.sira) ...[ // i: özgün şık numarası; harf ekrandaki yerdir
        Semantics(
          button: true,
          selected: secili == i,
          label: 'Şık ${soru.harf(i)}: ${matOkunus(soru.secenekler[i])}',
          child: ExcludeSemantics(
            child: AkeDokun(
              basinca: _kaydediliyor || _bitiyor ? null : () => _sec(i),
              child: KeyedSubtree(key: ValueKey('deneme-sik-$i'), child: SikCizimi(harf: soru.harf(i), metin: soru.secenekler[i], secili: secili == i, alcak: yatayTelefon(context))),
            ),
          ),
        ),
      ],
      if (_cevapHatasi != null)
        KartKutu(renk: t.uyariZemin, child: Text(hataMetni(_cevapHatasi!), style: TextStyle(color: t.uyari))),
      const SizedBox(height: 22),
      Text('Sorular', style: TextStyle(color: t.murekkep2, fontWeight: FontWeight.w600, fontSize: 15)),
      const SizedBox(height: 8),
      Wrap(spacing: 6, runSpacing: 6, children: [
        for (var i = 0; i < o.sorular.length; i++)
          Semantics(
            button: true,
            label: 'Soru ${i + 1}${_cevaplar.containsKey(o.sorular[i].id) ? ', cevaplandı' : ''}',
            child: ExcludeSemantics(
              child: AkeDokun(
                basinca: () => _soruyaGit(i),
                child: Container(
                  key: ValueKey('palet-$i'),
                  width: 44,
                  height: 44,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: _cevaplar.containsKey(o.sorular[i].id) ? t.girinti : null,
                    borderRadius: BorderRadius.circular(AkeKose.sm),
                    border: Border.all(color: i == _sira ? t.murekkep : Colors.transparent, width: 1.5),
                  ),
                  child: Text('${i + 1}', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15, color: i == _sira || _cevaplar.containsKey(o.sorular[i].id) ? t.murekkep : t.murekkep2)),
                ),
              ),
            ),
          ),
      ]),
    ];
    final dugmeler = Row(children: [
      Expanded(child: AkeDugme('Önceki', tur: DugmeTuru.cizgili, basinca: _sira == 0 ? null : () => _soruyaGit(_sira - 1))),
      const SizedBox(width: 10),
      Expanded(
        child: _sira + 1 < o.sorular.length
            ? AkeDugme('Sonraki', basinca: () => _soruyaGit(_sira + 1))
            : AkeDugme(_bitiyor ? 'Bitiriliyor…' : 'Bitir', basinca: _bitiyor ? null : _bitirSor),
      ),
    ]);
    if (yatayTelefon(context)) {
      return Row(key: const ValueKey('deneme-iki-panel'), crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Expanded(child: ListView(primary: false, padding: EdgeInsets.fromLTRB(sol, 12, 16, 12), children: soruBolumu)),
            Padding(padding: EdgeInsets.fromLTRB(sol, 0, 16, 8 + mq.bottom), child: dugmeler),
          ]),
        ),
        VerticalDivider(width: 1, thickness: 1, color: t.cizgi),
        Expanded(child: ListView(padding: EdgeInsets.fromLTRB(16, 0, sag, 12 + mq.bottom), children: sikBolumu)),
      ]);
    }
    return Column(children: [
      Expanded(
        child: ListView(
          padding: EdgeInsets.fromLTRB(sol, 14, sag, 12),
          children: [...soruBolumu, const SizedBox(height: 18), Divider(height: 1, thickness: 1, color: t.cizgi), ...sikBolumu],
        ),
      ),
      Container(
        decoration: BoxDecoration(color: t.kart, border: Border(top: BorderSide(color: t.cizgi))),
        padding: EdgeInsets.fromLTRB(sol, 10, sag, 10 + mq.bottom),
        child: dugmeler,
      ),
    ]);
  }
}

/// Deneme sonucu: net, doğru/yanlış/boş, soru bazlı çözüm (anahtar ve açıklama sunucudan, bitişte gelir).
class DenemeSonucEkrani extends StatelessWidget {
  final UygulamaModeli model;
  final OturumSonucu sonuc;
  final List<Soru> sorular;
  final bool sureDoldu;
  final int harcananSn;
  final DenemePlani plan;
  const DenemeSonucEkrani({super.key, required this.model, required this.sonuc, required this.sorular, required this.sureDoldu, required this.harcananSn, required this.plan});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final satirlar = {for (final s in sonuc.sorular) s.id: s};
    return AkeSayfa(
      baslik: 'Deneme sonucu',
      geriGoster: false,
      govde: ListView(
        padding: const EdgeInsets.fromLTRB(16, 18, 16, 24),
        children: [
          if (sureDoldu) Padding(padding: const EdgeInsets.only(bottom: 10), child: Text('Süre doldu, deneme otomatik bitirildi.', style: TextStyle(color: t.uyari, fontWeight: FontWeight.w600))),
          Row(crossAxisAlignment: CrossAxisAlignment.baseline, textBaseline: TextBaseline.alphabetic, children: [
            Flexible(child: FittedBox(fit: BoxFit.scaleDown, child: Text(sonuc.net.toStringAsFixed(2).replaceAll('.', ','), key: const ValueKey('deneme-net'), style: rakamStili(t.murekkep, 52)))),
            const SizedBox(width: 10),
            Text('net', style: TextStyle(color: t.murekkep2, fontSize: 18)),
          ]),
          const SizedBox(height: 6),
          Text('${sonuc.dogru} doğru, ${sonuc.yanlis} yanlış, ${sonuc.bos} boş. Süre ${sureMetni(harcananSn)}', key: const ValueKey('deneme-dyb'), style: TextStyle(color: t.murekkep2)),
          if (plan.bolumlu && plan.bolumAdlari.length > 1) ...[
            const SizedBox(height: 24),
            _DersDers(plan: plan, sorular: sorular, satirlar: satirlar),
          ],
          const SizedBox(height: 28),
          const BolumBasligi('Çözümler'),
          const SizedBox(height: 10),
          for (var i = 0; i < sorular.length; i++) _SatirKarti(no: i + 1, soru: sorular[i], satir: satirlar[sorular[i].id]),
          const SizedBox(height: 12),
          AkeDugme('Sonucu paylaş', key: const ValueKey('deneme-paylas'), tur: DugmeTuru.cizgili, simge: Icons.ios_share_rounded, basinca: () => DenemePaylasimi.ac(context, DenemeKarti(baslik: denemeAdi(plan), net: sonuc.net, dogru: sonuc.dogru, yanlis: sonuc.yanlis, bos: sonuc.bos), yil: HesapVerisi.sinavYili(model.sonVeri?.sinavTarihi ?? HesapVerisi.varsayilanSinav))),
          const SizedBox(height: 10),
          AkeDugme('Yeni deneme', basinca: () {
            Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => DenemeEkrani(model: model, plan: plan)));
          }),
          const SizedBox(height: 10),
          AkeDugme('Deneme sayfasına dön', tur: DugmeTuru.cizgili, basinca: () => Navigator.of(context).popUntil((r) => r.isFirst)),
        ],
      ),
    );
  }
}

/// Sitedeki "Ders ders" tablosu: bölüm başına D / Y / B / net (soru sonuçlarından hesaplanır).
class _DersDers extends StatelessWidget {
  final DenemePlani plan;
  final List<Soru> sorular;
  final Map<String, SonucSatir> satirlar;
  const _DersDers({required this.plan, required this.sorular, required this.satirlar});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final harita = plan.dersBolum;
    final d = <String, int>{}, y = <String, int>{}, b = <String, int>{};
    for (final q in sorular) {
      final bolum = harita[q.ders];
      if (bolum == null) continue;
      final r = satirlar[q.id];
      if (r?.secim == null) {
        b[bolum] = (b[bolum] ?? 0) + 1;
      } else if (r?.dogru == true) {
        d[bolum] = (d[bolum] ?? 0) + 1;
      } else {
        y[bolum] = (y[bolum] ?? 0) + 1;
      }
    }
    final adlar = plan.bolumAdlari.where((a) => (d[a] ?? 0) + (y[a] ?? 0) + (b[a] ?? 0) > 0).toList();
    if (adlar.length < 2) return const SizedBox.shrink(); // site gibi: tek bölüm varsa ders ders tablosu gösterilmez
    Widget hucre(String m, {bool kalin = false, double genislik = 34}) => SizedBox(width: genislik, child: Text(m, textAlign: TextAlign.right, style: TextStyle(fontWeight: kalin ? FontWeight.w700 : FontWeight.w400, fontSize: 15)));
    String net(double v) => v.toStringAsFixed(2).replaceAll('.', ',');
    return KartKutu(
      key: const ValueKey('deneme-ders-ders'),
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 10),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const BolumBasligi('Ders ders'),
        const SizedBox(height: 8),
        Row(children: [
          Expanded(child: Text('Bölüm', style: TextStyle(color: t.murekkep2, fontSize: 14))),
          for (final h in ['D', 'Y', 'B']) hucre(h),
          hucre('Net', genislik: 52),
        ]),
        for (final a in adlar)
          Container(
            constraints: const BoxConstraints(minHeight: 40),
            decoration: BoxDecoration(border: Border(top: BorderSide(color: t.cizgi))),
            child: Row(children: [
              Expanded(child: Text(a, style: const TextStyle(fontWeight: FontWeight.w600))),
              hucre('${d[a] ?? 0}'),
              hucre('${y[a] ?? 0}'),
              hucre('${b[a] ?? 0}'),
              SizedBox(width: 52, child: Text(net((d[a] ?? 0) - (y[a] ?? 0) / 4), key: ValueKey('deneme-bolum-net-$a'), textAlign: TextAlign.right, style: const TextStyle(fontWeight: FontWeight.w700))),
            ]),
          ),
      ]),
    );
  }
}

class _SatirKarti extends StatelessWidget {
  final int no;
  final Soru soru;
  final SonucSatir? satir;
  const _SatirKarti({required this.no, required this.soru, required this.satir});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final secim = satir?.secim;
    final dogruS = satir?.dogruSecenek;
    final dogru = satir?.dogru == true;
    final bos = secim == null;
    final renk = bos ? t.murekkep3 : (dogru ? t.dogru : t.yanlis);
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: KartKutu(
        padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            Icon(bos ? Icons.remove_rounded : (dogru ? Icons.check_rounded : Icons.close_rounded), color: renk, size: 20),
            const SizedBox(width: 8),
            Expanded(child: Text('Soru $no, ${Katalog.dersAdi(soru.ders)}', style: TextStyle(color: t.murekkep2, fontSize: 14))),
          ]),
          const SizedBox(height: 8),
          MatMetin(soru.metin, maxLines: 4, overflow: TextOverflow.ellipsis, stil: AkeYazi.cozum),
          const SizedBox(height: 8),
          Text(
            bos ? 'Boş bıraktın' : 'Senin cevabın: ${soru.harf(secim)}',
            style: TextStyle(color: renk, fontWeight: FontWeight.w600, fontSize: 15),
          ),
          if (dogruS != null && dogruS >= 0 && dogruS < 5) MatMetin('Doğru cevap: ${soru.harf(dogruS)}  ${soru.secenekler[dogruS]}', stil: TextStyle(color: t.dogru, fontWeight: FontWeight.w600, fontSize: 15, height: 1.35)),
          if (satir?.aciklama != null) ...[
            const SizedBox(height: 8),
            MatMetin(satir!.aciklama!, stil: AkeYazi.cozum.copyWith(color: t.murekkep2, fontSize: 16)),
          ],
        ]),
      ),
    );
  }
}
