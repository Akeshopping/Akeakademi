import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/foundation.dart' show SynchronousFuture;
import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/deneme_plani.dart';
import '../veri/hesap_verisi.dart';
import '../veri/modeller.dart';
import '../veri/katalog.dart';
import '../veri/yanlis_defteri.dart';
import 'deneme.dart' show DenemeEkrani, denemeSuresiDk;
import 'esik.dart';
import 'gun_sorusu.dart';
import 'ortak.dart';
import 'plan.dart';
import 'soru.dart';
import 'tanisma.dart';
import 'tema.dart';

/// Ana sayfa: karşılama kartı, bugünün hedefi (hesaptaki gerçek günlük sayılar), zayıf konular ve mobilde henüz olmayan bölümler.
class AnaSayfa extends StatefulWidget {
  final UygulamaModeli model;
  final void Function(HesapVerisi) veriGeldi;
  /// Üretimde HEP açık. Yalnız tanışmayla ilgisi olmayan eski testler (profilsiz sahte hesap) kapatır; kendi testi (tanisma_test.dart) açar.
  static bool tanismaAcik = true;
  const AnaSayfa({super.key, required this.model, required this.veriGeldi});
  @override
  State<AnaSayfa> createState() => _AnaSayfaState();
}

class _AnaSayfaState extends State<AnaSayfa> {
  late Future<HesapVerisi> _f;

  @override
  void initState() {
    super.initState();
    _f = _yukle();
    _islenen = widget.model.senkron.islenen;
    widget.model.senkron.addListener(_senkronDegisti);
  }

  @override
  void dispose() {
    widget.model.senkron.removeListener(_senkronDegisti);
    super.dispose();
  }

  int _islenen = 0;

  /// Çözülen test hesaba işlenince (site gibi) program, hedef ve tekrar sayısı kendiliğinden yenilenir; eski içerik yeni veri gelene kadar durur.
  void _senkronDegisti() {
    final n = widget.model.senkron.islenen;
    if (n == _islenen) return;
    _islenen = n;
    _yukle().then((v) {
      if (mounted) setState(() => _f = SynchronousFuture(v));
    }).catchError((Object _) {}); // okunamazsa ekrandaki veri kalır; aşağı çekince yeniden denenir
  }

  Future<HesapVerisi> _yukle() async {
    final v = await widget.model.hesapVerisi();
    widget.veriGeldi(v);
    _tanisma = v.tanismaTamam || !AnaSayfa.tanismaAcik ? null : (_tanisma ?? v); // yazılan taslak, sayfa yenilenince kaybolmaz
    return v;
  }

  HesapVerisi? _tanisma; // doluysa tanışma adımları gösterilir (profil henüz tamamlanmamış)
  bool _gorevMesgul = false;

  /// Bugünün plan görevini işaretler: planı sürümle okur, koşullu yazar (409'da yeniden dener), sonra hesabı yeniler.
  Future<void> _gorevIsaretle(String id, bool bitti) async {
    if (_gorevMesgul || id.isEmpty) return;
    setState(() => _gorevMesgul = true);
    try {
      await PlanDeposu(widget.model.api).uygula((l) => [for (final g in l) g.id == id ? g.kopya(bitti: bitti) : g]);
      final y = _yukle();
      if (mounted) setState(() => _f = y);
      await y;
    } catch (_) {
      // Hata sessiz geçilmez: yenilenen veri eski kalır, kullanıcı Plan sekmesinde ayrıntıyı görür.
    } finally {
      if (mounted) setState(() => _gorevMesgul = false);
    }
  }

  void _tanismaBitti() {
    if (!mounted) return;
    setState(() => _tanisma = null);
    unawaited(_yenile());
  }

