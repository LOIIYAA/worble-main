import { useEffect, useState } from 'react';
import { BookOpen, Volume2 } from 'lucide-react';
import type { SceneObject, WorldId } from '../../contracts/game';
import { getAssetById, NARRATION_AUDIO } from '../../data/assetCatalog';
import { WORLD_METADATA } from '../../data/definitions';
import { EXPLORE_PRESET_OBJECTS } from '../../data/worldLayouts';
import { audioManager } from '../../services/audioManager';
import { WorldStage } from '../world/WorldStage';
import { clampPopupToViewport, logicalToContainer } from '../world/coordinates';
import { VocabularyModal } from '../vocabulary/VocabularyModal';
import { PuzzleModal } from '../puzzle/PuzzleModal';

interface ExploreWorldProps {
  worldId: WorldId;
  onExplorePuzzleComplete: (worldId: WorldId, objectId: string) => void;
}

/**
 * Explore World mode:
 * - Pre-populated scene containing all catalog objects for the world.
 * - No drag, resize, rotate, delete, add, locks, or save.
 * - Tapping an object selects it (white outline + gentle scale), stops previous voice,
 *   plays whole-word recording, and shows anchored letter/syllable tiles + Book icon.
 * - Book opens centered VocabularyModal with optional Play Puzzle (does not unlock Create).
 */
export function ExploreWorld({ worldId, onExplorePuzzleComplete }: ExploreWorldProps) {
  const objects = EXPLORE_PRESET_OBJECTS[worldId];
  const worldMeta = WORLD_METADATA[worldId];
  const [selectedObj, setSelectedObj] = useState<SceneObject | null>(null);
  const [vocabOpen, setVocabOpen] = useState(false);
  const [puzzleOpen, setPuzzleOpen] = useState(false);

  const selectedAsset = selectedObj ? getAssetById(worldId, selectedObj.assetId) ?? null : null;

  useEffect(() => {
    setSelectedObj(null);
    setVocabOpen(false);
    setPuzzleOpen(false);
    void audioManager.playWorldMusic(worldId);
    void audioManager.playVoice(worldMeta.welcomeAudio);
    return () => {
      audioManager.stopVoice();
    };
  }, [worldId, worldMeta.welcomeAudio]);

  const handleSelectObject = (obj: SceneObject) => {
    audioManager.markUserGesture();
    const asset = getAssetById(worldId, obj.assetId);
    if (!asset) return;
    setSelectedObj(obj);
    void audioManager.playVoice(asset.audio.word);
  };

  const handleClearSelection = () => {
    setSelectedObj(null);
    audioManager.stopVoice();
  };

  return (
    <div className="relative flex flex-1 min-h-0 flex-col">
      <div className="relative flex-1 min-h-0">
        <WorldStage
          worldId={worldId}
          objects={objects}
          selectedInstanceId={selectedObj?.instanceId ?? null}
          onObjectClick={handleSelectObject}
          onBackgroundClick={handleClearSelection}
          overlay={(transform) => {
            if (!selectedObj || !selectedAsset || vocabOpen || puzzleOpen) {
              return (
                <div className="pointer-events-none fixed bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full border border-[var(--color-border)] bg-[var(--color-paper)]/92 px-4 py-1.5 text-xs font-extrabold text-[var(--color-ink)] shadow-[var(--shadow-soft)] backdrop-blur-sm">
                  Tap any picture to hear its word
                </div>
              );
            }

            const center = logicalToContainer(selectedObj.x, selectedObj.y, transform);
            const objTop = center.y - (selectedObj.height * transform.scale) / 2;
            const objBottom = center.y + (selectedObj.height * transform.scale) / 2;

            const estWidth = Math.min(340, Math.max(210, selectedAsset.tiles.length * 46 + 112));
            const estHeight = 68;
            // Prefer floating above the object; fall below if close to top edge
            const preferTop = objTop - estHeight - 18 >= 10 ? objTop - estHeight - 18 : objBottom + 16;
            const pos = clampPopupToViewport(
              center.x,
              preferTop,
              estWidth,
              estHeight,
              transform.containerWidth,
              transform.containerHeight,
              12,
            );

            return (
              <div
                style={{ left: `${pos.left}px`, top: `${pos.top}px` }}
                className="pointer-events-auto absolute z-20 flex max-w-[calc(100%-24px)] items-center gap-2 rounded-2xl border-2 border-[var(--color-ink)]/20 bg-[var(--color-paper)] px-2.5 py-2 shadow-[var(--shadow-lift)] animate-worble-pop"
              >
                <button
                  type="button"
                  onClick={() => void audioManager.playVoice(selectedAsset.audio.word)}
                  aria-label={`Listen to ${selectedAsset.label}`}
                  className="worble-btn-press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-sky)] text-[#124663]"
                >
                  <Volume2 className="h-5 w-5" />
                </button>

                <div className="flex flex-wrap items-center gap-1">
                  {selectedAsset.tiles.map((tile, idx) => (
                    <span
                      key={`${tile}-${idx}`}
                      className="font-display inline-flex min-h-[38px] min-w-[34px] items-center justify-center rounded-lg border border-[#304638]/20 bg-[#FFF2C2] px-2 text-base font-bold text-[#304638]"
                    >
                      {tile}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void audioManager.playVoice(NARRATION_AUDIO.explore.learnMore);
                    setVocabOpen(true);
                  }}
                  aria-label={`Learn about ${selectedAsset.label}`}
                  title="Open word card"
                  className="worble-btn-press inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-sun)] px-3 text-xs font-extrabold text-[#573B00]"
                >
                  <BookOpen className="h-4 w-4" />
                  <span className="hidden sm:inline">Word</span>
                </button>
              </div>
            );
          }}
        />
      </div>

      {vocabOpen && selectedAsset && (
        <VocabularyModal
          asset={selectedAsset}
          mode="explore"
          onClose={() => setVocabOpen(false)}
          onPlayPuzzle={() => {
            setVocabOpen(false);
            setPuzzleOpen(true);
          }}
        />
      )}

      {puzzleOpen && selectedAsset && (
        <PuzzleModal
          asset={selectedAsset}
          mode="explore"
          onComplete={() => onExplorePuzzleComplete(worldId, selectedAsset.id)}
          onSkip={() => setPuzzleOpen(false)}
          onClose={() => setPuzzleOpen(false)}
        />
      )}
    </div>
  );
}
