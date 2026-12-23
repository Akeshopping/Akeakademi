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
android { defaultConfig { testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner" } }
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
    subprocess.run(['ruby', '-e', '''
require 'xcodeproj'
p = Xcodeproj::Project.open('ios/Runner.xcodeproj')
h = p.targets.find { |x| x.name == 'RunnerTests' } or abort 'RunnerTests hedefi yok'
h.source_build_phase.files.to_a.each { |f| f.remove_from_project }
g = p.main_group['RunnerTests'] || p.main_group.new_group('RunnerTests', 'RunnerTests')
h.add_file_references([g.new_file('RunnerTests.m')])
h.build_configurations.each { |k| k.build_settings['CLANG_ENABLE_MODULES'] = 'YES' }
p.save
'''], cwd=mob, check=True)


{'android': android, 'ios': ios}[sys.argv[1]]()
print('cihaz testi yerleştirildi:', sys.argv[1])
