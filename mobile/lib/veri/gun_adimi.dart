import 'dart:math' as math;

/// Günün adımları. Ücretsiz günün 20 sorusu: iki konudan 5'er, karışık testten 10. Konuda 5'ten az soru varsa eksiği karışık test tamamlar; toplam hep 20'dir.
/// Paketli hesapta konu adımı 10, karışık test 20 sorudur. Hakkı yine sunucu sayar. Site: index.html `gunAdimi` (ortak örnekler: tests/ortak/gun-adimi.json).
({int konu, int karma}) gunAdimi(bool ucretsiz, List<int> stoklar) =>
    ucretsiz ? (konu: 5, karma: 20 - stoklar.take(2).fold(0, (a, n) => a + math.min(5, n))) : (konu: 10, karma: 20);
