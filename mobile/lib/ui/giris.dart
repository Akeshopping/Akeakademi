import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../durum/uygulama.dart';
import '../odeme/magaza_koprusu.dart' show gizlilikAc;
import 'esik.dart';
import 'marka.dart';
import 'ortak.dart';
import 'ake_tasarim.dart';
import 'tema.dart';

/// Açılış + ücretsiz giriş. Giriş e-postaya gelen 8 haneli kodla yapılır (mevcut AKE hesabı; şifre yok).
class AcilisEkrani extends StatefulWidget {
  final UygulamaModeli model;
  final bool oturumBitti;
  const AcilisEkrani({super.key, required this.model, this.oturumBitti = false});
  @override
  State<AcilisEkrani> createState() => _AcilisEkraniState();
}

class _AcilisEkraniState extends State<AcilisEkrani> {
  final _eposta = TextEditingController();
  final _kod = TextEditingController();
  bool _giris = false; // false: karşılama, true: form
  bool _kodGitti = false;
  bool _mesgul = false;
  String? _hata;

  @override
  void initState() {
    super.initState();
    _giris = widget.oturumBitti;
  }

  @override
  void dispose() {
    _eposta.dispose();
    _kod.dispose();
    super.dispose();
  }

  Future<void> _kodIste() async {
    final e = _eposta.text.trim();
    if (!RegExp(r'^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$').hasMatch(e)) {
      setState(() => _hata = 'E-posta adresi geçerli görünmüyor.');
      return;
    }
    setState(() {
      _mesgul = true;
      _hata = null;
    });
    try {
      await widget.model.kodIste(e);
      if (mounted) setState(() => _kodGitti = true);
    } catch (err) {
      if (mounted) setState(() => _hata = kodGonderHataMetni(err));
    } finally {
      if (mounted) setState(() => _mesgul = false);
    }
  }

  Future<void> _dogrula() async {
    final kod = _kod.text.replaceAll(RegExp(r'\D'), '');
    if (kod.length != 8) {
      setState(() => _hata = 'Kod 8 haneli.');
      return;
    }
    setState(() {
      _mesgul = true;
      _hata = null;
    });
    try {
      await widget.model.kodDogrula(_eposta.text, kod);
    } catch (err) {
      if (mounted) setState(() => _hata = kodDogrulaHataMetni(err));
    } finally {
      if (mounted) setState(() => _mesgul = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: sistemCubugu(t, alt: t.kagit).copyWith(statusBarColor: Colors.transparent),
      child: Scaffold(
        backgroundColor: t.kagit,
        resizeToAvoidBottomInset: true,
        body: SingleChildScrollView(
          keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            _Kahraman(key: const ValueKey('giris-kahraman'), kucuk: _giris, sikisik: MediaQuery.textScalerOf(context).scale(10) >= 15),
            Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 440),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 22, 20, 28),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: _form(t)),
                ),
              ),
            ),
          ]),
        ),
      ),
    );
  }

  List<Widget> _form(AkeTok t) {
    return [
      if (widget.oturumBitti)
        Padding(
          padding: const EdgeInsets.only(bottom: 16),
          child: KartKutu(
            renk: t.uyariZemin,
            child: Text('Oturumunun süresi doldu. İlerlemen hesabında duruyor.', style: TextStyle(color: t.uyari, height: 1.4)),
          ),
        ),
      if (!_giris) ...[
        AkeDugme('Ücretsiz başla', key: const ValueKey('giris-baslat'), basinca: () => setState(() => _giris = true)),
        const SizedBox(height: 14),
        Text('Hesabın yoksa e-postanla açılır.', textAlign: TextAlign.center, style: TextStyle(color: t.murekkep2, fontSize: 14, height: 1.45)),
        const AkeDugme('Gizlilik politikası', key: ValueKey('giris-gizlilik'), tur: DugmeTuru.metin, basinca: gizlilikAc),
      ] else if (!_kodGitti) ...[
        Semantics(header: true, child: const BolumBasligi('E-postanla giriş yap')),
        const SizedBox(height: 4),
        Text('8 haneli bir kod göndeririz. Şifre yok.', style: TextStyle(color: t.murekkep2, height: 1.4)),
        const SizedBox(height: 16),
        TextField(
          key: const ValueKey('giris-eposta'),
          controller: _eposta,
          autofocus: true,
          keyboardType: TextInputType.emailAddress,
          autofillHints: const [AutofillHints.email],
          textInputAction: TextInputAction.done,
          decoration: const InputDecoration(labelText: 'E-posta adresin'),
          onSubmitted: (_) => _kodIste(),
        ),
        if (_hata != null) _HataSatiri(_hata!),
        const SizedBox(height: 16),
        AkeDugme(_mesgul ? 'Gönderiliyor…' : 'Giriş kodu gönder', key: const ValueKey('giris-kod-gonder'), basinca: _mesgul ? null : _kodIste),
        if (!widget.oturumBitti) ...[
          const SizedBox(height: 6),
          AkeDugme('Geri', key: const ValueKey('giris-geri'), tur: DugmeTuru.metin, basinca: _mesgul ? null : () => setState(() {
                _giris = false;
                _hata = null;
              })),
        ],
      ] else ...[
        Semantics(header: true, child: const BolumBasligi('Kodunu gir')),
        const SizedBox(height: 4),
        Text('Kodu ${_eposta.text.trim()} adresine gönderdik. 10 dakika geçerli.', style: TextStyle(color: t.murekkep2, height: 1.4)),
        const SizedBox(height: 16),
        TextField(
          key: const ValueKey('giris-kod'),
          controller: _kod,
          autofocus: true,
          keyboardType: TextInputType.number,
          maxLength: 8,
          autofillHints: const [AutofillHints.oneTimeCode],
          style: rakamStili(t.murekkep, 22, agirlik: FontWeight.w600).copyWith(letterSpacing: 4),
          decoration: const InputDecoration(labelText: '8 haneli kod', counterText: ''),
          onSubmitted: (_) => _dogrula(),
        ),
        if (_hata != null) _HataSatiri(_hata!),
        const SizedBox(height: 16),
        AkeDugme(_mesgul ? 'Doğrulanıyor…' : 'Giriş yap', key: const ValueKey('giris-dogrula'), basinca: _mesgul ? null : _dogrula),
        const SizedBox(height: 6),
        AkeDugme('E-postayı değiştir', key: const ValueKey('giris-baska-eposta'), tur: DugmeTuru.metin, basinca: _mesgul
            ? null
            : () => setState(() {
                  _kodGitti = false;
                  _kod.clear();
                  _hata = null;
                })),
      ],
    ];
  }
}

