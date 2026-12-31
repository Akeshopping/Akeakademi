import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/foundation.dart' show SynchronousFuture;
import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/hesap_verisi.dart';
import '../veri/modeller.dart';
import '../veri/katalog.dart';
import '../veri/yanlis_defteri.dart';
import 'esik.dart';
import 'gun_sorusu.dart';
import 'karisik_test.dart';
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
    final m = widget.model;
    // Program, soru havuzunu ve paketi de okur. Hesap verisiyle birlikte istenir; geç kalırlarsa ana sayfa beklemez, gelince kendiliğinden yenilenir.
    final yan = Future.wait<void>([m.havuzuOku(), if (m.hesapDurumu == null) m.planiTazele(), m.gununKonulariniOku()]);
    final v = await m.hesapVerisi();
    widget.veriGeldi(v);
    await yan.timeout(const Duration(milliseconds: 1500), onTimeout: () => const <void>[]);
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
              if (_tanisma != null) Padding(padding: const EdgeInsets.only(top: 28), child: Tanisma(key: const ValueKey('tanisma'), model: widget.model, veri: _tanisma!, bitti: _tanismaBitti)),
            ],
            sol: sol,
            sag: [...sag, const SizedBox(height: 28), const _MobildeYok()],
          );
        },
      ),
    );
  }

  (List<Widget>, List<Widget>) _icerik(HesapVerisi v) {
    final t = context.ake;
    final zayif = zayifKonular(v.konular);
    return (<Widget>[
      const SizedBox(height: 28),
      ListenableBuilder(listenable: widget.model, builder: (_, __) => _Program(model: widget.model, veri: v, gorevIsaretle: _gorevIsaretle, mesgul: _gorevMesgul)),
      const SizedBox(height: 28),
      GunSorusuKarti(key: const ValueKey('gun-sorusu'), model: widget.model, veri: v),
      ], <Widget>[
      const SizedBox(height: 28),
      ListenableBuilder(listenable: widget.model, builder: (_, __) => HaftaKarti(veri: v, hedef: widget.model.gunlukHedef(v))),
      const SizedBox(height: 28),
      KartKutu(
        padding: const EdgeInsets.only(top: 18),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const BolumBasligi('Tekrar et'),
          if (zayif.isEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Text(v.konular.any((k) => k.konu.isNotEmpty && k.cozulen >= kZayifEnAzSoru) ? 'Zayıf görünen konun yok.' : 'Soru çözdükçe burada görünür.', style: TextStyle(color: t.murekkep2, height: 1.4)),
            )
          else
            for (final (i, k) in zayif.take(3).indexed) _KonuSatiri(konu: k, model: widget.model, ilk: i == 0),
          const KisaBilgi(baslik: 'Neye göre?', metin: 'En az 5 soru çözdüğün ve doğru oranın %70\'in altında kalan konular.'),
        ]),
      ),
    ]);
  }
}

/// Web ana sayfasındaki günlük adımlar: günlük hedef, günün iki konusu (zayıf ya da önerilen, 10 soru), plandaki bugünkü görevler ve haftalık mini deneme.
/// Hepsi hesaptaki gerçek veriden hesaplanır; "Sıradaki" ilk bitmemiş maddedir.
class ProgramMaddesi {
  final String baslik;
  final String alt;
  final bool bitti;
  final String eylem; // Çöz / Başla
  final VoidCallback? calistir;
  final String? ders;
  /// Bu konuda çözülecek soru yok (havuz özeti okunduysa bilinir): satır listede kalır ama "sırada" olmaz (web `siradakiCalisma`).
  final bool sorusuz;
  final String? gorevKimligi;
  /// Haftalık madde (mini deneme): listede görünür ama günün tamamlanmasını beklemez (web `gunlukProgram` ile aynı kural).
  final bool haftalik;
  /// Günlük soru hedefi: sayısı zaten kapı kartında büyük yazılır. Paketli hesapta listede satır olmaz; ücretsiz hesapta "Karışık test" satırıdır ve ilk andan seçilebilir.
  final bool hedef;
  const ProgramMaddesi({required this.baslik, required this.alt, required this.bitti, required this.eylem, this.calistir, this.ders, this.sorusuz = false, this.gorevKimligi, this.haftalik = false, this.hedef = false});
}