  Future<void> _yenile() async {
    final y = _yukle();
    setState(() { _f = y; });
    try {
      await y;
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return RefreshIndicator(
      color: t.mercan,
      backgroundColor: t.kart,
      onRefresh: _yenile,
      child: FutureBuilder<HesapVerisi>(
        future: _f,
        builder: (context, s) {
          final v = s.data;
          final yukleniyor = s.connectionState != ConnectionState.done;
          final (sol, sag) = yukleniyor ? (<Widget>[const _Iskelet()], <Widget>[]) : (s.hasError ? (<Widget>[], <Widget>[]) : _icerik(v!));
          final bos = v != null && v.toplamSoru == 0 && v.denemeler.isEmpty && v.konular.isEmpty;
          final durum = yukleniyor ? _OdakDurumu.yukleniyor : (s.hasError ? _OdakDurumu.hata : (bos ? _OdakDurumu.bos : _OdakDurumu.veri));
          return SayfaListesi(
            physics: const AlwaysScrollableScrollPhysics(),
            ust: [
              DevamKarti(key: ValueKey('devam-${widget.model.kullanici?.id}'), model: widget.model),
              ListenableBuilder(listenable: widget.model, builder: (_, __) => _RotaOdagi(model: widget.model, veri: v, durum: durum, hata: s.error, tekrar: _yenile)),
              if (_tanisma != null) Padding(padding: const EdgeInsets.only(top: 14), child: Tanisma(key: const ValueKey('tanisma'), model: widget.model, veri: _tanisma!, bitti: _tanismaBitti)),
            ],
            sol: sol,
            sag: [...sag, const SizedBox(height: 14), const _MobildeYok()],
          );
        },
      ),
    );
  }

  (List<Widget>, List<Widget>) _icerik(HesapVerisi v) {
    final t = context.ake;
    final zayif = zayifKonular(v.konular);
    return (<Widget>[
      const SizedBox(height: 14),
      _Program(model: widget.model, veri: v, gorevIsaretle: _gorevIsaretle, mesgul: _gorevMesgul),
      const SizedBox(height: 14),
      GunSorusuKarti(key: const ValueKey('gun-sorusu'), model: widget.model, veri: v),
      ], <Widget>[
      const SizedBox(height: 14),
      KartKutu(
        padding: const EdgeInsets.fromLTRB(18, 18, 18, 8),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('Tekrar çözmeye değer', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text('En az 5 soru çözdüğün ve doğru oranın %70\'in altında kalan konular.', style: TextStyle(color: t.murekkep2, fontSize: 13, height: 1.4)),
          const SizedBox(height: 6),
          if (zayif.isEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 14),
              child: Text(v.konular.any((k) => k.konu.isNotEmpty && k.cozulen >= kZayifEnAzSoru) ? 'Şu an %70\'in altında konun yok.' : 'Henüz yeterli çözümün yok. Bir konudan en az 5 soru çözünce burada değerlendirilir.', style: TextStyle(color: t.murekkep3, height: 1.4)),
            )
          else
            for (final k in zayif.take(3)) _KonuSatiri(konu: k, model: widget.model),
        ]),
      ),
    ]);
  }
}

/// Sitedeki "Bugünün programı": günlük hedef, zayıf konular (10 soru), plandaki bugünkü görevler ve haftalık mini deneme.
/// Hepsi hesaptaki gerçek veriden hesaplanır; "Sıradaki" ilk bitmemiş maddedir. Kart tekrarı mobilde henüz yok.
class ProgramMaddesi {
  final String baslik;
  final String alt;
  final bool bitti;
  final String eylem; // Çöz / Başla
  final VoidCallback? calistir;
  final String? ders;
  final String? gorevKimligi;
  /// Haftalık madde (mini deneme): listede görünür ama günün tamamlanmasını beklemez (web `gunlukProgram` ile aynı kural).
  final bool haftalik;
  const ProgramMaddesi({required this.baslik, required this.alt, required this.bitti, required this.eylem, this.calistir, this.ders, this.gorevKimligi, this.haftalik = false});
}

