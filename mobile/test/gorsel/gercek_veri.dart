// GÖRSEL DOĞRULAMA VERİSİ — yalnız test/görüntü üretimi için. Uygulama paketine, web dosyalarına veya assets'e GİRMEZ
// (mobile/test altındadır; pubspec assets'te yok; tests/gorsel-veri-yayinlanmaz.test.mjs bunu doğrular).
// İki soru Production D1'de (akeakademi-db) durum='onayli' olarak yayımlı satırlardır; 8 Aralık 2026'da yalnız SELECT ile okundu.
import 'package:ake_akademi/veri/hesap_verisi.dart';

const gercekKisa = <String, dynamic>{
  'id': 'ok-9361e8bbc7',
  's': 'amat',
  't': 'Eşitsizlikler',
  'd': 2,
  'q': '3x − 5 ≤ x + 1 ve 4 − 2x < 2 eşitsizlik sistemini sağlayan kaç farklı tam sayı x değeri vardır?',
  'o': ['1', '2', '3', '4', '5'],
};
const gercekKisaDogru = 1; // B

const gercekUzun = <String, dynamic>{
  'id': 'ake-tyt-trk-159',
  's': 'turkce',
  't': 'Paragrafta anlam',
  'd': 1,
  'q': '**Bu parçada “grup düşüncesi” ile ilgili asıl vurgulanmak istenen aşağıdakilerden hangisidir?**',
  'p': 'Sosyal psikoloji araştırmaları, insanların grup içinde karar alırken bireysel olarak hareket ettiklerinden daha farklı davranabildiklerini göstermektedir. “Grup düşüncesi” olarak adlandırılan bu olguda bireyler, ortak uyumu bozmamak veya dışlanmamak adına kendi eleştirel fikirlerini bastırabilirler. Özellikle güçlü bir liderin bulunduğu ya da herkesin aynı görüşte birleştiği ortamlarda, farklı bir ses çıkarmak kişiye büyük bir psikolojik yük gibi görünür. Oysa tarih boyunca pek çok büyük yanılgı, hiç kimsenin itiraz etmeye cesaret edemediği sahte bir uzlaşı ortamında doğmuştur. Sağlıklı bir karar alma süreci, herkesin aynı şeyi söylediği sessiz bir uyumdan değil, yapıcı itirazların özgürce dile getirilebildiği tartışma kültüründen beslenir.',
  'o': [
    'Bireylerin grup içinde daha hızlı ve pratik kararlar almasını sağladığı',
    'Ortak uyumu koruma kaygısının eleştirel düşünmeyi bastırarak hatalı kararlara yol açabildiği',
    'Liderlerin çalışanlar üzerindeki otoritesini güçlendiren olumlu bir süreç olduğu',
    'Farklı görüşlere sahip bireylerin aynı grupta bir araya gelmesinin imkânsız olduğu',
    'Kalabalık gruplarda alınan kararların bireysel kararlardan her zaman daha güvenilir olduğu',
  ],
};
const gercekUzunDogru = 1; // B

/// Gelişim ekranı için gerçekçi DOLU hesap alanları (sentetik hesap; gerçek kullanıcı verisi değil).
Map<String, dynamic> doluHesapAlanlari(DateTime simdi) {
  final gunluk = <String, dynamic>{};
  const q = [34, 0, 52, 41, 28, 60, 47];
  const c = [22, 0, 36, 24, 15, 44, 31];
  for (var i = 0; i < 7; i++) {
    final g = simdi.subtract(Duration(days: 6 - i));
    gunluk[HesapVerisi.gunAnahtari(g)] = {'q': q[i], 'c': c[i], 'fm': i == 1 ? 0 : 25 + i * 9};
  }
  return {
    'profile': {'_u': 1, 'profile': {'name': 'Deneme Öğrenci', 'alan': 'sayisal', 'gunluk': 40, 'examDate': '2027-06-19'}},
    'stats': {
      'daily': gunluk,
      'topic': {
        'mat|Sayılar': [48, 36, 0],
        'mat|Eşitsizlikler': [22, 9, 0],
        'mat|Problemler': [30, 12, 0],
        'turkce|Paragraf': [61, 49, 0],
        'fizik|Hareket': [19, 8, 0],
        'kimya|Mol kavramı': [14, 10, 0],
        'biyoloji|Hücre': [25, 21, 0],
      },
    },
    'plan': {
      '_u': 1,
      'plan': {
        'tasks': [
          {'id': 'd1', 'day': simdi.weekday - 1, 'text': 'Eşitsizlikler: 20 soru', 's': 'mat', 'min': 40, 'done': false},
          {'id': 'd2', 'day': (simdi.weekday) % 7, 'text': 'Paragraf 25 soru', 's': 'turkce', 'min': 30, 'done': false},
        ],
      },
    },
    'exams': {
      '_u': 1,
      'exams': [
        for (var i = 0; i < 4; i++) {'id': 'e$i', 'kind': 'exam', 'title': 'TYT Deneme ${i + 1}', 'date': simdi.subtract(Duration(days: 21 - i * 7)).millisecondsSinceEpoch, 'd': 62 + i * 4, 'y': 30 - i * 3, 'b': 28 - i, 'net': 52.5 + i * 5.25},
      ],
    },
  };
}
