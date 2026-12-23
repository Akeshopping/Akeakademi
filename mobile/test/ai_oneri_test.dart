// Özellik 3c · AI öğretmen: öğrenciye özel öneriler, öğrenci bilgisi (kimlik bilgisi olmadan), sohbeti temizleme. SAHTE yanıt; gerçek AI çağrısı yapılmaz.
import 'package:ake_akademi/ui/ai.dart';
import 'package:ake_akademi/veri/hesap_verisi.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'gorsel/font_yukle.dart';
import 'ozellik_test.dart' show ac, gorunurDokun, sekme;
import 'sahte_sunucu.dart';

DateTime _saat() => DateTime(2026, 12, 23, 10);
Finder _f(String k) => find.byKey(ValueKey(k));

Map<String, dynamic> _alanlar() => {
      'profile': {'profile': {'name': 'Gizli Ad', 'alan': 'SAY', 'gunluk': 60, 'ok': true}},
      'stats': {'topic': {'mat|Üslü Sayılar': [2, 8, 0], 'fizik|Hareket': [5, 5, 0], 'kimya|Mol': [9, 1, 0]}},
      'mistakes': {'mistakes': {'q1': {'q': {'id': 'q1', 's': 'biyoloji', 't': 'Hücre', 'q': 'x', 'o': ['1', '2', '3', '4', '5'], 'a': 0, 'x': ''}, 'n': 1, 'ts': 1, 'ok': 0, 'learned': false, 'last': 1, 'dk': '2026-12-20'}}},
    };

SahteSunucu _sunucu([Map<String, dynamic>? a]) => SahteSunucu()
  ..paketli = true
  ..veriAlanlari = a ?? _alanlar();

Future<void> _yaz(WidgetTester t, String m) async {
  await t.enterText(_f('ai-girdi'), m);
  await t.tap(_f('ai-gonder'));
  await t.pumpAndSettle();
}

void main() {
  setUpAll(fontlariYukle);

  test('öğrenci bilgisi: alan, kalan gün, hedef ve en zayıf konular; ad ve e-posta YOK', () {
    final b = aiOgrenciBilgisi(HesapVerisi.alanlardan(_alanlar()), _saat());
    expect(b, contains('alanı Sayısal'));
    expect(b, contains('günlük soru hedefi 60'));
    expect(b, contains('Matematik – Üslü Sayılar (%20); Fizik – Hareket (%50)'));
    expect(b, isNot(contains('Mol')), reason: '%90 zayıf konu değildir');
    expect(b, isNot(contains('Gizli Ad')));
    expect(aiOgrenciBilgisi(HesapVerisi.alanlardan(const {}), _saat()), contains('Henüz yeterli çözüm verisi yok'));
  });

  test('öneriler öğrencinin verisinden başlar; veri yoksa genel öneriler; en çok altı', () {
    final l = aiOnerileri(HesapVerisi.alanlardan(_alanlar()), _saat());
    expect(l.take(3).toList(), ['Üslü Sayılar konusunu bir örnekle anlat', 'Üslü Sayılar ve Hareket için 3 günlük tekrar planı yap', 'Hücre sorularında en sık yapılan hatalar neler?']);
    expect(l.length, 6);
    expect(aiOnerileri(null, _saat()).first, 'Bugün ne çalışmalıyım?');
    expect(aiOnerileri(HesapVerisi.alanlardan(const {}), _saat()), aiOnerileri(null, _saat()));
  });

  testWidgets('ilk mesajla öğrenci bilgisi gider, adı gitmez; öneri yalnız yazı alanını doldurur', (t) async {
    final s = _sunucu();
    await ac(t, s, yukseklik: 1400, saat: _saat);
    await sekme(t, 3);
    expect(find.textContaining('zayıf konularını bilir'), findsOneWidget);
    await gorunurDokun(t, find.text('Üslü Sayılar konusunu bir örnekle anlat'));
    expect(s.aiIstekleri, isEmpty, reason: 'öneri kendiliğinden gönderilmez, hak harcanmaz');
    await t.tap(_f('ai-gonder'));
    await t.pumpAndSettle();
    final ilk = s.aiIstekleri.single.single['content'] as String;
    expect(ilk, startsWith(aiRolMetni));
    expect(ilk, contains('Üslü Sayılar (%20)'));
    expect(ilk, endsWith('Üslü Sayılar konusunu bir örnekle anlat'));
    for (final gizli in ['Gizli Ad', 'ogrenci@ornek.com', 'u1']) {
      expect(ilk, isNot(contains(gizli)), reason: gizli);
    }
  });

  testWidgets('uzun sohbette (20 mesajı aşınca) rol ve öğrenci bilgisi kaybolmaz; ilk mesaj öğrenciye aittir', (t) async {
    final s = _sunucu();
    await ac(t, s, yukseklik: 1400, saat: _saat);
    await sekme(t, 3);
    for (var i = 0; i < 12; i++) {
      await _yaz(t, 'Soru $i');
    }
    final son = s.aiIstekleri.last;
    expect(son.length, lessThanOrEqualTo(20));
    expect(son.first['role'], 'user');
    expect(son.first['content'] as String, startsWith(aiRolMetni));
    expect(son.where((m) => (m['content'] as String).contains(aiRolMetni)).length, 1);
    expect(son.last['content'], endsWith('Soru 11'));
  });

  testWidgets('"Sohbeti temizle": mesajlar ve geçmiş sıfırlanır, öneriler geri gelir', (t) async {
    final s = _sunucu();
    await ac(t, s, yukseklik: 1400, saat: _saat);
    await sekme(t, 3);
    expect(_f('ai-temizle'), findsNothing);
    await _yaz(t, 'Eski soru');
    await gorunurDokun(t, _f('ai-temizle'));
    expect(find.text('Eski soru'), findsNothing);
    expect(_f('ai-oneri-baslik'), findsOneWidget);
    await _yaz(t, 'Yeni soru');
    expect(s.aiIstekleri.last.length, 1);
    expect('${s.aiIstekleri.last}', isNot(contains('Eski soru')));
  });
}
