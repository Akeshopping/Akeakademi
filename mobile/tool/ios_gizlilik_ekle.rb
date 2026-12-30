# PrivacyInfo.xcprivacy dosyasını Runner hedefinin kaynaklarına ekler (yalnız mağaza arşivi). Kullanım: ruby tool/ios_gizlilik_ekle.rb
require 'xcodeproj'
p = Xcodeproj::Project.open('ios/Runner.xcodeproj'); h = p.targets.find { |t| t.name == 'Runner' }; g = p.main_group['Runner']
unless g.files.any? { |f| f.path == 'PrivacyInfo.xcprivacy' }
  h.add_resources([g.new_reference('PrivacyInfo.xcprivacy')])
end
h.build_configurations.each { |c| c.build_settings['TARGETED_DEVICE_FAMILY'] = '1,2' }
p.save; puts "eklendi · paket kimliği #{h.build_configurations.first.build_settings['PRODUCT_BUNDLE_IDENTIFIER']}"
