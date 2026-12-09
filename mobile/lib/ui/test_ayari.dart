import 'package:flutter/material.dart';

import '../veri/hak_hesabi.dart';
import '../veri/modeller.dart';
import 'ortak.dart';
import 'tema.dart';

/// Bu derlemenin ayırt edici numarası (CI: `--dart-define=AKE_BUILD=<commit>-r<çalışma no>`); yerelde "yerel".
const String kYapiNo = String.fromEnvironment('AKE_BUILD', defaultValue: 'yerel');

/// Ücretsiz hesapta bugünkü soru hakkı bitti mi? Bilinmiyorsa (yükleniyor/hata) false: sunucu zaten reddeder.
bool testHakBitti(HesapDurumu? h) => h != null && h.ucretsizVar && !h.paketli && h.kalanSoru != null && h.kalanSoru! <= 0;

/// "Kaç soru çözeceksin?" paneli: 3 · 5 · 10 seçimi + AYRI satırlarda soru stoku ve bugün kalan hak + bu testin ayıracağı hak.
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
          child: Text(metin, key: ValueKey(anahtar), style: TextStyle(color: vurgu ? t.murekkep : t.murekkep2, fontSize: 13, height: 1.35, fontWeight: vurgu ? FontWeight.w700 : FontWeight.w400)),
        );
    if (stok != null) satirlar.add(satir('ayar-stok', 'Bu seçimde soru stoku: $stok soru'));
    if (sinirli && hak!.kalanSoru != null) {
      final kalan = hak!.kalanSoru!;
      satirlar.add(satir('ayar-hak', 'Bugün kalan hakkın: $kalan soru'));
      if (kalan <= 0) {
        satirlar.add(satir('ayar-hak-bitti', 'Bugünkü ücretsiz soru hakkın bitti, test başlatılamaz. Hak yarın (Türkiye saatiyle gece yarısı) yenilenir.', vurgu: true));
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
    return KartKutu(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Kaç soru çözeceksin?', key: ValueKey('ayar-baslik'), style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
        const SizedBox(height: 10),
        AdetSecici(secili: adet, stok: stok, degisti: degisti),
        ...satirlar,
      ]),
    );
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
      child: Row(children: [
        for (var i = 0; i < testUzunluklari.length; i++) ...[
          if (i > 0) const SizedBox(width: 8),
          Expanded(child: _secenek(t, testUzunluklari[i])),
        ],
      ]),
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
            decoration: BoxDecoration(
              color: isaretli && acik ? t.girinti : t.kart,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: isaretli && acik ? t.murekkep : t.cizgi, width: isaretli && acik ? 1.6 : 1),
            ),
            child: Text('$a soru', maxLines: 1, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5, color: !acik ? t.murekkep3 : (isaretli ? t.murekkep : t.murekkep2))),
          ),
        ),
      ),
    );
  }
}

