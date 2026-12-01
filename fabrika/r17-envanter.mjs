// r17: 42 sözel sorunun güncel sürümlerinin tek inceleme envanteri.
// Çıktılar (rapor/): r17-sozel-42-envanter.md (ekip içi, anahtarlı), r17-sozel-42-ogretmen-inceleme.md (anahtarsız),
//                    r17-sozel-42-anahtar.md (ayrı anahtar); cikti/r17-sozel-42-envanter.json (denetim için).
// SORU METİNLERİ DEĞİŞTİRİLMEZ: veri yalnız cikti/r16-tum-sorular.json'dan okunur. Revizyon önerileri uygulanmaz, yalnız yazılır.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import { KARAR as ONERI_KARAR, COZUM as ONERI_COZUM } from "./yazim/r17-oneriler.mjs";
import * as Y from "./yazim/r12-sozel-sik.mjs";
import * as R11 from "./yazim/r11-sozel-sik.mjs";
import { olc, ortusme, ortakDizi } from "./rapor/r11-sik-olcum.mjs";

const H = "ABCDE";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const yaz = (n, t) => fs.writeFileSync(new URL(`./rapor/${n}`, import.meta.url), t);
const hucre = t => String(t ?? "").replace(/\|/g, "/").replace(/\s*\n\s*/g, " ");
const KISA = (t, n = 150) => { t = String(t ?? "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1) + "…" : t; };

// ---------- 42 soru: hangi turda yazıldı, kaynağı ne
const TUR = [{ ad: "r11", sira: R11.SIRA, S: R11.S, DEG: {}, TEKRAR: R11.TEKRAR, commit: "10baf5a", dosya: "r11-tum-sorular", parti: "r11-sozel-sik-8" }];
for (let b = 1; b <= 5; b++) TUR.push({ ad: `r${11 + b}`, sira: Y[`SIRA${b}`], S: Y[`S${b}`] || {}, DEG: Y[`DEG${b}`] || {}, TEKRAR: null, commit: { 1: "20d8abc", 2: "897627c", 3: "b9ff8a9", 4: "0cdb2cb", 5: "0cdb2cb" }[b], dosya: `r${11 + b}-tum-sorular`, parti: `r${11 + b}-${b === 1 ? "sozel-parti-1" : `sozel-parti-${b}`}` });
const kaynak = new Map();
for (const t of TUR) for (const id of t.sira) { if (kaynak.has(id)) throw new Error("yinelenen id " + id); kaynak.set(id, t); }
if (kaynak.size !== 42) throw new Error("42 değil: " + kaynak.size);

const tum = oku("r16-tum-sorular"), zorK = oku("r16-zor"), ortaK = oku("r16-orta-banka"), disK = oku("r16-disarida");
const QS = new Map(tum.map(q => [q.id, q]));
const dosyaSinif = id => zorK.some(q => q.id === id) ? "r16-zor.json" : ortaK.some(q => q.id === id) ? "r16-orta-banka.json" : disK.some(q => q.id === id) ? "r16-disarida.json" : "?";
for (const id of kaynak.keys()) if (dosyaSinif(id) === "r16-disarida.json" || dosyaSinif(id) === "?") throw new Error("42'nin içinde olmaması gereken: " + id);
// 42 dışındaki Türkçe sorular (dışarıda) listeden çıkmış olmalı
const digerTr = tum.filter(q => /turkce/.test(q.id) && !kaynak.has(q.id)).map(q => q.id);

// ---------- aile / kurgu (TIP: parti 1–5; r11'in sekizi için burada)
const TIP11 = {
  "z4-turkce-006": { aile: "karşı çıkılan görüş", kurgu: "Karşı çıkışın gerekçesi (belgesel–yönetmen kararları)" },
  "z2-turkce-016": { aile: "tanım uygulama", kurgu: "Çıpalama tanımını bir senaryoya uygulama" },
  "z3-turkce-008": { aile: "bilgi birleştirme", kurgu: "Üç bilgiyi birleştirip beklenen sonucu çıkarma (kovuklu ağaç)" },
  "z4-turkce-007": { aile: "ana düşünce", kurgu: "Hızlı okuma: ana düşünce" },
  "z3-turkce-006": { aile: "tanım uygulama", kurgu: "Bilişsel uyumsuzluğu gidermeyi bir senaryoya uygulama" },
  "z4-turkce-008": { aile: "ölçüt yorumu", kurgu: "Ziyaretçi sayısının neden yetersiz ölçüt olduğu" },
  "z3-turkce-013": { aile: "çıkarım", kurgu: "Kaygı–başarı ilişkisinden çıkarılabilir yargı" },
  "z2-turkce-013": { aile: "benzetme çözme", kurgu: "'Kapalı kapı' benzetmesinin anlamı" },
};
const TIPALL = Object.assign({}, TIP11, ...Object.keys(Y).filter(k => /^TIP/.test(k)).sort().map(k => Y[k]));
for (const id of kaynak.keys()) if (!TIPALL[id]) throw new Error("aile yok: " + id);

// ---------- revizyon adayları (en çok 5) — öneriler uygulanmadı
const REV = {
  "z3-turkce-015": {
    sorun: "Doğrudan tekrar + zayıf çeldirici. Doğru şık parçanın son cümlesinin ('okumanın azalması değil, biçim değiştirmesi') kısa yeniden ifadesi; ana düşünce sözcük eşleştirmesiyle bulunabilir. Çeldiricilerden yalnız biri (okuma süresi kısalıyor) makul: parçanın karşı çıktığı görüş. Ekrandaki yazıların kitaptan yararlı olduğu ve ekrandaki yazıların bırakılması gerektiği şıkları parçada hiç geçmez, cazip değil.",
    oneri: "Doğru şıkkı daha az kopyalı yazın (ör. 'Okuma gençler arasında sürmekte, değişen şey okunan ortamdır.'). İki zayıf çeldiriciden birini parçada doğru olan ama ana düşünce olmayan bir ayrıntıyla değiştirin (ör. 'Gençler okumalarının büyük bölümünü ekrandaki yazılardan yapmaktadır.'), diğerini parçada geçmeyen bir neden iddiasıyla ('Okumanın azalması ekrandaki yazıların artmasından kaynaklanmaktadır.').",
    risk: "Ayrıntı şıkkı ana düşünce sorusunda ikinci cevap gibi okunabilir (parça bunu destekler); bu yüzden yeni bir kör çözüm şart. Etiket orta kalır.",
  },
  "z4-turkce-010": {
    sorun: "Doğrudan tekrar + çeldiriciler kolay elenir. Doğru şık parçanın iki ifadesinin ('artmaya devam etti', 'daha az arttı') birleşimi. Dört yanlıştan üçü açıkça ters ya da abartı (azalmıştır / ortadan kalkmıştır / artmamıştır); öğrencinin 'daha az arttı' bilgisini ve karşılaştırma grubunu doğru okuması gerekmeden elenir. En cazip yanlış okumalar (neyin neye göre karşılaştırıldığını karıştırmak) yok.",
    oneri: "İki çeldiriciyi karşılaştırma karışıklığına çevirin: 'Ücretsiz ulaşım uygulanan ilçelerde araç sahipliği uygulama olmayan ilçelerden daha az artmıştır.' (karşılaştırılan şey yoğunluk, sahiplik değil) ve 'Uygulama olan ilçelerde trafik yoğunluğu uygulama olmayanlardan daha çok artmıştır.' (grup yer değiştirmiş). 'Azalmıştır' ve 'artmamıştır' şıklarından biri kalabilir. Nedensellik iddiası içeren yeni şık eklemeyin: nedensellik ailesi zaten 5 soru.",
    risk: "Karşılaştırma şıkları ikinci cevap riskini artırabilir; parçada 'uygulama olmayan ilçelere göre' ifadesi açık olduğu için düşük–orta. Kör çözüm gerekir.",
  },
  "z2-turkce-017": {
    sorun: "İçerik tekrarı. 'En çok zayıflatan' kökü ve 'üçüncü bir etken iki olguyu birlikte açıklar' kurgusu z2-turkce-010 ile aynı beceri; z2-turkce-004 de aynı üçüncü-etken becerisini 'güvenilmezliğin nedeni' köküyle ölçüyor. Üç soru aynı beceriyi ölçüyor.",
    oneri: "Parçayı koruyup kökü değiştirin: 'Bu çıkarımı en çok güçlendiren bilgi hangisidir?' (doğru şık: dondurma ile boğulma arasında bir mekanizma gösteren bilgi gibi; ortak neden ile ayırt edilmesi gerekir) ya da z2-turkce-010/017'den birini farklı bir beceriye çevirin. Öğretmen hangisinin kalacağına karar verir.",
    risk: "Güçlendirme kökünde 'doğru olabilecek ikinci şık' riski artar (mekanizma şıkları); yeni şıklar ve yeni kör çözüm gerekir.",
  },
  "z3-turkce-010": {
    sorun: "İçerik tekrarı. z2-turkce-003 ile aynı beceri: yazar karşıt görüşü 'yetersiz/eksik' bulur; çeldiriciler aynı kalıpta (reddediyor / katılıyor / zararlı buluyor). Doğru şıkların biçimi artık neredeyse aynı ('iddialarını yetersiz buluyor' / 'görüşlerini eksik buluyor').",
    oneri: "z2-turkce-003'ü olduğu gibi tutun; z3-turkce-010'u aynı parçayla farklı beceriye çevirin: 'Yazar, karşıt görüşü çürütmek için hangi yola başvurmaktadır?' (doğru: geçmişteki benzer örnekleri hatırlatma; yanlışlar: istatistik, uzman görüşü, deney, tanım).",
    risk: "Yeni kök 'argüman yöntemi' becerisini ölçer; yeni şıklar ve yeni kör çözüm gerekir.",
  },
  "z3-turkce-016": {
    sorun: "İçerik tekrarı. z2-turkce-005 ile aynı beceri: parçanın 'Oysa/…' cümlesinde adı geçen eleştirilen görüşü seçmek; doğru şık parçadaki ifadenin yeniden ifadesi. z4-turkce-009 ('eleştirilen yazar tutumu') benzetme çözmeyi de gerektirdiği için ayrı sayılabilir.",
    oneri: "z2-turkce-005'i tutun; z3-turkce-016'yı farklı beceriye çevirin: 'Bu parçanın sonuna aşağıdakilerden hangisi getirilebilir?' (paragraf tamamlama; ailede yalnız z2-turkce-011 var) ya da 'kabuğu koruyup canlıyı yitirir' ifadesinin anlamı (benzetme çözme).",
    risk: "Paragraf tamamlama kökünde ikinci cevap riski şıklara bağlıdır; yeni şıklar ve yeni kör çözüm gerekir.",
  },
};
if (Object.keys(REV).length > 5) throw new Error("en çok 5 revizyon önerisi");

// ---------- z3-turkce-015 ve z4-turkce-010 şık tabloları (şık metni → neden elenir / cazibe); metinler güncel veriyle birebir eşleşmeli (denetim bunu da kontrol eder)
const CEL015 = {
  "Gençlerin okuma süresi son yıllarda giderek kısalmaktadır.": "Parçanın karşı çıktığı görüştür ('Bazıları gençlerin artık okumadığını söyler'); yazar okumanın azalmadığını söyler.",
  "Ekrandaki yazıları okumak kitap okumaktan daha yararlıdır.": "Parça ekrandaki yazılarla kitabı yararlılık yönünden karşılaştırmaz.",
  "Okuma alışkanlığı gençler için eskisi kadar önemli görülmemektedir.": "Önem derecesi parçada geçmez; yazar okumanın sürdüğünü söyler.",
  "Gençlere okumayı sevdirmek için ekrandaki yazılar bırakılmalıdır.": "Parça öneri getirmez; yalnız okumanın biçim değiştirdiğini söyler.",
};
const CAZ015 = {
  "Gençlerin okuma süresi son yıllarda giderek kısalmaktadır.": "orta: tek makul çeldirici (parçanın karşı çıktığı görüş)",
  "Ekrandaki yazıları okumak kitap okumaktan daha yararlıdır.": "düşük: yararlılık parçada hiç geçmez",
  "Okuma alışkanlığı gençler için eskisi kadar önemli görülmemektedir.": "düşük–orta: karşı görüşün yumuşatılmış biçimi gibi okunabilir",
  "Gençlere okumayı sevdirmek için ekrandaki yazılar bırakılmalıdır.": "düşük: öneri parçada yok",
};
const DEG015 = "Doğrudan tekrar **var**: doğru şık parçanın son cümlesinin kısa yeniden ifadesidir ve 'azalma / biçim / değişme' sözcük kökleri parçadan alınmıştır (otomatik ortak-dizi ölçüsü düşük çıkar, çünkü ifade yeniden yazılmıştır: tekrar sözcük değil anlam düzeyindedir). Dört çeldiriciden yalnız ikisi (okuma süresinin kısalması; önemin azalması) parçanın karşı çıktığı görüşle ilgilidir; ekrandaki yazıların yararı ve ekrandaki yazıların bırakılması parçada hiç geçmeyen konulardır, cazip değildir. Ana düşünce bu yüzden hem sözcük eşleştirmesiyle hem eleme yoluyla bulunur. Doğru cevap tek ve açık; sorun cevabın kendisi değil, **soruyu çözmek için okumanın gerekmemesi**. Revizyon adayı (§7).";
const CEL010 = {
  "Ücretsiz ulaşım uygulanan üç ilçede araç sahipliği son iki yılda azalmıştır.": "Parça araç sahipliğinin artmaya devam ettiğini söyler; azalma yoktur.",
  "Uygulama olmayan ilçelerde araç sahipliği son iki yılda daha az artmıştır.": "Parça uygulama olmayan ilçelerde araç sahipliğinden söz etmez.",
  "Ücretsiz ulaşım uygulanan ilçelerde trafik yoğunluğu ortadan kalkmıştır.": "Parça yoğunluğun kalktığını değil, daha az arttığını söyler.",
  "Ücretsiz ulaşım uygulanan ilçelerde trafik yoğunluğu son iki yılda artmamıştır.": "Parça yoğunluğun arttığını söyler; yalnız artış uygulama olmayan ilçelerden azdır.",
};
const CAZ010 = {
  "Ücretsiz ulaşım uygulanan üç ilçede araç sahipliği son iki yılda azalmıştır.": "düşük: açıkça ters",
  "Uygulama olmayan ilçelerde araç sahipliği son iki yılda daha az artmıştır.": "orta: parçada olmayan ama 'uygulama olmayan ilçeler' karşılaştırmasını andırır",
  "Ücretsiz ulaşım uygulanan ilçelerde trafik yoğunluğu ortadan kalkmıştır.": "düşük: abartı",
  "Ücretsiz ulaşım uygulanan ilçelerde trafik yoğunluğu son iki yılda artmamıştır.": "düşük–orta: 'daha az arttı'yı 'artmadı'ya çevirir",
};
const DEG010 = "Doğrudan tekrar **var**: doğru şık parçanın iki ifadesinin ('artmaya devam etti', 'daha az arttı') birleşimidir ve bu sözcük kökleri parçadan gelir (otomatik ortak-dizi ölçüsü yalnız 2 sözcük: tekrar sözcük değil anlam düzeyindedir). 'Parçaya göre söylenebilir' kökünde bu doğaldır, ama burada çeldiriciler de kolaydır: üçü açıkça ters ya da abartı (azalmıştır, ortadan kalkmıştır, artmamıştır), biri parçada olmayan bir bilgidir. Neyin neye göre karşılaştırıldığını karıştıran (grup ya da ölçüt yer değiştirmiş) şık yok; nedensellik iddiası taşıyan şık da yok (nedensellik ailesine yeni soru eklememek için bilinçli). Doğru cevap tek ve açık. Revizyon adayı (§7).";

// ---------- git: çözülen sürümle birebir aynı mı
const gitDosya = (commit, dosya) => { try { return JSON.parse(execFileSync("git", ["-C", "..", "show", `${commit}:fabrika/cikti/${dosya}.json`], { encoding: "utf8", maxBuffer: 1 << 28 })); } catch { return null; } };
const surumler = new Map();
const anahtar = q => JSON.stringify({ p: q.p, q: q.q, o: q.o, a: q.a });
const sur = (commit, dosya) => { const k = commit + dosya; if (!surumler.has(k)) surumler.set(k, gitDosya(commit, dosya)); return surumler.get(k); };
const ozet = q => crypto.createHash("sha1").update(anahtar(q)).digest("hex").slice(0, 16);
// r17 envanterinden sonra yapılan ek kör çözüm (kullanıcı, 1 Aralık 19:00): cevap + o anki sürümün özeti (parça+kök+şıklar+anahtar).
// Soru değişirse özet tutmaz ve kayıt GEÇERSİZ sayılır (envanter bunu otomatik yazar).
const KOR_EK = {
  "z2-turkce-012": { cevap: "C", ozet: "a819e2e477c27057" }, "z2-turkce-013": { cevap: "C", ozet: "697242b26e837735" },
  "z2-turkce-014": { cevap: "C", ozet: "f4410c2861d7ff32" }, "z2-turkce-017": { cevap: "B", ozet: "e9081e3c55c6eb56" },
  "z3-turkce-006": { cevap: "C", ozet: "2e167cbb69736343" }, "z3-turkce-008": { cevap: "D", ozet: "9c632892838956a6" },
  "z3-turkce-010": { cevap: "E", ozet: "21cdcb277326a87f" },
};
// Revizyon notuna eklenen açık sorular (aday sayısına katılmaz; öğretmen karar verir)
const ACIK = {
  "z2-turkce-013": "Doğru şıkta 'kitabın anlam kazanması' ifadesi metni aşıyor olabilir: parça kitabın kapalı bir kapı gibi okurunu beklediğini ve anahtarın okurun merakı olduğunu söyler; yani kapı 'açılır / okura ulaşır', 'anlam kazanır' denmez. Anahtar gerekçesi bile 'merak edilip açılmadıkça kapalı kalır' diyor. 'Anlam kazanma' makul bir yorum ama ek bir adımdır. Üstelik çeldiricilerden ikisi de anlama çerçevesindedir ('anlayabilmek için rehberlik', 'zor anlaşılan kitaplar'); doğru şık bu çerçeveyi paylaştığı için 'anlam' sözcüğü seçimi kolaylaştırıp zorlaştırıyor olabilir. Olası düzeltme: doğru şıkkı 'Bir kitabın okura açılması için okurun merakına gereksinim duyması' diye metne sadık yazmak ve 'anlayabilmek' / 'zor anlaşılan' çeldiricilerini bu çerçeveye göre gözden geçirmek. Uygulanmadı; sürüm değişirse kör çözüm kaydı geçersiz olur.",
  "z3-turkce-008": "A ve E aynı gerekçeyle eleniyor: ikisi de 'fidanlar en fazla yirmi yaşında, on yıl sonra en fazla otuz; kovuk için kırk gerekir' çıkarımına dayanıyor. Bu, çeldirici kalitesini düşürüyor olabilir: öğrenci tek bir çıkarımı yaptığında iki şıkkı birden eliyor (bir adımda iki eleme); çıkarımı yapamayan öğrenci için de iki şık aynı hataya çekiyor, yani ayırt edicilik artmıyor. Dört yanlıştan fiilen üç ayrı mantık kalıyor (fidan süresi, kovuklu olmayan türler, 'tamamı'). Olası düzeltme: A ya da E'yi farklı bir öncülün yanlış kullanımıyla değiştirmek; örn. 'eski ağaçların büyük bölümünün kesildiğini yok sayan' bir şık ('kalan eski ağaçlar sayesinde kovukta yuva yapan türlerin sayısının değişmemesi'). Uygulanmadı; sürüm değişirse kör çözüm kaydı geçersiz olur.",
};
const KOR = {
  r11: { ne: "r11 kör çözüm, 8 sorunun 8'i anahtarla uyuştu (ikinci doğru şık yok)", kim: "ekip içi kör çözüm" },
  r12: { ne: "r12 parti 1 kör çözüm 8/8 uyuştu (ikinci doğru şık yok)", kim: "kullanıcının anahtarsız çözümü" },
  r13: { ne: "r13 parti 2 kör çözüm 8/8 uyuştu (ikinci doğru şık yok)", kim: "kullanıcının anahtarsız çözümü" },
  r14: { ne: "r14 parti 3 kör çözüm 8/8 uyuştu (ikinci doğru şık yok)", kim: "kullanıcının anahtarsız çözümü" },
  r15: { ne: "r15 parti 4 kör çözüm (10 sorunun 10'u) uyuştu, belirgin ikinci cevap yok", kim: "kullanıcının anahtarsız çözümü" },
  r16: { ne: "r16 parti 5 kör çözüm (10 sorunun 10'u) uyuştu, belirgin ikinci cevap yok", kim: "kullanıcının anahtarsız çözümü" },
};

// ---------- eski kör/paket dosyalarında şıklar güncel mi
const ESKI_DOSYALAR = ["r10-sozel-paket-1.md", "r10-sozel-paket-2.md", "r10-sozel-paket-3.md", "r10-sozel-paket-4.md", "r10-sozel-paket-5.md", "r11-sozel-kor-inceleme.md",
  "r12-parti-1-kor-inceleme.md", "r13-parti-2-kor-inceleme.md", "r13-parti-2-duzeltme-kor-inceleme.md", "r14-parti-3-kor-inceleme.md", "r15-parti-4-kor-inceleme.md", "r16-parti-5-kor-inceleme.md"];

const kuyruk = () => {
  const L = (f) => kayitlar.filter(f).map(k => k.id);
  const sat = (ad, ids, not) => `| ${ad} | ${ids.length} | ${ids.join(", ") || "—"} | ${not} |`;
  return ["### Öğretmene gidecek güncel sorular ve bekleyen kimlikler (tek tablo)", "",
    "| Durum | Soru sayısı | Kimlikler | Not |", "|---|---|---|---|",
    sat("Öğretmene gidecek güncel (kanonik r16) sorular", kayitlar.map(k => k.id), "hepsi güncel sürümde ekip içi kör çözümlü; ekip içi kayıttır, öğretmen onayı ya da yayın uygunluğu değildir"),
    sat("— bunlardan revizyon adayı olmayanlar (incelemeye hazır)", L(k => k.durum === "hazır"), "yayına hazır anlamına gelmez; öğretmen kararı bekler"),
    sat("— bunlardan revizyon adayı", L(k => k.durum === "revizyon adayı"), "kanonik sürümleri değişmedi; aşağıdaki satırlar karar durumunu verir"),
    sat("Öneri sürümü öğretmen incelemesi adayı (uygulanmadı)", L(k => k.oneri && /^uygula \(/.test(k.oneri.karar)), "z4-turkce-010 (K1, orta; doğru şık parçayı yakından yeniden söylüyor), z3-turkce-016 (K2), z3-turkce-010 (K5)"),
    sat("Mevcut sürüm korunuyor", L(k => k.oneri && /^mevcut sürümü koru/.test(k.oneri.karar)), "z3-turkce-015: öneri çeldiriciyi iyileştiriyor ama doğru şık hâlâ son cümlenin yeniden ifadesi; gerçek çözüm yeni parça"),
    sat("Yeni kurgu veya öğretmen kararı bekliyor", L(k => k.oneri && /^uygulanmaz/.test(k.oneri.karar)), "z2-turkce-017: mevcut kanonik sürüm kalır; dondurma–boğulma örneği için öneri uygulanmaz"),
    sat("Açık soru (revizyon notu; aday sayısına katılmaz)", L(k => k.acik), "z2-turkce-013 ('anlam kazanması' metni aşıyor mu), z3-turkce-008 (A ve E aynı gerekçeyle eleniyor)"),
    sat("Zor adayı, öğretmen ve öğrenci verisi bekliyor", L(k => k.id === "z4-turkce-004"), "zor olduğu kesin değil")].join("\n");
};
const mdMetin = new Map(ESKI_DOSYALAR.map(f => { const y = new URL(`./rapor/${f}`, import.meta.url); return [f, fs.existsSync(y) ? fs.readFileSync(y, "utf8") : null]; }));
const parcaAnahtar = q => String(q.p).replace(/\s+/g, " ").slice(0, 45);
function dosyaDurumu(q) {
  const guncel = [], eski = [];
  for (const [f, m] of mdMetin) {
    if (!m) continue; const duz = m.replace(/\s+/g, " ");
    // 014 gibi parçası değişenler: eski parçanın ilk 45 karakteri farklı olabilir; o durumda 'eski' sayılmaz, parça bulunamadığı için dosyada yok demektir
    const p = parcaAnahtar(q).replace(/\s+/g, " "); if (!duz.includes(p)) continue;
    const hepsi = q.o.every(o => duz.includes(o)); (hepsi ? guncel : eski).push(f);
  }
  return { guncel, eski };
}

// ---------- kayıtlar
const SEVIYE = /^(Düşük–orta|Düşük|Orta|Yüksek)/;
const kayitlar = [];
const idler = [...kaynak.keys()].sort();
for (const id of idler) {
  const q = QS.get(id), t = kaynak.get(id), a = q.a;
  const S = t.S[id], DEG = t.DEG[id], bil = S || DEG;
  if (!bil) throw new Error("yazım bilgisi yok: " + id);
  const tekrar = t.TEKRAR ? t.TEKRAR[id] : bil.tekrar;
  if (!tekrar) throw new Error("tekrar yok: " + id);
  const ikinciHam = bil.ikinci || ""; const m = ikinciHam.match(SEVIYE); if (!m) throw new Error("ikinci seviye yok: " + id);
  const ikinci = R11.harfle(ikinciHam, a);
  const romen = q.o.every(o => /^[IVX]+$/.test(o.trim()));
  const o = romen ? null : olc(q);
  const biçim = romen ? ["romen rakamlı şıklar: uzunluk/biçim ölçümü anlamsız (en uzun görünen 'III' doğal uzunluktur)"] : [];
  if (o) { if (o.tekUzun) biçim.push("doğru şık tek başına en uzun"); if (o.belirgin) biçim.push(`uzunluk oranı ${o.oran} (≥1,30)`); for (const b of o.biçim) biçim.push(b); }
  const ort = romen ? null : ortusme(q), sira = ort ? [...ort].sort((x, y) => y - x) : null;
  const ortak = romen ? null : q.o.map(op => ortakDizi((q.p || "") + " " + q.q, op));
  const cikarilamaz = /çıkarılamaz/.test(q.q);
  let ortakNot = "";
  if (ortak) {
    const dN = ortak[a].n, yN = Math.max(...ortak.filter((_, i) => i !== a).map(x => x.n));
    ortakNot = cikarilamaz ? `ortak sözcük dizisi doğru ${dN} / yanlışlarda en çok ${yN} (çıkarılamaz tipi: yanlışlar parçadan alınır)` : `ortak sözcük dizisi doğru ${dN} / yanlışlarda en çok ${yN}`;
    if (ort && !cikarilamaz && ort[a] === sira[0] && sira[0] > sira[1]) ortakNot += "; metinle en çok örtüşen şık doğru";
  }
  // çözülen sürüm
  const eskiQ = (sur(t.commit, t.dosya) || []).find(x => x.id === id);
  const ayni = eskiQ ? anahtar(eskiQ) === anahtar(q) : null;
  const degisen = eskiQ && !ayni ? [...(eskiQ.p !== q.p ? ["parça"] : []), ...(eskiQ.q !== q.q ? ["kök"] : []), ...q.o.map((x, i) => (eskiQ.o[i] !== x ? H[i] : null)).filter(Boolean).map(h => `şık ${h}`), ...(eskiQ.a !== a ? ["doğru şık konumu"] : [])] : [];
  const kor = ayni === null ? { durum: "bilinmiyor", metin: "çözülen sürüm git geçmişinde bulunamadı" }
    : ayni ? { durum: "güncel sürümle birebir aynı sürümde çözüldü", metin: `${KOR[t.ad].ne}; çözülen sürüm güncel sürümle birebir aynı (${KOR[t.ad].kim}; öğretmen onayı değildir)` }
      : { durum: "çözümden sonra değişti", metin: `güncel sürüm için kör çözüm YOK; çözümden sonra değişen: ${degisen.join(", ")}` };
  const ek = KOR_EK[id], suAn = ozet(q);
  if (ek) {
    if (ek.cevap !== H[a]) throw new Error(id + ": kayıtlı cevap güncel anahtarla uyuşmuyor");
    if (ek.ozet === suAn) { kor.durum = "güncel sürümle birebir aynı sürümde çözüldü"; kor.metin = `r17 envanteri sonrası ekip içi kör çözüm (kullanıcı, 1 Aralık 19:00): cevap ${ek.cevap}, anahtarla uyuştu; çözülen sürüm güncel sürümle birebir aynı (sürüm özeti ${suAn}). Ekip içi kayıttır: öğretmen onayı ya da yayın uygunluğu değildir; soru değişirse bu kayıt geçersiz olur${degisen.length ? `. Önceki sürümden sonra değişen: ${degisen.join(", ")}` : ""}`; kor.ekKayit = true; }
    else { kor.durum = "kayıt geçersiz (soru sonradan değişti)"; kor.metin = "r17 sonrası kör çözüm kaydı var ama soru o günden sonra değişti: kayıt bu sürüm için geçersiz"; }
  }
  kor.surumHash = suAn; if (ek) kor.kayitHash = ek.ozet;
  // r10 paketi
  const r10 = oku("r10-tum-sorular").find(x => x.id === id), r10Ayni = r10 ? anahtar(r10) === anahtar(q) : null;
  const ds = dosyaDurumu(q);
  const rev = REV[id] ? "revizyon adayı" : "hazır";
  const sinif = dosyaSinif(id);
  const etiketMetin = id === "z4-turkce-004" ? "d=3, zor ADAYI (öğretmen ve öğrenci verisi bekliyor; zor olduğu kesin değil)"
    : id === "z2-turkce-012" || id === "z4-turkce-001" ? "d=2 orta (r10'da kullanıcı kararı; yükseltilmedi)" : `d=${q.d} ${q.d === 2 ? "orta" : q.d === 3 ? "zor adayı" : "?"}`;
  kayitlar.push({ id, sira: 0, tur: t.ad, partiDosya: `cikti/${t.parti}.json`, sonDosya: "cikti/r16-tum-sorular.json", sinifDosya: `cikti/${sinif}`, guncelOkumaDosyalari: ds.guncel, eskiDosyalar: ds.eski, r10Ayni,
    dogru: H[a], dogruMetin: q.o[a], dogruNeden: bil.dogruNeden ? R11.harfle(bil.dogruNeden, a) : null, d: q.d, etiket: etiketMetin, aile: TIPALL[id].aile, kurgu: TIPALL[id].kurgu,
    tekrarTur: tekrar.tur, tekrarNot: R11.harfle(tekrar.not, a), ortakNot, biçim, ikinciSeviye: m[1], ikinciMetin: ikinci, kor, durum: rev, rev: REV[id] || null, acik: ACIK[id] || null, oneri: ONERI_KARAR[id] ? { k: ONERI_COZUM[id].k, karar: ONERI_KARAR[id].karar } : null, romen });
}
kayitlar.forEach((k, i) => (k.sira = i + 1));
const sayi = f => kayitlar.filter(f).length;
const SAY = { toplam: kayitlar.length, hazir: sayi(k => k.durum === "hazır"), rev: sayi(k => k.durum === "revizyon adayı"), korGuncel: sayi(k => k.kor.durum.startsWith("güncel")), korYok: sayi(k => k.kor.durum !== "güncel sürümle birebir aynı sürümde çözüldü") };
const korYokIds = kayitlar.filter(k => k.kor.durum !== "güncel sürümle birebir aynı sürümde çözüldü").map(k => k.id);

// ---------- aile tabloları
const aileler = {}; for (const k of kayitlar) (aileler[k.aile] = aileler[k.aile] || []).push(k.id);
const tekrarAile = Object.entries(aileler).filter(([, L]) => L.length > 1).sort((x, y) => y[1].length - x[1].length);

// ---------- ENVANTER (ekip içi, anahtarlı)
let md = `# r17 · 42 sözel sorunun güncel sürümleri — inceleme envanteri (EKİP İÇİ, ANAHTARLI)

> **Bu dosya cevap ve etiket içerir; öğretmene anahtarsız okuma için \`r17-sozel-42-ogretmen-inceleme.md\` verilir.**
> **Öğretmene giden TEK güncel paket artık \`r17-ogretmen-paketi.md\` (anahtarsız; 42 güncel soru + 3 öneri sürümü ayrı bölümde) ve ayrı anahtarı \`r17-ogretmen-anahtar.md\`dir (taslak, öğrenciye yayımlanmadı).**
> **Öğretmen onayı değildir.** Aşağıdaki "kör çözüm" kayıtları ekibin/kullanıcının anahtarsız çözümleridir; öğretmen incelemesi yapılmadı, hiçbir soru "doğrulanmış", "yayına hazır" ya da "zor" olarak raporlanmıyor.
> Veri kaynağı: \`cikti/r16-tum-sorular.json\` (tek güncel dosya). Hiçbir soru bu çalışmada değiştirilmedi. D1'e aktarım, yayın, birleştirme yok.

## 1. Özet
| | Sayı | Sorular |
|---|---|---|
| Toplam sözel soru | **${SAY.toplam}** | (r11 sekizlisi + r12–r16 partileri = 8 + 34) |
| Öğretmen incelemesine hazır (bilinen açık kusur yok) | **${SAY.hazir}** | ${kayitlar.filter(k => k.durum === "hazır").map(k => k.id).join(", ")} |
| Revizyon adayı (gerekçeli öneri hazır, uygulanmadı) | **${SAY.rev}** | ${kayitlar.filter(k => k.durum === "revizyon adayı").map(k => k.id).join(", ")} |
| Güncel sürümle birebir aynı sürümde ekip içi kör çözümü olan | ${SAY.korGuncel} | (5 revizyon adayı dahil; öneriler uygulanırsa o 5 sorunun kaydı geçersiz olur) |
| Güncel sürüm için kör çözümü olmayan | ${SAY.korYok} | ${korYokIds.join(", ") || "—"} |

"Hazır" yalnızca şunu söyler: bilinen bir kusur bırakmadım, öğretmen okuyabilir. Doğruluk, düzey ya da yayın uygunluğu hakkında karar değildir.
Revizyon adayı olan 5 soru da öğretmen dosyasında **mevcut hâliyle** yer alır; öneriler öğretmen kararına kadar uygulanmaz.
${korYokIds.length ? `Kör çözümü olmayanlar arasında hazır sayılanlar da var: kör çözümün olmaması "kusur" değil, "bağımsız kontrol eksik" demektir; ilgili satırlarda yazıyor.` : "Güncel sürümde kör çözümü olmayan soru kalmadı (7 soru r17 sonrası çözüldü). Bu kayıtlar ekip içidir; **bir soru değişirse o sorunun kör çözüm kaydı geçersiz olur** (envanter sürüm özetiyle bunu otomatik denetler)."}\n\n${kuyruk()}\n\n**Açık sorular (revizyon notu, aday sayısına katılmaz):** \`z2-turkce-013\` ('kitabın anlam kazanması' metni aşıyor mu) ve \`z3-turkce-008\` (A ve E aynı gerekçeyle eleniyor mu): §7.

**Öğretmen-kararı bekleyen etiket:** \`z4-turkce-004\` — **zor adayı, öğretmen ve öğrenci verisi bekliyor.** Veride d=3 durur ama zor olduğu kesin değildir; zorluk iki yarım doğru şıktan gelir ve gerçek zorluk yalnızca öğrenci verisi ve öğretmen görüşüyle anlaşılır. \`z2-turkce-012\` ve \`z4-turkce-001\` kullanıcı kararıyla orta. Diğer 39 soru orta (d=2); hiçbiri zor hedefini doldurmak için yükseltilmedi.

## 2. Envanter (42 soru)
Dosya bilgisi (güncel metnin bulunduğu dosya) her sorunun ayrıntısındadır (§3). **Tur** = güncel şıkların yazıldığı tur. **Doğrudan tekrar / Biçim ipucu** = doğrudan tekrar sınıfı (elle) ve yüzey ölçümü (otomatik, yalnız biçim). **Kör çözüm** = ekip içi kayıt, öğretmen onayı değil.

| # | ID | Tur | Doğru şık | d / etiket | Doğrudan tekrar | Biçim ipucu | İkinci cevap riski | Kör çözüm (güncel sürüm için) | Durum | Öğretmen kararı |
|---|---|---|---|---|---|---|---|---|---|---|
${kayitlar.map(k => `| ${k.sira} | ${k.id} | ${k.tur} | ${k.dogru} | ${hucre(k.etiket)} | ${hucre(k.tekrarTur)} | ${hucre(k.biçim.length ? k.biçim.join("; ") : "yok")} | ${k.ikinciSeviye} | ${hucre(k.kor.durum.startsWith("güncel") ? "VAR (aynı sürüm)" : "YOK (çözümden sonra değişti)")} | ${k.durum}${k.id === "z4-turkce-004" ? " · ZOR ADAYI" : ""} | ☐ onay ☐ küçük düzeltme ☐ revize ☐ çıkar · etiket: ☐ orta ☐ zor ☐ kolay |`).join("\n")}

Her satırın ayrıntısı (dosya, doğru şık metni, ikinci cevap açıklaması, kör çözüm kaydı) §3'tedir.

## 3. Soru soru ayrıntı
${kayitlar.map(k => `### ${k.sira}. ${k.id} · ${k.durum}${k.id === "z4-turkce-004" ? " · ZOR ADAYI (öğretmen ve öğrenci verisi bekliyor)" : ""}
- **Güncel metin:** \`${k.sonDosya}\` (sınıf dosyası \`${k.sinifDosya}\`; tur dosyası \`${k.partiDosya}\`). Güncel şıkları içeren kör/okuma dosyaları: ${k.guncelOkumaDosyalari.length ? k.guncelOkumaDosyalari.map(f => `\`rapor/${f}\``).join(", ") : "yok (yalnız JSON)"}.
- **Doğru şık:** ${k.dogru}) ${k.dogruMetin}
- **Etiket:** ${k.etiket}
- **Aile / kurgu:** ${k.aile} — ${k.kurgu}
- **Doğrudan tekrar:** ${k.tekrarTur}. ${k.tekrarNot}${k.ortakNot ? ` (Otomatik: ${k.ortakNot}.)` : ""}
- **Biçim ipucu:** ${k.biçim.length ? k.biçim.join("; ") : "yok (otomatik yüzey ölçümü)"}
- **İkinci cevap riski:** ${KISA(k.ikinciMetin, 520)}
- **Kör çözüm kaydı:** ${k.kor.metin}
${k.acik ? `- **Açık soru (revizyon notu):** ${k.acik}\n` : ""}${k.oneri ? `- **Öneri kararı (K${k.oneri.k}, 1 Aralık 21:10):** ${k.oneri.karar}. Ayrıntı: \`r17-oneri-yan-yana.md\`. Kanonik sürüm bu dosyadaki sürümdür; öneri kanonik dosyalara uygulanmadı.\n` : ""}- **Eski dosyalar:** ${k.eskiDosyalar.length ? `⚠ ESKİ ŞIKLARLA gösteren dosya(lar): ${k.eskiDosyalar.map(f => `\`rapor/${f}\``).join(", ")} — bunlardaki şıkları güncel sanmayın.` : "eski şıklarla gösteren dosya yok."}${k.r10Ayni === false ? " r10 sürümünden farklı (r10 paketleri eski)." : k.r10Ayni ? " r10 sürümüyle aynı." : ""}
- **Öğretmen kararı:** ☐ onay ☐ küçük düzeltme ☐ revize ☐ çıkar  | etiket kanaati: ☐ kolay ☐ orta ☐ zor  | not: ________
`).join("\n")}

