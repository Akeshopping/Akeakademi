import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' show ImageFilter;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart' show RenderBox;
import 'package:flutter/services.dart';

import '../durum/uygulama.dart';
import '../veri/api.dart';
import '../veri/hak_hesabi.dart';
import '../veri/ilerleme.dart';
import '../veri/katalog.dart';
import '../veri/modeller.dart';
import '../veri/ses_metni.dart';
import 'ake_tasarim.dart';
import 'net_kurtarma.dart';
import 'soru_bildir.dart';
import 'mat_metin.dart';
import 'ortak.dart';
import 'ses.dart';
import 'tema.dart';

enum _Evre { yukleniyor, hata, bos, soru, onay }


/// Bir soru oturumu: sunucudan oturum açılır, sorular cevapsız gelir, şık seçilip gönderilince sunucu doğru/yanlış ve açıklamayı döner.
class SoruEkrani extends StatefulWidget {
  final UygulamaModeli model;
  final String? ders;
  final String? konu;
  final int adet;
  final int? zorluk;
  /// Soru arama: metin içinde geçen kelime (sunucu `ara` filtresi).
  final String? ara;
  /// Rota/analizden açıldıysa sonuç ekranında başa dönen düğmenin etiketi (örn. "Rotaya dön"); null ise yoktur.
  final String? donusEtiketi;
  /// Sonuç ekranı kapanınca (düğme ya da geri hareketi) çağrılır: rota/analiz güncel cevaplardan yeniden okunur.
  final VoidCallback? donusBildir;
  /// Net Kurtarma adımı: yalnız çözülmemiş farklı sorular (sunucu seçer); sonuçta "Yeni 10 soru" yerine adım özeti gösterilir.
  final bool yeni;
  /// Doluysa yeni oturum AÇILMAZ: bu sunucu oturumu cevaplarıyla yeniden açılır ("Kaldığın yerden devam et"); ücretsiz hak ikinci kez düşmez.
  final String? devam;
  /// Seçime uyan çözülebilir soru sayısı (biliniyorsa; konu ekranı gönderir). Hak uyarısı "ayrılacak = min(istenen, kalan hak, stok)" kuralını
  /// sunucuyla aynı şekilde uygular; null ise yalnız kalan hak sınırlar.
  final int? stok;
  /// Yanlış defterinden yeniden çözme: yalnız bu sorular açılır (sunucu, sorunun bu hesabın defterinde olduğunu denetler).
  final List<String>? tekrar;
  /// "Benzerini çöz": ders ve konudan, bu sorular dışında.
  final List<String>? haric;
  /// Üretimde HEP açık. Yalnız eski testlerin (hak bildirimi olmadan açılan akışlar) kapatması için: yeni bildirim testi açık bırakır.
  static bool hakBildirimiAcik = true;
  const SoruEkrani({super.key, required this.model, this.ders, this.konu, this.adet = 10, this.zorluk, this.ara, this.donusEtiketi, this.donusBildir, this.yeni = false, this.devam, this.stok, this.tekrar, this.haric});
  @override
  State<SoruEkrani> createState() => _SoruEkraniState();
}

class _SoruEkraniState extends State<SoruEkrani> {
  _Evre _evre = _Evre.yukleniyor;
  HesapDurumu? _hak; // ücretsiz hesapta başlamadan gösterilen hak ayırma bildirimi için
  Object? _hata;
  OturumYaniti? _oturum;
  int _sira = 0;
  int? _secili;
  double _govdeUst = -1; // gövdenin pencere içindeki üst konumu (yatay menteşe hesabı için)
  CevapSonucu? _sonuc; // geçerli sorunun sonucu (cevaplandıysa)
  bool _gonderiliyor = false;
  Object? _cevapHatasi;
  final ScrollController _kaydirma = ScrollController();
  final ScrollController _kaydirmaSol = ScrollController(); // iki panelli düzende soru metni paneli
  final GlobalKey _geriBildirimAnahtari = GlobalKey();

  /// Bu soru oturumu denemesinin kimliği: ağ hatasında "Tekrar dene" AYNI kimlikle gider; yanıt kaybolduysa sunucu aynı oturumu döner,
  /// ikinci kota kullanımı olmaz. Yeni oturum ("Yeni 10 soru") yeni ekran = yeni kimlik.
  final String _istekKimligi = UygulamaModeli.yeniIstekKimligi();

  /// Kayıtlar, ekran açıldığındaki hesaba bağlanır (oturum başka hesaba geçse bile bu hesap dışında yazılamaz).
  late final String _hesapId = widget.model.kullanici?.id ?? '';

  AkeApi get _api => widget.model.api;

  @override
  void initState() {
    super.initState();
    _hazirla();
  }

