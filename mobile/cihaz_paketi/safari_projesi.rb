# Yalnız Safari'yi süren bağımsız XCUITest projesi üretir (uygulamaya ve Flutter'a bağlı değil). Kullanım: ruby safari_projesi.rb <klasör> <adres>
require 'xcodeproj'; require 'fileutils'
dizin, adres = ARGV; FileUtils.mkdir_p(dizin)
File.write("#{dizin}/SafariTesti.swift", File.read("#{__dir__}/ios/SafariTesti.swift").sub('__ADRES__', adres))
p = Xcodeproj::Project.new("#{dizin}/AkeSafari.xcodeproj")
h = p.new_target(:ui_test_bundle, 'AkeSafari', :ios, '16.4')
h.add_file_references([p.new_file('SafariTesti.swift')])
h.build_configurations.each { |k| k.build_settings.merge!('PRODUCT_BUNDLE_IDENTIFIER' => 'com.akeakademi.safaritesti', 'SWIFT_VERSION' => '5.0', 'GENERATE_INFOPLIST_FILE' => 'YES', 'TARGETED_DEVICE_FAMILY' => '1,2', 'PRODUCT_NAME' => 'AkeSafari', 'SUPPORTED_PLATFORMS' => 'iphoneos iphonesimulator') }
p.save
s = Xcodeproj::XCScheme.new; s.add_build_target(h); s.add_test_target(h); s.save_as(p.path, 'AkeSafari', true)