## 4. Öncelikli inceleme: z3-turkce-015 ve z4-turkce-010
${["z3-turkce-015", "z4-turkce-010"].map(id => { const q = QS.get(id), k = kayitlar.find(x => x.id === id); const ok = ortakDizi((q.p || "") + " " + q.q, q.o[q.a]); return `### ${id}
**Parça:** ${q.p}

**Soru:** ${q.q}

**Doğrudan tekrar ölçümü:** doğru şık parçayla en uzun ${ok.n} sözcüklük ortak diziyi paylaşıyor ("${ok.ifade}"); elle sınıf: **${k.tekrarTur}**. ${k.tekrarNot}

**Metinle sözcük köklerinin örtüşmesi (şık şık, %):** ${ortusme(q).map((v, i) => `${H[i]}${i === q.a ? "✔" : ""} ${Math.round(v * 100)}`).join(" · ")} (yüzeysel; yalnız sözcük eşleşmesi).

| Şık | Metin | Ne söylüyor / neden elenir | Cazibe |
|---|---|---|---|
${q.o.map((o, i) => `| ${H[i]}${i === q.a ? " ✔" : ""} | ${hucre(o)} | ${hucre(i === q.a ? (k.dogruNeden || q.x) : (id === "z3-turkce-015" ? CEL015 : CEL010)[o] || "")} | ${hucre(i === q.a ? "doğru" : (id === "z3-turkce-015" ? CAZ015 : CAZ010)[o] || "")} |`).join("\n")}

**Değerlendirme:** ${id === "z3-turkce-015" ? DEG015 : DEG010}
`; }).join("\n")}

