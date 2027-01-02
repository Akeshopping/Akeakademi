import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import 'acilis.dart';
import 'acilis_sahneleri.dart';
import 'ake_tasarim.dart';
import 'esik_kapisi.dart';
import 'giris.dart';
import 'ortak.dart';
import 'kabuk.dart';
import 'tema.dart';

/// Oturum durumuna göre kök ekranı seçer: yükleniyor, ağ yok, giriş, oturum süresi doldu, ana ekran.
class AkeUygulamasi extends StatefulWidget {
  final UygulamaModeli model;
  const AkeUygulamasi({super.key, required this.model});
  @override
  State<AkeUygulamasi> createState() => _AkeUygulamasiState();
}

class _AkeUygulamasiState extends State<AkeUygulamasi> {
  final GlobalKey<NavigatorState> _gezgin = GlobalKey<NavigatorState>();
  UygulamaModeli get model => widget.model;

  @override
  void initState() {
    super.initState();
    model.addListener(_faziIzle);
  }

  @override
  void dispose() {
    model.removeListener(_faziIzle);
    super.dispose();
  }

  /// Oturum bitince (ya da çıkışta) açık soru/ders ekranları kapanır; kullanıcı doğrudan giriş ekranına düşer.
  void _faziIzle() {
    if (model.faz != Faz.ana) _gezgin.currentState?.popUntil((r) => r.isFirst);
  }

  ThemeData _tema(bool koyu, bool kontrast) => akeTema(koyu: koyu, palet: model.palet, ozel: model.ozelRenk, kontrast: kontrast, hareket: model.hareket);

  Widget _acilis() => !model.acilisTurBelli
      ? const ColoredBox(color: AkeTok.murekkepSabit) // kayıtlı seçim okunana kadar (birkaç kare): yanlış animasyon başlayıp değişmesin
      : switch (model.acilisTur) {
          'ake' => AcilisKatmani(bitti: model.acilisBitti),
          'esik' => EsikKapisi(key: const ValueKey('acilis-esik'), palet: model.ozelRenk == null ? model.palet : 'ozel', bitti: model.acilisBitti),
          _ => AcilisSahnesi(key: ValueKey('acilis-${model.acilisTur}'), tur: model.acilisTur, bitti: model.acilisBitti),
        };

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: model,
      builder: (context, _) => MaterialApp(
        navigatorKey: _gezgin,
        title: 'AKE Akademi',
        debugShowCheckedModeBanner: false,
        theme: _tema(false, model.kontrast == 'yuksek'),
        darkTheme: _tema(true, model.kontrast == 'yuksek'),
        // Cihazın karşıtlık ayarı açıkken: kullanıcı açıkça "Standart" seçmediyse yüksek kontrast.
        highContrastTheme: _tema(false, model.kontrast != 'standart'),
        highContrastDarkTheme: _tema(true, model.kontrast != 'standart'),
        themeMode: model.tema,
        // Her yeni çalıştırmada bir kez oynayan giriş animasyonu uygulamanın ÜSTÜNDE durur; altta uygulama aynı anda yüklenir.
        // Kontrast ve hareket seçimi tek yerde MediaQuery'ye işlenir; ekranlar cihaz ayarıyla aynı yoldan okur.
        builder: (context, child) {
          final mq = MediaQuery.of(context);
          return HareketAlani(
            hareket: model.hareket,
            sistemAz: mq.disableAnimations,
            child: MediaQuery(
              data: mq.copyWith(highContrast: model.kontrast == null ? mq.highContrast : model.kontrast == 'yuksek', disableAnimations: mq.disableAnimations || model.hareket == 'kapali', textScaler: yaziOlcegi(mq.textScaler, model.yazi)),
              child: CamAlani(cam: model.cam, child: _EnAzBoy(boy: mq.size.height, pay: mq.padding.vertical, child: Stack(children: [
                Positioned.fill(child: child ?? const SizedBox.shrink()),
                if (model.acilisOynat) Positioned.fill(child: _acilis()),
              ]))),
            ),
          );
        },
        home: Builder(builder: (context) {
          switch (model.faz) {
            case Faz.yukleniyor:
              return const Scaffold(body: Yukleniyor(metin: 'AKE Akademi açılıyor…'));
            case Faz.ag:
              return Scaffold(
                body: DurumKutusu(
                  simge: Icons.wifi_off,
                  baslik: 'Bağlantı yok',
                  aciklama: 'AKE sunucusuna ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene. Hesabın ve ilerlemen güvende.',
                  dugme: 'Tekrar dene',
                  basinca: model.baslat,
                ),
              );
            case Faz.giris:
              return AcilisEkrani(key: const ValueKey('giris'), model: model);
            case Faz.oturumBitti:
              return AcilisEkrani(key: const ValueKey('oturumBitti'), model: model, oturumBitti: true);
            case Faz.ana:
              return AnaEkran(key: ValueKey('ana-${model.kullanici?.id}'), model: model);
          }
        }),
      ),
    );
  }
}

/// Bölünmüş ekran açılıp kapanırken pencere bir an birkaç satırlık yüksekliğe iner; sabit üst ve alt çubuklar oraya sığmaz (gerçek Lenovo Tab P12: 6,2 piksel taşma).
/// Android'in en küçük bölmesi 220 dp'dir. Pencere bundan kısayken ekran 220 dp olarak çizilir ve alttan kırpılır.
/// Çubuklar çentik ve alt çizgi payını da taşır: iPhone'da (62 + 34 dp) alt sınır 284 dp olur. Bundan uzun pencerede hiçbir şey değişmez.
class _EnAzBoy extends StatelessWidget {
  final double boy, pay;
  final Widget child;
  const _EnAzBoy({required this.boy, required this.pay, required this.child});
  static const _enAz = 220.0, _enAzIcerik = 188.0;

  @override
  Widget build(BuildContext context) {
    final alt = _enAzIcerik + pay > _enAz ? _enAzIcerik + pay : _enAz, b = boy < alt ? alt : boy;
    return OverflowBox(alignment: Alignment.topCenter, minHeight: b, maxHeight: b, child: child);
  }
}
