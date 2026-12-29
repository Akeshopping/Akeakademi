import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/hesap_verisi.dart';
import '../veri/katalog.dart';
import '../veri/net_gruplari.dart';
import 'gelisim_kartlari.dart';
import 'hata_analizi.dart';
import 'net_grafik.dart';
import 'ortak.dart';
import 'paylasim.dart';
import 'rozet.dart';
import 'soru.dart';
import 'ake_tasarim.dart';
import 'tema.dart';

/// Gelişim: hesaptaki gerçek çözüm verisi (sunucudan okunur). Veri yoksa uydurma grafik çizilmez.
class GelisimSekmesi extends StatefulWidget {
  final UygulamaModeli model;
  const GelisimSekmesi({super.key, required this.model});
  @override
  State<GelisimSekmesi> createState() => _GelisimSekmesiState();
}

class _GelisimSekmesiState extends State<GelisimSekmesi> {
  late Future<HesapVerisi> _f;

  @override
  void initState() {
    super.initState();
    _f = widget.model.hesapVerisi();
    widget.model.addListener(_sekmeDegisti);
  }

  @override
  void dispose() {
    widget.model.removeListener(_sekmeDegisti);
    super.dispose();
  }

  int _sonSekme = -1;
  void _sekmeDegisti() {
    // Gelişim sekmesine her dönüşte taze veri (yeni çözülen sorular görünsün).
    final s = widget.model.sekme;
    if (s == 4 && _sonSekme != 4 && mounted) setState(() { _f = widget.model.hesapVerisi(); });
    _sonSekme = s;
  }

  Future<void> _yenile() async {
    final y = widget.model.hesapVerisi();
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
          if (s.connectionState != ConnectionState.done) return const Yukleniyor(metin: 'İlerlemen getiriliyor…');
          if (s.hasError) {
            // Veri OKUNAMADI: "henüz verin yok" ile karıştırılmaz (ayrı metin, ayrı eylem).
            return DurumKutusu(
              key: const ValueKey('gelisim-hata'),
              simge: Icons.cloud_off,
              baslik: 'İlerleme getirilemedi',
              aciklama: '${hataMetni(s.error!)}\nBu, hiç soru çözmediğin anlamına gelmez; kayıtların silinmedi.',
              dugme: 'Tekrar dene',
              basinca: _yenile,
            );
          }
          final v = s.data!;
          final simdi = widget.model.saat();
          final o = GelisimOzeti.hesapla(v, simdi, hedef: widget.model.gunlukHedef(v));
          if (o.seviye == GelisimSeviyesi.bos) return _Bos(model: widget.model);
          final liste = v.konular.where((k) => k.cozulen > 0).toList()..sort((a, b) => b.cozulen.compareTo(a.cozulen));
          return SayfaListesi(
            physics: const AlwaysScrollableScrollPhysics(),
            dengeli: true,
            yatayUstAdet: 6, // yatay menteşede: başlık + sayı kutuları + tek eylem kartı üst yarıda (ust listesinin tamamı)
            ust: [
              const SayfaBasligi('Gelişim'),
              const SizedBox(height: 18),
              // Büyük yazıda (≥1,5×) tek eylem sayı kutularından ÖNCE gelir: ilk bakışta "şimdi ne yapmalıyım" görünür.
              if (MediaQuery.textScalerOf(context).scale(10) >= 15) ...[
                _OneriKarti(model: widget.model, ozet: o),
                const SizedBox(height: 28),
              ],
              EsitKutular(children: [
                _Sayi(deger: '${o.toplamSoru}', ad: 'çözülen soru', key: const ValueKey('gelisim-sayi-soru')),
                // Soru yokken "%0" gösterilmez (sahte düşüş): "–".
                _Sayi(deger: o.oran == null ? '–' : '%${o.oran}', ad: 'doğru oranı', key: const ValueKey('gelisim-sayi-oran')),
                _Sayi(deger: '${o.bugunSoru}', ad: 'bugün', key: const ValueKey('gelisim-sayi-bugun')),
              ]),
              const SizedBox(height: 28),
              if (MediaQuery.textScalerOf(context).scale(10) < 15) ...[
                _OneriKarti(model: widget.model, ozet: o),
                const SizedBox(height: 28),
              ],
            ],
            sol: [
              if (HaftalikHata.hesapla(v, simdi) case final h?) ...[HataAnaliziKarti(key: const ValueKey('hata-analizi'), model: widget.model, hafta: h), const SizedBox(height: 28)],
              _Donem(ozet: o),
              const SizedBox(height: 28),
              _SonGunler(gunler: v.sonGunler(simdi, 7)),
              const SizedBox(height: 28),
              SeriKarti(veri: v, simdi: simdi),
              const SizedBox(height: 28),
              if (v.denemeler.isNotEmpty) ...[
                NetGrafikKarti(denemeler: v.denemeler),
                const SizedBox(height: 28),
                NetTahminKarti(veri: v, simdi: simdi),
                const SizedBox(height: 28),
                DenemeGecmisiKarti(denemeler: v.denemeler, yil: HesapVerisi.sinavYili(v.sinavTarihi)),
                const SizedBox(height: 28),
              ],
            ],
            sag: [
              if (liste.isEmpty)
                const KartKutu(key: ValueKey('gelisim-konu-yok'), child: Text('Konu başarısı ilk sorunla başlar.'))
              else
                KartKutu(
                  padding: const EdgeInsets.fromLTRB(16, 16, 16, 6),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const BolumBasligi('Konu başarısı'),
                    const SizedBox(height: 10),
                    for (final k in liste) _KonuSatiri(konu: k),
                  ]),
                ),
              const SizedBox(height: 28),
              IsiHaritasiKarti(model: widget.model, veri: v),
              const SizedBox(height: 28),
              RozetKarti(model: widget.model, kazanilan: v.rozetler),
            ],
          );
        },
      ),
    );
  }
}