  /// Ücretsiz hesapta test hakkı, oturum AÇILIRKEN soru sayısı kadar ayrılır (sunucu kuralı; web ile aynı): çözülmeyen sorular geri verilmez.
  /// Bu kasıtlı rezervasyon öğrenciye BAŞLAMADAN açıkça gösterilir; hak ancak "Başla" ile düşer. Paketli hesapta ya da hak bilgisi alınamazsa
  /// bildirim gösterilmez (yetki ve hakkı yine sunucu uygular; hak bitmişse mevcut "Ücretsiz hakkın bitti" ekranı çıkar).
  Future<void> _hazirla() async {
    if (widget.devam != null) {
      unawaited(_baslat()); // devam: hak zaten ayrılmıştı, bildirim gösterilmez
      return;
    }
    if (SoruEkrani.hakBildirimiAcik) {
      HesapDurumu? d;
      try {
        d = await _api.hesapDurumu(beklenenHesap: widget.model.kullanici?.id);
      } catch (_) {
        d = widget.model.hesapDurumu;
      }
      if (!mounted) return;
      if (d != null && d.ucretsizVar && !d.paketli && (d.kalanSoru ?? 0) >= 1) {
        setState(() {
          _hak = d;
          _evre = _Evre.onay;
        });
        return;
      }
    }
    unawaited(_baslat());
  }

  @override
  void dispose() {
    _kaydirma.dispose();
    _kaydirmaSol.dispose();
    sesiSustur(widget.model);
    super.dispose();
  }

  Future<void> _baslat() async {
    setState(() {
      _evre = _Evre.yukleniyor;
      _hata = null;
    });
    if (widget.devam != null) return _devamEt();
    try {
      final o = await _api.oturumOlustur(istek: _istekKimligi, adet: widget.adet, ders: widget.ders, konu: widget.konu, zorluk: widget.zorluk, ara: widget.ara, yeni: widget.yeni, tekrar: widget.tekrar, haric: widget.haric);
      if (!mounted) return;
      setState(() {
        _oturum = o;
        _sira = 0;
        _secili = null;
        _sonuc = null;
        _evre = o.sorular.isEmpty ? _Evre.bos : _Evre.soru;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _hata = e;
        _evre = _hataBosMu(e) ? _Evre.bos : _Evre.hata;
      });
    }
  }

  /// Aynı sunucu oturumunu açar; verilmiş cevaplar geri yüklenir, ilk cevapsız soruya gidilir (hepsi cevaplıysa sonuncuda kalır, "Bitir" görünür).
  Future<void> _devamEt() async {
    try {
      final y = await _api.oturumDevam(widget.devam!, beklenenHesap: _hesapId.isEmpty ? null : _hesapId);
      if (!mounted) return;
      final o = y.oturum;
      final verilen = {for (final c in y.cevaplar) c.soru: c};
      var sira = o.sorular.indexWhere((q) => !verilen.containsKey(q.id));
      if (sira < 0) sira = o.sorular.isEmpty ? 0 : o.sorular.length - 1;
      final c = o.sorular.isEmpty ? null : verilen[o.sorular[sira].id];
      setState(() {
        _oturum = o;
        _sira = sira;
        _secili = c?.secim;
        _sonuc = c?.sonuc;
        _evre = o.sorular.isEmpty ? _Evre.bos : _Evre.soru;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _hata = e;
        _evre = _Evre.hata;
      });
    }
  }

  bool _hataBosMu(Object e) => e is ApiHata && e.tur == HataTuru.sunucu && e.kod == 'banka_yok';

  Future<void> _cevapla() async {
    final o = _oturum, secim = _secili;
    if (o == null || secim == null || _gonderiliyor || _sonuc != null) return;
    final soru = o.sorular[_sira];
    setState(() {
      _gonderiliyor = true;
      _cevapHatasi = null;
    });
    try {
      final r = await _api.cevapVer(oturum: o.oturum, soru: soru.id, secim: secim);
      if (!mounted) return;
      if (_hesapId.isNotEmpty) widget.model.senkron.ekle(hesapId: _hesapId, oturum: o.oturum);
      setState(() {
        _sonuc = r;
      });
      _aciklamayaKay();
    } catch (e) {
      if (mounted) {
        setState(() => _cevapHatasi = e);
        _hataMetnineKay();
      }
    } finally {
      if (mounted) setState(() => _gonderiliyor = false);
    }
  }

  /// Cevap gönderilemediyse öğrenciye cevabın KAYDEDİLMEDİĞİ açıkça söylenir (mobilde çevrimdışı cevap kuyruğu yok; belirsiz durumda "olmadı" denmez).
  String _cevapHatasiMetni(Object e) {
    final m = hataMetni(e);
    if (e is ApiHata && e.tur == HataTuru.ag && !e.belirsiz) return '$m Cevabın henüz kaydedilmedi; bağlantı gelince aynı şıkkı tekrar gönder.';
    return m;
  }

