// AKE Rotası · Plan ekranı: gün şeridi, sıradaki görev, ayrı durumlar, tablet/katlanabilir düzeni, erişilebilirlik.
// SAHTE sunucu + widget render'ı: emülatör, simülatör ya da gerçek cihaz kanıtı DEĞİLDİR.
import 'dart:ui' show DisplayFeature, DisplayFeatureState, DisplayFeatureType;

import 'package:ake_akademi/durum/uygulama.dart' show MenuSayfasi;
import 'package:ake_akademi/ui/ortak.dart' show SayfaListesi;
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'ozellik_test.dart' show ac, gorunurDokun;
import 'sahte_sunucu.dart';

// Sabit saat: Cuma 11 Aralık 2026 (gün no 4). Bugün = 4, yarın = 5.
DateTime _saat() => DateTime(2026, 12, 11, 10, 0, 0);

Map<String, dynamic> _g(String id, int gun, String metin, {bool bitti = false, String ders = 'mat', int dk = 30}) => {'id': id, 'day': gun, 'text': metin, 's': ders, 'min': dk, 'done': bitti};

SahteSunucu _sunucu(List<Map<String, dynamic>> gorevler) => SahteSunucu()
  ..veriAlanlari = {
    'plan': {'_u': 1, 'plan': {'tasks': gorevler}},
  };

Future<SahteSunucu> _planAc(WidgetTester t, List<Map<String, dynamic>> gorevler, {double w = 390, double h = 900, double olcek = 1, List<DisplayFeature> ozellik = const [], SahteSunucu? sunucu}) async {
  t.platformDispatcher.textScaleFactorTestValue = olcek;
  addTearDown(t.platformDispatcher.clearTextScaleFactorTestValue);
  if (ozellik.isNotEmpty) {
    t.view.displayFeatures = ozellik;
    addTearDown(t.view.resetDisplayFeatures);
  }
  final s = sunucu ?? _sunucu(gorevler);
  final m = await ac(t, s, genislik: w, yukseklik: h, saat: _saat);
  m.menuyeGit(MenuSayfasi.plan);
  await t.pumpAndSettle();
  return s;
}

