import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/api.dart';
import '../veri/hesap_verisi.dart';
import '../veri/katalog.dart';
import '../veri/premium_modeller.dart';
import 'ortak.dart';
import 'soru.dart';
import 'tema.dart';

String _konuAdi(String ders, String konu) => konu.isEmpty ? Katalog.dersAdi(ders) : '${Katalog.dersAdi(ders)} · $konu';

String _tarihKisa(String t) {
  final d = DateTime.tryParse(t);
  return d == null ? t : tarihMetni(d);
}

/// Premium özellikler yalnız sunucu hesabın Premium olduğunu söylerse görünür; her çağrıyı sunucu ayrıca yetkilendirir (403 premium_gerekli).
Widget _premiumGerekli(UygulamaModeli m) => DurumKutusu(
      simge: Icons.lock_outline_rounded,
      baslik: 'Premium pakete dahildir',
      aciklama: 'Bu özellik hesabında etkin değil. Paketler ekranında güncel paketleri görebilirsin.',
      dugme: 'Paketleri gör',
      basinca: () => m.menuyeGit(MenuSayfasi.paket),
    );

bool _premiumHatasi(Object e) => e is ApiHata && e.kod == 'premium_gerekli';

// ---------------------------------------------------------------------------------------------------------------------------
/// Kişisel 7 günlük rota: zayıf konulardan sunucu hesaplar, görevler çözümlerinden OTOMATİK tamamlanır (elle işaret yok).
class RotaSayfasi extends StatefulWidget {
  final UygulamaModeli model;
  const RotaSayfasi({super.key, required this.model});
  @override
  State<RotaSayfasi> createState() => _RotaSayfasiState();
}

class _RotaSayfasiState extends State<RotaSayfasi> {
  int _nesil = 0; // yalnız en son başlatılan okuma/hesap sonucu uygulanır (geç gelen eski yanıt yenisini ezmez)
  RotaYaniti? _y;
  Object? _hata;
  bool _yukleniyor = true, _mesgul = false;
  String? _uyari;
  late final String? _hesap = widget.model.kullanici?.id;
  UygulamaModeli get m => widget.model;
  int get _tz => m.saat().timeZoneOffset.inMinutes;

  int _sonSekme = -1;

  @override
  void initState() {
    super.initState();
    _sonSekme = m.sekme;
    m.addListener(_sekmeDegisti);
    _yukle();
  }

  @override
  void dispose() {
    m.removeListener(_sekmeDegisti);
    super.dispose();
  }

  /// Menü sekmesine her dönüşte taze durum (başka ekranda çözülen sorular görevleri tamamlamış olabilir).
  void _sekmeDegisti() {
    final s = m.sekme;
    if (s == 4 && _sonSekme != 4 && mounted && m.menuSayfasi == MenuSayfasi.rota) _yukle(sessiz: true);
    _sonSekme = s;
  }

  Future<void> _yukle({bool sessiz = false}) async {
    final n = ++_nesil;
    if (!sessiz) setState(() { _yukleniyor = true; _hata = null; });
    try {
      final y = await m.api.rotaOku(tzDk: _tz, beklenenHesap: _hesap);
      if (n == _nesil && mounted) setState(() { _y = y; _yukleniyor = false; _hata = null; });
    } catch (e) {
      if (n == _nesil && mounted) setState(() { _hata = e; _yukleniyor = false; });
    }
  }

  Future<void> _hesapla() async {
    if (_mesgul) return;
    setState(() { _mesgul = true; _uyari = null; });
    final n = ++_nesil;
    try {
      final r = await m.api.rotaYenile(tzDk: _tz, beklenenHesap: _hesap);
      if (n == _nesil && mounted) setState(() { _y = RotaYaniti(r, true, _y?.gerekenCevap ?? 20, _y?.gerekenFarkli ?? 15); _hata = null; });
    } catch (e) {
      if (mounted) setState(() => _uyari = e is ApiHata && (e.kod == 'veri_yetersiz' || e.kod == 'havuz_yetersiz') && e.mesaj.isNotEmpty ? e.mesaj : hataMetni(e));
    } finally {
      if (mounted) setState(() => _mesgul = false);
    }
  }

