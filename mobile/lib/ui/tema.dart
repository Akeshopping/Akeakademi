import 'dart:ui' show ImageFilter;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart' show CupertinoPageTransitionsBuilder;

import 'ake_tasarim.dart';
import 'avlu_renk.dart';
import 'palet.dart';

/// Avlu renk jetonları. Bütün değerler `avlu_renk.dart`'tan gelir; o dosya web ile aynı kaynaktan (`tasarim-2.2/renk.py`) üretilir.
/// Burada HEX yazılmaz. Alan adları eski sürümle aynıdır: [mercan] seçili paletin vurgusudur (yazı ve çizgi), [dolgu] ana düğmenin yüzeyidir.
@immutable
class AkeTok extends ThemeExtension<AkeTok> {
  final bool koyu;
  final Color kagit, kart, girinti, yukselen;
  final Color murekkep, murekkep2, murekkep3;
  final Color cizgi, cizgi2, cizgiGuclu;
  final Color mercan, mercanUstu, mercanYumusak, mercanDeko;
  /// Ana düğme ve seçim yüzeyi ile üstündeki yazı (Safran'da vurgudan farklıdır).
  final Color dolgu, dolguUst;
  /// Seçili menü satırının hafif renkli zemini (web: --secili) ve ilerleme çubuğunun kenarı (yalnız açık Safran'da dolgudan koyudur).
  final Color secili, ilerlemeKenar;
  /// Vurgunun her zaman koyu olan yüzeylerdeki (açılış sahnesi, paylaşım görseli) karşılığı.
  final Color koyudaVurgu;
  final Color dogru, dogruZemin, yanlis, yanlisZemin, uyari, uyariZemin;
  final Color dersTr, dersMat, dersFen, dersSos, dersDil;
  /// Üst çubuk ve gezinme: sayfayla aynı yüzey.
  final Color ustCubuk;

  const AkeTok({
    required this.koyu,
    required this.kagit,
    required this.kart,
    required this.girinti,
    required this.yukselen,
    required this.murekkep,
    required this.murekkep2,
    required this.murekkep3,
    required this.cizgi,
    required this.cizgi2,
    required this.cizgiGuclu,
    required this.mercan,
    required this.mercanUstu,
    required this.mercanYumusak,
    required this.mercanDeko,
    required this.dolgu,
    required this.dolguUst,
    required this.secili,
    required this.ilerlemeKenar,
    required this.koyudaVurgu,
    required this.dogru,
    required this.dogruZemin,
    required this.yanlis,
    required this.yanlisZemin,
    required this.uyari,
    required this.uyariZemin,
    required this.dersTr,
    required this.dersMat,
    required this.dersFen,
    required this.dersSos,
    required this.dersDil,
    required this.ustCubuk,
  });

  /// Sabit koyu yüzey tonları (temadan etkilenmez): yalnız açılış sahnesi ve paylaşım görseli.
  static const murekkepSabit = AvluSabit.zemin;
  static const murekkepAcik = AvluSabit.yukselen;
  static const porselen = AvluSabit.yazi;
  static const uzerindeKoyu2 = AvluSabit.yazi2;
  static const uzerindeKoyu3 = AvluSabit.yazi3;

  /// Varsayılan palet (Baskı Kırmızısı).
  static final AkeTok acik = akeJetonu(koyu: false);
  static final AkeTok koyuTema = akeJetonu(koyu: true);

  AkeTok _kopya({Color? murekkep2, Color? murekkep3, Color? cizgi, Color? cizgi2, Color? cizgiGuclu}) => AkeTok(
        koyu: koyu, kagit: kagit, kart: kart, girinti: girinti, yukselen: yukselen, murekkep: murekkep,
        murekkep2: murekkep2 ?? this.murekkep2, murekkep3: murekkep3 ?? this.murekkep3, cizgi: cizgi ?? this.cizgi, cizgi2: cizgi2 ?? this.cizgi2, cizgiGuclu: cizgiGuclu ?? this.cizgiGuclu,
        mercan: mercan, mercanUstu: mercanUstu, mercanYumusak: mercanYumusak, mercanDeko: mercanDeko, dolgu: dolgu, dolguUst: dolguUst, secili: secili, ilerlemeKenar: ilerlemeKenar, koyudaVurgu: koyudaVurgu,
        dogru: dogru, dogruZemin: dogruZemin, yanlis: yanlis, yanlisZemin: yanlisZemin, uyari: uyari, uyariZemin: uyariZemin,
        dersTr: dersTr, dersMat: dersMat, dersFen: dersFen, dersSos: dersSos, dersDil: dersDil,
        ustCubuk: ustCubuk,
      );

