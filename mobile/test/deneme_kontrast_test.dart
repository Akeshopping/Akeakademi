// DENEME (Flutter) · KONTRAST: Deneme ekranının gerçekten kullandığı metin/ikon/kenar renk ÇİFTLERİ, açık ve koyu temada.
// Kanıt sınıfı: tasarım belirteçleri (token) üzerinden WCAG oranı; ekran pikseli ölçümü DEĞİL. Berrak (cam) yüzeyde kenar/zemin alfa ile
// karışır; o durum widget görüntülerinde gözle ve web Chromium ölçümünde (tests/deneme-kontrast-web.mjs) ayrıca bakılır.
import 'package:ake_akademi/ui/tema.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

double _oran(Color a, Color b) {
  final x = a.computeLuminance(), y = b.computeLuminance();
  return (x > y ? x + 0.05 : y + 0.05) / (x > y ? y + 0.05 : x + 0.05);
}

Color _ustune(Color on, Color alt) => Color.alphaBlend(on, alt);

void main() {
  for (final (ad, t) in [('açık', AkeTok.acik), ('koyu', AkeTok.koyuTema)]) {
    test('Deneme metin kontrastı ≥ 4.5 · $ad tema', () {
      final yuzeyler = {'kağıt': t.kagit, 'kart': t.kart, 'girinti(seçili şık)': t.girinti};
      for (final e in yuzeyler.entries) {
        expect(_oran(t.murekkep, e.value), greaterThanOrEqualTo(4.5), reason: 'mürekkep / ${e.key}');
        expect(_oran(t.murekkep2, e.value), greaterThanOrEqualTo(4.5), reason: 'mürekkep2 / ${e.key}');
        expect(_oran(t.murekkep3, e.value), greaterThanOrEqualTo(4.5), reason: 'mürekkep3 / ${e.key}');
      }
      expect(_oran(t.mercan, t.kart), greaterThanOrEqualTo(4.5), reason: 'bağlantı düğmeleri (Sıradaki boş soru, Denemeyi bitir) / kart');
      expect(_oran(t.mercanUstu, t.mercan), greaterThanOrEqualTo(4.5), reason: 'ana düğme metni / mercan');
      expect(_oran(t.murekkep, _ustune(t.mercanYumusak, t.kart)), greaterThanOrEqualTo(4.5), reason: 'cevaplanmış palet kutusu');
      expect(_oran(t.uyari, _ustune(t.uyariZemin, t.kart)), greaterThanOrEqualTo(4.5), reason: 'hata kutusu');
      expect(_oran(t.dogru, _ustune(t.dogruZemin, t.kart)), greaterThanOrEqualTo(4.5), reason: 'doğru satırı');
      expect(_oran(t.yanlis, _ustune(t.yanlisZemin, t.kart)), greaterThanOrEqualTo(4.5), reason: 'yanlış satırı');
    });

    test('Deneme süre kutusu (üst çubuk, son 5 dk dahil) · $ad tema', () {
      final hap = _ustune(Colors.white.withValues(alpha: 0.08), t.ustCubuk);
      expect(_oran(AkeTok.porselen, hap), greaterThanOrEqualTo(4.5), reason: 'normal süre');
      expect(_oran(t.mercanAcik, hap), greaterThanOrEqualTo(4.5), reason: 'son 5 dk süre metni');
      expect(_oran(t.mercanAcik, hap), greaterThanOrEqualTo(3.0), reason: 'son 5 dk kum saati simgesi');
      expect(_oran(t.ustMetin, t.ustCubuk), greaterThanOrEqualTo(4.5), reason: 'başlık');
    });

    test('Deneme etkileşim kenarları ve simgeler ≥ 3:1 · $ad tema (şık, palet, süzgeç, araç düğmeleri, işaret bayrağı)', () {
      for (final yuzey in [t.kart, t.kagit]) {
        expect(_oran(t.cizgiGuclu, yuzey), greaterThanOrEqualTo(3.0), reason: 'cizgiGuclu / yüzey');
      }
      expect(_oran(t.murekkep, t.kart), greaterThanOrEqualTo(3.0), reason: 'seçili kenar / işaret bayrağı');
      expect(_oran(t.mercan, t.kart), greaterThanOrEqualTo(3.0), reason: 'cevaplanmış palet kenarı');
    });
  }
}
