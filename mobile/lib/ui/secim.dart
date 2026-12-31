import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/api.dart';
import '../veri/hak_hesabi.dart';
import '../veri/ilerleme.dart';
import '../veri/katalog.dart';
import '../veri/modeller.dart';
import 'ake_tasarim.dart';
import 'ortak.dart';
import 'soru.dart';
import 'test_ayari.dart';
import 'tema.dart';

/// "Soru çöz" sekmesi: 1) sınavı seç, 2) dersini seç → konu listesi → soru oturumu.
/// Konu/soru sayıları sunucunun /api/soru/ozet yanıtından gelir; soru olmayan ders/konu listelenmez ya da pasif görünür.
class SoruCozSekmesi extends StatefulWidget {
  final UygulamaModeli model;
  const SoruCozSekmesi({super.key, required this.model});
  @override
  State<SoruCozSekmesi> createState() => _SoruCozSekmesiState();
}

class _SoruCozSekmesiState extends State<SoruCozSekmesi> {
  late Future<Ozet> _ozet;
  HesapDurumu? _hak; // bugün kalan ücretsiz hak (sunucu /api/hesap/ben); bilinmiyorsa null
  String _sinav = 'TYT';
  int _sekme = 0; // 0 Konular · 1 Soru ara · 2 Paragraf
  int? _zorluk; // arama ve paragraf için (null = karışık)
  final TextEditingController _ara = TextEditingController();

  @override
  void initState() {
    super.initState();
    _ozet = widget.model.api.ozet();
    _hakYukle();
  }

  Future<void> _hakYukle() async {
    HesapDurumu? d;
    try {
      d = await widget.model.api.hesapDurumu(beklenenHesap: widget.model.kullanici?.id);
    } catch (_) {
      d = widget.model.hesapDurumu;
    }
    if (mounted) setState(() => _hak = d);
  }

  @override
  void dispose() {
    _ara.dispose();
    super.dispose();
  }

  void _yenile() {
    setState(() {
      _ozet = widget.model.api.ozet();
    });
    _hakYukle();
  }

