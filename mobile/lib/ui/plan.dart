import 'dart:math';

import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/api.dart';
import '../veri/hesap_verisi.dart';
import '../veri/katalog.dart';
import 'odak.dart';
import 'ortak.dart';
import 'tema.dart';

/// Haftalık planın bir görevi (web ile aynı alanlar: id, day 0=Pazartesi, text ≤140, s ders, min 0–600, done).
class GorevKaydi {
  final String id;
  final int gun;
  final String metin;
  final String ders;
  final int dakika;
  final bool bitti;
  const GorevKaydi({required this.id, required this.gun, required this.metin, required this.ders, required this.dakika, required this.bitti});

  GorevKaydi kopya({bool? bitti}) => GorevKaydi(id: id, gun: gun, metin: metin, ders: ders, dakika: dakika, bitti: bitti ?? this.bitti);

  Map<String, dynamic> json() => {'id': id, 'day': gun, 'text': metin, 's': ders, 'min': dakika, 'done': bitti};

  static GorevKaydi? ham(Object? v, int sira) {
    if (v is! Map) return null;
    final m = Map<String, dynamic>.from(v);
    final metin = '${m['text'] ?? ''}'.trim();
    if (metin.isEmpty) return null;
    int i(Object? x) => x is num ? x.toInt() : 0;
    final id = '${m['id'] ?? ''}'.isEmpty ? 'g$sira' : '${m['id']}';
    return GorevKaydi(id: id, gun: i(m['day']).clamp(0, 6).toInt(), metin: metin, ders: '${m['s'] ?? ''}', dakika: i(m['min']).clamp(0, 600).toInt(), bitti: m['done'] == true);
  }
}

String yeniGorevKimligi([Random? r]) {
  final rnd = r ?? Random.secure();
  const h = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return 'm${DateTime.now().millisecondsSinceEpoch.toRadixString(36)}${List.generate(5, (_) => h[rnd.nextInt(h.length)]).join()}';
}

/// Planı sunucu belgesi + sürümle okur, görev listesini değiştirir ve KOŞULLU yazar (409'da yeniden okuyup bir kez daha dener).
/// Belgedeki bilinmeyen alanlar korunur; `stats` hiç dokunulmaz.
class PlanDeposu {
  final AkeApi api;
  PlanDeposu(this.api);

  Future<(Map<String, dynamic>, int)> oku() async {
    final (belge, surum, _) = await okuTam(DateTime.now());
    return (belge, surum);
  }

  /// Plan belgesi + sürümü + hesaptaki bugünkü odak dakikası (aynı istekte okunur).
  Future<(Map<String, dynamic>, int, int)> okuTam(DateTime simdi) async {
    final (alanlar, u) = await api.veriOkuSurumlu();
    // Sitenin belge biçimi: {_u, plan: {tasks: [...]}} (AREA.plan = ["plan"]).
    final doc = alanlar['plan'] is Map ? alanlar['plan'] as Map : const {};
    final belge = doc['plan'] is Map ? Map<String, dynamic>.from(doc['plan'] as Map) : <String, dynamic>{};
    final fm = HesapVerisi.alanlardan(alanlar).bugun(simdi).odakDk;
    return (belge, u['plan'] ?? 0, fm);
  }

  static List<GorevKaydi> gorevler(Map<String, dynamic> belge) {
    final l = belge['tasks'];
    final r = <GorevKaydi>[];
    if (l is List) {
      for (var i = 0; i < l.length; i++) {
        final g = GorevKaydi.ham(l[i], i);
        if (g != null) r.add(g);
      }
    }
    return r;
  }

  /// [degistir] güncel listeye uygulanır. Dönen: yazılan güncel liste.
  Future<List<GorevKaydi>> uygula(List<GorevKaydi> Function(List<GorevKaydi>) degistir) async {
    for (var deneme = 0; deneme < 3; deneme++) {
      final (belge, surum) = await oku();
      final yeni = degistir(gorevler(belge));
      final gonder = Map<String, dynamic>.from(belge)..['tasks'] = yeni.map((g) => g.json()).toList();
      try {
        await api.veriYaz('plan', {'plan': gonder}, surum);
        return yeni;
      } on ApiHata catch (e) {
        if (e.tur == HataTuru.cakisma && e.kod == 'eski' && deneme < 2) continue; // araya başka yazma girdi: yeniden oku, uygula
        rethrow;
      }
    }
    throw const ApiHata(HataTuru.cakisma, kod: 'eski', mesaj: 'Plan başka bir cihazda değişiyor.');
  }
}

/// Plan: haftalık görevleri ekle, işaretle, sil, haftayı sıfırla (web ile aynı belge; sunucuya koşullu yazılır).
class PlanSekmesi extends StatefulWidget {
  final UygulamaModeli model;
  const PlanSekmesi({super.key, required this.model});
  @override
  State<PlanSekmesi> createState() => _PlanSekmesiState();
}

