import { useEffect, useState } from 'react';
import { BookOpen, Grid3X3, Lock, Paintbrush, Plus, Puzzle, Trash2, X } from 'lucide-react';
import type { AssetDefinition, CustomDrawingMeta, WorldId } from '../../contracts/game';
import { getWorldAssets } from '../../data/assetCatalog';
import { isObjectUnlocked, type ProgressMap } from '../../services/unlockStore';
import { AssetImage } from '../../components/ui/AssetImage';
import { ObjectPlaceholderSvg } from '../../components/ui/PlaceholderArt';

interface InventoryProps {
  worldId: WorldId;
  ownerId: string;
  progressMap: ProgressMap;
  drawings: CustomDrawingMeta[];
  drawingUrls: Record<string, string>;
  onSelectCatalogItem: (asset: AssetDefinition, unlocked: boolean) => void;
  onLearnAgain: (asset: AssetDefinition) => void;
  onReplayPuzzle: (asset: AssetDefinition) => void;
  onAddDrawing: (drawingId: string) => void;
  onDeleteDrawing: (drawingId: string) => void;
  onOpenDrawingStudio: () => void;
}

/**
 * Responsive Create World inventory dock:
 * - Shows as many catalog objects as fit comfortably across desktop, tablet, and mobile landscape.
 * - "See More" opens a centered grid modal with all catalog items, labels, and lock states.
 * - "Draw" is ALWAYS visible even if every object is locked.
 * - Custom drawings live in their own clearly labeled tab/section.
 */
