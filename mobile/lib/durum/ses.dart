import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_tts/flutter_tts.dart';

import '../veri/ses_metni.dart';

/// Telefonun kendi ses motoru. Testlerde sahtesi verilir.
abstract class SesMotoru {
  Future<List<Map<String, String>>> sesler();
  /// Metni bu sesle okur; okuma bitince ya da durdurulunca tamamlanır. Ses seçilemezse false döner ve hiçbir şey okunmaz.
  Future<bool> oku(String metin, Map<String, String> ses);
  Future<void> dur();
}

class CihazSesMotoru implements SesMotoru {
  FlutterTts? _t;
  Future<FlutterTts> _hazir() async {
    final v = _t;
    if (v != null) return v;
    final t = FlutterTts();
    await t.awaitSpeakCompletion(true);
    return _t = t;
  }

  @override
  Future<List<Map<String, String>>> sesler() async {
    final l = await (await _hazir()).getVoices;
    return [
      if (l is List)
        for (final e in l)
          if (e is Map) {for (final a in e.entries) '${a.key}': '${a.value}'},
    ];
  }

  @override
  Future<bool> oku(String metin, Map<String, String> ses) async {
    final t = await _hazir();
    final ok = await t.setVoice({for (final k in const ['name', 'locale', 'identifier']) if (ses[k] != null) k: ses[k]!});
    if (ok != 1 && ok != true) return false;
    await t.speak(metin);
    return true;
  }

  @override
  Future<void> dur() async => (await _hazir()).stop();
}

/// Yalnız ÇEVRİMDIŞI çalışan ses: Android bazı seslerde metni internete gönderir (`network_required`), onlar hiçbir zaman seçilmez; inmemiş ses de seçilmez.
Map<String, String>? cevrimdisiSes(List<Map<String, String>> l, String dil) {
  final u = [
    for (final s in l)
      if ((s['locale'] ?? '').toLowerCase().replaceAll('_', '-').split('-').first == dil && s['network_required'] != '1' && !(s['features'] ?? '').contains('notInstalled')) s,
  ];
  if (u.isEmpty) return null;
  const sira = ['premium', 'very high', 'enhanced', 'high', 'normal', 'default', 'low', 'very low'];
  int puan(Map<String, String> s) {
    final i = sira.indexOf((s['quality'] ?? '').toLowerCase());
    return i < 0 ? sira.length : i;
  }

  u.sort((a, b) => puan(a) != puan(b) ? puan(a).compareTo(puan(b)) : (a['name'] ?? '').compareTo(b['name'] ?? ''));
  return u.first;
}

enum SesSonucu { okundu, sesYok, hata }

/// Sesli okuma durumu. Aynı anda tek metin okunur; uygulama arkaya geçince susar. Metin cihazdan çıkmaz, hesaba bir şey yazılmaz.
class SesOkuyucu extends ChangeNotifier with WidgetsBindingObserver {
  final SesMotoru motor;
  SesOkuyucu(this.motor) {
    WidgetsBinding.instance.addObserver(this);
  }

  String? okunan; // o anda okunan metnin anahtarı
  int _nesil = 0;

  Future<Map<String, String>?> ses(String dil) async => cevrimdisiSes(await motor.sesler(), dil);

  /// Aynı düğmeye ikinci dokunuş durdurur.
  Future<SesSonucu> oku(String anahtar, String metin, {String dil = 'tr'}) async {
    if (okunan == anahtar) {
      await dur();
      return SesSonucu.okundu;
    }
    if (okunan != null) await dur();
    final n = ++_nesil;
    try {
      final s = await ses(dil);
      if (n != _nesil) return SesSonucu.okundu;
      if (s == null) return SesSonucu.sesYok;
      okunan = anahtar;
      notifyListeners();
      for (final p in sesParcalari(metin)) {
        if (n != _nesil) return SesSonucu.okundu;
        if (!await motor.oku(p, s)) return SesSonucu.hata;
      }
      return SesSonucu.okundu;
    } catch (_) {
      return SesSonucu.hata;
    } finally {
      if (n == _nesil && okunan != null) {
        okunan = null;
        notifyListeners();
      }
    }
  }

  Future<void> dur() async {
    _nesil++;
    if (okunan == null) return;
    okunan = null;
    notifyListeners();
    try {
      await motor.dur();
    } catch (_) {}
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.paused || state == AppLifecycleState.hidden || state == AppLifecycleState.detached) dur();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    dur();
    super.dispose();
  }
}
