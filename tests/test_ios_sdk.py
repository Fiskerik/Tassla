import plistlib
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path


class IosSdkTest(unittest.TestCase):
    def verify(self, folder):
        script = Path(__file__).resolve().parents[1] / 'tools' / 'verify-ios-sdk.py'
        return subprocess.run([sys.executable, script, folder], capture_output=True, text=True)

    def test_signed_app_metadata(self):
        for sdk, accepted in [('iphoneos26.5', False), ('iphoneos27.2', True),
                              ('iphoneos28.0', True), ('iphonesimulator27.2', False), ('', False)]:
            with self.subTest(sdk=sdk), tempfile.TemporaryDirectory() as folder:
                with zipfile.ZipFile(Path(folder) / 'Tassla.ipa', 'w') as archive:
                    info = {'DTSDKName': sdk} if sdk else {}
                    archive.writestr('Payload/Tassla.app/Info.plist', plistlib.dumps(info, fmt=plistlib.FMT_BINARY))
                    archive.writestr('Payload/Tassla.app/PlugIns/Widget.appex/Info.plist', plistlib.dumps({}))
                result = self.verify(folder)
                self.assertEqual(result.returncode == 0, accepted, result.stderr)
                if not accepted:
                    self.assertIn('iOS 27 SDK', result.stderr)

    def test_missing_archive(self):
        with tempfile.TemporaryDirectory() as folder:
            result = self.verify(folder)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn('Missing iOS archive', result.stderr)
