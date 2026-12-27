import 'dart:ui' show ImageFilter;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show FilteringTextInputFormatter;

import '../durum/uygulama.dart';
import '../veri/api.dart';
import '../veri/hesap_verisi.dart';
import '../veri/modeller.dart';
import '../yapilandirma.dart';
import 'acilis_sahneleri.dart';
import 'ake_tasarim.dart';
import 'ortak.dart';
import 'ses.dart';
import 'palet.dart';
import 'test_ayari.dart';
import 'tema.dart';

/// Profil belgesini (web ile aynı `profile` alanı) sürümüyle okuyup KOŞULLU yazar; bilinmeyen alanlar korunur.
class ProfilDeposu {
  final AkeApi api;
  ProfilDeposu(this.api);

  Future<(Map<String, dynamic>, int)> oku() async {
    final (alanlar, u) = await api.veriOkuSurumlu();
    // Sitenin belge biçimi: {_u, profile: {name, alan, gunluk, examDate, …}} (AREA.profile = ["profile"]).
    final belge = alanlar['profile'] is Map ? alanlar['profile'] as Map : const {};
    return (belge['profile'] is Map ? Map<String, dynamic>.from(belge['profile'] as Map) : <String, dynamic>{}, u['profile'] ?? 0);
  }

  /// Yalnızca verilen alanlar değişir (name, alan, gunluk, examDate, hedefPuan, ok); ötekiler o an sunucuda ne ise öyle kalır.
  Future<void> kaydet(Map<String, Object> degisen) async {
    for (var deneme = 0; deneme < 3; deneme++) {
      final (belge, surum) = await oku();
      final yeni = Map<String, dynamic>.from(belge)..addAll(degisen);
      try {
        await api.veriYaz('profile', {'profile': yeni}, surum);
        return;
      } on ApiHata catch (e) {
        if (e.tur == HataTuru.cakisma && e.kod == 'eski' && deneme < 2) continue;
        rethrow;
      }
    }
  }
}

String _sade(String s) => s.toUpperCase().replaceAll('İ', 'I').replaceAll('ı', 'I').replaceAll('Ş', 'S').replaceAll('Ğ', 'G').replaceAll('Ü', 'U').replaceAll('Ö', 'O').replaceAll('Ç', 'C').trim();

/// Ayarlar ve hesap: profil/hedef düzenleme (sunucuya yazılır), paket durumu + erişim kodu, tema, çıkış, hesap silme (sunucuda kalıcı).
class AyarlarSekmesi extends StatefulWidget {
  final UygulamaModeli model;
  const AyarlarSekmesi({super.key, required this.model});
  @override
  State<AyarlarSekmesi> createState() => _AyarlarSekmesiState();
}

class _AyarlarSekmesiState extends State<AyarlarSekmesi> {
  late final ProfilDeposu _profil = ProfilDeposu(widget.model.api);
  late Future<(HesapVerisi, HesapDurumu)> _f;
  final TextEditingController _ad = TextEditingController();
  final TextEditingController _kod = TextEditingController();
  final TextEditingController _puan = TextEditingController();
  Map<String, Object> _ilk = const {}; // formun açıldığı andaki değerler: yalnız değişen alan yazılır, başka cihazın değişikliği ezilmez
  bool _tanismaTamam = false;
  String _alan = '';
  int _hedef = 40;
  String _sinav = HesapVerisi.varsayilanSinav;
  bool _dolduruldu = false;
  bool _kaydediliyor = false;
  String? _mesaj;
  bool _mesajHata = false;
  String? _kodHatasi;
  bool _kodBekliyor = false;
  HesapDurumu? _durum;

  UygulamaModeli get model => widget.model;

  @override
  void initState() {
    super.initState();
    _f = _yukle();
  }

  @override
  void dispose() {
    _ad.dispose();
    _kod.dispose();
    _puan.dispose();
    super.dispose();
  }

  Future<(HesapVerisi, HesapDurumu)> _yukle() async {
    final v = await model.hesapVerisi();
    final d = await model.api.hesapDurumu();
    if (!_dolduruldu) {
      _ad.text = v.ad;
      _alan = v.alan;
      _hedef = v.gunlukHedef;
      _sinav = v.sinavTarihi;
      _puan.text = v.hedefPuan > 0 ? '${v.hedefPuan}' : '';
      _tanismaTamam = v.tanismaTamam;
      _ilk = _form();
      _dolduruldu = true;
    }
    _durum = d;
    return (v, d);
  }

