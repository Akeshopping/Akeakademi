import 'dart:math' as math;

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

/// Giriş yapılmış uygulama kabuğu: sayfayla aynı yüzeyde üst çubuk (işaret, hesap, tema, YKS sayacı), sayfa alanı, altta (telefon) ya da solda (tablet) gezinme.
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
      value: sistemCubugu(t, alt: yan ? t.kagit : t.kart),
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
    final genis = MediaQuery.sizeOf(context).width >= kTabletEsik;
    final koyu = Theme.of(context).brightness == Brightness.dark;
    return Container(
      color: t.ustCubuk,
      padding: EdgeInsets.only(top: MediaQuery.paddingOf(context).top),
      child: SizedBox(
        height: 60,
        child: Padding(
          padding: EdgeInsets.only(left: (genis ? 24 : 16) + MediaQuery.paddingOf(context).left, right: (genis ? 24 : 16) + MediaQuery.paddingOf(context).right),
          child: Row(children: [
            Expanded(child: Align(alignment: Alignment.centerLeft, child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: AkeYaziMarka(akademiGoster: genis)))),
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
                      width: 30,
                      height: 30,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(color: t.girinti, shape: BoxShape.circle),
                      child: Text(bas, textScaler: TextScaler.noScaling, style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700, fontSize: 13)),
                    ),
                  ),
                ),
              ),
            )),
            MergeSemantics(child: Semantics(
              button: true,
              label: 'Temayı değiştir',
              child: AkeDokun(
                basinca: () => model.temaDegistir(koyu ? ThemeMode.light : ThemeMode.dark),
                child: SizedBox(
                  key: const ValueKey('tema-dugmesi'),
                  width: 48,
                  height: 48,
                  child: Icon(koyu ? Icons.light_mode_outlined : Icons.dark_mode_outlined, color: t.murekkep, size: 21),
                ),
              ),
            )),
            if (kalanGun != null) ...[
              const SizedBox(width: 6),
              // Sayaç: rozet değil, iki satır etiket ve sayı. Üst çubuk yüksekliği sabit olduğundan büyük yazıda ölçeklenmez; tam anlam ekran okuyucu etiketinde.
              Semantics(
                label: 'YKS $yil sınavına $kalanGun gün kaldı',
                child: ExcludeSemantics(
                  child: ConstrainedBox(
                  constraints: BoxConstraints(maxWidth: math.max(60, MediaQuery.sizeOf(context).width - 2 * (genis ? 24 : 16) - 96 - 6 - 64)), // işarete en az 64 dp kalır
                  child: FittedBox(fit: BoxFit.scaleDown, child: Row(key: const ValueKey('yks-sayaci'), mainAxisSize: MainAxisSize.min, children: [
                    Text('YKS\u2019ye\nkalan gün', textAlign: TextAlign.right, textScaler: TextScaler.noScaling, style: TextStyle(fontSize: 12, height: 1.16, color: t.murekkep2)),
                    const SizedBox(width: 7),
                    Text('$kalanGun', textScaler: TextScaler.noScaling, style: rakamStili(t.murekkep, genis ? 30 : 26, agirlik: FontWeight.w700)),
                  ]))),
                ),
              ),
            ],
          ]),
        ),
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
    final kutu = Container(
      key: ValueKey('alt-gezinme-${y.cam ? 'berrak' : (y.alfa < 1 ? 'dengeli' : 'opak')}'),
      decoration: BoxDecoration(color: t.kart.withValues(alpha: y.alfa), border: Border(top: BorderSide(color: t.cizgi))),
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
                  child: Container(
                    height: 58,
                    margin: const EdgeInsets.symmetric(horizontal: 1),
                    padding: const EdgeInsets.symmetric(horizontal: 4), // en büyük yazıda etiket renkli zeminin kenarına değmez
                    decoration: BoxDecoration(color: i == secili ? t.secili : Colors.transparent, borderRadius: BorderRadius.circular(AkeKose.md)),
                    child: Column(mainAxisAlignment: MainAxisAlignment.start, children: [
                      const SizedBox(height: 8),
                      Icon(_sekmeler[i].simge, size: 23, color: i == secili ? t.mercan : t.murekkep2),
                      const SizedBox(height: 4),
                      // Dar telefonda (320 dp) seçili kalın yazı sığmıyordu: "Ana say…" yerine yazı sığacak kadar küçülür.
                      FittedBox(fit: BoxFit.scaleDown, child: Text(_sekmeler[i].ad, maxLines: 1, textScaler: MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.2), style: TextStyle(fontSize: 12.5, fontWeight: i == secili ? FontWeight.w700 : FontWeight.w400, color: i == secili ? t.murekkep : t.murekkep2))),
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


/// Tablet yan gezinmesi: yatayda etiketli (200 dp), dikeyde dar simge+etiket (88 dp). Yüzey sayfayla aynıdır; seçili satır girintilidir. Anahtarlar alt gezinmeyle aynıdır ('sekme-i').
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
    final kutu = Container(
          key: const ValueKey('yan-gezinme'),
          width: w + MediaQuery.paddingOf(context).left,
          decoration: BoxDecoration(color: t.kagit.withValues(alpha: y.alfa)),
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
                        decoration: BoxDecoration(color: i == secili ? t.secili : Colors.transparent, borderRadius: BorderRadius.circular(AkeKose.md)),
                        child: genis
                            ? Row(children: [
                                Icon(_sekmeler[i].simge, size: 23, color: i == secili ? t.mercan : t.murekkep2),
                                const SizedBox(width: 14),
                                Expanded(child: Text(_sekmeler[i].ad, maxLines: 1, overflow: TextOverflow.ellipsis, textScaler: MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.3), style: TextStyle(fontSize: 16, fontWeight: i == secili ? FontWeight.w700 : FontWeight.w400, color: i == secili ? t.murekkep : t.murekkep2))),
                              ])
                            : Column(mainAxisSize: MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [
                                Icon(_sekmeler[i].simge, size: 23, color: i == secili ? t.mercan : t.murekkep2),
                                SizedBox(height: sik ? 2 : 4),
                                Text(_sekmeler[i].ad, maxLines: 1, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, textScaler: MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.15), style: TextStyle(fontSize: 12.5, fontWeight: i == secili ? FontWeight.w700 : FontWeight.w400, color: i == secili ? t.murekkep : t.murekkep2)),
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
