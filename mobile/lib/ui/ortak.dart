import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';

import '../veri/api.dart';
import 'ake_tasarim.dart';
import 'marka.dart';
import 'tema.dart';

/// Yatay menteşe / kat izi varken ortalanmış durum içeriğini (ikon, başlık, düğme) menteşe bandının ALTINA yerleştirir.
/// Menteşe yoksa çocuğu olduğu gibi bırakır. Bandın konumu pencere koordinatlarında bildirilir; kutunun kendi üstü ölçülerek hesaplanır.
class MentesedenAsagi extends StatefulWidget {
  final Widget child;
  const MentesedenAsagi({super.key, required this.child});
  @override
  State<MentesedenAsagi> createState() => _MentesedenAsagiDurumu();
}

class _MentesedenAsagiDurumu extends State<MentesedenAsagi> {
  final GlobalKey _kutu = GlobalKey();
  double _ust = 0;

  /// Çocuğun doğal konumu (kaydırma payı çıkarılarak) bandı kesiyorsa bandın altına iter; kesmiyorsa dokunmaz.
  void _olc() {
    if (!mounted) return;
    final h = yatayKatlama(context);
    final ro = _kutu.currentContext?.findRenderObject();
    if (h == null || ro is! RenderBox || !ro.attached) return;
    final dogalUst = ro.localToGlobal(Offset.zero).dy - _ust;
    final kesiyor = dogalUst < h.alt && dogalUst + ro.size.height > h.ust;
    final yeni = kesiyor ? h.alt - dogalUst + 16 : 0.0;
    if ((yeni - _ust).abs() > 0.5) setState(() => _ust = yeni);
  }

  @override
  Widget build(BuildContext context) {
    if (yatayKatlama(context) == null) return widget.child;
    WidgetsBinding.instance.addPostFrameCallback((_) => _olc());
    return Align(alignment: Alignment.topCenter, child: Padding(padding: EdgeInsets.only(top: _ust), child: KeyedSubtree(key: _kutu, child: widget.child)));
  }
}

/// Avatar harfi (Türkçe büyük harf: i → İ, ı → I).
String basHarf(String ad) {
  final s = ad.trim();
  if (s.isEmpty) return '?';
  final h = s.characters.first;
  return h == 'i' ? 'İ' : (h == 'ı' ? 'I' : h.toUpperCase());
}

/// Yükleniyor / boş / hata durumları için ortak parçalar.
class Yukleniyor extends StatelessWidget {
  final String metin;
  const Yukleniyor({super.key, this.metin = 'Yükleniyor…'});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return MentesedenAsagi(child: Center(
      // Bölünmüş ekranın kısa penceresinde sığmazsa kaydırılır, taşmaz
      child: SingleChildScrollView(primary: false, child: Column(mainAxisSize: MainAxisSize.min, children: [
        const AmblemKutu(boyut: 44),
        const SizedBox(height: 18),
        SizedBox(width: 120, child: LinearProgressIndicator(minHeight: 3, borderRadius: BorderRadius.circular(3), color: t.mercan, backgroundColor: t.cizgi)),
        const SizedBox(height: 14),
        Text(metin, style: TextStyle(color: t.murekkep2)),
      ])),
    ));
  }
}