  /// Yüksek kontrast: ikincil yazı ve çizgiler mürekkebe yaklaşır (site `data-kontrast="yuksek"` ile aynı oranlar). Durum ve vurgu renkleri değişmez.
  AkeTok yuksekKontrast() {
    Color k(double a) => Color.lerp(kagit, murekkep, a)!;
    return _kopya(murekkep2: k(0.92), murekkep3: k(0.84), cizgi: k(0.66), cizgi2: k(0.66), cizgiGuclu: murekkep);
  }

  @override
  AkeTok copyWith() => this;

  @override
  AkeTok lerp(ThemeExtension<AkeTok>? diger, double t) => (diger is AkeTok && t >= 0.5) ? diger : this;
}

extension AkeBaglam on BuildContext {
  AkeTok get ake => Theme.of(this).extension<AkeTok>() ?? AkeTok.acik;
}

/// Ders etiketi renkleri (metin / zemin). Site: --s-tr, --s-mat, --s-fen, --s-sos, --s-dil.
class DersRengi {
  final Color metin;
  final Color zemin;
  const DersRengi(this.metin, this.zemin);
}

enum DersGrubu { tr, mat, fen, sos, dil }

DersGrubu dersGrubu(String ders) {
  switch (ders) {
    case 'turkce':
    case 'edebiyat':
      return DersGrubu.tr;
    case 'mat':
    case 'geo':
    case 'amat':
      return DersGrubu.mat;
    case 'fizik':
    case 'kimya':
    case 'biyoloji':
    case 'afizik':
    case 'akimya':
    case 'abiyoloji':
      return DersGrubu.fen;
    case 'ingilizce':
      return DersGrubu.dil;
    default:
      return DersGrubu.sos;
  }
}

DersRengi dersRengi(BuildContext c, String ders) {
  final t = c.ake;
  final m = switch (dersGrubu(ders)) { DersGrubu.tr => t.dersTr, DersGrubu.mat => t.dersMat, DersGrubu.fen => t.dersFen, DersGrubu.sos => t.dersSos, DersGrubu.dil => t.dersDil };
  return DersRengi(m, Color.lerp(t.kagit, m, t.koyu ? 0.16 : 0.11)!); // web: --s-*-bg ile aynı karışım
}

/// Web ile aynı iki aile: arayüz Source Sans 3, soru ve çözüm metni Source Serif 4 (`tasarim-2.2/yazi`, SIL OFL).
class AkeYazi {
  static const govde = 'AkeArayuz';
  static const yedek = <String>['AkeMetin'];
  static const serif = 'AkeMetin';
  static const serifYedek = <String>['AkeArayuz'];
  static const rakam = 'AkeArayuz';
  // Okuma metinleri: soru kökü, okuma parçası, şık, çözüm
  static const soru = TextStyle(fontFamily: serif, fontFamilyFallback: serifYedek, fontSize: 19, height: 1.5);
  static const parca = TextStyle(fontFamily: serif, fontFamilyFallback: serifYedek, fontSize: 18, height: 1.65);
  static const sik = TextStyle(fontFamily: serif, fontFamilyFallback: serifYedek, fontSize: 18, height: 1.4);
  static const cozum = TextStyle(fontFamily: serif, fontFamilyFallback: serifYedek, fontSize: 17, height: 1.55);
}

/// Köşe yarıçapları (web: --ake-kose-*).
class AkeKose {
  static const double sm = 4, md = 6, lg = 10;
}

