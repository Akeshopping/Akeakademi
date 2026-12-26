import XCTest

/// Gerçek Safari'de cihaz testi sayfasını açar; döndürme ve arka plana alma hareketlerini cihaz üzerinde yapar. Native uygulama testinden ayrıdır.
final class SafariTesti: XCTestCase {
  static let adres = "__ADRES__"

  func testSafari() throws {
    continueAfterFailure = false
    let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
    XCUIDevice.shared.orientation = .portrait
    XCUIDevice.shared.system.open(URL(string: Self.adres)!)
    if !safari.wait(for: .runningForeground, timeout: 90) { XCUIDevice.shared.system.open(URL(string: Self.adres)!) }   // yavaş açılan cihazda istek bir kez yinelenir
    XCTAssertTrue(safari.wait(for: .runningForeground, timeout: 120), "Safari açılmadı")
    for ad in ["Continue", "Devam", "Open", "Aç", "Close", "Kapat"] {
      // Adres çubuğundaki "yüklemeyi durdur" düğmesinin adı da "Close"dur ve sayfa yüklenince kaybolur: ona dokunulmaz (koşu 51684777122)
      let d = safari.buttons.matching(NSPredicate(format: "label == %@ AND identifier != 'StopButton'", ad)).firstMatch
      if d.exists && d.isHittable { d.tap() }
    }
    print("AKE_ORTAM|cihaz=\(UIDevice.current.model) \(UIDevice.current.systemName) \(UIDevice.current.systemVersion) ekran=\(UIScreen.main.bounds.size)")

    func gorunur(_ metin: String) -> Bool { safari.webViews.staticTexts.containing(NSPredicate(format: "label CONTAINS %@", metin)).firstMatch.exists }
    let sonuc = safari.webViews.staticTexts.containing(NSPredicate(format: "label CONTAINS 'CIHAZ_SONUC'")).firstMatch
    var dondu = false, arka = false, bolum = 0, yuklendi = false, deneme = 1, sonAcma = Date()
    let bitis = Date().addingTimeInterval(900)
    while Date() < bitis && !sonuc.exists {
      if !yuklendi { yuklendi = gorunur("Cihaz testi") || gorunur("Hazırlanıyor") }
      if !yuklendi && deneme < 5 && Date().timeIntervalSince(sonAcma) > 30 {   // Safari ilk açılışta adres isteğini düşürebiliyor (koşu 51482183960)
        deneme += 1; sonAcma = Date(); print("AKE_SAFARI|adres yeniden açıldı (\(deneme))"); XCUIDevice.shared.system.open(URL(string: Self.adres)!)
      }
      if !dondu && gorunur("yan çevir") { dondu = true; XCUIDevice.shared.orientation = .landscapeLeft; sleep(3); resim(safari, "safari-yatay") }
      if !arka && gorunur("Ana ekrana dön") { arka = true; XCUIDevice.shared.press(.home); sleep(6); safari.activate(); sleep(2) }
      bolum += 1
      if bolum % 12 == 1 { resim(safari, "safari-\(bolum / 12)") }
      sleep(1)
    }
    let bitti = sonuc.exists
    XCUIDevice.shared.orientation = .portrait   // dönerken öğeler bir an kaybolur: sonuç önce okunur
    sleep(4)
    XCTAssertTrue(bitti && sonuc.waitForExistence(timeout: 60), "cihaz testi 15 dakikada bitmedi")
    let satirlar = safari.webViews.staticTexts.allElementsBoundByIndex.map { $0.label }.filter { $0.contains("KALDI ·") || $0.contains("GEÇTİ ·") || $0.contains("YAPILMADI ·") || $0.contains("CIHAZ_SONUC") }
    satirlar.forEach { print("AKE_SAFARI|\($0)") }
    let ek = XCTAttachment(string: satirlar.joined(separator: "\n")); ek.name = "safari-sonuc"; ek.lifetime = .keepAlways; add(ek)
    resim(safari, "safari-sonuc")
    XCTAssertTrue(sonuc.label.contains("kaldi=0"), sonuc.label)
  }

  private func resim(_ u: XCUIApplication, _ ad: String) { let e = XCTAttachment(data: u.screenshot().pngRepresentation + Data("AKE_AD|\(ad)".utf8), uniformTypeIdentifier: "public.png"); e.name = ad; e.lifetime = .keepAlways; add(e) }
}
