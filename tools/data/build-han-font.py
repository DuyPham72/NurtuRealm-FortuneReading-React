"""Dev-only: cut Noto Serif TC (OFL) down to the Chinese characters the app can show -> web/src/fonts/han.{woff2,css}.
The full family is 7 MB in 200 files; the pillars show 22 characters (10 stems, 12 branches). If the app ever shows
others, add them to `need`. Usage, from the repo root:
  npm i --no-save @fontsource/noto-serif-tc && pip install fonttools brotli && python tools/data/build-han-font.py
"""
import glob, os, tempfile
from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont

need = {ord(c) for c in '甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥'}
parts, left = [], set(need)
tmp = tempfile.mkdtemp()
for f in sorted(glob.glob('node_modules/@fontsource/noto-serif-tc/files/*-500-normal.woff2')):
    font = TTFont(f)
    hit = left & set(font.getBestCmap())
    if not hit:
        continue
    left -= hit
    o = subset.Options(layout_features=[], hinting=False, notdef_outline=True, drop_tables=['BASE', 'STAT', 'vhea', 'vmtx', 'GPOS', 'GSUB'])
    s = subset.Subsetter(o)
    s.populate(unicodes=hit)
    s.subset(font)
    font.flavor = None
    parts.append(os.path.join(tmp, f'{len(parts)}.ttf'))
    font.save(parts[-1])
assert not left, f'not in the font: {[chr(c) for c in left]}'
out = Merger().merge(parts)
assert need <= set(out.getBestCmap())
out.flavor = 'woff2'
out.save('web/src/fonts/han.woff2')
ranges = ','.join(f'U+{c:X}' for c in sorted(need))
with open('web/src/fonts/han.css', 'w', encoding='utf-8', newline='\n') as f:
    f.write("/* Built by tools/data/build-han-font.py: only the Chinese characters the app shows. Noto Serif TC, SIL OFL 1.1. */\n"
            "@font-face { font-family: 'Noto Serif TC'; font-weight: 500; font-display: swap; src: url(./han.woff2) format('woff2');\n"
            f"  unicode-range: {ranges}; }}\n")
print(len(need), 'characters from', len(parts), 'files,', os.path.getsize('web/src/fonts/han.woff2'), 'bytes')
