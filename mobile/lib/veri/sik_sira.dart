/// Ekrandaki şık sırası. Kural lib/sik-sira.js ve index.html ile AYNIDIR (tests/sik-karistirma.test.mjs ve test/sik_sira_test.dart aynı örnek tabloyu sınar).
/// Sıra rastgele değil, oturum ve soru kimliğinden hesaplanır: yarım kalan test aynı sırada açılır. Hangi sorunun karışabileceğine sunucu karar verir (`ks: 1`);
/// işaret yoksa sıra özgündür. Sunucuya her zaman ÖZGÜN şık numarası gider.
const List<int> kOzgunSira = [0, 1, 2, 3, 4];

int _imul32(int a, int b) => ((a & 0xFFFF) * b + ((((a >> 16) & 0xFFFF) * b & 0xFFFF) << 16)) & 0xFFFFFFFF;

List<int> sikSirasi(bool karisir, String tohum) {
  if (!karisir) return kOzgunSira;
  final s = [0, 1, 2, 3, 4];
  var h = 2166136261;
  for (final c in tohum.codeUnits) {
    h = _imul32(h ^ c, 16777619);
  }
  for (var i = 4; i > 0; i--) {
    h = (h ^ (h << 13)) & 0xFFFFFFFF;
    h = h ^ (h >> 17);
    h = (h ^ (h << 5)) & 0xFFFFFFFF;
    final j = h % (i + 1);
    final t = s[i];
    s[i] = s[j];
    s[j] = t;
  }
  return List.unmodifiable(s);
}