class _PlanSekmesiState extends State<PlanSekmesi> {
  late final PlanDeposu _depo = PlanDeposu(widget.model.api);
  List<GorevKaydi>? _liste;
  Object? _hata;
  bool _yukleniyor = true;
  int _bugunFm = 0; // hesaptaki bugünkü odak dakikası
  bool _kaydediliyor = false;
  String? _islemHatasi;
  int? _secili; // gün şeridinde seçili gün (null = bugün)

  @override
  void initState() {
    super.initState();
    _oku();
  }

  Future<void> _oku() async {
    setState(() {
      _yukleniyor = true;
      _hata = null;
    });
    try {
      await widget.model.senkron.bosalt();
      final (belge, _, fm) = await _depo.okuTam(widget.model.saat());
      if (!mounted) return;
      setState(() {
        _bugunFm = fm;
        _liste = PlanDeposu.gorevler(belge);
        _yukleniyor = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _hata = e;
        _yukleniyor = false;
      });
    }
  }

  Future<bool> _degistir(List<GorevKaydi> Function(List<GorevKaydi>) f) async {
    if (_kaydediliyor) return false;
    setState(() {
      _kaydediliyor = true;
      _islemHatasi = null;
    });
    try {
      final yeni = await _depo.uygula(f);
      if (mounted) setState(() => _liste = yeni);
      return true;
    } catch (e) {
      if (mounted) setState(() => _islemHatasi = 'Kaydedilemedi: ${hataMetni(e)}');
      return false;
    } finally {
      if (mounted) setState(() => _kaydediliyor = false);
    }
  }

  /// Silme hemen yazılır (sunucu davranışı aynı); yanlış dokunmaya karşı 6 sn "Geri al": aynı kimlik, gün, metin ve sıra geri yazılır.
  Future<void> _sil(String id) async {
    final liste = _liste;
    if (liste == null) return;
    final sira = liste.indexWhere((g) => g.id == id);
    if (sira < 0) return;
    final silinen = liste[sira];
    final ok = await _degistir((l) => l.where((x) => x.id != id).toList());
    if (!ok || !mounted) return;
    final m = ScaffoldMessenger.maybeOf(context);
    m?.hideCurrentSnackBar();
    m?.showSnackBar(SnackBar(
      key: const ValueKey('plan-silindi'),
      duration: const Duration(seconds: 6),
      content: Text('Görev silindi: ${silinen.metin}', maxLines: 2, overflow: TextOverflow.ellipsis),
      persist: false, // Flutter'ın yeni varsayılanı düğmeli bildirimi hiç kapatmıyor; açık kalınca soru ekranındaki Cevapla düğmesini örtüyordu
      action: SnackBarAction(
        label: 'Geri al',
        onPressed: () => _degistir((l) => l.any((x) => x.id == id) ? l : [...l.take(sira), silinen, ...l.skip(sira)]),
      ),
    ));
  }

  Future<void> _ekle([int? gun]) => _formla(gun ?? _secili ?? _bugunNo, null, (l, g) => [for (final x in l) if (x.id != g.id) x, g]);

  /// Düzenleme: aynı kimlik, aynı sıra, aynı "yapıldı" durumu; yalnız metin, gün, ders ve süre değişir (site ile aynı).
  /// Araya başka cihazdan yazma girdiyse güncel "yapıldı" durumu korunur; görev orada silinmişse geri diriltilmez.
  Future<void> _duzenle(GorevKaydi eski) =>
      _formla(eski.gun, eski, (l, g) => [for (final x in l) x.id == eski.id ? GorevKaydi(id: x.id, gun: g.gun, metin: g.metin, ders: g.ders, dakika: g.dakika, bitti: x.bitti) : x]);

  /// Kaydedilemezse (bağlantı yok) form yazılanlarla yeniden açılır: metin kaybolmaz. Kimlik aynı kaldığı için yanıtı kaybolmuş bir kayıt ikinci kez eklenmez.
  Future<void> _formla(int gun, GorevKaydi? eski, List<GorevKaydi> Function(List<GorevKaydi>, GorevKaydi) uygula) async {
    GorevKaydi? taslak;
    while (mounted) {
      final g = await showModalBottomSheet<GorevKaydi>(
        context: context,
        isScrollControlled: true,
        showDragHandle: true,
        builder: (_) => _GorevFormu(ilkGun: gun, eski: eski, taslak: taslak, hata: taslak == null ? null : _islemHatasi),
      );
      if (g == null || await _degistir((l) => uygula(l, g))) return;
      taslak = g;
    }
  }

