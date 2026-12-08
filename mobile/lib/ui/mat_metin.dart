import 'package:flutter/material.dart';

/// Soru, şık ve açıklamalardaki sade matematik işaretlemesi (web'deki `fq` ile aynı dil):
///   x^{2} üst simge · a_{n} alt simge · √{3} kök (radikand üstü çizili) · **kalın** · satır başında "* " madde.
/// Metin Unicode'a "çevrilmez" (x^{y+1} gibi ifadeler harf/işaret kaybetmesin): simgeler küçük, kaydırılmış gerçek metin olarak çizilir;
/// ayrıştırma KAYIPSIZDIR (matKaynak(matAyristir(s)) == s, madde işareti hariç) ve testle kilitlidir. Kesirler (a)/(b) olduğu gibi kalır.
enum MatTur { duz, ust, alt, kok, kalin }

class MatParca {
  final MatTur tur;
  final String metin; // yalnız duz için
  final List<MatParca> cocuk; // ust / alt / kok / kalin için
  const MatParca.duz(this.metin)
      : tur = MatTur.duz,
        cocuk = const [];
  const MatParca.kap(this.tur, this.cocuk) : metin = '';
}

final RegExp _maddeRe = RegExp(r'(^|\n)\* ');

/// İşaretleme var mı? (yoksa sade Text kullanılır; mevcut davranış ve testler aynı kalır)
bool matIsaretliMi(String s) =>
    s.contains('^{') || s.contains('_{') || s.contains('√{') || s.contains('**') || _maddeRe.hasMatch(s);

const _matL = 'A-Za-zÇĞİÖŞÜçğıöşüâÂ';
const _eks = '\u2212';

/// Düz yazılmış üst/alt simge ve kökü (x^2, 10^-5, t_çıkış, √(…), √400), kaynak metni DEĞİŞTİRMEDEN, yalnız görünüm için süslü parantezli
/// işaretlemeye çevirir. Web'deki `matOn` ile AYNI kuraldır; ortak test verisi: tests/fixtures/mat-on.json (iki taraf da aynı dosyayı sınar).
/// Belirsiz yazımlar (Pb2+, Cl-) bilerek dokunulmaz; zaten işaretli metin aynen kalır (yinelenebilir).
String matOn(String s) {
  if (!s.contains('^') && !s.contains('_') && !s.contains('√')) return s;
  s = s.replaceAllMapped(RegExp(r'\^\(([^()]*)\)'), (m) => '^{(${m[1]})}');
  s = s.replaceAllMapped(RegExp(r'\^(\d+)([+\-\u2212])(?=[\s.,;:)\]]|$)'), (m) => '^{${m[1]}${m[2] == '+' ? '+' : _eks}}');
  s = s.replaceAllMapped(RegExp(r'\^([\-\u2212]?\d+)'), (m) => '^{${m[1]!.replaceAll('-', _eks)}}');
  s = s.replaceAllMapped(RegExp('\\^([A-Za-z])(?![$_matL' '0-9_])'), (m) => '^{${m[1]}}');
  s = s.replaceAllMapped(RegExp('([$_matL' '0-9)\\]])_([$_matL' '0-9]+)'), (m) => '${m[1]}_{${m[2]}}');
  if (!s.contains('√')) return s;
  final o = StringBuffer();
  var i = 0;
  while (i < s.length) {
    if (s[i] == '√' && i + 1 < s.length && s[i + 1] == '(') {
      var d = 0;
      var j = -1;
      for (var k = i + 1; k < s.length; k++) {
        if (s[k] == '(') {
          d++;
        } else if (s[k] == ')') {
          d--;
          if (d == 0) {
            j = k;
            break;
          }
        }
      }
      if (j > 0) {
        o.write('√{${s.substring(i + 2, j)}}');
        i = j + 1;
        continue;
      }
    } else if (s[i] == '√') {
      final m = RegExp('^(\\d+|[A-Za-z](?![$_matL' '0-9_]))').firstMatch(s.substring(i + 1));
      if (m != null) {
        o.write('√{${m[1]}}');
        i += 1 + m[1]!.length;
        continue;
      }
    }
    o.write(s[i]);
    i++;
  }
  return o.toString();
}

List<MatParca> matAyristir(String s) => _ayristir(s.replaceAllMapped(_maddeRe, (m) => '${m[1]}• '));

int _kapanis(String s, int acik) {
  var d = 0;
  for (var k = acik; k < s.length; k++) {
    if (s[k] == '{') {
      d++;
    } else if (s[k] == '}') {
      d--;
      if (d == 0) return k;
    }
  }
  return -1;
}

List<MatParca> _ayristir(String s) {
  final out = <MatParca>[];
  final tampon = StringBuffer();
  void bosalt() {
    if (tampon.isNotEmpty) {
      out.add(MatParca.duz(tampon.toString()));
      tampon.clear();
    }
  }

  var i = 0;
  while (i < s.length) {
    if (s.startsWith('**', i)) {
      final j = s.indexOf('**', i + 2);
      if (j > i + 2) {
        bosalt();
        out.add(MatParca.kap(MatTur.kalin, _ayristir(s.substring(i + 2, j))));
        i = j + 2;
        continue;
      }
    }
    final c = s[i];
    if ((c == '^' || c == '_' || c == '√') && i + 1 < s.length && s[i + 1] == '{') {
      final j = _kapanis(s, i + 1);
      if (j > 0) {
        bosalt();
        final tur = c == '^' ? MatTur.ust : (c == '_' ? MatTur.alt : MatTur.kok);
        out.add(MatParca.kap(tur, _ayristir(s.substring(i + 2, j))));
        i = j + 1;
        continue;
      }
    }
    tampon.write(c);
    i++;
  }
  bosalt();
  return out;
}

