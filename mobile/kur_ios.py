#!/usr/bin/env python3
"""iOS simgesi ve mağazanın istediği Info.plist alanları (kur.sh çağırır). flutter create'in varsayılan Flutter simgesi kalırsa App Store reddeder."""
import json, pathlib, plistlib, shutil
kok = pathlib.Path(__file__).resolve().parent
kos = kok / 'ios/Runner'
if not kos.exists():
    print('ios/ yok, atlandı'); raise SystemExit(0)
s = kos / 'Assets.xcassets/AppIcon.appiconset'
for f in s.glob('*.png'):
    f.unlink()
shutil.copy2(kok / 'assets/simge/ios-1024.png', s / 'ake-1024.png')
(s / 'Contents.json').write_text(json.dumps({'images': [{'filename': 'ake-1024.png', 'idiom': 'universal', 'platform': 'ios', 'size': '1024x1024'}], 'info': {'author': 'xcode', 'version': 1}}), encoding='utf-8')
p = kos / 'Info.plist'
d = plistlib.loads(p.read_bytes())
d['ITSAppUsesNonExemptEncryption'] = False      # yalnız işletim sisteminin HTTPS'i
d['CFBundleDevelopmentRegion'] = 'tr'
d['CFBundleLocalizations'] = ['tr']
p.write_bytes(plistlib.dumps(d, sort_keys=False))
# Gizlilik bildirimi: toplanan veri türleri /gizlilik/ sayfası ve docs/magaza/veri-beyani.md ile aynıdır. Takip yok.
def tur(ad, bagli=True):
    return {'NSPrivacyCollectedDataType': 'NSPrivacyCollectedDataType' + ad, 'NSPrivacyCollectedDataTypeLinked': bagli, 'NSPrivacyCollectedDataTypeTracking': False, 'NSPrivacyCollectedDataTypePurposes': ['NSPrivacyCollectedDataTypePurposeAppFunctionality']}
(kos / 'PrivacyInfo.xcprivacy').write_bytes(plistlib.dumps({'NSPrivacyTracking': False, 'NSPrivacyTrackingDomains': [], 'NSPrivacyAccessedAPITypes': [],
    'NSPrivacyCollectedDataTypes': [tur('EmailAddress'), tur('Name'), tur('UserID'), tur('ProductInteraction'), tur('OtherUserContent'), tur('PurchaseHistory')]}, sort_keys=False))
print('iOS simgesi, Info.plist ve gizlilik bildirimi uygulandı.')
