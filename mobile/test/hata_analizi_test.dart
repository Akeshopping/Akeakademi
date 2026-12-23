// Özellik 3d · Haftalık hata analizi: site ile aynı hesap. SAHTE sunucu + widget testi (cihaz kanıtı değildir).
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/hata_analizi.dart';
import 'package:ake_akademi/veri/hesap_verisi.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ac, gorunurDokun;
import 'sahte_sunucu.dart';

DateTime _saat() => DateTime(2026, 12, 23, 10);
Finder _f(String k) => find.byKey(ValueKey(k));
String _g(int once) => HesapVerisi.gunAnahtari(DateTime(2026, 12, 23 - once));
int _ts(int once) => DateTime(2026, 12, 23 - once, 9).millisecondsSinceEpoch;

Map<String, dynamic> _y(String ders, String konu, int once, {bool ogrenildi = false}) => {
      'q': {'s': ders, 't': konu, 'q': 'x', 'o': ['1', '2', '3', '4', '5'], 'a': 0, 'x': ''},
      'n': 1, 'ts': _ts(once), 'ok': 0, 'learned': ogrenildi, 'last': 1, 'dk': _g(0),
    };

Map<String, dynamic> _alanlar({Map<String, (int, int)> gunluk = const {}, List<Map<String, dynamic>> yanlis = const []}) => {
      'stats': {'daily': {for (final e in gunluk.entries) e.key: {'q': e.value.$1, 'c': e.value.$2}}},
      'mistakes': {'mistakes': {for (var i = 0; i < yanlis.length; i++) 'q$i': yanlis[i]}},
    };

HaftalikHata? _h(Map<String, dynamic> a) => HaftalikHata.hesapla(HesapVerisi.alanlardan(a), _saat());

void main() {
  setUpAll(fontlariYukle);

  test('hafta sınırı, doğruluk ve geçen haftayla fark', () {
    final h = _h(_alanlar(gunluk: {_g(0): (10, 8), _g(6): (10, 6), _g(7): (20, 10), _g(14): (50, 50)}))!;
    expect([h.soru, h.dogruluk, h.fark], [20, 70, 20], reason: '14 gün öncesi hiçbir haftaya girmez');
    expect(h.ozet, '20 soru çözdün, doğruluğun %70, geçen haftadan 20 puan yüksek.');
  });

  test('az veriyle karşılaştırma yapılmaz; hiç anlamlı veri yoksa kart yok', () {
    expect(_h(_alanlar(gunluk: {_g(0): (12, 6), _g(8): (9, 9)}))!.fark, isNull);
    expect(_h(_alanlar(gunluk: {_g(0): (4, 4)})), isNull);
    expect(_h(const {}), isNull);
    expect(_h(_alanlar(gunluk: {_g(0): (20, 10), _g(9): (20, 10)}))!.ozet, contains('geçen haftayla aynı'));
    expect(_h(_alanlar(gunluk: {_g(0): (20, 8), _g(9): (20, 10)}))!.ozet, contains('10 puan düşük'));
  });

  test('en çok yanlış yapılan üç konu yalnız son 7 günden; bilinmeyen ders sayılmaz', () {
    final h = _h(_alanlar(yanlis: [
      _y('mat', 'Limit', 1), _y('mat', 'Limit', 2), _y('mat', 'Limit', 3), _y('fizik', 'Hareket', 1), _y('fizik', 'Hareket', 1), _y('kimya', 'Mol', 0), _y('turkce', 'Paragraf', 0),
      _y('biyoloji', 'Hücre', 9), _y('yok', 'X', 0), _y('mat', 'Türev', 20, ogrenildi: true),
    ]))!;
    expect(h.konular, [('mat', 'Limit', 3), ('fizik', 'Hareket', 2), ('kimya', 'Mol', 1)]);
    expect(h.acikYanlis, 9);
    expect(h.ozet, 'Bu hafta soru çözmedin.');
  });

  testWidgets('Gelişim\'de görünür ve yanlış defterini açar; veri azsa hiç çizilmez', (t) async {
    final a = _alanlar(gunluk: {_g(0): (30, 20)}, yanlis: [_y('mat', 'Limit', 1), _y('mat', 'Limit', 2)]);
    final s = SahteSunucu()..veriAlanlari = a;
    final m = await ac(t, s, yukseklik: 2400, saat: _saat);
    m.menuyeGit(MenuSayfasi.gelisim);
    await t.pumpAndSettle();
    expect(find.text('30 soru çözdün, doğruluğun %67.'), findsOneWidget);
    expect(find.text('2 yanlış'), findsOneWidget);
    await gorunurDokun(t, _f('hata-defter'));
    expect(m.menuSayfasi, MenuSayfasi.yanlis);
    expect(_f('defter-q0'), findsOneWidget);
    s.veriAlanlari = _alanlar(gunluk: {_g(0): (3, 2)});
    m.menuyeGit(MenuSayfasi.gelisim);
    await t.pumpAndSettle();
    expect(_f('hata-analizi'), findsNothing);
  });

  for (final (w, h) in const [(320.0, 640.0), (390.0, 844.0), (844.0, 390.0), (820.0, 1180.0), (1180.0, 820.0), (1440.0, 900.0)]) {
    testWidgets('${w.toInt()}x${h.toInt()} yazı x2: taşmaz', (t) async {
      t.platformDispatcher.textScaleFactorTestValue = 2;
      addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
      final s = SahteSunucu()..veriAlanlari = _alanlar(gunluk: {_g(0): (30, 20), _g(8): (30, 10)}, yanlis: [_y('edebiyat', 'Cumhuriyet Dönemi Türk Edebiyatı ve Şiir', 1)]);
      final m = await ac(t, s, genislik: w, yukseklik: h, saat: _saat);
      m.menuyeGit(MenuSayfasi.gelisim);
      await t.pumpAndSettle();
      await t.dragUntilVisible(_f('hata-defter'), find.byType(RefreshIndicator).last, const Offset(0, -200));
      await t.ensureVisible(_f('hata-defter'));
      expect(t.takeException(), isNull);
    });
  }
}
