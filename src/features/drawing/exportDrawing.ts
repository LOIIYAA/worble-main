import type Konva from 'konva';
import type { DrawingAsset } from '../../contracts/game';

/**
 * Checks if a Konva layer contains any non-transparent visible pixels.
 * Prevents committing an empty or completely erased drawing.
 */
export function layerHasVisibleInk(layer: Konva.Layer): boolean {
  const canvas = layer.getCanvas()._canvas;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  const { width, height } = canvas;
  if (width === 0 || height === 0) return false;

  const data = ctx.getImageData(0, 0, width, height).data;
  // Sample alpha channel across pixels (stride 16 bytes = every 4th pixel for speed)
  for (let i = 3; i < data.length; i += 16) {
    if (data[i] > 8) return true;
  }
  return false;
}

/**
 * Exports ONLY the supplied Konva drawing layer as a transparent PNG Blob.
 * Trims empty outer margins gently (with padding) so placed drawings look crisp
 * and have tight selection handles in the world stage.
 */
export async function exportDrawingLayerToPng(
  layer: Konva.Layer,
  logicalWidth: number,
  logicalHeight: number,
): Promise<DrawingAsset | null> {
  if (!layerHasVisibleInk(layer)) {
    return null;
  }

  const rawCanvas = layer.toCanvas({
    pixelRatio: 1,
    x: 0,
    y: 0,
    width: logicalWidth,
    height: logicalHeight,
  });

  const bounds = findAlphaBounds(rawCanvas);
  if (!bounds) return null;

  // Pad tightly so strokes never clip at export edges
  const pad = 16;
  const sx = Math.max(0, bounds.minX - pad);
  const sy = Math.max(0, bounds.minY - pad);
  const sw = Math.min(rawCanvas.width - sx, bounds.maxX - bounds.minX + 1 + pad * 2);
  const sh = Math.min(rawCanvas.height - sy, bounds.maxY - bounds.minY + 1 + pad * 2);

  // Normalize max export edge to 512px (matching catalog sprite resolution)
  const maxDim = 512;
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const outW = Math.max(16, Math.round(sw * scale));
  const outH = Math.max(16, Math.round(sh * scale));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return null;

  outCtx.clearRect(0, 0, outW, outH);
  outCtx.drawImage(rawCanvas, sx, sy, sw, sh, 0, 0, outW, outH);

  const pngBlob = await new Promise<Blob | null>((resolve) => {
    outCanvas.toBlob((blob) => resolve(blob), 'image/png');
  });
  if (!pngBlob) return null;

  const id = `drawing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    pngBlob,
    width: outW,
    height: outH,
  };
}

function findAlphaBounds(canvas: HTMLCanvasElement): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
} | null {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const { width, height } = canvas;
  const { data } = ctx.getImageData(0, 0, width, height);

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x += 1) {
      if (data[rowOffset + x * 4 + 3] > 6) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;
  return { minX, minY, maxX, maxY };
}