List<ProgramMaddesi> programMaddeleri(HesapVerisi v, DateTime simdi, {required UygulamaModeli model, required BuildContext context}) {
  final bugun = v.bugun(simdi);
  final cikti = <ProgramMaddesi>[];
  cikti.add(ProgramMaddesi(
    baslik: '${v.gunlukHedef} soru çöz',
    alt: 'Bugün ${bugun.soru}/${v.gunlukHedef}',
    bitti: bugun.soru >= v.gunlukHedef,
    eylem: 'Çöz',
    calistir: () => model.sekmeGit(1),
  ));
  final zayif = zayifKonular(v.konular);
  for (final k in zayif.take(2)) {
    final n = bugun.konuSayisi['${k.ders}|${k.konu}'] ?? 0;
    cikti.add(ProgramMaddesi(
      baslik: '${Katalog.dersAdi(k.ders)}: ${k.konu}',
      alt: '10 soru, bugün ${n > 10 ? 10 : n}/10',
      bitti: n >= 10,
      eylem: 'Çöz',
      ders: k.ders,
      calistir: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: model, ders: k.ders, konu: k.konu))),
    ));
  }
  final tekrar = v.tekrarBekleyen(simdi);
  if (tekrar.isNotEmpty || v.bugunTekrarEdildi(simdi)) {
    cikti.add(ProgramMaddesi(
      baslik: 'Yanlış tekrarı',
      alt: tekrar.isEmpty ? 'Bugünkü tekrarlar bitti' : '${tekrar.length} sorunun tekrar zamanı geldi',
      bitti: tekrar.isEmpty,
      eylem: 'Başla',
      calistir: () {
        final ids = [for (final y in tekrar.take(kTekrarEnCok)) y.id];
        Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: model, tekrar: ids, adet: ids.length)));
      },
    ));
  }
  final kart = v.kartVakti(simdi);
  if (kart > 0 || v.bugunKartCalisildi(simdi)) {
    cikti.add(ProgramMaddesi(baslik: 'Kart tekrarı', alt: kart == 0 ? 'Bugünkü kartlar bitti' : '$kart kart bekliyor', bitti: kart == 0, eylem: 'Aç', calistir: () => model.menuyeGit(MenuSayfasi.kart)));
  }
  final sonDeneme = v.denemeler.isEmpty ? 0 : v.denemeler.map((e) => e.tarihMs).reduce(math.max);
  final bugunYapildi = v.denemeler.any((e) => HesapVerisi.gunAnahtari(DateTime.fromMillisecondsSinceEpoch(e.tarihMs)) == HesapVerisi.gunAnahtari(simdi));
  // Bugün yapılan deneme maddeyi "tamam" olarak listede tutar (web gün başında dondurur); aksi halde son denemeden 6 günden uzunsa öner.
  if (bugunYapildi || simdi.millisecondsSinceEpoch - sonDeneme > 6 * 86400000) {
    cikti.add(ProgramMaddesi(baslik: 'Mini deneme', alt: 'Haftalık durum kontrolü, süreli', bitti: bugunYapildi, eylem: 'Başla', haftalik: true, calistir: () { model.denemeOnAyar = 'mini'; model.sekmeGit(2); }));
  }
  return cikti;
}

class _Program extends StatelessWidget {
  final UygulamaModeli model;
  final HesapVerisi veri;
  final Future<void> Function(String id, bool bitti) gorevIsaretle;
  final bool mesgul;
  const _Program({required this.model, required this.veri, required this.gorevIsaretle, required this.mesgul});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final simdi = DateTime.now();
    final bugun = veri.bugun(simdi);
    final maddeler = programMaddeleri(veri, simdi, model: model, context: context);
    final gunNo = simdi.weekday - 1;
    final gorevler = veri.plan.where((g) => g.gun == gunNo).toList();
    final gunluk = maddeler.where((m) => !m.haftalik).toList();
    final tamam = gunluk.where((m) => m.bitti).length;
    final sira = maddeler.indexWhere((m) => !m.bitti && !m.haftalik);
    final oran = (bugun.soru / veri.gunlukHedef).clamp(0.0, 1.0).toDouble();
    final yuzde = bugun.soru == 0 ? 0 : (bugun.dogru * 100 / bugun.soru).round();
    return KartKutu(
      key: const ValueKey('bugunun-programi'),
      padding: const EdgeInsets.fromLTRB(18, 18, 18, 10),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          const Expanded(child: Text('Bugünün programı', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w700))),
          const SizedBox(width: 8),
          Text('$tamam/${gunluk.length} tamam', style: TextStyle(color: t.murekkep2, fontSize: 13)),
        ]),
        const SizedBox(height: 12),
        ClipRRect(
          borderRadius: BorderRadius.circular(6),
          child: LinearProgressIndicator(value: oran, minHeight: 8, color: t.mercan, backgroundColor: t.girinti),
        ),
        const SizedBox(height: 10),
        Text(
          bugun.soru == 0 ? 'Bugün henüz soru çözmedin. İlk soru seni bekliyor.' : 'Bugün ${bugun.soru} soru çözdün · %$yuzde doğru',
          style: TextStyle(color: t.murekkep2, fontSize: 13, height: 1.4),
        ),
        const SizedBox(height: 6),
        // Sıradaki adım yukarıdaki odak kartında; burada yalnız kalan adımlar ve günün durumu (aynı iş iki kez büyük kart olmaz).
        for (var i = 0; i < maddeler.length; i++) if (i != sira) _ProgramSatiri(madde: maddeler[i], siradaki: false),
        if (gorevler.isNotEmpty) ...[
          const SizedBox(height: 10),
          Text('Planındaki görevler', key: const ValueKey('plan-gorevleri'), style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
          const SizedBox(height: 2),
          for (final g in gorevler) _PlanSatiri(g: g, isaretle: gorevIsaretle, mesgul: mesgul, model: model),
        ],
      ]),
    );
  }
}