  Future<void> _ileri() async {
    final o = _oturum!;
    sesiSustur(widget.model);
    if (_sira + 1 < o.sorular.length) {
      setState(() {
        _sira++;
        _secili = null;
        _sonuc = null;
        _cevapHatasi = null;
      });
      if (_kaydirma.hasClients) _kaydirma.jumpTo(0);
      if (_kaydirmaSol.hasClients) _kaydirmaSol.jumpTo(0);
      return;
    }
    setState(() {
      _gonderiliyor = true;
      _cevapHatasi = null;
    });
    try {
      final s = await _api.bitir(o.oturum);
      if (!mounted) return;
      await Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => SonucEkrani(model: widget.model, sonuc: s, oturum: o.oturum, yeni: widget.yeni, ders: widget.ders, konu: widget.konu, zorluk: widget.zorluk, ara: widget.ara, adet: widget.adet, stok: widget.stok, donusEtiketi: widget.donusEtiketi, donusBildir: widget.donusBildir, tekrar: widget.tekrar != null, haric: widget.haric)));
    } catch (e) {
      if (mounted) {
        setState(() => _cevapHatasi = e);
        _hataMetnineKay();
      }
    } finally {
      if (mounted) setState(() => _gonderiliyor = false);
    }
  }

  /// Hata metni şıkların altındadır: kısa ekranda (iPhone SE) alt panelin arkasında kalıyordu. Metin bölümün son öğesidir; sona kaymak
  /// onu panelin üstüne getirir (kaydırma alanının alt boşluğu panel yüksekliğini zaten içerir). Metin zaten görünüyorsa hiçbir şey kaymaz.
  void _hataMetnineKay() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted || !_kaydirma.hasClients) return;
      final son = _kaydirma.position.maxScrollExtent;
      if (son > _kaydirma.offset) unawaited(_kaydirma.animateTo(son, duration: gecisSuresi(context, const Duration(milliseconds: 240)), curve: Curves.easeOutCubic));
    });
  }

  /// Cevaplandıktan sonra geri bildirim kartı görünür alana kayar (uzun açıklamada üst kısmı okunur kalır).
  void _aciklamayaKay() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final c = _geriBildirimAnahtari.currentContext;
      if (!mounted || c == null) return;
      Scrollable.ensureVisible(c, alignment: 0.08, duration: gecisSuresi(context, const Duration(milliseconds: 320)), curve: Curves.easeOutCubic);
    });
  }

  @override
  Widget build(BuildContext context) {
    final baslik = widget.ara != null ? '“${widget.ara}” araması' : (widget.konu ?? (widget.ders == null ? 'Karışık sorular' : Katalog.dersAdi(widget.ders!)));
    final o = _oturum;
    final gosterIlerleme = _evre == _Evre.soru && o != null;
    final t = context.ake;
    return CamAlani(cam: widget.model.cam, child: AkeSayfa(
      kendiKenari: true,
      baslik: baslik,
      sinirsiz: true, // gövde kendi sütun kararını verir (geniş pencerede iki panel)
      altKatman: true, // Berrak: "Cevapla" çubuğu içeriğin üstüne biner
      sag: gosterIlerleme ? Padding(padding: const EdgeInsets.only(right: 8), child: Hap('${_sira + 1}/${o.sorular.length}', zemin: Colors.white.withValues(alpha: 0.1), yazi: AkeTok.porselen)) : null,
      altCubuk: gosterIlerleme
          ? PreferredSize(
              preferredSize: const Size.fromHeight(4),
              child: TweenAnimationBuilder<double>(
                tween: Tween(begin: 0, end: (_sira + (_sonuc != null ? 1 : 0)) / o.sorular.length),
                duration: gecisSuresi(context, const Duration(milliseconds: 320)),
                curve: Curves.easeOutCubic,
                builder: (context, v, _) => LinearProgressIndicator(value: v, minHeight: 4, color: t.mercanDeko, backgroundColor: t.ustCubuk),
              ),
            )
          : null,
      govde: _govde(),
      alt: gosterIlerleme ? _altEylem(o) : null,
    ));
  }

  Widget _hakBildirimi() {
    final h = hakHesabi(istenen: widget.adet, kalan: _hak?.kalanSoru ?? 0, stok: widget.stok);
    final n = h.ayrilacak;
    final kisaltma = switch (h.neden) {
      HakKisaltma.yok => '',
      HakKisaltma.stok => ' (seçtiğin ${h.istenen} soruydu, bu seçimde yalnız ${widget.stok} soru var)',
      HakKisaltma.hak => ' (seçtiğin ${h.istenen} soruydu, kalan hakkına göre kısaltılır)',
    };
    return KeyedSubtree(
      key: const ValueKey('hak-bildirimi'),
      child: DurumKutusu(
        simge: Icons.timer_outlined,
        baslik: 'Bu test günlük hakkından düşer',
        aciklama: 'Bu test $n soru hakkı ayırır$kisaltma. Bugün kalan hakkın: ${h.kalan}; testten sonra ${h.sonrakiKalan} hakkın kalır. '
            'Hak, test açılırken düşer; çözmeden bıraktığın sorular geri verilmez. Yarıda bırakırsan Ana sayfadaki "Kaldığın yerden devam et" ile yeni hak düşmeden sürdürebilirsin.',
        dugme: 'Başla · $n soru hakkı',
        basinca: () => unawaited(_baslat()),
        ikinciDugme: 'Vazgeç',
        ikinciBasinca: () => Navigator.of(context).pop(),
      ),
    );
  }

  Widget _govde() {
    switch (_evre) {
      case _Evre.onay:
        return _hakBildirimi();
      case _Evre.yukleniyor:
        return const Yukleniyor(metin: 'Sorular hazırlanıyor…');
      case _Evre.bos:
        return DurumKutusu(
          simge: Icons.hourglass_empty,
          baslik: 'Soru bulunamadı',
          aciklama: widget.tekrar != null
              ? 'Bu sorular şu an yayında değil. Çözümlerini yanlış defterinden okuyabilirsin.'
              : widget.haric != null
                  ? 'Bu konuda defterindeki sorudan başka soru yok.'
                  : 'Bu seçim için uygun soru yok. Başka bir konu dene.',
          dugme: 'Geri dön',
          basinca: () => Navigator.of(context).pop(),
        );
      case _Evre.hata:
        final h = _hata;
        if (h is ApiHata && h.tur == HataTuru.limit) {
          return DurumKutusu(
            simge: Icons.lock_clock,
            baslik: 'Ücretsiz hakkın bitti',
            aciklama: 'Bugünkü ücretsiz soru hakkını kullandın. Paketle günlük soru sınırı olmadan çözebilir veya gün değişince ücretsiz hakkınla devam edebilirsin.',
            dugme: 'Paketleri gör',
            basinca: () {
              Navigator.of(context).pop();
              widget.model.menuyeGit(MenuSayfasi.paket);
            },
            ikinciDugme: 'Geri dön',
            ikinciBasinca: () => Navigator.of(context).pop(),
          );
        }
        if (h is ApiHata && h.tur == HataTuru.oturum) return const Yukleniyor(metin: 'Oturum kontrol ediliyor…');
        if (widget.devam != null && kaliciOturumHatasi(h)) {
          return DurumKutusu(
            simge: Icons.history_toggle_off,
            baslik: 'Oturum devam ettirilemiyor',
            aciklama: hataMetni(h!),
            dugme: 'Geri dön',
            basinca: () => Navigator.of(context).pop(),
          );
        }
        return DurumKutusu(
          simge: Icons.cloud_off,
          baslik: 'Sorular açılamadı',
          aciklama: hataMetni(h ?? 'hata'),
          dugme: 'Tekrar dene',
          basinca: _baslat,
          ikinciDugme: 'Geri dön',
          ikinciBasinca: () => Navigator.of(context).pop(),
        );
      case _Evre.soru:
        return _soruGorunumu();
    }
  }

  /// Pencere alanına göre panel kararı (cihaz adına değil): dikey kat izi/menteşe varsa panel izin iki yanına oturur;
  /// yoksa ≥ 900 dp genişlikte iki eşit panel; aksi halde null (tek sütun, ≤ 720 dp ortalı).
  /// Konumlar pencere koordinatlarındadır; alt çubuk da aynı hesabı kullanır.
  ({double solBas, double solEn, double sagBas, double sagEn})? _paneller(BuildContext context, double w) {
    final mq = MediaQuery.of(context);
    final padL = math.max(16.0, mq.padding.left + 8), padR = math.max(16.0, mq.padding.right + 8);
    final enAz = enAzSutunGenisligi(context) * 0.9;
    final kat = dikeyKatlama(context);
    if (kat != null) {
      final solEn = kat.sol - padL - 12;
      final sagBas = kat.sag + 12;
      final sagEn = w - padR - sagBas;
      return (solEn >= enAz && sagEn >= enAz) ? (solBas: padL, solEn: solEn, sagBas: sagBas, sagEn: sagEn) : null;
    }
    if (w < 900) return null;
    const ara = 24.0;
    final govde = math.min(w - padL - padR, kGenisIcerik);
    final bas = padL + (w - padL - padR - govde) / 2;
    final en = (govde - ara) / 2;
    return en >= enAz ? (solBas: bas, solEn: en, sagBas: bas + en + ara, sagEn: en) : null;
  }

  Widget _soruGorunumu() {
    final t = context.ake;
    final o = _oturum!;
    final soru = o.sorular[_sira];
    final cevaplandi = _sonuc != null;
    final r = dersRengi(context, soru.ders);
    // Soru bölümü: ders/sıra/zorluk, konu, (okuma parçası), soru metni.
    final baslikSatiri = Wrap(spacing: 8, runSpacing: 6, crossAxisAlignment: WrapCrossAlignment.center, children: [
      Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(color: r.zemin, borderRadius: BorderRadius.circular(999)),
        child: Text(Katalog.dersAdi(soru.ders), style: TextStyle(color: r.metin, fontWeight: FontWeight.w700, fontSize: 12.5)),
      ),
      Text('Soru ${_sira + 1} / ${o.sorular.length}', style: TextStyle(color: t.murekkep2, fontWeight: FontWeight.w600, fontSize: 13)),
      _ZorlukNoktalari(zorluk: soru.zorluk),
    ]);
    final soruBolumu = <Widget>[
      if (widget.model.ses == null) baslikSatiri else Row(children: [Expanded(child: baslikSatiri), const SizedBox(width: 8), SesDugmesi(model: widget.model, anahtar: 'soru-${soru.id}', metin: () => soruSesi(soru), dil: soru.ders == 'ingilizce' ? 'en' : 'tr')]),
      const SizedBox(height: 6),
      Text(soru.konu, style: TextStyle(color: t.murekkep3, fontSize: 13)),
      const SizedBox(height: 14),
      if (soru.paragraf != null) ...[
        SolSeritKutu(
          serit: t.mercanDeko,
          seritGenisligi: 3,
          renk: t.girinti,
          kenar: Colors.transparent,
          yaricap: 14,
          padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('OKUMA PARÇASI', style: TextStyle(color: t.mercan, fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 1.1)),
            const SizedBox(height: 8),
            Text(soru.paragraf!, style: TextStyle(fontFamily: AkeYazi.serif, fontFamilyFallback: const ['AkeSans'], fontSize: 16.5, height: 1.65, color: t.murekkep)),
          ]),
        ),
        const SizedBox(height: 16),
      ],
      MatMetin(soru.metin, stil: const TextStyle(fontSize: 17.5, height: 1.5, fontWeight: FontWeight.w600)),
    ];
    // Cevap bölümü: şıklar, cevap sonrası geri bildirim + bildir, gönderim hatası.
    final cevapBolumu = <Widget>[
      for (final i in soru.sira) ...[ // i: özgün şık numarası; harf ekrandaki yerdir
        _SecenekSatiri(
          harf: soru.harf(i),
          metin: soru.secenekler[i],
          secili: _secili == i,
          durum: _secenekDurumu(i),
          aktif: !cevaplandi && !_gonderiliyor,
          soluk: cevaplandi && _secenekDurumu(i) == _SecenekDurumu.normal,
          basinca: () {
            HapticFeedback.selectionClick();
            setState(() => _secili = i);
          },
        ),
        const SizedBox(height: 10),
      ],
      if (cevaplandi) ...[
        const SizedBox(height: 6),
        KeyedSubtree(key: _geriBildirimAnahtari, child: _GeriBildirim(sonuc: _sonuc!, secilen: _secili ?? -1, soru: soru)),
        SoruBildirButonu(key: ValueKey('bildir-${o.sorular[_sira].id}'), model: widget.model, soruId: o.sorular[_sira].id),
      ],
      if (_cevapHatasi != null) ...[
        const SizedBox(height: 12),
        Semantics(liveRegion: true, child: Text(_cevapHatasiMetni(_cevapHatasi!), style: TextStyle(color: t.yanlis, fontWeight: FontWeight.w600))),
      ],
    ];
    return LayoutBuilder(builder: (context, k) {
      final mq = MediaQuery.of(context);
      final yatay = yatayKatlama(context);
      if (yatay != null) {
        // Yatay menteşe: üst yarıda soru, alt yarıda şıklar + açıklama; menteşenin kapattığı bant boş kalır, hiçbir içerik altında kalmaz.
        WidgetsBinding.instance.addPostFrameCallback((_) {
          final ro = context.findRenderObject();
          if (!mounted || ro is! RenderBox || !ro.hasSize) return;
          final y = ro.localToGlobal(Offset.zero).dy;
          if ((y - _govdeUst).abs() > 0.5) setState(() => _govdeUst = y);
        });
        final ust0 = _govdeUst >= 0 ? _govdeUst : mq.padding.top + kToolbarHeight + 4;
        final ustYuk = yatay.ust - 8 - ust0;
        final altBas = yatay.alt + 8 - ust0;
        if (ustYuk >= 200 && k.maxHeight - altBas >= 240) {
          final padL = math.max(16.0, mq.padding.left + 8), padR = math.max(16.0, mq.padding.right + 8);
          return AltinaTasan(
            child: Stack(key: const ValueKey('soru-yatay'), children: [
              Positioned(left: 0, right: 0, top: 0, height: ustYuk, child: SingleChildScrollView(key: const ValueKey('soru-yatay-ust'), controller: _kaydirmaSol, padding: EdgeInsets.fromLTRB(padL, 16, padR, 12), child: Align(alignment: Alignment.topCenter, child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: kOkumaSutunu - 32), child: SizedBox(width: double.infinity, child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: soruBolumu)))))),
              Positioned(left: 0, right: 0, top: altBas, bottom: 0, child: SingleChildScrollView(key: const ValueKey('soru-yatay-alt'), controller: _kaydirma, padding: AltKatman.ekle(context, EdgeInsets.fromLTRB(padL, 8, padR, 28)), child: Align(alignment: Alignment.topCenter, child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: kOkumaSutunu - 32), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: cevapBolumu))))),
            ]),
          );
        }
      }
      final p = _paneller(context, k.maxWidth);
      if (p != null) {
        // İki panel: solda soru, sağda şıklar + açıklama; her biri kendi kaydırmasıyla, soru ile şıklar aynı anda görünür.
        EdgeInsets pay(BuildContext c) => AltKatman.ekle(c, const EdgeInsets.fromLTRB(0, 16, 0, 28));
        return AltinaTasan(
          child: Stack(key: const ValueKey('soru-iki-panel'), children: [
            Positioned(left: p.solBas, width: p.solEn, top: 0, bottom: 0, child: SingleChildScrollView(key: const ValueKey('soru-sol-panel'), controller: _kaydirmaSol, padding: pay(context), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: soruBolumu))),
            Positioned(left: p.sagBas, width: p.sagEn, top: 0, bottom: 0, child: SingleChildScrollView(key: const ValueKey('soru-sag-panel'), controller: _kaydirma, padding: pay(context), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: cevapBolumu))),
          ]),
        );
      }
      final padL = math.max(16.0, mq.padding.left + 8), padR = math.max(16.0, mq.padding.right + 8);
      return AltinaTasan(
        child: SingleChildScrollView(
          key: const ValueKey('soru-tek-panel'),
          controller: _kaydirma,
          padding: AltKatman.ekle(context, EdgeInsets.fromLTRB(padL, 16, padR, 28)),
          child: Align(
            alignment: Alignment.topCenter,
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: kOkumaSutunu - 32),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [...soruBolumu, const SizedBox(height: 18), ...cevapBolumu]),
            ),
          ),
        ),
      );
    });
  }

  /// Alt eylem alanı: her zaman görünür; cevaplamadan önce "Cevapla", sonra "Sonraki soru" / "Bitir".
  /// Güvenli alan: alt boşluk + yan çentik payı. Berrak'ta cam yüzey (içerik arkasında kayar); Opak/Dengeli'de eski opak çubuk.
  /// İki panelde düğme sağ panelin hizasında durur (şıklarla aynı sütun).
  Widget _altEylem(OturumYaniti o) {
    final t = context.ake;
    final mq = MediaQuery.of(context);
    final y = camYuzeyiHesapla(context, widget.model.cam);
    final cevaplandi = _sonuc != null;
    final son = _sira + 1 == o.sorular.length;
    // Düğme pasifken nedeni söylenir (yalnız gri bir düğme "neden basamıyorum?" sorusunu açık bırakıyordu).
    final ipucu = cevaplandi ? null : (_secili == null ? 'Cevaplamak için bir şık seç' : 'Seçimin: ${o.sorular[_sira].harf(_secili!)}');
    final panel = _paneller(context, mq.size.width);
    final padL = math.max(16.0, mq.padding.left + 8), padR = math.max(16.0, mq.padding.right + 8);
    final icerik = Column(mainAxisSize: MainAxisSize.min, children: [
      if (ipucu != null) Padding(padding: const EdgeInsets.only(bottom: 8), child: Text(ipucu, key: const ValueKey('soru-ipucu'), textAlign: TextAlign.center, style: TextStyle(color: t.murekkep2, fontSize: 13))),
      cevaplandi
          ? AkeDugme(_gonderiliyor ? 'Bekle…' : (son ? 'Bitir' : 'Sonraki soru'), basinca: _gonderiliyor ? null : _ileri, simge: son ? Icons.flag_rounded : Icons.arrow_forward_rounded)
          : AkeDugme(_gonderiliyor ? 'Gönderiliyor…' : 'Cevapla', basinca: (_secili == null || _gonderiliyor) ? null : _cevapla),
    ]);
    final Widget konum = panel != null
        ? Padding(padding: EdgeInsets.only(left: panel.sagBas, right: math.max(padR, mq.size.width - panel.sagBas - panel.sagEn)), child: icerik)
        // Çubuk tam genişlikte kalır; düğme ve ipucu soru/şık sütunuyla (≤ 720 dp) aynı hizada durur.
        : Padding(padding: EdgeInsets.fromLTRB(padL, 0, padR, 0), child: Center(heightFactor: 1, child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: kOkumaSutunu - 32), child: icerik)));
    final kutu = Container(
      key: ValueKey(y.cam ? 'soru-alt-eylem-berrak' : 'soru-alt-eylem'),
      padding: EdgeInsets.fromLTRB(0, 12, 0, 12 + mq.padding.bottom),
      decoration: BoxDecoration(color: t.kart.withValues(alpha: y.cam ? y.alfa : 1.0), border: Border(top: BorderSide(color: y.cam ? t.murekkep.withValues(alpha: 0.28) : t.cizgi))),
      child: konum,
    );
    return y.cam ? ClipRect(child: BackdropFilter(filter: ImageFilter.blur(sigmaX: y.bulaniklik, sigmaY: y.bulaniklik), child: kutu)) : kutu;
  }

  _SecenekDurumu _secenekDurumu(int i) {
    final s = _sonuc;
    if (s == null) return _SecenekDurumu.normal;
    if (i == s.dogruSecenek) return _SecenekDurumu.dogru;
    if (i == _secili && !s.dogru) return _SecenekDurumu.yanlis;
    return _SecenekDurumu.normal;
  }
}