/// Ayrıştırılmış ağacı yeniden işaretleme olarak yazar (kayıpsızlık testi için).
String matKaynak(List<MatParca> p) {
  final b = StringBuffer();
  for (final x in p) {
    switch (x.tur) {
      case MatTur.duz:
        b.write(x.metin);
      case MatTur.ust:
        b.write('^{${matKaynak(x.cocuk)}}');
      case MatTur.alt:
        b.write('_{${matKaynak(x.cocuk)}}');
      case MatTur.kok:
        b.write('√{${matKaynak(x.cocuk)}}');
      case MatTur.kalin:
        b.write('**${matKaynak(x.cocuk)}**');
    }
  }
  return b.toString();
}

/// Ekran okuyucu için okunuş: "x üzeri 2", "a alt n", "karekök 3". İşaret karakterleri (^ _ { }) okunmaz.
String matOkunus(String s) => _okunus(matAyristir(matOn(s))).replaceAll(RegExp(r'\s+'), ' ').trim();

String _okunus(List<MatParca> p) {
  final b = StringBuffer();
  for (final x in p) {
    switch (x.tur) {
      case MatTur.duz:
        b.write(x.metin);
      case MatTur.ust:
        b.write(' üzeri ${_okunus(x.cocuk)} ');
      case MatTur.alt:
        b.write(' alt ${_okunus(x.cocuk)} ');
      case MatTur.kok:
        final ic = _okunus(x.cocuk).trim();
        b.write(ic.contains(' ') ? ' karekök $ic, kök sonu ' : ' karekök $ic ');
      case MatTur.kalin:
        b.write(_okunus(x.cocuk));
    }
  }
  return b.toString();
}

List<InlineSpan> _spanlar(BuildContext context, List<MatParca> p, TextStyle stil) {
  final r = <InlineSpan>[];
  for (final x in p) {
    if (x.tur == MatTur.duz) {
      r.add(TextSpan(text: x.metin));
    } else if (x.tur == MatTur.kalin) {
      r.add(TextSpan(style: const TextStyle(fontWeight: FontWeight.w800), children: _spanlar(context, x.cocuk, stil)));
    } else if (x.tur == MatTur.kok) {
      r.add(TextSpan(children: [
        const TextSpan(text: '√'),
        TextSpan(style: const TextStyle(decoration: TextDecoration.overline), children: _spanlar(context, x.cocuk, stil)),
      ]));
    } else {
      final ust = x.tur == MatTur.ust;
      final boy = stil.fontSize ?? 14.0;
      final kucuk = stil.copyWith(fontSize: boy * 0.68, decoration: TextDecoration.none);
      // Kaydırma, yazı ölçeğiyle büyüyen gerçek boyuta göre hesaplanır (büyük yazıda simge yerinde kalır).
      final olcekli = MediaQuery.textScalerOf(context).scale(boy);
      r.add(WidgetSpan(
        alignment: PlaceholderAlignment.baseline,
        baseline: TextBaseline.alphabetic,
        child: Transform.translate(
          offset: Offset(0, ust ? -olcekli * 0.42 : olcekli * 0.2),
          child: Text.rich(TextSpan(style: kucuk, children: _spanlar(context, x.cocuk, kucuk)), softWrap: false),
        ),
      ));
    }
  }
  return r;
}

/// Matematik işaretlemeli metin. İşaretleme yoksa düz `Text` döner.
class MatMetin extends StatelessWidget {
  final String metin;
  final TextStyle? stil;
  final int? maxLines;
  final TextOverflow? overflow;
  const MatMetin(this.metin, {super.key, this.stil, this.maxLines, this.overflow});

  /// AkeSans/AkeSerif'te gerçek eksi işareti (U+2212) glifi yok; yedek yazı tipi olmayan ortamda boş görünüp "3x − 5" → "3x  5" okunuyordu
  /// (widget render'ında görüldü). Görünüm için kısa çizgi (U+2013, yazı tiplerinde var) kullanılır; ekran okuyucu etiketi özgün metinden gelir.
  static String _gorunum(String m) => m.replaceAll('\u2212', '\u2013');

  @override
  Widget build(BuildContext context) {
    final m = matOn(metin); // düz yazılmış üst/alt simge ve kök görünüm için işaretlemeye çevrilir; kaynak metin değişmez
    if (!matIsaretliMi(m)) return Text(_gorunum(metin), style: stil, maxLines: maxLines, overflow: overflow, semanticsLabel: metin.contains('\u2212') ? matOkunus(metin) : null);
    final temel = DefaultTextStyle.of(context).style.merge(stil);
    return Text.rich(
      TextSpan(style: temel, children: _spanlar(context, matAyristir(_gorunum(m)), temel)),
      maxLines: maxLines,
      overflow: overflow,
      semanticsLabel: matOkunus(metin),
    );
  }
}
