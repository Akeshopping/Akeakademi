// Sayfa Akışı kitapçığının altı yazılı sayfası: saydam zeminde mürekkep, 630×891. Çıktı GORSEL_DIZIN/kitap altına PNG yazılır; assets/kitap/*.webp bunlardan
// kayıpsız dönüştürülür. Soru metni ya da yazı tipi değişirse yeniden üretilir. Sorular tanıtım amaçlı örneklerdir, soru havuzuna girmez.
import 'dart:io';
import 'dart:ui' as ui;

import 'package:ake_akademi/ui/acilis_sahneleri.dart';
import 'package:ake_akademi/ui/tema.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'font_yukle.dart';

final String? _dizin = Platform.environment['GORSEL_DIZIN'];
const en = Kitapcik.en, boy = Kitapcik.boy;
const murekkep = Color(0xFF1F1E1B);
const roma = ['I', 'II', 'III', 'IV', 'V'];

ui.Image yap(int no, String ders, List<(String, List<String>, bool)> sorular) {
  final r = ui.PictureRecorder(), c = Canvas(r)..scale(Kitapcik.olcek);
  double yaz(String m, double x, double y, {double boyut = 15.5, bool serif = true, bool kalin = false, double gen = 320, bool saga = false}) {
    final p = TextPainter(
      text: TextSpan(text: m, style: TextStyle(fontFamily: serif ? AkeYazi.serif : AkeYazi.govde, fontFamilyFallback: serif ? AkeYazi.serifYedek : AkeYazi.yedek, fontSize: boyut, fontWeight: kalin ? FontWeight.w600 : FontWeight.w400, color: murekkep, height: 1.42)),
      textDirection: TextDirection.ltr,
    )..layout(maxWidth: gen);
    p.paint(c, Offset(saga ? x - p.width : x, y));
    final b = p.height;
    p.dispose();
    return b;
  }

  if (ders.isNotEmpty) {
    yaz(ders, 36, 32, boyut: 17, serif: false, kalin: true);
    yaz('$no', en - 36, 32, boyut: 17, serif: false, kalin: true, saga: true);
    c.drawRect(const Rect.fromLTWH(36, 62, en - 72, 1.2), Paint()..color = murekkep);
    var q = 80.0;
    for (final (i, (soru, siklar, sekil)) in sorular.indexed) {
      yaz('${(no - 1) * 2 + i + 1}.', 36, q, boyut: 15, serif: false, kalin: true);
      q += yaz(soru, 62, q) + 6;
      if (sekil) {
        final f = Paint()
          ..color = murekkep
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.5;
        c.drawPath(Path()..addPolygon([Offset(62, q + 84), Offset(62, q + 12), Offset(180, q + 84)], true), f);
        c.drawRect(Rect.fromLTWH(62, q + 74, 10, 10), f);
        yaz('9', 49, q + 38, boyut: 13);
        yaz('12', 112, q + 86, boyut: 13);
        q += 108;
      }
      for (final (j, z) in siklar.indexed) {
        yaz('${'ABCDE'[j]}) $z', 62 + (j % 3) * 104, q + (j ~/ 3) * 24, gen: 110);
      }
      q += 78;
    }
  }
  final resim = r.endRecording();
  final g = resim.toImageSync((en * Kitapcik.olcek).round(), (boy * Kitapcik.olcek).round());
  resim.dispose();
  return g;
}

void main() {
  testWidgets('kitapçık sayfaları', (t) async {
    await fontlariYukle();
    final sayfalar = <String, ui.Image Function()>{
      'sag-0': () => yap(1, 'Türkçe', [('Aşağıdaki cümlelerin hangisinde neden-sonuç ilişkisi vardır?', roma, false), ('Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?', roma, false)]),
      'sag-1': () => yap(2, 'Matematik', [('Dik kenarları 9 ve 12 olan üçgende hipotenüse ait yükseklik kaçtır?', const ['6', '6,8', '7,2', '7,5', '8'], true), ('log₂8 + log₃9 işleminin sonucu kaçtır?', const ['3', '4', '5', '6', '8'], false)]),
      'sag-2': () => yap(3, 'Fen Bilimleri', [('72 km/sa sabit hızla giden bir araç 10 saniyede kaç metre yol alır?', const ['72', '100', '200', '360', '720'], false), ('36 gram su kaç moldür?', const ['0,5', '1', '1,5', '2', '3'], false)]),
      'sol-0': () => yap(6, 'Sosyal Bilimler', [('Akdeniz ikliminin doğal bitki örtüsü aşağıdakilerden hangisidir?', const ['Bozkır', 'Maki', 'Çayır', 'Tundra', 'Savan'], false), ('“Düşünüyorum, öyleyse varım.” sözü hangi filozofa aittir?', const ['Platon', 'Descartes', 'Kant', 'Hume', 'Nietzsche'], false)]),
      'sol-1': () => yap(7, 'Türkçe', [('Aşağıdaki sözcüklerden hangisinin yazımı yanlıştır?', const ['herkes', 'yalnız', 'birçok', 'hiçbir', 'birşey'], false), ('Aşağıdaki cümlelerin hangisinde amaç-sonuç ilişkisi vardır?', roma, false)]),
      'sol-2': () => yap(8, 'Matematik', [('%20 indirimle 240 liraya satılan çantanın ilk fiyatı kaç liradır?', const ['260', '280', '288', '300', '320'], false), ('f(x) = x³ − 3x² + 2 için f′(2) kaçtır?', const ['−2', '0', '2', '4', '6'], false)]),
    };
    for (final e in sayfalar.entries) {
      await t.runAsync(() async {
        final png = await e.value().toByteData(format: ui.ImageByteFormat.png);
        File('$_dizin/kitap/${e.key}.png')
          ..createSync(recursive: true)
          ..writeAsBytesSync(png!.buffer.asUint8List());
      });
    }
  }, skip: _dizin == null);
}