## 5. z4-turkce-004 ve z4-turkce-003
**z4-turkce-004 — zor adayı, öğretmen ve öğrenci verisi bekliyor.** d=3 şu an veride duruyor; zor olduğu kesin değil. Zorluk iki yarım doğru şıktan (yalnız kültür bilgisi; yalnız sözcük dağarcığı) gelir; bu şıklar parçada yazan doğru cümlelerdir, ana düşünce değil yarım düşüncedir. İkinci cevap riski düşük–orta olarak işaretli. Güncel sürümün kör çözümü kayıtlı (r15, ekip içi); öğretmen onayı yok; öğrenci verisi yok. Etiketi ne yükseltin ne indirin, kararı öğretmen verir.

**z4-turkce-003 — zayıflatma/çürütme ayrımı korundu.** Doğru şık: "${QS.get("z4-turkce-003").o[QS.get("z4-turkce-003").a]}". Yanlış şıklardan biri: "${QS.get("z4-turkce-003").o.find(o => /çürütür/.test(o))}". Parça yalnız ilişkinin ters yönde de işleyebileceğini gösterir: bu ilk yorumu **zayıflatır**, **çürütmez** (erken maruz kalmanın etkisi de olabilir). Bu ayrım hiçbir revizyon önerisinde bozulmadı; z4-turkce-003 revizyon adayı değildir.

