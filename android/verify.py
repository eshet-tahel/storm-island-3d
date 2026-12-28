from pathlib import Path
from zipfile import ZipFile
import xml.etree.ElementTree as ET

package = 'com.eshettahel.stormisland3d'
badging = Path('badging.txt').read_text()
assert f"name='{package}' versionCode='1' versionName='1.0.0'" in badging
assert "targetSdkVersion:'36'" in badging and "sdkVersion:'28'" in badging
a = '{http://schemas.android.com/apk/res/android}'
root = ET.parse('manifest.xml').getroot()
assert root.get('package') == package
assert root.get(a+'versionCode') == '1' and root.get(a+'versionName') == '1.0.0'
sdk = root.find('uses-sdk')
assert sdk.get(a+'targetSdkVersion') == '36' and sdk.get(a+'minSdkVersion') == '28'
assert {e.get(a+'name') for e in root.findall('uses-permission')} == {'android.permission.INTERNET'}
assert root.find('application').get(a+'debuggable') != 'true'
files = list(Path('web').glob('*')) + [Path('android/app/src/main/assets/hooks.js')]
for path, prefix in [('apk/storm-debug.apk',''), ('aab/storm-unsigned.aab','base/')]:
    with ZipFile(path) as z:
        assert z.testzip() is None
        if prefix:
            assert not any(name.upper().endswith(('.RSA','.DSA','.EC','.SF')) for name in z.namelist())
        for file in files:
            assert z.read(prefix+'assets/'+file.name) == file.read_bytes(), file
        print(path, package, '1.0.0', len(files), 'assets verified')
