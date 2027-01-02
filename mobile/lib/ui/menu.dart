import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/hesap_verisi.dart' show alanAdlari;
import 'ake_tasarim.dart';
import 'ayarlar.dart';
import 'gelisim.dart';
import 'kartlar.dart';
import 'konu.dart';
import 'ortak.dart';
import '../yapilandirma.dart';
import 'paket.dart';
import 'plan.dart';
import 'premium.dart';
import 'tema.dart';
import 'yanlis.dart';

/// Sitedeki "Menü": Gelişim, Plan, Ayarlar ve hesap buradan açılır. Alt sayfa açıkken üstte "Menü" geri satırı görünür.
class MenuSekmesi extends StatelessWidget {
  final UygulamaModeli model;
  const MenuSekmesi({super.key, required this.model});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: model,
      builder: (context, _) {
        final s = model.menuSayfasi;
        if (s == null) return OkumaSutunu(child: _Liste(model: model));
        final (baslik, icerik) = switch (s) {
          MenuSayfasi.gelisim => ('Gelişim', GelisimSekmesi(model: model)),
          MenuSayfasi.plan => ('Plan', PlanSekmesi(model: model)),
          MenuSayfasi.yanlis => ('Yanlış defteri', YanlisSekmesi(model: model)),
          MenuSayfasi.kart => ('Tekrar kartları', KartSekmesi(model: model)),
          MenuSayfasi.paket => ('Paketler', PaketSekmesi(model: model)),
          MenuSayfasi.ayarlar => ('Ayarlar', AyarlarSekmesi(model: model)),
          MenuSayfasi.rota => ('7 günlük rota', RotaSayfasi(model: model)),
          MenuSayfasi.analiz => ('Ayrıntılı analiz', AnalizSayfasi(model: model)),
        };
        final t = context.ake;
        final tekrar = s == MenuSayfasi.yanlis || s == MenuSayfasi.kart;
        // Bölünmüş ekranın kısa penceresinde (360 dp altı) geri satırı ile Yanlışlarım/Kartlar sekmeleri tek satırda durur: iki sabit satır pencereye sığmıyordu.
        final tekSatir = tekrar && MediaQuery.sizeOf(context).height < 360;
        return Column(children: [
          if (!tekSatir) MergeSemantics(child: Semantics(
            button: true,
            label: 'Menüye dön',
            child: AkeDokun(
              basinca: () => model.menuyeGit(null),
              child: Container(
                key: const ValueKey('menu-geri'),
                constraints: const BoxConstraints(minHeight: 48),
                alignment: Alignment.centerLeft,
                padding: const EdgeInsets.symmetric(horizontal: 12),
                child: Row(children: [
                  Icon(Icons.arrow_back_rounded, size: 20, color: t.murekkep2),
                  const SizedBox(width: 8),
                  Text('Menü', style: TextStyle(color: t.murekkep2, fontWeight: FontWeight.w600)),
                ]),
              ),
            ),
          )),
          if (tekrar) _TekrarSekmeleri(model: model, secili: s, tekSatir: tekSatir),
          Expanded(child: icerik),
        ]);
      },
    );
  }
}

/// Yanlış defteri ile tekrar kartları yan yana (sitede ikisi "Tekrar" altında iki sekmedir).
class _TekrarSekmeleri extends StatelessWidget {
  final UygulamaModeli model;
  final MenuSayfasi secili;
  final bool tekSatir;
  const _TekrarSekmeleri({required this.model, required this.secili, required this.tekSatir});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Padding(
      padding: tekSatir ? const EdgeInsets.only(right: 16) : const EdgeInsets.fromLTRB(16, 10, 16, 0),
      child: Row(children: [
        if (tekSatir)
          MergeSemantics(child: Semantics(
            button: true,
            label: 'Menüye dön',
            child: AkeDokun(
              key: const ValueKey('menu-geri'),
              basinca: () => model.menuyeGit(null),
              child: SizedBox(width: 48, height: 48, child: Icon(Icons.arrow_back_rounded, size: 20, color: t.murekkep2)),
            ),
          )),
        for (final (s, ad) in const [(MenuSayfasi.yanlis, 'Yanlışlar'), (MenuSayfasi.kart, 'Kartlar')])
          Expanded(
            child: Semantics(
              button: true,
              selected: s == secili,
              label: ad,
              child: ExcludeSemantics(
                child: AkeDokun(
                  key: ValueKey('tekrar-${s.name}'),
                  basinca: () => model.menuyeGit(s),
                  child: Container(
                    constraints: const BoxConstraints(minHeight: 48),
                    alignment: Alignment.center,
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
                    decoration: BoxDecoration(border: Border(bottom: BorderSide(color: s == secili ? t.murekkep : t.cizgi, width: s == secili ? 2 : 1))),
                    child: BolunmezMetin(ad, textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w700, color: s == secili ? t.murekkep : t.murekkep2)),
                  ),
                ),
              ),
            ),
          ),
      ]),
    );
  }
}

