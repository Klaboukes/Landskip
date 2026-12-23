"""Makes the font Landskip Brush from the painted letters: python tools/letters.py [folder of the pictures]

letters.html?save=1 paints the letters (letters.js) and the server puts them in SHOTS, or in
<temp>/painted-world-shots; this traces their paint, gives them their room beside one another, and writes
fonts/LandskipBrush-Regular.ttf, to install, and .woff2, for pages. Needs fonttools, brotli, numpy, scipy and
scikit-image. The page itself needs none of it: it loads the font as it stands in fonts/.
"""
import glob
import os
import re
import sys
import tempfile
import unicodedata
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import newTable
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
from skimage.measure import approximate_polygon, find_contours

NAME, VERSION = 'Landskip Brush', '1.000'
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.environ.get('SHOTS') or os.path.join(tempfile.gettempdir(), 'painted-world-shots')
if len(sys.argv) > 1:
    SHOTS = sys.argv[1]
WIDE, LEFT, UNDER, SIZE = 120, 20, 32, 1024  # as in letters.html
UNIT = 10 * WIDE / SIZE  # of the font (1000 to the em) in a pixel
SMALL, CAPITAL, TALL = 460, 680, 750

# how fine the paint is followed, in pixels of the picture; and the smallest speck or gap that is kept, in units squared
SOFT, NEAR, SPECK = 1.2, 1.1, 60

# the FURROWS the bristles leave in the paint: from which shade on (1: paint without a shadow) they are cut out of the
# letter, how gradually, and how far inside its edge
SHADE, OVER, INSIDE = 0.86, 0.16, 7

# ROOM: between two upright strokes; a hollow counts no deeper than DEEP; CLOSE: the least there is between any two
ROOM, DEEP, CLOSE = 142, 170, 55


