// integration_test/cihaz_listesi_test.dart'ı XCTest içinde çalıştırır (Firebase Test Lab aynı paketi kullanır).
@import XCTest;
@import UIKit;
@import integration_test;

// Dart testleri tek bir XCTest yönteminin İÇİNDE koşar. Hazır INTEGRATION_TEST_IOS_RUNNER makrosu hepsini "hazırlık" aşamasında koşturuyor; XCTest o aşamayı 480 saniyede kesiyor
// ve liste uzayınca son maddeler hiç koşmuyordu (iPad simülatörü, PR #124: C1–C4). Düşen her madde ayrı satır yazılır (tool/cihaz_ozet.py okur) ve XCTest'i düşürür.
@interface RunnerTests : XCTestCase
@end
@implementation RunnerTests
- (void)testCihazListesi {
  __block NSUInteger n = 0;
  [[[FLTIntegrationTestRunner alloc] init] testIntegrationTestWithResults:^(SEL ad, BOOL gecti, NSString *neden) {
    n++;
    if (gecti) return;
    printf("Test Case '-[RunnerTests %s]' failed\n", NSStringFromSelector(ad).UTF8String); fflush(stdout);
    XCTFail(@"%@: %@", NSStringFromSelector(ad), neden);
  }];
  XCTAssertGreaterThan(n, 0u, @"hiçbir Dart testi koşmadı");
}
@end

// Uygulama içi yardımcı: Dart testinin dosyayla istediği işleri yapar (ake_iste_<no> → ake_yanit_<no>, uygulamanın geçici klasörü). Yalnız test paketindedir; uygulamaya girmez.
// "gir" ve "sil", iOS klavyesinin kullandığı girişin aynısını çağırır (UIKeyInput insertText / deleteBackward): yazı uygulamaya gerçek yoldan ulaşır. Ekrandaki klavyenin tuşuna basılmaz.
// Yapılamayan iş "YAPILMADI ..." döner.
static UIWindow *AkePencere(void) {
  for (UIScene *s in UIApplication.sharedApplication.connectedScenes)
    if ([s isKindOfClass:UIWindowScene.class]) for (UIWindow *w in ((UIWindowScene *)s).windows) if (w.isKeyWindow) return w;
  return nil;
}
static UIView *AkeOdak(UIView *v) {
  if (v.isFirstResponder) return v;
  for (UIView *a in v.subviews) { UIView *o = AkeOdak(a); if (o) return o; }
  return nil;
}
static NSString *AkeGoruntu(NSString *ad) {
  UIWindow *w = AkePencere(); if (!w) return @"YAPILMADI pencere yok";
  UIImage *g = [[[UIGraphicsImageRenderer alloc] initWithSize:w.bounds.size] imageWithActions:^(UIGraphicsImageRendererContext *c) { [w drawViewHierarchyInRect:w.bounds afterScreenUpdates:YES]; }];
  NSString *d = [NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES).firstObject stringByAppendingPathComponent:@"ake"];
  [NSFileManager.defaultManager createDirectoryAtPath:d withIntermediateDirectories:YES attributes:nil error:nil];
  return [UIImagePNGRepresentation(g) writeToFile:[d stringByAppendingPathComponent:[ad stringByAppendingString:@".png"]] atomically:YES] ? @"tamam" : @"YAPILMADI görüntü yazılamadı";
}
static void AkeYaz(NSArray<NSString *> *harfler, NSUInteger i, void (^bitti)(NSString *)) {
  if (i >= harfler.count) { bitti(@"tamam"); return; }
  UIView *o = AkeOdak(AkePencere());
  if (![o conformsToProtocol:@protocol(UIKeyInput)]) { bitti(@"YAPILMADI odakta yazı alanı yok"); return; }
  if (harfler[i].length) [(id<UIKeyInput>)o insertText:harfler[i]]; else [(id<UIKeyInput>)o deleteBackward];
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 80 * NSEC_PER_MSEC), dispatch_get_main_queue(), ^{ AkeYaz(harfler, i + 1, bitti); });
}
static void AkePaylasim(int kalan, void (^bitti)(NSString *)) {
  UIViewController *p = AkePencere().rootViewController.presentedViewController;
  if (![p isKindOfClass:UIActivityViewController.class]) {
    if (!kalan) { bitti(@"ACILMADI"); return; }
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 500 * NSEC_PER_MSEC), dispatch_get_main_queue(), ^{ AkePaylasim(kalan - 1, bitti); });
    return;
  }
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 2 * NSEC_PER_SEC), dispatch_get_main_queue(), ^{
    AkeGoruntu(@"B6-paylasim-penceresi");
    [p dismissViewControllerAnimated:NO completion:^{ bitti(@"ACILDI UIActivityViewController"); }];
  });
}
static void AkeYap(NSString *k, void (^bitti)(NSString *)) {
  NSRange b = [k rangeOfString:@"|"];
  NSString *is = b.length ? [k substringToIndex:b.location] : k, *d = b.length ? [k substringFromIndex:b.location + 1] : @"";
  if ([is isEqual:@"cihaz"]) {
    BOOL sanal = NSProcessInfo.processInfo.environment[@"SIMULATOR_UDID"] != nil;
    bitti([NSString stringWithFormat:@"%@ %@ iOS %@", sanal ? @"SIMULATOR" : @"FIZIKSEL", UIDevice.currentDevice.model, UIDevice.currentDevice.systemVersion]);
  } else if ([is isEqual:@"ekran"]) {
    bitti(AkeGoruntu(d));
  } else if ([is isEqual:@"paylasim"]) {
    AkePaylasim(40, bitti);
  } else if ([is isEqual:@"gir"] || [is isEqual:@"sil"]) {
    NSMutableArray<NSString *> *h = [NSMutableArray array];
    if ([is isEqual:@"sil"]) {
      for (int i = 0; i < d.intValue; i++) [h addObject:@""];
      UIView *o = AkeOdak(AkePencere());
      if ([o conformsToProtocol:@protocol(UITextInput)]) { id<UITextInput> t = (id<UITextInput>)o; t.selectedTextRange = [t textRangeFromPosition:t.endOfDocument toPosition:t.endOfDocument]; }
    } else {
      [d enumerateSubstringsInRange:NSMakeRange(0, d.length) options:NSStringEnumerationByComposedCharacterSequences usingBlock:^(NSString *s, NSRange r, NSRange c, BOOL *dur) { [h addObject:s]; }];
    }
    AkeYaz(h, 0, bitti);
  } else {
    bitti([@"YAPILMADI bilinmeyen iş " stringByAppendingString:k]);
  }
}
static void AkeBak(void) {
  NSString *t = NSTemporaryDirectory();
  for (NSString *f in [NSFileManager.defaultManager contentsOfDirectoryAtPath:t error:nil]) {
    if (![f hasPrefix:@"ake_iste_"]) continue;
    NSString *yol = [t stringByAppendingPathComponent:f], *k = [NSString stringWithContentsOfFile:yol encoding:NSUTF8StringEncoding error:nil], *no = [f substringFromIndex:9];
    [NSFileManager.defaultManager removeItemAtPath:yol error:nil];
    AkeYap(k ?: @"", ^(NSString *y) {
      NSLog(@"AKE_SURUCU: %@ -> %@", k, y);
      [y writeToFile:[t stringByAppendingPathComponent:[@"ake_yanit_" stringByAppendingString:no]] atomically:YES encoding:NSUTF8StringEncoding error:nil];
    });
  }
}
__attribute__((constructor)) static void AkeBaslat(void) {
  dispatch_async(dispatch_get_main_queue(), ^{ [NSTimer scheduledTimerWithTimeInterval:0.1 repeats:YES block:^(NSTimer *t) { AkeBak(); }]; });
}