## 6. İçerik tekrarı: hangi sorular aynı beceriyi ölçüyor?
Aile = sorunun dayandığı kurgu (elle). **Ekip değerlendirmesi, öğretmen karar verir.** Aşağıdaki tablo ≥2 soruluk aileleri gösterir:

| Aile | Sayı | Sorular |
|---|---|---|
${tekrarAile.map(([a, L]) => `| ${a} | ${L.length} | ${L.join(", ")} |`).join("\n")}

### Nedensellik ailesi (5 soru)
| Soru | Ölçtüğü beceri | Aynı beceri mi? |
|---|---|---|
| z2-turkce-004 | Üçüncü etken (özel ders): karşılaştırmada hesaba katılmayan başka etken | **Evet**, z2-turkce-010 ve 017 ile aynı "başka etken" becerisi; kök 'güvenilmezliğin nedeni' |
| z2-turkce-010 | Aynı dönemde başka bir değişiklik (tek yön, kısmi kapama) savunmayı zayıflatır | **Evet**, aynı beceri; kök 'en çok zayıflatır' |
| z2-turkce-017 | Ortak neden (sıcak hava hem dondurmayı hem denize girmeyi artırır) çıkarımı zayıflatır | **Evet**; z2-turkce-010 ile kök de aynı ('zayıflatır') |
| z3-turkce-003 | Birliktelik ≠ neden: araştırmanın göstermediğini ayırt etme | Kısmen: nedensellik ilkesi aynı, ama 'ne söylenebilir' (okuma sınırı), karıştırıcı etken aramak değil |
| z4-turkce-003 | Ters yön (alerjik ailelerin hayvan beslememesi): zayıflatma/çürütme ayrımı | **Hayır**, ters nedensellik ayrı beceri; korundu |
Özet: z2-turkce-004, 010, 017 aynı beceriyi (üçüncü/başka etken) ölçüyor; z3-turkce-003 komşu beceri; z4-turkce-003 ayrı. En yakın çift: **z2-turkce-010 ve z2-turkce-017** (kök de aynı).

