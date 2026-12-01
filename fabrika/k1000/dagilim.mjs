// K1000 · 1000 soruluk hedef dağılım. Çıktı: dagilim.json + ../rapor/k1000-dagilim.md
// Konu listesi YAZARIN genel bilgisidir; güncel ÖSYM/MEB müfredatı güvenilir kaynakla DOĞRULANMADI (bkz. rapor).
import fs from "node:fs";
const mevcut = JSON.parse(fs.readFileSync(new URL("../mevcut_konular.json", import.meta.url), "utf8"));
const say = s => Object.values(mevcut[s] || {}).reduce((a, b) => a + b, 0);
// ders: [sınav, hedef, {konu: ağırlık}]
const D = {
  turkce: ["TYT", 150, { "Sözcükte anlam": 8, "Deyimler ve atasözleri": 6, "Cümlede anlam": 10, "Ses bilgisi": 7, "Yazım kuralları": 9, "Noktalama": 8, "Sözcük türleri": 9, "Sözcükte yapı": 6, "Cümlenin ögeleri": 8, "Fiilimsiler": 6, "Cümle türleri": 5, "Anlatım bozuklukları": 9, "Paragraf · ana düşünce/yardımcı düşünce": 14, "Paragraf · yapı ve akış": 11, "Paragraf · çıkarım ve yorum": 14, "Paragraf · tamamlama/anlatım teknikleri": 10 }],
  mat: ["TYT", 130, { "Sayılar ve basamaklar": 8, "Bölme-bölünebilme, EBOB-EKOK": 8, "Rasyonel sayılar": 6, "Eşitsizlik ve mutlak değer": 7, "Üslü ve köklü sayılar": 9, "Çarpanlara ayırma, özdeşlikler": 6, "Oran-orantı": 6, "Denklem çözme": 6, "Yüzde-kâr-zarar": 8, "Yaş problemleri": 5, "Hareket problemleri": 6, "İşçi-havuz problemleri": 6, "Karışım problemleri": 5, "Kümeler": 6, "Mantık (önermeler)": 6, "Fonksiyonlar": 8, "Polinomlar": 5, "İkinci derece denklemler": 5, "Permütasyon-kombinasyon-olasılık": 8, "Veri, tablo ve grafik yorumu": 10, "Sayısal mantık / akıl yürütme": 8 }],
  geo: ["TYT", 50, { "Açılar ve doğrular": 5, "Üçgenler (açı, kenar, alan)": 10, "Dik üçgen, Pisagor": 6, "Çokgenler ve dörtgenler": 8, "Çember ve daire": 7, "Analitik geometri (nokta, doğru)": 6, "Katı cisimler": 5, "Benzerlik ve eşlik": 3 }],
  fizik: ["TYT", 45, { "Fizik bilimine giriş, ölçme": 4, "Madde ve özellikleri": 5, "Basınç ve kaldırma": 6, "Isı, sıcaklık, genleşme": 7, "Kuvvet ve hareket": 9, "İş, güç, enerji": 6, "Elektrik ve manyetizma (temel)": 5, "Optik": 6, "Dalgalar": 3 }],
  kimya: ["TYT", 45, { "Kimya bilimi, atom ve periyodik sistem": 8, "Kimyasal türler arası etkileşimler": 6, "Maddenin halleri, gazlar": 6, "Mol kavramı ve hesaplamalar": 9, "Karışımlar": 5, "Asitler, bazlar, tuzlar": 6, "Kimya ve çevre / günlük yaşam": 5 }],
  biyoloji: ["TYT", 45, { "Canlıların ortak özellikleri ve sınıflandırma": 5, "Hücre ve organeller": 8, "Madde geçişleri": 4, "Hücre bölünmeleri": 5, "Kalıtımın genel ilkeleri": 6, "Ekosistem ve çevre": 7, "Sindirim, dolaşım, solunum (temel)": 6, "Canlılar ve enerji (temel)": 4 }],
  tarih: ["TYT", 45, { "Tarih bilimi, ilk uygarlıklar": 4, "İlk Türk devletleri": 6, "Türk-İslam devletleri": 6, "Anadolu Selçuklu ve beylikler": 5, "Osmanlı kuruluş-yükselme": 7, "Osmanlı duraklama-gerileme": 5, "Osmanlı modernleşme (ıslahat)": 5, "Kurtuluş Savaşı": 7 }],
  cografya: ["TYT", 35, { "Doğa ve insan, harita bilgisi": 5, "Dünya'nın hareketleri, konum": 6, "İklim ve yerşekilleri": 8, "Nüfus, göç, yerleşme": 6, "Türkiye'nin doğal özellikleri": 6, "Ekonomik faaliyetler / doğal afetler": 4 }],
  felsefe: ["TYT", 30, { "Felsefeye giriş": 5, "Bilgi felsefesi": 6, "Varlık felsefesi": 5, "Ahlak felsefesi": 5, "Sanat/siyaset felsefesi": 5, "Bilim/din felsefesi": 4 }],
  din: ["TYT", 25, { "İnanç esasları": 6, "İbadetler": 5, "Ahlak ve değerler": 5, "Hz. Muhammed'in hayatı": 4, "Kur'an ve yorum": 5 }],
  amat: ["AYT", 100, { "Fonksiyonlar ve uygulamaları": 8, "Polinomlar": 6, "İkinci dereceden denklem ve eşitsizlik": 7, "Parabol": 6, "Logaritma": 8, "Diziler ve seriler": 8, "Trigonometri": 11, "Limit ve süreklilik": 9, "Türev": 13, "İntegral": 11, "Permütasyon-kombinasyon-olasılık": 8, "Karmaşık sayılar": 5 }],
  afizik: ["AYT", 40, { "Vektörler ve bağıl hareket": 4, "Newton hareket yasaları": 5, "Atışlar ve iş-enerji": 5, "İtme-momentum": 4, "Elektrik alan ve potansiyel": 5, "Manyetizma ve indüksiyon": 5, "Basit harmonik hareket": 4, "Dalga mekaniği": 4, "Modern fizik ve atom": 4 }],
  akimya: ["AYT", 40, { "Modern atom teorisi": 4, "Gazlar": 4, "Çözeltiler": 5, "Kimyasal tepkimelerde enerji": 4, "Tepkime hızı": 4, "Kimyasal denge": 5, "Asit-baz dengesi": 4, "Çözünürlük dengesi": 3, "Elektrokimya": 4, "Organik kimya": 3 }],
  abiyoloji: ["AYT", 40, { "Sinir ve endokrin sistem": 6, "Duyu organları ve destek-hareket": 3, "Sindirim, dolaşım, solunum, boşaltım": 6, "Üreme ve gelişim": 4, "Genden proteine": 6, "Kalıtım ve biyoteknoloji": 5, "Canlılarda enerji (fotosentez/solunum)": 5, "Bitki biyolojisi": 3, "Komünite ve popülasyon ekolojisi": 2 }],
  edebiyat: ["AYT", 55, { "Şiir bilgisi ve söz sanatları": 8, "Edebi akımlar ve dönemler": 10, "İslamiyet öncesi, Divan ve Halk edebiyatı": 9, "Cumhuriyet dönemi şiir": 7, "Roman, hikâye, tiyatro, anı, deneme": 9, "Eser-yazar eşleştirme ve metin yorumu": 12 }],
  tarih2: ["AYT", 30, { "Osmanlı dönemi (toparlayıcı)": 6, "Kurtuluş Savaşı ve inkılaplar": 7, "Atatürk dönemi iç-dış politika": 6, "II. Dünya Savaşı ve Soğuk Savaş": 6, "Çok partili hayat ve küreselleşme": 5 }],
  cografya2: ["AYT", 25, { "Ekosistem ve biyoçeşitlilik": 4, "Nüfus ve yerleşme": 4, "Ekonomik coğrafya, tarım, sanayi, enerji": 8, "Ulaşım, ticaret, turizm": 4, "Çevre sorunları ve doğal afetler": 5 }],
  psikoloji: ["AYT", 15, { "Psikolojinin temelleri": 3, "Öğrenme, bellek, düşünme": 5, "Gelişim ve kişilik": 4, "Ruh sağlığı": 3 }],
  sosyoloji: ["AYT", 15, { "Sosyolojiye giriş, toplumsal yapı": 5, "Kültür, değişme": 5, "Toplumsal kurumlar, sosyal gruplar": 5 }],
  mantik: ["AYT", 15, { "Önermeler ve bağlaçlar": 6, "Kavram ve tanım": 4, "Akıl yürütme ve kıyas": 5 }],
  ingilizce: ["YDT/ek", 25, { "Vocabulary": 5, "Grammar (tenses, conditionals, modals)": 8, "Reading": 8, "Dialogue completion / translation": 4 }],
};
function dagit(n, w) {
  const t = Object.values(w).reduce((a, b) => a + b, 0), ks = Object.keys(w);
  const ham = ks.map(k => w[k] * n / t), r = ham.map(Math.floor);
  const kal = n - r.reduce((a, b) => a + b, 0);
  ks.map((k, i) => [i, ham[i] - r[i]]).sort((a, b) => b[1] - a[1]).slice(0, kal).forEach(([i]) => r[i]++);
  return Object.fromEntries(ks.map((k, i) => [k, r[i]]));
}
const out = {}; let top = 0;
for (const [s, [sinav, n, w]] of Object.entries(D)) { out[s] = { sinav, hedef: n, mevcutBanka: say(s), konular: dagit(n, w) }; top += n; }
if (top !== 1000) throw new Error("toplam 1000 değil: " + top);
for (const s in out) if (Object.values(out[s].konular).reduce((a, b) => a + b, 0) !== out[s].hedef) throw new Error("konu toplamı hatalı: " + s);
fs.writeFileSync(new URL("./dagilim.json", import.meta.url), JSON.stringify(out, null, 1));
const ad = { turkce: "Türkçe", mat: "Temel Matematik", geo: "Geometri", fizik: "Fizik (TYT)", kimya: "Kimya (TYT)", biyoloji: "Biyoloji (TYT)", tarih: "Tarih (TYT)", cografya: "Coğrafya (TYT)", felsefe: "Felsefe (TYT)", din: "Din Kültürü", amat: "AYT Matematik", afizik: "AYT Fizik", akimya: "AYT Kimya", abiyoloji: "AYT Biyoloji", edebiyat: "AYT Edebiyat", tarih2: "AYT Tarih", cografya2: "AYT Coğrafya", psikoloji: "Psikoloji", sosyoloji: "Sosyoloji", mantik: "Mantık", ingilizce: "İngilizce (ek)" };
const gerekce = { turkce: "TYT'de en ağır ders; paragrafta çıkarım/yapı çeşitliliği gerekir", mat: "TYT'de en ağır ders; mevcut bankada çoğu konu 1-3 soru", geo: "Mevcut 16 soru; geometri çok az", fizik: "Mevcut 28; konu başına 1-6", kimya: "Mevcut 27; mol/gaz hesapları zayıf", biyoloji: "Mevcut 30; konu başına 1-5", tarih: "Mevcut 82; boşluk: Osmanlı gerileme, modernleşme, beylikler", cografya: "Mevcut 54; iklim/yerşekli ve harita zayıf", felsefe: "Mevcut 31; konular dengesiz", din: "Mevcut 34; tartışmalı bilgi riski, düşük hedef", amat: "AYT sayısal çekirdeği; türev/integral/limit/trigonometri zayıf", afizik: "Mevcut 15", akimya: "Mevcut 16", abiyoloji: "Mevcut 13", edebiyat: "Mevcut 66; eser-yazar ve yorum çeşitliliği", tarih2: "Mevcut 34", cografya2: "Mevcut 27", psikoloji: "Mevcut 21; düşük hedef", sosyoloji: "Mevcut 19; düşük hedef", mantik: "Mevcut 21; düşük hedef", ingilizce: "Mevcut 33; YDT/ek, çekirdek dışı" };
let md = "# K1000 · 1000 soruluk hedef dağılım\n\n> Durum: TASLAK. Konu listeleri yazarın genel bilgisine dayanır; **güncel ÖSYM/MEB müfredatı güvenilir kaynakla doğrulanmadı** (bu ortamda doğrulama yapılmadı). Öğretmen/ekip konu başlıklarını onaylamalıdır.\n\n## Ders düzeyi\n\n| Ders (s) | Sınav | Mevcut banka* | Hedef (yeni) | Gerekçe |\n|---|---|---:|---:|---|\n";
for (const [s, v] of Object.entries(out)) md += `| ${ad[s]} (\`${s}\`) | ${v.sinav} | ${v.mevcutBanka} | ${v.hedef} | ${gerekce[s]} |\n`;
md += `| **Toplam** | | ${Object.values(out).reduce((a, v) => a + v.mevcutBanka, 0)} | **${top}** | |\n\n*Mevcut banka = fabrika/mevcut_konular.json sayımı (konu adları tutarsız yazılmış olabilir).\n\n## Konu düzeyi\n`;
for (const [s, v] of Object.entries(out)) md += `\n### ${ad[s]} — ${v.hedef}\n| Konu | Hedef |\n|---|---:|\n` + Object.entries(v.konular).map(([k, n]) => `| ${k} | ${n} |`).join("\n") + "\n";
md += "\n## Hedef karışımlar\n- Zorluk: yaklaşık %30 kolay / %45 orta / %25 zor (**aday** etiketi; öğretmen/pilot verisiyle onaylanmadan geçerli sayılmaz).\n- Doğru şık konumu: A–E yaklaşık %20 (toplamda ±%3).\n- Sayısal dersler kodla bağımsız yeniden hesaplanır.\n- Sözel dersler kör öğretmen incelemesine gider; yapay zekâ ikinci okuması inceleme sayılmaz.\n";
fs.mkdirSync(new URL("../rapor", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../rapor/k1000-dagilim.md", import.meta.url), md);
console.log("tamam, toplam", top);
