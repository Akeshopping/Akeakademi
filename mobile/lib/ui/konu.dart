import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/api.dart';
import '../veri/konu.dart';
import 'ortak.dart';
import 'plan.dart';
import 'tema.dart';

/// Konu anlatımı (TASLAK dalı). İçerik ve erişim kuralı SUNUCUDA (/api/konu); web ile aynı içerik, aynı kural.
/// Ekran yalnız sunucunun verdiğini gösterir: ücretli metin uygulamada gömülü değildir, "Satın al" yalnız sunucu satinAlmaAcik derse görünür.
/// Telefon (320–430), katlanabilir/tablet (600–1200) ve iPad aynı kodu kullanır: içerik OkumaSutunu ile okunaklı genişlikte tutulur.
class _ZatenVar implements Exception { const _ZatenVar(); }

class KonuEkrani extends StatefulWidget {
  final UygulamaModeli model;
  const KonuEkrani({super.key, required this.model});
  @override
  State<KonuEkrani> createState() => _KonuEkraniState();
}

class _KonuEkraniState extends State<KonuEkrani> {
  AkeApi get _api => widget.model.api;
  KonuKatalogu? _kat;
  String? _hata;
  bool _kapali = false, _yukleniyor = true;
  KonuTam? _konu;
  KonuKilidi? _kilit;
  bool _tamYukleniyor = false;
  final Map<int, int> _sec = {};
  YoklamaSonucu? _sonuc;
  KonuKilidi? _sonrakiKilit;
  bool _bitti = false;
  KonuIlgili? _ilgili;
  final ScrollController _kaydirma = ScrollController(); // konu sayfası listesi: uyarı çıkınca en üste (uyarının olduğu yer) dönmek için
  bool _acHata = false; // açılış kaydı (POST ac) başarısız: öğrenciye açıkça söylenir; başarıda ayrıca 'kaydedildi' denmez
  bool _planYaziyor = false; // çift dokunma / yarış: bir plan yazımı bitmeden ikincisi başlamaz

  @override
  void dispose() {
    _kaydirma.dispose();
    super.dispose();
  }

  @override
  void initState() {
    super.initState();
    _katalogYukle();
  }

