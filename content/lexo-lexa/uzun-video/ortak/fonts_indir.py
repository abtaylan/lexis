# CJK fontlarini indirir (git'e girmez, ~38 MB). Kullanim: python fonts_indir.py <engine/fonts klasoru>
import sys, urllib.request, os
d = sys.argv[1] if len(sys.argv) > 1 else '../ornek-s10e01/engine/fonts'
for n in ('SC', 'JP', 'KR'):
    out = os.path.join(d, f'NotoSans{n}.ttf')
    if os.path.exists(out): continue
    urllib.request.urlretrieve(f'https://github.com/google/fonts/raw/main/ofl/notosans{n.lower()}/NotoSans{n}%5Bwght%5D.ttf', out)
    print('indirildi', out)
