import 'dart:async';

import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import 'acilis.dart';
import 'acilis_sahneleri.dart';
import 'ake_tasarim.dart';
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
    model.addListener(_gecisiIzle);
  }

  @override
  void dispose() {
    model.removeListener(_faziIzle);
    model.removeListener(_gecisiIzle);
    _kalkanSuresi?.cancel();
    super.dispose();
  }

  /// Oturum bitince (ya da çıkışta) açık soru/ders ekranları kapanır; kullanıcı doğrudan giriş ekranına düşer.
  void _faziIzle() {
    if (model.faz != Faz.ana) _gezgin.currentState?.popUntil((r) => r.isFirst);
  }

  /// Açılışı dokunarak geçen öğrencinin hızlı ikinci dokunuşu alttaki düğmeye (çoğu telefonda "Deneme" sekmesi) düşmesin: kısa süre dokunuş alınmaz.
  /// Kendiliğinden biten açılışta kalkan yoktur.
  static const _kalkan = Duration(milliseconds: 300);
  Timer? _kalkanSuresi;
  bool _dokunuldu = false; // yalnız açılış ekrandayken yazılır
  void _gecisiIzle() {
    if (model.acilisOynat || !_dokunuldu) return;
    _dokunuldu = false;
    _kalkanSuresi?.cancel();
    _kalkanSuresi = Timer(_kalkan, () => setState(() => _kalkanSuresi = null));
  }

  ThemeData _tema(bool koyu, bool kontrast) => akeTema(koyu: koyu, palet: model.palet, ozel: model.ozelRenk, kontrast: kontrast, hareket: model.hareket);

  /// Kendiliğinden oynayan açılış atlanınca sessizce uygulama açılır; öğrenci «Açılışı izle» dediyse nedeni yazılır.
  void _acilisAtlandi() {
    final izleniyordu = model.acilisIzleniyor;
    model.acilisAtlandi();
    final c = _gezgin.currentContext;
    if (izleniyordu && c != null) ScaffoldMessenger.of(c).showSnackBar(const SnackBar(content: Text('Animasyon hazırlanamadı. Biraz sonra yeniden dene.')));
  }

  Widget _acilis() => !model.acilisTurBelli
      ? Builder(builder: (c) => ColoredBox(color: c.ake.kagit)) // kayıtlı seçim okunana kadar (birkaç kare): yanlış animasyon başlayıp değişmesin
      : switch (model.acilisTur) {
          'ake' => AcilisKatmani(bitti: model.acilisBitti),
          _ => AcilisSahnesi(key: ValueKey('acilis-${model.acilisTur}'), tur: model.acilisTur, bitti: model.acilisBitti, atlandi: _acilisAtlandi,
              sinir: model.acilisIzleniyor ? const Duration(seconds: 5) : (model.acilisDeneme >= 3 ? const Duration(milliseconds: 250) : null)),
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
                if (model.acilisOynat) Positioned.fill(child: Listener(onPointerDown: (_) => _dokunuldu = true, child: _acilis())),
                if (!model.acilisOynat && _kalkanSuresi != null) const Positioned.fill(child: AbsorbPointer(key: ValueKey('gecis-kalkani'), child: SizedBox.expand())),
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
                  aciklama: 'İnternetini kontrol edip tekrar dene. İlerlemen güvende.',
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