  Map<String, Object> _form() {
    final ad = _ad.text.trim();
    return {'name': ad.length > 60 ? ad.substring(0, 60) : ad, 'alan': _alan, 'gunluk': _hedef, 'examDate': _sinav, 'hedefPuan': int.tryParse(_puan.text) ?? 0};
  }

  Future<void> _kaydet() async {
    if (_kaydediliyor) return;
    final form = _form();
    final puan = form['hedefPuan'] as int;
    if (puan != 0 && (puan < 150 || puan > 500)) {
      setState(() {
        _mesaj = 'Hedef puan 150 ile 500 arasında olmalı; bilmiyorsan boş bırak.';
        _mesajHata = true;
      });
      return;
    }
    final degisen = <String, Object>{
      for (final e in form.entries)
        if (_ilk[e.key] != e.value) e.key: e.value,
      if (!_tanismaTamam && _alan.isNotEmpty) 'ok': true, // profilini buradan dolduran öğrenciye tanışma adımları yeniden sorulmaz
    };
    if (degisen.isEmpty) {
      setState(() {
        _mesaj = 'Değişiklik yok, profilin güncel.';
        _mesajHata = false;
      });
      return;
    }
    setState(() {
      _kaydediliyor = true;
      _mesaj = null;
    });
    try {
      await _profil.kaydet(degisen);
      _ilk = form;
      _tanismaTamam = _tanismaTamam || degisen['ok'] == true;
      widget.model.profilKaydedildi({...degisen, 'examDate': _sinav}); // yalnız kayıt BAŞARILI olunca: üst geri sayım hemen yeni tarihi gösterir
      if (mounted) {
        setState(() {
          _mesaj = 'Kaydedildi. Siteyle aynı profil güncellendi.';
          _mesajHata = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _mesaj = 'Kaydedilemedi: ${hataMetni(e)}';
          _mesajHata = true;
        });
      }
    } finally {
      if (mounted) setState(() => _kaydediliyor = false);
    }
  }

  Future<void> _tarihSec() async {
    final p = _sinav.split('-').map(int.parse).toList();
    final simdi = DateTime.now();
    final r = await showDatePicker(
      context: context,
      initialDate: DateTime(p[0], p[1], p[2]),
      firstDate: DateTime(simdi.year - 1),
      lastDate: DateTime(simdi.year + 3),
      helpText: 'Sınav tarihi',
    );
    if (r != null) setState(() => _sinav = HesapVerisi.gunAnahtari(r));
  }