### Yazarın tutumu / eleştirilen görüş ailesi (z2-turkce-003, z2-turkce-005, z3-turkce-010, z3-turkce-016, z4-turkce-009, z4-turkce-006)
| Soru | Ölçtüğü beceri | Aynı beceri mi? |
|---|---|---|
| z2-turkce-003 | Yazar karşıt görüşü 'yetersiz' bulur (ölçütün sınırı) | **z3-turkce-010 ile aynı** ('eksik/yetersiz buluyor' kalıbı, aynı çeldirici kalıbı) |
| z3-turkce-010 | Yazar karşıt görüşü 'eksik' bulur (geçmiş örnekler göz ardı) | **z2-turkce-003 ile aynı** |
| z2-turkce-005 | Parçada karşı çıkılan görüşü seçme | **z3-turkce-016 ile aynı** (karşı çıkılan/eleştirilen ifade parçada adıyla geçer) |
| z3-turkce-016 | Eleştirilen koruma anlayışını seçme | **z2-turkce-005 ile aynı** |
| z4-turkce-009 | Benzetmeyi çözüp eleştirilen tutumu bulma | Hayır, benzetme çözme eklenir; ayrı sayılabilir |
| z4-turkce-006 | Karşı çıkışın gerekçesi | Kısmen: tutum sorusu değil, gerekçe sorusu |
Özet: bu ailede iki ikiz çift var: (z2-turkce-003, z3-turkce-010) ve (z2-turkce-005, z3-turkce-016).