  /// Aktif rota yeniden hesaplanmadan önce: mevcut ilerlemenin ne olacağını söyler; vazgeçilirse istek gitmez.
  Future<void> _yenidenSor(Rota r) async {
    final onay = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Rota yeniden hesaplansın mı?'),
        content: SingleChildScrollView(
          child: Text(
            'Şu an ${r.tamam} / ${r.toplam} görev tamamlandı. Yeniden hesaplarsan bugünden başlayan yeni bir rota kurulur ve sayaç 0\'dan başlar; yeni rotada yalnız bundan sonra çözdüklerin sayılır.'
            '${r.tamam > 0 ? ' Bu rotanın sonucu "önceki rota" olarak kayıtta kalır.' : ''}'
            ' Çözdüğün sorular ve analizin silinmez.',
            style: const TextStyle(height: 1.4),
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.of(c).pop(false), child: const Text('Vazgeç')),
          TextButton(onPressed: () => Navigator.of(c).pop(true), child: const Text('Yeniden hesapla')),
        ],
      ),
    );
    if (onay == true && mounted) await _hesapla();
  }

  Future<void> _baslat(RotaGorevi g) async {
    if (g.tur == 'deneme') {
      m.denemeOnAyar = 'mini';
      m.sekmeGit(2);
      return;
    }
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, ders: g.ders, konu: g.konu, adet: (g.adet - g.yapilan).clamp(1, 50).toInt(), donusEtiketi: 'Rotaya dön', donusBildir: () { if (mounted) _yukle(sessiz: true); })));
    if (mounted) _yukle(sessiz: true); // dönüşte tamamlanma cevaplardan yeniden okunur
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    if (_yukleniyor && _y == null) return const Yukleniyor(metin: 'Rotan getiriliyor…');
    if (_hata != null && _y == null) {
      if (_premiumHatasi(_hata!)) return _premiumGerekli(m);
      return DurumKutusu(simge: Icons.cloud_off, baslik: 'Rota getirilemedi', aciklama: hataMetni(_hata!), dugme: 'Tekrar dene', basinca: _yukle);
    }
    final y = _y!;
    final r = y.rota;
    return RefreshIndicator(
      color: t.mercan,
      backgroundColor: t.kart,
      onRefresh: () => _yukle(sessiz: true),
      child: ListView(
        key: const ValueKey('rota-liste'),
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 24),
        children: [
          const Text('7 günlük rotam', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, height: 1.15)),
          const SizedBox(height: 6),
          Text('Çözdüğün soruların ve denemelerin sonucuna göre, zayıf konularından hesaplanır. Görevler çözümlerinden kendiliğinden tamamlanır.', style: TextStyle(color: t.murekkep2, height: 1.4)),
          const SizedBox(height: 14),
          if (_hata != null) ...[
            KartKutu(renk: t.uyariZemin, kenar: t.uyari, child: Text('Güncellenemedi: ${hataMetni(_hata!)} Eski bilgiyi görüyorsun.', key: const ValueKey('rota-eski'), style: TextStyle(color: t.uyari, height: 1.4))),
            const SizedBox(height: 12),
          ],
          if (_uyari != null && (r == null || r.suresiDoldu)) ...[
            KartKutu(renk: t.uyariZemin, kenar: t.uyari, child: Text(_uyari!, key: const ValueKey('rota-uyari'), style: TextStyle(color: t.uyari, height: 1.4))),
            const SizedBox(height: 12),
          ],
          if (r == null) ..._rotasiz(t, y) else ..._rotali(t, r),
        ],
      ),
    );
  }

  List<Widget> _rotasiz(AkeTok t, RotaYaniti y) => [
        KartKutu(
          key: const ValueKey('rota-yok'),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(y.yeterli ? 'Rotanı oluşturmaya hazırsın' : 'Rota için biraz daha çözüm gerek', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
            const SizedBox(height: 6),
            Text(
              y.yeterli
                  ? 'Cevaplarından zayıf konuların bulundu. Rota; her görevin neden seçildiğini yazar ve 7 gün sürer.'
                  : 'Rota, çözdüğün sorulardan hesaplanır: en az ${y.gerekenCevap} cevap (en az ${y.gerekenFarkli} farklı soru) ve en az bir zayıf konu gerekir. Tekrarlar farklı soru sayısını artırmaz.',
              style: TextStyle(color: t.murekkep2, height: 1.4),
            ),
            if (!y.yeterli && y.cevap != null) ...[
              const SizedBox(height: 8),
              Text('Şu an: ${y.cevap} cevap, ${y.farkliSoru ?? 0} farklı soru.', key: const ValueKey('rota-yok-durum'), style: const TextStyle(fontWeight: FontWeight.w700, height: 1.35)),
            ],
            const SizedBox(height: 14),
            if (y.yeterli)
              AkeDugme(_mesgul ? 'Hesaplanıyor…' : 'Rotamı oluştur', key: const ValueKey('rota-olustur'), simge: Icons.route_rounded, basinca: _mesgul ? null : _hesapla)
            else
              AkeDugme('Soru çöz', key: const ValueKey('rota-soru-coz'), simge: Icons.dns_outlined, basinca: () => m.sekmeGit(1)),
          ]),
        ),
      ];

  List<Widget> _rotali(AkeTok t, Rota r) {
    final gunler = <int, List<RotaGorevi>>{};
    for (final g in r.gorevler) {
      gunler.putIfAbsent(g.gun, () => []).add(g);
    }
    return [
      if (!r.suresiDoldu) ...[_siradaki(t, r), const SizedBox(height: 12)],
      KartKutu(
        key: const ValueKey('rota-ozet'),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(r.suresiDoldu ? 'Rotanın 7 günü doldu' : 'Gün ${r.gunNo} / 7', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text('${r.tamam} / ${r.toplam} görev tamamlandı', key: const ValueKey('rota-sayac'), style: TextStyle(color: t.murekkep2)),
          if (r.onceki != null) ...[
            const SizedBox(height: 4),
            Text('Önceki rotanda ${r.onceki!.tamam} / ${r.onceki!.toplam} görev tamamlanmıştı.', style: TextStyle(color: t.murekkep3, fontSize: 13)),
          ],
          if (r.suresiDoldu) ...[
            const SizedBox(height: 12),
            AkeDugme(_mesgul ? 'Hesaplanıyor…' : 'Yeni rota oluştur', key: const ValueKey('rota-yenile'), simge: Icons.refresh_rounded, basinca: _mesgul ? null : _hesapla),
          ],
        ]),
      ),
      for (final e in gunler.entries) ...[
        const SizedBox(height: 14),
        _GunBasligi(no: e.key + 1, tarih: _tarihKisa(e.value.first.tarih), bugun: e.value.first.bugun),
        for (final g in e.value) ...[const SizedBox(height: 8), _GorevKarti(gorev: g, basinca: () => _baslat(g), gecmis: !g.bugun && !g.bitti && _gecti(g, r))],
      ],
      if (!r.suresiDoldu) ...[
        const SizedBox(height: 24),
        if (_uyari != null) ...[
          KartKutu(renk: t.uyariZemin, kenar: t.uyari, child: Text(_uyari!, key: const ValueKey('rota-uyari'), style: TextStyle(color: t.uyari, height: 1.4))),
          const SizedBox(height: 12),
        ],
        AkeDugme(_mesgul ? 'Hesaplanıyor…' : 'Rotayı yeniden hesapla', key: const ValueKey('rota-yenile'), tur: DugmeTuru.metin, simge: Icons.refresh_rounded, basinca: _mesgul ? null : () => _yenidenSor(r)),
        const SizedBox(height: 6),
        Text('Güncel cevaplarına göre bugünden başlayan yeni bir rota kurar. Önce ne olacağını sorarız.', textAlign: TextAlign.center, style: TextStyle(color: t.murekkep3, fontSize: 12.5, height: 1.35)),
      ],
    ];
  }

  /// İlk bakışta "şimdi ne yapacağım": bugünün ilk bitmemiş, çözülebilir görevi ya da neden görev kalmadığı.
  Widget _siradaki(AkeTok t, Rota r) {
    final bugun = r.gorevler.where((g) => g.bugun).toList();
    final aday = bugun.where((g) => !g.bitti && !g.yeterliSoruYok).toList();
    if (aday.isEmpty) {
      final yetersiz = bugun.where((g) => g.yeterliSoruYok && !g.bitti).toList();
      if (yetersiz.isNotEmpty) {
        final g = yetersiz.first;
        return KartKutu(
          key: const ValueKey('rota-siradaki'),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Sıradaki adım', style: TextStyle(color: t.murekkep3, fontWeight: FontWeight.w700, fontSize: 13)),
            const SizedBox(height: 4),
            const Text('Bugünkü görev şimdilik açılamıyor', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, height: 1.2)),
            const SizedBox(height: 4),
            Text('${_konuAdi(g.ders, g.konu)} konusunda bankada yeterli farklı soru yok; bu görev sayılmaz. Bugün için: Soru çöz sekmesinden başka bir konuda serbest çalışabilirsin. Sonraki günlerin görevleri günü gelince açılır.', style: TextStyle(color: t.murekkep2, height: 1.4)),
            const SizedBox(height: 12),
            AkeDugme('Serbest soru çöz', key: const ValueKey('rota-siradaki-serbest'), simge: Icons.dns_outlined, basinca: () => m.sekmeGit(1)),
          ]),
        );
      }
      return KartKutu(
        key: const ValueKey('rota-siradaki'),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('Sıradaki adım', style: TextStyle(color: t.murekkep3, fontWeight: FontWeight.w700, fontSize: 13)),
          const SizedBox(height: 4),
          Text(bugun.isEmpty ? 'Bugün için görev yok.' : 'Bugünkü görevlerin tamam.', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text('Sıradaki görevlerin günü gelince açılır. İstersen Soru çöz sekmesinden serbest çalışabilirsin.', style: TextStyle(color: t.murekkep2, height: 1.4)),
        ]),
      );
    }
    final g = aday.first;
    final deneme = g.tur == 'deneme';
    final kalan = (g.adet - g.yapilan).clamp(1, 99).toInt();
    return KartKutu(
      key: const ValueKey('rota-siradaki'),
      renk: t.mercanYumusak,
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Sıradaki adım', style: TextStyle(color: t.mercan, fontWeight: FontWeight.w700, fontSize: 13)),
        const SizedBox(height: 4),
        Text(deneme ? 'Mini deneme çöz' : _konuAdi(g.ders, g.konu), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, height: 1.2)),
        const SizedBox(height: 4),
        Text(deneme ? 'Bugünün görevi: 1 deneme.' : (g.yapilan > 0 ? 'Bugün ${g.yapilan} / ${g.adet} farklı soru çözdün; $kalan soru kaldı.' : 'Bugün ${g.adet} farklı soru çözmen yeterli.'), style: TextStyle(color: t.murekkep2, height: 1.4)),
        const SizedBox(height: 12),
        AkeDugme(deneme ? 'Denemeye git' : (g.yapilan > 0 ? 'Devam et' : 'Başla'), key: const ValueKey('rota-siradaki-basla'), simge: Icons.play_arrow_rounded, basinca: () => _baslat(g)),
      ]),
    );
  }

  bool _gecti(RotaGorevi g, Rota r) => g.gun + 1 < r.gunNo || (r.suresiDoldu && !g.bugun);
}