void main() {
  group('Plan · bağlantı yokken yazılan görev kaybolmaz', () {
    testWidgets('ekleme: form yazılanlarla yeniden açılır; bağlantı gelince bir kez eklenir', (t) async {
      final s = await _planAc(t, [_g('a', 4, 'Birinci')]);
      await gorunurDokun(t, find.byKey(const ValueKey('plan-ekle')));
      await t.pumpAndSettle();
      await t.enterText(find.byKey(const ValueKey('gorev-metin')), 'Köklü sayılar √2');
      await t.pumpAndSettle();
      await gorunurDokun(t, find.byKey(const ValueKey('gun-6')));
      s.agYok = true;
      await gorunurDokun(t, find.byKey(const ValueKey('gorev-kaydet')));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('gorev-hata')), findsOneWidget, reason: 'hata formun içinde yazar');
      expect(t.widget<TextField>(find.byKey(const ValueKey('gorev-metin'))).controller!.text, 'Köklü sayılar √2');
      s.agYok = false;
      await gorunurDokun(t, find.byKey(const ValueKey('gorev-kaydet')));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('gorev-metin')), findsNothing, reason: 'kaydedilince form kapanır');
      final l = ((s.veriYazmalari.last['plan'] as Map)['tasks'] as List).cast<Map>();
      expect(l.map((g) => (g['text'], g['day'])).toList(), [('Birinci', 4), ('Köklü sayılar √2', 6)]);
    });

    testWidgets('düzenleme: yazılan metin durur, vazgeçince görev değişmez', (t) async {
      final s = await _planAc(t, [_g('a', 4, 'Birinci')]);
      await gorunurDokun(t, find.byKey(const ValueKey('gorev-duzenle-a')));
      await t.pumpAndSettle();
      await t.enterText(find.byKey(const ValueKey('gorev-metin')), 'Değişen metin');
      await t.pumpAndSettle();
      s.agYok = true;
      await gorunurDokun(t, find.byKey(const ValueKey('gorev-kaydet')));
      await t.pumpAndSettle();
      expect(t.widget<TextField>(find.byKey(const ValueKey('gorev-metin'))).controller!.text, 'Değişen metin');
      Navigator.of(t.element(find.byKey(const ValueKey('gorev-metin')))).pop();
      await t.pumpAndSettle();
      expect(find.text('Birinci'), findsWidgets);
      expect(s.veriYazmalari, isEmpty);
    });
  });

  group('Plan · ayrı durumlar (kimlikler: plan-hero-<durum>)', () {
    testWidgets('bugün görev var: SIRADAKİ GÖREV ilk yarım görev, tamamlananlar altta ve ayrı başlıkta', (t) async {
      await _planAc(t, [_g('a', 4, 'Paragraf: 25 soru', bitti: true, ders: 'turkce'), _g('b', 4, 'Türev tekrarı'), _g('c', 4, 'Hareket konu özeti', ders: 'fizik'), _g('d', 5, 'Geometri: 20 soru', ders: 'geo')]);
      expect(find.byKey(const ValueKey('plan-hero-var')), findsOneWidget);
      expect(find.descendant(of: find.byKey(const ValueKey('plan-siradaki')), matching: find.text('Türev tekrarı')), findsOneWidget, reason: 'sıradaki = listedeki ilk yarım görev');
      expect(find.descendant(of: find.byKey(const ValueKey('plan-siradaki')), matching: find.text('Hareket konu özeti')), findsNothing);
      final tamam = t.getRect(find.byKey(const ValueKey('plan-tamamlananlar')));
      expect(t.getRect(find.text('Hareket konu özeti')).bottom, lessThan(tamam.top), reason: 'yarım görevler tamamlananlardan önce');
      expect(t.getRect(find.text('Paragraf: 25 soru')).top, greaterThan(tamam.top));
      expect(find.text('Tamamlananlar · 1'), findsOneWidget);
      expect(find.text('1 / 4'), findsOneWidget, reason: 'sayaç yalnız plan görevlerini sayar (haftalık mini deneme sayıya girmez)');
      expect(t.takeException(), isNull);
    });

    testWidgets('bugünkü görevlerin hepsi tamam: ayrı "tamam" durumu; başka gün görevi bunu bozmaz', (t) async {
      await _planAc(t, [_g('a', 4, 'Paragraf: 25 soru', bitti: true), _g('b', 4, 'Türev tekrarı', bitti: true), _g('c', 5, 'Geometri', ders: 'geo')]);
      expect(find.byKey(const ValueKey('plan-hero-tamam')), findsOneWidget);
      expect(find.text('Bugünkü görevlerin tamam'), findsOneWidget);
      expect(find.byKey(const ValueKey('plan-siradaki')), findsNothing);
      expect(find.text('Henüz görevin yok'), findsNothing, reason: 'tamam ≠ boş');
    });

    testWidgets('bugün görev yok ama plan dolu: "Bugün için görev yok" + sıradaki gün; eylem formu açar', (t) async {
      await _planAc(t, [_g('c', 5, 'Geometri: 20 soru', ders: 'geo')]);
      expect(find.byKey(const ValueKey('plan-hero-gun-bos')), findsOneWidget);
      expect(find.text('Bugün için görev yok'), findsOneWidget);
      expect(find.text('Sıradaki görevin Cumartesi günü.'), findsOneWidget);
      expect(find.text('Henüz görevin yok'), findsNothing);
      await gorunurDokun(t, find.byKey(const ValueKey('plan-gun-ekle')));
      expect(find.byKey(const ValueKey('gorev-metin')), findsOneWidget);
    });

    testWidgets('hiç görev yok: gerçek boş durum (hata değil)', (t) async {
      await _planAc(t, []);
      expect(find.byKey(const ValueKey('plan-hero-bos')), findsOneWidget);
      expect(find.text('Henüz görevin yok'), findsOneWidget);
      expect(find.byKey(const ValueKey('plan-hata')), findsNothing);
      expect(find.byKey(const ValueKey('plan-ilk-gorev')), findsOneWidget);
    });

    testWidgets('veri yüklenemedi: boş durumdan AYRI metin ve "Tekrar dene"; boş plan gibi görünmez', (t) async {
      final s = SahteSunucu()..veriHata = true;
      await _planAc(t, [], sunucu: s);
      expect(find.byKey(const ValueKey('plan-hata')), findsOneWidget);
      expect(find.text('Plan getirilemedi'), findsOneWidget);
      expect(find.textContaining('planının boş olduğu anlamına gelmez'), findsOneWidget);
      expect(find.text('Henüz görevin yok'), findsNothing);
      s.veriHata = false;
      s.veriAlanlari = {'plan': {'_u': 1, 'plan': {'tasks': [_g('a', 4, 'Türev tekrarı')]}}};
      await t.tap(find.text('Tekrar dene'));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('plan-hata')), findsNothing);
      expect(find.text('Türev tekrarı'), findsOneWidget);
    });

    testWidgets('başka gün seçili: kart o günü gösterir, "Bugüne dön" geri getirir; görev verisi değişmez', (t) async {
      final s = await _planAc(t, [_g('a', 4, 'Bugünün görevi'), _g('c', 5, 'Geometri: 20 soru', ders: 'geo')]);
      await t.tap(find.byKey(const ValueKey('plan-gun-5')));
      await t.pumpAndSettle();
      expect(find.text('Cumartesi'), findsWidgets);
      expect(find.byKey(const ValueKey('plan-bugune-don')), findsOneWidget);
      expect(find.descendant(of: find.byKey(const ValueKey('plan-siradaki')), matching: find.text('Geometri: 20 soru')), findsOneWidget);
      await t.tap(find.byKey(const ValueKey('plan-bugune-don')));
      await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('plan-bugune-don')), findsNothing);
      expect(find.descendant(of: find.byKey(const ValueKey('plan-siradaki')), matching: find.text('Bugünün görevi')), findsOneWidget);
      expect(s.veriYazmalari, isEmpty, reason: 'gün seçmek hiçbir şey yazmaz');
    });
  });

  group('Plan · veri güvenliği (görev kaybı, yanlış gün, çift tamamlanma yok)', () {
    testWidgets('sıradaki görevi tamamlamak YALNIZ o görevi değiştirir; kimlikler, günler, sıra ve sayı aynı', (t) async {
      final s = await _planAc(t, [_g('a', 4, 'Paragraf: 25 soru', bitti: true, ders: 'turkce'), _g('b', 4, 'Türev tekrarı'), _g('c', 5, 'Geometri', ders: 'geo')]);
      await t.tap(find.descendant(of: find.byKey(const ValueKey('plan-siradaki')), matching: find.text('Türev tekrarı')));
      await t.pumpAndSettle();
      expect(s.veriYazmalari, hasLength(1), reason: 'tek dokunuş tek yazma');
      final gor = ((s.veriYazmalari.single['plan'] as Map)['tasks'] as List).cast<Map>();
      expect(gor.map((e) => e['id']).toList(), ['a', 'b', 'c']);
      expect(gor.map((e) => e['day']).toList(), [4, 4, 5]);
      expect(gor.map((e) => e['done']).toList(), [true, true, false]);
      expect(s.veriYazmalari.single['_alan'], 'plan');
      // artık bugün tamam: yeni sıradaki yok
      expect(find.byKey(const ValueKey('plan-hero-tamam')), findsOneWidget);
    });

    testWidgets('silme: hemen yazılır; "Geri al" aynı kimlik/gün/metin/sırayla geri yazar; çift dokunuş ikilemez', (t) async {
      final s = await _planAc(t, [_g('a', 4, 'Birinci'), _g('b', 4, 'İkinci'), _g('c', 5, 'Üçüncü', ders: 'geo')], h: 1400);
      await t.tap(find.bySemanticsLabel('Görevi sil: İkinci'));
      await t.pumpAndSettle();
      var gor = ((s.veriYazmalari.last['plan'] as Map)['tasks'] as List).cast<Map>();
      expect(gor.map((e) => e['id']).toList(), ['a', 'c'], reason: 'silme sunucuya hemen yazılır');
      expect(find.text('Görev silindi: İkinci'), findsOneWidget);
      expect(find.text('Geri al'), findsOneWidget);
      await t.tap(find.text('Geri al'));
      await t.pumpAndSettle();
      gor = ((s.veriYazmalari.last['plan'] as Map)['tasks'] as List).cast<Map>();
      expect(gor.map((e) => e['id']).toList(), ['a', 'b', 'c'], reason: 'aynı sıra');
      expect(gor[1]['text'], 'İkinci');
      expect(gor[1]['day'], 4);
      expect(s.veriYazmalari, hasLength(2), reason: 'silme + geri alma = 2 yazma');
      expect(find.text('Geri al'), findsNothing);
    });

    testWidgets('görev ekleme formu seçili günle açılır; kaydedilen görev o güne yazılır', (t) async {
      final s = await _planAc(t, [_g('a', 4, 'Bugünün görevi')], h: 1400);
      await t.tap(find.byKey(const ValueKey('plan-gun-6')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const ValueKey('plan-ekle')));
      await t.pumpAndSettle();
      await t.enterText(find.byKey(const ValueKey('gorev-metin')), 'Pazar tekrarı');
      await t.pumpAndSettle();
      await gorunurDokun(t, find.byKey(const ValueKey('gorev-kaydet')));
      final gor = ((s.veriYazmalari.last['plan'] as Map)['tasks'] as List).cast<Map>();
      expect(gor.length, 2);
      expect(gor.last['day'], 6, reason: 'Pazar seçiliyken eklenen görev Pazar günü');
      expect(gor.first['id'], 'a');
    });
  });

  group('Plan · yerleşim ve erişilebilirlik', () {
    for (final (w, h, o) in [(320.0, 640.0, 1.0), (320.0, 640.0, 2.0), (390.0, 844.0, 2.0)]) {
      testWidgets('telefon ${w.toInt()}×${h.toInt()} yazı ×$o: uzun ad + çok görev taşmaz; ilk görev ve Görev ekle ilk ekranda; dokunma alanları ≥44', (t) async {
        final uzun = 'Türev konusunu baştan sona tekrar et, sonra paragraf sorularında yanlış yaptığım kısımlara dön ve her birinin çözümünü yaz';
        await _planAc(t, [_g('u', 4, uzun), for (var i = 0; i < 9; i++) _g('m$i', 4, 'Görev ${i + 1}', bitti: i.isEven), _g('z', 5, uzun, ders: 'kimya')], w: w, h: h, olcek: o);
        expect(find.byKey(const ValueKey('plan-ekle')), findsOneWidget);
        final ekle = t.getRect(find.byKey(const ValueKey('plan-ekle')));
        expect(ekle.height, greaterThanOrEqualTo(44));
        expect(ekle.bottom, lessThanOrEqualTo(h - 66.0));
        // flutter_test'in Ahem yazı tipi gerçek yazıdan çok geniştir: çok uzun ad burada kartı şişirir. Bu yüzden sıradaki görevin
        // ÜST kısmı (etiket + onay kutusu satırı) ilk ekranda olmalı; gerçek yazı tipiyle tam görünüm widget görüntülerinde ölçülür.
        final ilk = t.getRect(find.byKey(const ValueKey('plan-siradaki')));
        expect(ilk.top + 72, lessThanOrEqualTo(h - 66.0), reason: 'sıradaki görev ilk ekranda (üst ${ilk.top})');
        for (var i = 0; i < 7; i++) {
          final r = t.getRect(find.byKey(ValueKey('plan-gun-$i')));
          expect(r.height, greaterThanOrEqualTo(44), reason: 'gün $i yüksekliği');
          expect(r.width, greaterThanOrEqualTo(44), reason: 'gün $i genişliği');
          expect(r.right, lessThanOrEqualTo(w), reason: 'gün $i yatay taşıyor');
        }
        // son kart alt gezinmenin altında kalmaz
        await t.dragUntilVisible(find.textContaining('AI ile plan hazırlama mobilde henüz yok'), find.byType(Scrollable).first, const Offset(0, -400), maxIteration: 200);
        await t.drag(find.byType(Scrollable).first, const Offset(0, -5000));
        await t.pumpAndSettle();
        expect(find.textContaining('AI ile plan hazırlama mobilde henüz yok'), findsOneWidget);
        expect(t.getRect(find.textContaining('AI ile plan hazırlama mobilde henüz yok')).bottom, lessThanOrEqualTo(h - 60.0), reason: 'son satır alt gezinme altında');
        expect(t.takeException(), isNull);
      });
    }

    testWidgets('büyük yazıda (2×) hiyerarşi: Görev ekle (başlıkta) → sıradaki görev → gün şeridi; üstte ayrı başlık satırı yok', (t) async {
      await _planAc(t, [_g('a', 4, 'Türev tekrarı'), _g('b', 4, 'Paragraf', bitti: true)], w: 320, h: 640, olcek: 2.0);
      final ekle = t.getRect(find.byKey(const ValueKey('plan-ekle'))), sira = t.getRect(find.byKey(const ValueKey('plan-siradaki'))), g0 = t.getRect(find.byKey(const ValueKey('plan-gun-0')));
      expect(ekle.top, lessThan(sira.top));
      expect(sira.top, lessThan(g0.top));
      expect(find.text('Planım'), findsNothing, reason: '2× yazıda ayrı "Planım" satırı yok (üst çubuk zaten Plan der)');
      expect(sira.top + 72, lessThanOrEqualTo(640 - 66.0), reason: 'sıradaki görev ilk ekranda');
      expect(ekle.bottom, lessThanOrEqualTo(640 - 66.0), reason: 'Görev ekle ilk ekranda');
      expect(ekle.width, greaterThanOrEqualTo(48));
      for (var i = 0; i < 7; i++) {
        final r = t.getRect(find.byKey(ValueKey('plan-gun-$i')));
        expect(r.width, greaterThanOrEqualTo(44));
        expect(r.height, greaterThanOrEqualTo(44));
      }
      expect(t.takeException(), isNull);
    });

    testWidgets('ekran okuyucu: gün düğmeleri gün + görev durumu söyler; görev satırı "tamamlandı/tamamlanmadı" der; sil düğmesi görev adını söyler', (t) async {
      final h = t.ensureSemantics();
      await _planAc(t, [_g('a', 4, 'Türev tekrarı'), _g('b', 4, 'Paragraf', bitti: true)]);
      expect(find.bySemanticsLabel('Cuma, bugün, 2 görev, 1 tamam'), findsOneWidget);
      expect(find.bySemanticsLabel('Pazar, görev yok'), findsOneWidget);
      expect(find.bySemanticsLabel(RegExp('^Türev tekrarı, tamamlanmadı')), findsOneWidget);
      expect(find.bySemanticsLabel(RegExp('^Paragraf, tamamlandı')), findsOneWidget);
      expect(find.bySemanticsLabel('Görevi sil: Türev tekrarı'), findsOneWidget);
      h.dispose();
    });
  });

  group('Plan · tablet ve katlanabilir', () {
    testWidgets('1180×820: görevler solda, Odak odası sağda (iki sütun)', (t) async {
      await _planAc(t, [_g('a', 4, 'Türev tekrarı')], w: 1180, h: 820);
      expect(find.byKey(const ValueKey('sayfa-iki-sutun')), findsOneWidget);
      final gorev = t.getRect(find.text('Türev tekrarı')), odak = t.getRect(find.byKey(const ValueKey('odak-basla')));
      expect(gorev.left, lessThan(odak.left));
      expect(gorev.right, lessThan(odak.left), reason: 'sütunlar çakışmaz');
    });

    testWidgets('820×1180 DİKEY: ortak kural gereği (iki sütun yalnız yatayda) tek sütun; Odak görevlerin altında, taşma yok', (t) async {
      await _planAc(t, [_g('a', 4, 'Türev tekrarı')], w: 820, h: 1180);
      expect(find.byKey(const ValueKey('sayfa-tek-sutun')), findsOneWidget);
      expect(t.getRect(find.byKey(const ValueKey('odak-basla'))).top, greaterThan(t.getRect(find.text('Türev tekrarı')).bottom));
      expect(t.takeException(), isNull);
    });

    testWidgets('dar kapak 340×800: tek sütun, taşma yok', (t) async {
      await _planAc(t, [_g('a', 4, 'Türev tekrarı')], w: 340, h: 800);
      expect(find.byKey(const ValueKey('sayfa-tek-sutun')), findsOneWidget);
      expect(t.takeException(), isNull);
    });

    testWidgets('DİKEY kat izi (1000×1100, 540–560): hiçbir düğme/metin izin üzerinde değil; Odak sağ sütunda', (t) async {
      await _planAc(t, [_g('a', 4, 'Türev tekrarı'), _g('b', 5, 'Geometri')], w: 1000, h: 1100, ozellik: [DisplayFeature(bounds: const Rect.fromLTWH(540, 0, 20, 1100), type: DisplayFeatureType.fold, state: DisplayFeatureState.unknown)]);
      expect(find.byKey(const ValueKey('sayfa-kat-iki-sutun')), findsOneWidget);
      for (final k in ['plan-ekle', 'plan-gun-0', 'plan-gun-6', 'plan-hero-var']) {
        final r = t.getRect(find.byKey(ValueKey(k)));
        expect(r.right <= 540 || r.left >= 560, isTrue, reason: '$k kat izine biniyor: $r');
      }
      expect(t.getRect(find.byKey(const ValueKey('odak-basla'))).left, greaterThanOrEqualTo(560));
    });

    testWidgets('YATAY menteşe (800×1100, 540–560): başlık, gün şeridi ve gün kartı üst yarıda; Odak ve diğer günler alt yarıda; bant boş', (t) async {
      await _planAc(t, [_g('a', 4, 'Türev tekrarı'), _g('b', 5, 'Geometri')], w: 800, h: 1100, ozellik: [DisplayFeature(bounds: const Rect.fromLTWH(0, 540, 800, 20), type: DisplayFeatureType.hinge, state: DisplayFeatureState.postureHalfOpened)]);
      expect(find.byKey(const ValueKey('sayfa-yatay-mentese')), findsOneWidget);
      final ust = t.getRect(find.byKey(const ValueKey('sayfa-yatay-ust'))), alt = t.getRect(find.byKey(const ValueKey('sayfa-yatay-alt')));
      expect(ust.bottom, lessThanOrEqualTo(540));
      expect(alt.top, greaterThanOrEqualTo(560));
      expect(t.getRect(find.byKey(const ValueKey('plan-ekle'))).bottom, lessThanOrEqualTo(540), reason: 'Görev ekle menteşenin üstünde');
      expect(find.descendant(of: find.byKey(const ValueKey('sayfa-yatay-ust')), matching: find.text('Türev tekrarı')), findsOneWidget);
      expect(find.descendant(of: find.byKey(const ValueKey('sayfa-yatay-alt')), matching: find.byKey(const ValueKey('odak-basla'))), findsOneWidget);
      expect(find.descendant(of: find.byKey(const ValueKey('sayfa-yatay-ust')), matching: find.byKey(const ValueKey('odak-basla'))), findsNothing);
      expect(t.getRect(find.byKey(const ValueKey('odak-basla'))).top, greaterThanOrEqualTo(560));
      expect(t.takeException(), isNull);
    });

    testWidgets('YATAY menteşe üst yarıyı çok dar bırakırsa eski tek düzen (içerik yine okunur)', (t) async {
      await _planAc(t, [_g('a', 4, 'Türev tekrarı')], w: 800, h: 700, ozellik: [DisplayFeature(bounds: const Rect.fromLTWH(0, 200, 800, 20), type: DisplayFeatureType.fold, state: DisplayFeatureState.postureFlat)]);
      expect(find.byKey(const ValueKey('sayfa-yatay-ust')), findsNothing, reason: 'üst yarı <200 dp: bölünmez, eski tek düzen');
      expect(find.text('Türev tekrarı'), findsOneWidget);
      expect(find.byType(SayfaListesi), findsOneWidget);
    });
  });

  group('Plan · "Haftayı sıfırla" (yalnız bu ekranda; web Plan sayfasında bu düğme yok)', () {
    testWidgets('tamamlanan görev yoksa düğme görünmez; "Planı temizle" ayrı ve alt alta', (t) async {
      await _planAc(t, [_g('a', 4, 'Türev tekrarı'), _g('b', 5, 'Geometri')], h: 2400);
      expect(find.byKey(const ValueKey('plan-haftayi-sifirla')), findsNothing);
      expect(find.byKey(const ValueKey('plan-temizle')), findsOneWidget);
    });

    testWidgets('yanlış dokunma: Vazgeç hiçbir şeyi değiştirmez; onay + "Geri al" işaretleri aynı kimliklerle geri getirir', (t) async {
      final s = await _planAc(t, [_g('a', 4, 'Paragraf', bitti: true), _g('b', 5, 'Geometri', bitti: true), _g('c', 4, 'Türev')], h: 2400);
      final yazmaOnce = s.veriYazmalari.length;
      await gorunurDokun(t, find.byKey(const ValueKey('plan-haftayi-sifirla')));
      expect(find.textContaining('2 tamamlanan görev'), findsOneWidget);
      await t.tap(find.text('Vazgeç'));
      await t.pumpAndSettle();
      expect(s.veriYazmalari.length, yazmaOnce, reason: 'Vazgeç: yazma yok');
      await gorunurDokun(t, find.byKey(const ValueKey('plan-haftayi-sifirla')));
      await t.tap(find.byKey(const ValueKey('plan-onay')));
      await t.pumpAndSettle();
      List done() => ((s.veriYazmalari.last['plan'] as Map)['tasks'] as List).map((e) => (e as Map)['done']).toList();
      expect(done(), [false, false, false]);
      expect(find.byKey(const ValueKey('plan-sifirlandi')), findsOneWidget);
      await t.tap(find.text('Geri al'));
      await t.pumpAndSettle();
      expect(done(), [true, true, false], reason: 'yalnız sıfırlanan görevler geri işaretlenir');
      expect(find.byKey(const ValueKey('plan-haftayi-sifirla')), findsOneWidget);
    });

    for (final (w, hh, o) in [(320.0, 640.0, 1.0), (320.0, 640.0, 2.0), (390.0, 844.0, 1.0)]) {
      testWidgets('düzen ${w.toInt()}×${hh.toInt()} yazı ×$o: iki düğme alt alta, ≥48 dp, birbirinden ayrı, ekran okuyucu adı ve ipucu var', (t) async {
        final h = t.ensureSemantics();
        await _planAc(t, [_g('a', 4, 'Paragraf', bitti: true), _g('b', 4, 'Türev')], w: w, h: hh, olcek: o);
        await t.dragUntilVisible(find.byKey(const ValueKey('plan-temizle')), find.byType(Scrollable).first, const Offset(0, -300), maxIteration: 200);
        final a = t.getRect(find.byKey(const ValueKey('plan-haftayi-sifirla'))), b = t.getRect(find.byKey(const ValueKey('plan-temizle')));
        expect(a.height, greaterThanOrEqualTo(48));
        expect(b.height, greaterThanOrEqualTo(48));
        expect(b.top - a.bottom, greaterThanOrEqualTo(20), reason: 'yıkıcı düğme sıfırlamadan en az 20 dp uzakta');
        expect((a.left - b.left).abs() < 1 && (a.width - b.width).abs() < 1, isTrue, reason: 'alt alta, aynı genişlik');
        expect(find.bySemanticsLabel(RegExp('Haftayı sıfırla')), findsWidgets);
        expect(find.byWidgetPredicate((x) => x is Semantics && (x.properties.hint ?? '').contains('hemen geri alınabilir')), findsOneWidget);
        expect(t.takeException(), isNull);
        h.dispose();
      });
    }
  });
}