enum GelisimSeviyesi { bos, az, dolu }

/// Kişisel konu önerisi için en az bu kadar kayıtlı soru gerekir; altında genel başlangıç eylemi sunulur.
const int _kisiselEsik = 30;

/// Gelişim ekranının gerçek veriden türettiği özet. Hiçbir değer uydurulmaz: veri yoksa null / false.
class GelisimOzeti {
  final GelisimSeviyesi seviye;
  final int toplamSoru;
  final int? oran; // soru yoksa null
  final int bugunSoru;
  final int hedef;
  final int denemeSayisi;
  final KonuBasarisi? zayif; // ≥5 soru ve <%70 doğru olan en düşük konu
  final int son7Soru, onceki7Soru, son7Dogru, onceki7Dogru, son7OdakDk;
  final DenemeKaydi? sonDeneme, oncekiDeneme; // aynı tür ve uzunluktaki son iki deneme (yoksa null)
  const GelisimOzeti({required this.seviye, required this.toplamSoru, required this.oran, required this.bugunSoru, required this.hedef, required this.denemeSayisi, required this.zayif, required this.son7Soru, required this.onceki7Soru, required this.son7Dogru, required this.onceki7Dogru, required this.son7OdakDk, required this.sonDeneme, required this.oncekiDeneme});

  bool get donemKarsilastirilabilir => son7Soru >= 10 && onceki7Soru >= 10;

  static GelisimOzeti hesapla(HesapVerisi v, DateTime simdi, {required int hedef}) {
    final toplam = v.toplamSoru;
    final g14 = v.sonGunler(simdi, 14);
    final onceki = g14.take(7).toList(), son = g14.skip(7).toList();
    int topla(List<GunSayisi> l, int Function(GunSayisi) f) => l.fold(0, (a, g) => a + f(g));
    final zayifListe = zayifKonular(v.konular);
    DenemeKaydi? sonD, oncekiD;
    if (v.denemeler.length >= 2) {
      sonD = v.denemeler.last;
      for (final d in v.denemeler.reversed.skip(1)) {
        if (sinavGrubu(d).kod == sinavGrubu(sonD).kod) {
          oncekiD = d;
          break;
        }
      }
      if (oncekiD == null) sonD = null;
    }
    final seviye = (toplam == 0 && v.denemeler.isEmpty) ? GelisimSeviyesi.bos : ((toplam < 30 && v.denemeler.length < 2) ? GelisimSeviyesi.az : GelisimSeviyesi.dolu);
    return GelisimOzeti(
      seviye: seviye,
      toplamSoru: toplam,
      oran: toplam == 0 ? null : (v.toplamDogru * 100 / toplam).round(),
      bugunSoru: v.bugun(simdi).soru,
      hedef: hedef,
      denemeSayisi: v.denemeler.length,
      zayif: zayifListe.isEmpty ? null : zayifListe.first,
      son7Soru: topla(son, (g) => g.soru),
      onceki7Soru: topla(onceki, (g) => g.soru),
      son7Dogru: topla(son, (g) => g.dogru),
      onceki7Dogru: topla(onceki, (g) => g.dogru),
      son7OdakDk: topla(son, (g) => g.odakDk),
      sonDeneme: sonD,
      oncekiDeneme: oncekiD,
    );
  }
}