// Gerçek iPhone'da Dart'ın print çıktısı xcodebuild günlüğüne düşmeyebilir. Test sonuçları uygulamanın geçici klasöründeki dosyadan okunup burada bir kez daha standart çıktıya yazılır (sınıf adı bilerek sonda sıralanır).
@interface ZAkeGunluk : XCTestCase
@end
@implementation ZAkeGunluk
- (void)testSonuclariYaz {
  NSString *s = [NSString stringWithContentsOfFile:[NSTemporaryDirectory() stringByAppendingPathComponent:@"ake_sonuc.txt"] encoding:NSUTF8StringEncoding error:nil];
  for (NSString *l in [s componentsSeparatedByString:@"\n"]) { if (l.length) printf("%s\n", l.UTF8String); }
  fflush(stdout);
  // Ekran görüntüleri sonuç paketine eklenir; sonlarına adları yazılır (tool/xcresult_goruntu.py okur).
  NSString *d = [NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES).firstObject stringByAppendingPathComponent:@"ake"];
  for (NSString *f in [NSFileManager.defaultManager contentsOfDirectoryAtPath:d error:nil]) {
    NSMutableData *v = [NSMutableData dataWithContentsOfFile:[d stringByAppendingPathComponent:f]]; if (!v) continue;
    [v appendData:[[@"AKE_AD|" stringByAppendingString:f.stringByDeletingPathExtension] dataUsingEncoding:NSUTF8StringEncoding]];
    XCTAttachment *e = [XCTAttachment attachmentWithData:v uniformTypeIdentifier:@"public.png"]; e.name = f; e.lifetime = XCTAttachmentLifetimeKeepAlways; [self addAttachment:e];
  }
}
@end
