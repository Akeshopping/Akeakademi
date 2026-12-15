// Emülatörde GERÇEK uygulamanın ekran yürüyüşü. Sunucu, test/sahte_sunucu.dart içindeki bellek içi sahte sunucudur:
// ekrandaki ders, soru ve istatistikler TEST VERİSİDİR (gerçek hesap/Production değil). Gerçek Preview girişi bu testte yoktur.
// Çalıştırma: flutter drive --driver=test_driver/integration_test.dart --target=integration_test/ekranlar_test.dart -d <emülatör> --dart-define=GENISLIK=390
import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

import '../test/sahte_sunucu.dart';

const _beklenenGenislik = int.fromEnvironment('GENISLIK', defaultValue: 0);

String _gun(DateTime d) => '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

Map<String, dynamic> _veri() {
  final bugun = DateTime.now();
  final gunluk = <String, dynamic>{};
  const soru = [32, 45, 0, 28, 51, 38, 24];
  const dogru = [21, 33, 0, 19, 40, 27, 15];
  for (var i = 0; i < 7; i++) {
    final g = bugun.subtract(Duration(days: 6 - i));
    if (soru[i] > 0) gunluk[_gun(g)] = {'q': soru[i], 'c': dogru[i]};
  }
  return {
    'profile': {'_u': 1, 'profile': {'name': 'Test Öğrencisi', 'alan': 'SAY', 'gunluk': 40, 'examDate': '2027-06-19', 'ok': true}},
    'stats': {
      'daily': gunluk,
      'topic': {
        'mat|Sayılar': [34, 12, 2],
        'mat|Problemler': [18, 14, 0],
        'turkce|Paragraf': [41, 9, 1],
        'fizik|Hareket': [7, 11, 0],
      },
    },
    'plan': {
      '_u': 1,
      'plan': {
        'tasks': [
          {'text': 'Problemler: 30 soru', 'day': 0, 's': 'mat', 'min': 45, 'done': true},
          {'text': 'Paragraf: 25 soru', 'day': 1, 's': 'turkce', 'min': 30, 'done': true},
          {'text': 'Hareket konu tekrarı', 'day': 2, 's': 'fizik', 'min': 40, 'done': false},
          {'text': 'Sayılar: yanlışları çöz', 'day': 3, 's': 'mat', 'min': 35, 'done': false},
          {'text': 'Deneme sonrası analiz', 'day': 5, 's': 'mat', 'min': 60, 'done': false},
        ],
      },
    },
  };
}

void _sunucuHazirla(SahteSunucu s, {required bool uzunAciklama}) {
  s.veriAlanlari = _veri();
  s.ozetOzel = {
    'toplam': 90,
    'dersler': {
      'mat': {'toplam': 40, 'konular': {'Sayılar': {'toplam': 25, 'zorluk': {'1': 8, '2': 10, '3': 7}}, 'Problemler': {'toplam': 15, 'zorluk': {'2': 9, '3': 6}}}},
      'turkce': {'toplam': 30, 'konular': {'Paragraf': {'toplam': 30, 'zorluk': {'1': 6, '2': 14, '3': 10}}}},
      'fizik': {'toplam': 20, 'konular': {'Hareket': {'toplam': 20, 'zorluk': {'2': 12, '3': 8}}}},
    },
  };
  s.sorular
    ..clear()
    ..addAll([
      {
        'id': 'q1', 's': 'turkce', 't': 'Paragraf', 'd': 2,
        'p': 'Bir metnin anlamı yalnızca sözcüklerde değil, sözcüklerin birbiriyle kurduğu ilişkide ortaya çıkar. Okur, bu ilişkiyi kurarken kendi yaşantısından da yararlanır; bu yüzden aynı paragraf farklı okurlarda farklı izler bırakabilir.',
        'q': 'Bu parçadan çıkarılabilecek en kesin yargı aşağıdakilerden hangisidir?',
        'o': [
          'Anlam, okurun katkısıyla tamamlanan bir süreçtir.',
          'Sözcükler tek başına yeterli bir anlam taşır.',
          'Her okur metni aynı biçimde yorumlar.',
          'Paragraflar yaşantıdan bağımsız yazılmalıdır.',
          'Anlam yalnızca yazarın niyetine bağlıdır.',
        ],
      },
      {
        'id': 'q2', 's': 'mat', 't': 'Sayılar', 'd': 2,
        'q': 'x ve y pozitif tam sayılardır. x + y = 12 ve x · y = 35 ise |x − y| kaçtır?',
        'o': ['|x − y| = 1', '|x − y| = 2', '|x − y| = 3', '|x − y| = 4', '|x − y| = 5'],
      },
    ]);
  s.dogruSecenek
    ..clear()
    ..addAll({'q1': 0, 'q2': 1});
  s.aciklama = uzunAciklama
      ? 'Parçada anlamın yalnızca sözcüklerde değil, sözcükler arasındaki ilişkide ve okurun yaşantısında oluştuğu söyleniyor. Bu nedenle doğru yargı, anlamı okurun katkısıyla tamamlanan bir süreç olarak gören seçenektir. '
          'Diğer seçenekler parçadaki düşünceyle çelişir: sözcüklerin tek başına yeterli olduğunu, herkesin aynı yorumu yaptığını ya da yalnızca yazarın niyetinin belirleyici olduğunu savunmak, parçanın ana düşüncesine ters düşer. '
          'Ayrıca paragrafların yaşantıdan bağımsız yazılması gerektiği düşüncesi parçada hiç geçmez. Bu tür sorularda önce ana düşünceyi tek cümleyle yaz, sonra her seçeneği bu cümleyle karşılaştır; çelişen seçenekleri eleyince doğru cevap kendiliğinden kalır.'
      : 'x + y = 12 ve x · y = 35 olduğundan sayılar 5 ve 7’dir. |x − y| = 2 bulunur.';
}

