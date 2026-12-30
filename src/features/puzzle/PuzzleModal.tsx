import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, SkipForward, X } from 'lucide-react';
import type { PuzzleModalProps } from '../../contracts/game';
import { NARRATION_AUDIO } from '../../data/assetCatalog';
import { audioManager } from '../../services/audioManager';
import { probeImageAsset } from '../../services/assetResolver';
import { ObjectPlaceholderSvg } from '../../components/ui/PlaceholderArt';
import { WobyMascot } from '../../components/mascot/WobyMascot';

interface PieceState {
  id: number;
  row: number;
  col: number;
  snapped: boolean;
  trayOrder: number;
}

const GRID = 2; // Accessible 2x2 (4 pieces)
const PIECE_LABELS = ['Top Left', 'Top Right', 'Bottom Left', 'Bottom Right'];

function createShuffledPieces(): PieceState[] {
  const order = [0, 1, 2, 3];
  // Simple deterministic-free shuffle ensuring it's never already in identity order
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((v, idx) => v === idx)) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return [0, 1, 2, 3].map((id, idx) => ({
    id,
    row: Math.floor(id / GRID),
    col: id % GRID,
    snapped: false,
    trayOrder: order[idx],
  }));
}

/**
 * Reusable 2x2 (4-piece) picture puzzle engine for both Explore and Create modes.
 * - Uses visible soft cream backplates so transparent PNG margins never create blank pieces.
 * - Works via smooth pointer/touch dragging OR tap-to-select + tap-slot accessibility.
 * - Generous snap tolerance, no timer, no negative sounds.
 * - Fires onComplete strictly once when all 4 pieces snap.
 * - In Create mode, Skip for Now unlocks the asset permanently with positive feedback.
 */
