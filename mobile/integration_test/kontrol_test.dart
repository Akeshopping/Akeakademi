// KONTROL (Deneme/uygulama akışı YOK): düz bir MaterialApp ile ~2 dk canlı çizim + 12 ekran görüntüsü.
// Amaç: tablet emülatörü "uygulama akışı" yüzünden mi, yoksa "emülatör + flutter drive + ekran görüntüsü" yüzünden mi düşüyor?
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  testWidgets('kontrol: düz arayüz, canlı çizim ve ekran görüntüleri', (t) async {
    await binding.convertFlutterSurfaceToImage();
    final boyut = t.view.physicalSize / t.view.devicePixelRatio;
    // ignore: avoid_print
    print('KONTROL_MANTIKSAL_GENISLIK=${boyut.width.toStringAsFixed(1)} yukseklik=${boyut.height.toStringAsFixed(1)} dpr=${t.view.devicePixelRatio}');
    await t.pumpWidget(MaterialApp(
      home: Scaffold(
        body: ListView.builder(
          itemCount: 300,
          itemBuilder: (c, i) => Card(child: ListTile(title: Text('Kart $i'), subtitle: const Text('düz kontrol içeriği'))),
        ),
      ),
    ));
    await t.pumpAndSettle();
    for (var i = 0; i < 12; i++) {
      await t.runAsync(() => Future<void>.delayed(const Duration(seconds: 10)));
      await t.drag(find.byType(ListView), const Offset(0, -400));
      await t.pumpAndSettle();
      await binding.takeScreenshot('kontrol-$i');
      // ignore: avoid_print
      print('KONTROL_ADIM $i tamam');
    }
  });
}