class _Liste extends StatelessWidget {
  final UygulamaModeli model;
  const _Liste({required this.model});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final ad = model.gorunenAd;
    final v = model.sonVeri;
    final profil = v == null || !v.tanismaTamam ? '' : [alanAdlari[v.alan] ?? '', 'günde ${v.gunlukHedef} soru', if (v.hedefPuan > 0) 'hedef ${v.hedefPuan} puan'].where((e) => e.isNotEmpty).join(', ');
    final eposta = model.kullanici?.eposta ?? '';
    final baslik = ad.isNotEmpty ? ad : eposta;
    final bas = basHarf(baslik);
    Widget satir(String anahtar, IconData ic, String ad, String alt, MenuSayfasi? s) => Semantics(
          button: true,
          label: '$ad, $alt',
          child: ExcludeSemantics(
            child: AkeDokun(
              basinca: () => s == null ? Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => KonuEkrani(model: model))) : model.menuyeGit(s),
              child: Container(
                key: ValueKey('menu-$anahtar'),
                constraints: const BoxConstraints(minHeight: 56),
                padding: const EdgeInsets.symmetric(vertical: 10),
                decoration: BoxDecoration(border: Border(bottom: BorderSide(color: t.cizgi))),
                child: Row(children: [
                  Icon(ic, color: t.murekkep2, size: 22),
                  const SizedBox(width: 14),
                  Expanded(child: Text(ad, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w600))),
                  Icon(Icons.chevron_right_rounded, color: t.murekkep3),
                ]),
              ),
            ),
          ),
        );

    return AltinaTasan(child: ListView(
      padding: AltKatman.ekle(context, const EdgeInsets.fromLTRB(16, 14, 16, 24)),
      children: [
        const SayfaBasligi('Menü'),
        const SizedBox(height: 18),
        Semantics(
          button: true,
          label: 'Öğrenci profilin: $baslik${profil.isEmpty ? '' : ', $profil'}. Düzenlemek için dokun.',
          child: ExcludeSemantics(child: AkeDokun(basinca: () => model.menuyeGit(MenuSayfasi.ayarlar), child: KartKutu(
          renk: t.girinti,
          key: const ValueKey('menu-profil'),
          child: Row(children: [
            Container(width: 44, height: 44, alignment: Alignment.center, decoration: BoxDecoration(color: t.kagit, shape: BoxShape.circle), child: Text(bas, textScaler: TextScaler.noScaling, style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w700, fontSize: 18))),
            const SizedBox(width: 14),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(baslik, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                if (ad.isNotEmpty && eposta.isNotEmpty) Text(eposta, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(color: t.murekkep2, fontSize: 14)),
                if (profil.isNotEmpty) Text(profil, key: const ValueKey('menu-profil-ozet'), style: TextStyle(color: t.murekkep2, fontSize: 14, height: 1.3)),
              ]),
            ),
            Icon(Icons.chevron_right_rounded, color: t.murekkep3),
          ]),
        )))),
        const SizedBox(height: 14),
        satir('gelisim', Icons.show_chart_rounded, 'Gelişim', 'Çözülen soru, doğruluk, konu başarısı', MenuSayfasi.gelisim),
        satir('plan', Icons.event_note_rounded, 'Plan', 'Haftalık görevlerini ekle, işaretle, düzenle', MenuSayfasi.plan),
        satir('yanlis', Icons.replay_rounded, 'Yanlış defteri', 'Yanlışlarını ve tekrar kartlarını çalış', MenuSayfasi.yanlis),
        if (model.premiumMu) ...[
          satir('rota', Icons.route_rounded, '7 günlük rota', 'Zayıf konularından kişisel çalışma rotası', MenuSayfasi.rota),
          satir('analiz', Icons.analytics_outlined, 'Ayrıntılı analiz', 'Deneme, yanlış ve zayıf konu analizi', MenuSayfasi.analiz),
        ],
        if (!Yapilandirma.magazaPaketi) satir('konu', Icons.menu_book_rounded, 'Konu anlatımı', '1 dakikalık özetler ve tam konu anlatımı', null),
        satir('paket', Icons.workspace_premium_rounded, 'Paketler', 'Aylık ya da yıllık abonelik', MenuSayfasi.paket),
        satir('ayarlar', Icons.tune_rounded, 'Ayarlar', 'Profil, hedef, görünüm, paket, hesabı sil', MenuSayfasi.ayarlar),
        const SizedBox(height: 14),
        Text('Canlı deneme, arkadaş ligi ve Sınıfım şimdilik yalnız akeakademi.com\'da.', style: TextStyle(color: t.murekkep3, fontSize: 14, height: 1.4)),
      ],
    ));
  }
}