  /// "Haftayı sıfırla": YALNIZ Plan ekranında, listede en az bir TAMAMLANMIŞ görev varken görünür (yoksa sıfırlanacak bir şey yok).
  /// Onaydan sonra yanlış dokunmaya karşı 6 sn "Geri al": sıfırlanan görevlerin "yapıldı" işareti aynı kimliklerle geri yazılır.
  Future<void> _sifirlaSor() async {
    final yapilan = {for (final g in _liste ?? const <GorevKaydi>[]) if (g.bitti) g.id};
    if (yapilan.isEmpty) return;
    final onay = await _onay('Hafta sıfırlansın mı?', '${yapilan.length} tamamlanan görev “yapılmadı” olur. Görevler silinmez. Hemen ardından geri alabilirsin.', 'Sıfırla');
    if (!onay) return;
    final ok = await _degistir((l) => [for (final g in l) g.kopya(bitti: false)]);
    if (!ok || !mounted) return;
    final m = ScaffoldMessenger.maybeOf(context);
    m?.hideCurrentSnackBar();
    m?.showSnackBar(SnackBar(
      key: const ValueKey('plan-sifirlandi'),
      duration: const Duration(seconds: 6),
      content: Text('Hafta sıfırlandı (${yapilan.length} görev)'),
      persist: false, // Flutter'ın yeni varsayılanı düğmeli bildirimi hiç kapatmıyor; açık kalınca soru ekranındaki Cevapla düğmesini örtüyordu
      action: SnackBarAction(
        label: 'Geri al',
        onPressed: () => _degistir((l) => [for (final g in l) yapilan.contains(g.id) ? g.kopya(bitti: true) : g]),
      ),
    ));
  }

  Future<void> _temizleSor() async {
    final onay = await _onay('Plan temizlensin mi?', 'Tüm görevler silinir. Bu işlem geri alınamaz.', 'Temizle');
    if (onay) await _degistir((_) => <GorevKaydi>[]);
  }