export function PuzzleModal({ asset, mode, onComplete, onSkip, onClose }: PuzzleModalProps) {
  const [pieces, setPieces] = useState<PieceState[]>(() => createShuffledPieces());
  const [selectedPieceId, setSelectedPieceId] = useState<number | null>(null);
  const [realImgUrl, setRealImgUrl] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [dragState, setDragState] = useState<{
    pieceId: number;
    clientX: number;
    clientY: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
  } | null>(null);

  const slotRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const completedOnceRef = useRef(false);

  useEffect(() => {
    void audioManager.playVoice(NARRATION_AUDIO.puzzle.start);
    let active = true;
    void probeImageAsset(asset.image).then((img) => {
      if (active && img) {
        setRealImgUrl(img.src);
      }
    });
    return () => {
      active = false;
    };
  }, [asset.image]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const snapPiece = useCallback((pieceId: number) => {
    setPieces((prev) => {
      const target = prev.find((p) => p.id === pieceId);
      if (!target || target.snapped) return prev;
      return prev.map((p) => (p.id === pieceId ? { ...p, snapped: true } : p));
    });
    setSelectedPieceId(null);
  }, []);

  const prevSnappedCountRef = useRef(0);
  useEffect(() => {
    const count = pieces.filter((p) => p.snapped).length;
    if (count > prevSnappedCountRef.current) {
      if (count === pieces.length && !completedOnceRef.current) {
        completedOnceRef.current = true;
        setCompleted(true);
        void audioManager.playVoice(
          mode === 'create'
            ? NARRATION_AUDIO.puzzle.assetUnlocked
            : NARRATION_AUDIO.puzzle.success,
        );
        onComplete();
      } else if (count < pieces.length) {
        void audioManager.playVoice(NARRATION_AUDIO.puzzle.snap);
      }
    }
    prevSnappedCountRef.current = count;
  }, [pieces, mode, onComplete]);

  const handleReplay = () => {
    completedOnceRef.current = false;
    setCompleted(false);
    setSelectedPieceId(null);
    setPieces(createShuffledPieces());
    void audioManager.playVoice(NARRATION_AUDIO.puzzle.replay);
  };

  const handleSkip = () => {
    audioManager.markUserGesture();
    void audioManager.playVoice(NARRATION_AUDIO.puzzle.skip);
    onSkip();
  };

  const handlePiecePointerDown = (pieceId: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (completed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedPieceId(pieceId);
    setDragState({
      pieceId,
      clientX: e.clientX,
      clientY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    });
  };

  const handlePiecePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    setDragState((prev) =>
      prev ? { ...prev, clientX: e.clientX, clientY: e.clientY } : null,
    );
  };

  const handlePiecePointerUp = (pieceId: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState || dragState.pieceId !== pieceId) return;
    const pieceCenterX = e.clientX - dragState.offsetX + dragState.width / 2;
    const pieceCenterY = e.clientY - dragState.offsetY + dragState.height / 2;

    const targetSlot = slotRefs.current[pieceId];
    if (targetSlot) {
      const slotRect = targetSlot.getBoundingClientRect();
      const slotCenterX = slotRect.left + slotRect.width / 2;
      const slotCenterY = slotRect.top + slotRect.height / 2;
      const dist = Math.hypot(pieceCenterX - slotCenterX, pieceCenterY - slotCenterY);
      // Generous snap tolerance scaled to slot size
      const snapRadius = Math.max(76, slotRect.width * 0.92);
      if (dist <= snapRadius) {
        snapPiece(pieceId);
      }
    }
    setDragState(null);
  };

  const sortedTrayPieces = useMemo(
    () => pieces.filter((p) => !p.snapped).sort((a, b) => a.trayOrder - b.trayOrder),
    [pieces],
  );

  const snappedCount = pieces.filter((p) => p.snapped).length;

  const renderPieceSlice = (row: number, col: number, showIndex: boolean) => (
    <div className="relative h-full w-full overflow-hidden bg-[#FFFDF7]">
      <div
        className="absolute"
        style={{
          width: '200%',
          height: '200%',
          left: col === 0 ? '0%' : '-100%',
          top: row === 0 ? '0%' : '-100%',
        }}
      >
        {realImgUrl ? (
          <img
            src={realImgUrl}
            alt=""
            draggable={false}
            className="h-full w-full object-contain p-1 select-none"
          />
        ) : (
          <div className="h-full w-full p-1">
            <ObjectPlaceholderSvg assetId={asset.id} label={asset.label} className="h-full w-full" />
          </div>
        )}
      </div>
      {showIndex && (
        <span className="pointer-events-none absolute left-1 top-1 bg-[#FFF5D6]/85 px-1 text-[10px] font-extrabold leading-tight text-[var(--color-ink)]">
          {row * GRID + col + 1}
        </span>
      )}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#304638]/50 p-3 backdrop-blur-[2px] animate-worble-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="puzzle-modal-title"
    >
      <div className="worble-scroll relative flex max-h-[94vh] w-full max-w-3xl flex-col overflow-y-auto rounded-[28px] border-2 border-[var(--color-border)] bg-[var(--color-paper)] p-4 shadow-[var(--shadow-lift)] animate-worble-pop sm:p-6">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <WobyMascot
              pose={completed ? 'happy' : 'curious'}
              className="h-12 w-12 shrink-0"
              animate={completed}
            />
            <div className="min-w-0">
              <h2 id="puzzle-modal-title" className="font-display truncate text-xl font-bold text-[var(--color-ink)] sm:text-2xl">
                {completed ? `Hooray! ${asset.label}!` : `${asset.label} Puzzle`}
              </h2>
              <p className="text-xs font-bold text-[var(--color-ink-muted)] sm:text-sm">
                {completed
                  ? mode === 'create'
                    ? 'Unlocked and ready to place in your world!'
                    : 'Every piece fits together!'
                  : `Drag or tap each piece into place · ${snappedCount}/4 matched`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close puzzle"
            className="worble-btn-press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-cream)] text-[var(--color-ink)] hover:bg-[var(--color-sun-soft)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main puzzle workspace */}
        <div className="mt-4 flex flex-col items-center justify-center gap-6 sm:flex-row sm:items-stretch">
          {/* Seamless square-cut target board */}
          <div
            className={`relative grid aspect-square w-60 shrink-0 grid-cols-2 grid-rows-2 gap-0 overflow-hidden bg-[#FFFDF7] sm:w-72 ${
              completed
                ? 'border-2 border-[var(--color-leaf-deep)] shadow-[var(--shadow-soft)]'
                : 'border-2 border-[var(--color-ink)]/35'
            }`}
          >
            {/* Subtle ghost guide behind empty slots */}
            {!completed && (
              <div className="pointer-events-none absolute inset-0 opacity-20">
                {realImgUrl ? (
                  <img src={realImgUrl} alt="" className="h-full w-full object-contain p-1" />
                ) : (
                  <ObjectPlaceholderSvg assetId={asset.id} label="" className="h-full w-full p-1" />
                )}
              </div>
            )}

            {pieces.map((piece) => {
              const showRightSeam = !completed && piece.col === 0;
              const showBottomSeam = !completed && piece.row === 0;
              return (
                <button
                  key={piece.id}
                  type="button"
                  ref={(el) => {
                    slotRefs.current[piece.id] = el;
                  }}
                  aria-label={`Puzzle slot ${piece.id + 1}: ${PIECE_LABELS[piece.id]}`}
                  onClick={() => {
                    if (selectedPieceId === piece.id) {
                      snapPiece(piece.id);
                    }
                  }}
                  style={{
                    borderRight: showRightSeam ? '1px solid rgba(48, 70, 56, 0.25)' : 'none',
                    borderBottom: showBottomSeam ? '1px solid rgba(48, 70, 56, 0.25)' : 'none',
                  }}
                  className={`relative flex h-full w-full items-center justify-center overflow-hidden p-0 transition-colors ${
                    piece.snapped
                      ? 'bg-[#FFFDF7]'
                      : selectedPieceId === piece.id
                        ? 'bg-[var(--color-sky-soft)]/55'
                        : 'bg-transparent hover:bg-[var(--color-cream)]/40'
                  }`}
                >
                  {piece.snapped ? (
                    renderPieceSlice(piece.row, piece.col, !completed)
                  ) : (
                    <span className="font-display text-xl font-bold text-[var(--color-ink)]/35">
                      {piece.id + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Shuffled pieces tray OR completion panel */}
          <div className="flex flex-1 flex-col justify-center bg-[var(--color-paper-soft)]/70 p-4 border border-[var(--color-border)] rounded-2xl">
            {completed ? (
              <div className="flex flex-col items-center text-center animate-worble-pop">
                <CheckCircle2 className="h-12 w-12 text-[var(--color-leaf-deep)]" />
                <p className="font-display mt-2 text-2xl font-bold text-[var(--color-ink)]">
                  Great job!
                </p>
                <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                  {mode === 'create'
                    ? `${asset.label} is now unlocked for your Create worlds.`
                    : `You finished the ${asset.label} picture puzzle.`}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="worble-btn-press inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[var(--color-cream)] px-5 text-sm font-extrabold text-[var(--color-ink)]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Play Again</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="worble-btn-press inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[var(--color-leaf)] px-6 text-sm font-extrabold text-[#1D3E17] shadow-[0_3px_0_rgba(48,70,56,0.18)]"
                  >
                    <span>{mode === 'create' ? 'Done' : 'Back to World'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="mb-3 text-center text-xs font-extrabold text-[var(--color-ink-muted)]">
                  Pieces tray — drag onto the matching number, or tap a piece then tap its spot
                </p>
                <div className="mx-auto grid w-full max-w-[268px] grid-cols-2 gap-2.5">
                  {sortedTrayPieces.map((piece) => {
                    const isDragging = dragState?.pieceId === piece.id;
                    const isSelected = selectedPieceId === piece.id;
                    return (
                      <button
                        key={piece.id}
                        type="button"
                        aria-label={`Piece ${piece.id + 1}`}
                        onPointerDown={(e) => handlePiecePointerDown(piece.id, e)}
                        onPointerMove={handlePiecePointerMove}
                        onPointerUp={(e) => handlePiecePointerUp(piece.id, e)}
                        onPointerCancel={() => setDragState(null)}
                        onClick={() => setSelectedPieceId(piece.id)}
                        className={`aspect-square touch-none overflow-hidden rounded-none border p-0 transition-transform select-none cursor-grab active:cursor-grabbing ${
                          isSelected
                            ? 'border-2 border-[var(--color-sky-deep)] ring-2 ring-[var(--color-sky)]/50 scale-[1.03] shadow-md'
                            : 'border-[var(--color-ink)]/35 bg-[#FFFDF7] shadow-sm hover:scale-[1.02]'
                        } ${isDragging ? 'opacity-25' : 'opacity-100'}`}
                      >
                        {renderPieceSlice(piece.row, piece.col, true)}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer with always-visible Skip for Now in Create mode */}
        {!completed && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3.5">
            <button
              type="button"
              onClick={handleReplay}
              className="worble-btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[var(--color-cream)] px-4 text-sm font-bold text-[var(--color-ink)]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Shuffle</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSkip}
                className="worble-btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[var(--color-lavender-soft)] px-5 text-sm font-extrabold text-[var(--color-lavender-deep)]"
              >
                <SkipForward className="h-4 w-4" />
                <span>Skip for Now</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Floating dragged piece preview */}
      {dragState && (() => {
        const piece = pieces.find((p) => p.id === dragState.pieceId);
        if (!piece) return null;
        return (
          <div
            className="pointer-events-none fixed z-[60] overflow-hidden rounded-none border border-[var(--color-ink)]/60 bg-[#FFFDF7] p-0 shadow-2xl"
            style={{
              left: dragState.clientX - dragState.offsetX,
              top: dragState.clientY - dragState.offsetY,
              width: dragState.width,
              height: dragState.height,
            }}
          >
            {renderPieceSlice(piece.row, piece.col, true)}
          </div>
        );
      })()}
    </div>
  );
}
