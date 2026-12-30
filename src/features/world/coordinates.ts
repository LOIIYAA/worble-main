import { STAGE_HEIGHT, STAGE_WIDTH } from '../../contracts/game';

export interface StageTransform {
  containerWidth: number;
  containerHeight: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  renderedWidth: number;
  renderedHeight: number;
}

/**
 * Computes a uniform contained transform for the canonical 1440x900 stage so the
 * entire composition remains visible with zero cropping or aspect distortion on
 * desktop (1440x900), tablet landscape (1024x768), and mobile landscape (844x390).
 */
export function computeStageTransform(containerWidth: number, containerHeight: number): StageTransform {
  const safeW = Math.max(1, containerWidth);
  const safeH = Math.max(1, containerHeight);
  const scale = Math.min(safeW / STAGE_WIDTH, safeH / STAGE_HEIGHT);
  const renderedWidth = STAGE_WIDTH * scale;
  const renderedHeight = STAGE_HEIGHT * scale;
  const offsetX = (safeW - renderedWidth) / 2;
  const offsetY = (safeH - renderedHeight) / 2;

  return {
    containerWidth: safeW,
    containerHeight: safeH,
    scale,
    offsetX,
    offsetY,
    renderedWidth,
    renderedHeight,
  };
}

/**
 * Inverse pointer transform: converts DOM client coordinates inside the stage
 * wrapper into canonical 1440x900 logical stage coordinates.
 */
export function clientToLogical(
  clientX: number,
  clientY: number,
  containerRect: DOMRect,
  transform: StageTransform,
): { x: number; y: number } {
  const localX = clientX - containerRect.left - transform.offsetX;
  const localY = clientY - containerRect.top - transform.offsetY;
  return {
    x: localX / transform.scale,
    y: localY / transform.scale,
  };
}

export function logicalToContainer(
  logicalX: number,
  logicalY: number,
  transform: StageTransform,
): { x: number; y: number } {
  return {
    x: transform.offsetX + logicalX * transform.scale,
    y: transform.offsetY + logicalY * transform.scale,
  };
}

export function clampToStage(
  x: number,
  y: number,
  width: number,
  height: number,
  minVisible = 48,
): { x: number; y: number } {
  const halfW = Math.max(minVisible / 2, width * 0.25);
  const halfH = Math.max(minVisible / 2, height * 0.25);
  return {
    x: Math.max(halfW, Math.min(STAGE_WIDTH - halfW, x)),
    y: Math.max(halfH, Math.min(STAGE_HEIGHT - halfH, y)),
  };
}

export function clampPopupToViewport(
  anchorX: number,
  anchorY: number,
  popupWidth: number,
  popupHeight: number,
  boundsWidth: number,
  boundsHeight: number,
  padding = 12,
): { left: number; top: number } {
  const maxLeft = Math.max(padding, boundsWidth - popupWidth - padding);
  const maxTop = Math.max(padding, boundsHeight - popupHeight - padding);
  return {
    left: Math.max(padding, Math.min(maxLeft, anchorX - popupWidth / 2)),
    top: Math.max(padding, Math.min(maxTop, anchorY)),
  };
}