UygulamaModeli _model(SahteSunucu s) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu());
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'})); // açılış animasyonunun kendi gerçek zamanlı kaydı var
}

/// Sayfa içeriğinin kaydırıcısı: yan gezinme (tablet/yatay) artık kendi kaydırıcısına sahip; `find.byType(Scrollable).first` onu yakalardı.
Finder sayfaKaydirici() {
  // Yan gezinme ağaçta sayfadan ÖNCE gelir: onun kaydırıcıları atlanır (telefonda k=0 → eski davranışın aynısı).
  final k = find.descendant(of: find.byKey(const ValueKey('yan-gezinme')), matching: find.byType(Scrollable)).evaluate().length;
  return find.byType(Scrollable).at(k);
}

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('ekran yürüyüşü: giriş → ana → Soru çöz → soru → Gelişim → Plan → Ayarlar (açık ve koyu)', (t) async {
    await binding.convertFlutterSurfaceToImage();
    final boyut = t.view.physicalSize / t.view.devicePixelRatio;
    // ignore: avoid_print
    print('CIHAZ_MANTIKSAL_GENISLIK=${boyut.width.toStringAsFixed(1)} yukseklik=${boyut.height.toStringAsFixed(1)} dpr=${t.view.devicePixelRatio}');
    if (_beklenenGenislik > 0) expect(boyut.width, closeTo(_beklenenGenislik.toDouble(), 2.0), reason: 'emülatör beklenen mantıksal genişlikte değil');
    final g = '${boyut.width.round()}';

    final s = SahteSunucu();
    final sunucu = s;
    _sunucuHazirla(s, uzunAciklama: true);
    final m = _model(s);
    await m.baslat();
    await t.pumpWidget(AkeUygulamasi(model: m));
    await t.pumpAndSettle();

    Future<void> ek(String ad) async {
      // ignore: avoid_print
      print('EKRAN_ADIM $ad'); // emülatör çökerse "testin son ulaştığı ekran" buradan okunur
      await t.pumpAndSettle();
      await t.pump(const Duration(milliseconds: 600)); // sayfa geçişi ve sekme göstergesi tamamen otursun
      await t.pumpAndSettle();
      final hata = t.takeException();
      var tani = '';
      if (hata != null) {
        // Aralıklı iOS taşması (hesap-sil-onay-koyu 142/182 px; ai-sohbet-koyu 26 px) kök neden tanısı: tam hata metni (oluşturan widget zinciri) + ekran/yazı/klavye/güvenli alan.
        // iOS simülatöründe flutter drive uygulama print'lerini göstermez → aynı metin expect nedenine de yazılır (iş günlüğünde görünür).
        final v = t.view;
        tani = 'TASMA_TANI $ad | ${hata is FlutterError ? hata.diagnostics.map((d) => d.toStringDeep()).join('\n') : hata} | mantiksal=${(v.physicalSize / v.devicePixelRatio)} dpr=${v.devicePixelRatio} '
            'yaziOlcek=${t.platformDispatcher.textScaleFactor} klavye(viewInsets.alt)=${v.viewInsets.bottom} guvenliAlan(alt/ust)=${v.padding.bottom}/${v.padding.top} '
            'parlaklik=${t.platformDispatcher.platformBrightness} azaltHareket=${t.platformDispatcher.accessibilityFeatures.disableAnimations}';
        // ignore: avoid_print
        print(tani);
        await binding.takeScreenshot('$g-HATA-tasma-$ad');
      }
      expect(hata, isNull, reason: 'ekranda taşma/çizim hatası: $ad\n$tani');
      await binding.takeScreenshot('$g-$ad');
    }

    /// Gerçek ekran durumu: kaydırılabilir alan sayısı, alan/anahtar varlığı, görünen metinler, klavye. Hata nedenine ve GIRIS_GECIS satırına yazılır.
    String durum() {
      final yazilar = find.byType(Text).evaluate().map((e) => (e.widget as Text).data ?? '').where((x) => x.isNotEmpty).take(14).join(' | ');
      final ekranBoy = t.view.physicalSize / t.view.devicePixelRatio;
      return 'kaydirilabilir=${find.byType(Scrollable).evaluate().length} textfield=${find.byType(TextField).evaluate().length} '
          'giris-eposta=${find.byKey(const ValueKey('giris-eposta')).evaluate().isNotEmpty} giris-kod=${find.byKey(const ValueKey('giris-kod')).evaluate().isNotEmpty} '
          'giris-dogrula=${find.byKey(const ValueKey('giris-dogrula')).evaluate().isNotEmpty} ilerleme=${find.byType(CircularProgressIndicator).evaluate().length} '
          'klavye=${t.view.viewInsets.bottom / t.view.devicePixelRatio} boyut=${ekranBoy.width.round()}x${ekranBoy.height.round()} metinler=[$yazilar]';
    }

    /// Uygulamanın kendi durum geçişini (ör. e-posta adımı → kod adımı; sunucu yanıtı gerçek zamanda gelir) GÖZLENEN koşula göre bekler.
    /// Ne kadar beklendiği GIRIS_GECIS satırına yazılır; koşul oluşmazsa gerçek ekran durumuyla başarısız olur (süreyi uzatıp geçmez: tavan sabit 20 sn).
    Future<void> gecisBekle(Finder f, String ad) async {
      final b0 = DateTime.now();
      while (f.evaluate().isEmpty && DateTime.now().difference(b0).inMilliseconds < 20000) {
        await Future<void>.delayed(const Duration(milliseconds: 100));
        await t.pump(const Duration(milliseconds: 100));
      }
      await t.pumpAndSettle();
      // ignore: avoid_print
      print('GIRIS_GECIS $ad bekleme_ms=${DateTime.now().difference(b0).inMilliseconds} bulundu=${f.evaluate().isNotEmpty} durum: ${durum()}');
      expect(f, findsOneWidget, reason: 'geçiş tamamlanmadı: $ad\n${durum()}');
    }

    Future<void> dokun(String metin) async {
      final f = find.text(metin);
      if (f.evaluate().isEmpty) {
        // liste tembel çizilir: ekran dışındaki öğe için kaydır — kaydırılabilir alan yoksa gerçek durumu söyleyerek düş
        expect(find.byType(Scrollable), findsWidgets, reason: '"$metin" ekranda yok ve kaydırılabilir alan da yok\n${durum()}');
        await t.scrollUntilVisible(f, 200, scrollable: sayfaKaydirici().first);
      }
      expect(f, findsWidgets, reason: '"$metin" ekranda yok\n${durum()}');
      await t.ensureVisible(f.first);
      await t.pumpAndSettle();
      await t.tap(f.first);
      await t.pumpAndSettle();
    }

    Future<void> kisa([int adim = 8]) async {
      for (var i = 0; i < adim; i++) {
        await t.pump(const Duration(milliseconds: 200));
      }
    }

    /// Gerçek cihazda ağ/çizim zamanı gerçek geçer: bulucu çıkana dek (en çok ~8 sn) kısa adımlarla bekler.
    Future<void> bekleBul(Finder f, {int en = 40}) async {
      for (var i = 0; i < en && f.evaluate().isEmpty; i++) {
        await Future<void>.delayed(const Duration(milliseconds: 100));
        await t.pump(const Duration(milliseconds: 100));
      }
    }

    /// Uzun soru metninde şıklar liste (tembel) dışında kalır; havuzdaki soru her koşuda değişebilir → şık görünene dek kaydır.
    Future<void> sikGor() async {
      final f = find.byKey(const ValueKey('deneme-sik-1'));
      // Soğuk emülatörde soru yükü 4 sn'den uzun sürebilir (Davey: 6-13 sn kare). En çok ~20 sn gerçek süre bekle; çıkmazsa AÇIK nedenle kır (hata yutulmaz).
      await bekleBul(f, en: 200);
      // scrollUntilVisible, soru yüklenirken kaydırıcı geçici kaybolursa "Bad state: No element" ile ölüyordu (320/390 emülatör, gerçek zamanlı yükleme).
      // Aynı kaydırmayı sınırlı döngüyle yapar; kaydırıcı yoksa kısa gerçek bekleme; sonunda şık yoksa AÇIK nedenle + ekran metniyle kırar.
      // Liste önceki sorudan kalan kaydırma konumunda açılabilir (320/390: C-D-E görünür, A-B üstte kalıyordu) → önce aşağı, bulunamazsa yukarı da kaydır.
      for (final yon in const [-200.0, 200.0, -200.0]) {
        for (var i = 0; i < 60 && f.evaluate().isEmpty; i++) {
          if (find.byType(Scrollable).evaluate().isEmpty) {
            await Future<void>.delayed(const Duration(milliseconds: 250));
            await t.pump(const Duration(milliseconds: 100));
            continue;
          }
          await t.drag(sayfaKaydirici().first, Offset(0, yon), warnIfMissed: false);
          await t.pump(const Duration(milliseconds: 100));
        }
        if (f.evaluate().isNotEmpty) break;
      }
      if (f.evaluate().isEmpty) {
        final metinler = t.widgetList<Text>(find.byType(Text)).map((x) => (x.data ?? x.textSpan?.toPlainText() ?? '').replaceAll('\n', ' ')).where((x) => x.trim().isNotEmpty).take(40).join(' | ');
        // ignore: avoid_print
        print('SIK_TANI kaydirici=${find.byType(Scrollable).evaluate().length} yukleniyor=${find.byType(CircularProgressIndicator).evaluate().length} metinler=$metinler');
      }
      expect(f, findsOneWidget, reason: 'Deneme 2. sorusunun şıkkı kaydırılsa da çizilmedi');
      await t.ensureVisible(f);
      await t.pump(const Duration(milliseconds: 200));
    }

    Future<void> dokunKisa(Finder f) async {
      await bekleBul(f);
      await t.ensureVisible(f);
      await t.pump(const Duration(milliseconds: 200));
      await t.tap(f);
      await kisa(3);
    }

    Future<void> sekme(int i) async {
      // Yatay tablette klavye açıkken yan gezinme kaydırılabilir (2ce506cb); kullanıcı gibi önce sekmeyi görünür kıl.
      await bekleBul(find.byKey(ValueKey('sekme-$i')), en: 200); // giriş geçişi gerçek zamanda uzayabilir (1180×1.5: sekme henüz çizilmemişti)
      await t.ensureVisible(find.byKey(ValueKey('sekme-$i')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(ValueKey('sekme-$i')));
      await t.pumpAndSettle();
    }

    // giriş (açık tema; sistem teması açık)
    await ek('01-giris-acik');
    await dokun('Ücretsiz başla');
    await ek('02-giris-eposta-acik');
    await t.enterText(find.byType(TextField), 'ogrenci@ornek.com');
    await dokun('Giriş kodu gönder');
    await gecisBekle(find.byKey(const ValueKey('giris-kod')), 'e-posta adımı → kod adımı');
    await t.enterText(find.byKey(const ValueKey('giris-kod')), '12345678');
    await dokun('Giriş yap');

    // Tembel listede alan/düğme yapılmamış olabilir: önce gerçekten kaydırarak görünür yap (bekleme uzatılmaz, adım atlanmaz).
    Future<void> goster(String anahtar) async {
      await t.scrollUntilVisible(find.byKey(ValueKey(anahtar)), 200,
          scrollable: sayfaKaydirici().first);
      await t.pumpAndSettle();
    }

    // Yazarken sayım 400 ms bekletmeli: zamanlayıcıyı gerçekten ilerlet, sonra yerleş.
    Future<void> sayim() async {
      await t.pump(const Duration(milliseconds: 600));
      await t.pumpAndSettle();
    }

    Future<void> yuru(String tema) async {
      await sekme(0);
      await ek('10-ana-$tema');
      await sekme(1);
      await ek('20-soru-sec-sinav-$tema');
      // Soru çöz → Soru ara sekmesi
      await t.tap(find.byKey(const ValueKey('soru-sekme-1')));
      await t.pumpAndSettle();
      // Arama akışı: yaz → (sonuç: oturum açılır) → temizle → sonuç yok. Sunucu SahteSunucu (gerçek API/D1 DEĞİL).
      await goster('ara-girdi');
      final oncekiOturum = sunucu.sonOturumGovdesi; // önceki adımlarda (ör. sınav) oturum açılmış olabilir
      await t.enterText(find.byKey(const ValueKey('ara-girdi')), 'asal sayı');
      await t.pumpAndSettle();
      await sayim();
      expect(find.textContaining('soru eşleşiyor'), findsOneWidget, reason: 'yazarken eşleşen soru sayısı görünmedi\n${durum()}');
      expect(sunucu.sonOturumGovdesi, oncekiOturum, reason: 'yazarken yeni oturum açılmamalı');
      await ek('41-soru-ara-yazildi-$tema');
      await goster('ara-baslat');
      await t.tap(find.byKey(const ValueKey('ara-baslat')));
      await t.pumpAndSettle();
      expect(find.textContaining('araması'), findsWidgets, reason: 'arama sonucu oturumu açılmadı\n${durum()}');
      await ek('44-soru-ara-sonuc-$tema');
      Navigator.of(t.element(find.byKey(const ValueKey('ara-girdi'), skipOffstage: false))).pop();
      await t.pumpAndSettle();
      await goster('ara-temizle');
      await t.tap(find.byKey(const ValueKey('ara-temizle')));
      await t.pumpAndSettle();
      expect(t.widget<TextField>(find.byKey(const ValueKey('ara-girdi'))).controller!.text, '', reason: 'temizle aramayı boşaltmadı');
      await ek('42-soru-ara-temiz-$tema');
      sunucu.aramaBos = true;
      await goster('ara-girdi');
      await t.enterText(find.byKey(const ValueKey('ara-girdi')), 'zzzxq');
      await t.pumpAndSettle();
      await sayim();
      expect(find.text('Eşleşen soru yok. Başka bir kelime dene.'), findsOneWidget, reason: 'sonuç yok durumu görünmedi\n${durum()}');
      await ek('43-soru-ara-sonuc-yok-$tema');
      expect(t.widget<AkeDugme>(find.byKey(const ValueKey('ara-baslat'))).basinca, isNull, reason: 'eşleşen yokken eylem pasif olmalı');
      sunucu.aramaBos = false;
      await goster('ara-temizle');
      await t.tap(find.byKey(const ValueKey('ara-temizle')));
      await t.pumpAndSettle();
      // Klavye açıkken liste kaydı; sekme satırı görünene dek yukarı çek (TestAyari paneli üstü uzattı).
      await t.drag(find.byType(ListView).first, const Offset(0, 900));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('soru-sekme-0')));
      await t.pumpAndSettle();
      await dokun('TYT');
      await ek('21-soru-sec-ders-$tema');
      await dokun('Türkçe');
      await ek('22-soru-sec-konu-$tema');
      await dokun('Paragraf');
      await ek('30-soru-okuma-$tema');
      await dokun('Sözcükler tek başına yeterli bir anlam taşır.'); // B: yanlış şık (doğru: A)
      await ek('31-soru-secili-$tema');
      await dokun('Cevapla');
      await ek('32-soru-yanlis-aciklama-$tema');
      await dokun('Sonraki soru');
      await ek('33-soru-2-$tema');
      await dokun('|x – y| = 2'); // doğru şık (ekranda eksi işareti kısa çizgi olarak çizilir: MatMetin)
      await dokun('Cevapla');
      await ek('34-soru-dogru-$tema');
      await dokun('Bitir');
      await ek('40-sonuc-$tema');
      await dokun('Ana sayfaya dön');
      // Deneme (süreli; zamanlayıcı çalıştığı için sabit bekleme yok)
      await sekme(2);
      await dokunKisa(find.byKey(const ValueKey('deneme-tur-TYT'))); // test havuzunda yalnız TYT dersleri var (profil alanı Sayısal olsa da)
      await ek('45-deneme-baslangic-$tema');
      await dokun('Denemeyi başlat');
      await kisa();
      await bekleBul(find.byKey(const ValueKey('deneme-sik-1')));
      await sikGor();
      if (find.byKey(const ValueKey('deneme-sik-1')).evaluate().isEmpty) {
        await binding.takeScreenshot('$g-HATA-deneme-baslamadi-$tema');
        // ignore: avoid_print
        print('TANI deneme-baslamadi metinler: ${find.byType(Text).evaluate().map((e) => (e.widget as Text).data ?? (e.widget as Text).textSpan?.toPlainText()).whereType<String>().take(60).toList()}');
      }
      await t.tap(find.byKey(const ValueKey('deneme-sik-1')));
      await kisa();
      expect(t.takeException(), isNull);
      await binding.takeScreenshot('$g-46-deneme-soru-$tema');
      await dokunKisa(find.byKey(const ValueKey('deneme-isaret'))); // Sonra bak (yalnız cihazda)
      expect(t.takeException(), isNull);
      await binding.takeScreenshot('$g-46b-deneme-isaretli-$tema');
      await dokunKisa(find.byKey(const ValueKey('deneme-kagit'))); // Cevap kâğıdı
      expect(find.textContaining('Cevap kâğıdı ·'), findsOneWidget);
      await binding.takeScreenshot('$g-46c-deneme-kagit-$tema');
      await dokunKisa(find.byKey(const ValueKey('kagit-0'))); // satıra dokun → kâğıt kapanır, 1. soruda kal
      await dokunKisa(find.text('Sonraki'));
      await bekleBul(find.byKey(const ValueKey('deneme-sik-1')));
      await sikGor();
      await t.tap(find.byKey(const ValueKey('deneme-sik-1')));
      await kisa(3);
      await dokunKisa(find.text('Bitir'));
      await dokunKisa(find.byKey(const ValueKey('deneme-bitir-onay')));
      await bekleBul(find.byKey(const ValueKey('deneme-net')));
      await kisa(4);
      expect(find.byKey(const ValueKey('deneme-net')), findsOneWidget);
      expect(t.takeException(), isNull);
      await binding.takeScreenshot('$g-47-deneme-sonuc-$tema');
      await t.pumpWidget(const SizedBox()); // zamanlayıcıyı bırak
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.pumpAndSettle();
      // AI öğretmen
      await sekme(3);
      // AI durumu asenkron yüklenir: kapı (kod alanı) ya da sohbet girdisi çıkana dek bekle; sonra karar ver.
      for (var i = 0; i < 80 && find.byKey(const ValueKey('ai-kod')).evaluate().isEmpty && find.byKey(const ValueKey('ai-girdi')).evaluate().isEmpty; i++) {
        await Future<void>.delayed(const Duration(milliseconds: 100));
        await t.pump(const Duration(milliseconds: 100));
      }
      if (find.byKey(const ValueKey('ai-kod')).evaluate().isNotEmpty) {
        await ek('50-ai-kapi-$tema');
        await t.enterText(find.byKey(const ValueKey('ai-kod')), 'AKE-TEST-1234');
        FocusManager.instance.primaryFocus?.unfocus(); // klavye kapanıp yerleşim oturmadan düğmeye basılırsa tıklama yanlış yere düşer
        await t.pumpAndSettle();
        await dokun('Kodu bağla');
      }
      // bekleBul 4 sn sonra SESSİZCE vazgeçer; yavaş emülatörde (#60 koşusu: kare süresi 2-3 sn) girdi gelmeden enterText "Bad state: No element" ile düşüyordu.
      // Burada 40 sn'ye kadar beklenir ve gelmezse AÇIK bir mesajla düşer.
      for (var i = 0; i < 400 && find.byKey(const ValueKey('ai-girdi')).evaluate().isEmpty; i++) {
        await Future<void>.delayed(const Duration(milliseconds: 100));
        await t.pump(const Duration(milliseconds: 100));
      }
      if (find.byKey(const ValueKey('ai-girdi')).evaluate().isEmpty) {
        // Kanıt: girdi gelmediyse ekranda ne var (hangi sekme/kapı/yükleniyor/hata) günlüğe yazılır; süre artırılmaz.
        final metinler = t.widgetList<Text>(find.byType(Text)).map((x) => (x.data ?? x.textSpan?.toPlainText() ?? '').replaceAll('\n', ' ')).where((x) => x.trim().isNotEmpty).take(40).join(' | ');
        print('AI_TANI|$tema|ai-kod=${find.byKey(const ValueKey('ai-kod')).evaluate().length}|yukleniyor=${find.byType(CircularProgressIndicator).evaluate().length}|metinler=$metinler');
        await ek('50x-ai-girdi-yok-$tema');
      }
      expect(find.byKey(const ValueKey('ai-girdi')), findsOneWidget, reason: 'AI sohbet girdisi 40 sn içinde gelmedi ($tema)');
      await ek('50b-ai-bos-$tema'); // site ile aynı durum: henüz mesaj yok
      await t.enterText(find.byKey(const ValueKey('ai-girdi')), 'Asal sayı nedir?');
      await t.tap(find.byKey(const ValueKey('ai-gonder')));
      await bekleBul(find.textContaining('SAHTE YANIT'));
      await t.pumpAndSettle();
      await ek('51-ai-sohbet-$tema');
      // Menü → Gelişim, Plan (düzenleme), Ayarlar
      await sekme(4);
      if (find.byKey(const ValueKey('menu-geri')).evaluate().isNotEmpty) {
        await t.tap(find.byKey(const ValueKey('menu-geri'))); // önceki turdan açık alt sayfa varsa listeye dön
        await t.pumpAndSettle();
      }
      await ek('60-menu-$tema');
      await t.tap(find.byKey(const ValueKey('menu-gelisim')));
      await ek('61-gelisim-$tema');
      await t.tap(find.byKey(const ValueKey('menu-geri')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('menu-plan')));
      await t.pumpAndSettle();
      await ek('63-plan-gorevli-$tema'); // site ile aynı durum: yalnız test verisindeki 5 görev, henüz eklenen yok
      await t.tap(find.byKey(const ValueKey('plan-ekle')));
      await t.pumpAndSettle();
      await t.enterText(find.byKey(const ValueKey('gorev-metin')), 'Paragraf: 25 soru');
      await ek('62-plan-gorev-ekle-$tema');
      if (find.byKey(const ValueKey('gorev-kaydet')).evaluate().isEmpty) {
        await t.scrollUntilVisible(find.byKey(const ValueKey('gorev-kaydet')), 200, scrollable: find.byType(Scrollable).last);
      }
      await t.ensureVisible(find.byKey(const ValueKey('gorev-kaydet')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('gorev-kaydet')));
      await ek('64-plan-gorev-eklendi-$tema');
      await t.tap(find.byKey(const ValueKey('menu-geri')));
      await t.pumpAndSettle();
      // Premium hesapta menüye iki giriş eklenir; dar ekranda Ayarlar kıvrımın altında kalabilir.
      if (find.byKey(const ValueKey('menu-ayarlar')).evaluate().isEmpty) {
        await t.scrollUntilVisible(find.byKey(const ValueKey('menu-ayarlar')), 200, scrollable: find.byType(Scrollable).last);
      }
      await t.ensureVisible(find.byKey(const ValueKey('menu-ayarlar')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('menu-ayarlar')));
      await ek('70-ayarlar-$tema');
      if (find.byKey(const ValueKey('hesap-sil')).evaluate().isEmpty) {
        await t.scrollUntilVisible(find.byKey(const ValueKey('hesap-sil')), 300, scrollable: sayfaKaydirici().first);
      }
      await t.ensureVisible(find.byKey(const ValueKey('hesap-sil')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('hesap-sil')));
      await ek('71-hesap-sil-onay-$tema');
      await dokun('Vazgeç');
      await t.tap(find.byKey(const ValueKey('menu-geri')));
      await t.pumpAndSettle();
    }

    await yuru('acik');
    if (find.byKey(const ValueKey('menu-ayarlar')).evaluate().isEmpty) {
      await t.scrollUntilVisible(find.byKey(const ValueKey('menu-ayarlar')), 200, scrollable: find.byType(Scrollable).last);
    }
    await t.ensureVisible(find.byKey(const ValueKey('menu-ayarlar')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const ValueKey('menu-ayarlar')));
    await t.pumpAndSettle();
    await dokun('Koyu');
    expect(m.tema, ThemeMode.dark);
    // sorular yeni oturumda yeniden gelsin
    await yuru('koyu');
    expect(t.takeException(), isNull);
  });

  testWidgets('Premium yürüyüşü: Menü → 7 günlük rota → konuya git → soru çöz → rotaya dön → ayrıntılı analiz; 6 durum, açık ve koyu (sahte servis)', (t) async {
    await binding.convertFlutterSurfaceToImage();
    final boyut = t.view.physicalSize / t.view.devicePixelRatio;
    if (_beklenenGenislik > 0) expect(boyut.width, closeTo(_beklenenGenislik.toDouble(), 2.0), reason: 'emülatör beklenen mantıksal genişlikte değil');
    final g = '${boyut.width.round()}';

    Future<void> ek(String ad) async {
      await t.pumpAndSettle();
      await t.pump(const Duration(milliseconds: 600));
      await t.pumpAndSettle();
      expect(t.takeException(), isNull, reason: 'ekranda taşma/çizim hatası: $ad');
      await binding.takeScreenshot('$g-$ad');
    }

    Future<UygulamaModeli> ac(SahteSunucu s, String tema) async {
      await t.pumpWidget(const SizedBox());
      final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(SahteSunucu.anahtar));
      final m = UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali', 'tema': tema}));
      await m.baslat();
      await t.pumpWidget(AkeUygulamasi(model: m));
      await t.pumpAndSettle();
      return m;
    }

    Future<void> menudenGit(String anahtar) async {
      await t.tap(find.byKey(const ValueKey('sekme-4')));
      await t.pumpAndSettle();
      if (find.byKey(ValueKey('menu-$anahtar')).evaluate().isEmpty) await t.scrollUntilVisible(find.byKey(ValueKey('menu-$anahtar')), 200, scrollable: find.byType(Scrollable).last);
      await t.ensureVisible(find.byKey(ValueKey('menu-$anahtar')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(ValueKey('menu-$anahtar')));
      await t.pumpAndSettle();
    }

    Future<void> dokun(String metin) async {
      final f = find.text(metin);
      if (f.evaluate().isEmpty) await t.scrollUntilVisible(f, 200, scrollable: sayfaKaydirici().first);
      expect(f, findsWidgets, reason: '"$metin" ekranda yok');
      await t.ensureVisible(f.first);
      await t.pumpAndSettle();
      await t.tap(f.first);
      await t.pumpAndSettle();
    }

    final sorunlar = <String>[];
    for (final tema in ['acik', 'koyu']) {
      // 1) 20 cevabın altında: rota yok, ne yapılacağı yazılı
      var s = _premiumSunucu()..rotaYaniti = {'rota': null, 'yeterli': false, 'cevap': 12, 'farkliSoru': 9, 'gerekenCevap': 20, 'gerekenFarkli': 15};
      await ac(s, tema);
      await menudenGit('rota');
      expect(find.byKey(const ValueKey('rota-yok')), findsOneWidget);
      await ek('80-premium-20-alti-$tema');

      // 2) yeterli veri, rota henüz oluşturulmamış → oluştur
      s = _premiumSunucu()..rotaYeterli = true..rotaYenileYaniti = _rotaJ();
      await ac(s, tema);
      await menudenGit('rota');
      await ek('81-premium-rota-olustur-$tema');
      await t.tap(find.byKey(const ValueKey('rota-olustur')));
      await t.pumpAndSettle();

      // 3) rota oluşmuş → konuya git → soru çöz → rotaya dön (ilerleyen görev) → ayrıntılı analiz
      s = _premiumSunucu()..rotaYaniti = {'rota': _rotaJ()}..analizYaniti = _analizJ();
      await ac(s, tema);
      await menudenGit('rota');
      expect(find.byKey(const ValueKey('rota-siradaki')), findsOneWidget);
      await ek('82-premium-rota-yeterli-veri-$tema');
      await t.tap(find.byKey(const ValueKey('rota-siradaki-basla')));
      await t.pumpAndSettle();
      expect(s.sonOturumGovdesi, contains('"konu":"Sayılar"'), reason: 'rota görevi doğru konuyla soru oturumu açmalı');
      await ek('83-premium-soru-$tema');
      await dokun('|x – y| = 2');
      await dokun('Cevapla');
      await dokun('Sonraki soru');
      await dokun('a – b = 1');
      await dokun('Cevapla');
      await dokun('Bitir');
      await ek('84-premium-sonuc-rotaya-don-$tema');
      s.rotaYaniti = {'rota': _rotaJ(yapilan: 2)}; // sunucu iki farklı soruyu görevde sayar (Preview'da gözlenen davranış)
      await t.ensureVisible(find.byKey(const ValueKey('sonuc-don'))); // sonuç ekranına Net Kurtarma kartı eklendi: düğme kaydırılarak bulunur
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('sonuc-don')));
      await t.pumpAndSettle();
      // dönüşte rota sessizce yeniden okunur (dönen çarkı yok): gerçek zamanda yanıtı bekle
      for (var i = 0; i < 50 && find.text('Devam et').evaluate().isEmpty; i++) {
        await Future<void>.delayed(const Duration(milliseconds: 100));
        await t.pump(const Duration(milliseconds: 100));
      }
      if (find.text('Devam et').evaluate().isEmpty) {
        sorunlar.add('rotaya dönüşte "Devam et" yok ($g, $tema)');
        await binding.takeScreenshot('$g-HATA-rota-donus-$tema');
        // ignore: avoid_print
        print('TANI rota-donus istekler=${s.premiumIstekleri} metinler=${find.byType(Text).evaluate().map((e) => (e.widget as Text).data ?? (e.widget as Text).textSpan?.toPlainText()).whereType<String>().take(40).toList()}');
      }
      await ek('85-premium-rota-ilerleyen-gorev-$tema');
      await t.scrollUntilVisible(find.byKey(const ValueKey('rota-yenile')), 300, scrollable: find.byType(Scrollable).last);
      await t.ensureVisible(find.byKey(const ValueKey('rota-yenile')));
      await t.pumpAndSettle();
      await ek('86-premium-rota-alt-$tema'); // "Rotayı yeniden hesapla" görev listesinin sonunda, ikincil eylem
      await t.tap(find.byKey(const ValueKey('rota-yenile')));
      await t.pumpAndSettle();
      expect(find.text('Rota yeniden hesaplansın mı?'), findsOneWidget);
      await ek('86b-premium-yeniden-hesapla-onay-$tema');
      await t.tap(find.text('Vazgeç'));
      await t.pumpAndSettle();
      expect(s.premiumIstekleri.where((e) => e.startsWith('POST /rota-yenile')), isEmpty, reason: 'vazgeçince istek yok');
      await t.tap(find.byKey(const ValueKey('menu-geri')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('menu-analiz')));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('analiz-devam')), findsOneWidget);
      await ek('87-premium-analiz-$tema');
      await t.scrollUntilVisible(find.byKey(const ValueKey('analiz-denemeler')), 300, scrollable: find.byType(Scrollable).last);
      await ek('88-premium-analiz-alt-$tema');

      // 4) yeterli soru olmayan konu (bankada 3 soru): görev sayılmaz, açıklama var
      s = _premiumSunucu()..rotaYaniti = {'rota': _rotaJ(yetersiz: true)};
      await ac(s, tema);
      await menudenGit('rota');
      expect(find.byKey(const ValueKey('rota-siradaki-serbest')), findsOneWidget, reason: 'neden ve bugünkü adım ilk görünen kartta');
      await ek('89-premium-yeterli-soru-yok-$tema'); // ilk görünen alan
      await t.scrollUntilVisible(find.byKey(const ValueKey('rota-yetersiz-g0-0')), 200, scrollable: find.byType(Scrollable).last);
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('rota-yetersiz-g0-0')), findsOneWidget);
      expect(find.byKey(const ValueKey('rota-basla-g1-0')), findsNothing, reason: 'yarının görevi erken açılmaz');
      await ek('89b-premium-yeterli-soru-yok-gorev-$tema');

      // 5) bağlantı hatası: anlaşılır metin + Tekrar dene
      s = _premiumSunucu()..rotaYaniti = {'rota': _rotaJ()}..premiumAgHatasi = 2; // GET bir kez yeniden denenir: ilk deneme + yeniden deneme düşer
      await ac(s, tema);
      await menudenGit('rota');
      expect(find.text('Rota getirilemedi'), findsOneWidget);
      await ek('90-premium-baglanti-hatasi-$tema');
      await t.tap(find.text('Tekrar dene'));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('rota-ozet')), findsOneWidget);
    }
    expect(t.takeException(), isNull);
    expect(sorunlar, isEmpty, reason: sorunlar.join('; '));
  });
}