/// [palet] ve [ozel]: Ayarlar → Görünüm seçimi (bkz. palet.dart). Varsayılan Mercan, özel renk yok = eski görünüm.
/// [kontrast]: yüksek kontrast. [hareket]: 'normal' | 'azalt' | 'kapali' (sayfa geçişi: kayma / yalnız solma / yok).
ThemeData akeTema({required bool koyu, String palet = 'mercan', Color? ozel, bool kontrast = false, String hareket = 'normal'}) {
  final taban = akeJetonu(koyu: koyu, palet: palet, ozel: ozel);
  final t = kontrast ? taban.yuksekKontrast() : taban;
  final sema = ColorScheme(
    brightness: koyu ? Brightness.dark : Brightness.light,
    primary: t.dolgu,
    onPrimary: t.dolguUst,
    secondary: t.murekkep,
    onSecondary: t.kagit,
    error: t.yanlis,
    onError: t.kart,
    surface: t.kagit,
    onSurface: t.murekkep,
  );
  final temel = ThemeData(brightness: koyu ? Brightness.dark : Brightness.light, useMaterial3: true, fontFamily: AkeYazi.govde, fontFamilyFallback: AkeYazi.yedek);
  return temel.copyWith(
    colorScheme: sema,
    scaffoldBackgroundColor: t.kagit,
    canvasColor: t.kagit,
    extensions: <ThemeExtension<dynamic>>[t],
    textTheme: _harfAraliksiz(temel.textTheme.apply(bodyColor: t.murekkep, displayColor: t.murekkep, fontFamily: AkeYazi.govde, fontFamilyFallback: AkeYazi.yedek)),
    dividerColor: t.cizgi,
    splashFactory: NoSplash.splashFactory,
    highlightColor: Colors.transparent,
    pageTransitionsTheme: hareket == 'normal'
        ? const PageTransitionsTheme(builders: {
            TargetPlatform.android: FadeUpwardsPageTransitionsBuilder(),
            TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
          })
        : PageTransitionsTheme(builders: {for (final p in TargetPlatform.values) p: _SadeGecis(solma: hareket == 'azalt')}),
    appBarTheme: AppBarTheme(backgroundColor: t.ustCubuk, foregroundColor: t.murekkep, surfaceTintColor: Colors.transparent, elevation: 0, scrolledUnderElevation: 0, shape: Border(bottom: BorderSide(color: t.cizgi)), titleTextStyle: TextStyle(fontFamily: AkeYazi.govde, fontFamilyFallback: AkeYazi.yedek, color: t.murekkep, fontSize: 18, fontWeight: FontWeight.w700)),
    dialogTheme: DialogThemeData(backgroundColor: t.kart, surfaceTintColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AkeKose.lg)), titleTextStyle: TextStyle(fontFamily: AkeYazi.govde, fontFamilyFallback: AkeYazi.yedek, color: t.murekkep, fontSize: 20, fontWeight: FontWeight.w700), contentTextStyle: TextStyle(fontFamily: AkeYazi.govde, fontFamilyFallback: AkeYazi.yedek, color: t.murekkep2, fontSize: 16, height: 1.4)),
    bottomSheetTheme: BottomSheetThemeData(backgroundColor: t.kart, surfaceTintColor: Colors.transparent, shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(AkeKose.lg)))),
    snackBarTheme: SnackBarThemeData(backgroundColor: t.murekkep, contentTextStyle: TextStyle(fontFamily: AkeYazi.govde, fontFamilyFallback: AkeYazi.yedek, color: t.kagit, fontSize: 15, fontWeight: FontWeight.w600), actionTextColor: t.kagit, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AkeKose.md))),
    textButtonTheme: TextButtonThemeData(style: TextButton.styleFrom(foregroundColor: t.murekkep, textStyle: const TextStyle(fontFamily: AkeYazi.govde, fontFamilyFallback: AkeYazi.yedek, fontSize: 16, fontWeight: FontWeight.w600))),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: t.kart,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
      labelStyle: TextStyle(color: t.murekkep2),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(AkeKose.md), borderSide: BorderSide(color: t.cizgiGuclu)),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(AkeKose.md), borderSide: BorderSide(color: t.cizgiGuclu)),
      focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(AkeKose.md), borderSide: BorderSide(color: t.murekkep, width: 2)),
    ),
    textSelectionTheme: TextSelectionThemeData(cursorColor: t.murekkep, selectionHandleColor: t.murekkep, selectionColor: t.mercan.withValues(alpha: 0.24)),
    progressIndicatorTheme: ProgressIndicatorThemeData(color: t.mercanDeko, linearTrackColor: t.cizgi),
  );
}