class _GunBasligi extends StatelessWidget {
  final int no;
  final String tarih;
  final bool bugun;
  const _GunBasligi({required this.no, required this.tarih, required this.bugun});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Wrap(spacing: 8, runSpacing: 4, crossAxisAlignment: WrapCrossAlignment.center, children: [
      Text('Gün $no', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
      Text(tarih, style: TextStyle(color: t.murekkep2)),
      if (bugun) Hap('Bugün', zemin: t.mercanYumusak, yazi: t.mercan),
    ]);
  }
}

class _GorevKarti extends StatelessWidget {
  final RotaGorevi gorev;
  final VoidCallback basinca;
  final bool gecmis;
  const _GorevKarti({required this.gorev, required this.basinca, required this.gecmis});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final g = gorev;
    final baslik = g.tur == 'deneme' ? 'Mini deneme çöz' : '${g.tur == 'tekrar' ? 'Tekrar · ' : ''}${_konuAdi(g.ders, g.konu)}';
    final ilerleme = g.tur == 'deneme' ? (g.bitti ? 'Deneme çözüldü' : '1 deneme') : g.yeterliSoruYok ? 'Bu konuda yeterli soru yok' : '${g.yapilan} / ${g.adet} farklı soru';
    return KartKutu(
      key: ValueKey('rota-gorev-${g.id}'),
      padding: const EdgeInsets.all(14),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(g.bitti ? Icons.check_circle_rounded : Icons.radio_button_unchecked_rounded, color: g.bitti ? t.dogru : t.murekkep3, size: 22, semanticLabel: g.bitti ? 'Tamamlandı' : 'Tamamlanmadı'),
          const SizedBox(width: 10),
          Expanded(child: Text(baslik, style: const TextStyle(fontSize: 15.5, fontWeight: FontWeight.w700, height: 1.25))),
        ]),
        const SizedBox(height: 6),
        Text(ilerleme, style: TextStyle(color: t.murekkep2, fontSize: 13.5)),
        const SizedBox(height: 6),
        Text('Neden: ${g.neden}', style: TextStyle(color: t.murekkep2, fontSize: 13.5, height: 1.4)),
        const SizedBox(height: 10),
        if (g.yeterliSoruYok) ...[
          Hap('Yeterli soru yok', key: ValueKey('rota-yetersiz-${g.id}'), zemin: t.girinti, yazi: t.murekkep3),
          const SizedBox(height: 6),
          Text('Bankada bu konu için yeterli farklı soru yok; bu görev sayılmaz. Soru eklendikçe açılır, şimdilik diğer görevlerle devam et.', key: ValueKey('rota-yetersiz-aciklama-${g.id}'), style: TextStyle(color: t.murekkep3, fontSize: 12.5, height: 1.35)),
        ]
        else if (g.bitti)
          Hap('Tamamlandı', zemin: t.dogruZemin, yazi: t.dogru)
        else if (gecmis)
          Hap('Bu gün geçti', zemin: t.girinti, yazi: t.murekkep3)
        else if (g.bugun)
          AkeDugme(g.tur == 'deneme' ? 'Denemeye git' : (g.yapilan > 0 ? 'Devam et' : 'Başla'), key: ValueKey('rota-basla-${g.id}'), kompakt: true, genis: false, basinca: basinca)
        else
          Text('Günü gelince açılır.', style: TextStyle(color: t.murekkep3, fontSize: 13)),
      ]),
    );
  }
}