  Future<void> _katalogYukle() async {
    setState(() { _yukleniyor = true; _hata = null; _kapali = false; });
    try {
      final j = await _api.konuIstek('GET', 'katalog');
      if (!mounted) return;
      setState(() { _kat = KonuKatalogu.fromJson(j); _yukleniyor = false; });
    } on ApiHata catch (e) {
      if (!mounted) return;
      setState(() { _yukleniyor = false; if (e.tur == HataTuru.kapali || e.durum == 404) { _kapali = true; } else { _hata = e.tur == HataTuru.ag ? 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.' : 'Konu listesi şu an alınamadı.'; } });
    }
  }

  Future<void> _ac(KonuOzeti k) async {
    setState(() { _konu = null; _kilit = null; _sec.clear(); _sonuc = null; _sonrakiKilit = null; _bitti = false; _ilgili = null; _acHata = false; _planYaziyor = false; _tamYukleniyor = true; });
    try {
      final j = await _api.konuIstek('GET', '${k.id}/kisa');
      if (!mounted) return;
      setState(() { _konu = KonuTam.fromJson(_m(j['konu'])); _tamYukleniyor = false; });
    } on ApiHata {
      if (!mounted) return;
      setState(() => _tamYukleniyor = false);
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Bu konu için anlatım henüz hazır değil.')));
    }
  }

  Map<String, dynamic> _m(Object? v) => v is Map ? Map<String, dynamic>.from(v) : const {};

  Future<void> _tamAc() async {
    final k = _konu;
    if (k == null) return;
    if (!_api.girisli) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Tam anlatım için önce giriş yap.')));
      return;
    }
    setState(() => _tamYukleniyor = true);
    try {
      final j = await _api.konuIstek('GET', '${k.ozet.id}/tam');
      if (!mounted) return;
      setState(() { _konu = KonuTam.fromJson(_m(j['konu'])); _tamYukleniyor = false; });
      // Açılış kaydı açık kullanıcı eylemidir (GET yazmaz): sessiz; başarısızlığı ekranı bozmaz.
      _acKaydet(k.ozet.id);
      // İlgili soru sayısı (web ile aynı): yalnız sayı; başarısızlık sessiz, etiket hiç gösterilmez (sahte sayı yok).
      final id = k.ozet.id;
      _api.konuIstek('GET', '$id/ilgili').then((r) { if (mounted && _konu?.ozet.id == id) setState(() => _ilgili = KonuIlgili.fromJson(r)); }, onError: (_) {});
    } on ApiHata catch (e) {
      if (!mounted) return;
      setState(() { _tamYukleniyor = false; if (e.tur == HataTuru.limit) { _kilit = KonuKilidi.fromJson(e.govde); } });
      if (e.tur != HataTuru.limit) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Tam anlatım şu an açılamadı.')));
    }
  }

  /// Açılış kaydı: sonucu YOK SAYILMAZ. Başarısızsa (ağ, 503 vb.) uyarı kartı çıkar; okuma engellenmez. Sunucu uç noktası idempotenttir (tekrar denemek güvenli).
  Future<void> _acKaydet(String id) async {
    if (mounted && _konu?.ozet.id == id && _acHata) setState(() => _acHata = false);
    bool hata = false;
    try {
      await _api.konuIstek('POST', '$id/ac', govde: const {});
    } catch (_) {
      hata = true;
    }
    if (mounted && _konu?.ozet.id == id) {
      setState(() => _acHata = hata);
      // Uyarı listenin en üstünde: öğrenci aşağı kaydırmışsa kaçırmasın.
      if (hata && _kaydirma.hasClients && _kaydirma.offset > 0) _kaydirma.jumpTo(0);
    }
  }

  /// "İlk tekrarı planıma ekle": YALNIZ bu düğmeye dokunulunca plan yazılır (konu açmak/GET plan yazmaz). Web ile aynı kural:
  /// gün = bugün + ilk aralık günü (0 ise 1), metin ≤140; aynı metin + aynı gün + yapılmamış görev varsa EKLENMEZ (tekrar eden istek çift görev yapmaz).
  /// Koşullu yazma 409 verirse PlanDeposu yeniden okuyup aynı denetimle yeniden dener; yanıt kaybolup kullanıcı tekrar dokunursa da aynı denetim çift görevi engeller.
  Future<void> _planaEkle() async {
    final k = _konu;
    if (k == null || _planYaziyor || k.tekrarBaslik.isEmpty) return;
    setState(() => _planYaziyor = true);
    final gun = konuPlanGunu(widget.model.saat().weekday - 1, k.tekrarGunleri);
    final metin = konuPlanMetni(k.ozet.konu, k.tekrarBaslik);
    var eklendi = false;
    String ileti;
    try {
      final depo = PlanDeposu(_api);
      // Önce yalnız oku: zaten varsa HİÇ yazma (gereksiz yazma ve çift görev yok).
      final (belge, _) = await depo.oku();
      if (PlanDeposu.gorevler(belge).any((g) => g.metin == metin && g.gun == gun && !g.bitti)) throw const _ZatenVar();
      await depo.uygula((l) {
        eklendi = false;
        if (l.any((g) => g.metin == metin && g.gun == gun && !g.bitti)) return l;
        eklendi = true;
        return [...l, GorevKaydi(id: yeniGorevKimligi(), gun: gun, metin: metin, ders: k.ozet.ders, dakika: k.tekrarDakika.clamp(0, 600).toInt(), bitti: false)];
      });
      ileti = eklendi ? 'İlk tekrar planına eklendi.' : 'Bu tekrar zaten planında.';
    } on _ZatenVar {
      ileti = 'Bu tekrar zaten planında.';
    } catch (e) {
      ileti = 'Plana eklenemedi: ${hataMetni(e)}';
    }
    if (!mounted) return;
    setState(() => _planYaziyor = false);
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(ileti)));
  }