### Diğer aileler
- **Tanım uygulama (3):** z2-turkce-016, z3-turkce-006, z3-turkce-011 — üçü de "tanımı bir senaryoya uygula"; kurgu çeşitli ama beceri aynı.
- **Ana düşünce (4):** z2-turkce-001, z3-turkce-015, z4-turkce-004, z4-turkce-007.
- **Koşul mantığı (2), iki görüş (2), çıkarılamaz (2), karşılaştırma (2):** yukarıdaki tabloda.
- z4-turkce-004 (iki koşulun birlikte aranması) iki görüş kurgusuna (z2-turkce-012, z3-turkce-004) yakın akrabadır; aile olarak ayrı sayıldı.
- z4-turkce-010 (veri yorumu) nedensellik kurgusuna yakın akrabadır; üç yanlış şıkkı neden-sonuç/abartı iddiasıdır.

## 7. Revizyon önerileri (en çok 5; hiçbiri uygulanmadı)
Toplu yeniden yazım yapılmadı. Her önerinin mevcut ve önerilen sürümü **yan yana**, ayrı anahtar ve ayrı kör dosyayla birlikte hazırlandı: \`r17-oneri-yan-yana.md\` (gerekçeli), \`r17-oneri-kor-inceleme.md\` (yalnız önerilen sürümler, anahtarsız), \`r17-oneri-kor-anahtar.md\` (ayrı anahtar). Kanonik soru dosyaları değişmedi; öneriler yalnızca bu dosyalarda durur. Öğretmen onaylarsa uygulanır ve yeni anahtarsız çözüm ister (eski kör çözüm kayıtları yeni sürüm için geçersiz olur).
${Object.entries(REV).map(([id, r], i) => `### ${i + 1}. ${id}
- **Sorun:** ${r.sorun}
- **Öneri:** ${r.oneri}
- **Risk / sonraki adım:** ${r.risk}
`).join("\n")}
### Revizyon notu: açık sorular (aday değil)
${Object.entries(ACIK).map(([id, n]) => `- **${id}:** ${n}`).join("\n")}

Gözlem (öneri yok): **z4-turkce-001** 'çıkarılamaz' tipinde dört yanlış şık parçadan neredeyse aynen alınmıştır (bu tipte doğal); doğru şık parçada olmayan bilgiyi taşıdığı için "parçada geçmeyeni bul" ile eşleştirmeyle de çözülebilir. Öğretmen isterse not düşer; aday sayılmadı.

## 8. Eski dosyalar uyarısı
${(() => { const esk = kayitlar.filter(k => k.eskiDosyalar.length); const r10 = kayitlar.filter(k => k.r10Ayni === false); return `**r10 sözel paketleri** (\`rapor/r10-sozel-paket-1…5.md\`) ve r11 kör dosyası şıkları güncel sürüm olarak okunmamalıdır.
- r10 sürümünden farklı olan soru sayısı: **${r10.length}** / 42 (r10 paketleri bunları eski şıklarla gösterir): ${r10.map(k => k.id).join(", ")}.
- r10 sürümüyle aynı kalan: ${kayitlar.filter(k => k.r10Ayni).map(k => k.id).join(", ") || "yok"}.
- Eski şıklarla gösteren (tam şık eşleşmesi bulunmayan) dosya bulunan sorular: ${esk.length ? esk.map(k => `${k.id} (${k.eskiDosyalar.join(", ")})`).join("; ") : "yok"}.
- Çözülen sürüm ile güncel sürüm arasındaki farklar için §2'deki 'Kör çözüm' sütununa bakın.`; })()}