/// GERÇEK boş hesap: yükleme hatasından ayrı; sahte grafik yok, tek net eylem.
class _Bos extends StatelessWidget {
  final UygulamaModeli model;
  const _Bos({required this.model});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.all(16),
      children: [
        KartKutu(
          key: const ValueKey('gelisim-bos'),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            const BolumBasligi('Henüz ilerleme yok'),
            const SizedBox(height: 6),
            Text('Doğru oranın ve konuların ilk sorudan sonra burada görünür.', style: TextStyle(color: t.murekkep2, height: 1.4)),
            const SizedBox(height: 16),
            AkeDugme('İlk soruyu çöz', key: const ValueKey('gelisim-ilk-soru'), genis: false, basinca: () => model.sekmeGit(1)),
          ]),
        ),
      ],
    );
  }
}

/// "Şimdi ne yapmalıyım?": YALNIZ kullanıcının kendi verisinden kural tabanlı tek eylem.
/// Ölçülmüş etki ya da eğitmen onayı DEĞİLDİR (bu sınır kullanıcı arayüzünde değil, docs/tasarim-sistemi.md ve test raporunda tutulur).
/// Kartta yalnız önerinin DAYANAĞI kısaca ve doğru yazılır. Yeterli kayıt yoksa (<30 soru) kişisel konu çıkarımı yapılmaz.
class _OneriKarti extends StatelessWidget {
  final UygulamaModeli model;
  final GelisimOzeti ozet;
  const _OneriKarti({required this.model, required this.ozet});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final o = ozet;
    String baslik, neden;
    String? dugme;
    VoidCallback? calistir;
    if (o.zayif != null && o.toplamSoru >= _kisiselEsik) {
      final z = o.zayif!;
      baslik = 'Tekrar et: ${z.konu}';
      neden = '${Katalog.dersAdi(z.ders)}, ${z.cozulen} soruda %${z.yuzde} doğru, en düşük konun';
      dugme = 'Çöz';
      calistir = () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => SoruEkrani(model: model, ders: z.ders, konu: z.konu)));
    } else if (o.bugunSoru < o.hedef) {
      baslik = 'Bugünkü hedefe ${o.hedef - o.bugunSoru} soru kaldı';
      neden = o.toplamSoru < _kisiselEsik ? 'Konu önerisi $_kisiselEsik sorudan sonra çıkar.' : 'Bugün ${o.bugunSoru} / ${o.hedef}';
      dugme = 'Soru çöz';
      calistir = () => model.sekmeGit(1);
    } else if (o.denemeSayisi == 0) {
      baslik = 'İlk denemeni çöz';
      neden = 'Net geçmişin ilk denemeyle başlar.';
      dugme = 'Deneme çöz';
      calistir = () => model.sekmeGit(2);
    } else {
      baslik = 'Bugünkü hedefin tamam';
      neden = 'Yeni öneri soru çözdükçe çıkar.';
    }
    return KartKutu(
      key: const ValueKey('gelisim-oneri'),
      padding: const EdgeInsets.only(top: 18),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        BolumBasligi(baslik),
        const SizedBox(height: 4),
        Text(neden, key: const ValueKey('gelisim-oneri-neden'), style: TextStyle(color: t.murekkep2, height: 1.35)),
        if (dugme != null) ...[
          const SizedBox(height: 12),
          AkeDugme(dugme, key: const ValueKey('gelisim-oneri-dugme'), genis: false, basinca: calistir),
        ],
      ]),
    );
  }
}