// ---------------------------------------------------------------------------------------------------------------------------
/// Ayrıntılı deneme ve yanlış analizi: tekrar eden zayıf konular, ders bazında haftalık değişim, nereden devam edileceği.
/// Temel sonuçlar (Gelişim, deneme sonucu) tüm paketlerde kalır; bu sayfa ek analizdir.
class AnalizSayfasi extends StatefulWidget {
  final UygulamaModeli model;
  const AnalizSayfasi({super.key, required this.model});
  @override
  State<AnalizSayfasi> createState() => _AnalizSayfasiState();
}

class _AnalizSayfasiState extends State<AnalizSayfasi> {
  int _nesil = 0;
  Analiz? _a;
  Object? _hata;
  bool _yukleniyor = true;
  late final String? _hesap = widget.model.kullanici?.id;
  UygulamaModeli get m => widget.model;

  int _sonSekme = -1;

  @override
  void initState() {
    super.initState();
    _sonSekme = m.sekme;
    m.addListener(_sekmeDegisti);
    _yukle();
  }

  @override
  void dispose() {
    m.removeListener(_sekmeDegisti);
    super.dispose();
  }

  void _sekmeDegisti() {
    final s = m.sekme;
    if (s == 4 && _sonSekme != 4 && mounted && m.menuSayfasi == MenuSayfasi.analiz) _yukle(sessiz: true);
    _sonSekme = s;
  }