/// Premium hesap + Premium soru sunucusu. Veri biçimi gerçek Preview yanıtlarından alındı (43 cevap, mat/Sayılar ve afizik/Atışlar zayıf;
/// 5 soruluk konuda hedef 5); değerler KİŞİSEL VERİ İÇERMEYEN test verisidir.
SahteSunucu _premiumSunucu() {
  final s = SahteSunucu()..paketli = true;
  s.sorular
    ..clear()
    ..addAll([
      {'id': 'q2', 's': 'mat', 't': 'Sayılar', 'd': 2, 'q': 'x ve y pozitif tam sayılardır. x + y = 12 ve x · y = 35 ise |x − y| kaçtır?', 'o': ['|x − y| = 1', '|x − y| = 2', '|x − y| = 3', '|x − y| = 4', '|x − y| = 5']},
      {'id': 'q3', 's': 'mat', 't': 'Sayılar', 'd': 2, 'q': 'a ve b pozitif tam sayılardır. a + b = 9 ve a · b = 20 ise |a − b| kaçtır?', 'o': ['a − b = 1', 'a − b = 2', 'a − b = 3', 'a − b = 4', 'a − b = 5']},
    ]);
  s.dogruSecenek
    ..clear()
    ..addAll({'q2': 1, 'q3': 0});
  return s;
}