  @override
  Widget build(BuildContext context) {
    final m = widget.model;
    return FutureBuilder<Ozet>(
      future: _ozet,
      builder: (context, s) {
        if (s.connectionState != ConnectionState.done) return const Yukleniyor(metin: 'Sınavlar hazırlanıyor…');
        if (s.hasError) return _hataGorunumu(s.error!, _yenile);
        final ozet = s.data!;
        if (ozet.toplam == 0) {
          return DurumKutusu(simge: Icons.hourglass_empty, baslik: 'Henüz soru yok', aciklama: 'Soru bankası şu an boş görünüyor. Biraz sonra tekrar dene.', dugme: 'Yenile', basinca: _yenile);
        }
        final sinav = Katalog.sinavlar.firstWhere((e) => e.anahtar == _sinav, orElse: () => Katalog.sinavlar.first);
        return AltinaTasan(child: ListView(
          padding: AltKatman.ekle(context, const EdgeInsets.fromLTRB(16, 14, 16, 24)),
          children: [
            const SayfaBasligi('Soru çöz'),
            const SizedBox(height: 14),
            AltCizgiliSekmeler(adlar: const ['Konular', 'Soru ara', 'Paragraf'], secili: _sekme, degisti: (i) => setState(() => _sekme = i), anahtar: 'soru-sekme-'),
            const SizedBox(height: 20),
            TestAyari(
              adet: m.testAdedi,
              hak: _hak,
              stok: _sekme == 2 ? ozet.stok('turkce', konu: 'Paragraf', zorluk: _zorluk) : null,
              degisti: (a) => setState(() => m.testAdedi = a),
            ),
            const SizedBox(height: 22),
            if (_sekme == 1) ..._araGovdesi(context, m)
            else if (_sekme == 2) ..._paragrafGovdesi(context, m, ozet)
            else ...[
            const BolumBasligi('Sınav'),
            const SizedBox(height: 10),
            LayoutBuilder(builder: (context, c) {
              final w = (c.maxWidth - 10) / 2;
              return Wrap(spacing: 10, runSpacing: 10, children: [
                for (final e in Katalog.sinavlar)
                  SizedBox(
                    width: e.anahtar == 'YDT' ? c.maxWidth : w,
                    child: _SinavKarti(sinav: e, soruSayisi: e.dersler.fold<int>(0, (a, d) => a + ozet.dersToplami(d)), secili: e.anahtar == _sinav, basinca: () => setState(() => _sinav = e.anahtar)),
                  ),
              ]);
            }),
            const SizedBox(height: 22),
            const BolumBasligi('Ders'),
            const SizedBox(height: 4),
            LayoutBuilder(builder: (context, c) {
              final w = (c.maxWidth - 24) / 2;
              return Wrap(spacing: 24, children: [
                for (final d in sinav.dersler)
                  SizedBox(
                    width: w,
                    child: _DersKarti(
                      ders: d,
                      konuSayisi: (ozet.konular[d] ?? const <String, int>{}).length,
                      soruSayisi: ozet.dersToplami(d),
                      basinca: ozet.dersToplami(d) == 0 ? null : () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => KonuEkrani(model: m, ders: d, ozet: ozet, hak: _hak))),
                    ),
                  ),
              ]);
            }),
            ],
            const SizedBox(height: 28),
            Text('Yapı: $kYapiNo', key: const ValueKey('yapi-no'), style: TextStyle(color: context.ake.murekkep3, fontSize: 13)),
          ],
        ));
      },
    );
  }

  List<Widget> _araGovdesi(BuildContext context, UygulamaModeli m) {
    final t = context.ake;
    final gecerli = _ara.text.trim().length >= 2;
    return [
      Text('Soru metninde geçen bir kelime yaz.', style: TextStyle(color: t.murekkep2, height: 1.4)),
      const SizedBox(height: 12),
      TextField(
        key: const ValueKey('ara-girdi'),
        controller: _ara,
        maxLength: 60,
        textInputAction: TextInputAction.search,
        decoration: const InputDecoration(labelText: 'Aranacak kelime', hintText: 'Örn. asal, paragraf, mol', border: OutlineInputBorder(), counterText: ''),
        onChanged: (_) => setState(() {}),
        onSubmitted: (_) => gecerli ? _araBaslat(m) : null,
      ),
      const SizedBox(height: 12),
      _ZorlukSecici(secili: _zorluk, degisti: (z) => setState(() => _zorluk = z)),
      const SizedBox(height: 14),
      AkeDugme('Ara ve çöz', key: const ValueKey('ara-baslat'), simge: Icons.search_rounded, basinca: gecerli && !testHakBitti(_hak) ? () => _araBaslat(m) : null),
      if (!gecerli) Padding(padding: const EdgeInsets.only(top: 8), child: Text('En az 2 karakter yaz.', style: TextStyle(color: t.murekkep2, fontSize: 14))),
    ];
  }

  void _araBaslat(UygulamaModeli m) {
    final k = _ara.text.trim().replaceAll(RegExp(r'\s+'), ' ');
    if (k.length < 2) return;
    Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, ara: k, zorluk: _zorluk, adet: m.testAdedi)));
  }

  List<Widget> _paragrafGovdesi(BuildContext context, UygulamaModeli m, Ozet ozet) {
    final t = context.ake;
    final n = (ozet.konular['turkce'] ?? const <String, int>{})['Paragraf'] ?? 0;
    if (n == 0) {
      return [KartKutu(child: Text('Bu soru bankasında “Paragraf” konusu henüz yok.', style: TextStyle(color: t.murekkep2, height: 1.4)))];
    }
    final r = dersRengi(context, 'turkce');
    return [
      Row(children: [DersKaresi(r.metin), const SizedBox(width: 9), Expanded(child: Text('Türkçe, $n soru', style: TextStyle(color: t.murekkep2, fontSize: 15)))]),
      const SizedBox(height: 12),
      _ZorlukSecici(secili: _zorluk, degisti: (z) => setState(() => _zorluk = z)),
      const SizedBox(height: 14),
      AkeDugme('Paragraf çöz', key: const ValueKey('paragraf-baslat'), simge: Icons.menu_book_rounded, basinca: testHakBitti(_hak) || ozet.stok('turkce', konu: 'Paragraf', zorluk: _zorluk) == 0 ? null : () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, ders: 'turkce', konu: 'Paragraf', zorluk: _zorluk, adet: m.testAdedi, stok: ozet.stok('turkce', konu: 'Paragraf', zorluk: _zorluk))))),
    ];
  }

  Widget _hataGorunumu(Object e, VoidCallback tekrar) {
    if (e is ApiHata && e.tur == HataTuru.oturum) return const Yukleniyor(metin: 'Oturum kontrol ediliyor…');
    if (e is ApiHata && e.tur == HataTuru.kapali) {
      return DurumKutusu(
        simge: Icons.construction,
        baslik: 'Soru servisi henüz açık değil',
        aciklama: 'Bu sunucuda mobil soru servisi etkin değil. Test sürümünde Preview adresini kullanmalısın.',
        dugme: 'Tekrar dene',
        basinca: tekrar,
      );
    }
    return DurumKutusu(simge: Icons.cloud_off, baslik: 'Yüklenemedi', aciklama: hataMetni(e), dugme: 'Tekrar dene', basinca: tekrar);
  }
}