class DurumKutusu extends StatelessWidget {
  final IconData simge;
  final String baslik;
  final String aciklama;
  final String? dugme;
  final VoidCallback? basinca;
  final String? ikinciDugme;
  final VoidCallback? ikinciBasinca;
  const DurumKutusu({
    super.key,
    required this.simge,
    required this.baslik,
    required this.aciklama,
    this.dugme,
    this.basinca,
    this.ikinciDugme,
    this.ikinciBasinca,
  });
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return MentesedenAsagi(child: Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(28),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Container(
              width: 64,
              height: 64,
              decoration: BoxDecoration(color: t.mercanYumusak, borderRadius: BorderRadius.circular(20)),
              child: Icon(simge, size: 30, color: t.mercan),
            ),
            const SizedBox(height: 18),
            Text(baslik, textAlign: TextAlign.center, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
            const SizedBox(height: 8),
            Text(aciklama, textAlign: TextAlign.center, style: TextStyle(color: t.murekkep2, height: 1.45)),
            if (dugme != null) ...[
              const SizedBox(height: 24),
              AkeDugme(dugme!, basinca: basinca),
            ],
            if (ikinciDugme != null) ...[
              const SizedBox(height: 12),
              AkeDugme(ikinciDugme!, basinca: ikinciBasinca, tur: DugmeTuru.cizgili),
            ],
          ]),
        ),
      ),
    ));
  }
}

/// Tekrar denemekle DÜZELMEYEN devam hataları: oturum bitmiş / süresi dolmuş / artık yok. Bunlarda "Tekrar dene" işe yaramaz;
/// ekran çıkış eylemi ("Geri dön") gösterir. Ağ, sunucu ve oturum (giriş) hataları geçici sayılır, tekrar denenebilir.
bool kaliciOturumHatasi(Object? e) =>
    e is ApiHata && (e.tur == HataTuru.sureDoldu || e.kod == 'oturum_bitti' || e.kod == 'oturum_yok');

/// ApiHata → kullanıcıya anlaşılır Türkçe metin (sunucu ayrıntısı, adres, belirteç gösterilmez).
String hataMetni(Object e) {
  if (e is! ApiHata) return 'Beklenmeyen bir sorun oldu. Biraz sonra tekrar dene.';
  switch (e.tur) {
    case HataTuru.ag:
      // Yazma isteği gönderildi ama cevap gelmediyse sunucu işlemi yapmış olabilir: "olmadı" denmez.
      if (e.belirsiz) return 'Sunucudan cevap alınamadı; işlem yapılmış olabilir. Kontrol edip tekrar dene.';
      switch (e.agSebep) {
        case AgSebep.zamanAsimi:
          return 'Sunucu zamanında cevap vermedi. Biraz sonra tekrar dene.';
        case AgSebep.dns:
          return 'Sunucunun adresi bulunamadı. Mobil veri ya da başka bir Wi-Fi dene.';
        case AgSebep.tls:
          return 'Güvenli bağlantı kurulamadı. Telefonun saatini ve ağını kontrol et.';
        case AgSebep.kopma:
          return 'Bağlantı yarıda koptu. Tekrar dene.';
        case AgSebep.ulasilamadi:
        case null:
          return 'İnternet bağlantına ulaşılamadı. Bağlantını kontrol edip tekrar dene.';
      }
    case HataTuru.oturum:
      return 'Oturumun süresi doldu. Yeniden giriş yap.';
    case HataTuru.limit:
      return 'Ücretsiz hakkın bitti.';
    case HataTuru.kapali:
      return 'Soru servisi bu sunucuda henüz açık değil.';
    case HataTuru.cokIstek:
      if (e.kod == 'bekle') return 'Yeni kod için 1 dakika bekle.';
      if (e.kod == 'cok_acik_oturum') return 'Çok fazla açık oturumun var. Önce birini bitir.';
      final sn = e.beklemeSn;
      return sn != null ? 'Çok fazla deneme yapıldı. $sn saniye sonra tekrar dene.' : 'Çok fazla deneme yapıldı. Biraz sonra tekrar dene.';
    case HataTuru.cakisma:
      if (e.kod == 'oturum_bitti') return 'Bu oturum zaten bitmiş; devam ettirilemez.';
      return e.kod == 'cevap_kilitli' ? 'Bu soru zaten cevaplandı.' : 'İşlem şu an tamamlanamadı. Tekrar dene.';
    case HataTuru.sureDoldu:
      return 'Bu soru oturumunun süresi doldu. Yeni bir oturum başlat.';
    case HataTuru.gecersiz:
      if (e.kod == 'kod_yanlis' || e.kod == 'kod_gecersiz') return 'Kod hatalı ya da süresi dolmuş. Yeni kod iste.';
      if (e.kod == 'eposta_gecersiz') return 'E-posta adresi geçerli görünmüyor.';
      if (e.kod == 'oturum_yok') return 'Bu oturum artık bulunamıyor.';
      if (e.kod == 'premium_gerekli') return 'Bu özellik Premium pakete dahildir.';
      return e.mesaj.isNotEmpty ? e.mesaj : 'İstek kabul edilmedi.';
    case HataTuru.sunucu:
      return 'Sunucuda geçici bir sorun var. Biraz sonra tekrar dene.';
  }
}

