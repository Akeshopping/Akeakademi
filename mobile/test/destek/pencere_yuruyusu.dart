// Pencere değişimi yürüyüşü: döndürme ve bölünmüş ekranda seçim, çözüm, deneme cevabı ve odak sayacı korunur mu, ekran taşar mı?
// AYNI adımlar iki yerde koşar: test/pencere_degisim_test.dart (widget render'ı) ve integration_test/pencere_test.dart (Android tablet emülatörü).
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/deneme.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/soru.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/deneme_plani.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import '../sahte_sunucu.dart';

SahteSunucu pencereSunucusu() {
  final s = SahteSunucu()..paketli = true;
  s.sorular
    ..clear()
    ..addAll([
      {
        'id': 'pen-1', 's': 'turkce', 't': 'Paragraf', 'd': 2,
        'p': 'Bir metnin anlamı yalnızca sözcüklerde değil, sözcüklerin birbiriyle kurduğu ilişkide ortaya çıkar. Okur, bu ilişkiyi kurarken kendi yaşantısından da yararlanır; bu yüzden aynı paragraf farklı okurlarda farklı izler bırakabilir.',
        'q': 'Bu parçadan çıkarılabilecek en kesin yargı aşağıdakilerden hangisidir?',
        'o': ['Her okur metni aynı biçimde yorumlar.', 'Paragraflar yaşantıdan bağımsız yazılmalıdır.', 'Anlam, okurun katkısıyla tamamlanan bir süreçtir.', 'Anlam yalnızca yazarın niyetine bağlıdır.', 'Sözcükler tek başına yeterli bir anlam taşır.'],
      },
      {'id': 'pen-2', 's': 'mat', 't': 'Sayılar', 'd': 1, 'q': '3x + 5 = 20 ise x kaçtır?', 'o': ['1', '2', '3', '4', '5']},
    ]);
  s.dogruSecenek
    ..clear()
    ..addAll({'pen-1': 2, 'pen-2': 4});
  s.aciklamalar.addAll({'pen-1': 'Parça, okurun yaşantısının anlama katkı verdiğini söylüyor.', 'pen-2': '3x = 15 olduğundan x = 5 bulunur.'});
  s.veriAlanlari = {
    'profile': {'_u': 1, 'profile': {'name': 'Test', 'alan': 'SAY', 'gunluk': 20}},
    'plan': {'_u': 1, 'plan': {'tasks': [for (var g = 0; g < 7; g++) {'id': 'g$g', 'day': g, 'text': 'Paragraf: 25 soru çöz ve yanlışlarını not et', 's': 'turkce', 'min': 40, 'done': false}]}},
  };
  return s;
}

