import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, HelpCircle, Images, Palette, User, Volume2, VolumeX, Music, X } from 'lucide-react';
import { BRAND_ASSETS, NARRATION_AUDIO } from '../data/assetCatalog';
import { audioManager } from '../services/audioManager';
import { useWorble } from '../app/AppProviders';
import { AssetImage } from '../components/ui/AssetImage';
import { BrandLogoSvg } from '../components/ui/PlaceholderArt';
import { WobyMascot } from '../components/mascot/WobyMascot';

export function HubPage() {
  const navigate = useNavigate();
  const { profile, audioState, toggleMusicMute, toggleVoiceMute } = useWorble();
  const [infoMode, setInfoMode] = useState<'explore' | 'create' | null>(null);

  useEffect(() => {
    void audioManager.playVoice(NARRATION_AUDIO.opening.chooseMode);
    return () => audioManager.stopVoice();
  }, []);

  const greeting = profile.nickname ? `Ready to play, ${profile.nickname}?` : 'What shall we do today?';

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-cream)] text-[var(--color-ink)]">
      {/* Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link to="/" className="inline-flex h-12 shrink-0 items-center" aria-label="Worble home">
          <AssetImage
            src={BRAND_ASSETS.wordmark}
            alt="Worble"
            className="h-10 w-auto"
            fallback={<BrandLogoSvg className="h-10 w-auto" />}
          />
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleVoiceMute}
            aria-label={audioState.voiceMuted ? 'Unmute voice' : 'Mute voice'}
            className={`worble-btn-press inline-flex h-10 min-w-[44px] items-center justify-center rounded-xl px-2.5 text-xs font-bold ${
              audioState.voiceMuted
                ? 'bg-[var(--color-coral-soft)] text-[var(--color-coral-deep)]'
                : 'bg-[var(--color-sky-soft)] text-[var(--color-sky-deep)]'
            }`}
          >
            {audioState.voiceMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={toggleMusicMute}
            aria-label={audioState.musicMuted ? 'Unmute music' : 'Mute music'}
            className={`worble-btn-press inline-flex h-10 min-w-[44px] items-center justify-center rounded-xl px-2.5 text-xs font-bold ${
              audioState.musicMuted
                ? 'bg-[var(--color-coral-soft)] text-[var(--color-coral-deep)]'
                : 'bg-[var(--color-leaf-soft)] text-[var(--color-leaf-deep)]'
            }`}
          >
            <Music className="h-4 w-4" />
          </button>

          <Link
            to="/account"
            aria-label="Parent Account"
            className="worble-btn-press inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] px-3 text-xs font-extrabold text-[var(--color-ink)]"
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Parent</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 pb-10 pt-2 sm:px-8">
        <div className="flex flex-col items-center text-center">
          <WobyMascot pose="default" className="h-28 w-28 sm:h-32 sm:w-32" />
          <h1 className="font-display mt-2 text-3xl font-bold text-[var(--color-ink)] sm:text-4xl">
            {greeting}
          </h1>
          <button
            type="button"
            onClick={() => navigate('/welcome')}
            className="mt-1.5 text-xs font-bold text-[var(--color-ink-muted)] underline-offset-4 hover:underline"
          >
            Replay Woby’s welcome
          </button>
        </div>

        {/* Two primary mode cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="relative flex flex-col rounded-[30px] border-2 border-[#3C9AD0]/35 bg-[#E0F4FC] p-6 shadow-[var(--shadow-card)] transition-transform hover:-translate-y-1">
            <button
              type="button"
              onClick={() => setInfoMode('explore')}
              aria-label="About Explore World"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 text-[#155B7E]"
            >
              <HelpCircle className="h-5 w-5" />
            </button>
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#69C2EF] text-[#124663] shadow-sm">
              <Compass className="h-8 w-8" />
            </div>
            <h2 className="font-display mt-5 text-3xl font-bold text-[#124663]">Explore World</h2>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-[#1F5370]">
              Tap items inside lively scenes to listen, spell, and solve optional picture puzzles.
            </p>
            <button
              type="button"
              onClick={() => {
                audioManager.markUserGesture();
                navigate('/worlds/explore');
              }}
              className="worble-btn-press mt-6 inline-flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[#69C2EF] font-display text-lg font-bold text-[#0F3C54] shadow-[0_4px_0_rgba(18,70,99,0.22)]"
            >
              Start Exploring
            </button>
          </div>

          <div className="relative flex flex-col rounded-[30px] border-2 border-[#D9A71A]/35 bg-[#FFF2C2] p-6 shadow-[var(--shadow-card)] transition-transform hover:-translate-y-1">
            <button
              type="button"
              onClick={() => setInfoMode('create')}
              aria-label="About Create World"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 text-[#7A5600]"
            >
              <HelpCircle className="h-5 w-5" />
            </button>
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFCE45] text-[#573B00] shadow-sm">
              <Palette className="h-8 w-8" />
            </div>
            <h2 className="font-display mt-5 text-3xl font-bold text-[#573B00]">Create World</h2>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-[#6E500A]">
              Build your own scene with unlocked stickers, custom drawings, titles, and stories.
            </p>
            <button
              type="button"
              onClick={() => {
                audioManager.markUserGesture();
                navigate('/worlds/create');
              }}
              className="worble-btn-press mt-6 inline-flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[#FFCE45] font-display text-lg font-bold text-[#4C3400] shadow-[0_4px_0_rgba(87,59,0,0.22)]"
            >
              Start Creating
            </button>
          </div>
        </div>

        {/* Secondary My Worlds gallery button */}
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => navigate('/my-worlds')}
            className="worble-btn-press inline-flex min-h-[52px] items-center gap-2.5 rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-paper)] px-7 text-base font-extrabold text-[var(--color-ink)] shadow-[var(--shadow-soft)] hover:bg-[var(--color-lavender-soft)]"
          >
            <Images className="h-5 w-5 text-[var(--color-lavender-deep)]" />
            <span>My Worlds</span>
          </button>
        </div>
      </main>

      {/* Mode info dialog */}
      {infoMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#304638]/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInfoMode(null);
          }}
        >
          <div className="w-full max-w-md rounded-3xl bg-[var(--color-paper)] p-6 shadow-[var(--shadow-lift)] animate-worble-pop">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[var(--color-ink)]">
                {infoMode === 'explore' ? 'About Explore World' : 'About Create World'}
              </h2>
              <button
                type="button"
                onClick={() => setInfoMode(null)}
                aria-label="Close info"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-cream)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              {infoMode === 'explore'
                ? 'Explore World opens a full, ready-made scene with every object in place. Tap any item to hear its name, see its letter or syllable tiles, open the word card, or try an optional 4-piece picture puzzle. Nothing gets moved or deleted here.'
                : 'Create World starts with an empty backdrop. Learn an object or tap Skip for Now to unlock it permanently, place as many copies as you like, resize and rotate them, paint your own stickers in the Drawing Studio, and save your finished scene to My Worlds.'}
            </p>
            <button
              type="button"
              onClick={() => setInfoMode(null)}
              className="worble-btn-press mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-2xl bg-[var(--color-cream)] text-sm font-extrabold text-[var(--color-ink)]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
