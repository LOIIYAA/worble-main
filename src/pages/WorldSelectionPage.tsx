import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import type { GameMode, WorldId } from '../contracts/game';
import { NARRATION_AUDIO } from '../data/assetCatalog';
import { WORLD_METADATA, WORLD_ORDER } from '../data/definitions';
import { audioManager } from '../services/audioManager';
import { AssetImage } from '../components/ui/AssetImage';
import { WorldBackdropSvg } from '../components/ui/PlaceholderArt';

export function WorldSelectionPage() {
  const { mode: rawMode } = useParams<{ mode: string }>();
  const mode: GameMode = rawMode === 'create' ? 'create' : 'explore';
  const navigate = useNavigate();

  useEffect(() => {
    void audioManager.playVoice(NARRATION_AUDIO.opening.chooseWorld);
    return () => audioManager.stopVoice();
  }, []);

  const handleChoose = (worldId: WorldId) => {
    audioManager.markUserGesture();
    navigate(`/${mode}/${worldId}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-cream)] text-[var(--color-ink)]">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/play')}
            className="worble-btn-press inline-flex h-11 items-center gap-1.5 rounded-2xl bg-[var(--color-paper)] px-4 text-sm font-extrabold text-[var(--color-ink)] shadow-[var(--shadow-soft)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/play')}
            aria-label="Home"
            className="worble-btn-press inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-paper)] text-[var(--color-ink)] shadow-[var(--shadow-soft)]"
          >
            <Home className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm font-extrabold text-[var(--color-ink-muted)]">
          {mode === 'explore' ? 'Explore World' : 'Create World'}
        </p>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-12 pt-4 sm:px-8">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-[var(--color-ink)] sm:text-4xl">
            Pick a world to {mode === 'explore' ? 'explore' : 'build'}
          </h1>
          <p className="mt-2 text-base text-[var(--color-ink-muted)]">
            {mode === 'explore'
              ? 'Every scene is ready with words to hear and discover.'
              : 'Start with an empty scene and bring it to life with items and drawings.'}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {WORLD_ORDER.map((worldId) => {
            const meta = WORLD_METADATA[worldId];
            return (
              <button
                key={worldId}
                type="button"
                onClick={() => handleChoose(worldId)}
                className="worble-btn-press group flex flex-col overflow-hidden rounded-[28px] border-2 border-[var(--color-border)] bg-[var(--color-paper)] text-left shadow-[var(--shadow-card)] transition-transform hover:-translate-y-1"
              >


                <div
                  style={{ backgroundColor: meta.ambientColor }}
                  className="aspect-[16/10] w-full overflow-hidden border-b border-[var(--color-border)]"
                >
                  <AssetImage
                    src={meta.thumbnail}
                    alt={`${meta.name} world preview`}
                    objectFit="cover"
                    className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                    fallback={<WorldBackdropSvg worldId={worldId} className="h-full w-full" />}
                  />
                </div>



                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
                      {meta.name}
                    </h2>
                    <span className="text-xs font-extrabold text-[var(--color-ink-subtle)] tabular-nums">
                      {meta.objectCount} items
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                    {meta.description}
                  </p>
                  <div
                    style={{ backgroundColor: meta.accentColor, color: meta.accentTextColor }}
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-2xl font-display text-base font-bold"
                  >
                    {mode === 'explore' ? `Explore ${meta.name}` : `Build ${meta.name}`}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