class _ProgramSatiri extends StatelessWidget {
  final ProgramMaddesi madde;
  final bool siradaki;
  const _ProgramSatiri({required this.madde, required this.siradaki});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final r = madde.ders == null ? null : dersRengi(context, madde.ders!);
    return Container(
      constraints: const BoxConstraints(minHeight: 60),
      padding: const EdgeInsets.symmetric(vertical: 8),
      decoration: BoxDecoration(border: Border(top: BorderSide(color: t.cizgi))),
      child: Row(children: [
        if (r != null) Container(width: 4, height: 38, margin: const EdgeInsets.only(right: 10), decoration: BoxDecoration(color: r.metin, borderRadius: BorderRadius.circular(2))),
        Icon(madde.bitti ? Icons.check_circle_rounded : Icons.radio_button_unchecked_rounded, size: 22, color: madde.bitti ? t.dogru : t.cizgiGuclu),
        const SizedBox(width: 10),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            if (siradaki) Text('SIRADAKİ', style: TextStyle(color: t.mercan, fontSize: 10.5, fontWeight: FontWeight.w800, letterSpacing: 0.6)),
            Text(madde.baslik, maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w700, height: 1.25, decoration: madde.bitti ? TextDecoration.lineThrough : null, color: madde.bitti ? t.murekkep3 : t.murekkep)),
            Text(madde.alt, style: TextStyle(color: t.murekkep2, fontSize: 12.5)),
          ]),
        ),
        const SizedBox(width: 8),
        if (madde.bitti)
          Text('Tamam', style: TextStyle(color: t.murekkep3, fontSize: 13))
        else
          AkeDugme(madde.eylem, kompakt: true, genis: false, tur: siradaki ? DugmeTuru.dolu : DugmeTuru.cizgili, basinca: madde.calistir),
      ]),
    );
  }
}

class _PlanSatiri extends StatelessWidget {
  final PlanGorevi g;
  final Future<void> Function(String id, bool bitti) isaretle;
  final bool mesgul;
  final UygulamaModeli model;
  const _PlanSatiri({required this.g, required this.isaretle, required this.mesgul, required this.model});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final dersli = g.ders.isNotEmpty && !g.bitti;
    return Container(
      constraints: const BoxConstraints(minHeight: 56),
      decoration: BoxDecoration(border: Border(top: BorderSide(color: t.cizgi))),
      child: Row(children: [
        Expanded(
          child: Semantics(
            button: true,
            checked: g.bitti,
            label: '${g.metin}, ${g.bitti ? 'tamamlandı' : 'tamamlanmadı'}. Değiştirmek için dokun.',
            child: ExcludeSemantics(
              child: AkeDokun(
                basinca: mesgul ? null : () => isaretle(g.id, !g.bitti),
                child: Container(
                  key: ValueKey('ana-gorev-${g.id}'),
                  constraints: const BoxConstraints(minHeight: 56),
                  padding: const EdgeInsets.symmetric(vertical: 8),
                  child: Row(children: [
                    Icon(g.bitti ? Icons.check_circle_rounded : Icons.radio_button_unchecked_rounded, size: 22, color: g.bitti ? t.dogru : t.cizgiGuclu),
                    const SizedBox(width: 10),
                    Flexible(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(g.metin, style: TextStyle(fontWeight: FontWeight.w600, height: 1.3, decoration: g.bitti ? TextDecoration.lineThrough : null, color: g.bitti ? t.murekkep3 : t.murekkep)),
                        if (g.ders.isNotEmpty || g.dakika > 0)
                          Text([if (g.ders.isNotEmpty) Katalog.dersAdi(g.ders), if (g.dakika > 0) '${g.dakika} dk'].join(' · '), style: TextStyle(color: t.murekkep2, fontSize: 12.5)),
                      ]),
                    ),
                  ]),
                ),
              ),
            ),
          ),
        ),
        if (dersli)
          AkeDugme('Çöz', key: ValueKey('ana-gorev-coz-${g.id}'), kompakt: true, genis: false, tur: DugmeTuru.cizgili, basinca: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: model, ders: g.ders)))),
      ]),
    );
  }
}

