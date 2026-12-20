"""Check the signed iOS application inside a Codemagic IPA before publishing."""
import plistlib
import re
import sys
import zipfile
from pathlib import Path


def verify_ipa(path):
    with zipfile.ZipFile(path) as ipa:
        plists = [name for name in ipa.namelist()
                  if re.fullmatch(r'Payload/[^/]+\.app/Info\.plist', name)]
        if len(plists) != 1:
            raise ValueError(f'{path.name}: expected one top-level application')
        info = plistlib.loads(ipa.read(plists[0]))
    sdk = info.get('DTSDKName', '')
    match = re.fullmatch(r'iphoneos(\d+)(?:\.\d+)*', sdk)
    if not match or int(match[1]) < 27:
        raise ValueError(f'{path.name}: iOS 27 SDK or later required, got {sdk!r}')
    print(f"{path.name} · build {info.get('CFBundleVersion')} · {sdk} · Xcode {info.get('DTXcode')}")


if __name__ == '__main__':
    files = sorted(Path(sys.argv[1]).glob('*.ipa'))
    if not files:
        raise SystemExit('Missing iOS archive')
    for file in files:
        verify_ipa(file)