  Future<bool> _onay(String baslik, String metin, String dugme) async {
    final r = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: Text(baslik),
        content: Text(metin),
        actions: [
          TextButton(onPressed: () => Navigator.of(c).pop(false), child: const Text('Vazgeç')),
          TextButton(key: const ValueKey('plan-onay'), onPressed: () => Navigator.of(c).pop(true), child: Text(dugme)),
        ],
      ),
    );
    return r == true;
  }

  int get _bugunNo => widget.model.saat().weekday - 1;

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    if (_yukleniyor) return const Yukleniyor(metin: 'Planın getiriliyor…');
    if (_hata != null || _liste == null) {
      // GERÇEK boş plandan ayrı: burada plan okunamadı, "boş" demek yanlış olur.
      return DurumKutusu(
        key: const ValueKey('plan-hata'),
        simge: Icons.cloud_off,
        baslik: 'Plan getirilemedi',
        aciklama: '${hataMetni(_hata ?? 'x')}\nBu, planının boş olduğu anlamına gelmez; görevlerin kaybolmadı.',
        dugme: 'Tekrar dene',
        basinca: _oku,
      );
    }
    final liste = _liste!;
    final bugun = _bugunNo;
    final gun = _secili ?? bugun;
    // Büyük yazıda (≥1.5×) "Görev ekle" başlık satırında 48 dp'lik simge düğmesine döner (yazı küçültülmez, işlev kaybolmaz).
    final kompakt = MediaQuery.textScalerOf(context).scale(1.0) >= 1.5;
    final bitenSayi = liste.where((g) => g.bitti).length;
    // Seçili günden sonra: bugünden başlayan sıra; seçili gün ana kartta olduğu için tekrarlanmaz.
    final digerGunler = [for (var i = 0; i < 7; i++) (bugun + i) % 7].where((g) => g != gun && liste.any((p) => p.gun == g)).toList();
    final ekleSimge = Semantics(
      button: true,
      label: 'Görev ekle',
      child: ExcludeSemantics(
        child: Material(
          color: t.mercan,
          shape: const CircleBorder(),
          child: InkWell(
            key: const ValueKey('plan-ekle'),
            customBorder: const CircleBorder(),
            onTap: _kaydediliyor ? null : () => _ekle(gun),
            child: SizedBox(width: 48, height: 48, child: Icon(Icons.add_rounded, color: t.mercanUstu)),
          ),
        ),
      ),
    );
    final seritW = _GunSeridi(liste: liste, secili: gun, bugun: bugun, sec: (g) => setState(() => _secili = g == bugun ? null : g));
    final ust = <Widget>[
      if (!kompakt) Row(children: [
        // Başlık + sayaç tek satırda ölçeklenir (dar ekran/büyük yazıda harf harf kırılmaz, düğmeyi ezmez).
        Expanded(
          child: Align(
            alignment: Alignment.centerLeft,
            child: FittedBox(
              fit: BoxFit.scaleDown,
              alignment: Alignment.centerLeft,
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                const Text('Planım', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, height: 1.15)),
                if (liste.isNotEmpty) ...[const SizedBox(width: 10), Hap('$bitenSayi / ${liste.length}')],
              ]),
            ),
          ),
        ),
        const SizedBox(width: 8),
        AkeDugme('Görev ekle', key: const ValueKey('plan-ekle'), simge: Icons.add_rounded, kompakt: true, genis: false, basinca: _kaydediliyor ? null : () => _ekle(gun)),
      ]),
      if (_islemHatasi != null) ...[
        const SizedBox(height: 10),
        KartKutu(renk: t.uyariZemin, kenar: t.uyari, child: Text(_islemHatasi!, style: TextStyle(color: t.uyari))),
      ],
      if (!kompakt) ...[const SizedBox(height: 12), seritW],
      const SizedBox(height: 12),
    ];
    final sol = <Widget>[
      _GunKarti(
        gun: gun,
        bugunMu: gun == bugun,
        planBos: liste.isEmpty,
        gorevler: liste.where((p) => p.gun == gun).toList(),
        sonrakiGun: [for (var k = 1; k <= 7; k++) (gun + k) % 7].cast<int?>().firstWhere((d) => liste.any((p) => p.gun == d && !p.bitti), orElse: () => null),
        isaretle: (id, v) => _degistir((l) => [for (final x in l) x.id == id ? x.kopya(bitti: v) : x]),
        sil: _sil,
        duzenle: _duzenle,
        ekle: () => _ekle(gun),
        bugune: () => setState(() => _secili = null),
        mesgul: _kaydediliyor,
        kompaktUst: kompakt,
        ekleSimge: ekleSimge,
        serit: seritW,
      ),
      const SizedBox(height: 12),
      for (final g in digerGunler) ...[
        _Gun(
          gun: g,
          bugun: g == bugun,
          gorevler: liste.where((p) => p.gun == g).toList(),
          isaretle: (id, v) => _degistir((l) => [for (final x in l) x.id == id ? x.kopya(bitti: v) : x]),
          sil: _sil,
          duzenle: _duzenle,
          mesgul: _kaydediliyor,
        ),
        const SizedBox(height: 12),
      ],
    ];
    final sag = <Widget>[
      // Odak odası: görevlerden sonra, kompakt kart (büyük sayaç görevleri aşağı itmesin)
      OdakKarti(model: widget.model, hesapBugunDk: _bugunFm, kompakt: true, gorev: liste.where((g) => g.gun == bugun && !g.bitti).map((g) => g.metin).firstOrNull),
      const SizedBox(height: 14),
      if (liste.any((g) => g.bitti)) ...[
        // Alt alta, tam genişlik: yan yana iki yıkıcı düğme dar ekranda ve 2× yazıda yanlış dokunmaya açıktı.
        Semantics(
          hint: '${liste.where((g) => g.bitti).length} tamamlanan görev yapılmadı olur; hemen geri alınabilir',
          child: AkeDugme('Haftayı sıfırla', key: const ValueKey('plan-haftayi-sifirla'), tur: DugmeTuru.cizgili, basinca: _kaydediliyor ? null : _sifirlaSor),
        ),
        const SizedBox(height: 10),
      ],
      if (liste.isNotEmpty) ...[
        const SizedBox(height: 14), // temizleme, sıfırlamadan görsel olarak ayrı
        Semantics(
          hint: 'Bütün görevleri siler; geri alınamaz',
          child: AkeDugme('Planı temizle', key: const ValueKey('plan-temizle'), tur: DugmeTuru.cizgili, basinca: _kaydediliyor ? null : _temizleSor),
        ),
        const SizedBox(height: 12),
      ],
      Text('Haftalık görevlerin sitedeki planla aynıdır; burada ekleyip düzenleyebilir ve işaretleyebilirsin.', style: TextStyle(color: t.murekkep2, height: 1.4)),
      const SizedBox(height: 6),
      Text('AI ile plan hazırlama mobilde henüz yok.', style: TextStyle(color: t.murekkep2, fontSize: 12.5)),
    ];
    return RefreshIndicator(
      color: t.mercan,
      backgroundColor: t.kart,
      onRefresh: _oku,
      child: SayfaListesi(
        physics: const AlwaysScrollableScrollPhysics(),
        yatayUstAdet: ust.length + 1, // yatay menteşede: başlık + gün şeridi + gün kartı üst yarıda
        ust: ust,
        sol: sol,
        sag: sag,
      ),
    );
  }
}

const _kisaGun = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