/// "Bugünün tek sıradaki adımı": gerçek programdan hesaplanır (Merhaba kartı ve süs çizgisi yok).
/// Durumlar: ilk/sıradaki adım, hepsi tamam, veri yok (yükleniyor/hata → yalnız "Soru çöz").
/// Kaldığın yerden devam, bu kartın üstündeki [DevamKarti]'dır; ikisi aynı anda büyük eylem sunmaz.
enum _OdakDurumu { yukleniyor, hata, bos, veri }

class _RotaOdagi extends StatelessWidget {
  final UygulamaModeli model;
  final HesapVerisi? veri;
  final _OdakDurumu durum;
  final Object? hata;
  final VoidCallback? tekrar;
  const _RotaOdagi({required this.model, required this.veri, this.durum = _OdakDurumu.veri, this.hata, this.tekrar});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final simdi = DateTime.now();
    final tarih = model.sinavTarihi ?? veri?.sinavTarihi;
    final kalan = tarih == null ? null : HesapVerisi.kalanGunTarih(tarih, simdi);
    final kompakt = MediaQuery.textScalerOf(context).scale(1.0) >= 1.5;
    final maddeler = veri == null ? <ProgramMaddesi>[] : programMaddeleri(veri!, simdi, model: model, context: context);
    final sira = maddeler.indexWhere((m) => !m.bitti && !m.haftalik);
    String baslik, alt, eylem;
    VoidCallback? calistir;
    String ust = 'SIRADAKİ';
    String? ikinci;
    VoidCallback? ikinciEylem;
    final gunluk = maddeler.where((m) => !m.haftalik).toList();
    final hMini = maddeler.where((m) => m.haftalik && !m.bitti).toList();
    if (durum == _OdakDurumu.yukleniyor) {
      // Yüklenirken "başla" ya da "tamam" gibi bir sonuç söylenmez.
      baslik = 'Programın hazırlanıyor';
      alt = 'Bugünkü adımların hesabından okunuyor.';
      eylem = '';
      ust = 'BUGÜN';
    } else if (durum == _OdakDurumu.hata) {
      // Yüklenemedi ≠ henüz veri yok: başarılı boş durum gösterilmez, yeniden dene sunulur; soru çözme bundan etkilenmez.
      baslik = 'Çalışma verin yüklenemedi';
      alt = '${hataMetni(hata ?? 'bilinmiyor')} Programın bu yüzden gösterilemiyor; soru çözmeye yine de başlayabilirsin.';
      eylem = 'Tekrar dene';
      calistir = tekrar;
      ikinci = 'Yine de soru çöz';
      ikinciEylem = () => model.sekmeGit(1);
      ust = 'BUGÜN';
    } else if (veri == null || gunluk.isEmpty) {
      baslik = 'Çalışmaya başla';
      alt = 'Bir ders ve konu seçip soru çöz.';
      eylem = 'Soru çöz';
      calistir = () => model.sekmeGit(1);
      ust = 'BUGÜN';
    } else if (sira < 0) {
      baslik = 'Bugünkü adımlar tamam';
      alt = '${gunluk.length}/${gunluk.length} adım bitti.${hMini.isNotEmpty ? ' Haftalık mini deneme de hazır; istersen aşağıdan başla.' : ' Dilersen birkaç soru daha çözebilirsin.'}';
      eylem = 'Soru çöz';
      calistir = () => model.sekmeGit(1);
      ust = 'BUGÜN';
    } else if (durum == _OdakDurumu.bos) {
      // Hesap başarıyla okundu ama henüz hiç çalışma kaydı yok: ilk adım gerçek ilk adımdır, hata gibi görünmez.
      final m = maddeler[sira];
      baslik = m.baslik;
      alt = 'Henüz çalışma verin yok. Bir konu seçip başladığında ilerlemen burada görünür.';
      eylem = m.eylem;
      calistir = m.calistir;
    } else {
      final m = maddeler[sira];
      baslik = m.baslik;
      alt = m.alt;
      eylem = m.eylem;
      calistir = m.calistir;
    }
    final g = veri;
    // İlerleme okunmadıysa (yükleniyor/hata) oran bilinmez: kapı çizilmez, "kapalı" gibi yanlış bir ilerleme gösterilmez.
    final bilinen = durum == _OdakDurumu.veri || durum == _OdakDurumu.bos;
    final double? oran = g == null || !bilinen || g.gunlukHedef <= 0 ? null : g.bugun(simdi).soru / g.gunlukHedef;
    return LayoutBuilder(builder: (context, k) => EsikKart(
      key: const ValueKey('rota-odagi'),
      oran: oran,
      palet: model.palet,
      altAlta: k.maxWidth < 480 && alt.length > 48,
      padding: EdgeInsets.all(kompakt ? 14 : 18),
      icerik: (context, sahnede) {
        // Sahnenin üzerinde ikincil metin ve etiket daha koyu/açık tona geçer (duvar ve zemin tonlarında ≥4,5:1).
        final ikincil = sahnede ? Color.lerp(t.murekkep2, t.murekkep, 0.6)! : t.murekkep2;
        Widget dar(Widget w) => sahnede ? ConstrainedBox(constraints: BoxConstraints(maxWidth: k.maxWidth * 0.58 - 18), child: w) : w;
        return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(ust, style: TextStyle(color: sahnede ? t.murekkep : t.mercan, fontSize: 10.5, fontWeight: FontWeight.w800, letterSpacing: 0.6)),
        const SizedBox(height: 4),
        dar(Text(baslik, maxLines: 3, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700, height: 1.15))),
        const SizedBox(height: 6),
        dar(Text(alt, style: TextStyle(color: ikincil, fontSize: 14, height: 1.4))),
        if (kalan != null) ...[
          const SizedBox(height: 4),
          dar(Text('YKS ${HesapVerisi.sinavYili(tarih!)} için $kalan gün', style: TextStyle(color: sahnede ? ikincil : t.murekkep3, fontSize: 12.5))),
        ],
        if (eylem.isNotEmpty) ...[
          const SizedBox(height: 14),
          Wrap(spacing: 10, runSpacing: 8, crossAxisAlignment: WrapCrossAlignment.center, children: [
            AkeDugme(eylem, key: const ValueKey('rota-odagi-eylem'), basinca: calistir, genis: false),
            if (ikinci != null) AkeDugme(ikinci, key: const ValueKey('rota-odagi-ikinci'), basinca: ikinciEylem, genis: false, tur: DugmeTuru.cizgili),
          ]),
        ],
      ]);
      },
    ));
  }
}

