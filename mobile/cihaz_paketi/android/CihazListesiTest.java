package com.akeakademi.ake_akademi;

import androidx.test.rule.ActivityTestRule;
import dev.flutter.plugins.integration_test.FlutterTestRunner;
import org.junit.Rule;
import org.junit.runner.RunWith;

/** integration_test/cihaz_listesi_test.dart'ı Instrumentation içinde çalıştırır (Firebase Test Lab ve adb aynı sınıfı kullanır). */
@RunWith(FlutterTestRunner.class)
public class CihazListesiTest {
  static { CihazSurucusu.baslat(); }

  @Rule
  public ActivityTestRule<MainActivity> kural = new ActivityTestRule<>(MainActivity.class, true, false);
}