  Future<void> _kontrol() async {
    final k = _konu;
    if (k == null || _sec.length != k.yoklama.length) return;
    try {
      final j = await _api.konuIstek('POST', '${k.ozet.id}/yoklama', govde: {'cevaplar': [for (var i = 0; i < k.yoklama.length; i++) _sec[i]]});
      if (!mounted) return;
      setState(() => _sonuc = YoklamaSonucu.fromJson(j));
    } on ApiHata {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Kontrol gönderilemedi.')));
    }
  }

  Future<void> _bitir() async {
    final k = _konu;
    if (k == null) return;
    try {
      final j = await _api.konuIstek('POST', '${k.ozet.id}/bitir', govde: const {});
      if (!mounted) return;
      final s = _m(j['sonraki']);
      setState(() { _bitti = true; _sonrakiKilit = s['limit'] is Map ? KonuKilidi.fromJson(_m(s['limit'])) : null; });
    } on ApiHata {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Konu işaretlenemedi.')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Scaffold(
      appBar: AppBar(title: Text(_konu == null ? 'Konu anlatımı' : _konu!.ozet.konu), leading: BackButton(onPressed: () { if (_konu != null) { setState(() => _konu = null); } else { Navigator.of(context).maybePop(); } })),
      body: SafeArea(top: false, bottom: false, child: _govde(t)),
    );
  }

