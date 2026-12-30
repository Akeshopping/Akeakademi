// Test seçicisi: tablet düzeninde yan menünün kendi kaydırıcısı vardır ('yan-gezinme-kaydir'). Ağaç sırasında gövdeden ÖNCE geldiği için
// find.byType(Scrollable).first tabletlerde yan menüyü seçebilir; sayfa gövdesini kaydırmak isteyen adımlar bu yardımcıyı kullanır.
// Telefonda yan menü yoktur; sonuç eski `.first`/`.last` ile aynıdır. Hiçbir şey gizlenmez: yan menüyü kaydırmak gerekirse onu açıkça seçin.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

const yanGezinmeKaydirAnahtari = ValueKey<String>('yan-gezinme-kaydir');

/// [e] yan menünün kaydırıcısının içinde mi?
bool yanMenudeMi(Element e) {
  var icinde = false;
  e.visitAncestorElements((a) {
    if (a.widget.key == yanGezinmeKaydirAnahtari) {
      icinde = true;
      return false;
    }
    return true;
  });
  return icinde;
}

/// Yan menünün DIŞINDAKİ tüm Scrollable'lar (ağaç sırasıyla).
Finder sayfaKaydiricilari() => find.byElementPredicate((e) => e.widget is Scrollable && !yanMenudeMi(e), description: 'yan menü dışındaki Scrollable');

Finder sayfaKaydiriciIlk() => sayfaKaydiricilari().first;
Finder sayfaKaydiriciSon() => sayfaKaydiricilari().last;

/// Hata/ölçüm kaydı için: her Scrollable'ın ekseni, yan menüde olup olmadığı ve kaydırma sınırları.
String kaydiriciEnvanteri() {
  final satirlar = <String>[];
  var i = 0;
  for (final e in find.byType(Scrollable).evaluate()) {
    final s = (e as StatefulElement).state as ScrollableState;
    satirlar.add('#$i eksen=${s.widget.axis.name} yanMenude=${yanMenudeMi(e)} pixels=${s.position.pixels.toStringAsFixed(1)} max=${s.position.maxScrollExtent.toStringAsFixed(1)} gorunen=${s.position.viewportDimension.toStringAsFixed(1)}');
    i++;
  }
  return satirlar.isEmpty ? '(Scrollable yok)' : satirlar.join(' | ');
}
