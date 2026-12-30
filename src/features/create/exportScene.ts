import type { SceneObject, WorldId } from '../../contracts/game';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../contracts/game';
import { getAssetById } from '../../data/assetCatalog';
import { WORLD_METADATA } from '../../data/definitions';
import { WORLD_BACKGROUND_LAYERS } from '../../data/worldLayouts';
import { probeImageAsset } from '../../services/assetResolver';

function drawPlaceholderBackdrop(ctx: CanvasRenderingContext2D, worldId: WorldId): void {
  const meta = WORLD_METADATA[worldId];
  ctx.fillStyle = meta.ambientColor;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

  if (worldId === 'garden') {
    const sky = ctx.createLinearGradient(0, 0, 0, 560);
    sky.addColorStop(0, '#B8E5F8');
    sky.addColorStop(1, '#E4F6FD');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, STAGE_WIDTH, 580);

    // Sun
    ctx.fillStyle = '#FFCE45';
    ctx.beginPath();
    ctx.arc(1185, 155, 58, 0, Math.PI * 2);
    ctx.fill();

    // Clouds
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (const [cx, cy, r] of [[280, 160, 44], [320, 150, 52], [365, 164, 38], [810, 185, 34], [848, 178, 40]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hills
    ctx.fillStyle = '#9ED17F';
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.quadraticCurveTo(320, 360, 720, 455);
    ctx.quadraticCurveTo(1120, 340, 1440, 445);
    ctx.lineTo(1440, 620);
    ctx.lineTo(0, 620);
    ctx.closePath();
    ctx.fill();

    // Lawn
    ctx.fillStyle = '#8CC96F';
    ctx.fillRect(0, 540, STAGE_WIDTH, 360);

    // Path
    ctx.fillStyle = 'rgba(242,226,182,0.75)';
    ctx.beginPath();
    ctx.moveTo(0, 650);
    ctx.quadraticCurveTo(500, 620, 820, 710);
    ctx.quadraticCurveTo(1120, 680, 1440, 655);
    ctx.lineTo(1440, 725);
    ctx.quadraticCurveTo(1120, 750, 820, 780);
    ctx.quadraticCurveTo(500, 715, 0, 725);
    ctx.closePath();
    ctx.fill();

    // Pond
    ctx.fillStyle = '#C9E7D4';
    ctx.beginPath();
    ctx.ellipse(960, 715, 228, 86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#69C2EF';
    ctx.beginPath();
    ctx.ellipse(960, 719, 212, 74, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (worldId === 'playroom') {
    ctx.fillStyle = '#FDF1D2';
    ctx.fillRect(0, 0, STAGE_WIDTH, 585);
    ctx.fillStyle = '#F2E2BD';
    ctx.fillRect(0, 470, STAGE_WIDTH, 115);
    ctx.fillStyle = '#D9A875';
    ctx.fillRect(0, 585, STAGE_WIDTH, 315);
    // Window
    ctx.fillStyle = '#BFE7FA';
    ctx.strokeStyle = '#8C6239';
    ctx.lineWidth = 14;
    ctx.fillRect(540, 130, 360, 255);
    ctx.strokeRect(540, 130, 360, 255);
    // Carpet
    ctx.fillStyle = '#EBF6FA';
    ctx.strokeStyle = '#69C2EF';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(720, 740, 460, 118, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }

  // Kitchen (no fixed fridge)
  ctx.fillStyle = '#FBF4E4';
  ctx.fillRect(0, 0, STAGE_WIDTH, 580);
  ctx.fillStyle = '#EBF5F2';
  ctx.fillRect(0, 385, STAGE_WIDTH, 130);
  ctx.fillStyle = '#F3DFC1';
  ctx.fillRect(0, 580, STAGE_WIDTH, 320);
  ctx.fillStyle = '#CBEBFA';
  ctx.strokeStyle = '#8F6E51';
  ctx.lineWidth = 12;
  ctx.fillRect(555, 130, 320, 215);
  ctx.strokeRect(555, 130, 320, 215);
  ctx.fillStyle = '#AED8C4';
  ctx.fillRect(500, 480, 600, 190);
  ctx.fillStyle = '#F2F0EA';
  ctx.fillRect(185, 480, 290, 190);
  ctx.fillStyle = '#E3B381';
  ctx.beginPath();
  ctx.ellipse(720, 680, 345, 74, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlaceholderBadge(ctx: CanvasRenderingContext2D, label: string, w: number, h: number): void {
  const r = Math.min(w, h) * 0.44;
  ctx.fillStyle = '#FFF5D6';
  ctx.strokeStyle = '#304638';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#304638';
  ctx.font = `700 ${Math.max(16, Math.round(r * 0.34))}px Fredoka, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 0, r * 1.7);
}

/**
 * Renders the canonical 1440x900 world composition (background + placed catalog
 * objects + transparent custom drawings) onto a clean offscreen canvas with NO
 * UI HUD, selection outlines, or handles.
 */
export async function renderSceneToBlob(
  worldId: WorldId,
  objects: SceneObject[],
  drawingUrls: Record<string, string>,
  options: { width?: number; height?: number; transparentOnlyObjects?: boolean } = {},
): Promise<Blob | null> {
  const outW = options.width ?? STAGE_WIDTH;
  const outH = options.height ?? STAGE_HEIGHT;
  const scaleX = outW / STAGE_WIDTH;
  const scaleY = outH / STAGE_HEIGHT;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, outW, outH);
  ctx.save();
  ctx.scale(scaleX, scaleY);

  if (!options.transparentOnlyObjects) {
    const layers = WORLD_BACKGROUND_LAYERS[worldId];
    const firstImg = layers[0] ? await probeImageAsset(layers[0].src) : null;
    if (firstImg) {
      for (const layer of layers) {
        const img = layer.src === layers[0].src ? firstImg : await probeImageAsset(layer.src);
        if (img) {
          ctx.drawImage(
            img,
            layer.x - layer.width / 2,
            layer.y - layer.height / 2,
            layer.width,
            layer.height,
          );
        }
      }
    } else {
      drawPlaceholderBackdrop(ctx, worldId);
    }
  }

  const sorted = [...objects].sort((a, b) => a.zIndex - b.zIndex);
  for (const obj of sorted) {
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.rotate((obj.rotation * Math.PI) / 180);

    if (obj.kind === 'drawing') {
      const url = drawingUrls[obj.assetId];
      if (url) {
        const img = await probeImageAsset(url);
        if (img) {
          ctx.drawImage(img, -obj.width / 2, -obj.height / 2, obj.width, obj.height);
        }
      }
    } else {
      const asset = getAssetById(worldId, obj.assetId);
      const img = asset ? await probeImageAsset(asset.image) : null;
      if (img) {
        ctx.drawImage(img, -obj.width / 2, -obj.height / 2, obj.width, obj.height);
      } else {
        drawPlaceholderBadge(ctx, asset?.label ?? obj.assetId, obj.width, obj.height);
      }
    }

    ctx.restore();
  }

  ctx.restore();

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