/// Giriş kodu isteme hatası: istek gönderildi ama cevap gelmediyse (zaman aşımı/kopma) ya da sunucu e-posta servisinin cevap vermediğini
/// bildirdiyse e-posta YİNE DE teslim edilmiş olabilir; "gönderilemedi" denmez.
String kodGonderHataMetni(Object e) {
  if (e is ApiHata && ((e.tur == HataTuru.ag && e.belirsiz) || e.kod == 'eposta_belirsiz')) {
    return 'Sunucu zamanında cevap vermedi. Kod e-postana gelmiş olabilir; gelen kutunu ve spam klasörünü kontrol et. Gelmezse 1 dakika sonra tekrar iste.';
  }
  return hataMetni(e);
}

/// Kod doğrulama hatası: cevap gelmediyse kod sunucuda kullanılmış (giriş yapılmış) olabilir.
String kodDogrulaHataMetni(Object e) {
  if (e is ApiHata && e.tur == HataTuru.ag && e.belirsiz) {
    return 'Sunucudan cevap alınamadı. Kod kullanılmış olabilir; giriş olmadıysa yeni kod iste.';
  }
  return hataMetni(e);
}

/// Geniş ekranda gövdenin en çok genişliği (dp): ~70-80 karakterlik okunabilir satır.
const double _okumaGenisligi = kOkumaSutunu;

