// Test motoru varsayılan olarak "Ahem" (her harf kare kutu, çok geniş) kullanır: ölçüm testleri de gerçek yazı tipleriyle yapılabilsin diye yüklenir.
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/services.dart';

/// Test motoru varsayılan olarak "Ahem" (kutu) yazı tipini kullanır; gerçek AkeSans/AkeSerif/AkeRakam ve Material simgeleri yüklenir.
Future<void> fontlariYukle() async {
  for (final aile in ['AkeSans', 'AkeSerif', 'AkeRakam']) {
    final y = FontLoader(aile);
    for (final f in Directory('assets/fontlar').listSync().whereType<File>().where((f) => f.path.contains('/$aile-'))) {
      y.addFont(Future.value(ByteData.sublistView(f.readAsBytesSync())));
    }
    await y.load();
  }
  final kok = Platform.environment['FLUTTER_ROOT'];
  final ikon = kok == null ? null : File('$kok/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
  if (ikon != null && ikon.existsSync()) {
    final y = FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(ikon.readAsBytesSync())));
    await y.load();
  } else {
    stdout.writeln('UYARI: MaterialIcons bulunamadı; simgeler kutu görünür');
  }
}