  Widget _govde(AkeTok t) {
    if (_yukleniyor || (_tamYukleniyor && _konu == null)) return const Center(child: CircularProgressIndicator());
    if (_kapali) return const DurumKutusu(simge: Icons.menu_book_rounded, baslik: 'Konu anlatımı henüz açık değil', aciklama: 'Hazırlanan konular eğitmen onayından geçmeden yayımlanmaz.');
    if (_hata != null) return DurumKutusu(simge: Icons.wifi_off_rounded, baslik: 'Konular alınamadı', aciklama: _hata!, dugme: 'Tekrar dene', basinca: _katalogYukle);
    final k = _konu;
    if (k != null) return _konuSayfasi(t, k);
    final c = _kat!;
    return OkumaSutunu(child: ListView(padding: const EdgeInsets.fromLTRB(16, 12, 16, 24), children: [
      Semantics(container: true, child: Text('${c.toplam} konu, ${c.yayinda} yayında. Resmî kazanım eşlemeleri eğitmen doğrulaması bekliyor.', key: const ValueKey('konu-durum'), style: TextStyle(color: t.murekkep2, fontSize: 15))),
      if (c.erisim.isNotEmpty)
        Padding(padding: const EdgeInsets.only(top: 12), child: KartKutu(padding: const EdgeInsets.symmetric(vertical: 18), child: Semantics(container: true, child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const BolumBasligi('Ne açık, ne kapalı?'),
          for (final e in c.erisim) Padding(padding: const EdgeInsets.only(top: 6), child: Text('${e.baslik}${e.sende ? ', sende açık' : ''}: ${e.metin}${e.ek.isEmpty ? '' : ' ${e.ek}'}', style: const TextStyle(fontSize: 14))),
        ])))),
      for (final sn in const ['TYT', 'AYT', 'YDT']) ...[
        Padding(padding: const EdgeInsets.only(top: 16, bottom: 6), child: BolumBasligi(sn)),
        for (final d in c.dersler.where((d) => d.sinav == sn))
          KartKutu(padding: const EdgeInsets.symmetric(vertical: 18), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(d.ad, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
            if (d.konular.isEmpty) Text('${d.bos} (soru bankasında ${d.adayKonu} konu adı var)', style: TextStyle(color: t.murekkep2, fontSize: 14)),
            for (final o in d.konular)
              Material(type: MaterialType.transparency, child: ListTile(contentPadding: EdgeInsets.zero, title: Text(o.konu), subtitle: Text([if (o.etiket != null) o.etiket!, o.altKonu].where((x) => x.isNotEmpty).join(', ')), trailing: const Icon(Icons.chevron_right_rounded), onTap: () => _ac(o))),
          ])),
      ],
    ]));
  }

  Widget _konuSayfasi(AkeTok t, KonuTam k) {
    return OkumaSutunu(child: ListView(controller: _kaydirma, padding: const EdgeInsets.fromLTRB(16, 12, 16, 32), children: [
      // Açılış kaydı uyarısı EN ÜSTTE: uzun anlatımı kaydırmadan görünür; okumayı engellemez.
      if (_acHata)
        KartKutu(padding: const EdgeInsets.symmetric(vertical: 18), child: Semantics(liveRegion: true, container: true, child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('Bu konunun açılışı ilerlemene kaydedilemedi.', style: TextStyle(fontWeight: FontWeight.w700)),
          const SizedBox(height: 6),
          // Eylem başlığın hemen altında: büyük yazı/320 dp'de de ilk görünümde kalır; ipucu eylemin ALTINDA.
          AkeDugme('Kaydı tekrar dene', basinca: () => _acKaydet(k.ozet.id)),
          const SizedBox(height: 6),
          const Text('Okumaya devam edebilirsin.', style: TextStyle(fontSize: 14)),
        ]))),
      if (k.ozet.etiket != null) KartKutu(padding: const EdgeInsets.symmetric(vertical: 18), child: Semantics(liveRegion: true, child: Text('${k.ozet.etiket}${k.ozet.kazanimNotu != null ? '\n${k.ozet.kazanimNotu}' : ''}', style: const TextStyle(fontWeight: FontWeight.w700)))),
      KartKutu(padding: const EdgeInsets.symmetric(vertical: 18), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const BolumBasligi('1 dakikalık özet'),
        const SizedBox(height: 6), Text(k.kisaMetin, style: AkeYazi.cozum),
        for (final m in k.kisaMaddeler) Text('• $m'),
      ])),
      if (!k.tamAcik && _kilit == null) Padding(padding: const EdgeInsets.only(top: 12), child: AkeDugme(_tamYukleniyor ? 'Açılıyor…' : 'Tam anlatımı aç', basinca: _tamYukleniyor ? null : _tamAc)),
      if (_kilit != null) _kilitKutusu(t, _kilit!),
      if (k.tamAcik) ...[
        for (var i = 0; i < k.bolumler.length; i++) KartKutu(padding: const EdgeInsets.symmetric(vertical: 18), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [BolumBasligi(k.bolumler[i].baslik), const SizedBox(height: 6), Text(k.bolumler[i].govde, style: AkeYazi.cozum)])),
        for (final o in k.ornekler) KartKutu(padding: const EdgeInsets.symmetric(vertical: 18), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [const BolumBasligi('Çözümlü örnek'), Text(o.soru, style: const TextStyle(fontWeight: FontWeight.w600)), for (var i = 0; i < o.adimlar.length; i++) Text('${i + 1}. ${o.adimlar[i]}'), Text('Sonuç: ${o.sonuc}')])),
        KartKutu(padding: const EdgeInsets.symmetric(vertical: 18), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [const BolumBasligi('Sık yapılan hatalar'), for (final h in k.hatalar) Padding(padding: const EdgeInsets.only(top: 6), child: Text('Hata: ${h.hata}\nDoğrusu: ${h.duzeltme}'))])),
        KartKutu(padding: const EdgeInsets.symmetric(vertical: 18), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const BolumBasligi('3 soruluk kontrol'),
          for (var i = 0; i < k.yoklama.length; i++) Semantics(container: true, label: '${i + 1}. soru', child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Padding(padding: const EdgeInsets.only(top: 10), child: Text('${i + 1}. ${k.yoklama[i].soru}', style: const TextStyle(fontWeight: FontWeight.w600))),
            for (var j = 0; j < k.yoklama[i].secenekler.length; j++)
              Semantics(
                inMutuallyExclusiveGroup: true,
                checked: _sec[i] == j,
                child: Material(type: MaterialType.transparency, child: ListTile(
                  key: ValueKey('konu-sec-$i-$j'),
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  minVerticalPadding: 12,
                  leading: Icon(_sec[i] == j ? Icons.radio_button_checked_rounded : Icons.radio_button_unchecked_rounded, color: _sec[i] == j ? t.murekkep : t.cizgiGuclu),
                  title: Text(k.yoklama[i].secenekler[j]),
                  onTap: _sonuc != null ? null : () => setState(() => _sec[i] = j),
                )),
              ),
            if (_sonuc != null) Semantics(liveRegion: true, child: Text(_sonuc!.maddeler[i].dogru ? 'Doğru. ${_sonuc!.maddeler[i].aciklama}' : 'Yanlış. Doğru seçenek: ${k.yoklama[i].secenekler[_sonuc!.maddeler[i].dogruSecenek]}. ${_sonuc!.maddeler[i].aciklama}')),
          ])),
          const SizedBox(height: 10),
          if (_sonuc == null) AkeDugme('Kontrol et', basinca: _sec.length == k.yoklama.length ? _kontrol : null) else Semantics(liveRegion: true, child: Text('${_sonuc!.skor}/${_sonuc!.toplam} doğru. ${_sonuc!.kisiselMesaj ?? ''}', style: const TextStyle(fontWeight: FontWeight.w700))),
        ])),
        if (_ilgili != null && _ilgili!.gorunur)
          Semantics(container: true, child: Padding(padding: const EdgeInsets.symmetric(vertical: 8), child: Text('${_ilgili!.etiket}: ${_ilgili!.uygunSayi} soru. Bu sayı konu adından değil, tek tek incelenen soru kimliklerinden gelir.', style: TextStyle(color: t.murekkep2, fontSize: 14)))),
        if (k.tekrarBaslik.isNotEmpty) KartKutu(padding: const EdgeInsets.symmetric(vertical: 18), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('Tekrar adımı: ${k.tekrarBaslik} (${k.tekrarDakika} dk)', style: const TextStyle(fontSize: 14)),
          const SizedBox(height: 8),
          AkeDugme(_planYaziyor ? 'Ekleniyor…' : 'İlk tekrarı planıma ekle', basinca: _planYaziyor ? null : _planaEkle),
          const SizedBox(height: 6),
          Text('Plana yalnız İLK tekrar (${k.tekrarGunleri.isEmpty || k.tekrarGunleri.first == 0 ? 1 : k.tekrarGunleri.first}. gün sonrası) eklenir.${k.tekrarGunleri.length > 1 ? ' Sonraki tekrarlar (${k.tekrarGunleri.skip(1).join('. ve ')}. gün) için tarihli tekrar henüz yok.' : ''}', style: TextStyle(color: t.murekkep2, fontSize: 14)),
        ])),
        AkeDugme('Konuyu bitir', basinca: _bitir),
        if (_bitti) Padding(padding: const EdgeInsets.only(top: 12), child: Semantics(liveRegion: true, child: const Text('Konu tamamlandı.', style: TextStyle(fontWeight: FontWeight.w700)))),
        if (_bitti && _sonrakiKilit != null) _kilitKutusu(t, _sonrakiKilit!),
      ],
    ]));
  }

  Widget _kilitKutusu(AkeTok t, KonuKilidi l) => KartKutu(padding: const EdgeInsets.symmetric(vertical: 18), child: Semantics(container: true, child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const BolumBasligi('Sonraki konular kilitli'),
        const SizedBox(height: 4), Text(l.mesaj),
        const SizedBox(height: 8),
        // "Satın al" yalnız sunucu satın almanın çalıştığını bildirirse; aksi hâlde işlevsiz düğme gösterilmez. Mobilde satın alma yalnız mağaza (Paketler) üzerinden.
        if (l.satinAlmaAcik) AkeDugme('Paketleri gör', basinca: () { Navigator.of(context).maybePop(); widget.model.menuyeGit(MenuSayfasi.paket); }) else Text('Satın alma henüz açılmadı.', style: TextStyle(color: t.murekkep2, fontSize: 14)),
      ])));
}