  Future<void> _kodBagla() async {
    final k = _kod.text.trim();
    if (k.isEmpty || _kodBekliyor) return;
    setState(() {
      _kodBekliyor = true;
      _kodHatasi = null;
    });
    try {
      final d = await model.api.kodBagla(k);
      if (mounted) {
        _kod.clear();
        setState(() => _durum = d);
      }
    } catch (e) {
      if (mounted) setState(() => _kodHatasi = e is ApiHata && (e.tur == HataTuru.ag || e.tur == HataTuru.cokIstek) ? hataMetni(e) : 'Kod hatalı, süresi dolmuş ya da başka hesapta kullanılmış.');
    } finally {
      if (mounted) setState(() => _kodBekliyor = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return ListenableBuilder(
      listenable: model,
      builder: (context, _) {
        final ad = model.gorunenAd;
        final eposta = model.kullanici?.eposta ?? '';
        final baslik = ad.isNotEmpty ? ad : eposta;
        final bas = basHarf(baslik);
        return FutureBuilder<(HesapVerisi, HesapDurumu)>(
          future: _f,
          builder: (context, s) {
            final yuklendi = s.connectionState == ConnectionState.done && !s.hasError;
            final d = _durum;
            return SayfaListesi(
              dengeli: true,
              ust: [
                const Text('Ayarlar ve hesap', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, height: 1.15)),
                const SizedBox(height: 14),
              ],
              sol: [
                KartKutu(
                  child: Row(children: [
                    Container(width: 48, height: 48, alignment: Alignment.center, decoration: BoxDecoration(color: AkeTok.acik.mercanAcik, shape: BoxShape.circle), child: Text(bas, style: const TextStyle(color: AkeTok.murekkepSabit, fontWeight: FontWeight.w700, fontSize: 18))),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(baslik, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                        if (ad.isNotEmpty && eposta.isNotEmpty) Text(eposta, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(color: t.murekkep2, fontSize: 13)),
                        Text(d == null ? 'Hesap durumu okunuyor…' : (d.paketli ? 'Paketli hesap${d.bitis.isEmpty ? '' : ' · ${d.bitis} tarihine kadar'}' : 'Ücretsiz hesap'), style: TextStyle(color: t.murekkep3, fontSize: 12.5)),
                      ]),
                    ),
                  ]),
                ),
                const SizedBox(height: 14),
                if (s.connectionState != ConnectionState.done)
                  const KartKutu(child: Row(children: [SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2)), SizedBox(width: 12), Flexible(child: Text('Profilin getiriliyor…'))]))
                else if (s.hasError)
                  KartKutu(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Profil getirilemedi: ${hataMetni(s.error!)}', style: TextStyle(color: t.uyari)),
                      const SizedBox(height: 10),
                      AkeDugme('Tekrar dene', tur: DugmeTuru.cizgili, genis: false, basinca: () {
                        setState(() {
                          _f = _yukle();
                        });
                      }),
                    ]),
                  )
                else if (yuklendi) _profilKarti(t),
                const SizedBox(height: 14),
                if (d != null) AkeDugme('Paketleri gör', key: const ValueKey('ayar-paketler'), tur: DugmeTuru.cizgili, simge: Icons.workspace_premium_rounded, basinca: () => model.menuyeGit(MenuSayfasi.paket)),
                if (d != null) const SizedBox(height: 14),
                if (d != null && !d.paketli) _kodKarti(t),
                if (d != null && !d.paketli) const SizedBox(height: 14),
              ],
              sag: [
                KartKutu(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const Text('Görünüm', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                    const SizedBox(height: 12),
                    _TemaSecici(model: model),
                    const SizedBox(height: 16),
                    _PaletSecici(model: model),
                    const SizedBox(height: 16),
                    _CamSecici(model: model),
                  ]),
                ),
                const SizedBox(height: 14),
                _HareketVeErisim(model: model),
                const SizedBox(height: 14),
                if (model.ses != null) ...[SesAyari(ses: model.ses!), const SizedBox(height: 14)],
                KartKutu(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const Text('Hesap', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                    const SizedBox(height: 6),
                    Text('Bildirim ayarları mobilde henüz yok.', style: TextStyle(color: t.murekkep2, height: 1.4)),
                    const SizedBox(height: 14),
                    AkeDugme('Çıkış yap', tur: DugmeTuru.cizgili, simge: Icons.logout_rounded, basinca: () => _cikisSor(context)),
                    const SizedBox(height: 10),
                    AkeDugme('Hesabımı sil', key: const ValueKey('hesap-sil'), tur: DugmeTuru.cizgili, simge: Icons.delete_forever_rounded, basinca: () => _silSor(context)),
                  ]),
                ),
                const SizedBox(height: 18),
                Center(child: Text('AKE Akademi · test sürümü · yapı: $kYapiNo · sunucu: ${Yapilandirma.apiKisa()}', textAlign: TextAlign.center, style: TextStyle(color: t.murekkep3, fontSize: 12))),
              ],
            );
          },
        );
      },
    );
  }

  Widget _profilKarti(AkeTok t) {
    Widget chip(String ad, bool secili, VoidCallback f, String anahtar) => SecimCipi(ad, key: ValueKey(anahtar), secili: secili, basinca: f);
    return KartKutu(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Öğrenci profili ve hedef', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
        const SizedBox(height: 12),
        TextField(key: const ValueKey('profil-ad'), controller: _ad, maxLength: 60, decoration: const InputDecoration(labelText: 'Adın', border: OutlineInputBorder(), counterText: '')),
        const SizedBox(height: 12),
        Text('Alanın', style: TextStyle(color: t.murekkep2, fontWeight: FontWeight.w700, fontSize: 13)),
        const SizedBox(height: 6),
        Wrap(spacing: 6, runSpacing: 6, children: [for (final e in alanAdlari.entries) chip(e.value, _alan == e.key, () => setState(() => _alan = e.key), 'alan-${e.key}')]),
        const SizedBox(height: 12),
        Text('Günlük soru hedefi', style: TextStyle(color: t.murekkep2, fontWeight: FontWeight.w700, fontSize: 13)),
        const SizedBox(height: 6),
        Wrap(spacing: 6, runSpacing: 6, children: [for (final h in {20, 30, 40, 60, 80, 100, _hedef}.toList()..sort()) chip('$h', _hedef == h, () => setState(() => _hedef = h), 'hedef-$h')]),
        const SizedBox(height: 12),
        TextField(key: const ValueKey('profil-puan'), controller: _puan, keyboardType: TextInputType.number, maxLength: 3, inputFormatters: [FilteringTextInputFormatter.digitsOnly], decoration: const InputDecoration(labelText: 'Hedef YKS puanın (150-500)', helperText: 'Bilmiyorsan boş bırak', border: OutlineInputBorder(), counterText: '')),
        const SizedBox(height: 12),
        Text('Sınav tarihi', style: TextStyle(color: t.murekkep2, fontWeight: FontWeight.w700, fontSize: 13)),
        const SizedBox(height: 6),
        AkeDugme(_sinav.split('-').reversed.join('.'), key: const ValueKey('profil-tarih'), tur: DugmeTuru.cizgili, simge: Icons.event_rounded, basinca: _tarihSec),
        const SizedBox(height: 14),
        AkeDugme(_kaydediliyor ? 'Kaydediliyor…' : 'Kaydet', key: const ValueKey('profil-kaydet'), basinca: _kaydediliyor ? null : _kaydet),
        if (_mesaj != null) Padding(padding: const EdgeInsets.only(top: 10), child: Text(_mesaj!, style: TextStyle(color: _mesajHata ? t.yanlis : t.dogru, fontWeight: FontWeight.w600))),
      ]),
    );
  }

  Widget _kodKarti(AkeTok t) {
    return KartKutu(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Erişim kodu', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
        const SizedBox(height: 6),
        Text('Paket erişim kodun varsa hesabına bağla; AI öğretmen açılır, günlük soru sınırı kalkar.', style: TextStyle(color: t.murekkep2, height: 1.4)),
        const SizedBox(height: 12),
        TextField(key: const ValueKey('ayar-kod'), controller: _kod, textCapitalization: TextCapitalization.characters, autocorrect: false, enableSuggestions: false, decoration: const InputDecoration(labelText: 'Kod', border: OutlineInputBorder())),
        if (_kodHatasi != null) Padding(padding: const EdgeInsets.only(top: 8), child: Text(_kodHatasi!, style: TextStyle(color: t.yanlis))),
        const SizedBox(height: 12),
        AkeDugme(_kodBekliyor ? 'Bağlanıyor…' : 'Kodu bağla', tur: DugmeTuru.cizgili, basinca: _kodBekliyor ? null : _kodBagla),
      ]),
    );
  }

  Future<void> _cikisSor(BuildContext context) async {
    final onay = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Çıkış yapılsın mı?'),
        content: const Text('İlerlemen hesabında durur; tekrar giriş yapınca kaldığın yerden devam edersin.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(c).pop(false), child: const Text('Vazgeç')),
          TextButton(onPressed: () => Navigator.of(c).pop(true), child: const Text('Çıkış yap')),
        ],
      ),
    );
    if (onay == true) await model.cikis();
  }

  /// Hesap silme: sunucuda KALICI ve geri alınamaz. Kullanıcı "SİL" yazıp açıkça onaylamadan istek gönderilmez.
  Future<void> _silSor(BuildContext context) async {
    final onay = await showDialog<bool>(context: context, builder: (c) => const _SilOnayi());
    if (onay != true) return;
    try {
      await model.hesapSil();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(this.context).showSnackBar(SnackBar(content: Text('Hesap silinemedi: ${hataMetni(e)} Hesabın silinmedi.')));
    }
  }
}