class Letter:
    """one painted letter: its outlines, and how far its paint reaches left and right in each row of ten units"""

    def __init__(self, path):
        # only the part with paint on it, and a rim for the softening
        picture = Image.open(path).convert('RGBA')
        left, top, right, foot = picture.getchannel('A').getbbox()
        rim = 12
        colour = np.asarray(picture.crop((left, top, right, foot)), np.float32) / 255
        colour = np.pad(colour, ((rim, rim), (rim, rim), (0, 0)))
        paint, shade = colour[:, :, 3], colour[:, :, 0] / 0.5
        deep = distance_transform_edt(paint > 0.5) > INSIDE
        paint = paint * (1 - np.clip((SHADE - shade) / OVER, 0, 1) * deep)
        paint = gaussian_filter(paint, SOFT)
        self.outlines = []
        for line in find_contours(paint, 0.5):
            points = approximate_polygon(line, NEAR)[:-1]
            if len(points) < 4:
                continue
            x = (points[:, 1] - rim + left) * UNIT - LEFT * 10
            y = (SIZE - (points[:, 0] - rim + top)) * UNIT - UNDER * 10
            area = np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y) / 2
            if abs(area) >= SPECK:
                self.outlines.append((area, np.stack([x, y], 1)))
        # paint runs with the clock, gaps against it: the largest outline is paint
        if max(self.outlines, key=lambda one: abs(one[0]))[0] > 0:
            self.outlines = [(-area, points[::-1]) for area, points in self.outlines]
        every = np.concatenate([points for _, points in self.outlines])
        self.x0, self.y0 = every.min(0)
        self.x1, self.y1 = every.max(0)
        self.rows = {}
        for _, points in self.outlines:
            for (xa, ya), (xb, yb) in zip(points, np.roll(points, -1, 0)):
                for row in range(int(min(ya, yb) // 10), int(max(ya, yb) // 10) + 1):
                    low, high = self.rows.get(row, (1e9, -1e9))
                    self.rows[row] = (min(low, xa, xb), max(high, xa, xb))

    def shift(self, by):
        self.outlines = [(area, points + [by, 0]) for area, points in self.outlines]
        self.rows = {row: (low + by, high + by) for row, (low, high) in self.rows.items()}
        self.x0 += by
        self.x1 += by

    def glyph(self):
        """the corners of the outline are the handles of its curves, so that it runs smoothly past them"""
        pen = TTGlyphPen(None)
        for _, points in self.outlines:
            pen.qCurveTo(*[(round(x), round(y)) for x, y in points], None)
            pen.closePath()
        return pen.glyph()


def hollow(letter, side):
    """how far on average the paint stands back from its own edge at that side, between the line and its top"""
    rows = range(max(0, int(letter.y0 // 10)), int(min(letter.y1, CAPITAL) // 10) + 1)
    if not len(rows):
        rows = range(int(letter.y0 // 10), int(letter.y1 // 10) + 1)
    if side:
        return np.mean([min(DEEP * .5, letter.x1 - letter.rows.get(row, (0, -1e9))[1]) for row in rows])
    return np.mean([min(DEEP * .5, letter.rows.get(row, (1e9, 0))[0] - letter.x0) for row in rows])


def between(a, wide, b):
    """the room between two letters set side by side, and the least there is"""
    rows = [row for row in a.rows if row in b.rows]
    if len(rows) < 3:
        return None
    gaps = [b.rows[row][0] + wide - a.rows[row][1] for row in rows]
    # a slanting hollow is closed by the rows next to it as well
    return np.mean([min(gap, DEEP * 1.5) for gap in gaps]), min(gaps)


def make():
    files = {}
    for path in glob.glob(os.path.join(SHOTS, 'letter-*.jpg')):
        code, turn = re.search(r'letter-([0-9a-f]+)-(\d)\.jpg$', path).groups()
        files[int(code, 16), int(turn)] = path
    # traced side by side, on half of the cores at most
    with ProcessPoolExecutor(max(1, min(6, (os.cpu_count() or 2) // 2))) as hands:
        letters = dict(zip(files, hands.map(Letter, files.values(), chunksize=12)))
    if not letters:
        sys.exit(f'No letters in {SHOTS}: open tools/letters.html?save=1 on tools/serve.py first')

    glyphs, metrics, cmap = {}, {}, {}
    order = ['.notdef', 'space']
    marks = {code for code, turn in letters if unicodedata.combining(chr(code))}
    glyph_name = lambda code: 'uni%04X' % code
    wide = {}

    pen = TTGlyphPen(None)
    for box in ([(60, 0), (60, 680), (440, 680), (440, 0)], [(120, 60), (380, 60), (380, 620), (120, 620)]):
        pen.moveTo(box[0])
        for point in box[1:]:
            pen.lineTo(point)
        pen.closePath()
    glyphs['.notdef'], metrics['.notdef'] = pen.glyph(), (500, 60)
    glyphs['space'], metrics['space'] = TTGlyphPen(None).glyph(), (240, 0)
    cmap[0x20] = cmap[0xa0] = 'space'

    for (code, turn), letter in sorted(letters.items()):
        name = glyph_name(code) + ('.alt' if turn else '')
        if code in marks:
            if turn:
                continue
            cmap[code], width = name, 0
        else:
            letter.shift(max(20, ROOM / 2 - hollow(letter, 0)) - letter.x0)
            width = round(letter.x1 + max(20, ROOM / 2 - hollow(letter, 1)))
            wide[name] = width
            if not turn:
                cmap[code] = name
        order.append(name)
        glyphs[name], metrics[name] = letter.glyph(), (width, round(letter.x0))

    # LETTERS WITH A MARK are put together from the two. family: the letters that stand beside others as this one does
    family = {}
    BELOW = {0x327, 0x328, 0x326}
    BESIDE = {'ď', 'ľ', 'ť', 'Ľ'}
    COMMA = set('ĢĶķĻļŅņŖŗȘșȚț')
    for code in [*range(0xc0, 0x180), *range(0x218, 0x21c), *range(0x1e80, 0x1e86), 0x1ef2, 0x1ef3]:
        text = chr(code)
        parts = unicodedata.normalize('NFD', text)
        if code in cmap or len(parts) != 2:
            continue
        base, mark = ord(parts[0]), ord(parts[1])
        if text in COMMA:
            mark = 0x326
        if text == 'ģ':
            mark = 0x2018
        if text in BESIDE:
            mark = 0x2019
        if (base, 0) not in letters or (mark, 0) not in letters:
            continue
        over = mark not in BELOW and text not in BESIDE
        stands = {ord('i'): 0x131, ord('j'): 0x237}.get(base, base) if over else base
        under, sign = letters[stands, 0], letters[mark, 0]
        top = SMALL if under.y1 < 560 else CAPITAL if chr(base).isupper() else TALL
        # over the middle of what the letter has at its top, or under what it has at its foot
        rows = [ends for row, ends in under.rows.items() if (row * 10 > top - 200 if over else 0 <= row < 12)]
        middle = (min(low for low, _ in rows) + max(high for _, high in rows)) / 2
        dx, dy = middle, top - SMALL if over else 0
        if mark == 0x328:
            dx = under.x1 - 70
        if text == 'ģ':
            dx, dy = middle - (sign.x0 + sign.x1) / 2, 40
        if text in BESIDE:
            dx, dy = under.x1 + (-150 if text == 'Ľ' else 45) - sign.x0, 20
        name = glyph_name(code)
        pen = TTGlyphPen(dict.fromkeys(glyphs))
        pen.addComponent(glyph_name(stands), (1, 0, 0, 1, 0, 0))
        pen.addComponent(glyph_name(mark), (1, 0, 0, 1, round(dx), round(dy)))
        glyphs[name] = pen.glyph()
        width = wide[glyph_name(stands)]
        if text in BESIDE:
            width = max(width, round(dx + sign.x1 + 25))
        metrics[name] = (width, round(min(under.x0, sign.x0 + dx)))
        cmap[code] = name
        order.append(name)
        if text not in BESIDE:
            family.setdefault(base, []).append(name)

    # TWO OF ONE LETTER within four are never the same: the second is the other painting of it
    drawn = [code for code, turn in letters if turn and code not in marks]
    rules = []
    for code in sorted(drawn):
        if chr(code).isalnum():
            one = glyph_name(code)
            rules += [f"  sub {one} {'@ANY ' * apart}{one}' by {one}.alt;" for apart in range(3)]
    standing = [name for name in order[1:] if name == 'space' or int(name[3:7], 16) not in marks]

    # KERNING: every pair is brought to the room two upright letters have, as far as they do not touch; capitals among
    # themselves stand wider
    pairs = [ord(c) for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,-\u2019']
    even = np.mean([
        between(letters[a, 0], wide[glyph_name(a)], letters[b, 0])[0] for a in map(ord, 'nho') for b in map(ord, 'nuo')
    ])
    alike = lambda code: ' '.join([glyph_name(code), glyph_name(code) + '.alt', *family.get(code, [])])
    classes = [f'@K{code:04X} = [{alike(code)}];' for code in pairs]
    kerning = []
    for a in pairs:
        for b in pairs:
            room = between(letters[a, 0], wide[glyph_name(a)], letters[b, 0])
            if not room:
                continue
            airy = 24 if chr(a).isupper() and chr(b).isupper() else 0
            by = max(-120, min(40, (even + airy - room[0]) * .8))
            by = max(by, CLOSE - room[1])
            if by <= -12 or by >= 12:
                kerning.append(f'  pos @K{a:04X} @K{b:04X} {round(by)};')
    features = f"""languagesystem DFLT dflt;
    languagesystem latn dflt;
    @ANY = [{' '.join(standing)}];
    {chr(10).join(classes)}
    feature calt {{
    {chr(10).join(rules)}
    }} calt;
    feature kern {{
    {chr(10).join(kerning)}
    }} kern;
    """

    font = FontBuilder(1000, isTTF=True)
    font.setupGlyphOrder(order)
    font.setupCharacterMap(cmap)
    font.setupGlyf(glyphs)
    glyf = font.font['glyf']
    font.setupHorizontalMetrics({name: (metrics[name][0], getattr(glyf[name], 'xMin', 0)) for name in order})
    font.setupHorizontalHeader(ascent=960, descent=-260)
    font.setupNameTable({
        'copyright': 'Copyright (c) 2026 Klaboukes (https://github.com/Klaboukes/Landskip)',
        'familyName': NAME, 'styleName': 'Regular', 'uniqueFontIdentifier': f'{VERSION};LandskipBrush-Regular',
        'fullName': NAME, 'version': f'Version {VERSION}', 'psName': 'LandskipBrush-Regular',
        'description': 'Every letter is painted with the brush of Landskip, a painted world to watch.',
        'vendorURL': 'https://github.com/Klaboukes/Landskip',
        'licenseDescription': 'This Font Software is licensed under the SIL Open Font License, Version 1.1.',
        'licenseInfoURL': 'https://openfontlicense.org'
    })
    font.setupOS2(
        version=4, sTypoAscender=960, sTypoDescender=-260, sTypoLineGap=0, usWinAscent=1040, usWinDescent=330,
        sxHeight=SMALL, sCapHeight=CAPITAL, usWeightClass=400, fsSelection=0x40 | 0x80, fsType=0, achVendID='LNDS'
    )
    font.setupPost()
    gasp = newTable('gasp')
    gasp.gaspRange = {0xffff: 0x0f}  # soft edges at every size
    font.font['gasp'] = gasp
    addOpenTypeFeaturesFromString(font.font, features)

    folder = os.path.join(HERE, 'fonts')
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, 'LandskipBrush-Regular')
    font.save(path + '.ttf')
    font.font.flavor = 'woff2'
    font.font.save(path + '.woff2')
    points = sum(len(line) for letter in letters.values() for _, line in letter.outlines)
    print(f'{len(cmap)} characters, {len(order)} glyphs, {points} points, {len(kerning)} pairs; '
          + ', '.join(f'{kind} {os.path.getsize(path + kind) // 1024} KB' for kind in ('.ttf', '.woff2')))


if __name__ == '__main__':
    make()