/// Alt sayfa iskeleti: koyu mürekkep üst çubuk (geri + başlık + isteğe bağlı sağ alan), gövde, isteğe bağlı alt eylem alanı.
class AkeSayfa extends StatelessWidget {
  final String baslik;
  final Widget govde;
  final Widget? alt;
  final Widget? sag;
  final bool geriGoster;
  final PreferredSizeWidget? altCubuk;
  /// true: gövde 720 dp okuma sütununa sıkıştırılmaz (geniş pencerede sayfa kendi sütunlarını kurar).
  final bool sinirsiz;
  /// true: Şeffaflık Berrak ise [alt] çubuğu içeriğin üstüne biner (içerik çubuğun arkasında kayar); gövde [AltinaTasan] ile uzamalıdır.
  final bool altKatman;
  /// true: gövde yatayda çentik / sistem gezinme çubuğu payını kendisi verir (soru ve deneme ekranları); false: pay burada bırakılır.
  final bool kendiKenari;
  const AkeSayfa({super.key, required this.baslik, required this.govde, this.alt, this.sag, this.geriGoster = true, this.altCubuk, this.sinirsiz = false, this.altKatman = false, this.kendiKenari = false});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final mq = MediaQuery.paddingOf(context); // yatayda sağ/sol pay: çubuk zemini kenara kadar uzar, düğme ve yazılar sistem çubuğunun altında kalmaz (dikeyde 0)
    final kat = alt != null && altKatman && camYuzeyiHesapla(context, CamAlani.of(context)).cam;
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemUiOverlayStyle.light.copyWith(statusBarColor: t.ustCubuk, systemNavigationBarColor: alt != null ? t.kart : t.kagit, systemNavigationBarIconBrightness: t.koyu ? Brightness.light : Brightness.dark),
      child: Scaffold(
        backgroundColor: t.kagit,
        body: Column(children: [
          Container(
            color: t.ustCubuk,
            padding: EdgeInsets.only(top: mq.top),
            child: Container(
              constraints: const BoxConstraints(minHeight: 58), // büyük yazıda uzun konu adı 2 satıra yayılır (tam hâli görünür); normalde 58 dp
              padding: EdgeInsets.only(left: mq.left + (geriGoster ? 4 : 16), right: mq.right + 8),
              decoration: BoxDecoration(border: Border(bottom: BorderSide(color: Colors.white.withValues(alpha: 0.08)))),
              child: Row(children: [
                if (geriGoster)
                  MergeSemantics(child: Semantics(
                    button: true,
                    label: 'Geri',
                    child: AkeDokun(
                      basinca: () => Navigator.of(context).maybePop(),
                      child: const SizedBox(width: 48, height: 48, child: Icon(Icons.arrow_back_rounded, color: AkeTok.porselen)),
                    ),
                  )),
                Expanded(child: Padding(padding: const EdgeInsets.symmetric(vertical: 6), child: Text(baslik, maxLines: MediaQuery.textScalerOf(context).scale(1.0) >= 1.5 ? 2 : 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: AkeTok.porselen, fontSize: 17, fontWeight: FontWeight.w700)))),
                if (sag != null) sag!,
              ]),
            ),
          ),
          if (altCubuk != null) altCubuk!,
          // Okuma satırı: geniş ekranda (tablet) gövde 720 dp'de sınırlanıp ortalanır; telefonda (≤720) değişmez.
          Expanded(
            child: () {
              final icerik = LayoutBuilder(
                builder: (context, k) => Align(
                  alignment: Alignment.topCenter,
                  child: SizedBox(width: (sinirsiz || k.maxWidth < _okumaGenisligi) ? k.maxWidth : _okumaGenisligi, height: k.maxHeight, child: kat ? AltSayfa(child: govde) : govde),
                ),
              );
              if (kat) return AltKatmanKabi(icerik: icerik, cubuk: alt!);
              return kendiKenari ? icerik : SafeArea(top: false, bottom: false, child: icerik);
            }(),
          ),
          if (alt != null && !kat) alt!,
        ]),
      ),
    );
  }
}

/// Tablet yerleşimi (kabuk + sayfalar). Karar ekran genişliğine TEK BAŞINA bağlı değildir:
/// yön, kullanılabilir içerik genişliği ve yazı ölçeği birlikte bakılır.
const double kTabletEsik = 600; // bu genişlikten itibaren yan gezinme (bölünmüş pencerede dar kalırsa telefon düzeni)
const double kOkumaSutunu = 720; // tek sütunda içerik en çok bu kadar; soru metni ve şıklar her zaman bu sütunda
const double kGenisIcerik = 1120; // iki sütunlu sayfaların toplam üst sınırı
const double _kSutunAra = 16;

/// Bir kartın okunabilir kalması için gereken en az sütun genişliği (yazı büyüdükçe artar).
double enAzSutunGenisligi(BuildContext context) {
  final o = MediaQuery.textScalerOf(context).scale(1.0).clamp(1.0, 2.0);
  return 340 * o;
}

/// İki sütun: yatay + sütunlar [enAzSutunGenisligi]'nden dar kalmıyorsa. Aksi halde tek sütun.
bool ikiSutunMu(BuildContext context, double icerikGenisligi) {
  final yatay = MediaQuery.orientationOf(context) == Orientation.landscape;
  return yatay && icerikGenisligi >= 2 * enAzSutunGenisligi(context) + _kSutunAra + 32;
}