class _SinavKarti extends StatelessWidget {
  final Sinav sinav;
  final int soruSayisi;
  final bool secili;
  final VoidCallback basinca;
  const _SinavKarti({required this.sinav, required this.soruSayisi, required this.secili, required this.basinca});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final bos = soruSayisi == 0;
    return Semantics(
      selected: secili,
      label: '${sinav.ad}, ${sinav.aciklama}, $soruSayisi soru',
      child: ExcludeSemantics(
        child: AkeDokun(
          basinca: bos ? null : basinca,
          child: AnimatedContainer(
            duration: gecisSuresi(context, const Duration(milliseconds: 180)),
            constraints: const BoxConstraints(minHeight: 96),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: secili ? t.murekkep : null, borderRadius: BorderRadius.circular(AkeKose.md), border: Border.all(color: secili ? t.murekkep : t.cizgi)),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              BolunmezMetin(sinav.ad, style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, letterSpacing: -0.6, height: 1.1, color: secili ? t.kagit : (bos ? t.murekkep2 : t.murekkep))),
              const SizedBox(height: 4),
              BolunmezMetin(sinav.aciklama, maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(color: secili ? t.kagit : t.murekkep2, fontSize: 14, height: 1.3)),
              const SizedBox(height: 8),
              Text(bos ? 'Henüz soru yok' : '$soruSayisi soru', style: TextStyle(color: secili ? t.kagit : t.murekkep2, fontSize: 14)),
            ]),
          ),
        ),
      ),
    );
  }
}

class _DersKarti extends StatelessWidget {
  final String ders;
  final int konuSayisi;
  final int soruSayisi;
  final VoidCallback? basinca;
  const _DersKarti({required this.ders, required this.konuSayisi, required this.soruSayisi, required this.basinca});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final r = dersRengi(context, ders);
    final bos = basinca == null;
    return Semantics(
      label: '${Katalog.dersAdi(ders)}, ${bos ? 'henüz soru yok' : '$konuSayisi konu, $soruSayisi soru'}',
      child: ExcludeSemantics(
        child: AkeDokun(
          basinca: basinca,
          child: SolSeritKutu(
            serit: bos ? t.cizgiGuclu : r.metin,
            minYukseklik: 58,
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              BolunmezMetin(Katalog.dersAdi(ders), maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w600, fontSize: 16, height: 1.25, color: bos ? t.murekkep2 : t.murekkep)),
              const SizedBox(height: 1),
              Text(bos ? 'Yakında' : '$konuSayisi konu', style: TextStyle(color: t.murekkep2, fontSize: 14)),
            ]),
          ),
        ),
      ),
    );
  }
}