/// Dönem karşılaştırması: iki dönemde de yeterli veri yoksa sayı/ok gösterilmez, nedeni yazılır.
class _Donem extends StatelessWidget {
  final GelisimOzeti ozet;
  const _Donem({required this.ozet});
  static String _net(double n) => n.toStringAsFixed(2).replaceAll('.', ',').replaceFirst(RegExp(r',?0+$'), '');
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final o = ozet;
    String yuzde(int d, int s) => s == 0 ? '–' : '%${(d * 100 / s).round()}';
    final satirlar = <String>[
      if (o.donemKarsilastirilabilir)
        'Son 7 gün: ${o.son7Soru} soru, ${yuzde(o.son7Dogru, o.son7Soru)} doğru. Önceki 7 gün: ${o.onceki7Soru} soru, ${yuzde(o.onceki7Dogru, o.onceki7Soru)} doğru.'
      else
        'Karşılaştırma için iki haftada da en az 10 soru gerekir. Şimdi ${o.son7Soru} ve ${o.onceki7Soru}.',
      if (o.sonDeneme != null && o.oncekiDeneme != null)
        'Son net ${_net(o.sonDeneme!.net)}, bir önceki ${_net(o.oncekiDeneme!.net)} (${sinavGrubu(o.sonDeneme!).ad}).'
      else
        'Net karşılaştırması için aynı türden 2 deneme gerekir.',
      if (o.son7OdakDk > 0) 'Odak odasında son 7 günde ${o.son7OdakDk} dk çalıştın.',
    ];
    return KartKutu(
      key: const ValueKey('gelisim-donem'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const BolumBasligi('Önceki haftaya göre'),
        const SizedBox(height: 8),
        for (final l in satirlar) Padding(padding: const EdgeInsets.only(bottom: 6), child: Text(l, style: TextStyle(color: t.murekkep2, height: 1.4))),
      ]),
    );
  }
}

class _Sayi extends StatelessWidget {
  final String deger;
  final String ad;
  const _Sayi({super.key, required this.deger, required this.ad});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Semantics(
      label: '$deger $ad',
      child: ExcludeSemantics(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text(deger, style: rakamStili(t.murekkep, 34))),
          const SizedBox(height: 4),
          BolunmezMetin(ad, style: TextStyle(color: t.murekkep2, fontSize: 15)),
        ]),
      ),
    );
  }
}

class _SonGunler extends StatelessWidget {
  final List<GunSayisi> gunler;
  const _SonGunler({required this.gunler});
  static const _kisa = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final enCok = gunler.fold<int>(1, (a, g) => g.soru > a ? g.soru : a);
    final toplam = gunler.fold<int>(0, (a, g) => a + g.soru);
    final gunMetni = [for (final g in gunler) '${gunAdlari[DateTime.parse(g.gun).weekday - 1]} ${g.soru}'].join(', ');
    return Semantics(
      label: 'Son 7 günde $toplam soru çözüldü: $gunMetni',
      child: KartKutu(
        key: const ValueKey('gelisim-son-gunler'),
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 14),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            const Expanded(child: BolumBasligi('Son 7 gün')),
            Text('$toplam soru', style: TextStyle(color: t.murekkep2, fontSize: 15)),
          ]),
          const SizedBox(height: 10),
          SizedBox(
            height: 128,
            child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
              for (final g in gunler)
                Expanded(
                  child: Column(mainAxisAlignment: MainAxisAlignment.end, children: [
                    Text(g.soru == 0 ? '' : '${g.soru}', maxLines: 1, textScaler: TextScaler.noScaling, style: rakamStili(t.murekkep, 13, agirlik: FontWeight.w600)),
                    const SizedBox(height: 3),
                    AnimatedContainer(
                      duration: gecisSuresi(context, const Duration(milliseconds: 360)),
                      curve: Curves.easeOutCubic,
                      width: 20,
                      height: g.soru == 0 ? 1 : (4 + 72 * g.soru / enCok),
                      color: g == gunler.last ? t.murekkep : (g.soru == 0 ? t.cizgiGuclu : t.murekkep.withValues(alpha: 0.26)),
                    ),
                    const SizedBox(height: 6),
                    Text(_kisa[DateTime.parse(g.gun).weekday - 1], maxLines: 1, softWrap: false, textScaler: TextScaler.noScaling, style: TextStyle(color: g == gunler.last ? t.murekkep : t.murekkep2, fontSize: 14, fontWeight: g == gunler.last ? FontWeight.w700 : FontWeight.w400)),
                  ]),
                ),
            ]),
          ),
        ]),
      ),
    );
  }
}

