// Özellik 2 · Tanışma adımları ve öğrenci profili. SAHTE sunucu + widget testi: emülatör, simülatör ya da gerçek cihaz kanıtı DEĞİLDİR.
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/ana_sayfa.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ac, gorunurDokun;
import 'sahte_sunucu.dart';

Finder _f(String k) => find.byKey(ValueKey(k));

SahteSunucu _sunucu([Map<String, dynamic>? profil]) {
  final s = SahteSunucu();
  AnaSayfa.tanismaAcik = true;
  if (profil != null) {
    s.belgeler['profile'] = {'profile': profil};
    s.surumler['profile'] = 3;
  }
  return s;
}

Map _profil(SahteSunucu s) => s.belgeler['profile']!['profile'] as Map;

void main() {
  setUpAll(fontlariYukle);
  tearDown(() => AnaSayfa.tanismaAcik = true);

  group('tanışma', () {
    testWidgets('yeni hesapta üç adım: seçimler tek yazmayla kaydedilir, kart kapanır, program görünür', (t) async {
      final s = _sunucu();
      final m = await ac(t, s, yukseklik: 1600);
      expect(find.text('Seni tanıyalım'), findsOneWidget);
      expect(find.text('Adım 1/3'), findsOneWidget);
      expect(_f('bugunun-programi'), findsOneWidget, reason: 'tanışma çalışmayı engellemez');
      await t.enterText(_f('tanisma-ad'), '  Elif  ');
      await gorunurDokun(t, _f('tanisma-alan-EA'));
      await gorunurDokun(t, _f('tanisma-devam'));
      expect(find.text('Hedefin ne?'), findsOneWidget);
      expect(s.veriYazmalari, isEmpty, reason: 'son adıma kadar hesaba yazılmaz');
      await gorunurDokun(t, _f('tanisma-puan-450'));
      await gorunurDokun(t, _f('tanisma-devam'));
      await gorunurDokun(t, _f('tanisma-gunluk-60'));
      await gorunurDokun(t, _f('tanisma-devam'));
      expect(s.veriYazmalari.length, 1);
      expect(_profil(s), {'name': 'Elif', 'alan': 'EA', 'hedefPuan': 450, 'gunluk': 60, 'ok': true});
      expect(_f('tanisma'), findsNothing);
      expect(find.text('20 soru kaldı'), findsWidgets, reason: 'hedef 60 kaydedildi; ücretsiz hesapta gösterilen hedef site gibi günde 20 soruyu geçmez');
      m.menuyeGit(null);
      await t.pumpAndSettle();
      expect(find.text('Elif'), findsOneWidget);
      expect(find.text('Eşit Ağırlık, günde 60 soru, hedef 450 puan'), findsOneWidget);
    });

    testWidgets('Geri seçimleri korur; "Bilmiyorum" 0 yazar; ad boşsa ad alanı gönderilmez', (t) async {
      final s = _sunucu();
      await ac(t, s, yukseklik: 1600);
      await gorunurDokun(t, _f('tanisma-alan-SOZ'));
      await gorunurDokun(t, _f('tanisma-devam'));
      await gorunurDokun(t, _f('tanisma-puan-480'));
      await gorunurDokun(t, _f('tanisma-geri'));
      expect(find.text('Adım 1/3'), findsOneWidget);
      await gorunurDokun(t, _f('tanisma-devam'));
      await gorunurDokun(t, _f('tanisma-puan-0'));
      await gorunurDokun(t, _f('tanisma-devam'));
      await gorunurDokun(t, _f('tanisma-devam'));
      expect(_profil(s), {'alan': 'SOZ', 'hedefPuan': 0, 'gunluk': 40, 'ok': true});
    });

    testWidgets('profili tamam olana gösterilmez: sitede tamamlayan ya da adını ve alanını yazmış öğrenci', (t) async {
      for (final p in [{'ok': true}, {'name': 'Ali', 'alan': 'SAY', 'gunluk': 40, 'ok': false}]) {
        final s = _sunucu(p);
        await ac(t, s, yukseklik: 1600);
        expect(_f('tanisma'), findsNothing, reason: '$p');
        expect(s.veriYazmalari, isEmpty);
        await t.pumpWidget(const SizedBox());
      }
    });

    testWidgets('hesap verisi okunamazsa tanışma gösterilmez (yanlışlıkla yeni hesap sayılmaz)', (t) async {
      final s = _sunucu({'ok': true})..veriHata = true;
      await ac(t, s, yukseklik: 1600);
      expect(_f('tanisma'), findsNothing);
    });

    testWidgets('kayıtlı değerler dolu gelir, bilinmeyen alanlar ve sınav tarihi korunur, çakışmada yeniden denenir', (t) async {
      final s = _sunucu({'name': '', 'alan': 'DIL', 'gunluk': 35, 'hedefPuan': 425, 'examDate': '2028-06-17', 'ozel': 'x', 'ok': false})..veriCakismasi = 2;
      await ac(t, s, yukseklik: 1600);
      await gorunurDokun(t, _f('tanisma-devam'));
      expect(_f('tanisma-puan-425'), findsOneWidget);
      await gorunurDokun(t, _f('tanisma-devam'));
      expect(_f('tanisma-gunluk-35'), findsOneWidget);
      await gorunurDokun(t, _f('tanisma-devam'));
      expect(_profil(s), {'name': '', 'alan': 'DIL', 'gunluk': 35, 'hedefPuan': 425, 'examDate': '2028-06-17', 'ozel': 'x', 'ok': true});
      expect(s.veriYazmalari.length, 3);
    });

    testWidgets('kayıt hatasında seçimler durur, hata söylenir, çift dokunuş tek kayıt yapar', (t) async {
      final s = _sunucu();
      await ac(t, s, yukseklik: 1600);
      await t.enterText(_f('tanisma-ad'), 'Can');
      await gorunurDokun(t, _f('tanisma-devam'));
      await gorunurDokun(t, _f('tanisma-devam'));
      await gorunurDokun(t, _f('tanisma-gunluk-20'));
      s.agYok = true;
      await gorunurDokun(t, _f('tanisma-devam'));
      expect(_f('tanisma-hata'), findsOneWidget);
      expect(find.text('Adım 3/3'), findsOneWidget);
      s.agYok = false;
      await t.ensureVisible(_f('tanisma-devam'));
      await t.tap(_f('tanisma-devam'));
      await t.tap(_f('tanisma-devam'));
      await t.pumpAndSettle();
      expect(s.veriYazmalari.length, 1);
      expect(_profil(s)['name'], 'Can');
      expect(_profil(s)['gunluk'], 20);
    });

    testWidgets('sayfa yenilenince yarım kalan adım ve yazılan ad kaybolmaz', (t) async {
      final s = _sunucu();
      await ac(t, s);
      await t.enterText(_f('tanisma-ad'), 'Deniz');
      await gorunurDokun(t, _f('tanisma-devam'));
      await t.fling(find.byType(Scrollable).first, const Offset(0, 500), 1200);
      await t.pumpAndSettle();
      expect(find.text('Adım 2/3'), findsOneWidget);
      await gorunurDokun(t, _f('tanisma-geri'));
      expect(find.text('Deniz'), findsOneWidget);
    });
  });

  group('öğrenci profili (Ayarlar)', () {
    Future<UygulamaModeli> ayarlar(WidgetTester t, SahteSunucu s) async {
      final m = await ac(t, s, yukseklik: 2600);
      m.menuyeGit(null);
      await t.pumpAndSettle();
      await gorunurDokun(t, _f('menu-profil'));
      expect(m.menuSayfasi, MenuSayfasi.ayarlar);
      return m;
    }

    testWidgets('yalnız değişen alan yazılır: bu arada sitede değişen hedef ezilmez', (t) async {
      final s = _sunucu({'name': 'Ali', 'alan': 'SAY', 'gunluk': 40, 'examDate': '2027-06-19', 'ok': true});
      await ayarlar(t, s);
      _profil(s)['gunluk'] = 100; // sitede değişti
      s.surumler['profile'] = 9;
      await t.enterText(_f('profil-puan'), '470');
      await gorunurDokun(t, _f('profil-kaydet'));
      expect([_profil(s)['gunluk'], _profil(s)['hedefPuan'], _profil(s)['name']], [100, 470, 'Ali']);
    });

    testWidgets('aralık dışı hedef puan yazılmaz; değişiklik yoksa istek gitmez', (t) async {
      final s = _sunucu({'name': 'Ali', 'alan': 'SAY', 'gunluk': 40, 'examDate': '2027-06-19', 'ok': true});
      await ayarlar(t, s);
      await gorunurDokun(t, _f('profil-kaydet'));
      expect(find.textContaining('Değişiklik yok'), findsOneWidget);
      await t.enterText(_f('profil-puan'), '90');
      await gorunurDokun(t, _f('profil-kaydet'));
      expect(find.textContaining('150 ile 500'), findsOneWidget);
      expect(s.veriYazmalari, isEmpty);
    });

    testWidgets('hesap değişince önceki öğrencinin adı ve hedefi kalmaz', (t) async {
      final s = _sunucu({'name': 'Ali', 'alan': 'SAY', 'gunluk': 40, 'hedefPuan': 450, 'ok': true});
      final m = await ac(t, s);
      expect(m.gorunenAd, 'Ali');
      await m.cikis();
      await t.pumpAndSettle();
      expect(m.gorunenAd, '');
      expect(m.sonVeri, isNull);
    });
  });

  group('taşma', () {
    for (final (w, h) in const [(320.0, 640.0), (390.0, 844.0), (844.0, 390.0), (820.0, 1180.0), (1180.0, 820.0), (1440.0, 900.0)]) {
      for (final olcek in const [1.0, 2.0]) {
        testWidgets('${w.toInt()}x${h.toInt()} yazı x$olcek: üç adım da taşmaz', (t) async {
          t.platformDispatcher.textScaleFactorTestValue = olcek;
          addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
          final s = _sunucu();
          await ac(t, s, genislik: w, yukseklik: h);
          for (var i = 1; i <= 3; i++) {
            await t.scrollUntilVisible(_f('tanisma-devam'), 150, scrollable: find.descendant(of: find.byType(AnaSayfa), matching: find.byType(Scrollable)).first);
            expect(find.text('Adım $i/3'), findsOneWidget);
            expect(t.getSize(_f('tanisma-devam')).height, greaterThanOrEqualTo(48));
            expect(t.takeException(), isNull);
            if (i < 3) await gorunurDokun(t, _f('tanisma-devam'));
          }
        });
      }
    }
  });
}