  Future<void> _yukle({bool sessiz = false}) async {
    final n = ++_nesil;
    if (!sessiz) setState(() { _yukleniyor = true; _hata = null; });
    try {
      final a = await m.api.premiumAnaliz(tzDk: m.saat().timeZoneOffset.inMinutes, beklenenHesap: _hesap);
      if (n == _nesil && mounted) setState(() { _a = a; _yukleniyor = false; _hata = null; });
    } catch (e) {
      if (n == _nesil && mounted) setState(() { _hata = e; _yukleniyor = false; });
    }
  }

  Future<void> _konuyaDon(KonuAnalizi k) async {
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: m, ders: k.ders, konu: k.konu, donusEtiketi: 'Analize dön', donusBildir: () { if (mounted) _yukle(sessiz: true); })));
    if (mounted) _yukle(sessiz: true);
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    if (_yukleniyor && _a == null) return const Yukleniyor(metin: 'Analizin hazırlanıyor…');
    if (_hata != null && _a == null) {
      if (_premiumHatasi(_hata!)) return _premiumGerekli(m);
      return DurumKutusu(simge: Icons.cloud_off, baslik: 'Analiz getirilemedi', aciklama: hataMetni(_hata!), dugme: 'Tekrar dene', basinca: _yukle);
    }
    final a = _a!;
    return RefreshIndicator(
      color: t.mercan,
      backgroundColor: t.kart,
      onRefresh: () => _yukle(sessiz: true),
      child: ListView(
        key: const ValueKey('analiz-liste'),
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 24),
        children: [
          const Text('Ayrıntılı analiz', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, height: 1.15)),
          const SizedBox(height: 6),
          Text('Son ${a.pencereGun == 0 ? 60 : a.pencereGun} günde sunucuya kaydedilen cevaplarından hesaplanır. Temel sonuçların Gelişim ekranında kalır.', style: TextStyle(color: t.murekkep2, height: 1.4)),
          const SizedBox(height: 14),
          if (_hata != null) ...[
            KartKutu(renk: t.uyariZemin, kenar: t.uyari, child: Text('Güncellenemedi: ${hataMetni(_hata!)} Eski bilgiyi görüyorsun.', key: const ValueKey('analiz-eski'), style: TextStyle(color: t.uyari, height: 1.4))),
            const SizedBox(height: 12),
          ],
          if (a.cevap == 0 && a.denemeler.isEmpty)
            const KartKutu(key: ValueKey('analiz-bos'), child: Text('Henüz analiz edilecek cevap yok. Bir konudan soru çözdüğünde ya da deneme bitirdiğinde burada görünür.'))
          else ...[
            _ozet(t, a),
            if (a.devam != null) ...[const SizedBox(height: 14), _devam(t, a.devam!)],
            if (a.zayifKonular.length > 1 || (a.devam == null && a.zayifKonular.isNotEmpty)) ...[const SizedBox(height: 14), _zayif(t, a)],
            if (a.zayifKonular.isEmpty) ...[
              const SizedBox(height: 14),
              KartKutu(key: const ValueKey('analiz-zayif-yok'), child: Text(a.cevap < 4 ? 'Zayıf konu belirlemek için biraz daha soru çöz.' : 'Şu an zayıf görünen bir konun yok. Böyle devam!', style: TextStyle(color: t.murekkep2, height: 1.4))),
            ],
            if (a.dersler.isNotEmpty) ...[const SizedBox(height: 14), _dersler(t, a)],
            if (a.denemeler.isNotEmpty) ...[const SizedBox(height: 14), _denemeler(t, a)],
          ],
        ],
      ),
    );
  }

  Widget _ozet(AkeTok t, Analiz a) {
    final oran = a.cevap == 0 ? 0 : (a.dogru * 100 / a.cevap).round();
    return IntrinsicHeight(child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Expanded(child: _Kutu(deger: '${a.cevap}', ad: 'analiz edilen cevap')),
      const SizedBox(width: 10),
      Expanded(child: _Kutu(deger: '%$oran', ad: 'doğru oranı')),
      const SizedBox(width: 10),
      Expanded(child: _Kutu(deger: '${a.yanlis}', ad: 'yanlış')),
    ]));
  }

  Widget _devam(AkeTok t, KonuAnalizi k) => KartKutu(
        key: const ValueKey('analiz-devam'),
        renk: t.mercanYumusak,
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('Buradan devam et', style: TextStyle(color: t.mercan, fontWeight: FontWeight.w700, fontSize: 13)),
          const SizedBox(height: 4),
          Text(_konuAdi(k.ders, k.konu), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, height: 1.2)),
          const SizedBox(height: 6),
          Text(k.neden, style: TextStyle(color: t.murekkep2, height: 1.4)),
          const SizedBox(height: 12),
          AkeDugme('Bu konudan soru çöz', key: const ValueKey('analiz-devam-coz'), simge: Icons.dns_outlined, basinca: () => _konuyaDon(k)),
        ]),
      );

  Widget _zayif(AkeTok t, Analiz a) {
    final liste = a.devam == null ? a.zayifKonular : a.zayifKonular.skip(1).toList();
    return KartKutu(
      key: const ValueKey('analiz-zayif'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Tekrar eden zayıf konular', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
        const SizedBox(height: 10),
        for (final k in liste) ...[
          Text(_konuAdi(k.ders, k.konu), style: const TextStyle(fontWeight: FontWeight.w700, height: 1.3)),
          const SizedBox(height: 2),
          Text(k.neden, style: TextStyle(color: t.murekkep2, fontSize: 13.5, height: 1.4)),
          const SizedBox(height: 8),
          AkeDugme('Bu konudan soru çöz', key: ValueKey('analiz-coz-${k.ders}-${k.konu}'), kompakt: true, genis: false, tur: DugmeTuru.cizgili, basinca: () => _konuyaDon(k)),
          const SizedBox(height: 14),
        ],
      ]),
    );
  }

  Widget _dersler(AkeTok t, Analiz a) => KartKutu(
        key: const ValueKey('analiz-dersler'),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('Ders bazında değişim', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text('Bu hafta ile önceki haftanın doğruluk yüzdesi.', style: TextStyle(color: t.murekkep3, fontSize: 12.5)),
          const SizedBox(height: 10),
          for (final d in a.dersler)
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Expanded(child: Text('${Katalog.dersAdi(d.ders)} · ${d.cozulen} soru', style: const TextStyle(height: 1.3))),
                  const SizedBox(width: 8),
                  Text(
                    d.degisim == null ? '%${d.yuzde}' : (d.degisim! >= 0 ? '+${d.degisim} puan' : '${d.degisim} puan'),
                    textAlign: TextAlign.right,
                    style: TextStyle(color: d.degisim == null ? t.murekkep : (d.degisim! >= 0 ? t.dogru : t.yanlis), fontWeight: FontWeight.w700, fontSize: 14.5),
                  ),
                ]),
                if (d.degisim == null) Padding(padding: const EdgeInsets.only(top: 2), child: Text('Karşılaştırma için az veri', style: TextStyle(color: t.murekkep3, fontSize: 12, height: 1.25))),
              ]),
            ),
        ]),
      );

  Widget _denemeler(AkeTok t, Analiz a) => KartKutu(
        key: const ValueKey('analiz-denemeler'),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('Denemeler', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
          if (a.denemeDegisim != null) ...[
            const SizedBox(height: 4),
            Text('Son deneme önceki denemeye göre ${a.denemeDegisim!.fark >= 0 ? '+' : ''}${a.denemeDegisim!.fark.toStringAsFixed(2).replaceAll('.', ',')} net (${a.denemeDegisim!.oncekiNet.toStringAsFixed(2).replaceAll('.', ',')} → ${a.denemeDegisim!.sonNet.toStringAsFixed(2).replaceAll('.', ',')}).', key: const ValueKey('analiz-deneme-degisim'), style: TextStyle(color: t.murekkep2, height: 1.4)),
          ],
          const SizedBox(height: 10),
          for (final d in a.denemeler) ...[
            Text('${_tarihKisa(d.tarih)} · ${d.net.toStringAsFixed(2).replaceAll('.', ',')} net', style: const TextStyle(fontWeight: FontWeight.w700, height: 1.3)),
            const SizedBox(height: 2),
            Text('${d.dogru} doğru · ${d.yanlis} yanlış · ${d.bos} boş', style: TextStyle(color: t.murekkep2, fontSize: 13.5)),
            for (final x in d.dersler) Text('${Katalog.dersAdi(x.ders)}: ${x.dogru}D ${x.yanlis}Y ${x.bos}B · ${x.net.toStringAsFixed(2).replaceAll('.', ',')} net', style: TextStyle(color: t.murekkep3, fontSize: 13, height: 1.35)),
            if (d.enZayifKonular.isNotEmpty) Text('En çok yanlış: ${d.enZayifKonular.map((e) => '${e.$2} (${e.$3})').join(', ')}', style: TextStyle(color: t.murekkep2, fontSize: 13, height: 1.4)),
            const SizedBox(height: 12),
          ],
        ]),
      );
}

class _Kutu extends StatelessWidget {
  final String deger, ad;
  const _Kutu({required this.deger, required this.ad});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return KartKutu(
      padding: const EdgeInsets.all(12),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(deger, style: rakamStili(t.murekkep, 22, agirlik: FontWeight.w700)),
        const SizedBox(height: 2),
        Text(ad, style: TextStyle(color: t.murekkep2, fontSize: 12, height: 1.25)),
      ]),
    );
  }
}