/// Hareket Azaltılmış: sayfa yalnız solarak gelir. Kapalı: geçiş yok.
class _SadeGecis extends PageTransitionsBuilder {
  final bool solma;
  const _SadeGecis({required this.solma});
  @override
  Widget buildTransitions<T>(PageRoute<T> route, BuildContext context, Animation<double> animation, Animation<double> secondaryAnimation, Widget child) => solma ? FadeTransition(opacity: animation, child: child) : child;
}

/// Basılınca hafifçe küçülen dokunma alanı (mikro etkileşim). Her zaman en az 48 dp yüksekliğinde kullanılmalıdır.
class AkeDokun extends StatefulWidget {
  final Widget child;
  final VoidCallback? basinca;
  final BorderRadius? yaricap;
  const AkeDokun({super.key, required this.child, required this.basinca, this.yaricap});
  @override
  State<AkeDokun> createState() => _AkeDokunState();
}

class _AkeDokunState extends State<AkeDokun> {
  bool _basili = false;
  bool _odak = false; // klavye odağı görünür halka (yalnız klavye/odak gezinmesinde)
  void _ayarla(bool v) {
    if (_basili != v && mounted) setState(() => _basili = v);
  }

  @override
  Widget build(BuildContext context) {
    final aktif = widget.basinca != null;
    // Klavye: Tab ile odaklanır, Enter/Boşluk (ActivateIntent) basinca'yı çalıştırır; odak halkası 2 dp vurgu rengi.
    return FocusableActionDetector(
      enabled: aktif,
      onShowFocusHighlight: (v) {
        if (_odak != v && mounted) setState(() => _odak = v);
      },
      actions: {ActivateIntent: CallbackAction<ActivateIntent>(onInvoke: (_) {
        widget.basinca?.call();
        return null;
      })},
      child: Semantics(
      button: true,
      enabled: aktif,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: aktif ? (_) => _ayarla(true) : null,
        onTapUp: aktif ? (_) => _ayarla(false) : null,
        onTapCancel: aktif ? () => _ayarla(false) : null,
        onTap: widget.basinca,
        child: AnimatedScale(
          scale: _basili && !hareketAz(context) ? 0.97 : 1.0,
          duration: gecisSuresi(context, const Duration(milliseconds: 120)),
          curve: Curves.easeOut,
          child: AnimatedOpacity(
            opacity: _basili ? 0.9 : 1.0,
            duration: gecisSuresi(context, const Duration(milliseconds: 120), solma: true),
            child: DecoratedBox(
              position: DecorationPosition.foreground,
              decoration: BoxDecoration(borderRadius: widget.yaricap ?? BorderRadius.circular(AkeKose.md), border: _odak ? Border.all(color: context.ake.murekkep, width: 2) : null),
              child: widget.child,
            ),
          ),
        ),
      ),
    ));
  }
}

enum DugmeTuru { dolu, cizgili, metin }