class _KonuSatiri extends StatelessWidget {
  final KonuBasarisi konu;
  final UygulamaModeli model;
  const _KonuSatiri({required this.konu, required this.model});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final r = dersRengi(context, konu.ders);
    return AkeDokun(
      basinca: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: model, ders: konu.ders, konu: konu.konu.isEmpty ? null : konu.konu))),
      child: Container(
        constraints: const BoxConstraints(minHeight: 56),
        padding: const EdgeInsets.symmetric(vertical: 10),
        decoration: BoxDecoration(border: Border(top: BorderSide(color: t.cizgi))),
        child: Row(children: [
          Container(width: 4, height: 36, decoration: BoxDecoration(color: r.metin, borderRadius: BorderRadius.circular(2))),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(konu.konu.isEmpty ? Katalog.dersAdi(konu.ders) : konu.konu, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, height: 1.25)),
              const SizedBox(height: 2),
              Text('${Katalog.dersAdi(konu.ders)} · ${konu.cozulen} soru', style: TextStyle(color: t.murekkep2, fontSize: 12.5)),
            ]),
          ),
          const SizedBox(width: 10),
          Text('%${konu.yuzde}', style: rakamStili(konu.yuzde < 50 ? t.yanlis : t.uyari, 17)),
          const SizedBox(width: 6),
          Icon(Icons.chevron_right_rounded, color: t.murekkep3),
        ]),
      ),
    );
  }
}