/// Konu seçimi; hesaptaki ilerleme (varsa) her konunun yanında görünür.
class KonuEkrani extends StatefulWidget {
  final UygulamaModeli model;
  final String ders;
  final Ozet ozet;
  final HesapDurumu? hak;
  const KonuEkrani({super.key, required this.model, required this.ders, required this.ozet, this.hak});
  @override
  State<KonuEkrani> createState() => _KonuEkraniState();
}

class _KonuEkraniState extends State<KonuEkrani> {
  Map<String, KonuIlerlemesi> _ilerleme = const {};
  int? _zorluk; // null = karışık
  late Ozet _ozet = widget.ozet;
  late HesapDurumu? _hak = widget.hak;
  /// Test uzunluğu 3 · 5 · 10: model üzerinde durur, böylece önceki ekranda seçilen değer burada da geçerlidir.
  int get _adet => widget.model.testAdedi;

  @override
  void initState() {
    super.initState();
    widget.model.senkron.hesaptanOku().then((v) {
      if (mounted) setState(() => _ilerleme = v);
    }).catchError((Object _) {
      // ilerleme gösterilemese de konu seçimi çalışır
    });
  }

  /// Seçime (konu + zorluk) uyan çözülebilir soru sayısı; bilinmiyorsa null.
  int? _stok(String? konu) => _ozet.stok(widget.ders, konu: konu, zorluk: _zorluk);

  void _baslat(String? konu) {
    final stok = _stok(konu);
    if (stok == 0 || testHakBitti(_hak)) return; // seçimde soru yok ya da hak 0: oturum açılmaz, hak ayrılmaz
    // İstenen adet olduğu gibi gider; ayrılacak hak = min(istenen, kalan hak, stok) (sunucuyla aynı kural, bkz. hak_hesabi.dart).
    Navigator.of(context)
        .push(MaterialPageRoute<void>(
          builder: (_) => SoruEkrani(model: widget.model, ders: widget.ders, konu: konu, zorluk: _zorluk, adet: _adet, stok: stok),
        ))
        .then((_) => _tazele());
  }

