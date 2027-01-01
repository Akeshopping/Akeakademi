// Kaynak: tasarim-2.2/renk.py. python3 tasarim-2.2/sistem/ortak.py ile üretilir; elle düzenleme.
// Uygulamanın teması (tema.dart, palet.dart) renkleri yalnız buradan alır; web de aynı renk.py'den üretilir.
import 'dart:ui';

class AvluRenk {
  final Color zemin, kart, girinti, yukselen, murekkep, murekkep2, murekkep3, cizgi, cizgi2, cizgiGuclu, vurgu, dolgu, dolguUst, ilerleme, ilerlemeKenar, deko, secili, dersTr, dersMat, dersFen, dersSos, dersDil, dogru, yanlis, uyari;
  const AvluRenk({required this.zemin, required this.kart, required this.girinti, required this.yukselen, required this.murekkep, required this.murekkep2, required this.murekkep3, required this.cizgi, required this.cizgi2, required this.cizgiGuclu, required this.vurgu, required this.dolgu, required this.dolguUst, required this.ilerleme, required this.ilerlemeKenar, required this.deko, required this.secili, required this.dersTr, required this.dersMat, required this.dersFen, required this.dersSos, required this.dersDil, required this.dogru, required this.yanlis, required this.uyari});
}

/// Kayıtlı tercih anahtarı → (ad, açık, koyu). Anahtarlar eski sürümle aynıdır; öğrencinin seçimi silinmez.
const Map<String, (String, AvluRenk, AvluRenk)> avluPaletleri = {
  'mercan': (
    'Baskı Kırmızısı',
    AvluRenk(zemin: Color(0xFFF5F5F3), kart: Color(0xFFFDFDFC), girinti: Color(0xFFEAEAE7), yukselen: Color(0xFFFFFFFF), murekkep: Color(0xFF1C1B1A), murekkep2: Color(0xFF4F4D4A), murekkep3: Color(0xFF5F5C59), cizgi: Color(0xFFD8D7D3), cizgi2: Color(0xFFE5E4E1), cizgiGuclu: Color(0xFF83807B), vurgu: Color(0xFFB92E1D), dolgu: Color(0xFFC6382B), dolguUst: Color(0xFFFFFFFF), ilerleme: Color(0xFFC6382B), ilerlemeKenar: Color(0xFFC6382B), deko: Color(0xFFC6382B), secili: Color(0xFFEFDEDB), dersTr: Color(0xFF75507F), dersMat: Color(0xFF3A6088), dersFen: Color(0xFF2F6F61), dersSos: Color(0xFF7A5B1E), dersDil: Color(0xFF97476A), dogru: Color(0xFF3F6B4A), yanlis: Color(0xFF97204F), uyari: Color(0xFF7E4C08)),
    AvluRenk(zemin: Color(0xFF151515), kart: Color(0xFF1D1D1C), girinti: Color(0xFF252423), yukselen: Color(0xFF2D2C2A), murekkep: Color(0xFFEDECE9), murekkep2: Color(0xFFBCB9B4), murekkep3: Color(0xFF9F9B95), cizgi: Color(0xFF383735), cizgi2: Color(0xFF2A2928), cizgiGuclu: Color(0xFF7D7973), vurgu: Color(0xFFFF8066), dolgu: Color(0xFFFF8066), dolguUst: Color(0xFF151515), ilerleme: Color(0xFFFF8066), ilerlemeKenar: Color(0xFFFF8066), deko: Color(0xFFFF8066), secili: Color(0xFF3D2723), dersTr: Color(0xFFC5A3CF), dersMat: Color(0xFF94B7DA), dersFen: Color(0xFF86C3B2), dersSos: Color(0xFFD2B071), dersDil: Color(0xFFE0A0BD), dogru: Color(0xFF93C09C), yanlis: Color(0xFFF29AB4), uyari: Color(0xFFE2B46A)),
  ),
  'lavanta': (
    'Çini Mavisi',
    AvluRenk(zemin: Color(0xFFF2F4F7), kart: Color(0xFFFCFDFE), girinti: Color(0xFFE5E9EE), yukselen: Color(0xFFFFFFFF), murekkep: Color(0xFF171B21), murekkep2: Color(0xFF47505C), murekkep3: Color(0xFF576070), cizgi: Color(0xFFD2D9E1), cizgi2: Color(0xFFE0E6EC), cizgiGuclu: Color(0xFF76818F), vurgu: Color(0xFF205DCE), dolgu: Color(0xFF205DCE), dolguUst: Color(0xFFFFFFFF), ilerleme: Color(0xFF205DCE), ilerlemeKenar: Color(0xFF205DCE), deko: Color(0xFF205DCE), secili: Color(0xFFD7E0F2), dersTr: Color(0xFF75507F), dersMat: Color(0xFF3A6088), dersFen: Color(0xFF2F6F61), dersSos: Color(0xFF7A5B1E), dersDil: Color(0xFF97476A), dogru: Color(0xFF3F6B4A), yanlis: Color(0xFF97204F), uyari: Color(0xFF7E4C08)),
    AvluRenk(zemin: Color(0xFF11151B), kart: Color(0xFF191E26), girinti: Color(0xFF20262F), yukselen: Color(0xFF29303B), murekkep: Color(0xFFE8ECF2), murekkep2: Color(0xFFB3BCC9), murekkep3: Color(0xFF95A0B0), cizgi: Color(0xFF323B47), cizgi2: Color(0xFF252C36), cizgiGuclu: Color(0xFF727E8F), vurgu: Color(0xFF76A8FF), dolgu: Color(0xFF76A8FF), dolguUst: Color(0xFF11151B), ilerleme: Color(0xFF76A8FF), ilerlemeKenar: Color(0xFF76A8FF), deko: Color(0xFF76A8FF), secili: Color(0xFF222E42), dersTr: Color(0xFFC5A3CF), dersMat: Color(0xFF94B7DA), dersFen: Color(0xFF86C3B2), dersSos: Color(0xFFD2B071), dersDil: Color(0xFFE0A0BD), dogru: Color(0xFF93C09C), yanlis: Color(0xFFF29AB4), uyari: Color(0xFFE2B46A)),
  ),
  'zumrut': (
    'Sedir Yeşili',
    AvluRenk(zemin: Color(0xFFF2F5F1), kart: Color(0xFFFBFDFA), girinti: Color(0xFFE4E9E2), yukselen: Color(0xFFFFFFFF), murekkep: Color(0xFF191F1B), murekkep2: Color(0xFF48524B), murekkep3: Color(0xFF56625A), cizgi: Color(0xFFD1D9D0), cizgi2: Color(0xFFDFE6DD), cizgiGuclu: Color(0xFF76847A), vurgu: Color(0xFF157448), dolgu: Color(0xFF157448), dolguUst: Color(0xFFFFFFFF), ilerleme: Color(0xFF157448), ilerlemeKenar: Color(0xFF157448), deko: Color(0xFF157448), secili: Color(0xFFDAE7DE), dersTr: Color(0xFF75507F), dersMat: Color(0xFF3A6088), dersFen: Color(0xFF2F6F61), dersSos: Color(0xFF7A5B1E), dersDil: Color(0xFF97476A), dogru: Color(0xFF3F6B4A), yanlis: Color(0xFF97204F), uyari: Color(0xFF7E4C08)),
    AvluRenk(zemin: Color(0xFF121714), kart: Color(0xFF1A201C), girinti: Color(0xFF202823), yukselen: Color(0xFF28312B), murekkep: Color(0xFFE8EEE9), murekkep2: Color(0xFFB2BEB5), murekkep3: Color(0xFF96A49A), cizgi: Color(0xFF323C35), cizgi2: Color(0xFF252D28), cizgiGuclu: Color(0xFF728177), vurgu: Color(0xFF62D39A), dolgu: Color(0xFF62D39A), dolguUst: Color(0xFF121714), ilerleme: Color(0xFF62D39A), ilerlemeKenar: Color(0xFF62D39A), deko: Color(0xFF62D39A), secili: Color(0xFF1E3328), dersTr: Color(0xFFC5A3CF), dersMat: Color(0xFF94B7DA), dersFen: Color(0xFF86C3B2), dersSos: Color(0xFFD2B071), dersDil: Color(0xFFE0A0BD), dogru: Color(0xFF93C09C), yanlis: Color(0xFFF29AB4), uyari: Color(0xFFE2B46A)),
  ),
  'bakir': (
    'Safran',
    AvluRenk(zemin: Color(0xFFF8F6EF), kart: Color(0xFFFDFCF8), girinti: Color(0xFFECE8DC), yukselen: Color(0xFFFFFFFF), murekkep: Color(0xFF201D16), murekkep2: Color(0xFF544E41), murekkep3: Color(0xFF655E4F), cizgi: Color(0xFFDCD6C6), cizgi2: Color(0xFFE9E4D7), cizgiGuclu: Color(0xFF887F6B), vurgu: Color(0xFF875104), dolgu: Color(0xFFF4AB23), dolguUst: Color(0xFF241B06), ilerleme: Color(0xFFF4AB23), ilerlemeKenar: Color(0xFF875104), deko: Color(0xFFB87A0A), secili: Color(0xFFF7E1B6), dersTr: Color(0xFF75507F), dersMat: Color(0xFF3A6088), dersFen: Color(0xFF2F6F61), dersSos: Color(0xFF7A5B1E), dersDil: Color(0xFF97476A), dogru: Color(0xFF3F6B4A), yanlis: Color(0xFF97204F), uyari: Color(0xFF7E4C08)),
    AvluRenk(zemin: Color(0xFF171512), kart: Color(0xFF201D18), girinti: Color(0xFF28241D), yukselen: Color(0xFF312C23), murekkep: Color(0xFFF0ECE2), murekkep2: Color(0xFFC2BAA8), murekkep3: Color(0xFFA69D89), cizgi: Color(0xFF3B362B), cizgi2: Color(0xFF2B2720), cizgiGuclu: Color(0xFF83796A), vurgu: Color(0xFFFFC048), dolgu: Color(0xFFFFC048), dolguUst: Color(0xFF171512), ilerleme: Color(0xFFFFC048), ilerlemeKenar: Color(0xFFFFC048), deko: Color(0xFFFFC048), secili: Color(0xFF3A2F1A), dersTr: Color(0xFFC5A3CF), dersMat: Color(0xFF94B7DA), dersFen: Color(0xFF86C3B2), dersSos: Color(0xFFD2B071), dersDil: Color(0xFFE0A0BD), dogru: Color(0xFF93C09C), yanlis: Color(0xFFF29AB4), uyari: Color(0xFFE2B46A)),
  ),
};

/// Temadan bağımsız koyu yüzey (web: --ink-fixed, --ink-lift, --on-dark*). Yalnız açılış sahnesi ve paylaşım görseli kullanır.
class AvluSabit {
  AvluSabit._();
  static const Color zemin = Color(0xFF151515);
  static const Color yukselen = Color(0xFF2D2C2A);
  static const Color yazi = Color(0xFFEDECE9);
  static const Color yazi2 = Color(0xFFBCB9B4);
  static const Color yazi3 = Color(0xFF9F9B95);
}
