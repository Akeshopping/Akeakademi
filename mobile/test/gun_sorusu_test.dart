// Özellik 3a · Günün sorusu ve Ana sayfanın çözümden sonra kendini yenilemesi. SAHTE sunucu + widget testi (cihaz kanıtı değildir).
import 'dart:convert';

import 'package:ake_akademi/ui/gun_sorusu.dart';
import 'package:ake_akademi/veri/gunun_konulari.dart';
import 'package:ake_akademi/veri/katalog.dart';
import 'package:ake_akademi/veri/modeller.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ac, gorunurDokun;
import 'sahte_sunucu.dart';

Finder _f(String k) => find.byKey(ValueKey(k));
Map<String, dynamic> _son(SahteSunucu s) => jsonDecode(s.sonOturumGovdesi!) as Map<String, dynamic>;

Ozet _ozet(List<String> dersler) => Ozet(toplam: dersler.length, konular: {for (final d in dersler) d: const {'Konu': 3}});

void main() {
  setUpAll(fontlariYukle);

  group('günün dersi', () {
    test('alan dersleri: TYT + alanın AYT/YDT dersleri, yineleme yok; alan boşsa yalnız TYT', () {
      expect(alanDersleri(''), Katalog.sinavlar.first.dersler);
      expect(alanDersleri('SAY'), containsAll(['turkce', 'amat', 'afizik']));
      expect(alanDersleri('SAY'), isNot(contains('edebiyat')));
      expect(alanDersleri('DIL'), contains('ingilizce'));
      expect(alanDersleri('EA').toSet().length, alanDersleri('EA').length);
    });

    test('aynı gün ve hesapta sabit; stokta olmayan ders seçilmez; günler arasında değişir', () {
      final o = _ozet(['mat', 'fizik', 'turkce', 'edebiyat']);
      final gunler = [for (var i = 1; i <= 28; i++) gununDersi(alan: 'SAY', hesap: 'u1', gun: '2026-12-${i.toString().padLeft(2, '0')}', ozet: o)];
      expect(gununDersi(alan: 'SAY', hesap: 'u1', gun: '2026-12-01', ozet: o), gunler.first);
      expect(gunler.toSet(), {'mat', 'fizik', 'turkce'}, reason: 'alan dışı edebiyat hiç gelmez, ötekilerin hepsi gelir');
      expect(gununDersi(alan: 'SAY', hesap: 'u1', gun: '2026-12-01', ozet: _ozet(['edebiyat'])), isNull);
    });
  });

  group('kart', () {
    testWidgets('bir soru açar; çözülünce "çözdün" der, program yeni veriyle yenilenir, uygulama yeniden açılınca hatırlar', (t) async {
      final s = SahteSunucu();
      final m = await ac(t, s, yukseklik: 1800);
      expect(find.textContaining('Bir soru hakkı kullanır'), findsOneWidget);
      final veriOnce = s.istekler.where((r) => r.url.path == '/api/hesap/veri').length;
      s.sorular.removeLast(); // tek soru (sahte sunucu adedi uygulamaz)
      await gorunurDokun(t, _f('gun-sorusu-ac'));
      expect(_son(s)['adet'], 1);
      expect(['mat', 'turkce'], contains(_son(s)['ders']));
      await gorunurDokun(t, find.text('c'));
      await gorunurDokun(t, find.text('Cevapla'));
      await gorunurDokun(t, find.text('Bitir'));
      await gorunurDokun(t, find.text('Ana sayfaya dön'));
      expect(find.textContaining('Bugünkünü çözdün'), findsOneWidget);
      expect(s.istekler.where((r) => r.url.path == '/api/hesap/veri').length, greaterThan(veriOnce), reason: 'Ana sayfa kendini yeniledi');
      expect(await m.ayar.oku('gunsoru_u1'), isNotNull);
    });

    testWidgets('stok yoksa ve ağ yoksa ayrı, açık mesaj; soru oturumu açılmaz', (t) async {
      final s = SahteSunucu()..ozetOzel = {'toplam': 0, 'dersler': <String, dynamic>{}};
      await ac(t, s, yukseklik: 1800);
      await gorunurDokun(t, _f('gun-sorusu-ac'));
      expect(find.textContaining('açık soru yok'), findsOneWidget);
      s.agYok = true;
      await gorunurDokun(t, _f('gun-sorusu-ac'));
      expect(_f('gun-sorusu-hata'), findsOneWidget);
      expect(find.textContaining('açık soru yok'), findsNothing);
      expect(s.sonOturumGovdesi, isNull);
    });

    testWidgets('çift dokunuş tek oturum açar', (t) async {
      final s = SahteSunucu();
      await ac(t, s, yukseklik: 1800);
      await t.ensureVisible(_f('gun-sorusu-ac'));
      await t.tap(_f('gun-sorusu-ac'));
      await t.tap(_f('gun-sorusu-ac'));
      await t.pumpAndSettle();
      expect(s.kotaKullanilan, 1);
    });
  });
}