List<ProgramMaddesi> programMaddeleri(HesapVerisi v, DateTime simdi, {required UygulamaModeli model, required BuildContext context}) {
  final bugun = v.bugun(simdi), hedef = model.gunlukHedef(v), konular = model.gununKonulari(v, simdi), adim = model.gunAdimlari(konular);
  final ucretsiz = model.hesapDurumu?.paketli != true, cikti = <ProgramMaddesi>[];
  cikti.add(ProgramMaddesi(
    baslik: ucretsiz ? 'Karışık test' : '$hedef soru çöz',
    alt: ucretsiz ? '${adim.karma} soru, günün toplamı ${bugun.soru}/$hedef' : 'Bugün ${bugun.soru}/$hedef',
    bitti: bugun.soru >= hedef,
    eylem: 'Çöz',
    hedef: true,
    calistir: () => unawaited(karisikTestBaslat(context, model)),
  ));
  for (final (ders, konu) in konular) {
    final n = bugun.konuSayisi['$ders|$konu'] ?? 0, h = ucretsiz ? math.min(adim.konu, math.max(1, model.konuStogu(ders, konu) ?? adim.konu)) : adim.konu;
    cikti.add(ProgramMaddesi(
      baslik: '${Katalog.dersAdi(ders)}: $konu',
      alt: '$h soru, bugün ${math.min(n, h)}/$h',
      bitti: n >= h,
      eylem: 'Çöz',
      ders: ders,
      sorusuz: model.konudaSoruYok(ders, konu),
      calistir: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: model, ders: ders, konu: konu, adet: adim.konu))),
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

/// Kapı kartındaki ana düğmenin götüreceği adım (web `siradakiCalisma`): önce sorusu olan konu, sonra tekrar ve kart, en son günlük hedef.
/// Haftalık deneme buraya girmez. Hepsi bittiyse null.
ProgramMaddesi? siradakiAdim(List<ProgramMaddesi> l) {
  final acik = l.where((m) => !m.bitti && !m.haftalik);
  return acik.where((m) => m.ders != null && !m.sorusuz).firstOrNull ?? acik.where((m) => m.ders == null && !m.hedef).firstOrNull ?? acik.where((m) => m.hedef).firstOrNull;
}

/// Pazartesi'den bugüne çözülen soru; sütun boyu günlük hedefe göredir (web `haftaKart`).
class HaftaKarti extends StatelessWidget {
  final HesapVerisi veri;
  final int hedef;
  const HaftaKarti({super.key, required this.veri, required this.hedef});
  static const _gunler = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  @override
  Widget build(BuildContext context) {
    final t = context.ake, simdi = DateTime.now(), bugun = simdi.weekday - 1;
    int? soru(int i) => i > bugun ? null : veri.gunluk[HesapVerisi.gunAnahtari(DateTime(simdi.year, simdi.month, simdi.day - bugun + i))]?.soru ?? 0;
    return KartKutu(
      key: const ValueKey('hafta-karti'),
      padding: const EdgeInsets.only(top: 18),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        BaslikSatiri(baslik: const BolumBasligi('Bu hafta'), yan: Text('Hedef $hedef', style: TextStyle(color: t.murekkep2, fontSize: 15))),
        const SizedBox(height: 10),
        Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
          for (var i = 0; i < 7; i++)
            Expanded(
              child: Semantics(
                label: '${const ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'][i]}${soru(i) == null ? '' : ': ${soru(i)} soru'}',
                child: ExcludeSemantics(
                  child: Column(children: [
                    Text((soru(i) ?? 0) > 0 ? '${soru(i)}' : '', maxLines: 1, textScaler: MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.3), style: rakamStili(t.murekkep, 13)),
                    const SizedBox(height: 4),
                    Container(
                      height: 72,
                      margin: const EdgeInsets.symmetric(horizontal: 6),
                      alignment: Alignment.bottomCenter,
                      decoration: BoxDecoration(border: Border(bottom: BorderSide(color: t.cizgiGuclu))),
                      child: FractionallySizedBox(
                        widthFactor: 0.64,
                        heightFactor: (soru(i) ?? 0) == 0 ? 0 : (soru(i)! / math.max(1, hedef)).clamp(0.06, 1.0).toDouble(),
                        child: ColoredBox(color: i == bugun ? t.murekkep : t.murekkep.withValues(alpha: 0.26)),
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(_gunler[i], maxLines: 1, textScaler: MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.3), style: TextStyle(fontSize: 13, color: i == bugun ? t.murekkep : t.murekkep2, fontWeight: i == bugun ? FontWeight.w700 : FontWeight.w400)),
                  ]),
                ),
              ),
            ),
        ]),
      ]),
    );
  }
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
    final maddeler = programMaddeleri(veri, simdi, model: model, context: context);
    final sira = siradakiAdim(maddeler);
    final gunluk = maddeler.where((m) => !m.hedef && !m.haftalik).toList();
    // Ücretsiz hesapta karışık test, konu adımlarının hemen altında ilk andan açılabilir; paketli hesapta satır olmaz.
    final karma = model.hesapDurumu?.paketli == true ? const <ProgramMaddesi>[] : maddeler.where((m) => m.hedef);
    final liste = [...maddeler.where((m) => m.ders != null), ...karma, ...maddeler.where((m) => m.ders == null && !m.hedef)];
    final gorevler = veri.plan.where((g) => g.gun == simdi.weekday - 1).toList();
    return KartKutu(
      key: const ValueKey('bugunun-programi'),
      padding: const EdgeInsets.only(top: 18),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        BaslikSatiri(
          baslik: const BolumBasligi('Sıradaki adım'),
          yan: gunluk.isEmpty ? const SizedBox.shrink() : Text('${gunluk.where((m) => m.bitti).length}/${gunluk.length}', key: const ValueKey('program-sayaci'), style: rakamStili(t.murekkep2, 15, agirlik: FontWeight.w400)),
        ),
        const SizedBox(height: 4),
        for (final (i, m) in liste.indexed) _ProgramSatiri(madde: m, siradaki: identical(m, sira), son: i == liste.length - 1),
        if (liste.isEmpty && gorevler.isEmpty) Padding(padding: const EdgeInsets.only(top: 4), child: Text('Soru çözdükçe tekrar adımların burada görünür.', style: TextStyle(color: t.murekkep2, height: 1.4))),
        if (gorevler.isNotEmpty) ...[
          const SizedBox(height: 14),
          Text('Plan', key: const ValueKey('plan-gorevleri'), style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: t.murekkep2)),
          for (final g in gorevler) _PlanSatiri(g: g, isaretle: gorevIsaretle, mesgul: mesgul, model: model),
        ],
      ]),
    );
  }
}