  /// Teste gidip dönünce kalan hak ve stok sunucudan yeniden okunur (eski sayı ekranda kalmasın).
  Future<void> _tazele() async {
    try {
      final d = await widget.model.api.hesapDurumu(beklenenHesap: widget.model.kullanici?.id);
      if (mounted) setState(() => _hak = d);
    } catch (_) {}
    try {
      final o = await widget.model.api.ozet();
      if (mounted) setState(() => _ozet = o);
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final r = dersRengi(context, widget.ders);
    final konular = (_ozet.konular[widget.ders] ?? const <String, int>{});
    final adlar = konular.keys.toList()..sort((a, b) => a.compareTo(b));
    return AkeSayfa(
      baslik: Katalog.dersAdi(widget.ders),
      govde: adlar.isEmpty
          ? const DurumKutusu(simge: Icons.hourglass_empty, baslik: 'Bu derste konu yok', aciklama: 'Bu ders için henüz soru eklenmemiş.')
          : ListView(
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 24),
              children: [
                _ZorlukSecici(secili: _zorluk, degisti: (z) => setState(() => _zorluk = z)),
                const SizedBox(height: 18),
                TestAyari(adet: _adet, stok: _stok(null), hak: _hak, degisti: (a) => setState(() => widget.model.testAdedi = a)),
                const SizedBox(height: 18),
                _karisikDugme(),
                const SizedBox(height: 14),
                for (final k in adlar) ...[
                  Semantics(
                    label: '$k, bu konuda ${konular[k]} soru var${_kisaMetni(k) == null ? '' : ', ${_kisaMetni(k)}'}',
                    child: ExcludeSemantics(
                      child: AkeDokun(
                        basinca: _stok(k) == 0 || testHakBitti(_hak) ? null : () => _baslat(k),
                        child: SolSeritKutu(
                          serit: r.metin,
                          minYukseklik: 64,
                          child: Row(children: [
                            Expanded(
                              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                                Text(k, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600, height: 1.25)),
                                const SizedBox(height: 1),
                                Text(_altMetin(k, konular[k] ?? 0), style: TextStyle(color: t.murekkep2, fontSize: 14)),
                                if (_kisaMetni(k) != null) ...[
                                  const SizedBox(height: 2),
                                  Text(_kisaMetni(k)!, key: ValueKey('konu-kisa-$k'), style: TextStyle(color: t.murekkep2, fontSize: 14)),
                                ],
                              ]),
                            ),
                            Icon(Icons.chevron_right_rounded, color: t.murekkep3),
                          ]),
                        ),
                      ),
                    ),
                  ),
                ],
              ],
            ),
    );
  }

  /// Üstteki "Karışık" düğmesi: gerçekten başlayacak soru sayısını gösterir (seçilen adet ders stokuna sığdırılır).
  Widget _karisikDugme() {
    final stok = _stok(null);
    final n = stoklaSinirla(_adet, stok);
    if (n == 0) {
      return KartKutu(child: Text('Bu zorlukta soru yok. Başka bir zorluk seç.', key: const ValueKey('karisik-yok'), style: TextStyle(color: context.ake.murekkep2, height: 1.4)));
    }
    return AkeDugme(
      _zorluk == null ? 'Karışık $n soru' : '$n ${_zorlukAdi(_zorluk!).toLowerCase()} soru',
      key: const ValueKey('karisik-baslat'),
      basinca: testHakBitti(_hak) ? null : () => _baslat(null),
      simge: Icons.shuffle_rounded,
    );
  }

  /// Konu satırı: seçilen test uzunluğu o konunun (ve zorluğun) stokundan büyükse gerçekten başlayacak sayıyı söyler; stok yoksa nedenini.
  String? _kisaMetni(String konu) {
    final stok = _stok(konu);
    if (stok == null) return null;
    if (stok == 0) return _zorluk == null ? 'Soru yok' : 'Bu zorlukta soru yok';
    if (_adet <= stok) return null;
    return '$stok soruluk test başlar';
  }

  /// Konudaki toplam soru sayısı (test uzunluğu değil); ilerleme varsa yanına eklenir.
  String _altMetin(String konu, int n) {
    final p = _ilerleme['${widget.ders}|$konu'];
    if (p == null || p.toplam == 0) return '$n soru';
    final yuzde = (p.dogru * 100 / p.toplam).round(); // site `konuOzet` ile aynı: boşlar da sayılır
    return '$n soru, ${p.toplam} çözüldü, %$yuzde doğru';
  }
}

String _zorlukAdi(int z) => z == 1 ? 'Kolay' : (z == 2 ? 'Orta' : 'Zor');

/// Sitedeki "Zorluk" seçimi: Karışık · Kolay · Orta · Zor (sunucu `zorluk` filtresi 1/2/3; yoksa karışık).
class _ZorlukSecici extends StatelessWidget {
  final int? secili;
  final ValueChanged<int?> degisti;
  const _ZorlukSecici({required this.secili, required this.degisti});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final secenekler = <(int?, String)>[(null, 'Karışık'), (1, 'Kolay'), (2, 'Orta'), (3, 'Zor')];
    return Semantics(
      container: true,
      label: 'Zorluk seçimi',
      child: DilimZemini(
        child: Row(children: [
          for (final (z, ad) in secenekler)
            Expanded(
              child: Semantics(
                button: true,
                selected: secili == z,
                label: ad,
                child: ExcludeSemantics(
                  child: AkeDokun(
                    basinca: () => degisti(z),
                    child: Container(
                      key: ValueKey('zorluk-${z ?? 0}'),
                      height: 48,
                      alignment: Alignment.center,
                      decoration: dilimSusu(t, secili == z),
                      child: FittedBox(fit: BoxFit.scaleDown, child: Text(ad, maxLines: 1, style: dilimYazisi(t, secili == z))),
                    ),
                  ),
                ),
              ),
            ),
        ]),
      ),
    );
  }
}