/// Gün şeridi: 7 gün, her biri 48 dp+ dokunma alanı, görev sayısı/tamam durumu; seçili gün aşağıdaki ana kartta görünür.
class _GunSeridi extends StatelessWidget {
  final List<GorevKaydi> liste;
  final int secili;
  final int bugun;
  final void Function(int) sec;
  const _GunSeridi({required this.liste, required this.secili, required this.bugun, required this.sec});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return LayoutBuilder(builder: (context, k) {
      const ara = 4.0;
      // 7 gün tek satırda her biri ≥44 dp geniş olabiliyorsa tek satır; olamıyorsa (320 dp telefon, kapak) 4+3 iki satır (yazı küçülmez).
      final yediGen = (k.maxWidth - 6 * ara) / 7;
      final sutun = yediGen >= 44 ? 7 : 4;
      final gen = (k.maxWidth - (sutun - 1) * ara) / sutun;
      return Wrap(spacing: ara, runSpacing: ara, children: [
        for (var i = 0; i < 7; i++)
          Builder(builder: (context) {
            final ts = liste.where((g) => g.gun == i).toList();
            final dn = ts.where((g) => g.bitti).length;
            final on = i == secili;
            final durum = ts.isEmpty ? '–' : (dn == ts.length ? '✓' : '$dn/${ts.length}');
            final yazi = on ? t.kart : t.murekkep;
            return Semantics(
              button: true,
              selected: on,
              label: '${gunAdlari[i]}${i == bugun ? ', bugün' : ''}, ${ts.isEmpty ? 'görev yok' : '${ts.length} görev, $dn tamam'}',
              child: ExcludeSemantics(
                child: AkeDokun(
                  basinca: () => sec(i),
                  child: Container(
                    key: ValueKey('plan-gun-$i'),
                    width: gen,
                    constraints: const BoxConstraints(minHeight: 52),
                    padding: const EdgeInsets.symmetric(vertical: 6),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(color: on ? t.murekkep : t.kart, borderRadius: BorderRadius.circular(12), border: Border.all(color: on ? t.murekkep : (i == bugun ? t.mercan : t.cizgi), width: i == bugun && !on ? 1.6 : 1)),
                    child: FittedBox(
                      fit: BoxFit.scaleDown,
                      child: Column(mainAxisSize: MainAxisSize.min, children: [
                        Text(_kisaGun[i], style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: yazi)),
                        Text(durum, style: TextStyle(fontSize: 12, color: on ? t.kart : t.murekkep2)),
                      ]),
                    ),
                  ),
                ),
              ),
            );
          }),
      ]);
    });
  }
}