class _ProgramSatiri extends StatelessWidget {
  final ProgramMaddesi madde;
  final bool siradaki;
  final bool son;
  const _ProgramSatiri({required this.madde, required this.siradaki, required this.son});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    // Dar ekranda büyük yazı: durum ya da düğme metnin altına iner, konu adı kesilmez.
    final alta = MediaQuery.textScalerOf(context).scale(1.0) >= 1.5 && MediaQuery.sizeOf(context).width < kTabletEsik;
    final Widget yan = madde.bitti || siradaki
        ? Text(madde.bitti ? 'Tamam' : 'Sırada', style: TextStyle(color: t.murekkep2, fontSize: 15))
        : AkeDugme(madde.eylem, kompakt: true, genis: false, tur: DugmeTuru.cizgili, basinca: madde.calistir);
    return Container(
      constraints: const BoxConstraints(minHeight: 60),
      padding: const EdgeInsets.symmetric(vertical: 8),
      decoration: son ? null : BoxDecoration(border: Border(bottom: BorderSide(color: t.cizgi2))),
      child: Row(children: [
        OnayKaresi(dolu: madde.bitti, belirgin: siradaki),
        const SizedBox(width: 14),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(madde.baslik, maxLines: alta ? null : 2, overflow: alta ? null : TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w600, fontSize: 16, height: 1.25, color: madde.bitti ? t.murekkep2 : t.murekkep)),
            const SizedBox(height: 1),
            Text(madde.alt, style: TextStyle(color: t.murekkep2, fontSize: 14, height: 1.3)),
            if (alta) Padding(padding: const EdgeInsets.only(top: 6), child: yan),
          ]),
        ),
        if (!alta) ...[const SizedBox(width: 8), yan],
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
    return Row(children: [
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
                constraints: const BoxConstraints(minHeight: 54),
                padding: const EdgeInsets.symmetric(vertical: 7),
                child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Padding(padding: const EdgeInsets.only(top: 1), child: OnayKaresi(dolu: g.bitti)),
                  const SizedBox(width: 14),
                  Flexible(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(g.metin, style: TextStyle(fontSize: 16, height: 1.3, color: g.bitti ? t.murekkep2 : t.murekkep)),
                      if (g.ders.isNotEmpty || g.dakika > 0)
                        Text.rich(TextSpan(children: [
                          if (g.ders.isNotEmpty) WidgetSpan(alignment: PlaceholderAlignment.middle, child: Padding(padding: const EdgeInsets.only(right: 6), child: DersKaresi(dersRengi(context, g.ders).metin))),
                          TextSpan(text: [if (g.ders.isNotEmpty) Katalog.dersAdi(g.ders), if (g.dakika > 0) '${g.dakika} dk'].join(', ')),
                        ]), style: TextStyle(color: t.murekkep2, fontSize: 14)),
                    ]),
                  ),
                ]),
              ),
            ),
          ),
        ),
      ),
      if (dersli)
        AkeDugme('Çöz', key: ValueKey('ana-gorev-coz-${g.id}'), kompakt: true, genis: false, tur: DugmeTuru.metin, basinca: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: model, ders: g.ders)))),
    ]);
  }
}