String _tarihJ(int gunFarki) {
  final d = DateTime.now().add(Duration(days: gunFarki));
  return '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
}

Map<String, dynamic> _rotaJ({int yapilan = 0, bool yetersiz = false}) {
  Map<String, dynamic> gorev(String id, int gun, String tur, String ders, String konu, int adet, String neden, {int yap = 0, bool yok = false, int? havuz}) => {
        'id': id, 'gun': gun, 'tur': tur, 'ders': ders, 'konu': konu, 'adet': adet, 'neden': neden, 'tarih': _tarihJ(gun), 'bugun': gun == 0, 'yapilan': yok ? 0 : yap, 'bitti': !yok && tur != 'deneme' && yap >= adet,
        if (havuz != null) 'havuz': havuz,
        if (yok) 'yeterliSoruYok': true,
      };
  const nedenSayilar = '22 sorudan 13 yanlışın var (%41 doğru).';
  const nedenAtislar = '11 sorudan 8 yanlışın var (%27 doğru); 2 soruyu birden fazla kez yanlış yaptın.';
  final ilk = yetersiz
      ? gorev('g0-0', 0, 'soru', 'mat', 'Fonksiyonlar', 14, '21 sorudan 21 yanlışın var (%0 doğru).', yok: true, havuz: 3)
      : gorev('g0-0', 0, 'soru', 'mat', 'Sayılar', 5, nedenSayilar, yap: yapilan, havuz: 5);
  final gorevler = <Map<String, dynamic>>[
    ilk,
    gorev('g1-0', 1, 'soru', 'afizik', 'Atışlar', 11, nedenAtislar, havuz: 11),
    gorev('g2-0', 2, 'soru', 'mat', 'Sayılar', 5, nedenSayilar, havuz: 5),
    gorev('g3-0', 3, 'soru', 'afizik', 'Atışlar', 11, nedenAtislar, havuz: 11),
    gorev('g4-0', 4, 'soru', 'mat', 'Sayılar', 5, nedenSayilar, havuz: 5),
    gorev('g5-0', 5, 'soru', 'afizik', 'Atışlar', 11, nedenAtislar, havuz: 11),
    gorev('g6-0', 6, 'soru', 'mat', 'Sayılar', 5, nedenSayilar, havuz: 5),
    gorev('g6-1', 6, 'deneme', '', '', 1, 'Hafta sonu ölçümü: çalıştığın konuların denemede nasıl yansıdığını gör.'),
  ];
  final sayilan = gorevler.where((x) => x['yeterliSoruYok'] != true).toList();
  return {
    'baslangic': _tarihJ(0), 'gunNo': 1, 'suresiDoldu': false, 'onceki': null, 'gorevler': gorevler,
    'tamam': sayilan.where((x) => x['bitti'] == true).length, 'toplam': sayilan.length,
  };
}