class _MobildeYok extends StatelessWidget {
  const _MobildeYok();
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    Widget satir(IconData ic, String ad, String acik) => Padding(
          padding: const EdgeInsets.symmetric(vertical: 8),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Container(width: 36, height: 36, decoration: BoxDecoration(color: t.girinti, borderRadius: BorderRadius.circular(10)), child: Icon(ic, size: 20, color: t.murekkep3)),
            const SizedBox(width: 12),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(ad, style: const TextStyle(fontWeight: FontWeight.w700)),
              Text(acik, style: TextStyle(color: t.murekkep2, fontSize: 13, height: 1.35)),
            ])),
          ]),
        );
    return KartKutu(
      renk: t.kagit,
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(child: Text('Sitede var, mobilde henüz yok', style: TextStyle(fontWeight: FontWeight.w700, color: t.murekkep))),
        ]),
        const SizedBox(height: 4),
        satir(Icons.timer_outlined, 'Canlı deneme', 'Herkesin aynı saatte çözdüğü canlı denemeler şimdilik akeakademi.com üzerinden çözülüyor.'),
        satir(Icons.style_outlined, 'Tekrar kartları', 'Formül ve kelime kartları şimdilik yalnız sitede.'),
        satir(Icons.groups_outlined, 'Arkadaş ligi ve Sınıfım', 'Sosyal bölümler mobilde henüz yok; sitede çalışıyor.'),
      ]),
    );
  }
}

class _Iskelet extends StatelessWidget {
  const _Iskelet();
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    Widget kutu(double h) => Container(height: h, margin: const EdgeInsets.only(bottom: 14), decoration: BoxDecoration(color: t.girinti, borderRadius: BorderRadius.circular(16)));
    return Column(children: [kutu(120), kutu(160)]);
  }
}

/// "Kaldığın yerden devam et": bu hesabın açık (bitmemiş, süresi dolmamış) sunucu oturumları. Aynı oturum cevaplarıyla açılır;
/// ücretsiz hak ikinci kez düşmez. Liste okunamazsa kart gösterilmez (çözme akışı bundan etkilenmez).
class DevamKarti extends StatefulWidget {
  final UygulamaModeli model;
  const DevamKarti({super.key, required this.model});
  @override
  State<DevamKarti> createState() => _DevamKartiState();
}

class _DevamKartiState extends State<DevamKarti> {
  List<AcikOturum> _liste = const [];
  bool _mesgul = false; // çift dokunuşta ikinci ekran açılmaz

  late final String _hesap = widget.model.kullanici?.id ?? '';

  @override
  void initState() {
    super.initState();
    unawaited(_yukle());
  }

  Future<void> _yukle() async {
    try {
      final l = await widget.model.api.acikOturumlar(beklenenHesap: _hesap.isEmpty ? null : _hesap);
      // Hesap bu arada değiştiyse eski hesabın oturumları gösterilmez.
      if (!mounted || widget.model.kullanici?.id != _hesap) return;
      setState(() => _liste = l.take(2).toList());
    } catch (_) {
      if (mounted) setState(() => _liste = const []);
    }
  }

  Future<void> _ac(AcikOturum a) async {
    if (_mesgul) return;
    setState(() => _mesgul = true);
    try {
      final rota = MaterialPageRoute<void>(
        builder: (_) => a.sinav
            ? DenemeEkrani(model: widget.model, plan: DenemePlani(adet: a.adet, sureDk: denemeSuresiDk(a.adet)), devam: a.oturum)
            : SoruEkrani(model: widget.model, adet: a.adet, devam: a.oturum),
      );
      await Navigator.of(context).push(rota);
    } finally {
      if (mounted) setState(() => _mesgul = false);
    }
    if (mounted) await _yukle();
  }

  @override
  Widget build(BuildContext context) {
    if (_liste.isEmpty) return const SizedBox.shrink();
    final t = context.ake;
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: KartKutu(
        padding: const EdgeInsets.fromLTRB(18, 16, 18, 14),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('Kaldığın yerden devam et', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          for (final a in _liste)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Row(children: [
                Expanded(
                  child: Text('${a.sinav ? 'Deneme' : 'Soru çözme'} · ${a.cevaplanan}/${a.adet} cevaplandı', style: TextStyle(color: t.murekkep2, fontSize: 14, height: 1.35)),
                ),
                const SizedBox(width: 10),
                AkeDugme('Devam et', key: ValueKey('devam-et-${a.oturum}'), kompakt: true, genis: false, basinca: _mesgul ? null : () => unawaited(_ac(a))),
              ]),
            ),
        ]),
      ),
    );
  }
}
