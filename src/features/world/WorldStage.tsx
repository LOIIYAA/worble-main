import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { SceneObject, WorldId } from '../../contracts/game';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../contracts/game';
import { getAssetById } from '../../data/assetCatalog';
import { WORLD_METADATA } from '../../data/definitions';
import { WORLD_BACKGROUND_LAYERS } from '../../data/worldLayouts';
import { getImageStatus, markImageStatus, resolveAssetUrl } from '../../services/assetResolver';
import { ObjectPlaceholderSvg, WorldBackdropSvg } from '../../components/ui/PlaceholderArt';
import { computeStageTransform, type StageTransform } from './coordinates';

export interface WorldStageProps {
  worldId: WorldId;
  objects: SceneObject[];
  drawingUrls?: Record<string, string>;
  selectedInstanceId?: string | null;
  interactive?: boolean;
  onBackgroundClick?: () => void;
  onObjectPointerDown?: (obj: SceneObject, event: React.PointerEvent<HTMLDivElement>, transform: StageTransform) => void;
  onObjectClick?: (obj: SceneObject) => void;
  onResizeHandlePointerDown?: (obj: SceneObject, event: React.PointerEvent<HTMLButtonElement>, transform: StageTransform) => void;
  onRotateHandlePointerDown?: (obj: SceneObject, event: React.PointerEvent<HTMLButtonElement>, transform: StageTransform) => void;
  onTransformChange?: (transform: StageTransform) => void;
  /** Optional transient overlay rendered in container coordinates (HUD / anchored tiles / handles) */
  overlay?: (transform: StageTransform) => React.ReactNode;
  showTransformHandles?: boolean;
  stageRef?: React.RefObject<HTMLDivElement | null>;
}

function BackgroundLayers({ worldId }: { worldId: WorldId }) {
  const layers = WORLD_BACKGROUND_LAYERS[worldId];
  const firstSrc = layers[0]?.src ?? '';
  const cached = getImageStatus(firstSrc);
  const [mode, setMode] = useState<'probe' | 'real' | 'placeholder'>(
    cached === 'loaded' ? 'real' : cached === 'missing' ? 'placeholder' : 'probe',
  );

  useEffect(() => {
    const status = getImageStatus(firstSrc);
    if (status === 'loaded') {
      setMode('real');
      return;
    }
    if (status === 'missing') {
      setMode('placeholder');
      return;
    }
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (!active) return;
      if (img.naturalWidth > 0) {
        markImageStatus(firstSrc, 'loaded');
        setMode('real');
      } else {
        markImageStatus(firstSrc, 'missing');
        setMode('placeholder');
      }
    };
    img.onerror = () => {
      if (!active) return;
      markImageStatus(firstSrc, 'missing');
      setMode('placeholder');
    };
    img.src = resolveAssetUrl(firstSrc);
    return () => {
      active = false;
    };
  }, [firstSrc]);

  if (mode !== 'real') {
    return (
      <WorldBackdropSvg
        worldId={worldId}
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
      />
    );
  }

  return (
    <>
      {layers.map((layer) => (
        <img
          key={layer.id}
          src={resolveAssetUrl(layer.src)}
          alt=""
          aria-hidden="true"
          draggable={false}
          style={{
            position: 'absolute',
            left: `${layer.x}px`,
            top: `${layer.y}px`,
            width: `${layer.width}px`,
            height: `${layer.height}px`,
            transform: 'translate(-50%, -50%)',
            zIndex: layer.zIndex,
            objectFit: 'contain',
          }}
          className="pointer-events-none select-none"
        />
      ))}
    </>
  );
}

function SceneSpriteVisual({
  obj,
  worldId,
  drawingUrl,
}: {
  obj: SceneObject;
  worldId: WorldId;
  drawingUrl?: string;
}) {
  if (obj.kind === 'drawing') {
    if (!drawingUrl) {
      return (
        <div className="flex h-full w-full items-center justify-center rounded-2xl border-2 border-dashed border-[var(--color-ink)]/30 bg-[var(--color-paper)]/60 text-sm font-bold text-[var(--color-ink-muted)]">
          Drawing
        </div>
      );
    }
    return (
      <img
        src={drawingUrl}
        alt="Custom drawing"
        draggable={false}
        className="pointer-events-none h-full w-full object-contain select-none"
      />
    );
  }

  const asset = getAssetById(worldId, obj.assetId);
  const src = asset?.image ?? '';
  const cached = getImageStatus(src);
  const [failed, setFailed] = useState(cached === 'missing');

  useEffect(() => {
    setFailed(getImageStatus(src) === 'missing');
  }, [src]);

  if (!src || failed) {
    return (
      <ObjectPlaceholderSvg
        assetId={obj.assetId}
        label={asset?.label ?? obj.assetId}
        className="pointer-events-none h-full w-full select-none"
      />
    );
  }

  return (
    <img
      src={resolveAssetUrl(src)}
      alt={asset?.label ?? obj.assetId}
      draggable={false}
      referrerPolicy="no-referrer"
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth > 0) {
          markImageStatus(src, 'loaded');
        } else {
          markImageStatus(src, 'missing');
          setFailed(true);
        }
      }}
      onError={() => {
        markImageStatus(src, 'missing');
        setFailed(true);
      }}
      className="pointer-events-none h-full w-full object-contain select-none"
    />
  );
}

/**
 * Responsive canonical 1440x900 stage wrapper.
 * Scales uniformly with matching ambient letterboxing so compositions stay
 * identical across desktop, tablet landscape, and mobile landscape.
 */