class _SilOnayi extends StatefulWidget {
  const _SilOnayi();
  @override
  State<_SilOnayi> createState() => _SilOnayiState();
}

class _SilOnayiState extends State<_SilOnayi> {
  final TextEditingController _c = TextEditingController();
  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final tamam = _sade(_c.text) == 'SIL';
    // Başlık + metin + alan + eylemler TEK kaydırılabilir gövdede: klavye açık, dar ekran ya da büyük yazıda hiçbir parça taşmaz,
    // her şeye kaydırarak ulaşılır. Güvenli eylem (Vazgeç) üstte ve dolu; silme eylemi altta, çizgili ve "SİL" yazılana kadar kapalı.
    return Dialog(
      insetPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 420),
        child: SingleChildScrollView(
          key: const ValueKey('sil-kaydirma'),
          padding: const EdgeInsets.all(20),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Semantics(header: true, child: const Text('Hesabın silinsin mi?', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700))),
            const SizedBox(height: 12),
            const Text('Hesabın ve hesabında saklanan tüm çalışma verilerin sunucudan kalıcı olarak silinir. Bu işlem geri alınamaz. Hesabına bağlı paket kodu başka hesapta kullanılabilir hâle gelmeyebilir.', style: TextStyle(height: 1.4)),
            const SizedBox(height: 14),
            Text('Onaylamak için SİL yaz.', style: TextStyle(color: t.murekkep2, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            TextField(key: const ValueKey('sil-yaz'), controller: _c, autofocus: true, autocorrect: false, enableSuggestions: false, textCapitalization: TextCapitalization.characters, decoration: const InputDecoration(border: OutlineInputBorder()), onChanged: (_) => setState(() {})),
            const SizedBox(height: 18),
            AkeDugme('Vazgeç', key: const ValueKey('sil-vazgec'), basinca: () => Navigator.of(context).pop(false)),
            const SizedBox(height: 16),
            AkeDugme('Hesabı kalıcı sil', key: const ValueKey('sil-onay'), tur: DugmeTuru.cizgili, simge: Icons.delete_forever_rounded, basinca: tamam ? () => Navigator.of(context).pop(true) : null),
          ]),
        ),
      ),
    );
  }
}

