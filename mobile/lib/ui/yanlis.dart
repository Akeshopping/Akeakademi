import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/katalog.dart';
import '../veri/yanlis_defteri.dart';
import 'ake_tasarim.dart';
import 'mat_metin.dart';
import 'ortak.dart';
import 'soru.dart';
import 'tema.dart';

const _harfler = ['A', 'B', 'C', 'D', 'E'];

/// Yanlış defterim: sitedeki "Tekrar" sayfasının karşılığı. Yeniden çözme ve benzer soru normal sunucu oturumudur (hak ve cevap kuralı aynı).
class YanlisSekmesi extends StatefulWidget {
  final UygulamaModeli model;
  const YanlisSekmesi({super.key, required this.model});
  @override
  State<YanlisSekmesi> createState() => _YanlisSekmesiState();
}

class _YanlisSekmesiState extends State<YanlisSekmesi> {
  late final DefterDeposu _depo = DefterDeposu(widget.model.api, widget.model.senkron);
  List<YanlisKaydi>? _liste;
  Object? _hata;
  String? _islemHatasi;
  bool _ogrenilenler = false;
  String? _ders;
  final Set<String> _acik = {}; // çözümü açık kayıtlar
  bool _mesgul = false;
  int _nesil = 0; // yalnız en son okuma ekrana uygulanır

  @override
  void initState() {
    super.initState();
    _oku();
  }

  Future<void> _oku() async {
    final n = ++_nesil;
    setState(() => _hata = null);
    try {
      final l = await _depo.oku();
      if (mounted && n == _nesil) setState(() => _liste = l);
    } catch (e) {
      // Daha önce okunmuş liste varsa ekranda kalır; hata üstte söylenir.
      if (mounted && n == _nesil) setState(() => _liste == null ? _hata = e : _islemHatasi = 'Defter yenilenemedi: ${hataMetni(e)}');
    }
  }