/// Kapı kartı: bugünkü soru sayısı, kalan ve tek ana eylem. Durumlar: sıradaki adım, ilk soru, hepsi tamam, okunuyor, okunamadı.
/// Kaldığın yerden devam, bu kartın üstündeki [DevamKarti]'dır.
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
    final g = veri, hedef = g == null ? 0 : model.gunlukHedef(g);
    // İlerleme okunmadıysa (yükleniyor/hata) sayı ve kapı çizilmez: "0" ya da "kapalı" gibi yanlış bir ilerleme gösterilmez.
    final bilinen = g != null && hedef > 0 && (durum == _OdakDurumu.veri || durum == _OdakDurumu.bos);
    final soru = bilinen ? g.bugun(simdi).soru : 0, kalan = bilinen ? math.max(0, hedef - soru) : 0;
    String baslik = kalan > 0 ? '$kalan soru kaldı' : 'Hedef tamam', alt, eylem;
    VoidCallback? calistir;
    String? ikinci;
    VoidCallback? ikinciEylem;
    if (durum == _OdakDurumu.yukleniyor) {
      // Yüklenirken "başla" ya da "tamam" gibi bir sonuç söylenmez.
      baslik = 'Programın hazırlanıyor';
      alt = '';
      eylem = '';
    } else if (durum == _OdakDurumu.hata) {
      // Yüklenemedi ≠ henüz veri yok: başarılı boş durum gösterilmez, yeniden dene sunulur; soru çözme bundan etkilenmez.
      baslik = 'Çalışma verin yüklenemedi';
      alt = '${hataMetni(hata ?? 'bilinmiyor')} Soru çözmeye yine de başlayabilirsin.';
      eylem = 'Tekrar dene';
      calistir = tekrar;
      ikinci = 'Yine de soru çöz';
      ikinciEylem = () => model.sekmeGit(1);
    } else {
      final maddeler = g == null ? <ProgramMaddesi>[] : programMaddeleri(g, simdi, model: model, context: context);
      final sira = siradakiAdim(maddeler);
      if (sira == null) {
        alt = maddeler.any((m) => m.haftalik && !m.bitti) ? 'Haftalık mini deneme hazır' : 'Bugünkü adımlar bitti';
        eylem = 'Soru çöz';
        calistir = () => model.sekmeGit(1);
      } else {
        final ilk = soru == 0 && !maddeler.any((m) => m.bitti);
        final konuSec = sira.hedef && durum == _OdakDurumu.bos; // hiç veri ve önerilecek konu yok: konu listesine gidilir
        alt = sira.hedef ? (konuSec ? 'Bir konu seçip başla' : 'Sırada karışık test') : 'Sırada ${sira.ders != null ? sira.baslik.replaceFirst(': ', ', ') : sira.baslik.replaceFirst('Y', 'y').replaceFirst('K', 'k')}';
        eylem = ilk ? 'İlk soruyu çöz' : 'Devam et';
        calistir = konuSec ? () => model.sekmeGit(1) : (sira.hedef && model.karisikAciliyor ? null : sira.calistir);
      }
    }
    return LayoutBuilder(builder: (context, k) {
      final boy = MediaQuery.sizeOf(context).height, genis = k.maxWidth >= 560 && boy > 480, olcek = MediaQuery.textScalerOf(context).scale(16) / 16, buyuk = olcek >= 1.3;
      return EsikKart(
        key: const ValueKey('rota-odagi'),
        oran: bilinen ? soru / hedef : null,
        enAzBoy: genis ? 300 : 212,
        padding: genis ? const EdgeInsets.fromLTRB(32, 28, 32, 28) : EdgeInsets.all(buyuk ? 14 : 18),
        icerik: (context, sahnede) {
          // Sahnenin üzerinde ikincil metin daha koyu/açık tona geçer (duvar ve zemin tonlarında ≥4,5:1).
          final ikincil = sahnede ? Color.lerp(t.murekkep2, t.murekkep, 0.6)! : t.murekkep2;
          Widget dar(Widget w) => sahnede ? ConstrainedBox(constraints: BoxConstraints(maxWidth: math.min(400, k.maxWidth * 0.48)), child: w) : w;
          return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            if (bilinen)
              Semantics(
                label: 'Bugün $soru soru, hedef $hedef',
                child: ExcludeSemantics(
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text.rich(TextSpan(children: [
                      TextSpan(text: '$soru', style: rakamStili(t.murekkep, genis ? 72 : 46)),
                      TextSpan(text: ' / $hedef', style: TextStyle(color: ikincil, fontSize: genis ? 24 : (18 * olcek).clamp(18.0, 28.0).toDouble())),
                    ]), key: const ValueKey('hedef-sayisi'), textScaler: genis ? null : TextScaler.noScaling), // sayı zaten 46 dp; büyük yazıda ana düğme ilk ekranda kalsın
                  ),
                ),
              ),
            if (bilinen) SizedBox(height: genis ? 14 : (buyuk ? 0 : 6)),
            dar(Text(baslik, style: TextStyle(color: t.murekkep, fontSize: genis ? 26 : 19, fontWeight: FontWeight.w700, height: 1.2, letterSpacing: -0.3))),
            if (alt.isNotEmpty) ...[const SizedBox(height: 4), dar(Text(alt, key: const ValueKey('rota-odagi-sirada'), style: TextStyle(color: ikincil, fontSize: genis ? 17 : 15, height: 1.35)))],
            if (eylem.isNotEmpty) ...[
              SizedBox(height: genis ? 40 : (buyuk ? 10 : 18)),
              Wrap(spacing: 10, runSpacing: 8, crossAxisAlignment: WrapCrossAlignment.center, children: [
                AkeDugme(eylem, key: const ValueKey('rota-odagi-eylem'), basinca: calistir, genis: false, simge: bilinen ? Icons.play_arrow_outlined : null),
                if (ikinci != null) AkeDugme(ikinci, key: const ValueKey('rota-odagi-ikinci'), basinca: ikinciEylem, genis: false, tur: DugmeTuru.cizgili),
              ]),
            ],
          ]);
        },
      );
    });
  }
}