/// [pencere]: 'dikey', 'yatay', 'bolunmus' (yatayda yan yana yarım pencere), 'tam' (yeniden yatay tam). Dönüşte ekran yeni ölçüde çizilmiş olmalı.
Future<void> pencereYuruyusu(WidgetTester t, {required Future<void> Function(String) pencere, required Future<void> Function(String) goruntu}) async {
  final s = pencereSunucusu();
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
  final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}));
  await m.baslat();
  await t.pumpWidget(AkeUygulamasi(model: m));
  // Süreli ekranlarda pumpAndSettle bitmez; sabit kısa adımlar.
  Future<void> bekle([int adim = 8]) async {
    for (var i = 0; i < adim; i++) {
      await t.pump(const Duration(milliseconds: 150));
    }
  }

  Future<void> dokun(Finder f) async {
    await t.ensureVisible(f.first);
    await bekle(3);
    await t.tap(f.first);
    await bekle();
  }

  Future<void> degistir(String ad, String asama) async {
    await pencere(asama);
    await bekle();
    expect(t.takeException(), isNull, reason: '$ad: $asama ölçüsünde taşma ya da hata');
    await goruntu('$ad-$asama');
  }

  Future<void> git(Widget w) async {
    Navigator.of(t.element(find.byType(Scaffold).first)).push(MaterialPageRoute<void>(builder: (_) => w));
    await bekle(12);
  }

  Future<void> don() async {
    Navigator.of(t.element(find.byType(Scaffold).last)).popUntil((r) => r.isFirst);
    await bekle(12);
  }

  await bekle(12);
  await degistir('ana', 'dikey');

  // 1) Şık seçiliyken döndür; cevaplanınca böl.
  await git(SoruEkrani(model: m, adet: 2));
  await dokun(find.text('Anlam, okurun katkısıyla tamamlanan bir süreçtir.'));
  expect(find.byKey(const ValueKey('secili-C')), findsOneWidget);
  await degistir('soru-secili', 'yatay');
  expect(find.byKey(const ValueKey('secili-C')), findsOneWidget, reason: 'döndürünce seçim kaybolmaz');
  expect(s.cevapSayisi, 0, reason: 'döndürmek cevabı göndermez');
  await t.tap(find.text('Cevapla'));
  await bekle(12);
  await degistir('soru-cozum', 'bolunmus');
  expect(find.textContaining('Doğru cevap: C)'), findsOneWidget, reason: 'bölünce çözüm kaybolmaz');
  expect(find.textContaining('okurun yaşantısının anlama katkı verdiğini'), findsOneWidget);
  await degistir('soru-cozum', 'tam');
  expect(s.cevapSayisi, 1, reason: 'cevap bir kez gönderildi');
  expect(s.oturumSahibi.length, 1, reason: 'pencere değişimi yeni oturum açmaz');
  await don();

  // 2) Deneme sürerken böl ve döndür: cevap ve oturum aynı kalır.
  await git(DenemeEkrani(model: m, plan: DenemePlani(adet: 2, sureDk: 20)));
  // Deneme sayfası tembel listedir: aranan satır ekranda değilse öğrenci gibi kaydırılır.
  Future<void> kaydir(Finder f, double adim) async {
    await t.scrollUntilVisible(f, adim, scrollable: find.descendant(of: find.byType(DenemeEkrani), matching: find.byType(Scrollable)).first);
    await bekle(3);
  }

  Future<void> cevapDuruyor() async {
    await kaydir(find.text('1 cevaplandı'), -150);
    expect(find.text('1 cevaplandı'), findsOneWidget);
    await kaydir(find.byKey(const ValueKey('deneme-sik-2')), 150);
  }

  await kaydir(find.byKey(const ValueKey('deneme-sik-2')), 150);
  await dokun(find.byKey(const ValueKey('deneme-sik-2')));
  await degistir('deneme', 'bolunmus');
  await cevapDuruyor();
  await degistir('deneme', 'dikey');
  await cevapDuruyor();
  expect(s.sinavCevaplari.values.single, [('pen-1', 2)]);
  expect(s.oturumSahibi.length, 2);
  await don();

  // 3) Odak sayacı pencere değişiminde sıfırlanmaz; ana bölümler yarım pencerede taşmaz.
  m.odak!.basla();
  await bekle(2);
  await degistir('ana', 'tam');
  await degistir('ana', 'bolunmus');
  for (final (ad, sayfa) in [('plan', MenuSayfasi.plan), ('gelisim', MenuSayfasi.gelisim), ('ayarlar', MenuSayfasi.ayarlar)]) {
    m.menuyeGit(sayfa);
    await bekle(12);
    expect(t.takeException(), isNull, reason: '$ad: yarım pencerede taşma ya da hata');
    await goruntu('$ad-bolunmus');
  }
  await degistir('ayarlar', 'tam');
  expect(m.odak!.calisiyor, isTrue);
  expect(m.odak!.kalanSn, lessThanOrEqualTo(25 * 60));
  m.odak!.sifirla();
  await bekle(2);
  await t.pumpWidget(const SizedBox());
  await bekle(2);
}