/// Karşılama: Avlu kapısı, solda düz duvarın üstünde işaret ve kısa tanım. Forma geçince alçalır.
/// Büyük yazıda (≥1,5×) ve yüksek kontrastta sahne çizilmez; metinler küçültülmez, eylem ilk ekranda kalır.
class _Kahraman extends StatelessWidget {
  final bool kucuk;
  final bool sikisik;
  const _Kahraman({super.key, required this.kucuk, this.sikisik = false});
  @override
  Widget build(BuildContext context) {
    final t = context.ake, ust = MediaQuery.paddingOf(context).top, boy = MediaQuery.sizeOf(context);
    final sahne = !sikisik && !MediaQuery.highContrastOf(context);
    final alcak = kucuk || boy.height < 560;
    final metin = Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
      Semantics(header: true, child: AkeYaziMarka(boyut: alcak || sikisik ? 30 : 44, akademiGoster: false)),
      SizedBox(height: alcak || sikisik ? 8 : 16),
      Text('YKS 2027', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w600, fontSize: 17)),
      if (!alcak && !sikisik) ...[
        const SizedBox(height: 4),
        Text('Soru bankası, denemeler ve kişisel çalışma planı.', style: TextStyle(color: Color.lerp(t.murekkep2, t.murekkep, 0.6), fontSize: 16, height: 1.35)),
      ],
    ]);
    if (!sahne) return Padding(padding: EdgeInsets.fromLTRB(20, ust + 18, 20, 4), child: metin);
    return AnimatedContainer(
      duration: gecisSuresi(context, const Duration(milliseconds: 260)),
      curve: Curves.easeOutCubic,
      height: ust + (alcak ? 156 : 300),
      child: Stack(fit: StackFit.expand, children: [
        KapiKatmanlari.duragan(context, 40),
        Padding(
          padding: EdgeInsets.fromLTRB(20, ust, 20, 12),
          child: Align(alignment: Alignment.centerLeft, child: ConstrainedBox(constraints: BoxConstraints(maxWidth: boy.width * 0.5), child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: ConstrainedBox(constraints: BoxConstraints(maxWidth: (boy.width * 0.44).clamp(150.0, 320.0)), child: metin)))),
        ),
      ]),
    );
  }
}

class _HataSatiri extends StatelessWidget {
  final String metin;
  const _HataSatiri(this.metin);
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(top: 10),
        child: Semantics(liveRegion: true, child: Text(metin, style: TextStyle(color: context.ake.yanlis, fontWeight: FontWeight.w600))),
      );
}