class _KonuSatiri extends StatelessWidget {
  final KonuBasarisi konu;
  final UygulamaModeli model;
  final bool ilk;
  const _KonuSatiri({required this.konu, required this.model, this.ilk = false});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return AkeDokun(
      basinca: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: model, ders: konu.ders, konu: konu.konu.isEmpty ? null : konu.konu))),
      child: Container(
        constraints: const BoxConstraints(minHeight: 64),
        padding: const EdgeInsets.symmetric(vertical: 11),
        decoration: ilk ? null : BoxDecoration(border: Border(top: BorderSide(color: t.cizgi2))),
        child: Row(children: [
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                DersKaresi(dersRengi(context, konu.ders).metin),
                const SizedBox(width: 9),
                Expanded(child: Text(konu.konu.isEmpty ? Katalog.dersAdi(konu.ders) : konu.konu, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 16, height: 1.25))),
                const SizedBox(width: 8),
                Text('%${konu.yuzde}', style: rakamStili(t.murekkep, 16, agirlik: FontWeight.w600)),
              ]),
              const SizedBox(height: 7),
              LinearProgressIndicator(value: (konu.yuzde / 100).clamp(0.03, 1.0).toDouble(), minHeight: 3, color: t.mercanDeko, backgroundColor: t.cizgi),
              const SizedBox(height: 6),
              Text('${Katalog.dersAdi(konu.ders)}, ${konu.dogru}/${konu.cozulen} doğru', style: TextStyle(color: t.murekkep2, fontSize: 14)),
            ]),
          ),
          const SizedBox(width: 10),
          Icon(Icons.chevron_right_rounded, color: t.murekkep3, semanticLabel: 'Çöz'),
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
    Widget satir(String ad) => Padding(padding: const EdgeInsets.only(top: 6), child: Text(ad, style: TextStyle(color: t.murekkep2, fontSize: 15)));
    return KartKutu(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const BolumBasligi('Yalnız akeakademi.com\'da'),
        satir('Canlı deneme'),
        satir('Arkadaş ligi ve Sınıfım'),
      ]),
    );
  }
}