/// Sayfa gövdesi. [ust] tam genişlik; [sol]/[sag] iki sütuna bölünür; tek sütunda ust+sol+sag sırayla (okuma sütunu ≤ 720 dp, ortalı).
class SayfaListesi extends StatelessWidget {
  final List<Widget> ust;
  final List<Widget> sol;
  final List<Widget> sag;
  final EdgeInsets padding;
  final ScrollPhysics? physics;
  /// > 0 ise: YATAY menteşe/kat izi (masa üstü konumu) varken ust+sol+sag sırasının ilk [yatayUstAdet] öğesi menteşenin ÜSTÜNDEKİ
  /// yarıda, kalanı ALTINDAKİ yarıda kendi kaydırmasıyla gösterilir; menteşe bandı hiçbir içerik taşımaz. Yarılardan biri çok darsa
  /// (üst <200 dp, alt <240 dp) ya da menteşe yoksa eski düzen kullanılır.
  final int yatayUstAdet;
  /// İki sütunda uzun sütunun sonundaki kartlar kısa sütunun altına geçer (bkz. [DengeliSutunlar]). İçeriği hesaba göre çok değişen
  /// sayfalar içindir; sabit bölmede iPad yatayda bir sütun yarı boş kalıyordu.
  final bool dengeli;
  const SayfaListesi({super.key, this.ust = const [], required this.sol, this.sag = const [], this.padding = const EdgeInsets.fromLTRB(16, 14, 16, 24), this.physics, this.yatayUstAdet = 0, this.dengeli = false});

  @override
  Widget build(BuildContext context) {
    final padding = AltKatman.ekle(context, this.padding); // Berrak alt çubuğunun arkasında kayarken son öğe çubuğun altında kalmaz
    final yatay = yatayUstAdet > 0 ? yatayKatlama(context) : null;
    if (yatay != null) {
      return _YatayBolunmus(
        key: const ValueKey('sayfa-yatay-mentese'),
        mentese: yatay,
        ustAdet: yatayUstAdet,
        cocuklar: [...ust, ...sol, ...sag],
        padding: padding,
        physics: physics,
        yedek: (c) => _govde(c, padding),
      );
    }
    return _govde(context, padding);
  }

  Widget _govde(BuildContext context, EdgeInsets padding) {
    return AltinaTasan(child: LayoutBuilder(builder: (context, k) {
      final mq = MediaQuery.of(context);
      // Kat izi / menteşe: içerik penceresinin sağa yaslı olduğu varsayılır (solda gezinme olabilir); sütunlar izin iki yanına oturur,
      // hiçbir içerik izin altında kalmaz. Cihaz adına değil, platformun bildirdiği görüntü özelliğine bakılır.
      final kat = dikeyKatlama(context);
      if (kat != null && sag.isNotEmpty) {
        final icSol = mq.size.width - k.maxWidth;
        final solGen = kat.sol - icSol - padding.left - 12;
        final sagGen = k.maxWidth - (kat.sag - icSol) - padding.right - 12;
        final en = enAzSutunGenisligi(context) * 0.9;
        if (solGen >= en && sagGen >= en) {
          return SingleChildScrollView(
            key: const ValueKey('sayfa-kat-iki-sutun'),
            physics: physics,
            padding: EdgeInsets.fromLTRB(padding.left, padding.top, padding.right, padding.bottom),
            // Tam genişlikli [ust] kartları sol sütuna alınır: hiçbir kart kat izinin üzerinden geçmez.
            child: dengeli ? DengeliSutunlar(solEn: solGen, ara: kat.sag - kat.sol + 24, solEnAz: ust.length, sol: [...ust, ...sol], sag: sag) : Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              SizedBox(width: solGen, child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [...ust, ...sol])),
              SizedBox(width: kat.sag - kat.sol + 24),
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: sag)),
            ]),
          );
        }
      }
      final iki = sag.isNotEmpty && ikiSutunMu(context, k.maxWidth);
      final govde = iki ? kGenisIcerik : kOkumaSutunu;
      final yan = k.maxWidth > govde + 2 * padding.left ? (k.maxWidth - govde) / 2 : padding.left;
      // Çentik / kamera kesiği: sağ güvenli alan içeriği kesmesin (solda gezinme zaten kendi güvenli alanını alır).
      final sagYan = yan < mq.padding.right + 8 ? mq.padding.right + 8 : yan;
      final p = EdgeInsets.fromLTRB(yan, padding.top, sagYan, padding.bottom);
      if (!iki) {
        return ListView(key: const ValueKey('sayfa-tek-sutun'), physics: physics, padding: p, children: [...ust, ...sol, ...sag]);
      }
      return SingleChildScrollView(
        key: const ValueKey('sayfa-iki-sutun'),
        physics: physics,
        padding: p,
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          ...ust,
          if (dengeli)
            DengeliSutunlar(ara: _kSutunAra, sol: sol, sag: sag)
          else
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: sol)),
              const SizedBox(width: _kSutunAra),
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: sag)),
            ]),
        ]),
      );
    }));
  }
}