/// Düğmeler: dolu (ekranın asıl eylemi), çizgili, metin. 52 dp yükseklik, 6 dp yarıçap (Avlu).
class AkeDugme extends StatelessWidget {
  final String etiket;
  final VoidCallback? basinca;
  final DugmeTuru tur;
  final IconData? simge;
  final bool genis;
  final bool kompakt; // liste içi eylemler (site: ~44 px; dokunma hedefi için en az 48 dp, 14 px yazı)
  const AkeDugme(this.etiket, {super.key, required this.basinca, this.tur = DugmeTuru.dolu, this.simge, this.genis = true, this.kompakt = false});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final aktif = basinca != null;
    final camli = tur == DugmeTuru.cizgili && aktifCam(context) && aktif;
    Color zemin, yazi, kenar;
    switch (tur) {
      case DugmeTuru.dolu:
        zemin = aktif ? t.dolgu : t.girinti;
        yazi = aktif ? t.dolguUst : t.murekkep3;
        kenar = Colors.transparent;
      case DugmeTuru.cizgili:
        zemin = Colors.transparent;
        yazi = aktif ? t.murekkep : t.murekkep3;
        kenar = aktif ? t.cizgiGuclu : t.cizgi;
        if (camli) {
          // Berrak: ikincil düğme cam yüzey (web ile aynı değerler: %78 kart örtüsü, %58 mürekkep kenarlık). Ana eylem ve cevap şıkları camlaşmaz.
          zemin = t.kart.withValues(alpha: 0.78);
          kenar = t.murekkep.withValues(alpha: 0.58);
        }
      case DugmeTuru.metin:
        zemin = Colors.transparent;
        yazi = aktif ? t.murekkep : t.murekkep3;
        kenar = Colors.transparent;
    }
    final govde = Container(
      constraints: BoxConstraints(minHeight: kompakt ? 48 : 52, minWidth: genis ? double.infinity : 0),
      padding: EdgeInsets.symmetric(horizontal: kompakt ? 16 : 20, vertical: kompakt ? 8 : 12),
      decoration: BoxDecoration(color: zemin, borderRadius: BorderRadius.circular(AkeKose.md), border: Border.all(color: kenar)),
      child: Row(mainAxisSize: genis ? MainAxisSize.max : MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [
        if (simge != null) ...[Icon(simge, size: 20, color: yazi), const SizedBox(width: 8)],
        Flexible(child: Text(etiket, textAlign: TextAlign.center, style: TextStyle(color: yazi, fontSize: kompakt ? 15 : 17, fontWeight: FontWeight.w600))),
      ]),
    );
    final yuzey = camli ? ClipRRect(borderRadius: BorderRadius.circular(AkeKose.md), child: BackdropFilter(filter: ImageFilter.blur(sigmaX: 14, sigmaY: 14), child: govde)) : govde;
    return AkeDokun(basinca: basinca, child: yuzey);
  }

  /// Berrak ve sistem tercihi opak zorlamıyorsa true.
  static bool aktifCam(BuildContext context) => camYuzeyiHesapla(context, CamAlani.of(context)).cam;
}

/// Bölüm: kutu yerine üstte tek ince çizgi (Avlu). İçerik sayfa kenarına hizalanır; [padding]'in yatay payı kullanılmaz.
/// [renk], [kenar] ya da [basinca] verilirse gerçekten ayrı bir nesnedir ve düz yüzeyli kutu olarak çizilir.
class KartKutu extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry padding;
  final Color? renk;
  final Color? kenar;
  final VoidCallback? basinca;
  final double yaricap;
  /// Kutu biçimini açıkça seçer (boşsa renk/kenar/basinca'ya göre karar verilir).
  final bool? kutu;
  const KartKutu({super.key, required this.child, this.padding = const EdgeInsets.all(16), this.renk, this.kenar, this.basinca, this.yaricap = AkeKose.md, this.kutu});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    if (!(kutu ?? (renk != null || kenar != null || basinca != null))) {
      final p = padding.resolve(Directionality.of(context));
      return Container(
        width: double.infinity,
        padding: EdgeInsets.only(top: p.top, bottom: p.bottom),
        decoration: BoxDecoration(border: Border(top: BorderSide(color: t.cizgi))),
        child: child,
      );
    }
    final ic = Container(
      width: double.infinity,
      padding: padding,
      decoration: BoxDecoration(
        color: renk ?? (basinca != null ? null : t.girinti),
        borderRadius: BorderRadius.circular(yaricap),
        border: kenar != null || basinca != null ? Border.all(color: kenar ?? t.cizgi) : null,
      ),
      child: child,
    );
    return basinca == null ? ic : AkeDokun(basinca: basinca, child: ic);
  }
}

/// Ders ya da konu satırı: solda ders renginde küçük kare, altta ince çizgi. Şerit ve renkli kutu yok (Avlu).
class SolSeritKutu extends StatelessWidget {
  final Widget child;
  final Color serit;
  final double seritGenisligi;
  final Color? renk;
  final Color? kenar;
  final double yaricap;
  final double minYukseklik;
  final EdgeInsetsGeometry padding;
  const SolSeritKutu({
    super.key,
    required this.child,
    required this.serit,
    this.seritGenisligi = 4,
    this.renk,
    this.kenar,
    this.yaricap = AkeKose.sm,
    this.minYukseklik = 0,
    this.padding = const EdgeInsets.fromLTRB(0, 12, 0, 12),
  });

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final ic = padding.resolve(Directionality.of(context));
    return Container(
      width: double.infinity,
      constraints: BoxConstraints(minHeight: minYukseklik),
      padding: EdgeInsets.only(top: ic.top, bottom: ic.bottom, left: renk == null ? 0 : 10, right: renk == null ? 0 : 10),
      decoration: BoxDecoration(
        color: renk,
        borderRadius: renk == null ? null : BorderRadius.circular(yaricap),
        border: renk == null ? Border(bottom: BorderSide(color: kenar ?? t.cizgi)) : null,
      ),
      child: Row(children: [
        DersKaresi(serit),
        const SizedBox(width: 10),
        Expanded(child: child),
      ]),
    );
  }
}

