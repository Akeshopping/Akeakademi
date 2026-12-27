import 'dart:ui' show ImageFilter;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../durum/uygulama.dart';
import '../veri/hesap_verisi.dart';
import 'ake_tasarim.dart';
import 'ana_sayfa.dart';
import 'ai.dart';
import 'deneme.dart';
import 'marka.dart';
import 'menu.dart';
import 'ortak.dart';
import 'secim.dart';
import 'tema.dart';

class _Sekme {
  final String ad;
  final IconData simge;
  final IconData dolu;
  const _Sekme(this.ad, this.simge, this.dolu);
}

const _sekmeler = [
  _Sekme('Ana sayfa', Icons.home_outlined, Icons.home_outlined),
  _Sekme('Soru çöz', Icons.dns_outlined, Icons.dns_outlined),
  _Sekme('Deneme', Icons.timer_outlined, Icons.timer_outlined),
  _Sekme('AI', Icons.auto_awesome_outlined, Icons.auto_awesome_outlined),
  _Sekme('Menü', Icons.menu_rounded, Icons.menu_rounded),
];

/// Giriş yapılmış uygulama kabuğu: koyu mürekkep üst çubuk (K amblemi + kalan gün), sayfa alanı, koyu alt gezinme (site mobil menüsü).
class AnaEkran extends StatefulWidget {
  final UygulamaModeli model;
  const AnaEkran({super.key, required this.model});
  @override
  State<AnaEkran> createState() => _AnaEkranState();
}

class _AnaEkranState extends State<AnaEkran> {
  final Set<int> _acilan = {0};
  final GlobalKey _govdeAnahtari = GlobalKey(); // Şeffaflık değişince gövde ağaçta yer değiştirir; durum (kaydırma, açık ekran) korunur
  HesapVerisi? _veri; // üst çubuktaki kalan gün için (Ana sayfa yükleyince doldurur)
  UygulamaModeli get m => widget.model;

  @override
  void initState() {
    super.initState();
    m.addListener(_dinle);
  }

  @override
  void dispose() {
    m.removeListener(_dinle);
    super.dispose();
  }

  void _dinle() {
    if (!mounted) return;
    setState(() => _acilan.add(m.sekme));
  }

  void _veriGeldi(HesapVerisi v) {
    if (mounted && _veri == null) setState(() => _veri = v);
  }

  /// Okuma/etkileşim sayfaları (Soru çöz, Deneme, AI) tablette tek okuma sütununda kalır (AI yazma çubuğu kenardan kenara uzandığı için
  /// sütunu kendi kurar); Ana ve Menü kendi iki sütun kararını verir.
  Widget _sayfa(int i) => AltSayfa(child: (i == 1 || i == 2) ? OkumaSutunu(child: _sayfaGovde(i)) : _sayfaGovde(i));

