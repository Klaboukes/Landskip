// A photograph (step 65): this moment, from where the eye stands and through its lens, painted once more at the top of the
// scale with four times as many pixels to a side as a screen of 1920x1080 has, and saved as a file by the browser.
// It is painted in pieces, since it would not fit the card's memory at once; paint.js paints a piece as it paints the
// whole picture, so that no seam can show. While it is made the live picture stands still (main.js).
import * as THREE from 'three';
import {paintRich, paintPiece, onLens, debug} from './paint.js';

/* LARGEST: how large it gets, in a window of that shape; one of another shape gets as much of it as fits, turned for a
   window that stands upright, so that the photograph shows what the window does. SMALLER: where a machine cannot, it
   tries again so much smaller. PIECE: how large a piece is. SAMPLES: how many looks the card takes at each pixel, twice
   those of the live picture: the soft rims of the strokes are wide here */
const LARGEST = [7680, 4320],
  SMALLER = [1, 0.75, 0.5, 0.25],
  PIECE = [1280, 720],
  SAMPLES = 8,
  QUALITY = 0.95;
/* between two pieces the page may do what else it has to; not by a timer, which a page that is out of sight gets once a
   second */
const breath = () =>
  new Promise(resolve => {
    const {port1, port2} = new MessageChannel();
    port1.onmessage = () => {
      port1.close();
      resolve();
    };
    port2.postMessage(0);
  });
const canvasFor = (width, height, samples) =>
  new THREE.WebGLRenderTarget(width, height, {
    type: samples ? THREE.HalfFloatType : THREE.UnsignedByteType, samples, depthBuffer: samples > 0,
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false
  });
export function sizeFor(aspect, share = 1) {
  const [width, height] = aspect < 1 ? [LARGEST[1], LARGEST[0]] : LARGEST,
    fit = Math.min(width, height * aspect) * share;
  return [fit, fit / aspect].map(side => Math.round(side / 2) * 2);
}
/* the sheet the pieces are joined on. A browser that cannot hold one so large may give one that keeps nothing */
function sheetFor(width, height) {
  const sheet = document.createElement('canvas');
  sheet.width = width;
  sheet.height = height;
  const pen = sheet.getContext('2d', {alpha: false});
  if (!pen) throw new Error('no sheet of ' + width + ' by ' + height);
  pen.fillStyle = '#fff';
  pen.fillRect(width - 1, height - 1, 1, 1);
  if (pen.getImageData(width - 1, height - 1, 1, 1).data[0] !== 255)
    throw new Error('a sheet of ' + width + ' by ' + height + ' holds nothing');
  return {sheet, pen};
}
async function paintOn(width, height) {
  const {renderer} = debug,
    gl = renderer.getContext(),
    [largestX, largestY] = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  if (width > largestX || height > largestY) throw new Error('no view of ' + width + ' by ' + height);
  const {sheet, pen} = sheetFor(width, height),
    [pieceWidth, pieceHeight] = PIECE.map((side, i) => Math.min(side, [width, height][i])),
    samples = Math.min(SAMPLES, gl.getParameter(gl.MAX_SAMPLES)),
    piece = {
      air: canvasFor(pieceWidth, pieceHeight, samples),
      water: onLens() ? canvasFor(pieceWidth, pieceHeight, samples) : null,
      out: canvasFor(pieceWidth, pieceHeight, 0)
    },
    pixels = new Uint8Array(pieceWidth * pieceHeight * 4),
    image = pen.createImageData(pieceWidth, pieceHeight),
    row = pieceWidth * 4;
  while (gl.getError()) {} /* of something before this */
  try {
    /* a last piece that would stand out over the edge is painted a little further in, over a part of the one before */
    for (let y = 0; y < height; y += pieceHeight)
      for (let x = 0; x < width; x += pieceWidth) {
        const left = Math.min(x, width - pieceWidth),
          low = Math.min(y, height - pieceHeight);
        paintPiece(piece, left, low, width, height);
        renderer.readRenderTargetPixels(piece.out, 0, 0, pieceWidth, pieceHeight, pixels);
        const error = gl.getError();
        if (error || gl.isContextLost()) throw new Error('the card could not paint it (' + error + ')');
        /* the card counts its rows from below */
        for (let j = 0; j < pieceHeight; j++)
          image.data.set(pixels.subarray(j * row, (j + 1) * row), (pieceHeight - 1 - j) * row);
        pen.putImageData(image, left, height - low - pieceHeight);
        await breath();
      }
  } finally {
    for (const canvas of Object.values(piece)) if (canvas) canvas.dispose();
  }
  return sheet;
}
/* the photograph, on its sheet, or null if this machine cannot make one at any size */
export async function photograph() {
  const work = paintRich();
  let step;
  while (!(step = work.next()).done) await breath();
  try {
    for (const share of SMALLER)
      try {
        return await paintOn(...sizeFor(debug.camera.aspect, share));
      } catch (error) {
        console.warn('A photograph at ' + share + ' of its size: ' + error.message);
      }
    return null;
  } finally {
    step.value();
  }
}
function halved(sheet) {
  const small = document.createElement('canvas');
  small.width = sheet.width >> 1;
  small.height = sheet.height >> 1;
  const pen = small.getContext('2d', {alpha: false});
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(sheet, 0, 0, small.width, small.height);
  return small;
}
/* and into a file, by the browser's own way of saving one: a JPEG, some 7 MB */
export async function save(sheet, name) {
  let blob = null;
  /* a browser that cannot make a file of so large a sheet gets it at half its size */
  for (; !blob && sheet.width > 1000; sheet = blob ? sheet : halved(sheet))
    blob = await new Promise(resolve => sheet.toBlob(resolve, 'image/jpeg', QUALITY));
  if (!blob) return null;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  return blob;
}