class _Iskelet extends StatelessWidget {
  const _Iskelet();
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    Widget kutu(double h) => Container(height: h, margin: const EdgeInsets.only(bottom: 14), decoration: BoxDecoration(color: t.girinti, borderRadius: BorderRadius.circular(AkeKose.md)));
    return Column(children: [const SizedBox(height: 28), kutu(120), kutu(160)]);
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
    widget.model.acikOturumlarDegisti.addListener(_yukle);
    unawaited(_yukle());
  }

  @override
  void dispose() {
    widget.model.acikOturumlarDegisti.removeListener(_yukle);
    super.dispose();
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
      await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => oturumuSurdur(widget.model, a)));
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
        renk: t.girinti,
        padding: const EdgeInsets.fromLTRB(18, 16, 18, 14),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const BolumBasligi('Kaldığın yerden devam et'),
          const SizedBox(height: 8),
          for (final a in _liste)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Row(children: [
                Expanded(
                  child: Text('${a.sinav ? 'Deneme' : 'Soru çözme'}, ${a.cevaplanan}/${a.adet} cevap', style: TextStyle(color: t.murekkep2, fontSize: 14, height: 1.35)),
                ),
                const SizedBox(width: 10),
                AkeDugme('Sürdür', key: ValueKey('devam-et-${a.oturum}'), kompakt: true, genis: false, tur: DugmeTuru.cizgili, basinca: _mesgul ? null : () => unawaited(_ac(a))),
              ]),
            ),
        ]),
      ),
    );
  }
}