/// İki sütun: her kart kendi sütununda durur; yalnız uzun sütunun SONUNDAKİ kartlar, sütun boyları en yakın olacak kadar, kısa sütunun
/// altına geçer. Bölme, kart sayısı ya da genişlik değişince ve kullanıcı sayfaya henüz dokunmamışken yenilenir; dokunduktan sonra bir kartın boyu
/// değişse de hiçbir kart parmağın altında sütun değiştirmez. Yalnız konum hesaplanır: kart yeniden kurulmaz, klavye odağı ve yazı korunur.
class DengeliSutunlar extends StatefulWidget {
  final List<Widget> sol; // kartlar ve aralarındaki SizedBox boşlukları
  final List<Widget> sag;
  final double ara;
  final double? solEn; // sol sütunun genişliği (kat izi); boşsa iki eşit sütun
  final int solEnAz; // [sol]'un ilk bu kadarı her zaman solda
  const DengeliSutunlar({super.key, required this.sol, required this.sag, required this.ara, this.solEn, this.solEnAz = 0});
  @override
  State<DengeliSutunlar> createState() => _DengeliSutunlarState();
}

class _DengeliSutunlarState extends State<DengeliSutunlar> {
  bool _dokunuldu = false;
  @override
  Widget build(BuildContext context) {
    // Boşluk, üstündeki kartla birlikte taşınır: hiçbir sütun boşlukla başlamaz. Anahtar, araya kart girince diğerlerinin durumunu korur.
    List<List<Widget>> bolukle(List<Widget> kartlar) {
      final b = <List<Widget>>[];
      for (final w in kartlar) {
        b.isNotEmpty && w is SizedBox && w.child == null && w.key == null ? b.last.add(w) : b.add([w]);
      }
      return b;
    }

    final sol = bolukle(widget.sol), sag = bolukle(widget.sag);
    final sabit = bolukle(widget.sol.take(widget.solEnAz).toList()).length;
    final sayac = <Type, int>{};
    return Listener(
      onPointerDown: (_) => _dokunuldu ? null : setState(() => _dokunuldu = true),
      child: _Sutunlar(
        ara: widget.ara,
        solEn: widget.solEn,
        solAdet: sol.length,
        sabit: sabit,
        kilitli: _dokunuldu,
        children: [
          for (final b in [...sol, ...sag])
            Column(
              key: ValueKey<Object>(b.first.key ?? (b.first.runtimeType, sayac.update(b.first.runtimeType, (x) => x + 1, ifAbsent: () => 0))),
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: b,
            ),
        ],
      ),
    );
  }
}

class _Sutunlar extends MultiChildRenderObjectWidget {
  final double ara;
  final double? solEn;
  final int solAdet, sabit;
  final bool kilitli;
  const _Sutunlar({required this.ara, required this.solEn, required this.solAdet, required this.sabit, required this.kilitli, required super.children});
  @override
  RenderObject createRenderObject(BuildContext context) => _RenderSutunlar(ara, solEn, solAdet, sabit, kilitli);
  @override
  void updateRenderObject(BuildContext context, covariant _RenderSutunlar r) => r.guncelle(ara, solEn, solAdet, sabit, kilitli);
}

