# Yalnız Safari'yi süren bağımsız XCUITest projesi üretir (uygulamaya ve Flutter'a bağlı değil). Kullanım: ruby safari_projesi.rb <klasör> <adres>
require 'xcodeproj'; require 'fileutils'
dizin, adres = ARGV; FileUtils.mkdir_p(dizin)
File.write("#{dizin}/SafariTesti.swift", File.read("#{__dir__}/ios/SafariTesti.swift").sub('__ADRES__', adres))
p = Xcodeproj::Project.new("#{dizin}/AkeSafari.xcodeproj")
ortak = { 'SWIFT_VERSION' => '5.0', 'GENERATE_INFOPLIST_FILE' => 'YES', 'TARGETED_DEVICE_FAMILY' => '1,2', 'SUPPORTED_PLATFORMS' => 'iphoneos iphonesimulator',
  'ENABLE_DEBUG_DYLIB' => 'NO', 'DEBUG_INFORMATION_FORMAT' => 'dwarf' }   # yeniden imzalanacak pakette fazladan .debug.dylib ve PlugIns/*.dSYM olmasın (BrowserStack f410c260, 468f7f85: App Install Failed)
# Boş hedef uygulama: Test Lab, arayüz testinin paketinde UITargetAppPath ister (BosUygulama.swift)
FileUtils.cp("#{__dir__}/ios/BosUygulama.swift", dizin)
b = p.new_target(:application, 'AkeBos', :ios, '16.4')
b.add_file_references([p.new_file('BosUygulama.swift')])
b.build_configurations.each { |k| k.build_settings.merge!(ortak.merge('PRODUCT_BUNDLE_IDENTIFIER' => 'com.akeakademi.safaribos', 'PRODUCT_NAME' => 'AkeBos', 'INFOPLIST_KEY_UILaunchScreen_Generation' => 'YES', 'MARKETING_VERSION' => '1.0', 'CURRENT_PROJECT_VERSION' => '1')); k.build_settings.delete('ASSETCATALOG_COMPILER_APPICON_NAME'); k.build_settings.delete('ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME') }
h = p.new_target(:ui_test_bundle, 'AkeSafari', :ios, '16.4')
h.add_file_references([p.new_file('SafariTesti.swift')]); h.add_dependency(b)
h.build_configurations.each { |k| k.build_settings.merge!(ortak.merge('PRODUCT_BUNDLE_IDENTIFIER' => 'com.akeakademi.safaritesti', 'PRODUCT_NAME' => 'AkeSafari', 'TEST_TARGET_NAME' => 'AkeBos')) }
p.save
s = Xcodeproj::XCScheme.new; s.add_build_target(b); s.add_build_target(h); s.add_test_target(h); s.set_launch_target(b); s.save_as(p.path, 'AkeSafari', true)