/// Tek seçimli ayar satırı: seçenekler içeriği kadar geniş, en az 48 dp; seçili durum renk + işaretle görünür.
class _AyarSecimi extends StatelessWidget {
  final String baslik;
  final String? aciklama;
  final String anahtar;
  final String secili;
  final List<(String, String)> secenekler; // (kod, ad)
  final ValueChanged<String> sec;
  const _AyarSecimi({required this.baslik, required this.anahtar, required this.secili, required this.secenekler, required this.sec, this.aciklama});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text(baslik, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
      if (aciklama != null) ...[const SizedBox(height: 4), Text(aciklama!, style: TextStyle(fontSize: 13, height: 1.4, color: t.murekkep2))],
      const SizedBox(height: 8),
      Wrap(spacing: 6, runSpacing: 6, children: [
        for (final (kod, ad) in secenekler)
          Semantics(
            selected: kod == secili,
            button: true,
            label: '$baslik: $ad',
            child: ExcludeSemantics(
              child: AkeDokun(
                key: ValueKey('$anahtar-$kod'),
                basinca: () => sec(kod),
                child: Container(
                  constraints: const BoxConstraints(minHeight: 48),
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                  decoration: BoxDecoration(
                    color: kod == secili ? t.mercanYumusak : t.kart,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: kod == secili ? t.mercan : t.cizgiGuclu, width: kod == secili ? 2 : 1),
                  ),
                  child: Row(mainAxisSize: MainAxisSize.min, children: [
                    Flexible(child: Text(ad, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5, color: kod == secili ? t.mercan : t.murekkep))),
                    if (kod == secili) ...[const SizedBox(width: 6), Icon(Icons.check_rounded, size: 16, color: t.mercan)],
                  ]),
                ),
              ),
            ),
          ),
      ]),
    ]);
  }
}

class _TemaSecici extends StatelessWidget {
  final UygulamaModeli model;
  const _TemaSecici({required this.model});
  @override
  Widget build(BuildContext context) => _AyarSecimi(
        baslik: 'Tema',
        anahtar: 'tema',
        secili: model.tema.name,
        secenekler: const [('light', 'Açık'), ('dark', 'Koyu'), ('system', 'Sistemle aynı')],
        sec: (k) => model.temaDegistir(ThemeMode.values.byName(k)),
      );
}