export function WorldStage({
  worldId,
  objects,
  drawingUrls = {},
  selectedInstanceId = null,
  interactive = true,
  onBackgroundClick,
  onObjectPointerDown,
  onObjectClick,
  onResizeHandlePointerDown,
  onRotateHandlePointerDown,
  onTransformChange,
  overlay,
  showTransformHandles = false,
  stageRef,
}: WorldStageProps) {
  const internalRef = useRef<HTMLDivElement | null>(null);
  const containerRef = stageRef ?? internalRef;
  const [size, setSize] = useState({ width: 960, height: 600 });

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);

  const transform = useMemo(() => computeStageTransform(size.width, size.height), [size.width, size.height]);

  useEffect(() => {
    onTransformChange?.(transform);
  }, [transform, onTransformChange]);

  const sortedObjects = useMemo(
    () => [...objects].sort((a, b) => a.zIndex - b.zIndex),
    [objects],
  );

  const worldMeta = WORLD_METADATA[worldId];

  return (
    <div
      ref={containerRef}
      style={{ backgroundColor: worldMeta.ambientColor }}
      className="relative h-full w-full overflow-hidden select-none touch-none"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.stageBg === 'true') {
          onBackgroundClick?.();
        }
      }}
    >
      {/* Scaled canonical 1440x900 stage */}
      <div
        data-stage-bg="true"
        style={{
          position: 'absolute',
          left: `${transform.offsetX}px`,
          top: `${transform.offsetY}px`,
          width: `${STAGE_WIDTH}px`,
          height: `${STAGE_HEIGHT}px`,
          transformOrigin: 'top left',
          transform: `scale(${transform.scale})`,
        }}
        className="overflow-hidden shadow-[0_0_0_1px_rgba(48,70,56,0.08)]"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) {
            onBackgroundClick?.();
          }
        }}
      >
        {/* Fixed background layers */}
        <div
          data-stage-bg="true"
          className="absolute inset-0"
          onPointerDown={() => onBackgroundClick?.()}
        >
          <BackgroundLayers worldId={worldId} />
        </div>

        {/* Interactive objects */}
        {sortedObjects.map((obj) => {
          const isSelected = obj.instanceId === selectedInstanceId;
          const asset = obj.kind === 'catalog' ? getAssetById(worldId, obj.assetId) : undefined;
          const label = obj.kind === 'drawing' ? 'My drawing' : asset?.label ?? obj.assetId;

          return (
            <div
              key={obj.instanceId}
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : -1}
              aria-label={label}
              data-instance-id={obj.instanceId}
              style={{
                position: 'absolute',
                left: `${obj.x}px`,
                top: `${obj.y}px`,
                width: `${obj.width}px`,
                height: `${obj.height}px`,
                zIndex: isSelected ? obj.zIndex + 200 : obj.zIndex,
                transform: `translate(-50%, -50%) rotate(${obj.rotation}deg) scale(${isSelected && !showTransformHandles ? 1.07 : 1})`,
                transition: showTransformHandles ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className={`group flex items-center justify-center ${
                interactive ? 'cursor-pointer' : 'pointer-events-none'
              }`}
              onPointerDown={(e) => {
                if (!interactive) return;
                e.stopPropagation();
                onObjectPointerDown?.(obj, e, transform);
              }}
              onClick={(e) => {
                if (!interactive) return;
                e.stopPropagation();
                onObjectClick?.(obj);
              }}
              onKeyDown={(e) => {
                if (!interactive) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onObjectClick?.(obj);
                }
              }}
            >
              {/* Selection outline padded outside asset bounds so strokes never clip */}
              {isSelected && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-[24px]"
                  style={{
                    border: showTransformHandles
                      ? '4px dashed #FFFFFF'
                      : '5px solid #FFFFFF',
                    boxShadow: '0 0 0 3px rgba(48, 70, 56, 0.32), 0 8px 22px rgba(48, 70, 56, 0.18)',
                  }}
                />
              )}

              <div className="h-full w-full drop-shadow-[0_6px_12px_rgba(48,70,56,0.16)]">
                <SceneSpriteVisual
                  obj={obj}
                  worldId={worldId}
                  drawingUrl={obj.kind === 'drawing' ? drawingUrls[obj.assetId] : undefined}
                />
              </div>

              {/* Create-mode resize and rotate handles */}
              {isSelected && showTransformHandles && (
                <>
                  <button
                    type="button"
                    aria-label={`Rotate ${label}`}
                    title="Drag to rotate"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onRotateHandlePointerDown?.(obj, e, transform);
                    }}
                    style={{
                      transform: `translate(-50%, -100%) scale(${Math.max(0.85, Math.min(2.2, 1 / transform.scale))})`,
                    }}
                    className="absolute -top-8 left-1/2 flex h-9 w-9 cursor-grab items-center justify-center rounded-full border-2 border-[#304638] bg-[#FFCE45] text-[#304638] shadow-md active:cursor-grabbing"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                      <path d="M21 3v5h-5" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    aria-label={`Resize ${label}`}
                    title="Drag to resize"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onResizeHandlePointerDown?.(obj, e, transform);
                    }}
                    style={{
                      transform: `translate(50%, 50%) scale(${Math.max(0.85, Math.min(2.2, 1 / transform.scale))})`,
                    }}
                    className="absolute -bottom-3 -right-3 flex h-9 w-9 cursor-nwse-resize items-center justify-center rounded-full border-2 border-[#304638] bg-[#69C2EF] text-[#124663] shadow-md"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 3h6v6" />
                      <path d="M9 21H3v-6" />
                      <path d="m21 3-7 7" />
                      <path d="m3 21 7-7" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Container-coordinate overlay slot for anchored tiles, book buttons, etc. */}
      {overlay?.(transform)}
    </div>
  );
}