class _SutunVerisi extends ContainerBoxParentData<RenderBox> {}

class _RenderSutunlar extends RenderBox with ContainerRenderObjectMixin<RenderBox, _SutunVerisi>, RenderBoxContainerDefaultsMixin<RenderBox, _SutunVerisi> {
  double _ara;
  double? _solEn;
  int _solAdet;
  int _sabit;
  bool _kilitli;
  ({int sol, int sag})? _bolme; // kendi sütununda kalan kart sayıları
  (double, int, int)? _bolmeKosulu; // bölmenin hesaplandığı (genişlik, sol ve toplam kart sayısı)
  _RenderSutunlar(this._ara, this._solEn, this._solAdet, this._sabit, this._kilitli);

  void guncelle(double ara, double? solEn, int solAdet, int sabit, bool kilitli) {
    _kilitli = kilitli;
    if (ara == _ara && solEn == _solEn && solAdet == _solAdet && sabit == _sabit) return;
    _ara = ara;
    _solEn = solEn;
    _solAdet = solAdet;
    _sabit = sabit;
    markNeedsLayout();
  }

  @override
  void setupParentData(RenderBox child) {
    if (child.parentData is! _SutunVerisi) child.parentData = _SutunVerisi();
  }

  @override
  void performLayout() {
    final sol = _solEn ?? (constraints.maxWidth - _ara) / 2, sag = constraints.maxWidth - _ara - sol;
    final cocuklar = getChildrenAsList();
    for (final c in cocuklar) {
      c.layout(BoxConstraints.tightFor(width: sol), parentUsesSize: true);
    }
    final kosul = (constraints.maxWidth, _solAdet, cocuklar.length);
    if (_bolme == null || _bolmeKosulu != kosul || !_kilitli) {
      final boylar = [for (final c in cocuklar) c.size.height];
      _bolme = dengeliBolme(boylar.sublist(0, _solAdet), boylar.sublist(_solAdet), enAz: _sabit);
      _bolmeKosulu = kosul;
    }
    var solAlt = 0.0, sagAlt = 0.0;
    void yerles(RenderBox c, bool solda) {
      if (!solda && (sag - sol).abs() > 0.01) c.layout(BoxConstraints.tightFor(width: sag), parentUsesSize: true);
      (c.parentData! as _SutunVerisi).offset = solda ? Offset(0, solAlt) : Offset(sol + _ara, sagAlt);
      solda ? solAlt += c.size.height : sagAlt += c.size.height;
    }

    // Önce her kart kendi sütununa, sonra yer değiştirenler öbür sütunun altına.
    final b = _bolme!, n = _solAdet;
    cocuklar.take(b.sol).forEach((c) => yerles(c, true));
    cocuklar.skip(n).take(b.sag).forEach((c) => yerles(c, false));
    cocuklar.take(n).skip(b.sol).forEach((c) => yerles(c, false));
    cocuklar.skip(n + b.sag).forEach((c) => yerles(c, true));
    size = constraints.constrain(Size(constraints.maxWidth, solAlt > sagAlt ? solAlt : sagAlt));
  }

  @override
  void paint(PaintingContext context, Offset offset) => defaultPaint(context, offset);
  @override
  bool hitTestChildren(BoxHitTestResult result, {required Offset position}) => defaultHitTestChildren(result, position: position);
}