/// Kontrast, arayüz hareketleri ve açılış sıklığı. Her biri tek kayıt kullanır; birbirinin ve şeffaflığın seçimini değiştirmez.
class _HareketVeErisim extends StatelessWidget {
  final UygulamaModeli model;
  const _HareketVeErisim({required this.model});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return KartKutu(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Erişilebilirlik ve hareket', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
        const SizedBox(height: 12),
        _AyarSecimi(
          baslik: 'Yazı boyutu',
          aciklama: 'Telefonunun yazı ayarına eklenir. Yalnız bu cihazda geçerlidir.',
          anahtar: 'yazi',
          secili: model.yazi,
          secenekler: const [('n', 'Normal'), ('l', 'Büyük'), ('xl', 'Çok büyük')],
          sec: model.yaziDegistir,
        ),
        const SizedBox(height: 16),
        _AyarSecimi(
          baslik: 'Kontrast',
          aciklama: 'Yüksek kontrastta yüzeyler düz, yazı ve kenarlar belirgin olur.',
          anahtar: 'kontrast',
          secili: MediaQuery.highContrastOf(context) ? 'yuksek' : 'standart',
          secenekler: const [('standart', 'Standart'), ('yuksek', 'Yüksek')],
          sec: model.kontrastDegistir,
        ),
        const SizedBox(height: 16),
        _AyarSecimi(
          baslik: 'Arayüz hareketleri',
          aciklama: 'Azaltılmışta kayan ve dönen hareketler durur, yumuşak solma kalır. Kapalıda hiçbir geçiş olmaz.',
          anahtar: 'hareket',
          secili: model.hareket,
          secenekler: const [('normal', 'Normal'), ('azalt', 'Azaltılmış'), ('kapali', 'Kapalı')],
          sec: model.hareketDegistir,
        ),
        const SizedBox(height: 16),
        _AyarSecimi(
          baslik: 'Açılış animasyonu',
          anahtar: 'acilis-tur',
          secili: model.acilisTur,
          secenekler: kAcilisTurleri,
          sec: model.acilisTurDegistir,
        ),
        const SizedBox(height: 10),
        AkeDugme('Önizle', key: const ValueKey('acilis-onizle'), kompakt: true, genis: false, tur: DugmeTuru.cizgili, simge: Icons.play_arrow_rounded, basinca: hareketAz(context) ? null : model.acilisOnizle),
        const SizedBox(height: 16),
        _AyarSecimi(
          baslik: 'Açılış animasyonu ne zaman oynasın?',
          anahtar: 'acilis',
          secili: model.acilisSiklik,
          secenekler: const [('ilk', 'Yalnızca ilk açılış'), ('gun', 'Her gün ilk giriş'), ('her', 'Her giriş'), ('kapali', 'Animasyonu kapat')],
          sec: model.acilisSiklikDegistir,
        ),
        if (hareketAz(context)) ...[
          const SizedBox(height: 8),
          Text('Hareket azaltıldığı ya da kapatıldığı için açılış şu an oynatılmaz; seçimin saklanır.', key: const ValueKey('acilis-notu'), style: TextStyle(fontSize: 13, height: 1.4, color: t.murekkep2)),
        ],
      ]),
    );
  }
}

/// Şeffaflık: Opak / Dengeli / Berrak. Palet ve tema seçiminden bağımsızdır (kendi anahtarı 'cam'). Altta canlı önizleme:
/// renkli lekeler üzerinde gerçek gezinme yüzeyi + ana ve ikincil düğme. Ana düğme hiçbir modda şeffaflaşmaz.
class _CamSecici extends StatelessWidget {
  final UygulamaModeli model;
  const _CamSecici({required this.model});

