import React, { useCallback, useEffect, useRef, useState } from 'react';
import Konva from 'konva';
import { Check, Eraser, Grid2X2, Pencil, Pipette, Redo2, Trash2, Undo2, X } from 'lucide-react';
import type { DrawingStudioProps } from '../../contracts/game';
import { WobyMascot } from '../../components/mascot/WobyMascot';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { exportDrawingLayerToPng, layerHasVisibleInk } from './exportDrawing';
import styles from './DrawingStudio.module.css';

type ToolMode = 'pen' | 'eraser';

interface StrokeRecord {
  tool: ToolMode;
  color: string;
  size: number;
  points: number[];
}

const LOGICAL_WIDTH = 900;
const LOGICAL_HEIGHT = 600;
const MAX_HISTORY = 40;

interface SwatchColor {
  hex: string;
  name: string;
}

const PALETTE: SwatchColor[] = [
  // Row 1: Vibrant saturated rainbow (8)
  { hex: '#E60012', name: 'Pure Red' },
  { hex: '#FF6D00', name: 'Bright Orange' },
  { hex: '#FFE600', name: 'Bright Yellow' },
  { hex: '#00C853', name: 'Bright Green' },
  { hex: '#00B8D4', name: 'Cyan' },
  { hex: '#1565C0', name: 'Royal Blue' },
  { hex: '#7B1FA2', name: 'Purple' },
  { hex: '#FF1493', name: 'Hot Pink' },
  // Row 2: Soft pastels (8)
  { hex: '#FFB3BA', name: 'Pastel Red' },
  { hex: '#FFDFBA', name: 'Peach' },
  { hex: '#FFFFB5', name: 'Pastel Yellow' },
  { hex: '#BAFFC9', name: 'Mint Green' },
  { hex: '#BAE1FF', name: 'Baby Blue' },
  { hex: '#C7CEEA', name: 'Periwinkle' },
  { hex: '#E0BBE4', name: 'Lavender' },
  { hex: '#FFC8DD', name: 'Blossom Pink' },
  // Row 3: Skin-tone variations & earthy tones (8)
  { hex: '#FDE4CF', name: 'Porcelain' },
  { hex: '#F3C6A5', name: 'Warm Peach' },
  { hex: '#D99B6C', name: 'Golden Tan' },
  { hex: '#B07248', name: 'Almond' },
  { hex: '#754728', name: 'Deep Cocoa' },
  { hex: '#C85A32', name: 'Terracotta' },
  { hex: '#6B8E23', name: 'Olive Moss' },
  { hex: '#2E5E4E', name: 'Forest Pine' },
  // Row 4: Neutrals, brown & teal (8)
  { hex: '#FFFFFF', name: 'White' },
  { hex: '#D9DDE0', name: 'Light Gray' },
  { hex: '#8C969E', name: 'Medium Gray' },
  { hex: '#434C52', name: 'Dark Slate' },
  { hex: '#000000', name: 'Pure Black' },
  { hex: '#D9C5A0', name: 'Sand Beige' },
  { hex: '#8D5524', name: 'Warm Brown' },
  { hex: '#008080', name: 'Deep Teal' },
];

const SIZE_PRESETS = [
  { label: 'Fine', value: 5 },
  { label: 'Medium', value: 12 },
  { label: 'Chunky', value: 24 },
];

/**
 * Independent, high-performance Konva Drawing Studio.
 * - Uses transient Konva.Line updates directly on refs with batched frame draws (no
 *   React state re-render per pointer move).
 * - Eraser uses globalCompositeOperation: 'destination-out' so alpha is truly cleared.
 * - Visual white/checkerboard backdrop lives in CSS behind the canvas and is never baked
 *   into the exported transparent PNG Blob.
 * - Zero dependency on parent app state or router; communicates solely through DrawingStudioProps.
 */
