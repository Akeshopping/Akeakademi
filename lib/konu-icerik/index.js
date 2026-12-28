// ÜRETİLDİ: node fabrika/konu/modul-uret.mjs --yaz  (elle düzenleme; kaynak fabrika/konu/taslak/*.json). SUNUCU-İÇİ: bu dosya Pages'te herkese açık değildir.
// Tam metin, yoklama doğru cevapları ve kontrol blokları yalnız sunucuda kalır; API yalnız izin verilen kısmı döndürür.
export const KONULAR = [
 {
  "id": "tyt-mat-uslu-sayilar",
  "sinav": "TYT",
  "ders": "mat",
  "konu": "Üslü sayılar",
  "altKonu": "Temel kurallar, sıfır ve negatif üs",
  "sira": 1,
  "kazanimKimligi": null,
  "kazanimDurumu": "kaynak_bekliyor",
  "guncelle2027": true,
  "surum": 1,
  "durum": "taslak",
  "kisa": {
   "sureSn": 60,
   "metin": "Üslü sayı, aynı sayının tekrarlı çarpımının kısa yazımıdır: aⁿ = a·a·…·a (n tane). Aynı tabanlı çarpmada üsler toplanır, bölmede çıkarılır, üssün üssünde çarpılır. a sıfırdan farklıyken a⁰ = 1 ve a⁻ⁿ = 1/aⁿ olur. Negatif sayının çift kuvveti pozitif, tek kuvveti negatiftir. Tabanlar çarpılmaz: 2³·2⁴ = 2⁷ olur, 4⁷ olmaz.",
   "maddeler": [
    "aᵐ·aⁿ = aᵐ⁺ⁿ",
    "aᵐ ÷ aⁿ = aᵐ⁻ⁿ",
    "(aᵐ)ⁿ = aᵐⁿ",
    "a⁰ = 1 (a ≠ 0)",
    "a⁻ⁿ = 1/aⁿ"
   ]
  },
  "tam": {
   "bolumler": [
    {
     "id": "b1",
     "baslik": "Tanım ve temel kurallar",
     "govde": "aⁿ yazımında a tabana, n üsse denir. 2⁵ = 2·2·2·2·2 = 32. Aynı tabanlı iki üslü sayıyı çarparken tabanı aynen yazar, üsleri toplarsın: 2³·2⁴ = 2⁷. Bölmede üsleri çıkarırsın: 3⁶ ÷ 3⁴ = 3². Üssün üssünde üsleri çarparsın: (3²)³ = 3⁶."
    },
    {
     "id": "b2",
     "baslik": "Sıfır ve negatif üs",
     "govde": "Sıfırdan farklı her sayının sıfırıncı kuvveti 1'dir: 7⁰ = 1. Negatif üs, sayının tersini alır: 2⁻³ = 1/2³ = 1/8. Üs eksi ise sonuç küçülmez, kesre dönüşür."
    },
    {
     "id": "b3",
     "baslik": "Taban eşitleme",
     "govde": "Farklı tabanlı ifadeleri aynı tabana getirmek çözümü kolaylaştırır: 4² = (2²)² = 2⁴, 9 = 3². Önce tabanları asal çarpanlarla yaz, sonra üs kurallarını uygula."
    },
    {
     "id": "b4",
     "baslik": "İşaret ve parantez",
     "govde": "Negatif sayının çift kuvveti pozitiftir: (−3)² = 9. Tek kuvveti negatiftir: (−2)³ = −8. Parantez önemlidir: (−3)² = 9 iken −3² = −9 olur, çünkü üs yalnız 3'e bağlıdır."
    },
    {
     "id": "b5",
     "baslik": "Ortak çarpan parantezi",
     "govde": "Toplam ya da fark biçimindeki üslü terimlerde en küçük üssü ortak çarpan yap: 2ˣ⁺¹ − 2ˣ = 2ˣ·(2 − 1) = 2ˣ. Bu, 'x kaçtır' sorularının en sık kullanılan adımıdır."
    }
   ],
   "ornekler": [
    {
     "id": "o1",
     "soru": "2ˣ⁺¹ − 2ˣ = 16 ise x kaçtır?",
     "adimlar": [
      {
       "metin": "2ˣ⁺¹ = 2·2ˣ olduğundan eşitlik 2·2ˣ − 2ˣ = 16 olur."
      },
      {
       "metin": "2ˣ ortak çarpan: 2ˣ·(2 − 1) = 2ˣ = 16."
      },
      {
       "metin": "16 = 2⁴ olduğundan x = 4.",
       "hesapRef": "h1"
      }
     ],
     "sonuc": "x = 4"
    },
    {
     "id": "o2",
     "soru": "(3²)³ ÷ 3⁴ işleminin sonucu kaçtır?",
     "adimlar": [
      {
       "metin": "(3²)³ = 3⁶."
      },
      {
       "metin": "3⁶ ÷ 3⁴ = 3² = 9.",
       "hesapRef": "h2"
      }
     ],
     "sonuc": "9"
    }
   ],
   "yayginHatalar": [
    {
     "hata": "2³·2⁴ işleminde tabanları çarpıp 4⁷ yazmak.",
     "duzeltme": "Tabanlar aynıysa taban korunur, üsler toplanır: 2⁷ = 128."
    },
    {
     "hata": "(−2)⁴ ile −2⁴ aynı sanılır.",
     "duzeltme": "(−2)⁴ = 16, −2⁴ = −16. Parantez üssün kime bağlı olduğunu belirler."
    },
    {
     "hata": "aᵐ + aⁿ toplamını aᵐ⁺ⁿ yazmak.",
     "duzeltme": "Toplamada üsler toplanmaz; ortak çarpan paranteziyle çalış."
    }
   ]
  },
  "yoklama": [
   {
    "id": "y1",
    "soru": "5² · 5³ işleminin sonucu aşağıdakilerden hangisidir?",
    "secenekler": [
     "5⁵",
     "5⁶",
     "25⁵",
     "10⁵",
     "25⁶"
    ],
    "dogru": 0,
    "aciklama": "Aynı tabanlı çarpmada üsler toplanır: 5²·5³ = 5⁵.",
    "hesapRef": "h3",
    "bolumRef": "b1"
   },
   {
    "id": "y2",
    "soru": "(−3)² − 3² işleminin sonucu kaçtır?",
    "secenekler": [
     "0",
     "−18",
     "18",
     "−9",
     "9"
    ],
    "dogru": 0,
    "aciklama": "(−3)² = 9 ve 3² = 9 olduğundan 9 − 9 = 0.",
    "hesapRef": "h4",
    "bolumRef": "b4"
   },
   {
    "id": "y3",
    "soru": "2⁻³ aşağıdakilerden hangisine eşittir?",
    "secenekler": [
     "−8",
     "−6",
     "1/8",
     "1/6",
     "8"
    ],
    "dogru": 2,
    "aciklama": "Negatif üs tersi alır: 2⁻³ = 1/2³ = 1/8.",
    "hesapRef": "h5",
    "bolumRef": "b2"
   }
  ],
  "ilgiliSoru": {
   "ders": "mat",
   "konular": [
    "Üslü sayılar"
   ],
   "adet": 6,
   "kimlikDurumu": "ai-onerisi",
   "kimlikler": [
    "f1-mat-001",
    "f1-mat-002",
    "f1-mat-003",
    "f1-mat-004",
    "mat-13",
    "AKE-YKS-PILOT-01-TYT-MAT-023"
   ],
   "kapsamDisi": "adet = yapay zekâ önerisi kimlik sayısı (6); hiçbiri eğitmen onaylı değil. Öğrenciye gösterilen sayı bundan değil, sunucudaki /ilgili ucunun bankada bulunan uygun kimliklerden hesapladığı uygunSayi'dir. Elle incelendi: mat-28 (birler basamağı/devir) ve AKE-YKS-PILOT-01-TYT-MAT-021 (kare/küp sayma) bu anlatımda işlenmeyen becerileri ölçer; Üslü ve köklü sayılar etiketli sorular (AIS1-062, AIS1-176) daha geniştir. Eğitmen onayı yok."
  },
  "tekrarAdimi": {
   "baslik": "Üslü sayılar · 5 soruluk tekrar",
   "sureDk": 15,
   "aralikGun": [
    1,
    3,
    7
   ]
  },
  "kontrol": {
   "hesaplar": [
    {
     "id": "h1",
     "ifade": "2**4",
     "beklenen": 16
    },
    {
     "id": "h2",
     "ifade": "(3**2)**3/3**4",
     "beklenen": 9
    },
    {
     "id": "h3",
     "ifade": "5**2*5**3",
     "beklenen": 3125
    },
    {
     "id": "h4",
     "ifade": "(-3)**2-3**2",
     "beklenen": 0
    },
    {
     "id": "h5",
     "ifade": "2**(-3)",
     "beklenen": 0.125
    }
   ],
   "tarihler": [],
   "birimler": [],
   "dilOrnekleri": []
  },
  "kaynaklar": [
   {
    "tur": "resmi-cerceve",
    "ad": "MEB TTKB · 2026 YKS konu ve kazanımlar (çerçeve; metin kopyalanmadı)",
    "url": "https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_11/26164023_2026_yks.pdf",
    "okundu": true,
    "not": "MEB 2026 PDF'i okundu: Matematik 9.3.4.1 (PDF s.128; ilgili 12.1.1.1 s.144). Eşleme 'inceleme bekliyor'dur, bölüm bölüm kapsam incelenecek; doğrulanmış DEĞİL (kazanimDurumu kaynak_bekliyor). PDF'te 2027'ye dair ifade yok. okundu=true yalnızca belgenin incelendiğini söyler; eğitmen onayı değildir (eğitmen onayı 0)."
   },
   {
    "tur": "ozgun",
    "ad": "AI Studio taslağı · özgün anlatım, kitaptan/ÖSYM'den kopya yok",
    "kopyalandi": false
   }
  ],
  "inceleme": {
   "uretici": "AI Studio (Gemini) taslağı + Claude düzeni; otomatik kontrol: fabrika/konu/dogrula.mjs",
   "egitmen": {
    "onay": false,
    "kim": null,
    "tarih": null,
    "not": ""
   }
  }
 },
 {
  "id": "tyt-tarih-milli-mucadele-hazirlik",
  "sinav": "TYT",
  "ders": "tarih",
  "konu": "Kurtuluş Savaşı",
  "altKonu": "Hazırlık dönemi: Samsun, Amasya, Erzurum, Sivas",
  "sira": 1,
  "kazanimKimligi": null,
  "kazanimDurumu": "kaynak_bekliyor",
  "guncelle2027": true,
  "surum": 1,
  "durum": "taslak",
  "kisa": {
   "sureSn": 60,
   "metin": "Mondros Ateşkes Antlaşması'ndan (30 Ekim 1918) sonra işgaller başladı. Mustafa Kemal 19 Mayıs 1919'da Samsun'a çıktı. Amasya Genelgesi (22 Haziran 1919) milletin istiklalinin tehlikede olduğunu ilan edip Sivas'ta ulusal bir kongre çağrısı yaptı. Erzurum (23 Temmuz – 7 Ağustos 1919) ve Sivas (4 – 11 Eylül 1919) kongreleriyle mücadele örgütlendi. Önce olay sırasını, sonra her olayın amacını öğren.",
   "maddeler": [
    "30 Ekim 1918 · Mondros",
    "19 Mayıs 1919 · Samsun'a çıkış",
    "22 Haziran 1919 · Amasya Genelgesi",
    "23 Temmuz 1919 · Erzurum Kongresi",
    "4 Eylül 1919 · Sivas Kongresi"
   ]
  },
  "tam": {
   "bolumler": [
    {
     "id": "b1",
     "baslik": "Mondros'tan işgallere",
     "govde": "Osmanlı Devleti Birinci Dünya Savaşı'ndan yenik çıktı ve 30 Ekim 1918'de Mondros Ateşkes Antlaşması'nı imzaladı. Antlaşmanın yoruma açık maddeleri, itilaf devletlerinin Anadolu'da işgallere girişmesine zemin hazırladı. Bu tabloya karşı Anadolu'da yerel direniş örgütleri (cemiyetler) kuruldu."
    },
    {
     "id": "b2",
     "baslik": "Samsun'a çıkış",
     "govde": "Mustafa Kemal, 19 Mayıs 1919'da Samsun'a çıktı. Görevi Anadolu'daki düzensizlikleri ve silah bırakma işlerini denetlemekti; ancak bu fırsatı ulusal mücadeleyi örgütlemek için kullandı. 19 Mayıs bu nedenle Millî Mücadele'nin başlangıcı olarak kabul edilir."
    },
    {
     "id": "b3",
     "baslik": "Amasya Genelgesi",
     "govde": "22 Haziran 1919'da yayımlanan genelge, vatanın bütünlüğünün ve milletin istiklalinin tehlikede olduğunu açıkladı. Milletin kararlılığını ve haklarını yine milletin azmi kurtaracaktır fikrini öne çıkardı; Sivas'ta ulusal bir kongre toplanmasını duyurdu ve doğu illerinden temsilcilerin Erzurum'da toplanmasını istedi."
    },
    {
     "id": "b4",
     "baslik": "Erzurum Kongresi",
     "govde": "23 Temmuz – 7 Ağustos 1919 arasında toplandı. Doğu illerinin sorunlarını ele aldığı için bölgesel nitelikli bir kongredir. Kongrede Heyet-i Temsiliye seçildi ve alınan kararlar Sivas'taki ulusal kongrenin temelini oluşturdu."
    },
    {
     "id": "b5",
     "baslik": "Sivas Kongresi",
     "govde": "4 – 11 Eylül 1919 arasında toplandı. Ülkenin tamamını ilgilendiren kararlar aldığı için ulusal nitelikli bir kongredir. Doğu ve batı illerinin temsilcileri bir araya geldi, Heyet-i Temsiliye genişletildi ve mücadelenin tek merkezden yönetilmesi sağlandı."
    }
   ],
   "ornekler": [
    {
     "id": "o1",
     "soru": "Amasya Genelgesi, Erzurum ve Sivas kongreleri hangi sırayla gerçekleşmiştir?",
     "adimlar": [
      {
       "metin": "Genelge 22 Haziran 1919'da yayımlandı.",
       "tarihRef": "t3"
      },
      {
       "metin": "Erzurum Kongresi 23 Temmuz 1919'da açıldı.",
       "tarihRef": "t4"
      },
      {
       "metin": "Sivas Kongresi 4 Eylül 1919'da açıldı.",
       "tarihRef": "t5"
      }
     ],
     "sonuc": "Amasya Genelgesi → Erzurum → Sivas"
    }
   ],
   "yayginHatalar": [
    {
     "hata": "Erzurum ve Sivas kongrelerinin niteliğini karıştırmak.",
     "duzeltme": "Erzurum bölgesel, Sivas ulusal nitelikli kongredir; sıralarını da karıştırma: önce Erzurum."
    },
    {
     "hata": "19 Mayıs 1919'u Cumhuriyet'in ilanıyla karıştırmak.",
     "duzeltme": "19 Mayıs Millî Mücadele'nin başlangıcıdır; Cumhuriyet 29 Ekim 1923'te ilan edilmiştir."
    }
   ]
  },
  "yoklama": [
   {
    "id": "y1",
    "soru": "Amasya Genelgesi hangi yılda yayımlanmıştır?",
    "secenekler": [
     "1918",
     "1919",
     "1920",
     "1921",
     "1922"
    ],
    "dogru": 1,
    "aciklama": "Amasya Genelgesi 22 Haziran 1919'da yayımlanmıştır.",
    "bolumRef": "b3"
   },
   {
    "id": "y2",
    "soru": "Mustafa Kemal 19 Mayıs 1919'da hangi şehre çıkmıştır?",
    "secenekler": [
     "Samsun",
     "Amasya",
     "Erzurum",
     "Sivas",
     "İzmir"
    ],
    "dogru": 0,
    "aciklama": "Mustafa Kemal 19 Mayıs 1919'da Samsun'a çıkmıştır.",
    "bolumRef": "b2"
   },
   {
    "id": "y3",
    "soru": "Aşağıdakilerden hangisi Erzurum Kongresi'nde gerçekleşmiştir?",
    "secenekler": [
     "Heyet-i Temsiliye'nin seçilmesi",
     "TBMM'nin açılması",
     "Lozan Antlaşması'nın imzalanması",
     "Saltanatın kaldırılması",
     "Cumhuriyet'in ilanı"
    ],
    "dogru": 0,
    "aciklama": "Heyet-i Temsiliye Erzurum Kongresi'nde seçilmiştir; diğer olaylar sonraki yıllara aittir.",
    "bolumRef": "b4"
   }
  ],
  "ilgiliSoru": {
   "ders": "tarih",
   "konular": [
    "Kurtuluş Savaşı"
   ],
   "adet": 7,
   "kimlikDurumu": "ai-onerisi",
   "kimlikler": [
    "tarih-4",
    "tarih-5",
    "tarih-17",
    "tarih-18",
    "tarih-34",
    "tarih-11-71",
    "tarih-11-72"
   ],
   "kapsamDisi": "Kurtuluş Savaşı etiketli 16 sorudan yalnız bu 7 kimlik Mondros–Sivas anlatımıyla ilgili görüldü; adet = yapay zekâ önerisi kimlik sayısı (7); hiçbiri eğitmen onaylı değil. Öğrenciye gösterilen sayı bundan değil, sunucudaki /ilgili ucunun bankada bulunan uygun kimliklerden hesapladığı uygunSayi'dir. tarih-13-80 kısmen ilgili (Sakarya seçeneği başka dönem). MEB PDF (2026) s.104: Misak-ı Millî Kararları 2.1 kazanımının İÇİNDEDİR (2.1-f); bu taslağın bölümleri onu işlemediği için Misak-ı Millî soruları bu listede yok ve eğitmen incelemesine bırakıldı (inceleme.incelemeListesi). Sakarya/Büyük Taarruz (2.5-f), Mudanya (2.5, 2.6-a) ve Lozan (2.6) soruları PDF'te başka kazanımlardadır (s.104). Eğitmen onayı yok."
  },
  "tekrarAdimi": {
   "baslik": "Millî Mücadele hazırlık dönemi · 5 soruluk tekrar",
   "sureDk": 15,
   "aralikGun": [
    1,
    3,
    7
   ]
  },
  "kontrol": {
   "hesaplar": [],
   "birimler": [],
   "dilOrnekleri": [],
   "tarihler": [
    {
     "id": "t1",
     "iddia": "Mondros Ateşkes Antlaşması",
     "yil": 1918,
     "ay": 10,
     "gun": 30,
     "dogrulandi": false
    },
    {
     "id": "t2",
     "iddia": "Mustafa Kemal'in Samsun'a çıkışı",
     "yil": 1919,
     "ay": 5,
     "gun": 19,
     "dogrulandi": false
    },
    {
     "id": "t3",
     "iddia": "Amasya Genelgesi",
     "yil": 1919,
     "ay": 6,
     "gun": 22,
     "dogrulandi": false
    },
    {
     "id": "t4",
     "iddia": "Erzurum Kongresi başlangıcı",
     "yil": 1919,
     "ay": 7,
     "gun": 23,
     "dogrulandi": false
    },
    {
     "id": "t5",
     "iddia": "Sivas Kongresi başlangıcı",
     "yil": 1919,
     "ay": 9,
     "gun": 4,
     "dogrulandi": false
    },
    {
     "id": "t6",
     "iddia": "Cumhuriyet'in ilanı (hata kutusunda anılır)",
     "yil": 1923,
     "ay": 10,
     "gun": 29,
     "dogrulandi": false
    }
   ]
  },
  "kaynaklar": [
   {
    "tur": "resmi-cerceve",
    "ad": "MEB TTKB · 2026 YKS konu ve kazanımlar (çerçeve; metin kopyalanmadı)",
    "url": "https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_11/26164023_2026_yks.pdf",
    "okundu": true,
    "not": "MEB 2026 PDF'i okundu: ilgili sayfalar PDF s.103 (Mondros 1.4) ve s.104 (Millî Mücadele 2.1), basılı sayfa numaraları aynı; AYRI referanslar, ayrıntı meb-eslesme.json. Eşleme 'inceleme bekliyor'dur, doğrulanmış DEĞİLDİR (kazanimDurumu kaynak_bekliyor). PDF tarih vermez; kontrol.tarihler PDF ile doğrulanmadı (dogrulandi=false). PDF'te 2027'ye dair ifade yok. okundu=true yalnızca belgenin incelendiğini söyler; eğitmen onayı değildir (eğitmen onayı 0)."
   },
   {
    "tur": "ozgun",
    "ad": "AI Studio taslağı · özgün anlatım, kitaptan/ÖSYM'den kopya yok",
    "kopyalandi": false
   }
  ],
  "inceleme": {
   "uretici": "AI Studio (Gemini) taslağı + Claude düzeni; otomatik kontrol: fabrika/konu/dogrula.mjs",
   "egitmen": {
    "onay": false,
    "kim": null,
    "tarih": null,
    "not": ""
   },
   "incelemeListesi": {
    "kaynak": "MEB 2026 YKS kazanım PDF'i, PDF s.103–104 (basılı s.103–104). Yalnız başlık/öğe adları kendi sözümüzle; belge metni kopyalanmadı.",
    "durum": "inceleme_bekliyor",
    "dogrulamaUyarisi": "PDF bu taslaktaki hiçbir tarihi vermez ve Bristol/Harbord raporlarının içeriğini anlatmaz (yalnız işgallerin haksızlığına değinmeyi ister). Bu ayrıntılar PDF ile doğrulanmış sayılmaz; kontrol.tarihler hepsi dogrulandi=false.",
    "taslaktaEksikOgeler": [
     {
      "belgeKazanimNo": "2.1",
      "pdfSayfasi": 104,
      "oge": "Kuvay-ı Millîye hareketinin oluşumu ve İzmir'in işgaline tepkiler (2.1-a)"
     },
     {
      "belgeKazanimNo": "2.1",
      "pdfSayfasi": 104,
      "oge": "Millî cemiyetler ve millî varlığa düşman cemiyetler, Pontus Meselesi kısaca (2.1-c); taslakta yalnız bir cümle"
     },
     {
      "belgeKazanimNo": "2.1",
      "pdfSayfasi": 104,
      "oge": "Havza Genelgesi (2.1-ç)"
     },
     {
      "belgeKazanimNo": "2.1",
      "pdfSayfasi": 104,
      "oge": "Yerel kongreler (2.1-ç)"
     },
     {
      "belgeKazanimNo": "2.1",
      "pdfSayfasi": 104,
      "oge": "Erzurum ve Sivas'ın millî hâkimiyet ve millî birlik açısından önemi (2.1-ç); taslak yalnız niteleme ve olay anlatıyor"
     },
     {
      "belgeKazanimNo": "2.1",
      "pdfSayfasi": 104,
      "oge": "Amiral Bristol ve General Harbord raporları (2.1-d)"
     },
     {
      "belgeKazanimNo": "2.1",
      "pdfSayfasi": 104,
      "oge": "Amasya Görüşmeleri (2.1-e)"
     },
     {
      "belgeKazanimNo": "2.1",
      "pdfSayfasi": 104,
      "oge": "Misak-ı Millî Kararları ve önemi (2.1-f)"
     },
     {
      "belgeKazanimNo": "2.1",
      "pdfSayfasi": 104,
      "oge": "Süreç sınırı: BMM'nin açılışına kadar (2.2 ayrı kazanım, s.104)"
     },
     {
      "belgeKazanimNo": "1.4",
      "pdfSayfasi": 103,
      "oge": "Mondros'un uygulanması; İstanbul Hükûmeti, Mustafa Kemal ve halkın tutumu (1.4-a, b)"
     },
     {
      "belgeKazanimNo": "1.4",
      "pdfSayfasi": 103,
      "oge": "İtilaf işgalleri ile Wilson İlkeleri arasındaki çelişki (1.4-c)"
     },
     {
      "belgeKazanimNo": "1.4",
      "pdfSayfasi": 103,
      "oge": "Paris Barış Konferansı (1.4-ç)"
     }
    ],
    "dersAdi": "PDF bu içeriği 'T.C. İnkılap Tarihi ve Atatürkçülük' programında verir; uygulamadaki ders 'tarih' YALNIZ PDF başlığına bakılarak değiştirilmedi (karar sahibe/eğitmene aittir)."
   }
  }
 },
 {
  "id": "tyt-turkce-ses-olaylari",
  "sinav": "TYT",
  "ders": "turkce",
  "konu": "Ses Olayları",
  "altKonu": "Ünsüz yumuşaması, benzeşmesi, ünlü düşmesi, daralması",
  "sira": 1,
  "kazanimKimligi": null,
  "kazanimDurumu": "kaynak_bekliyor",
  "guncelle2027": true,
  "surum": 1,
  "durum": "taslak",
  "kisa": {
   "sureSn": 60,
   "metin": "Ses olayları, sözcüklere ek gelince seslerin değişmesidir. Bu taslakta üç olay işlenir: ünsüz yumuşaması (kitap → kitabı), ünsüz benzeşmesi (çiçek + ci → çiçekçi) ve ünlü düşmesi (burun → burnu). Önce sözcüğün kökünü bul, sonra hangi sesin değiştiğine bak.",
   "maddeler": [
    "Yumuşama: p, ç, t, k → b, c, d, ğ",
    "Benzeşme: sert ünsüzden sonra ek sert başlar",
    "Ünlü düşmesi: ikinci hecedeki ünlü düşer"
   ]
  },
  "tam": {
   "bolumler": [
    {
     "id": "b1",
     "baslik": "Ünsüz yumuşaması",
     "govde": "Çok heceli sözcüklerin çoğunda sonundaki p, ç, t, k ünsüzleri, ünlüyle başlayan bir ek gelince yumuşar: kitap → kitabı, ağaç → ağacı, kanat → kanadı, çiçek → çiçeği. Bu her çok heceli sözcük için geçerli değildir: devlet → devleti, sanat → sanatı, millet → milleti yumuşamaz; bu tür sözcükleri ezberlemek gerekir. Tek heceli sözcüklerin çoğunda yumuşama olmaz: at → atı, süt → sütü, ip → ipi."
    },
    {
     "id": "b2",
     "baslik": "Ünsüz benzeşmesi",
     "govde": "Sert ünsüzle (f, s, t, k, ç, ş, h, p) biten sözcüğe c, d, g ile başlayan ek gelirse ek sert ünsüzle başlar: sokak + da → sokakta, çiçek + ci → çiçekçi, kitap + cı → kitapçı."
    },
    {
     "id": "b3",
     "baslik": "Ünlü düşmesi",
     "govde": "Bazı sözcüklerin ikinci hecesindeki dar ünlü, ünlüyle başlayan ek gelince düşer: burun → burnu, ağız → ağzı, omuz → omzu, gönül → gönlü, oğul → oğlu."
    }
   ],
   "ornekler": [
    {
     "id": "o1",
     "soru": "'kanadı' sözcüğünde hangi ses olayı vardır?",
     "adimlar": [
      {
       "metin": "Kökü bul: kanat + ı."
      },
      {
       "metin": "t sesi ünlüyle başlayan ek yüzünden d olmuş: kanat → kanadı."
      },
      {
       "metin": "Bu, ünsüz yumuşamasıdır."
      }
     ],
     "sonuc": "Ünsüz yumuşaması"
    },
    {
     "id": "o2",
     "soru": "'sokakta' sözcüğünde hangi ses olayı vardır?",
     "adimlar": [
      {
       "metin": "Kökü bul: sokak + da."
      },
      {
       "metin": "k sert ünsüzdür; ek d yerine t ile başlamıştır: sokakta."
      },
      {
       "metin": "Bu, ünsüz benzeşmesidir."
      }
     ],
     "sonuc": "Ünsüz benzeşmesi"
    }
   ],
   "yayginHatalar": [
    {
     "hata": "Tek heceli sözcüklerde de yumuşama aramak (at → adı).",
     "duzeltme": "'at' + ı = 'atı' olur; 'adı' başka bir sözcüktür (ad + ı). Tek heceli sözcüklerin çoğu yumuşamaz."
    },
    {
     "hata": "'ağzı' sözcüğünde ünsüz yumuşaması aramak.",
     "duzeltme": "ağız → ağzı sözcüğünde ikinci hecedeki ı düşmüştür; ünsüz değişmemiştir. Bu ünlü düşmesidir."
    },
    {
     "hata": "'çiçekçi' sözcüğünde yumuşama aramak.",
     "duzeltme": "Burada ek ci → çi olmuştur; bu benzeşmedir. Yumuşamada kökün sonundaki ünsüz değişir."
    }
   ]
  },
  "yoklama": [
   {
    "id": "y1",
    "soru": "'kitap → kitabı' değişiminde hangi ses olayı vardır?",
    "secenekler": [
     "Ünsüz yumuşaması",
     "Ünsüz benzeşmesi",
     "Ünlü düşmesi",
     "Ünlü daralması",
     "Ünsüz ikizleşmesi"
    ],
    "dogru": 0,
    "aciklama": "Kökteki p ünsüzü, ünlüyle başlayan ek yüzünden b olmuştur.",
    "bolumRef": "b1"
   },
   {
    "id": "y2",
    "soru": "Aşağıdaki sözcüklerden hangisinde ünlü düşmesi vardır?",
    "secenekler": [
     "burnu",
     "kitabı",
     "sokakta",
     "ağlıyor",
     "affı"
    ],
    "dogru": 0,
    "aciklama": "burun → burnu: ikinci hecedeki ünlü (u) düşmüştür.",
    "bolumRef": "b3"
   },
   {
    "id": "y3",
    "soru": "Aşağıdaki sözcüklerden hangisinde ünsüz benzeşmesi vardır?",
    "secenekler": [
     "çiçekçi",
     "ağacı",
     "omzu",
     "hakkı",
     "diyor"
    ],
    "dogru": 0,
    "aciklama": "çiçek + ci → çiçekçi: sert ünsüzden sonra ek ç ile başlamıştır.",
    "bolumRef": "b2"
   }
  ],
  "ilgiliSoru": {
   "ders": "turkce",
   "konular": [
    "Ses Olayları"
   ],
   "adet": 5,
   "kimlikDurumu": "ai-onerisi",
   "kimlikler": [
    "turkce-8",
    "turkce-8-81",
    "turkce-8-82",
    "turkce-9",
    "turkce-10"
   ],
   "kapsamDisi": "adet = yapay zekâ önerisi kimlik sayısı (5); hiçbiri eğitmen onaylı değil. Öğrenciye gösterilen sayı bundan değil, sunucudaki /ilgili ucunun bankada bulunan uygun kimliklerden hesapladığı uygunSayi'dir. Ünlü daralması ve ünsüz ikizleşmesi bu taslağa alınmadı: bunları ölçen uygun soru bulunmadı. Eğitmen onayı yok."
  },
  "tekrarAdimi": {
   "baslik": "Ses olayları · 5 soruluk tekrar",
   "sureDk": 15,
   "aralikGun": [
    1,
    3,
    7
   ]
  },
  "kontrol": {
   "hesaplar": [],
   "tarihler": [],
   "birimler": [],
   "dilOrnekleri": [
    {
     "id": "d1",
     "kok": "kitap",
     "ek": "ı",
     "sonuc": "kitabı",
     "olay": "unsuz-yumusamasi"
    },
    {
     "id": "d2",
     "kok": "ağaç",
     "ek": "ı",
     "sonuc": "ağacı",
     "olay": "unsuz-yumusamasi"
    },
    {
     "id": "d3",
     "kok": "kanat",
     "ek": "ı",
     "sonuc": "kanadı",
     "olay": "unsuz-yumusamasi"
    },
    {
     "id": "d4",
     "kok": "çiçek",
     "ek": "i",
     "sonuc": "çiçeği",
     "olay": "unsuz-yumusamasi"
    },
    {
     "id": "d5",
     "kok": "at",
     "ek": "ı",
     "sonuc": "atı",
     "olay": "yok"
    },
    {
     "id": "d6",
     "kok": "sokak",
     "ek": "da",
     "sonuc": "sokakta",
     "olay": "unsuz-benzesmesi"
    },
    {
     "id": "d7",
     "kok": "çiçek",
     "ek": "ci",
     "sonuc": "çiçekçi",
     "olay": "unsuz-benzesmesi"
    },
    {
     "id": "d8",
     "kok": "burun",
     "ek": "u",
     "sonuc": "burnu",
     "olay": "unlu-dusmesi"
    },
    {
     "id": "d9",
     "kok": "ağız",
     "ek": "ı",
     "sonuc": "ağzı",
     "olay": "unlu-dusmesi"
    },
    {
     "id": "d12",
     "kok": "devlet",
     "ek": "i",
     "sonuc": "devleti",
     "olay": "yok"
    }
   ]
  },
  "kaynaklar": [
   {
    "tur": "resmi-cerceve",
    "ad": "MEB TTKB · 2026 YKS konu ve kazanımlar (çerçeve; metin kopyalanmadı)",
    "url": "https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_11/26164023_2026_yks.pdf",
    "okundu": true,
    "not": "MEB 2026 PDF'i okundu: Türk Dili bölümünde (s.4–50) bu konuya karşılık gelen kazanım BULUNAMADI. Bu, konunun YKS kapsamı dışı olduğu anlamına GELMEZ; eğitmen/kaynak incelemesi gerekir. kazanimDurumu kaynak_bekliyor. PDF'te 2027'ye dair ifade yok. okundu=true yalnızca belgenin incelendiğini söyler; eğitmen onayı değildir (eğitmen onayı 0)."
   },
   {
    "tur": "ozgun",
    "ad": "AI Studio taslağı · özgün anlatım, kitaptan/ÖSYM'den kopya yok",
    "kopyalandi": false
   }
  ],
  "inceleme": {
   "uretici": "AI Studio (Gemini) taslağı + Claude düzeni; otomatik kontrol: fabrika/konu/dogrula.mjs",
   "egitmen": {
    "onay": false,
    "kim": null,
    "tarih": null,
    "not": ""
   }
  }
 }
];
// Katalog: ders başına aday konu sayısı (envanter; soru bankası adlarından, resmî kazanım listesi DEĞİL).
export const KATALOG = {"turkce":{"ad":"Türkçe","sinav":"TYT","aday":17},"tarih":{"ad":"Tarih","sinav":"TYT","aday":15},"cografya":{"ad":"Coğrafya","sinav":"TYT","aday":18},"felsefe":{"ad":"Felsefe","sinav":"TYT","aday":14},"din":{"ad":"Din Kültürü","sinav":"TYT","aday":12},"mat":{"ad":"Matematik","sinav":"TYT","aday":49},"geo":{"ad":"Geometri","sinav":"TYT","aday":21},"fizik":{"ad":"Fizik","sinav":"TYT","aday":14},"kimya":{"ad":"Kimya","sinav":"TYT","aday":20},"biyoloji":{"ad":"Biyoloji","sinav":"TYT","aday":21},"amat":{"ad":"AYT Matematik","sinav":"AYT","aday":21},"afizik":{"ad":"AYT Fizik","sinav":"AYT","aday":31},"akimya":{"ad":"AYT Kimya","sinav":"AYT","aday":18},"abiyoloji":{"ad":"AYT Biyoloji","sinav":"AYT","aday":20},"edebiyat":{"ad":"Edebiyat","sinav":"AYT","aday":22},"tarih2":{"ad":"AYT Tarih","sinav":"AYT","aday":12},"cografya2":{"ad":"AYT Coğrafya","sinav":"AYT","aday":18},"psikoloji":{"ad":"Psikoloji","sinav":"AYT","aday":9},"sosyoloji":{"ad":"Sosyoloji","sinav":"AYT","aday":8},"mantik":{"ad":"Mantık","sinav":"AYT","aday":8},"ingilizce":{"ad":"İngilizce","sinav":"YDT","aday":19}};