  static const _adlar = {'opak': 'Opak', 'dengeli': 'Dengeli', 'berrak': 'Berrak'};
  static const _ipucu = {
    'opak': 'Düz yüzeyler, bulanıklık yok.',
    'dengeli': 'Hafif örtülü yüzeyler (varsayılan).',
    'berrak': 'Menüde cam etkisi; yazılar ve ana düğme aynı okunaklılıkta kalır.',
  };

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final y = camYuzeyiHesapla(context, model.cam);
    Widget secenek(String kod) {
      final secili = model.cam == kod;
      return Expanded(
        child: Semantics(
          selected: secili,
          button: true,
          label: 'Şeffaflık: ${_adlar[kod]}${secili ? '. Seçili' : ''}',
          child: ExcludeSemantics(
            child: AkeDokun(
              key: ValueKey('cam-$kod'),
              basinca: () => model.camDegistir(kod),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 180),
                height: 52,
                margin: const EdgeInsets.symmetric(horizontal: 3),
                decoration: BoxDecoration(
                  color: secili ? t.mercanYumusak : t.kart,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: secili ? t.mercan : t.cizgiGuclu, width: secili ? 2 : 1),
                ),
                child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  Flexible(child: Text(_adlar[kod]!, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5, color: secili ? t.mercan : t.murekkep))),
                  if (secili) ...[const SizedBox(width: 4), Icon(Icons.check_rounded, size: 16, color: t.mercan)],
                ]),
              ),
            ),
          ),
        ),
      );
    }

    final nav = Container(
      key: ValueKey('cam-onizleme-nav-${y.cam ? 'berrak' : (y.alfa < 1 ? 'dengeli' : 'opak')}'),
      padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 12),
      decoration: BoxDecoration(color: t.ustCubuk.withValues(alpha: y.alfa), borderRadius: BorderRadius.circular(12), border: Border.all(color: Colors.white.withValues(alpha: y.cam ? 0.22 : 0.08))),
      child: Row(mainAxisAlignment: MainAxisAlignment.spaceAround, children: [
        for (final e in const ['Ana sayfa', 'Soru çöz', 'Deneme'])
          Flexible(child: Text(e, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: y.cam ? AkeTok.uzerindeKoyu2 : AkeTok.uzerindeKoyu3))),
      ]),
    );
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      const Text('Şeffaflık', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
      const SizedBox(height: 8),
      Row(children: [for (final k in kCamDegerleri) secenek(k)]),
      const SizedBox(height: 8),
      Text(y.zorunluOpak ? 'Yüksek karşıtlık ya da hareket azaltma açık olduğu için yüzeyler okunur, opak gösteriliyor.' : _ipucu[model.cam]!, key: const ValueKey('cam-aciklama'), style: TextStyle(fontSize: 13, height: 1.4, color: t.murekkep2)),
      const SizedBox(height: 10),
      Semantics(
        container: true,
        label: 'Şeffaflık önizlemesi: ${_adlar[model.cam]}',
        child: ExcludeSemantics(
          child: ClipRRect(
            key: const ValueKey('cam-onizleme'),
            borderRadius: BorderRadius.circular(16),
            child: Container(
              color: t.kagit,
              padding: const EdgeInsets.all(12),
              child: Stack(children: [
                const Positioned(left: -24, top: -16, child: _Leke(Color(0xFFE0705F), 110)),
                const Positioned(right: -10, top: 18, child: _Leke(Color(0xFF3F8F73), 96)),
                const Positioned(left: 90, bottom: -30, child: _Leke(Color(0xFF7C6BD6), 90)),
                Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  y.cam ? ClipRRect(borderRadius: BorderRadius.circular(12), child: BackdropFilter(filter: ImageFilter.blur(sigmaX: y.bulaniklik, sigmaY: y.bulaniklik), child: nav)) : nav,
                  const SizedBox(height: 10),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(color: t.kart, borderRadius: BorderRadius.circular(12), border: Border.all(color: t.cizgi)),
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Bugün sıradaki adım', style: TextStyle(fontWeight: FontWeight.w700, color: t.murekkep)),
                      const SizedBox(height: 10),
                      Wrap(spacing: 8, runSpacing: 8, children: [
                        AkeDugme('Başla', genis: false, kompakt: true, basinca: () {}),
                        AkeDugme('Plana bak', genis: false, kompakt: true, tur: DugmeTuru.cizgili, basinca: () {}),
                      ]),
                    ]),
                  ),
                ]),
              ]),
            ),
          ),
        ),
      ),
    ]);
  }
}

class _Leke extends StatelessWidget {
  final Color renk;
  final double boy;
  const _Leke(this.renk, this.boy);
  @override
  Widget build(BuildContext context) => Container(width: boy, height: boy, decoration: BoxDecoration(color: renk, shape: BoxShape.circle));
}

/// Sitedeki dört palet + isteğe bağlı özel vurgu rengi. Seçim bu cihazda saklanır; sitedeki seçimle otomatik eşlenmez.
/// Doğru / yanlış / uyarı renkleri palete göre değişmez.
class _PaletSecici extends StatefulWidget {
  final UygulamaModeli model;
  const _PaletSecici({required this.model});
  @override
  State<_PaletSecici> createState() => _PaletSeciciDurum();
}

class _PaletSeciciDurum extends State<_PaletSecici> {
  late final TextEditingController _hex = TextEditingController(text: widget.model.ozelRenk == null ? '' : akeRenkMetni(widget.model.ozelRenk!));
  String? _hata;

  @override
  void dispose() {
    _hex.dispose();
    super.dispose();
  }

