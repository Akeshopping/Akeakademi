import 'package:flutter/material.dart';

import '../veri/hak_hesabi.dart';
import '../veri/modeller.dart';
import 'tema.dart';

/// Bu derlemenin ayırt edici numarası (CI: `--dart-define=AKE_BUILD=<commit>-r<çalışma no>`); yerelde "yerel".
const String kYapiNo = String.fromEnvironment('AKE_BUILD', defaultValue: 'yerel');

/// Ücretsiz hesapta bugünkü soru hakkı bitti mi? Bilinmiyorsa (yükleniyor/hata) false: sunucu zaten reddeder.
bool testHakBitti(HesapDurumu? h) => h != null && h.ucretsizVar && !h.paketli && h.kalanSoru != null && h.kalanSoru! <= 0;

/// Test uzunluğu paneli: 3 · 5 · 10 seçimi + AYRI satırlarda soru stoku ve bugün kalan hak + bu testin ayıracağı hak.
/// Konuya girmeden ÖNCE görünür (Soru çöz sekmesinin üstü ve konu listesi). Ayrılacak sayı, sunucunun fiilî kuralıyla aynıdır (hak_hesabi.dart).
class TestAyari extends StatelessWidget {
  final int adet;
  final int? stok;
  final HesapDurumu? hak;
  final ValueChanged<int> degisti;
  const TestAyari({super.key, required this.adet, required this.stok, required this.hak, required this.degisti});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final sinirli = hak != null && hak!.ucretsizVar && !hak!.paketli;
    final satirlar = <Widget>[];
    Widget satir(String anahtar, String metin, {bool vurgu = false}) => Padding(
          padding: const EdgeInsets.only(top: 6),
          child: Text(metin, key: ValueKey(anahtar), style: TextStyle(color: vurgu ? t.murekkep : t.murekkep2, fontSize: 14, height: 1.35, fontWeight: vurgu ? FontWeight.w600 : FontWeight.w400)),
        );
    if (stok != null) satirlar.add(satir('ayar-stok', 'Bu seçimde soru stoku: $stok soru'));
    if (sinirli && hak!.kalanSoru != null) {
      final kalan = hak!.kalanSoru!;
      satirlar.add(satir('ayar-hak', 'Bugün kalan hakkın: $kalan soru'));
      if (kalan <= 0) {
        satirlar.add(satir('ayar-hak-bitti', 'Bugünkü ücretsiz hakkın bitti. Gece yarısı yenilenir.', vurgu: true));
      } else {
        final h = hakHesabi(istenen: adet, kalan: kalan, stok: stok);
        if (h.ayrilacak == 0) {
          satirlar.add(satir('ayar-ayrilacak', 'Bu seçimde soru yok; hak ayrılmaz.', vurgu: true));
        } else {
          final neden = switch (h.neden) {
            HakKisaltma.yok => '',
            HakKisaltma.stok => ' (seçtiğin $adet soru, stok yetmiyor)',
            HakKisaltma.hak => ' (seçtiğin $adet soru, kalan hakkın yetmiyor)',
          };
          satirlar.add(satir('ayar-ayrilacak', 'Bu test ${h.ayrilacak} soru hakkı ayırır$neden; sonra ${h.sonrakiKalan} hakkın kalır.', vurgu: true));
        }
      }
    } else if (hak != null && hak!.paketli) {
      satirlar.add(satir('ayar-hak', 'Paketinde günlük soru sınırı yok.'));
    }
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Kaç soru?', key: ValueKey('ayar-baslik'), style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
        const SizedBox(height: 8),
        AdetSecici(secili: adet, stok: stok, degisti: degisti),
        ...satirlar,
      ]);
  }
}

/// Test uzunluğu: 3 · 5 · 10 soru. [stok] biliniyorsa onu aşan seçenekler kapalıdır (stoktan fazla seçtirmez).
class AdetSecici extends StatelessWidget {
  final int secili;
  final int? stok;
  final ValueChanged<int> degisti;
  const AdetSecici({required this.secili, required this.stok, required this.degisti});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Semantics(
      container: true,
      label: 'Test uzunluğu seçimi',
      child: DilimZemini(child: Row(children: [for (final a in testUzunluklari) Expanded(child: _secenek(t, a))])),
    );
  }

  Widget _secenek(AkeTok t, int a) {
    final acik = stok == null || a <= stok!;
    final isaretli = secili == a;
    return Semantics(
      button: true,
      selected: isaretli,
      enabled: acik,
      label: '$a soruluk test${acik ? '' : ', bu seçimde yeterli soru yok'}',
      child: ExcludeSemantics(
        child: AkeDokun(
          basinca: acik ? () => degisti(a) : null,
          child: Container(
            key: ValueKey('adet-$a'),
            height: 48,
            alignment: Alignment.center,
            decoration: dilimSusu(t, isaretli && acik),
            child: FittedBox(fit: BoxFit.scaleDown, child: Text('$a soru', maxLines: 1, style: dilimYazisi(t, isaretli, kapali: !acik))),
          ),
        ),
      ),
    );
  }
}