## 9. Nasıl doğrulandı
\`node r17-envanter.mjs\` (bu dosyayı üretir) ve \`node r17-denetim.mjs\` (42 kimlik, doğru şık/etiket/şıkların güncel veriyle birebir eşitliği, öğretmen dosyasında sızıntı yokluğu, anahtar uyumu, sayımlar). Soru verisi bu çalışmada değişmedi (\`git diff\` cikti/ sıfır).
`;
yaz("r17-sozel-42-envanter.md", md);

// ---------- ÖĞRETMEN DOSYASI (anahtarsız)
const ogr = `# 42 sözel soru — öğretmen incelemesi (anahtarsız)

> **Bu dosyanın yerine \`r17-ogretmen-paketi.md\` kullanılır (tek güncel paket; taslak, öğrenciye yayımlanmadı).** Soru metinleri aynıdır; yeni pakette öneri sürümleri ayrı bölümdedir.

**Bu dosyada cevap, doğru şık, açıklama, zorluk etiketi ve ekip notu yoktur.** Anahtar ayrı dosyadadır (\`r17-sozel-42-anahtar.md\`); sorulara cevap vermeden önce açmayın.
Soruların hepsi **güncel sürümdür**; eski r10/r11 dosyalarındaki şıklar bu sürümle aynı olmayabilir.

Her soru için: cevabınızı işaretleyin; eminlik; doğru olabilecek ikinci şık; şıkların uzunluğu/biçimi yüzünden mi seçtiniz; parçayı birebir tekrar eden şık var mı; zorluk kanaatiniz; kararınız.

${kayitlar.map(k => { const q = QS.get(k.id); return `---