/// Seçili günün ana kartı: ilerleme, SIRADAKİ görev, yarım kalanlar, tamamlananlar; dört ayrı boş/bitti durumu.
class _GunKarti extends StatelessWidget {
  final int gun;
  final bool bugunMu;
  final bool planBos;
  final List<GorevKaydi> gorevler;
  final int? sonrakiGun;
  final void Function(String id, bool bitti) isaretle;
  final void Function(String id) sil;
  final void Function(GorevKaydi g) duzenle;
  final VoidCallback ekle;
  final VoidCallback bugune;
  final bool mesgul;
  /// Büyük yazı (≥1.5×): üst başlık satırı kalkar; Görev ekle bu kartın başlığında 48 dp simge, gün şeridi sıradaki görevin hemen altında.
  final bool kompaktUst;
  final Widget? ekleSimge;
  final Widget? serit;
  const _GunKarti({required this.gun, required this.bugunMu, required this.planBos, required this.gorevler, required this.sonrakiGun, required this.isaretle, required this.sil, required this.duzenle, required this.ekle, required this.bugune, required this.mesgul, this.kompaktUst = false, this.ekleSimge, this.serit});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final ad = bugunMu ? 'Bugün · ${gunAdlari[gun]}' : gunAdlari[gun];
    final bitti = gorevler.where((g) => g.bitti).toList();
    final yarim = gorevler.where((g) => !g.bitti).toList();
    final String durum = planBos ? 'bos' : (gorevler.isEmpty ? 'gun-bos' : (yarim.isEmpty ? 'tamam' : 'var'));
    // Wrap: dar ekran/büyük yazıda sayaç alt satıra iner; gün adı harf harf kırılmaz.
    final Widget baslik = kompaktUst
        ? Row(children: [
            Expanded(child: Text(ad, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700, height: 1.2))),
            if (ekleSimge != null) ekleSimge!,
          ])
        // Wrap: dar ekranda sayaç alt satıra iner; gün adı harf harf kırılmaz.
        : Wrap(spacing: 10, runSpacing: 6, crossAxisAlignment: WrapCrossAlignment.center, children: [
            Text(ad, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700, height: 1.2)),
            if (gorevler.isNotEmpty) Hap('${bitti.length}/${gorevler.length} tamam'),
          ]);
    final Widget seritKutu = (kompaktUst && serit != null) ? Padding(padding: const EdgeInsets.fromLTRB(0, 8, 6, 4), child: serit) : const SizedBox.shrink();
    final List<Widget> donus = bugunMu ? const <Widget>[] : [const SizedBox(height: 8), Align(alignment: Alignment.centerLeft, child: AkeDugme('Bugüne dön', key: const ValueKey('plan-bugune-don'), tur: DugmeTuru.cizgili, kompakt: true, genis: false, basinca: bugune))];
    Widget bosKutu(String b, String a, String dugme, Key anahtar) => Padding(
          padding: const EdgeInsets.only(top: 10),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(b, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
            const SizedBox(height: 4),
            Text(a, style: TextStyle(color: t.murekkep2, height: 1.4)),
            const SizedBox(height: 10),
            AkeDugme(dugme, key: anahtar, simge: Icons.add_rounded, kompakt: true, genis: false, basinca: mesgul ? null : ekle),
          ]),
        );
    return KartKutu(
      key: ValueKey('plan-hero-$durum'),
      kenar: bugunMu ? t.mercan : null,
      padding: const EdgeInsets.fromLTRB(16, 14, 10, 10),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Padding(padding: const EdgeInsets.only(right: 6), child: baslik),
        ...donus,
        if (planBos) ...[
          bosKutu('Henüz görevin yok', 'İlk görevini yaz; bugünün görevleri burada, sıradaki en üstte görünür.', 'İlk görevini ekle', const ValueKey('plan-ilk-gorev')),
          seritKutu,
        ] else if (gorevler.isEmpty) ...[
          bosKutu('${bugunMu ? 'Bugün' : gunAdlari[gun]} için görev yok', sonrakiGun != null ? 'Sıradaki görevin ${gunAdlari[sonrakiGun!]} günü.' : 'Bu günü boş bırakabilir ya da görev ekleyebilirsin.', 'Bu güne görev ekle', const ValueKey('plan-gun-ekle')),
          seritKutu,
        ] else ...[
          const SizedBox(height: 10),
          Padding(
            padding: const EdgeInsets.only(right: 6),
            child: Semantics(
              label: '${bitti.length}/${gorevler.length} tamam',
              child: ExcludeSemantics(child: ClipRRect(borderRadius: BorderRadius.circular(6), child: LinearProgressIndicator(value: bitti.length / gorevler.length, minHeight: 8, color: t.dogru, backgroundColor: t.girinti))),
            ),
          ),
          if (kompaktUst) Padding(padding: const EdgeInsets.only(top: 4), child: Text('${bitti.length}/${gorevler.length} tamam', style: TextStyle(color: t.murekkep2, fontSize: 13, fontWeight: FontWeight.w600))),
          const SizedBox(height: 6),
          if (yarim.isEmpty) ...[
            Padding(
              padding: const EdgeInsets.fromLTRB(0, 6, 6, 6),
              child: Row(children: [
                Icon(Icons.check_circle_rounded, color: t.dogru),
                const SizedBox(width: 10),
                Expanded(child: Text(bugunMu ? 'Bugünkü görevlerin tamam' : '${gunAdlari[gun]} görevleri tamam', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16))),
              ]),
            ),
            seritKutu,
          ],
          if (yarim.isNotEmpty) ...[
            Container(
              key: const ValueKey('plan-siradaki'),
              margin: const EdgeInsets.only(right: 6, bottom: 4),
              padding: const EdgeInsets.fromLTRB(12, 8, 0, 0),
              decoration: BoxDecoration(color: t.mercanYumusak, borderRadius: BorderRadius.circular(14), border: Border.all(color: t.mercan)),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('SIRADAKİ GÖREV', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, letterSpacing: .8, color: t.murekkep2)),
                _Gorev(g: yarim.first, isaretle: isaretle, sil: sil, duzenle: duzenle, mesgul: mesgul, ustCizgi: false),
              ]),
            ),
            seritKutu,
            for (final g in yarim.skip(1)) _Gorev(g: g, isaretle: isaretle, sil: sil, duzenle: duzenle, mesgul: mesgul),
          ],
          if (bitti.isNotEmpty) ...[
            const SizedBox(height: 10),
            Text('Tamamlananlar · ${bitti.length}', key: const ValueKey('plan-tamamlananlar'), style: TextStyle(color: t.murekkep2, fontWeight: FontWeight.w700, fontSize: 13)),
            for (final g in bitti) _Gorev(g: g, isaretle: isaretle, sil: sil, duzenle: duzenle, mesgul: mesgul),
          ],
        ],
      ]),
    );
  }
}

