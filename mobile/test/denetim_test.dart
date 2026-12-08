import 'package:ake_akademi/durum/uygulama.dart';
import 'package:ake_akademi/ui/kok.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/ilerleme.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sahte_magaza.dart';
import 'sahte_sunucu.dart';

/// Giriş-çıkış denetimi: büyük yazı, dar ekran, koyu tema, klavye ve hareketi azalt ayarlarında HER ekran taşmadan çizilir.
/// Başarısız olan ekranlar tek bir raporda adıyla listelenir (ilk hatada durmaz).
UygulamaModeli _model(SahteSunucu s, {String? anahtar}) {
  final api = AkeApi(taban: 'https://test.ake', istemci: s.istemci, depo: BellekDeposu(anahtar));
  return UygulamaModeli(api, IlerlemeSenkron(api), ayar: BellekAyar({'acilis': 'kapali'}))..magaza = SahteMagaza();
}

void _ekran(WidgetTester t, double g, double y) {
  t.view.physicalSize = Size(g, y);
  t.view.devicePixelRatio = 1.0;
  addTearDown(t.view.resetPhysicalSize);
  addTearDown(t.view.resetDevicePixelRatio);
}

void _ayarla(WidgetTester t, {required double yazi, required bool koyu, bool hareketAz = false}) {
  t.platformDispatcher.textScaleFactorTestValue = yazi;
  t.platformDispatcher.platformBrightnessTestValue = koyu ? Brightness.dark : Brightness.light;
  if (hareketAz) t.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(disableAnimations: true);
  addTearDown(t.platformDispatcher.clearAllTestValues);
}

/// pumpAndSettle sonsuz animasyonda (yükleme çubuğu vb.) asla bitmez ve testi 10 dk asar; sınırlı sürede ilerletir.
Future<void> _bekle(WidgetTester t) async {
  for (var i = 0; i < 14; i++) {
    await t.pump(const Duration(milliseconds: 150));
  }
}

/// Çizim hatalarını (taşma dahil) tek tek ve hangi widget'ın yol açtığıyla toplar; test ilk hatada durmaz.
class _Toplayici {
  final List<String> bulgular = [];
  String nerede = '';
  void Function(FlutterErrorDetails)? _eski;
  void baslat() {
    _eski = FlutterError.onError;
    FlutterError.onError = (d) {
      final satirlar = d.toString().split('\n');
      final ilk = satirlar.firstWhere((e) => e.trim().isNotEmpty, orElse: () => '');
      final i = satirlar.indexWhere((e) => e.contains('relevant error-causing widget'));
      final kim = i >= 0 && i + 1 < satirlar.length ? satirlar[i + 1].trim() : '';
      final dosya = RegExp(r'lib/[a-z_/]+\.dart:\d+').firstMatch(d.toString())?.group(0) ?? '';
      final kayit = '[$nerede] ${ilk.replaceAll(RegExp(r'^[═╞╡ ]+'), '').trim()} | $kim $dosya';
      if (!bulgular.contains(kayit)) bulgular.add(kayit);
    };
  }

  void bitir() => FlutterError.onError = _eski;
}