/// Ders rengi yalnız bu küçük karede görünür (web: `.pill[data-g]::before`).
class DersKaresi extends StatelessWidget {
  final Color renk;
  final double boyut;
  const DersKaresi(this.renk, {super.key, this.boyut = 8});
  @override
  Widget build(BuildContext context) => SizedBox(width: boyut, height: boyut, child: ColoredBox(color: renk));
}

/// Açıldığında kısa açıklamayı gösteren satır ("Nasıl hesaplanır?"). Öğrenciye gereken ayrıntı ekranda durmaz, istenince açılır.
class KisaBilgi extends StatefulWidget {
  final String baslik;
  final String metin;
  const KisaBilgi({super.key, required this.baslik, required this.metin});
  @override
  State<KisaBilgi> createState() => _KisaBilgiState();
}

class _KisaBilgiState extends State<KisaBilgi> {
  bool _acik = false;
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Semantics(
        button: true,
        expanded: _acik,
        label: widget.baslik,
        excludeSemantics: true,
        onTap: () => setState(() => _acik = !_acik),
        child: AkeDokun(
          basinca: () => setState(() => _acik = !_acik),
          child: Container(
            constraints: const BoxConstraints(minHeight: 48),
            alignment: Alignment.centerLeft,
            child: Text(widget.baslik, style: TextStyle(color: t.murekkep2, fontSize: 15, decoration: TextDecoration.underline, decorationColor: t.cizgiGuclu)),
          ),
        ),
      ),
      if (_acik) Padding(padding: const EdgeInsets.only(bottom: 10), child: Text(widget.metin, style: TextStyle(color: t.murekkep2, fontSize: 15, height: 1.45))),
    ]);
  }
}