### ${k.sira}. ${k.id}

**Parça:** ${q.p}

**Soru:** ${q.q}

${q.o.map((o, i) => `${H[i]}) ${o}  `).join("\n")}

**Cevabınız:** ☐A ☐B ☐C ☐D ☐E   **Eminlik:** ☐düşük ☐orta ☐yüksek
**Başka doğru olabilecek şık (hangisi, neden):** ________
**Şıkların biçimi/uzunluğu yüzünden mi seçtiniz:** ☐evet ☐hayır
**Parçayı birebir tekrar eden şık var mı:** ☐yok ☐var: ________
**Zorluk kanaatiniz:** ☐kolay ☐orta ☐zor
**Karar:** ☐olduğu gibi onay ☐küçük düzeltme ☐revize ☐çıkar
**Not:** ________
`; }).join("\n")}`;
yaz("r17-sozel-42-ogretmen-inceleme.md", ogr);

// ---------- AYRI ANAHTAR
const key = `# 42 sözel soru — anahtar (ayrı dosya)

> **Bu anahtarın yerine \`r17-ogretmen-anahtar.md\` kullanılır (tek güncel paket; taslak, öğrenciye yayımlanmadı).**

**Öğretmen anahtarsız dosyayı (\`r17-sozel-42-ogretmen-inceleme.md\`) çözdükten sonra açsın.** Bu dosya cevap ve etiket içerir. Öğretmen onayı değildir.

| # | ID | Doğru şık | Doğru şık metni | d / etiket | Durum |
|---|---|---|---|---|---|
${kayitlar.map(k => `| ${k.sira} | ${k.id} | ${k.dogru} | ${hucre(k.dogruMetin)} | ${hucre(k.etiket)} | ${k.durum}${k.id === "z4-turkce-004" ? " · ZOR ADAYI" : ""} |`).join("\n")}

## Doğru şık açıklamaları (güncel veri)
${kayitlar.map(k => `**${k.sira}. ${k.id} (${k.dogru})** — ${QS.get(k.id).x}\n`).join("\n")}
`;
yaz("r17-sozel-42-anahtar.md", key);

fs.writeFileSync(new URL("./cikti/r17-sozel-42-envanter.json", import.meta.url), JSON.stringify({ say: SAY, digerTurkce: digerTr, revizyon: Object.keys(REV), korYok: korYokIds, kayitlar: kayitlar.map(({ romen, ...k }) => k) }, null, 1));
console.log(`42 soru · hazır ${SAY.hazir} · revizyon adayı ${SAY.rev} · kör çözümü güncel sürümle aynı ${SAY.korGuncel} · kör çözümü olmayan ${SAY.korYok}: ${korYokIds.join(" ")}`);
console.log("42 dışı Türkçe (dışarıda):", digerTr.join(" "));
console.log("tekrar aileleri:", tekrarAile.map(([a, L]) => `${a}(${L.length})`).join(" "));