  Future<void> _ac(Widget ekran) async {
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => ekran));
    if (mounted) await _oku();
  }

  void _coz(List<YanlisKaydi> l) {
    final ids = [for (final y in l.take(kTekrarEnCok)) y.id];
    if (ids.isEmpty) return;
    _ac(SoruEkrani(model: widget.model, tekrar: ids, adet: ids.length, donusEtiketi: 'Yanlış defterine dön', donusBildir: _donus));
  }

  void _benzer(YanlisKaydi y) => _ac(SoruEkrani(model: widget.model, ders: y.ders, konu: y.konu, haric: [y.id], adet: 5, donusEtiketi: 'Yanlış defterine dön', donusBildir: _donus));

  void _donus() {
    if (mounted) _oku();
  }

  Future<void> _ogrendim(YanlisKaydi y, bool deger) async {
    if (_mesgul) return;
    setState(() {
      _mesgul = true;
      _islemHatasi = null;
    });
    var tamam = false;
    try {
      tamam = await _depo.ogrenildi(y, deger);
      if (!tamam && mounted) setState(() => _islemHatasi = 'Bu soru başka bir cihazda yeniden çözüldü; defter yenilendi.');
    } catch (e) {
      if (mounted) setState(() => _islemHatasi = 'Kaydedilemedi: ${hataMetni(e)}');
    }
    await _oku();
    if (!mounted) return;
    setState(() => _mesgul = false);
    if (!tamam || !deger) return;
    final m = ScaffoldMessenger.maybeOf(context);
    m?.hideCurrentSnackBar();
    m?.showSnackBar(SnackBar(
      key: const ValueKey('defter-ogrenildi'),
      duration: const Duration(seconds: 6),
      content: const Text('Öğrenilenlere taşındı'),
      action: SnackBarAction(label: 'Geri al', onPressed: () => _ogrendim(y, false)),
    ));
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    if (_hata != null) {
      return DurumKutusu(
        key: const ValueKey('defter-hata'),
        simge: Icons.cloud_off,
        baslik: 'Defter getirilemedi',
        aciklama: '${hataMetni(_hata!)}\nBu, defterinin boş olduğu anlamına gelmez; kayıtların silinmedi.',
        dugme: 'Tekrar dene',
        basinca: _oku,
      );
    }
    if (_liste == null) return const Yukleniyor(metin: 'Yanlışların getiriliyor…');
    final simdi = widget.model.saat();
    final hepsi = _liste!;
    final acik = hepsi.where((y) => !y.ogrenildi).toList();
    final bitti = hepsi.where((y) => y.ogrenildi).toList()..sort((a, b) => b.tarihMs.compareTo(a.tarihMs));
    final sekme = _ogrenilenler ? bitti : acik;
    final dersler = {for (final y in sekme) y.ders}.toList()..sort((a, b) => Katalog.dersAdi(a).compareTo(Katalog.dersAdi(b)));
    final ders = dersler.contains(_ders) ? _ders : null; // son kaydı biten dersin süzgeci kalmaz
    final liste = ders == null ? sekme : sekme.where((y) => y.ders == ders).toList();
    final cozulebilir = liste.where((y) => !y.uretilmis).toList();
    final vakti = cozulebilir.where((y) => y.vakti(simdi)).toList();
    final sonraki = cozulebilir.where((y) => !y.vakti(simdi)).toList();
    return RefreshIndicator(
      color: t.mercan,
      backgroundColor: t.kart,
      onRefresh: _oku,
      child: SayfaListesi(
        physics: const AlwaysScrollableScrollPhysics(),
        sol: [
          const Text('Yanlış defterim', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, height: 1.15)),
          const SizedBox(height: 6),
          Text('Yanlış ya da boş bıraktığın sorular 1, 3 ve 7 gün sonra yeniden karşına çıkar. Üç tekrarda da doğru çözersen öğrenilmiş sayılır.', style: TextStyle(color: t.murekkep2, height: 1.4)),
          const SizedBox(height: 14),
          Wrap(spacing: 8, runSpacing: 8, children: [
            _Cip('Tekrar edilecek (${acik.length})', key: const ValueKey('defter-acik'), secili: !_ogrenilenler, basinca: () => setState(() => _ogrenilenler = false)),
            _Cip('Öğrenilenler (${bitti.length})', key: const ValueKey('defter-ogrenilen'), secili: _ogrenilenler, basinca: () => setState(() => _ogrenilenler = true)),
          ]),
          if (dersler.length > 1) ...[
            const SizedBox(height: 10),
            Text('Ders', style: TextStyle(color: t.murekkep2, fontSize: 13, fontWeight: FontWeight.w600)),
            const SizedBox(height: 6),
            Wrap(spacing: 8, runSpacing: 8, children: [
              _Cip('Tümü', key: const ValueKey('defter-ders-tumu'), secili: ders == null, basinca: () => setState(() => _ders = null)),
              for (final d in dersler) _Cip(Katalog.dersAdi(d), key: ValueKey('defter-ders-$d'), secili: ders == d, basinca: () => setState(() => _ders = d)),
            ]),
          ],
          if (_islemHatasi != null) ...[
            const SizedBox(height: 12),
            Semantics(liveRegion: true, child: KartKutu(key: const ValueKey('defter-islem-hatasi'), renk: t.uyariZemin, kenar: t.uyari, child: Text(_islemHatasi!, style: TextStyle(color: t.uyari)))),
          ],
          const SizedBox(height: 14),
          if (liste.isEmpty)
            KartKutu(
              key: const ValueKey('defter-bos'),
              child: Text(_ogrenilenler ? 'Henüz öğrenildi olarak işaretlenen soru yok.' : 'Tekrar bekleyen soru yok. Soru ya da deneme çözdükçe yanlışların burada toplanır.', style: TextStyle(color: t.murekkep2, height: 1.4)),
            )
          else ...[
            if (!_ogrenilenler && cozulebilir.isNotEmpty) ...[
              if (vakti.isNotEmpty)
                AkeDugme('Bugünkü ${vakti.length > kTekrarEnCok ? kTekrarEnCok : vakti.length} tekrarı çöz', key: const ValueKey('defter-bugun'), simge: Icons.replay_rounded, basinca: () => _coz(vakti))
              else
                Text('Bugün tekrar edilecek yanlış yok. Sıradaki tekrar: ${sonraki.first.tekrarEtiketi(simdi).toLowerCase()}.', key: const ValueKey('defter-sonraki'), style: TextStyle(color: t.murekkep2, height: 1.4)),
              if (sonraki.isNotEmpty) ...[
                const SizedBox(height: 10),
                AkeDugme('${cozulebilir.length > kTekrarEnCok ? kTekrarEnCok : cozulebilir.length} soruyu şimdi çöz', key: const ValueKey('defter-hepsi'), tur: DugmeTuru.cizgili, basinca: () => _coz([...vakti, ...sonraki])),
              ],
              const SizedBox(height: 14),
            ],
            for (final y in liste.take(80)) _Kart(
              kayit: y,
              simdi: simdi,
              acik: _acik.contains(y.id),
              mesgul: _mesgul,
              cozumAc: () => setState(() => _acik.contains(y.id) ? _acik.remove(y.id) : _acik.add(y.id)),
              coz: y.uretilmis ? null : () => _coz([y]),
              benzer: y.uretilmis || y.konu.isEmpty ? null : () => _benzer(y),
              ogrendim: () => _ogrendim(y, !y.ogrenildi),
            ),
            if (liste.length > 80) Text('İlk 80 soru gösteriliyor.', style: TextStyle(color: t.murekkep3, fontSize: 13)),
          ],
        ],
      ),
    );
  }
}

