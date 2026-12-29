#!/usr/bin/env python3
"""kur.sh'nin ürettiği android/ ve ios/ klasörlerine cihaz testi dosyalarını yerleştirir. Uygulamanın kendi koduna ve yayın derlemesine dokunmaz (yalnız test hedefleri).
Kullanım: cd mobile && ./kur.sh && python3 cihaz_paketi/hazirla.py android|ios"""
import pathlib, shutil, subprocess, sys

kok = pathlib.Path(__file__).resolve().parent
mob = kok.parent


def android():
    d = mob / 'android/app/src/androidTest/java/com/akeakademi/ake_akademi'
    d.mkdir(parents=True, exist_ok=True)
    for f in (kok / 'android').glob('*.java'):
        shutil.copy(f, d / f.name)
    g = mob / 'android/app/build.gradle.kts'
    s = g.read_text(encoding='utf-8')
    if 'AKE: cihaz testi' not in s:
        s += '''
// AKE: cihaz testi (yalnız androidTest; yayın derlemesine girmez)
// integration_test eklentisi eski androidx.test sürümlerini (runner 1.3.0) sabitliyor; onlar Android 12+ hedefinde çalışmaz. Yalnız bu test derlemesinde yenisi zorlanır.
configurations.all { resolutionStrategy { force("androidx.test:runner:1.6.2", "androidx.test:rules:1.6.1", "androidx.test:core:1.6.1", "androidx.test:monitor:1.7.2", "androidx.test.espresso:espresso-core:3.6.1", "androidx.test.espresso:espresso-idling-resource:3.6.1") } }
android { defaultConfig { testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner" }; testBuildType = System.getenv("AKE_KIP") ?: "debug" }
dependencies {
    androidTestImplementation("androidx.test:runner:1.6.2")
    androidTestImplementation("androidx.test:rules:1.6.1")
    androidTestImplementation("androidx.test.espresso:espresso-core:3.6.1")
}
'''
        g.write_text(s, encoding='utf-8')


def ios():
    t = mob / 'ios/RunnerTests'
    shutil.copy(kok / 'ios/RunnerTests.m', t / 'RunnerTests.m')
    # Sesli okuma eklentisi (flutter_tts) Swift ile yazılı: test hedefinde hiç Swift dosyası yoksa bağlayıcı Swift uyumluluk kitaplığını bulamıyor (PR #124, gerçek cihaz paketi)
    (t / 'SwiftBag.swift').write_text('import Foundation\n', encoding='utf-8')
    subprocess.run(['ruby', '-e', '''
require 'xcodeproj'
p = Xcodeproj::Project.open('ios/Runner.xcodeproj')
h = p.targets.find { |x| x.name == 'RunnerTests' } or abort 'RunnerTests hedefi yok'
h.source_build_phase.files.to_a.each { |f| f.remove_from_project }
g = p.main_group['RunnerTests'] || p.main_group.new_group('RunnerTests', 'RunnerTests')
h.add_file_references([g.new_file('RunnerTests.m'), g.new_file('SwiftBag.swift')])
h.build_configurations.each { |k| k.build_settings['CLANG_ENABLE_MODULES'] = 'YES'; k.build_settings['SWIFT_VERSION'] = '5.0' }
p.save
'''], cwd=mob, check=True)


{'android': android, 'ios': ios}[sys.argv[1]]()
print('cihaz testi yerleştirildi:', sys.argv[1])