  Widget _sayfaGovde(int i) {
    switch (i) {
      case 0:
        return AnaSayfa(model: m, veriGeldi: _veriGeldi);
      case 1:
        return SoruCozSekmesi(model: m);
      case 2:
        return DenemeSekmesi(model: m);
      case 3:
        return AiSekmesi(model: m);
      default:
        return MenuSekmesi(model: m);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    // Yan gezinme kararı: pencere genişliği (bölünmüş pencerede dar kalırsa telefon düzeni) + yön. Yatay ve ≥900 dp → etiketli geniş; dikey tablet → dar.
    final boy = MediaQuery.sizeOf(context);
    final yan = boy.width >= kTabletEsik;
    final genisYan = yan && boy.width > boy.height && boy.width >= 900;
    // Berrak (telefon, alt gezinme): çubuk içeriğin üstüne biner, içerik arkasında kayar. Yüksek karşıtlık/hareket azaltmada ve Opak/Dengeli'de eski düzen.
    final camAlt = !yan && camYuzeyiHesapla(context, m.cam).cam;
    return PopScope(
      canPop: m.sekme == 0 && m.menuSayfasi == null,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) m.geriGit();
      },
      child: AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemUiOverlayStyle.light.copyWith(statusBarColor: t.ustCubuk, systemNavigationBarColor: t.ustCubuk, systemNavigationBarIconBrightness: Brightness.light),
      child: Scaffold(
        backgroundColor: t.kagit,
        body: Column(children: [
          () {
            final tarih = m.sinavTarihi ?? _veri?.sinavTarihi; // kaydedilen güncel tarih önce
            return _UstCubuk(model: m, kalanGun: tarih == null ? null : HesapVerisi.kalanGunTarih(tarih, DateTime.now()), yil: tarih == null ? null : HesapVerisi.sinavYili(tarih));
          }(),
          Expanded(
            child: () {
              // Yatayda sağdaki sistem gezinme çubuğu / çentik içeriği örtmesin (dikeyde pay 0, görünüm aynı). Solda yan gezinme kendi payını alır.
              final govde = SafeArea(top: false, bottom: false, left: !yan, child: IndexedStack(key: _govdeAnahtari, index: m.sekme, children: [
                for (var i = 0; i < _sekmeler.length; i++) _acilan.contains(i) ? _sayfa(i) : const SizedBox.shrink(),
              ]));
              if (camAlt) return AltKatmanKabi(icerik: govde, cubuk: _AltGezinme(secili: m.sekme, secince: m.sekmeGit, cam: m.cam));
              if (!yan) return govde;
              return Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                _YanGezinme(secili: m.sekme, secince: m.sekmeGit, genis: genisYan, cam: m.cam),
                Expanded(child: govde),
              ]);
            }(),
          ),
          if (!yan && !camAlt) _AltGezinme(secili: m.sekme, secince: m.sekmeGit, cam: m.cam),
        ]),
      ),
      ),
    );
  }
}

class _UstCubuk extends StatelessWidget {
  final UygulamaModeli model;
  final int? kalanGun;
  final String? yil;
  const _UstCubuk({required this.model, required this.kalanGun, required this.yil});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final ad = model.gorunenAd;
    final bas = basHarf(ad.isNotEmpty ? ad : (model.kullanici?.eposta ?? ''));
    return Container(
      color: t.ustCubuk,
      padding: EdgeInsets.only(top: MediaQuery.paddingOf(context).top),
      child: Container(
        height: 58,
        padding: EdgeInsets.only(left: 14 + MediaQuery.paddingOf(context).left, right: 14 + MediaQuery.paddingOf(context).right),
        decoration: BoxDecoration(border: Border(bottom: BorderSide(color: Colors.white.withValues(alpha: 0.08)))),
        child: Row(children: [
          const AmblemKutu(boyut: 32),
          const SizedBox(width: 10),
          Expanded(child: Align(alignment: Alignment.centerLeft, child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: AkeYaziMarka(renk: t.ustMetin, akademiGoster: false)))),
          MergeSemantics(child: Semantics(
            button: true,
            label: 'Temayı değiştir',
            child: AkeDokun(
              basinca: () => model.temaDegistir(Theme.of(context).brightness == Brightness.dark ? ThemeMode.light : ThemeMode.dark),
              child: SizedBox(
                key: const ValueKey('tema-dugmesi'),
                width: 48,
                height: 48,
                child: Icon(Theme.of(context).brightness == Brightness.dark ? Icons.light_mode_outlined : Icons.dark_mode_outlined, color: t.ustMetin, size: 22),
              ),
            ),
          )),
          MergeSemantics(child: Semantics(
            button: true,
            label: 'Hesabım ve ayarlar',
            child: AkeDokun(
              basinca: () => model.menuyeGit(MenuSayfasi.ayarlar),
              child: SizedBox(
                key: const ValueKey('hesap-dugmesi'),
                width: 48,
                height: 48,
                child: Center(
                  child: Container(
                    width: 32,
                    height: 32,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(color: AkeTok.acik.mercanAcik, shape: BoxShape.circle),
                    child: Text(bas, textScaler: TextScaler.noScaling, style: const TextStyle(color: AkeTok.murekkepSabit, fontWeight: FontWeight.w700, fontSize: 14)),
                  ),
                ),
              ),
            ),
          )),
          if (kalanGun != null)
            Semantics(
              label: 'YKS $yil sınavına $kalanGun gün kaldı',
              child: ExcludeSemantics(
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
                  decoration: BoxDecoration(borderRadius: BorderRadius.circular(999), color: Colors.white.withValues(alpha: 0.06), border: Border.all(color: Colors.white.withValues(alpha: 0.16))),
                  // Yalnız sayı belirsizdi: görünür etiketle "YKS'ye N gün" okunur (ekran okuyucu etiketi aynı anlamı söyler).
                  child: Text.rich(
                    TextSpan(children: [
                      TextSpan(text: '$kalanGun', style: rakamStili(context.ake.mercanAcik, 15, agirlik: FontWeight.w700)),
                      const TextSpan(text: ' gün', style: TextStyle(fontSize: 12, color: AkeTok.uzerindeKoyu2, fontWeight: FontWeight.w600)),
                    ]),
                    maxLines: 1,
                    textScaler: TextScaler.noScaling, // üst çubuk rozeti büyük yazıda başlığı taşırmasın; tam anlam ekran okuyucu etiketinde
                  ),
                ),
              ),
            ),
        ]),
      ),
    );
  }
}

