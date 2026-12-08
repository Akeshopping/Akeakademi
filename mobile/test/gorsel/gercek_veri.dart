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

/// Üretim D1'inde (akeakademi-db) durum='onayli' olarak yayımlı, işaretleme (üst simge, kök, alt simge, eksi) içeren GERÇEK matematik/fen soruları.
/// 8 Aralık 2026'da yalnız SELECT ile okundu; metinler kaynaktan birebir. Yalnız emülatör/widget kanıt testleri içindir (uygulamaya girmez).
/// Not: üretimde yalnız 5 'amat' sorusu var; uzun matematik sorusu yoktur.
const gercekIsaretliSorular = <Map<String, dynamic>>[
  {
    'id': 'ok-dc868dedca',
    's': 'amat',
    't': 'Eşitsizlikler',
    'd': 2,
    'q': 'x > 0 olmak üzere x + 16/x ifadesinin alabileceği en küçük değer kaçtır?',
    'o': ['8', '4', '6', '10', '16'],
    'a': 0,
    'yanlis': '10',
    'x': "x + 16/x − 8 = (x^2 − 8x + 16)/x = (x − 4)^2 / x olur ve x > 0 olduğundan bu ifade her x > 0 için en az 0'dır; dolayısıyla x + 16/x ≥ 8 bulunur. Eşitlik x = 4 için oluşur. Kontrol: x = 4 için 4 + 4 = 8, x = 2 için 2 + 8 = 10 ve x = 8 için 8 + 2 = 10 olduğundan en küçük değer 8'dir.",
  },
  {
    'id': 'ok-8e857f094a',
    's': 'akimya',
    't': 'Çözünürlük dengesi',
    'd': 2,
    'q': "25 °C'de PbCl2'nin Kçç değeri 1,6×10^-5'tir. 0,01 M Pb(NO3)2 çözeltisine hacim değişimi ihmal edilerek NaCl eklendiğinde PbCl2'nin çökmeye başladığı andaki Cl- derişimi kaç mol/L'dir?",
    'o': ['0,02', '0,08', '0,4', '0,004', '0,04'],
    'a': 4,
    'yanlis': '0,08',
    'x': "Çökmenin başladığı anda iyon çarpımı Kçç'ye eşittir: [Pb2+]·[Cl-]^2 = 1,6×10^-5. Buradan [Cl-]^2 = 1,6×10^-5 / 0,01 = 1,6×10^-3 ve [Cl-] = √(1,6×10^-3) = 0,04 M bulunur. Kontrol: (0,04)^2 = 0,0016 ve 0,01 · 0,0016 = 1,6×10^-5 olduğundan sonuç doğrudur.",
  },
  {
    'id': 'ok-1f6b4c1165',
    's': 'afizik',
    't': 'Düşey atışlar',
    'd': 2,
    'q': 'Yerden düşey yukarı doğru 40 m/s hızla atılan bir cisim, atıldıktan kaç saniye sonra yere geri düşer? (g = 10 m/s², hava sürtünmesi önemsizdir)',
    'o': ['8', '4', '6', '10', '12'],
    'a': 0,
    'yanlis': '10',
    'x': "Cisim yukarı çıkarken süre t_çıkış = v0/g = 40/10 = 4 s, aşağı inerken de aynı süre harcanır. Toplam uçuş süresi 2*v0/g = 2*40/10 = 8 s'dir. Kontrol: Maksimum yükseklik 40^2/(2*10) = 80 m olur ve 80 m'den serbest düşüşte yere çarpma süresi t = √(2*80/10) = 4 s'dir.",
  },
];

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
