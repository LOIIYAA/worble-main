import { useEffect, useRef, useState } from 'react';
import { Puzzle, Volume2, X, Sparkles } from 'lucide-react';
import type { VocabularyModalProps } from '../../contracts/game';
import { getDetailActionLabel, NARRATION_AUDIO } from '../../data/assetCatalog';
import { audioManager } from '../../services/audioManager';
import { AssetImage } from '../../components/ui/AssetImage';
import { ObjectPlaceholderSvg } from '../../components/ui/PlaceholderArt';
import { WobyMascot } from '../../components/mascot/WobyMascot';

/**
 * Centered responsive Vocabulary Modal implementing the exact VocabularyModalProps contract.
 * Supports bounded scroll on short landscape viewports (e.g. 844x390), Escape to close,
 * and neutral "Listen slowly" handling when detail audio content is unverified (Banana/Table).
 */
export function VocabularyModal({ asset, mode, onClose, onPlayPuzzle }: VocabularyModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const detailLabel = getDetailActionLabel(asset.audio.detailType);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handlePlayWord = async () => {
    audioManager.markUserGesture();
    setAudioNote(null);
    const res = await audioManager.playVoice(asset.audio.word);
    if (res === 'missing') {
      setAudioNote('Voice file not installed yet — practice saying the word out loud!');
    } else if (res === 'muted') {
      setAudioNote('Voice audio is currently muted.');
    }
  };

  const handlePlayDetail = async () => {
    audioManager.markUserGesture();
    setAudioNote(null);
    const intro =
      asset.audio.detailType === 'spelling'
        ? NARRATION_AUDIO.explore.spellingIntro
        : asset.audio.detailType === 'syllables'
          ? NARRATION_AUDIO.explore.syllablesIntro
          : '';
    if (intro) {
      await audioManager.playVoice(intro);
    }
    const res = await audioManager.playVoice(asset.audio.detail);
    if (res === 'missing') {
      setAudioNote('Voice file not installed yet — sound out each tile together!');
    } else if (res === 'muted') {
      setAudioNote('Voice audio is currently muted.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#304638]/45 p-3 backdrop-blur-[2px] animate-worble-fade sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vocab-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="worble-scroll relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-y-auto rounded-[28px] border-2 border-[var(--color-border)] bg-[var(--color-paper)] p-5 shadow-[var(--shadow-lift)] animate-worble-pop sm:p-7">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close vocabulary card"
          className="worble-btn-press absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-cream)] text-[var(--color-ink)] hover:bg-[var(--color-sun-soft)]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          {/* Large object preview */}
          <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-[24px] border-2 border-[var(--color-border)] bg-[var(--color-cream)] p-4 sm:h-48 sm:w-48">
            <AssetImage
              src={asset.image}
              alt={asset.label}
              className="h-full w-full"
              fallback={<ObjectPlaceholderSvg assetId={asset.id} label={asset.label} className="h-full w-full" />}
            />
          </div>

          <div className="flex min-w-0 flex-1 flex-col items-center text-center sm:items-start sm:text-left">
            <div className="flex items-center gap-2 pr-10">
              <h2 id="vocab-modal-title" className="font-display text-3xl font-bold text-[var(--color-ink)]">
                {asset.label}
              </h2>
            </div>

            {/* Letter / syllable / whole-word tiles */}
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              {asset.tiles.map((tile, idx) => (
                <span
                  key={`${tile}-${idx}`}
                  className="font-display inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border-2 border-[#304638]/20 bg-[#FFF2C2] px-3 py-1 text-lg font-bold text-[#304638] shadow-[0_3px_0_rgba(48,70,56,0.16)]"
                >
                  {tile}
                </span>
              ))}
            </div>

            <p className="mt-4 max-w-md text-base leading-relaxed text-[var(--color-ink-muted)]">
              {asset.definition}
            </p>

            {/* Primary audio controls */}
            <div className="mt-5 flex flex-wrap justify-center gap-2.5 sm:justify-start">
              <button
                type="button"
                onClick={() => void handlePlayWord()}
                className="worble-btn-press inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[var(--color-sky)] px-5 text-sm font-extrabold text-[#124663] shadow-[0_3px_0_rgba(48,70,56,0.18)]"
              >
                <Volume2 className="h-4 w-4" />
                <span>Listen</span>
              </button>

              <button
                type="button"
                onClick={() => void handlePlayDetail()}
                className="worble-btn-press inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[var(--color-lavender)] px-5 text-sm font-extrabold text-[#382361] shadow-[0_3px_0_rgba(48,70,56,0.18)]"
              >
                <Sparkles className="h-4 w-4" />
                <span>{detailLabel}</span>
              </button>
            </div>

            {audioNote && (
              <p className="mt-3 text-xs font-bold text-[var(--color-ink-subtle)]" role="status">
                {audioNote}
              </p>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
          <div className="hidden items-center gap-2 sm:flex">
            <WobyMascot pose="curious" className="h-11 w-11" animate={false} />
            <span className="text-xs font-bold text-[var(--color-ink-muted)]">
              {mode === 'create'
                ? 'Play the quick puzzle or skip anytime to add this item.'
                : 'Ready to try a playful 4-piece picture puzzle?'}
            </span>
          </div>

          <div className="flex w-full items-center justify-end gap-2.5 sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="worble-btn-press inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-[var(--color-cream)] px-5 text-sm font-extrabold text-[var(--color-ink)] hover:bg-[var(--color-sun-soft)]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={onPlayPuzzle}
              className="worble-btn-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[var(--color-sun)] px-5 text-sm font-extrabold text-[#573B00] shadow-[0_3px_0_rgba(48,70,56,0.18)]"
            >
              <Puzzle className="h-4 w-4" />
              <span>Play Puzzle</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
