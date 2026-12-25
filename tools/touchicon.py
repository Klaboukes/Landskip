"""Makes the picture an iPhone or iPad puts on its home screen for the page: python tools/touchicon.py

pictures/touch-icon.png, 180 pixels square, from the logo (pictures/logo.png; tools/logo.html says how that is made).
The logo has no ground of its own, and iOS makes black of what is left open: it is laid on the ground of the page, the
colour index.html gives as theme-color. iOS rounds the corners itself, so the strokes keep clear of them.
"""
import os
import re

from PIL import Image

SIZE = 180
WIDE = 0.76  # how much of the side the strokes take, from the tip of the widest to its end

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
with open(os.path.join(root, 'index.html'), encoding='utf-8') as page:
    ground = re.search(r'<meta name="theme-color" content="(#[0-9a-f]{6})">', page.read()).group(1)

logo = Image.open(os.path.join(root, 'pictures', 'logo.png')).convert('RGBA')
left, top, right, bottom = logo.getbbox()
# a square round the middle of the strokes, not of the sheet they were painted on: they do not lie in its middle
side = round((right - left) / WIDE)
sheet = Image.new('RGBA', (side, side), ground)
sheet.alpha_composite(logo, (side // 2 - (left + right) // 2, side // 2 - (top + bottom) // 2))
icon = sheet.convert('RGB').resize((SIZE, SIZE), Image.LANCZOS)
icon.save(os.path.join(root, 'pictures', 'touch-icon.png'), optimize=True)