class _KonuSatiri extends StatelessWidget {
  final KonuBasarisi konu;
  const _KonuSatiri({required this.konu});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final r = dersRengi(context, konu.ders);
    final ders = Katalog.dersAdi(konu.ders);
    return Semantics(
      label: '$ders, ${konu.konu}: ${konu.dogru} doğru, ${konu.yanlis} yanlış,${konu.bos > 0 ? ' ${konu.bos} boş,' : ''} yüzde ${konu.yuzde}',
      child: ExcludeSemantics(
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 12),
          decoration: BoxDecoration(border: Border(top: BorderSide(color: t.cizgi))),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Padding(padding: const EdgeInsets.only(top: 6, right: 10), child: DersKaresi(r.metin)),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(konu.konu.isEmpty ? ders : konu.konu, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 16, height: 1.25)),
                const SizedBox(height: 8),
                LinearProgressIndicator(value: konu.yuzde / 100, minHeight: 3, color: t.mercanDeko, backgroundColor: t.cizgi),
                const SizedBox(height: 6),
                Text('${konu.konu.isEmpty ? '' : '$ders, '}${konu.dogru} doğru, ${konu.yanlis} yanlış${konu.bos > 0 ? ', ${konu.bos} boş' : ''}, %${konu.yuzde}', style: TextStyle(color: t.murekkep2, fontSize: 14)),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

/// Geçmiş denemeler (web ve mobil birlikte, en yeni üstte; en çok 5). Gelişim ve Deneme ekranlarında ortak.
class DenemeGecmisiKarti extends StatelessWidget {
  final List<DenemeKaydi> denemeler;
  final String yil;
  const DenemeGecmisiKarti({super.key, required this.denemeler, this.yil = '2027'});

  static String _net(double n) => n.toStringAsFixed(2).replaceAll('.', ',').replaceFirst(RegExp(r',?0+$'), '');

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final son = denemeler.reversed.take(5).toList();
    return KartKutu(
      key: const ValueKey('deneme-gecmisi'),
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 10),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        BaslikSatiri(
          baslik: const BolumBasligi('Geçmiş denemeler'),
          yan: Text('${denemeler.length} deneme', style: TextStyle(color: t.murekkep2, fontSize: 15)),
        ),
        const SizedBox(height: 8),
        for (final d in son)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: Row(children: [
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(d.baslik, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 16)),
                  Text('${d.dogru} doğru, ${d.yanlis} yanlış, ${d.bos} boş', style: TextStyle(color: t.murekkep2, fontSize: 14)),
                ]),
              ),
              const SizedBox(width: 10),
              // Büyük yazıda satır taşmasın: net değeri sığacak kadar küçülür (kaybolmaz).
              Flexible(
                child: Align(
                  alignment: Alignment.centerRight,
                  heightFactor: 1,
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    alignment: Alignment.centerRight,
                    child: Row(mainAxisSize: MainAxisSize.min, children: [
                      Text(_net(d.net), key: ValueKey('deneme-net-${d.id}'), style: rakamStili(t.murekkep, 22)),
                      Text(' net', style: TextStyle(color: t.murekkep2, fontSize: 14)),
                    ]),
                  ),
                ),
              ),
            ]),
          ),
        const SizedBox(height: 4),
        Align(
          alignment: Alignment.centerLeft,
          child: AkeDugme('Son denemeyi paylaş', key: const ValueKey('gecmis-paylas'), tur: DugmeTuru.metin, kompakt: true, genis: false, simge: Icons.ios_share_rounded, basinca: () {
            final d = denemeler.last;
            DenemePaylasimi.ac(context, DenemeKarti(baslik: d.baslik, net: d.net, dogru: d.dogru, yanlis: d.yanlis, bos: d.bos), yil: yil);
          }),
        ),
      ]),
    );
  }
}