/// Kendi sütununda kalacak kart sayıları: yalnız bir sütunun sonundan kart taşınır, sütun boyları en yakın olacak kadar. Taşımak farkı
/// azaltmıyorsa hiçbir kart yer değiştirmez. Solun ilk [enAz] kartı ve her sütunun ilk kartı yerinde kalır.
({int sol, int sag}) dengeliBolme(List<double> sol, List<double> sag, {int enAz = 0}) {
  double topla(Iterable<double> l) => l.fold(0.0, (a, b) => a + b);
  final fark = topla(sol) - topla(sag); // > 0: sol uzun
  var enIyi = (sol: sol.length, sag: sag.length), enAzFark = fark.abs();
  void dene(List<double> uzun, int altSinir, ({int sol, int sag}) Function(int kalan) sonuc) {
    var f = fark.abs();
    for (var kalan = uzun.length - 1; kalan >= altSinir; kalan--) {
      f -= 2 * uzun[kalan];
      if (f.abs() < enAzFark - 0.5) {
        enAzFark = f.abs();
        enIyi = sonuc(kalan);
      }
    }
  }

  if (fark > 0) {
    dene(sol, enAz < 1 ? 1 : enAz, (k) => (sol: k, sag: sag.length));
  } else {
    dene(sag, 1, (k) => (sol: sol.length, sag: k));
  }
  return enIyi;
}

/// Yatay menteşe: içerik menteşenin üstünde ve altında iki ayrı kaydırmalı yarıya bölünür (bkz. [SayfaListesi.yatayUstAdet]).
class _YatayBolunmus extends StatefulWidget {
  final ({double ust, double alt}) mentese;
  final int ustAdet;
  final List<Widget> cocuklar;
  final EdgeInsets padding;
  final ScrollPhysics? physics;
  final Widget Function(BuildContext) yedek;
  const _YatayBolunmus({super.key, required this.mentese, required this.ustAdet, required this.cocuklar, required this.padding, required this.physics, required this.yedek});
  @override
  State<_YatayBolunmus> createState() => _YatayBolunmusState();
}

class _YatayBolunmusState extends State<_YatayBolunmus> {
  double _ust0 = -1; // bu alanın pencere içindeki üst konumu (başlık/çubuk yüksekliği)
  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(builder: (context, k) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted) return;
        final kutu = context.findRenderObject();
        if (kutu is! RenderBox || !kutu.hasSize) return;
        final y = kutu.localToGlobal(Offset.zero).dy;
        if ((y - _ust0).abs() > 0.5) setState(() => _ust0 = y);
      });
      final ust0 = _ust0 < 0 ? 0.0 : _ust0;
      final ustYuk = widget.mentese.ust - 8 - ust0;
      final altBas = widget.mentese.alt + 8 - ust0;
      if (ustYuk < 200 || k.maxHeight - altBas < 240) return widget.yedek(context);
      final n = widget.ustAdet.clamp(0, widget.cocuklar.length).toInt();
      final yan = k.maxWidth > kOkumaSutunu + 2 * widget.padding.left ? (k.maxWidth - kOkumaSutunu) / 2 : widget.padding.left;
      final p = EdgeInsets.fromLTRB(yan, widget.padding.top, yan, 12);
      return Stack(children: [
        Positioned(left: 0, right: 0, top: 0, height: ustYuk, child: ListView(key: const ValueKey('sayfa-yatay-ust'), physics: widget.physics, padding: p, children: widget.cocuklar.take(n).toList())),
        Positioned(left: 0, right: 0, top: altBas, bottom: 0, child: ListView(key: const ValueKey('sayfa-yatay-alt'), physics: widget.physics, padding: EdgeInsets.fromLTRB(yan, 12, yan, widget.padding.bottom), children: widget.cocuklar.skip(n).toList())),
      ]);
    });
  }
}

/// Soru çözme gibi okuma sayfalarında içerik tek sütunda (≤ 720 dp) ortalanır.
class OkumaSutunu extends StatelessWidget {
  final Widget child;
  const OkumaSutunu({super.key, required this.child});
  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (context, k) => Align(alignment: Alignment.topCenter, child: SizedBox(key: const ValueKey('okuma-sutunu'), width: k.maxWidth < kOkumaSutunu ? k.maxWidth : kOkumaSutunu, height: k.maxHeight, child: child)),
      );
}