  void _hexUygula() {
    final r = akeRenkCoz(_hex.text);
    if (r == null) {
      setState(() => _hata = 'Renk #RRGGBB biçiminde olmalı (örn. #1D6FA5).');
      return;
    }
    setState(() => _hata = null);
    widget.model.ozelRenkAyarla(r);
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final m = widget.model;
    final ozel = m.ozelRenk;
    Widget palet(AkePalet p) {
      final secili = m.palet == p.kod;
      return Semantics(
        selected: secili,
        button: true,
        label: 'Renk paleti: ${p.ad}. ${p.aciklama}${secili ? '. Seçili' : ''}',
        child: ExcludeSemantics(
          child: AkeDokun(
            key: ValueKey('palet-${p.kod}'),
            basinca: () => m.paletDegistir(p.kod),
            child: Container(
              constraints: const BoxConstraints(minHeight: 52),
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(
                color: secili ? t.mercanYumusak : t.kart,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: secili ? t.mercan : t.cizgiGuclu, width: secili ? 2 : 1),
              ),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                Container(width: 22, height: 22, decoration: BoxDecoration(color: t.koyu ? p.koyuVurgu : p.acikVurgu, shape: BoxShape.circle, border: Border.all(color: t.cizgiGuclu))),
                const SizedBox(width: 8),
                Text(p.ad, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5, color: secili ? t.mercan : t.murekkep)),
                if (secili) ...[const SizedBox(width: 6), Icon(Icons.check_rounded, size: 18, color: t.mercan)],
              ]),
            ),
          ),
        ),
      );
    }

    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      const Text('Renk paleti', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
      const SizedBox(height: 8),
      Wrap(spacing: 8, runSpacing: 8, children: [for (final p in akePaletleri) palet(p)]),
      const SizedBox(height: 14),
      const Text('Özel vurgu rengi (isteğe bağlı)', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
      const SizedBox(height: 4),
      Text('Okunaklı kalması için renk gerekirse otomatik koyulaştırılır ya da açılır.', style: TextStyle(fontSize: 13, color: t.murekkep2)),
      const SizedBox(height: 8),
      Wrap(spacing: 8, runSpacing: 8, children: [
        for (final (ad, renk) in akeOzelOneriler)
          Semantics(
            button: true,
            selected: ozel != null && akeRenkMetni(ozel) == akeRenkMetni(renk),
            label: 'Özel vurgu rengi: $ad${ozel != null && akeRenkMetni(ozel) == akeRenkMetni(renk) ? '. Seçili' : ''}',
            child: ExcludeSemantics(
              child: AkeDokun(
                key: ValueKey('ozel-$ad'),
                basinca: () {
                  _hex.text = akeRenkMetni(renk);
                  setState(() => _hata = null);
                  m.ozelRenkAyarla(renk);
                },
                child: Container(
                  width: 48,
                  height: 48,
                  decoration: BoxDecoration(color: renk, shape: BoxShape.circle, border: Border.all(color: ozel != null && akeRenkMetni(ozel) == akeRenkMetni(renk) ? t.murekkep : t.cizgiGuclu, width: ozel != null && akeRenkMetni(ozel) == akeRenkMetni(renk) ? 3 : 1)),
                  child: ozel != null && akeRenkMetni(ozel) == akeRenkMetni(renk) ? const Icon(Icons.check_rounded, color: Colors.white) : null,
                ),
              ),
            ),
          ),
      ]),
      const SizedBox(height: 10),
      Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Expanded(
          child: TextField(
            key: const ValueKey('ozel-hex'),
            controller: _hex,
            maxLength: 7,
            autocorrect: false,
            textCapitalization: TextCapitalization.characters,
            decoration: InputDecoration(labelText: 'Renk kodu', hintText: '#1D6FA5', counterText: '', errorText: _hata),
            onSubmitted: (_) => _hexUygula(),
          ),
        ),
        const SizedBox(width: 8),
        Padding(padding: const EdgeInsets.only(top: 4), child: AkeDugme('Uygula', key: const ValueKey('ozel-uygula'), tur: DugmeTuru.cizgili, genis: false, basinca: _hexUygula)),
      ]),
      if (ozel != null) ...[
        const SizedBox(height: 8),
        AkeDugme('Özel rengi kaldır', key: const ValueKey('ozel-kaldir'), tur: DugmeTuru.metin, genis: false, basinca: () {
          _hex.clear();
          setState(() => _hata = null);
          m.ozelRenkAyarla(null);
        }),
      ],
      const SizedBox(height: 10),
      Text('Bu seçim yalnız bu cihazda saklanır; sitedeki seçimle otomatik eşlenmez. Doğru, yanlış ve uyarı renkleri paletten etkilenmez.', style: TextStyle(fontSize: 13, color: t.murekkep2)),
    ]);
  }
}
