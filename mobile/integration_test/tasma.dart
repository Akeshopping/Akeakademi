import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

/// Satır ya da sütunun çocukları kendi kutusundan büyük mü? Flutter bunu yalnız geliştirme derlemesinde bildirir; önceden derlenmiş (gerçek iPhone, yayın hızına yakın Android)
/// pakette sessiz kalır. Aynı ölçü burada yerleşimden okunur; her derlemede çalışır. Çizilmeyen (gizli) dallara bakılmaz. Taşma yoksa null.
String? tasma() {
  final l = <String>[];
  void gez(RenderObject o) {
    if (o is RenderFlex && o.attached && o.hasSize) {
      final yatay = o.direction == Axis.horizontal;
      var son = 0.0;
      o.visitChildren((c) {
        final p = (c.parentData! as FlexParentData).offset, b = (c as RenderBox).size;
        final s = yatay ? p.dx + b.width : p.dy + b.height;
        if (s > son) son = s;
      });
      final fark = son - (yatay ? o.size.width : o.size.height);
      if (fark > .5) {
        final yazi = <String>[];
        void topla(RenderObject x) {
          if (x is RenderParagraph && yazi.length < 3) yazi.add(x.text.toPlainText());
          x.visitChildren(topla);
        }

        topla(o);
        l.add('${yatay ? 'satır' : 'sütun'} ${fark.toStringAsFixed(1)} dp taşıyor (${yazi.join(' / ')})');
      }
    }
    // Ekran okuyucudan gizlenen dal yine çizilir; IndexedStack'in kapalı sekmeleri ise çizilmez.
    if (o is RenderExcludeSemantics || o is RenderSemanticsAnnotations) {
      o.visitChildren(gez);
    } else {
      o.visitChildrenForSemantics(gez);
    }
  }

  gez(WidgetsBinding.instance.rootElement!.renderObject!);
  return l.isEmpty ? null : l.toSet().take(4).join('; ');
}