void main() {
  for (final g in [320.0, 390.0]) {
    for (final yazi in [1.5, 2.0]) {
      for (final koyu in [false, true]) {
        final et = '${g.toInt()} px · yazı ×$yazi · ${koyu ? 'koyu' : 'açık'}';
        testWidgets('DENETİM giriş akışı taşmadan çizilir ($et)', (t) async {
          _ekran(t, g, 640);
          _ayarla(t, yazi: yazi, koyu: koyu);
          final top = _Toplayici()..baslat();
          final bul = top.bulgular;
          try {
          void kontrol(String nerede) {
            t.takeException();
            top.nerede = nerede;
          }

          final s = SahteSunucu(), m = _model(s);
          await m.baslat();
          await t.pumpWidget(AkeUygulamasi(model: m));
          await _bekle(t);
          kontrol('karşılama');
          final cta = find.text('Ücretsiz başla');
          final r = t.getRect(cta);
          if (r.bottom > 640 || r.top < 0) debugPrint('BİLGİ [karşılama] "Ücretsiz başla" düğmesi ekranın dışında (${r.top.round()}–${r.bottom.round()} / 640 px)');
          await t.ensureVisible(cta);
          await t.tap(cta);
          await t.pump();
          await t.pump(const Duration(milliseconds: 300));
          kontrol('e-posta formu');
          await t.enterText(find.byType(TextField), 'ogrenci@ornek.com');
          t.view.viewInsets = const FakeViewPadding(bottom: 300); // klavye açık
          addTearDown(t.view.resetViewInsets);
          await _bekle(t);
          kontrol('e-posta formu + klavye');
          t.view.resetViewInsets();
          await t.tap(find.text('Giriş kodu gönder'));
          await _bekle(t);
          kontrol('kod formu');
          t.view.viewInsets = const FakeViewPadding(bottom: 300);
          await _bekle(t);
          kontrol('kod formu + klavye');
          t.view.resetViewInsets();
          await t.enterText(find.byType(TextField), '00000000');
          // 8 hane girilince uygulama kendiliğinden doğrulayabilir; düğme kaybolduysa basılmaz.
          if (find.text('Giriş yap').evaluate().isNotEmpty) await t.tap(find.text('Giriş yap'));
          await _bekle(t);
          kontrol('yanlış kod hatası');
          } catch (e) {
            bul.add('[${top.nerede}] TEST İSTİSNASI (akış ilerlemedi; alan sayısı: ${find.byType(TextField).evaluate().length}): ${e.toString().split('\n').first}');
          } finally {
            top.bitir(); // çerçeve, testin sonunda onError'ın eski hâline döndüğünü ister
          }
          expect(bul, isEmpty, reason: bul.join('\n'));
        });

        testWidgets('DENETİM uygulama ekranları taşmadan çizilir ($et)', (t) async {
          _ekran(t, g, 780);
          _ayarla(t, yazi: yazi, koyu: koyu);
          final top = _Toplayici()..baslat();
          final bul = top.bulgular;
          try {
          Future<void> kontrol(String nerede) async {
            top.nerede = nerede;
            await _bekle(t);
            t.takeException();
          }

          final s = SahteSunucu()..ilerlemeler['u1'] = {'mat|Sayılar': [7, 3, 0], 'fiz|Optik': [2, 8, 0]};
          final m = _model(s, anahtar: SahteSunucu.anahtar);
          await m.baslat();
          await t.pumpWidget(AkeUygulamasi(model: m));
          await kontrol('ana sayfa');
          for (final (i, ad) in [(1, 'soru çöz'), (2, 'deneme'), (3, 'AI kapısı'), (4, 'menü')]) {
            m.sekmeGit(i);
            await kontrol(ad);
          }
          for (final p in MenuSayfasi.values) {
            m.menuyeGit(p);
            await kontrol('menü/${p.name}');
          }
          s.paketli = true; // AI sohbeti ve paketli Paketler
          m.sekmeGit(3);
          await kontrol('AI sohbeti');
          m.menuyeGit(MenuSayfasi.paket);
          await kontrol('paketler (paketli)');
          } catch (e) {
            bul.add('[${top.nerede}] TEST İSTİSNASI (akış ilerlemedi): ${e.toString().split('\n').first}');
          } finally {
            top.bitir(); // çerçeve, testin sonunda onError'ın eski hâline döndüğünü ister
          }
          expect(bul, isEmpty, reason: bul.join('\n'));
        });
      }
    }
  }

  testWidgets('DENETİM hareketi azalt açıkken tüm sekmeler çizilir', (t) async {
    _ekran(t, 390, 780);
    _ayarla(t, yazi: 1.0, koyu: false, hareketAz: true);
    final s = SahteSunucu();
    final m = _model(s, anahtar: SahteSunucu.anahtar);
    await m.baslat();
    await t.pumpWidget(AkeUygulamasi(model: m));
    await _bekle(t);
    for (var i = 0; i < 5; i++) {
      m.sekmeGit(i);
      await _bekle(t);
    }
    expect(t.takeException(), isNull);
  });
}
