// integration_test/cihaz_listesi_test.dart'ı XCTest içinde çalıştırır (Firebase Test Lab aynı paketi kullanır).
@import XCTest;
@import integration_test;

INTEGRATION_TEST_IOS_RUNNER(RunnerTests)

// Gerçek iPhone'da Dart'ın print çıktısı xcodebuild günlüğüne düşmeyebilir. Test sonuçları uygulamanın geçici klasöründeki dosyadan okunup burada bir kez daha standart çıktıya yazılır (sınıf adı bilerek sonda sıralanır).
@interface ZAkeGunluk : XCTestCase
@end
@implementation ZAkeGunluk
- (void)testSonuclariYaz {
  NSString *s = [NSString stringWithContentsOfFile:[NSTemporaryDirectory() stringByAppendingPathComponent:@"ake_sonuc.txt"] encoding:NSUTF8StringEncoding error:nil];
  for (NSString *l in [s componentsSeparatedByString:@"\n"]) { if (l.length) printf("%s\n", l.UTF8String); }
  fflush(stdout);
}
@end