enum _SecenekDurumu { normal, dogru, yanlis }

class _ZorlukNoktalari extends StatelessWidget {
  final int zorluk;
  const _ZorlukNoktalari({required this.zorluk});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final z = zorluk.clamp(1, 3).toInt();
    return Semantics(
      label: 'Zorluk $z / 3',
      child: ExcludeSemantics(
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          for (var i = 1; i <= 3; i++)
            Container(width: 7, height: 7, margin: const EdgeInsets.only(right: 3), decoration: BoxDecoration(shape: BoxShape.circle, color: i <= z ? t.murekkep2 : t.cizgi)),
        ]),
      ),
    );
  }
}

class _SecenekSatiri extends StatelessWidget {
  final String harf;
  final String metin;
  final bool secili;
  final _SecenekDurumu durum;
  final bool aktif;
  final bool soluk;
  final VoidCallback basinca;
  const _SecenekSatiri({required this.harf, required this.metin, required this.secili, required this.durum, required this.aktif, required this.basinca, this.soluk = false});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    Color zemin = t.kart, kenar = t.cizgiGuclu, rozetZemin = t.girinti, rozetYazi = t.murekkep2;
    if (durum == _SecenekDurumu.dogru) {
      zemin = t.dogruZemin;
      kenar = t.dogru;
      rozetZemin = t.dogru;
      rozetYazi = t.koyu ? AkeTok.murekkepSabit : Colors.white;
    } else if (durum == _SecenekDurumu.yanlis) {
      zemin = t.yanlisZemin;
      kenar = t.yanlis;
      rozetZemin = t.yanlis;
      rozetYazi = t.koyu ? AkeTok.murekkepSabit : Colors.white;
    } else if (secili) {
      zemin = t.mercanYumusak;
      kenar = t.mercan;
      rozetZemin = t.mercan;
      rozetYazi = t.mercanUstu;
    }
    final vurgulu = secili || durum != _SecenekDurumu.normal;
    final etiket = durum == _SecenekDurumu.dogru ? ', doğru cevap' : (durum == _SecenekDurumu.yanlis ? ', yanlış seçim' : (secili ? ', seçili' : ''));
    return Semantics(
      selected: secili,
      label: '$harf şıkkı: ${matOkunus(metin)}$etiket',
      child: ExcludeSemantics(
        child: AkeDokun(
          basinca: aktif ? basinca : null,
          child: AnimatedOpacity(
            opacity: soluk ? 0.78 : 1, // 0.62 iken koyu temada harf kontrastı 4,8:1 (silik); 0.78 ile 6,8:1
            duration: gecisSuresi(context, const Duration(milliseconds: 200), solma: true),
            child: AnimatedContainer(
              duration: gecisSuresi(context, const Duration(milliseconds: 180)),
              curve: Curves.easeOut,
              constraints: const BoxConstraints(minHeight: 56),
              padding: EdgeInsets.symmetric(horizontal: vurgulu ? 11 : 12, vertical: 10),
              decoration: BoxDecoration(color: zemin, borderRadius: BorderRadius.circular(14), border: Border.all(color: kenar, width: vurgulu ? 2 : 1)),
              child: Row(crossAxisAlignment: CrossAxisAlignment.center, children: [
                AnimatedContainer(
                  duration: gecisSuresi(context, const Duration(milliseconds: 180)),
                  width: 32,
                  height: 32,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(color: rozetZemin, shape: BoxShape.circle),
                  child: durum == _SecenekDurumu.dogru
                      ? Icon(Icons.check_rounded, size: 19, color: rozetYazi)
                      : durum == _SecenekDurumu.yanlis
                          ? Icon(Icons.close_rounded, size: 19, color: rozetYazi)
                          : Text(harf, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14, color: rozetYazi)),
                ),
                const SizedBox(width: 12),
                Expanded(child: MatMetin(metin, stil: const TextStyle(fontSize: 16, height: 1.4))),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

class _GeriBildirim extends StatelessWidget {
  final CevapSonucu sonuc;
  final int secilen;
  final Soru soru;
  const _GeriBildirim({required this.sonuc, required this.secilen, required this.soru});

  /// "C) şık metni" (metin yoksa yalnız harf). Şık metni zaten sorunun altında olduğundan kısa tutulur.
  String _sikSatiri(int i) {
    if (i < 0 || i >= 5) return '?';
    final metin = soru.secenekler[i].replaceAll(RegExp(r'\s+'), ' ').trim();
    return metin.isEmpty ? soru.harf(i) : '${soru.harf(i)}) ${metin.length > 90 ? '${metin.substring(0, 90)}…' : metin}';
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final d = sonuc.dogru;
    final renk = d ? t.dogru : t.yanlis;
    final harf = (sonuc.dogruSecenek >= 0 && sonuc.dogruSecenek < 5) ? soru.harf(sonuc.dogruSecenek) : '?';
    // Yalnız GERÇEK alanlar ayrı satır olur: doğru şık (a), senin şıkkın (seçim), çözüm (x). Veride olmayan bölüm (Neden?, Diğer şıklar) uydurulmaz.
    return Semantics(
      liveRegion: true,
      child: Container(
        width: double.infinity,
        decoration: BoxDecoration(color: t.kart, borderRadius: BorderRadius.circular(16), border: Border.all(color: renk)),
        clipBehavior: Clip.antiAlias,
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          // Renkli şerit yalnız sonucu söyler; uzun metin renkli zeminde DEĞİL, okunaklı kart yüzeyinde.
          Container(
            width: double.infinity,
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
            color: d ? t.dogruZemin : t.yanlisZemin,
            child: Row(children: [
              Icon(d ? Icons.check_circle_rounded : Icons.cancel_rounded, color: renk),
              const SizedBox(width: 8),
              Expanded(child: Text(d ? 'Doğru!' : 'Yanlış — doğru cevap $harf', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 18, color: renk))),
            ]),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Doğru cevap: ${_sikSatiri(sonuc.dogruSecenek)}', key: const ValueKey('geri-dogru'), style: TextStyle(color: t.dogru, fontWeight: FontWeight.w700, height: 1.4)),
              if (!d && secilen >= 0) ...[
                const SizedBox(height: 4),
                Text('Senin cevabın: ${_sikSatiri(secilen)}', key: const ValueKey('geri-senin'), style: TextStyle(color: t.yanlis, fontWeight: FontWeight.w600, height: 1.4)),
              ],
              if (sonuc.aciklama != null) ...[
                const SizedBox(height: 14),
                Text('AÇIKLAMA', style: TextStyle(color: t.murekkep3, fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 1.1)),
                const SizedBox(height: 6),
                MatMetin(sonuc.aciklama!, stil: const TextStyle(height: 1.6, fontSize: 15.5)),
              ],
            ]),
          ),
        ]),
      ),
    );
  }
}

/// Oturum sonucu + ilerlemenin hesaba yazılma durumu.
class SonucEkrani extends StatelessWidget {
  final UygulamaModeli model;
  final OturumSonucu sonuc;
  final String? ders;
  final String? ara;
  final String? konu;
  final int? zorluk;
  final String? donusEtiketi;
  final VoidCallback? donusBildir;
  final String? oturum;
  final bool yeni;
  /// Biten testin istenen uzunluğu ve (biliniyorsa) seçimin stoku: "Yeni N soru" düğmesi aynı uzunlukla, stoka sığdırılmış başlar.
  final int adet;
  final int? stok;
  /// Yanlış defteri tekrarı: aynı liste hemen yeniden açılmaz (sıradaki tekrar günü sunucuda belirlenir), "Yeni N soru" gösterilmez.
  final bool tekrar;
  final List<String>? haric;
  const SonucEkrani({super.key, required this.model, required this.sonuc, this.oturum, this.yeni = false, this.ders, this.konu, this.zorluk, this.ara, this.adet = 10, this.stok, this.donusEtiketi, this.donusBildir, this.tekrar = false, this.haric});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final toplam = sonuc.dogru + sonuc.yanlis;
    final oran = toplam == 0 ? 0.0 : sonuc.dogru / toplam;
    final halka = 132 * (MediaQuery.textScalerOf(context).scale(14) / 14).clamp(1.0, 2.0).toDouble(); // büyük yazıda halka içindeki sayı taşmasın
    final sayfa = AkeSayfa(
      baslik: 'Sonuç',
      geriGoster: false,
      govde: ListView(padding: const EdgeInsets.fromLTRB(16, 18, 16, 24), children: [
        KartKutu(
          padding: const EdgeInsets.all(22),
          child: Column(children: [
            SizedBox(
              width: halka,
              height: halka,
              child: Stack(alignment: Alignment.center, children: [
                SizedBox(width: halka, height: halka, child: CircularProgressIndicator(value: oran, strokeWidth: 9, strokeCap: StrokeCap.round, color: oran >= 0.5 ? t.dogru : t.mercan, backgroundColor: t.girinti)),
                Column(mainAxisSize: MainAxisSize.min, children: [
                  Text('${sonuc.dogru} / $toplam', style: rakamStili(t.murekkep, 30)),
                  Text('doğru', style: TextStyle(color: t.murekkep2, fontSize: 13)),
                ]),
              ]),
            ),
            const SizedBox(height: 16),
            Text('${sonuc.yanlis} yanlış · ${sonuc.bos} boş', style: TextStyle(color: t.murekkep2)),
          ]),
        ),
        const SizedBox(height: 14),
        ListenableBuilder(
          listenable: model.senkron,
          builder: (context, _) {
            final s = model.senkron;
            if (s.durum == SenkronDurumu.kaydediliyor) {
              return KartKutu(child: Row(children: [SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: t.mercan)), const SizedBox(width: 12), const Expanded(child: Text('İlerlemen hesabına kaydediliyor…'))]));
            }
            if (s.durum == SenkronDurumu.bekliyor) {
              return KartKutu(
                renk: t.uyariZemin,
                kenar: t.uyari,
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('İlerlemen henüz hesabına yazılamadı (${s.bekleyenSayisi} kayıt bekliyor).', style: TextStyle(color: t.uyari, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 4),
                  Text(s.sonHata != null ? hataMetni(s.sonHata!) : '', style: TextStyle(color: t.uyari)),
                  const SizedBox(height: 12),
                  AkeDugme('Tekrar dene', basinca: s.bosalt, tur: DugmeTuru.cizgili, genis: false),
                ]),
              );
            }
            return KartKutu(
              renk: t.dogruZemin,
              kenar: t.dogru,
              child: Row(children: [Icon(Icons.cloud_done_rounded, color: t.dogru), const SizedBox(width: 12), const Expanded(child: Text('İlerlemen hesabına kaydedildi.', style: TextStyle(fontWeight: FontWeight.w600)))]),
            );
          },
        ),
        if (oturum != null) ...[const SizedBox(height: 14), NetKurtarmaKarti(model: model, oturum: oturum!)],
        const SizedBox(height: 20),
        if (donusEtiketi != null) ...[
          AkeDugme(donusEtiketi!, key: const ValueKey('sonuc-don'), simge: Icons.arrow_back_rounded, basinca: () => Navigator.of(context).pop()),
          const SizedBox(height: 12),
        ],
        if (!tekrar) AkeDugme('Yeni ${stoklaSinirla(adet, stok)} soru', tur: donusEtiketi != null ? DugmeTuru.cizgili : DugmeTuru.dolu, basinca: () => Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: model, ders: ders, konu: konu, zorluk: zorluk, ara: ara, adet: adet, stok: stok, donusEtiketi: donusEtiketi, donusBildir: donusBildir, haric: haric))), simge: Icons.refresh_rounded),
        if (!tekrar) const SizedBox(height: 12),
        AkeDugme('Gelişimimi gör', tur: DugmeTuru.cizgili, basinca: () {
          Navigator.of(context).popUntil((r) => r.isFirst);
          model.menuyeGit(MenuSayfasi.gelisim);
        }),
        const SizedBox(height: 8),
        AkeDugme('Ana sayfaya dön', tur: DugmeTuru.metin, basinca: () {
          Navigator.of(context).popUntil((r) => r.isFirst);
          model.sekmeGit(0);
        }),
      ]),
    );
    if (donusBildir == null) return sayfa;
    return PopScope(onPopInvokedWithResult: (didPop, _) { if (didPop) donusBildir!(); }, child: sayfa);
  }
}