/// Tek seçimli hap (en az 48 dp).
class _Cip extends StatelessWidget {
  final String metin;
  final bool secili;
  final VoidCallback basinca;
  const _Cip(this.metin, {super.key, required this.secili, required this.basinca});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Semantics(
      button: true,
      selected: secili,
      label: metin,
      child: ExcludeSemantics(
        child: AkeDokun(
          basinca: basinca,
          child: Container(
            constraints: const BoxConstraints(minHeight: 48),
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            decoration: BoxDecoration(color: secili ? t.mercanYumusak : t.kart, borderRadius: BorderRadius.circular(12), border: Border.all(color: secili ? t.mercan : t.cizgiGuclu, width: secili ? 2 : 1)),
            child: Column(mainAxisSize: MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [Text(metin, style: TextStyle(color: secili ? t.mercan : t.murekkep, fontWeight: FontWeight.w700, fontSize: 14))]),
          ),
        ),
      ),
    );
  }
}

class _Kart extends StatelessWidget {
  final YanlisKaydi kayit;
  final DateTime simdi;
  final bool acik;
  final bool mesgul;
  final VoidCallback cozumAc;
  final VoidCallback? coz;
  final VoidCallback? benzer;
  final VoidCallback ogrendim;
  const _Kart({required this.kayit, required this.simdi, required this.acik, required this.mesgul, required this.cozumAc, required this.coz, required this.benzer, required this.ogrendim});

  String _sik(int i) => '${i < _harfler.length ? _harfler[i] : '?'}) ${kayit.secenekler[i]}';

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final y = kayit;
    final bugun = y.vakti(simdi);
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: SolSeritKutu(
        key: ValueKey('defter-${y.id}'),
        serit: dersRengi(context, y.ders).metin,
        padding: const EdgeInsets.fromLTRB(14, 14, 14, 12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('${Katalog.dersAdi(y.ders)}${y.konu.isEmpty ? '' : ' · ${y.konu}'} · ${y.kac} kez yanlış', style: TextStyle(color: t.murekkep2, fontSize: 13)),
          const SizedBox(height: 6),
          MatMetin(y.metin, maxLines: acik ? null : 3, overflow: acik ? null : TextOverflow.ellipsis, stil: const TextStyle(fontWeight: FontWeight.w600, height: 1.4)),
          const SizedBox(height: 8),
          if (!y.ogrenildi) Wrap(spacing: 8, runSpacing: 6, children: [
            Hap(y.tekrarEtiketi(simdi), zemin: bugun ? t.uyariZemin : t.girinti, yazi: bugun ? t.uyari : t.murekkep2),
            if (y.tekrarDogru > 0) Hap('${y.tekrarDogru}/$kTekrarHedef tekrar', zemin: t.dogruZemin, yazi: t.dogru),
          ]),
          if (acik) ...[
            const SizedBox(height: 10),
            if (y.paragraf != null) ...[Text(y.paragraf!, style: TextStyle(color: t.murekkep, height: 1.5)), const SizedBox(height: 10)],
            MatMetin('Doğru cevap: ${_sik(y.dogruSecenek)}', stil: TextStyle(color: t.dogru, fontWeight: FontWeight.w600, height: 1.4)),
            const SizedBox(height: 4),
            MatMetin(y.sonSecim >= 0 && y.sonSecim < y.secenekler.length ? 'Senin cevabın: ${_sik(y.sonSecim)}' : 'Boş bıraktın', stil: TextStyle(color: y.sonSecim >= 0 ? t.yanlis : t.murekkep2, fontWeight: FontWeight.w600, height: 1.4)),
            if (y.aciklama.isNotEmpty) ...[const SizedBox(height: 8), MatMetin(y.aciklama, stil: TextStyle(color: t.murekkep, height: 1.5))],
          ],
          const SizedBox(height: 10),
          Wrap(spacing: 8, runSpacing: 8, children: [
            if (coz != null) AkeDugme('Çöz', key: ValueKey('defter-coz-${y.id}'), kompakt: true, genis: false, basinca: coz),
            if (benzer != null) AkeDugme('Benzerini çöz', key: ValueKey('defter-benzer-${y.id}'), kompakt: true, genis: false, tur: DugmeTuru.cizgili, basinca: benzer),
            AkeDugme(acik ? 'Çözümü gizle' : 'Çözümü göster', key: ValueKey('defter-cozum-${y.id}'), kompakt: true, genis: false, tur: DugmeTuru.metin, basinca: cozumAc),
            AkeDugme(y.ogrenildi ? 'Yeniden tekrara al' : 'Öğrendim', key: ValueKey('defter-ogrendim-${y.id}'), kompakt: true, genis: false, tur: DugmeTuru.metin, basinca: mesgul ? null : ogrendim),
          ]),
        ]),
      ),
    );
  }
}