Map<String, dynamic> _analizJ() => {
      'pencereGun': 60, 'cevap': 43, 'farkliSoru': 27, 'dogru': 20, 'yanlis': 23, 'yeterli': true,
      'dersler': [
        {'ders': 'mat', 'konu': '', 'dogru': 14, 'yanlis': 14, 'cozulen': 28, 'farkli': 22, 'yuzde': 50, 'buHafta': {'dogru': 14, 'yanlis': 14, 'yuzde': 50}, 'oncekiHafta': {'dogru': 0, 'yanlis': 0, 'yuzde': 0}, 'degisim': null},
        {'ders': 'afizik', 'konu': '', 'dogru': 6, 'yanlis': 9, 'cozulen': 15, 'farkli': 11, 'yuzde': 40, 'buHafta': {'dogru': 6, 'yanlis': 9, 'yuzde': 40}, 'oncekiHafta': {'dogru': 0, 'yanlis': 0, 'yuzde': 0}, 'degisim': null},
      ],
      'zayifKonular': [
        {'ders': 'mat', 'konu': 'Sayılar', 'dogru': 9, 'yanlis': 13, 'cozulen': 22, 'farkli': 5, 'yuzde': 41, 'tekrarYanlis': 0, 'degisim': null, 'buHafta': {'dogru': 9, 'yanlis': 13, 'yuzde': 41}, 'oncekiHafta': {'dogru': 0, 'yanlis': 0, 'yuzde': 0}, 'neden': '22 sorudan 13 yanlışın var (%41 doğru).'},
        {'ders': 'afizik', 'konu': 'Atışlar', 'dogru': 3, 'yanlis': 8, 'cozulen': 11, 'farkli': 11, 'yuzde': 27, 'tekrarYanlis': 0, 'degisim': null, 'buHafta': {'dogru': 3, 'yanlis': 8, 'yuzde': 27}, 'oncekiHafta': {'dogru': 0, 'yanlis': 0, 'yuzde': 0}, 'neden': '11 sorudan 8 yanlışın var (%27 doğru).'},
      ],
      'devam': {'ders': 'mat', 'konu': 'Sayılar', 'neden': '22 sorudan 13 yanlışın var (%41 doğru).'},
      'denemeler': [
        {'tarih': _tarihJ(-1), 'dogru': 5, 'yanlis': 3, 'bos': 2, 'net': 4.25, 'dersler': [{'ders': 'mat', 'dogru': 5, 'yanlis': 3, 'bos': 2, 'net': 4.25}], 'enZayifKonular': [{'ders': 'mat', 'konu': 'Sayılar', 'yanlis': 3}]},
      ],
      'denemeDegisim': null,
    };
