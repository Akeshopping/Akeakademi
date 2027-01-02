import 'package:flutter/material.dart';

import '../durum/ses.dart';
import '../durum/uygulama.dart';
import 'tema.dart';

const String sesYokMetni = 'Telefonunda çevrimdışı ses bulunamadı. Telefonun metin okuma ayarlarından Türkçe sesi indirince çalışır.';

/// Soru değişince ya da ekran kapanınca okuma durur. Mikro görev: ekran kapanırken dinleyiciler o anki çizimin içinde uyarılmaz.
void sesiSustur(UygulamaModeli m) {
  final s = m.ses;
  if (s != null) Future<void>.microtask(s.dur);
}

/// Hoparlör düğmesi: dokununca okur, okurken dokununca susar. Ses motoru bağlı değilse hiç çizilmez.
class SesDugmesi extends StatelessWidget {
  final UygulamaModeli model;
  final String anahtar;
  final String Function() metin;
  final String dil;
  const SesDugmesi({super.key, required this.model, required this.anahtar, required this.metin, this.dil = 'tr'});

  @override
  Widget build(BuildContext context) {
    final ses = model.ses;
    if (ses == null) return const SizedBox.shrink();
    final t = context.ake;
    return ListenableBuilder(
      listenable: ses,
      builder: (context, _) {
        final okuyor = ses.okunan == anahtar;
        return Semantics(
          button: true,
          label: okuyor ? 'Okumayı durdur' : 'Sesli oku',
          child: ExcludeSemantics(
            child: AkeDokun(
              basinca: () async {
                final m = ScaffoldMessenger.maybeOf(context);
                final r = await ses.oku(anahtar, metin(), dil: dil);
                if (r == SesSonucu.okundu) return;
                m?.hideCurrentSnackBar();
                m?.showSnackBar(SnackBar(content: Text(r == SesSonucu.sesYok ? sesYokMetni : 'Sesli okuma başlatılamadı.')));
              },
              child: Container(
                key: ValueKey('ses-$anahtar'),
                width: 48,
                height: 48,
                alignment: Alignment.center,
                decoration: BoxDecoration(color: okuyor ? t.mercanYumusak : null, borderRadius: BorderRadius.circular(10), border: Border.all(color: okuyor ? t.mercan : t.cizgiGuclu)),
                child: Icon(okuyor ? Icons.stop_rounded : Icons.volume_up_rounded, size: 22, color: okuyor ? t.mercan : t.murekkep2),
              ),
            ),
          ),
        );
      },
    );
  }
}

/// Ayarlar: sesi dene; çevrimdışı Türkçe ses yoksa düğme yerine açıklama görünür.
class SesAyari extends StatefulWidget {
  final SesOkuyucu ses;
  const SesAyari({super.key, required this.ses});
  @override
  State<SesAyari> createState() => _SesAyariState();
}

class _SesAyariState extends State<SesAyari> {
  bool? _var;

  @override
  void initState() {
    super.initState();
    widget.ses.ses('tr').then((s) => _yaz(s != null), onError: (Object _) => _yaz(false));
  }

  void _yaz(bool v) {
    if (mounted) setState(() => _var = v);
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return KartKutu(
      key: const ValueKey('ayar-ses'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Sesli okuma', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
        const SizedBox(height: 6),
        Text(_var == false ? sesYokMetni : 'Sorudaki hoparlör düğmesi soruyu ve şıkları, AI öğretmendeki düğme cevabı okur. Telefonunun kendi sesi kullanılır; metin internete gönderilmez.', key: ValueKey(_var == false ? 'ses-yok' : 'ses-aciklama'), style: TextStyle(color: t.murekkep2, height: 1.4)),
        if (_var == true) ...[
          const SizedBox(height: 12),
          ListenableBuilder(
            listenable: widget.ses,
            builder: (context, _) => AkeDugme(widget.ses.okunan == 'dene' ? 'Durdur' : 'Dene', key: const ValueKey('ses-dene'), kompakt: true, genis: false, tur: DugmeTuru.cizgili, simge: Icons.volume_up_rounded, basinca: () => widget.ses.oku('dene', 'Merhaba, soruları sana böyle okuyacağım.')),
          ),
        ],
      ]),
    );
  }
}