/// Tek seçimli hap (profil, tanışma, defter süzgeci). Seçili durum yalnız renkle değil, işaretle ve kalın kenarla da görünür; en az 48 dp.
class SecimCipi extends StatelessWidget {
  final String etiket;
  final bool secili;
  final VoidCallback? basinca;
  const SecimCipi(this.etiket, {super.key, required this.secili, required this.basinca});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Semantics(
      button: true,
      selected: secili,
      label: etiket,
      child: ExcludeSemantics(
        child: AkeDokun(
          basinca: basinca,
          child: Container(
            constraints: const BoxConstraints(minHeight: 48, minWidth: 56),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
            decoration: BoxDecoration(color: secili ? t.murekkep : null, borderRadius: BorderRadius.circular(AkeKose.md), border: Border.all(color: secili ? t.murekkep : t.cizgiGuclu)),
            // Align(widthFactor: 1): Wrap içinde tam genişliğe yayılmaz, içeriği kadar geniş kalır.
            child: Align(
              alignment: Alignment.center,
              widthFactor: 1,
              heightFactor: 1,
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                if (secili) ...[Icon(Icons.check_rounded, size: 16, color: t.kagit), const SizedBox(width: 4)],
                Flexible(child: Text(etiket, style: TextStyle(fontWeight: FontWeight.w600, fontSize: 15, color: secili ? t.kagit : t.murekkep))),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

/// Kısa durum yazısı (örn. "0/5 tamam"). Kapsül değildir; [zemin] yalnız durum rengi taşıyan küçük etiketlerde kullanılır.
class Hap extends StatelessWidget {
  final String metin;
  final Color? zemin;
  final Color? yazi;
  const Hap(this.metin, {super.key, this.zemin, this.yazi});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Container(
      padding: zemin == null ? EdgeInsets.zero : const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: zemin == null ? null : BoxDecoration(color: zemin, borderRadius: BorderRadius.circular(AkeKose.sm)),
      child: Text(metin, style: TextStyle(color: yazi ?? t.murekkep2, fontWeight: FontWeight.w600, fontSize: 14)),
    );
  }
}

/// Bölmeli seçicide bir dilimin yüzeyi (web `.seg button`).
BoxDecoration dilimSusu(AkeTok t, bool secili) => BoxDecoration(
      color: secili ? (t.koyu ? t.yukselen : t.kart) : null,
      borderRadius: BorderRadius.circular(AkeKose.sm),
      border: Border.all(color: secili && !t.koyu ? t.cizgi : Colors.transparent),
    );

/// Dilim yazısı: seçili mürekkep ve kalın, öbürü ikincil.
TextStyle dilimYazisi(AkeTok t, bool secili, {bool kapali = false, double boyut = 15}) => TextStyle(fontSize: boyut, fontWeight: secili && !kapali ? FontWeight.w700 : FontWeight.w600, color: kapali ? t.murekkep3 : (secili ? t.murekkep : t.murekkep2));

/// Bölmeli seçicinin girintili zemini.
class DilimZemini extends StatelessWidget {
  final Widget child;
  const DilimZemini({super.key, required this.child});
  @override
  Widget build(BuildContext context) => Container(padding: const EdgeInsets.all(3), decoration: BoxDecoration(color: context.ake.girinti, borderRadius: BorderRadius.circular(AkeKose.md)), child: child);
}

/// Bölmeli seçici (web `.seg`): girintili zemin üstünde seçili dilim yükselir. Sığmazsa ikinci satıra geçer; her dilim en az 48 dp.
class Bolmeli<T> extends StatelessWidget {
  final List<(T, String)> secenekler;
  final T secili;
  final ValueChanged<T>? secince;
  final String Function(T)? anahtar;
  const Bolmeli({super.key, required this.secenekler, required this.secili, required this.secince, this.anahtar});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Container(
      padding: const EdgeInsets.all(3),
      decoration: BoxDecoration(color: t.girinti, borderRadius: BorderRadius.circular(AkeKose.md)),
      child: Wrap(spacing: 2, runSpacing: 2, children: [
        for (final (k, ad) in secenekler)
          Semantics(
            key: anahtar == null ? null : ValueKey(anahtar!(k)),
            button: true,
            selected: k == secili,
            label: ad,
            child: ExcludeSemantics(
              child: AkeDokun(
                basinca: secince == null ? null : () => secince!(k),
                child: Container(
                  constraints: const BoxConstraints(minHeight: 48, minWidth: 48),
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                  decoration: dilimSusu(t, k == secili),
                  child: Align(widthFactor: 1, heightFactor: 1, child: Text(ad, style: dilimYazisi(t, k == secili))),
                ),
              ),
            ),
          ),
      ]),
    );
  }
}

/// Sayılar: arayüz yazısı, eşit genişlikte rakamlar.
TextStyle rakamStili(Color renk, double boyut, {FontWeight agirlik = FontWeight.w700}) =>
    TextStyle(fontFamily: AkeYazi.rakam, fontFamilyFallback: AkeYazi.yedek, fontSize: boyut, fontWeight: agirlik, color: renk, height: 1.05, letterSpacing: boyut >= 24 ? -0.035 * boyut : 0, fontFeatures: const [FontFeature.liningFigures(), FontFeature.tabularFigures()]);

/// Material'in yazı stilleri harfleri açar (0,1–0,5); Source Sans 3 sitede olduğu gibi kendi aralığıyla dizilir.
TextTheme _harfAraliksiz(TextTheme y) {
  TextStyle? s(TextStyle? x) => x?.copyWith(letterSpacing: 0);
  return TextTheme(
    displayLarge: s(y.displayLarge), displayMedium: s(y.displayMedium), displaySmall: s(y.displaySmall),
    headlineLarge: s(y.headlineLarge), headlineMedium: s(y.headlineMedium), headlineSmall: s(y.headlineSmall),
    titleLarge: s(y.titleLarge), titleMedium: s(y.titleMedium), titleSmall: s(y.titleSmall),
    bodyLarge: s(y.bodyLarge), bodyMedium: s(y.bodyMedium), bodySmall: s(y.bodySmall),
    labelLarge: s(y.labelLarge), labelMedium: s(y.labelMedium), labelSmall: s(y.labelSmall),
  );
}