class _Gun extends StatelessWidget {
  final int gun;
  final bool bugun;
  final List<GorevKaydi> gorevler;
  final void Function(String id, bool bitti) isaretle;
  final void Function(String id) sil;
  final void Function(GorevKaydi g) duzenle;
  final bool mesgul;
  const _Gun({required this.gun, required this.bugun, required this.gorevler, required this.isaretle, required this.sil, required this.duzenle, required this.mesgul});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final bitenler = gorevler.where((g) => g.bitti).length;
    return KartKutu(
      kenar: bugun ? t.mercan : null,
      padding: const EdgeInsets.fromLTRB(16, 14, 8, 8),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(child: Text(gunAdlari[gun], style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700))),
          Padding(padding: const EdgeInsets.only(right: 8), child: Text('$bitenler/${gorevler.length}', style: TextStyle(color: t.murekkep2, fontSize: 13, fontWeight: FontWeight.w600))),
        ]),
        const SizedBox(height: 6),
        // yarım kalanlar önce, tamamlananlar sonra (sakin hiyerarşi); görev verisi ve sırası belgede değişmez
        for (final g in [...gorevler.where((x) => !x.bitti), ...gorevler.where((x) => x.bitti)]) _Gorev(g: g, isaretle: isaretle, sil: sil, duzenle: duzenle, mesgul: mesgul),
      ]),
    );
  }
}

class _Gorev extends StatelessWidget {
  final GorevKaydi g;
  final void Function(String id, bool bitti) isaretle;
  final void Function(String id) sil;
  final void Function(GorevKaydi g) duzenle;
  final bool mesgul;
  final bool ustCizgi;
  const _Gorev({required this.g, required this.isaretle, required this.sil, required this.duzenle, required this.mesgul, this.ustCizgi = true});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final r = g.ders.isEmpty ? null : dersRengi(context, g.ders);
    return Container(
      constraints: const BoxConstraints(minHeight: 52),
      decoration: ustCizgi ? BoxDecoration(border: Border(top: BorderSide(color: t.cizgi))) : null,
      child: Row(crossAxisAlignment: CrossAxisAlignment.center, children: [
        Expanded(
          child: Semantics(
          button: true,
          checked: g.bitti,
          label: '${g.metin}, ${g.bitti ? 'tamamlandı' : 'tamamlanmadı'}. Değiştirmek için dokun.',
          child: ExcludeSemantics(
            child: AkeDokun(
              basinca: mesgul ? null : () => isaretle(g.id, !g.bitti),
              child: Container(
                key: ValueKey('gorev-${g.id}'),
                constraints: const BoxConstraints(minHeight: 52),
                padding: const EdgeInsets.symmetric(vertical: 8),
                child: Row(children: [
                  Icon(g.bitti ? Icons.check_circle_rounded : Icons.radio_button_unchecked_rounded, size: 24, color: g.bitti ? t.dogru : t.cizgiGuclu),
                  const SizedBox(width: 12),
                  Flexible(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(g.metin, style: TextStyle(fontWeight: FontWeight.w600, height: 1.3, decoration: g.bitti ? TextDecoration.lineThrough : null, color: g.bitti ? t.murekkep2 : t.murekkep)),
                      if (r != null || g.dakika > 0)
                        Padding(
                          padding: const EdgeInsets.only(top: 3),
                          child: BolunmezMetin([if (g.ders.isNotEmpty) Katalog.dersAdi(g.ders), if (g.dakika > 0) '${g.dakika} dk'].join(' · '), style: TextStyle(color: r?.metin ?? t.murekkep2, fontSize: 12.5, fontWeight: FontWeight.w600)),
                        ),
                    ]),
                  ),
                ]),
              ),
            ),
          ),
        ),
        ),
        MergeSemantics(child: Semantics(
          button: true,
          label: 'Görevi düzenle: ${g.metin}',
          child: AkeDokun(
            basinca: mesgul ? null : () => duzenle(g),
            child: SizedBox(key: ValueKey('gorev-duzenle-${g.id}'), width: 48, height: 48, child: Icon(Icons.edit_outlined, color: t.murekkep3, size: 20)),
          ),
        )),
        MergeSemantics(child: Semantics(
          button: true,
          label: 'Görevi sil: ${g.metin}',
          child: AkeDokun(
            basinca: mesgul ? null : () => sil(g.id),
            child: SizedBox(key: ValueKey('gorev-sil-${g.id}'), width: 48, height: 48, child: Icon(Icons.delete_outline_rounded, color: t.murekkep3, size: 22)),
          ),
        )),
      ]),
    );
  }
}

/// Görev ekleme formu (alt sayfa): metin, gün, ders, süre.
class _GorevFormu extends StatefulWidget {
  final int ilkGun;
  final GorevKaydi? eski; // dolu ise düzenleme
  final GorevKaydi? taslak; // kaydedilemeyen deneme: yazılanlar geri gelir
  final String? hata;
  const _GorevFormu({required this.ilkGun, this.eski, this.taslak, this.hata});
  @override
  State<_GorevFormu> createState() => _GorevFormuState();
}