export function Inventory({
  worldId,
  ownerId,
  progressMap,
  drawings,
  drawingUrls,
  onSelectCatalogItem,
  onLearnAgain,
  onReplayPuzzle,
  onAddDrawing,
  onDeleteDrawing,
  onOpenDrawingStudio,
}: InventoryProps) {
  const assets = getWorldAssets(worldId);
  const [seeMoreOpen, setSeeMoreOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'objects' | 'drawings'>('objects');
  const [dockVisibleCount, setDockVisibleCount] = useState(6);

  useEffect(() => {
    const updateCount = () => {
      const w = window.innerWidth;
      if (w >= 1280) setDockVisibleCount(7);
      else if (w >= 1024) setDockVisibleCount(6);
      else if (w >= 768) setDockVisibleCount(4);
      else setDockVisibleCount(3);
    };
    updateCount();
    window.addEventListener('resize', updateCount);
    return () => window.removeEventListener('resize', updateCount);
  }, []);

  const visibleAssets = assets.slice(0, dockVisibleCount);
  const unlockedCount = assets.filter((a) => isObjectUnlocked(progressMap, ownerId, worldId, a.id)).length;

  return (
    <>
      <div className="relative z-20 shrink-0 border-t border-[var(--color-border)] bg-[var(--color-paper)]/96 px-2.5 py-2 backdrop-blur-sm sm:px-4">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2">
          {/* Always-visible Draw CTA */}
          <button
            type="button"
            onClick={onOpenDrawingStudio}
            className="worble-btn-press inline-flex h-[54px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[var(--color-coral)] px-3.5 text-sm font-extrabold text-[#4A1410] shadow-[0_3px_0_rgba(48,70,56,0.18)] sm:px-4"
          >
            <Paintbrush className="h-5 w-5 shrink-0" />
            <span>Draw</span>
          </button>

          {/* Responsive main dock items */}
          <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 overflow-hidden sm:gap-2">
            {visibleAssets.map((asset) => {
              const unlocked = isObjectUnlocked(progressMap, ownerId, worldId, asset.id);
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => onSelectCatalogItem(asset, unlocked)}
                  title={unlocked ? `Add ${asset.label}` : `Unlock ${asset.label}`}
                  className={`worble-btn-press relative flex h-[54px] min-w-[60px] flex-1 max-w-[98px] flex-col items-center justify-center rounded-2xl border-2 px-1.5 py-1 transition-colors ${
                    unlocked
                      ? 'border-[var(--color-leaf)]/60 bg-[var(--color-paper-soft)] hover:bg-[var(--color-leaf-soft)]'
                      : 'border-[var(--color-border)] bg-[var(--color-cream)]/85 hover:bg-[var(--color-sun-soft)]'
                  }`}
                >
                  <div className={`h-8 w-8 ${unlocked ? '' : 'opacity-65'}`}>
                    <AssetImage
                      src={asset.image}
                      alt={asset.label}
                      className="h-full w-full"
                      fallback={<ObjectPlaceholderSvg assetId={asset.id} label={asset.label} className="h-full w-full" />}
                    />
                  </div>
                  <span className="max-w-full truncate text-[10px] font-extrabold text-[var(--color-ink)]">
                    {asset.label}
                  </span>
                  {!unlocked && (
                    <span
                      aria-label="Locked"
                      className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-ink)]/80 text-white"
                    >
                      <Lock className="h-2.5 w-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* See More + My Drawings entry */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('objects');
              setSeeMoreOpen(true);
            }}
            className="worble-btn-press inline-flex h-[54px] shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-[var(--color-sky)] px-3 text-sm font-extrabold text-[#124663] shadow-[0_3px_0_rgba(48,70,56,0.18)] sm:px-4"
          >
            <Grid3X3 className="h-4 w-4 shrink-0" />
            <span>See More</span>
          </button>
        </div>
      </div>

      {/* Centered Inventory Grid Modal */}
      {seeMoreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#304638]/45 p-3 backdrop-blur-[2px] animate-worble-fade sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inventory-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSeeMoreOpen(false);
          }}
        >
          <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border-2 border-[var(--color-border)] bg-[var(--color-paper)] shadow-[var(--shadow-lift)] animate-worble-pop">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-cream)] px-5 py-3.5">
              <div>
                <h2 id="inventory-modal-title" className="font-display text-xl font-bold text-[var(--color-ink)]">
                  World Items
                </h2>
                <p className="text-xs font-bold text-[var(--color-ink-muted)] tabular-nums">
                  {unlockedCount} of {assets.length} unlocked · {drawings.length} custom drawings
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Interactive tab toggle */}
                <div className="flex items-center gap-1 rounded-xl bg-[var(--color-paper)] p-1 border border-[var(--color-border)]">
                  <button
                    type="button"
                    onClick={() => setActiveTab('objects')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      activeTab === 'objects'
                        ? 'bg-[var(--color-sky)] text-[#124663]'
                        : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    Items ({assets.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('drawings')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      activeTab === 'drawings'
                        ? 'bg-[var(--color-coral)] text-[#4A1410]'
                        : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    My Drawings ({drawings.length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSeeMoreOpen(false)}
                  aria-label="Close items panel"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-paper)] text-[var(--color-ink)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="worble-scroll flex-1 overflow-y-auto p-4 sm:p-5">
              {activeTab === 'objects' ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {assets.map((asset) => {
                    const unlocked = isObjectUnlocked(progressMap, ownerId, worldId, asset.id);
                    return (
                      <div
                        key={asset.id}
                        className={`flex flex-col rounded-2xl border-2 p-3 transition-shadow hover:shadow-[var(--shadow-soft)] ${
                          unlocked
                            ? 'border-[var(--color-leaf)]/60 bg-[var(--color-paper-soft)]'
                            : 'border-[var(--color-border)] bg-[var(--color-cream)]/60'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectCatalogItem(asset, unlocked);
                            setSeeMoreOpen(false);
                          }}
                          className="relative flex aspect-square w-full items-center justify-center rounded-xl bg-white/80 p-3"
                        >
                          <div className={`h-full w-full ${unlocked ? '' : 'opacity-65'}`}>
                            <AssetImage
                              src={asset.image}
                              alt={asset.label}
                              className="h-full w-full"
                              fallback={<ObjectPlaceholderSvg assetId={asset.id} label={asset.label} className="h-full w-full" />}
                            />
                          </div>
                          {!unlocked && (
                            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-[var(--color-ink)] px-2 py-0.5 text-[10px] font-extrabold text-white">
                              <Lock className="h-3 w-3" />
                              Locked
                            </span>
                          )}
                        </button>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <span className="font-display truncate text-base font-bold text-[var(--color-ink)]">
                            {asset.label}
                          </span>
                        </div>

                        {unlocked ? (
                          <div className="mt-2.5 flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectCatalogItem(asset, true);
                                setSeeMoreOpen(false);
                              }}
                              className="worble-btn-press inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--color-leaf)] text-xs font-extrabold text-[#1D3E17]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Add
                            </button>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onLearnAgain(asset);
                                  setSeeMoreOpen(false);
                                }}
                                className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-[var(--color-sky-soft)] text-[11px] font-extrabold text-[var(--color-sky-deep)]"
                              >
                                <BookOpen className="h-3 w-3" />
                                Learn
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onReplayPuzzle(asset);
                                  setSeeMoreOpen(false);
                                }}
                                className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-[var(--color-sun-soft)] text-[11px] font-extrabold text-[var(--color-sun-deep)]"
                              >
                                <Puzzle className="h-3 w-3" />
                                Puzzle
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectCatalogItem(asset, false);
                              setSeeMoreOpen(false);
                            }}
                            className="worble-btn-press mt-2.5 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--color-sun)] text-xs font-extrabold text-[#573B00]"
                          >
                            <Lock className="h-3.5 w-3.5" />
                            Learn to Unlock
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="text-sm font-bold text-[var(--color-ink-muted)]">
                      Tap any drawing you made to add another copy into your scene.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSeeMoreOpen(false);
                        onOpenDrawingStudio();
                      }}
                      className="worble-btn-press inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-[var(--color-coral)] px-4 text-xs font-extrabold text-[#4A1410]"
                    >
                      <Paintbrush className="h-4 w-4" />
                      New Drawing
                    </button>
                  </div>

                  {drawings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--color-border-strong)] bg-[var(--color-cream)]/50 px-6 py-12 text-center">
                      <Paintbrush className="h-10 w-10 text-[var(--color-ink-muted)]" />
                      <p className="font-display mt-3 text-lg font-bold text-[var(--color-ink)]">
                        No custom drawings yet
                      </p>
                      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                        Open the Drawing Studio to paint your own sticker with a transparent background.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                      {drawings.map((d) => {
                        const url = drawingUrls[d.id];
                        return (
                          <div
                            key={d.id}
                            className="flex flex-col rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-paper-soft)] p-3"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onAddDrawing(d.id);
                                setSeeMoreOpen(false);
                              }}
                              className="worble-checkerboard flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-[var(--color-border)] p-2"
                            >
                              {url ? (
                                <img
                                  src={url}
                                  alt="Custom drawing"
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <span className="text-xs font-bold text-[var(--color-ink-muted)]">Loading...</span>
                              )}
                            </button>
                            <div className="mt-2.5 flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onAddDrawing(d.id);
                                  setSeeMoreOpen(false);
                                }}
                                className="worble-btn-press inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl bg-[var(--color-leaf)] text-xs font-extrabold text-[#1D3E17]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                                Add
                              </button>
                              <button
                                type="button"
                                aria-label="Delete drawing"
                                onClick={() => onDeleteDrawing(d.id)}
                                className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-[var(--color-coral-soft)] text-[var(--color-coral-deep)]"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