class _AltGezinme extends StatelessWidget {
  final int secili;
  final ValueChanged<int> secince;
  final String cam;
  const _AltGezinme({required this.secili, required this.secince, this.cam = 'dengeli'});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final y = camYuzeyiHesapla(context, cam);
    final pasif = y.cam ? AkeTok.uzerindeKoyu2 : AkeTok.uzerindeKoyu3; // camda pasif etiket daha açık (en kötü arka planda ≥ 4.5:1)
    final kutu = Container(
      key: ValueKey('alt-gezinme-${y.cam ? 'berrak' : (y.alfa < 1 ? 'dengeli' : 'opak')}'),
      decoration: BoxDecoration(color: t.ustCubuk.withValues(alpha: y.alfa), border: Border(top: BorderSide(color: Colors.white.withValues(alpha: y.cam ? 0.22 : 0.08)))),
      padding: EdgeInsets.fromLTRB(6 + MediaQuery.paddingOf(context).left, 6, 6 + MediaQuery.paddingOf(context).right, 6 + MediaQuery.paddingOf(context).bottom),
      child: Row(children: [
        for (var i = 0; i < _sekmeler.length; i++)
          Expanded(
            key: ValueKey('sekme-$i'),
            child: Semantics(
              selected: i == secili,
              button: true,
              label: _sekmeler[i].ad,
              child: ExcludeSemantics(
                child: AkeDokun(
                  basinca: () => secince(i),
                  child: SizedBox(
                    height: 58,
                    child: Column(mainAxisAlignment: MainAxisAlignment.start, children: [
                      // Sitedeki gibi: etkin sekmede üstte mercan çizgi, simge mercan; pasifte ince çizgili gri simge.
                      AnimatedContainer(duration: gecisSuresi(context, const Duration(milliseconds: 200)), curve: Curves.easeOut, width: i == secili ? 32 : 0, height: 2.5, decoration: BoxDecoration(color: context.ake.mercanAcik, borderRadius: BorderRadius.circular(2))),
                      const SizedBox(height: 7),
                      Icon(_sekmeler[i].simge, size: 22, color: i == secili ? context.ake.mercanAcik : pasif),
                      const SizedBox(height: 3),
                      // Dar telefonda (320 dp) seçili kalın yazı sığmıyordu: "Ana say…" yerine yazı sığacak kadar küçülür.
                      FittedBox(fit: BoxFit.scaleDown, child: Text(_sekmeler[i].ad, maxLines: 1, textScaler: MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.2), style: TextStyle(fontSize: 11, fontWeight: i == secili ? FontWeight.w700 : FontWeight.w600, color: i == secili ? AkeTok.porselen : pasif))),
                    ]),
                  ),
                ),
              ),
            ),
          ),
      ]),
    );
    return y.cam ? ClipRect(child: BackdropFilter(filter: ImageFilter.blur(sigmaX: y.bulaniklik, sigmaY: y.bulaniklik), child: kutu)) : kutu;
  }
}