class _GorevFormuState extends State<_GorevFormu> {
  late final GorevKaydi? _ilk = widget.taslak ?? widget.eski;
  late final TextEditingController _metin = TextEditingController(text: _ilk?.metin ?? '');
  late int _gun = widget.taslak?.gun ?? widget.ilkGun;
  late String _ders = _ilk?.ders ?? '';
  late int _dk = _ilk?.dakika ?? 30;

  @override
  void dispose() {
    _metin.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final bos = _metin.text.trim().isEmpty;
    Widget chip(String etiket, bool secili, VoidCallback f, {String? ad, String? anahtar}) => Semantics(
          button: true,
          selected: secili,
          label: ad ?? etiket,
          child: ExcludeSemantics(
            child: AkeDokun(
              basinca: f,
              child: Container(
                key: anahtar == null ? null : ValueKey(anahtar),
                constraints: const BoxConstraints(minHeight: 44, minWidth: 52),
                padding: const EdgeInsets.symmetric(horizontal: 12),
                decoration: BoxDecoration(color: secili ? t.girinti : t.kart, borderRadius: BorderRadius.circular(12), border: Border.all(color: secili ? t.murekkep : t.cizgi, width: secili ? 1.6 : 1)),
                // Center'ın çarpanları: seçenek yazısı kadar yer kaplar, satıra birkaçı sığar.
                child: Center(widthFactor: 1, heightFactor: 1, child: Text(etiket, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: secili ? t.murekkep : t.murekkep2))),
              ),
            ),
          ),
        );
    return Padding(
      padding: EdgeInsets.fromLTRB(16, 0, 16, 16 + MediaQuery.viewInsetsOf(context).bottom),
      child: SingleChildScrollView(
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(widget.eski == null ? 'Yeni görev' : 'Görevi düzenle', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          const SizedBox(height: 12),
          TextField(
            key: const ValueKey('gorev-metin'),
            controller: _metin,
            maxLength: 140,
            autofocus: true,
            decoration: const InputDecoration(labelText: 'Ne yapacaksın?', hintText: 'Örn. Paragraf: 25 soru', border: OutlineInputBorder()),
            onChanged: (_) => setState(() {}),
          ),
          const SizedBox(height: 8),
          Text('Gün', style: TextStyle(color: t.murekkep2, fontWeight: FontWeight.w700, fontSize: 13)),
          const SizedBox(height: 6),
          Wrap(spacing: 6, runSpacing: 6, children: [for (var i = 0; i < 7; i++) chip(_kisaGun[i], _gun == i, () => setState(() => _gun = i), ad: gunAdlari[i], anahtar: 'gun-$i')]),
          const SizedBox(height: 12),
          Text('Ders (isteğe bağlı)', style: TextStyle(color: t.murekkep2, fontWeight: FontWeight.w700, fontSize: 13)),
          const SizedBox(height: 6),
          Wrap(spacing: 6, runSpacing: 6, children: [
            chip('Yok', _ders.isEmpty, () => setState(() => _ders = '')),
            // Sitede seçilmiş başka bir ders (ör. AYT dersi) düzenlemede kaybolmaz: listede yoksa eklenir.
            for (final d in {'turkce', 'mat', 'geo', 'fizik', 'kimya', 'biyoloji', 'tarih', 'cografya', 'edebiyat', if ((widget.eski?.ders ?? '').isNotEmpty) widget.eski!.ders}) chip(Katalog.dersAdi(d), _ders == d, () => setState(() => _ders = d)),
          ]),
          const SizedBox(height: 12),
          Text('Süre', style: TextStyle(color: t.murekkep2, fontWeight: FontWeight.w700, fontSize: 13)),
          const SizedBox(height: 6),
          Wrap(spacing: 6, runSpacing: 6, children: [for (final d in ({0, 15, 30, 45, 60, 90, if (widget.eski != null) widget.eski!.dakika}.toList()..sort())) chip(d == 0 ? 'Süresiz' : '$d dk', _dk == d, () => setState(() => _dk = d))]),
          if (widget.hata != null) ...[
            const SizedBox(height: 12),
            Text('${widget.hata}\nYazdıkların duruyor.', key: const ValueKey('gorev-hata'), style: TextStyle(color: t.uyari, height: 1.4)),
          ],
          const SizedBox(height: 16),
          AkeDugme(
            widget.eski == null ? 'Ekle' : 'Kaydet',
            key: const ValueKey('gorev-kaydet'),
            basinca: bos ? null : () => Navigator.of(context).pop(GorevKaydi(id: _ilk?.id ?? yeniGorevKimligi(), gun: _gun, metin: _metin.text.trim(), ders: _ders, dakika: _dk, bitti: widget.eski?.bitti ?? false)),
          ),
        ]),
      ),
    );
  }
}