export function DrawingStudio({ onCommit, onClose }: DrawingStudioProps) {
  const [tool, setTool] = useState<ToolMode>('pen');
  const [color, setColor] = useState<string>('#000000');
  const [brushSize, setBrushSize] = useState<number>(12);
  const [previewMode, setPreviewMode] = useState<'checker' | 'white'>('checker');
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const layerRef = useRef<Konva.Layer | null>(null);
  const activeLineRef = useRef<Konva.Line | null>(null);
  const isDrawingRef = useRef(false);
  const activePointsRef = useRef<number[]>([]);
  const strokesRef = useRef<StrokeRecord[]>([]);
  const redoStackRef = useRef<StrokeRecord[]>([]);
  const committedRef = useRef(false);
  const noticeTimerRef = useRef<number | null>(null);

  // Refs synced with UI state so pointer handlers never need rebinding
  const toolRef = useRef<ToolMode>(tool);
  const colorRef = useRef<string>(color);
  const sizeRef = useRef<number>(brushSize);

  useEffect(() => {
    toolRef.current = tool;
  }, [tool]);

  useEffect(() => {
    colorRef.current = color;
  }, [color]);

  useEffect(() => {
    sizeRef.current = brushSize;
  }, [brushSize]);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => setNotice(null), 2400);
  }, []);

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(strokesRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
    setHasStrokes(strokesRef.current.length > 0);
  }, []);

  const createKonvaLine = useCallback((record: StrokeRecord): Konva.Line => {
    return new Konva.Line({
      points: record.points,
      stroke: record.tool === 'eraser' ? '#000000' : record.color,
      strokeWidth: record.size,
      lineCap: 'round',
      lineJoin: 'round',
      tension: 0.42,
      globalCompositeOperation: record.tool === 'eraser' ? 'destination-out' : 'source-over',
      listening: false,
      perfectDrawEnabled: false,
    });
  }, []);

  const redrawFromHistory = useCallback(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.destroyChildren();
    for (const stroke of strokesRef.current) {
      layer.add(createKonvaLine(stroke));
    }
    layer.batchDraw();
    syncHistoryFlags();
  }, [createKonvaLine, syncHistoryFlags]);

  // Mount and size the Konva stage inside the responsive container
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const stage = new Konva.Stage({
      container,
      width: LOGICAL_WIDTH,
      height: LOGICAL_HEIGHT,
    });
    const layer = new Konva.Layer({ listening: false });
    stage.add(layer);

    stageRef.current = stage;
    layerRef.current = layer;

    const fitStage = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const scale = Math.min(rect.width / LOGICAL_WIDTH, rect.height / LOGICAL_HEIGHT);
      stage.width(rect.width);
      stage.height(rect.height);
      stage.scale({ x: scale, y: scale });
      stage.position({
        x: (rect.width - LOGICAL_WIDTH * scale) / 2,
        y: (rect.height - LOGICAL_HEIGHT * scale) / 2,
      });
      stage.batchDraw();
    };

    fitStage();
    const ro = new ResizeObserver(fitStage);
    ro.observe(container);

    return () => {
      ro.disconnect();
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
      stage.destroy();
      stageRef.current = null;
      layerRef.current = null;
      activeLineRef.current = null;
    };
  }, []);

  const getLogicalPointer = useCallback((clientX: number, clientY: number): { x: number; y: number } | null => {
    const stage = stageRef.current;
    const container = containerRef.current;
    if (!stage || !container) return null;
    const rect = container.getBoundingClientRect();
    const scaleX = stage.scaleX() || 1;
    const scaleY = stage.scaleY() || 1;
    const x = (clientX - rect.left - stage.x()) / scaleX;
    const y = (clientY - rect.top - stage.y()) / scaleY;
    return {
      x: Math.max(0, Math.min(LOGICAL_WIDTH, x)),
      y: Math.max(0, Math.min(LOGICAL_HEIGHT, y)),
    };
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const layer = layerRef.current;
      if (!layer) return;

      const pt = getLogicalPointer(e.clientX, e.clientY);
      if (!pt) return;

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic events
      }

      isDrawingRef.current = true;
      // Duplicate starting point so single taps draw crisp dots
      activePointsRef.current = [pt.x, pt.y, pt.x + 0.1, pt.y + 0.1];

      const line = createKonvaLine({
        tool: toolRef.current,
        color: colorRef.current,
        size: sizeRef.current,
        points: activePointsRef.current,
      });
      activeLineRef.current = line;
      layer.add(line);
      layer.batchDraw();
    },
    [createKonvaLine, getLogicalPointer],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDrawingRef.current) return;
      const line = activeLineRef.current;
      const layer = layerRef.current;
      if (!line || !layer) return;

      const pt = getLogicalPointer(e.clientX, e.clientY);
      if (!pt) return;

      const pts = activePointsRef.current;
      const prevX = pts[pts.length - 2];
      const prevY = pts[pts.length - 1];
      const dx = pt.x - prevX;
      const dy = pt.y - prevY;
      // Small distance filter avoids bloated point arrays while keeping fast strokes silky
      if (dx * dx + dy * dy < 2.2) return;

      pts.push(pt.x, pt.y);
      line.points(pts);
      layer.batchDraw();
    },
    [getLogicalPointer],
  );

  const finishStroke = useCallback(() => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    const line = activeLineRef.current;
    activeLineRef.current = null;
    if (!line) return;

    const record: StrokeRecord = {
      tool: toolRef.current,
      color: colorRef.current,
      size: sizeRef.current,
      points: [...activePointsRef.current],
    };
    activePointsRef.current = [];

    strokesRef.current.push(record);
    if (strokesRef.current.length > MAX_HISTORY) {
      strokesRef.current.shift();
    }
    redoStackRef.current = [];
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  const handleUndo = useCallback(() => {
    if (strokesRef.current.length === 0) return;
    const popped = strokesRef.current.pop();
    if (popped) {
      redoStackRef.current.push(popped);
      redrawFromHistory();
    }
  }, [redrawFromHistory]);

  const handleRedo = useCallback(() => {
    if (redoStackRef.current.length === 0) return;
    const restored = redoStackRef.current.pop();
    if (restored) {
      strokesRef.current.push(restored);
      redrawFromHistory();
    }
  }, [redrawFromHistory]);

  const handleClearConfirm = useCallback(() => {
    strokesRef.current = [];
    redoStackRef.current = [];
    redrawFromHistory();
    setConfirmClearOpen(false);
  }, [redrawFromHistory]);

  const handleAttemptClose = useCallback(() => {
    if (hasStrokes) {
      setConfirmCloseOpen(true);
    } else {
      onClose();
    }
  }, [hasStrokes, onClose]);

  const handleCommit = useCallback(async () => {
    if (committedRef.current || isExporting) return;
    const stage = stageRef.current;
    const layer = layerRef.current;
    if (!stage || !layer) return;

    // Temporarily reset stage transform to 1:1 logical coordinates for clean transparent export
    const prevScale = { x: stage.scaleX(), y: stage.scaleY() };
    const prevPos = { x: stage.x(), y: stage.y() };
    const prevSize = { w: stage.width(), h: stage.height() };

    setIsExporting(true);
    try {
      stage.scale({ x: 1, y: 1 });
      stage.position({ x: 0, y: 0 });
      stage.width(LOGICAL_WIDTH);
      stage.height(LOGICAL_HEIGHT);
      layer.draw();

      if (!layerHasVisibleInk(layer)) {
        showNotice('Draw something first before adding it!');
        return;
      }

      const asset = await exportDrawingLayerToPng(layer, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      if (!asset) {
        showNotice('Draw something first before adding it!');
        return;
      }

      committedRef.current = true;
      await onCommit(asset);
    } catch {
      committedRef.current = false;
      showNotice('Could not save that drawing. Please try again.');
    } finally {
      if (stageRef.current) {
        stage.width(prevSize.w);
        stage.height(prevSize.h);
        stage.scale(prevScale);
        stage.position(prevPos);
        layer.batchDraw();
      }
      setIsExporting(false);
    }
  }, [isExporting, onCommit, showNotice]);

  // Keyboard shortcuts for Undo / Redo / Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmClearOpen) setConfirmClearOpen(false);
        else if (confirmCloseOpen) setConfirmCloseOpen(false);
        else handleAttemptClose();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmClearOpen, confirmCloseOpen, handleAttemptClose, handleRedo, handleUndo]);

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-labelledby="drawing-studio-title">
      <div className={styles.studio}>
        <div className={styles.header}>
          <div className={styles.headerBrand}>
            <div className={styles.mascotBadge}>
              <WobyMascot pose="painter" className="h-full w-full" animate={false} />
            </div>
            <div>
              <h2 id="drawing-studio-title" className={styles.title}>
                Drawing Studio
              </h2>
              <p className={styles.subtitle}>Paint your own sticker to place inside your world</p>
            </div>
          </div>

          <div className={styles.headerActions}>
            <button
              type="button"
              onClick={handleAttemptClose}
              className={styles.closeBtn}
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => void handleCommit()}
              className={styles.commitBtn}
            >
              <Check className="h-4 w-4" />
              <span>{isExporting ? 'Adding...' : 'Add to World'}</span>
            </button>
          </div>
        </div>

        <div className={styles.body}>
          <aside className={styles.toolbar} aria-label="Drawing tools">
            <div className={styles.toolSection}>
              <span className={styles.sectionLabel}>Tool</span>
              <div className={styles.toolRow}>
                <button
                  type="button"
                  onClick={() => setTool('pen')}
                  aria-pressed={tool === 'pen'}
                  className={`${styles.toolBtn} ${tool === 'pen' ? styles.toolBtnActive : ''}`}
                >
                  <Pencil className="h-4 w-4" />
                  <span>Pen</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTool('eraser')}
                  aria-pressed={tool === 'eraser'}
                  className={`${styles.toolBtn} ${tool === 'eraser' ? styles.eraserBtnActive : ''}`}
                >
                  <Eraser className="h-4 w-4" />
                  <span>Eraser</span>
                </button>
              </div>
            </div>

            <div className={styles.toolSection}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionLabel}>Colors (32)</span>
                <span
                  className={styles.activeColorChip}
                  aria-label={`Active color ${color}`}
                >
                  <span
                    className={styles.activeColorDot}
                    style={{ backgroundColor: color }}
                  />
                  <span className={styles.activeColorHex}>{color.toUpperCase()}</span>
                </span>
              </div>

              <div className={styles.paletteGrid}>
                {PALETTE.map((swatch) => {
                  const isActive =
                    tool === 'pen' && color.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatch.name}
                      aria-label={swatch.name}
                      aria-pressed={isActive}
                      style={{ backgroundColor: swatch.hex }}
                      onClick={() => {
                        setColor(swatch.hex);
                        setTool('pen');
                      }}
                      className={`${styles.swatchBtn} ${isActive ? styles.swatchBtnActive : ''}`}
                    />
                  );
                })}
              </div>

              <label
                className={`${styles.customPickerRow} ${
                  tool === 'pen' && !PALETTE.some((s) => s.hex.toLowerCase() === color.toLowerCase())
                    ? styles.customPickerActive
                    : ''
                }`}
              >
                <span className={styles.customPickerSwatch} style={{ backgroundColor: color }}>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => {
                      setColor(e.target.value);
                      setTool('pen');
                    }}
                    aria-label="Pick a custom color"
                    className={styles.customColorInput}
                  />
                </span>
                <Pipette className="h-3.5 w-3.5 shrink-0" />
                <span className={styles.customPickerLabel}>Custom Color</span>
              </label>
            </div>

            <div className={styles.toolSection}>
              <span className={styles.sectionLabel}>Brush Size · {brushSize}px</span>
              <div className={styles.sizeRow}>
                {SIZE_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setBrushSize(preset.value)}
                    aria-label={`${preset.label} brush`}
                    aria-pressed={brushSize === preset.value}
                    className={`${styles.sizePreset} ${
                      brushSize === preset.value ? styles.sizePresetActive : ''
                    }`}
                  >
                    <span
                      style={{
                        width: Math.max(8, preset.value),
                        height: Math.max(8, preset.value),
                        borderRadius: '999px',
                        backgroundColor:
                          tool === 'eraser'
                            ? '#A93F38'
                            : color.toLowerCase() === '#ffffff'
                              ? '#304638'
                              : color,
                        display: 'block',
                      }}
                    />
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={3}
                max={38}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                aria-label="Brush size slider"
                className={styles.sizeSlider}
              />
            </div>

            <div className={styles.toolSection}>
              <span className={styles.sectionLabel}>Actions</span>
              <div className={styles.actionRow}>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={!canUndo}
                  aria-label="Undo"
                  title="Undo"
                  className={styles.toolBtn}
                >
                  <Undo2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={!canRedo}
                  aria-label="Redo"
                  title="Redo"
                  className={styles.toolBtn}
                >
                  <Redo2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  disabled={!hasStrokes}
                  aria-label="Clear canvas"
                  title="Clear canvas"
                  className={styles.toolBtn}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPreviewMode((m) => (m === 'checker' ? 'white' : 'checker'))}
              className={styles.bgToggle}
            >
              <Grid2X2 className="h-4 w-4" />
              <span>{previewMode === 'checker' ? 'Preview: Transparent' : 'Preview: White paper'}</span>
            </button>
          </aside>

          <div className={styles.canvasOuter}>
            <div
              ref={containerRef}
              className={`${styles.canvasPaper} ${
                previewMode === 'checker' ? styles.paperChecker : styles.paperWhite
              }`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              onPointerLeave={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
                  finishStroke();
                }
              }}
            />
            {notice && (
              <div className={styles.notice} role="status" aria-live="polite">
                {notice}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear your drawing?"
        message="This removes every line on the canvas so you can start fresh."
        confirmLabel="Clear"
        cancelLabel="Keep Drawing"
        tone="danger"
        onConfirm={handleClearConfirm}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ConfirmDialog
        open={confirmCloseOpen}
        title="Close without adding?"
        message="Your drawing has not been added to your world yet. Close anyway?"
        confirmLabel="Close"
        cancelLabel="Keep Drawing"
        tone="danger"
        onConfirm={() => {
          setConfirmCloseOpen(false);
          onClose();
        }}
        onCancel={() => setConfirmCloseOpen(false)}
      />
    </div>
  );
}