/// Tablet yan gezinmesi: yatayda etiketli (200 dp), dikeyde dar simge+etiket (88 dp). Arka plan YARI SAYDAM + bulanıklık
/// (yalnız gezinmede; soru metninin arkasında değil). Anahtarlar alt gezinmeyle aynıdır ('sekme-i').
class _YanGezinme extends StatelessWidget {
  final int secili;
  final ValueChanged<int> secince;
  final bool genis;
  final String cam;
  const _YanGezinme({required this.secili, required this.secince, required this.genis, this.cam = 'dengeli'});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final w = genis ? 200.0 : 88.0;
    // Ayarlar → Şeffaflık (Opak/Dengeli/Berrak); yüksek karşıtlık ve hareket azaltmada zorla opak (camYuzeyiHesapla).
    final y = camYuzeyiHesapla(context, cam, yan: true);
    final saydam = y.cam;
    final pasif = y.cam ? AkeTok.uzerindeKoyu2 : AkeTok.uzerindeKoyu3;
    final kutu = Container(
          key: const ValueKey('yan-gezinme'),
          width: w + MediaQuery.paddingOf(context).left,
          decoration: BoxDecoration(color: t.ustCubuk.withValues(alpha: y.alfa), border: Border(right: BorderSide(color: Colors.white.withValues(alpha: saydam ? 0.22 : 0.08)))),
          padding: EdgeInsets.fromLTRB(8 + MediaQuery.paddingOf(context).left, 0, 8, MediaQuery.paddingOf(context).bottom),
          // Klavye açıkken (yatay tablet) kalan yükseklik 5 sekmeye yetmeyebilir: yan menü KENDİ kaydırıcısıyla kaydırılır (taşma yok;
          // normal durumda kaydırma görünmez). primary:false → sayfanın PrimaryScrollController'ını paylaşmaz (iki kaydırıcı karışmaz).
          // Yatay telefonda (yükseklik ~290-340 dp) beşinci sekmenin adı ekranın altında kalıyordu: dar menüde satırlar 48 dp'den
          // küçülmeden kalan yüksekliğe sığar.
          child: LayoutBuilder(builder: (context, k) {
            final sik = !genis && k.maxHeight < 24 + 68.0 * _sekmeler.length;
            final satir = sik ? ((k.maxHeight - 8) / _sekmeler.length - 2).clamp(48.0, 56.0) : 56.0;
            return SingleChildScrollView(key: const ValueKey('yan-gezinme-kaydir'), primary: false, padding: EdgeInsets.symmetric(vertical: sik ? 4 : 12), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            for (var i = 0; i < _sekmeler.length; i++)
              Padding(
                padding: EdgeInsets.only(bottom: sik ? 2 : 6),
                child: Semantics(
                  key: ValueKey('sekme-$i'),
                  selected: i == secili,
                  button: true,
                  label: _sekmeler[i].ad,
                  child: ExcludeSemantics(
                    child: AkeDokun(
                      basinca: () => secince(i),
                      child: Container(
                        constraints: BoxConstraints(minHeight: satir),
                        padding: EdgeInsets.symmetric(horizontal: genis ? 14 : 4, vertical: sik ? 2 : 8),
                        decoration: BoxDecoration(color: i == secili ? t.mercanAcik.withValues(alpha: 0.16) : Colors.transparent, borderRadius: BorderRadius.circular(14)),
                        child: genis
                            ? Row(children: [
                                Icon(_sekmeler[i].simge, size: 24, color: i == secili ? t.mercanAcik : pasif),
                                const SizedBox(width: 14),
                                Expanded(child: Text(_sekmeler[i].ad, maxLines: 1, overflow: TextOverflow.ellipsis, textScaler: MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.3), style: TextStyle(fontSize: 15, fontWeight: i == secili ? FontWeight.w700 : FontWeight.w600, color: i == secili ? AkeTok.porselen : AkeTok.uzerindeKoyu2))),
                              ])
                            : Column(mainAxisSize: MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [
                                Icon(_sekmeler[i].simge, size: 24, color: i == secili ? t.mercanAcik : pasif),
                                SizedBox(height: sik ? 2 : 4),
                                Text(_sekmeler[i].ad, maxLines: 1, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, textScaler: MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.15), style: TextStyle(fontSize: 11, fontWeight: i == secili ? FontWeight.w700 : FontWeight.w600, color: i == secili ? AkeTok.porselen : pasif)),
                              ]),
                      ),
                    ),
                  ),
                ),
              ),
            ]));
          }),
        );
    return ClipRect(child: saydam ? BackdropFilter(filter: ImageFilter.blur(sigmaX: y.bulaniklik, sigmaY: y.bulaniklik), child: kutu) : kutu);
  }
}
