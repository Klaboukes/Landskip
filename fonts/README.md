# Landskip Brush

![The alphabet of Landskip Brush, painted letters in dark blue on pale paint](specimen.png)

A font painted with the brush of [Landskip](https://github.com/Klaboukes/Landskip). Every letter is a few strokes of the shader that
paints its worlds, traced with the gaps and the ragged ends the bristles leave.

- One style, regular. Some 300 characters: the letters, figures and signs of the languages of western, northern and central Europe.
- Every letter and figure is painted twice. Where one comes back within four places the other painting is used (`calt`), so that `tt` or `oo` do not look stamped.
- It is for headings and short texts. It stays readable down to some 13 pixels.

`LandskipBrush-Regular.ttf` is the one to install, `LandskipBrush-Regular.woff2` the one for a page:

```css
@font-face {
  font-family: 'Landskip Brush';
  src: url(LandskipBrush-Regular.woff2) format('woff2');
}
h1 { font-family: 'Landskip Brush', cursive; }
```

Leave `letter-spacing` alone: with it a browser no longer uses the second paintings.

## Licence

SIL Open Font License 1.1 ([OFL.txt](OFL.txt)): use it anywhere, also in work that is sold, change it and pass it on under the same licence; it may not be
sold by itself.

## Making it again

The strokes of each letter stand in `tools/letters.js`. Start `python tools/serve.py`, open `tools/letters.html?save=1` on it until every letter is painted, then
run `python tools/letters.py` (it needs `fonttools`, `brotli`, `numpy`, `scipy`, `scikit-image` and `pillow`).
